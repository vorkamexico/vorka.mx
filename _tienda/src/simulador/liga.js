// Liga Vorka (dic 2026): ranking semanal, «modo juego» y progreso de largo plazo SOLO para quienes compraron el simulador.
// Reglas en liga-reglas.js; tablas en 0109_liga.sql. Decisiones de Brandon: sin vidas, sin liga gratis, muy gamificada y
// pensada para que se siga jugando meses después del examen; al vencer el acceso se renueva pagando (el progreso se queda).
//
// - vorka.mx/<simulador>/liga/ → con el simulador: racha, nivel, misiones del día, modos de juego, dominio por materia,
//   logros, tu grupo de la semana y el ranking. Sin el simulador: qué es la liga y la compra arriba.
// - Modos: Clásica (10 preguntas cortas), Relámpago (60 segundos, todas las que alcances) y Entrena una materia. Sin tutor:
//   contestas, ves si fue correcta y sigues. Aciertos seguidos dan bono. La XP pesa cada materia como el examen real.
// - SIN vidas: jugar nunca se bloquea. Tope de XP por día; después se sigue jugando sin sumar. Las misiones y las rondas
//   perfectas dan XP aparte, con su propio límite. Hora del lobo: doble XP de 8 a 9 de la noche.
// - Largo plazo: racha diaria (con escudos que se ganan cada 7 días), nivel de por vida, logros con niveles (se pueden usar
//   como título en el ranking) y dominio por materia (5 huellas). Todo se gana jugando; nada se compra.
// - Antitrampa: el servidor arma cada ronda y guarda la respuesta correcta; el navegador manda solo la opción elegida, una por
//   pregunta. Muy rápido no da XP. El Relámpago se cierra a los 60 s (más una gracia). El jugador es el correo de la compra.
// - Mientras la base sea chica (LIGA.todosJuntos), todos juegan en el mismo grupo: todos los simuladores y todas las
//   divisiones juntos (grupo con division 0); cada quien conserva su división y sube desde la suya.
// - Después: grupos de la misma división. Un examen tiene liga propia cuando la semana pasada juntó LIGA.minPorExamen
//   jugadores; mientras tanto se juega en la liga general (todos los exámenes). Nunca se rellena con jugadores falsos:
//   con pocos jugadores, las tablas no dicen cuántos son («Cerca de ti» = 10 filas alrededor de la tuya; conteos solo desde 10).
// - Los lunes a las 0:00 (centro de México) cierra la semana (cerrarLigas, en el cron de cada hora): suben y bajan.
// - Al juntar LIGA.meta XP en el día, ese día cuenta en la racha de la liga y en la del simulador (simulador_dias).
// - Nombre: primer nombre e inicial del apellido de la compra (se puede cambiar). Groserías rechazadas; el equipo oculta
//   nombres desde Vorka OS (ligasPanel / ocultarJugadorLiga) y cada quien puede salir de las tablas.
import { esc, pagina } from '../paginas.js';
import { one, all, run, json, fail } from '../util.js';
import { SITIO } from '../seo.js';
import { GRATIS, sirve } from './gratis.js';
import { compraSimulador, CSS_COMPRA } from './compra-arriba.js';
import { colorDe } from './instalable.js';
import { loboSVG, loboValido, vestido } from './lobo.js';
import { LOBO_JS } from './cliente.generado.js';
import { avisarComunidad, textoReto } from './avisos.js';
// Lo que hace falta para dibujarlo vestido en el navegador (sin el nombre que le puso)
const ropaDe = x => { if (!vestido(x)) return undefined; const { nombre, accesorio, ...r } = x; return r; };
import { LIGA, JUEGO, MISIONES, diaMX, semanaDe, semanaAnterior, cierreDe, sumarDias, nombreDivision, pesosExamen, xpRespuesta, cerrarGrupo, nombreLiga, nombreVisible,
  horaLobo, horarioLobo, nivelDe, dominioDe, avanzarRacha, rachaHoy, misionesDe, progresoMision, logrosDe, nuevosLogros, tituloValido, textoTitulo, SALAS, salaDe, salaPorId, REACCIONES, RETOS, ganadorReto } from './liga-reglas.js';

export { LIGA };
const LETRAS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const azarTexto = n => [...crypto.getRandomValues(new Uint8Array(n))].map(b => LETRAS[b % LETRAS.length]).join('');
const barajar = (a, azar = Math.random) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(azar() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const cuerpo = async req => { try { return await req.json(); } catch { return {}; } };
const ID_JUGADOR = /^[A-Z2-9]{10}$/;
const examenDe = app => GRATIS[app]?.examen || '';
const enRelampago = (r, ahora) => ahora - Date.parse(r.creado) <= (JUEGO.relampago.segundos + JUEGO.relampago.gracia) * 1000;

// ---------- modo juego: preguntas cortas ----------
// Sin texto de lectura, sin figura ni tabla, enunciado corto y opciones cortas
export const corta = x => sirve(x) && !x.texto && String(x.enunciado).length <= LIGA.largoMax && x.opciones.every(o => String(o).length <= LIGA.largoMax / 2);
// Materias del modo juego (las que tienen preguntas cortas), en el orden del simulador
export function materiasLiga(sim) {
  const B = sim.BANCO, n = {};
  for (const x of B.REACTIVOS) if (corta(x)) n[x.seccion] = (n[x.seccion] || 0) + 1;
  return B.SECCIONES.filter(s => (n[s.id] || 0) >= LIGA.preguntas).map(s => ({ id: s.id, nombre: s.nombre || s.id, preguntas: n[s.id] }));
}
// Lo que ya le salió a esta persona en sus últimas partidas de ese simulador: cuándo vio cada pregunta (0 = la partida más
// reciente) y con qué materias abrieron las dos últimas del mismo modo.
const PARTIDAS_VISTAS = 40, POCAS = 40;
async function vistasDe(env, jugadorId, app, modo) {
  const filas = await all(env, 'SELECT modo, preguntas FROM liga_rondas WHERE jugador_id = ? AND app = ? ORDER BY creado DESC LIMIT ?', jugadorId, app, PARTIDAS_VISTAS);
  const hace = new Map(), inicios = [];
  filas.forEach((f, k) => {
    let q; try { q = JSON.parse(f.preguntas); } catch { return; }
    for (const x of q) if (!hace.has(x.id)) hace.set(x.id, k);
    if (f.modo === modo && inicios.length < 2 && q[0]) inicios.push(q[0].sec);
  });
  return { hace, inicios };
}
// Primero las que no ha visto; si ya las vio todas, la mitad que vio hace más tiempo
function masFrescas(lista, vistas) {
  if (!vistas?.hace.size) return lista;
  const nuevas = lista.filter(x => !vistas.hace.has(x.id));
  if (nuevas.length) return nuevas;
  return [...lista].sort((a, b) => vistas.hace.get(b.id) - vistas.hace.get(a.id)).slice(0, Math.ceil(lista.length / 2));
}
// Una ronda: lo que ve el navegador (sin respuesta) y lo que guarda el servidor (con respuesta). Sección al azar con el peso
// del examen real (o solo la materia pedida); dentro de ella, una pregunta corta que no haya salido en la ronda.
// secs: varias materias (las de una sala en ese simulador). ids: las mismas preguntas de otra ronda (reto del mismo simulador).
// vistas: lo que ya le salió a esa persona (ver vistasDe), para que cada partida sea distinta y no empiece igual.
export function armarRonda(sim, { azar = Math.random, n = LIGA.preguntas, sec = null, secs = null, ids = null, vistas = null } = {}) {
  const B = sim.BANCO, pesos = pesosExamen(B);
  if (ids) {
    const fijos = ids.map(id => B.REACTIVOS.find(x => x.id === id)).filter(Boolean);
    return empaquetar(B, fijos, azar);
  }
  const pool = {};
  for (const x of B.REACTIVOS) if (corta(x) && (!sec || x.seccion === sec) && (!secs || secs.includes(x.seccion))) (pool[x.seccion] ||= []).push(x);
  const hay = Object.keys(pool);
  if (!hay.length) throw new Error(`Liga ${sim.APP}: no hay preguntas cortas`);
  // Una materia con pocas preguntas cortas pesa menos: Lectura del PAA vale 25 % del examen, pero solo tiene 9 cortas y
  // salían las mismas en casi todas las partidas (dic 2026)
  const peso = s => (pesos[s] ?? 1) * Math.min(1, pool[s].length / POCAS);
  const elegidos = [], usados = new Set();
  for (let guarda = 0; elegidos.length < n && guarda < n * 30; guarda++) {
    const libres = Object.fromEntries(hay.map(s => [s, pool[s].filter(x => !usados.has(x.id))]).filter(([, l]) => l.length));
    let con = Object.keys(libres);
    if (!con.length) break;
    // La primera no abre con la materia de las últimas partidas
    if (!elegidos.length) { const otras = con.filter(s => !vistas?.inicios.includes(s)); if (otras.length) con = otras; }
    let r = azar() * con.reduce((t, s) => t + peso(s), 0), s = con[con.length - 1];
    for (const c of con) { r -= peso(c); if (r <= 0) { s = c; break; } }
    const frescas = masFrescas(libres[s], vistas), x = frescas[Math.floor(azar() * frescas.length)];
    elegidos.push(x); usados.add(x.id);
  }
  return empaquetar(B, elegidos, azar);
}
// Escalera: preguntas cortas que suben de nivel (porNivel de dificultad 1, luego 2, luego 3), de materias al azar con el peso
// del examen. Si un nivel no alcanza, se completa con el nivel más cercano para que la ronda siempre tenga 12.
export function armarEscalera(sim, { azar = Math.random, porNivel = JUEGO.escalera.porNivel, vistas = null } = {}) {
  const B = sim.BANCO, pesos = pesosExamen(B), peso = s => pesos[s] ?? 1;
  const cortas = B.REACTIVOS.filter(corta), usados = new Set(), elegidos = [];
  const una = lista => {
    let libres = masFrescas(lista.filter(x => !usados.has(x.id)), vistas);
    if (!libres.length) return null;
    if (!elegidos.length) { const otras = libres.filter(x => !vistas?.inicios.includes(x.seccion)); if (otras.length) libres = otras; }
    const total = libres.reduce((t, x) => t + peso(x.seccion), 0);
    let r = azar() * total;
    for (const x of libres) { r -= peso(x.seccion); if (r <= 0) return x; }
    return libres[libres.length - 1];
  };
  for (const dif of [1, 2, 3]) {
    const orden = [dif, ...[1, 2, 3].filter(d => d !== dif).sort((a, b) => Math.abs(a - dif) - Math.abs(b - dif))];
    for (let k = 0; k < porNivel; k++) {
      let x = null;
      for (const d of orden) { x = una(cortas.filter(y => (y.dificultad || 2) === d)); if (x) break; }
      if (!x) break;
      elegidos.push(x); usados.add(x.id);
    }
  }
  if (!elegidos.length) throw new Error(`Liga ${sim.APP}: no hay preguntas cortas`);
  const r = empaquetar(B, elegidos, azar);
  r.cliente.forEach((q, k) => { q.n = Math.min(3, Math.floor(k / porNivel) + 1); });
  return r;
}
function empaquetar(B, elegidos, azar) {
  const cliente = [], clave = [];
  for (const x of elegidos) {
    const orden = barajar(x.opciones.map((_, k) => k), azar);
    const s = B.SECCIONES.find(y => y.id === x.seccion) || {};
    cliente.push({ s: s.nombre || x.seccion, e: x.enunciado, o: orden.map(k => x.opciones[k]) });
    clave.push({ id: x.id, orden, k: orden.indexOf(x.correcta), dif: x.dificultad || 2, sec: x.seccion });
  }
  return { cliente, clave };
}

// ---------- jugador = la compra ----------
async function compraDe(env, req, sim) {
  try {
    // accesoLigaDe: también entra quien solo renovó la Liga (soloLiga); accesoDe queda para los tests viejos con un stub
    const a = await (sim.accesoLigaDe || sim.accesoDe)(env, req);
    return a && !a.cerrada ? { email: String(a.orden.email).toLowerCase(), nombre: a.orden.nombre || '', vence: a.vence || null, soloLiga: !!a.soloLiga } : null;
  } catch { return null; }
}
// El jugador de esta compra; lo crea la primera vez con el nombre de la compra
async function jugadorDe(env, compra) {
  const ya = await one(env, 'SELECT * FROM liga_jugadores WHERE email = ?', compra.email);
  if (ya) return ya;
  const partes = String(compra.nombre).trim().split(/\s+/);
  const n = nombreLiga(partes[0], partes[1] || '') || { nombre: 'Estudiante', inicial: '' };
  for (let i = 0; i < 4; i++) {
    try { await run(env, 'INSERT INTO liga_jugadores (id, email, nombre, inicial) VALUES (?,?,?,?)', azarTexto(10), compra.email, n.nombre, n.inicial); break; }
    catch (e) { if (!/UNIQUE|PRIMARY/i.test(e?.message || '')) throw e; }
  }
  return one(env, 'SELECT * FROM liga_jugadores WHERE email = ?', compra.email);
}
// Para las rutas de la API: { sim, compra, jugador } o una respuesta de error
async function deLaCompra(req, env, sims, app) {
  const sim = sims.find(s => s.APP === app && GRATIS[s.APP]);
  if (!sim) return { error: fail('Simulador no encontrado.', 404) };
  const compra = await compraDe(env, req, sim);
  if (!compra) return { error: fail('La liga es para quienes tienen el simulador. Entra con el enlace de tu correo de compra (o renueva si se te venció: tu progreso te espera).', 401) };
  return { sim, compra, jugador: await jugadorDe(env, compra) };
}

// La semana de un jugador en un examen; la crea (y le busca grupo) si no existe
export async function asegurarSemana(env, jugador, app, ahora = Date.now()) {
  const semana = semanaDe(ahora);
  const ya = await one(env, 'SELECT * FROM liga_semanas WHERE semana = ? AND jugador_id = ? AND app = ?', semana, jugador.id, app);
  if (ya) return ya;
  const [antes, activos, todos] = await Promise.all([
    one(env, 'SELECT division, siguiente FROM liga_semanas WHERE jugador_id = ? AND app = ? AND semana < ? ORDER BY semana DESC LIMIT 1', jugador.id, app, semana),
    one(env, 'SELECT COUNT(*) AS n FROM liga_semanas WHERE semana = ? AND app = ? AND xp > 0', semanaAnterior(semana), app),
    one(env, 'SELECT COUNT(DISTINCT jugador_id) AS n FROM liga_semanas WHERE semana = ? AND xp > 0', semanaAnterior(semana)),
  ]);
  const division = Math.min(LIGA.divisiones.length, Math.max(1, antes?.siguiente ?? antes?.division ?? 1));
  // Base chica: todos con todos (grupo de division 0). Si no, por división y, con suficientes, por examen.
  const juntos = (todos?.n || 0) < LIGA.todosJuntos;
  const ambito = !juntos && (activos?.n || 0) >= LIGA.minPorExamen ? app : 'general', divGrupo = juntos ? 0 : division;
  // Con todos juntos, tu otro simulador de esta semana te lleva al mismo grupo (sales una vez, con la XP sumada)
  const mio = juntos ? await one(env, `SELECT s.grupo_id AS id FROM liga_semanas s JOIN liga_grupos g ON g.id = s.grupo_id
    WHERE s.semana = ? AND s.jugador_id = ? AND g.division = 0 AND g.cerrado_at IS NULL LIMIT 1`, semana, jugador.id) : null;
  let g = mio || await one(env, 'SELECT id FROM liga_grupos WHERE semana = ? AND ambito = ? AND division = ? AND n < ? AND cerrado_at IS NULL ORDER BY id LIMIT 1', semana, ambito, divGrupo, LIGA.grupo);
  if (!g) { await run(env, 'INSERT INTO liga_grupos (semana, ambito, division) VALUES (?,?,?)', semana, ambito, divGrupo); g = await one(env, 'SELECT MAX(id) AS id FROM liga_grupos WHERE semana = ? AND ambito = ? AND division = ?', semana, ambito, divGrupo); }
  try {
    await env.DB.batch([
      env.DB.prepare('INSERT INTO liga_semanas (semana, jugador_id, app, grupo_id, division) VALUES (?,?,?,?,?)').bind(semana, jugador.id, app, g.id, division),
      ...(mio ? [] : [env.DB.prepare('UPDATE liga_grupos SET n = n + 1 WHERE id = ?').bind(g.id)]),
    ]);
  } catch (e) { if (!/UNIQUE|PRIMARY/i.test(e?.message || '')) throw e; }
  return one(env, 'SELECT * FROM liga_semanas WHERE semana = ? AND jugador_id = ? AND app = ?', semana, jugador.id, app);
}

// El lobito del estudiante (el que armó en el simulador): prefijo de sus imágenes, sin el ánimo ni «.webp»
async function loboDe(env, email) {
  const f = await one(env, 'SELECT datos FROM simulador_lobos WHERE email = ?', email).catch(() => null);
  let x = null; try { x = loboValido(JSON.parse(f?.datos || 'null')); } catch { }
  const m = /src="([^"]+)"/.exec(loboSVG(x ? { pelaje: x.pelaje, playera: x.playera, animo: 'tranquilo' } : { mentor: true, animo: 'tranquilo' }));
  return { img: m ? m[1].replace(/tranquilo\.webp$/, '') : '', nombre: x?.nombre || '', d: ropaDe(x) };
}
const estadisticas = j => ({ xp_total: j.xp_total, racha_max: j.racha_max, rondas: j.rondas, perfectas: j.perfectas, mejor_combo: j.mejor_combo,
  mejor_relampago: j.mejor_relampago, mejor_aguante: j.mejor_aguante || 0, maestrias: j.maestrias, division_max: j.division_max, primeros: j.primeros });
function misionesHoy(jugadorId, dia, d) {
  const hechas = String(d?.misiones || '').split(',').filter(Boolean);
  return misionesDe(jugadorId, dia).map(id => ({ id, t: MISIONES[id].t, meta: MISIONES[id].meta, premio: MISIONES[id].premio, va: progresoMision(id, d || {}), hecha: hechas.includes(id) }));
}

// ---------- estado: progreso, misiones, grupo y ranking ----------
// POST /api/liga/estado { app }
export async function estadoLiga(req, env, sims, ahora = Date.now()) {
  const d = await cuerpo(req);
  const c = await deLaCompra(req, env, sims, d.app);
  if (c.error) return c.error;
  const { sim, jugador, compra } = c, semana = semanaDe(ahora), hoy = diaMX(ahora);
  const s = await one(env, 'SELECT * FROM liga_semanas WHERE semana = ? AND jugador_id = ? AND app = ?', semana, jugador.id, sim.APP);
  const antes = s ? null : await one(env, 'SELECT division, siguiente FROM liga_semanas WHERE jugador_id = ? AND app = ? ORDER BY semana DESC LIMIT 1', jugador.id, sim.APP);
  const division = s?.division ?? Math.max(1, antes?.siguiente ?? antes?.division ?? 1);
  const [grupo, g, todos, dias, dominio, lobo, pasada] = await Promise.all([
    s ? tablaGrupo(env, s.grupo_id, jugador.id) : [],
    s ? one(env, 'SELECT ambito FROM liga_grupos WHERE id = ?', s.grupo_id) : null,
    manadaSemana(env, semana, jugador.id),
    all(env, 'SELECT * FROM liga_dias WHERE jugador_id = ? AND dia >= ? ORDER BY dia', jugador.id, sumarDias(hoy, -6)),
    all(env, 'SELECT sec, aciertos, intentos FROM liga_dominio WHERE jugador_id = ? AND app = ?', jugador.id, sim.APP),
    loboDe(env, jugador.email),
    // Cómo le fue la semana pasada (para el aviso del lunes)
    one(env, 'SELECT semana, lugar, resultado, division, siguiente FROM liga_semanas WHERE jugador_id = ? AND app = ? AND semana = ? AND resultado IS NOT NULL', jugador.id, sim.APP, semanaAnterior(semana)),
  ]);
  const dia = dias.find(x => x.dia === hoy) || null;
  const lv = nivelDe(jugador.xp_total), hl = horarioLobo(ahora);
  // Al empezar la semana casi nadie ha jugado: se enseña también cómo terminó la anterior (dicho así, no como si fuera de hoy)
  const gente = await genteSemana(env, semana, jugador.id, hoy);
  const gentePasada = gente.filter(f => !f.yo).length < 2 ? (await genteSemana(env, semanaAnterior(semana), jugador.id, hoy, 3)).map(f => ({ ...f, cuando: '' })) : [];
  return json({
    semana, cierre: cierreDe(semana), tope: LIGA.tope, meta: LIGA.meta, preguntas: LIGA.preguntas, divisiones: LIGA.divisiones,
    jugador: { nombre: nombreVisible(jugador), nombrePila: jugador.nombre, inicial: jugador.inicial, oculto: !!jugador.oculto, titulo: jugador.titulo || '', mejorAguante: jugador.mejor_aguante || 0 },
    lobo,
    division, divisionNombre: nombreDivision(division), ambito: g?.ambito || null,
    xp: grupo.find(x => x.yo)?.xp ?? s?.xp ?? 0, lugar: grupo.findIndex(x => x.yo) + 1 || null, grupo, todos: todos.cerca, manada: todos.tu, gente, gentePasada, xpHoy: dia?.xp || 0,
    nivel: { ...lv, xp: jugador.xp_total }, racha: { ...rachaHoy(jugador, hoy), max: jugador.racha_max, escudos: jugador.escudos },
    semana7: Array.from({ length: 7 }, (_, k) => { const dd = sumarDias(hoy, k - 6), x = dias.find(y => y.dia === dd); return { dia: dd, hecho: (x?.xp || 0) >= LIGA.meta }; }),
    misiones: misionesHoy(jugador.id, hoy, dia),
    logros: logrosDe(estadisticas(jugador)),
    materias: materiasLiga(sim).map(m => { const x = dominio.find(y => y.sec === m.id); const a = x?.aciertos || 0, h = dominioDe(a);
      return { id: m.id, nombre: m.nombre, huellas: h, aciertos: a, siguiente: JUEGO.dominio[h] ?? null, intentos: x?.intentos || 0 }; }),
    horaLobo: { activa: horaLobo(ahora), empieza: hl.empieza, termina: hl.termina, factor: JUEGO.horaLobo.factor },
    pasada: pasada && pasada.lugar ? { lugar: pasada.lugar, resultado: pasada.resultado, division: nombreDivision(pasada.division), siguiente: nombreDivision(pasada.siguiente) } : null,
    vence: compra.vence,
    sinVer: await sinVer(env, jugador, ahora), nuevo: !jugador.rondas && !jugador.xp_total,
    retosPendientes: (await one(env, "SELECT COUNT(*) n FROM liga_retos WHERE para_id = ? AND para_app = ? AND estado = 'pendiente' AND vence > ?", jugador.id, sim.APP, new Date(ahora).toISOString()))?.n || 0,
  });
}
// Tabla del grupo con la zona de cada quien (sube, queda o baja si la semana cerrara ahora).
// Quien juega con varios simuladores sale una sola vez, con la XP de todos sumada y sus exámenes juntos.
async function tablaGrupo(env, grupoId, yo) {
  const g = await one(env, 'SELECT division FROM liga_grupos WHERE id = ?', grupoId);
  const filas = (await all(env, `SELECT s.jugador_id, SUM(s.xp) xp, GROUP_CONCAT(s.app) apps, MAX(s.division) division, MIN(s.actualizado) act, j.nombre, j.inicial, j.oculto, j.titulo, j.xp_total
    FROM liga_semanas s JOIN liga_jugadores j ON j.id = s.jugador_id WHERE s.grupo_id = ? AND (s.xp > 0 OR s.jugador_id = ?)
    GROUP BY s.jugador_id ORDER BY xp DESC, act ASC LIMIT ?`, grupoId, yo, LIGA.grupo + 5)).map(f => ({ ...f, app: String(f.apps || '').split(',')[0] }));
  const visibles = filas.filter(f => !f.oculto || f.jugador_id === yo);
  const zonas = cerrarGrupo(visibles.filter(f => f.xp > 0).map(f => ({ id: f.jugador_id, xp: f.xp, division: f.division })), g?.division ?? 1);
  return visibles.map((f, k) => ({ k: k + 1, n: nombreVisible(f), xp: f.xp, ex: [...new Set(String(f.apps || '').split(',').map(examenDe).filter(Boolean))].join(', '), yo: f.jugador_id === yo, t: textoTitulo(f.titulo), lv: nivelDe(f.xp_total).nivel,
    zona: f.xp > 0 ? zonas.find(z => z.id === f.jugador_id)?.resultado : 'queda' }));
}
// «Cerca de ti»: ranking de la semana de toda la manada (todos los simuladores; la XP de quien tiene varios se suma).
// Solo las 10 filas alrededor de la tuya (o las 10 primeras si aún no sumas), con su lugar real: no se ve cuántos son.
const CERCA = 10, TOP_INICIO = 5;   // TOP_INICIO: cuántos salen en la tarjeta del inicio (si jugaron menos, sale más corta)
async function manadaSemana(env, semana, yo) {
  const filas = await all(env, `SELECT s.jugador_id, SUM(s.xp) xp, MAX(s.division) division, MIN(s.actualizado) act, j.nombre, j.inicial, j.oculto, j.titulo, j.xp_total
    FROM liga_semanas s JOIN liga_jugadores j ON j.id = s.jugador_id WHERE s.semana = ? AND s.xp > 0 GROUP BY s.jugador_id ORDER BY xp DESC, act ASC`, semana);
  const visibles = filas.filter(f => !f.oculto || f.jugador_id === yo).map((f, k) => ({ k: k + 1, n: nombreVisible(f), xp: f.xp, div: nombreDivision(f.division), yo: f.jugador_id === yo, t: textoTitulo(f.titulo), lv: nivelDe(f.xp_total).nivel }));
  const i = visibles.findIndex(f => f.yo);
  const desde = i < 0 ? 0 : Math.max(0, Math.min(i - Math.floor(CERCA / 2), visibles.length - CERCA));
  const fila = f => f && { k: f.k, n: f.n, xp: f.xp, yo: f.yo };
  return { cerca: visibles.slice(desde, desde + CERCA), tu: tuLugar(visibles, i), top: visibles.slice(0, TOP_INICIO).map(fila), yo: fila(visibles[i]), abajo: i < 0 ? null : fila(visibles[i + 1]) };
}
// Tu lugar en la manada y a quién alcanzas (sin decir cuántos son en total)
function tuLugar(visibles, i) {
  if (i < 0) return { lugar: null, xp: 0, rival: null };
  const yo = visibles[i], arriba = visibles[i - 1];
  return { lugar: yo.k, xp: yo.xp, rival: arriba ? { n: arriba.n, faltan: arriba.xp - yo.xp + 1 } : null };
}

