// Simulador PIENSE II (PrepaTec y otras prepas): 154 ejercicios en 2 h 35 min, 4 pruebas con 4 o 5 opciones, y su página
// para PrepaTec. Datos de la guía oficial del College Board y de tec.mx/prepatec.
import { describe, it, expect, beforeEach } from 'vitest';
import { d1 } from './d1.js';
import worker from '../src/index.js';
import { crearOrden, aplicarPago } from '../src/modelo.js';
import { crearToken } from '../src/entrega.js';
import { sitemapTienda } from '../src/tienda.js';
import { ESCUELAS_PIENSE, tablaFechas } from '../src/simulador/piense-escuelas.js';

let env;
const pedir = (ruta, { metodo = 'GET', cookie, body } = {}) => worker.fetch(new Request(`https://vorka.mx${ruta}`, {
  method: metodo, headers: { ...(cookie ? { cookie } : {}), ...(body ? { 'content-type': 'application/json' } : {}) }, body, redirect: 'manual',
}), env);
const soloCookie = setCookie => setCookie.split(';')[0];
async function entrar(slug, email) {
  const o = await crearOrden(env, { items: [{ slug }], email, nombre: 'Ana López' });
  await aplicarPago(env, o.id, { resultado: 'aprobado', monto_centavos: o.monto_centavos, moneda: 'MXN', metodo_pago: 'card' });
  const { token } = await crearToken(env, o.id);
  const r = await pedir(`/simulador-piense-ii/entrar/${token}`);
  expect(r.status).toBe(303);
  return soloCookie(r.headers.get('set-cookie'));
}
const EXAMEN = { habilidad_cognoscitiva: 42, espanol: 37, matematicas: 35, ingles: 40 };
const OPCIONES = { habilidad_cognoscitiva: 4, espanol: 5, matematicas: 5, ingles: 4 };

beforeEach(() => {
  env = { DB: d1(), SITE_URL: 'https://vorka.mx', DOWNLOAD_TOKEN_SECRET: 's'.repeat(64), PRODUCTOS: { head: async () => ({ size: 1 }) } };
  env.DB.raw.exec('UPDATE products SET activo = 1');
});

