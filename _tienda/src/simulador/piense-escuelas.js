// PIENSE II por escuela (vorka.mx/simulador-piense-ii/prepatec/): qué pide la escuela, cuántos puntos y cómo prepararse.
// Regla: solo datos de fuentes oficiales (tec.mx, cetys.mx, udg.mx y la guía del College Board, revisados el 2-dic-2026); lo que es
// consejo nuestro se presenta como tal. Sin logos ni escudos.
import { esc, pagina } from '../paginas.js';
import { FLECHA, CHECK } from '../marco.generado.js';
import { RUTA, EXAMEN_REACTIVOS, HORAS, PRUEBA, IMAGENES_PIENSE, bloqueRetoPiense, CSS_RETO_PIENSE } from './piense-ii.js';
import { seccionDentro, CSS_DENTRO, CSS_MANADA } from './venta.js';
import { loboSVG } from './lobo.js';
import { compraSimulador, CSS_COMPRA } from './compra-arriba.js';

const SITIO = 'https://vorka.mx';
const VERIFICADO = '2 de diciembre de 2026';
const GUIA = 'https://secure-media.collegeboard.org/digitalServices/pdf/oprla/guia-piense-2.pdf';

export const ESCUELAS_PIENSE = {
  prepatec: {
    nombre: 'PrepaTec', completo: 'Tec de Monterrey (PrepaTec)', art: '', al: 'al Tec de Monterrey', con: 'con el Tec de Monterrey',
    puntos: 'Para la Beca al Talento Académico, al menos 134 puntos; para la beca socioeconómica, al menos 107.',
    // Search Console dic 2026: «simulador prepa tec», «prepa tec simulador» (lugar 5 a 7, CTR 1.7 %): el título anterior no decía «simulador»
    titulo: 'Simulador examen PrepaTec 2027: PIENSE II y puntaje de beca | Vorka México',
    descripcion: `Practica el examen de admisión de PrepaTec (PIENSE II) con 10 preguntas gratis. Puntaje para beca: 134 (Talento Académico) y 107 (socioeconómica). Qué viene y fechas 2027.`,
    h1: 'Simulador del examen PrepaTec: el PIENSE II, qué viene y cuántos puntos piden',
    lead: 'El Tec de Monterrey usa la prueba PIENSE II del College Board para entrar a PrepaTec. El examen es el mismo para todos; los puntos cuentan sobre todo para las becas.',
    resp: 'PrepaTec pide la prueba PIENSE II. Para la Beca al Talento Académico necesitas al menos <b>134 puntos</b>; para la beca socioeconómica, al menos <b>107</b>.',
    fuentes: [
      { nombre: 'Reglamento de Admisiones del Tec de Monterrey (febrero 2025), Art. 3', url: 'https://tec.mx/sites/default/files/inline-files/reglamento-admisiones-preparatoria-profesional-2025.pdf' },
      { nombre: 'Tec de Monterrey: PrepaTec, admisión', url: 'https://tec.mx/es/prepatec' },
      { nombre: 'Tec de Monterrey: becas y apoyos de PrepaTec', url: 'https://tec.mx/es/prepatec/becas' },
      { nombre: 'College Board: Guía de estudio PIENSE II', url: GUIA },
    ],
    pide: [
      ['Prueba de admisión: PIENSE II', 'El Reglamento de Admisiones del Tec (Art. 3) la fija como prueba institucional para preparatoria. Según su página de admisión, se presenta en persona, en sus prepas o sedes.'],
      ['134 puntos para la Beca al Talento Académico', 'Con hasta dos oportunidades en la convocatoria nacional. En Cumbres, Eugenio Garza Sada y Eugenio Garza Lagüera, una sola oportunidad.'],
      ['107 puntos para la beca socioeconómica', 'Es el puntaje mínimo de la PIENSE II que pide el Tec para la beca socioeconómica, además de los requisitos económicos.'],
    ],
    fechas: 'Según la página de becas del Tec, la convocatoria nacional de la Beca al Talento Académico (todos los campus menos Monterrey) cierra el 22 de enero de 2027. Antes, a más tardar el 20 de enero, ya debes estar admitido, y si vas a presentar la PIENSE II por segunda vez, el límite es el 16 de enero. La de los campus de Monterrey cerró el 23 de noviembre de 2026. Revisa las fechas de tu campus en tec.mx/prepatec.',
    // Fechas de tec.mx/es/prepatec/becas (revisadas el 1-ene-2027). Cada renglón se quita solo cuando pasa su día.
    calendario: { titulo: 'Fechas para entrar en agosto de 2027', fuente: 'https://tec.mx/es/prepatec/becas', revisado: '1 de enero de 2027', nota: 'La convocatoria de los campus de Monterrey cerró el 23 de noviembre de 2026.', dias: [
      ['2027-01-16', 'Beca al Talento Académico, campus fuera de Monterrey', 'Último día para presentar la PIENSE II por segunda vez'],
      ['2027-01-20', 'Beca al Talento Académico, campus fuera de Monterrey', 'Último día para estar admitido'],
      ['2027-01-21', 'Beca socioeconómica', 'Cierre de la tercera fecha de solicitud'],
      ['2027-01-22', 'Beca al Talento Académico, campus fuera de Monterrey', 'Cierre de la convocatoria'],
      ['2027-02-18', 'Beca socioeconómica', 'Cierre de la última fecha de solicitud'],
    ] },
    faqExtra: [{ p: '¿Cuál es el puntaje máximo del PIENSE II?', r: 'Ni el Tec de Monterrey ni la guía de estudio del College Board que revisamos publican la escala ni el puntaje máximo de la PIENSE II. Lo que sí publica el Tec son los mínimos de sus becas de PrepaTec: 134 puntos para la Beca al Talento Académico y 107 para la beca socioeconómica. El simulador te da tus aciertos por prueba, de 154, para que midas tu avance.' },],
    nota: 'El Tec no publica en su página un mínimo de puntos para la admisión ni cómo se convierten los aciertos en puntos. Confirma con Admisiones de tu campus.',
  },
  cetys: {
    nombre: 'CETYS', completo: 'CETYS Universidad', al: 'a CETYS Universidad', con: 'con CETYS Universidad',
    titulo: 'Examen de admisión prepa CETYS 2027: PIENSE II y becas | Vorka México',
    descripcion: `La prepa de CETYS pide el examen PIENSE II: ${EXAMEN_REACTIVOS} ejercicios en ${HORAS}. Con 53 puntos en habilidad cognitiva ya puedes pedir beca. Qué viene y cómo practicar.`,
    h1: 'PIENSE II para la prepa de CETYS: qué viene y cuántos puntos piden',
    lead: 'CETYS Universidad usa el examen PIENSE II del College Board para entrar a su preparatoria en Mexicali, Tijuana y Ensenada. Tus puntos también deciden de qué tamaño puede ser tu beca.',
    resp: 'La prepa de CETYS pide el examen PIENSE II. Para pedir beca necesitas al menos <b>53 puntos en habilidad cognitiva</b>; las becas más altas piden <b>64 puntos de promedio</b> con 53 en cada habilidad.',
    puntos: 'CETYS no publica un mínimo para la admisión, pero sí para sus becas de prepa: la Beca BANI (10 % a 25 %) pide 53 puntos o más en habilidad cognitiva y promedio de 8.5; la Beca al Mérito Académico (25 % a 90 %) pide 64 puntos de promedio en las tres habilidades, con al menos 53 en cada una, y promedio de 9.0.',
    fuentes: [
      { nombre: 'CETYS: Becas y apoyos financieros para Preparatoria (2024)', url: 'https://www.cetys.mx/wp-content/uploads/2024/01/Becas-y-Apoyos-Financieros-para-Preparatoria.pdf' },
      { nombre: 'CETYS: Admisiones Prepa', url: 'https://www.cetys.mx/admisiones-prepa/' },
      { nombre: 'CETYS: Beca Prepa Reconext 2026', url: 'https://www.cetys.mx/wp-content/uploads/2025/11/2026-Beca-Prepa-Reconext.pdf' },
      { nombre: 'CETYS: Guía de estudio PIENSE II', url: 'https://www.cetys.mx/wp-content/uploads/2019/03/Guia-de-estudio-PIENSE-II-2019.pdf' },
    ],
    pide: [
      ['Examen de admisión: PIENSE II', 'Lo nombra el folleto oficial de becas de la prepa, y CETYS comparte en su sitio la guía de estudio PIENSE II del College Board.'],
      ['53 puntos para la Beca BANI', 'Beca del 10 % al 25 %: 53 puntos o más en habilidad cognitiva y promedio de secundaria desde 8.5.'],
      ['64 puntos para las becas altas', 'Beca al Mérito Académico (25 % a 90 %): 64 puntos de promedio en las tres habilidades, al menos 53 en cada una, y promedio de 9.0. La Beca Reconext (100 %, solo Mexicali) pide lo mismo.'],
      ['$5,000 de proceso de admisión', 'Según su página de Admisiones Prepa, incluye el examen, la guía, una evaluación diagnóstica de inglés y un curso de preparación, y se descuenta de la inscripción.'],
    ],
    fechas: 'CETYS aún no publica el calendario para entrar en agosto de 2027. Como referencia, la Beca Reconext 2026 abrió el 3 de febrero y cerró el 8 de mayo de 2026. Pregunta por las fechas de tu campus en cetys.mx/admisiones-prepa.',
    nota: 'Los puntos de arriba son los que piden las becas; CETYS no publica cómo se convierten los aciertos en puntos. Para licenciatura CETYS usa otro examen, la PAA.',
  },
  udeg: {
    nombre: 'la prepa de la UdeG', corto: 'UdeG', completo: 'Universidad de Guadalajara', al: 'a la Universidad de Guadalajara', con: 'con la Universidad de Guadalajara',
    titulo: 'Examen prepa UdeG 2027: simulador y guía del PIENSE II | Vorka México',
    descripcion: `El examen para entrar a la prepa de la UdeG es el PIENSE II: vale el 50 % de tu puntaje y tu promedio de secundaria el otro 50 %. Qué viene, fechas 2027 y simulador.`,
    h1: 'Examen para la prepa de la UdeG: el PIENSE II, qué viene y cómo cuenta',
    lead: 'Para entrar a las preparatorias de la Universidad de Guadalajara (SEMS) presentas el examen PIENSE II, una sola vez al año. En 2026 lo presentaron 37,642 aspirantes.',
    resp: 'En la UdeG el examen PIENSE II vale el <b>50 % de tu puntaje de admisión</b>; el otro <b>50 % es tu promedio de secundaria</b>. Cada punto del examen cuenta.',
    puntos: 'La UdeG no publica un mínimo: tu puntaje de admisión es 50 % el examen PIENSE II y 50 % el promedio de tu certificado de secundaria, y los lugares se dan según ese puntaje.',
    fuentes: [
      { nombre: 'SEMS UdeG: requisitos de admisión al Bachillerato General', url: 'https://www.sems.udg.mx/requisitos-de-admision-bgc' },
      { nombre: 'SEMS UdeG: aspirantes que presentaron la Prueba Piense II (2 de junio de 2026)', url: 'https://www.sems.udg.mx/noticias/realiza-examen-de-admision-el-984-de-aspirantes-registrados-prepas-udg' },
      { nombre: 'UdeG: calendario de trámites 2026-B', url: 'https://escolar.udg.mx/sites/default/files/adjuntos/calendario2026b.pdf' },
      { nombre: 'UdeG: Guía de estudios Piense II (bachillerato y carreras técnicas)', url: 'https://escolar.udg.mx/guia-de-estudios-piense-ii-bachillerato-y-carreras-tecnicas' },
      { nombre: 'UdeG: aranceles 2026', url: 'https://escolar.udg.mx/aranceles-2026' },
    ],
    pide: [
      ['Examen de admisión: PIENSE II', 'El SEMS lo llama Prueba Piense II y se presenta en persona, dentro de los planteles.'],
      ['50 % examen, 50 % promedio', 'Tu puntaje de admisión se arma mitad con el examen y mitad con el promedio de tu certificado de secundaria.'],
      ['Un solo examen al año', 'El examen de 2026 sirvió para entrar en los calendarios 2026-B y 2027-A. Si no te va bien, esperas un año.'],
      ['$1,003 de proceso de selección', 'Es el arancel 2026 de la UdeG para el proceso de selección de preparatoria.'],
    ],
    fechas: 'En 2026 el registro fue del 1 al 28 de febrero, el examen el 30 de mayo y el 6 de junio, y el dictamen el 10 de agosto. Las fechas de 2027 aún no se publican; revisa escolar.udg.mx a principios de año.',
    nota: 'La UdeG publica su propia guía del Piense II: revisa en ella las secciones de tu examen. No publica cómo se convierten los aciertos en puntos. Para licenciatura la UdeG usa otro examen, la PAA.',
  },
};