// «Tu manada esta semana» (pantalla Jugar): máximo 5 personas reales, con su lobito, sus puntos y cuándo jugaron.
// Si vas fuera de los primeros 5, sales tú en la última fila con tu lugar real. Nunca se dice cuántos son en total.
const GENTE = 5;
const cuandoJugo = (iso, hoy) => { const t = Date.parse(iso || ''); if (!t) return ''; const d = diaMX(t);
  return d >= hoy ? 'jugó hoy' : d === sumarDias(hoy, -1) ? 'jugó ayer' : 'jugó el ' + ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'][new Date(d + 'T12:00:00Z').getUTCDay()]; };
async function genteSemana(env, semana, yo, hoy, max = GENTE) {
  const filas = (await all(env, `SELECT s.jugador_id, SUM(s.xp) xp, GROUP_CONCAT(s.app) apps, MIN(s.actualizado) act, MAX(s.actualizado) ultima, j.nombre, j.inicial, j.oculto, j.titulo, j.xp_total, j.racha, j.racha_dia, j.escudos, l.datos lobo
    FROM liga_semanas s JOIN liga_jugadores j ON j.id = s.jugador_id LEFT JOIN simulador_lobos l ON l.email = j.email
    WHERE s.semana = ? AND s.xp > 0 AND (j.oculto = 0 OR j.id = ?) GROUP BY s.jugador_id ORDER BY xp DESC, act ASC`, semana, yo)).map((f, k) => ({ ...f, k: k + 1 }));
  const mia = filas.find(f => f.jugador_id === yo), sale = filas.slice(0, max);
  if (mia && !sale.includes(mia)) sale[max - 1] = mia;
  return Promise.all(sale.map(async f => ({ k: f.k, ...(await filaPublica(env, f, yo, hoy)), xp: f.xp, cuando: cuandoJugo(f.ultima, hoy),
    ex: [...new Set(String(f.apps || '').split(',').map(examenDe).filter(Boolean))].join(', ') })));
}

// POST /api/liga/lugar { app } → tu lugar de la semana en la manada (para la tarjeta del inicio del simulador)
export async function lugarLiga(req, env, sims, ahora = Date.now()) {
  const d = await cuerpo(req);
  const c = await deLaCompra(req, env, sims, d.app);
  if (c.error) return c.error;
  const m = await manadaSemana(env, semanaDe(ahora), c.jugador.id);
  // Para la tarjeta del inicio: los 5 de arriba, tu fila y quién viene detrás de ti (sin decir cuántos son en total)
  return json({ ...m.tu, top: m.top, yo: m.yo, abajo: m.abajo, cierre: cierreDe(semanaDe(ahora)), sinVer: await sinVer(env, c.jugador, ahora) });
}

// Lo que no ha visto en Comunidad: retos por contestar, ánimo nuevo y retos suyos que ya le contestaron (punto en la pestaña)
async function sinVer(env, jugador, ahora) {
  const semana = new Date(ahora - 7 * 864e5).toISOString(), desde = jugador.comunidad_vista > semana ? jugador.comunidad_vista : semana;
  const r = await one(env, `SELECT (SELECT COUNT(*) FROM liga_retos WHERE para_id = ?1 AND estado = 'pendiente' AND vence > ?2) + (SELECT COUNT(*) FROM liga_reacciones WHERE para_id = ?1 AND creado > ?3)
    + (SELECT COUNT(*) FROM liga_retos WHERE de_id = ?1 AND estado = 'terminado' AND resuelto > ?3) n`, jugador.id, new Date(ahora).toISOString(), desde);
  return r?.n || 0;
}
// El trabajo que no debe hacer esperar a quien toca el botón (mandar el push)
const despues = async (ctx, p) => { if (ctx?.waitUntil) ctx.waitUntil(p); else await p; };

// ---------- Comunidad (sin chat): quién estudia hoy, salas por materia y reacciones fijas ----------
const inicioDia = dia => `${dia}T06:00:00.000Z`;   // 0:00 del centro de México (UTC−6)
// Fila pública de un jugador: nombre visible, nivel, racha vigente y su lobito. id = el de la liga (aleatorio, no es dato personal)
async function filaPublica(env, f, yo, hoy) {
  let lobo = null; try { lobo = loboValido(JSON.parse(f.lobo || 'null')); } catch { }
  const m = /src="([^"]+)"/.exec(loboSVG(lobo ? { pelaje: lobo.pelaje, playera: lobo.playera, animo: 'feliz' } : { mentor: true, animo: 'feliz' }));
  return { id: f.jugador_id, n: nombreVisible(f), lv: nivelDe(f.xp_total).nivel, racha: rachaHoy(f, hoy).racha, t: textoTitulo(f.titulo), img: m ? m[1] : '', d: ropaDe(lobo), yo: f.jugador_id === yo };
}
// Materias del simulador agrupadas en sus salas, con el dominio del jugador (huellas): la más floja primero = recomendada
function salasDelSimulador(sim, dominio) {
  const m = new Map();
  for (const x of materiasLiga(sim)) {
    const id = salaDe(x.id); if (!id) continue;
    const s = m.get(id) || { id, nombre: salaPorId(id).nombre, secs: [], aciertos: 0 };
    const a = dominio.find(d => d.sec === x.id)?.aciertos || 0;
    s.secs.push({ id: x.id, nombre: x.nombre }); s.aciertos += a; m.set(id, s);
  }
  return [...m.values()].map(s => ({ ...s, huellas: dominioDe(Math.round(s.aciertos / s.secs.length)) })).sort((a, b) => a.huellas - b.huellas || a.aciertos - b.aciertos);
}

// POST /api/liga/comunidad { app } → hoy en su simulador, salas de sus materias (recomendadas primero) y reacciones de hoy
export async function comunidadLiga(req, env, sims, ahora = Date.now()) {
  const d = await cuerpo(req);
  const c = await deLaCompra(req, env, sims, d.app);
  if (c.error) return c.error;
  const { sim, jugador } = c, semana = semanaDe(ahora), hoy = diaMX(ahora);
  const [filasSemana, dominio, porSala, mias, recibidas, di, cartas, av] = await Promise.all([
    all(env, `SELECT s.jugador_id, s.xp, s.actualizado, j.nombre, j.inicial, j.oculto, j.titulo, j.xp_total, j.racha, j.racha_dia, j.escudos, l.datos lobo
      FROM liga_semanas s JOIN liga_jugadores j ON j.id = s.jugador_id LEFT JOIN simulador_lobos l ON l.email = j.email
      WHERE s.semana = ? AND s.xp > 0 AND (j.oculto = 0 OR j.id = ?) ORDER BY s.actualizado DESC LIMIT 60`, semana, jugador.id),
    all(env, 'SELECT sec, aciertos FROM liga_dominio WHERE jugador_id = ? AND app = ?', jugador.id, sim.APP),
    all(env, `SELECT sala, COUNT(*) n, COUNT(DISTINCT app) examenes, SUM(CASE WHEN actualizado >= ? THEN 1 ELSE 0 END) hoy FROM liga_salas WHERE semana = ? AND xp > 0 GROUP BY sala`, inicioDia(hoy), semana),
    all(env, 'SELECT sala, xp FROM liga_salas WHERE semana = ? AND jugador_id = ?', semana, jugador.id),
    all(env, 'SELECT tipo, COUNT(*) n FROM liga_reacciones WHERE para_id = ? AND dia = ? GROUP BY tipo', jugador.id, hoy),
    all(env, 'SELECT para_id, tipo FROM liga_reacciones WHERE de_id = ? AND dia = ?', jugador.id, hoy),
    // Quién te mandó ánimo en los últimos 7 días (antes solo se decía cuántos, y solo ese día)
    all(env, `SELECT r.tipo, r.creado, j.id jugador_id, j.nombre, j.inicial, j.xp_total, j.racha, j.racha_dia, j.escudos, j.titulo, l.datos lobo FROM liga_reacciones r JOIN liga_jugadores j ON j.id = r.de_id
      LEFT JOIN simulador_lobos l ON l.email = j.email WHERE r.para_id = ? AND r.creado >= ? ORDER BY r.creado DESC LIMIT 5`, jugador.id, new Date(ahora - 7 * 864e5).toISOString()),
    one(env, 'SELECT comunidad FROM simulador_avisos WHERE email = ? AND comunidad = 1 AND EXISTS (SELECT 1 FROM simulador_push WHERE lower(email) = ?)', String(jugador.email).toLowerCase(), String(jugador.email).toLowerCase()),
  ]);
  const salas = salasDelSimulador(sim, dominio).map((s, k) => {
    const x = porSala.find(y => y.sala === s.id) || {};
    return { id: s.id, nombre: s.nombre, secs: s.secs, huellas: s.huellas, recomendada: k < 2 && s.huellas < JUEGO.dominio.length,
      jugadores: x.n || 0, hoy: x.hoy || 0, examenes: x.examenes || 0, xp: mias.find(y => y.sala === s.id)?.xp || 0 };
  });
  const unicas = [...new Map([...filasSemana].reverse().map(f => [f.jugador_id, f])).values()].reverse().slice(0, 30);   // quien tiene varios simuladores sale una vez, con lo último que jugó
  const gente = (await Promise.all(unicas.map(async f => ({ ...(await filaPublica(env, f, jugador.id, hoy)), cuando: cuandoJugo(f.actualizado, hoy), esHoy: f.actualizado >= inicioDia(hoy) }))))
    .map(f => ({ ...f, reaccion: di.find(r => r.para_id === f.id)?.tipo || null }));
  const animo = await Promise.all(cartas.map(async r => ({ ...(await filaPublica(env, r, jugador.id, hoy)), tipo: r.tipo, nuevo: r.creado > (jugador.comunidad_vista || ''), cuando: cuandoJugo(r.creado, hoy).replace('jugó ', ''),
    puede: gente.some(g => g.id === r.jugador_id && !g.reaccion) })));
  await run(env, 'UPDATE liga_jugadores SET comunidad_vista = ? WHERE id = ?', new Date(ahora).toISOString(), jugador.id);
  // salas y recibidas: ya no se pintan; se quedan para las apps abiertas con la versión anterior
  return json({ examen: examenDe(sim.APP), animo, avisos: !!av, gente, hoy: gente.filter(f => f.esHoy),
    salas, recibidas: Object.fromEntries(recibidas.map(r => [r.tipo, r.n])), reacciones: REACCIONES, retos: await retosDe(env, jugador.id, ahora) });
}

// POST /api/liga/sala { app, sala } → tabla semanal de la sala (todos los simuladores), quién va hoy y sus materias para entrenar
export async function salaLiga(req, env, sims, ahora = Date.now()) {
  const d = await cuerpo(req);
  const c = await deLaCompra(req, env, sims, d.app);
  if (c.error) return c.error;
  const sala = salaPorId(String(d.sala || ''));
  if (!sala) return fail('Esa sala no existe.', 404);
  const { sim, jugador } = c, semana = semanaDe(ahora), hoy = diaMX(ahora);
  const mia = salasDelSimulador(sim, []).find(s => s.id === sala.id);
  if (!mia) return fail(`${sala.nombre} no viene en tu ${examenDe(sim.APP)}. Solo entras a las salas de las materias del simulador que compraste.`, 403);
  const filas = await all(env, `SELECT s.jugador_id, s.xp, s.app, s.actualizado, j.nombre, j.inicial, j.oculto, j.titulo, j.xp_total, j.racha, j.racha_dia, j.escudos, l.datos lobo
    FROM liga_salas s JOIN liga_jugadores j ON j.id = s.jugador_id LEFT JOIN simulador_lobos l ON l.email = j.email
    WHERE s.semana = ? AND s.sala = ? AND s.xp > 0 AND (j.oculto = 0 OR j.id = ?) ORDER BY s.xp DESC, s.actualizado ASC LIMIT 100`, semana, sala.id, jugador.id);
  const tabla = await Promise.all(filas.map(async (f, k) => ({ k: k + 1, ...(await filaPublica(env, f, jugador.id, hoy)), xp: f.xp, ex: examenDe(f.app), hoy: f.actualizado >= inicioDia(hoy) })));
  const top = tabla.slice(0, 30), yo = tabla.find(f => f.yo);
  return json({ sala: { id: sala.id, nombre: sala.nombre }, secs: mia.secs, tabla: yo && !top.includes(yo) ? [...top, yo] : top,
    examenes: [...new Set(tabla.map(f => f.ex).filter(Boolean))], cierre: cierreDe(semana) });
}

// POST /api/liga/reaccion { app, para, tipo } → una reacción fija por día a cada quien que jugó esta semana (no a uno mismo)
export async function reaccionLiga(req, env, sims, dentroDelLimite, ahora = Date.now(), ctx = null) {
  const d = await cuerpo(req);
  const c = await deLaCompra(req, env, sims, d.app);
  if (c.error) return c.error;
  const { jugador } = c, hoy = diaMX(ahora), para = String(d.para || '').slice(0, 20), tipo = String(d.tipo || '');
  if (!REACCIONES[tipo]) return fail('Reacción inválida.');
  if (para === jugador.id) return fail('A ti mismo no.');
  const otro = await one(env, 'SELECT j.id FROM liga_jugadores j WHERE j.id = ? AND j.oculto = 0 AND EXISTS (SELECT 1 FROM liga_semanas s WHERE s.jugador_id = j.id AND s.semana = ? AND s.xp > 0)', para, semanaDe(ahora));
  if (!otro) return fail('No encontramos a esa persona en la liga de esta semana.', 404);
  if (dentroDelLimite && !(await dentroDelLimite(env, `liga-reac:${jugador.id}`, 60, 3600))) return fail('Ya mandaste muchas reacciones. Sigue en un rato.', 429);
  const r = await run(env, 'INSERT OR IGNORE INTO liga_reacciones (dia, de_id, para_id, tipo, creado) VALUES (?,?,?,?,?)', hoy, jugador.id, para, tipo, new Date(ahora).toISOString());
  if (!r.meta.changes) return fail('Hoy ya le mandaste una reacción.', 409);
  // Al celular, solo la primera del día (y solo si activó los avisos de Comunidad)
  await despues(ctx, one(env, 'SELECT COUNT(*) n, (SELECT app FROM liga_semanas WHERE jugador_id = ?1 ORDER BY actualizado DESC LIMIT 1) app FROM liga_reacciones WHERE para_id = ?1 AND dia = ?2', para, hoy)
    .then(x => x?.n === 1 ? avisarComunidad(env, sims, { para, app: x.app, titulo: `${nombreVisible(jugador)} te mandó ${REACCIONES[tipo]}`, cuerpo: 'Entra a Comunidad y regrésaselo.', tag: 'animo' }, ahora) : 0));
  return json({ ok: true, tipo });
}


// ---------- Retos 1 a 1 por materia ----------
// Tiempo de una ronda: de que se armó a su última respuesta (ms)
async function marcaRonda(env, rondaId) {
  const [r, x] = await Promise.all([one(env, 'SELECT creado FROM liga_rondas WHERE id = ?', rondaId),
    one(env, 'SELECT SUM(correcta) aciertos, MAX(ms) ultima FROM liga_respuestas WHERE ronda_id = ?', rondaId)]);
  return { aciertos: x?.aciertos || 0, ms: x?.ultima && r ? Math.max(0, x.ultima - Date.parse(r.creado)) : 24 * 36e5 };
}
async function finalizarReto(env, reto, ahora) {
  const p = await marcaRonda(env, reto.para_ronda);
  const g = ganadorReto({ ...reto, para_aciertos: p.aciertos, para_ms: p.ms });
  await run(env, "UPDATE liga_retos SET para_aciertos = ?, para_ms = ?, estado = 'terminado', ganador_id = ?, resuelto = ? WHERE id = ? AND estado = 'jugando'", p.aciertos, p.ms, g, new Date(ahora).toISOString(), reto.id);
  return { ...reto, para_aciertos: p.aciertos, para_ms: p.ms, estado: 'terminado', ganador_id: g };
}
// Al terminar una ronda: si es de un reto, guarda el marcador (quien reta → pendiente; quien recibe → terminado)
async function cerrarRondaReto(env, r, ahora, abandonada = false) {
  const reto = await one(env, 'SELECT * FROM liga_retos WHERE de_ronda = ? OR para_ronda = ?', r.id, r.id);
  if (!reto) return null;
  if (reto.de_ronda === r.id && reto.estado === 'armando') {
    const m = await marcaRonda(env, r.id);
    if (abandonada && !(await one(env, 'SELECT 1 x FROM liga_respuestas WHERE ronda_id = ?', r.id))) { await run(env, "DELETE FROM liga_retos WHERE id = ? AND estado = 'armando'", reto.id); return null; }
    const vence = new Date(ahora + RETOS.horas * 36e5).toISOString();
    await run(env, "UPDATE liga_retos SET de_aciertos = ?, de_ms = ?, estado = 'pendiente', vence = ? WHERE id = ? AND estado = 'armando'", m.aciertos, m.ms, vence, reto.id);
    return vistaReto(env, { ...reto, de_aciertos: m.aciertos, de_ms: m.ms, estado: 'pendiente', vence }, reto.de_id);
  }
  if (reto.para_ronda === r.id && reto.estado === 'jugando') return vistaReto(env, await finalizarReto(env, reto, ahora), reto.para_id);
  return null;
}
// Lo vencido se cierra al consultarse: pendiente sin respuesta → vencido; ronda de reto abandonada (30 min) → cuenta
// lo contestado (si quien reta no contestó nada, el reto no sale)
async function vencerRetos(env, jugadorId, ahora) {
  const t = new Date(ahora).toISOString(), viejo = new Date(ahora - RETOS.abandono * 6e4).toISOString();
  await run(env, "UPDATE liga_retos SET estado = 'vencido' WHERE (de_id = ? OR para_id = ?) AND estado = 'pendiente' AND vence < ?", jugadorId, jugadorId, t);
  for (const x of await all(env, "SELECT * FROM liga_retos WHERE (de_id = ? OR para_id = ?) AND estado = 'armando' AND creado < ?", jugadorId, jugadorId, viejo))
    await cerrarRondaReto(env, { id: x.de_ronda }, ahora, true);
  for (const x of await all(env, "SELECT r.* FROM liga_retos r JOIN liga_rondas o ON o.id = r.para_ronda WHERE (r.de_id = ? OR r.para_id = ?) AND r.estado = 'jugando' AND o.creado < ?", jugadorId, jugadorId, viejo))
    await finalizarReto(env, x, ahora);
}
// Cómo lo ve cada quien: rival (nombre visible y examen), sala, marcador y resultado desde su lado
async function vistaReto(env, x, yo) {
  const soyDe = x.de_id === yo, rivalId = soyDe ? x.para_id : x.de_id;
  const rv = await one(env, 'SELECT nombre, inicial, oculto FROM liga_jugadores WHERE id = ?', rivalId);
  const mio = soyDe ? x.de_aciertos : x.para_aciertos, suyo = soyDe ? x.para_aciertos : x.de_aciertos;
  return { id: x.id, sala: x.sala === RETO_GENERAL ? 'todas las materias' : salaPorId(x.sala)?.nombre || x.sala, salaId: x.sala, rival: rv ? nombreVisible({ ...rv, oculto: 0 }) : 'Alguien',
    rivalEx: examenDe(soyDe ? x.para_app : x.de_app), app: soyDe ? x.de_app : x.para_app, miEx: examenDe(soyDe ? x.de_app : x.para_app), yoReto: soyDe, estado: x.estado, vence: x.vence ? Date.parse(x.vence) : null,
    mio: mio ?? null, suyo: x.estado === 'terminado' || soyDe ? suyo ?? null : x.de_aciertos, de: RETOS.preguntas,
    resultado: x.estado !== 'terminado' ? null : !x.ganador_id ? 'empate' : x.ganador_id === yo ? 'ganaste' : 'perdiste' };
}
async function retosDe(env, jugadorId, ahora) {
  await vencerRetos(env, jugadorId, ahora);
  const filas = await all(env, `SELECT * FROM liga_retos WHERE (para_id = ? AND estado = 'pendiente') OR ((de_id = ? OR para_id = ?) AND estado <> 'armando' AND creado >= ?)
    ORDER BY creado DESC LIMIT 20`, jugadorId, jugadorId, jugadorId, new Date(ahora - 7 * 864e5).toISOString());
  const vistas = await Promise.all(filas.map(x => vistaReto(env, x, jugadorId)));
  const g = await one(env, "SELECT COUNT(*) n FROM liga_retos WHERE ganador_id = ? AND estado = 'terminado'", jugadorId);
  return { paraMi: vistas.filter(v => !v.yoReto && v.estado === 'pendiente'), recientes: vistas.filter(v => v.yoReto || v.estado !== 'pendiente'), ganados: g?.n || 0 };
}

