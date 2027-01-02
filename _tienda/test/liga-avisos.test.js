// El ánimo y los retos sí llegan (31-dic-2026): quién, punto en la pestaña y push solo a quien lo pidió en Comunidad
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { d1 } from './d1.js';
import worker from '../src/index.js';
import { crearOrden, aplicarPago } from '../src/modelo.js';
import { cookieAcceso, simuladores } from '../src/simulador/index.js';
import { avisosComunidad } from '../src/simulador/avisos.js';

describe('avisos de Comunidad', () => {
  let env, ahora, envios, n;
  const APP = 'simulador-paa', b64u = b => Buffer.from(b).toString('base64url');
  const pedir = (ruta, body, cookie) => worker.fetch(new Request(`https://vorka.mx${ruta}`, { method: body ? 'POST' : 'GET', headers: { 'content-type': 'application/json', 'cf-connecting-ip': '10.6.0.1', cookie }, body: body ? JSON.stringify(body) : undefined }), env);
  const api = async (r, cookie, body = {}) => { const x = await pedir(`/api/liga/${r}`, { app: APP, ...body }, cookie); return { status: x.status, j: await x.json() }; };
  const avanzar = s => { ahora += s * 1000; vi.setSystemTime(ahora); };
  const id = nombre => env.DB.raw.prepare('SELECT id FROM liga_jugadores WHERE nombre = ?').get(nombre).id;
  async function comprar(nombre) {
    const o = await crearOrden(env, { items: [{ slug: APP }], email: `c${++n}@mail.com`, nombre });
    await aplicarPago(env, o.id, { resultado: 'aprobado', monto_centavos: 24900, moneda: 'MXN', metodo_pago: 'card' });
    return (await cookieAcceso(env, o.id, Date.now() + 30 * 864e5, APP)).split(';')[0];
  }
  async function jugar(cookie, r, bien = 5) {
    const c = JSON.parse(env.DB.raw.prepare('SELECT preguntas FROM liga_rondas WHERE id = ?').get(r.ronda).preguntas);
    for (let i = 0; i < c.length; i++) { avanzar(6); await api('responder', cookie, { ronda: r.ronda, i, opcion: i < bien ? c[i].k : (c[i].k + 1) % r.preguntas[i].o.length }); }
    return (await api('terminar', cookie, { ronda: r.ronda })).j;
  }
  const ronda = async c => jugar(c, (await api('ronda', c)).j);
  async function activar(cookie, quien) {
    const par = await crypto.subtle.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, true, ['deriveBits']);
    expect((await pedir(`/api/${APP}/push`, { endpoint: `https://fcm.googleapis.com/fcm/send/${quien}-xxxxxxxxxxxx`, keys: { p256dh: b64u(await crypto.subtle.exportKey('raw', par.publicKey)), auth: b64u(crypto.getRandomValues(new Uint8Array(16))) } }, cookie)).status).toBe(200);
  }
  const pushes = quien => envios.filter(u => u.includes(quien)).length;
  let ana, beto;
  beforeEach(async () => {
    n = 0; envios = [];
    vi.useFakeTimers({ toFake: ['Date'] });
    ahora = Date.parse('2026-12-08T18:00:00Z'); vi.setSystemTime(ahora);
    vi.stubGlobal('fetch', vi.fn(async u => { envios.push(String(u)); return new Response(null, { status: 201 }); }));
    env = { DB: d1(), SITE_URL: 'https://vorka.mx', DOWNLOAD_TOKEN_SECRET: 's'.repeat(64), PRODUCTOS: { head: async () => ({ size: 1 }) } };
    env.DB.raw.exec('UPDATE products SET activo = 1');
    ana = await comprar('Ana López'); beto = await comprar('Beto Ruiz');
    await ronda(ana); await ronda(beto);
  });
  afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); });

  it('el ánimo dice quién lo mandó, pone el punto y se apaga al verlo; sigue ahí al día siguiente', async () => {
    expect((await api('lugar', beto)).j.sinVer).toBe(0);
    expect((await api('reaccion', ana, { para: id('Beto'), tipo: 'fuego' })).status).toBe(200);
    expect((await api('lugar', beto)).j.sinVer).toBe(1);
    expect((await api('estado', beto)).j.sinVer).toBe(1);
    avanzar(86400);
    expect((await api('comunidad', beto)).j.animo).toMatchObject([{ n: 'Ana L.', tipo: 'fuego', nuevo: true, cuando: 'ayer', puede: true }]);
    avanzar(1);
    expect((await api('lugar', beto)).j.sinVer).toBe(0);
    expect((await api('comunidad', beto)).j.animo[0].nuevo).toBe(false);
  });
  it('push: nada a quien solo activó los de racha; a quien lo pidió, el ánimo una vez al día y cada reto', async () => {
    await activar(beto, 'beto'); const base = pushes('beto');
    await api('reaccion', ana, { para: id('Beto'), tipo: 'fuego' });
    expect(pushes('beto')).toBe(base);                                  // se le prometió «solo cuando no hayas practicado»
    expect(await (await pedir(`/api/${APP}/avisos`, { comunidad: true }, beto)).json()).toMatchObject({ comunidad: true, correo: true });
    expect((await api('comunidad', beto)).j.avisos).toBe(true);
    avanzar(86400);
    const carla = await comprar('Carla Díaz'); await ronda(carla);
    await api('reaccion', ana, { para: id('Beto'), tipo: 'fuego' }); await api('reaccion', carla, { para: id('Beto'), tipo: 'aplauso' });
    expect(pushes('beto')).toBe(base + 1);
    await jugar(ana, (await api('retar', ana, { para: id('Beto') })).j, 6);
    expect(pushes('beto')).toBe(base + 2);
  });
  it('a quien retó le llega el resultado', async () => {
    await activar(ana, 'ana'); await pedir(`/api/${APP}/avisos`, { comunidad: true }, ana); const base = pushes('ana');
    await jugar(ana, (await api('retar', ana, { para: id('Beto') })).j, 6);
    const reto = (await api('comunidad', beto)).j.retos.paraMi[0];
    await jugar(beto, (await api('reto', beto, { reto: reto.id, accion: 'jugar' })).j, 8);
    expect(pushes('ana')).toBe(base + 1);
    expect((await api('lugar', ana)).j.sinVer).toBe(1);
  });
  it('de noche no suena: sale a las 9 de la mañana, una sola vez y solo si no lo ha visto', async () => {
    await activar(beto, 'beto'); await pedir(`/api/${APP}/avisos`, { comunidad: true }, beto); const base = pushes('beto');
    ahora = Date.parse('2026-12-09T05:00:00Z'); vi.setSystemTime(ahora);   // 23:00
    await jugar(ana, (await api('retar', ana, { para: id('Beto') })).j, 6); await api('reaccion', ana, { para: id('Beto'), tipo: 'fuego' });
    expect(pushes('beto')).toBe(base);
    expect(await avisosComunidad(env, new Date('2026-12-09T14:17:00Z'), simuladores())).toMatchObject({ push: 0 });
    expect(await avisosComunidad(env, new Date('2026-12-09T15:17:00Z'), simuladores())).toMatchObject({ push: 1 });
    vi.setSystemTime(Date.parse('2026-12-09T15:20:00Z')); await api('comunidad', beto);
    expect(await avisosComunidad(env, new Date('2026-12-09T15:30:00Z'), simuladores())).toMatchObject({ push: 0 });
  });
});
