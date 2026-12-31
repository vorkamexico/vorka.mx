// Liga Vorka (src/simulador/liga.js + liga-reglas.js): ranking semanal y modo juego SOLO con el simulador comprado,
// sin vidas, XP calificada en el servidor, combo de aciertos, tope diario, cierre de semana con subir/bajar y moderación.
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { d1 } from './d1.js';
import worker from '../src/index.js';
import { simuladores, simuladorDe, cookieAcceso } from '../src/simulador/index.js';
import { GRATIS } from '../src/simulador/gratis.js';
import { armarRonda, armarEscalera, corta, cerrarLigas, ligasPanel, ocultarJugadorLiga, materiasLiga } from '../src/simulador/liga.js';
import { LIGA, JUEGO, MISIONES, semanaDe, diaMX, cierreDe, pesosExamen, xpRespuesta, movimientos, cerrarGrupo, nombreLiga, nombreGrosero,
  nivelDe, avanzarRacha, rachaHoy, misionesDe, logrosDe, nuevosLogros, tituloValido, textoTitulo, horaLobo, dominioDe } from '../src/simulador/liga-reglas.js';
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
  it('cada partida es distinta: sin repetir lo reciente, sin abrir con la misma materia y sin abusar de una materia con pocas cortas', () => {
    for (const s of simuladores()) for (const arma of [armarRonda, armarEscalera]) {
      const hace = new Map(), inicios = [];
      for (let k = 0; k < 4; k++) {
        const { clave } = arma(s, { vistas: { hace, inicios } });
        if (inicios.length) expect(inicios, s.APP).not.toContain(clave[0].sec);
        inicios.unshift(clave[0].sec); inicios.length = Math.min(2, inicios.length);
        if (s.APP !== 'simulador-paa') expect(clave.some(c => hace.has(c.id)), s.APP).toBe(false);
        clave.forEach(c => hace.set(c.id, 0));
      }
    }
    let lectura = 0; for (let k = 0; k < 300; k++) lectura += armarRonda(simuladorDe('simulador-paa')).clave.filter(c => c.sec === 'lectura').length;
    expect(lectura / 3000).toBeLessThan(0.14);   // antes, 1 de cada 4 preguntas salía de las mismas 9
    // Con todo visto, la ronda se arma igual y completa
    const paa = simuladorDe('simulador-paa'), hace = new Map(paa.BANCO.REACTIVOS.map((x, i) => [x.id, i % 40]));
    expect(armarRonda(paa, { vistas: { hace, inicios: [] } }).clave).toHaveLength(LIGA.preguntas);
  });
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

