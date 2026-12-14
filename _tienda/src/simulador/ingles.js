// Simulador de Inglés (vorka.mx/simulador-ingles): PURO inglés con tutor, para quien quiere subir su nivel (de principiante A1 a B2, en 4 niveles)
// sin prepararse para un examen en particular. Es práctica de Vorka México, no un examen oficial ni una certificación.
// Banco: lo nuevo de ingles/ (Gramática, Vocabulario y Conversación, preguntas cortas que también alimentan el modo juego)
// más los reactivos de inglés de los otros simuladores (PAA/IPN, EXANI-II, prepa UG y PIENSE II), reacomodados en 5 secciones.
// Las secciones se llaman en_* para caer en la sala «Inglés» de la comunidad de la Liga.
// Planes: Práctica ($149), Examen ($199: 2 exámenes completos) y Completo ($299: los dos). Adicionales: 1 Medio ($49) o
// 1 examen más ($79). Los minutos y el reparto por sección son nuestros.
import { crearSimulador } from './motor.js';
import { paginaVentaSimulador } from './venta.js';
import { armarPorMaterias } from './armar-por-area.js';
import { TEMAS as TEMAS_PAA, TEXTOS as TEXTOS_PAA, REACTIVOS as REACTIVOS_PAA } from './banco.js';
import { TEMAS_INGLES as TEMAS_EXANI, TEXTOS_INGLES as TEXTOS_EXANI, REACTIVOS_INGLES as REACTIVOS_EXANI } from './exani-ii/ingles.js';
import { TEMAS_INGLES_UG, TEXTOS_INGLES_UG, REACTIVOS_INGLES_UG } from './prepa-ug/ingles.js';
import { TEMAS_INGLES_P2, TEXTOS_INGLES_P2, REACTIVOS_INGLES_P2 } from './piense-ii/ingles.js';
import { TEMAS_GRAMATICA, REACTIVOS_GRAMATICA } from './ingles/gramatica.js';
import { TEMAS_VOCABULARIO, REACTIVOS_VOCABULARIO } from './ingles/vocabulario.js';
import { TEMAS_CONVERSACION, REACTIVOS_CONVERSACION } from './ingles/conversacion.js';
import { TEMAS_PRINCIPIANTE, REACTIVOS_PRINCIPIANTE } from './ingles/principiante.js';
import { REACTIVOS_ESCRIBIR } from './ingles/escribir.js';

// Secciones: [id, nombre, color, qué entrena, reactivos en el examen completo, minutos, fracción en lecturas]
export const PRUEBA = [
  ['en_gramatica', 'Gramática', 'morado', 'Tiempos verbales, condicionales, modales, voz pasiva, estructura de la oración y los errores típicos de quien habla español.', 25, 25, 0],
  ['en_vocabulario', 'Vocabulario', 'oro', 'Falsos amigos, phrasal verbs, colocaciones, preposiciones, formación de palabras y vocabulario por situación.', 20, 15, 0],
  ['en_conversacion', 'Conversación', 'verde', 'Qué contestar en diálogos de la vida diaria, el trabajo, los servicios y al dar tu opinión, más modismos comunes.', 15, 12, 0],
  ['en_lectura', 'Lectura', 'tinta', 'Textos en inglés de 150 a 300 palabras: idea principal, detalles, inferencias, propósito y vocabulario en contexto.', 25, 35, 1],
  ['en_redaccion', 'Redacción', 'rojo', 'Escribir bien en inglés: oraciones correctas, conectores, orden lógico, combinar oraciones y párrafos claros.', 15, 18, 0],
];
const SEC = Object.fromEntries(PRUEBA.map(p => [p[0], p[1]]));