// Reto general (31-dic-2026): sin «sala», 10 preguntas de todas las materias, cada quien con el banco de su simulador.
// Las salas por materia ya no se ven en la app; se conserva el servidor para los retos por materia que sigan abiertos.
const RETO_GENERAL = 'general';
// POST /api/liga/retar { app, para, sala? } → reta a alguien de la tabla de esa sala; quien reta juega primero (devuelve su ronda)
export async function retarLiga(req, env, sims, dentroDelLimite, ahora = Date.now()) {
  const d = await cuerpo(req);
  const c = await deLaCompra(req, env, sims, d.app);
  if (c.error) return c.error;
  const { sim, jugador } = c, general = !d.sala, sala = general ? { id: RETO_GENERAL } : salaPorId(String(d.sala)), para = String(d.para || '').slice(0, 20);
  if (!sala) return fail('Esa sala no existe.', 404);
  const mia = general ? null : salasDelSimulador(sim, []).find(s => s.id === sala.id);
  if (!general && !mia) return fail(`${sala.nombre} no viene en tu ${examenDe(sim.APP)}. Solo retas en las materias del simulador que compraste.`, 403);
  if (para === jugador.id) return fail('No te puedes retar a ti.');
  // El rival tiene que estar jugando esa sala esta semana: así sabemos que su simulador también trae esa materia
  const rival = general ? await one(env, 'SELECT s.app FROM liga_semanas s JOIN liga_jugadores j ON j.id = s.jugador_id WHERE s.semana = ? AND s.jugador_id = ? AND s.xp > 0 AND j.oculto = 0 ORDER BY s.actualizado DESC LIMIT 1', semanaDe(ahora), para)
    : await one(env, `SELECT s.app FROM liga_salas s JOIN liga_jugadores j ON j.id = s.jugador_id WHERE s.semana = ? AND s.sala = ? AND s.jugador_id = ? AND s.xp > 0 AND j.oculto = 0`, semanaDe(ahora), sala.id, para);
  if (!rival) return fail('Esa persona no ha jugado esta semana.', 404);
  const abierto = await one(env, "SELECT id FROM liga_retos WHERE sala = ? AND estado IN ('armando','pendiente','jugando') AND ((de_id = ? AND para_id = ?) OR (de_id = ? AND para_id = ?))", sala.id, jugador.id, para, para, jugador.id);
  if (abierto) return fail('Ya tienen un reto abierto. Espera a que se resuelva.', 409);
  const hoyN = await one(env, 'SELECT COUNT(*) n FROM liga_retos WHERE de_id = ? AND creado >= ?', jugador.id, `${diaMX(ahora)}T06:00:00.000Z`);
  if ((hoyN?.n || 0) >= RETOS.maxDia) return fail(`Ya mandaste ${RETOS.maxDia} retos hoy. Mañana mandas más.`, 429);
  if (dentroDelLimite && !(await dentroDelLimite(env, `liga-ronda:${jugador.id}`, LIGA.rondasDia, 86400))) return fail('Ya jugaste muchas rondas hoy. Descansa y regresa mañana.', 429);
  await asegurarSemana(env, jugador, sim.APP, ahora);
  const { cliente, clave } = armarRonda(sim, { n: RETOS.preguntas, ...(mia ? { secs: mia.secs.map(x => x.id) } : {}), vistas: await vistasDe(env, jugador.id, sim.APP, mia ? 'materia' : 'clasica') });
  const ronda = `${jugador.id}${azarTexto(10)}`, id = azarTexto(12);
  await env.DB.batch([
    env.DB.prepare('INSERT INTO liga_rondas (id, jugador_id, app, preguntas, modo, sec, creado) VALUES (?,?,?,?,?,?,?)').bind(ronda, jugador.id, sim.APP, JSON.stringify(clave), mia ? 'materia' : 'clasica', mia ? mia.secs[0].id : null, new Date(ahora).toISOString()),
    env.DB.prepare('INSERT INTO liga_retos (id, sala, de_id, de_app, de_ronda, para_id, para_app, creado) VALUES (?,?,?,?,?,?,?,?)').bind(id, sala.id, jugador.id, sim.APP, ronda, para, rival.app, new Date(ahora).toISOString()),
  ]);
  return json({ ronda, modo: mia ? 'materia' : 'clasica', reto: id, preguntas: conClave(cliente, clave) });
}

// POST /api/liga/reto { app, reto, accion: 'jugar' | 'rechazar' } → quien recibe el reto lo acepta (su ronda) o lo deja pasar
export async function retoLiga(req, env, sims, dentroDelLimite, ahora = Date.now()) {
  const d = await cuerpo(req);
  const c = await deLaCompra(req, env, sims, d.app);
  if (c.error) return c.error;
  const { sim, jugador } = c;
  await vencerRetos(env, jugador.id, ahora);
  const x = await one(env, 'SELECT * FROM liga_retos WHERE id = ? AND para_id = ?', String(d.reto || ''), jugador.id);
  if (!x) return fail('Ese reto no existe.', 404);
  if (x.para_app !== sim.APP) return fail(`Ese reto es para tu ${examenDe(x.para_app)}: ábrelo desde ese simulador.`, 409);
  if (x.estado !== 'pendiente') return fail(x.estado === 'vencido' ? 'Ese reto ya venció.' : 'Ese reto ya no está abierto.', 409);
  if (d.accion === 'rechazar') {
    await run(env, "UPDATE liga_retos SET estado = 'rechazado' WHERE id = ? AND estado = 'pendiente'", x.id);
    return json({ ok: true });
  }
  if (dentroDelLimite && !(await dentroDelLimite(env, `liga-ronda:${jugador.id}`, LIGA.rondasDia, 86400))) return fail('Ya jugaste muchas rondas hoy. Descansa y regresa mañana.', 429);
  const mia = x.sala === RETO_GENERAL ? null : salasDelSimulador(sim, []).find(s => s.id === x.sala);
  if (!mia && x.sala !== RETO_GENERAL) return fail('Tu simulador no trae esa materia.', 403);
  // Mismo simulador: las mismas preguntas (otro orden de opciones). Distinto: las de esa materia en su propio banco.
  const deClave = x.para_app === x.de_app ? JSON.parse((await one(env, 'SELECT preguntas FROM liga_rondas WHERE id = ?', x.de_ronda))?.preguntas || '[]') : null;
  const { cliente, clave } = deClave?.length ? armarRonda(sim, { ids: deClave.map(q => q.id) }) : armarRonda(sim, { n: RETOS.preguntas, ...(mia ? { secs: mia.secs.map(y => y.id) } : {}), vistas: await vistasDe(env, jugador.id, sim.APP, mia ? 'materia' : 'clasica') });
  await asegurarSemana(env, jugador, sim.APP, ahora);
  const ronda = `${jugador.id}${azarTexto(10)}`;
  const u = await run(env, "UPDATE liga_retos SET estado = 'jugando', para_ronda = ? WHERE id = ? AND estado = 'pendiente'", ronda, x.id);
  if (!u.meta.changes) return fail('Ese reto ya no está abierto.', 409);
  await run(env, 'INSERT INTO liga_rondas (id, jugador_id, app, preguntas, modo, sec, creado) VALUES (?,?,?,?,?,?,?)', ronda, jugador.id, sim.APP, JSON.stringify(clave), mia ? 'materia' : 'clasica', mia ? mia.secs[0].id : null, new Date(ahora).toISOString());
  return json({ ronda, modo: mia ? 'materia' : 'clasica', reto: x.id, preguntas: conClave(cliente, clave), rival: { aciertos: x.de_aciertos, de: RETOS.preguntas } });
}

// POST /api/liga/nombre { app, nombre, apellido } → cambia cómo se ve en las tablas
export async function nombreJugadorLiga(req, env, sims) {
  const d = await cuerpo(req);
  const c = await deLaCompra(req, env, sims, d.app);
  if (c.error) return c.error;
  const n = nombreLiga(d.nombre, d.apellido);
  if (!n) return fail('Escribe tu primer nombre (sin groserías).');
  await run(env, 'UPDATE liga_jugadores SET nombre = ?, inicial = ? WHERE id = ?', n.nombre, n.inicial, c.jugador.id);
  return json({ ok: true, nombre: nombreVisible(n) });
}
// POST /api/liga/titulo { app, titulo } → el logro que se ve junto a su nombre ('' = ninguno)
export async function tituloLiga(req, env, sims) {
  const d = await cuerpo(req);
  const c = await deLaCompra(req, env, sims, d.app);
  if (c.error) return c.error;
  const t = d.titulo ? tituloValido(estadisticas(c.jugador), d.titulo) : null;
  if (d.titulo && !t) return fail('Ese logro todavía no lo ganas.');
  await run(env, 'UPDATE liga_jugadores SET titulo = ? WHERE id = ?', t, c.jugador.id);
  return json({ ok: true, titulo: t || '', texto: textoTitulo(t) });
}
// POST /api/liga/salir { app, volver? } → deja de salir (o vuelve a salir) en las tablas de los demás
export async function salirLiga(req, env, sims) {
  const d = await cuerpo(req);
  const c = await deLaCompra(req, env, sims, d.app);
  if (c.error) return c.error;
  await run(env, 'UPDATE liga_jugadores SET oculto = ? WHERE id = ?', d.volver === true ? 0 : 1, c.jugador.id);
  return json({ ok: true, oculto: d.volver !== true });
}

// ---------- rondas del modo juego ----------
// POST /api/liga/ronda { app, modo?, sec? } → { ronda, modo, preguntas, segundos? }
export async function rondaLiga(req, env, sims, dentroDelLimite, ahora = Date.now()) {
  const d = await cuerpo(req);
  const c = await deLaCompra(req, env, sims, d.app);
  if (c.error) return c.error;
  const { sim, jugador } = c;
  const modo = JUEGO.modos.includes(d.modo) ? d.modo : 'clasica';
  const sec = modo === 'materia' ? materiasLiga(sim).find(m => m.id === d.sec)?.id : null;
  // Solo materias de SU simulador (con su banco): comprar uno no abre las materias de otro
  if (modo === 'materia' && !sec) return fail(d.sec ? `Esa materia no viene en tu ${examenDe(sim.APP)}. Solo juegas con las materias y preguntas del simulador que compraste.` : 'Elige una materia.');
  if (dentroDelLimite && !(await dentroDelLimite(env, `liga-ronda:${jugador.id}`, LIGA.rondasDia, 86400)))
    return fail('Ya jugaste muchas rondas hoy. Descansa y regresa mañana.', 429);
  await asegurarSemana(env, jugador, sim.APP, ahora);
  const vistas = await vistasDe(env, jugador.id, sim.APP, modo);
  const n = modo === 'relampago' ? JUEGO.relampago.preguntas : modo === 'aguante' ? JUEGO.aguante.max : LIGA.preguntas;
  const { cliente, clave } = modo === 'escalera' ? armarEscalera(sim, { vistas }) : armarRonda(sim, { n, sec, vistas });
  const id = `${jugador.id}${azarTexto(10)}`;
  await run(env, 'INSERT INTO liga_rondas (id, jugador_id, app, preguntas, modo, sec, creado) VALUES (?,?,?,?,?,?,?)', id, jugador.id, sim.APP, JSON.stringify(clave), modo, sec, new Date(ahora).toISOString());
  return json({ ronda: id, modo, preguntas: conClave(cliente, clave), ...(modo === 'relampago' ? { segundos: JUEGO.relampago.segundos } : {}),
    ...(modo === 'aguante' ? { record: jugador.mejor_aguante || 0 } : {}) });
}

// Respuesta al instante, como en Duolingo: cada pregunta lleva su clave revuelta (v) para que la app marque bien o mal sin
// esperar al servidor. La XP, las seguidas, la racha y el ranking los sigue calculando el servidor con lo que le llega.
export const conClave = (cliente, clave) => cliente.map((q, j) => ({ ...q, v: (clave[j].k + 3 * j + 1) % clave[j].orden.length }));

async function rondaDe(env, d, jugador, sim) {
  return typeof d.ronda === 'string' && d.ronda.startsWith(jugador.id) ? one(env, 'SELECT * FROM liga_rondas WHERE id = ? AND jugador_id = ? AND app = ?', d.ronda, jugador.id, sim.APP) : null;
}

// Después de sumar: cobra misiones cumplidas, avanza la racha si llegó a la meta y dice qué subió (nivel, logros).
// antes = el jugador antes de esta respuesta o ronda.
async function premiar(env, antes, app, ahora) {
  const hoy = diaMX(ahora), semana = semanaDe(ahora);
  let [j, d] = await Promise.all([
    one(env, 'SELECT * FROM liga_jugadores WHERE id = ?', antes.id),
    one(env, 'SELECT * FROM liga_dias WHERE jugador_id = ? AND dia = ?', antes.id, hoy),
  ]);
  const out = { misiones: [], logros: [], racha: null, nivel: null };
  // Misiones: cada una se cobra una vez al día (el UPDATE con la lista de antes evita cobrar dos veces en peticiones juntas)
  const hechas = String(d?.misiones || '').split(',').filter(Boolean);
  const nuevas = misionesDe(j.id, hoy).filter(id => !hechas.includes(id) && progresoMision(id, d || {}) >= MISIONES[id].meta);
  if (nuevas.length) {
    const premio = nuevas.reduce((t, id) => t + MISIONES[id].premio, 0);
    const r = await run(env, 'UPDATE liga_dias SET misiones = ?, bono = bono + ? WHERE jugador_id = ? AND dia = ? AND misiones = ?', [...hechas, ...nuevas].join(','), premio, j.id, hoy, d?.misiones || '');
    if (r.meta.changes) {
      await env.DB.batch([
        env.DB.prepare('UPDATE liga_jugadores SET xp_total = xp_total + ? WHERE id = ?').bind(premio, j.id),
        env.DB.prepare('UPDATE liga_semanas SET xp = xp + ?, actualizado = ? WHERE semana = ? AND jugador_id = ? AND app = ?').bind(premio, new Date(ahora).toISOString(), semana, j.id, app),
      ]);
      j = { ...j, xp_total: j.xp_total + premio };
      out.misiones = nuevas.map(id => ({ id, t: MISIONES[id].t, premio: MISIONES[id].premio }));
    }
  }
  // Racha: el día cuenta al llegar a la meta (con XP de respuestas)
  if ((d?.xp || 0) >= LIGA.meta && j.racha_dia !== hoy) {
    const r = avanzarRacha(j, hoy);
    const u = await run(env, 'UPDATE liga_jugadores SET racha = ?, racha_max = ?, racha_dia = ?, escudos = ? WHERE id = ? AND (racha_dia IS NULL OR racha_dia <> ?)', r.racha, r.racha_max, hoy, r.escudos, j.id, hoy);
    if (u.meta.changes) {
      j = { ...j, ...r };
      out.racha = { racha: r.racha, usados: r.usados, gano: r.gano, escudos: r.escudos };
      await run(env, 'INSERT OR IGNORE INTO simulador_dias (email, app, dia) VALUES (?,?,?)', j.email, app, hoy).catch(() => {});
    }
  }
  const a = nivelDe(antes.xp_total).nivel, b = nivelDe(j.xp_total).nivel;
  if (b > a) out.nivel = { antes: a, ahora: b };
  out.logros = nuevosLogros(estadisticas(antes), estadisticas(j));
  return out;
}

// POST /api/liga/responder { app, ronda, i, opcion } → { correcta, k, xp, motivo?, seguidas, xpHoy, premios }
export async function responderLiga(req, env, sims, ahora = Date.now()) {
  const d = await cuerpo(req);
  const c = await deLaCompra(req, env, sims, d.app);
  if (c.error) return c.error;
  const { sim, jugador } = c;
  const hoy = diaMX(ahora), semana = semanaDe(ahora);
  // Todo lo que no depende de la ronda va junto (cada vuelta a D1 son ~70 ms y aquí espera el alumno tras picar):
  // la ronda, sus respuestas previas, la XP del día y su lugar en la semana. La semana pudo cambiar a media ronda
  // (domingo en la noche): la XP cuenta en la semana en que se contesta.
  const suya = typeof d.ronda === 'string' && d.ronda.startsWith(jugador.id);
  const [r, previas, dia] = await Promise.all([
    rondaDe(env, d, jugador, sim),
    suya ? all(env, 'SELECT i, correcta, ms FROM liga_respuestas WHERE ronda_id = ? ORDER BY i DESC', d.ronda) : [],
    one(env, 'SELECT xp FROM liga_dias WHERE jugador_id = ? AND dia = ?', jugador.id, hoy),
    asegurarSemana(env, jugador, sim.APP, ahora),
  ]);
  if (!r) return fail('Esa ronda ya no existe. Empieza otra.', 404);
  if (r.terminada_at) return fail('Esa ronda ya terminó. Empieza otra.', 409);
  if (ahora - Date.parse(r.creado) > 6 * 36e5) return fail('Esa ronda ya venció. Empieza otra.', 409);
  if (r.modo === 'relampago' && !enRelampago(r, ahora)) return fail('Se acabó el tiempo.', 409);
  if (r.modo === 'aguante' && previas.some(x => !x.correcta)) return fail('Ya fallaste una: la ronda terminó.', 409);
  const clave = JSON.parse(r.preguntas), i = Number(d.i), q = clave[i];
  if (!Number.isInteger(i) || !q) return fail('Pregunta inválida.');
  const opcion = Number(d.opcion);
  if (!Number.isInteger(opcion) || opcion < 0 || opcion >= q.orden.length) return fail('Opción inválida.');
  const correcta = opcion === q.k;
  // Aciertos seguidos: los de antes de esta pregunta (sin huecos) más este
  let seguidas = 0;
  if (correcta) { seguidas = 1; for (let k = i - 1; k >= 0; k--) { const p = previas.find(x => x.i === k); if (!p || !p.correcta) break; seguidas++; } }
  const desde = previas.length ? Math.max(...previas.map(x => x.ms)) : Date.parse(r.creado);
  const x = xpRespuesta({ correcta, dif: q.dif, peso: pesosExamen(sim.BANCO)[q.sec] ?? 1, seguidas, segundos: (ahora - desde) / 1000, xpHoy: dia?.xp || 0,
    factor: horaLobo(ahora) ? JUEGO.horaLobo.factor : 1, minSeg: r.modo === 'relampago' ? JUEGO.relampago.segundosMin : LIGA.segundosMin });
  const bien = correcta ? 1 : 0;
  let lote;
  try {
    lote = await env.DB.batch([
      env.DB.prepare('INSERT INTO liga_respuestas (ronda_id, i, opcion, correcta, sec, xp, motivo, ms) VALUES (?,?,?,?,?,?,?,?)').bind(r.id, i, opcion, bien, q.sec, x.xp, x.motivo || null, ahora),
      env.DB.prepare(`INSERT INTO liga_dias (jugador_id, dia, xp, aciertos, mejor_seguidas) VALUES (?,?,?,?,?) ON CONFLICT (jugador_id, dia) DO UPDATE SET xp = xp + excluded.xp,
        aciertos = aciertos + excluded.aciertos, mejor_seguidas = MAX(mejor_seguidas, excluded.mejor_seguidas)`).bind(jugador.id, hoy, x.xp, bien, seguidas),
      env.DB.prepare('UPDATE liga_semanas SET xp = xp + ?, actualizado = ? WHERE semana = ? AND jugador_id = ? AND app = ?').bind(x.xp, new Date(ahora).toISOString(), semana, jugador.id, r.app),
      env.DB.prepare(`INSERT INTO liga_dominio (jugador_id, app, sec, aciertos, intentos) VALUES (?,?,?,?,1) ON CONFLICT (jugador_id, app, sec) DO UPDATE SET
        aciertos = aciertos + excluded.aciertos, intentos = intentos + 1 RETURNING aciertos`).bind(jugador.id, r.app, q.sec, bien),
      env.DB.prepare('UPDATE liga_jugadores SET xp_total = xp_total + ?, mejor_combo = MAX(mejor_combo, ?) WHERE id = ?').bind(x.xp, seguidas, jugador.id),
      // Comunidad: la XP de esta materia cuenta en su sala (junta a todos los simuladores)
      ...(salaDe(q.sec) ? [env.DB.prepare(`INSERT INTO liga_salas (semana, sala, jugador_id, app, xp, aciertos, actualizado) VALUES (?,?,?,?,?,?,?)
        ON CONFLICT (semana, sala, jugador_id) DO UPDATE SET xp = xp + excluded.xp, aciertos = aciertos + excluded.aciertos, app = excluded.app, actualizado = excluded.actualizado`)
        .bind(semana, salaDe(q.sec), jugador.id, r.app, x.xp, bien, new Date(ahora).toISOString())] : []),
    ]);
  } catch (e) {
    if (/UNIQUE|PRIMARY/i.test(e?.message || '')) return fail('Ya contestaste esa pregunta.', 409);
    throw e;
  }
  // Huellas de la materia: si con este acierto llegó a la 5.ª, cuenta como materia dominada
  let huella = null;
  if (correcta) {
    const dm = lote?.[3]?.results?.[0] || await one(env, 'SELECT aciertos FROM liga_dominio WHERE jugador_id = ? AND app = ? AND sec = ?', jugador.id, r.app, q.sec);
    const h = dominioDe(dm?.aciertos || 0);
    if (h > dominioDe((dm?.aciertos || 1) - 1)) {
      huella = { sec: q.sec, nombre: (sim.BANCO.SECCIONES.find(s => s.id === q.sec) || {}).nombre || q.sec, huellas: h };
      if (h === JUEGO.dominio.length) await run(env, `UPDATE liga_jugadores SET maestrias = (SELECT COUNT(*) FROM liga_dominio WHERE jugador_id = ? AND aciertos >= ?) WHERE id = ?`, jugador.id, JUEGO.dominio.at(-1), jugador.id);
    }
  }
  const premios = await premiar(env, jugador, r.app, ahora);
  return json({ correcta, k: q.k, xp: x.xp, ...(x.motivo ? { motivo: x.motivo } : {}), seguidas, xpHoy: (dia?.xp || 0) + x.xp, doble: horaLobo(ahora), huella, premios });
}

