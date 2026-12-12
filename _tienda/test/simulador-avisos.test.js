// Avisos de racha de los simuladores (dic 2026, estilo Duolingo): src/simulador/avisos.js
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { d1 } from './d1.js';
import worker from '../src/index.js';
import { crearOrden, aplicarPago } from '../src/modelo.js';
import { cookieAcceso, simuladores } from '../src/simulador/index.js';
import { avisoQueToca, textoAviso, horaHabitual, rachaDe, avisosRacha, ligaBajaAvisos, zonaLiga, caraLobo } from '../src/simulador/avisos.js';

let env, envios, correos;
const pedir = (ruta, { metodo = 'GET', cookie, body } = {}) => worker.fetch(new Request(`https://vorka.mx${ruta}`, {
  method: metodo, redirect: 'manual',
  headers: { ...(cookie ? { cookie } : {}), ...(body ? { 'content-type': 'application/json' } : {}) },
  body: body ? JSON.stringify(body) : undefined,
}), env);
async function comprar(slug, email = 'ana@mail.com') {
  const o = await crearOrden(env, { items: [{ slug }], email, nombre: 'Ana López' });
  await aplicarPago(env, o.id, { resultado: 'aprobado', monto_centavos: o.monto_centavos, moneda: 'MXN', metodo_pago: 'card' });
  return (await cookieAcceso(env, o.id, Date.now() + 864e5)).split(';')[0];
}
const b64u = buf => Buffer.from(buf).toString('base64url');
async function suscripcion() {
  const par = await crypto.subtle.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, true, ['deriveBits']);
  return { endpoint: `https://fcm.googleapis.com/fcm/send/aviso-${'x'.repeat(20)}`, keys: { p256dh: b64u(await crypto.subtle.exportKey('raw', par.publicKey)), auth: b64u(crypto.getRandomValues(new Uint8Array(16))) } };
}
// Hora del centro de México → Date (UTC−6)
const mx = (dia, h, m = 17) => new Date(Date.parse(`${dia}T${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:00Z`) + 6 * 3600e3);
const dias = (email, app, lista, hora = 17) => { for (const d of lista) env.DB.raw.prepare('INSERT INTO simulador_dias (email, app, dia, created_at) VALUES (?,?,?,?)').run(email, app, d, mx(d, hora, 30).toISOString()); };
const aviso = email => env.DB.raw.prepare('SELECT * FROM simulador_avisos WHERE email = ?').get(email);
const pushes = () => envios.filter(e => e.url.startsWith('https://fcm.googleapis.com')).length;

beforeEach(() => {
  env = { DB: d1(), SITE_URL: 'https://vorka.mx', DOWNLOAD_TOKEN_SECRET: 's'.repeat(64), PRODUCTOS: { head: async () => ({ size: 1 }) },
    CORREO: { enviar: async c => { correos.push(c); return { ok: true }; } } };
  env.DB.raw.exec('UPDATE products SET activo = 1');
  envios = []; correos = [];
  vi.stubGlobal('fetch', vi.fn(async (u, op) => { envios.push({ url: String(u), op }); return new Response(null, { status: 201 }); }));
});
afterEach(() => vi.unstubAllGlobals());