// Temas reacomodados de los otros simuladores: tema original → [tema aquí, sección, nombre, consejo]
const MAPA = {
  en_grammar: ['ing_tiempos_paa', 'en_gramatica', 'Tiempos y condicionales en contexto'],
  en_structure: ['ing_estructura', 'en_gramatica', 'Estructura de la oración'],
  ing_gramatica: ['ing_gramatica_ctx', 'en_gramatica', 'Gramática en contexto'],
  ing_uso: ['ing_uso_lenguaje', 'en_gramatica', 'Uso del lenguaje'],
  en_vocab: ['ing_vocab_ctx', 'en_vocabulario', 'Vocabulario y phrasal verbs en contexto'],
  en_reading: ['lec_comprension', 'en_lectura', 'Comprensión de lectura'],
  ing_lectura: ['lec_comprension', 'en_lectura', 'Comprensión de lectura'],
  ing_lectura_general: ['lec_idea', 'en_lectura', 'Idea general y propósito'],
  ing_orientarse: ['lec_idea', 'en_lectura', 'Idea general y propósito'],
  ing_lectura_detalle: ['lec_detalle', 'en_lectura', 'Detalle, inferencia y argumentos'],
  ing_informacion: ['lec_detalle', 'en_lectura', 'Detalle, inferencia y argumentos'],
  en_writing: ['red_indirecta', 'en_redaccion', 'Redacción indirecta'],
  ing_redaccion: ['red_indirecta', 'en_redaccion', 'Redacción indirecta'],
  ing_redaccion_creativa: ['red_textos', 'en_redaccion', 'Párrafos, reportes y ensayos'],
  ing_reportes: ['red_textos', 'en_redaccion', 'Párrafos, reportes y ensayos'],
};
const CONSEJO = {
  lec_comprension: 'Lee primero las preguntas, luego el texto completo, y busca la línea que prueba tu respuesta antes de elegir.',
  lec_idea: 'La idea general cubre todo el texto: descarta las opciones que solo hablan de un detalle o que dicen más de lo que el texto dice.',
  lec_detalle: 'Las respuestas de detalle están en el texto con otras palabras: subraya la oración exacta y compara palabra por palabra.',
  lec_vocab: 'Para una palabra en contexto, reemplázala por cada opción y lee la oración completa: solo una conserva el sentido.',
  red_indirecta: 'Lee la oración completa en voz baja: sujeto y verbo deben concordar, los tiempos deben coincidir y el conector debe unir ideas que sí se relacionan así.',
  red_textos: 'Un buen párrafo tiene una idea principal, oraciones que la apoyan y conectores claros (first, however, therefore, finally).',
};
const VIEJOS = { ...TEMAS_PAA, ...TEMAS_EXANI, ...TEMAS_INGLES_UG, ...TEMAS_INGLES_P2 };
const TEMAS = { ...TEMAS_PRINCIPIANTE, ...TEMAS_GRAMATICA, ...TEMAS_VOCABULARIO, ...TEMAS_CONVERSACION };
const SECCION_NUEVA = { gramatica: 'en_gramatica', vocabulario: 'en_vocabulario', conversacion: 'en_conversacion' };
for (const t of Object.values(TEMAS)) t.seccion = SECCION_NUEVA[t.seccion] || t.seccion;
TEMAS.lec_vocab = { seccion: 'en_lectura', nombre: 'Vocabulario en contexto', consejo: CONSEJO.lec_vocab };
for (const [, [id, seccion, nombre]] of Object.entries(MAPA)) TEMAS[id] ||= { seccion, nombre, consejo: CONSEJO[id] || '' };
for (const [viejo, [id]] of Object.entries(MAPA)) if (!TEMAS[id].consejo) TEMAS[id].consejo = VIEJOS[viejo]?.consejo || '';

// Lecturas: todas a la sección Lectura (copias: los otros simuladores siguen con las suyas)
const TEXTOS = {};
for (const [k, t] of Object.entries({ ...TEXTOS_PAA, ...TEXTOS_EXANI, ...TEXTOS_INGLES_UG, ...TEXTOS_INGLES_P2 })) TEXTOS[k] = { ...t, seccion: 'en_lectura' };
const usados = new Set();
const reacomodar = x => {
  const m = MAPA[x.tema];
  if (!m) throw new Error(`Simulador de Inglés: tema sin acomodo ${x.tema}`);
  // Lo que va ligado a una lectura siempre es Lectura (las de vocabulario en contexto, con su tema)
  if (x.texto) return { ...x, seccion: 'en_lectura', tema: m[1] === 'en_lectura' ? m[0] : 'lec_vocab' };
  return { ...x, seccion: m[1], tema: m[0] };
};
const viejos = [...REACTIVOS_PAA.filter(x => x.seccion === 'ingles'), ...REACTIVOS_EXANI, ...REACTIVOS_INGLES_UG, ...REACTIVOS_INGLES_P2]
  .filter(x => !usados.has(x.id) && usados.add(x.id)).map(reacomodar);