// POST /api/liga/terminar { app, ronda } → resumen: aciertos, perfecta, bono, premios (misiones, racha, nivel, logros)
export async function terminarRonda(req, env, sims, ahora = Date.now(), ctx = null) {
  const d = await cuerpo(req);
  const c = await deLaCompra(req, env, sims, d.app);
  if (c.error) return c.error;
  const { sim, jugador } = c;
  const r = await rondaDe(env, d, jugador, sim);
  if (!r) return fail('Esa ronda ya no existe.', 404);
  const n = JSON.parse(r.preguntas).length;
  const resp = await all(env, 'SELECT correcta, xp FROM liga_respuestas WHERE ronda_id = ?', r.id);
  // Clásica y materia: hay que contestarlas todas. Relámpago: cuando se acaba el tiempo (o contestó todas)
  // (el reloj del navegador puede ir unos segundos adelantado: desde los 57 s ya se puede cerrar)
  const corriendo = ahora - Date.parse(r.creado) < (JUEGO.relampago.segundos - 3) * 1000;
  const fallo = resp.some(x => !x.correcta);
  if (r.modo === 'relampago' ? corriendo && resp.length < n : r.modo === 'aguante' ? !fallo && resp.length < n : resp.length < n) return fail('Todavía te faltan preguntas.', 409);
  const u = await run(env, 'UPDATE liga_rondas SET terminada_at = ? WHERE id = ? AND terminada_at IS NULL', new Date(ahora).toISOString(), r.id);
  if (!u.meta.changes) return fail('Esa ronda ya terminó.', 409);
  const hoy = diaMX(ahora), semana = semanaDe(ahora);
  const aciertos = resp.filter(x => x.correcta).length, xpRonda = resp.reduce((t, x) => t + x.xp, 0);
  const dia = await one(env, 'SELECT perfectas FROM liga_dias WHERE jugador_id = ? AND dia = ?', jugador.id, hoy);
  const perfecta = r.modo !== 'relampago' && r.modo !== 'aguante' && aciertos === n;
  const bono = perfecta && (dia?.perfectas || 0) < JUEGO.perfecta.maxDia ? JUEGO.perfecta.bono : 0;
  const relampago = r.modo === 'relampago' ? aciertos : 0;
  // Hasta fallar: cuenta los aciertos antes del primer error (ahí se cierra la ronda)
  const aguante = r.modo === 'aguante' ? aciertos : 0;
  const record = r.modo === 'aguante' && aguante > (jugador.mejor_aguante || 0) ? { antes: jugador.mejor_aguante || 0 } : null;
  await env.DB.batch([
    env.DB.prepare(`INSERT INTO liga_dias (jugador_id, dia, rondas, perfectas, materias, mejor_relampago, mejor_aguante, escaleras, bono) VALUES (?,?,1,?,?,?,?,?,?) ON CONFLICT (jugador_id, dia) DO UPDATE SET
      rondas = rondas + 1, perfectas = perfectas + excluded.perfectas, materias = materias + excluded.materias, mejor_relampago = MAX(mejor_relampago, excluded.mejor_relampago),
      mejor_aguante = MAX(mejor_aguante, excluded.mejor_aguante), escaleras = escaleras + excluded.escaleras, bono = bono + excluded.bono`)
      .bind(jugador.id, hoy, perfecta ? 1 : 0, r.modo === 'materia' ? 1 : 0, relampago, aguante, r.modo === 'escalera' ? 1 : 0, bono),
    env.DB.prepare('UPDATE liga_jugadores SET rondas = rondas + 1, perfectas = perfectas + ?, mejor_relampago = MAX(mejor_relampago, ?), mejor_aguante = MAX(mejor_aguante, ?), xp_total = xp_total + ? WHERE id = ?')
      .bind(perfecta ? 1 : 0, relampago, aguante, bono, jugador.id),
    ...(bono ? [env.DB.prepare('UPDATE liga_semanas SET xp = xp + ?, actualizado = ? WHERE semana = ? AND jugador_id = ? AND app = ?').bind(bono, new Date(ahora).toISOString(), semana, jugador.id, r.app)] : []),
  ]);
  // «antes» = el jugador antes de cerrar la ronda (las respuestas ya se premiaron una por una)
  const premios = await premiar(env, jugador, r.app, ahora);
  const [reto, manada] = await Promise.all([cerrarRondaReto(env, r, ahora), manadaSemana(env, semana, jugador.id)]);
  // Un reto que nadie sabe que recibió se vence solo: se le avisa a quien lo recibe y, al contestarlo, a quien lo mandó
  if (reto) await despues(ctx, one(env, 'SELECT * FROM liga_retos WHERE id = ?', reto.id).then(x => {
    const yo = nombreVisible(jugador);
    if (x?.estado === 'pendiente' && x.de_id === jugador.id) return avisarComunidad(env, sims, { para: x.para_id, app: x.para_app, ...textoReto(yo, x.de_aciertos) }, ahora);
    if (x?.estado === 'terminado' && x.para_id === jugador.id) return avisarComunidad(env, sims, { para: x.de_id, app: x.de_app, tag: 'reto', titulo: !x.ganador_id ? `Empataste con ${yo}` : x.ganador_id === x.de_id ? `Le ganaste a ${yo}` : `${yo} te ganó`,
      cuerpo: `Quedaron ${x.de_aciertos} a ${x.para_aciertos}. ${x.ganador_id === x.de_id ? 'Entra a ver tu reto.' : 'Pídele la revancha.'}` }, ahora);
  }));
  return json({ modo: r.modo, preguntas: n, contestadas: resp.length, aciertos, xp: xpRonda, perfecta, bono, premios, manada: manada.tu, ...(reto ? { reto } : {}),
    ...(r.modo === 'aguante' ? { record, mejor: Math.max(aguante, jugador.mejor_aguante || 0) } : {}) });
}

// ---------- cierre semanal (cron de cada hora; no hace nada si no hay semanas por cerrar) ----------
export async function cerrarLigas(env, ahora = Date.now()) {
  const grupos = await all(env, 'SELECT id, division FROM liga_grupos WHERE semana < ? AND cerrado_at IS NULL ORDER BY id LIMIT 40', semanaDe(ahora));
  let cerrados = 0;
  for (const g of grupos) {
    const filas = await all(env, 'SELECT jugador_id, app, semana, xp, division, actualizado FROM liga_semanas WHERE grupo_id = ? ORDER BY xp DESC, actualizado ASC', g.id);
    // Una persona = un lugar: quien jugó con varios simuladores compite con la XP sumada; el resultado vale para cada uno
    const porJugador = new Map();
    for (const f of filas) { const p = porJugador.get(f.jugador_id); if (p) { p.xp += f.xp; p.division = Math.max(p.division, f.division || 1); } else porJugador.set(f.jugador_id, { jugador_id: f.jugador_id, xp: f.xp, division: f.division || 1, act: f.actualizado }); }
    const ranking = cerrarGrupo([...porJugador.values()].filter(p => p.xp > 0).sort((a, b) => b.xp - a.xp || String(a.act).localeCompare(String(b.act))), g.division);
    const max = LIGA.divisiones.length;
    const conXp = filas.filter(f => porJugador.get(f.jugador_id).xp > 0).map(f => {
      const r = ranking.find(x => x.jugador_id === f.jugador_id), base = g.division || f.division || 1;
      const siguiente = Math.min(max, Math.max(1, base + (r.resultado === 'sube' ? 1 : r.resultado === 'baja' ? -1 : 0)));
      return { ...f, lugar: r.lugar, resultado: siguiente === base ? 'queda' : r.resultado, siguiente };
    });
    const sinXp = filas.filter(f => porJugador.get(f.jugador_id).xp <= 0).map(f => ({ ...f, lugar: null, resultado: 'queda', siguiente: g.division || f.division || 1 }));
    // El primer lugar cuenta como logro solo si compitió con al menos 2 personas más
    const primero = ranking.length >= 3 ? ranking[0] : null;
    const subieron = new Map(conXp.filter(f => f.resultado === 'sube').map(f => [f.jugador_id, f]));
    await env.DB.batch([
      ...[...conXp, ...sinXp].map(f => env.DB.prepare('UPDATE liga_semanas SET lugar = ?, resultado = ?, siguiente = ? WHERE semana = ? AND jugador_id = ? AND app = ?')
        .bind(f.lugar, f.resultado, f.siguiente, f.semana, f.jugador_id, f.app)),
      ...[...subieron.values()].map(f => env.DB.prepare('UPDATE liga_jugadores SET division_max = MAX(division_max, ?) WHERE id = ?').bind(f.siguiente, f.jugador_id)),
      ...(primero ? [env.DB.prepare('UPDATE liga_jugadores SET primeros = primeros + 1 WHERE id = ?').bind(primero.jugador_id)] : []),
      env.DB.prepare('UPDATE liga_grupos SET cerrado_at = ? WHERE id = ?').bind(new Date(ahora).toISOString(), g.id),
    ]);
    cerrados++;
  }
  return { cerrados };
}

// ---------- panel de Vorka OS (Tienda › Liga): resumen y moderar nombres ----------
// Panel de Vorka OS (Tienda › Liga): resumen de la semana y jugadores para moderar nombres. Sin correos.
// f.q busca por nombre; f.filtro 'ocultos' trae solo a quienes no salen en las tablas.
export async function ligasPanel(env, f = {}, ahora = Date.now()) {
  if (typeof f === 'number') { ahora = f; f = {}; }
  const semana = semanaDe(ahora), desde = `${semana}T06:00:00Z`;
  const q = String(f.q || '').trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-zñ ]/g, '').slice(0, 40);
  const donde = [], args = [semana];
  if (f.filtro === 'ocultos') donde.push('j.oculto = 1');
  if (q) { donde.push('LOWER(j.nombre) LIKE ?'); args.push(`%${q.split(' ')[0]}%`); }
  const [res, porApp, jugadores] = await Promise.all([
    one(env, `SELECT (SELECT COUNT(*) FROM liga_jugadores) AS jugadores,
      (SELECT COUNT(*) FROM liga_jugadores WHERE oculto = 1) AS ocultos,
      (SELECT COUNT(DISTINCT jugador_id) FROM liga_semanas WHERE semana = ? AND xp > 0) AS activos,
      (SELECT COALESCE(SUM(xp), 0) FROM liga_semanas WHERE semana = ?) AS xp,
      (SELECT COUNT(*) FROM liga_rondas WHERE creado >= ?) AS rondas,
      (SELECT COUNT(*) FROM liga_retos WHERE creado >= ? AND estado <> 'armando') AS retos,
      (SELECT COUNT(*) FROM liga_respuestas WHERE motivo = 'rapido' AND ms >= ?) AS rapidas`, semana, semana, desde, desde, Date.parse(desde)),
    all(env, 'SELECT app, COUNT(*) AS jugadores, SUM(xp) AS xp FROM liga_semanas WHERE semana = ? AND xp > 0 GROUP BY app ORDER BY jugadores DESC', semana),
    all(env, `SELECT j.id, j.nombre, j.inicial, j.oculto, j.creado, j.xp_total, j.racha_max,
      (SELECT COALESCE(SUM(s.xp), 0) FROM liga_semanas s WHERE s.jugador_id = j.id AND s.semana = ?) AS xp,
      (SELECT GROUP_CONCAT(DISTINCT s.app) FROM liga_semanas s WHERE s.jugador_id = j.id) AS apps,
      (SELECT MAX(d.dia) FROM liga_dias d WHERE d.jugador_id = j.id) AS ultimo
      FROM liga_jugadores j ${donde.length ? 'WHERE ' + donde.join(' AND ') : ''} ORDER BY j.creado DESC LIMIT 100`, ...args),
  ]);
  return { reglas: { ...LIGA }, semana, resumen: res, porApp: porApp.map(a => ({ ...a, examen: examenDe(a.app) || a.app })),
    jugadores: jugadores.map(j => ({ id: j.id, nombre: nombreVisible(j), oculto: !!j.oculto, creado: j.creado, xp: j.xp, nivel: nivelDe(j.xp_total).nivel,
      racha_max: j.racha_max, ultimo: j.ultimo || null, examenes: String(j.apps || '').split(',').filter(Boolean).map(a => examenDe(a) || a) })) };
}
export async function ocultarJugadorLiga(env, id, { oculto = true } = {}) {
  if (!ID_JUGADOR.test(String(id))) throw new Error('Jugador inválido.');
  const r = await run(env, 'UPDATE liga_jugadores SET oculto = ? WHERE id = ?', oculto ? 1 : 0, id);
  if (!r.meta.changes) throw new Error('Ese jugador ya no existe.');
  return { ok: true, oculto: !!oculto };
}

// ---------- renovar solo la Liga (migración 0110) ----------
// Producto <app>-liga activo: { slug, precio } o null (sin él, solo se ofrece volver a comprar el simulador)
async function ofertaLiga(env, sim) {
  const p = await one(env, 'SELECT slug, precio_centavos FROM products WHERE slug = ? AND activo = 1', sim.slugLiga || `${sim.APP}-liga`).catch(() => null);
  return p ? { slug: p.slug, precio: `$${Math.round(p.precio_centavos / 100).toLocaleString('es-MX')}` } : null;
}
// Formulario para quien ya no tiene acceso: nombre y correo de su compra, y al pago. /api/checkout revisa que ese correo
// ya haya tenido el simulador.
function formaRenovar(oferta, g) {
  return `<form class="lg-caja lg-renov" id="renovar" style="margin-top:14px"><h2>¿Se te venció? Renueva solo la Liga</h2>
  <p class="lg-chico">${oferta.precio} por 6 meses más de modo juego, misiones, logros y ranking del ${esc(g.examen)}. Usa el correo con el que compraste: tu racha, nivel y logros te esperan. No incluye los simulacros ni el tutor.</p>
  <label class="vh" for="rn-n">Tu nombre</label><input id="rn-n" name="nombre" autocomplete="name" required minlength="2" maxlength="120" placeholder="Tu nombre">
  <label class="vh" for="rn-e">Correo de tu compra</label><input id="rn-e" name="email" type="email" inputmode="email" autocomplete="email" required maxlength="200" placeholder="Correo de tu compra">
  <label class="lg-term"><input type="checkbox" name="terminos" required> Acepto los <a href="/legal/terminos/" target="_blank" rel="noopener">términos</a></label>
  <p class="lg-err" role="alert" hidden></p>
  <button class="btn acento lg-bt" type="submit">Renovar mi Liga · ${oferta.precio}</button></form>`;
}
const JS_RENOVAR = `(()=>{const f=document.getElementById('renovar');if(!f)return;f.onsubmit=e=>{e.preventDefault();const er=f.querySelector('.lg-err'),b=f.querySelector('button');er.hidden=true;b.disabled=true;const t=b.textContent;b.textContent='Abriendo el pago…';fetch('/api/checkout',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({items:[{slug:f.dataset.slug,cantidad:1}],nombre:f.nombre.value,email:f.email.value,terminos:f.terminos.checked})}).then(r=>r.json().then(d=>{if(!r.ok||!d.url)throw new Error(d.error||'No pudimos abrir el pago.');location.href=d.url})).catch(x=>{er.textContent=x.message;er.hidden=false;b.disabled=false;b.textContent=t})}})();`;

// ---------- página: vorka.mx/<simulador>/liga/ ----------
export async function paginaLiga(env, sim, req, vista = 'jugar') {
  const g = GRATIS[sim.APP];
  if (!g) return null;
  const RUTA = sim.RUTA, color = colorDe(RUTA.slice(1));
  const compra = req ? await compraDe(env, req, sim) : null;
  const oferta = await ofertaLiga(env, sim);
  const reglas = `<div class="lg-caja lg-reglas"><h2>Cómo funciona</h2><ul>
      <li>Cinco modos: ronda clásica de ${LIGA.preguntas} preguntas cortas, Relámpago de ${JUEGO.relampago.segundos} segundos, Escalera (de fácil a difícil), Hasta fallar (tu récord de seguidas) y Entrena una materia. Sin tutor: contestas, ves si fue correcta y sigues.</li>
      <li>Cada acierto da 10, 15 o 20 XP según su dificultad y lo que pesa esa materia en el ${esc(g.examen)}. Desde el ${LIGA.combo.desde}.er acierto seguido, ${LIGA.combo.bono} XP más. De 8 a 9 de la noche, doble XP.</li>
      <li>Junta ${LIGA.meta} XP al día para seguir tu racha. Cada ${JUEGO.escudos.cada} días ganas un escudo que la cuida si un día no puedes jugar.</li>
      <li>Misiones nuevas cada día, logros, tu nivel y huellas por materia: tu progreso no se reinicia.</li>
      <li>Compites con un grupo de hasta ${LIGA.grupo} personas de todos los simuladores de Vorka (PAA, UNAM, Inglés y los demás): gana quien junta más XP, sin importar su examen. El lunes a las 0:00 se reinicia: los primeros suben de división y, en grupos grandes, los últimos bajan.</li>
      <li>Sin vidas: juegas todo lo que quieras. El tope de ${LIGA.tope} XP al día es para que la tabla sea justa.</li>
    </ul></div>`;
  let cuerpoHtml, script = '', barraHtml = '', headExtra = '';
  if (compra) {
    const datos = { app: sim.APP, examen: g.examen, ruta: RUTA, vista, wolf: loboSVG({ mentor: true, animo: 'tranquilo' }).match(/src="([^"]+)"/)[1].replace(/tranquilo\.webp$/, ''), combo: LIGA.combo.desde,
      soloLiga: compra.soloLiga, renovar: { completo: `${RUTA}/?plan=paquete#comprar`, liga: oferta, nombre: compra.nombre, email: compra.email } };
    const com = vista === 'comunidad';
    const solo = compra.soloLiga ? `<p class="lg-chico lg-solo">Tienes la Liga sola: juegas con las preguntas de tu ${esc(g.examen)}, sin los simulacros ni el tutor. <a href="${RUTA}/?plan=paquete#comprar">Volver a comprar el simulador completo</a></p>` : '';
    // Dentro de la app del simulador: mismo encabezado y barra de abajo (Estudiar · Jugar · Comunidad)
    return sim.paginaApp({ titulo: com ? 'Comunidad' : 'Jugar', tab: com ? 'comunidad' : 'jugar', soloLiga: compra.soloLiga,
      head: `<link rel="stylesheet" href="${RUTA}/liga.css?v=${V_LIGA.css}">`,
      script: `window.LG=${JSON.stringify(datos).replace(/</g, '\\u003c')};`, scriptSrc: `${RUTA}/liga.js?v=${V_LIGA.js}`,
      cuerpo: `<div class="lg lg-en-app" style="--pm0:${color}">
  <h1 class="lg-titulo">${com ? 'Comunidad' : 'Jugar'}<small>${com ? 'Quienes juegan esta semana con cualquier simulador' : `Liga semanal del ${esc(g.examen)}`}</small></h1>
  ${solo}
  <div id="lg-app" class="lg-app"><p class="lg-cargando">${com ? 'Cargando tu comunidad…' : 'Cargando tu liga…'}</p></div>
  ${com ? '' : `<details class="lg-caja lg-reglas lg-plegable"><summary>Cómo funciona la liga</summary>${reglas.replace(/^<div class="lg-caja lg-reglas"><h2>Cómo funciona<\/h2>/, '').replace(/<\/div>$/, '')}</details>`}
</div>` });
  }
  {
    const { tarjeta, barra } = await compraSimulador(env, { app: sim.APP, nombre: g.nombre,
      puntos: ['La Liga semanal: racha, misiones, logros y ranking', 'Exámenes como el real, con cronómetro', 'Tutor con pistas cuando fallas'] });
    barraHtml = barra; headExtra = CSS_COMPRA; if (oferta) script = JS_RENOVAR;
    cuerpoHtml = `<section class="lg-zona"><div class="marco lg-g">
  <div class="lg-main">${tarjeta}<p class="lg-chico" style="margin-top:12px">¿Ya lo compraste? <a href="${RUTA}/entrar/">Entra con tu correo</a> y vuelve a esta página.${oferta ? '' : ' ¿Se te venció? Renuévalo con el mismo correo: tu racha, nivel y logros te esperan.'}</p>${oferta ? formaRenovar(oferta, g).replace('id="renovar"', `id="renovar" data-slug="${esc(oferta.slug)}"`) : ''}</div>
  <div class="lg-lado">${reglas}</div>
</div></section>`;
  }
  return pagina({
    titulo: `Liga semanal ${g.examen}: modo juego y ranking del ${g.nombre}`, ruta: `${RUTA}/liga/`, noindex: true,
    descripcion: `Rondas cortas de preguntas tipo ${g.examen}, sin tutor, con XP y un ranking que se reinicia cada lunes. Para quienes tienen el ${g.nombre}.`,
    imagen: `${SITIO}/assets/tienda/v3/${sim.APP}-og.jpg`,
    headers: { 'cache-control': 'no-store' },
    head: `<style>${CSS}</style>${headExtra}`,
    script,
    cuerpo: `<div class="lg" style="--pm0:${color}">
<section class="lg-hero"><div class="marco">
  <nav class="t-volver" aria-label="Ruta"><a href="${RUTA}/">${esc(g.nombre)}</a> / Liga semanal</nav>
  <h1 class="lg-h1">Liga semanal del <span>${esc(g.examen)}</span></h1>
  <p class="t-lead">${compra ? 'Tu racha, tus misiones del día y tu lugar en la manada. Preguntas cortas, sin tutor, para entrenar tu cabeza todos los días.' : `La liga y el modo juego vienen con el ${esc(g.nombre)}: rondas cortas, XP y un ranking que se reinicia cada lunes.`}</p>
</div></section>
${cuerpoHtml}
<section class="t-sec suave"><div class="marco"><p class="t-nota">Tu lugar en la liga mide cuánto practicas, no tu probabilidad de quedar. En las tablas solo se ve tu primer nombre y la inicial de tu apellido. Preguntas originales de Vorka México; no estamos afiliados ${esc(g.org)}.</p></div></section>
${barraHtml}
</div>`,
  });
}

