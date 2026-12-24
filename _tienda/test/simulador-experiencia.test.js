// Dic 2026: simulacros que no se pierden, respuestas en la cuenta, correo a quien no ha entrado y prueba gratis
import { describe, it, expect, beforeEach } from 'vitest';
import { d1 } from './d1.js';
import worker from '../src/index.js';
import { crearOrden, aplicarPago } from '../src/modelo.js';
import { cookieAcceso, simuladores, simuladorDe } from '../src/simulador/index.js';
import { avisosArranque } from '../src/simulador/arranque.js';
import { armarGratis, GRATIS, azarDe } from '../src/simulador/gratis.js';

let env, correos;
const api = (ruta, cookie, body) => worker.fetch(new Request(`https://vorka.mx/api/simulador-paa/${ruta}`, { method: body ? 'POST' : 'GET', headers: { cookie, 'content-type': 'application/json' }, body: body ? JSON.stringify(body) : undefined }), env);
const q = (sql, ...p) => env.DB.raw.prepare(sql);
async function comprar(email, slug = 'simulador-paa-paquete') {
  const s = q('SELECT slug FROM products WHERE slug = ?').get(slug) ? slug : 'simulador-paa';
  const o = await crearOrden(env, { items: [{ slug: s }], email, nombre: 'Ana López' });
  await aplicarPago(env, o.id, { resultado: 'aprobado', monto_centavos: o.monto_centavos, moneda: 'MXN', metodo_pago: 'card' });
  return { id: o.id, cookie: (await cookieAcceso(env, o.id, Date.now() + 864e5)).split(';')[0] };
}
const avance = (d, n) => { const ids = d.items.flat(); return { v: 1, modo: 'completo', intento: d.id, actual: 0, fase: 'preguntas', orden: {}, secciones: d.items.map(items => ({ id: 'x', items, idx: 0 })), resp: Object.fromEntries(ids.slice(0, n).map(x => [x, { fase: 'fin', ok1: true }])) }; };

beforeEach(() => {
  correos = [];
  env = { DB: d1(), SITE_URL: 'https://vorka.mx', DOWNLOAD_TOKEN_SECRET: 's'.repeat(64), PRODUCTOS: { head: async () => ({ size: 1 }) }, CORREO: { enviar: async c => { correos.push(c); return { ok: true }; } } };
  env.DB.raw.exec('UPDATE products SET activo = 1');
});

describe('respuestas del simulacro en la cuenta', () => {
  it('se guardan, vuelven al retomar y nunca retroceden', async () => {
    const { cookie } = await comprar('ana@mail.com');
    const d = await (await api('iniciar', cookie, { tipo: 'corto' })).json();
    expect((await api('progreso', cookie, { id: d.id, run: avance(d, 5) })).status).toBe(200);
    expect((await api('progreso', cookie, { id: d.id, run: avance(d, 2) })).status).toBe(200);
    expect((await (await api('yo', cookie)).json()).intentos.abierto.hechas).toBe(5);
    const r = await (await api('iniciar', cookie, { tipo: 'corto', retomar: true })).json();
    expect(r).toMatchObject({ id: d.id, retomado: true });
    expect(Object.keys(r.progreso.resp)).toHaveLength(5);
  });
  it('rechaza lo ajeno, lo alterado, lo enorme y lo cerrado; «Continuar» no gasta otro intento', async () => {
    const a = await comprar('ana@mail.com'), b = await comprar('beto@mail.com');
    const d = await (await api('iniciar', a.cookie, { tipo: 'corto' })).json();
    expect((await api('progreso', b.cookie, { id: d.id, run: avance(d, 5) })).status).toBe(409);
    const malo = avance(d, 1); malo.secciones[0].items = ['otro'];
    expect((await api('progreso', a.cookie, { id: d.id, run: malo })).status).toBe(400);
    expect((await api('progreso', a.cookie, { id: d.id, run: null })).status).toBe(400);
    expect((await api('progreso', a.cookie, { id: d.id, run: { ...avance(d, 1), x: 'x'.repeat(210000) } })).status).toBe(413);
    await api('progreso', a.cookie, { id: d.id, run: avance(d, 5) });
    await api('abandonar', a.cookie, { id: d.id });
    expect(q('SELECT progreso FROM simulador_intentos').get().progreso).toBeNull();
    expect((await api('progreso', a.cookie, { id: d.id, run: avance(d, 6) })).status).toBe(409);
    expect((await api('iniciar', a.cookie, { tipo: 'corto', retomar: true })).status).toBe(409);
    expect(q('SELECT COUNT(*) n FROM simulador_intentos').get().n).toBe(1);
  });
});

