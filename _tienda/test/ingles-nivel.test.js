// Test de nivel de inglés gratis (/simulador-ingles/test-de-nivel/): 4 bloques de 6 preguntas propias de Inglés, de A1 a B2.
import { describe, it, expect, beforeEach } from 'vitest';
import vm from 'node:vm';
import { d1 } from './d1.js';
import worker from '../src/index.js';
import { sitemapTienda } from '../src/tienda.js';
import { simuladorDe } from '../src/simulador/index.js';
import { PASOS } from '../src/simulador/embudo.js';
import { armarNivel, sirveNivel, RUTA_NIVEL, POR_NIVEL, PASA, PLAN_NIVEL, RESULTADOS } from '../src/simulador/ingles-nivel.js';

let env;
const pedir = (ruta, { metodo = 'GET', body } = {}) => worker.fetch(new Request(`https://vorka.mx${ruta}`, {
  method: metodo, headers: body ? { 'content-type': 'application/json', 'cf-connecting-ip': '1.2.3.4' } : {}, body, redirect: 'manual',
}), env);
beforeEach(() => {
  env = { DB: d1(), SITE_URL: 'https://vorka.mx', DOWNLOAD_TOKEN_SECRET: 's'.repeat(64), PRODUCTOS: { head: async () => ({ size: 1 }) } };
  env.DB.raw.exec('UPDATE products SET activo = 1');
});

describe('test de nivel de inglés', () => {
  const sim = simuladorDe('simulador-ingles');
  it('arma 6 preguntas por nivel, en orden, sin repetir y con la respuesta del banco', () => {
    for (let vez = 0; vez < 30; vez++) {
      const r = armarNivel(sim);
      expect(r.map(x => x.n)).toEqual([1, 2, 3, 4].flatMap(n => Array(POR_NIVEL).fill(n)));
      expect(new Set(r.map(x => x.e + [...x.o].sort().join('|'))).size).toBe(POR_NIVEL * 4);
      for (const x of r) {
        const orig = sim.BANCO.REACTIVOS.find(b => b.opciones && b.enunciado.replace(/ \/ /g, '\n') === x.e.replace(/ \/ /g, '\n') && b.nivel === x.n && b.opciones[b.correcta] === x.o[x.k] && b.opciones.every(o => x.o.includes(o)));
        expect(orig, x.e).toBeTruthy();
        expect(x.rg).toBeTruthy();
        expect(x.rg).not.toMatch(/\{[A-E]\}/);
      }
    }
  });
  it('cada nivel tiene preguntas de sobra para repetirlo', () => {
    for (const n of [1, 2, 3, 4]) for (const [s, c] of PLAN_NIVEL)
      expect(sim.BANCO.REACTIVOS.filter(x => x.nivel === n && x.seccion === s && sirveNivel(x)).length, `${n} ${s}`).toBeGreaterThanOrEqual(c * 6);
  });
  it('la página trae SEO, compra y el test, y no manda más preguntas que las del intento', async () => {
    const r = await pedir(RUTA_NIVEL), h = await r.text();
    expect(r.status).toBe(200);
    expect(r.headers.get('cache-control')).toBe('no-store');
    expect(h).toContain('<title>Test de nivel de inglés gratis: descubre si eres A1, A2, B1 o B2</title>');
    expect(h).toContain(`rel="canonical" href="https://vorka.mx${RUTA_NIVEL}"`);
    expect(h.match(/<h1/g)).toHaveLength(1);
    for (const t of ['FAQPage', 'BreadcrumbList', 'Quiz']) expect(h).toContain(`"@type":"${t}"`);
    expect(h).toContain('class="ca-caja"');
    expect(h).toContain('no un certificado');
    const ctx = {}; vm.runInNewContext(h.match(/window\.SN=(\{.*?\});/s)[0].replace('window.', ''), ctx);
    expect(ctx.SN.r).toHaveLength(24);
    expect(ctx.SN.pasa).toBe(PASA);
    expect(ctx.SN.res).toHaveLength(RESULTADOS.length);
    for (const p of h.match(/paso\('([a-z_]+)'\)/g).map(x => x.slice(6, -2))) expect(PASOS).toContain(p);
  });
  it('redirige sin diagonal, está en el sitemap y lo enlazan la venta y el simulacro gratis', async () => {
    const r = await pedir(RUTA_NIVEL.slice(0, -1));
    expect([r.status, r.headers.get('location')]).toEqual([301, `https://vorka.mx${RUTA_NIVEL}`]);
    expect(await (await sitemapTienda(env)).text()).toContain(`<loc>https://vorka.mx${RUTA_NIVEL}</loc>`);
    for (const x of ['/simulador-ingles/', '/simulador-ingles/gratis/']) expect(await (await pedir(x)).text(), x).toContain(`href="${RUTA_NIVEL}"`);
    expect(await (await pedir('/simulador-paa/')).text()).not.toContain(RUTA_NIVEL);
  });
  it('el correo opcional guarda el nivel; en otro simulador o con un nivel inventado no', async () => {
    const mandar = (app, nivel, email) => pedir('/api/simulador/prueba', { metodo: 'POST', body: JSON.stringify({ app, nivel, nombre: 'Ana López', email, acepto: true, resultados: [{ s: 'Gramática', t: 'Verbo to be', c: 'x', ok: 0 }] }) });
    const nivelDe = e => JSON.parse(env.DB.raw.prepare('SELECT resultado FROM simulador_diagnosticos WHERE email = ?').get(e).resultado).nivel;
    expect((await mandar('simulador-ingles', 3, 'a@mail.com')).status).toBe(200);
    await mandar('simulador-ingles', 9, 'b@mail.com'); await mandar('simulador-paa', 3, 'c@mail.com');
    expect([nivelDe('a@mail.com'), nivelDe('b@mail.com'), nivelDe('c@mail.com')]).toEqual([3, undefined, undefined]);
  });
});