const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
/** Tabla de fechas que siguen por venir (hora de CDMX); sin fechas por venir no sale nada. */
export function tablaFechas(c, ahora = new Date()) {
  const hoy = ahora.toLocaleDateString('en-CA', { timeZone: 'America/Mexico_City' });
  const dias = (c?.dias || []).filter(([d]) => d >= hoy);
  if (!dias.length) return '';
  return `
<section class="t-sec"><div class="marco">
  <div class="cab"><h2 class="h2">${esc(c.titulo)}</h2></div>
  <table class="pu-tabla"><thead><tr><th scope="col">Fecha</th><th scope="col">Beca</th><th scope="col">Qué pasa ese día</th></tr></thead><tbody>${dias.map(([d, beca, que]) => `<tr><th scope="row">${Number(d.slice(8))} de ${MESES[Number(d.slice(5, 7)) - 1]}</th><td data-c="Beca">${esc(beca)}</td><td data-c="Qué pasa ese día">${esc(que)}</td></tr>`).join('')}</tbody></table>
  <p class="pu-nota">${esc(c.nota)} Fuente: <a href="${esc(c.fuente)}" rel="noopener">página de becas de PrepaTec</a>, revisada el ${esc(c.revisado)}. El Tec puede cambiarlas: confírmalas con Admisiones de tu campus.</p>
</div></section>
`;
}

