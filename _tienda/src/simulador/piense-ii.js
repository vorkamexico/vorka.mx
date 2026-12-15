// Simulador PIENSE II (vorka.mx/simulador-piense-ii): la prueba del College Board que piden PrepaTec (Tec de Monterrey)
// y otras preparatorias para entrar al bachillerato.
// Datos verificados en la guía de estudio oficial del College Board (2014): 4 pruebas en 5 partes, 154 ejercicios de
// opción múltiple en 2 h 35 min; Habilidad cognoscitiva 42 (4 opciones), Español 37 (5), Matemáticas 35 (5) e Inglés 40 (4).
// tec.mx/prepatec: la prueba de admisión es la PIENSE II, presencial; la Beca al Talento Académico pide al menos 134 puntos
// y la socioeconómica 107 (tec.mx/es/prepatec/becas). La escala del puntaje no es pública: el simulador da aciertos.
// Planes: Práctica ($149), Examen ($199: 2 exámenes completos) y Completo ($299: los dos). Adicionales: 1 Medio
// ($49) o 1 examen más ($79).
import { crearSimulador } from './motor.js';
import { paginaVentaSimulador } from './venta.js';
import { armarPorMaterias } from './armar-por-area.js';
import { TEMAS_HABILIDAD_COGNOSCITIVA, REACTIVOS_HABILIDAD_COGNOSCITIVA } from './piense-ii/habilidad_cognoscitiva.js';
import { TEMAS_HABILIDAD_COGNOSCITIVA_B, REACTIVOS_HABILIDAD_COGNOSCITIVA_B } from './piense-ii/habilidad_cognoscitiva_b.js';
import { TEMAS_ESPANOL, TEXTOS_ESPANOL, REACTIVOS_ESPANOL } from './piense-ii/espanol.js';
import { TEMAS_MATEMATICAS, REACTIVOS_MATEMATICAS } from './piense-ii/matematicas.js';
import { TEMAS_INGLES_P2, TEXTOS_INGLES_P2, REACTIVOS_INGLES_P2 } from './piense-ii/ingles.js';
import { RETO } from './reto-reglas.js';
import { FLECHA } from '../marco.generado.js';

const TEMAS = { ...TEMAS_HABILIDAD_COGNOSCITIVA, ...TEMAS_HABILIDAD_COGNOSCITIVA_B, ...TEMAS_ESPANOL, ...TEMAS_MATEMATICAS, ...TEMAS_INGLES_P2 };
const TEXTOS = { ...TEXTOS_ESPANOL, ...TEXTOS_INGLES_P2 };
export const TEMAS_PIENSE = TEMAS;
export const REACTIVOS = [...REACTIVOS_HABILIDAD_COGNOSCITIVA, ...REACTIVOS_HABILIDAD_COGNOSCITIVA_B, ...REACTIVOS_ESPANOL, ...REACTIVOS_MATEMATICAS, ...REACTIVOS_INGLES_P2];

// Pruebas en el orden de la guía: [id, nombre, color, qué evalúa, ejercicios, minutos, opciones, fracción en lecturas]
// Los minutos por prueba son nuestros (la guía solo fija 2 h 35 min en total): suman 155.
export const PRUEBA = [
  ['habilidad_cognoscitiva', 'Habilidad cognoscitiva', 'morado', 'Razonamiento, no conocimientos: transformaciones lógicas, metáforas, analogías, secuencias, matrices, diagramas, razonamiento condicional y práctico.', 42, 35, 4, 0],
  ['espanol', 'Español', 'tinta', 'Lengua (ortografía, acentuación, verbos, concordancia), comprensión y análisis de lectura y destrezas de redacción.', 37, 35, 5, 0.4],
  ['matematicas', 'Matemáticas', 'verde', 'Números y operaciones, álgebra, geometría y medición, estadística y probabilidad.', 35, 45, 5, 0],
  ['ingles', 'Inglés', 'oro', 'Uso del lenguaje, comprensión y análisis de lectura y destrezas de redacción en inglés.', 40, 40, 4, 0.4],
];
const seccion = ([id, nombre, color, descripcion, , , , lecturas], reactivos, minutos) => ({ id, nombre, color, descripcion, reactivos, minutos, lecturas });
const conRitmo = f => PRUEBA.map(a => { const n = Math.round(a[4] * f); return seccion(a, n, Math.round(n * a[5] / a[4])); });
// Examen: 154 ejercicios en 155 min · Medio: la mitad · Calentamiento: la cuarta parte, de dificultad básica e intermedia.
const SECCIONES_EXAMEN = PRUEBA.map(a => seccion(a, a[4], a[5]));
const SECCIONES = conRitmo(0.5);
const SECCIONES_CALENTAMIENTO = conRitmo(0.25);
const total = (l, k = 'reactivos') => l.reduce((t, x) => t + x[k], 0);
export const EXAMEN_REACTIVOS = total(SECCIONES_EXAMEN);
export const EXAMEN_MINUTOS = total(SECCIONES_EXAMEN, 'minutos');
const MEDIO_REACTIVOS = total(SECCIONES), CAL_REACTIVOS = total(SECCIONES_CALENTAMIENTO);
const BANCO = { REACTIVOS, TEXTOS };
export const HORAS = `${Math.floor(EXAMEN_MINUTOS / 60)} horas y ${EXAMEN_MINUTOS % 60} minutos`;   // "2 horas y 35 minutos"

