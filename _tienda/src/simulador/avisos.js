// Avisos de racha (dic 2026, Brandon: «notificaciones creativas para cuando no han practicado, como las de Duolingo»).
// Los manda el lobito de cada quien (su nombre, su pelaje y su cara) para que regresen a practicar y no pierdan la racha.
//
// Reglas (todas en hora del centro de México; nunca antes de las 9 ni después de las 21):
// - Quién: quien practicó algún simulador en los últimos 30 días y sigue con acceso (simulador o solo la Liga). Si ya practicó
//   hoy, no se le manda nada.
// - Cuándo: a la hora en que suele practicar (la más repetida de sus días; si no hay, 6 de la tarde) va el aviso del día.
//   Racha en peligro (practicó ayer) y racha de 2 o más: otro a las 8 de la noche, cuando empieza la Hora del lobo (doble
//   XP); si su hora es las 8, ese va a las 9. Máximo 2 al día.
// - Qué: ayer practicó → «racha en peligro»; se le acaba de apagar → «perdiste tu racha»; sin practicar 3, 5, 7, 14 y 21
//   días → avisos cada vez más espaciados; a los 30 días, uno de despedida («parece que estos avisos no te ayudan») y ya no
//   se le escribe hasta que vuelva. El domingo a las 6 de la tarde, a quien jugó la Liga esa semana: «la semana cierra hoy».
// - Por dónde: push a sus dispositivos (simulador_push, cualquier simulador). Quien no tiene push recibe correo, solo de los
//   avisos que valen la pena (racha de 3 o más en peligro o perdida, 3, 7 y 14 días sin practicar y la despedida), uno al
//   día como máximo, con liga para darse de baja (/tienda/simulador-avisos).
// - Con plan de estudio y recordatorios (estudio.js), en sus días de estudio ese recordatorio ocupa el aviso del día.
import { one, all, run, json, fail } from '../util.js';
import { llavesPush, mandarPush } from '../puntos-push.js';
import { marco, enviar, boton, P, esc } from '../correo.js';
import { pagina } from '../paginas.js';
import { GRATIS } from './gratis.js';
import { RUTA_MANADA, PELAJES, PLAYERAS } from './lobo.js';
import { enMexico } from './estudio.js';
import { LIGA, movimientos, nombreVisible } from './liga-reglas.js';

const HORA_BASE = 18, HORA_LOBO = 20, HORA_LIGA = 18, MIN = 9, MAX = 21, VENTANA = 30;
export const ESCALONES = [3, 5, 7, 14, 21];
const POR_CORRIDA = 400;
const enc = new TextEncoder();

const sumarDias = (d, n) => new Date(Date.parse(`${d}T12:00:00Z`) + n * 864e5).toISOString().slice(0, 10);
const diasEntre = (a, b) => Math.round((Date.parse(`${b}T12:00:00Z`) - Date.parse(`${a}T12:00:00Z`)) / 864e5);
// Hora del centro de México de una marca ISO (México ya no cambia de horario: UTC−6)
const horaMX = iso => (new Date(iso).getUTCHours() + 18) % 24;

// Racha que se ve en la app (simulador/logica.js › racha): días seguidos que terminan hoy o ayer
export function rachaDe(dias, hoy) {
  const s = new Set(dias);
  let d = s.has(hoy) ? hoy : sumarDias(hoy, -1), n = 0;
  while (s.has(d)) { n++; d = sumarDias(d, -1); }
  return n;
}
// La racha que terminó en su último día de práctica (para «perdiste tu racha de N días»)
export function rachaHasta(dias, ultimo) { return rachaDe(dias, ultimo); }

// Hora a la que suele practicar: la más repetida (desempate: la más tarde), dentro de 9 a 20
export function horaHabitual(horas) {
  if (!horas.length) return HORA_BASE;
  const n = {}; for (const h of horas) n[h] = (n[h] || 0) + 1;
  const h = Number(Object.keys(n).sort((a, b) => n[b] - n[a] || b - a)[0]);
  return Math.min(Math.max(h, MIN), MAX - 1);
}