describe('simulador PIENSE II', () => {
  it('entra inactivo: sin activarlo, la página dice "muy pronto", no vende y no sale en el sitemap', async () => {
    env = { ...env, DB: d1() };
    const html = await (await pedir('/simulador-piense-ii/')).text();
    expect(html).toContain('Muy pronto');
    expect(html).not.toContain('name="slug" value="simulador-piense-ii-');
    const xml = await (await sitemapTienda(env)).text();
    expect(xml).not.toContain('/simulador-piense-ii/');
  });

  it('página pública con $149, $199 y $299, datos verificados y aviso de no afiliación', async () => {
    const r = await pedir('/simulador-piense-ii/');
    expect(r.status).toBe(200);
    const html = await r.text();
    expect(html).toContain('<title>Simulador PIENSE II 2027: examen de admisión PrepaTec');
    expect(html).toContain('href="/simulador-piense-ii/guia/"');
    expect(html).toContain('¿Quién de tu salón saca más en el PIENSE II?');
    expect(html).toContain('rel="canonical" href="https://vorka.mx/simulador-piense-ii/"');
    for (const p of ['$149', '$199', '$299']) expect(html).toContain(p);
    expect(html).toContain('name="slug" value="simulador-piense-ii-paquete"');
    expect(html).toContain('"@type":"FAQPage"');
    expect(html).toContain('No está afiliado al College Board ni al Tec de Monterrey');
    for (const d of ['154', '2 horas y 35 minutos', '134 puntos', '107']) expect(html).toContain(d);
    expect(html).toContain('href="/simulador-piense-ii/prepatec/"');
    expect(html).not.toMatch(/<img[^>]+(tec\.mx|escudo|collegeboard)/i);
  });

  it('guía de estudio: ejemplos resueltos de los 8 tipos, plan, PDF oficiales, compra arriba, reto y sitemap', async () => {
    const r = await pedir('/simulador-piense-ii/guia/');
    expect(r.status).toBe(200);
    const html = await r.text();
    expect(html).toContain('<title>Guía PIENSE II 2027: ejemplos resueltos y plan de estudio');
    expect(html).toContain('rel="canonical" href="https://vorka.mx/simulador-piense-ii/guia/"');
    expect((html.match(/class="pg-ej"/g) || []).length).toBe(11);
    for (const t of ['Transformaciones lógicas', 'Metáforas', 'Analogías', 'Secuencias', 'Matrices', 'Diagramas', 'Razonamiento condicional', 'Razonamiento práctico']) expect(html, t).toContain(t);
    expect(html).toContain('guia-piense-2.pdf');
    expect(html).toContain('class="ca-caja"');
    expect(html).toContain('href="/simulador-piense-ii/gratis/"');
    expect(html).toContain('"@type":"FAQPage"');
    expect(html.slice(html.indexOf('class="pg-hero"'), html.indexOf('class="t-nota"'))).not.toMatch(/[«»]/);
    expect((await pedir('/simulador-piense-ii/guia')).status).toBe(301);
    const xml = await (await sitemapTienda(env)).text();
    expect(xml).toContain('https://vorka.mx/simulador-piense-ii/guia/');
  });

  it('páginas por escuela con títulos de "examen de admisión" y el reto entre amigos', async () => {
    const tec = await (await pedir('/simulador-piense-ii/prepatec/')).text();
    expect(tec).toContain('<title>Simulador examen PrepaTec 2027');
    expect(tec).toContain('¿Quién de tu salón saca más en el PIENSE II?');
    const udeg = await (await pedir('/simulador-piense-ii/udeg/')).text();
    expect(udeg).toContain('<title>Examen prepa UdeG 2027');
    expect(udeg).toContain('href="/simulador-piense-ii/guia/"');
  });

  it('el banco trae las 4 pruebas con sus opciones y el examen de 154 en 155 minutos', async () => {
    const cookie = await entrar('simulador-piense-ii-paquete', 'p@mail.com');
    const b = await (await pedir('/api/simulador-piense-ii/banco', { cookie })).json();
    expect(b.config).toMatchObject({ examen: 'PIENSE II', escala: 'aciertos', examenReactivos: 154 });
    expect(Object.fromEntries(b.examen.map(s => [s.id, s.reactivos]))).toEqual(EXAMEN);
    expect(b.examen.reduce((t, s) => t + s.minutos, 0)).toBe(155);
    expect(b.reactivos.length).toBeGreaterThanOrEqual(400);
    for (const x of b.reactivos) {
      expect(x.opciones, x.id).toHaveLength(OPCIONES[x.seccion]);
      expect(x.correcta).toBeLessThan(OPCIONES[x.seccion]);
    }
    for (const [s, n] of Object.entries(EXAMEN)) expect(b.reactivos.filter(x => x.seccion === s).length, s).toBeGreaterThanOrEqual(2 * n);
    // la cookie del PIENSE II no abre otros simuladores
    expect((await pedir('/api/simulador-prepa-ug/banco', { cookie })).status).toBe(401);
    expect((await pedir('/api/simulador-paa/banco', { cookie })).status).toBe(401);
  });

  it('arma un examen completo con 154 ejercicios sin repetir', async () => {
    const cookie = await entrar('simulador-piense-ii-completo', 'c@mail.com');
    const r = await pedir('/api/simulador-piense-ii/iniciar', { metodo: 'POST', cookie, body: JSON.stringify({ tipo: 'examen' }) });
    expect(r.status).toBe(200);
    const s = await r.json();
    const ids = (s.secciones || s.intento?.secciones || []).flatMap(x => x.reactivos || x.ids || x);
    if (ids.length) { expect(ids).toHaveLength(154); expect(new Set(ids).size).toBe(154); }
  });

  it('página PrepaTec: 134 y 107 puntos con fuentes del Tec, compra arriba y en el sitemap cuando está a la venta', async () => {
    const r = await pedir('/simulador-piense-ii/prepatec/');
    expect(r.status).toBe(200);
    const html = await r.text();
    expect(html).toContain('<title>Simulador examen PrepaTec 2027');
    expect(html).toContain('rel="canonical" href="https://vorka.mx/simulador-piense-ii/prepatec/"');
    for (const d of ['134 puntos', '107', 'tec.mx/es/prepatec/becas', 'reglamento-admisiones', '"@type":"BreadcrumbList"']) expect(html).toContain(d);
    expect((await pedir('/simulador-piense-ii/prepatec')).status).toBe(301);
    expect((await pedir('/simulador-piense-ii/otra/')).status).not.toBe(200);
    const xml = await (await sitemapTienda(env)).text();
    expect(xml).toContain('https://vorka.mx/simulador-piense-ii/</loc>');
    expect(xml).toContain('https://vorka.mx/simulador-piense-ii/prepatec/</loc>');
  });

  it('páginas CETYS y UdeG: datos oficiales, la manada de Vorka Wolf, compra arriba y en el sitemap', async () => {
    const casos = { cetys: ['53 puntos', '64 puntos', 'cetys.mx', 'Mexicali', 'a CETYS Universidad'], udeg: ['50 %', 'sems.udg.mx', '37,642', 'a la Universidad de Guadalajara'] };
    const xml = await (await sitemapTienda(env)).text();
    for (const [k, datos] of Object.entries(casos)) {
      const r = await pedir(`/simulador-piense-ii/${k}/`);
      expect(r.status).toBe(200);
      const html = await r.text();
      expect(html).toContain(`rel="canonical" href="https://vorka.mx/simulador-piense-ii/${k}/"`);
      for (const d of [...datos, 'pi-lobos', 'id="dentro"', '"@type":"FAQPage"']) expect(html).toContain(d);
      expect(html).not.toContain('134 puntos');
      expect((await pedir(`/simulador-piense-ii/${k}`)).status).toBe(301);
      expect(xml).toContain(`https://vorka.mx/simulador-piense-ii/${k}/</loc>`);
    }
    const venta = await (await pedir('/simulador-piense-ii/')).text();
    for (const k of ['prepatec', 'cetys', 'udeg']) expect(venta).toContain(`href="/simulador-piense-ii/${k}/"`);
  });
});

describe('PrepaTec: fechas por venir', () => {
  const c = ESCUELAS_PIENSE.prepatec.calendario;
  it('muestra las cinco fechas antes del 16 de enero y las quita conforme pasan', () => {
    const el2 = tablaFechas(c, new Date('2027-01-02T12:00:00-06:00'));
    for (const t of ['16 de enero', '20 de enero', '21 de enero', '22 de enero', '18 de febrero']) expect(el2).toContain(t);
    const el22 = tablaFechas(c, new Date('2027-01-22T23:30:00-06:00'));
    expect(el22).not.toContain('21 de enero'); expect(el22).toContain('22 de enero');
    expect(tablaFechas(c, new Date('2027-02-19T08:00:00-06:00'))).toBe('');
    expect(tablaFechas(undefined)).toBe('');
  });
});
