// Retos 1 a 1 por materia (liga.js retarLiga/retoLiga/retosDe, tabla liga_retos de la migración 0111):
// quien reta juega primero; la otra persona tiene 48 h. Gana quien acierta más; si empatan, quien terminó más rápido.
// Regla de oro: cada quien contesta SOLO con las materias y preguntas del simulador que compró.
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { d1 } from './d1.js';
import worker from '../src/index.js';
import { cookieAcceso } from '../src/simulador/index.js';
import { ganadorReto, RETOS } from '../src/simulador/liga-reglas.js';
import { crearOrden, aplicarPago } from '../src/modelo.js';

describe('retos 1 a 1', () => {
  let env, ahora, n = 0;
  const pedir = (ruta, body, cookie = '') => worker.fetch(new Request(`https://vorka.mx${ruta}`, {
    method: body ? 'POST' : 'GET', redirect: 'manual',
    headers: { 'content-type': 'application/json', 'cf-connecting-ip': '10.5.0.1', ...(cookie ? { cookie } : {}) }, body: body ? JSON.stringify(body) : undefined,
  }), env);
  const avanzar = s => { ahora += s * 1000; vi.setSystemTime(ahora); };
  async function comprar(nombre, app = 'simulador-paa') {
    const slug = app === 'simulador-paa' ? app : `${app}-paquete`;
    const o = await crearOrden(env, { items: [{ slug }], email: `r${++n}@mail.com`, nombre });
    await aplicarPago(env, o.id, { resultado: 'aprobado', monto_centavos: o.monto_centavos ?? 24900, moneda: 'MXN', metodo_pago: 'card' });
    return (await cookieAcceso(env, o.id, Date.now() + 30 * 864e5, app)).split(';')[0];
  }
  const clave = id => JSON.parse(env.DB.raw.prepare('SELECT preguntas FROM liga_rondas WHERE id = ?').get(id).preguntas);
  const api = async (ruta, body, cookie) => { const r = await pedir(`/api/liga/${ruta}`, body, cookie); return { status: r.status, j: await r.json() }; };
  // Contesta una ronda: `bien` aciertos (los primeros), `seg` segundos por pregunta; termina la ronda
  async function contestar(cookie, app, r, bien = 10, seg = 6) {
    const c = clave(r.ronda);
    for (let i = 0; i < c.length; i++) { avanzar(seg); await pedir('/api/liga/responder', { app, ronda: r.ronda, i, opcion: i < bien ? c[i].k : (c[i].k + 1) % r.preguntas[i].o.length }, cookie); }
    return (await api('terminar', { app, ronda: r.ronda }, cookie)).j;
  }
  async function entrena(cookie, app, sec) {
    const r = (await api('ronda', { app, modo: 'materia', sec }, cookie)).j;
    await contestar(cookie, app, r, 5);
  }
  const idDe = nombre => env.DB.raw.prepare('SELECT id FROM liga_jugadores WHERE nombre = ?').get(nombre).id;

  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] });
    ahora = Date.parse('2026-12-08T18:00:00Z');
    vi.setSystemTime(ahora);
    env = { DB: d1(), SITE_URL: 'https://vorka.mx', DOWNLOAD_TOKEN_SECRET: 's'.repeat(64), PRODUCTOS: { head: async () => ({ size: 1 }) } };
    env.DB.raw.exec('UPDATE products SET activo = 1');
  });
  afterEach(() => vi.useRealTimers());

  it('gana quien acierta más; si empatan, quien terminó más rápido; si todo es igual, empate', () => {
    const b = { de_id: 'a', para_id: 'b' };
    expect(ganadorReto({ ...b, de_aciertos: 8, de_ms: 9e4, para_aciertos: 6, para_ms: 1e4 })).toBe('a');
    expect(ganadorReto({ ...b, de_aciertos: 7, de_ms: 9e4, para_aciertos: 7, para_ms: 6e4 })).toBe('b');
    expect(ganadorReto({ ...b, de_aciertos: 7, de_ms: 6e4, para_aciertos: 7, para_ms: 6e4 })).toBeNull();
  });

  it('mismo simulador: quien reta juega primero, la otra persona recibe las mismas preguntas y se decide el resultado', async () => {
    const ana = await comprar('Ana López'), beto = await comprar('Beto Ruiz');
    await entrena(beto, 'simulador-paa', 'matematicas');
    const reto = await api('retar', { app: 'simulador-paa', sala: 'matematicas', para: idDe('Beto') }, ana);
    expect(reto.status).toBe(200);
    expect(reto.j.preguntas).toHaveLength(RETOS.preguntas);
    expect(reto.j.preguntas.every(q => q.s === 'Matemáticas')).toBe(true);
    // Mientras quien reta no termina, el reto no le llega
    expect((await api('comunidad', { app: 'simulador-paa' }, beto)).j.retos.paraMi).toHaveLength(0);
    const fin = await contestar(ana, 'simulador-paa', reto.j, 8);
    expect(fin.reto).toMatchObject({ estado: 'pendiente', mio: 8, rival: 'Beto R.', sala: 'Matemáticas' });
    const suya = (await api('comunidad', { app: 'simulador-paa' }, beto)).j;
    expect(suya.retos.paraMi).toHaveLength(1);
    expect(suya.retos.paraMi[0]).toMatchObject({ rival: 'Ana L.', suyo: 8, de: 10, rivalEx: 'PAA' });
    expect((await api('estado', { app: 'simulador-paa' }, beto)).j.retosPendientes).toBe(1);
    const juego = await api('reto', { app: 'simulador-paa', reto: suya.retos.paraMi[0].id, accion: 'jugar' }, beto);
    expect(juego.status).toBe(200);
    expect(juego.j.rival).toEqual({ aciertos: 8, de: 10 });
    expect(clave(juego.j.ronda).map(q => q.id)).toEqual(clave(reto.j.ronda).map(q => q.id));
    // No se puede jugar dos veces
    expect((await api('reto', { app: 'simulador-paa', reto: suya.retos.paraMi[0].id, accion: 'jugar' }, beto)).status).toBe(409);
    const fin2 = await contestar(beto, 'simulador-paa', juego.j, 9);
    expect(fin2.reto).toMatchObject({ estado: 'terminado', resultado: 'ganaste', mio: 9, suyo: 8 });
    const deAna = (await api('comunidad', { app: 'simulador-paa' }, ana)).j.retos;
    expect(deAna.recientes[0]).toMatchObject({ resultado: 'perdiste', mio: 8, suyo: 9 });
    expect((await api('comunidad', { app: 'simulador-paa' }, beto)).j.retos.ganados).toBe(1);
  });

  it('distinto simulador en la misma sala: cada quien contesta con las preguntas de su propio banco', async () => {
    const unam = await comprar('Ana López', 'simulador-unam'), eco = await comprar('Beto Ruiz', 'simulador-ecoems');
    await entrena(eco, 'simulador-ecoems', 'geografia');
    const reto = (await api('retar', { app: 'simulador-unam', sala: 'geografia', para: idDe('Beto') }, unam)).j;
    expect(env.DB.raw.prepare('SELECT app FROM liga_rondas WHERE id = ?').get(reto.ronda).app).toBe('simulador-unam');
    await contestar(unam, 'simulador-unam', reto, 6);
    const x = (await api('comunidad', { app: 'simulador-ecoems' }, eco)).j.retos.paraMi[0];
    expect(x).toMatchObject({ rivalEx: 'UNAM', miEx: 'ECOEMS', sala: 'Geografía' });
    const juego = (await api('reto', { app: 'simulador-ecoems', reto: x.id, accion: 'jugar' }, eco)).j;
    expect(env.DB.raw.prepare('SELECT app FROM liga_rondas WHERE id = ?').get(juego.ronda).app).toBe('simulador-ecoems');
    expect(clave(juego.ronda).every(q => q.sec === 'geografia')).toBe(true);
    // Con la cookie de ECOEMS no se abre desde UNAM
    expect((await api('reto', { app: 'simulador-unam', reto: x.id, accion: 'jugar' }, eco)).status).toBe(401);
  });

  it('reto general, sin sala: varias materias y cada quien con su banco', async () => {
    const paa = await comprar('Ana López'), unam = await comprar('Beto Ruiz', 'simulador-unam');
    expect((await api('estado', { app: 'simulador-unam' }, unam)).status).toBe(200);
    expect((await api('retar', { app: 'simulador-paa', para: idDe('Beto') }, paa)).status).toBe(404);   // no ha jugado esta semana
    await entrena(unam, 'simulador-unam', 'geografia');
    const reto = await api('retar', { app: 'simulador-paa', para: idDe('Beto') }, paa);
    expect(reto.status).toBe(200);
    expect(new Set(clave(reto.j.ronda).map(q => q.sec)).size).toBeGreaterThan(1);
    expect((await api('retar', { app: 'simulador-paa', para: idDe('Beto') }, paa)).status).toBe(409);
    await contestar(paa, 'simulador-paa', reto.j, 6);
    const x = (await api('comunidad', { app: 'simulador-unam' }, unam)).j.retos.paraMi[0];
    expect(x).toMatchObject({ rivalEx: 'PAA', miEx: 'UNAM', sala: 'todas las materias', suyo: 6 });
    const j = (await api('reto', { app: 'simulador-unam', reto: x.id, accion: 'jugar' }, unam)).j;
    expect(env.DB.raw.prepare('SELECT app FROM liga_rondas WHERE id = ?').get(j.ronda).app).toBe('simulador-unam');
    expect((await contestar(unam, 'simulador-unam', j, 8)).reto).toMatchObject({ estado: 'terminado', resultado: 'ganaste' });
  });

  it('nadie reta en una materia que su simulador no trae, ni a sí mismo, ni a quien no juega esa sala', async () => {
    const paa = await comprar('Carla Díaz'), unam = await comprar('Ana López', 'simulador-unam');
    await entrena(unam, 'simulador-unam', 'geografia');
    const r = await api('retar', { app: 'simulador-paa', sala: 'geografia', para: idDe('Ana') }, paa);
    expect(r.status).toBe(403);
    expect(r.j.error).toMatch(/simulador que compraste/);
    await entrena(paa, 'simulador-paa', 'matematicas');
    expect((await api('retar', { app: 'simulador-paa', sala: 'matematicas', para: idDe('Carla') }, paa)).status).toBe(400);
    // Ana no ha jugado Matemáticas esta semana: no está en esa tabla
    expect((await api('retar', { app: 'simulador-paa', sala: 'matematicas', para: idDe('Ana') }, paa)).status).toBe(404);
    expect((await api('retar', { app: 'simulador-paa', sala: 'nada', para: idDe('Ana') }, paa)).status).toBe(404);
  });

  it('un reto abierto por sala y pareja, y un máximo de retos al día', async () => {
    const ana = await comprar('Ana López');
    const rivales = [];
    for (let k = 0; k < RETOS.maxDia + 1; k++) { const c = await comprar(`Rival${String.fromCharCode(97 + k)} Paz`); await entrena(c, 'simulador-paa', 'ingles'); rivales.push(idDe(`Rival${String.fromCharCode(97 + k)}`)); }
    expect((await api('retar', { app: 'simulador-paa', sala: 'ingles', para: rivales[0] }, ana)).status).toBe(200);
    expect((await api('retar', { app: 'simulador-paa', sala: 'ingles', para: rivales[0] }, ana)).status).toBe(409);
    for (let k = 1; k < RETOS.maxDia; k++) expect((await api('retar', { app: 'simulador-paa', sala: 'ingles', para: rivales[k] }, ana)).status).toBe(200);
    const tope = await api('retar', { app: 'simulador-paa', sala: 'ingles', para: rivales[RETOS.maxDia] }, ana);
    expect(tope.status).toBe(429);
    expect(tope.j.error).toMatch(/Mañana/);
  });

  it('dejarlo pasar, vencer a las 48 h y retos abandonados', async () => {
    const ana = await comprar('Ana López'), beto = await comprar('Beto Ruiz'), eva = await comprar('Eva Gil');
    await entrena(beto, 'simulador-paa', 'redaccion'); await entrena(eva, 'simulador-paa', 'redaccion');
    // Rechazado
    let r = (await api('retar', { app: 'simulador-paa', sala: 'espanol', para: idDe('Beto') }, ana)).j;
    await contestar(ana, 'simulador-paa', r, 7);
    let x = (await api('comunidad', { app: 'simulador-paa' }, beto)).j.retos.paraMi[0];
    expect((await api('reto', { app: 'simulador-paa', reto: x.id, accion: 'rechazar' }, beto)).status).toBe(200);
    expect((await api('comunidad', { app: 'simulador-paa' }, ana)).j.retos.recientes[0].estado).toBe('rechazado');
    // Vencido
    r = (await api('retar', { app: 'simulador-paa', sala: 'espanol', para: idDe('Eva') }, ana)).j;
    await contestar(ana, 'simulador-paa', r, 7);
    x = (await api('comunidad', { app: 'simulador-paa' }, eva)).j.retos.paraMi[0];
    avanzar(49 * 3600);
    expect((await api('comunidad', { app: 'simulador-paa' }, eva)).j.retos.paraMi).toHaveLength(0);
    expect((await api('reto', { app: 'simulador-paa', reto: x.id, accion: 'jugar' }, eva)).j.error).toMatch(/venció/);
    expect((await api('comunidad', { app: 'simulador-paa' }, ana)).j.retos.recientes.find(v => v.id === x.id).estado).toBe('vencido');
    // Quien reta y no contesta nada: el reto no sale
    await entrena(beto, 'simulador-paa', 'redaccion');
    await api('retar', { app: 'simulador-paa', sala: 'espanol', para: idDe('Beto') }, ana);
    avanzar(31 * 60);
    expect((await api('comunidad', { app: 'simulador-paa' }, beto)).j.retos.paraMi).toHaveLength(0);
    expect(env.DB.raw.prepare("SELECT COUNT(*) n FROM liga_retos WHERE estado = 'armando'").get().n).toBe(0);
    // Quien recibe, empieza y abandona: cuenta lo que contestó
    r = (await api('retar', { app: 'simulador-paa', sala: 'espanol', para: idDe('Beto') }, ana)).j;
    await contestar(ana, 'simulador-paa', r, 4);
    x = (await api('comunidad', { app: 'simulador-paa' }, beto)).j.retos.paraMi[0];
    const j = (await api('reto', { app: 'simulador-paa', reto: x.id, accion: 'jugar' }, beto)).j;
    const c = clave(j.ronda);
    for (let i = 0; i < 2; i++) { avanzar(6); await pedir('/api/liga/responder', { app: 'simulador-paa', ronda: j.ronda, i, opcion: c[i].k }, beto); }
    avanzar(31 * 60);
    const fin = (await api('comunidad', { app: 'simulador-paa' }, ana)).j.retos.recientes.find(v => v.id === x.id);
    expect(fin).toMatchObject({ estado: 'terminado', resultado: 'ganaste', mio: 4, suyo: 2 });
  });

  it('la pantalla de la comunidad trae los retos y su script es válido', async () => {
    const ana = await comprar('Ana López');
    const html = await (await pedir('/simulador-paa/liga/comunidad/', null, ana)).text();
    // El código de la liga ya no va dentro de la página: se baja aparte con versión y se queda en caché
    const src = html.match(/<script src="([^"]*\/liga\.js\?v=[^"]+)"/)[1];
    expect(html).toMatch(/<link rel="stylesheet" href="[^"]*\/liga\.css\?v=/);
    const r = await pedir(src, null, ana);
    expect(r.headers.get('cache-control')).toContain('immutable');
    const js = await r.text();
    expect(js).toContain('cajaRetos');
    expect(js).toBeTruthy();
    expect(() => new Function(js)).not.toThrow();
    expect(js).toContain("api('retar'");
    expect(js).toContain('Volver a la comunidad');
  });
});