for (const k of Object.keys(TEXTOS)) if (!viejos.some(x => x.texto === k)) delete TEXTOS[k];
const nuevos = [...REACTIVOS_PRINCIPIANTE, ...REACTIVOS_ESCRIBIR, ...REACTIVOS_GRAMATICA, ...REACTIVOS_VOCABULARIO, ...REACTIVOS_CONVERSACION].map(x => ({ ...x, seccion: SECCION_NUEVA[x.seccion] || x.seccion }));

// ---------- niveles (dic 2026): la práctica va por lecciones de lo más fácil a lo más difícil ----------
// Brandon: «que pueda ir de más bajito a menos bajito» y que se preparen para el B1. Cada tema se parte por nivel
// (Tiempos verbales · A2, · B1, · B2) y la ruta de práctica muestra un nivel a la vez. El nivel sale de `nivel` (los de
// principiante.js) o de la dificultad (1 = A2, 2 = B1, 3 = B2, como dice ingles/INSTRUCCIONES.md).
export const NIVELES = [
  { id: 1, corto: 'A1', nombre: 'Principiante', lema: 'Desde cero: saludar, presentarte, el verbo to be y las palabras de todos los días.' },
  { id: 2, corto: 'A2', nombre: 'Básico', lema: 'Ya te defiendes: pasado, futuro, comparar, pedir cosas y platicar de tu vida.' },
  { id: 3, corto: 'B1', nombre: 'Intermedio', meta: true, lema: 'Tu meta: el nivel que piden muchas universidades para titularte, irte de intercambio o entrar a un posgrado.' },
  { id: 4, corto: 'B2', nombre: 'Intermedio alto', lema: 'Para ir más allá: leer textos largos, dar tu opinión y escribir con soltura.' },
];
const nivelDe = x => Math.min(NIVELES.length, Math.max(1, x.nivel || (x.dificultad || 2) + 1));
const ORDEN_SEC = PRUEBA.map(p => p[0]);
const conNivel = x => ({ ...x, tema: `${x.tema}_${NIVELES[nivelDe(x) - 1].corto.toLowerCase()}`, nivel: nivelDe(x) });
const REACTIVOS = [...nuevos, ...viejos].map(conNivel)
  .sort((a, b) => a.nivel - b.nivel || ORDEN_SEC.indexOf(a.seccion) - ORDEN_SEC.indexOf(b.seccion));
const TEMAS_BASE = TEMAS;
const TEMAS_NIVEL = {};
for (const r of REACTIVOS) {
  if (TEMAS_NIVEL[r.tema]) continue;
  const base = TEMAS_BASE[r.tema.replace(/_(a1|a2|b1|b2)$/, '')], n = NIVELES[r.nivel - 1];
  TEMAS_NIVEL[r.tema] = { ...base, nombre: `${base.nombre} · ${n.corto}`, base: base.nombre, nivel: r.nivel };
}
// Motivación y consejos para practicar fuera del simulador (se ven en la ruta de práctica)
export const ANIMO_INGLES = {
  intro: 'Vamos de lo más fácil a lo más difícil, hasta B1. Muy pocas personas en México hablan inglés: cada lección ya es ventaja.',
  consejos: [
    ['Series y pelis en inglés', 'Ponles audio en inglés con subtítulos en inglés. Si al principio cuesta, empieza con subtítulos en español y ve cambiando.'],
    ['Música con la letra', 'Busca la letra de tus canciones favoritas y cántalas. Así se te pega cómo suena cada palabra.'],
    ['Tu celular en inglés', 'Cambia el idioma de tu celular, tus apps y tus videojuegos. Aprendes palabras sin darte cuenta.'],
    ['Videos de lo que te gusta', 'Cocina, fut, videojuegos o maquillaje: busca videos en inglés de lo que ya ves en español.'],
    ['Una frase al día', 'Escribe en inglés una frase sobre tu día. Corta y sencilla; lo que importa es hacerlo diario.'],
  ],
};
export const BANCO_INGLES = { REACTIVOS, TEXTOS, TEMAS: TEMAS_NIVEL };