export const APP = 'simulador-piense-ii';
export const RUTA = '/simulador-piense-ii';
export const PLANES = { practica: 'simulador-piense-ii-practica', completo: 'simulador-piense-ii-completo', paquete: 'simulador-piense-ii-paquete' };

export const PIENSE_II = crearSimulador({
  app: APP, ruta: RUTA, cookie: 'vk_piense2', firma: APP, nombre: 'PIENSE II', titulo: 'Simulador PIENSE II',
  planes: PLANES, slugIntento: 'simulador-piense-ii-intento', slugExamen: 'simulador-piense-ii-examen',
  incluidos: { calentamiento: 0, corto: 0, examen: 0 },
  escala: { tipo: 'aciertos', total: EXAMEN_REACTIVOS },
  banco: { SECCIONES, SECCIONES_EXAMEN, SECCIONES_CALENTAMIENTO, TEMAS, TEXTOS, REACTIVOS },
  armar: {
    corto: (azar, vistos) => armarPorMaterias(BANCO, SECCIONES, azar, vistos, 'medio'),
    examen: (azar, vistos) => armarPorMaterias(BANCO, SECCIONES_EXAMEN, azar, vistos, 'oficial'),
    calentamiento: (azar, vistos) => armarPorMaterias(BANCO, SECCIONES_CALENTAMIENTO, azar, vistos, 'calentamiento'),
  },
  cliente: { examen: 'PIENSE II', escala: 'aciertos', examenReactivos: EXAMEN_REACTIVOS, examenHoras: EXAMEN_MINUTOS / 60, meta: { inicial: 110, min: 60, max: EXAMEN_REACTIVOS, paso: 1 },
    oficial: 'College Board ni del Tec de Monterrey', metaNota: 'Ponte una meta de aciertos y mide en cada simulacro qué tan cerca estás. El College Board no publica cómo convierte los aciertos en puntos: tu meta es una referencia y puedes cambiarla cuando quieras.', regalo: '/tienda/simulador-piense-ii-paquete/?regalo=1#comprar' },
  venta: (env, req, url) => paginaVentaSimulador(PIENSE_II, VENTA, env, req, url),
});