// ¿Qué aviso le toca a esta hora? { tipo, canal: 'dia'|'noche'|'liga' } o null.
// e: { hoy, hora, semana, ultimo, racha (la de ayer), rachaPerdida, hora_habitual, liga: { xp } | null, estudioHoy, enviados: [canales de hoy], adios }
export function avisoQueToca(e) {
  const { hoy, hora, semana } = e;
  if (hora < MIN || hora > MAX || !e.ultimo || e.ultimo >= hoy || e.adios) return null;
  const faltan = diasEntre(e.ultimo, hoy);                 // 1 = practicó ayer
  if (faltan > VENTANA) return null;
  const ya = new Set(e.enviados || []);
  if (ya.size >= 2) return null;
  // Domingo: cierre de la semana de la Liga (cuenta como el aviso del día)
  if (semana === 0 && hora === HORA_LIGA && e.liga?.xp > 0 && !ya.has('liga') && !ya.has('dia')) return { tipo: 'liga', canal: 'liga' };
  const H = e.hora_habitual ?? HORA_BASE;
  if (hora === H && !ya.has('dia') && !ya.has('liga')) {
    if (faltan === 1) return e.estudioHoy ? null : { tipo: 'riesgo', canal: 'dia' };
    if (faltan === 2) return { tipo: e.rachaPerdida >= 2 ? 'perdida' : 'inactivo', canal: 'dia', paso: 2 };
    if (ESCALONES.includes(faltan)) return { tipo: 'inactivo', canal: 'dia', paso: faltan };
    if (faltan === VENTANA) return { tipo: 'adios', canal: 'dia' };
    return null;
  }
  const noche = H >= HORA_LOBO ? HORA_LOBO + 1 : HORA_LOBO;
  if (hora === noche && faltan === 1 && e.racha >= 2 && !ya.has('noche')) return { tipo: noche === HORA_LOBO ? 'lobo' : 'ultima', canal: 'noche' };
  return null;
}