describe('qué aviso toca', () => {
  const base = { hoy: '2026-12-15', hora: 18, semana: 2, ultimo: '2026-12-14', racha: 5, rachaPerdida: 5, hora_habitual: 18, enviados: [] };
  it('racha en peligro a su hora y Hora del lobo a las 8; máximo uno de cada uno', () => {
    expect(avisoQueToca(base)).toMatchObject({ tipo: 'riesgo', canal: 'dia' });
    expect(avisoQueToca({ ...base, enviados: ['dia'] })).toBeNull();
    expect(avisoQueToca({ ...base, hora: 20, enviados: ['dia'] })).toMatchObject({ tipo: 'lobo', canal: 'noche' });
    expect(avisoQueToca({ ...base, hora: 20, enviados: ['dia', 'noche'] })).toBeNull();
    expect(avisoQueToca({ ...base, hora: 20, racha: 1 })).toBeNull();             // racha de 1: sin el de la noche
    expect(avisoQueToca({ ...base, hora_habitual: 20, hora: 21, enviados: ['dia'] })).toMatchObject({ tipo: 'ultima' });
  });
  it('si ya practicó hoy, fuera de horario o con plan de estudio ese día, nada', () => {
    expect(avisoQueToca({ ...base, ultimo: '2026-12-15' })).toBeNull();
    expect(avisoQueToca({ ...base, hora: 8, hora_habitual: 8 })).toBeNull();
    expect(avisoQueToca({ ...base, hora: 22 })).toBeNull();
    expect(avisoQueToca({ ...base, estudioHoy: true })).toBeNull();
  });
  it('sin practicar: perdida, escalones cada vez más espaciados y la despedida a los 30 días', () => {
    const sin = d => avisoQueToca({ ...base, ultimo: new Date(Date.parse('2026-12-15T12:00:00Z') - d * 864e5).toISOString().slice(0, 10), racha: 0 });
    expect(sin(2)).toMatchObject({ tipo: 'perdida' });
    expect([3, 4, 5, 6, 7, 10, 14, 21, 29, 30, 31].map(d => sin(d)?.tipo ?? null))
      .toEqual(['inactivo', null, 'inactivo', null, 'inactivo', null, 'inactivo', 'inactivo', null, 'adios', null]);
    expect(avisoQueToca({ ...base, ultimo: '2026-11-15', adios: true })).toBeNull();
  });
  it('el domingo a las 6 de la tarde, el cierre de la Liga a quien jugó', () => {
    const dom = { ...base, hoy: '2026-12-13', ultimo: '2026-12-12', semana: 0 };
    expect(avisoQueToca({ ...dom, liga: { xp: 1 } })).toMatchObject({ tipo: 'liga' });
    expect(avisoQueToca(dom)).toMatchObject({ tipo: 'riesgo' });
  });
  it('hora habitual y racha como en la app', () => {
    expect(horaHabitual([])).toBe(18);
    expect(horaHabitual([16, 16, 19, 7])).toBe(16);
    expect(horaHabitual([6, 6])).toBe(9);
    expect(horaHabitual([23])).toBe(20);
    expect(rachaDe(['2026-12-14', '2026-12-13', '2026-12-11'], '2026-12-14')).toBe(2);
    expect(rachaDe(['2026-12-13'], '2026-12-15')).toBe(0);
  });
});

describe('textos', () => {
  it('ningún texto se queda con {huecos} y usa el nombre del lobito', () => {
    for (const tipo of ['riesgo', 'lobo', 'ultima', 'perdida', 'adios', 'liga'])
      for (const r of [1, 4]) for (let k = 0; k < 12; k++) {
        const t = textoAviso({ tipo, email: `a${k}@x.mx`, hoy: '2026-12-15', n: 'Ana', lobo: 'Rayo', racha: r, rachaPerdida: 6, examen: 'PAA',
          liga: { lugar: 2, n: 10, division: 1, xp: 90, arriba: null } });
        expect(t.titulo + t.cuerpo).not.toMatch(/[{}]|undefined|null|NaN/);
        expect(t.titulo.length).toBeLessThanOrEqual(80);
      }
    for (const paso of [2, 3, 5, 7, 14, 21]) expect(textoAviso({ tipo: 'inactivo', paso, email: 'a@x.mx', hoy: '2026-12-15', racha: 0 }).cuerpo).not.toMatch(/[{}]/);
    const varios = new Set(['01', '02', '03', '04', '05', '06', '07'].map(d => textoAviso({ tipo: 'riesgo', email: 'a@x.mx', hoy: `2026-12-${d}`, racha: 4, lobo: 'Rayo' }).titulo));
    expect(varios.size).toBeGreaterThan(2);                                         // cambia de día a día
  });
  it('cuenta regresiva del examen y la Liga dice dónde vas', () => {
    expect(textoAviso({ tipo: 'riesgo', email: 'a@x.mx', hoy: '2026-12-15', racha: 3, faltanExamen: 20 }).cuerpo).toContain('Faltan 20 días para tu examen');
    expect(zonaLiga({ lugar: 1, n: 10, division: 1 })).toContain('subir a Huella');
    expect(zonaLiga({ lugar: 10, n: 10, division: 2 })).toContain('zona de bajar');
    expect(zonaLiga({ lugar: 5, n: 10, division: 1, arriba: 30 })).toContain('Te faltan 30 XP');
    expect(caraLobo({ pelaje: 'canela', playera: 'azul' }, 'perdida')).toBe('/assets/simulador/manada/lobito-canela-azul-cansado.webp');
  });
});

