// Reglas de la Liga Vorka (dic 2026), sin base de datos: así se prueban solas y el panel las puede leer.
// Decisión de Brandon: SIN vidas. Nada se gasta ni se compra para practicar; la XP solo tiene tope diario.

export const LIGA = {
  grupo: 30,                 // personas por grupo semanal
  minPorExamen: 20,          // jugadores de un examen la semana pasada para que tenga su propia liga (si no: liga general)
  divisiones: ['Cachorro', 'Huella', 'Rastro', 'Aullido', 'Alfa'],
  preguntas: { gratis: 5, completo: 10 },   // preguntas por ronda
  tope: { gratis: 150, completo: 400 },     // XP máxima por día (después se sigue practicando, sin XP)
  meta: 50,                  // meta diaria de XP: el día cuenta para la racha
  xpPorDificultad: { 1: 10, 2: 15, 3: 20 },
  bonoRepaso: 5,             // acertar una pregunta que habías fallado (repaso)
  segundosMin: 4,            // contestar más rápido que esto no da XP (nadie lee y piensa en menos)
  minXpParaSubir: 60,        // para subir de división hay que haber jugado de verdad
  repasoMax: 0.4,            // parte de cada ronda que puede ser repaso de errores
  cajas: [1, 3, 7, 14],      // días hasta volver a ver una pregunta según su caja (repetición espaciada)
  rondasDia: 40,             // rondas por día por jugador (antiabuso; no bloquea la práctica normal)
};

const DIA = 864e5;
// México dejó el horario de verano en 2022: el centro del país está siempre en UTC−6
const MX = -6 * 36e5;
export const diaMX = (ms = Date.now()) => new Date(ms + MX).toISOString().slice(0, 10);
// Lunes de la semana (la liga se reinicia el lunes a las 0:00 del centro de México)
export function semanaDe(ms = Date.now()) {
  const d = new Date(ms + MX);
  const lunes = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()) - ((d.getUTCDay() + 6) % 7) * DIA);
  return lunes.toISOString().slice(0, 10);
}
export const semanaAnterior = semana => new Date(Date.parse(`${semana}T00:00:00Z`) - 7 * DIA).toISOString().slice(0, 10);
// Milisegundos (reales) en que cierra la semana: el lunes siguiente a las 0:00 del centro de México
export const cierreDe = semana => Date.parse(`${semana}T00:00:00Z`) + 7 * DIA - MX;
export const sumarDias = (dia, n) => new Date(Date.parse(`${dia}T12:00:00Z`) + n * DIA).toISOString().slice(0, 10);

export const nombreDivision = d => LIGA.divisiones[Math.min(Math.max(1, d), LIGA.divisiones.length) - 1];

// Peso de cada sección como en el examen real: su parte de las preguntas × número de secciones (1 = peso promedio).
// Si el examen cambia por área (UNAM, IPN, EXANI-II, EXCOBA) se promedian las áreas. Tope 0.5–2 para que nada se dispare.
export function pesosExamen(banco) {
  const cuenta = {};
  if (Array.isArray(banco.AREAS) && banco.AREAS.length) {
    for (const a of banco.AREAS) for (const m of a.materias || []) cuenta[m.id] = (cuenta[m.id] || 0) + (Number(m.reactivos) || 0) / banco.AREAS.length;
  } else {
    for (const s of banco.SECCIONES_EXAMEN || banco.SECCIONES || []) cuenta[s.id] = Number(s.reactivos) || 0;
  }
  const ids = Object.keys(cuenta).filter(k => cuenta[k] > 0);
  const total = ids.reduce((t, k) => t + cuenta[k], 0);
  const out = {};
  for (const k of ids) out[k] = Math.round(Math.min(2, Math.max(0.5, cuenta[k] / total * ids.length)) * 100) / 100;
  return out;
}

