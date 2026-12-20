// La manada de los simuladores (dic 2026): Vorka Wolf (mentor) y el lobito de cada estudiante, con racha, semana y logros.
// La lógica del cliente (simulador/logica.js) se prueba en node con vm; las páginas, con el worker.
import { describe, it, expect, beforeEach } from 'vitest';
import vm from 'node:vm';
import { existsSync } from 'node:fs';
import { d1 } from './d1.js';
import worker from '../src/index.js';
import { loboSVG, loboValido, PELAJES, ACCESORIOS, PLAYERAS, ANIMOS } from '../src/simulador/lobo.js';
import { crearOrden, aplicarPago } from '../src/modelo.js';
import { cookieAcceso } from '../src/simulador/index.js';
import { LOGICA_JS, APP_JS, LOBO_JS } from '../src/simulador/cliente.generado.js';
import { UNIVERSIDADES } from '../src/simulador/paa-universidades.js';

const ctx = {}; vm.createContext(ctx); vm.runInContext(LOGICA_JS, ctx);
const L = ctx.SIM_LOGICA;

describe('los lobitos (lobo.js)', () => {
  it('cada combinación tiene su ilustración en /assets/simulador/manada/', () => {
    for (const pelaje of Object.keys(PELAJES)) for (const playera of Object.keys(PLAYERAS)) for (const animo of ANIMOS) {
      const s = loboSVG({ pelaje, playera, animo });
      const archivo = s.match(/src="\/assets\/simulador\/manada\/([^"]+)"/)[1];
      expect(existsSync(new URL(`../../assets/simulador/manada/${archivo}`, import.meta.url))).toBe(true);
    }
    for (const animo of ANIMOS) expect(existsSync(new URL(`../../assets/simulador/manada/vorka-wolf-${animo}.webp`, import.meta.url))).toBe(true);
  });
  it('Vorka Wolf es siempre el mismo y lleva su nombre', () => {
    expect(loboSVG({ mentor: true, animo: 'pensando' })).toContain('vorka-wolf-pensando.webp');
    expect(loboSVG({ mentor: true, animo: 'pensando' })).toContain('alt="Vorka Wolf"');
    expect(loboSVG({ mentor: true, pelaje: 'gris' })).toBe(loboSVG({ mentor: true }));
  });
  it('valores desconocidos caen en los de siempre y el nombre se escapa', () => {
    const s = loboSVG({ pelaje: 'x', playera: 'z', animo: 'w', titulo: '<b>Toto</b>' });
    expect(s).toContain('lobito-gris-morado-tranquilo.webp');
    expect(s).toContain('alt="bToto/b"');
  });
  it('el cliente lleva la misma manada (window.LOBO) que el servidor', () => {
    const c = {}; vm.createContext(c); vm.runInContext(LOBO_JS, c);
    expect(c.LOBO.loboSVG({ pelaje: 'canela', animo: 'feliz' })).toBe(loboSVG({ pelaje: 'canela', animo: 'feliz' }));
    expect(APP_JS.startsWith(LOBO_JS)).toBe(true);
  });
});

describe('racha, semana y logros', () => {
  const hoy = '2026-12-02';   // miércoles
  it('la racha cuenta días seguidos que terminan hoy o ayer', () => {
    expect(L.racha([], hoy)).toBe(0);
    expect(L.racha(['2026-11-30', '2026-12-01', '2026-12-02', '2026-12-02'], hoy)).toBe(3);
    expect(L.racha(['2026-11-30', '2026-12-01'], hoy)).toBe(2);   // ayer cuenta: hoy aún puede seguirla
    expect(L.racha(['2026-11-29', '2026-11-30'], hoy)).toBe(0);
    expect(L.mejorRacha(['2026-11-01', '2026-11-02', '2026-11-03', '2026-11-10'])).toBe(3);
  });
  it('la semana va de lunes a domingo', () => {
    expect(L.diasSemana(['2026-11-29', '2026-11-30', '2026-12-01', '2026-12-01'], hoy)).toBe(2);
    expect(L.diasSemana(['2026-11-30'], '2026-12-06')).toBe(1);
  });
  it('el ánimo del lobito en el inicio', () => {
    expect(L.animoInicio([], hoy)).toBe('tranquilo');
    expect(L.animoInicio([hoy], hoy)).toBe('feliz');
    expect(L.animoInicio(['2026-11-30', '2026-12-01', hoy], hoy)).toBe('festejo');
    expect(L.animoInicio(['2026-12-01'], hoy)).toBe('tranquilo');
    expect(L.animoInicio(['2026-11-29'], hoy)).toBe('cansado');
    expect([L.animoMedidor(80), L.animoMedidor(50), L.animoMedidor(20)]).toEqual(['festejo', 'feliz', 'pensando']);
  });
  it('los logros salen del historial de la cuenta', () => {
    const sec = n => [{ total: n }];
    const historial = [   // el más reciente primero
      { modo: 'completo', global: 560, meta: 550, confianza: 72, secciones: sec(60) },
      { modo: 'seccion', secciones: sec(10) },
      { modo: 'completo', global: 520, meta: 550, confianza: 40, secciones: sec(60) },
    ];
    const g = Object.fromEntries(L.logros(historial, ['2026-11-28', '2026-11-29', '2026-11-30'], 600).map(x => [x.id, x.ok]));
    expect(g).toMatchObject({ arranque: true, simulacro: true, racha3: true, racha7: false, cien: true, quinientas: false, sube: true, listo: true, meta: true, examen: false });
    expect(L.logros([], [], 600).every(x => !x.ok)).toBe(true);
  });
});

