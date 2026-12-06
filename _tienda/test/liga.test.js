// Liga Vorka (src/simulador/liga.js + liga-reglas.js): ranking semanal y modo juego SOLO con el simulador comprado,
// sin vidas, XP calificada en el servidor, combo de aciertos, tope diario, cierre de semana con subir/bajar y moderación.
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { d1 } from './d1.js';
import worker from '../src/index.js';
import { simuladores, simuladorDe, cookieAcceso } from '../src/simulador/index.js';
import { GRATIS } from '../src/simulador/gratis.js';
import { armarRonda, corta, cerrarLigas, ligasPanel, ocultarJugadorLiga } from '../src/simulador/liga.js';
import { LIGA, semanaDe, diaMX, cierreDe, pesosExamen, xpRespuesta, movimientos, cerrarGrupo, nombreLiga, nombreGrosero } from '../src/simulador/liga-reglas.js';
import { crearOrden, aplicarPago } from '../src/modelo.js';
import { sitemapTienda } from '../src/tienda.js';
import { APP_JS } from '../src/simulador/cliente.generado.js';

describe('reglas de la liga', () => {
  it('la semana empieza el lunes a las 0:00 del centro de México (UTC−6)', () => {
    expect(semanaDe(Date.parse('2026-12-07T05:30:00Z'))).toBe('2026-11-30');   // domingo 23:30 en CDMX
    expect(semanaDe(Date.parse('2026-12-07T06:00:00Z'))).toBe('2026-12-07');
    expect(diaMX(Date.parse('2026-12-07T05:59:00Z'))).toBe('2026-12-06');
    expect(new Date(cierreDe('2026-11-30')).toISOString()).toBe('2026-12-07T06:00:00.000Z');
  });

  it('la XP pesa las materias como el examen real', () => {
    const unam = pesosExamen(simuladorDe('simulador-unam').BANCO);
    expect(unam.matematicas).toBeGreaterThan(unam.filosofia);
    const paa = pesosExamen(simuladorDe('simulador-paa').BANCO);
    expect(paa.matematicas).toBeGreaterThan(paa.redaccion);
    for (const s of simuladores()) for (const v of Object.values(pesosExamen(s.BANCO))) { expect(v).toBeGreaterThanOrEqual(0.5); expect(v).toBeLessThanOrEqual(2); }
  });

  it('XP por dificultad, combo de aciertos seguidos, nada por ir demasiado rápido y tope diario sin bloquear', () => {
    expect(xpRespuesta({ correcta: true, dif: 1, segundos: 10 }).xp).toBe(10);
    expect(xpRespuesta({ correcta: true, dif: 3, segundos: 10, peso: 1.5 }).xp).toBe(30);
    expect(xpRespuesta({ correcta: true, dif: 2, segundos: 10, seguidas: LIGA.combo.desde - 1 }).xp).toBe(15);
    expect(xpRespuesta({ correcta: true, dif: 2, segundos: 10, seguidas: LIGA.combo.desde }).xp).toBe(15 + LIGA.combo.bono);
    expect(xpRespuesta({ correcta: false, dif: 3, segundos: 10 }).xp).toBe(0);
    expect(xpRespuesta({ correcta: true, dif: 2, segundos: 1 })).toEqual({ xp: 0, motivo: 'rapido' });
    expect(xpRespuesta({ correcta: true, dif: 3, segundos: 10, xpHoy: LIGA.tope - 5 }).xp).toBe(5);
    expect(xpRespuesta({ correcta: true, dif: 3, segundos: 10, xpHoy: LIGA.tope })).toEqual({ xp: 0, motivo: 'tope' });
  });

  it('suben los primeros; en grupos chicos nadie baja; en la división más alta nadie sube', () => {
    expect(movimientos(30, 2)).toEqual({ sube: 6, baja: 6 });
    expect(movimientos(6, 3)).toEqual({ sube: 2, baja: 0 });
    expect(movimientos(2, 1)).toEqual({ sube: 1, baja: 0 });
    expect(movimientos(30, 1).baja).toBe(0);
    expect(movimientos(30, LIGA.divisiones.length).sube).toBe(0);
    const g = cerrarGrupo([{ xp: 300 }, { xp: 40 }, ...Array(10).fill({ xp: 100 })].sort((a, b) => b.xp - a.xp), 2);
    expect(g[0]).toMatchObject({ lugar: 1, resultado: 'sube', siguiente: 3 });
    expect(g.at(-1)).toMatchObject({ resultado: 'baja', siguiente: 1 });
    expect(cerrarGrupo([{ xp: 20 }, { xp: 10 }], 1)[0].resultado).toBe('queda');   // para subir hay que haber jugado de verdad
  });

  it('nombres: primer nombre + inicial, sin groserías y sin falsos positivos comunes', () => {
    expect(nombreLiga('  ana laura ', 'lópez')).toEqual({ nombre: 'Ana', inicial: 'L' });
    expect(nombreLiga('Penélope', '')).toEqual({ nombre: 'Penélope', inicial: '' });
    expect(nombreLiga('Ignacio', 'Ruiz')).toEqual({ nombre: 'Ignacio', inicial: 'R' });
    expect(nombreLiga('<b>', 'x')).toBeNull();
    expect(nombreLiga('pendejo')).toBeNull();
    expect(nombreGrosero('P3nd3j0')).toBe(true);
  });
});