// ---------- los textos: el lobito habla ----------
// {n} nombre, {l} lobito, {r} racha, {r1} racha + 1, {rp} racha perdida, {d} días sin practicar, {x} examen
const T = {
  riesgo: [
    ['🔥 Tu racha de {r} días está en peligro', '{L} ya tiene la mochila puesta. Una lección de 5 minutos y la salvas.'],
    ['{L} está viendo la puerta 👀', 'Todavía no practicas hoy. 10 preguntas y le alegras el día.'],
    ['Pssst, {n}', 'Hoy toca. Tu racha de {r} días no se cuida sola.'],
    ['{r} días seguidos. ¿Lo dejamos en {r}?', 'Si practicas hoy, mañana serían {r1}. Entra 5 minutos.'],
    ['Esto no es un simulacro… bueno, sí 😅', 'Unas preguntas de {x} y tu racha de {r} días sigue viva.'],
    ['{L} hizo su tarea. ¿Y tú?', 'Tu racha de {r} días te espera. Una lección y listo.'],
  ],
  riesgo1: [
    ['Ayer empezaste algo bueno 🌱', 'Practica hoy y tu racha pasa a 2 días. {L} ya está listo.'],
    ['Día 2 es el que cuenta', 'Cualquiera empieza; volver al día siguiente es lo difícil. 5 minutos y lo logras.'],
  ],
  lobo: [
    ['🐺 Empezó la Hora del lobo', 'Doble XP hasta las 9 y tu racha de {r} días sigue viva si juegas ahora.'],
    ['Auuuuu 🌙', 'Hora del lobo: doble XP. {L} no quiere empezar de cero mañana.'],
    ['Tu racha de {r} días pide auxilio', 'Es la Hora del lobo: una ronda rápida vale doble y la rescatas.'],
  ],
  ultima: [
    ['Última llamada para tu racha ⏰', 'Quedan pocas horas de hoy. {L} no quiere perder los {r} días.'],
    ['{L} sigue despierto esperándote', 'Una ronda antes de dormir y tu racha de {r} días amanece viva.'],
  ],
  perdida: [
    ['Tu racha se apagó 🥲', 'Llegaste a {rp} días. Hoy empiezas una nueva, y la de antes ya demostró que puedes.'],
    ['{L} está aullando bajito', 'Se perdió la racha de {rp} días. ¿La volvemos a encender hoy?'],
    ['{rp} días no se olvidan', 'La racha se reinició, lo que aprendiste no. Regresa hoy y arranca la siguiente.'],
  ],
  inactivo2: [
    ['{L} pregunta por ti', 'Ayer no practicaste. Hoy es buen día para regresar: una lección corta.'],
    ['¿Se te pasó ayer?', 'Pasa. Lo importante es volver hoy. {L} te guardó tu lugar.'],
  ],
  inactivo3: [
    ['Hace 3 días que no te vemos', '{L} ya acomodó tus temas débiles. 5 minutos y retomas.'],
    ['3 días sin práctica 😶', 'Lo que estudiaste sigue fresco, pero no por mucho. Un repaso rápido hoy.'],
  ],
  inactivo5: [
    ['¿Todo bien, {n}?', 'Tu examen no se va a mover de fecha. Tú sí puedes moverte: una lección hoy.'],
    ['{L} ya se aburrió de esperar', '5 días sin practicar. Regresa con 10 preguntas, sin presión.'],
  ],
  inactivo7: [
    ['Una semana sin practicar', 'Lo que estudiaste sigue ahí, pero se enfría. Un repaso rápido y vuelve a estar fresco.'],
    ['7 días. {L} ya contó cada uno', 'Regresa hoy y empieza una racha nueva. La primera lección es la más fácil.'],
  ],
  inactivo14: [
    ['{L} te sigue guardando el lugar', 'Dos semanas. Regresa con 10 preguntas, a tu ritmo.'],
    ['Tu progreso sigue aquí', 'No se perdió nada de lo que hiciste. Retómalo hoy con una lección corta.'],
  ],
  inactivo21: [
    ['Te extrañamos en la manada 🐺', 'Tu progreso se quedó guardado. Hoy sería buen día para volver.'],
    ['¿Sigues preparándote para {x}?', 'Si sí, {L} está listo para retomar contigo. Si ya lo presentaste, ¡cuéntanos cómo te fue!'],
  ],
  adios: [
    ['Parece que estos avisos no te ayudan', 'Así que ya no te vamos a mandar más. {L} se queda aquí esperándote. 🐺💔'],
  ],
  liga: [
    ['La semana de la Liga cierra hoy 🏆', '{zona}'],
  ],
};
// Para que no repita el mismo texto: elige por correo + día (estable en la misma hora, distinto cada día)
function elegir(lista, semilla) {
  let h = 2166136261;
  for (const c of semilla) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); }
  return lista[(h >>> 0) % lista.length];
}
const CARA = { riesgo: 'uy', riesgo1: 'feliz', lobo: 'sorprendido', ultima: 'uy', perdida: 'cansado', inactivo: 'pensando', adios: 'cansado', liga: 'festejo' };
// Imagen del lobito de cada quien con la cara del aviso (Android la muestra; iPhone usa el ícono de la app)
export function caraLobo(lobo, tipo) {
  const p = PELAJES[lobo?.pelaje] ? lobo.pelaje : 'gris', pl = PLAYERAS[lobo?.playera] ? lobo.playera : 'morado';
  return `${RUTA_MANADA}lobito-${p}-${pl}-${CARA[tipo] || 'tranquilo'}.webp`;
}