describe('fecha del examen al entrar', () => {
  const en = d => new Date(Date.now() - 6 * 36e5 + d * 864e5).toISOString().slice(0, 10);
  const yo = async c => (await api('yo', c)).json();
  it('se pregunta una vez, en cualquier plan, y «Aún no sé» también cuenta', async () => {
    const { cookie } = await comprar('ana@mail.com', 'simulador-paa-practica');
    expect(await yo(cookie)).toMatchObject({ fechaPendiente: true, fechaExamen: null });
    expect((await api('fecha', cookie, { fecha: null })).status).toBe(200);
    expect(await yo(cookie)).toMatchObject({ fechaPendiente: false, fechaExamen: null });
    expect((await api('fecha', cookie, { fecha: en(20) })).status).toBe(200);
    expect(await yo(cookie)).toMatchObject({ fechaExamen: en(20), fechaDelPlan: false });
    for (const f of [en(-2), en(900), '2027-02-31', 'mañana', 5]) expect((await api('fecha', cookie, { fecha: f })).status, String(f)).toBe(400);
  });
  it('la del plan de estudio manda mientras no haya pasado', async () => {
    const { cookie } = await comprar('ana@mail.com');
    const plan = q('INSERT INTO simulador_estudio (email, app, fecha_examen) VALUES (?,?,?) ON CONFLICT(email, app) DO UPDATE SET fecha_examen = excluded.fecha_examen');
    plan.run('ana@mail.com', 'simulador-paa', en(10));
    expect(await yo(cookie)).toMatchObject({ fechaPendiente: false, fechaExamen: en(10), fechaDelPlan: true });
    plan.run('ana@mail.com', 'simulador-paa', en(-5)); await api('fecha', cookie, { fecha: en(40) });
    expect((await yo(cookie)).fechaExamen).toBe(en(40));
  });
});

describe('compró y no ha entrado', () => {
  const T = new Date('2026-12-24T18:00:00Z');   // 12 h en el centro de México
  const pago = (id, h) => env.DB.raw.prepare('UPDATE orders SET paid_at = ? WHERE id = ?').run(new Date(T - h * 36e5).toISOString(), id);
  it('un solo correo por compra entre 24 h y 7 días', async () => {
    const a = await comprar('ana@mail.com'); pago(a.id, 10);
    env.DB.raw.exec('DELETE FROM simulador_dispositivos'); correos = [];
    expect((await avisosArranque(env, T, simuladores())).enviados).toBe(0);
    pago(a.id, 30);
    expect((await avisosArranque(env, new Date('2026-12-24T09:00:00Z'), simuladores())).enviados).toBe(0);   // 3 am
    expect((await avisosArranque(env, T, simuladores())).enviados).toBe(1);
    expect((await avisosArranque(env, T, simuladores())).enviados).toBe(0);
    expect(correos).toHaveLength(1);
    expect(correos[0].html).toContain('https://vorka.mx/simulador-paa/entrar/');
  });
  it('no molesta a quien ya entró, se dio de baja o compró hace mucho; si el envío falla, reintenta', async () => {
    const a = await comprar('ana@mail.com'); pago(a.id, 30);
    env.DB.raw.exec("DELETE FROM simulador_dispositivos; INSERT INTO simulador_dispositivos (id, email, app) VALUES ('z', 'ana@mail.com', 'simulador-paa')");
    expect((await avisosArranque(env, T, simuladores())).enviados).toBe(0);
    env.DB.raw.exec("DELETE FROM simulador_dispositivos; INSERT INTO simulador_avisos (email, correo_baja, actualizado) VALUES ('ana@mail.com', 1, '')");
    expect((await avisosArranque(env, T, simuladores())).enviados).toBe(0);
    env.DB.raw.exec('DELETE FROM simulador_avisos'); pago(a.id, 200);
    expect((await avisosArranque(env, T, simuladores())).enviados).toBe(0);
    pago(a.id, 30); const ok = env.CORREO; env.CORREO = { enviar: async () => { throw new Error('caído'); } };
    expect((await avisosArranque(env, T, simuladores())).fallidos).toBe(1);
    env.CORREO = ok;
    expect((await avisosArranque(env, T, simuladores())).enviados).toBe(1);
  });
});

describe('prueba gratis', () => {
  it('las lecturas van al final y la semilla sigue dando lo mismo', () => {
    for (const app of Object.keys(GRATIS)) {
      const a = armarGratis(simuladorDe(app), GRATIS[app], azarDe(77)).r, b = armarGratis(simuladorDe(app), GRATIS[app], azarDe(77)).r;
      expect(a).toEqual(b); expect(a[0].x, app).toBeUndefined();
      for (let k = 1; k <= 40; k++) expect(armarGratis(simuladorDe(app), GRATIS[app], azarDe(k)).r[0].e.length, app).toBeLessThanOrEqual(260);
      const p = a.findIndex(x => x.x); if (p >= 0) expect(a.slice(p).every(x => x.x), app).toBe(true);
    }
  });
  it('dice 24 horas', async () => { const h = await (await worker.fetch(new Request('https://vorka.mx/simulador-paa/gratis/'), env)).text(); expect(h).toContain('por 24 horas'); expect(h).not.toContain('por 2 horas'); });
});