// ---------- Reto entre amigos (dic 2026) ----------
// Todo el salón de 3.º de secundaria presenta el PIENSE II en las mismas semanas: el reto gratis de 10 preguntas
// (Reto Vorka, reto.js) se ofrece en todas las páginas del PIENSE II, no solo al terminar el simulacro gratis.
export const CSS_RETO_PIENSE = `.pr-reto{display:grid;gap:18px;align-items:center;background:var(--card);border:1px solid var(--line);border-radius:var(--r);padding:clamp(20px,3vw,32px);box-shadow:var(--sombra)}
@media(min-width:760px){.pr-reto{grid-template-columns:1fr auto}}
.pr-reto h2{font-size:clamp(22px,3vw,30px);letter-spacing:-.03em;line-height:1.15}.pr-reto p{color:var(--fg-2);margin-top:8px;max-width:620px}
.pr-reto ol{margin:14px 0 0;padding-left:20px;color:var(--fg-2);display:grid;gap:4px;font-size:15.5px}.pr-reto ol b{color:var(--fg)}
.pr-reto .btn{white-space:nowrap}`;
export const bloqueRetoPiense = (clase = '') => `<section class="t-sec ${clase}"><div class="marco"><div class="pr-reto">
  <div><h2>¿Quién de tu salón saca más en el PIENSE II?</h2>
  <p>Todo tu grupo presenta el examen en las mismas semanas. Haz el simulacro gratis de 10 preguntas y manda tu liga al grupo de WhatsApp: contestan tus mismas preguntas y ven la tabla.</p>
  <ol><li><b>Tú</b> contestas 10 preguntas gratis, sin cuenta.</li><li><b>Tus amigos</b> juegan tu reto y pagan ${RETO.pct}&nbsp;% menos el simulador con tu código.</li><li><b>Si ${RETO.premioCompras} lo compran</b>, te regalamos el simulador completo.</li></ol></div>
  <a class="btn acento" href="${'/simulador-piense-ii'}/gratis/">Hacer mis 10 y retar ${FLECHA}</a>
</div></div></section>`;

// ---------- página de venta ----------
// Solo datos verificados en la guía oficial del College Board y en tec.mx/prepatec (fuentes en el aviso).
const SITIO = 'https://vorka.mx';
const IMG = '/assets/tienda';
const DESCRIPCION = `Simulador PIENSE II en línea para PrepaTec y otras prepas: ${EXAMEN_REACTIVOS} ejercicios en ${HORAS}, las 4 pruebas, tutor con pistas y aciertos por prueba.`;
export const FAQ_PIENSE = [
  { p: '¿Qué es la prueba PIENSE II?', r: `Es una prueba del College Board para entrar a la preparatoria. Según su guía de estudio oficial tiene ${EXAMEN_REACTIVOS} ejercicios de opción múltiple en ${HORAS}, repartidos en cuatro pruebas: Habilidad cognoscitiva (42 ejercicios de razonamiento, con 4 opciones), Español (37, con 5 opciones), Matemáticas (35, con 5 opciones) e Inglés (40, con 4 opciones).` },
  { p: '¿La pide PrepaTec?', r: 'Sí. En tec.mx/prepatec el Tec de Monterrey indica que su prueba de admisión a la preparatoria es la PIENSE II y que se presenta en persona, en sus prepas o sedes. También la piden otras preparatorias: revisa la convocatoria de la tuya.' },
  { p: '¿Cuál es el puntaje máximo del PIENSE II?', r: 'Ni el Tec de Monterrey ni la guía de estudio del College Board que revisamos publican la escala ni el puntaje máximo de la PIENSE II. Lo que sí publica el Tec son los mínimos de sus becas de PrepaTec: 134 puntos para la Beca al Talento Académico y 107 para la beca socioeconómica. El simulador te da tus aciertos por prueba, de 154, para que midas tu avance.' },
  { p: '¿Qué otras prepas piden el PIENSE II?', r: 'Además de PrepaTec, la piden la preparatoria de CETYS Universidad (Mexicali, Tijuana y Ensenada) y las preparatorias de la Universidad de Guadalajara (SEMS), donde vale el 50 % del puntaje de admisión.' },
  { p: '¿Cuántos puntos necesito en el PIENSE II para PrepaTec?', r: 'En su página de becas, el Tec pide al menos 134 puntos en la PIENSE II para la Beca al Talento Académico y al menos 107 para la beca socioeconómica, con hasta dos oportunidades en la convocatoria nacional (en algunos campus de Monterrey, una). El Tec no publica en esa página un mínimo para la admisión ni cómo se convierten los aciertos en puntos. Confirma con Admisiones de tu campus.' },
  { p: '¿Qué viene en Habilidad cognoscitiva?', r: 'No mide conocimientos de materias, sino razonamiento: transformaciones lógicas (reordenar letras y números con una regla), metáforas, analogías, secuencias, matrices, diagramas de conjuntos, razonamiento condicional y razonamiento práctico. En el simulador cada tipo tiene su práctica y su reporte.' },
  { p: '¿El simulador es la prueba oficial?', r: 'No. Es un simulador de práctica de Vorka México con ejercicios originales que siguen las cuatro pruebas y el tipo de ejercicios que describe la guía del College Board. No está afiliado al College Board ni al Tec de Monterrey. Te da aciertos por prueba y por tema para orientar el estudio; no es el puntaje oficial.' },
  { p: '¿Cuál es la diferencia entre los planes?', r: `Práctica es para entrenar: Calentamientos de ${CAL_REACTIVOS} ejercicios, simulacros Medios de ${MEDIO_REACTIVOS} y práctica por prueba y por tema, sin límite y con tutor; no incluye los exámenes completos. Examen es para medirse como el día de la prueba: 2 exámenes completos de ${EXAMEN_REACTIVOS} ejercicios en ${HORAS}, el primero con tutor y el segundo sin pistas. Completo trae las dos cosas y cuesta menos que comprarlas por separado: es el que recomendamos.` },
  { p: 'Soy mamá o papá: ¿cómo funciona la compra?', r: 'Pagas una sola vez con tarjeta u OXXO y el acceso llega al correo que escribas. Si lo compras para tu hijo o hija, elige Para regalar: te llega una liga que abre su propia cuenta, con su historial y su reporte. Dura 6 meses desde la compra.' },
  { p: '¿Hay reembolso?', r: 'Solo si aún no lo usas: puedes pedirlo dentro de los 5 días hábiles siguientes a tu compra escribiendo a hola@vorka.mx. Una vez que empiezas un simulacro, un examen o una práctica ya no hay reembolso. Si algo falla y no te deja usarlo, lo resolvemos o te devolvemos tu dinero.' },
  { p: '¿Funciona en celular?', r: 'Sí. Funciona en el navegador del celular, la tablet o la computadora, sin instalar nada. El historial se guarda en la cuenta durante 6 meses.' },
];
const tablaPruebas = `<table class="sv-tabla sec"><thead><tr><th scope="col">Prueba</th><th scope="col" class="num">Examen completo</th><th scope="col" class="num">Simulacro Medio</th><th scope="col" class="num">Opciones</th><th scope="col">Qué evalúa</th></tr></thead><tbody>${
  SECCIONES_EXAMEN.map((s, i) => `<tr><th scope="row"><span class="sv-dot s-${s.color}"></span>${s.nombre}</th><td class="num">${s.reactivos}</td><td class="num">${SECCIONES[i].reactivos}</td><td class="num">${PRUEBA[i][6]}</td><td>${s.descripcion}</td></tr>`).join('')
}<tr><th scope="row">Total</th><td class="num"><b>${EXAMEN_REACTIVOS} · ${HORAS.replace(' horas y ', '&nbsp;h ').replace(' minutos', '&nbsp;min')}</b></td><td class="num">${MEDIO_REACTIVOS}</td><td></td><td></td></tr></tbody></table>`;
const ej = REACTIVOS.find(r => r.seccion === 'habilidad_cognoscitiva' && r.tema === 'hc_analogias' && r.dificultad === 2) || REACTIVOS[0];