// El texto del aviso: { titulo, cuerpo }. d: { tipo, paso, n, lobo, racha, rachaPerdida, examen, faltanExamen, liga, hoy, email }
export function textoAviso(d) {
  const clave = d.tipo === 'inactivo' ? `inactivo${d.paso}` : d.tipo === 'riesgo' && d.racha < 2 ? 'riesgo1' : d.tipo;
  const [t, c] = elegir(T[clave] || T.inactivo3, `${d.email}|${d.hoy}|${clave}`);
  const nomLobo = d.lobo || 'Tu lobito';
  const vars = { n: d.n || 'oye', l: nomLobo, L: nomLobo, r: d.racha, r1: d.racha + 1, rp: d.rachaPerdida, d: d.paso, x: d.examen || 'tu examen', zona: zonaLiga(d.liga) };
  const poner = s => s.replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? '');
  let cuerpo = poner(c);
  // Cuenta regresiva del examen, si la sabemos y está cerca (no en la despedida ni en la Liga)
  if (d.faltanExamen > 1 && d.faltanExamen <= 60 && !['adios', 'liga'].includes(d.tipo)) cuerpo += ` Faltan ${d.faltanExamen} días para tu examen.`;
  return { titulo: poner(t).slice(0, 80), cuerpo: cuerpo.slice(0, 220) };
}
// El domingo: dónde va en su grupo y qué le falta
export function zonaLiga(l) {
  if (!l) return '';
  const { sube, baja } = movimientos(l.n, l.division);
  const sig = LIGA.divisiones[l.division] || '';      // divisiones[division] = la que sigue (division empieza en 1)
  if (sube && l.lugar <= sube) return `Vas en el lugar ${l.lugar} de tu grupo. Una ronda más y aseguras subir a ${sig} a medianoche.`;
  if (baja && l.lugar > l.n - baja) return `Vas en el lugar ${l.lugar} y estás en zona de bajar. Juega una ronda antes de medianoche.`;
  if (sube && l.arriba != null) return `Vas en el lugar ${l.lugar}. Te faltan ${l.arriba} XP para entrar a la zona de subir a ${sig}.`;
  return `Vas en el lugar ${l.lugar} de tu grupo. Cierra a medianoche: una ronda más puede moverte.`;
}

// ---------- el cron de cada hora ----------
const primerNombre = s => { const p = String(s || '').trim().split(/\s+/)[0] || ''; return p ? p[0].toLocaleUpperCase('es-MX') + p.slice(1).toLocaleLowerCase('es-MX') : ''; };
const interno = e => /@vorka\.mx$/i.test(e) || /prueba/i.test(e);
const CORREO_SI = new Set(['riesgo3', 'perdida', 'inactivo3', 'inactivo7', 'inactivo14', 'adios']);