const seccion = ([id, nombre, color, descripcion, , , lecturas], reactivos, minutos) => ({ id, nombre, color, descripcion, reactivos, minutos, lecturas });
const conRitmo = f => PRUEBA.map(a => { const n = Math.round(a[4] * f); return seccion(a, n, Math.round(n * a[5] / a[4])); });
// Examen: 100 preguntas en 1 h 45 min · Medio: la mitad · Calentamiento: la cuarta parte, de nivel básico e intermedio
const SECCIONES_EXAMEN = PRUEBA.map(a => seccion(a, a[4], a[5]));
const SECCIONES = conRitmo(0.5);
const SECCIONES_CALENTAMIENTO = conRitmo(0.25);
const total = (l, k = 'reactivos') => l.reduce((t, x) => t + x[k], 0);
export const EXAMEN_REACTIVOS = total(SECCIONES_EXAMEN);
export const EXAMEN_MINUTOS = total(SECCIONES_EXAMEN, 'minutos');
const MEDIO_REACTIVOS = total(SECCIONES), CAL_REACTIVOS = total(SECCIONES_CALENTAMIENTO);
const BANCO = { REACTIVOS, TEXTOS };
export const HORAS = `${Math.floor(EXAMEN_MINUTOS / 60)} hora y ${EXAMEN_MINUTOS % 60} minutos`;   // "1 hora y 45 minutos"

export const APP = 'simulador-ingles';
export const RUTA = '/simulador-ingles';
export const PLANES = { practica: 'simulador-ingles-practica', completo: 'simulador-ingles-completo', paquete: 'simulador-ingles-paquete' };

export const INGLES = crearSimulador({
  app: APP, ruta: RUTA, cookie: 'vk_ingles', firma: APP, nombre: 'Inglés', titulo: 'Simulador de Inglés',
  planes: PLANES, slugIntento: 'simulador-ingles-intento', slugExamen: 'simulador-ingles-examen',
  incluidos: { calentamiento: 0, corto: 0, examen: 0 },
  escala: { tipo: 'aciertos', total: EXAMEN_REACTIVOS },
  banco: { SECCIONES, SECCIONES_EXAMEN, SECCIONES_CALENTAMIENTO, TEMAS: TEMAS_NIVEL, TEXTOS, REACTIVOS },
  armar: {
    corto: (azar, vistos) => armarPorMaterias(BANCO, SECCIONES, azar, vistos, 'medio'),
    examen: (azar, vistos) => armarPorMaterias(BANCO, SECCIONES_EXAMEN, azar, vistos, 'oficial'),
    calentamiento: (azar, vistos) => armarPorMaterias(BANCO, SECCIONES_CALENTAMIENTO, azar, vistos, 'calentamiento'),
  },
  cliente: { examen: 'inglés', escala: 'aciertos', examenReactivos: EXAMEN_REACTIVOS, examenHoras: EXAMEN_MINUTOS / 60, meta: { inicial: 75, min: 40, max: EXAMEN_REACTIVOS, paso: 1 },
    oficial: 'Cambridge, ETS ni ninguna institución certificadora', niveles: NIVELES, animo: ANIMO_INGLES, metaNota: 'Ponte una meta de aciertos y mide en cada simulacro qué tan cerca estás. No es un examen de certificación: tu meta es una referencia para ver tu avance y puedes cambiarla cuando quieras.', regalo: '/tienda/simulador-ingles-paquete/?regalo=1#comprar' },
  venta: (env, req, url) => paginaVentaSimulador(INGLES, VENTA, env, req, url),
});