describe('páginas', () => {
  let env;
  const pedir = ruta => worker.fetch(new Request(`https://vorka.mx${ruta}`, { redirect: 'manual', headers: { 'user-agent': 'Mozilla/5.0' } }), env);
  beforeEach(() => { env = { DB: d1(), SITE_URL: 'https://vorka.mx', DOWNLOAD_TOKEN_SECRET: 's'.repeat(64) }; env.DB.raw.exec('UPDATE products SET activo = 1'); });

  it('la página de venta presenta a la manada y guarda la universidad que trae la liga', async () => {
    const html = await (await pedir('/simulador-paa/')).text();
    expect(html).toContain('id="manada"');
    expect(html).toContain('Si fallas, te da una pista');
    expect(html).toContain('vk_uni_pendiente');
    expect(html).toContain('var LOBO');   // la prueba de 3 preguntas también lleva a Vorka Wolf
  });
  it('cada universidad del PAA lleva su clave en la compra para dejarla elegida en la app', async () => {
    for (const k of Object.keys(UNIVERSIDADES)) {
      const html = await (await pedir(`/simulador-paa/${k}/`)).text();
      expect(html).toContain(`/simulador-paa/?plan=paquete&amp;uni=${k}#comprar`.replace('&amp;', html.includes('&amp;uni=') ? '&amp;' : '&'));
      expect(html).toContain('Al entrar,');
    }
  });
});

describe('la manada en la cuenta (migración 0103)', () => {
  let env, cookie;
  const hoy = new Date().toISOString().slice(0, 10);
  beforeEach(async () => {
    env = { DB: d1(), SITE_URL: 'https://vorka.mx', DOWNLOAD_TOKEN_SECRET: 's'.repeat(64) };
    env.DB.raw.exec('UPDATE products SET activo = 1');
    const o = await crearOrden(env, { items: [{ slug: 'simulador-paa' }], email: 'Ana@mail.com', nombre: 'Ana López' });
    await aplicarPago(env, o.id, { resultado: 'aprobado', monto_centavos: o.monto_centavos ?? 24900, moneda: 'MXN', metodo_pago: 'card' });
    cookie = (await cookieAcceso(env, o.id, Date.now() + 864e5)).split(';')[0];
  });
  const pedir = (ruta, body) => worker.fetch(new Request(`https://vorka.mx${ruta}`, { method: body ? 'POST' : 'GET', headers: { cookie, 'content-type': 'application/json' }, body: body ? JSON.stringify(body) : undefined }), env);

  it('los días y el lobito se guardan en la cuenta y regresan en /yo', async () => {
    expect((await pedir('/api/simulador-paa/dia', { dia: hoy })).status).toBe(200);
    expect((await pedir('/api/simulador-paa/dia', { dia: hoy })).status).toBe(200);   // repetido no duplica
    expect((await pedir('/api/simulador-paa/lobo', { pelaje: 'canela', accesorio: 'gorra', playera: 'rojo', nombre: 'Luna<script>' })).status).toBe(200);
    const yo = await (await pedir('/api/simulador-paa/yo')).json();
    expect(yo.dias).toEqual([hoy]);
    expect(yo.lobo).toEqual({ pelaje: 'canela', accesorio: 'ninguno', playera: 'rojo', nombre: 'Lunascript' });
  });
  it('rechaza días lejanos o mal escritos y lobitos que no existen', async () => {
    expect((await pedir('/api/simulador-paa/dia', { dia: '2020-01-01' })).status).toBe(400);
    expect((await pedir('/api/simulador-paa/dia', { dia: 'hoy' })).status).toBe(400);
    expect((await pedir('/api/simulador-paa/lobo', { pelaje: 'dorado' })).status).toBe(400);
    expect(loboValido({ pelaje: 'gris', accesorio: 'capa', playera: 'x' })).toEqual({ pelaje: 'gris', accesorio: 'ninguno', playera: 'morado', nombre: '' });
  });
  it('sin acceso no guarda nada', async () => {
    cookie = '';
    expect((await pedir('/api/simulador-paa/dia', { dia: hoy })).status).toBe(401);
  });
});

describe('cupón de la prueba gratis (15 % por 24 horas)', () => {
  it('da un código de un solo uso que vence en 24 horas y sirve en la compra', async () => {
    const env = { DB: d1(), SITE_URL: 'https://vorka.mx', DOWNLOAD_TOKEN_SECRET: 's'.repeat(64) };
    const pedir = body => worker.fetch(new Request('https://vorka.mx/api/simulador/prueba/codigo', { method: 'POST', headers: { 'content-type': 'application/json', 'cf-connecting-ip': '1.2.3.4' }, body: JSON.stringify(body) }), env);
    const r = await pedir({ app: 'simulador-paa' });
    expect(r.status).toBe(200);
    const j = await r.json();
    expect(j.codigo).toMatch(/^PR-[A-Z2-9]{6}$/);
    expect(j.pct).toBe(15);
    expect(Math.abs(Date.parse(j.hasta) - Date.now() - 24 * 3600e3)).toBeLessThan(60e3);
    const f = env.DB.raw.prepare('SELECT pct, max_usos, activo FROM codigos_descuento WHERE codigo = ?').get(j.codigo);
    expect(f).toEqual({ pct: 15, max_usos: 1, activo: 1 });
    expect((await pedir({ app: 'otro' })).status).toBe(404);
    for (let i = 0; i < 4; i++) await pedir({ app: 'simulador-paa' });
    expect((await pedir({ app: 'simulador-paa' })).status).toBe(429);   // máximo 5 por IP al día
  });
});