export async function avisosRacha(env, fecha = new Date(), sims = []) {
  const { dia: hoy, hora, semana } = enMexico(fecha);
  const out = { revisados: 0, push: 0, correos: 0 };
  if (hora < MIN || hora > MAX) return out;
  const desde = sumarDias(hoy, -(VENTANA + 31));
  // Todos los días de práctica recientes (una vuelta a D1). Se agrupan por correo.
  const filas = await all(env, 'SELECT email, app, dia, created_at FROM simulador_dias WHERE dia >= ? ORDER BY dia DESC LIMIT 50000', desde);
  const por = new Map();
  for (const f of filas) {
    const e = f.email.toLowerCase();
    let x = por.get(e); if (!x) por.set(e, x = { email: e, dias: new Set(), porApp: {}, horas: [], ultimo: null, app: null });
    x.dias.add(f.dia); (x.porApp[f.app] ||= new Set()).add(f.dia);
    if (x.horas.length < 40) x.horas.push(horaMX(f.created_at));
    if (!x.ultimo || f.dia > x.ultimo) { x.ultimo = f.dia; x.app = f.app; }
  }
  const estados = (await all(env, 'SELECT * FROM simulador_avisos').catch(() => [])).reduce((m, a) => m.set(a.email, a), new Map());
  // Domingo 6 pm: quién jugó la Liga esta semana (una vuelta a D1)
  const enLiga = semana === 0 && hora === HORA_LIGA ? new Set((await all(env, `SELECT DISTINCT lower(j.email) email FROM liga_semanas s JOIN liga_jugadores j ON j.id = s.jugador_id
    WHERE s.semana = ? AND s.xp > 0`, sumarDias(hoy, -6)).catch(() => [])).map(r => r.email)) : null;
  // Primero, sin tocar D1: a quién le toca algo a esta hora
  const tocan = [];
  for (const x of por.values()) {
    if (interno(x.email) || !x.ultimo || x.ultimo >= hoy) continue;
    const st = estados.get(x.email);
    const diasApp = [...x.porApp[x.app]];
    const e = { hoy, hora, semana, ultimo: x.ultimo, racha: rachaDe(diasApp, sumarDias(hoy, -1)), rachaPerdida: rachaHasta(diasApp, x.ultimo),
      hora_habitual: horaHabitual(x.horas), enviados: st?.dia === hoy ? String(st.canales || '').split(',').filter(Boolean) : [],
      adios: !!(st?.adios_at && st.adios_at >= x.ultimo), liga: enLiga?.has(x.email) ? { xp: 1 } : null };
    const t = avisoQueToca(e);
    if (t) tocan.push({ x, e, t, st });
  }
  out.revisados = tocan.length;
  if (!tocan.length) return out;
  let v = null;
  for (const { x, e, t, st } of tocan.slice(0, POR_CORRIDA)) {
    try {
      const sim = sims.find(s => s.APP === x.app);
      if (!sim) continue;
      const [acc, subs, lobo, nom, est, jug] = await Promise.all([
        sim.accesoPorCorreo(env, x.email).catch(() => null),
        all(env, 'SELECT * FROM simulador_push WHERE email = ?', x.email),
        one(env, 'SELECT datos FROM simulador_lobos WHERE email = ?', x.email).catch(() => null),
        one(env, 'SELECT nombre FROM simulador_nombres WHERE email = ?', x.email).catch(() => null),
        one(env, `SELECT CASE WHEN e.fecha_examen >= ? THEN e.fecha_examen ELSE MAX(COALESCE(e.fecha_examen, ''), COALESCE(f.fecha_examen, '')) END fecha_examen, COALESCE(e.dias, '') dias, COALESCE(e.recordatorios, 0) recordatorios FROM (SELECT ? email, ? app) k
          LEFT JOIN simulador_estudio e ON e.email = k.email AND e.app = k.app LEFT JOIN simulador_examen f ON f.email = k.email AND f.app = k.app`, hoy, x.email, x.app).catch(() => null),
        t.tipo === 'liga' ? one(env, 'SELECT id FROM liga_jugadores WHERE email = ?', x.email).catch(() => null) : null,
      ]);
      if (!acc) continue;                                   // sin acceso vigente: no se le escribe
      if (t.tipo === 'riesgo' && est?.recordatorios && est.dias.split(',').map(Number).includes(semana)) continue;
      let liga = null;
      if (t.tipo === 'liga') {
        liga = jug ? await lugarEnLiga(env, jug.id, x.app, hoy) : null;
        if (!liga) continue;
      }
      let lb = null; try { lb = lobo ? JSON.parse(lobo.datos) : null; } catch { }
      const faltanExamen = est?.fecha_examen ? diasEntre(hoy, est.fecha_examen) : null;
      const d = { tipo: t.tipo, paso: t.paso, email: x.email, hoy, n: primerNombre(nom?.nombre || acc.orden?.nombre), lobo: lb?.nombre || '',
        racha: e.racha, rachaPerdida: e.rachaPerdida, examen: GRATIS[x.app]?.examen || '', faltanExamen, liga };
      const { titulo, cuerpo } = textoAviso(d);
      const url = t.tipo === 'liga' || t.tipo === 'lobo' ? `${sim.RUTA}/liga/` : `${sim.RUTA}/?app=1`;
      let mandado = false;
      if (subs.length) {
        v ||= await llavesPush(env);
        const datos = { titulo, cuerpo, url, tag: 'racha', icono: caraLobo(lb, t.tipo) };
        for (const s of subs) if (await enviarSub(env, v, s, datos)) { mandado = true; out.push++; }
      }
      const claveCorreo = t.tipo === 'riesgo' ? (e.racha >= 3 ? 'riesgo3' : '') : t.tipo === 'inactivo' ? `inactivo${t.paso}` : t.tipo;
      if (!mandado && !st?.correo_baja && st?.correo_dia !== hoy && CORREO_SI.has(claveCorreo)) {
        const c = await correoAviso(env, { ...d, loboDatos: lb, titulo, cuerpo, url: `${env.SITE_URL || 'https://vorka.mx'}${url}`, sim });
        const r = await enviar(env, { para: x.email, asunto: c.asunto, html: c.html, texto: c.texto, idempotencia: `racha-${x.email}-${hoy}` }).catch(er => ({ error: er?.message }));
        if (!r?.error) { out.correos++; mandado = 'correo'; }
      }
      const canales = [...new Set([...e.enviados, t.canal])].join(',');
      await run(env, `INSERT INTO simulador_avisos (email, dia, canales, ultimo_tipo, correo_dia, adios_at, actualizado) VALUES (?,?,?,?,?,?,?)
        ON CONFLICT(email) DO UPDATE SET dia = excluded.dia, canales = excluded.canales, ultimo_tipo = excluded.ultimo_tipo,
          correo_dia = COALESCE(excluded.correo_dia, simulador_avisos.correo_dia), adios_at = COALESCE(excluded.adios_at, simulador_avisos.adios_at), actualizado = excluded.actualizado`,
        x.email, hoy, canales, t.tipo, mandado === 'correo' ? hoy : null, t.tipo === 'adios' && mandado ? hoy : null, new Date().toISOString());
    } catch (er) { console.error('avisos: racha', x.email.replace(/^(.).*@/, '$1…@'), er?.message); }
  }
  return out;
}

