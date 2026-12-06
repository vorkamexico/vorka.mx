// Liga Vorka (src/simulador/liga.js + liga-reglas.js): ligas semanales sin vidas, XP calificada en el servidor,
// tope diario, repaso espaciado, cierre de semana con subir/bajar y moderación de nombres.
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { d1 } from './d1.js';
import worker from '../src/index.js';
import { simuladores, simuladorDe, cookieAcceso } from '../src/simulador/index.js';
import { GRATIS } from '../src/simulador/gratis.js';
import { armarRonda, cerrarLigas, ligasPanel, ocultarJugadorLiga, seccionesRonda } from '../src/simulador/liga.js';
import { LIGA, semanaDe, diaMX, cierreDe, pesosExamen, xpRespuesta, siguienteRepaso, movimientos, cerrarGrupo, racha, nombreLiga, nombreGrosero } from '../src/simulador/liga-reglas.js';
import { crearOrden, aplicarPago } from '../src/modelo.js';
import { sitemapTienda } from '../src/tienda.js';

describe('reglas de la liga', () => {
  it('la semana empieza el lunes a las 0:00 del centro de México (UTC−6)', () => {
    // Domingo 6 dic 2026, 23:30 en CDMX = lunes 7 dic 05:30 UTC → sigue siendo la semana del lunes 30 nov
    expect(semanaDe(Date.parse('2026-12-07T05:30:00Z'))).toBe('2026-11-30');
    expect(semanaDe(Date.parse('2026-12-07T06:00:00Z'))).toBe('2026-12-07');
    expect(diaMX(Date.parse('2026-12-07T05:59:00Z'))).toBe('2026-12-06');
    expect(new Date(cierreDe('2026-11-30')).toISOString()).toBe('2026-12-07T06:00:00.000Z');
  });

  it('la XP pesa las materias como el examen real', () => {
    const unam = pesosExamen(simuladorDe('simulador-unam').BANCO);
    expect(unam.matematicas).toBeGreaterThan(unam.filosofia ?? 0.5);
    const paa = pesosExamen(simuladorDe('simulador-paa').BANCO);
    expect(paa.matematicas).toBeGreaterThan(paa.redaccion);
    for (const s of simuladores()) for (const v of Object.values(pesosExamen(s.BANCO))) { expect(v).toBeGreaterThanOrEqual(0.5); expect(v).toBeLessThanOrEqual(2); }
  });

  it('XP por dificultad, bono de repaso, nada por ir demasiado rápido y tope diario sin bloquear', () => {
    expect(xpRespuesta({ correcta: true, dif: 1, segundos: 10 }).xp).toBe(10);
    expect(xpRespuesta({ correcta: true, dif: 3, segundos: 10, peso: 1.5 }).xp).toBe(30);
    expect(xpRespuesta({ correcta: true, dif: 2, segundos: 10, repaso: true }).xp).toBe(15 + LIGA.bonoRepaso);
    expect(xpRespuesta({ correcta: false, dif: 3, segundos: 10 }).xp).toBe(0);
    expect(xpRespuesta({ correcta: true, dif: 2, segundos: 1 })).toEqual({ xp: 0, motivo: 'rapido' });
    expect(xpRespuesta({ correcta: true, dif: 3, segundos: 10, xpHoy: LIGA.tope.gratis - 5 }).xp).toBe(5);
    expect(xpRespuesta({ correcta: true, dif: 3, segundos: 10, xpHoy: LIGA.tope.gratis })).toEqual({ xp: 0, motivo: 'tope' });
    expect(xpRespuesta({ correcta: true, dif: 3, segundos: 10, xpHoy: LIGA.tope.gratis, completo: true }).xp).toBe(20);
  });

  it('repetición espaciada: fallar vuelve mañana; acertar sube de caja hasta salir', () => {
    expect(siguienteRepaso(-1, false, '2026-12-06')).toEqual({ caja: 0, proximo: '2026-12-07' });
    expect(siguienteRepaso(0, true, '2026-12-07')).toEqual({ caja: 1, proximo: '2026-12-10' });
    expect(siguienteRepaso(2, false, '2026-12-07')).toEqual({ caja: 0, proximo: '2026-12-08' });
    expect(siguienteRepaso(LIGA.cajas.length - 1, true, '2026-12-07')).toBeNull();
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
    // Para subir hay que haber jugado de verdad
    expect(cerrarGrupo([{ xp: 20 }, { xp: 10 }], 1)[0].resultado).toBe('queda');
  });

  it('racha de días con la meta cumplida', () => {
    expect(racha(['2026-12-04', '2026-12-05', '2026-12-06'], '2026-12-06')).toBe(3);
    expect(racha(['2026-12-04', '2026-12-05'], '2026-12-06')).toBe(2);   // hoy todavía no juega: no se rompe
    expect(racha(['2026-12-03'], '2026-12-06')).toBe(0);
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

describe('rondas armadas en el servidor', () => {
  it('el navegador nunca recibe la clave; gratis = 5 de las secciones del simulacro gratis, completo = 10', () => {
    for (const s of simuladores()) {
      const g = armarRonda(s, { completo: false });
      expect(g.cliente, s.APP).toHaveLength(LIGA.preguntas.gratis);
      expect(JSON.stringify(g.cliente)).not.toMatch(/"k"|"correcta"|"pasos"|"regla"/);
      const secs = seccionesRonda(s, false);
      expect(g.clave.every(c => secs.includes(c.sec)), s.APP).toBe(true);
      for (const [i, c] of g.clave.entries()) expect(g.cliente[i].o[c.k]).toBe(s.BANCO.REACTIVOS.find(x => x.id === c.id).opciones[s.BANCO.REACTIVOS.find(x => x.id === c.id).correcta]);
      expect(armarRonda(s, { completo: true }).cliente).toHaveLength(LIGA.preguntas.completo);
    }
  });

  it('el repaso de errores va primero y no pasa de su parte de la ronda', () => {
    const s = simuladorDe('simulador-paa');
    const ids = armarRonda(s, { completo: true }).clave.map(c => c.id);
    const r = armarRonda(s, { completo: true, repaso: ids });
    expect(r.clave.filter(c => c.rep)).toHaveLength(Math.floor(LIGA.preguntas.completo * LIGA.repasoMax));
    expect(r.clave[0].rep).toBe(1);
    expect(new Set(r.clave.map(c => c.id)).size).toBe(r.clave.length);
  });
});

describe('la liga de punta a punta', () => {
  let env, ip = 1, ahora;
  const pedir = (ruta, body, headers = {}) => worker.fetch(new Request(`https://vorka.mx${ruta}`, {
    method: body ? 'POST' : 'GET', redirect: 'manual',
    headers: { 'content-type': 'application/json', 'cf-connecting-ip': `10.1.0.${ip}`, ...headers }, body: body ? JSON.stringify(body) : undefined,
  }), env);
  const avanzar = s => { ahora += s * 1000; vi.setSystemTime(ahora); };
  const entrar = async (nombre = 'Ana', apellido = 'López') => (await (await pedir('/api/liga/entrar', { nombre, apellido })).json()).token;
  const clave = id => JSON.parse(env.DB.raw.prepare('SELECT preguntas FROM liga_rondas WHERE id = ?').get(id).preguntas);
  // Juega una ronda contestando bien (o mal) cada pregunta, 10 s por respuesta
  async function jugar(token, { app = 'simulador-paa', bien = true, headers } = {}) {
    const r = await (await pedir('/api/liga/ronda', { token, app }, headers)).json();
    const c = clave(r.ronda), out = [];
    for (let i = 0; i < c.length; i++) {
      avanzar(10);
      out.push(await (await pedir('/api/liga/responder', { token, ronda: r.ronda, i, opcion: bien ? c[i].k : (c[i].k + 1) % c[i].orden.length })).json());
    }
    return { r, out };
  }

  beforeEach(() => {
    ip++;
    vi.useFakeTimers({ toFake: ['Date'] });
    ahora = Date.parse('2026-12-08T18:00:00Z');   // martes, 12:00 en CDMX
    vi.setSystemTime(ahora);
    env = { DB: d1(), SITE_URL: 'https://vorka.mx', DOWNLOAD_TOKEN_SECRET: 's'.repeat(64), PRODUCTOS: { head: async () => ({ size: 1 }) } };
    env.DB.raw.exec('UPDATE products SET activo = 1');
  });
  afterEach(() => vi.useRealTimers());

  it('las páginas de la liga existen en los 8 simuladores, con la compra arriba, y /liga/ está en el sitemap', async () => {
    for (const app of Object.keys(GRATIS)) {
      const r = await pedir(`/${app}/liga/`);
      expect(r.status, app).toBe(200);
      const html = await r.text();
      expect(html).toContain('ca-caja');
      expect(html).toContain('noindex');
      expect((await pedir(`/${app}/liga`)).status).toBe(301);
    }
    expect((await pedir('/liga/')).status).toBe(200);
    expect(await sitemapTienda(env).then(x => typeof x === 'string' ? x : x.text())).toContain('/liga/');
    // El simulacro gratis lleva a la liga
    expect(await (await pedir('/simulador-paa/gratis/')).text()).toContain('/simulador-paa/liga/');
  });

  it('entrar, jugar una ronda calificada en el servidor y aparecer en la tabla con nombre e inicial', async () => {
    expect((await pedir('/api/liga/entrar', { nombre: 'verga' })).status).toBe(400);
    const token = await entrar();
    const sinRonda = await (await pedir('/api/liga/estado', { token, app: 'simulador-paa' })).json();
    expect(sinRonda).toMatchObject({ jugador: { nombre: 'Ana L.' }, xp: 0, division: 1, divisionNombre: LIGA.divisiones[0], completo: false, tope: LIGA.tope.gratis });
    const { out } = await jugar(token);
    expect(out).toHaveLength(LIGA.preguntas.gratis);
    expect(out.every(x => x.correcta && x.xp > 0 && Array.isArray(x.pasos))).toBe(true);
    const e = await (await pedir('/api/liga/estado', { token, app: 'simulador-paa' })).json();
    const suma = out.reduce((t, x) => t + x.xp, 0);
    expect(e.xp).toBe(suma);
    expect(e.xpHoy).toBe(suma);
    expect(e.grupo).toEqual([expect.objectContaining({ n: 'Ana L.', xp: suma, yo: true })]);
    expect(e.ambito).toBe('general');   // la semana pasada nadie jugó PAA: liga general
    const g = await (await pedir('/api/liga/global', {})).json();
    expect(g.tabla[0]).toMatchObject({ n: 'Ana L.', xp: suma, ex: 'PAA' });
    expect(JSON.stringify(g)).not.toMatch(/@|token/);
  });

  it('antitrampa: sin token no hay ronda, no se contesta dos veces, lo rápido no suma y la ronda es solo de su dueño', async () => {
    expect((await pedir('/api/liga/ronda', { app: 'simulador-paa' })).status).toBe(401);
    const token = await entrar(), otro = await entrar('Beto');
    const r = await (await pedir('/api/liga/ronda', { token, app: 'simulador-paa' })).json();
    const c = clave(r.ronda);
    avanzar(1);
    const rapida = await (await pedir('/api/liga/responder', { token, ronda: r.ronda, i: 0, opcion: c[0].k })).json();
    expect(rapida).toMatchObject({ correcta: true, xp: 0, motivo: 'rapido' });
    expect((await pedir('/api/liga/responder', { token, ronda: r.ronda, i: 0, opcion: c[0].k })).status).toBe(409);
    avanzar(10);
    expect((await pedir('/api/liga/responder', { token: otro, ronda: r.ronda, i: 1, opcion: c[1].k })).status).toBe(404);
    expect((await pedir('/api/liga/responder', { token, ronda: r.ronda, i: 99, opcion: 0 })).status).toBe(400);
  });

  it('tope diario: después se sigue jugando sin sumar; al día siguiente vuelve a contar', async () => {
    const token = await entrar();
    for (let k = 0; k < 12; k++) await jugar(token);
    let e = await (await pedir('/api/liga/estado', { token, app: 'simulador-paa' })).json();
    expect(e.xpHoy).toBe(LIGA.tope.gratis);
    const extra = await jugar(token);   // no se bloquea
    expect(extra.out.every(x => x.xp === 0 && x.motivo === 'tope')).toBe(true);
    avanzar(864e2);
    await jugar(token);
    e = await (await pedir('/api/liga/estado', { token, app: 'simulador-paa' })).json();
    expect(e.xpHoy).toBeGreaterThan(0);
    expect(e.racha).toBe(2);
  });

  it('lo que fallas entra al repaso y vuelve al día siguiente', async () => {
    const token = await entrar();
    const { r } = await jugar(token, { bien: false });
    const fallados = clave(r.ronda).map(c => c.id);
    expect(env.DB.raw.prepare('SELECT COUNT(*) n FROM liga_repaso').get().n).toBe(fallados.length);
    avanzar(864e2);
    const r2 = await (await pedir('/api/liga/ronda', { token, app: 'simulador-paa' })).json();
    const c2 = clave(r2.ronda);
    expect(c2.filter(c => c.rep).length).toBe(Math.floor(LIGA.preguntas.gratis * LIGA.repasoMax));
    expect(fallados).toContain(c2[0].id);
    expect(r2.preguntas[0].rep).toBe(1);
  });

  it('con el simulador comprado: rondas de 10, más XP posible y la meta marca la racha del lobito', async () => {
    const o = await crearOrden(env, { items: [{ slug: 'simulador-paa' }], email: 'Ana@mail.com', nombre: 'Ana López' });
    await aplicarPago(env, o.id, { resultado: 'aprobado', monto_centavos: o.monto_centavos ?? 24900, moneda: 'MXN', metodo_pago: 'card' });
    const cookie = (await cookieAcceso(env, o.id, Date.now() + 864e5)).split(';')[0];
    const token = await entrar();
    const { r } = await jugar(token, { headers: { cookie } });
    expect(r.preguntas).toHaveLength(LIGA.preguntas.completo);
    expect(r.completo).toBe(true);
    const e = await (await pedir('/api/liga/estado', { token, app: 'simulador-paa' }, { cookie })).json();
    expect(e).toMatchObject({ completo: true, tope: LIGA.tope.completo, preguntas: LIGA.preguntas.completo });
    expect(env.DB.raw.prepare('SELECT email FROM liga_jugadores').get().email).toBe('ana@mail.com');
    expect(env.DB.raw.prepare('SELECT dia FROM simulador_dias WHERE app = ?').all('simulador-paa').map(x => x.dia)).toEqual([diaMX(ahora)]);
  });

  it('el lunes cierra la semana: el primero sube de división y el examen con muchos jugadores estrena su liga', async () => {
    const tokens = [];
    for (let k = 0; k < LIGA.minPorExamen; k++) { ip++; tokens.push(await entrar(`Jugador${'abcdefghijklmnopqrstuvwxyz'[k]}`)); }
    for (const [k, t] of tokens.entries()) { await jugar(t); if (k === 0) await jugar(t); }
    // Lunes siguiente, 0:30 en CDMX
    ahora = Date.parse('2026-12-14T06:30:00Z'); vi.setSystemTime(ahora);
    expect((await cerrarLigas(env, ahora)).cerrados).toBe(1);
    expect((await cerrarLigas(env, ahora)).cerrados).toBe(0);   // una sola vez
    const filas = env.DB.raw.prepare("SELECT resultado, siguiente, lugar FROM liga_semanas WHERE semana = '2026-12-07' ORDER BY lugar").all();
    expect(filas[0]).toMatchObject({ lugar: 1, resultado: 'sube', siguiente: 2 });
    expect(filas.filter(f => f.resultado === 'sube')).toHaveLength(movimientos(LIGA.minPorExamen, 1).sube);
    expect(filas.some(f => f.resultado === 'baja')).toBe(false);   // en la primera división nadie baja
    const e = await (await pedir('/api/liga/estado', { token: tokens[0], app: 'simulador-paa' })).json();
    expect(e.division).toBe(2);
    await jugar(tokens[0]);
    const e2 = await (await pedir('/api/liga/estado', { token: tokens[0], app: 'simulador-paa' })).json();
    expect(e2).toMatchObject({ division: 2, divisionNombre: LIGA.divisiones[1], ambito: 'simulador-paa' });
  });

  it('moderación desde Vorka OS: ocultar un nombre lo quita de todas las tablas', async () => {
    const token = await entrar('Carlos', 'M');
    await jugar(token);
    const p = await ligasPanel(env);
    expect(p.resumen.activos).toBe(1);
    expect(p.jugadores[0]).toMatchObject({ nombre: 'Carlos M.', oculto: false });
    await ocultarJugadorLiga(env, p.jugadores[0].id, { oculto: true });
    expect((await (await pedir('/api/liga/global', {})).json()).tabla).toEqual([]);
    // Él sí se sigue viendo en su propio grupo (no se le avisa ni se le bloquea)
    const e = await (await pedir('/api/liga/estado', { token, app: 'simulador-paa' })).json();
    expect(e.grupo[0].yo).toBe(true);
    await expect(ocultarJugadorLiga(env, 'NOEXISTE22')).rejects.toThrow();
  });

  it('cada quien puede salir de la liga: su nombre deja de verse', async () => {
    const token = await entrar('Luisa', 'N');
    await jugar(token);
    expect((await (await pedir('/api/liga/global', {})).json()).tabla).toHaveLength(1);
    expect((await pedir('/api/liga/salir', { token })).status).toBe(200);
    expect((await (await pedir('/api/liga/global', {})).json()).tabla).toEqual([]);
  });
});