const VENTA = {
  sku: 'prod_simulador_piense_ii', nombreProducto: 'Simulador PIENSE II en línea', descripcion: DESCRIPCION, planInicial: 'paquete',
  tituloSEO: 'Simulador PIENSE II 2027: examen de admisión PrepaTec | Vorka México',
  og: `${SITIO}${IMG}/v3/simulador-piense-ii-og.jpg`, imagenesLD: [`${SITIO}${IMG}/v3/simulador-piense-ii-portada.webp`, `${SITIO}${IMG}/v3/simulador-piense-ii-og.jpg`],
  imagenes: { portada: `${IMG}/v3/simulador-piense-ii-portada.webp`, og: `${IMG}/v3/simulador-piense-ii-og.jpg`, paso1: `${IMG}/v3/simulador-piense-ii-paso-reloj.webp`, paso2: `${IMG}/v3/simulador-piense-ii-paso-tutor.webp`, reporte: `${IMG}/simulador-piense-ii-reporte.png`, regalo: `${IMG}/simulador-piense-ii-regalo.png` },
  banco: REACTIVOS.length,
  chip: 'Nuevo · preguntas distintas en cada intento',
  hero: {
    h1: 'Simulador PIENSE II: prepárate para entrar a PrepaTec',
    lead: `Practica con un examen de ${EXAMEN_REACTIVOS} ejercicios en ${HORAS}, con las 4 pruebas del PIENSE II y cronómetro. Si fallas, un tutor te da una pista para intentarlo otra vez; al final, un reporte dice cuántos aciertos llevas en cada prueba y qué reforzar.`,
    sellos: [`Examen completo: ${EXAMEN_REACTIVOS} ejercicios en ${HORAS}`, 'Habilidad cognoscitiva, Español, Matemáticas e Inglés', 'Aciertos por prueba y por tema', 'En celular o computadora'],
    alt: 'Simulador PIENSE II de Vorka México: ejercicio con pista del tutor y reporte de aciertos por prueba',
  },
  queEs: {
    apoyo: `Practica con un examen de ${EXAMEN_REACTIVOS} ejercicios en ${HORAS}, con las 4 pruebas del PIENSE II y cronómetro.`,
    texto: 'Un examen de práctica en línea para la prueba PIENSE II del College Board, la que pide PrepaTec para entrar a la prepa: Habilidad cognoscitiva, Español, Matemáticas e Inglés. <b>Si fallas, un tutor te da una pista</b> para intentarlo otra vez; al final, un reporte dice cuántos aciertos llevas y qué reforzar.',
    para: [['Quien va a presentar el PIENSE II', 'Quieres practicar con cronómetro y ver tus aciertos por prueba.'], ['Mamá o papá de quien va a entrar a PrepaTec', 'Quieres saber si tu hijo o hija va bien y qué le falta, sobre todo si busca beca.'], ['Quien quiera regalarlo', 'Lo compras y le llega una liga a quien va a presentar, con su propia cuenta.']],
  },
  planesVenta: [
    { k: 'practica', nombre: 'Práctica', para: 'Solo entrenar, sin límite y con tutor', falta: 'No incluye los exámenes completos', trae: () => ['Calentamientos y simulacros Medios sin límite', 'Práctica por prueba y por tema', 'Tutor con pistas y explicación paso a paso', 'Aciertos y qué reforzar'] },
    { k: 'completo', nombre: 'Examen', para: 'Solo medirte: 2 exámenes completos como el real', falta: 'No incluye la práctica ilimitada', trae: () => [`2 exámenes completos: ${EXAMEN_REACTIVOS} ejercicios en ${HORAS}`, 'El 1.º con tutor para entrenar; el 2.º sin pistas, como el día de la prueba', 'Aciertos por prueba y temas a reforzar'] },
    { k: 'paquete', nombre: 'Completo', para: 'Práctica sin límite + los 2 exámenes completos', trae: () => ['Todo lo del plan Práctica: entrena sin límite con tutor', 'Todo lo del plan Examen: los 2 exámenes completos', '6 meses de acceso a todo'] },
  ],
  diferencias: [
    ['Calentamientos y simulacros Medios sin límite', true, false, true],
    ['Práctica por prueba y por tema', true, false, true],
    ['Tutor con pistas y solución paso a paso', true, 'En el 1.er examen', true],
    ['2 exámenes completos con cronómetro', false, true, true],
    ['Aciertos y qué reforzar', true, true, true],
  ],
  cifras: [[REACTIVOS.length, 'ejercicios originales'], [PRUEBA.length, 'pruebas del PIENSE II'], [Object.keys(TEMAS).length, 'temas medidos en tu reporte'], [EXAMEN_REACTIVOS, 'ejercicios en el examen completo']],
  pasos: [['Contesta como en la prueba', `Las 4 pruebas con cronómetro, al ritmo de ${HORAS} para ${EXAMEN_REACTIVOS} ejercicios. El reloj se pausa mientras lees las explicaciones.`], null,
    [null, `Aciertos sobre ${EXAMEN_REACTIVOS} y por prueba, tus fortalezas y los temas que más aciertos te cuestan, con práctica dirigida.`]],
  ejemplo: { ...ej, etiqueta: `Habilidad cognoscitiva · ${TEMAS[ej.tema]?.nombre || ''}` },
  incluye: [
    { titulo: 'Calentamientos y Medios', tag: 'Práctica', texto: `Calentamientos de ${CAL_REACTIVOS} ejercicios y simulacros Medios de ${MEDIO_REACTIVOS}, con cronómetro y tutor. Sin límite: cada uno trae preguntas que no has visto.` },
    { titulo: 'Examen completo', tag: 'Examen', oro: true, texto: `2 exámenes de ${EXAMEN_REACTIVOS} ejercicios en ${HORAS}: el primero con tutor y el segundo sin pistas, como el día de la prueba. Al final, el reporte por prueba.` },
    { titulo: 'Los 8 tipos de razonamiento', tag: 'Práctica', texto: 'Habilidad cognoscitiva es la prueba que menos se parece a la escuela: practica cada tipo de ejercicio por separado hasta que le agarres el modo.' },
    { titulo: 'Medidor de preparación', texto: 'Una conclusión clara y basada en tus datos: qué tan listo estás y a cuántos aciertos de tu meta.' },
    { titulo: 'Historial en tu cuenta', texto: 'Tu avance se guarda: compara tus simulacros y entra desde cualquier dispositivo durante 6 meses.' },
    { titulo: 'Para regalar', texto: 'Mamá, papá o quien quiera apoyar lo compra y le llega una liga a quien va a presentar, con su propia cuenta.' },
  ],
  comparar: [
    ['Cronómetro en cada simulacro', true, false],
    ['Pista de método cuando fallas (sin darte la respuesta)', true, false],
    ['Explicación paso a paso y la regla detrás', true, 'A veces'],
    ['Aciertos por prueba y por tema', true, false],
    ['Plan de qué reforzar según tus errores', true, false],
    ['Preguntas nuevas en cada simulacro', true, false],
  ],
  estructura: {
    titulo: 'Las 4 pruebas del PIENSE II',
    lead: `El <b>examen completo</b> tiene ${EXAMEN_REACTIVOS} ejercicios en ${HORAS}, con el reparto y las opciones de la guía oficial del College Board. El <b>simulacro Medio</b> es la mitad (${MEDIO_REACTIVOS} ejercicios) con el mismo ritmo.`,
    tabla: tablaPruebas,
  },
  antesRegalo: `<section class="t-sec suave"><div class="marco">
  <div class="cab"><span class="etiqueta">PIENSE II por escuela</span><h2 class="h2" style="margin-top:14px">Qué pide tu prepa</h2>
  <p class="lead">El examen es el mismo; lo que cambia es cuántos puntos pide cada escuela y para qué.</p></div>
  <div class="sv-grid">
    <a class="sv-card" style="text-decoration:none;color:inherit" href="${RUTA}/prepatec/"><h3>PIENSE II para PrepaTec</h3><p>Tec de Monterrey: cómo es la prueba, los 134 puntos de la Beca al Talento Académico y los 107 de la beca socioeconómica.</p></a>
    <a class="sv-card" style="text-decoration:none;color:inherit" href="${RUTA}/cetys/"><h3>PIENSE II para CETYS</h3><p>Prepa de CETYS en Mexicali, Tijuana y Ensenada: los 53 y 64 puntos que piden sus becas.</p></a>
    <a class="sv-card" style="text-decoration:none;color:inherit" href="${RUTA}/udeg/"><h3>Examen de la prepa de la UdeG</h3><p>El PIENSE II vale el 50 % de tu puntaje de admisión; tu promedio de secundaria, el otro 50 %.</p></a>
    <a class="sv-card" style="text-decoration:none;color:inherit" href="${RUTA}/guia/"><h3>Guía de estudio PIENSE II</h3><p>Qué viene en cada prueba, ejemplos resueltos de los 8 tipos de razonamiento y un plan de 4 semanas.</p></a>
  </div>
</div></section>
<style>${CSS_RETO_PIENSE}</style>${bloqueRetoPiense()}`,
  faqTitulo: 'Sobre la prueba y el simulador',
  faq: FAQ_PIENSE,
  final: 'Haz un Calentamiento hoy para ver qué pruebas te faltan y, cuando estés listo, el examen completo para medirte como el día de la prueba.',
  aviso: 'Simulador de práctica de Vorka México con ejercicios originales. No está afiliado al College Board ni al Tec de Monterrey; PIENSE II es una prueba del College Board. Los aciertos son una referencia para orientar el estudio, no el puntaje oficial. Fuentes: Guía de estudio PIENSE II del College Board (2014) y tec.mx/prepatec (admisión y becas, consultadas en diciembre de 2026).',
};
export const IMAGENES_PIENSE = VENTA.imagenes;