describe('cron de cada hora', () => {
  it('push con el plan de Práctica: racha en peligro a su hora, Hora del lobo, y nada si ya practicó', async () => {
    const cookie = await comprar('simulador-paa-practica');
    // Los avisos y el push ya no piden el plan Completo
    expect(await (await pedir('/api/simulador-paa/avisos', { cookie })).json()).toMatchObject({ suscripciones: 0, correo: true });
    expect((await pedir('/api/simulador-paa/push', { cookie, metodo: 'POST', body: await suscripcion() })).status).toBe(200);
    const antes = pushes();
    dias('ana@mail.com', 'simulador-paa', ['2026-12-14', '2026-12-13', '2026-12-12'], 17);
    expect(await avisosRacha(env, mx('2026-12-15', 16), simuladores())).toMatchObject({ revisados: 0 });
    expect(await avisosRacha(env, mx('2026-12-15', 17), simuladores())).toMatchObject({ revisados: 1, push: 1, correos: 0 });
    expect(aviso('ana@mail.com')).toMatchObject({ dia: '2026-12-15', canales: 'dia', ultimo_tipo: 'riesgo' });
    expect(await avisosRacha(env, mx('2026-12-15', 17), simuladores())).toMatchObject({ revisados: 0 });
    expect(await avisosRacha(env, mx('2026-12-15', 20), simuladores())).toMatchObject({ push: 1 });
    expect(aviso('ana@mail.com')).toMatchObject({ canales: 'dia,noche', ultimo_tipo: 'lobo' });
    expect(pushes() - antes).toBe(2);
    // Al día siguiente ya practicó: nada
    dias('ana@mail.com', 'simulador-paa', ['2026-12-16'], 10);
    expect(await avisosRacha(env, mx('2026-12-16', 17), simuladores())).toMatchObject({ revisados: 0 });
  });

  it('sin push: correo con liga de baja; al darse de baja ya no le llegan', async () => {
    await comprar('simulador-paa-practica');
    dias('ana@mail.com', 'simulador-paa', ['2026-12-14', '2026-12-13', '2026-12-12', '2026-12-11'], 18);
    expect(await avisosRacha(env, mx('2026-12-15', 18), simuladores())).toMatchObject({ correos: 1 });
    expect(correos[0]).toMatchObject({ para: 'ana@mail.com' });
    expect(correos[0].html).toContain('/tienda/simulador-avisos?e=');
    // La baja: GET pide confirmar (no da de baja sola), POST la hace
    const liga = (await ligaBajaAvisos(env, 'ana@mail.com')).replace('https://vorka.mx', '');
    expect(await (await pedir(liga)).text()).toContain('Sí, desactivarlos');
    expect(aviso('ana@mail.com').correo_baja).toBe(0);
    expect(await (await pedir(liga, { metodo: 'POST' })).text()).toContain('ya no te escribimos');
    expect(aviso('ana@mail.com').correo_baja).toBe(1);
    expect((await pedir(liga.replace(/s=\w+/, 's=' + '0'.repeat(32)))).status).toBe(404);
    // Dos días después (racha perdida) ya no hay correo
    expect(await avisosRacha(env, mx('2026-12-16', 18), simuladores())).toMatchObject({ correos: 0 });
  });

  it('racha de menos de 3 sin push: no vale un correo; sin acceso: nada', async () => {
    await comprar('simulador-paa-practica');
    dias('ana@mail.com', 'simulador-paa', ['2026-12-14'], 18);
    expect(await avisosRacha(env, mx('2026-12-15', 18), simuladores())).toMatchObject({ correos: 0, push: 0 });
    dias('sin@mail.com', 'simulador-paa', ['2026-12-12', '2026-12-13', '2026-12-14'], 18);
    expect(await avisosRacha(env, mx('2026-12-15', 18), simuladores())).toMatchObject({ correos: 0 });
    expect(aviso('sin@mail.com')).toBeFalsy();
  });

  it('desde la app se apaga el correo', async () => {
    const cookie = await comprar('simulador-paa-practica');
    expect(await (await pedir('/api/simulador-paa/avisos', { cookie, metodo: 'POST', body: { correo: false } })).json()).toMatchObject({ correo: false });
    dias('ana@mail.com', 'simulador-paa', ['2026-12-14', '2026-12-13', '2026-12-12'], 18);
    expect(await avisosRacha(env, mx('2026-12-15', 18), simuladores())).toMatchObject({ correos: 0 });
  });
});
