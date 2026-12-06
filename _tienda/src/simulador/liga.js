// Liga Vorka (dic 2026): ranking semanal y «modo juego» SOLO para quienes compraron el simulador.
// Reglas en liga-reglas.js; tablas en 0109_liga.sql. Decisión de Brandon: sin vidas, sin liga gratis.
//
// - vorka.mx/<simulador>/liga/ → con el simulador: tu grupo de la semana, tu división, el ranking de todos los que tienen ese
//   simulador y el modo juego. Sin el simulador: qué es la liga y la compra arriba. Desde la app hay un botón «Liga semanal».
// - Modo juego: rondas de 10 preguntas cortas (sin lecturas ni textos largos), sin tutor: contestas, ves si fue correcta y
//   sigues. Aciertos seguidos dan bono. La XP pesa cada materia como el examen real (pesosExamen).
// - SIN vidas: jugar nunca se bloquea. Hay tope de XP por día; después se sigue jugando sin sumar.
// - Antitrampa: el servidor arma cada ronda y guarda la respuesta correcta; el navegador manda solo la opción elegida, una por
//   pregunta. Menos de LIGA.segundosMin por respuesta no da XP. El jugador es el correo de la compra (cookie de acceso).
// - Grupos: hasta 30 de la misma división. Un examen tiene liga propia cuando la semana pasada juntó LIGA.minPorExamen
//   jugadores; mientras tanto se juega en la liga general (todos los exámenes). Nunca se rellena con jugadores falsos.
// - Los lunes a las 0:00 (centro de México) cierra la semana (cerrarLigas, en el cron de cada hora): suben y bajan.
// - Al juntar LIGA.meta XP en el día, ese día cuenta en la racha del simulador (simulador_dias), la misma del lobito.
// - Nombre: primer nombre e inicial del apellido de la compra (se puede cambiar). Groserías rechazadas; el equipo oculta
//   nombres desde Vorka OS (ligasPanel / ocultarJugadorLiga) y cada quien puede salir de las tablas.
import { esc, pagina } from '../paginas.js';
import { one, all, run, json, fail } from '../util.js';
import { SITIO } from '../seo.js';
import { GRATIS, sirve } from './gratis.js';
import { compraSimulador, CSS_COMPRA } from './compra-arriba.js';
import { colorDe } from './instalable.js';
import { loboSVG } from './lobo.js';
import { LIGA, diaMX, semanaDe, semanaAnterior, cierreDe, nombreDivision, pesosExamen, xpRespuesta, cerrarGrupo, nombreLiga, nombreVisible } from './liga-reglas.js';

