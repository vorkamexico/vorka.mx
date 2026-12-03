// Simulacro gratis de 10 preguntas por simulador (/<simulador>/gratis/): banco real, repartido por sección, sin cuenta,
// solo las 10 del intento en la página, SEO (título con la frase exacta, canonical, FAQ con schema) y sitemap.
import { describe, it, expect, beforeEach } from 'vitest';
import vm from 'node:vm';
import { d1 } from './d1.js';
import worker from '../src/index.js';
import { sitemapTienda } from '../src/tienda.js';
import { simuladores, simuladorDe } from '../src/simulador/index.js';
import { GRATIS, N_GRATIS, armarGratis } from '../src/simulador/gratis.js';

let env;
const pedir = (ruta, { metodo = 'GET', body } = {}) => worker.fetch(new Request(`https://vorka.mx${ruta}`, {
  method: metodo, headers: body ? { 'content-type': 'application/json', 'cf-connecting-ip': '1.2.3.4' } : {}, body, redirect: 'manual',
}), env);
// Lo que la página manda al navegador (window.SD)
const datosDe = html => { const m = html.match(/window\.SD=(\{.*?\});\(function|window\.SD=(\{.*?\});/s); const ctx = {}; vm.runInNewContext(`SD=${m[1] || m[2]}`, ctx); return ctx.SD; };

beforeEach(() => {
  env = { DB: d1(), SITE_URL: 'https://vorka.mx', DOWNLOAD_TOKEN_SECRET: 's'.repeat(64), PRODUCTOS: { head: async () => ({ size: 1 }) } };
  env.DB.raw.exec('UPDATE products SET activo = 1');
});

describe('simulacro gratis', () => {
  it('hay uno por cada simulador y su plan suma 10 preguntas', () => {
    expect(Object.keys(GRATIS).sort()).toEqual(simuladores().map(s => s.APP).sort());
    for (const [app, g] of Object.entries(GRATIS)) expect(g.plan.reduce((t, [, n]) => t + n, 0), app).toBe(N_GRATIS);
  });

  it('arma 10 preguntas válidas, por sección y sin repetir, con lecturas y letras bien cambiadas (varias veces)', () => {
    for (const app of Object.keys(GRATIS)) {
      const sim = simuladorDe(app), g = GRATIS[app];
      for (let vez = 0; vez < 15; vez++) {
        const { r, lec } = armarGratis(sim, g);
        expect(r, app).toHaveLength(N_GRATIS);
        expect(new Set(r.map(x => x.e + x.o.join())).size, app).toBe(N_GRATIS);
        for (const x of r) {
          expect(x.k, app).toBeGreaterThanOrEqual(0);
          expect(x.k, app).toBeLessThan(x.o.length);
          expect(x.seg, app).toBeGreaterThan(0);
          expect([x.p, ...x.pa, x.rg].join(' '), app).not.toMatch(/\{[A-E]\}/);
          if (x.x) expect(lec[x.x]?.p?.length, app).toBeGreaterThan(0);
        }
        // las secciones salen en el orden del plan y con su número de preguntas
        const nombres = g.plan.map(([id]) => sim.BANCO.SECCIONES.find(s => s.id === id).nombre);
        expect(nombres.every(Boolean), app).toBe(true);
        const cuenta = nombres.map(nm => r.filter(x => x.s === nm).length);
        expect(cuenta, app).toEqual(g.plan.map(([, n]) => n));
        for (const [id, , lectura] of g.plan) if (lectura) expect(Object.keys(lec).length, `${app} ${id}`).toBeGreaterThan(0);
      }
    }
  });

  it('la respuesta correcta sigue siendo la del banco aunque se barajen las opciones', () => {
    const sim = simuladorDe('simulador-paa');
    const { r } = armarGratis(sim, GRATIS['simulador-paa']);
    for (const x of r) {
      const orig = sim.BANCO.REACTIVOS.find(b => b.enunciado === x.e && b.opciones.length === x.o.length && b.opciones.every(o => x.o.includes(o)));
      expect(orig).toBeTruthy();
      expect(x.o[x.k]).toBe(orig.opciones[orig.correcta]);
    }
  });

  it('página: título con la frase exacta, canonical, Lo esencial, FAQ con schema, compra arriba y solo 10 preguntas', async () => {
    const r = await pedir('/simulador-paa/gratis/');
    expect(r.status).toBe(200);
    expect(r.headers.get('cache-control')).toBe('no-store');
    const html = await r.text();
    // tituloSeo quita «| Vorka México» cuando el título pasa de 65 letras (Google lo cortaría)
    expect(html).toContain('<title>Simulador PAA gratis 2027: 10 preguntas con resultado</title>');
    expect(html).toContain('rel="canonical" href="https://vorka.mx/simulador-paa/gratis/"');
    expect(html).toContain('Lo esencial');
    expect(html).toContain('"@type":"FAQPage"');
    expect(html).toContain('"@type":"BreadcrumbList"');
    expect(html).toContain('class="ca-caja"');                       // tarjeta de compra con precio
    expect(html).toContain('id="barra-compra"');                     // barra fija del celular
    expect(html).toContain('href="/simulador-paa/?plan=paquete#comprar"');
    expect(html).not.toContain('Antes, haz el simulacro gratis');     // no se enlaza a sí misma
    const sd = datosDe(html);
    expect(sd.gratis).toBe(true);
    expect(sd.r).toHaveLength(10);
    expect(sd.ruta).toBe('/simulador-paa/');
    // sin el banco: no viaja nada más que las 10 del intento
    expect((html.match(/"pa":\[/g) || []).length).toBe(10);
    expect(html.length).toBeLessThan(400_000);
  });

  it('cada visita trae preguntas distintas', async () => {
    const a = datosDe(await (await pedir('/simulador-unam/gratis/')).text()).r.map(x => x.e).join('|');
    const b = datosDe(await (await pedir('/simulador-unam/gratis/')).text()).r.map(x => x.e).join('|');
    expect(a).not.toBe(b);
  });

  it('existe para los 8 simuladores; sin diagonal redirige; un simulador que no existe da 404', async () => {
    for (const app of Object.keys(GRATIS)) {
      const r = await pedir(`/${app}/gratis/`);
      expect(r.status, app).toBe(200);
      const html = await r.text();
      expect(html, app).toContain(`<title>${GRATIS[app].frase} 2027: 10 preguntas con resultado`);
      expect(html, app).toContain(`rel="canonical" href="https://vorka.mx/${app}/gratis/"`);
    }
    const r = await pedir('/simulador-paa/gratis');
    expect(r.status).toBe(301);
    expect(r.headers.get('location')).toBe('https://vorka.mx/simulador-paa/gratis/');
    expect((await pedir('/simulador-nada/gratis/')).status).toBe(404);
  });

  it('la página de venta y las de investigación enlazan al simulacro gratis', async () => {
    expect(await (await pedir('/simulador-paa/')).text()).toContain('href="/simulador-paa/gratis/"');
    expect(await (await pedir('/simulador-piense-ii/')).text()).toContain('href="/simulador-piense-ii/gratis/"');
    expect(await (await pedir('/simulador-paa/udem/')).text()).toContain('href="/simulador-paa/gratis/"');
  });

  it('sitemap: un simulacro gratis por simulador a la venta', async () => {
    const xml = await (await sitemapTienda(env)).text();
    for (const app of Object.keys(GRATIS)) expect(xml, app).toContain(`<loc>https://vorka.mx/${app}/gratis/</loc>`);
    env.DB.raw.exec("UPDATE products SET activo = 0 WHERE slug LIKE 'simulador-excoba%'");
    expect(await (await sitemapTienda(env)).text()).not.toContain('/simulador-excoba/gratis/');
  });

  it('el correo opcional guarda las 20 respuestas y dice «simulacro gratis»', async () => {
    const resultados = Array.from({ length: 20 }, (_, i) => ({ s: i < 10 ? 'Matemáticas' : 'Lectura', t: `Tema ${i % 3}`, c: 'Consejo', ok: i < 6 ? 0 : 1 }));
    const r = await pedir('/api/simulador/prueba', { metodo: 'POST', body: JSON.stringify({ app: 'simulador-paa', simulacro: true, nombre: 'Ana López', email: 'ana@mail.com', acepto: true, resultados }) });
    expect(r.status).toBe(200);
    const fila = env.DB.raw.prepare("SELECT resultado FROM simulador_diagnosticos WHERE email = 'ana@mail.com'").get();
    const res = JSON.parse(fila.resultado);
    expect(res).toMatchObject({ prueba: true, simulacro: true, global: 14, de: 20, reforzar: 'Matemáticas' });
  });
});