describe('juego de largo plazo: reglas', () => {
  it('nivel de por vida: cada nivel cuesta un poco más y sigue subiendo durante meses', () => {
    expect(nivelDe(0)).toEqual({ nivel: 1, desde: 0, hasta: 100 });
    expect(nivelDe(100).nivel).toBe(2);
    expect(nivelDe(219).nivel).toBe(2);
    expect(nivelDe(220).nivel).toBe(3);
    // 6 meses a 100 XP diarios ≈ 18,000 XP: todavía no se acaba
    expect(nivelDe(18000).nivel).toBeGreaterThan(30);
    expect(nivelDe(18000).nivel).toBeLessThan(100);
  });

  it('racha: sigue, se reinicia si faltas y los escudos (uno cada 7 días, máximo 2) la cuidan', () => {
    expect(avanzarRacha({}, '2026-12-08')).toMatchObject({ racha: 1, racha_max: 1, escudos: 0 });
    expect(avanzarRacha({ racha: 3, racha_max: 3, racha_dia: '2026-12-07' }, '2026-12-08')).toMatchObject({ racha: 4 });
    expect(avanzarRacha({ racha: 4, racha_max: 4, racha_dia: '2026-12-08' }, '2026-12-08')).toMatchObject({ racha: 4, usados: 0 });   // mismo día
    expect(avanzarRacha({ racha: 4, racha_max: 9, racha_dia: '2026-12-05' }, '2026-12-08')).toMatchObject({ racha: 1, racha_max: 9 });   // faltó 2 días sin escudos
    expect(avanzarRacha({ racha: 6, racha_dia: '2026-12-07' }, '2026-12-08')).toMatchObject({ racha: 7, escudos: 1, gano: 1 });
    expect(avanzarRacha({ racha: 13, racha_dia: '2026-12-07', escudos: 2 }, '2026-12-08')).toMatchObject({ racha: 14, escudos: 2, gano: 0 });   // tope de 2
    expect(avanzarRacha({ racha: 9, racha_dia: '2026-12-06', escudos: 1 }, '2026-12-08')).toMatchObject({ racha: 10, escudos: 0, usados: 1 });
    expect(rachaHoy({ racha: 5, racha_dia: '2026-12-08' }, '2026-12-08')).toMatchObject({ racha: 5, hecha: true });
    expect(rachaHoy({ racha: 5, racha_dia: '2026-12-07' }, '2026-12-08')).toMatchObject({ racha: 5, hecha: false, enRiesgo: true });
    expect(rachaHoy({ racha: 5, racha_dia: '2026-12-06', escudos: 1 }, '2026-12-08')).toMatchObject({ racha: 5, protegida: 1 });
    expect(rachaHoy({ racha: 5, racha_dia: '2026-12-05', escudos: 1 }, '2026-12-08')).toMatchObject({ racha: 0, perdio: 5 });
  });

  it('misiones: 3 al día (fácil, media, difícil), iguales todo el día y distintas entre días', () => {
    const m = misionesDe('ABCDEFGHJK', '2026-12-08');
    expect(m).toHaveLength(3);
    expect(m.map(id => MISIONES[id].nivel)).toEqual([1, 2, 3]);
    expect(misionesDe('ABCDEFGHJK', '2026-12-08')).toEqual(m);
    const dias = new Set(Array.from({ length: 20 }, (_, k) => misionesDe('ABCDEFGHJK', `2026-12-${String(k + 1).padStart(2, '0')}`).join()));
    expect(dias.size).toBeGreaterThan(3);
  });

  it('logros por niveles, nuevos al subir, y títulos solo de lo ganado', () => {
    const L = logrosDe({ racha_max: 8, rondas: 12, xp_total: 0 });
    expect(L.find(x => x.id === 'racha')).toMatchObject({ nivel: 2, siguiente: 14, texto: 'Racha de 7 días' });
    expect(L.find(x => x.id === 'rondas')).toMatchObject({ nivel: 2, siguiente: 50 });
    expect(L.find(x => x.id === 'perfectas')).toMatchObject({ nivel: 0, texto: 'Una ronda perfecta' });
    expect(nuevosLogros({ rondas: 9 }, { rondas: 10 })).toEqual([expect.objectContaining({ id: 'rondas', nivel: 2 })]);
    expect(nuevosLogros({ rondas: 10 }, { rondas: 11 })).toEqual([]);
    expect(tituloValido({ racha_max: 8 }, 'racha:2')).toBe('racha:2');
    expect(tituloValido({ racha_max: 8 }, 'racha:3')).toBeNull();
    expect(tituloValido({ racha_max: 8 }, '<b>')).toBeNull();
    expect(textoTitulo('racha:2')).toBe('Racha de 7 días');
  });

  it('Hora del lobo: doble XP de 8 a 9 de la noche (centro de México), sin pasar el tope', () => {
    expect(horaLobo(Date.parse('2026-12-09T02:30:00Z'))).toBe(true);    // 20:30 CDMX
    expect(horaLobo(Date.parse('2026-12-09T03:00:00Z'))).toBe(false);   // 21:00
    expect(horaLobo(Date.parse('2026-12-08T20:30:00Z'))).toBe(false);   // 14:30
    expect(xpRespuesta({ correcta: true, dif: 2, segundos: 10, factor: 2 }).xp).toBe(30);
    expect(xpRespuesta({ correcta: true, dif: 2, segundos: 10, factor: 2, xpHoy: LIGA.tope - 10 }).xp).toBe(10);
    expect(xpRespuesta({ correcta: true, dif: 2, segundos: 2, minSeg: JUEGO.relampago.segundosMin }).xp).toBe(15);
  });

  it('dominio: 5 huellas por materia y cada simulador tiene materias para entrenar', () => {
    expect([0, 9, 10, 59, 60, 160, 999].map(dominioDe)).toEqual([0, 0, 1, 2, 3, 5, 5]);
    for (const s of simuladores()) {
      const m = materiasLiga(s);
      expect(m.length, s.APP).toBeGreaterThan(0);
      const r = armarRonda(s, { sec: m[0].id });
      expect(r.clave.every(q => q.sec === m[0].id), s.APP).toBe(true);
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
  async function jugar(cookie, { app = 'simulador-paa', bien = true, modo, sec, seg = 6, cuantas, terminar = false } = {}) {
    const r = await (await pedir('/api/liga/ronda', { app, modo, sec }, cookie)).json();
    const c = clave(r.ronda), out = [];
    for (let i = 0; i < (cuantas ?? c.length); i++) {
      avanzar(seg);
      const ok = typeof bien === 'function' ? bien(i) : bien;
      out.push(await (await pedir('/api/liga/responder', { app, ronda: r.ronda, i, opcion: ok ? c[i].k : (c[i].k + 1) % c[i].orden.length }, cookie)).json());
    }
    const fin = terminar ? await (await pedir('/api/liga/terminar', { app, ronda: r.ronda }, cookie)).json() : null;
    return { r, out, fin };
  }

  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] });
    ahora = Date.parse('2026-12-08T18:00:00Z');   // martes, 12:00 en CDMX
    vi.setSystemTime(ahora);
    env = { DB: d1(), SITE_URL: 'https://vorka.mx', DOWNLOAD_TOKEN_SECRET: 's'.repeat(64), PRODUCTOS: { head: async () => ({ size: 1 }) } };
    env.DB.raw.exec('UPDATE products SET activo = 1');
  });
  afterEach(() => vi.useRealTimers());

  it('respuesta al instante: la clave revuelta de cada pregunta (v) da la correcta en todos los modos', async () => {
    const cookie = await comprar();
    for (const modo of ['clasica', 'relampago', 'escalera', 'aguante']) {
      const r = await (await pedir('/api/liga/ronda', { app: 'simulador-paa', modo }, cookie)).json();
      const c = clave(r.ronda);
      r.preguntas.forEach((q, i) => {
        const n = q.o.length;
        expect(((q.v - 3 * i - 1) % n + n) % n, `${modo} ${i}`).toBe(c[i].k);
      });
      expect(JSON.stringify(r.preguntas)).not.toMatch(/"k":/);
    }
  });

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
    for (const a of ['estado', 'ronda', 'responder', 'terminar', 'titulo', 'nombre', 'salir']) expect((await pedir(`/api/liga/${a}`, { app: 'simulador-paa' })).status, a).toBe(401);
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
    // Las misiones cumplidas suman a la semana (fuera del tope diario)
    const bono = out.flatMap(x => x.premios.misiones).reduce((t, m) => t + m.premio, 0);
    const e = await estado(cookie);
    expect(e).toMatchObject({ xp: suma + bono, xpHoy: suma, lugar: 1, ambito: 'general' });
    expect(e.grupo).toEqual([expect.objectContaining({ n: 'Ana L.', xp: suma + bono, yo: true })]);
    expect(e.todos).toEqual([expect.objectContaining({ k: 1, n: 'Ana L.', xp: suma + bono, yo: true })]);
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
    expect((await cerrarLigas(env, ahora)).cerrados).toBe(Math.ceil(LIGA.minPorExamen / LIGA.grupo));   // grupos de 10
    expect((await cerrarLigas(env, ahora)).cerrados).toBe(0);   // una sola vez
    const filas = env.DB.raw.prepare("SELECT resultado, siguiente, lugar FROM liga_semanas WHERE semana = '2026-12-07' ORDER BY lugar").all();
    expect(filas[0]).toMatchObject({ lugar: 1, resultado: 'sube', siguiente: 2 });
    expect(filas.some(f => f.resultado === 'baja')).toBe(false);   // en la primera división nadie baja
    const e = await estado(cookies[0]);
    expect(e).toMatchObject({ division: 2, xp: 0, grupo: [] });   // semana nueva, desde cero
    await jugar(cookies[0]);
    // Con menos de LIGA.todosJuntos jugadores, todos siguen en el mismo grupo: cada quien con su división
    const e2 = await estado(cookies[0]);
    expect(e2).toMatchObject({ division: 2, divisionNombre: LIGA.divisiones[1], ambito: 'general' });
    await jugar(cookies[1]);
    const e3 = await estado(cookies[1]);
    expect([1, 2]).toContain(e3.division);   // en un grupo de 10 suben 2: puede haber subido o no
    expect(e3.grupo.map(f => f.yo)).toContain(true);
    expect(e3.grupo.length).toBe(2);   // el de la división 2 y el de la 1, en el mismo grupo
  });

  it('todos juntos: en el grupo mixto nadie baja y cada quien sube desde su división', () => {
    const g = cerrarGrupo([{ xp: 300, division: 2 }, { xp: 200, division: LIGA.divisiones.length }, { xp: 100, division: 1 }, { xp: 50, division: 3 }, { xp: 10, division: 1 }], 0);
    expect(g.map(f => f.resultado)).toEqual(['sube', 'queda', 'queda', 'queda', 'queda']);
    expect(g.map(f => f.siguiente)).toEqual([3, LIGA.divisiones.length, 1, 3, 1]);
  });

  it('quien tiene dos simuladores sale una vez en su grupo, con la XP sumada, y al cerrar cuenta como una persona', async () => {
    const dos = async app => { const o = await crearOrden(env, { items: [{ slug: app === 'simulador-paa' ? app : `${app}-paquete` }], email: 'dos@mail.com', nombre: 'Dora Sanz' });
      await aplicarPago(env, o.id, { resultado: 'aprobado', monto_centavos: o.monto_centavos ?? 24900, moneda: 'MXN', metodo_pago: 'card' });
      return (await cookieAcceso(env, o.id, Date.now() + 30 * 864e5, app)).split(';')[0]; };
    const paa = await dos('simulador-paa'), unam = await dos('simulador-unam'), otro = await comprar('Beto Ruiz'), otra = await comprar('Ceci Paz');
    await jugar(paa); await jugar(unam, { app: 'simulador-unam' }); await jugar(otro, { bien: i => i % 2 === 0 }); await jugar(otra, { bien: i => i < 2 });
    const e = await estado(unam, 'simulador-unam');
    const yo = e.grupo.filter(f => f.yo);
    expect(yo.length).toBe(1);
    expect(e.grupo.filter(f => f.n === yo[0].n).length).toBe(1);
    const filas = env.DB.raw.prepare("SELECT xp, grupo_id FROM liga_semanas WHERE app IN ('simulador-paa','simulador-unam') AND jugador_id = (SELECT jugador_id FROM liga_semanas GROUP BY jugador_id HAVING COUNT(*) = 2)").all();
    expect(new Set(filas.map(f => f.grupo_id)).size).toBe(1);
    expect(yo[0].xp).toBe(filas[0].xp + filas[1].xp);
    expect(e.xp).toBe(yo[0].xp);
    expect(yo[0].ex).toContain(',');
    expect(e.grupo.length).toBe(3);
    ahora = Date.parse('2026-12-14T06:30:00Z'); vi.setSystemTime(ahora);
    await cerrarLigas(env, ahora);
    const cierre = env.DB.raw.prepare("SELECT jugador_id, lugar, resultado FROM liga_semanas WHERE semana = '2026-12-07' ORDER BY lugar").all();
    const lugares = [...new Set(cierre.map(f => f.lugar))];
    expect(lugares).toEqual([1, 2, 3]);   // 4 filas, 3 personas
  });

  it('grupos de 10 y «Cerca de ti»: 10 filas alrededor de la tuya, sin decir cuántos son', async () => {
    const cookies = [];
    for (let k = 0; k < 14; k++) cookies.push(await comprar(`Jugador${'abcdefghijklmnopqrstuvwxyz'[k]} X`));
    for (const [k, c] of cookies.entries()) await jugar(c, { cuantas: 1 + (k % 7), seg: 8 });
    const e = await estado(cookies[13]);
    expect(e.grupo.length).toBeLessThanOrEqual(LIGA.grupo);
    expect(e.todos).toHaveLength(10);
    expect(e.todos.some(x => x.yo)).toBe(true);
    expect(new Set(e.todos.map(x => x.k)).size).toBe(10);
    // Tu lugar arriba: el mismo que en la tabla, y a quién alcanzas
    const yo = e.todos.find(x => x.yo);
    expect(e.manada.lugar).toBe(yo.k);
    const arriba = e.todos.find(x => x.k === yo.k - 1);
    if (arriba) expect(e.manada.rival).toEqual({ n: arriba.n, faltan: arriba.xp - yo.xp + 1 });
    // Tarjeta del inicio del simulador
    const l = await (await pedir('/api/liga/lugar', { app: 'simulador-paa' }, cookies[13])).json();
    expect(l).toMatchObject({ lugar: yo.k, xp: yo.xp });
    expect(JSON.stringify(l)).not.toMatch(/total|de \d+/);
    // …con quién va arriba (los 5 primeros), tu fila y quién viene detrás, para el ranking a la vista del inicio
    expect(l.top.map(f => f.k)).toEqual([1, 2, 3, 4, 5]);
    expect(l.yo).toMatchObject({ k: yo.k, xp: yo.xp, yo: true });
    const detras = e.todos.find(x => x.k === yo.k + 1);
    expect(l.abajo ? l.abajo.n : null).toBe(detras ? detras.n : null);
    expect(Object.keys(l.top[0]).sort()).toEqual(['k', 'n', 'xp', 'yo']);   // sin correos ni ids
    // Al terminar una ronda te dice tu lugar nuevo
    const { fin } = await jugar(cookies[0], { cuantas: 10, seg: 8, terminar: true });
    expect(fin.manada.lugar).toBeGreaterThanOrEqual(1);
    // Quien aún no juega: sin lugar
    const nuevo = await comprar('Nuevo Z');
    expect(await (await pedir('/api/liga/lugar', { app: 'simulador-paa' }, nuevo)).json()).toMatchObject({ lugar: null, rival: null });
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
    expect(diana).toMatchObject({ examenes: ['PAA'], oculto: false });
    expect(diana.nivel).toBeGreaterThanOrEqual(1);
    expect(JSON.stringify(p)).not.toMatch(/@/);                       // el panel nunca trae correos
    expect((await ligasPanel(env, { q: 'diána' })).jugadores.map(j => j.nombre)).toEqual(['Diana S.']);
    await ocultarJugadorLiga(env, diana.id, { oculto: true });
    const oc = await ligasPanel(env, { filtro: 'ocultos' });
    expect(oc.jugadores.map(j => j.nombre)).toEqual(['Diana S.']);
    expect(oc.resumen.ocultos).toBe(1);
    expect((await estado(a)).todos.map(x => x.n)).not.toContain('Diana S.');
    await expect(ocultarJugadorLiga(env, 'NOEXISTE22')).rejects.toThrow();
  });
  it('terminar la ronda: cuenta rondas, premia la perfecta (+10), da logros y no se cobra dos veces', async () => {
    const cookie = await comprar();
    const r = await (await pedir('/api/liga/ronda', { app: 'simulador-paa' }, cookie)).json();
    expect((await pedir('/api/liga/terminar', { app: 'simulador-paa', ronda: r.ronda }, cookie)).status).toBe(409);   // faltan preguntas
    const { fin } = await jugar(cookie, { terminar: true });
    expect(fin).toMatchObject({ aciertos: LIGA.preguntas, perfecta: true, bono: JUEGO.perfecta.bono });
    const ids = [...fin.premios.logros.map(l => l.id)];
    expect(ids).toEqual(expect.arrayContaining(['rondas', 'perfectas']));
    const j = env.DB.raw.prepare('SELECT rondas, perfectas, mejor_combo, xp_total FROM liga_jugadores').get();
    expect(j).toMatchObject({ rondas: 1, perfectas: 1, mejor_combo: LIGA.preguntas });
    const e = await estado(cookie);
    expect(e.nivel.xp).toBe(j.xp_total);
    expect(e.logros.find(l => l.id === 'perfectas').nivel).toBe(1);
    // Una ronda con un error no es perfecta
    const otra = await jugar(cookie, { bien: i => i !== 3, terminar: true });
    expect(otra.fin).toMatchObject({ perfecta: false, bono: 0 });
    expect((await pedir('/api/liga/terminar', { app: 'simulador-paa', ronda: otra.r.ronda }, cookie)).status).toBe(409);   // ya terminó
    expect((await pedir('/api/liga/responder', { app: 'simulador-paa', ronda: otra.r.ronda, i: 0, opcion: 0 }, cookie)).status).toBe(409);
  });

  it('racha de la liga: sigue día con día, se pierde si faltas y un escudo la cuida', async () => {
    const cookie = await comprar();
    await jugar(cookie);
    expect((await estado(cookie)).racha).toMatchObject({ racha: 1, hecha: true });
    avanzar(864e2); await jugar(cookie);
    expect((await estado(cookie)).racha).toMatchObject({ racha: 2, hecha: true });
    avanzar(864e2 * 2);   // faltó un día, sin escudos
    expect((await estado(cookie)).racha).toMatchObject({ racha: 0, perdio: 2 });
    const { out } = await jugar(cookie);
    expect(out.find(x => x.premios.racha).premios.racha).toMatchObject({ racha: 1 });
    // Con un escudo: falta un día y la racha sigue
    env.DB.raw.exec("UPDATE liga_jugadores SET racha = 6, escudos = 1");
    avanzar(864e2 * 2);
    expect((await estado(cookie)).racha).toMatchObject({ racha: 6, protegida: 1 });
    const x = await jugar(cookie);
    expect(x.out.find(y => y.premios.racha).premios.racha).toMatchObject({ racha: 7, usados: 1, gano: 1, escudos: 1 });
    expect((await estado(cookie)).semana7.filter(d => d.hecho).length).toBeGreaterThanOrEqual(2);
  });

  it('misiones: se cumplen jugando, se cobran una sola vez y suman a la semana', async () => {
    const cookie = await comprar();
    const e0 = await estado(cookie);
    expect(e0.misiones).toHaveLength(3);
    expect(e0.misiones.every(m => m.va === 0 && !m.hecha)).toBe(true);
    await jugar(cookie, { terminar: true });
    await jugar(cookie, { terminar: true });
    await jugar(cookie, { modo: 'escalera', bien: i => i > 0, terminar: true });   // sin ronda perfecta
    const e = await estado(cookie);
    const hechas = e.misiones.filter(m => m.hecha);
    expect(hechas.length).toBeGreaterThan(0);
    const dia = env.DB.raw.prepare('SELECT misiones, bono FROM liga_dias').get();
    expect(dia.misiones.split(',').sort()).toEqual(hechas.map(m => m.id).sort());
    expect(dia.bono).toBe(hechas.reduce((t, m) => t + m.premio, 0) + 2 * JUEGO.perfecta.bono);
  });

  it('Relámpago: hasta 30 preguntas en 60 segundos; después ya no se aceptan respuestas', async () => {
    const cookie = await comprar();
    const r = await (await pedir('/api/liga/ronda', { app: 'simulador-paa', modo: 'relampago' }, cookie)).json();
    expect(r).toMatchObject({ modo: 'relampago', segundos: JUEGO.relampago.segundos });
    expect(r.preguntas).toHaveLength(JUEGO.relampago.preguntas);
    const c = clave(r.ronda);
    expect((await pedir('/api/liga/terminar', { app: 'simulador-paa', ronda: r.ronda }, cookie)).status).toBe(409);   // todavía hay tiempo
    for (let i = 0; i < 12; i++) { avanzar(2); expect((await (await pedir('/api/liga/responder', { app: 'simulador-paa', ronda: r.ronda, i, opcion: c[i].k }, cookie)).json()).xp).toBeGreaterThan(0); }
    avanzar(34);   // 58 s: el navegador ya dice que se acabó; el servidor deja cerrar aunque todavía acepte respuestas por la gracia
    expect((await pedir('/api/liga/responder', { app: 'simulador-paa', ronda: r.ronda, i: 12, opcion: c[12].k }, cookie)).status).toBe(200);
    const fin = await (await pedir('/api/liga/terminar', { app: 'simulador-paa', ronda: r.ronda }, cookie)).json();
    avanzar(26);
    expect((await pedir('/api/liga/responder', { app: 'simulador-paa', ronda: r.ronda, i: 13, opcion: c[13].k }, cookie)).status).toBe(409);
    // Y si no cierra a tiempo, después de los 65 s ya no se aceptan respuestas
    const r2 = await (await pedir('/api/liga/ronda', { app: 'simulador-paa', modo: 'relampago' }, cookie)).json();
    avanzar(66);
    expect((await pedir('/api/liga/responder', { app: 'simulador-paa', ronda: r2.ronda, i: 0, opcion: clave(r2.ronda)[0].k }, cookie)).status).toBe(409);
    expect(fin).toMatchObject({ modo: 'relampago', aciertos: 13, contestadas: 13, perfecta: false });
    expect(env.DB.raw.prepare('SELECT mejor_relampago FROM liga_jugadores').get().mejor_relampago).toBe(13);
    expect(fin.premios.logros.map(l => l.id)).toContain('relampago');
  });

  it('Escalera: 12 preguntas que suben de nivel y cuentan para su misión', async () => {
    const cookie = await comprar();
    const r = await (await pedir('/api/liga/ronda', { app: 'simulador-paa', modo: 'escalera' }, cookie)).json();
    expect(r.modo).toBe('escalera');
    expect(r.preguntas).toHaveLength(3 * JUEGO.escalera.porNivel);
    expect(r.preguntas.map(q => q.n)).toEqual([1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3]);
    const c = clave(r.ronda);
    expect(c.map(q => q.dif)).toEqual([1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3]);
    expect(new Set(c.map(q => q.id)).size).toBe(12);
    expect(r.preguntas.every(q => !('k' in q))).toBe(true);
    for (let i = 0; i < 12; i++) { avanzar(5); await pedir('/api/liga/responder', { app: 'simulador-paa', ronda: r.ronda, i, opcion: i === 5 ? (c[i].k + 1) % c[i].orden.length : c[i].k }, cookie); }
    const fin = await (await pedir('/api/liga/terminar', { app: 'simulador-paa', ronda: r.ronda }, cookie)).json();
    expect(fin).toMatchObject({ modo: 'escalera', aciertos: 11, perfecta: false });
    expect(env.DB.raw.prepare('SELECT escaleras FROM liga_dias').get().escaleras).toBe(1);
  });

  it('Hasta fallar: sigue hasta el primer error, ya no acepta más y guarda el récord', async () => {
    const cookie = await comprar();
    const r = await (await pedir('/api/liga/ronda', { app: 'simulador-paa', modo: 'aguante' }, cookie)).json();
    expect(r).toMatchObject({ modo: 'aguante', record: 0 });
    expect(r.preguntas).toHaveLength(JUEGO.aguante.max);
    const c = clave(r.ronda);
    for (let i = 0; i < 7; i++) { avanzar(5); expect((await (await pedir('/api/liga/responder', { app: 'simulador-paa', ronda: r.ronda, i, opcion: c[i].k }, cookie)).json()).correcta).toBe(true); }
    expect((await pedir('/api/liga/terminar', { app: 'simulador-paa', ronda: r.ronda }, cookie)).status).toBe(409);   // todavía no falla
    avanzar(5);
    expect((await (await pedir('/api/liga/responder', { app: 'simulador-paa', ronda: r.ronda, i: 7, opcion: (c[7].k + 1) % c[7].orden.length }, cookie)).json()).correcta).toBe(false);
    avanzar(5);
    expect((await pedir('/api/liga/responder', { app: 'simulador-paa', ronda: r.ronda, i: 8, opcion: c[8].k }, cookie)).status).toBe(409);
    const fin = await (await pedir('/api/liga/terminar', { app: 'simulador-paa', ronda: r.ronda }, cookie)).json();
    expect(fin).toMatchObject({ modo: 'aguante', aciertos: 7, contestadas: 8, perfecta: false, record: { antes: 0 }, mejor: 7 });
    expect(fin.premios.logros.map(l => l.id)).toContain('aguante');
    expect(env.DB.raw.prepare('SELECT mejor_aguante FROM liga_jugadores').get().mejor_aguante).toBe(7);
    // La siguiente ronda trae el récord; si no lo supera, el récord se queda
    const r2 = await (await pedir('/api/liga/ronda', { app: 'simulador-paa', modo: 'aguante' }, cookie)).json();
    expect(r2.record).toBe(7);
    const c2 = clave(r2.ronda);
    avanzar(5);
    await pedir('/api/liga/responder', { app: 'simulador-paa', ronda: r2.ronda, i: 0, opcion: (c2[0].k + 1) % c2[0].orden.length }, cookie);
    const fin2 = await (await pedir('/api/liga/terminar', { app: 'simulador-paa', ronda: r2.ronda }, cookie)).json();
    expect(fin2).toMatchObject({ aciertos: 0, record: null, mejor: 7 });
    expect((await estado(cookie)).jugador.mejorAguante).toBe(7);
  });

  it('Entrena una materia: solo esa materia y suma huellas', async () => {
    const cookie = await comprar();
    const m = materiasLiga(simuladorDe('simulador-paa'))[0];
    expect((await pedir('/api/liga/ronda', { app: 'simulador-paa', modo: 'materia', sec: 'no-existe' }, cookie)).status).toBe(400);
    const { r, out } = await jugar(cookie, { modo: 'materia', sec: m.id, terminar: true });
    expect(clave(r.ronda).every(q => q.sec === m.id)).toBe(true);
    expect(out.find(x => x.huella)?.huella).toMatchObject({ sec: m.id, huellas: 1 });
    const e = await estado(cookie);
    expect(e.materias.find(x => x.id === m.id)).toMatchObject({ huellas: 1, aciertos: LIGA.preguntas });
  });

  it('Hora del lobo: de 8 a 9 de la noche cada acierto vale doble', async () => {
    const cookie = await comprar();
    ahora = Date.parse('2026-12-09T02:10:00Z'); vi.setSystemTime(ahora);   // 20:10 CDMX
    const { out } = await jugar(cookie, { cuantas: 1 });
    expect(out[0]).toMatchObject({ correcta: true, doble: true });
    expect(out[0].xp % 2).toBe(0);
    expect((await estado(cookie)).horaLobo.activa).toBe(true);
  });

  it('título: solo un logro ganado, y se ve en el ranking', async () => {
    const cookie = await comprar();
    expect((await pedir('/api/liga/titulo', { app: 'simulador-paa', titulo: 'rondas:1' }, cookie)).status).toBe(400);
    await jugar(cookie, { terminar: true });
    expect(await (await pedir('/api/liga/titulo', { app: 'simulador-paa', titulo: 'rondas:1' }, cookie)).json()).toMatchObject({ ok: true, texto: 'Tu primera ronda' });
    const e = await estado(cookie);
    expect(e.jugador.titulo).toBe('rondas:1');
    expect(e.grupo[0]).toMatchObject({ t: 'Tu primera ronda', lv: e.nivel.nivel });
    expect(await (await pedir('/api/liga/titulo', { app: 'simulador-paa', titulo: '' }, cookie)).json()).toMatchObject({ titulo: '' });
  });

  it('el cierre del lunes cuenta logros de liga: división alcanzada y primer lugar', async () => {
    const cs = [await comprar('Ana A'), await comprar('Beto B'), await comprar('Caro C')];
    await jugar(cs[0]); await jugar(cs[1], { bien: i => i % 2 === 0 }); await jugar(cs[2], { bien: i => i % 3 === 0 });
    ahora = Date.parse('2026-12-14T06:30:00Z'); vi.setSystemTime(ahora);
    await cerrarLigas(env, ahora);
    const j = env.DB.raw.prepare("SELECT nombre, division_max, primeros FROM liga_jugadores ORDER BY nombre").all();
    expect(j[0]).toMatchObject({ nombre: 'Ana', division_max: 2, primeros: 1 });
    expect(j[1]).toMatchObject({ primeros: 0 });
    const e = await estado(cs[0]);
    expect(e.pasada).toMatchObject({ lugar: 1, resultado: 'sube', siguiente: LIGA.divisiones[1] });
    expect(e.logros.find(l => l.id === 'primero').nivel).toBe(1);
    expect(e.vence).toBeGreaterThan(Date.now());
  });

  it('el progreso es del correo: si vence el acceso se cierra la liga, y al renovar todo sigue', async () => {
    const o = await crearOrden(env, { items: [{ slug: 'simulador-paa' }], email: 'r@mail.com', nombre: 'Rosa Paz' });
    await aplicarPago(env, o.id, { resultado: 'aprobado', monto_centavos: o.monto_centavos ?? 24900, moneda: 'MXN', metodo_pago: 'card' });
    const cookie = (await cookieAcceso(env, o.id, Date.now() + 400 * 864e5)).split(';')[0];
    await jugar(cookie, { terminar: true });
    const xp = env.DB.raw.prepare('SELECT xp_total FROM liga_jugadores').get().xp_total;
    avanzar(200 * 864e2);   // más de 6 meses
    expect((await pedir('/api/liga/estado', { app: 'simulador-paa' }, cookie)).status).toBe(401);
    const html = await (await pedir('/simulador-paa/liga/', null, cookie)).text();
    expect(html).toContain('Renueva solo la Liga');
    const o2 = await crearOrden(env, { items: [{ slug: 'simulador-paa' }], email: 'r@mail.com', nombre: 'Rosa Paz' });
    await aplicarPago(env, o2.id, { resultado: 'aprobado', monto_centavos: o2.monto_centavos ?? 24900, moneda: 'MXN', metodo_pago: 'card' });
    const nueva = (await cookieAcceso(env, o2.id, Date.now() + 30 * 864e5)).split(';')[0];
    const e = await estado(nueva);
    expect(e.nivel.xp).toBe(xp);
    expect(e.logros.find(l => l.id === 'rondas').nivel).toBe(1);
  });
});