export { LIGA };
const LETRAS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const azarTexto = n => [...crypto.getRandomValues(new Uint8Array(n))].map(b => LETRAS[b % LETRAS.length]).join('');
const barajar = (a, azar = Math.random) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(azar() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const cuerpo = async req => { try { return await req.json(); } catch { return {}; } };
const ID_JUGADOR = /^[A-Z2-9]{10}$/;
const examenDe = app => GRATIS[app]?.examen || '';

// ---------- modo juego: preguntas cortas ----------
// Sin texto de lectura, sin figura ni tabla, enunciado corto y opciones cortas
export const corta = x => sirve(x) && !x.texto && String(x.enunciado).length <= LIGA.largoMax && x.opciones.every(o => String(o).length <= LIGA.largoMax / 2);
// Una ronda: lo que ve el navegador (sin respuesta) y lo que guarda el servidor (con respuesta). Sección al azar con el peso
// del examen real; dentro de ella, una pregunta corta que no haya salido en la ronda.
export function armarRonda(sim, { azar = Math.random } = {}) {
  const B = sim.BANCO, n = LIGA.preguntas, pesos = pesosExamen(B);
  const pool = {};
  for (const x of B.REACTIVOS) if (corta(x)) (pool[x.seccion] ||= []).push(x);
  const secs = Object.keys(pool);
  if (!secs.length) throw new Error(`Liga ${sim.APP}: no hay preguntas cortas`);
  const peso = s => pesos[s] ?? 1, total = secs.reduce((t, s) => t + peso(s), 0);
  const elegidos = [], usados = new Set();
  for (let guarda = 0; elegidos.length < n && guarda < n * 30; guarda++) {
    let r = azar() * total, s = secs[secs.length - 1];
    for (const c of secs) { r -= peso(c); if (r <= 0) { s = c; break; } }
    const libres = pool[s].filter(x => !usados.has(x.id));
    if (!libres.length) continue;
    const x = libres[Math.floor(azar() * libres.length)];
    elegidos.push(x); usados.add(x.id);
  }
  const cliente = [], clave = [];
  for (const x of elegidos) {
    const orden = barajar(x.opciones.map((_, k) => k), azar);
    const sec = B.SECCIONES.find(s => s.id === x.seccion) || {};
    cliente.push({ s: sec.nombre || x.seccion, e: x.enunciado, o: orden.map(k => x.opciones[k]) });
    clave.push({ id: x.id, orden, k: orden.indexOf(x.correcta), dif: x.dificultad || 2, sec: x.seccion });
  }
  return { cliente, clave };
}

// ---------- jugador = la compra ----------
async function compraDe(env, req, sim) {
  try { const a = await sim.accesoDe(env, req); return a && !a.cerrada ? { email: String(a.orden.email).toLowerCase(), nombre: a.orden.nombre || '' } : null; } catch { return null; }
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
  if (!compra) return { error: fail('La liga es para quienes tienen el simulador. Entra con el enlace de tu correo de compra.', 401) };
  return { sim, compra, jugador: await jugadorDe(env, compra) };
}

// La semana de un jugador en un examen; la crea (y le busca grupo) si no existe
export async function asegurarSemana(env, jugador, app, ahora = Date.now()) {
  const semana = semanaDe(ahora);
  const ya = await one(env, 'SELECT * FROM liga_semanas WHERE semana = ? AND jugador_id = ? AND app = ?', semana, jugador.id, app);
  if (ya) return ya;
  const [antes, activos] = await Promise.all([
    one(env, 'SELECT division, siguiente FROM liga_semanas WHERE jugador_id = ? AND app = ? AND semana < ? ORDER BY semana DESC LIMIT 1', jugador.id, app, semana),
    one(env, 'SELECT COUNT(*) AS n FROM liga_semanas WHERE semana = ? AND app = ? AND xp > 0', semanaAnterior(semana), app),
  ]);
  const division = Math.min(LIGA.divisiones.length, Math.max(1, antes?.siguiente ?? antes?.division ?? 1));
  const ambito = (activos?.n || 0) >= LIGA.minPorExamen ? app : 'general';
  let g = await one(env, 'SELECT id FROM liga_grupos WHERE semana = ? AND ambito = ? AND division = ? AND n < ? AND cerrado_at IS NULL ORDER BY id LIMIT 1', semana, ambito, division, LIGA.grupo);
  if (!g) { await run(env, 'INSERT INTO liga_grupos (semana, ambito, division) VALUES (?,?,?)', semana, ambito, division); g = await one(env, 'SELECT MAX(id) AS id FROM liga_grupos WHERE semana = ? AND ambito = ? AND division = ?', semana, ambito, division); }
  try {
    await env.DB.batch([
      env.DB.prepare('INSERT INTO liga_semanas (semana, jugador_id, app, grupo_id, division) VALUES (?,?,?,?,?)').bind(semana, jugador.id, app, g.id, division),
      env.DB.prepare('UPDATE liga_grupos SET n = n + 1 WHERE id = ?').bind(g.id),
    ]);
  } catch (e) { if (!/UNIQUE|PRIMARY/i.test(e?.message || '')) throw e; }
  return one(env, 'SELECT * FROM liga_semanas WHERE semana = ? AND jugador_id = ? AND app = ?', semana, jugador.id, app);
}

// ---------- estado: grupo, división y ranking ----------
// POST /api/liga/estado { app } → { jugador, division, xp, lugar, grupo, todos, xpHoy, tope, cierre, … }
export async function estadoLiga(req, env, sims, ahora = Date.now()) {
  const d = await cuerpo(req);
  const c = await deLaCompra(req, env, sims, d.app);
  if (c.error) return c.error;
  const { sim, jugador } = c, semana = semanaDe(ahora);
  const s = await one(env, 'SELECT * FROM liga_semanas WHERE semana = ? AND jugador_id = ? AND app = ?', semana, jugador.id, sim.APP);
  const antes = s ? null : await one(env, 'SELECT division, siguiente FROM liga_semanas WHERE jugador_id = ? AND app = ? ORDER BY semana DESC LIMIT 1', jugador.id, sim.APP);
  const division = s?.division ?? Math.max(1, antes?.siguiente ?? antes?.division ?? 1);
  const [grupo, g, todos, dia] = await Promise.all([
    s ? tablaGrupo(env, s.grupo_id, jugador.id) : [],
    s ? one(env, 'SELECT ambito FROM liga_grupos WHERE id = ?', s.grupo_id) : null,
    rankingExamen(env, sim.APP, semana, jugador.id),
    one(env, 'SELECT xp FROM liga_dias WHERE jugador_id = ? AND dia = ?', jugador.id, diaMX(ahora)),
  ]);
  return json({
    semana, cierre: cierreDe(semana), tope: LIGA.tope, preguntas: LIGA.preguntas, divisiones: LIGA.divisiones,
    jugador: { nombre: nombreVisible(jugador), nombrePila: jugador.nombre, inicial: jugador.inicial, oculto: !!jugador.oculto },
    division, divisionNombre: nombreDivision(division), ambito: g?.ambito || null,
    xp: s?.xp || 0, lugar: grupo.findIndex(x => x.yo) + 1 || null, grupo, todos, xpHoy: dia?.xp || 0,
  });
}
// Tabla del grupo con la zona de cada quien (sube, queda o baja si la semana cerrara ahora)
async function tablaGrupo(env, grupoId, yo) {
  const g = await one(env, 'SELECT division FROM liga_grupos WHERE id = ?', grupoId);
  const filas = await all(env, `SELECT s.jugador_id, s.xp, s.app, j.nombre, j.inicial, j.oculto FROM liga_semanas s JOIN liga_jugadores j ON j.id = s.jugador_id
    WHERE s.grupo_id = ? AND (s.xp > 0 OR s.jugador_id = ?) ORDER BY s.xp DESC, s.actualizado ASC LIMIT ?`, grupoId, yo, LIGA.grupo + 5);
  const visibles = filas.filter(f => !f.oculto || f.jugador_id === yo);
  const zonas = cerrarGrupo(visibles.filter(f => f.xp > 0).map(f => ({ id: f.jugador_id, xp: f.xp })), g?.division || 1);
  return visibles.map((f, k) => ({ k: k + 1, n: nombreVisible(f), xp: f.xp, ex: examenDe(f.app), yo: f.jugador_id === yo,
    zona: f.xp > 0 ? zonas.find(z => z.id === f.jugador_id)?.resultado : 'queda' }));
}
// Ranking de la semana de todos los que tienen ese simulador (los 50 primeros y, si no está ahí, la fila propia)
async function rankingExamen(env, app, semana, yo) {
  const filas = await all(env, `SELECT s.jugador_id, s.xp, s.division, j.nombre, j.inicial, j.oculto FROM liga_semanas s JOIN liga_jugadores j ON j.id = s.jugador_id
    WHERE s.semana = ? AND s.app = ? AND s.xp > 0 ORDER BY s.xp DESC, s.actualizado ASC`, semana, app);
  const visibles = filas.filter(f => !f.oculto || f.jugador_id === yo).map((f, k) => ({ k: k + 1, n: nombreVisible(f), xp: f.xp, div: nombreDivision(f.division), yo: f.jugador_id === yo }));
  const top = visibles.slice(0, 50), mia = visibles.find(f => f.yo);
  return mia && !top.includes(mia) ? [...top, mia] : top;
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
// POST /api/liga/salir { app, volver? } → deja de salir (o vuelve a salir) en las tablas de los demás
export async function salirLiga(req, env, sims) {
  const d = await cuerpo(req);
  const c = await deLaCompra(req, env, sims, d.app);
  if (c.error) return c.error;
  await run(env, 'UPDATE liga_jugadores SET oculto = ? WHERE id = ?', d.volver === true ? 0 : 1, c.jugador.id);
  return json({ ok: true, oculto: d.volver !== true });
}

// ---------- rondas del modo juego ----------
// POST /api/liga/ronda { app } → { ronda, preguntas }
export async function rondaLiga(req, env, sims, dentroDelLimite, ahora = Date.now()) {
  const d = await cuerpo(req);
  const c = await deLaCompra(req, env, sims, d.app);
  if (c.error) return c.error;
  const { sim, jugador } = c;
  if (dentroDelLimite && !(await dentroDelLimite(env, `liga-ronda:${jugador.id}`, LIGA.rondasDia, 86400)))
    return fail('Ya jugaste muchas rondas hoy. Descansa y regresa mañana.', 429);
  await asegurarSemana(env, jugador, sim.APP, ahora);
  const { cliente, clave } = armarRonda(sim);
  const id = `${jugador.id}${azarTexto(10)}`;
  await run(env, 'INSERT INTO liga_rondas (id, jugador_id, app, preguntas, creado) VALUES (?,?,?,?,?)', id, jugador.id, sim.APP, JSON.stringify(clave), new Date(ahora).toISOString());
  return json({ ronda: id, preguntas: cliente });
}

// POST /api/liga/responder { app, ronda, i, opcion } → { correcta, k, xp, motivo?, seguidas, xpHoy, xpSemana }
export async function responderLiga(req, env, sims, ahora = Date.now()) {
  const d = await cuerpo(req);
  const c = await deLaCompra(req, env, sims, d.app);
  if (c.error) return c.error;
  const { sim, jugador } = c;
  const r = typeof d.ronda === 'string' && d.ronda.startsWith(jugador.id) ? await one(env, 'SELECT * FROM liga_rondas WHERE id = ? AND jugador_id = ? AND app = ?', d.ronda, jugador.id, sim.APP) : null;
  if (!r) return fail('Esa ronda ya no existe. Empieza otra.', 404);
  if (ahora - Date.parse(r.creado) > 6 * 36e5) return fail('Esa ronda ya venció. Empieza otra.', 409);
  const clave = JSON.parse(r.preguntas), i = Number(d.i), q = clave[i];
  if (!Number.isInteger(i) || !q) return fail('Pregunta inválida.');
  const opcion = Number(d.opcion);
  if (!Number.isInteger(opcion) || opcion < 0 || opcion >= q.orden.length) return fail('Opción inválida.');
  const hoy = diaMX(ahora), semana = semanaDe(ahora);
  const [previas, dia] = await Promise.all([
    all(env, 'SELECT i, correcta, ms FROM liga_respuestas WHERE ronda_id = ? ORDER BY i DESC', r.id),
    one(env, 'SELECT xp FROM liga_dias WHERE jugador_id = ? AND dia = ?', jugador.id, hoy),
  ]);
  const correcta = opcion === q.k;
  // Aciertos seguidos: los de antes de esta pregunta (sin huecos) más este
  let seguidas = 0;
  if (correcta) { seguidas = 1; for (let k = i - 1; k >= 0; k--) { const p = previas.find(x => x.i === k); if (!p || !p.correcta) break; seguidas++; } }
  const desde = previas.length ? Math.max(...previas.map(x => x.ms)) : Date.parse(r.creado);
  const x = xpRespuesta({ correcta, dif: q.dif, peso: pesosExamen(sim.BANCO)[q.sec] ?? 1, seguidas, segundos: (ahora - desde) / 1000, xpHoy: dia?.xp || 0 });
  // La semana pudo cambiar a media ronda (domingo en la noche): la XP cuenta en la semana en que se contesta
  const s = await asegurarSemana(env, jugador, r.app, ahora);
  try {
    await env.DB.batch([
      env.DB.prepare('INSERT INTO liga_respuestas (ronda_id, i, opcion, correcta, xp, motivo, ms) VALUES (?,?,?,?,?,?,?)').bind(r.id, i, opcion, correcta ? 1 : 0, x.xp, x.motivo || null, ahora),
      env.DB.prepare(`INSERT INTO liga_dias (jugador_id, dia, xp) VALUES (?,?,?) ON CONFLICT (jugador_id, dia) DO UPDATE SET xp = xp + excluded.xp`).bind(jugador.id, hoy, x.xp),
      env.DB.prepare('UPDATE liga_semanas SET xp = xp + ?, actualizado = ? WHERE semana = ? AND jugador_id = ? AND app = ?').bind(x.xp, new Date(ahora).toISOString(), semana, jugador.id, r.app),
    ]);
  } catch (e) {
    if (/UNIQUE|PRIMARY/i.test(e?.message || '')) return fail('Ya contestaste esa pregunta.', 409);
    throw e;
  }
  const xpHoy = (dia?.xp || 0) + x.xp;
  // Al llegar a LIGA.meta XP en el día, el día cuenta en la racha del simulador (la del lobito)
  if (xpHoy >= LIGA.meta && (dia?.xp || 0) < LIGA.meta) await run(env, 'INSERT OR IGNORE INTO simulador_dias (email, app, dia) VALUES (?,?,?)', jugador.email, r.app, hoy).catch(() => {});
  return json({ correcta, k: q.k, xp: x.xp, ...(x.motivo ? { motivo: x.motivo } : {}), seguidas, xpHoy, xpSemana: (s?.xp || 0) + x.xp });
}

// ---------- cierre semanal (cron de cada hora; no hace nada si no hay semanas por cerrar) ----------
export async function cerrarLigas(env, ahora = Date.now()) {
  const grupos = await all(env, 'SELECT id, division FROM liga_grupos WHERE semana < ? AND cerrado_at IS NULL ORDER BY id LIMIT 40', semanaDe(ahora));
  let cerrados = 0;
  for (const g of grupos) {
    const filas = await all(env, 'SELECT jugador_id, app, semana, xp FROM liga_semanas WHERE grupo_id = ? ORDER BY xp DESC, actualizado ASC', g.id);
    const conXp = cerrarGrupo(filas.filter(f => f.xp > 0), g.division);
    const sinXp = filas.filter(f => f.xp <= 0).map(f => ({ ...f, lugar: null, resultado: 'queda', siguiente: g.division }));
    await env.DB.batch([
      ...[...conXp, ...sinXp].map(f => env.DB.prepare('UPDATE liga_semanas SET lugar = ?, resultado = ?, siguiente = ? WHERE semana = ? AND jugador_id = ? AND app = ?')
        .bind(f.lugar, f.resultado, f.siguiente, f.semana, f.jugador_id, f.app)),
      env.DB.prepare('UPDATE liga_grupos SET cerrado_at = ? WHERE id = ?').bind(new Date(ahora).toISOString(), g.id),
    ]);
    cerrados++;
  }
  return { cerrados };
}

// ---------- panel de Vorka OS (Tienda › Liga): resumen y moderar nombres ----------
export async function ligasPanel(env, ahora = Date.now()) {
  const semana = semanaDe(ahora), desde = `${semana}T06:00:00Z`;
  const [res, porApp, jugadores] = await Promise.all([
    one(env, `SELECT (SELECT COUNT(*) FROM liga_jugadores) AS jugadores,
      (SELECT COUNT(DISTINCT jugador_id) FROM liga_semanas WHERE semana = ? AND xp > 0) AS activos,
      (SELECT COALESCE(SUM(xp), 0) FROM liga_semanas WHERE semana = ?) AS xp,
      (SELECT COUNT(*) FROM liga_rondas WHERE creado >= ?) AS rondas,
      (SELECT COUNT(*) FROM liga_respuestas WHERE motivo = 'rapido' AND ms >= ?) AS rapidas`, semana, semana, desde, Date.parse(desde)),
    all(env, 'SELECT app, COUNT(*) AS jugadores, SUM(xp) AS xp FROM liga_semanas WHERE semana = ? AND xp > 0 GROUP BY app ORDER BY jugadores DESC', semana),
    all(env, `SELECT j.id, j.nombre, j.inicial, j.oculto, j.creado, COALESCE(SUM(s.xp), 0) AS xp FROM liga_jugadores j
      LEFT JOIN liga_semanas s ON s.jugador_id = j.id AND s.semana = ? GROUP BY j.id ORDER BY j.creado DESC LIMIT 100`, semana),
  ]);
  return { reglas: { ...LIGA }, semana, resumen: res, porApp, jugadores: jugadores.map(j => ({ ...j, nombre: nombreVisible(j), oculto: !!j.oculto })) };
}
export async function ocultarJugadorLiga(env, id, { oculto = true } = {}) {
  if (!ID_JUGADOR.test(String(id))) throw new Error('Jugador inválido.');
  const r = await run(env, 'UPDATE liga_jugadores SET oculto = ? WHERE id = ?', oculto ? 1 : 0, id);
  if (!r.meta.changes) throw new Error('Ese jugador ya no existe.');
  return { ok: true, oculto: !!oculto };
}

// ---------- página: vorka.mx/<simulador>/liga/ ----------
export async function paginaLiga(env, sim, req) {
  const g = GRATIS[sim.APP];
  if (!g) return null;
  const RUTA = sim.RUTA, color = colorDe(RUTA.slice(1));
  const compra = req ? await compraDe(env, req, sim) : null;
  const reglas = `<div class="lg-caja lg-reglas"><h2>Cómo funciona</h2><ul>
      <li>Rondas de ${LIGA.preguntas} preguntas cortas, sin tutor: contestas, ves si fue correcta y sigues.</li>
      <li>Cada acierto da 10, 15 o 20 XP según su dificultad, por lo que pesa esa materia en el ${esc(g.examen)}. Desde el ${LIGA.combo.desde}.er acierto seguido, ${LIGA.combo.bono} XP más.</li>
      <li>Compites con un grupo de hasta ${LIGA.grupo} personas que también tienen el simulador. El lunes a las 0:00 se reinicia: los primeros suben de división y, en grupos grandes, los últimos bajan.</li>
      <li>Sin vidas: juegas todo lo que quieras. El tope de ${LIGA.tope} XP al día es para que la tabla sea justa.</li>
    </ul></div>`;
  let cuerpoHtml, script = '', barraHtml = '', headExtra = '';
  if (compra) {
    const datos = { app: sim.APP, examen: g.examen, ruta: RUTA, wolf: loboSVG({ mentor: true, animo: 'tranquilo' }).match(/src="([^"]+)"/)[1].replace(/tranquilo\.webp$/, ''), combo: LIGA.combo.desde };
    script = `window.LG=${JSON.stringify(datos).replace(/</g, '\\u003c')};${JS}`;
    cuerpoHtml = `<section class="lg-zona"><div class="marco lg-g">
  <div class="lg-main"><div id="lg-app" class="lg-caja" aria-live="polite"><p class="lg-cargando">Cargando tu liga…</p></div></div>
  <div class="lg-lado">${reglas}<p class="lg-chico" style="margin-top:12px"><a href="${RUTA}/">Volver a mi simulador</a></p></div>
</div></section>`;
  } else {
    const { tarjeta, barra } = await compraSimulador(env, { app: sim.APP, nombre: g.nombre,
      puntos: ['La Liga semanal y el modo juego', 'Exámenes como el real, con cronómetro', 'Tutor con pistas cuando fallas'] });
    barraHtml = barra; headExtra = CSS_COMPRA;
    cuerpoHtml = `<section class="lg-zona"><div class="marco lg-g">
  <div class="lg-main">${tarjeta}<p class="lg-chico" style="margin-top:12px">¿Ya lo compraste? <a href="${RUTA}/entrar/">Entra con tu correo</a> y vuelve a esta página.</p></div>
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
    cuerpo: `<div class="lg" style="--pm:${color}">
<section class="lg-hero"><div class="marco">
  <nav class="t-volver" aria-label="Ruta"><a href="${RUTA}/">${esc(g.nombre)}</a> / Liga semanal</nav>
  <h1 class="lg-h1">Liga semanal del <span>${esc(g.examen)}</span></h1>
  <p class="t-lead">${compra ? 'Preguntas cortas, sin tutor y contra el reloj de la semana. Suma XP, sube en el ranking y cambia de división cada lunes.' : `La liga y el modo juego vienen con el ${esc(g.nombre)}: rondas cortas, XP y un ranking que se reinicia cada lunes.`}</p>
</div></section>
${cuerpoHtml}
<section class="t-sec suave"><div class="marco"><p class="t-nota">Tu lugar en la liga mide cuánto practicas, no tu probabilidad de quedar. En las tablas solo se ve tu primer nombre y la inicial de tu apellido. Preguntas originales de Vorka México; no estamos afiliados ${esc(g.org)}.</p></div></section>
${barraHtml}
</div>`,
  });
}

const CSS = `
.lg-hero{padding:clamp(26px,5vw,60px) 0 8px}
.lg-h1{font-family:Inter,system-ui,sans-serif;font-weight:300;letter-spacing:-.035em;line-height:1.05;font-size:clamp(32px,5.4vw,58px);max-width:880px;margin:0}
.lg-h1 span{font-weight:800;color:var(--pm,var(--morado))}
.lg-hero .t-lead{margin-top:14px;max-width:700px}
.lg-zona{padding:10px 0 40px}
.lg-g{display:grid;gap:18px}@media(min-width:980px){.lg-g{grid-template-columns:minmax(0,1.45fr) minmax(0,1fr)}.lg-lado{position:sticky;top:96px;align-self:start}}
.lg-main .ca-caja{margin-top:0}
.lg-caja{background:var(--card);color:var(--fg);border:1px solid var(--line);border-radius:var(--r);padding:18px}
.lg-caja h2{margin:0 0 10px;font-size:18px;letter-spacing:-.015em}
.lg-reglas ul{margin:0;padding-left:18px;display:grid;gap:8px;color:var(--fg-2);font-size:15px}
.lg-cargando{color:var(--fg-2);margin:0}
.lg-form{display:grid;gap:10px;margin-top:12px}.lg-form label{font-size:14px;color:var(--fg-2)}
.lg-form input{font:inherit;font-size:16px;padding:12px 14px;border-radius:12px;border:1px solid var(--line);background:var(--bg);color:var(--fg);width:100%;box-sizing:border-box}
.lg-dos{display:grid;grid-template-columns:1.6fr 1fr;gap:10px}
.lg-err{color:#b02a30;font-size:14.5px;margin:8px 0 0}
.lg-cab{display:flex;gap:14px;align-items:center}
.lg-cab .lobo{width:72px;height:72px;flex:none}
.lg-div{font-size:13px;color:var(--fg-2);margin:0}.lg-div b{color:var(--pm,var(--morado));font-size:20px;letter-spacing:-.01em;display:block}
.lg-cifras{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:14px 0}
.lg-cifras div{background:color-mix(in srgb,var(--fg) 5%,transparent);border-radius:12px;padding:10px 12px}
.lg-cifras small{display:block;color:var(--fg-2);font-size:12.5px}.lg-cifras b{font-size:20px}
.lg-chico{font-size:13.5px;color:var(--fg-2);margin:0}.lg-chico a{color:var(--morado)}
.lg-bt{margin-top:14px;width:100%}
.lg-tabs{display:flex;gap:6px;margin:20px 0 0;padding:4px;border-radius:12px;background:color-mix(in srgb,var(--fg) 5%,transparent)}
.lg-tabs button{flex:1;font:inherit;font-size:14.5px;font-weight:600;padding:9px 10px;border:0;border-radius:9px;background:none;color:var(--fg-2);cursor:pointer}
.lg-tabs button[aria-selected="true"]{background:var(--card);color:var(--fg);box-shadow:0 1px 2px rgba(0,0,0,.08)}
.lg-tabla{list-style:none;margin:12px 0 0;padding:0;display:grid;gap:5px}
.lg-tabla li{display:grid;grid-template-columns:28px 1fr auto;gap:10px;align-items:center;padding:8px 10px;border-radius:10px;background:color-mix(in srgb,var(--fg) 4%,transparent);font-size:15px}
.lg-tabla li.yo{box-shadow:inset 0 0 0 2px var(--pm,var(--morado));font-weight:700}
.lg-tabla li.sube{background:color-mix(in srgb,#2f7d5b 12%,transparent)}.lg-tabla li.baja{background:color-mix(in srgb,#b02a30 9%,transparent)}
.lg-tabla .k{color:var(--fg-2);font-weight:700}.lg-tabla .x{font-weight:700}.lg-tabla small{color:var(--fg-2);font-weight:500;margin-left:6px}
.lg-leyenda{display:flex;gap:14px;margin-top:8px;font-size:13px;color:var(--fg-2)}
.lg-leyenda span::before{content:"";display:inline-block;width:10px;height:10px;border-radius:3px;margin-right:6px;vertical-align:-1px}
.lg-leyenda .s::before{background:color-mix(in srgb,#2f7d5b 40%,transparent)}.lg-leyenda .b::before{background:color-mix(in srgb,#b02a30 35%,transparent)}
.lg-prog{display:flex;align-items:center;gap:10px;margin:0 0 14px}
.lg-prog .lg-pb{flex:1;height:10px;border-radius:99px;background:color-mix(in srgb,var(--fg) 8%,transparent);overflow:hidden}
.lg-prog .lg-pb i{display:block;height:100%;background:var(--pm,var(--morado));border-radius:99px;transition:width .3s}
.lg-prog b{font-size:14px;min-width:64px;text-align:right;color:var(--pm,var(--morado))}
.lg-q .lg-sec{font-size:13px;color:var(--fg-2);margin:0 0 6px}
.lg-q .lg-enun{font-size:18px;line-height:1.45;margin:0 0 14px}
.lg-ops{display:grid;gap:8px}
.lg-ops button{font:inherit;text-align:left;padding:13px 14px;border-radius:12px;border:1px solid var(--line);background:var(--bg);color:var(--fg);cursor:pointer;display:grid;grid-template-columns:24px 1fr;gap:8px;font-size:16px}
.lg-ops button b{color:var(--fg-2)}
.lg-ops button.lg-ok{border-color:#2f7d5b;background:color-mix(in srgb,#2f7d5b 14%,var(--bg))}
.lg-ops button.lg-mal{border-color:#b02a30;background:color-mix(in srgb,#b02a30 10%,var(--bg))}
.lg-ops button:disabled{cursor:default}
.lg-fb{margin-top:12px;display:flex;gap:12px;align-items:center;padding:10px 12px;border-radius:12px}
.lg-fb.si{background:color-mix(in srgb,#2f7d5b 12%,transparent)}.lg-fb.no{background:color-mix(in srgb,#b02a30 8%,transparent)}
.lg-fb .lobo{width:52px;height:52px;flex:none}
.lg-fb p{margin:0;font-size:15.5px}
.lg-xp{font-weight:800;color:var(--pm,var(--morado))}
.lg-salir{font:inherit;font-size:13.5px;color:var(--fg-2);background:none;border:0;padding:0;margin:14px 14px 0 0;text-decoration:underline;cursor:pointer}
`;

// Cliente de la liga (sin dependencias). Todo lo que escribe la gente entra con textContent.
const JS = `(()=>{
const D=window.LG,$=s=>document.querySelector(s);
const api=(r,b)=>fetch('/api/liga/'+r,{method:'POST',headers:{'content-type':'application/json'},credentials:'same-origin',body:JSON.stringify(Object.assign({app:D.app},b||{}))}).then(async x=>{const j=await x.json().catch(()=>({}));if(!x.ok)throw new Error(j.error||'Algo falló. Intenta de nuevo.');return j});
const el=(t,c,txt)=>{const e=document.createElement(t);if(c)e.className=c;if(txt!=null)e.textContent=txt;return e};
const img=animo=>{const i=el('img','lobo');i.src=D.wolf+animo+'.webp';i.width=256;i.height=256;i.alt='Vorka Wolf';return i};
const faltan=c=>{const ms=c-Date.now(),d=Math.floor(ms/864e5),h=Math.floor(ms%864e5/36e5);return d>0?d+' d '+h+' h':h+' h'};
const caja=$('#lg-app');let E=null,vista='grupo';
const pinta=(...n)=>{caja.textContent='';n.forEach(x=>caja.append(x))};
const subir=()=>{const y=caja.getBoundingClientRect().top+scrollY-90;if(Math.abs(scrollY-y)>40)window.scrollTo({top:y,behavior:'smooth'})};
const tabla=(filas,ex)=>{const ol=el('ol','lg-tabla');filas.forEach(f=>{const li=el('li',(f.yo?'yo ':'')+(f.zona||''));li.append(el('span','k',String(f.k)));const n=el('span','',f.n);const extra=ex?f.ex:f.div;if(extra)n.append(el('small','',extra));li.append(n,el('span','x',f.xp+' XP'));ol.append(li)});return ol};
function cargar(){api('estado').then(j=>{E=j;panel()}).catch(x=>pinta(el('p','lg-err',x.message)))}
function panel(){const c=el('div');const cab=el('div','lg-cab');cab.append(img(E.lugar===1?'festejo':'tranquilo'));const t=el('div');const dv=el('p','lg-div','División');dv.append(el('b','',E.divisionNombre));t.append(el('b','',E.jugador.nombre),dv);cab.append(t);c.append(cab);
const ci=el('div','lg-cifras');[['XP de la semana',E.xp],['Lugar en tu grupo',E.lugar?E.lugar+'.º':'—'],['Se reinicia en',faltan(E.cierre)]].forEach(([a,v])=>{const d=el('div');d.append(el('small','',a),el('b','',String(v)));ci.append(d)});c.append(ci);
c.append(el('p','lg-chico',E.xpHoy>=E.tope?'Llegaste al tope de hoy ('+E.tope+' XP). Puedes seguir jugando; mañana vuelve a sumar.':'Hoy llevas '+E.xpHoy+' XP de '+E.tope+' posibles.'));
const bt=el('button','btn acento lg-bt','Jugar: '+E.preguntas+' preguntas rápidas');bt.onclick=()=>ronda(bt);c.append(bt);
const tabs=el('div','lg-tabs');tabs.setAttribute('role','tablist');const zona=el('div');
const ver=v=>{vista=v;[...tabs.children].forEach(b=>b.setAttribute('aria-selected',String(b.dataset.v===v)));zona.textContent='';
 if(v==='grupo'){if(!E.grupo.length){zona.append(el('p','lg-chico','Juega tu primera ronda de la semana para entrar a un grupo.'));return}zona.append(tabla(E.grupo,E.ambito==='general'));const l=el('div','lg-leyenda');if(E.grupo.some(f=>f.zona==='sube'))l.append(el('span','s','Sube el lunes'));if(E.grupo.some(f=>f.zona==='baja'))l.append(el('span','b','Baja el lunes'));if(l.children.length)zona.append(l);if(E.ambito==='general')zona.append(el('p','lg-chico','Mientras el '+D.examen+' junta suficientes jugadores, tu grupo mezcla todos los exámenes.'))}
 else{if(!E.todos.length){zona.append(el('p','lg-chico','Todavía nadie suma XP esta semana. ¡Sé el primero!'));return}zona.append(tabla(E.todos,false))}};
[['grupo','Mi grupo'],['todos','Todos los del '+D.examen]].forEach(([v,n])=>{const b=el('button','',n);b.type='button';b.dataset.v=v;b.setAttribute('role','tab');b.onclick=()=>ver(v);tabs.append(b)});
c.append(tabs,zona);ver(vista);
const cn=el('button','lg-salir','Cambiar mi nombre');cn.type='button';cn.onclick=()=>nombre(c,cn);
const sal=el('button','lg-salir',E.jugador.oculto?'Volver a aparecer en las tablas':'No aparecer en las tablas');sal.type='button';sal.onclick=()=>{if(!E.jugador.oculto&&!confirm('Tu nombre dejará de verse en las tablas de los demás. Puedes seguir jugando.'))return;api('salir',{volver:!!E.jugador.oculto}).then(cargar)};
const pie=el('div');pie.append(cn,sal);if(E.jugador.oculto)pie.append(el('p','lg-chico','Ahora no apareces en las tablas de los demás.'));c.append(pie);pinta(c)}
function nombre(c,bt){bt.disabled=true;const f=el('form','lg-form');f.innerHTML='<div class="lg-dos"><div><label for="lg-n">Tu primer nombre</label><input id="lg-n" maxlength="20" autocomplete="given-name" required></div><div><label for="lg-a">Apellido</label><input id="lg-a" maxlength="20" autocomplete="family-name"></div></div><p class="lg-chico">Se ve así: «Ana L.».</p><p class="lg-err" hidden></p><button class="btn acento chico" type="submit">Guardar</button>';
f.querySelector('#lg-n').value=E.jugador.nombrePila;f.querySelector('#lg-a').value=E.jugador.inicial;
f.onsubmit=e=>{e.preventDefault();const er=f.querySelector('.lg-err');er.hidden=true;api('nombre',{nombre:f.querySelector('#lg-n').value,apellido:f.querySelector('#lg-a').value}).then(cargar).catch(x=>{er.textContent=x.message;er.hidden=false})};c.append(f);f.querySelector('#lg-n').focus()}
function ronda(bt){bt.disabled=true;api('ronda').then(r=>{let i=0,suma=0,bien=0,mejor=0;const N=r.preguntas.length;
const prog=(h=i)=>{const p=el('div','lg-prog');const pb=el('div','lg-pb');const b=el('i');b.style.width=(h/N*100)+'%';pb.append(b);p.append(pb,el('b','','+'+suma+' XP'));return p};
const una=()=>{const q=r.preguntas[i],c=el('div','lg-q');c.append(prog(),el('p','lg-sec',q.s+' · '+(i+1)+' de '+N),el('p','lg-enun',q.e));
const ops=el('div','lg-ops');q.o.forEach((o,k)=>{const b=el('button');b.type='button';b.setAttribute('aria-label','ABCDE'[k]+'. '+o);b.append(el('b','','ABCDE'[k]),el('span','',o));b.onclick=()=>contestar(k,ops,c);ops.append(b)});c.append(ops);pinta(c);subir()};
const contestar=(k,ops,c)=>{[...ops.children].forEach(b=>b.disabled=true);api('responder',{ronda:r.ronda,i,opcion:k}).then(x=>{suma+=x.xp;if(x.correcta)bien++;mejor=Math.max(mejor,x.seguidas);ops.children[x.k].classList.add('lg-ok');c.firstChild.replaceWith(prog(i+1));if(!x.correcta)ops.children[k].classList.add('lg-mal');
const fb=el('div','lg-fb '+(x.correcta?'si':'no'));fb.append(img(x.correcta?(x.seguidas>=D.combo?'festejo':'feliz'):'uy'));const p=el('p');
if(x.correcta){p.append(el('b','',x.seguidas>=D.combo?x.seguidas+' seguidas. ':'¡Bien! '));if(x.xp)p.append(el('span','lg-xp','+'+x.xp+' XP'));else p.append(el('span','',x.motivo==='rapido'?'Muy rápido: esta no suma.':'Ya llegaste al tope de hoy.'))}else p.append(el('b','','La correcta era la '+'ABCDE'[x.k]+'.'));
fb.append(p);c.append(fb);const sig=el('button','btn acento lg-bt',i+1<N?'Siguiente':'Ver cómo quedé');sig.onclick=()=>{i++;if(i<N)una();else fin()};c.append(sig);sig.focus({preventScroll:true})}).catch(x=>{c.append(el('p','lg-err',x.message));[...ops.children].forEach(b=>b.disabled=false)})};
const fin=()=>{const c=el('div');const cab=el('div','lg-cab');cab.append(img(bien>=N*0.7?'festejo':'tranquilo'));const t=el('div');t.append(el('b','',bien+' de '+N+' bien'),el('p','lg-xp','+'+suma+' XP'));if(mejor>=D.combo)t.append(el('p','lg-chico','Tu mejor racha de aciertos: '+mejor+' seguidas'));cab.append(t);c.append(cab);
const otra=el('button','btn acento lg-bt','Jugar otra ronda');otra.onclick=()=>ronda(otra);const v=el('button','btn blanco lg-bt','Ver el ranking');v.onclick=cargar;c.append(otra,v);pinta(c);subir()};
una()}).catch(x=>{bt.disabled=false;caja.append(el('p','lg-err',x.message))})}
cargar()})();`;