const CSS = `.lg{--pm:var(--pm0)}:root[data-tema="oscuro"] .lg{--pm:color-mix(in srgb,var(--pm0) 40%,#fff)}:root[data-tema="oscuro"] .lg-nivel b{color:var(--fg)}

.lg-hero{padding:clamp(22px,4.5vw,56px) 0 6px}
.lg-h1{font-family:Inter,system-ui,sans-serif;font-weight:300;letter-spacing:-.035em;line-height:1.05;font-size:clamp(30px,5.2vw,56px);max-width:880px;margin:0}
.lg-h1 span{font-weight:800;color:var(--pm,var(--morado))}
.lg-hero .t-lead{margin-top:12px;max-width:700px}
.lg-zona{padding:8px 0 40px}
.lg-g{display:grid;gap:18px}@media(min-width:980px){.lg-g{grid-template-columns:minmax(0,1.45fr) minmax(0,1fr)}.lg-lado{position:sticky;top:96px;align-self:start}}
.lg-main .ca-caja{margin-top:0}
.lg-caja{background:var(--card);color:var(--fg);border:1px solid var(--line);border-radius:var(--r);padding:16px}
.lg-caja h2{margin:0;font-size:17px;letter-spacing:-.015em}
.lg-reglas h2{margin-bottom:10px}
.lg-reglas ul{margin:0;padding-left:18px;display:grid;gap:8px;color:var(--fg-2);font-size:15px}
.lg-cargando{color:var(--fg-2);margin:0;padding:8px 0}
.lg-i{width:20px;height:20px;fill:currentColor;flex:none}
.vh{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}
.lg-panel{display:grid;gap:12px}
.lg-top{display:flex;align-items:center;gap:8px}
.lg-chip{display:flex;align-items:center;gap:5px;padding:7px 10px;border-radius:99px;background:var(--card);border:1px solid var(--line);color:var(--fg-2)}
.lg-chip b{font-size:16px;color:var(--fg)}
.lg-chip.fuego{color:#C2621F;border-color:color-mix(in srgb,#C2621F 35%,var(--line))}.lg-chip.riesgo{color:#C2621F}
.lg-chip.escudo{color:#1E5BB8}
.lg-nivel{flex:1;min-width:0;display:grid;gap:4px;padding:6px 12px;border-radius:99px;background:var(--card);border:1px solid var(--line)}
.lg-nivel b{font-size:13.5px;color:var(--pm,var(--morado))}
.lg-son{display:grid;place-items:center;width:38px;height:38px;border-radius:50%;border:1px solid var(--line);background:var(--card);color:var(--fg-2);cursor:pointer;flex:none}
.lg-barra{height:10px;border-radius:99px;background:color-mix(in srgb,var(--fg) 8%,transparent);overflow:hidden}
.lg-barra i{display:block;height:100%;width:0;background:var(--pm,var(--morado));border-radius:99px;transition:width .45s cubic-bezier(.2,.8,.2,1)}
.lg-barra.fina{height:6px}.lg-barra.verde i{background:#2F7D5B}.lg-barra.oro i{background:#D99B26}
.lg-banner{display:flex;gap:10px;align-items:center;padding:10px 14px;border-radius:14px;background:color-mix(in srgb,var(--pm,var(--morado)) 8%,var(--card));font-size:14.5px}
.lg-banner .lg-i{color:var(--pm,var(--morado))}
.lg-banner.lobo-on{background:#1B1530;color:#fff}.lg-banner.lobo-on .lg-i{color:#E8C76A}
.lg-banner.renueva{background:color-mix(in srgb,#1E5BB8 9%,var(--card))}.lg-banner.renueva .lg-i{color:#1E5BB8}.lg-banner a{color:var(--morado);font-weight:700}
.lg-semana{position:relative;display:flex;gap:12px;align-items:center;padding:12px 44px 12px 12px;border-radius:var(--r);background:var(--card);border:1.5px solid var(--line)}
.lg-semana.sube{border-color:#2F7D5B;background:color-mix(in srgb,#2F7D5B 8%,var(--card))}
.lg-semana .lobo{width:60px;height:60px;flex:none}.lg-semana p{margin:2px 0 0;font-size:14.5px;color:var(--fg-2)}
.lg-cerrar{position:absolute;top:8px;right:8px;display:grid;place-items:center;width:34px;height:34px;border-radius:50%;border:0;background:none;color:var(--fg-2);cursor:pointer}
.lg-cab{display:flex;gap:14px;align-items:center}
.lg-cab .lobo{width:76px;height:76px;flex:none}
.lg-grande{font-size:20px;letter-spacing:-.015em;display:block}
.lg-racha{display:grid;gap:12px}
.lg-lugar{display:grid;gap:12px;align-items:center;color:#fff;background:linear-gradient(135deg,#3d1650,#6b2a85);border:0}
.lg-lugar .lg-ver{display:grid;grid-template-columns:auto 1fr auto;gap:14px;align-items:center;text-align:left;font:inherit;color:inherit;background:none;border:0;padding:0;cursor:pointer;min-width:0}
.lg-presume{display:inline-flex;align-items:center;gap:6px;font:inherit;font-size:14px;font-weight:700;color:#3d1650;background:#fbf6ee;border:0;border-radius:999px;padding:9px 14px;cursor:pointer}
.lg-presume svg{width:16px;height:16px}.lg-lugar .lg-presume{justify-self:start}.lg-presume:hover{background:#fff}
.lg-fin .lg-presume{margin:12px auto 0;background:#6b2a85;color:#fff;font-size:15px;padding:11px 18px}
.lg-tarjeta{display:block;width:100%;max-width:300px;margin:6px auto 14px;border-radius:18px;box-shadow:0 10px 30px rgba(61,22,80,.25)}
.lg-lugar .lg-pos{font-size:34px;line-height:1;letter-spacing:-.03em;min-width:58px;text-align:center}
.lg-ver small{display:block;font-size:12px;opacity:.78}.lg-ver span{display:block;font-size:15px;font-weight:600;margin-top:2px}
.lg-lugar .lg-i{width:20px;height:20px;opacity:.8}.lg-lugar .lg-ver:hover{filter:brightness(1.1)}.lg-lugar.sube .lg-pos{animation:lgPop .5s ease}
.lg-sem{display:grid;grid-template-columns:repeat(7,1fr);gap:6px}
.lg-dia{display:grid;justify-items:center;gap:3px}
.lg-dia i,.lg-dia .lg-i{width:30px;height:30px;border-radius:50%;display:block}
.lg-dia i{background:color-mix(in srgb,var(--fg) 7%,transparent)}
.lg-dia .lg-i{padding:5px;box-sizing:border-box;background:#C2621F;fill:#fff}
.lg-dia.hoy small{color:var(--fg);font-weight:800}.lg-dia small{font-size:12px;color:var(--fg-2)}
.lg-h{display:flex;justify-content:space-between;align-items:baseline;gap:10px;margin-bottom:10px}.lg-h small{color:var(--fg-2);font-size:12.5px}
.lg-mision{display:grid;grid-template-columns:24px 1fr auto;gap:10px;align-items:center;padding:9px 0;border-top:1px solid var(--line)}
.lg-mision .lg-i{color:#D99B26}.lg-mision.hecha .lg-i{color:#2F7D5B}
.lg-mision span{display:block;font-size:14.5px;margin-bottom:6px}.lg-mision>b{font-size:13.5px;color:#9A6B12;white-space:nowrap}.lg-mision.hecha>b{color:#2F7D5B}
.lg-modos{display:grid;gap:10px}
.lg-modo{display:flex;gap:14px;align-items:center;text-align:left;font:inherit;padding:16px;border-radius:var(--r);border:0;cursor:pointer;color:#fff;box-shadow:0 4px 0 rgba(0,0,0,.18);transition:transform .08s,box-shadow .08s}
.lg-modo:active{transform:translateY(3px);box-shadow:0 1px 0 rgba(0,0,0,.18)}
.lg-modo .lg-i{width:34px;height:34px;padding:8px;border-radius:12px;background:rgba(255,255,255,.16)}
.lg-modo b{display:block;font-size:17px}.lg-modo small{display:block;font-size:13.5px;opacity:.82;margin-top:2px}
.lg-modo.clasica{background:#6B2A85}.lg-modo.relampago{background:#1B1530}.lg-modo.relampago .lg-i{color:#E8C76A}.lg-modo.materia{background:#2F7D5B}
.lg-modo.escalera{background:#1F5E8C}.lg-modo.aguante{background:#B5452B}
.lg-esc{display:flex;gap:4px;align-items:flex-end;height:34px;flex:1}
.lg-esc i{flex:1;border-radius:4px 4px 2px 2px;background:rgba(27,21,48,.1);transition:background .25s,transform .25s}
.lg-esc i.si{background:#2F7D5B}.lg-esc i.no{background:rgba(181,69,43,.35)}.lg-esc i.va{background:rgba(31,94,140,.35)}
.lg-nivel{display:inline-block;font-size:12px;font-weight:700;padding:2px 9px;border-radius:99px;margin-left:6px;vertical-align:1px}
.lg-nivel.n1{background:#E3F1EA;color:#2F7D5B}.lg-nivel.n2{background:#E3EDF6;color:#1F5E8C}.lg-nivel.n3{background:#F6E5E0;color:#B5452B}
.lg-cuenta{font-size:15px;font-weight:700;color:#B5452B;min-width:92px;text-align:right}
.lg-cuenta.record{color:#9A6B00}
.lg-esc-fin{height:56px;width:min(320px,100%);margin:6px auto 14px}
.lg-modo:disabled{opacity:.6}
.lg-tope{text-align:center}
.lg-liga .lg-cab .grande{width:44px;height:44px;padding:10px;border-radius:14px;box-sizing:border-box;background:color-mix(in srgb,var(--pm,var(--morado)) 12%,transparent);color:var(--pm,var(--morado))}
.lg-div{font-size:13px;color:var(--fg-2);margin:0}.lg-div b{color:var(--pm,var(--morado));font-size:21px;letter-spacing:-.01em;display:block}
.lg-cifras{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:12px 0 0}
.lg-cifras div{background:color-mix(in srgb,var(--fg) 5%,transparent);border-radius:12px;padding:9px 11px}
.lg-cifras small{display:block;color:var(--fg-2);font-size:12px}.lg-cifras b{font-size:19px}
.lg-chico{font-size:13.5px;color:var(--fg-2);margin:0}.lg-chico a{color:var(--morado)}
.lg-vacio{padding:12px 0 2px}
.lg-bt{margin-top:12px;width:100%}
.lg-tabs{display:flex;gap:6px;margin:14px 0 0;padding:4px;border-radius:12px;background:color-mix(in srgb,var(--fg) 5%,transparent)}
.lg-tabs button{flex:1;font:inherit;font-size:14px;font-weight:600;padding:9px 8px;border:0;border-radius:9px;background:none;color:var(--fg-2);cursor:pointer}
.lg-tabs button[aria-selected="true"]{background:var(--card);color:var(--fg);box-shadow:0 1px 2px rgba(0,0,0,.08)}
.lg-tabla{list-style:none;margin:10px 0 0;padding:0;display:grid;gap:5px}
.lg-tabla li{display:grid;grid-template-columns:26px 1fr auto;gap:10px;align-items:center;padding:8px 10px;border-radius:10px;background:color-mix(in srgb,var(--fg) 4%,transparent);font-size:15px}
.lg-tabla li.yo{box-shadow:inset 0 0 0 2px var(--pm,var(--morado));font-weight:700}
.lg-tabla li.sube{background:color-mix(in srgb,#2f7d5b 12%,transparent)}.lg-tabla li.baja{background:color-mix(in srgb,#b02a30 9%,transparent)}
.lg-tabla .k{color:var(--fg-2);font-weight:700}.lg-tabla .x{font-weight:700}.lg-tabla .n{min-width:0}.lg-tabla small{display:block;color:var(--fg-2);font-weight:500;font-size:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.lg-leyenda{display:flex;gap:14px;margin-top:8px;font-size:13px;color:var(--fg-2)}
.lg-leyenda span::before{content:"";display:inline-block;width:10px;height:10px;border-radius:3px;margin-right:6px;vertical-align:-1px}
.lg-leyenda .s::before{background:color-mix(in srgb,#2f7d5b 40%,transparent)}.lg-leyenda .b::before{background:color-mix(in srgb,#b02a30 35%,transparent)}
.lg-materia{display:flex;justify-content:space-between;align-items:center;gap:12px;width:100%;text-align:left;font:inherit;color:inherit;padding:11px 0;border:0;border-top:1px solid var(--line);background:none;cursor:pointer}
.lg-materia b{display:block;font-size:15px}.lg-materia small{display:block;font-size:12.5px;color:var(--fg-2);margin-top:2px}
.lg-huellas{display:flex;gap:2px;flex:none}.lg-huellas .lg-i{width:19px;height:19px;fill:color-mix(in srgb,var(--fg) 13%,transparent)}.lg-huellas .lg-i.si{fill:#2F7D5B}
.lg-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
.lg-logro{display:grid;justify-items:center;gap:4px;padding:12px 6px;border-radius:14px;border:1px solid var(--line);background:none;font:inherit;color:var(--fg-2);cursor:pointer;text-align:center}
.lg-logro b{font-size:13px;color:var(--fg);line-height:1.2}.lg-logro small{font-size:11.5px}
.med{display:grid;place-items:center;width:46px;height:46px;border-radius:50%;background:color-mix(in srgb,var(--fg) 8%,transparent)}
.med .lg-i{width:24px;height:24px;fill:color-mix(in srgb,var(--fg) 30%,transparent);color:color-mix(in srgb,var(--fg) 30%,transparent)}
.lg-logro.si .med,.med.si{background:#6B2A85}.lg-logro.si .med .lg-i,.med.si .lg-i{fill:#fff;color:#fff}
.lg-logro.max .med{background:#D99B26}
.lg-pie{padding:0 4px}
.lg-salir{font:inherit;font-size:13.5px;color:var(--fg-2);background:none;border:0;padding:0;margin:4px 14px 0 0;text-decoration:underline;cursor:pointer}
.lg-form{display:grid;gap:10px;margin-top:12px}.lg-form label{font-size:14px;color:var(--fg-2)}
.lg-form input{font:inherit;font-size:16px;padding:12px 14px;border-radius:12px;border:1px solid var(--line);background:var(--bg);color:var(--fg);width:100%;box-sizing:border-box}
.lg-dos{display:grid;grid-template-columns:1.6fr 1fr;gap:10px}
.lg-err{color:#b02a30;font-size:14.5px;margin:8px 0 0}
.lg-en-app{display:grid;gap:12px}.lg-en-app>*{min-width:0}.lg-en-app:has(.lg-ronda) .lg-titulo,.lg-en-app:has(.lg-ronda) .lg-plegable,.lg-en-app:has(.lg-ronda) .lg-solo{display:none}.lg-en-app .lg-app{display:block}
.lg-titulo{font-size:26px;font-weight:800;letter-spacing:-.02em;margin:4px 0 0;line-height:1.15}.lg-titulo small{display:block;font-size:14px;font-weight:500;color:var(--fg-2);letter-spacing:0;margin-top:2px}
.lg-plegable summary{cursor:pointer;font-weight:700;font-size:15px}.lg-plegable ul{margin:10px 0 0;padding-left:18px}.lg-plegable li{font-size:14px;margin:6px 0;color:var(--fg-2)}
.lg-solo{padding:10px 14px;border-radius:14px;background:color-mix(in srgb,#1E5BB8 9%,var(--card))}.lg-solo a{color:var(--morado);font-weight:700}
.lg-gente{list-style:none;margin:10px 0 0;padding:0;display:grid;gap:6px}
.lg-gente li{display:flex;align-items:center;gap:10px;padding:8px 10px;border-radius:12px;background:color-mix(in srgb,var(--fg) 4%,transparent)}
.lg-gente li.yo{box-shadow:inset 0 0 0 2px var(--pm,var(--morado))}
.lg-gente .lobo{width:46px;height:46px;flex:none}
.lg-mana{grid-column:1/-1;margin:0}.lg-mana .k{flex:none;width:26px;font-size:13px;font-weight:750;color:var(--fg-2)}.lg-mana .x{flex:none;font-size:13.5px;font-weight:700;color:var(--fg)}.lg-mana .lobo{width:40px;height:40px}.lg-mana li{padding:6px 12px}
.lg-antes{grid-column:1/-1;margin:4px 0 0!important}.lg-vercom{grid-column:1/-1;justify-self:center;padding:6px 10px;font-size:14px;font-weight:700;color:var(--morado)}
.lg-rival{display:flex;align-items:center;gap:10px;margin:0 0 14px;padding:8px 12px;border-radius:14px;background:color-mix(in srgb,var(--fg) 4%,transparent);font-size:13.5px;font-weight:650}.lg-rival>div{flex:1;min-width:0;display:grid;gap:5px}.lg-rival .lobo{width:36px;height:36px;flex:none}
.lg-quien{flex:1;min-width:0}.lg-quien b{display:block;font-size:15px}.lg-quien small{display:block;font-size:12.5px;color:var(--fg-2);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.lg-reac{display:flex;gap:4px;flex:none}.lg-com .lg-gente .lg-retar{min-height:38px;padding:0 14px}@media(max-width:560px){.lg-com .lg-gente li{flex-wrap:wrap}.lg-com .lg-reac{flex-basis:100%;padding-left:56px;gap:8px}}
.lg-reac button{width:38px;height:38px;border-radius:50%;border:1px solid var(--line);background:var(--card);font-size:18px;cursor:pointer;line-height:1}
.lg-reac button:disabled{opacity:.35;cursor:default}.lg-reac button.si{opacity:1;border-color:var(--pm,var(--morado));background:color-mix(in srgb,var(--pm,var(--morado)) 12%,var(--card))}
.lg-aretar .lobo{width:120px;height:120px;margin:0 auto}.lg-envi{font-size:13px;font-weight:600;color:var(--fg-2);padding:8px 4px;white-space:nowrap}.lg-animo h2{margin:0 0 8px;font-size:18px}.lg-animo li.nuevo{background:color-mix(in srgb,#E8A23A 14%,var(--card))}.lg-avcom{display:flex;align-items:center;justify-content:space-between;gap:12px}.lg-avcom b{display:block;font-size:15px}.lg-avcom small{display:block;font-size:13px;color:var(--fg-2);margin-top:2px}.lg-avcom button{flex:none}.lg-chip small{font-size:12.5px}
.lg-tuyo{margin-top:14px}
.lg-reto{padding:12px 14px;border-radius:14px;background:color-mix(in srgb,var(--morado) 7%,var(--card));margin-top:10px}.lg-reto>b{display:block;font-size:15px}
.lg-reto .lg-bt{display:flex;width:100%;margin-top:10px}.lg-reto .lg-salir{margin-top:10px}
.lg-retol{list-style:none;margin:10px 0 0;padding:0;display:grid;gap:2px}.lg-retol li{display:flex;align-items:center;gap:10px;padding:8px 0;border-top:1px solid var(--line)}
.lg-retol li .lg-i{flex:none;width:22px;height:22px;color:var(--fg-2)}.lg-retol li.ganaste .lg-i{color:#C98A12}.lg-retol li.perdiste .lg-i{color:var(--morado)}
.lg-retar{display:inline-flex;align-items:center;gap:4px;flex:none;font:inherit;font-size:13px;font-weight:700;color:var(--morado);background:color-mix(in srgb,var(--morado) 9%,transparent);border:0;border-radius:99px;padding:6px 10px;cursor:pointer}
.lg-tabla li:has(.lg-retar){grid-template-columns:26px 1fr auto auto}
.lg-retar .lg-i{width:14px;height:14px}.lg-retar:disabled{opacity:.5}
.lg-retob{color:inherit;text-decoration:none}.lg-retob b{margin-left:auto;color:var(--morado)}
.lg-retoinfo{margin:8px 0 0;font-size:13.5px;font-weight:600;color:var(--morado);text-align:center}
.lg-bt.acento{background:var(--morado,#6B2A85);color:#fff;border-color:transparent;box-shadow:0 8px 20px -10px rgba(107,42,133,.6)}.lg-bt.acento:hover{background:#5a2270}
.lg-renov h2{font-size:18px;margin:0 0 6px}.lg-renov input:not([type=checkbox]){display:block;width:100%;font:inherit;padding:13px;border-radius:14px;border:1.5px solid var(--line-2);background:var(--card);color:var(--fg);margin-top:10px}
.lg-term{display:flex;gap:8px;align-items:center;font-size:14px;margin:12px 0 4px}.lg-renov .lg-bt{width:100%;margin-top:10px;display:flex;align-items:center;justify-content:center;text-align:center}.lg-renov .btn.acento{background:#6B2A85;border-color:#6B2A85;color:#fff}
.lg-ronda{background:var(--card);border:1px solid var(--line);border-radius:var(--r);padding:12px 16px 18px}
.lg-rcab{display:flex;align-items:center;gap:10px;margin-bottom:14px}
.lg-rcab .lg-cerrar{position:static;width:32px;height:32px;margin-left:-6px}
.lg-rcab .lg-barra{flex:1;height:12px}.lg-rcab .lg-barra.tiempo i{background:#D99B26;transition:width .1s linear}
.lg-reloj{font-variant-numeric:tabular-nums;font-size:15px;min-width:22px;text-align:right}.lg-reloj.poco{color:#b02a30}
.lg-combo{font-size:12.5px;font-weight:700;color:var(--fg-2);white-space:nowrap}
.lg-combo.on{color:#fff;background:#C2621F;padding:3px 8px;border-radius:99px}
.lg-combo.pop{animation:lgPop .35s ease}
.lg-xpr{font-size:14px;color:var(--pm,var(--morado));white-space:nowrap;font-variant-numeric:tabular-nums}
.lg-q.entra{animation:lgEntra .22s ease}
.lg-q .lg-sec{font-size:13px;color:var(--fg-2);margin:0 0 6px}
.lg-q .lg-enun{font-size:18.5px;line-height:1.45;margin:0 0 14px}
.lg-ops{display:grid;gap:9px}
.lg-ops button{position:relative;font:inherit;text-align:left;padding:13px 14px;border-radius:14px;border:1.5px solid var(--line);border-bottom-width:3.5px;background:var(--bg);color:var(--fg);cursor:pointer;display:grid;grid-template-columns:24px 1fr;gap:8px;font-size:16px;transition:transform .06s}
.lg-ops button:active:not(:disabled){transform:translateY(2px);border-bottom-width:1.5px}
.lg-ops button b{color:var(--fg-2)}
.lg-ops button.lg-ok{border-color:#2f7d5b;background:color-mix(in srgb,#2f7d5b 14%,var(--bg));animation:lgPop .3s ease}
.lg-ops button.lg-mal{border-color:#b02a30;background:color-mix(in srgb,#b02a30 10%,var(--bg));animation:lgNo .35s ease}
.lg-ops button:disabled{cursor:default}
.lg-ops button{touch-action:manipulation;-webkit-tap-highlight-color:transparent}
.lg-ops button.lg-elegida{border-color:var(--morado,#6b2a85);background:color-mix(in srgb,#6b2a85 8%,var(--bg))}
.lg-ops button.lg-elegida::after{content:"";position:absolute;right:14px;top:50%;width:16px;height:16px;margin-top:-8px;border-radius:50%;border:2px solid color-mix(in srgb,#6b2a85 25%,transparent);border-top-color:#6b2a85;animation:lgGira .7s linear infinite}
.lg-ops button.lg-ok::after,.lg-ops button.lg-mal::after{display:none}
.lg-ops button.lg-tiembla{animation:lgTiembla .34s ease}.lg-ops button.lg-brinca{animation:lgBrinca .38s cubic-bezier(.3,1.6,.5,1)}
@keyframes lgTiembla{0%,100%{transform:translateX(0)}20%{transform:translateX(-7px)}40%{transform:translateX(6px)}60%{transform:translateX(-4px)}80%{transform:translateX(2px)}}
@keyframes lgBrinca{0%{transform:scale(1)}45%{transform:scale(1.04)}100%{transform:scale(1)}}
.lg-fb{animation:lgFbEntra .22s ease-out}@keyframes lgFbEntra{from{transform:translateY(10px);opacity:0}to{transform:none;opacity:1}}
@keyframes lgGira{to{transform:rotate(360deg)}}
.lg-flota{position:absolute;right:14px;top:8px;font-weight:800;color:#2F7D5B;animation:lgSube .9s ease forwards;pointer-events:none}
.lg-fb{margin-top:12px;display:flex;gap:12px;align-items:center;padding:10px 12px;border-radius:14px}
.lg-fb.si{background:color-mix(in srgb,#2f7d5b 12%,transparent)}.lg-fb.no{background:color-mix(in srgb,#b02a30 8%,transparent)}
.lg-fb .lobo{width:54px;height:54px;flex:none}
.lg-fb p{margin:0;font-size:15.5px}
.lg-xp{font-weight:800;color:var(--pm,var(--morado))}
.lg-fin{background:var(--card);border:1px solid var(--line);border-radius:var(--r);padding:20px 16px;text-align:center}
.lg-fin .lobo{display:block;margin:0 auto;width:120px;height:120px;animation:lgPop .5s ease}
.lg-fin h2{margin:6px 0 0;font-size:22px;letter-spacing:-.02em}
.lg-total{font-size:34px;font-weight:800;color:var(--pm,var(--morado));margin:4px 0 12px;font-variant-numeric:tabular-nums}
.lg-desglose{list-style:none;margin:0 0 12px;padding:0;text-align:left;display:grid;gap:4px}
.lg-desglose li{display:flex;justify-content:space-between;gap:10px;font-size:14.5px;padding:6px 0;border-top:1px solid var(--line)}
.lg-premio{display:flex;gap:10px;align-items:center;text-align:left;padding:10px 12px;border-radius:14px;margin-top:8px;font-size:15px;font-weight:600;animation:lgEntra .4s ease both}
.lg-premio.fuego{background:color-mix(in srgb,#C2621F 12%,transparent)}.lg-premio.fuego .lg-i{color:#C2621F}
.lg-premio.morado{background:color-mix(in srgb,#6B2A85 11%,transparent)}.lg-premio.morado .lg-i{color:#6B2A85}
.lg-premio.oro{background:color-mix(in srgb,#D99B26 15%,transparent)}.lg-premio.oro .lg-i{color:#9A6B12}
.lg-avisos{position:fixed;left:50%;bottom:calc(16px + env(safe-area-inset-bottom));transform:translateX(-50%);z-index:1001;display:grid;gap:8px;width:min(92vw,420px);pointer-events:none}
.lg-aviso{display:flex;gap:12px;align-items:center;padding:12px 14px;border-radius:16px;background:#1B1530;color:#fff;box-shadow:0 10px 30px rgba(0,0,0,.25);animation:lgEntra .3s ease;transition:opacity .4s,transform .4s}
.lg-aviso.fuera{opacity:0;transform:translateY(8px)}
.lg-aviso .lg-i{width:26px;height:26px;color:#E8C76A;fill:#E8C76A}.lg-aviso.fuego .lg-i{fill:#F0965A}.lg-aviso.mal{background:#7a1f24}
.lg-aviso b{display:block;font-size:15px}.lg-aviso span{display:block;font-size:13px;opacity:.82}
.lg-confeti{position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:1002}
.lg-fondo{position:fixed;inset:0;z-index:1000;background:rgba(20,17,20,.45);display:flex;align-items:flex-end;justify-content:center}
.lg-hoja{position:relative;width:min(100%,520px);max-height:86vh;overflow:auto;background:var(--card);color:var(--fg);border-radius:22px 22px 0 0;padding:22px 18px calc(22px + env(safe-area-inset-bottom));animation:lgHoja .25s ease}
@media(min-width:700px){.lg-fondo{align-items:center}.lg-hoja{border-radius:22px}}
.lg-detalle{display:grid;gap:8px;justify-items:center;text-align:center}.lg-detalle .lg-materia{text-align:left}
.lg-detalle h2{margin:4px 0 0;font-size:20px}.lg-detalle p{margin:0;color:var(--fg-2)}.lg-detalle .med{width:64px;height:64px}.lg-detalle .lg-barra{width:100%}
.lg-puntos{display:flex;gap:5px}.lg-puntos i{width:10px;height:10px;border-radius:50%;background:color-mix(in srgb,var(--fg) 12%,transparent)}.lg-puntos i.si{background:#6B2A85}
@keyframes lgPop{0%{transform:scale(1)}40%{transform:scale(1.06)}100%{transform:scale(1)}}
@keyframes lgNo{0%,100%{transform:translateX(0)}25%{transform:translateX(-6px)}75%{transform:translateX(6px)}}
@keyframes lgEntra{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}
@keyframes lgSube{from{opacity:1;transform:translateY(0)}to{opacity:0;transform:translateY(-26px)}}
@keyframes lgHoja{from{transform:translateY(30px);opacity:0}to{transform:none;opacity:1}}
@media(prefers-reduced-motion:reduce){.lg-panel *,.lg-ronda *,.lg-fin *,.lg-aviso,.lg-hoja{animation:none!important;transition:none!important}}
`;