// ---------- página de venta ----------
const SITIO = 'https://vorka.mx';
const IMG = '/assets/tienda';
const N_TEMAS = new Set(REACTIVOS.map(x => x.tema)).size;
const DESCRIPCION = `Simulador de Inglés en línea con tutor: ${REACTIVOS.length} ejercicios de gramática, vocabulario, conversación, lectura y redacción, de principiante a B2 en 4 niveles con lecciones, con pistas cuando fallas y reporte de qué reforzar.`;
export const FAQ_INGLES = [
  { p: '¿Para quién es?', r: 'Para quien quiere practicar inglés en serio, sin prepararse para un examen en particular: estudiantes de prepa y universidad, quien busca trabajo o lo necesita en el suyo, y quien quiere retomarlo. Va por niveles, de lo más fácil a lo más difícil: Principiante (A1), Básico (A2), Intermedio (B1) e Intermedio alto (B2). La meta es B1, el nivel que piden muchas universidades para titularte o irte de intercambio.' },
  { p: '¿Cómo funciona el tutor?', r: 'Si fallas, el tutor te da una pista que orienta sin darte la respuesta para que lo intentes otra vez. Después ves la explicación paso a paso y la regla detrás, en español, con el error típico de quien habla español (por ejemplo, decir «I have 20 years»).' },
  { p: '¿Qué viene en cada sección?', r: 'Gramática (tiempos, condicionales, modales, voz pasiva y errores típicos), Vocabulario (falsos amigos, phrasal verbs, colocaciones, preposiciones), Conversación (qué contestar en el trabajo, de viaje, en una tienda o al dar tu opinión), Lectura (textos con preguntas de idea principal, detalle e inferencia) y Redacción (oraciones correctas, conectores y párrafos).' },
  { p: 'Ya tengo el simulador PAA, IPN, EXANI-II, PIENSE II o prepa UG: ¿lo necesito?', r: 'Esos ya traen su sección de Inglés, como la del examen. Este es para ir a fondo: ' + REACTIVOS.length + ' ejercicios solo de inglés, de A1 a B2. Si lo compras con el mismo correo, lo ves junto a los demás en «Tus simuladores» y brincas de uno a otro sin pedir código.' },
  { p: '¿Me da mi nivel de inglés o un certificado?', r: 'No. Es un simulador de práctica de Vorka México con ejercicios originales: te da aciertos por sección y por tema para que veas tu avance y sepas qué reforzar. No es un examen de certificación ni equivale a TOEFL, Cambridge u otro examen oficial.' },
  { p: '¿Tiene audio o speaking?', r: 'Todavía no. Por ahora entrena lo que se lee y se escribe: gramática, vocabulario, lectura, redacción y qué contestar en una conversación.' },
  { p: '¿Hay un modo juego?', r: 'Sí. Con el simulador entras a la Liga: rondas cortas de inglés, Relámpago de 60 segundos, Escalera de fácil a difícil, Hasta fallar para romper tu récord, racha diaria, misiones y ranking semanal.' },
  { p: '¿Cuál es la diferencia entre los planes?', r: `Práctica es para entrenar: Calentamientos de ${CAL_REACTIVOS} ejercicios, simulacros Medios de ${MEDIO_REACTIVOS} y práctica por sección y por tema, sin límite y con tutor. Examen es para medirte: 2 exámenes completos de ${EXAMEN_REACTIVOS} ejercicios en ${HORAS}, el primero con tutor y el segundo sin pistas. Completo trae las dos cosas y cuesta menos que comprarlas por separado.` },
  { p: 'Soy mamá o papá: ¿cómo funciona la compra?', r: 'Pagas una sola vez con tarjeta u OXXO y el acceso llega al correo que escribas. Si lo compras para tu hijo o hija, elige Para regalar: le llega una liga que abre su propia cuenta, con su historial y su reporte. Dura 6 meses desde la compra.' },
  { p: '¿Hay reembolso?', r: 'Solo si aún no lo usas: puedes pedirlo dentro de los 5 días hábiles siguientes a tu compra escribiendo a hola@vorka.mx. Una vez que empiezas un simulacro, un examen o una práctica ya no hay reembolso. Si algo falla y no te deja usarlo, lo resolvemos o te devolvemos tu dinero.' },
  { p: '¿Funciona en celular?', r: 'Sí. Funciona en el navegador del celular, la tablet o la computadora, sin instalar nada. El historial se guarda en tu cuenta durante 6 meses.' },
];
const tablaSecciones = `<table class="sv-tabla sec"><thead><tr><th scope="col">Sección</th><th scope="col" class="num">Examen completo</th><th scope="col" class="num">Simulacro Medio</th><th scope="col">Qué entrena</th></tr></thead><tbody>${
  SECCIONES_EXAMEN.map((s, i) => `<tr><th scope="row"><span class="sv-dot s-${s.color}"></span>${s.nombre}</th><td class="num">${s.reactivos}</td><td class="num">${SECCIONES[i].reactivos}</td><td>${s.descripcion}</td></tr>`).join('')
}<tr><th scope="row">Total</th><td class="num"><b>${EXAMEN_REACTIVOS} · 1&nbsp;h ${EXAMEN_MINUTOS % 60}&nbsp;min</b></td><td class="num">${MEDIO_REACTIVOS}</td><td></td></tr></tbody></table>`;
const ej = REACTIVOS.find(r => r.seccion === 'en_vocabulario' && r.tema === 'voc_falsos_b1') || REACTIVOS[0];