export async function paginaPienseEscuela(env, clave) {
  const u = ESCUELAS_PIENSE[clave];
  if (!u) return null;
  const { tarjeta, barra } = await compraSimulador(env, { app: 'simulador-piense-ii', nombre: 'Simulador PIENSE II', para: `para ${u.corto || u.nombre}` });
  const ruta = `${RUTA}/${clave}/`;
  const fechas = tablaFechas(u.calendario);
  const faq = [
    { p: `¿Qué examen pide ${u.nombre}?`, r: `La prueba PIENSE II del College Board: ${EXAMEN_REACTIVOS} ejercicios de opción múltiple en ${HORAS}, en cuatro pruebas (Habilidad cognoscitiva, Español, Matemáticas e Inglés).` },
    { p: `¿Cuántos puntos necesito en el PIENSE II para ${u.nombre}?`, r: `${u.puntos} ${u.nota}` },
    ...(u.faqExtra || []),
    { p: '¿Cuándo son las fechas?', r: u.fechas },
    { p: '¿Cómo me preparo para la Habilidad cognoscitiva?', r: 'Es la prueba que menos se parece a la escuela: mide razonamiento con 8 tipos de ejercicio (transformaciones lógicas, metáforas, analogías, secuencias, matrices, diagramas, razonamiento condicional y práctico). Lo que más ayuda es conocer cada tipo y practicarlo con tiempo. Este consejo es nuestro.' },
    { p: '¿El simulador de Vorka es la prueba oficial?', r: `No. Es un simulador de práctica con ejercicios originales que siguen las pruebas y el tipo de ejercicios de la guía del College Board. No estamos afiliados al College Board ni ${u.al}.` },
  ];
  const ld = [
    { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faq.map(f => ({ '@type': 'Question', name: f.p, acceptedAnswer: { '@type': 'Answer', text: f.r } })) },
    { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Simulador PIENSE II', item: `${SITIO}${RUTA}/` },
      { '@type': 'ListItem', position: 2, name: `PIENSE II ${u.corto || u.nombre}`, item: `${SITIO}${ruta}` }] },
  ];
  const filas = PRUEBA.map(([, nombre, , desc, n, min, op]) => `<tr><th scope="row">${esc(nombre)}</th><td data-c="Ejercicios">${n}</td><td data-c="Opciones">${op}</td><td data-c="Qué evalúa">${esc(desc)}</td></tr>`).join('');
  return pagina({ titulo: u.titulo, ruta, descripcion: u.descripcion, imagen: `${SITIO}/assets/tienda/v3/simulador-piense-ii-og.jpg`,
    head: `<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>${CSS}${CSS_COMPRA}<style>${CSS_MANADA}${CSS_DENTRO}${CSS_RETO_PIENSE}</style>`,
    cuerpo: `
<section class="pu-hero"><div class="marco">
  <nav class="t-volver" aria-label="Ruta"><a href="${RUTA}/">Simulador PIENSE II</a> / ${esc(u.corto || u.nombre)}</nav>
  <h1 class="t-h1">${esc(u.h1)}</h1>
  <p class="t-lead">${esc(u.lead)}</p>
  <p class="pi-resp">${u.resp}</p>
  <p class="pi-lobos">${loboSVG({ mentor: true, animo: 'feliz', ansioso: true })}${loboSVG({ pelaje: 'canela', playera: 'oro', animo: 'festejo', ansioso: true })}<span><b>Practica con Vorka Wolf.</b> Si fallas, te da una pista en lugar de la respuesta; tu lobito festeja cada avance y lleva tu racha.</span></p>
  ${tarjeta}
  <p class="pu-fuente">Fuentes: ${u.fuentes.map(x => `<a href="${esc(x.url)}" rel="noopener">${esc(x.nombre)}</a>`).join('; ')}. Revisado el ${VERIFICADO}. Confirma siempre los requisitos vigentes ${esc(u.con)}.</p>
</div></section>

<section class="t-sec suave"><div class="marco">
  <div class="cab"><h2 class="h2">Lo que pide ${esc(u.nombre)}</h2></div>
  <div class="pu-grid">${u.pide.map(([t, p]) => `<div class="pu-card"><h3>${esc(t)}</h3><p>${esc(p)}</p></div>`).join('')}</div>
  ${fechas ? '' : `<p class="pu-nota">${CHECK.replace('<svg', '<svg style="width:14px;height:14px;vertical-align:-2px"')} ${esc(u.fechas)}</p>`}
  <p class="pu-nota">${esc(u.nota)}</p>
</div></section>

${fechas}${seccionDentro('Simulador PIENSE II', IMAGENES_PIENSE)}

<section class="t-sec"><div class="marco">
  <div class="cab"><h2 class="h2">Qué viene en el PIENSE II</h2>
  <p class="lead">${EXAMEN_REACTIVOS} ejercicios de opción múltiple en ${HORAS}, según la guía de estudio oficial del College Board.</p></div>
  <table class="pu-tabla"><thead><tr><th scope="col">Prueba</th><th scope="col">Ejercicios</th><th scope="col">Opciones</th><th scope="col">Qué evalúa</th></tr></thead><tbody>${filas}</tbody></table>
  <div class="pu-botones"><a class="btn acento" href="${RUTA}/?plan=paquete#comprar">Comprar el simulador PIENSE II ${FLECHA}</a><a class="btn blanco" href="${RUTA}/guia/">Guía con ejemplos resueltos</a></div>
</div></section>

${bloqueRetoPiense()}

<section class="t-sec suave"><div class="marco">
  <h2 class="h2">PIENSE II y ${esc(u.nombre)}</h2>
  <div class="t-faq" style="margin-top:22px">${faq.map(f => `<details><summary>${esc(f.p)}</summary><div>${esc(f.r)}</div></details>`).join('')}</div>
</div></section>

<section class="t-sec"><div class="marco"><p class="t-nota">Página informativa de Vorka México. No estamos afiliados ${esc(u.al)} ni al College Board. Los datos salen de las fuentes oficiales citadas arriba y pueden cambiar.</p></div></section>
${barra}`,
  });
}