// Cliente de la liga (sin dependencias). Todo lo que escribe la gente entra con textContent.
const JS = `(()=>{
const D=window.LG,$=s=>document.querySelector(s);
const api=(r,b)=>fetch('/api/liga/'+r,{method:'POST',headers:{'content-type':'application/json'},credentials:'same-origin',body:JSON.stringify(Object.assign({app:D.app},b||{}))}).then(async x=>{const j=await x.json().catch(()=>({}));if(x.status===401&&!/fresco=/.test(location.search)){try{navigator.serviceWorker&&navigator.serviceWorker.controller&&navigator.serviceWorker.controller.postMessage('olvidar')}catch(z){}location.replace(location.pathname+'?fresco='+Date.now());return new Promise(()=>{})}
 if(!x.ok){const e=new Error(j.error||'Algo falló. Intenta de nuevo.');e.status=x.status;throw e}return j});
const el=(t,c,txt)=>{const e=document.createElement(t);if(c)e.className=c;if(txt!=null)e.textContent=txt;return e};
const P={escalera:'<path d="M3 21v-4.5h4.5V12H12V7.5h4.5V3H21v18z"/>',llama:'<path d="M12 2c.9 3.6 6 5.7 6 12a6 6 0 0 1-12 0c0-2.9 1.6-4.9 3-6 0 1.9.8 3.1 2 3.4C10.6 8.6 10.3 5 12 2z"/>',huella:'<ellipse cx="12" cy="16.2" rx="5.2" ry="4.3"/><circle cx="5.6" cy="10.4" r="2.3"/><circle cx="9.6" cy="6.4" r="2.3"/><circle cx="14.4" cy="6.4" r="2.3"/><circle cx="18.4" cy="10.4" r="2.3"/>',
escudo:'<path d="M12 2.2l8 3v6.1c0 5-3.4 9.3-8 10.9-4.6-1.6-8-5.9-8-10.9V5.2z"/>',
rayo:'<path d="M13.5 2L4.5 13.5h6.2L9.8 22l9.4-12h-6.4z"/>',
diana:'<circle cx="12" cy="12" r="9.5" fill="none" stroke="currentColor" stroke-width="2.2"/><circle cx="12" cy="12" r="5.2" fill="none" stroke="currentColor" stroke-width="2.2"/><circle cx="12" cy="12" r="1.9"/>',
play:'<path d="M7 4.5v15l12.5-7.5z"/>',estrella:'<path d="M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3l-5.9 3.3 1.3-6.6-4.9-4.6 6.6-.8z"/>',
reloj:'<circle cx="12" cy="13" r="8.5" fill="none" stroke="currentColor" stroke-width="2.2"/><path d="M11 8h2v5.4l3.4 2-1 1.7-4.4-2.6zM9 1.5h6v2H9z"/>',
flecha:'<path d="M12 3l8 8h-5v10H9V11H4z"/>',compartir:'<path d="M12 3l5 5h-3.5v7h-3V8H7zM4 13h3v5h10v-5h3v8H4z"/>',libro:'<path d="M3 5.5C5.8 4.2 8.9 4.2 11 5.7v14c-2.1-1.5-5.2-1.5-8-.2zM21 5.5c-2.8-1.3-5.9-1.3-8 .2v14c2.1-1.5 5.2-1.5 8-.2z"/>',
luna:'<path d="M15.5 3.2A9 9 0 1020.8 15 7.2 7.2 0 0115.5 3.2z"/>',corona:'<path d="M3 7.5l4.5 4 4.5-7 4.5 7 4.5-4-2 11H5zM5 20h14v2H5z"/>',
sonido:'<path d="M4 9h4l5-4.5v15L8 15H4z"/><path d="M16 8.5a4.5 4.5 0 010 7M18.5 6a8 8 0 010 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
mudo:'<path d="M4 9h4l5-4.5v15L8 15H4z"/><path d="M16.5 9.5l5 5M21.5 9.5l-5 5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
x:'<path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>',
ok:'<path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>'};
const ico=(n,c)=>{const s=document.createElementNS('http://www.w3.org/2000/svg','svg');s.setAttribute('viewBox','0 0 24 24');s.setAttribute('aria-hidden','true');s.setAttribute('class','lg-i '+(c||''));s.innerHTML=P[n];return s};
const ICO_LOGRO={racha:'huella',rondas:'play',perfectas:'estrella',combo:'rayo',relampago:'reloj',aguante:'llama',nivel:'flecha',dominio:'libro',division:'luna',primero:'corona'};
const loboDe=(d,animo,titulo)=>{const t=el('div');t.innerHTML=LOBO.loboSVG(Object.assign({},d,{animo,titulo,ansioso:true}));return t.firstChild};
const img=(animo,mentor)=>{if(!mentor&&E&&E.lobo&&E.lobo.d)return loboDe(E.lobo.d,animo,'Tu lobito');const i=el('img','lobo');i.src=(mentor||!E||!E.lobo.img?D.wolf:E.lobo.img)+animo+'.webp';i.width=256;i.height=256;i.alt=mentor?'Vorka Wolf':'Tu lobito';i.onerror=()=>{if(!mentor){i.onerror=null;i.src=D.wolf+animo+'.webp'}};return i};
const quieto=matchMedia('(prefers-reduced-motion: reduce)').matches;
// ---------- sonido (se arma con el navegador, sin archivos) ----------
let AC=null,son=localStorage.getItem('lg-son')!=='0';
const tono=(f,t,dur,tipo,v)=>{if(!son)return;try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();const o=AC.createOscillator(),g=AC.createGain(),t0=AC.currentTime+t;o.type=tipo||'sine';o.frequency.value=f;g.gain.setValueAtTime(0.0001,t0);g.gain.linearRampToValueAtTime(v||0.07,t0+0.012);g.gain.exponentialRampToValueAtTime(0.0001,t0+dur);o.connect(g);g.connect(AC.destination);o.start(t0);o.stop(t0+dur+0.03)}catch(e){}};
const S={bien:()=>{tono(587,0,0.12);tono(880,0.08,0.2)},mal:()=>tono(185,0,0.25,'triangle',0.07),combo:n=>[523,659,784,988,1175].slice(0,Math.min(5,n)).forEach((f,k)=>tono(f,k*0.055,0.14,'triangle',0.06)),
premio:()=>[523,659,784,1047,1319].forEach((f,k)=>tono(f,k*0.09,0.22,'triangle',0.07)),tic:()=>tono(1250,0,0.03,'square',0.015),fin:()=>[392,523,659,784].forEach((f,k)=>tono(f,k*0.11,0.25,'sine',0.07))};
const vibra=p=>{try{if(navigator.vibrate)navigator.vibrate(p)}catch(e){}};
// ---------- confeti ----------
function confeti(){if(quieto)return;const c=el('canvas','lg-confeti');document.body.append(c);const r=devicePixelRatio||1,W=c.width=innerWidth*r,H=c.height=innerHeight*r,x=c.getContext('2d');const col=['#6B2A85','#2F7D5B','#D99B26','#1E5BB8','#C9A8DA'];
const Q=Array.from({length:120},()=>({x:W/2+(Math.random()-0.5)*W*0.4,y:H*0.32,vx:(Math.random()-0.5)*15*r,vy:(-Math.random()*13-5)*r,s:(5+Math.random()*5)*r,c:col[Math.floor(Math.random()*col.length)],a:Math.random()*6,va:(Math.random()-0.5)*0.4}));
let t=0;const paso=()=>{t++;x.clearRect(0,0,W,H);Q.forEach(p=>{p.vy+=0.42*r;p.x+=p.vx;p.y+=p.vy;p.vx*=0.985;p.a+=p.va;x.save();x.translate(p.x,p.y);x.rotate(p.a);x.globalAlpha=Math.max(0,1-t/130);x.fillStyle=p.c;x.fillRect(-p.s/2,-p.s/3,p.s,p.s*0.6);x.restore()});if(t<130)requestAnimationFrame(paso);else c.remove()};paso()}
const contar=(n,de,a,ms)=>{if(quieto||de===a){n.textContent=a;return}const t0=performance.now(),d=ms||700;const f=t=>{const k=Math.min(1,(t-t0)/d);n.textContent=Math.round(de+(a-de)*(1-Math.pow(1-k,3)));if(k<1)requestAnimationFrame(f)};requestAnimationFrame(f)};
// ---------- avisos flotantes ----------
const pila=el('div','lg-avisos');pila.setAttribute('aria-live','polite');document.body.append(pila);
function aviso(icono,titulo,texto,clase){const a=el('div','lg-aviso '+(clase||''));a.append(ico(icono));const t=el('div');t.append(el('b','',titulo));if(texto)t.append(el('span','',texto));a.append(t);while(pila.children.length>=2)pila.firstChild.remove();pila.append(a);setTimeout(()=>a.classList.add('fuera'),2900);setTimeout(()=>a.remove(),3400)}
function avisarPremios(p){if(!p)return;(p.misiones||[]).forEach(m=>{aviso('diana','Misión cumplida','+'+m.premio+' XP · '+m.t,'oro');S.premio();vibra([30,40,30])});
if(p.racha){aviso('huella','Racha de '+p.racha.racha+(p.racha.racha===1?' día':' días'),p.racha.usados?'Un escudo cuidó tu racha.':p.racha.gano?'Ganaste un escudo.':'Hoy ya cuenta.','fuego');S.premio()}
if(p.nivel){aviso('flecha','Subiste a nivel '+p.nivel.ahora,'Sigue así.','morado');S.premio();confeti()}
(p.logros||[]).forEach(l=>{aviso(ICO_LOGRO[l.id]||'estrella','Logro: '+l.n,l.texto,'morado');S.premio();confeti()})}
const faltan=c=>{const ms=c-Date.now(),d=Math.floor(ms/864e5),h=Math.floor(ms%864e5/36e5);return d>0?d+' d '+h+' h':Math.max(h,0)+' h'};
const hora=ms=>new Date(ms).toLocaleTimeString('es-MX',{hour:'numeric',minute:'2-digit',timeZone:'America/Mexico_City'});
const caja=$('#lg-app');let E=null,vista='grupo';
const KF='lg_foto_'+D.app+'_'+D.vista,foto=()=>{try{sessionStorage.setItem(KF,caja.innerHTML)}catch(e){}};
const pinta=(...n)=>{caja.textContent='';caja.inert=false;caja.classList.remove('lg-previa');n.forEach(x=>caja.append(x))};
const subir=()=>{const y=caja.getBoundingClientRect().top+scrollY-84;if(Math.abs(scrollY-y)>40)window.scrollTo({top:y,behavior:quieto?'auto':'smooth'})};
const barra=(va,de,clase)=>{const b=el('div','lg-barra '+(clase||''));const i=el('i');i.style.width=Math.min(100,de?va/de*100:0)+'%';b.append(i);return b};
const tabla=(filas,ex)=>{const ol=el('ol','lg-tabla');filas.forEach(f=>{const li=el('li',(f.yo?'yo ':'')+(f.zona||''));li.append(el('span','k',String(f.k)));const n=el('span','n');n.append(el('span','nm',f.n));const sub=[ex?f.ex:f.div,f.lv?'Nivel '+f.lv:'',f.t].filter(Boolean).join(' · ');if(sub)n.append(el('small','',sub));li.append(n,el('span','x',f.xp+' XP'));ol.append(li)});return ol};
// Cara de otra persona: su lobito tal como lo vistió
const caraDe=f=>{let i;if(f.d){i=loboDe(f.d,'feliz','');i.removeAttribute('role');i.setAttribute('aria-hidden','true')}else{i=el('img','lobo');i.src=f.img;i.alt='';i.width=46;i.height=46;i.loading='lazy'}return i};
const filasGente=g=>{const ul=el('ol','lg-gente lg-mana');g.forEach(f=>{const li=el('li',f.yo?'yo':''),t=el('div','lg-quien');t.append(el('b','',f.yo?'Tú':f.n),el('small','',[f.ex,f.cuando].filter(Boolean).join(' · ')));li.append(el('span','k',f.k+'.º'),caraDe(f),t,el('span','x',f.xp+' XP'));ul.append(li)});return ul};
// Datos de la última visita en esta pestaña: se pinta con ellos al instante (ya responde a los toques) y luego llega lo fresco
const KD='lg_datos_'+D.app+'_'+D.vista,datosPrevios=()=>{try{return JSON.parse(sessionStorage.getItem(KD)||'null')}catch(e){return null}},guardaDatos=j=>{try{sessionStorage.setItem(KD,JSON.stringify(j))}catch(e){}};
let primera=true;const conPrevios=(pintar)=>{const p=primera&&!location.search&&datosPrevios();primera=false;if(p){try{pintar(p)}catch(e){}}return p};
function comunidad(){const p=conPrevios(pintaCom);api('comunidad').then(C=>{guardaDatos(C);if(!p||JSON.stringify(p)!==JSON.stringify(C)){const y=scrollY;pintaCom(C);if(p)window.scrollTo(0,y)}foto()}).catch(x=>{if(!p)pinta(el('p','lg-err',x.message))})}
function pintaCom(C){const c=el('div','lg-panel lg-com');
const rz=cajaRetos(C.retos),hayRetos=C.retos.paraMi.length>0;if(hayRetos)c.append(rz);
const AN=C.animo||[];if(AN.length){const z=el('div','lg-caja lg-animo');z.append(el('h2','','Te mandaron ánimo'));const u=el('ul','lg-gente');AN.forEach(f=>{const li=el('li',f.nuevo?'nuevo':''),t=el('div','lg-quien');t.append(el('b','',f.n+' te mandó '+C.reacciones[f.tipo]),el('small','',(f.cuando.charAt(0).toUpperCase()+f.cuando.slice(1))+(f.nuevo?' · nuevo':'')));li.append(caraDe(f),t);
if(f.puede){const b=el('button','lg-retar','Regresar '+C.reacciones[f.tipo]);b.type='button';b.onclick=()=>{b.disabled=true;animar(C,f,f.tipo).then(()=>pintaCom(C)).catch(()=>{b.disabled=false})};li.append(b)}u.append(li)});z.append(u);c.append(z)}
const hz=el('div','lg-caja lg-hoy');const hh=el('div','lg-h');hh.append(el('h2','','La manada esta semana'));hz.append(hh);
hz.append(el('p','lg-chico','Estudiantes de todos los simuladores. Mándales ánimo o rétalos a 10 preguntas.'));
const CG=C.gente||C.hoy;if(!CG.some(f=>f.yo)){const b=el('a','btn acento lg-bt','Juega una ronda y aparece aquí');b.href=D.ruta+'/liga/';hz.append(b)}
const ul=el('ul','lg-gente');CG.forEach(f=>{const li=el('li',f.yo?'yo':'');const i=caraDe(f);const t=el('div','lg-quien');t.append(el('b','',f.n+(f.yo?' (tú)':'')),el('small','',[f.cuando?f.cuando.charAt(0).toUpperCase()+f.cuando.slice(1):'','nivel '+f.lv].filter(Boolean).join(' · ')));li.append(i,t);
if(!f.yo){const rs=el('div','lg-reac'),listo=k=>{rs.textContent='';rs.append(el('span','lg-envi',C.reacciones[k]+' Enviado hoy'))};
if(f.reaccion)listo(f.reaccion);else Object.entries(C.reacciones).forEach(([k,e])=>{const b=el('button','',e);b.type='button';b.setAttribute('aria-label','Mandar '+e+' a '+f.n);b.onclick=()=>{[...rs.children].forEach(x=>x.disabled=true);b.classList.add('si');animar(C,f,k).then(()=>listo(k)).catch(()=>[...rs.children].forEach(y=>{y.disabled=false;y.classList.remove('si')}))};rs.append(b)});
const rb=el('button','lg-retar');rb.type='button';rb.append(ico('rayo'),'Retar');rb.setAttribute('aria-label','Retar a '+f.n);rb.onclick=()=>retar(f);li.append(rb,rs)}
ul.append(li)});hz.append(ul);c.append(hz);
const av=avisosCom(C);if(av)c.append(av);
if(!hayRetos){c.append(rz);plegar(rz,'Retos 1 a 1',C.retos.ganados?(C.retos.ganados===1?'Has ganado 1':'Has ganado '+C.retos.ganados):'Reta a alguien de la lista')}pinta(c)}
// Mandar ánimo: se confirma aquí y a la otra persona le sale en su Comunidad (y al celular, si lo activó)
function animar(C,f,k){return api('reaccion',{para:f.id,tipo:k}).then(()=>{(C.gente||[]).concat(C.animo||[]).forEach(x=>{if(x.id===f.id){x.reaccion=k;x.puede=false}});guardaDatos(C);S.bien();vibra(20);aviso('ok','Le mandaste '+C.reacciones[k]+' a '+f.n,'Le sale en cuanto abra su simulador.')}).catch(x=>{aviso('x','No se mandó',x.message,'mal');throw x})}
// Antes de retar se explica: tocar «Retar» ya no te mete de golpe a 10 preguntas
function retar(f){pila.textContent='';const c=el('div','lg-detalle lg-aretar');c.append(caraDe(f),el('h2','','Retar a '+f.n),el('p','','Tú contestas primero 10 preguntas. Después '+f.n+' tiene 48 horas para superarte.'),el('p','lg-chico','Gana quien acierta más. Si empatan, quien terminó más rápido.'));const b=el('button','btn acento lg-bt','Empezar el reto');b.type='button';c.append(b);const cerrar=hoja(c);
b.onclick=()=>{b.disabled=true;api('retar',{para:f.id}).then(r=>{cerrar();ronda(r,null,{rival:f.n,sala:'todas las materias'})}).catch(x=>{b.disabled=false;aviso('x','No se mandó el reto',x.message,'mal')})}}
// Avisos de Comunidad al celular: aparte de los de racha, solo si los pide
const sinPush=()=>!('serviceWorker' in navigator)||!('PushManager' in window)||!('Notification' in window),apiSim=(r,b)=>fetch('/api/'+D.app+'/'+r,{method:b?'POST':'GET',credentials:'same-origin',headers:{'content-type':'application/json'},body:b?JSON.stringify(b):undefined}).then(async x=>{const j=await x.json().catch(()=>({}));if(!x.ok)throw new Error(j.error||'No se pudo. Intenta de nuevo.');return j});
async function activarCom(){if(await Notification.requestPermission()!=='granted')throw new Error('Permite las notificaciones de vorka.mx en tu navegador.');
 await navigator.serviceWorker.register(D.ruta+'/sw.js',{scope:D.ruta+'/'});const reg=await navigator.serviceWorker.ready,A=await apiSim('avisos');let s=await reg.pushManager.getSubscription();
 if(!s||!A.suscripciones){const p='='.repeat((4-A.pub.length%4)%4),q=Uint8Array.from(atob((A.pub+p).replace(/-/g,'+').replace(/_/g,'/')),z=>z.charCodeAt(0));s=s||await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:q});await apiSim('push',s.toJSON())}
 await apiSim('avisos',{comunidad:true})}
function avisosCom(C){const z=el('div','lg-caja lg-avcom'),ios=/iPhone|iPad/.test(navigator.userAgent)&&!matchMedia('(display-mode: standalone)').matches;const t=el('div');z.append(t);
 if(C.avisos){t.append(el('b','','Avisos activados'),el('small','','Te avisamos al celular cuando te reten o te manden ánimo.'));const q=el('button','lg-salir','Desactivar');q.type='button';q.onclick=()=>{q.disabled=true;apiSim('avisos',{comunidad:false}).then(()=>{C.avisos=false;guardaDatos(C);pintaCom(C)}).catch(x=>{q.disabled=false;aviso('x','No se pudo',x.message,'mal')})};z.append(q);return z}
 if(sinPush()&&!ios)return null;t.append(el('b','','Entérate cuando te reten'));
 if(ios){t.append(el('small','','En iPhone, toca Compartir y luego Agregar a pantalla de inicio. Ábrelo desde ahí y activa los avisos.'));return z}
 t.append(el('small','','Te avisamos al celular por un reto o por ánimo. Nunca de noche.'));const b=el('button','lg-retar','Avisarme');b.type='button';
 b.onclick=()=>{b.disabled=true;b.textContent='Activando…';Promise.race([activarCom(),new Promise((_,no)=>setTimeout(()=>no(new Error('Tu navegador no respondió. Intenta de nuevo.')),20000))]).then(()=>{C.avisos=true;guardaDatos(C);pintaCom(C)}).catch(x=>{b.disabled=false;b.textContent='Avisarme';aviso('x','No se activaron',x.message,'mal')})};z.append(b);return z}
// Punto en la pestaña Comunidad cuando hay algo sin ver
function punto(n){const a=$('.sim-tabs a[href$="/liga/comunidad/"]');if(!a)return;let p=a.querySelector('.sim-tab-p');if(!n){if(p)p.remove();return}if(!p){p=el('i','sim-tab-p');a.append(p)}p.textContent=n>9?'9+':String(n);p.setAttribute('aria-label',n+' sin ver')}
function cajaRetos(R){const z=el('div','lg-caja lg-retos');const h=el('div','lg-h');h.append(el('h2','','Retos 1 a 1'),el('small','',R.ganados?(R.ganados===1?'Has ganado 1':'Has ganado '+R.ganados):'10 preguntas por reto'));z.append(h);
R.paraMi.forEach(x=>{const t=el('div','lg-reto nuevo');t.append(el('b','',x.rival+' ('+x.rivalEx+') te retó'));
 t.append(el('p','lg-chico','Sacó '+x.suyo+' de '+x.de+'. '+(x.rivalEx===x.miEx?'Te tocan las mismas preguntas.':'Tú contestas preguntas de '+x.sala+' de tu simulador '+x.miEx+'.')+' Vence en '+faltan(x.vence)+'.'));
 if(x.app!==D.app){t.append(el('p','lg-chico','Ábrelo desde tu simulador '+x.miEx+'.'));z.append(t);return}
 const si=el('button','btn acento lg-bt','Aceptar el reto');si.type='button';const no=el('button','lg-salir','Ahora no');no.type='button';
 si.onclick=()=>{si.disabled=no.disabled=true;api('reto',{reto:x.id,accion:'jugar'}).then(r=>ronda(r,null,{rival:x.rival,sala:x.sala,suyo:x.suyo})).catch(e=>{si.disabled=no.disabled=false;aviso('x','No se pudo abrir el reto',e.message,'mal')})};
 no.onclick=()=>{si.disabled=no.disabled=true;api('reto',{reto:x.id,accion:'rechazar'}).then(()=>t.remove()).catch(e=>{si.disabled=no.disabled=false;aviso('x','No se pudo',e.message,'mal')})};
 t.append(si,no);z.append(t)});
if(R.recientes.length){const ol=el('ul','lg-retol');R.recientes.forEach(x=>{const li=el('li',x.resultado||x.estado);const t=el('div','lg-quien');
 const marca=x.mio!=null&&x.suyo!=null?' · '+x.mio+' a '+x.suyo:'';
 const txt=x.estado==='terminado'?(x.resultado==='ganaste'?'Le ganaste a ':x.resultado==='perdiste'?'Te ganó ':'Empate con ')+x.rival+marca
  :x.estado==='pendiente'?'Esperando a '+x.rival
  :x.estado==='jugando'?(x.yoReto?x.rival+' está contestando tu reto':'Reto con '+x.rival+' en curso')
  :x.estado==='rechazado'?(x.yoReto?x.rival+' lo dejó pasar':'Dejaste pasar el reto de '+x.rival):'Venció sin respuesta · '+x.rival;
 t.append(el('b','',txt),el('small','',x.sala.charAt(0).toUpperCase()+x.sala.slice(1)+' · '+x.rivalEx+(x.estado==='pendiente'?' · vence en '+faltan(x.vence):'')+(x.estado==='terminado'&&x.mio===x.suyo&&x.resultado!=='empate'?' · se decidió por tiempo':'')));
 li.append(ico(x.resultado==='ganaste'?'corona':x.resultado==='perdiste'?'diana':'reloj'),t);ol.append(li)});z.append(ol)}
if(!R.paraMi.length&&!R.recientes.length)z.append(el('p','lg-chico','Toca "Retar" junto a alguien de la lista. Contestas primero tus 10 preguntas, de todas las materias; la otra persona tiene 48 horas para superarte. Gana quien acierta más; si empatan, quien terminó más rápido.'));
return z}
function cargar(){const p=conPrevios(j=>{E=j;panel()});api('estado').then(j=>{guardaDatos(j);punto(j.sinVer);if(!p||JSON.stringify(p)!==JSON.stringify(j)){const y=scrollY;E=j;panel();if(p)window.scrollTo(0,y)}foto();const q=new URLSearchParams(location.search);if(q.get('jugar')==='materia'&&q.get('sec')){history.replaceState(null,'',location.pathname);jugar('materia',q.get('sec'))}}).catch(x=>{if(!p)pinta(el('p','lg-err',x.message))})}
// ---------- panel ----------
function chip(icono,valor,etiqueta,clase){const c=el('div','lg-chip '+(clase||''));c.title=etiqueta;c.append(ico(icono),el('b','',String(valor)));c.append(el('small','',icono==='huella'?(valor===1?'día':'días'):valor===1?'escudo':'escudos'));return c}
function panel(){const c=el('div','lg-panel'),R=E.racha;
const top=el('div','lg-top');
top.append(chip('huella',R.racha,'Días de racha',R.hecha?'fuego':R.racha&&R.enRiesgo?'riesgo':''));if(R.escudos)top.append(chip('escudo',R.escudos,'Escudos de racha','escudo'));
const nv=el('div','lg-nivel');nv.title='Tu nivel';nv.append(el('b','','Nivel '+E.nivel.nivel),barra(E.nivel.xp-E.nivel.desde,E.nivel.hasta-E.nivel.desde,'fina'));top.append(nv);
const bs=el('button','lg-son');bs.type='button';const ponSon=()=>{bs.textContent='';bs.append(ico(son?'sonido':'mudo'));bs.setAttribute('aria-label',son?'Quitar sonido':'Poner sonido')};ponSon();bs.onclick=()=>{son=!son;localStorage.setItem('lg-son',son?'1':'0');ponSon();if(son)S.bien()};top.append(bs);c.append(top);
// Hora del lobo
const ahora=Date.now();
if(!E.retosPendientes&&E.sinVer){const b=el('a','lg-banner lg-retob');b.href=D.ruta+'/liga/comunidad/';b.append(ico('ok'),el('span','','Tienes novedades en Comunidad.'),el('b','','Ver'));c.append(b)}
if(E.retosPendientes){const b=el('a','lg-banner lg-retob');b.href=D.ruta+'/liga/comunidad/';b.append(ico('rayo'),el('span','',(E.retosPendientes===1?'Te retaron: 1 reto':'Te retaron: '+E.retosPendientes+' retos')+' esperando tu respuesta.'),el('b','','Ver'));c.append(b)}
if(E.horaLobo.activa){const b=el('div','lg-banner lobo-on');b.append(ico('luna'),el('span','','Hora del lobo: doble XP hasta las '+hora(E.horaLobo.termina)+'.'));c.append(b)}
else if(ahora<E.horaLobo.empieza){const b=el('div','lg-banner');b.append(ico('luna'),el('span','','Hoy a las '+hora(E.horaLobo.empieza)+', Hora del lobo: doble XP por una hora.'));c.append(b)}
// Cómo le fue la semana pasada (una vez)
const kp='lg-pasada-'+D.app+'-'+E.semana;if(E.pasada&&!localStorage.getItem(kp)){const p=E.pasada,b=el('div','lg-semana '+p.resultado);b.append(img(p.resultado==='sube'?'festejo':p.resultado==='baja'?'uy':'tranquilo'));const t=el('div');t.append(el('b','','La semana pasada quedaste '+p.lugar+'.º'),el('p','',p.resultado==='sube'?'Subiste a '+p.siguiente+'.':p.resultado==='baja'?'Bajaste a '+p.siguiente+'. Esta semana la recuperas.':'Sigues en '+p.siguiente+'.'));b.append(t);const ok=el('button','lg-cerrar');ok.type='button';ok.append(ico('x'));ok.setAttribute('aria-label','Cerrar');ok.onclick=()=>{localStorage.setItem(kp,'1');b.remove()};b.append(ok);c.append(b);if(p.resultado==='sube'&&!window.lgSubio){window.lgSubio=1;setTimeout(confeti,300);S.premio()}}
// Renovación
if(E.vence&&E.vence-ahora<14*864e5){const dd=Math.max(0,Math.ceil((E.vence-ahora)/864e5)),b=el('div','lg-banner renueva');b.append(ico('escudo'));const s=el('span','',(D.soloLiga?'Tu Liga vence ':'Tu acceso vence ')+(dd?'en '+dd+(dd===1?' día':' días'):'hoy')+'. Renueva y tu racha, nivel y logros siguen contigo. ');const a=el('a','','Renovar');a.href='#renovar';a.onclick=e=>{e.preventDefault();renovar()};s.append(a);b.append(s);c.append(b)}
// Tu lugar en la manada, arriba de todo
const M=E.manada||{},lu=el('div','lg-caja lg-lugar'),lv=el('button','lg-ver');lv.type='button';
const lt=el('div');lt.append(el('small','','Tu manada esta semana'),el('span','',M.lugar?(M.rival?'Te faltan '+M.rival.faltan+' XP para pasar a '+M.rival.n:'Vas en primer lugar. Que nadie te alcance.'):'Juega una ronda y entra al ranking.'));
if(M.lugar)lv.append(el('b','lg-pos',M.lugar+'.º'));lv.append(lt);lv.setAttribute('aria-label','Ver el ranking');lu.append(lv);
const pr=el('button','lg-presume');pr.type='button';pr.append(ico('compartir'),'Compartir');pr.onclick=()=>presumir({});
lv.onclick=()=>{const b=document.querySelector('.lg-tabs [data-v=todos]');if(b)b.click();const l=document.querySelector('.lg-liga');if(l){const d=l.closest('details');if(d)d.open=true;l.scrollIntoView({behavior:'smooth',block:'start'})}};
// La gente, a la vista: quién juega esta semana, con su lobito y sus puntos (máximo 5)
const G=E.gente||[],GP=E.gentePasada||[];if(G.length)lu.append(filasGente(G));if(GP.length)lu.append(el('p','lg-chico lg-antes','Así terminó la semana pasada'),filasGente(GP));
const vc=el('a','lg-vercom','Mandar ánimo o retar');vc.href=D.ruta+'/liga/comunidad/';if(G.some(f=>!f.yo))lu.append(vc);if(M.lugar)lu.append(pr);c.append(lu);
// Racha
const rc=el('div','lg-caja lg-racha');const cab=el('div','lg-cab');cab.append(img(R.hecha?'festejo':R.racha?'feliz':'tranquilo'));const t=el('div');
const falta=Math.max(0,E.meta-E.xpHoy);
if(R.hecha){t.append(el('b','lg-grande','¡Racha de '+R.racha+(R.racha===1?' día':' días')+'!'),el('p','lg-chico','Hoy ya cuenta. Vuelve mañana para seguirla.'))}
else if(R.racha){t.append(el('b','lg-grande','Racha de '+R.racha+(R.racha===1?' día':' días')),el('p','lg-chico',R.protegida?'Un escudo la está cuidando. Juega hoy: te faltan '+falta+' XP.':'Te faltan '+falta+' XP hoy para no perderla.'))}
else{t.append(el('b','lg-grande',R.perdio?'Empieza otra racha':'Empieza tu racha'),el('p','lg-chico',(R.perdio?'Tu racha de '+R.perdio+' días terminó. ':'')+(E.nuevo?'Son 10 preguntas cortas, unos 5 minutos. Ganas puntos (XP) por cada acierto.':'Junta '+E.meta+' XP hoy. Casi siempre basta con una ronda.')))}
cab.append(t);rc.append(cab);
const sem=el('div','lg-sem');const DS=['D','L','M','M','J','V','S'];E.semana7.forEach((d,k)=>{const s=el('div','lg-dia'+(d.hecho?' si':'')+(k===6?' hoy':''));const dd=new Date(d.dia+'T12:00:00Z').getUTCDay();s.append(d.hecho?ico('huella'):el('i'),el('small','',DS[dd]));sem.append(s)});rc.append(sem);
rc.append(barra(Math.min(E.xpHoy,E.meta),E.meta,R.hecha?'verde':''));c.append(rc);
// Modos
const mo=el('div','lg-modos');
const modo=(clase,icono,titulo,texto,fn)=>{const b=el('button','lg-modo '+clase);b.type='button';b.append(ico(icono));const tt=el('span');tt.append(el('b','',titulo),el('small','',texto));b.append(tt);b.onclick=()=>fn(b);mo.append(b)};
modo('clasica','play','Ronda clásica',E.preguntas+' preguntas cortas, sin tutor',b=>jugar('clasica',null,b));
modo('relampago','rayo','Relámpago','60 segundos: todas las que puedas',b=>jugar('relampago',null,b));
modo('escalera','escalera','Escalera','12 preguntas de fácil a difícil',b=>jugar('escalera',null,b));
modo('aguante','llama','Hasta fallar',(E.jugador.mejorAguante?'Tu récord: '+E.jugador.mejorAguante+' seguidas':'¿Cuántas seguidas aguantas?'),b=>jugar('aguante',null,b));
modo('materia','libro','Entrena una materia','Gana huellas en lo que te cuesta',()=>materias());
c.append(mo);
if(E.horaLobo.activa||E.xpHoy>=E.tope*0.6)c.append(el('p','lg-chico lg-tope',E.xpHoy>=E.tope?'Llegaste al tope de hoy ('+E.tope+' XP). Puedes seguir jugando; las misiones todavía suman.':(E.horaLobo.activa?'Ahora cada acierto vale doble. ':'')+'Hoy llevas '+E.xpHoy+' de '+E.tope+' XP posibles.'));
// Misiones
const mi=el('div','lg-caja lg-mis');const mh=el('div','lg-h');mh.append(el('h2','','Misiones de hoy'),el('small','','Cambian a medianoche'));mi.append(mh);
E.misiones.forEach(m=>{const r=el('div','lg-mision'+(m.hecha?' hecha':''));r.append(ico(m.hecha?'ok':'diana'));const tt=el('div');tt.append(el('span','',m.t),barra(m.va,m.meta,m.hecha?'verde':'oro'));r.append(tt,el('b','',m.hecha?'Lista':'+'+m.premio+' XP'));mi.append(r)});c.append(mi);
// Liga
const lg=el('div','lg-caja lg-liga');const lh=el('div','lg-cab');const ld=el('div');const dv=el('p','lg-div','División');dv.append(el('b','',E.divisionNombre));ld.append(dv);lh.append(ico('luna','grande'),ld);lg.append(lh);
const ci=el('div','lg-cifras');[['XP de la semana',E.xp],['Lugar',E.lugar?E.lugar+'.º':'—'],['Se reinicia en',faltan(E.cierre)]].forEach(([a,v])=>{const d=el('div');d.append(el('small','',a),el('b','',String(v)));ci.append(d)});lg.append(ci);
const tabs=el('div','lg-tabs');tabs.setAttribute('role','tablist');const zona=el('div');
const ver=v=>{vista=v;[...tabs.children].forEach(b=>b.setAttribute('aria-selected',String(b.dataset.v===v)));zona.textContent='';
 if(v==='grupo'){if(!E.grupo.length){zona.append(el('p','lg-chico lg-vacio','Juega una ronda para entrar a tu grupo de la semana.'));return}zona.append(tabla(E.grupo,E.ambito==='general'));const l=el('div','lg-leyenda');if(E.grupo.some(f=>f.zona==='sube'))l.append(el('span','s','Sube el lunes'));if(E.grupo.some(f=>f.zona==='baja'))l.append(el('span','b','Baja el lunes'));if(l.children.length)zona.append(l);}
 else{if(!E.todos.length){zona.append(el('p','lg-chico lg-vacio','Juega una ronda y mira quién va cerca de ti.'));return}zona.append(tabla(E.todos,false));zona.append(el('p','lg-chico','Toda la manada: quienes juegan en cualquier simulador de Vorka esta semana.'))}};
[['grupo','Mi grupo'],['todos','Cerca de ti']].forEach(([v,n])=>{const b=el('button','',n);b.type='button';b.dataset.v=v;b.setAttribute('role','tab');b.onclick=()=>ver(v);tabs.append(b)});
lg.append(tabs,zona);ver(vista);c.append(lg);
// Dominio
const dm=el('div','lg-caja lg-dom');const dh=el('div','lg-h');dh.append(el('h2','','Tus materias'),el('small','','5 huellas = dominada'));dm.append(dh);
E.materias.forEach(m=>{const r=el('button','lg-materia');r.type='button';r.onclick=()=>jugar('materia',m.id,r);const tt=el('div');tt.append(el('b','',m.nombre),el('small','',m.siguiente?m.aciertos+' de '+m.siguiente+' aciertos para la siguiente huella':'Dominada'));const hs=el('div','lg-huellas');for(let k=0;k<5;k++)hs.append(ico('huella',k<m.huellas?'si':''));r.append(tt,hs);dm.append(r)});c.append(dm);
// Logros
const lo=el('div','lg-caja lg-logros');const oh=el('div','lg-h');const ganados=E.logros.reduce((s,l)=>s+l.nivel,0),total=E.logros.reduce((s,l)=>s+l.de,0);oh.append(el('h2','','Logros'),el('small','',ganados+' de '+total));lo.append(oh);
const gr=el('div','lg-grid');E.logros.forEach(l=>{const b=el('button','lg-logro'+(l.nivel?' si':'')+(l.nivel===l.de?' max':''));b.type='button';const m=el('span','med');m.append(ico(ICO_LOGRO[l.id]||'estrella'));b.append(m,el('b','',l.n),el('small','',l.nivel?l.nivel+' de '+l.de:'Sin ganar'));b.onclick=()=>logro(l);gr.append(b)});lo.append(gr);
if(E.jugador.titulo)lo.append(el('p','lg-chico','Tu título en el ranking: '+((E.logros.find(l=>l.id===E.jugador.titulo.split(':')[0])||{}).n||'')+'.'));c.append(lo);
// Pie
const cn=el('button','lg-salir','Cambiar mi nombre');cn.type='button';cn.onclick=()=>nombre(c,cn);
const sal=el('button','lg-salir',E.jugador.oculto?'Volver a aparecer en las tablas':'No aparecer en las tablas');sal.type='button';sal.onclick=()=>{if(!E.jugador.oculto&&!confirm('Tu nombre dejará de verse en las tablas de los demás. Puedes seguir jugando.'))return;api('salir',{volver:!!E.jugador.oculto}).then(cargar)};
const pie=el('div','lg-pie');pie.append(cn,sal);if(E.jugador.oculto)pie.append(el('p','lg-chico','Ahora no apareces en las tablas de los demás.'));c.append(pie);calmar(c,{rc,mo,mi,lg,dm,lo});pinta(c)}
// Pantalla calmada (dic 2026): una acción principal («Jugar ronda» dentro de tu racha de hoy), modos en mosaico y lo demás plegado
function plegar(nodo,titulo,sub,abierto){const d=el('details','lg-plg');if(abierto)d.open=true;const s=el('summary'),t=el('span');t.append(el('b','',titulo));if(sub)t.append(el('small','',sub));s.append(t,el('i','lg-plg-f','›'));d.append(s);nodo.replaceWith(d);d.append(nodo);return d}
function calmar(c,x){const M=E.manada||{};
 x.rc.classList.add('lg-hoyj');const bj=el('button','lg-jugar',E.nuevo?'Jugar mi primera ronda':'Jugar ronda');bj.type='button';bj.onclick=()=>jugar('clasica',null,bj);x.rc.append(bj);
 const tope=c.querySelector('.lg-tope');if(tope)x.rc.append(tope);
 const cl=x.mo.querySelector('.lg-modo.clasica');if(cl)cl.remove();
 const lu=c.querySelector('.lg-lugar');if(lu)c.insertBefore(x.rc,lu);
 const mh=el('h2','lg-sub','Otros modos');c.insertBefore(mh,x.mo);
 plegar(x.lg,'Tu grupo de la semana','División '+E.divisionNombre+(E.lugar?' · vas '+E.lugar+'.º':'')+' · se reinicia en '+faltan(E.cierre));
 plegar(x.dm,'Tus materias',E.materias.filter(m=>!m.siguiente).length+' de '+E.materias.length+' dominadas');
 const ganados=E.logros.reduce((s,l)=>s+l.nivel,0),total=E.logros.reduce((s,l)=>s+l.de,0);plegar(x.lo,'Logros',ganados+' de '+total);
 // En compu, dos columnas: jugar a la izquierda; tu lugar, misiones y lo demás a la derecha (en celular las columnas no existen)
 const cols=el('div','lg-cols'),a=el('div','lg-col a'),b=el('div','lg-col b');x.rc.before(cols);a.append(x.rc,mh,x.mo);[lu,x.mi,...c.querySelectorAll(':scope > .lg-plg'),c.querySelector(':scope > .lg-pie')].forEach(n=>n&&b.append(n));cols.append(a,b)}
function renovar(){const R=D.renovar,c=el('div','lg-renov');c.append(el('h2','','Sigue en la manada'),el('p','lg-chico',R.liga?'Renueva solo la Liga por 6 meses más: modo juego, misiones, logros y ranking. Tu racha, tu nivel y tus logros siguen contigo. No incluye los simulacros ni el tutor.':'Vuelve a comprar el simulador con este mismo correo y tu racha, tu nivel y tus logros siguen contigo.'));
if(R.liga){const t=el('label','lg-term'),k=el('input');k.type='checkbox';const l=el('a','','términos');l.href='/legal/terminos/';l.target='_blank';l.rel='noopener';t.append(k,document.createTextNode(' Acepto los '),l);const er=el('p','lg-err');er.setAttribute('role','alert');er.hidden=true;const b=el('button','btn acento lg-bt','Renovar la Liga · '+R.liga.precio);b.type='button';
b.onclick=()=>{if(!k.checked){er.textContent='Acepta los términos para continuar.';er.hidden=false;return}er.hidden=true;b.disabled=true;b.textContent='Abriendo el pago…';fetch('/api/checkout',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({items:[{slug:R.liga.slug,cantidad:1}],nombre:R.nombre||'Estudiante',email:R.email,terminos:true})}).then(r=>r.json().then(d=>{if(!r.ok||!d.url)throw new Error(d.error||'No pudimos abrir el pago.');location.href=d.url})).catch(x=>{er.textContent=x.message;er.hidden=false;b.disabled=false;b.textContent='Renovar la Liga · '+R.liga.precio})};c.append(t,er,b)}
const a=el('a','btn blanco lg-bt',R.liga?'O vuelve a comprar el simulador completo':'Volver a comprar el simulador');a.href=R.completo;c.append(a);hoja(c)}
// ---------- Presumir: imagen vertical (historia de Instagram/WhatsApp/TikTok) con tu lobito, tu logro, racha, lugar y nivel ----------
function frasePresume(o){const t=o.ronda,ingles=/ingl/i.test(D.examen||'');
 if(t){if(t.modo==='aguante')return['Aguanté '+t.aciertos+' seguidas','sin fallar una sola'];
  if(t.perfecta)return[t.modo==='escalera'?'Subí la Escalera':'Ronda perfecta',ingles?'Mi inglés va en serio':'Mi examen ya no me asusta'];
  if(t.modo==='relampago')return[t.aciertos+' en 60 segundos','¿Cuántas sacas tú?'];
  if(o.niv)return['Subí a nivel '+o.niv.ahora,ingles?'Hoy aprendí algo nuevo en inglés':'Hoy aprendí algo nuevo'];
  if(o.log&&o.log.length)return['Logro: '+o.log[0].n,o.log[0].texto];
  return[t.aciertos+' de '+t.preguntas+' bien',ingles?'Practicando mi inglés':'Practicando para mi examen']}
 const R=E.racha,M=E.manada||{};
 if(M.lugar&&M.lugar<=3)return['Voy '+M.lugar+'.º de la semana','¿Me alcanzas?'];
 if(R.racha>=2)return['Racha de '+R.racha+' días','Practico todos los días'];
 return[M.lugar?'Voy '+M.lugar+'.º esta semana':'Ya entré a la Liga',ingles?'Aprendiendo inglés jugando':'Me preparo jugando'];}
const cargarImg=src=>new Promise(ok=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>ok(null);i.src=src});
async function dibujarPresume(o){const W=1080,H=1920,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');
 try{await document.fonts.ready}catch(e){}const F='Inter, system-ui, -apple-system, Segoe UI, sans-serif';
 const g=x.createLinearGradient(0,0,W,H);g.addColorStop(0,'#2a0f38');g.addColorStop(.55,'#5a2270');g.addColorStop(1,'#8a3aa8');x.fillStyle=g;x.fillRect(0,0,W,H);
 // destellos suaves
 x.fillStyle='rgba(255,255,255,.06)';[[160,330,230],[930,520,170],[880,1500,260],[120,1650,140]].forEach(([a,b,r])=>{x.beginPath();x.arc(a,b,r,0,7);x.fill()});
 x.textAlign='center';x.fillStyle='#fbf6ee';x.font='600 44px '+F;const ex=String(D.examen||'');x.fillText('Vorka Learn · Liga de '+ex.charAt(0).toUpperCase()+ex.slice(1),W/2,170);
 const t=o.ronda,anim=t?(t.perfecta||t.aciertos>=t.preguntas*0.7||(t.modo==='aguante'&&t.aciertos>=5)?'festejo':'feliz'):(E.racha.hecha?'festejo':'feliz');
 const im=await cargarImg((E&&E.lobo&&E.lobo.img?E.lobo.img:D.wolf)+anim+'.webp')||await cargarImg(D.wolf+anim+'.webp');
 x.fillStyle='rgba(251,246,238,.12)';x.beginPath();x.arc(W/2,640,330,0,7);x.fill();const ropa=im&&E&&E.lobo&&E.lobo.d?LOBO.capasLobo(Object.assign({},E.lobo.d,{animo:anim})):null,capa=async s=>{const k=s&&await cargarImg(s);if(k)x.drawImage(k,W/2-300,340,600,600)};
 if(ropa)await capa(ropa.atras);if(im)x.drawImage(im,W/2-300,340,600,600);
 if(ropa){if(ropa.cuello){await capa(ropa.cuello);x.save();x.translate(W/2-300,340);x.scale(600/256,600/256);x.clip(new Path2D(ropa.contorno));x.drawImage(im,0,0,256,256);x.restore()}await capa(ropa.frente)}
 const [titulo,sub]=frasePresume(o);x.fillStyle='#fff';let tam=112;x.font='800 '+tam+'px '+F;while(x.measureText(titulo).width>W-120&&tam>60){tam-=6;x.font='800 '+tam+'px '+F}x.fillText(titulo,W/2,1110);
 x.fillStyle='rgba(251,246,238,.85)';x.font='500 50px '+F;x.fillText(sub.length>40?sub.slice(0,39)+'…':sub,W/2,1190);
 // tres datos: racha, lugar, nivel
 const M=E.manada||{},R=E.racha,rr=(o.rac&&o.rac.racha)||R.racha||0,datos=[rr?[String(rr),rr===1?'día de racha':'días de racha']:[String(E.xp||0),'XP esta semana'],[M.lugar?M.lugar+'.º':'—','lugar'],[String(o.niv?o.niv.ahora:E.nivel.nivel),'nivel']];
 const y=1300,w=300,gap=30,x0=(W-(w*3+gap*2))/2;datos.forEach(([v,et],k)=>{const px=x0+k*(w+gap);x.fillStyle='#fbf6ee';x.beginPath();x.roundRect?x.roundRect(px,y,w,230,36):x.rect(px,y,w,230);x.fill();
  x.fillStyle='#3d1650';x.font='800 92px '+F;x.fillText(v,px+w/2,y+118);x.fillStyle='#6b5a73';x.font='500 34px '+F;x.fillText(et,px+w/2,y+180)});
 x.fillStyle='#fff';x.font='700 54px '+F;x.fillText('Juega conmigo',W/2,1680);x.fillStyle='rgba(251,246,238,.8)';x.font='500 40px '+F;x.fillText('vorka.mx'+D.ruta,W/2,1750);
 return new Promise(ok=>c.toBlob(b=>ok(b&&{blob:b,url:c.toDataURL('image/png')}),'image/png'))}
async function presumir(o){const c=el('div','lg-detalle');c.append(el('h2','','Comparte tu avance'),el('p','lg-cargando','Armando tu imagen…'));const cerrar=hoja(c);
 let im=null;try{im=await dibujarPresume(o)}catch(e){}c.querySelector('.lg-cargando').remove();
 if(!im){c.append(el('p','lg-err','No pudimos armar la imagen. Intenta de nuevo.'));return}
 const blob=im.blob,url=im.url,pv=el('img','lg-tarjeta');pv.src=url;pv.alt='Tu tarjeta para compartir';c.append(pv);
 const texto=(frasePresume(o)[0])+' en la Liga de '+D.examen+' de Vorka Learn. ¿Me alcanzas? '+location.origin+D.ruta+'/',f=new File([blob],'mi-liga-vorka.png',{type:'image/png'});
 if(navigator.canShare&&navigator.canShare({files:[f]})){const b=el('button','btn acento lg-bt','Compartir');b.type='button';b.onclick=()=>navigator.share({files:[f],text:texto}).catch(()=>{});c.append(b)}
 const a=el('a','btn blanco lg-bt','Guardar imagen');a.href=url;a.download='mi-liga-vorka.png';c.append(a);
 const w=el('a','btn blanco lg-bt','Mandar por WhatsApp');w.href='https://wa.me/?text='+encodeURIComponent(texto);w.target='_blank';w.rel='noopener';c.append(w);
 c.append(el('p','lg-chico','En Instagram o TikTok: guarda la imagen y súbela a tu historia.'))}
function hoja(contenido){const f=el('div','lg-fondo');const h=el('div','lg-hoja');h.setAttribute('role','dialog');h.setAttribute('aria-modal','true');const x=el('button','lg-cerrar');x.type='button';x.setAttribute('aria-label','Cerrar');x.append(ico('x'));const cerrar=()=>{f.remove();document.removeEventListener('keydown',esc)};const esc=e=>{if(e.key==='Escape')cerrar()};x.onclick=cerrar;f.onclick=e=>{if(e.target===f)cerrar()};document.addEventListener('keydown',esc);h.append(x,contenido);f.append(h);document.body.append(f);x.focus();return cerrar}
function logro(l){const c=el('div','lg-detalle');const m=el('span','med'+(l.nivel?' si':''));m.append(ico(ICO_LOGRO[l.id]||'estrella'));c.append(m,el('h2','',l.n));
c.append(el('p','',l.nivel?'Ganado: '+l.texto+'.':'Para ganarlo: '+l.texto+'.'));const pts=el('div','lg-puntos');for(let k=0;k<l.de;k++)pts.append(el('i',k<l.nivel?'si':''));c.append(pts);
if(l.siguiente!=null&&l.nivel){c.append(el('p','lg-chico','Siguiente nivel: '+l.sig+' (llevas '+l.valor+').'));c.append(barra(l.valor,l.siguiente,'oro'))}else if(l.siguiente!=null)c.append(barra(l.valor,l.siguiente,'oro'));
if(l.nivel){const tit=l.id+':'+l.nivel,usa=E.jugador.titulo===tit;const b=el('button','btn '+(usa?'blanco':'acento')+' lg-bt',usa?'Quitar de mi nombre':'Mostrar junto a mi nombre');b.type='button';b.onclick=()=>api('titulo',{titulo:usa?'':tit}).then(()=>{cerrar();cargar()}).catch(x=>alert(x.message));c.append(b)}
const cerrar=hoja(c)}
function materias(){const c=el('div','lg-detalle');c.append(el('h2','','Entrena una materia'),el('p','lg-chico','10 preguntas cortas de una sola materia. Cada acierto te acerca a la siguiente huella.'));
E.materias.forEach(m=>{const r=el('button','lg-materia');r.type='button';const tt=el('div');tt.append(el('b','',m.nombre),el('small','',m.siguiente?m.aciertos+' de '+m.siguiente+' aciertos':'Dominada'));const hs=el('div','lg-huellas');for(let k=0;k<5;k++)hs.append(ico('huella',k<m.huellas?'si':''));r.append(tt,hs);r.onclick=()=>{cerrar();jugar('materia',m.id,r)};c.append(r)});const cerrar=hoja(c)}
function nombre(c,bt){bt.disabled=true;const f=el('form','lg-form');f.innerHTML='<div class="lg-dos"><div><label for="lg-n">Tu primer nombre</label><input id="lg-n" maxlength="20" autocomplete="given-name" required></div><div><label for="lg-a">Apellido</label><input id="lg-a" maxlength="20" autocomplete="family-name"></div></div><p class="lg-chico">Se ve así: «Ana L.».</p><p class="lg-err" hidden></p><button class="btn acento chico" type="submit">Guardar</button>';
f.querySelector('#lg-n').value=E.jugador.nombrePila;f.querySelector('#lg-a').value=E.jugador.inicial;
f.onsubmit=e=>{e.preventDefault();const er=f.querySelector('.lg-err');er.hidden=true;api('nombre',{nombre:f.querySelector('#lg-n').value,apellido:f.querySelector('#lg-a').value}).then(cargar).catch(x=>{er.textContent=x.message;er.hidden=false})};c.append(f);f.querySelector('#lg-n').focus()}
// ---------- rondas ----------
function jugar(modo,sec,bt){if(bt)bt.disabled=true;api('ronda',{modo,sec}).then(r=>ronda(r,sec)).catch(x=>{if(bt)bt.disabled=false;aviso('x','No se pudo empezar',x.message,'mal')})}
const BIEN=['¡Bien!','¡Eso!','Correcto.','¡Muy bien!','¡Así se hace!'];
function ronda(r,sec,rt){const volver=()=>D.vista==='comunidad'?comunidad():cargar();let i=0,suma=0,bien=0,mejor=0,seguidas=0,acabo=false,timer=null;const N=r.preguntas.length,rel=r.modo==='relampago',esc=r.modo==='escalera',agu=r.modo==='aguante',premios=[];let record=r.record||0,nuevo=false;const NIV=['','Básica','Intermedia','Avanzada'];
const c=el('div','lg-ronda'+(rel?' rel':''));const cab=el('div','lg-rcab');const salir=el('button','lg-cerrar');salir.type='button';salir.setAttribute('aria-label','Salir de la ronda');salir.append(ico('x'));
salir.onclick=()=>{if(confirm(r.reto?'¿Salir del reto? Cuenta lo que ya contestaste.':'¿Salir de la ronda? La XP que ya ganaste se queda.')){clearInterval(timer);acabo=true;if(r.reto)api('terminar',{ronda:r.ronda}).catch(()=>{}).then(volver);else volver()}};
const pb=barra(0,1,rel?'tiempo':'');const combo=el('span','lg-combo');const xpb=el('b','lg-xpr');const xpn=el('span','','0');xpb.append('+',xpn,' XP');
const pasos=el('div','lg-esc');if(esc)for(let k=0;k<N;k++){const e=el('i');e.style.height=(30+k/(N-1||1)*70)+'%';pasos.append(e)}
const cuenta=el('b','lg-cuenta',record?'Récord: '+record:'0 seguidas');
cab.append(salir,esc?pasos:agu?cuenta:pb,combo,xpb);
const zona=el('div','lg-rzona');c.append(cab);if(r.reto&&rt)c.append(el('p','lg-retoinfo','Reto '+(rt.suyo!=null?'de ':'a ')+rt.rival+' · '+rt.sala+(rt.suyo!=null?' · sacó '+rt.suyo+' de 10':'')));c.append(zona);
// A quién vas alcanzando mientras juegas (XP real de la semana de esa persona)
const RV=!r.reto&&E&&E.manada&&E.manada.rival,rvT=el('span'),rvB=RV&&barra(0,RV.faltan,'fina');let paso=false;
const ponRival=()=>{if(!RV)return;const f=Math.max(0,RV.faltan-suma);rvB.firstChild.style.width=Math.min(100,suma/RV.faltan*100)+'%';rvT.textContent=f?'Te faltan '+f+' XP para pasar a '+RV.n:'Ya pasaste a '+RV.n;if(!f&&!paso){paso=true;aviso('corona','Pasaste a '+RV.n,'Subiste un lugar en la semana.','morado');S.premio()}};
if(RV){const b=el('div','lg-rival'),g=(E.gente||[]).find(f=>f.n===RV.n&&!f.yo),t=el('div');if(g)b.append(caraDe(g));t.append(rvT,rvB);b.append(t);cab.after(b);ponRival()}
pinta(c);subir();
const ponCombo=()=>{combo.textContent=seguidas>=2?seguidas+' seguidas':'';combo.classList.toggle('on',seguidas>=D.combo);if(seguidas>=D.combo&&!quieto){combo.classList.remove('pop');void combo.offsetWidth;combo.classList.add('pop')}};
const ponXp=x=>{const de=suma;suma+=x;contar(xpn,de,suma,400);ponRival()};
let fin=0;if(rel){fin=Date.now()+r.segundos*1000;const reloj=el('b','lg-reloj',String(r.segundos));cab.insertBefore(reloj,combo);let ult=r.segundos;
 timer=setInterval(()=>{const ms=fin-Date.now(),s=Math.max(0,Math.ceil(ms/1000));pb.firstChild.style.width=Math.max(0,ms/(r.segundos*1000)*100)+'%';reloj.textContent=s;if(s<=10&&s!==ult){S.tic();reloj.classList.add('poco')}ult=s;if(ms<=0){clearInterval(timer);if(!acabo){acabo=true;terminar()}}},100)}
const una=()=>{const q=r.preguntas[i],z=el('div','lg-q');const sc=el('p','lg-sec',q.s+(rel?'':agu?' · pregunta '+(i+1):' · '+(i+1)+' de '+N));if(esc&&q.n)sc.append(el('span','lg-nivel n'+q.n,NIV[q.n]));z.append(sc,el('p','lg-enun',q.e));if(esc&&pasos.children[i])pasos.children[i].classList.add('va');
 const ops=el('div','lg-ops');q.o.forEach((o,k)=>{const b=el('button');b.type='button';b.setAttribute('aria-label','ABCDE'[k]+'. '+o);b.append(el('b','','ABCDE'[k]),el('span','',o));b.onclick=()=>contestar(k,ops,z);ops.append(b)});z.append(ops);
 zona.textContent='';zona.append(z);if(!rel&&!agu)pb.firstChild.style.width=(i/N*100)+'%';if(!quieto){z.classList.add('entra')}};
const teclas=e=>{if(e.target.tagName==='INPUT')return;const k='1234'.indexOf(e.key)>=0?'1234'.indexOf(e.key):'abcd'.indexOf(e.key.toLowerCase());const ops=zona.querySelector('.lg-ops');if(k>=0&&ops&&ops.children[k]&&!ops.children[k].disabled){ops.children[k].click()}else if(e.key==='Enter'){const s=zona.querySelector('.lg-sig');if(s)s.click()}};document.addEventListener('keydown',teclas);
let cola=Promise.resolve();
// Al picar: bien o mal al instante (con la clave revuelta de la pregunta) y la respuesta se manda por detrás, en orden.
// La XP llega cuando contesta el servidor; si falla la conexión se reintenta una vez.
const contestar=(k,ops,z)=>{if(acabo)return;const q=r.preguntas[i],n=q.o.length,kk=((q.v-3*i-1)%n+n)%n,ok=k===kk,yo=i;[...ops.children].forEach(b=>b.disabled=true);vibra(8);
 if(ok){bien++;seguidas++;mejor=Math.max(mejor,seguidas);seguidas>=D.combo?S.combo(seguidas):S.bien();vibra(18)}else{seguidas=0;S.mal();vibra([40,50,40])}
 ponCombo();
 if(esc&&pasos.children[i]){pasos.children[i].classList.remove('va');pasos.children[i].classList.add(ok?'si':'no')}
 if(agu){if(ok){const v=i+1;if(v>record&&record>0&&!nuevo){nuevo=true;aviso('llama','¡Nuevo récord!','Ya pasaste tus '+record+' seguidas.','fuego');S.premio()}cuenta.textContent=v+(v===1?' seguida':' seguidas');cuenta.classList.toggle('record',v>record)}}
 const bk=ops.children[kk];bk.classList.add('lg-ok');if(!ok){ops.children[k].classList.add('lg-mal');if(!quieto){ops.children[k].classList.add('lg-tiembla')}}else if(!quieto){bk.classList.add('lg-brinca')}
 if(!rel&&!agu)pb.firstChild.style.width=((i+1)/N*100)+'%';
 const xpTxt=el('span','lg-xp');
 const manda=()=>api('responder',{ronda:r.ronda,i:yo,opcion:k});
 cola=cola.then(()=>manda().catch(e=>e&&e.status?Promise.reject(e):new Promise(t=>setTimeout(t,700)).then(manda))).then(x=>{
  if(x.xp){ponXp(x.xp);xpTxt.textContent='+'+x.xp+' XP'+(x.doble?' (doble)':'');if(!quieto&&bk.isConnected){const f=el('span','lg-flota','+'+x.xp);bk.append(f);setTimeout(()=>f.remove(),900)}}
  else if(x.correcta)xpTxt.textContent=x.motivo==='rapido'?'Picaste antes de leerla: esta no suma.':'Ya llegaste al tope de hoy.';
  if(x.huella){aviso('huella','Nueva huella en '+x.huella.nombre,x.huella.huellas+' de 5','fuego');S.premio()}
  premios.push(x.premios);avisarPremios(x.premios)}).catch(e=>{if(acabo&&rel)return;if(!(e&&e.status===409))aviso('reloj','Una respuesta no se guardó','Revisa tu conexión: las que siguen sí cuentan.')});
 if(rel){i++;setTimeout(()=>{if(acabo)return;if(i<N)una();else{acabo=true;clearInterval(timer);terminar()}},ok?220:600);return}
 const fb=el('div','lg-fb '+(ok?'si':'no'));fb.append(img(ok?(seguidas>=D.combo?'festejo':'feliz'):'uy'));const p=el('p');
 if(ok){p.append(el('b','',seguidas>=D.combo?seguidas+' seguidas. ':BIEN[Math.floor(Math.random()*BIEN.length)]+' '),xpTxt)}else p.append(el('b','','La correcta era la '+'ABCDE'[kk]+'.'));
 fb.append(p);z.append(fb);const acaba=i+1>=N||(agu&&!ok);const sig=el('button','btn acento lg-bt lg-sig',acaba?'Ver cómo me fue':'Siguiente');sig.onclick=()=>{i++;if(!acaba)una();else terminar()};z.append(sig);sig.focus({preventScroll:true})};
const terminar=()=>{document.removeEventListener('keydown',teclas);clearInterval(timer);zona.textContent='';zona.append(el('p','lg-cargando','Contando tu XP…'));
 const cerrar=()=>api('terminar',{ronda:r.ronda});cola.catch(()=>{}).then(cerrar).catch(x=>x.status===409?new Promise(ok=>setTimeout(ok,3500)).then(cerrar):Promise.reject(x)).then(t=>resumen(t)).catch(()=>resumen({modo:r.modo,preguntas:N,contestadas:i,aciertos:bien,xp:suma,perfecta:false,bono:0,premios:null}))};
const resumen=t=>{pila.textContent='';const todo=premios.concat([t.premios]).filter(Boolean);const mis=[].concat(...todo.map(p=>p.misiones||[])),log=Object.values([].concat(...todo.map(p=>p.logros||[])).reduce((o,l)=>(o[l.id]=l,o),{})),niv=todo.map(p=>p.nivel).filter(Boolean).pop(),rac=todo.map(p=>p.racha).filter(Boolean).pop();
 const z=el('div','lg-fin');const grande=t.perfecta||niv||log.length||rac;
 z.append(img(t.perfecta||(agu&&t.record&&t.aciertos>=3)||(!agu&&t.aciertos>=t.preguntas*0.7)||(rel&&t.aciertos>=8)?'festejo':(agu&&t.aciertos>=5)||t.aciertos>=t.preguntas*0.4||rel?'feliz':'tranquilo'));
 z.append(el('h2','',agu?(t.aciertos===1?'Aguantaste 1 seguida':'Aguantaste '+t.aciertos+' seguidas'):t.perfecta?(esc?'¡Llegaste a la cima sin fallar!':'¡Ronda perfecta!'):rel?t.aciertos+' aciertos en 60 segundos':t.aciertos+' de '+t.preguntas+' bien'));
 if(agu)z.append(el('p','lg-chico',t.record?(t.record.antes?'Nuevo récord: antes eran '+t.record.antes+'.':'Tu primer récord.'):'Tu récord sigue en '+(t.mejor!=null?t.mejor:record)+'.'));
 if(esc){const pz=el('div','lg-esc lg-esc-fin');[...pasos.children].forEach(p=>pz.append(p.cloneNode()));z.append(pz)}
 const tot=el('p','lg-total');const n=el('span','','0');const premioMis=mis.reduce((s,m)=>s+m.premio,0);tot.append('+',n,' XP');z.append(tot);contar(n,0,t.xp+t.bono+premioMis,900);
 const ls=el('ul','lg-desglose');const fila=(a,b)=>{const li=el('li');li.append(el('span','',a),el('b','',b));ls.append(li)};
 fila(rel||agu?'Respuestas ('+t.contestadas+')':'Respuestas','+'+t.xp+' XP');if(t.bono)fila('Ronda perfecta','+'+t.bono+' XP');mis.forEach(m=>fila('Misión: '+m.t,'+'+m.premio+' XP'));if(mejor>=D.combo)fila('Mejor racha de aciertos',mejor+' seguidas');z.append(ls);
 if(rac){const b=el('div','lg-premio fuego');b.append(ico('huella'));b.append(el('span','',(rac.racha===1?'Empezaste tu racha: 1 día':'Racha de '+rac.racha+' días')+(rac.gano?'. Ganaste un escudo.':rac.usados?'. Un escudo la cuidó.':'')));z.append(b)}
 if(t.manada&&t.manada.lugar){const m=t.manada,antes=E&&E.manada&&E.manada.lugar,sub=antes&&antes>m.lugar?antes-m.lugar:0,b=el('div','lg-premio morado');b.append(ico('corona'));
  b.append(el('span','','Vas '+m.lugar+'.º en la manada'+(sub?': subiste '+sub+(sub===1?' lugar':' lugares'):'')+'.'+(m.rival?' Te faltan '+m.rival.faltan+' XP para pasar a '+m.rival.n:' Nadie va arriba de ti.')));z.append(b);if(E)E.manada=m}
 if(niv){const b=el('div','lg-premio morado');b.append(ico('flecha'),el('span','','Subiste a nivel '+niv.ahora));z.append(b)}
 log.forEach(l=>{const b=el('div','lg-premio oro');b.append(ico(ICO_LOGRO[l.id]||'estrella'),el('span','','Logro: '+l.n+' · '+l.texto));z.append(b)});
 if(t.reto){const x=t.reto,b=el('div','lg-premio '+(x.resultado==='ganaste'?'oro':x.resultado==='perdiste'?'':'morado'));b.append(ico(x.resultado==='ganaste'?'corona':'rayo'));
 b.append(el('span','',x.estado==='pendiente'?'Reto enviado a '+x.rival+': tiene 48 horas para superar tus '+x.mio+' aciertos.'
  :x.resultado==='ganaste'?'Le ganaste a '+x.rival+': '+x.mio+' a '+x.suyo+(x.mio===x.suyo?', por terminar más rápido.':'.')
  :x.resultado==='perdiste'?'Te ganó '+x.rival+': '+x.suyo+' a '+x.mio+(x.mio===x.suyo?', por terminar más rápido.':'. Puedes volver a retar desde Comunidad.'):'Empate con '+x.rival+': '+x.mio+' a '+x.suyo+'.'));z.append(b)}
const pz2=el('button','lg-presume');pz2.type='button';pz2.append(ico('compartir'),'Compartir mi ronda');pz2.onclick=()=>presumir({ronda:t,modo:r.modo,mejor,niv,log,rac});if(t.perfecta||niv||log.length||rac||(agu&&t.aciertos>=3)||(rel&&t.aciertos>=5)||(!agu&&!rel&&t.aciertos>=t.preguntas*0.6))z.append(pz2);
const v=el('button','btn '+(t.reto?'acento':'blanco')+' lg-bt',D.vista==='comunidad'?'Volver a la comunidad':'Ver mi lugar');v.onclick=volver;
if(t.reto)z.append(v);else{const otra=el('button','btn acento lg-bt',agu?'Intentar otra vez':esc?'Otra Escalera':'Otra '+(rel?'ronda Relámpago':'ronda'));otra.onclick=()=>jugar(r.modo,sec,otra);z.append(otra,v)}
 pinta(z);subir();S.fin();if(grande)setTimeout(confeti,250)};
una()}
try{const f=!location.search&&sessionStorage.getItem(KF);if(f){caja.innerHTML=f;caja.inert=true;caja.classList.add('lg-previa')}}catch(e){}
if(D.vista==='comunidad')comunidad();else cargar();
try{navigator.serviceWorker&&navigator.serviceWorker.ready.then(r=>setTimeout(()=>r.active&&r.active.postMessage('precargar'),1500))}catch(e){}})();`;

// Código y estilos de Jugar/Comunidad como archivos aparte con caché larga (antes iban dentro de cada página: ~70 KB por visita)
const huella = t => { let h = 7; for (let i = 0; i < t.length; i++) h = (h * 31 + t.charCodeAt(i)) >>> 0; return h.toString(36); };
const JS_TODO = LOBO_JS + JS;   // window.LOBO dibuja al lobito vestido
export const V_LIGA = { js: huella(JS_TODO), css: huella(CSS) };
export function archivoLiga(tipo) {
  const js = tipo === 'js';
  return new Response(js ? JS_TODO : CSS, { headers: { 'content-type': js ? 'text/javascript; charset=utf-8' : 'text/css; charset=utf-8',
    'cache-control': 'public, max-age=31536000, immutable', 'x-content-type-options': 'nosniff' } });
}