describe('modo juego', () => {
  it('rondas de 10 preguntas cortas, sin lecturas, sin tutor y sin la respuesta en el navegador, en los 8 simuladores', () => {
    for (const s of simuladores()) {
      const g = armarRonda(s);
      expect(g.cliente, s.APP).toHaveLength(LIGA.preguntas);
      expect(new Set(g.clave.map(c => c.id)).size).toBe(LIGA.preguntas);
      expect(JSON.stringify(g.cliente)).not.toMatch(/"k"|"correcta"|"pasos"|"regla"|"pista"|"x":/);
      for (const [i, c] of g.clave.entries()) {
        const x = s.BANCO.REACTIVOS.find(y => y.id === c.id);
        expect(corta(x)).toBe(true);
        expect(x.texto).toBeFalsy();
        expect(g.cliente[i].e.length).toBeLessThanOrEqual(LIGA.largoMax);
        expect(g.cliente[i].o[c.k]).toBe(x.opciones[x.correcta]);
      }
    }
  });
});

describe('la liga de punta a punta (solo con el simulador)', () => {
  let env, ahora, n = 0;
  const pedir = (ruta, body, cookie = '') => worker.fetch(new Request(`https://vorka.mx${ruta}`, {
    method: body ? 'POST' : 'GET', redirect: 'manual',
    headers: { 'content-type': 'application/json', 'cf-connecting-ip': '10.2.0.1', ...(cookie ? { cookie } : {}) }, body: body ? JSON.stringify(body) : undefined,
  }), env);
  const avanzar = s => { ahora += s * 1000; vi.setSystemTime(ahora); };
  async function comprar(nombre = 'Ana López', app = 'simulador-paa') {
    const o = await crearOrden(env, { items: [{ slug: app }], email: `c${++n}@mail.com`, nombre });
    await aplicarPago(env, o.id, { resultado: 'aprobado', monto_centavos: o.monto_centavos ?? 24900, moneda: 'MXN', metodo_pago: 'card' });
    return (await cookieAcceso(env, o.id, Date.now() + 30 * 864e5)).split(';')[0];
  }
  const estado = async (cookie, app = 'simulador-paa') => (await pedir('/api/liga/estado', { app }, cookie)).json();
  const clave = id => JSON.parse(env.DB.raw.prepare('SELECT preguntas FROM liga_rondas WHERE id = ?').get(id).preguntas);
  // Juega una ronda contestando bien (o mal) cada pregunta, 6 s por respuesta
  async function jugar(cookie, { app = 'simulador-paa', bien = true } = {}) {
    const r = await (await pedir('/api/liga/ronda', { app }, cookie)).json();
    const c = clave(r.ronda), out = [];
    for (let i = 0; i < c.length; i++) {
      avanzar(6);
      const ok = typeof bien === 'function' ? bien(i) : bien;
      out.push(await (await pedir('/api/liga/responder', { app, ronda: r.ronda, i, opcion: ok ? c[i].k : (c[i].k + 1) % c[i].orden.length }, cookie)).json());
    }
    return { r, out };
  }

  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] });
    ahora = Date.parse('2026-12-08T18:00:00Z');   // martes, 12:00 en CDMX
    vi.setSystemTime(ahora);
    env = { DB: d1(), SITE_URL: 'https://vorka.mx', DOWNLOAD_TOKEN_SECRET: 's'.repeat(64), PRODUCTOS: { head: async () => ({ size: 1 }) } };
    env.DB.raw.exec('UPDATE products SET activo = 1');
  });
  afterEach(() => vi.useRealTimers());

  it('sin el simulador no hay liga: la página vende y la API no deja jugar; no hay liga pública ni en el sitemap', async () => {
    for (const app of Object.keys(GRATIS)) {
      const r = await pedir(`/${app}/liga/`);
      expect(r.status, app).toBe(200);
      const html = await r.text();
      expect(html).toContain('ca-caja');          // compra arriba
      expect(html).toContain('noindex');
      expect(html).not.toContain('window.LG');
      expect((await pedir(`/${app}/liga`)).status).toBe(301);
    }
    for (const a of ['estado', 'ronda', 'responder', 'nombre', 'salir']) expect((await pedir(`/api/liga/${a}`, { app: 'simulador-paa' })).status, a).toBe(401);
    expect((await pedir('/liga/')).status).not.toBe(200);
    expect(await sitemapTienda(env).then(x => typeof x === 'string' ? x : x.text())).not.toContain('/liga/');
    expect(await (await pedir('/simulador-paa/gratis/')).text()).not.toContain('/liga/');
  });

  it('la app del simulador comprado lleva a la liga', () => {
    expect(APP_JS).toContain("RUTA + '/liga/");
    expect(APP_JS).toContain('Liga semanal');
  });

  it('con el simulador: el nombre sale de la compra, la ronda se califica en el servidor y aparece en el ranking', async () => {
    const cookie = await comprar('ana laura López');
    const html = await (await pedir('/simulador-paa/liga/', null, cookie)).text();
    expect(html).toContain('window.LG');
    const e0 = await estado(cookie);
    expect(e0).toMatchObject({ jugador: { nombre: 'Ana L.' }, xp: 0, division: 1, divisionNombre: LIGA.divisiones[0], tope: LIGA.tope, preguntas: LIGA.preguntas });
    const { out } = await jugar(cookie);
    expect(out).toHaveLength(LIGA.preguntas);
    expect(out.every(x => x.correcta && x.xp > 0)).toBe(true);
    expect(JSON.stringify(out)).not.toMatch(/pasos|regla|pista/);   // sin tutor
    expect(out[LIGA.combo.desde - 1].seguidas).toBe(LIGA.combo.desde);
    const suma = out.reduce((t, x) => t + x.xp, 0);
    const e = await estado(cookie);
    expect(e).toMatchObject({ xp: suma, xpHoy: suma, lugar: 1, ambito: 'general' });
    expect(e.grupo).toEqual([expect.objectContaining({ n: 'Ana L.', xp: suma, yo: true })]);
    expect(e.todos).toEqual([expect.objectContaining({ k: 1, n: 'Ana L.', xp: suma, yo: true })]);
    expect(JSON.stringify(e)).not.toMatch(/@/);
    // Al pasar la meta del día cuenta en la racha del lobito
    expect(env.DB.raw.prepare("SELECT dia FROM simulador_dias WHERE app = 'simulador-paa'").all().map(x => x.dia)).toEqual([diaMX(ahora)]);
  });

  it('fallar corta el combo y no dice cómo resolverla; solo cuál era la correcta', async () => {
    const cookie = await comprar();
    const { out } = await jugar(cookie, { bien: i => i !== 1 });
    expect(out[1]).toMatchObject({ correcta: false, xp: 0, seguidas: 0 });
    expect(typeof out[1].k).toBe('number');
    expect(out[2].seguidas).toBe(1);
    expect(out[4].seguidas).toBe(3);
  });

  it('antitrampa: no se contesta dos veces, lo rápido no suma y la ronda es solo de su dueño', async () => {
    const yo = await comprar(), otro = await comprar('Beto Ruiz');
    const r = await (await pedir('/api/liga/ronda', { app: 'simulador-paa' }, yo)).json();
    const c = clave(r.ronda);
    avanzar(1);
    expect(await (await pedir('/api/liga/responder', { app: 'simulador-paa', ronda: r.ronda, i: 0, opcion: c[0].k }, yo)).json()).toMatchObject({ correcta: true, xp: 0, motivo: 'rapido' });
    expect((await pedir('/api/liga/responder', { app: 'simulador-paa', ronda: r.ronda, i: 0, opcion: c[0].k }, yo)).status).toBe(409);
    avanzar(10);
    expect((await pedir('/api/liga/responder', { app: 'simulador-paa', ronda: r.ronda, i: 1, opcion: c[1].k }, otro)).status).toBe(404);
    expect((await pedir('/api/liga/responder', { app: 'simulador-paa', ronda: r.ronda, i: 99, opcion: 0 }, yo)).status).toBe(400);
    // La compra de un simulador no abre la liga de otro
    expect((await pedir('/api/liga/ronda', { app: 'simulador-unam' }, yo)).status).toBe(401);
  });

  it('tope diario: después se sigue jugando sin sumar; al día siguiente vuelve a contar', async () => {
    const cookie = await comprar();
    for (let k = 0; k < 4; k++) await jugar(cookie);
    expect((await estado(cookie)).xpHoy).toBe(LIGA.tope);
    const extra = await jugar(cookie);   // no se bloquea
    expect(extra.out.every(x => x.xp === 0 && x.motivo === 'tope')).toBe(true);
    avanzar(864e2);
    await jugar(cookie);
    expect((await estado(cookie)).xpHoy).toBeGreaterThan(0);
  });

  it('el lunes se reinicia: el primero sube de división y el examen con muchos jugadores estrena su liga', async () => {
    const cookies = [];
    for (let k = 0; k < LIGA.minPorExamen; k++) cookies.push(await comprar(`Jugador${'abcdefghijklmnopqrstuvwxyz'[k]} X`));
    for (const [k, c] of cookies.entries()) await jugar(c, { bien: k === 0 ? true : i => i % 2 === 0 });
    ahora = Date.parse('2026-12-14T06:30:00Z'); vi.setSystemTime(ahora);   // lunes siguiente, 0:30 en CDMX
    expect((await cerrarLigas(env, ahora)).cerrados).toBe(1);
    expect((await cerrarLigas(env, ahora)).cerrados).toBe(0);   // una sola vez
    const filas = env.DB.raw.prepare("SELECT resultado, siguiente, lugar FROM liga_semanas WHERE semana = '2026-12-07' ORDER BY lugar").all();
    expect(filas[0]).toMatchObject({ lugar: 1, resultado: 'sube', siguiente: 2 });
    expect(filas.some(f => f.resultado === 'baja')).toBe(false);   // en la primera división nadie baja
    const e = await estado(cookies[0]);
    expect(e).toMatchObject({ division: 2, xp: 0, grupo: [] });   // semana nueva, desde cero
    await jugar(cookies[0]);
    expect(await estado(cookies[0])).toMatchObject({ division: 2, divisionNombre: LIGA.divisiones[1], ambito: 'simulador-paa' });
  });

  it('cambiar el nombre, no aparecer en las tablas y moderar desde Vorka OS', async () => {
    const a = await comprar('Carlos Méndez'), b = await comprar('Diana Soto');
    await jugar(a); await jugar(b);
    expect((await pedir('/api/liga/nombre', { app: 'simulador-paa', nombre: 'verga' }, a)).status).toBe(400);
    expect(await (await pedir('/api/liga/nombre', { app: 'simulador-paa', nombre: 'Charly', apellido: 'M' }, a)).json()).toMatchObject({ nombre: 'Charly M.' });
    expect((await estado(b)).todos.map(x => x.n)).toContain('Charly M.');
    await pedir('/api/liga/salir', { app: 'simulador-paa' }, a);
    expect((await estado(b)).todos.map(x => x.n)).not.toContain('Charly M.');
    expect((await estado(a)).todos.some(x => x.yo)).toBe(true);   // se sigue viendo a sí mismo
    await pedir('/api/liga/salir', { app: 'simulador-paa', volver: true }, a);
    expect((await estado(b)).todos.map(x => x.n)).toContain('Charly M.');
    const p = await ligasPanel(env);
    expect(p.resumen.activos).toBe(2);
    const diana = p.jugadores.find(j => j.nombre === 'Diana S.');
    await ocultarJugadorLiga(env, diana.id, { oculto: true });
    expect((await estado(a)).todos.map(x => x.n)).not.toContain('Diana S.');
    await expect(ocultarJugadorLiga(env, 'NOEXISTE22')).rejects.toThrow();
  });
});