const CSS = `<style>
.pu-hero{padding:clamp(12px,3vw,40px) 0 clamp(32px,4vw,56px)}
.pu-hero h1{margin-top:14px;max-width:820px}.pu-hero .t-lead{margin-top:14px;max-width:720px}
.pu-fuente{margin-top:16px;font-size:14px;color:var(--fg-2);max-width:720px}.pu-fuente a{color:var(--morado)}
.pu-botones{display:flex;flex-wrap:wrap;gap:10px;margin-top:22px}
.pu-tabla{width:100%;border-collapse:collapse;margin-top:18px;font-size:15.5px;background:var(--card);border-radius:var(--r);overflow:hidden;box-shadow:var(--sombra)}
.pu-tabla th,.pu-tabla td{text-align:left;padding:13px 16px;border-bottom:1px solid var(--line);vertical-align:top}
.pu-tabla thead th{font-size:13px;color:var(--fg-2);font-weight:650}
.ex-tabla tbody th{font-weight:600}.ex-tabla td{color:var(--fg-2)}.ex-tabla td b{color:var(--fg)}.ex-c[hidden]{display:none}
@media(max-width:640px){.pu-tabla thead{display:none}.pu-tabla tr{display:block;padding:8px 0;border-bottom:1px solid var(--line)}.pu-tabla th{display:block;border:0;padding-bottom:4px}.pu-tabla td{display:block;border:0;padding:4px 16px}.pu-tabla td::before{content:attr(data-c);display:block;font-size:12px;font-weight:600;color:var(--fg-2)}}
.pu-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,280px),1fr));gap:14px;margin-top:24px}
.pu-card{background:var(--card);border:1px solid var(--line);border-radius:var(--r);padding:22px;box-shadow:var(--sombra)}
.pu-card h3{font-size:17.5px;letter-spacing:-.02em;margin-bottom:6px}.pi-resp{margin-top:18px;max-width:720px;padding:16px 18px;border-left:3px solid var(--morado);background:var(--card);border-radius:var(--r);font-size:17px}
.pi-lobos{display:flex;align-items:center;gap:6px;margin-top:18px;max-width:720px;color:var(--fg-2);font-size:15.5px;line-height:1.4}.pi-lobos .lobo{width:64px;height:auto;flex:none;background:#F4F2EF;border-radius:50%;padding:3px}.pi-lobos span{margin-left:8px}.pi-lobos b{color:var(--fg)}
.pu-card p{color:var(--fg-2);font-size:15.5px}
.pu-nota{margin-top:14px;font-size:14px;color:var(--fg-2)}.pu-nota a{color:var(--morado)}
.eu-buscar{display:block;margin-top:22px;max-width:520px}
.eu-buscar input{width:100%;font:inherit;font-size:17px;padding:14px 18px;border-radius:14px;border:1.5px solid var(--line-2);background:var(--card);color:var(--fg)}
.eu-buscar input:focus{outline:2px solid var(--fg);outline-offset:1px}
.eu-vacio{margin-top:14px;color:var(--fg-2)}
</style>`;