const VENTA = {
  sku: 'prod_simulador_ingles', nombreProducto: 'Simulador de Inglés en línea', descripcion: DESCRIPCION, planInicial: 'paquete',
  tituloSEO: 'Simulador de Inglés en línea con tutor, de A1 a B2 | Vorka México',
  og: `${SITIO}${IMG}/v3/simulador-ingles-og.jpg`, imagenesLD: [`${SITIO}${IMG}/v3/simulador-ingles-portada.webp`, `${SITIO}${IMG}/v3/simulador-ingles-og.jpg`],
  imagenes: { portada: `${IMG}/v3/simulador-ingles-portada.webp`, og: `${IMG}/v3/simulador-ingles-og.jpg`, paso1: `${IMG}/v3/simulador-ingles-paso-reloj.webp`, paso2: `${IMG}/v3/simulador-ingles-paso-tutor.webp`, reporte: `${IMG}/simulador-ingles-reporte.png`, regalo: `${IMG}/simulador-ingles-regalo.png` },
  banco: REACTIVOS.length,
  chip: 'Nuevo · puro inglés con tutor',
  hero: {
    h1: 'Simulador de Inglés: practica con un tutor que te explica en español',
    lead: `${REACTIVOS.length} ejercicios de gramática, vocabulario, conversación, lectura y redacción en 4 niveles, de principiante a B2. Si fallas, el tutor te da una pista y luego te explica la regla.`,
    sellos: [`${REACTIVOS.length} ejercicios originales`, '4 niveles con lecciones, de principiante a B2', 'Gramática, vocabulario, conversación, lectura y redacción', 'Tutor con pistas y explicación en español', 'Modo juego con racha y ranking'],
    alt: 'Simulador de Inglés de Vorka México: ejercicio con pista del tutor y reporte de aciertos por sección',
  },
  queEs: {
    apoyo: `Practica inglés con ${REACTIVOS.length} ejercicios y un tutor que te explica en español.`,
    texto: 'Un simulador en línea de <b>puro inglés</b> para subir tu nivel: gramática, vocabulario, conversación, lectura y redacción. <b>Si fallas, un tutor te da una pista</b> para intentarlo otra vez; al final, un reporte dice qué dominas y qué reforzar.',
    para: [['Quien quiere mejorar su inglés', 'Para la escuela, el trabajo o viajar, sin prepararte para un examen en particular.'], ['Mamá o papá', 'Quieres que tu hijo o hija practique inglés con algo que le enganche y te diga cómo va.'], ['Quien quiera regalarlo', 'Lo compras y le llega una liga a quien lo va a usar, con su propia cuenta.']],
  },
  planesVenta: [
    { k: 'practica', nombre: 'Práctica', para: 'Entrenar sin límite con tutor', falta: 'No incluye los exámenes completos', trae: () => ['Calentamientos y simulacros Medios sin límite', 'Práctica por sección y por tema', 'Tutor con pistas y explicación en español', 'Modo juego, racha y ranking'] },
    { k: 'completo', nombre: 'Examen', para: 'Medirte con 2 exámenes completos', falta: 'No incluye la práctica ilimitada', trae: () => [`2 exámenes completos: ${EXAMEN_REACTIVOS} ejercicios en ${HORAS}`, 'El 1.º con tutor; el 2.º sin pistas', 'Aciertos por sección y temas a reforzar'] },
    { k: 'paquete', nombre: 'Completo', para: 'Práctica sin límite + los 2 exámenes completos', trae: () => ['Todo lo del plan Práctica: entrena sin límite con tutor', 'Todo lo del plan Examen: los 2 exámenes completos', '6 meses de acceso a todo'] },
  ],
  diferencias: [
    ['Calentamientos y simulacros Medios sin límite', true, false, true],
    ['Práctica por sección y por tema', true, false, true],
    ['Tutor con pistas y explicación en español', true, 'En el 1.er examen', true],
    ['2 exámenes completos con cronómetro', false, true, true],
    ['Aciertos y qué reforzar', true, true, true],
  ],
  cifras: [[REACTIVOS.length, 'ejercicios originales'], [PRUEBA.length, 'secciones'], [N_TEMAS, 'temas medidos en tu reporte'], [EXAMEN_REACTIVOS, 'ejercicios en el examen completo']],
  pasos: [['Contesta a tu ritmo', `Calentamientos cortos, simulacros Medios o el examen completo de ${EXAMEN_REACTIVOS} ejercicios. El reloj se pausa mientras lees las explicaciones.`], null,
    [null, 'Aciertos por sección y por tema, tus fortalezas y lo que más te cuesta, con práctica dirigida a eso.']],
  ejemplo: { ...ej, etiqueta: `Vocabulario · ${TEMAS_NIVEL[ej.tema]?.nombre || ''}` },
  incluye: [
    { titulo: 'Lecciones por nivel', tag: 'Práctica', texto: 'Empiezas en Principiante (A1) y subes a Básico, Intermedio B1 y B2. Lecciones de 5 preguntas, un tema a la vez, con 5 huellas por tema.' },
    { titulo: 'Calentamientos y Medios', tag: 'Práctica', texto: `Calentamientos de ${CAL_REACTIVOS} ejercicios y simulacros Medios de ${MEDIO_REACTIVOS}, con tutor. Sin límite: cada uno trae preguntas que no has visto.` },
    { titulo: 'Examen completo', tag: 'Examen', oro: true, texto: `2 exámenes de ${EXAMEN_REACTIVOS} ejercicios en ${HORAS}: el primero con tutor y el segundo sin pistas. Al final, el reporte por sección.` },
    { titulo: 'Los errores de quien habla español', tag: 'Práctica', texto: 'Falsos amigos, «I have 20 years», «people is»: el tutor te explica por qué en español se dice de una forma y en inglés de otra.' },
    { titulo: 'Modo juego', texto: 'Rondas cortas, Relámpago, Escalera y Hasta fallar, con racha diaria, misiones y ranking semanal.' },
    { titulo: 'Historial en tu cuenta', texto: 'Tu avance se guarda: compara tus simulacros y entra desde cualquier dispositivo durante 6 meses.' },
    { titulo: 'Para regalar', texto: 'Mamá, papá o quien quiera apoyar lo compra y le llega una liga a quien lo va a usar, con su propia cuenta.' },
  ],
  comparar: [
    ['Pista cuando fallas (sin darte la respuesta)', true, false],
    ['Explicación en español y la regla detrás', true, 'A veces'],
    ['Aciertos por sección y por tema', true, false],
    ['Plan de qué reforzar según tus errores', true, false],
    ['Preguntas nuevas en cada simulacro', true, false],
    ['Modo juego con racha y ranking', true, false],
  ],
  estructura: {
    titulo: 'Las 5 secciones',
    lead: `El <b>examen completo</b> tiene ${EXAMEN_REACTIVOS} ejercicios en ${HORAS}. El <b>simulacro Medio</b> es la mitad (${MEDIO_REACTIVOS} ejercicios) con el mismo ritmo.`,
    tabla: tablaSecciones,
  },
  faqTitulo: 'Sobre el simulador',
  faq: FAQ_INGLES,
  final: 'Haz un Calentamiento hoy para ver qué sección te cuesta más y juega una ronda en la Liga cada día para no perder la racha.',
  aviso: 'Simulador de práctica de Vorka México con ejercicios originales. No es un examen de certificación ni está afiliado a Cambridge, ETS ni a ninguna institución certificadora. Los aciertos son una referencia para orientar el estudio.',
};
export const IMAGENES_INGLES = VENTA.imagenes;