// Lugar del jugador en su grupo de esta semana (para el aviso del domingo), o null si no jugó
async function lugarEnLiga(env, jugador, app, hoy) {
  const lunes = sumarDias(hoy, -((new Date(`${hoy}T12:00:00Z`).getUTCDay() + 6) % 7));
  const s = await one(env, 'SELECT grupo_id, division, xp FROM liga_semanas WHERE semana = ? AND jugador_id = ? ORDER BY xp DESC LIMIT 1', lunes, jugador);
  if (!s || !s.xp) return null;
  const g = await all(env, 'SELECT xp FROM liga_semanas WHERE grupo_id = ? ORDER BY xp DESC', s.grupo_id);
  const lugar = 1 + g.filter(r => r.xp > s.xp).length, n = g.length;
  const { sube } = movimientos(n, s.division);
  const corte = sube ? g[sube - 1]?.xp : null;
  return { lugar, n, division: s.division, xp: s.xp, arriba: corte != null && lugar > sube ? corte - s.xp + 1 : null };
}

async function enviarSub(env, v, sub, datos) {
  try {
    const r = await mandarPush(v, sub, datos, { ttl: 4 * 3600 });
    if (r.status === 404 || r.status === 410) await run(env, 'DELETE FROM simulador_push WHERE id = ?', sub.id);
    else await run(env, `UPDATE simulador_push SET ${r.ok ? 'ultimo_ok' : 'ultimo_error'} = ? WHERE id = ?`, new Date().toISOString(), sub.id);
    return r.ok;
  } catch (e) { console.error('avisos: push', e?.message); return false; }
}

