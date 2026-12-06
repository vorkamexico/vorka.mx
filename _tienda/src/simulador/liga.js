// Liga Vorka (dic 2026): ligas semanales por examen para los 8 simuladores. Reglas en liga-reglas.js; tablas en 0109_liga.sql.
//
// - vorka.mx/<simulador>/liga/ → la liga de ese examen: tu grupo de la semana, tu división, meta diaria, racha y rondas.
// - vorka.mx/liga/             → qué es, elegir examen y la tabla global de la semana (solo nombre e inicial).
// - SIN vidas: practicar nunca se bloquea. Hay tope de XP por día; después se sigue practicando sin sumar.
// - Antitrampa: el servidor arma cada ronda y guarda la clave; el navegador manda solo la opción elegida, una por pregunta,
//   y la respuesta (correcta, pasos y regla) llega después de contestar. Menos de LIGA.segundosMin por respuesta no da XP.
// - Quien no ha comprado juega rondas de 5 preguntas de las secciones del simulacro gratis. Con el simulador comprado
//   (cookie de acceso de ese simulador) las rondas son de 10, de todo el temario, con más XP posible por día, y su meta diaria
//   marca el día en la racha del simulador (simulador_dias), la misma del lobito.
// - XP: 10/15/20 por dificultad × el peso de la sección en el examen real (pesosExamen) + bono por acertar un repaso.
//   Las preguntas falladas vuelven con repetición espaciada (liga_repaso).
// - Grupos: hasta 30 de la misma división. Un examen tiene liga propia cuando la semana pasada juntó LIGA.minPorExamen
//   jugadores; mientras tanto juega en la liga general (todos los exámenes). Nunca se rellena con jugadores falsos.
// - Los lunes a las 0:00 (centro de México) cierra la semana (cerrarLigas, en el cron de cada hora): suben y bajan.
// - Moderación: nombres con groserías se rechazan al entrar; el equipo oculta nombres desde Vorka OS (ligasPanel / ocultarJugadorLiga).
import { esc, pagina } from '../paginas.js';
import { one, all, run, sha256, json, fail } from '../util.js';
import { FLECHA } from '../marco.generado.js';
import { SITIO } from '../seo.js';
import { GRATIS, sirve } from './gratis.js';
import { compraSimulador, CSS_COMPRA } from './compra-arriba.js';
import { colorDe } from './instalable.js';
import { loboSVG } from './lobo.js';
import { LIGA, diaMX, semanaDe, semanaAnterior, cierreDe, nombreDivision, pesosExamen, xpRespuesta, siguienteRepaso, cerrarGrupo,
  racha, nombreLiga, nombreVisible } from './liga-reglas.js';

