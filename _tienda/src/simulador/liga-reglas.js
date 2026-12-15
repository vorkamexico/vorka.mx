// Reglas de la Liga Vorka (dic 2026), sin base de datos: así se prueban solas y el panel las puede leer.
// Decisión de Brandon: SIN vidas. Nada se gasta ni se compra para practicar; la XP solo tiene tope diario.

export const LIGA = {
  grupo: 10,                 // personas por grupo semanal (de la misma división: juegas contra quienes van a tu nivel)
  minPorExamen: 20,          // jugadores de un examen la semana pasada para que tenga su propia liga (si no: liga general)
  todosJuntos: 30,           // mientras la semana pasada jueguen menos que esto (sumando TODOS los simuladores), todos van en el
                             // mismo grupo: sin separar por examen ni por división (dic 2026, Brandon: «que no sea PAA con PAA sino
                             // todos con todos»). Cada quien conserva su división y sube o baja desde la suya.
  divisiones: ['Cachorro', 'Huella', 'Rastro', 'Aullido', 'Alfa'],
  preguntas: 10,             // preguntas por ronda del modo juego
  largoMax: 200,             // modo juego: solo preguntas cortas (letras del enunciado; cada opción, hasta la mitad)
  tope: 300,                 // XP máxima por día (después se sigue jugando, sin XP)
  meta: 50,                  // XP del día con la que el día cuenta en la racha del simulador (la del lobito)
  xpPorDificultad: { 1: 10, 2: 15, 3: 20 },
  combo: { desde: 3, bono: 5 }, // a partir del 3.er acierto seguido en la ronda, cada acierto da 5 XP más
  segundosMin: 1.2,          // entre una respuesta y la siguiente (incluye picar «Siguiente»): menos que esto es picar sin leer, no da XP.
                             // Era 3 s y castigaba a quien sí lee rápido (dic 2026); 1.2 s solo frena a quien pica al azar o a un bot.
  minXpParaSubir: 60,        // para subir de división hay que haber jugado de verdad
  rondasDia: 40,             // rondas por día por jugador (antiabuso; no bloquea el juego normal)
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

// XP de una respuesta. seguidas = aciertos seguidos en la ronda contando este. motivo dice por qué no dio XP.
// factor: 2 en la Hora del lobo. minSeg: en Relámpago se vale contestar más rápido.
export function xpRespuesta({ correcta, dif, peso = 1, seguidas = 1, segundos, xpHoy = 0, factor = 1, minSeg = LIGA.segundosMin }) {
  if (!correcta) return { xp: 0 };
  if (segundos != null && segundos < minSeg) return { xp: 0, motivo: 'rapido' };
  const base = (Math.round((LIGA.xpPorDificultad[dif] || LIGA.xpPorDificultad[2]) * peso) + (seguidas >= LIGA.combo.desde ? LIGA.combo.bono : 0)) * factor;
  const xp = Math.max(0, Math.min(base, LIGA.tope - xpHoy));
  return xp > 0 ? { xp } : { xp: 0, motivo: 'tope' };
}

// Al cerrar la semana: cuántos suben y cuántos bajan en un grupo de n personas de la división d.
// Con pocos jugadores no baja nadie (no se castiga a quien juega en un grupo chico) y siempre puede subir el primero.
export function movimientos(n, division) {
  const max = LIGA.divisiones.length;
  const sube = division >= max ? 0 : n >= 5 ? Math.ceil(n * 0.2) : n >= 2 ? 1 : 0;
  const baja = division <= 1 || n < 10 ? 0 : Math.floor(n * 0.2);
  return { sube, baja };
}
// Resultado de cada quien en un grupo ya ordenado por XP (mayor a menor).
// division 0 = grupo de todos juntos: cada fila trae su propia division (f.division); ahí nadie baja y sube quien no esté en la última.
export function cerrarGrupo(filas, division) {
  const { sube, baja } = movimientos(filas.length, division);
  const max = LIGA.divisiones.length;
  return filas.map((f, k) => {
    const d = division || Math.min(max, Math.max(1, f.division || 1));
    const resultado = k < sube && d < max && f.xp >= LIGA.minXpParaSubir ? 'sube' : k >= filas.length - baja ? 'baja' : 'queda';
    return { ...f, lugar: k + 1, resultado, siguiente: d + (resultado === 'sube' ? 1 : resultado === 'baja' ? -1 : 0) };
  });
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

// ---------- juego de largo plazo (dic 2026): racha, escudos, nivel, misiones, logros, dominio ----------
// Pensado para que se siga jugando meses después del examen. Nada se compra: todo se gana jugando.
export const JUEGO = {
  modos: ['clasica', 'relampago', 'materia', 'escalera', 'aguante'],
  escalera: { porNivel: 4 },                   // 4 básicas, 4 intermedias y 4 avanzadas, en ese orden
  aguante: { max: 40 },                        // Hasta fallar: preguntas sin parar hasta el primer error (tope 40)
  relampago: { segundos: 60, gracia: 5, preguntas: 30, segundosMin: 0.8 },
  perfecta: { bono: 10, maxDia: 3 },          // ronda sin fallas (clásica o materia): +10, hasta 3 al día
  horaLobo: { desde: 20, hasta: 21, factor: 2 }, // doble XP de 8 a 9 de la noche (centro de México)
  escudos: { cada: 7, max: 2 },               // cada 7 días de racha ganas un escudo; protege un día sin jugar
  dominio: [10, 30, 60, 100, 160],            // aciertos en una materia para cada huella (5 = dominada)
};
const HORA = 36e5;
export const horaLobo = (ms = Date.now()) => { const h = new Date(ms + MX).getUTCHours(); return h >= JUEGO.horaLobo.desde && h < JUEGO.horaLobo.hasta; };
// Milisegundos (reales) en que empieza y termina la Hora del lobo de hoy
export function horarioLobo(ms = Date.now()) {
  const dia = Date.parse(`${diaMX(ms)}T00:00:00Z`) - MX;
  return { empieza: dia + JUEGO.horaLobo.desde * HORA, termina: dia + JUEGO.horaLobo.hasta * HORA };
}
// Nivel de por vida: cada nivel cuesta 20 XP más que el anterior (nivel 2 = 100 XP; nivel 10 ≈ 1,600; nivel 40 ≈ 19,500)
export function nivelDe(xp = 0) {
  let nivel = 1, desde = 0, costo = 100;
  while (xp >= desde + costo) { desde += costo; nivel++; costo = 100 + 20 * (nivel - 1); }
  return { nivel, desde, hasta: desde + costo };
}
export const dominioDe = aciertos => JUEGO.dominio.filter(t => aciertos >= t).length;
const diasEntre = (a, b) => Math.round((Date.parse(`${b}T12:00:00Z`) - Date.parse(`${a}T12:00:00Z`)) / DIA);
// Al cumplir la meta del día: sigue la racha, usa escudos si faltó algún día o vuelve a empezar
export function avanzarRacha({ racha = 0, racha_max = 0, racha_dia = null, escudos = 0 }, hoy) {
  if (racha_dia === hoy) return { racha, racha_max, racha_dia, escudos, usados: 0, gano: 0 };
  const faltas = racha_dia ? diasEntre(racha_dia, hoy) - 1 : null;
  let usados = 0;
  if (faltas === 0) racha++;
  else if (faltas != null && faltas > 0 && faltas <= escudos && racha > 0) { usados = faltas; escudos -= faltas; racha++; }
  else racha = 1;
  let gano = 0;
  if (racha % JUEGO.escudos.cada === 0 && escudos < JUEGO.escudos.max) { escudos++; gano = 1; }
  return { racha, racha_max: Math.max(racha_max, racha), racha_dia: hoy, escudos, usados, gano };
}
// La racha que se ve hoy: viva si se jugó hoy o ayer, o si los escudos alcanzan para los días que faltó
export function rachaHoy({ racha = 0, racha_dia = null, escudos = 0 }, hoy) {
  if (!racha_dia || !racha) return { racha: 0, hecha: false, enRiesgo: false };
  const faltas = diasEntre(racha_dia, hoy) - 1;
  if (faltas < 0) return { racha, hecha: true, enRiesgo: false };
  if (faltas === 0) return { racha, hecha: false, enRiesgo: true };
  if (faltas <= escudos) return { racha, hecha: false, enRiesgo: true, protegida: faltas };
  return { racha: 0, hecha: false, enRiesgo: false, perdio: racha };
}

// Misiones del día: 3 (una fácil, una media, una difícil), iguales todo el día para cada quien
export const MISIONES = {
  xp: { t: 'Gana 60 XP', meta: 60, premio: 10, nivel: 1, campo: 'xp' },
  rondas: { t: 'Termina 2 rondas', meta: 2, premio: 10, nivel: 1, campo: 'rondas' },
  aciertos: { t: 'Contesta bien 15 preguntas', meta: 15, premio: 10, nivel: 1, campo: 'aciertos' },
  combo: { t: 'Logra 5 aciertos seguidos', meta: 5, premio: 15, nivel: 2, campo: 'mejor_seguidas' },
  relampago: { t: 'Acierta 8 en un Relámpago', meta: 8, premio: 15, nivel: 2, campo: 'mejor_relampago' },
  materia: { t: 'Termina una ronda de Entrena una materia', meta: 1, premio: 15, nivel: 2, campo: 'materias' },
  escalera: { t: 'Termina una Escalera', meta: 1, premio: 10, nivel: 1, campo: 'escaleras' },
  aguante: { t: 'Aguanta 6 seguidas en Hasta fallar', meta: 6, premio: 15, nivel: 2, campo: 'mejor_aguante' },
  aguante12: { t: 'Aguanta 12 seguidas en Hasta fallar', meta: 12, premio: 20, nivel: 3, campo: 'mejor_aguante' },
  perfecta: { t: 'Haz una ronda perfecta', meta: 1, premio: 20, nivel: 3, campo: 'perfectas' },
  combo8: { t: 'Logra 8 aciertos seguidos', meta: 8, premio: 20, nivel: 3, campo: 'mejor_seguidas' },
};
const hash = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
export function misionesDe(jugadorId, dia) {
  return [1, 2, 3].map(n => { const ids = Object.keys(MISIONES).filter(k => MISIONES[k].nivel === n); return ids[hash(`${jugadorId}|${dia}|${n}`) % ids.length]; });
}
export const progresoMision = (id, d = {}) => Math.min(MISIONES[id].meta, Number(d[MISIONES[id].campo]) || 0);

// Logros con niveles. Se calculan de los contadores del jugador: no hace falta guardarlos aparte.
export const LOGROS = [
  { id: 'racha', n: 'Constancia', campo: 'racha_max', niveles: [3, 7, 14, 30, 60, 100, 180, 365], d: v => `Racha de ${v} días` },
  { id: 'rondas', n: 'En juego', campo: 'rondas', niveles: [1, 10, 50, 100, 250, 500, 1000], d: v => v === 1 ? 'Tu primera ronda' : `${v} rondas terminadas` },
  { id: 'perfectas', n: 'Sin fallar', campo: 'perfectas', niveles: [1, 5, 25, 100], d: v => v === 1 ? 'Una ronda perfecta' : `${v} rondas perfectas` },
  { id: 'combo', n: 'Imparable', campo: 'mejor_combo', niveles: [5, 10, 15, 20], d: v => `${v} aciertos seguidos` },
  { id: 'relampago', n: 'Relámpago', campo: 'mejor_relampago', niveles: [8, 12, 16, 20], d: v => `${v} aciertos en un Relámpago` },
  { id: 'aguante', n: 'Aguante', campo: 'mejor_aguante', niveles: [5, 10, 20, 30, 40], d: v => `${v} seguidas en Hasta fallar` },
  { id: 'nivel', n: 'Experiencia', campo: 'nivel', niveles: [5, 10, 25, 50, 75, 100], d: v => `Nivel ${v}` },
  { id: 'dominio', n: 'Maestría', campo: 'maestrias', niveles: [1, 3, 6], d: v => v === 1 ? 'Una materia dominada' : `${v} materias dominadas` },
  { id: 'division', n: 'La manada', campo: 'division_max', niveles: [2, 3, 4, 5], d: v => `Llegar a ${LIGA.divisiones[v - 1]}` },
  { id: 'primero', n: 'Primer lugar', campo: 'primeros', niveles: [1, 5, 20], d: v => v === 1 ? 'Primer lugar de tu grupo' : `${v} semanas en primer lugar` },
];
// Contadores → { id, n, nivel (cuántos niveles lleva), de (cuántos hay), valor, siguiente, texto }
export function logrosDe(st = {}) {
  return LOGROS.map(L => {
    const valor = L.campo === 'nivel' ? nivelDe(st.xp_total).nivel : Number(st[L.campo]) || 0;
    const nivel = L.niveles.filter(v => valor >= v).length;
    return { id: L.id, n: L.n, nivel, de: L.niveles.length, valor, siguiente: L.niveles[nivel] ?? null, sig: L.niveles[nivel] != null ? L.d(L.niveles[nivel]) : null, texto: nivel ? L.d(L.niveles[nivel - 1]) : L.d(L.niveles[0]) };
  });
}
export function nuevosLogros(antes, despues) {
  const a = logrosDe(antes);
  return logrosDe(despues).filter((L, k) => L.nivel > a[k].nivel).map(L => ({ id: L.id, n: L.n, nivel: L.nivel, texto: L.texto }));
}
// Título que se ve en el ranking: «racha:3» = el 3.er nivel de Constancia (solo si ya lo ganó)
export function tituloValido(st, titulo) {
  const m = /^([a-z]+):(\d+)$/.exec(String(titulo || ''));
  if (!m) return null;
  const L = logrosDe(st).find(x => x.id === m[1]), k = Number(m[2]);
  return L && k >= 1 && k <= L.nivel ? `${m[1]}:${k}` : null;
}
export function textoTitulo(titulo) {
  const m = /^([a-z]+):(\d+)$/.exec(String(titulo || ''));
  const L = m && LOGROS.find(x => x.id === m[1]);
  return L && L.niveles[Number(m[2]) - 1] != null ? L.d(L.niveles[Number(m[2]) - 1]) : '';
}

// ---------- Comunidad: salas por materia ----------
// Cada sala junta la misma materia de todos los simuladores (Geografía de UNAM y ECOEMS, Inglés de PAA, IPN, EXANI-II…):
// la XP que alguien gana en esa materia en SU simulador cuenta en la tabla semanal de la sala. Toda materia cae en una sala.
export const SALAS = [
  { id: 'matematicas', nombre: 'Matemáticas', secs: ['matematicas', 'habilidad_matematica', 'pensamiento_matematico', 'aritmetica', 'probabilidad_estadistica', 'pri_matematicas', 'sec_matematicas', 'mat_estadistica', 'mat_calculo'] },
  { id: 'espanol', nombre: 'Español y redacción', secs: ['espanol', 'redaccion', 'redaccion_indirecta', 'escrita', 'lectora', 'habilidad_verbal', 'lenguaje', 'pri_espanol', 'sec_espanol'] },
  { id: 'ingles', nombre: 'Inglés', secs: ['ingles', 'en_gramatica', 'en_vocabulario', 'en_conversacion', 'en_lectura', 'en_redaccion'] },
  { id: 'biologia', nombre: 'Biología y salud', secs: ['biologia', 'ciencias_salud'] },
  { id: 'quimica', nombre: 'Química', secs: ['quimica'] },
  { id: 'fisica', nombre: 'Física', secs: ['fisica'] },
  { id: 'ciencias', nombre: 'Ciencias', secs: ['ciencias_experimentales', 'pensamiento_cientifico', 'sec_ciencias_naturales'] },
  { id: 'historia', nombre: 'Historia', secs: ['historia', 'historia_universal', 'historia_mexico'] },
  { id: 'geografia', nombre: 'Geografía', secs: ['geografia'] },
  { id: 'sociales', nombre: 'Sociales, civismo y economía', secs: ['ciencias_sociales', 'sec_ciencias_sociales', 'formacion_civica', 'derecho', 'administracion', 'economico_admin'] },
  { id: 'humanidades', nombre: 'Literatura y humanidades', secs: ['literatura', 'filosofia', 'humanidades', 'psicologia'] },
  { id: 'razonamiento', nombre: 'Razonamiento', secs: ['habilidad_cognoscitiva'] },
];
const SALA_DE = new Map(SALAS.flatMap(s => s.secs.map(x => [x, s.id])));
export const salaDe = sec => SALA_DE.get(sec) || null;
export const salaPorId = id => SALAS.find(s => s.id === id) || null;
// Reacciones fijas (sin chat): una por persona, por día, a cada quien
export const REACCIONES = { aplauso: '👏', fuego: '🔥', fuerza: '💪' };
// Retos 1 a 1 por materia: 10 preguntas, 48 h para contestar, hasta 10 retos nuevos al día y 1 abierto por pareja y sala
export const RETOS = { preguntas: 10, horas: 48, maxDia: 10, abandono: 30 };
// Ganador: más aciertos; si empatan, menos tiempo; si también empatan, empate (null)
export function ganadorReto({ de_id, de_aciertos, de_ms, para_id, para_aciertos, para_ms }) {
  if (de_aciertos !== para_aciertos) return de_aciertos > para_aciertos ? de_id : para_id;
  if (de_ms !== para_ms) return de_ms < para_ms ? de_id : para_id;
  return null;
}