// ---------- Comunidad: te mandaron ánimo, te retaron o te contestaron un reto ----------
// Solo a quien lo activó en Comunidad (simulador_avisos.comunidad) y tiene push. De 8:00 a 21:59; lo que llega de noche sale
// a las 9 de la mañana (avisosComunidad). El ánimo avisa una vez al día (la primera); cada reto, una vez.
const DESDE_COM = 8, HASTA_COM = 21, MANANA = 9;
export async function avisarComunidad(env, sims, { para, app, titulo, cuerpo, tag }, ahora = Date.now()) {
  try {
    const { hora } = enMexico(new Date(ahora));
    if (hora < DESDE_COM || hora > HASTA_COM) return 0;
    const j = await one(env, 'SELECT lower(j.email) email, l.datos lobo FROM liga_jugadores j JOIN simulador_avisos a ON a.email = lower(j.email) AND a.comunidad = 1 LEFT JOIN simulador_lobos l ON l.email = lower(j.email) WHERE j.id = ?', para);
    const sim = j && (sims.find(s => s.APP === app) || sims[0]);
    if (!sim) return 0;
    const subs = await all(env, 'SELECT * FROM simulador_push WHERE lower(email) = ?', j.email);
    if (!subs.length) return 0;
    let lb = null; try { lb = JSON.parse(j.lobo || 'null'); } catch { }
    const v = await llavesPush(env), datos = { titulo: titulo.slice(0, 80), cuerpo: cuerpo.slice(0, 220), url: `${sim.RUTA}/liga/comunidad/`, tag, icono: caraLobo(lb, 'liga') };
    let n = 0; for (const s of subs) if (await enviarSub(env, v, s, datos)) n++;
    return n;
  } catch (e) { console.error('avisos: comunidad', e?.message); return 0; }
}
// 9 de la mañana: lo que llegó entre las 22:00 de ayer y las 8:00 de hoy y siga sin verse
export async function avisosComunidad(env, fecha = new Date(), sims = []) {
  const { dia, hora } = enMexico(fecha), out = { revisados: 0, push: 0 };
  if (hora !== MANANA) return out;
  const hasta = `${dia}T14:00:00.000Z`, desde = `${dia}T04:00:00.000Z`;   // 8:00 de hoy y 22:00 de ayer, centro de México
  const [retos, animos] = await Promise.all([
    all(env, `SELECT r.para_id para, r.para_app app, r.de_aciertos, d.nombre, d.inicial FROM liga_retos r JOIN liga_jugadores d ON d.id = r.de_id JOIN liga_jugadores j ON j.id = r.para_id
      JOIN simulador_avisos a ON a.email = lower(j.email) AND a.comunidad = 1 JOIN liga_rondas o ON o.id = r.de_ronda
      WHERE r.estado = 'pendiente' AND o.terminada_at >= ? AND o.terminada_at < ? AND COALESCE(j.comunidad_vista, '') < o.terminada_at LIMIT 200`, desde, hasta),
    all(env, `SELECT r.para_id para, d.nombre, d.inicial, (SELECT s.app FROM liga_semanas s WHERE s.jugador_id = r.para_id ORDER BY s.actualizado DESC LIMIT 1) app FROM liga_reacciones r
      JOIN liga_jugadores d ON d.id = r.de_id JOIN liga_jugadores j ON j.id = r.para_id JOIN simulador_avisos a ON a.email = lower(j.email) AND a.comunidad = 1
      WHERE r.creado >= ? AND r.creado < ? AND COALESCE(j.comunidad_vista, '') < r.creado GROUP BY r.para_id LIMIT 200`, desde, hasta),
  ]);
  const conReto = new Set(retos.map(r => r.para));
  for (const r of retos) { out.revisados++; out.push += await avisarComunidad(env, sims, { para: r.para, app: r.app, ...textoReto(nombreVisible(r), r.de_aciertos) }, fecha.getTime()); }
  for (const r of animos) if (!conReto.has(r.para)) { out.revisados++; out.push += await avisarComunidad(env, sims, { para: r.para, app: r.app, titulo: `${nombreVisible(r)} te mandó ánimo`, cuerpo: 'Entra a Comunidad y regrésaselo.', tag: 'animo' }, fecha.getTime()); }
  return out;
}
export const textoReto = (rival, aciertos) => ({ titulo: `${rival} te retó`, cuerpo: `Sacó ${aciertos ?? 0} de 10. Tienes 48 horas para superarle.`, tag: 'reto' });

// ---------- correo ----------
async function firmar(env, txt) {
  if (!env.DOWNLOAD_TOKEN_SECRET) throw new Error('Falta DOWNLOAD_TOKEN_SECRET');
  const k = await crypto.subtle.importKey('raw', enc.encode(env.DOWNLOAD_TOKEN_SECRET), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return [...new Uint8Array(await crypto.subtle.sign('HMAC', k, enc.encode(txt)))].map(b => b.toString(16).padStart(2, '0')).join('').slice(0, 32);
}
const b64u = s => btoa(String.fromCharCode(...enc.encode(s))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const deB64u = s => new TextDecoder().decode(Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)));
export const ligaBajaAvisos = async (env, email) => `${env.SITE_URL || 'https://vorka.mx'}/tienda/simulador-avisos?e=${b64u(email)}&s=${await firmar(env, `avisos:${email}`)}`;