// XP de una respuesta. motivo dice por qué no dio XP (rápido o tope del día).
export function xpRespuesta({ correcta, dif, peso = 1, repaso = false, segundos, xpHoy = 0, completo = false }) {
  if (!correcta) return { xp: 0 };
  if (segundos != null && segundos < LIGA.segundosMin) return { xp: 0, motivo: 'rapido' };
  const tope = completo ? LIGA.tope.completo : LIGA.tope.gratis;
  const base = Math.round((LIGA.xpPorDificultad[dif] || LIGA.xpPorDificultad[2]) * peso) + (repaso ? LIGA.bonoRepaso : 0);
  const xp = Math.max(0, Math.min(base, tope - xpHoy));
  return xp > 0 ? { xp } : { xp: 0, motivo: 'tope' };
}

// Repetición espaciada: fallar regresa a la caja 0 (mañana); acertar en repaso sube de caja. null = ya se aprendió (sale del repaso).
export function siguienteRepaso(caja, correcta, hoy) {
  if (!correcta) return { caja: 0, proximo: sumarDias(hoy, LIGA.cajas[0]) };
  const c = caja + 1;
  return c >= LIGA.cajas.length ? null : { caja: c, proximo: sumarDias(hoy, LIGA.cajas[c]) };
}

// Al cerrar la semana: cuántos suben y cuántos bajan en un grupo de n personas de la división d.
// Con pocos jugadores no baja nadie (no se castiga a quien juega en un grupo chico) y siempre puede subir el primero.
export function movimientos(n, division) {
  const max = LIGA.divisiones.length;
  const sube = division >= max ? 0 : n >= 5 ? Math.ceil(n * 0.2) : n >= 2 ? 1 : 0;
  const baja = division <= 1 || n < 10 ? 0 : Math.floor(n * 0.2);
  return { sube, baja };
}
// Resultado de cada quien en un grupo ya ordenado por XP (mayor a menor)
export function cerrarGrupo(filas, division) {
  const { sube, baja } = movimientos(filas.length, division);
  return filas.map((f, k) => {
    const resultado = k < sube && f.xp >= LIGA.minXpParaSubir ? 'sube' : k >= filas.length - baja ? 'baja' : 'queda';
    return { ...f, lugar: k + 1, resultado, siguiente: division + (resultado === 'sube' ? 1 : resultado === 'baja' ? -1 : 0) };
  });
}

// Racha: días seguidos (hasta hoy o ayer) con la meta diaria cumplida
export function racha(dias, hoy) {
  const set = new Set(dias);
  let d = set.has(hoy) ? hoy : sumarDias(hoy, -1), n = 0;
  while (set.has(d)) { n++; d = sumarDias(d, -1); }
  return n;
}

// ---------- nombres: primer nombre + inicial del apellido, sin groserías ----------
// Lista corta a propósito: lo que se cuele se quita desde Vorka OS (Tienda › Liga).
const MALAS = ['puto', 'puta', 'pendej', 'verga', 'chinga', 'culer', 'culo', 'mierda', 'cabron', 'joto', 'marica', 'naco', 'zorra',
  'perra', 'pito', 'panocha', 'mamon', 'mamad', 'cagad', 'idiota', 'estupid', 'imbecil', 'nazi', 'hitler', 'violad', 'sexo', 'porno', 'vagina', 'coger', 'fuck', 'shit', 'bitch'];
const plano = s => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/0/g, 'o').replace(/1/g, 'i').replace(/3/g, 'e').replace(/4/g, 'a').replace(/5/g, 's').replace(/[^a-zñ]/g, '');
export const nombreGrosero = s => { const p = plano(String(s || '')); return MALAS.some(m => p.includes(m)); };
export function nombreLiga(nombre, apellido = '') {
  const p = String(nombre ?? '').normalize('NFC').trim().split(/\s+/)[0] || '';
  const limpio = [...p].filter(c => /[\p{L}\p{M}'-]/u.test(c)).join('').slice(0, 16);
  if (limpio.length < 2 || nombreGrosero(limpio)) return null;
  const ini = [...String(apellido ?? '').normalize('NFC').trim()].find(c => /\p{L}/u.test(c)) || '';
  return { nombre: limpio[0].toLocaleUpperCase('es-MX') + limpio.slice(1).toLocaleLowerCase('es-MX'), inicial: ini.toLocaleUpperCase('es-MX') };
}
export const nombreVisible = j => j.inicial ? `${j.nombre} ${j.inicial}.` : j.nombre;