export { LIGA };
const L = 'ABCDE';
const LETRAS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const azarTexto = n => [...crypto.getRandomValues(new Uint8Array(n))].map(b => LETRAS[b % LETRAS.length]).join('');
const barajar = (a, azar = Math.random) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(azar() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const cuerpo = async req => { try { return await req.json(); } catch { return {}; } };
const ID_JUGADOR = /^[A-Z2-9]{10}$/;
const TOKEN = /^[A-Za-z0-9]{32}$/;

// ---------- armar una ronda ----------
// Secciones que entran: en gratis, las del simulacro gratis; con el simulador, todas las del banco.
export function seccionesRonda(sim, completo) {
  const B = sim.BANCO;
  return completo ? B.SECCIONES.map(s => s.id) : [...new Set((GRATIS[sim.APP]?.plan || []).map(p => p[0]))];
}
// Preguntas de una ronda. repaso = ids que tocan hoy (van primero, hasta LIGA.repasoMax de la ronda).
// Devuelve lo que ve el navegador (sin clave) y lo que guarda el servidor (con clave).
export function armarRonda(sim, { completo = false, repaso = [], azar = Math.random } = {}) {
  const B = sim.BANCO, n = completo ? LIGA.preguntas.completo : LIGA.preguntas.gratis;
  const secs = seccionesRonda(sim, completo), pesos = pesosExamen(B);
  const pool = {};
  for (const x of B.REACTIVOS) if (secs.includes(x.seccion) && sirve(x) && (!x.texto || B.TEXTOS?.[x.texto]?.parrafos?.length)) (pool[x.seccion] ||= []).push(x);
  const porId = new Map(B.REACTIVOS.map(x => [x.id, x]));
  const elegidos = [], usados = new Set();
  for (const id of repaso.slice(0, Math.floor(n * LIGA.repasoMax))) {
    const x = porId.get(id);
    if (x && sirve(x) && !usados.has(id)) { elegidos.push({ x, rep: true }); usados.add(id); }
  }
  // Sección al azar con el peso del examen real; dentro de ella, una pregunta que no haya salido en esta ronda
  const conPool = Object.keys(pool);
  if (!conPool.length) throw new Error(`Liga ${sim.APP}: no hay preguntas`);
  const peso = s => pesos[s] ?? 1, total = conPool.reduce((t, s) => t + peso(s), 0);
  for (let guarda = 0; elegidos.length < n && guarda < n * 20; guarda++) {
    let r = azar() * total, s = conPool[conPool.length - 1];
    for (const c of conPool) { r -= peso(c); if (r <= 0) { s = c; break; } }
    const libres = pool[s].filter(x => !usados.has(x.id));
    if (!libres.length) continue;
    const x = libres[Math.floor(azar() * libres.length)];
    elegidos.push({ x, rep: false }); usados.add(x.id);
  }
  const cliente = [], clave = [], lec = {};
  for (const { x, rep } of elegidos) {
    const orden = barajar(x.opciones.map((_, k) => k), azar);
    const sec = B.SECCIONES.find(s => s.id === x.seccion) || {};
    if (x.texto) lec[x.texto] = { t: B.TEXTOS[x.texto].titulo || '', p: B.TEXTOS[x.texto].parrafos };
    cliente.push({ s: sec.nombre || x.seccion, t: B.TEMAS[x.tema]?.nombre || '', e: x.enunciado, o: orden.map(k => x.opciones[k]), ...(x.texto ? { x: x.texto } : {}), ...(rep ? { rep: 1 } : {}) });
    clave.push({ id: x.id, orden, k: orden.indexOf(x.correcta), dif: x.dificultad || 2, sec: x.seccion, rep: rep ? 1 : 0 });
  }
  return { cliente, clave, lec };
}
// Pasos y regla con la letra que le tocó a cada opción después de barajar
const conLetras = (texto, orden) => String(texto || '').replace(/\{([A-E])\}/g, (m, l) => { const k = orden.indexOf(L.indexOf(l)); return k >= 0 ? L[k] : l; });

// ---------- jugadores ----------
async function jugadorDe(env, token) {
  if (!TOKEN.test(String(token || ''))) return null;
  return one(env, 'SELECT * FROM liga_jugadores WHERE token_hash = ?', await sha256(`liga|${token}`));
}
// Acceso del simulador comprado (la cookie es de todo vorka.mx): { email } o null
async function compraDe(env, req, sim) {
  try { const a = await sim.accesoDe(env, req); return a && !a.cerrada ? { email: String(a.orden.email).toLowerCase() } : null; } catch { return null; }
}

// POST /api/liga/entrar { nombre, apellido } → { token, jugador }
export async function entrarLiga(req, env, dentroDelLimite) {
  const d = await cuerpo(req);
  const n = nombreLiga(d.nombre, d.apellido);
  if (!n) return fail('Escribe tu primer nombre (sin groserías).');
  const ip = req.headers.get('cf-connecting-ip') || 'sin-ip';
  if (dentroDelLimite && !(await dentroDelLimite(env, `liga-entrar:${ip}`, 12, 86400))) return fail('Ya se crearon varios jugadores desde aquí hoy. Intenta mañana.', 429);
  const token = [...crypto.getRandomValues(new Uint8Array(32))].map(b => 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'[b % 62]).join('');
  for (let i = 0; i < 4; i++) {
    const id = azarTexto(10);
    try {
      await run(env, 'INSERT INTO liga_jugadores (id, token_hash, nombre, inicial) VALUES (?,?,?,?)', id, await sha256(`liga|${token}`), n.nombre, n.inicial);
      return json({ token, jugador: { id, nombre: nombreVisible(n) } });
    } catch (e) { if (!/UNIQUE|PRIMARY/i.test(e?.message || '')) throw e; }
  }
  return fail('No pudimos crear tu jugador. Intenta de nuevo.', 500);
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

// ---------- estado: grupo, división, meta y racha ----------
export async function estadoLiga(req, env, sims, ahora = Date.now()) {
  const d = await cuerpo(req);
  const sim = sims.find(s => s.APP === d.app && GRATIS[s.APP]);
  if (!sim) return fail('Simulador no encontrado.', 404);
  const semana = semanaDe(ahora), hoy = diaMX(ahora);
  const base = { semana, cierre: cierreDe(semana), meta: LIGA.meta, divisiones: LIGA.divisiones };
  const jugador = await jugadorDe(env, d.token);
  const compra = await compraDe(env, req, sim);
  const tope = compra ? LIGA.tope.completo : LIGA.tope.gratis, preguntas = compra ? LIGA.preguntas.completo : LIGA.preguntas.gratis;
  if (!jugador) return json({ ...base, jugador: null, completo: !!compra, tope, preguntas });
  const [s, dias] = await Promise.all([
    one(env, 'SELECT * FROM liga_semanas WHERE semana = ? AND jugador_id = ? AND app = ?', semana, jugador.id, sim.APP),
    all(env, 'SELECT dia, xp FROM liga_dias WHERE jugador_id = ? AND dia >= ? ORDER BY dia DESC LIMIT 400', jugador.id, '2026-01-01'),
  ]);
  const antes = s ? null : await one(env, 'SELECT division, siguiente FROM liga_semanas WHERE jugador_id = ? AND app = ? ORDER BY semana DESC LIMIT 1', jugador.id, sim.APP);
  const division = s?.division ?? Math.max(1, antes?.siguiente ?? antes?.division ?? 1);
  const grupo = s ? await tablaGrupo(env, s.grupo_id, jugador.id) : [];
  const g = s ? await one(env, 'SELECT ambito, division FROM liga_grupos WHERE id = ?', s.grupo_id) : null;
  return json({
    ...base, completo: !!compra, tope, preguntas,
    jugador: { id: jugador.id, nombre: nombreVisible(jugador) },
    division, divisionNombre: nombreDivision(division), ambito: g?.ambito || null,
    xp: s?.xp || 0, lugar: grupo.findIndex(x => x.yo) + 1 || null, grupo,
    xpHoy: dias.find(x => x.dia === hoy)?.xp || 0,
    racha: racha(dias.filter(x => x.xp >= LIGA.meta).map(x => x.dia), hoy),
  });
}
async function tablaGrupo(env, grupoId, yo) {
  const g = await one(env, 'SELECT division FROM liga_grupos WHERE id = ?', grupoId);
  const filas = await all(env, `SELECT s.jugador_id, s.xp, s.app, j.nombre, j.inicial, j.oculto FROM liga_semanas s JOIN liga_jugadores j ON j.id = s.jugador_id
    WHERE s.grupo_id = ? AND (s.xp > 0 OR s.jugador_id = ?) ORDER BY s.xp DESC, s.actualizado ASC LIMIT ?`, grupoId, yo, LIGA.grupo + 5);
  const visibles = filas.filter(f => !f.oculto || f.jugador_id === yo);
  const conXp = visibles.filter(f => f.xp > 0);
  const zonas = cerrarGrupo(conXp.map(f => ({ id: f.jugador_id, xp: f.xp })), g?.division || 1);
  return visibles.map((f, k) => ({ n: nombreVisible(f), xp: f.xp, ex: GRATIS[f.app]?.examen || '', yo: f.jugador_id === yo,
    zona: f.xp > 0 ? zonas.find(z => z.id === f.jugador_id)?.resultado : 'queda', k: k + 1 }));
}

// POST /api/liga/global → los 50 con más XP de la semana en todos los exámenes
export async function globalLiga(env, ahora = Date.now()) {
  const filas = await all(env, `SELECT s.app, s.division, SUM(s.xp) AS xp, j.nombre, j.inicial FROM liga_semanas s JOIN liga_jugadores j ON j.id = s.jugador_id
    WHERE s.semana = ? AND s.xp > 0 AND j.oculto = 0 GROUP BY s.jugador_id ORDER BY xp DESC LIMIT 50`, semanaDe(ahora));
  return json({ semana: semanaDe(ahora), cierre: cierreDe(semanaDe(ahora)), tabla: filas.map((f, k) => ({ k: k + 1, n: nombreVisible(f), xp: f.xp, ex: GRATIS[f.app]?.examen || '', div: nombreDivision(f.division) })) });
}

// ---------- rondas ----------
// POST /api/liga/ronda { token, app } → { ronda, preguntas, lec, completo }
export async function rondaLiga(req, env, sims, dentroDelLimite, ahora = Date.now()) {
  const d = await cuerpo(req);
  const sim = sims.find(s => s.APP === d.app && GRATIS[s.APP]);
  if (!sim) return fail('Simulador no encontrado.', 404);
  const jugador = await jugadorDe(env, d.token);
  if (!jugador) return fail('Primero escribe tu nombre para entrar a la liga.', 401);
  const ip = req.headers.get('cf-connecting-ip') || 'sin-ip';
  if (dentroDelLimite && (!(await dentroDelLimite(env, `liga-ronda:${jugador.id}`, LIGA.rondasDia, 86400)) || !(await dentroDelLimite(env, `liga-ronda-ip:${ip}`, LIGA.rondasDia * 3, 86400))))
    return fail('Ya jugaste muchas rondas hoy. Descansa y regresa mañana.', 429);
  const compra = await compraDe(env, req, sim);
  if (compra && !jugador.email) await run(env, 'UPDATE liga_jugadores SET email = ? WHERE id = ? AND email IS NULL', compra.email, jugador.id);
  await asegurarSemana(env, jugador, sim.APP, ahora);
  const toca = await all(env, 'SELECT reactivo FROM liga_repaso WHERE jugador_id = ? AND app = ? AND proximo <= ? ORDER BY proximo LIMIT 10', jugador.id, sim.APP, diaMX(ahora));
  const { cliente, clave, lec } = armarRonda(sim, { completo: !!compra, repaso: toca.map(x => x.reactivo) });
  const id = `${jugador.id}${azarTexto(10)}`;
  await run(env, 'INSERT INTO liga_rondas (id, jugador_id, app, completo, preguntas, creado) VALUES (?,?,?,?,?,?)', id, jugador.id, sim.APP, compra ? 1 : 0, JSON.stringify(clave), new Date(ahora).toISOString());
  return json({ ronda: id, preguntas: cliente, lec, completo: !!compra });
}

// POST /api/liga/responder { token, ronda, i, opcion } → { correcta, k, pasos, regla, xp, motivo?, xpHoy, xpSemana, metaCumplida }
export async function responderLiga(req, env, sims, ahora = Date.now()) {
  const d = await cuerpo(req);
  const jugador = await jugadorDe(env, d.token);
  if (!jugador) return fail('Primero escribe tu nombre para entrar a la liga.', 401);
  const r = typeof d.ronda === 'string' && d.ronda.startsWith(jugador.id) ? await one(env, 'SELECT * FROM liga_rondas WHERE id = ? AND jugador_id = ?', d.ronda, jugador.id) : null;
  if (!r) return fail('Esa ronda ya no existe. Empieza otra.', 404);
  if (ahora - Date.parse(r.creado) > 6 * 36e5) return fail('Esa ronda ya venció. Empieza otra.', 409);
  const sim = sims.find(s => s.APP === r.app);
  const clave = JSON.parse(r.preguntas), i = Number(d.i), q = clave[i];
  if (!sim || !Number.isInteger(i) || !q) return fail('Pregunta inválida.');
  const opcion = Number(d.opcion);
  if (!Number.isInteger(opcion) || opcion < 0 || opcion >= q.orden.length) return fail('Opción inválida.');
  const hoy = diaMX(ahora), semana = semanaDe(ahora);
  const [previa, dia] = await Promise.all([
    one(env, 'SELECT MAX(ms) AS ms FROM liga_respuestas WHERE ronda_id = ?', r.id),
    one(env, 'SELECT xp FROM liga_dias WHERE jugador_id = ? AND dia = ?', jugador.id, hoy),
  ]);
  const desde = previa?.ms || Date.parse(r.creado), correcta = opcion === q.k;
  const pesos = pesosExamen(sim.BANCO);
  const x = xpRespuesta({ correcta, dif: q.dif, peso: pesos[q.sec] ?? 1, repaso: !!q.rep, segundos: (ahora - desde) / 1000, xpHoy: dia?.xp || 0, completo: !!r.completo });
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
  // Repaso de errores: fallar la manda a mañana; acertar un repaso la sube de caja (o la saca si ya se aprendió)
  const rep = await one(env, 'SELECT caja FROM liga_repaso WHERE jugador_id = ? AND app = ? AND reactivo = ?', jugador.id, r.app, q.id);
  if (!correcta || rep) {
    const sig = siguienteRepaso(rep?.caja ?? -1, correcta, hoy);
    if (sig) await run(env, `INSERT INTO liga_repaso (jugador_id, app, reactivo, caja, proximo) VALUES (?,?,?,?,?)
      ON CONFLICT (jugador_id, app, reactivo) DO UPDATE SET caja = excluded.caja, proximo = excluded.proximo`, jugador.id, r.app, q.id, sig.caja, sig.proximo);
    else await run(env, 'DELETE FROM liga_repaso WHERE jugador_id = ? AND app = ? AND reactivo = ?', jugador.id, r.app, q.id);
  }
  const xpHoy = (dia?.xp || 0) + x.xp, metaCumplida = xpHoy >= LIGA.meta && (dia?.xp || 0) < LIGA.meta;
  // Con el simulador comprado, la meta del día también cuenta en la racha del simulador (la del lobito)
  if (metaCumplida && r.completo && jugador.email) await run(env, 'INSERT OR IGNORE INTO simulador_dias (email, app, dia) VALUES (?,?,?)', jugador.email, r.app, hoy).catch(() => {});
  const x0 = sim.BANCO.REACTIVOS.find(y => y.id === q.id) || {};
  return json({ correcta, k: q.k, pasos: (x0.pasos || []).map(p => conLetras(p, q.orden)), regla: conLetras(x0.regla, q.orden),
    xp: x.xp, ...(x.motivo ? { motivo: x.motivo } : {}), xpHoy, xpSemana: (s?.xp || 0) + x.xp, metaCumplida });
}

// POST /api/liga/salir { token } → deja de salir en todas las tablas y se olvida el token en el navegador
export async function salirLiga(req, env) {
  const jugador = await jugadorDe(env, (await cuerpo(req)).token);
  if (jugador) await run(env, 'UPDATE liga_jugadores SET oculto = 1 WHERE id = ?', jugador.id);
  return json({ ok: true });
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
  const semana = semanaDe(ahora);
  const [res, porApp, jugadores] = await Promise.all([
    one(env, `SELECT (SELECT COUNT(*) FROM liga_jugadores) AS jugadores,
      (SELECT COUNT(DISTINCT jugador_id) FROM liga_semanas WHERE semana = ? AND xp > 0) AS activos,
      (SELECT COALESCE(SUM(xp), 0) FROM liga_semanas WHERE semana = ?) AS xp,
      (SELECT COUNT(*) FROM liga_rondas WHERE creado >= ?) AS rondas,
      (SELECT COUNT(*) FROM liga_rondas WHERE creado >= ? AND completo = 1) AS rondas_completo,
      (SELECT COUNT(*) FROM liga_respuestas WHERE motivo = 'rapido' AND ms >= ?) AS rapidas`, semana, semana, `${semana}T06:00:00Z`, `${semana}T06:00:00Z`, Date.parse(`${semana}T06:00:00Z`)),
    all(env, 'SELECT app, COUNT(*) AS jugadores, SUM(xp) AS xp FROM liga_semanas WHERE semana = ? AND xp > 0 GROUP BY app ORDER BY jugadores DESC', semana),
    all(env, `SELECT j.id, j.nombre, j.inicial, j.oculto, j.creado, (j.email IS NOT NULL) AS compro, COALESCE(SUM(s.xp), 0) AS xp FROM liga_jugadores j
      LEFT JOIN liga_semanas s ON s.jugador_id = j.id AND s.semana = ? GROUP BY j.id ORDER BY j.creado DESC LIMIT 100`, semana),
  ]);
  return { reglas: { ...LIGA }, semana, resumen: res, porApp, jugadores: jugadores.map(j => ({ ...j, nombre: nombreVisible(j), oculto: !!j.oculto, compro: !!j.compro })) };
}
export async function ocultarJugadorLiga(env, id, { oculto = true } = {}) {
  if (!ID_JUGADOR.test(String(id))) throw new Error('Jugador inválido.');
  const r = await run(env, 'UPDATE liga_jugadores SET oculto = ? WHERE id = ?', oculto ? 1 : 0, id);
  if (!r.meta.changes) throw new Error('Ese jugador ya no existe.');
  return { ok: true, oculto: !!oculto };
}

// ---------- páginas ----------
export async function paginaLiga(env, sim) {
  const g = GRATIS[sim.APP];
  if (!g) return null;
  const RUTA = sim.RUTA, color = colorDe(RUTA.slice(1));
  const { tarjeta, barra } = await compraSimulador(env, { app: sim.APP, nombre: g.nombre,
    puntos: [`Rondas de ${LIGA.preguntas.completo} preguntas de todo el temario`, `Hasta ${LIGA.tope.completo} XP al día (sin el simulador: ${LIGA.tope.gratis})`, 'Exámenes como el real, con cronómetro y tutor'] });
  const datos = { app: sim.APP, examen: g.examen, ruta: RUTA, meta: LIGA.meta, divisiones: LIGA.divisiones, wolf: loboSVG({ mentor: true, animo: 'tranquilo' }).match(/src="([^"]+)"/)[1].replace(/tranquilo\.webp$/, '') };
  return pagina({
    titulo: `Liga semanal ${g.examen}: practica, suma XP y sube de división`, ruta: `${RUTA}/liga/`, noindex: true,
    descripcion: `Rondas cortas de preguntas tipo ${g.examen}, XP que pesa los temas como el examen real, repaso de tus errores y una liga que se reinicia cada lunes. Gratis.`,
    imagen: `${SITIO}/assets/tienda/v3/${sim.APP}-og.jpg`,
    headers: { 'cache-control': 'no-store' },
    head: `<style>${CSS}</style>${CSS_COMPRA}`,
    script: `window.LG=${JSON.stringify(datos).replace(/</g, '\\u003c')};${JS}`,
    cuerpo: `<div class="lg" style="--pm:${color}">
<section class="lg-hero"><div class="marco">
  <nav class="t-volver" aria-label="Ruta"><a href="/liga/">Liga Vorka</a> / ${esc(g.examen)}</nav>
  <h1 class="lg-h1">Liga semanal del <span>${esc(g.examen)}</span></h1>
  <p class="t-lead">Rondas de ${LIGA.preguntas.gratis} preguntas, XP según lo que más pesa en el examen y una tabla que se reinicia cada lunes. Practicar nunca se bloquea.</p>
</div></section>
<section class="lg-zona"><div class="marco lg-g">
  <div class="lg-main">
    <div id="lg-app" class="lg-caja" aria-live="polite"><p class="lg-cargando">Cargando tu liga…</p></div>
  </div>
  <div class="lg-lado">${tarjeta}
    <div class="lg-caja lg-reglas"><h2>Cómo se juega</h2><ul>
      <li>Cada acierto da 10, 15 o 20 XP según su dificultad, multiplicado por lo que pesa esa materia en el ${esc(g.examen)}.</li>
      <li>Lo que fallas vuelve mañana y luego a los 3, 7 y 14 días. Acertarlo en el repaso da ${LIGA.bonoRepaso} XP extra.</li>
      <li>Meta diaria: ${LIGA.meta} XP. Cada día que la cumples suma a tu racha.</li>
      <li>El lunes a las 0:00 cierra la semana: los primeros de tu grupo suben de división y, en grupos grandes, los últimos bajan.</li>
      <li>Hay un tope de XP por día para que la tabla sea justa. Después puedes seguir practicando, solo que ya no suma.</li>
    </ul></div>
  </div>
</div></section>
<section class="t-sec suave"><div class="marco"><p class="t-nota">Tu lugar en la liga mide cuánto practicas, no tu probabilidad de quedar. En la tabla solo se ve tu primer nombre y la inicial de tu apellido. Preguntas originales de Vorka México; no estamos afiliados ${esc(g.org)}. <a href="${RUTA}/gratis/">Simulacro gratis de 10 preguntas</a> · <a href="/liga/">Tabla de todos los exámenes</a></p></div></section>
${barra}
</div>`,
  });
}

export async function paginaLigaInicio(env, sims) {
  const lista = sims.filter(s => GRATIS[s.APP]);
  return pagina({
    titulo: 'Liga Vorka: practica para tu examen de admisión y sube de división', ruta: '/liga/',
    descripcion: 'Ligas semanales gratis para el PAA, UNAM, IPN, EXANI-II y más: rondas cortas, XP según lo que pesa cada materia, repaso de tus errores y tabla que se reinicia cada lunes.',
    imagen: `${SITIO}/assets/tienda/v3/simuladores-og.jpg`,
    head: `<style>${CSS}</style>`,
    script: `window.LG={inicio:true,divisiones:${JSON.stringify(LIGA.divisiones)}};${JS}`,
    cuerpo: `<div class="lg">
<section class="lg-hero"><div class="marco">
  <h1 class="lg-h1">Practica un poco cada día y <span>sube de división</span></h1>
  <p class="t-lead">Elige tu examen, contesta rondas de ${LIGA.preguntas.gratis} preguntas y compite cada semana con un grupo de hasta ${LIGA.grupo} personas que se preparan como tú. Gratis y sin cuenta.</p>
</div></section>
<section class="t-sec"><div class="marco">
  <h2 class="h2">¿Para qué examen te preparas?</h2>
  <div class="lg-ex">${lista.map(s => `<a class="lg-e" href="${s.RUTA}/liga/" style="--pm:${colorDe(s.RUTA.slice(1))}"><b>${esc(GRATIS[s.APP].examen)}</b><span>Entrar a la liga</span></a>`).join('')}</div>
</div></section>
<section class="t-sec suave"><div class="marco lg-g1">
  <div><h2 class="h2">Las divisiones</h2><p class="lg-p">Todos empiezan en ${esc(LIGA.divisiones[0])}. Cada lunes, los primeros de cada grupo suben: ${LIGA.divisiones.map(esc).join(' → ')}.</p>
  <p class="lg-p">Mientras un examen junta suficientes jugadores para su propia liga, se juega en la liga general con todos los exámenes. La XP se calcula igual en todos.</p></div>
  <div class="lg-caja"><h2>Tabla de la semana</h2><div id="lg-global"><p class="lg-cargando">Cargando…</p></div></div>
</div></section>
</div>`,
  });
}

const CSS = `
.lg-hero{padding:clamp(26px,5vw,60px) 0 8px}
.lg-h1{font-family:Inter,system-ui,sans-serif;font-weight:300;letter-spacing:-.035em;line-height:1.05;font-size:clamp(32px,5.4vw,58px);max-width:880px;margin:0}
.lg-h1 span{font-weight:800;color:var(--pm,var(--morado))}
.lg-hero .t-lead{margin-top:14px;max-width:700px}
.lg-zona{padding:10px 0 40px}
.lg-g{display:grid;gap:18px}@media(min-width:980px){.lg-g{grid-template-columns:minmax(0,1.45fr) minmax(0,1fr)}.lg-lado{position:sticky;top:96px;align-self:start}.lg-lado .ca-caja{margin-top:0;grid-template-columns:1fr}}
.lg-lado .ca-caja{margin-bottom:16px}
.lg-caja{background:var(--card);color:var(--fg);border:1px solid var(--line);border-radius:var(--r);padding:18px 18px}
.lg-caja h2{margin:0 0 10px;font-size:18px;letter-spacing:-.015em}
.lg-reglas ul{margin:0;padding-left:18px;display:grid;gap:8px;color:var(--fg-2);font-size:15px}
.lg-cargando{color:var(--fg-2);margin:0}
.lg-form{display:grid;gap:10px}.lg-form label{font-size:14px;color:var(--fg-2)}
.lg-form input{font:inherit;font-size:16px;padding:12px 14px;border-radius:12px;border:1px solid var(--line);background:var(--bg);color:var(--fg);width:100%;box-sizing:border-box}
.lg-dos{display:grid;grid-template-columns:1.6fr 1fr;gap:10px}
.lg-err{color:#b02a30;font-size:14.5px;margin:0}
.lg-cab{display:flex;gap:14px;align-items:center}
.lg-cab .lobo{width:72px;height:72px;flex:none}
.lg-div{font-size:13px;color:var(--fg-2);margin:0}.lg-div b{color:var(--pm,var(--morado));font-size:20px;letter-spacing:-.01em;display:block}
.lg-cifras{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:14px 0}
.lg-cifras div{background:color-mix(in srgb,var(--fg) 5%,transparent);border-radius:12px;padding:10px 12px}
.lg-cifras small{display:block;color:var(--fg-2);font-size:12.5px}.lg-cifras b{font-size:20px}
.lg-meta{height:10px;border-radius:99px;background:color-mix(in srgb,var(--fg) 8%,transparent);overflow:hidden;margin:6px 0 4px}
.lg-meta i{display:block;height:100%;background:var(--pm,var(--morado));border-radius:99px;transition:width .4s}
.lg-chico{font-size:13.5px;color:var(--fg-2);margin:0}
.lg-bt{margin-top:14px;width:100%}
.lg-tabla{list-style:none;margin:14px 0 0;padding:0;display:grid;gap:5px}
.lg-tabla li{display:grid;grid-template-columns:28px 1fr auto;gap:10px;align-items:center;padding:8px 10px;border-radius:10px;background:color-mix(in srgb,var(--fg) 4%,transparent);font-size:15px}
.lg-tabla li.yo{box-shadow:inset 0 0 0 2px var(--pm,var(--morado));font-weight:700}
.lg-tabla li.sube{background:color-mix(in srgb,#2f7d5b 12%,transparent)}.lg-tabla li.baja{background:color-mix(in srgb,#b02a30 9%,transparent)}
.lg-tabla .k{color:var(--fg-2);font-weight:700}.lg-tabla .x{font-weight:700}.lg-tabla small{color:var(--fg-2);font-weight:500;margin-left:6px}
.lg-leyenda{display:flex;gap:14px;margin-top:8px;font-size:13px;color:var(--fg-2)}
.lg-leyenda span::before{content:"";display:inline-block;width:10px;height:10px;border-radius:3px;margin-right:6px;vertical-align:-1px}
.lg-leyenda .s::before{background:color-mix(in srgb,#2f7d5b 40%,transparent)}.lg-leyenda .b::before{background:color-mix(in srgb,#b02a30 35%,transparent)}
.lg-q .lg-sec{font-size:13px;color:var(--fg-2);margin:0 0 6px;display:flex;justify-content:space-between;gap:10px}
.lg-q .lg-enun{font-size:17.5px;line-height:1.45;margin:0 0 12px}
.lg-q details{margin:0 0 12px;background:color-mix(in srgb,var(--fg) 4%,transparent);border-radius:12px;padding:10px 12px}
.lg-q details p{font-size:15px;line-height:1.55;margin:8px 0 0}
.lg-ops{display:grid;gap:8px}
.lg-ops button{font:inherit;text-align:left;padding:12px 14px;border-radius:12px;border:1px solid var(--line);background:var(--bg);color:var(--fg);cursor:pointer;display:grid;grid-template-columns:24px 1fr;gap:8px;font-size:16px}
.lg-ops button b{color:var(--fg-2)}
.lg-ops button.lg-ok{border-color:#2f7d5b;background:color-mix(in srgb,#2f7d5b 12%,var(--bg))}
.lg-ops button.lg-mal{border-color:#b02a30;background:color-mix(in srgb,#b02a30 9%,var(--bg))}
.lg-ops button:disabled{cursor:default}
.lg-fb{margin-top:12px;display:flex;gap:12px;align-items:flex-start}
.lg-fb .lobo{width:64px;height:64px;flex:none}
.lg-fb p{margin:0 0 6px;font-size:15px}.lg-fb ol{margin:4px 0 0;padding-left:18px;font-size:14.5px;color:var(--fg-2)}
.lg-xp{font-weight:800;color:var(--pm,var(--morado))}
.lg-ex{margin-top:18px;display:grid;gap:12px;grid-template-columns:repeat(auto-fill,minmax(150px,1fr))}
.lg-e{display:grid;gap:3px;padding:14px 16px;border-radius:var(--r);background:var(--card);border:1px solid var(--line);border-top:3px solid var(--pm);color:var(--fg);text-decoration:none}
.lg-e b{font-size:19px}.lg-e span{color:var(--fg-2);font-size:14.5px}.lg-e:hover{border-color:var(--pm)}
.lg-g1{display:grid;gap:18px}@media(min-width:900px){.lg-g1{grid-template-columns:1fr 1fr}}
.lg-salir{font:inherit;font-size:13.5px;color:var(--fg-2);background:none;border:0;padding:0;margin-top:14px;text-decoration:underline;cursor:pointer}
.lg-p{color:var(--fg-2);font-size:16px;max-width:560px}
`;

// Cliente de la liga (sin dependencias). Todo lo que escribe la gente entra con textContent.
const JS = `(()=>{
const D=window.LG,K='vk_liga',$=s=>document.querySelector(s);
const leer=()=>{try{return JSON.parse(localStorage.getItem(K)||'null')}catch(e){return null}};
const guardar=v=>{try{localStorage.setItem(K,JSON.stringify(v))}catch(e){}};
const api=(r,b)=>fetch('/api/liga/'+r,{method:'POST',headers:{'content-type':'application/json'},credentials:'same-origin',body:JSON.stringify(b||{})}).then(async x=>{const j=await x.json().catch(()=>({}));if(!x.ok)throw new Error(j.error||'Algo falló. Intenta de nuevo.');return j});
const el=(t,c,txt)=>{const e=document.createElement(t);if(c)e.className=c;if(txt!=null)e.textContent=txt;return e};
const img=animo=>{const i=el('img','lobo');i.src=D.wolf+animo+'.webp';i.width=256;i.height=256;i.alt='Vorka Wolf';return i};
const tabla=(filas,o)=>{const ol=el('ol','lg-tabla');filas.forEach(f=>{const li=el('li',(f.yo?'yo ':'')+(f.zona||''));li.append(el('span','k',String(f.k)));const n=el('span','',f.n);if(f.ex&&o&&o.ex)n.append(el('small','',f.ex+(f.div?' · '+f.div:'')));li.append(n,el('span','x',f.xp+' XP'));ol.append(li)});return ol};
const faltan=c=>{const ms=c-Date.now(),d=Math.floor(ms/864e5),h=Math.floor(ms%864e5/36e5);return d>0?d+' d '+h+' h':h+' h'};
if(D.inicio){api('global').then(j=>{const c=$('#lg-global');c.textContent='';if(!j.tabla.length){c.append(el('p','lg-chico','Todavía nadie suma XP esta semana. La tabla se llena en cuanto alguien juega su primera ronda.'));return}c.append(tabla(j.tabla,{ex:1}),el('p','lg-chico','Cierra en '+faltan(j.cierre)+'.'))}).catch(()=>{$('#lg-global').textContent='No pudimos cargar la tabla.'});return}
const caja=$('#lg-app');let yo=leer(),E=null;
const pinta=(...n)=>{caja.textContent='';n.forEach(x=>caja.append(x))};
const subir=()=>{const y=caja.getBoundingClientRect().top+scrollY-90;if(Math.abs(scrollY-y)>40)window.scrollTo({top:y,behavior:'smooth'})};
function entrar(){const f=el('form','lg-form');f.innerHTML='<div class="lg-cab"></div><div class="lg-dos"><div><label for="lg-n">Tu primer nombre</label><input id="lg-n" maxlength="20" autocomplete="given-name" required></div><div><label for="lg-a">Apellido</label><input id="lg-a" maxlength="20" autocomplete="family-name"></div></div><p class="lg-chico">En la tabla solo se ve tu nombre y la inicial del apellido: «Ana L.». Sin correo y sin cuenta.</p><p class="lg-err" hidden></p><button class="btn acento" type="submit">Entrar a la liga</button>';
const cab=f.querySelector('.lg-cab');cab.append(img('feliz'));const t=el('div');t.append(el('b','','Entra a la liga del '+D.examen));t.append(el('p','lg-chico','Te toca un grupo de hasta 30 personas que se preparan para el mismo examen.'));cab.append(t);
f.onsubmit=e=>{e.preventDefault();const er=f.querySelector('.lg-err');er.hidden=true;api('entrar',{nombre:f.querySelector('#lg-n').value,apellido:f.querySelector('#lg-a').value}).then(j=>{yo={token:j.token,nombre:j.jugador.nombre};guardar(yo);cargar()}).catch(x=>{er.textContent=x.message;er.hidden=false})};pinta(f)}
function cargar(){api('estado',{app:D.app,token:yo&&yo.token}).then(j=>{E=j;if(!j.jugador){if(yo){yo=null;guardar(null)}return entrar()}panel()}).catch(x=>pinta(el('p','lg-err',x.message)))}
function panel(){const c=el('div');const cab=el('div','lg-cab');cab.append(img(E.racha>=3?'festejo':'tranquilo'));const t=el('div');const dv=el('p','lg-div','División');dv.prepend();const b=el('b','',E.divisionNombre);dv.append(b);t.append(el('b','',E.jugador.nombre),dv);cab.append(t);c.append(cab);
const ci=el('div','lg-cifras');[['XP de la semana',E.xp],['Lugar',E.lugar?E.lugar+'.º':'—'],['Racha',E.racha+(E.racha===1?' día':' días')]].forEach(([a,v])=>{const d=el('div');d.append(el('small','',a),el('b','',String(v)));ci.append(d)});c.append(ci);
c.append(el('p','lg-chico','Meta de hoy: '+Math.min(E.xpHoy,E.meta)+' de '+E.meta+' XP'));const m=el('div','lg-meta');const i=el('i');i.style.width=Math.min(100,E.xpHoy/E.meta*100)+'%';m.append(i);c.append(m);
c.append(el('p','lg-chico',E.xpHoy>=E.tope?'Ya llegaste al tope de XP de hoy ('+E.tope+'). Puedes seguir practicando; mañana vuelve a sumar.':'Tope de hoy: '+E.tope+' XP · La semana cierra en '+faltan(E.cierre)+'.'));
const bt=el('button','btn acento lg-bt','Jugar una ronda de '+E.preguntas+' preguntas');bt.onclick=()=>ronda(bt);c.append(bt);
if(!E.completo)c.append(el('p','lg-chico','Con el simulador completo las rondas son de 10 preguntas de todo el temario y suman hasta 400 XP al día.'));
const h=el('h2','',E.ambito==='general'?'Tu grupo (liga general)':'Tu grupo de la semana');h.style.marginTop='18px';c.append(h);
if(E.grupo.length)c.append(tabla(E.grupo,{ex:E.ambito==='general'}));else c.append(el('p','lg-chico','Juega tu primera ronda de la semana para entrar a un grupo.'));
{const l=el('div','lg-leyenda');if(E.grupo.some(f=>f.zona==='sube'))l.append(el('span','s','Sube el lunes'));if(E.grupo.some(f=>f.zona==='baja'))l.append(el('span','b','Baja el lunes'));if(l.children.length)c.append(l)}
if(E.ambito==='general')c.append(el('p','lg-chico','Cuando el '+D.examen+' junte suficientes jugadores tendrá su propia liga.'));
const sal=el('button','lg-salir','Salir de la liga');sal.type='button';sal.onclick=()=>{if(!confirm('Tu nombre dejará de verse en las tablas. ¿Salir de la liga?'))return;api('salir',{token:yo.token}).finally(()=>{yo=null;guardar(null);entrar()})};c.append(sal);
pinta(c)}
function ronda(bt){bt.disabled=true;api('ronda',{app:D.app,token:yo.token}).then(r=>{let i=0,suma=0,bien=0;
const una=()=>{const q=r.preguntas[i],c=el('div','lg-q');const s=el('p','lg-sec');s.append(el('span','',(q.rep?'Repaso · ':'')+q.s+(q.t?' · '+q.t:'')),el('span','',(i+1)+' de '+r.preguntas.length));c.append(s);
if(q.x&&r.lec[q.x]){const d=el('details');d.open=true;d.append(el('summary','',r.lec[q.x].t||'Lectura'));r.lec[q.x].p.forEach(p=>d.append(el('p','',p)));c.append(d)}
c.append(el('p','lg-enun',q.e));const ops=el('div','lg-ops');q.o.forEach((o,k)=>{const b=el('button');b.type='button';b.setAttribute('aria-label','ABCDE'[k]+'. '+o);b.append(el('b','','ABCDE'[k]),el('span','',o));b.onclick=()=>contestar(k,ops,c);ops.append(b)});c.append(ops);pinta(c);subir()};
const contestar=(k,ops,c)=>{[...ops.children].forEach(b=>b.disabled=true);api('responder',{token:yo.token,ronda:r.ronda,i,opcion:k}).then(x=>{suma+=x.xp;if(x.correcta)bien++;ops.children[x.k].classList.add('lg-ok');if(!x.correcta)ops.children[k].classList.add('lg-mal');
const fb=el('div','lg-fb');fb.append(img(x.correcta?'feliz':'pensando'));const t=el('div');const p=el('p');p.append(el('b','',x.correcta?'¡Bien! ':'Casi. '));if(x.xp)p.append(el('span','lg-xp','+'+x.xp+' XP'));else if(x.motivo==='rapido')p.append(el('span','','Muy rápido: esta no suma XP.'));else if(x.motivo==='tope')p.append(el('span','','Ya llegaste al tope de hoy.'));else if(!x.correcta)p.append(el('span','','Vuelve en tu repaso de mañana.'));t.append(p);
if(x.regla)t.append(el('p','',x.regla));if(!x.correcta&&x.pasos&&x.pasos.length){const ol=el('ol');x.pasos.forEach(z=>ol.append(el('li','',z)));t.append(ol)}if(x.metaCumplida)t.append(el('p','lg-xp','¡Cumpliste tu meta de hoy!'));fb.append(t);c.append(fb);
const sig=el('button','btn acento lg-bt',i+1<r.preguntas.length?'Siguiente':'Ver cómo quedé');sig.onclick=()=>{i++;if(i<r.preguntas.length)una();else fin()};c.append(sig);sig.focus({preventScroll:true})}).catch(x=>{c.append(el('p','lg-err',x.message));[...ops.children].forEach(b=>b.disabled=false)})};
const fin=()=>{const c=el('div');const cab=el('div','lg-cab');cab.append(img(bien>=r.preguntas.length*0.7?'festejo':'tranquilo'));const t=el('div');t.append(el('b','',bien+' de '+r.preguntas.length+' bien'),el('p','lg-xp','+'+suma+' XP'));cab.append(t);c.append(cab);const b=el('button','btn acento lg-bt','Ver mi liga');b.onclick=cargar;c.append(b);pinta(c);subir()};
una()}).catch(x=>{bt.disabled=false;caja.append(el('p','lg-err',x.message))})}
cargar()})();`;