export async function correoAviso(env, d) {
  const baja = await ligaBajaAvisos(env, d.email);
  const img = `${env.SITE_URL || 'https://vorka.mx'}${caraLobo(d.loboDatos, d.tipo)}`;
  const html = marco(d.titulo, `<p style="text-align:center;margin:0 0 8px"><img src="${esc(img)}" width="120" height="120" alt="${esc(d.lobo || 'Tu lobito')}" style="display:inline-block"></p>
<p style="${P};text-align:center">${esc(d.cuerpo)}</p>
${boton(d.url, d.tipo === 'adios' ? 'Volver a practicar' : d.tipo === 'liga' ? 'Ir a la Liga' : 'Practicar ahora')}
<p style="${P};color:#8b8790;font-size:13px;text-align:center">Te escribe tu lobito porque tienes el ${esc(d.sim.titulo || 'simulador')}. Si no quieres estos avisos por correo, <a href="${esc(baja)}" style="color:#8b8790;text-decoration:underline">desactívalos aquí</a>.</p>`, { etiqueta: 'Tu racha' });
  const texto = `${d.titulo}\n\n${d.cuerpo}\n\n${d.url}\n\nSi no quieres estos avisos por correo: ${baja}`;
  return { asunto: d.titulo, html, texto };
}

// /tienda/simulador-avisos?e=&s=: GET pide confirmar (los revisores de correo abren las ligas solos), POST desactiva
export async function bajaAvisos(request, env, url) {
  let email = '';
  try { email = deB64u(String(url.searchParams.get('e') || '')).toLowerCase(); } catch { }
  const s = String(url.searchParams.get('s') || '');
  const valida = /^[^\s@]+@[^\s@]+$/.test(email) && /^[0-9a-f]{32}$/.test(s) && s === await firmar(env, `avisos:${email}`);
  const pag = (titulo, texto, extra = '', status = 200) => pagina({ titulo: 'Avisos del simulador · Vorka México', ruta: '/tienda/', noindex: true, status, headers: { 'referrer-policy': 'same-origin' },
    cuerpo: `<section class="t-aviso" style="max-width:560px;margin:60px auto;padding:0 20px;text-align:center"><h1>${titulo}</h1><p>${texto}</p>${extra}</section>` });
  if (!valida) return pag('Esta liga no es válida', 'Si ya no quieres nuestros correos, escríbenos a <a href="mailto:hola@vorka.mx">hola@vorka.mx</a>.', '', 404);
  if (request.method === 'POST') {
    await run(env, `INSERT INTO simulador_avisos (email, correo_baja, actualizado) VALUES (?, 1, ?) ON CONFLICT(email) DO UPDATE SET correo_baja = 1, actualizado = excluded.actualizado`, email, new Date().toISOString());
    return pag('Listo, ya no te escribimos', 'No te mandaremos más correos del simulador (avisos de racha y novedades). Si los quieres de vuelta, actívalos en tu simulador, en «Avisos de tu racha».');
  }
  return pag('¿Desactivar los avisos por correo?', 'Dejamos de mandarte correos cuando tu racha esté en peligro. Tu simulador y tu progreso siguen igual.',
    '<form method="post"><button class="btn tinta" type="submit">Sí, desactivarlos</button></form>');
}

// /api/<app>/avisos: GET { pub, suscripciones, correo } · POST { correo: bool }
export async function rutaAvisos(req, env, email) {
  if (req.method === 'POST') {
    const b = await req.json().catch(() => ({}));
    const t = new Date().toISOString();
    if (typeof b.comunidad === 'boolean') await run(env, `INSERT INTO simulador_avisos (email, comunidad, actualizado) VALUES (?,?,?) ON CONFLICT(email) DO UPDATE SET comunidad = excluded.comunidad, actualizado = excluded.actualizado`, email, b.comunidad ? 1 : 0, t);
    if ('correo' in b || !('comunidad' in b)) await run(env, `INSERT INTO simulador_avisos (email, correo_baja, actualizado) VALUES (?,?,?) ON CONFLICT(email) DO UPDATE SET correo_baja = excluded.correo_baja, actualizado = excluded.actualizado`, email, b.correo ? 0 : 1, t);
  } else if (req.method !== 'GET') return fail('Método no permitido', 405);
  const [st, n] = await Promise.all([one(env, 'SELECT correo_baja, comunidad FROM simulador_avisos WHERE email = ?', email), one(env, 'SELECT COUNT(*) n FROM simulador_push WHERE email = ?', email)]);
  return json({ pub: (await llavesPush(env)).pub, suscripciones: n.n, correo: !st?.correo_baja, comunidad: !!st?.comunidad }, 200, { 'cache-control': 'no-store' });
}
