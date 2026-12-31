// Comunidad de la Liga dentro de la app del simulador (liga.js comunidadLiga/salaLiga/reaccionLiga, migración 0111):
// barra Estudiar · Jugar · Comunidad, quién estudia hoy, salas por materia que juntan simuladores y reacciones fijas.
// Regla de oro: cada quien juega SOLO con las materias y preguntas del simulador que compró.
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { d1 } from './d1.js';
import worker from '../src/index.js';
import { simuladores, cookieAcceso } from '../src/simulador/index.js';
import { materiasLiga } from '../src/simulador/liga.js';
import { SALAS, salaDe } from '../src/simulador/liga-reglas.js';
import { crearOrden, aplicarPago } from '../src/modelo.js';

describe('comunidad de la liga', () => {
  let env, ahora, n = 0;
  const pedir = (ruta, body, cookie = '') => worker.fetch(new Request(`https://vorka.mx${ruta}`, {
    method: body ? 'POST' : 'GET', redirect: 'manual',
    headers: { 'content-type': 'application/json', 'cf-connecting-ip': '10.4.0.1', ...(cookie ? { cookie } : {}) }, body: body ? JSON.stringify(body) : undefined,
  }), env);
  const avanzar = s => { ahora += s * 1000; vi.setSystemTime(ahora); };
  async function comprar(nombre, app = 'simulador-paa') {
    const slug = app === 'simulador-paa' ? app : `${app}-paquete`;
    const o = await crearOrden(env, { items: [{ slug }], email: `k${++n}@mail.com`, nombre });
    await aplicarPago(env, o.id, { resultado: 'aprobado', monto_centavos: o.monto_centavos ?? 24900, moneda: 'MXN', metodo_pago: 'card' });
    return (await cookieAcceso(env, o.id, Date.now() + 30 * 864e5, app)).split(';')[0];
  }
  const clave = id => JSON.parse(env.DB.raw.prepare('SELECT preguntas FROM liga_rondas WHERE id = ?').get(id).preguntas);
  async function jugar(cookie, app, extra = {}) {
    const r = await (await pedir('/api/liga/ronda', { app, ...extra }, cookie)).json();
    const c = clave(r.ronda);
    for (let i = 0; i < c.length; i++) { avanzar(6); await pedir('/api/liga/responder', { app, ronda: r.ronda, i, opcion: c[i].k }, cookie); }
    return c;
  }
  const api = async (ruta, body, cookie) => { const r = await pedir(`/api/liga/${ruta}`, body, cookie); return { status: r.status, j: await r.json() }; };

  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] });
    ahora = Date.parse('2026-12-08T18:00:00Z');
    vi.setSystemTime(ahora);
    env = { DB: d1(), SITE_URL: 'https://vorka.mx', DOWNLOAD_TOKEN_SECRET: 's'.repeat(64), PRODUCTOS: { head: async () => ({ size: 1 }) } };
    env.DB.raw.exec('UPDATE products SET activo = 1');
  });
  afterEach(() => vi.useRealTimers());

  it('cada materia de cada simulador cae en una sala', () => {
    for (const s of simuladores()) for (const m of materiasLiga(s)) expect(salaDe(m.id), `${s.APP} ${m.id}`).toBeTruthy();
    expect(new Set(SALAS.map(s => s.id)).size).toBe(SALAS.length);
  });

  it('una sala junta a varios simuladores: Geografía de UNAM y de ECOEMS en la misma tabla', async () => {
    const unam = await comprar('Ana López', 'simulador-unam'), eco = await comprar('Beto Ruiz', 'simulador-ecoems');
    await jugar(unam, 'simulador-unam', { modo: 'materia', sec: 'geografia' });
    await jugar(eco, 'simulador-ecoems', { modo: 'materia', sec: 'geografia' });
    const { status, j } = await api('sala', { app: 'simulador-unam', sala: 'geografia' }, unam);
    expect(status).toBe(200);
    expect(j.tabla.map(f => f.n).sort()).toEqual(['Ana L.', 'Beto R.']);
    expect(j.tabla.map(f => f.ex).sort()).toEqual(['ECOEMS', 'UNAM']);
    expect(j.secs).toEqual([{ id: 'geografia', nombre: 'Geografía' }]);   // entrena con SU banco
    expect(JSON.stringify(j)).not.toMatch(/@/);
  });

  it('nadie juega materias que su simulador no trae: ni la sala, ni la ronda, ni con la cookie de otro', async () => {
    const paa = await comprar('Carla Díaz', 'simulador-paa');
    const sala = await api('sala', { app: 'simulador-paa', sala: 'geografia' }, paa);
    expect(sala.status).toBe(403);
    expect(sala.j.error).toMatch(/simulador que compraste/);
    const ronda = await api('ronda', { app: 'simulador-paa', modo: 'materia', sec: 'geografia' }, paa);
    expect(ronda.status).toBe(400);
    expect(ronda.j.error).toMatch(/no viene en tu PAA/);
    // Con la cookie del PAA no se abre la liga de UNAM
    expect((await api('ronda', { app: 'simulador-unam', modo: 'materia', sec: 'geografia' }, paa)).status).toBe(401);
    expect((await api('comunidad', { app: 'simulador-unam' }, paa)).status).toBe(401);
    // Su comunidad solo le muestra las salas de sus materias
    const { j } = await api('comunidad', { app: 'simulador-paa' }, paa);
    expect(j.salas.map(s => s.id).sort()).toEqual(['espanol', 'ingles', 'matematicas']);
    // Lo que sí juega va con sus propias preguntas
    const c = await jugar(paa, 'simulador-paa', { modo: 'materia', sec: 'ingles' });
    expect(c.every(q => q.sec === 'ingles')).toBe(true);
  });

  it('Jugar enseña a la gente real de la semana: máximo 5, con tu lugar verdadero y sin quien pidió no salir', async () => {
    const app = 'simulador-paa', nombres = ['Ana Uno', 'Beto Dos', 'Carla Tres', 'Dana Cuatro', 'Eva Cinco', 'Fer Seis'], c = [];
    for (const x of nombres) { const k = await comprar(x); c.push(k); await jugar(k, app); }
    const yo = await comprar('Zoe Siete');
    const r = await (await pedir('/api/liga/ronda', { app }, yo)).json(); avanzar(6);
    await pedir('/api/liga/responder', { app, ronda: r.ronda, i: 0, opcion: clave(r.ronda)[0].k }, yo);
    let { j } = await api('estado', { app }, yo);
    expect(j.gente).toHaveLength(5);
    expect(j.gente[4]).toMatchObject({ yo: true, k: 7 });
    expect(j.gente[0].cuando).toBe('jugó hoy');
    expect(j.gentePasada).toEqual([]);
    expect(JSON.stringify(j.gente)).not.toMatch(/@/);
    await api('salir', { app }, c[0]);
    ({ j } = await api('estado', { app }, yo));
    expect(j.gente.some(f => f.n === 'Ana U.')).toBe(false);
    // Lunes: nadie ha jugado todavía; se ve cómo terminó la semana anterior, aparte y sin decir que jugaron hoy
    avanzar(7 * 86400);
    ({ j } = await api('estado', { app }, c[1]));
    expect(j.gente).toEqual([]);
    expect(j.gentePasada).toHaveLength(3);
    expect(j.gentePasada.every(f => f.cuando === '')).toBe(true);
  });

  it('Comunidad enseña a quien jugó en la semana aunque hoy no haya jugado nadie', async () => {
    const yo = await comprar('Ana López'), otra = await comprar('Dana Paz');
    await jugar(otra, 'simulador-paa');
    avanzar(86400);
    const { j } = await api('comunidad', { app: 'simulador-paa' }, yo);
    expect(j.hoy).toEqual([]);
    expect(j.gente.map(f => [f.n, f.cuando])).toEqual([['Dana P.', 'jugó ayer']]);
  });

  it('hoy en tu simulador, reacciones fijas una vez al día y salas recomendadas por la materia más floja', async () => {
    const yo = await comprar('Ana López'), otra = await comprar('Dana Paz'), callada = await comprar('Eva Gil');
    await jugar(otra, 'simulador-paa', { modo: 'materia', sec: 'matematicas' });
    await jugar(yo, 'simulador-paa', { modo: 'materia', sec: 'matematicas' });
    const { j } = await api('comunidad', { app: 'simulador-paa' }, yo);
    expect(j.hoy.map(f => f.n).sort()).toEqual(['Ana L.', 'Dana P.']);
    expect(j.hoy.find(f => f.yo).n).toBe('Ana L.');
    expect(j.salas[0].id).not.toBe('matematicas');           // ya entrenó matemáticas: recomienda otra
    expect(j.salas[0].recomendada).toBe(true);
    const dana = j.hoy.find(f => !f.yo);
    expect((await api('reaccion', { app: 'simulador-paa', para: dana.id, tipo: 'fuego' }, yo)).status).toBe(200);
    expect((await api('reaccion', { app: 'simulador-paa', para: dana.id, tipo: 'aplauso' }, yo)).status).toBe(409);
    expect((await api('reaccion', { app: 'simulador-paa', para: j.hoy.find(f => f.yo).id, tipo: 'fuego' }, yo)).status).toBe(400);
    expect((await api('reaccion', { app: 'simulador-paa', para: dana.id, tipo: 'corazon' }, yo)).status).toBe(400);
    const eva = (await api('estado', { app: 'simulador-paa' }, callada)).j;   // existe pero no ha jugado
    expect(eva.jugador).toBeTruthy();
    const evaId = env.DB.raw.prepare("SELECT id FROM liga_jugadores WHERE nombre = 'Eva'").get().id;
    expect((await api('reaccion', { app: 'simulador-paa', para: evaId, tipo: 'fuego' }, yo)).status).toBe(404);
    const suya = (await api('comunidad', { app: 'simulador-paa' }, otra)).j;
    expect(suya.recibidas).toEqual({ fuego: 1 });
    expect(j.hoy.find(f => !f.yo).reaccion).toBeNull();
    expect((await api('comunidad', { app: 'simulador-paa' }, yo)).j.hoy.find(f => !f.yo).reaccion).toBe('fuego');
  });

  it('todo vive dentro de la app: barra Estudiar · Jugar · Comunidad en el simulador, la liga y la comunidad', async () => {
    const yo = await comprar('Ana López');
    const casa = await (await pedir('/simulador-paa/', null, yo)).text();
    expect(casa).toContain('class="sim-tabs"');
    expect(casa).toMatch(/<a href="\/simulador-paa\/" aria-current="page">/);
    const jugarHtml = await (await pedir('/simulador-paa/liga/', null, yo)).text();
    expect(jugarHtml).toContain('class="sim-barra"');                       // encabezado de la app, no el de la tienda
    expect(jugarHtml).toMatch(/<a href="\/simulador-paa\/liga\/" aria-current="page">/);
    expect(jugarHtml).toContain('"vista":"jugar"');
    const com = await pedir('/simulador-paa/liga/comunidad/', null, yo);
    expect(com.status).toBe(200);
    const comHtml = await com.text();
    expect(comHtml).toMatch(/<a href="\/simulador-paa\/liga\/comunidad\/" aria-current="page">/);
    expect(comHtml).toContain('"vista":"comunidad"');
    expect((await pedir('/simulador-paa/liga/comunidad', null, yo)).status).toBe(301);
    // Sin compra, la comunidad vende igual que la liga
    expect(await (await pedir('/simulador-paa/liga/comunidad/')).text()).toContain('ca-caja');
  });

  it('con la Liga sola, Estudiar se ve cerrado y lleva a volver a comprar el simulador', async () => {
    const o = await crearOrden(env, { items: [{ slug: 'simulador-paa' }], email: 'sola@mail.com', nombre: 'Sol Ramos' });
    await aplicarPago(env, o.id, { resultado: 'aprobado', monto_centavos: 24900, moneda: 'MXN', metodo_pago: 'card' });
    avanzar(200 * 86400);
    const l = await crearOrden(env, { items: [{ slug: 'simulador-paa-liga' }], email: 'sola@mail.com', nombre: 'Sol Ramos' });
    await aplicarPago(env, l.id, { resultado: 'aprobado', monto_centavos: 9900, moneda: 'MXN', metodo_pago: 'card' });
    const cookie = (await cookieAcceso(env, l.id, Date.now() + 100 * 864e5)).split(';')[0];
    const html = await (await pedir('/simulador-paa/liga/comunidad/', null, cookie)).text();
    expect(html).toContain('href="/simulador-paa/?plan=paquete#comprar" title="Los simulacros vienen con el simulador completo"');
    expect(html).toContain('Tienes la Liga sola');
    expect((await api('comunidad', { app: 'simulador-paa' }, cookie)).status).toBe(200);
  });
});
