// Aciertos UNAM por carrera y plantel (src/simulador/unam-aciertos.js, datos oficiales de la DGAE)
import { describe, it, expect, beforeEach } from 'vitest';
import { d1 } from './d1.js';
import worker from '../src/index.js';
import { MINIMOS_UNAM } from '../src/simulador/datos/unam-minimos.js';
import { CARRERAS, conPagina, slugCarrera, MINIMO_PAGINA } from '../src/simulador/unam-aciertos.js';

let env;
const pedir = ruta => worker.fetch(new Request(`https://vorka.mx${ruta}`, { redirect: 'manual' }), env);
beforeEach(() => { env = { DB: d1(), SITE_URL: 'https://vorka.mx' }; });

describe('datos de la DGAE', () => {
  it('son los 220 programas, en 4 áreas, con mínimos de 40 a 111', () => {
    expect(MINIMOS_UNAM).toHaveLength(220);
    expect(new Set(MINIMOS_UNAM.map(r => r[0]))).toEqual(new Set([1, 2, 3, 4]));
    const m = MINIMOS_UNAM.map(r => r[4]);
    expect(Math.min(...m)).toBe(40); expect(Math.max(...m)).toBe(111);
    expect(CARRERAS['medico-cirujano'].programas.map(p => p.minimo)).toEqual([111, 106, 105]);
    expect(slugCarrera('Química Farmacéutico Biológica')).toBe('quimica-farmaceutico-biologica');
  });
});

describe('páginas', () => {
  it('la general trae los 220 programas, calculadora, fuente y FAQ', async () => {
    const r = await pedir('/simulador-unam/aciertos/');
    expect(r.status).toBe(200);
    const h = await r.text();
    expect((h.match(/data-min="/g) || []).length).toBe(220);
    expect(h).toContain('id="ua-tus"');
    expect(h).toContain('escolar.unam.mx/Licenciatura2026/oferta_lugares/cortes_minimos.html');
    expect(h).toContain('"FAQPage"');
    expect(h).toContain('href="/simulador-unam/aciertos/medico-cirujano/"');
    expect((await pedir('/simulador-unam/aciertos')).status).toBe(301);
  });

  it('una carrera trae sus planteles; las de poca demanda no tienen página', async () => {
    const h = await (await pedir('/simulador-unam/aciertos/medico-cirujano/')).text();
    expect(h).toContain('<title>¿Cuántos aciertos pide la UNAM para Medicina? Mínimo 105 a 111');
    expect(h).toContain('<link rel="canonical" href="https://vorka.mx/simulador-unam/aciertos/medico-cirujano/">');
    expect(h).toContain('href="/simulador-unam/area-2/"');
    expect((h.match(/data-min="/g) || []).length).toBe(3);
    expect(h).toContain('Área 2');
    const baja = Object.entries(CARRERAS).find(([, c]) => c.max < MINIMO_PAGINA)[0];
    expect((await pedir(`/simulador-unam/aciertos/${baja}/`)).status).not.toBe(200);
    expect(conPagina()).toContain('derecho');
    expect(await (await pedir('/tienda/sitemap.xml')).text()).toContain('/simulador-unam/aciertos/derecho/');
    expect(await (await pedir('/simulador-unam/')).text()).toContain('href="/simulador-unam/aciertos/medico-cirujano/"');
    expect(await (await pedir('/simulador-paa/')).text()).toContain('href="/simulador-paa/calculadora/"');
  });
});

describe('nombres cortos y canonical (dic 2026)', () => {
  it('cada carrera usa el nombre con que se busca y su propia URL canónica; ningún título pasa de 66', async () => {
    const h = await (await pedir('/simulador-unam/aciertos/medicina-veterinaria-y-zootecnia/')).text();
    expect(h).toContain('<title>¿Cuántos aciertos pide la UNAM para Veterinaria?');
    expect(h).toContain('class="ua-resp"');
    expect(h).toContain('<link rel="canonical" href="https://vorka.mx/simulador-unam/aciertos/medicina-veterinaria-y-zootecnia/">');
    const { tituloCarrera } = await import('../src/simulador/unam-aciertos.js');
    for (const s of conPagina()) expect(tituloCarrera(s).length, s).toBeLessThanOrEqual(66);
    expect(await (await pedir('/simulador-unam/aciertos/comunicacion/')).text()).toContain('href="/simulador-unam/aciertos/ciencias-de-la-comunicacion/"');
    expect(await (await pedir('/simulador-ipn/aciertos/medicina/')).text()).toContain('<link rel="canonical" href="https://vorka.mx/simulador-ipn/aciertos/medicina/">');
  });
});

describe('UNAM por área', () => {
  it('las 4 áreas tienen página con materias, carreras, compra, FAQ y sitemap', async () => {
    env.DB.raw.exec('UPDATE products SET activo = 1');
    const sitemap = await (await pedir('/tienda/sitemap.xml')).text();
    for (const a of [1, 2, 3, 4]) {
      const r = await pedir(`/simulador-unam/area-${a}/`);
      expect(r.status).toBe(200);
      const h = await r.text();
      expect(h).toContain(`<title>Simulador UNAM Área ${a} 2027`);
      expect(h).toContain(`<link rel="canonical" href="https://vorka.mx/simulador-unam/area-${a}/">`);
      expect(h).toContain('"FAQPage"');
      expect(h).toContain('class="ca-caja"');
      expect(h).toContain('120 · 3 h');
      expect(sitemap).toContain(`/simulador-unam/area-${a}/`);
    }
    const h2 = await (await pedir('/simulador-unam/area-2/')).text();
    expect(h2).toContain('href="/simulador-unam/aciertos/medico-cirujano/"');
    expect(h2).not.toContain('href="/simulador-unam/aciertos/derecho/"');
    expect((await pedir('/simulador-unam/area-2')).status).toBe(301);
    expect((await pedir('/simulador-unam/area-5/')).status).not.toBe(200);
    expect(await (await pedir('/simulador-unam/')).text()).toContain('href="/simulador-unam/area-3/"');
    expect(await (await pedir('/simulador-excoba/')).text()).toContain('<h3>EXCOBA UAQ</h3>');
  });
});

describe('compra arriba en las páginas de investigación', () => {
  it('cada página trae precio y «Comprar» en la parte de arriba y la barra fija', async () => {
    env.DB.raw.exec('UPDATE products SET activo = 1');
    for (const [ruta, app] of [['/simulador-unam/aciertos/medico-cirujano/', 'simulador-unam'], ['/simulador-unam/aciertos/', 'simulador-unam'],
      ['/simulador-paa/udem/', 'simulador-paa'], ['/simulador-paa/calculadora/', 'simulador-paa'], ['/simulador-exani-ii/buap/', 'simulador-exani-ii'], ['/simulador-excoba/uaq/', 'simulador-excoba']]) {
      const h = await (await pedir(ruta)).text();
      const caja = h.indexOf('class="ca-caja"');
      expect(caja, ruta).toBeGreaterThan(0);
      expect(caja, ruta).toBeLessThan(h.indexOf('class="t-sec'));   // dentro del inicio, antes de la primera sección
      expect(h, ruta).toContain(`href="/${app}/?plan=paquete#comprar"`);
      expect(h, ruta).toMatch(/class="ca-precio">\s*<p><b class="num">\$\d/);
      expect(h, ruta).toContain('id="barra-compra"');
    }
  });
});
