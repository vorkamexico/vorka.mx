// Guías de Vorka Learn (vorka.mx/learn/<examen>/<guía>/): contenido útil para quien busca en Google cómo es su examen,
// cuánto necesita y cómo estudiar. Es la rama editorial de Vorka México (plantilla propia en src/learn.js, sin tienda):
// un solo llamado al simulador, al final. Los datos aquí; el diseño (páginas, encabezado, colores, dibujos, búsqueda,
// acerca, RSS) en src/learn/. Índices: /learn/ (todas) y /learn/<examen>/. Las URL viejas /<simulador>/guias/… → 301.
// La página de venta de cada simulador sigue ligando a sus guías (seccionGuias).
// Reglas (política de la organización: sin inventar datos):
//  - Todo dato concreto sale de la fuente que la guía cita en «Fuentes» (revisadas el 31 de octubre de 2026; las del IPN,
//    el 6 de noviembre de 2026: cada guía puede traer su propio actualizado / actualizadoTxt).
//  - Lo que es consejo nuestro se presenta como tal. Ejemplos de preguntas: solo propios y marcados.
//  - PAA: sin minutos por sección (la única guía del College Board con tiempos es de 2020; ver commit 5501997).
//  - Nunca «oficial» para el simulador: es un simulador de práctica de Vorka México.
import { FECHAS_LEARN } from '../learn/fechas.generado.js';
import { articulos as articulosLearn } from '../learn/datos.js';
import { esc } from '../paginas.js';
import { SITIO, RUTA_LEARN, p, ul, ol, tabla, nota, caja, a, ext, textoPlano, conMarca } from '../learn.js';
import { configAnuncios } from '../anuncios.js';
import { paginaGuia, paginaIndiceExamen, paginaLearnPortada, paginaIndiceSeccion } from '../learn/paginas.js';
import { UNIVERSIDADES } from './paa-universidades.js';
import { compraSimulador, CSS_COMPRA } from './compra-arriba.js';
import { FINANZAS, ARTICULOS_FINANZAS, rutaArticuloFinanzas, RUTA_FINANZAS, paginaArticuloFinanzas } from '../learn-finanzas.js';
import { TEMA_NEGOCIO } from '../learn-negocio.js';
import { TEMA_CAMINO } from '../learn-camino.js';
import { TEMA_APPS } from '../learn-apps.js';
import { TEMA_WEB } from '../learn-web.js';
import { TEMA_FIESTAS } from '../learn-fiestas.js';
import { urlsHerramientas } from '../learn/herramientas.js';   // herramientas gratis (/learn/herramientas/…) en el sitemap

export const ACTUALIZADO = '2026-10-31';
export const ACTUALIZADO_TXT = 'octubre de 2026';

// ---------- fuentes (todas revisadas el 31 de octubre de 2026) ----------
const F = {
  cbPaa: { nombre: 'College Board Puerto Rico y América Latina: página de la PAA', url: 'https://latam.collegeboard.org/paa/' },
  tecBecas: { nombre: 'Tec de Monterrey: becas de Profesional, requisitos para agosto de 2027 (consultada el 21 de diciembre de 2026)', url: 'https://tec.mx/es/profesional/becas' },
  cb2020: { nombre: 'College Board: PAA, preguntas y respuestas (2020)', url: 'https://latam.collegeboard.org/wp-content/uploads/2020/04/2020-PAA-Preguntas-y-Respuestas.pdf' },
  // Temario de la PAA (revisadas el 2 de enero de 2027)
  cbGuia2021: { nombre: 'College Board: Guía de estudio de la PAA en línea, 2021 (publicada por la UDEM)', url: 'https://www.udem.edu.mx/sites/default/files/2021-10/Guia-de-Estudio-e-PAA.pdf' },
  cbGuia2020: { nombre: 'College Board: Guía de estudio de la PAA, 2020 (publicada por la UMIP)', url: 'https://www.umip.ac.pa/documents/guia-estudio-paa.pdf' },
  cbPractica: { nombre: 'College Board: Prueba de práctica de la PAA, 2018 (página de la UdeG para aspirantes)', url: 'https://escolar.udg.mx/guia-de-estudios-paa-licenciaturas-y-tecnico-superior-universitario' },
  unamInstr: { nombre: 'DGAE UNAM: Instructivo del Concurso de Selección Ingreso a Licenciatura 2026', url: 'https://repositorio.dgae.unam.mx/Licenciatura2026/instructivo_licenciatura2026.pdf' },
  unamOferta: { nombre: 'UNAM: Oferta académica de licenciatura por área', url: 'https://oferta.unam.mx/' },
  unamComision: { nombre: 'Gaceta UNAM: Recomendación de la Comisión Técnica sobre el examen de control presencial (agosto de 2026)', url: 'https://www.gaceta.unam.mx/wp-content/uploads/2026/08/260803-recomendacion-comision-tecnica-de-la-unam.pdf' },
  forbesControl: { nombre: 'Forbes México: la UNAM anuncia fechas del examen de control presencial (4 de agosto de 2026)', url: 'https://forbes.com.mx/unam-anuncia-fechas-del-examen-de-control-presencial-para-licenciatura/' },
  excelsiorInforme: { nombre: 'Excélsior: el informe técnico de la UNAM sobre el examen de licenciatura 2026', url: 'https://www.excelsior.com.mx/nacional/unam-opero-examen-virtual-con-matriz-hace-15-anos' },
  mdmlConv: { nombre: 'Mi derecho, mi lugar: Convocatoria 2026 (fecha ampliada)', url: 'https://www.miderechomilugar.gob.mx/blog/wp-content/uploads/2026/04/CONVOCATORIA-2026_Fecha-ampliada.pdf' },
  mdmlInstr: { nombre: 'Mi derecho, mi lugar: Instructivo 2026 (fecha ampliada)', url: 'https://www.miderechomilugar.gob.mx/blog/wp-content/uploads/2026/04/INSTRUCTIVO-2026_Fecha-ampliada.pdf' },
  mdmlCatalogo: { nombre: 'Mi derecho, mi lugar: Catálogo de opciones educativas con examen 2026', url: 'https://www.miderechomilugar.gob.mx/blog/wp-content/uploads/2026/02/CATALOGO-DE-OPCIONES-EDUCATIVAS-CON-EXAMEN-2026.pdf' },
  mdmlBuscador: { nombre: 'Mi derecho, mi lugar: buscador de opciones educativas', url: 'https://www.miderechomilugar.gob.mx/buscador-escuelas' },
  ugConv: { nombre: 'Universidad de Guanajuato: Convocatoria Bachillerato General y Bivalente, primer semestre, agosto-diciembre 2026', url: 'https://www.ugto.mx/admisionug/images/convocatorias/agosto2026/convocatoria_bachillerato_primer_nivel_ago_dic_final_v3.pdf' },
  ugFicha: { nombre: 'Universidad de Guanajuato: Ficha técnica del Bachillerato General, ENMS León, agosto-diciembre 2026', url: 'https://www.ugto.mx/admisionug/images/nms/2026/fichas/Ficha_tecnica_PE_Bachillerato_General_ENMS_Le%C3%B3n_EXANI26.pdf' },
  ipnA: { nombre: 'IPN: Convocatoria de admisión a nivel superior, modalidad escolarizada, ingreso agosto 2026 - enero 2027', url: 'https://www.admision.ipn.mx/nse/convocatoria/index.html' },
  ipnB: { nombre: 'IPN: Convocatoria de admisión a nivel superior, modalidad escolarizada, ingreso febrero - julio 2027', url: 'https://www.admision.ipn.mx/nse/convocatoria/index-272.html' },
  ipnC: { nombre: 'IPN: Convocatoria de admisión a nivel superior, modalidad no escolarizada y mixta, ingreso agosto 2026', url: 'https://www.admision.ipn.mx/nsd/convocatoria/index.html' },
  ipnTemario: { nombre: 'IPN: Temario de estudio para el ingreso al IPN (nivel superior)', url: 'https://www.ipn.mx/assets/files/des/docs/Temarios/temario-de-estudio-para-el-ingreso-al-ipn.pdf' },
  ipnOferta: { nombre: 'IPN: Oferta de lugares por programa académico, modalidad escolarizada, agosto 2026 (anexo de la convocatoria)', url: 'https://admision.ipn.dae.support/nse/convocatoria/ANEXO/escolarizado271.html' },
  ugBach: { nombre: 'Universidad de Guanajuato: Admisión a bachillerato', url: 'https://www.ugto.mx/admisionug/bachilleratos' },
  exani: { nombre: 'CENEVAL: Guía para el sustentante del nuevo EXANI-I', url: 'https://ceneval.edu.mx/wp-content/uploads/2021/09/1_Guia-EXANI-I_sm.pdf' },
  // EXANI-II, EXCOBA y PIENSE II (revisadas el 20 de diciembre de 2026; las de universidades, en nov y dic de 2026)
  cenevalExani2: { nombre: 'CENEVAL: EXANI-II, examen de ingreso a educación superior (estructura, calificación y modalidades)', url: 'https://ceneval.edu.mx/examenes-ingreso-exani_ii/' },
  cenevalExani2Guia: { nombre: 'CENEVAL: Guía interactiva del EXANI-II', url: 'https://guias.ceneval.edu.mx/exani-ii/' },
  cenevalCasa: { nombre: 'CENEVAL: requisitos del examen desde casa', url: 'https://ceneval.edu.mx/examendesdecasa/' },
  uanlTipos: { nombre: 'UANL: tipos de examen por facultad, noviembre de 2026', url: 'https://www.uanl.mx/wp-content/uploads/2019/02/Tipos_de_examen_2026_nov_v5.pdf' },
  buapConv: { nombre: 'BUAP: Convocatoria de registro, Nivel Superior, Admisión 2026', url: 'https://admision.buap.mx/sites/default/files/Admision_2026/2.Nivel_Superior/Convocatoria_de_registro_nivel_superior_2026.pdf' },
  uaqExcoba: { nombre: 'UAQ: Instructivo del Excoba (Examen de Competencias Básicas), licenciatura, con el Anexo I de programas 2026-1', url: 'https://dsa.uaq.mx/convocatorias/Convocatoria-2026/Instructivo%20EXCOBA-UAQ-Licenciatura.pdf' },
  ugExcoba: { nombre: 'Universidad de Guanajuato: Instructivo y temario del EXCOBA', url: 'https://www.ugto.mx/admisionug/descargar-guia-excoba' },
  ugConvLic: { nombre: 'Universidad de Guanajuato: Convocatoria de licenciatura agosto-diciembre 2026', url: 'https://www.ugto.mx/admisionug/images/admision2026/licenciatura/Conv_licenciaturas_ago_dic_2026_final.pdf' },
  ugGuiaLic: { nombre: 'Universidad de Guanajuato: Guía del aspirante a licenciatura enero-junio 2026', url: 'https://www.ugto.mx/admisionug/images/admision2026/licenciatura/guia_del_aspirante_licenciatura_ene_jun_2026.pdf' },
  cbPiense: { nombre: 'College Board: Guía de estudio PIENSE II', url: 'https://secure-media.collegeboard.org/digitalServices/pdf/oprla/guia-piense-2.pdf' },
  semsReq: { nombre: 'SEMS UdeG: requisitos de admisión al Bachillerato General', url: 'https://www.sems.udg.mx/requisitos-de-admision-bgc' },
  semsAspirantes: { nombre: 'SEMS UdeG: aspirantes que presentaron la Prueba Piense II (junio de 2026)', url: 'https://www.sems.udg.mx/noticias/realiza-examen-de-admision-el-984-de-aspirantes-registrados-prepas-udg' },
  udgCalendario: { nombre: 'UdeG: calendario de trámites 2026-B', url: 'https://escolar.udg.mx/sites/default/files/adjuntos/calendario2026b.pdf' },
  udgGuiaPiense: { nombre: 'UdeG: Guía de estudios Piense II (bachillerato y carreras técnicas)', url: 'https://escolar.udg.mx/guia-de-estudios-piense-ii-bachillerato-y-carreras-tecnicas' },
  udgAranceles: { nombre: 'UdeG: aranceles 2026', url: 'https://escolar.udg.mx/aranceles-2026' },
  tecBecas: { nombre: 'Tec de Monterrey: becas de PrepaTec', url: 'https://tec.mx/es/prepatec/becas' },
};
const uniFuentes = claves => claves.flatMap(k => UNIVERSIDADES[k].fuentes);

// ---------- los simuladores ----------
export const SIMS = {
  'simulador-paa': {
    clave: 'paa', examen: 'PAA', nombre: 'PAA', titulo: 'Simulador PAA', og: `${SITIO}/assets/tienda/v3/simulador-paa-og.jpg`,
    indice: {
      titulo: 'Guías de la PAA: qué viene, puntaje y preparación',
      descripcion: 'Guías para la PAA del College Board: qué viene en el examen, cómo se calcula el puntaje, cuánto pide cada universidad y un plan de 4 semanas.',
      h1: 'Guías para prepararte para la PAA',
      lead: 'Lo que necesitas saber de la Prueba de Aptitud Académica, con fuentes oficiales, y cómo practicar sin perder tiempo.',
    },
    aviso: 'No estamos afiliados al College Board ni a ninguna universidad; PAA es una prueba del College Board.',
  },
  'simulador-unam': {
    clave: 'unam', examen: 'UNAM', nombre: 'UNAM', titulo: 'Simulador UNAM', og: `${SITIO}/assets/tienda/v3/simulador-unam-og.jpg`,
    indice: {
      titulo: 'Guías del examen UNAM de licenciatura',
      descripcion: 'Guías para el examen de admisión a licenciatura de la UNAM: qué viene según tu área, cómo estudiar y de qué dependen los aciertos para entrar.',
      h1: 'Guías para el examen de la UNAM',
      lead: 'Cómo es el examen de licenciatura, cómo se asignan los lugares y un plan de estudio, con lo que publica la propia UNAM.',
    },
    aviso: 'No estamos afiliados a la UNAM.',
  },
  'simulador-ecoems': {
    clave: 'ecoems', examen: 'ECOEMS', nombre: 'ECOEMS', titulo: 'Simulador ECOEMS', og: `${SITIO}/assets/tienda/v3/simulador-ecoems-og.jpg`,
    indice: {
      titulo: 'Guías ECOEMS: examen, opciones y preparación',
      descripcion: 'Guías para el proceso «Mi derecho, mi lugar» (antes COMIPEMS): qué viene en el examen de la UNAM y el IPN, cómo elegir tus opciones y cómo prepararte.',
      h1: 'Guías para el examen ECOEMS',
      lead: 'Para quien va a entrar a la prepa en la zona metropolitana del Valle de México, y para su familia: el proceso, el examen y cómo elegir.',
    },
    aviso: 'No estamos afiliados a la UNAM, al IPN, al ECOEMS ni a la SEP.',
  },
  'simulador-prepa-ug': {
    clave: 'prepa-ug', examen: 'Prepa UG', nombre: 'prepa UG', titulo: 'Simulador prepa UG', og: `${SITIO}/assets/tienda/v3/simulador-prepa-ug-og.jpg`,
    indice: {
      titulo: 'Guías para entrar a la prepa de la UG',
      descripcion: 'Guías para el examen de admisión a la prepa de la Universidad de Guanajuato: qué viene en el EXANI-I, cómo se calcula tu resultado y cómo prepararte.',
      h1: 'Guías para la prepa de la UG',
      lead: 'El examen de admisión al bachillerato de la Universidad de Guanajuato, explicado con su convocatoria y su ficha técnica.',
    },
    aviso: 'No estamos afiliados a la Universidad de Guanajuato, a CENEVAL ni a la Secretaría de Educación de Guanajuato.',
  },
  'simulador-ipn': {
    clave: 'ipn', examen: 'IPN', nombre: 'IPN', titulo: 'Simulador IPN', og: `${SITIO}/assets/tienda/v3/simulador-ipn-og.jpg`,
    indice: {
      titulo: 'Guías del examen IPN de licenciatura',
      descripcion: 'Guías para el examen de admisión a licenciatura del IPN: qué viene en las 140 preguntas, cómo se asignan los lugares, fechas, costo y cómo prepararte.',
      h1: 'Guías para el examen del IPN',
      lead: 'El examen de admisión a nivel superior del Instituto Politécnico Nacional, explicado con su convocatoria y su temario oficial.',
    },
    aviso: 'No estamos afiliados al Instituto Politécnico Nacional.',
  },
  'simulador-exani-ii': {
    clave: 'exani-ii', examen: 'EXANI-II', nombre: 'EXANI-II', titulo: 'Simulador EXANI-II', og: `${SITIO}/assets/tienda/v3/simulador-exani-ii-og.jpg`,
    indice: {
      titulo: 'Guías del EXANI-II de CENEVAL para licenciatura',
      descripcion: 'Guías para el EXANI-II de CENEVAL: qué viene en sus 168 preguntas, qué módulos te tocan, cómo se califica y cómo estudiar.',
      h1: 'Guías para el EXANI-II',
      lead: 'El examen de CENEVAL con el que muchas universidades públicas eligen a sus alumnos de licenciatura, explicado con lo que publica el propio CENEVAL.',
    },
    aviso: 'No estamos afiliados a CENEVAL ni a ninguna universidad; EXANI-II es un examen de CENEVAL.',
  },
  'simulador-excoba': {
    clave: 'excoba', examen: 'EXCOBA', nombre: 'EXCOBA', titulo: 'Simulador EXCOBA', og: `${SITIO}/assets/tienda/v3/simulador-excoba-og.jpg`,
    indice: {
      titulo: 'Guías del EXCOBA para la UAQ y la UG',
      descripcion: 'Guías para el EXCOBA, el examen de licenciatura de la UAQ y la UG: temario, tipos de pregunta, asignaturas por carrera y cómo estudiar.',
      h1: 'Guías para el EXCOBA',
      lead: 'El Examen de Competencias Básicas que piden la Universidad Autónoma de Querétaro y la Universidad de Guanajuato, explicado con sus instructivos oficiales.',
    },
    aviso: 'No estamos afiliados a Métrica Educativa, A.C., a la Universidad Autónoma de Querétaro ni a la Universidad de Guanajuato.',
  },
  'simulador-piense-ii': {
    clave: 'piense-ii', examen: 'PIENSE II', nombre: 'PIENSE II', titulo: 'Simulador PIENSE II', og: `${SITIO}/assets/tienda/v3/simulador-piense-ii-og.jpg`,
    indice: {
      titulo: 'Guías del PIENSE II para entrar a la prepa',
      descripcion: 'Guías para la prueba PIENSE II del College Board, examen de admisión a la prepa de la UdeG y a PrepaTec: qué viene y cómo prepararte.',
      h1: 'Guías para el PIENSE II',
      lead: 'La prueba del College Board que piden varias preparatorias para entrar a bachillerato, explicada con las guías oficiales.',
    },
    aviso: 'No estamos afiliados al College Board, a la Universidad de Guadalajara ni al Tecnológico de Monterrey; PIENSE II es una prueba del College Board.',
  },
};

// ---------- piezas de contenido (p, ul, ol, tabla, nota, caja y a vienen de learn.js) ----------
// Ejemplo de pregunta: siempre propio y marcado como tal
const ejemplo = (enunciado, opciones, correcta, explicacion) => `<div class="gu-ej"><span class="gu-ej-t">Ejemplo propio de Vorka México (no es un reactivo del examen)</span>
<p class="gu-ej-p">${enunciado}</p><ol class="gu-ej-o">${opciones.map((o, i) => `<li><span>${'ABCD'[i]}</span>${o}</li>`).join('')}</ol>
<details><summary>Ver respuesta</summary><p><b>${'ABCD'[correcta]})</b> ${explicacion}</p></details></div>`;
const g =(sim, slug) => `/learn/${SIMS[sim].clave}/${slug}/`;

// ---------- las guías (las de mayor potencial primero en cada simulador) ----------
export const GUIAS = [
  // ===================== PAA =====================
  {
    sim: 'simulador-paa', slug: 'que-es-la-paa', busqueda: 'qué es la PAA y qué viene',
    titulo: 'Qué es la PAA y qué viene en el examen | Vorka México',
    descripcion: 'La PAA del College Board explicada: sus tres partes (Lectura y Redacción, Matemáticas e Inglés), cuántas preguntas trae, qué mide y cómo se califica.',
    h1: 'Qué es la PAA y qué viene en el examen',
    lead: 'La Prueba de Aptitud Académica es el examen de admisión que piden la UDEM, el Tec, la UdeG, el ITAM, el ITESO y otras universidades. Aquí está qué es, qué trae cada parte y cómo se califica, con lo que publica el College Board.',
    secciones: [
      { h2: 'Qué es la PAA', html: p('La PAA es una prueba del College Board de Puerto Rico y América Latina para estudiantes de habla hispana que planean seguir estudiando después de la prepa. Las universidades la usan para <b>admitir</b> y también para <b>ubicar</b> a sus alumnos de nuevo ingreso en el nivel que les corresponde.')
        + p('No la presentas «por tu cuenta»: la aplica la universidad a la que quieres entrar, en las fechas que ella fija. Según el College Board se aplica en papel y, en ciertas regiones, en línea; tu universidad te dice cuál te toca.') },
      { h2: 'Las tres partes de la PAA', html: p('El College Board divide la PAA en tres partes, cada una con sus subáreas:')
        + tabla(['Parte', 'Qué evalúa', 'Ejercicios (guía 2020)'], [
          ['Lectura y Redacción', 'Lectura de textos literarios y no literarios, vocabulario en contexto, análisis, interpretación e inferencias, y redacción (la coherencia y la cohesión de un texto).', '70'],
          ['Matemáticas', 'Aritmética, álgebra, geometría, y análisis de datos y probabilidad, con énfasis en problemas de situaciones comunes.', '55'],
          ['Inglés', 'Lengua y vocabulario, lectura y redacción indirecta.', '50'],
        ], 'Número de ejercicios: guía de preguntas y respuestas del College Board de 2020. Es la versión más reciente que publica esos datos; confirma con tu universidad si cambió.')
        + p(`¿Buscas la lista tema por tema? Está en ${a(g('simulador-paa', 'temario-paa'), 'el temario de la PAA')}.`)
        + p('Los ejercicios son de selección múltiple con <b>cuatro opciones</b>, y algunos de Matemáticas te piden escribir tú la respuesta. La misma guía dice que todos los de Matemáticas se pueden resolver sin calculadora y que no se usa calculadora en esa parte (salvo acomodo razonable).') },
      { h2: 'Cómo se califica', html: p('Cada parte se califica en una escala de <b>200 a 800 puntos</b>. Además, cada subárea tiene una subpuntuación de 10 a 40 que sirve para ver tus fortalezas, pero no se suma para dar un total. Tu reporte también trae el <b>percentil</b>: el porcentaje de personas que sacaron lo mismo o menos que tú.')
        + p(`Cada universidad decide cómo usa ese resultado: unas suman las partes y piden un mínimo, otras lo combinan con tu promedio. Lo explicamos a detalle en ${a(g('simulador-paa', 'puntaje-paa'), 'cómo se calcula el puntaje de la PAA')}.`) },
      { h2: '¿Cuánto dura?', html: p('No te damos minutos por sección a propósito: la única guía del College Board que los publica es de 2020 y los tiempos pueden haber cambiado. La universidad donde la presentes te dice la duración y el horario; pregúntalo al registrarte y practica con cronómetro para acostumbrarte a trabajar a ritmo.') },
      { h2: 'Qué hacer con esta información', html: ol([
        ['Confirma qué partes cuentan para tu universidad', 'Según el College Board, la mayoría de las universidades toma en cuenta Lectura y Redacción y Matemáticas; algunas usan Inglés para diagnóstico o ubicación.'],
        ['Mide tu punto de partida', 'Antes de estudiar temas sueltos, haz un diagnóstico para saber qué parte te resta más puntos.'],
        ['Practica el formato, no solo los temas', 'Cuatro opciones, textos largos y matemáticas sin calculadora: la velocidad se entrena.'],
      ]) },
    ],
    faq: [
      { p: '¿Qué significa PAA?', r: 'PAA significa Prueba de Aptitud Académica. Es un examen de admisión del College Board que piden universidades de México como el Tec de Monterrey, la UDEM, el ITESO y la UdeG.' },
      { p: '¿Qué es la PAA?', r: 'Es la Prueba de Aptitud Académica del College Board de Puerto Rico y América Latina. Las universidades la usan para admitir y ubicar a estudiantes de habla hispana que van a seguir estudiando después de la prepa.' },
      { p: '¿Qué partes tiene la PAA?', r: 'Tres: Lectura y Redacción, Matemáticas e Inglés. Según la guía del College Board de 2020, traen 70, 55 y 50 ejercicios de selección múltiple con cuatro opciones.' },
      { p: '¿Se puede usar calculadora en la PAA?', r: 'Según la guía del College Board de 2020, no: todos los ejercicios de Matemáticas se pueden resolver sin calculadora, y solo la usan quienes tienen un acomodo razonable que lo requiera.' },
      { p: '¿Cuánto dura la PAA?', r: 'Confírmalo con la universidad donde la vas a presentar. La única guía del College Board con tiempos es de 2020 y pueden haber cambiado, por eso no damos minutos.' },
    ],
    fuentes: [F.cbPaa, F.cb2020],
    relacionadas: [g('simulador-paa', 'puntaje-paa'), g('simulador-paa', 'como-prepararte-para-la-paa'), g('simulador-paa', 'paa-vs-examen-unam')],
  },
  {
    // Temario de la PAA. Los temas de cada parte salen de la guía de estudio del College Board (2020 en papel y 2021 en línea:
    // traen la misma lista). Los conteos por tipo de pregunta son nuestros, sobre su prueba de práctica de 2018, que la UdeG
    // sigue entregando a sus aspirantes: se dicen como conteo nuestro. Sin reactivos copiados: los ejemplos son propios.
    sim: 'simulador-paa', slug: 'temario-paa', busqueda: 'temario PAA / temas de la PAA / cuántas preguntas tiene el PAA del Tec / qué viene de geometría en la PAA',
    actualizado: '2027-01-02', actualizadoTxt: 'enero de 2027',
    titulo: 'Temario de la PAA 2027: todos los temas por parte | Vorka México',
    descripcion: 'Temario de la PAA del College Board: 175 preguntas de Lectura, Redacción, Matemáticas e Inglés, con los temas de álgebra y geometría que sí vienen.',
    h1: 'Temario de la PAA: todos los temas que vienen en el examen',
    lead: 'La PAA trae <b>175 preguntas</b> de Lectura, Redacción, Matemáticas e Inglés. No pregunta historia, física, química ni biología. Aquí está la lista completa de temas de cada parte, según la guía de estudio del College Board, y lo que más se repite en su prueba de práctica.',
    secciones: [
      { h2: '¿Qué viene en la PAA? El temario en corto', html: p('Es la misma prueba para el Tec, la UDEM, la UdeG y las demás universidades que piden la PAA. Lo que cambia es cómo usa cada una tu puntaje.')
        + tabla(['Parte', 'Preguntas', 'Qué evalúa'], [
          ['Lectura', '45', 'Entender, interpretar y analizar textos, poemas y gráficas.'],
          ['Redacción', '25', 'Ordenar y mejorar un texto: qué sobra, qué lo resume, qué le da estilo.'],
          ['Matemáticas', '55', 'Aritmética, álgebra, geometría, y datos y probabilidad.'],
          ['Inglés', '50', 'Gramática y vocabulario, lectura y redacción en inglés.'],
          ['<b>Total</b>', '<b>175</b>', ''],
        ], 'Número de preguntas de la prueba de práctica del College Board, que dice tener la misma cantidad que la prueba real. Confirma con tu universidad por si tu aplicación cambia.')
        + p('Lectura y Redacción se califican juntas, de 200 a 800. Según la guía, <b>no se restan puntos por error</b>, así que no dejes ninguna en blanco.') },
      { h2: 'Temario de Lectura', html: p('Te dan textos literarios (un cuento, un poema) y no literarios (de ciencia, historia o arte). A veces son dos textos sobre el mismo tema y tienes que compararlos. La guía los divide en cinco grupos:')
        + tabla(['Tema', 'Qué tienes que saber hacer'], [
          ['Vocabulario en contexto', 'Decir qué significa una palabra dentro de ese texto, no en general.'],
          ['Ideas explícitas e implícitas', 'Encontrar datos, el tema, el propósito y el mejor resumen.'],
          ['Análisis, interpretación e inferencias', 'Concluir algo que el texto sugiere y señalar la línea que lo demuestra. Causa y efecto, comparación y tipo de discurso.'],
          ['Información en gráficas', 'Leer una tabla o un diagrama que acompaña al texto.'],
          ['Análisis literario', 'Género, narrador, versos y estrofas, y figuras como metáfora, símil, personificación e hipérbole.'],
        ])
        + p('<b>Lo que más se repite:</b> el vocabulario. En la prueba de práctica contamos unas 15 de 45 preguntas sobre el significado de una palabra o frase. También vienen parejas: primero te piden una inferencia y luego la cita que la prueba.') },
      { h2: 'Temario de Redacción: no es ortografía', html: p('Esta parte sorprende a muchos. No te pide poner acentos ni comas. Te da un texto con los enunciados numerados y te pregunta qué hace cada uno. La guía nombra cinco operaciones:')
        + tabla(['Operación', 'Cómo te lo preguntan', 'En la práctica'], [
          ['Elisión', '¿Qué se puede quitar sin perder información necesaria?', '7'],
          ['Generalización', '¿Qué enunciado recoge mejor la idea de todos?', '5'],
          ['Integración', '¿Qué título o frase resume todo el texto?', '5'],
          ['Adición', '¿Cuál enriquece el texto con estilo, por ejemplo con una metáfora?', '4'],
          ['Particularización', '¿Cuál dice algo de forma indirecta?', '4'],
        ], 'La última columna es nuestro conteo de las 25 preguntas de la prueba de práctica.')
        + ejemplo('«(1) El mercado abre antes de que salga el sol. (2) A esa hora, todavía de noche, llegan las camionetas con fruta. (3) Los pasillos bostezan mientras alguien prende la primera luz. (4) A las siete ya no cabe nadie.» ¿Qué fragmento se puede quitar sin perder información necesaria?', ['«antes de que salga el sol» (1)', '«todavía de noche» (2)', '«con fruta» (2)', '«A las siete» (4)'], 1, 'El enunciado 1 ya dijo que es antes de que salga el sol, así que «todavía de noche» repite. Eso es elisión. Y fíjate en el 3: los pasillos no bostezan de verdad; ese es el que le da estilo (adición).') },
      { h2: 'Temario de Matemáticas', html: p('Son cuatro áreas. Las preguntas salen de problemas cortos, muchos con figura, tabla o gráfica:')
        + tabla(['Área', 'Temas'], [
          ['Aritmética (12)', 'Operaciones con números reales; razones, proporciones y porcentajes; patrones numéricos; divisibilidad, números primos, múltiplos, máximo común divisor y mínimo común múltiplo.'],
          ['Álgebra (17)', 'Simplificar, evaluar y factorizar expresiones; polinomios; ecuaciones y desigualdades lineales; ecuaciones cuadráticas, racionales y con raíces; sistemas de ecuaciones; exponentes y radicales; variación; rectas y pendiente; funciones (dominio, rango, gráfica), lineales, cuadráticas y exponenciales.'],
          ['Geometría (16)', 'Ángulos y rectas; triángulos y cuadriláteros; Pitágoras; semejanza y congruencia; círculos y polígonos; volumen y superficie; plano cartesiano, distancia y punto medio; traslaciones y reflexiones.'],
          ['Datos y probabilidad (10)', 'Media, mediana y moda; medidas de dispersión; tablas y gráficas; población y muestra; probabilidad, también condicional; combinaciones y permutaciones.'],
        ], 'Entre paréntesis, cuántas de las 55 preguntas de la prueba de práctica contamos de cada área. Algunas mezclan dos, así que tómalo como aproximado.')
        + p('De esas 55, <b>45 son de opción múltiple</b> y en <b>10 escribes tú el resultado</b>. Ahí no hay respuestas negativas ni con raíz, y los números mixtos se ponen como fracción impropia o decimal.') },
      { h2: '¿Qué preguntas de geometría vienen en la PAA?', html: p('Casi 3 de cada 10 preguntas de Matemáticas son de geometría. En la prueba de práctica encontramos estas 16:')
        + ul(['<b>Círculos (5):</b> área, circunferencia, arcos, qué pasa con el área si crece el radio y áreas sombreadas.',
          '<b>Ángulos y triángulos (5):</b> ángulos complementarios, rectas paralelas cortadas por otra, triángulos isósceles y triángulos rectángulos.',
          '<b>Volumen (4):</b> prismas, cilindros y conos.',
          '<b>Áreas de figuras (1):</b> un cuadrado y un paralelogramo relacionados entre sí.',
          '<b>Plano cartesiano (1):</b> coordenadas de un punto después de moverte.'])
        + p('La pendiente de una recta también viene, pero la guía la pone en álgebra. Si tienes poco tiempo, empieza por círculos, ángulos y volumen: juntos son 14 de las 16.')
        + ejemplo('Un jardín rectangular mide 12 m de largo y 9 m de ancho. Se va a trazar un camino recto de una esquina a la esquina opuesta. ¿Cuántos metros mide el camino?', ['10.5', '13', '15', '21'], 2, 'El camino es la hipotenusa de un triángulo rectángulo: 12² + 9² = 144 + 81 = 225, y la raíz de 225 es 15. Ojo con la D: 21 es rodear el jardín por la orilla, no cruzarlo.') },
      { h2: 'Temario de Inglés', html: p('Va de frases muy simples a lecturas largas. Las instrucciones de la prueba de práctica están en español y las preguntas en inglés:')
        + tabla(['Sección', 'Qué repasar'], [
          ['Lengua y vocabulario (20)', 'Posesivos y pronombres, tiempos verbales, orden de la oración, negaciones, cantidades y vocabulario de todos los días.'],
          ['Lectura (15)', 'Un anuncio, un artículo corto, un relato y una biografía: idea principal, detalles, vocabulario, tono y propósito.'],
          ['Redacción indirecta (15)', 'Corregir un error, unir oraciones sin cambiar el sentido y ordenar un texto.'],
        ], 'Entre paréntesis, cuántas de las 50 preguntas trae cada sección en la prueba de práctica.')
        + p('Inglés se califica aparte. Pregunta si tu universidad lo usa para admitirte o solo para ubicarte en un nivel.') },
      { h2: 'Lo que no viene y lo que no tienes que memorizar', html: ul([
          '<b>No vienen</b> historia, geografía, física, química ni biología. Si un texto habla de ciencia, todo lo que necesitas está en el texto.',
          '<b>No hace falta calculadora.</b> La guía dice que los ejercicios se resuelven sin ella.',
          '<b>Algunas fórmulas te las dan.</b> La prueba de práctica trae al inicio de Matemáticas el área y la circunferencia del círculo, la suma de los ángulos de un triángulo, el área del triángulo y Pitágoras. El volumen del prisma y el del cilindro no aparecen ahí, así que esos sí apréndetelos.',
        ]) },
      { h2: 'Cómo estudiar con este temario', html: p('Esto ya es consejo nuestro:') + ol([
          ['Marca cada tema', 'Ponle «lo sé», «más o menos» o «ni idea» a cada renglón de las tablas. Sé honesto: esa es tu lista de estudio.'],
          ['Mide antes de estudiar', `Contesta ${a('/simulador-paa/gratis/', '10 preguntas gratis tipo PAA')}, sin cuenta, para ver en qué parte fallas más.`],
          ['Empieza por lo que más pesa', 'En Lectura, vocabulario en contexto. En Matemáticas, álgebra, círculos y ángulos. Es de lo que más encontramos en la prueba de práctica.'],
          ['Practica Redacción con el formato real', 'Haz la prueba de práctica del College Board, que es gratuita. Es la mejor forma de acostumbrarte a las cinco operaciones.'],
          ['Ponle fecha', `Reparte los temas con ${a(g('simulador-paa', 'como-prepararte-para-la-paa'), 'el plan de 4 semanas para la PAA')}.`],
        ])
        + p(`Nuestro simulador también está ordenado por temas y puedes ver ${a('/simulador-paa/#temario', 'cuáles trae')}. Su Redacción entrena las bases (concordancia, puntuación, conectores y orden de ideas). Para las cinco operaciones, complétalo con la prueba de práctica del College Board.`) },
      { h2: '¿Dónde descargo la guía y la prueba de práctica en PDF?', html: p(`El College Board publica una guía de estudio y una prueba de práctica. La UdeG tiene ${ext('https://escolar.udg.mx/guia-de-estudios-paa-licenciaturas-y-tecnico-superior-universitario', 'la prueba de práctica para descargar')} y la UDEM comparte ${ext('https://www.udem.edu.mx/sites/default/files/2021-10/Guia-de-Estudio-e-PAA.pdf', 'la guía de estudio de la PAA en línea')}. Las dos son gratis.`)
        + p(`Cuando termines la práctica, revisa ${a(g('simulador-paa', 'puntaje-paa'), 'cuánto pide cada universidad')} para saber qué tan lejos estás de tu meta.`) },
    ],
    faq: [
      { p: '¿Cuántas preguntas tiene la PAA?', r: 'La prueba de práctica del College Board trae 175: 45 de Lectura, 25 de Redacción, 55 de Matemáticas y 50 de Inglés, y dice que es la misma cantidad que en la prueba real.' },
      { p: '¿Cuántas preguntas tiene la PAA del Tec de Monterrey?', r: 'El Tec usa la PAA del College Board, que según su prueba de práctica tiene 175 preguntas. Confirma el formato de tu aplicación con el campus donde la vas a presentar.' },
      { p: '¿El temario de la PAA es distinto en cada universidad?', r: 'No. La prueba la hace el College Board. Lo que cambia es el puntaje que pide cada universidad y si toma en cuenta la parte de Inglés.' },
      { p: '¿Viene trigonometría o cálculo en la PAA?', r: 'Cálculo no aparece en el temario. La guía menciona razones trigonométricas dentro de álgebra, pero en la prueba de práctica no encontramos ninguna pregunta que las pida.' },
      { p: '¿La PAA trae fórmulas?', r: 'La prueba de práctica trae unas cuantas al inicio de Matemáticas: área y circunferencia del círculo, suma de ángulos de un triángulo, área del triángulo y teorema de Pitágoras.' },
      { p: '¿Hay un temario nuevo para 2027?', r: 'No encontramos uno. Las guías de 2020 y 2021 del College Board traen los mismos temas de Matemáticas, y la UdeG sigue entregando la prueba de práctica de 2018. Si tu universidad te da una guía más reciente, usa esa.' },
    ],
    fuentes: [F.cbGuia2021, F.cbGuia2020, F.cbPractica, F.cb2020],
    relacionadas: [g('simulador-paa', 'como-prepararte-para-la-paa'), g('simulador-paa', 'puntaje-paa'), g('simulador-paa', 'que-es-la-paa')],
  },
  {
    sim: 'simulador-paa', slug: 'puntaje-paa', busqueda: 'cómo se calcula el puntaje de la PAA / puntaje PAA para entrar a <universidad>',
    // Search Console, dic 2026 (6,460 apariciones, 1 % de clics): «paa tec de monterrey puntaje mínimo», «paa puntaje máximo», «qué es una puntuación paa»
    actualizado: '2026-12-21', actualizadoTxt: 'diciembre de 2026',
    titulo: 'Puntaje PAA 2027: máximo y mínimo por universidad | Vorka',
    descripcion: 'El máximo de la PAA es 1,600 (800 por parte). La UDEM pide 1,200 y las becas del Tec, desde 1,220. Mira qué significa tu puntaje y calcula tu meta.',
    h1: 'Puntaje de la PAA: cuál es el máximo y cuánto pide cada universidad',
    lead: 'El puntaje máximo de la PAA es <b>1,600</b>, que son 800 en Lectura y Redacción más 800 en Matemáticas. No hay un mínimo igual para todos. La UDEM pide <b>1,200</b>, el Tec no publica un mínimo para entrar pero sí para sus becas, y en la UdeG depende de tu carrera.',
    secciones: [
      { h2: '¿Cuál es el puntaje máximo de la PAA?', html: p('Son <b>800 puntos por parte</b> y <b>1,600 en total</b> cuando la universidad suma Lectura y Redacción con Matemáticas. Inglés también va de 200 a 800, pero se lee aparte.')
        + tabla(['Parte', 'Mínimo de la escala', 'Máximo'], [
          ['Lectura y Redacción', '200', '800'],
          ['Matemáticas', '200', '800'],
          ['<b>Total de las dos</b>', '<b>400</b>', '<b>1,600</b>'],
          ['Inglés (aparte)', '200', '800'],
        ])
        + p('¿Ya tienes tus dos números? Ponlos en la ' + a('/simulador-paa/calculadora/', 'calculadora de puntaje PAA') + ' y ve para qué universidades y becas te alcanza.') },
      { h2: '¿Qué significa tu puntuación de la PAA?', html: p('El College Board califica cada parte de la PAA (Lectura y Redacción, Matemáticas e Inglés) en una escala de <b>200 a 800</b>. El promedio teórico de la escala es <b>500</b>. Mucha gente suma las partes para hablar de un solo número, pero el College Board recomienda leer cada puntuación por separado.')
        + p('Tu reporte trae además:')
        + ul(['<b>El percentil</b> de cada parte: el porcentaje de quienes presentaron que sacaron lo mismo o menos que tú. Según el College Board, es la mejor forma de saber si tu puntaje es bueno.',
          '<b>Subpuntuaciones de 10 a 40</b> por subárea (por ejemplo, Álgebra o Vocabulario en contexto). Sirven para ver qué reforzar; no se suman para dar un total.']) },
      { h2: '¿Cuál es el puntaje mínimo de la PAA para el Tec de Monterrey?', html: p('Para <b>entrar</b>, el Tec no publica un puntaje mínimo. Un Comité de Admisión revisa todo tu expediente. Para pedir una <b>beca</b> de carrera sí hay mínimos, y son estos:')
        + tabla(['Beca del Tec', 'PAA mínima', 'Promedio mínimo'], [
          ['Beca Socioeconómica', '<b>1,220</b>', '85'],
          ['Beca al Talento Académico', '<b>1,360</b>', '90'],
          [a('/oleynickhdz/lideres-del-manana/', 'Líderes del Mañana'), '<b>1,360</b>', '90'],
        ], 'Fuente: página de becas de Profesional del Tec, consultada el 21 de diciembre de 2026.')
        + p('Llegar al mínimo te deja <b>postularte</b>, no te asegura la beca. En la de Talento Académico, el Tec elige con base en tu puntaje de la PAA y tu promedio, así que cada punto arriba del mínimo cuenta. La fecha límite para tu segunda aplicación en esa beca es el <b>16 de enero de 2027</b>.') },
      { h2: 'Cuánto pide cada universidad', html: p('Cada universidad decide cómo usa tu puntaje. Esto dicen sus documentos oficiales (revisados en octubre de 2026):')
        + tabla(['Universidad', 'Cómo usa la PAA', 'Detalle'], [
          [a('/simulador-paa/udem/', 'UDEM'), 'Mínimo de 1,200 en total, 550 en razonamiento verbal y 550 en matemático, y promedio de 80.', 'Enfermería: 1,100, 500, 500 y promedio de 70.'],
          [a('/simulador-paa/tec-de-monterrey/', 'Tec de Monterrey'), 'No publica un mínimo para entrar; sus becas piden desde 1,220.', 'Solo cuenta la PAA aplicada por un campus del Tec.'],
          [a('/simulador-paa/udeg/', 'UdeG'), 'La PAA pesa 50 % y tu promedio de bachillerato 50 %, ambos en escala de 0 a 100.', 'El puntaje para entrar cambia por carrera, centro y ciclo.'],
          [a('/simulador-paa/itam/', 'ITAM'), 'Aplica la PAA en línea (ePAA); su página no publica un mínimo.', 'Se presenta una vez por periodo.'],
          [a('/simulador-paa/iteso/', 'ITESO'), 'Valida tu PAA de otra universidad si no tiene más de año y medio.', 'La Beca Descubre STEM pide más de 1,250 puntos.'],
        ], 'Cada fila liga a nuestra página de esa universidad, con el documento oficial y el numeral o artículo de cada regla.') },
      { h2: '¿Puedo repetirla y cuál puntaje cuenta?', html: p('El College Board dice que no hay un límite de veces para repetir la PAA y que la mayoría de las universidades usa tu puntaje más alto. Pero cada universidad pone sus propias reglas: si la presentas en la UDEM, puedes hacerlo dos veces en el mismo periodo; el Tec hasta tres veces con tiempos de espera, y el ITAM una vez por periodo. Antes de presentarla, revisa la regla de la tuya.') },
      { h2: 'Cómo ponerte una meta realista', html: p('Esto ya es consejo nuestro:') + ol([
        ['Busca el requisito de tu universidad', 'Si hay mínimo por parte (como en la UDEM), tu meta es por parte, no solo el total.'],
        ['Mide dónde estás hoy', `Empieza con ${a('/simulador-paa/gratis/', '10 preguntas gratis tipo PAA')}, sin cuenta, y ve en qué parte fallas más. El simulador completo te da un puntaje estimado por parte.`],
        ['Sube primero la parte más baja', 'Suele ser donde más puntos ganas por hora de estudio, y es la que te puede dejar fuera de un mínimo.'],
        ['Deja margen', 'Un puntaje estimado no es una garantía: apunta un poco arriba de tu meta.'],
      ]) },
    ],
    faq: [
      { p: '¿Cuál es el puntaje máximo de la PAA?', r: 'Es 1,600 si se suman Lectura y Redacción (800) y Matemáticas (800). Inglés se califica aparte, también con un máximo de 800.' },
      { p: '¿Cuál es el puntaje mínimo de la PAA para el Tec de Monterrey?', r: 'El Tec no publica un mínimo para entrar. Para postularte a sus becas de carrera pide 1,220 en la Beca Socioeconómica y 1,360 en Talento Académico y en Líderes del Mañana.' },
      { p: '¿Qué es un buen puntaje en la PAA?', r: 'Depende de tu universidad y de tu carrera. Según el College Board, la mejor referencia es tu percentil: el porcentaje de personas que sacaron lo mismo o menos que tú. Para entrar, lo que manda es el requisito de la universidad.' },
      { p: '¿Cuánto necesito en la PAA para la UDEM?', r: 'Según su lineamiento de admisión, al menos 1,200 en total, 550 en razonamiento verbal, 550 en matemático y promedio de 80. En Enfermería: 1,100, 500, 500 y promedio de 70.' },
      { p: '¿Se suman las subpuntuaciones de la PAA?', r: 'No. Las subpuntuaciones van de 10 a 40 y sirven para ver fortalezas y áreas a reforzar; el College Board aclara que no se suman para dar una puntuación total.' },
    ],
    fuentes: [F.cb2020, F.tecBecas, ...uniFuentes(['udem', 'tec-de-monterrey', 'udeg', 'itam', 'iteso'])],
    relacionadas: [g('simulador-paa', 'que-es-la-paa'), g('simulador-paa', 'como-prepararte-para-la-paa'), '/simulador-paa/udem/', '/simulador-paa/udeg/'],
  },
  {
    sim: 'simulador-paa', slug: 'como-prepararte-para-la-paa', busqueda: 'cómo prepararte para la PAA en 4 semanas',
    titulo: 'Cómo prepararte para la PAA en 4 semanas | Vorka México',
    descripcion: 'Un plan de 4 semanas para la PAA: diagnóstico, Lectura y Redacción, Matemáticas sin calculadora, Inglés y simulacro final, con ejemplos propios.',
    h1: 'Cómo prepararte para la PAA en 4 semanas',
    lead: 'Si tu examen es en un mes, no necesitas estudiar todo: necesitas saber qué te resta más puntos y practicar el formato. Este es el plan que recomendamos.',
    secciones: [
      { h2: 'Antes de empezar', html: p('La PAA mide lectura, redacción y matemáticas (más Inglés), no la memoria de un temario. Por eso cuatro semanas bien usadas sirven: no vas a aprender todo de cero, pero sí puedes subir tu velocidad, cerrar huecos y llegar sin sorpresas.')
        + caja('Lo que necesitas', ul(['Menos de una hora al día, cinco días a la semana (es nuestra sugerencia, ajústala a tu tiempo).', 'Un lugar sin celular a la mano.', 'Lápiz y hojas: en Matemáticas no hay calculadora, según la guía del College Board.'])) },
      { h2: 'Semana 1: mide y entiende el formato', html: ol([
        ['Mide tu punto de partida', `Contesta preguntas con tiempo y anota en qué parte fallas más; no necesitas que sea largo.`],
        ['Haz una lista de tus 3 temas más débiles', 'No «Matemáticas» en general: «porcentajes», «conectores», «inferencias».'],
        ['Lee cómo es cada parte', `Repasa ${a(g('simulador-paa', 'que-es-la-paa'), 'qué viene en la PAA')} y marca lo que no dominas en ${a(g('simulador-paa', 'temario-paa'), 'el temario')}, para que nada te tome por sorpresa.`],
      ]) },
      { h2: 'Semana 2: Lectura y Redacción', html: p('Practica textos literarios y no literarios. Al contestar, ubica en el texto la frase que justifica tu respuesta: la PAA pide inferencias, no opiniones.')
        + ejemplo('Elige el conector que mejor completa la oración: «El equipo entrenó todo el mes; ______, perdió la final por un gol».', ['por lo tanto', 'sin embargo', 'además', 'es decir'], 1, 'La segunda idea contradice lo que esperarías de la primera (entrenar mucho y aun así perder), así que necesitas un conector de contraste: «sin embargo».') },
      { h2: 'Semana 3: Matemáticas sin calculadora', html: p('Repasa aritmética, álgebra, geometría y análisis de datos, y entrena el cálculo mental: fracciones, porcentajes y despejes rápidos.')
        + ejemplo('Una sudadera cuesta $480 y tiene 15 % de descuento. ¿Cuánto pagas?', ['$408', '$420', '$465', '$72'], 0, 'El 10 % de 480 es 48 y el 5 % es la mitad, 24: el descuento es 48 + 24 = 72. Pagas 480 − 72 = $408. Ojo con la D: 72 es el descuento, no el precio final.') },
      { h2: 'Semana 4: Inglés y simulacro completo', html: ol([
        ['Repasa Inglés', 'Vocabulario, lectura y redacción indirecta. Pregunta si tu universidad usa esta parte para admisión o para ubicarte.'],
        ['Haz un examen completo con cronómetro', 'Una sola sentada, sin pistas, para medir tu resistencia y tu ritmo.'],
        ['Repasa solo tus errores', 'Los dos últimos días no son para temas nuevos: revisa lo que fallaste y descansa.'],
      ]) },
      { h2: 'El día del examen', html: ul(['Lleva lo que pida tu universidad (identificación, pase, lápiz) y llega con tiempo.', 'Si una pregunta te atora, márcala y sigue; regresa al final.', 'Lee todas las opciones antes de elegir: dos suelen parecer correctas.']) },
    ],
    faq: [
      { p: '¿Alcanzan 4 semanas para prepararse para la PAA?', r: 'Para subir tu puntaje, sí, si las usas bien: un diagnóstico para saber qué te falta, práctica enfocada en tus temas débiles y un examen completo al final. Es un consejo nuestro; mientras más tiempo tengas, mejor.' },
      { p: '¿Qué estudio primero para la PAA?', r: 'La parte donde sacas menos en tu diagnóstico, sobre todo si tu universidad pide un mínimo por parte. Ahí suele estar la mayor ganancia por hora de estudio.' },
      { p: '¿Hay práctica gratis del College Board?', r: 'Sí. En su página de la PAA, el College Board ofrece una prueba de práctica que se puede descargar y una plataforma digital de práctica sin costo.' },
    ],
    fuentes: [F.cbPaa, F.cb2020],
    relacionadas: [g('simulador-paa', 'que-es-la-paa'), g('simulador-paa', 'puntaje-paa'), g('simulador-paa', 'paa-vs-examen-unam')],
  },
  {
    sim: 'simulador-paa', slug: 'paa-vs-examen-unam', busqueda: 'PAA vs examen UNAM',
    actualizado: '2026-12-20', actualizadoTxt: 'diciembre de 2026',
    titulo: 'PAA vs examen UNAM: diferencias y cómo prepararte | Vorka',
    descripcion: 'PAA contra examen UNAM: preguntas, calificación, qué universidades piden cada uno y cómo estudiar si presentas los dos.',
    h1: 'PAA vs examen de la UNAM: en qué se parecen y en qué no',
    lead: 'Si vas a presentar los dos, o no sabes cuál te toca, esta comparación te ayuda a organizar tu estudio: qué mide cada uno, qué universidades los piden, qué se estudia una sola vez para ambos y cómo repartir el tiempo. Cada dato lleva su fuente.',
    secciones: [
      { h2: 'Lo esencial', html: caja('En corto', ul([
        'La <b>PAA</b> es del College Board y la piden varias universidades; el <b>examen de la UNAM</b> es propio y solo sirve para entrar a la UNAM.',
        'La PAA mide <b>habilidades</b> (lectura, redacción, matemáticas e inglés); la UNAM mide <b>conocimientos</b> de las asignaturas de tu área.',
        'La UNAM califica por <b>aciertos</b> (120 preguntas en 2026); la PAA da de <b>200 a 800 puntos por parte</b>.',
        'En ninguno de los dos se permite calculadora.',
        'Lo que más se comparte: <b>comprensión de lectura y matemáticas</b>. Empieza por ahí si presentas los dos.',
      ])) },
      { h2: 'La comparación rápida', html: tabla(['', 'PAA', 'Examen UNAM (licenciatura)'], [
        ['Quién lo hace', 'El College Board; lo aplica cada universidad que la pide.', 'La propia UNAM, solo para entrar a la UNAM.'],
        ['Qué evalúa', 'Lectura y Redacción, Matemáticas e Inglés.', 'Las asignaturas de cada área de conocimiento; el peso cambia según el área de tu carrera.'],
        ['Preguntas', '70, 55 y 50 ejercicios por parte (guía del College Board de 2020).', '120 preguntas (concurso 2026).'],
        ['Tiempo', 'Te lo confirma tu universidad.', 'Máximo tres horas efectivas (concurso 2026).'],
        ['Opciones de respuesta', 'Cuatro; algunas de Matemáticas piden escribir la respuesta.', 'Cuatro, con una correcta (informe técnico de 2026, según Excélsior).'],
        ['Calificación', 'De 200 a 800 por parte, con percentil.', 'Número de aciertos.'],
        ['Calculadora', 'No en Matemáticas (guía de 2020).', 'No: está entre el material no permitido (instructivo 2026).'],
        ['¿Sirve en otra universidad?', 'Depende: la UDEM y el ITESO aceptan la de otra institución; el Tec solo la que aplicó el Tec.', 'No: es solo para la UNAM.'],
      ]) },
      { h2: '¿Cuál te toca?', html: p('Depende de la universidad, no de la carrera. Algunos ejemplos que revisamos en sus fuentes oficiales:')
        + tabla(['Universidad', 'Examen de licenciatura', 'Un detalle que conviene saber'], [
          ['UNAM', 'Su propio examen', 'Asigna los lugares por aciertos; no acepta la PAA para su concurso.'],
          ['Universidad de Guadalajara', 'PAA', 'Tu resultado pesa 50 % y tu promedio de bachillerato el otro 50 %.'],
          ['Tec de Monterrey', 'PAA', 'Solo vale la PAA que aplicó el propio Tec.'],
          ['UDEM e ITESO', 'PAA', 'Aceptan la PAA presentada en otra institución.'],
          ['ITAM', 'PAA electrónica en línea (ePAA)', 'Se presenta en línea; las reglas las publica su Dirección Escolar.'],
        ])
        + p('Si tu plan es UNAM y, de respaldo, una universidad que pide PAA (o al revés), vas a presentar los dos. Es muy común, y con un buen plan no tienes que estudiar el doble.') },
      { h2: 'La diferencia que más cambia tu forma de estudiar', html: p('La PAA mide <b>habilidades</b>: entender textos, redactar con coherencia y resolver problemas. El examen de la UNAM mide <b>conocimientos</b> de las asignaturas de tu área. Por eso para la PAA conviene practicar mucho el formato y la velocidad, y para la UNAM, repasar temario materia por materia.')
        + p(`Si vas a presentar los dos, lo que más se comparte es comprensión de lectura y matemáticas. Empieza por ahí y luego separa: Inglés para la PAA, y las demás materias de tu área para la UNAM (ve ${a(g('simulador-unam', 'examen-unam-por-area'), 'qué viene en el examen UNAM por área')}).`) },
      { h2: 'Qué estudias una vez y te sirve para los dos', html: tabla(['Tema', 'En la PAA', 'En la UNAM'], [
          ['Comprensión de lectura', 'Toda la parte de Lectura y Redacción gira en torno a textos.', 'Español y las preguntas con textos de otras materias.'],
          ['Aritmética y álgebra', 'La base de la parte de Matemáticas.', 'Matemáticas, y también Física y Química en muchas áreas.'],
          ['Gramática y redacción', 'Preguntas de redacción y uso del idioma.', 'Español: ortografía, gramática y redacción.'],
          ['Inglés', 'Una parte completa.', 'No viene en el examen de licenciatura.'],
          ['Historia, Biología, Química, Física y demás', 'No vienen.', 'Sí, con más o menos peso según tu área.'],
        ]) },
      { h2: 'Cómo repartir tu tiempo si presentas los dos', html: p('Esto es consejo nuestro:') + ol([
        ['Haz un diagnóstico de cada uno', 'Uno de la PAA y uno de la UNAM: así sabes cuál te pide más trabajo.'],
        ['Ordena por fecha', 'El examen más cercano manda. La PAA la fija tu universidad; la UNAM publica su calendario en la convocatoria.'],
        ['Empieza por lo común', 'Dos o tres semanas de lectura y matemáticas te suben en los dos exámenes a la vez.'],
        ['Separa por bloques', 'Si el siguiente examen es la PAA, agrega Inglés y práctica con tiempo; si es la UNAM, el temario de las materias de tu área.'],
        ['Cierra cada uno con un examen completo', 'Con cronómetro y sin pistas, una o dos semanas antes de cada fecha.'],
      ])
        + p('Un ejemplo de reparto para 10 semanas antes del primer examen: semanas 1 a 3 en lectura y matemáticas, semanas 4 a 7 en lo propio del examen más cercano, semana 8 examen completo, y semanas 9 y 10 en lo propio del segundo examen. Ajusta según tu diagnóstico.') },
      { h2: 'Un ejemplo que sirve para los dos', html: ejemplo('Si 3x − 7 = 2x + 5, ¿cuánto vale x?', ['−2', '12', '2', '−12'], 1,
          'Resta 2x en ambos lados: x − 7 = 5. Suma 7: x = 12. Comprueba: 3(12) − 7 = 29 y 2(12) + 5 = 29. Ecuaciones de primer grado como esta aparecen en la PAA y en el examen de la UNAM.') },
      { h2: 'Errores comunes al preparar los dos', html: ul([
        '<b>Estudiar el temario de la UNAM para la PAA.</b> La PAA no pregunta Historia ni Biología: ese tiempo va mejor en lectura, matemáticas e inglés.',
        '<b>Practicar la PAA sin reloj.</b> Mide velocidad además de habilidad.',
        '<b>Olvidar el área de tu carrera en la UNAM.</b> El peso de cada materia cambia según el área.',
        '<b>Confiar en la calculadora.</b> No se permite en ninguno de los dos.',
        '<b>Dar por hecho que tu PAA sirve en otra universidad.</b> El Tec, por ejemplo, solo acepta la que aplicó el Tec.',
      ]) },
    ],
    faq: [
      { p: '¿La UNAM acepta la PAA?', r: 'No para su concurso de selección a licenciatura: la UNAM aplica su propio examen de 120 preguntas y asigna los lugares por aciertos.' },
      { p: '¿Cuál es más difícil, la PAA o el examen de la UNAM?', r: 'Miden cosas distintas: la PAA, habilidades de lectura, redacción y matemáticas; la UNAM, conocimientos de las asignaturas de tu área. Lo difícil depende de tu preparación en cada cosa; un diagnóstico de cada uno te lo dice.' },
      { p: '¿Puedo usar calculadora en alguno de los dos?', r: 'En ninguno. La guía de la PAA del College Board de 2020 dice que en Matemáticas no se usa calculadora, y el instructivo de la UNAM 2026 la incluye entre el material no permitido.' },
      { p: '¿Puedo prepararme para la PAA y la UNAM al mismo tiempo?', r: 'Sí. Como consejo nuestro, empieza por lo que comparten, comprensión de lectura y matemáticas, y luego separa: Inglés y práctica con tiempo para la PAA, y el temario de tu área para la UNAM.' },
      { p: '¿Qué universidades piden la PAA?', r: 'Entre otras, la Universidad de Guadalajara, el Tec de Monterrey, la UDEM, el ITESO y el ITAM. Cada una tiene sus reglas: revisa su página de admisión.' },
    ],
    fuentes: [F.cb2020, F.cbPaa, F.unamInstr, F.excelsiorInforme, ...uniFuentes(['udem', 'tec-de-monterrey', 'iteso', 'udeg', 'itam'])],
    relacionadas: [g('simulador-paa', 'que-es-la-paa'), g('simulador-unam', 'examen-unam-por-area'), g('simulador-unam', 'como-estudiar-para-el-examen-unam')],
  },

  // ===================== UNAM =====================
  {
    sim: 'simulador-unam', slug: 'examen-unam-por-area', busqueda: 'qué viene en el examen UNAM por área',
    titulo: 'Qué viene en el examen UNAM según tu área | Vorka México',
    descripcion: 'El examen de licenciatura de la UNAM: 120 preguntas en máximo 3 horas, las 4 áreas de conocimiento y cómo saber qué estudiar según tu carrera.',
    h1: 'Qué viene en el examen de la UNAM según tu área',
    lead: 'Todas las personas presentan 120 preguntas, pero no las mismas: el peso de cada asignatura depende del área de tu carrera. Esto es lo que publica la UNAM y lo que no.',
    secciones: [
      { h2: 'Cómo es el examen (concurso 2026)', html: ul([
        '<b>120 preguntas</b> en un máximo de <b>tres horas efectivas</b>, según el instructivo de la DGAE.',
        'En 2026 se presentó <b>en línea</b>, con un navegador seguro, cámara y micrófono. Solo se permitían dos hojas blancas, lápiz, goma y sacapuntas; calculadoras, celulares y acordeones, no.',
        'Según el informe técnico de la UNAM citado por Excélsior, las preguntas son de opción múltiple con <b>cuatro opciones</b> y una correcta, repartidas entre las asignaturas de cada área.',
      ]) + caja('Ojo: 2026 tuvo examen de control', p(`Después de detectar irregularidades en el examen en línea, la UNAM aplicó en agosto de 2026 un examen de control presencial a parte de los aspirantes. Lo explicamos en ${a(g('simulador-unam', 'cuantos-aciertos-para-entrar-a-la-unam'), 'cuántos aciertos necesitas')}. Revisa en la próxima convocatoria cómo será la aplicación.`)) },
      { h2: 'Las cuatro áreas', html: p('La UNAM organiza sus licenciaturas en cuatro áreas de conocimiento. Tu área la define la carrera que registras:')
        + tabla(['Área', 'Ejemplos de carreras'], [
          ['1 · Ciencias Físico-Matemáticas y de las Ingenierías', 'Ingenierías, Matemáticas, Física, Ciencias de la Computación.'],
          ['2 · Ciencias Biológicas, Químicas y de la Salud', 'Médico Cirujano, Enfermería, Química, Biología.'],
          ['3 · Ciencias Sociales', 'Derecho, Economía, Contaduría, Administración.'],
          ['4 · Humanidades y de las Artes', 'Pedagogía, Historia, Artes Visuales, Música.'],
        ], `Consulta la lista completa de cada área en ${ext('https://oferta.unam.mx/', 'oferta.unam.mx')}.`) },
      { h2: 'Cuántas preguntas hay de cada materia', html: p('<b>La UNAM no publica el número de preguntas por asignatura.</b> El informe técnico citado por Excélsior dice que ese reparto está en tablas de especificaciones internas, y que las tablas renovadas se usarán en un proceso que se espera concluir en 2027.')
        + p('Lo que sí tienes: con tu pago por derecho a examen, la UNAM te da la <b>Guía para preparar el examen de selección</b>, con los temas. Úsala como tu temario principal.')
        + p(`En el ${a('/simulador-unam/', 'simulador de Vorka')} usamos una distribución de referencia por área, en la que coinciden las guías de preparación. Es una referencia para practicar, no el reparto de la UNAM.`) },
      { h2: 'Qué hacer con esto', html: ol([
        ['Confirma tu área', 'Revisa en qué área está tu carrera en la oferta de la UNAM.'],
        ['Descarga tu guía en cuanto pagues', 'Es tu temario. En 2026 se podía descargar del 26 de enero al 22 de mayo.'],
        ['Practica con el peso de tu área', 'Las asignaturas con más peso en tu área merecen más horas.'],
      ]) },
    ],
    faq: [
      { p: '¿Cuántas preguntas tiene el examen de la UNAM?', r: 'En el concurso de licenciatura 2026, 120 preguntas para resolver en un máximo de tres horas efectivas, según el instructivo de la DGAE.' },
      { p: '¿Cuáles son las cuatro áreas de la UNAM?', r: 'Área 1, Ciencias Físico-Matemáticas y de las Ingenierías; Área 2, Ciencias Biológicas, Químicas y de la Salud; Área 3, Ciencias Sociales; y Área 4, Humanidades y de las Artes.' },
      { p: '¿Cuántas preguntas vienen de cada materia?', r: 'La UNAM no lo publica. El temario está en la guía que te da con tu pago; los repartos que circulan en internet, incluido el del simulador de Vorka, son referencias para practicar.' },
      { p: '¿Se puede usar calculadora en el examen de la UNAM?', r: 'No. El instructivo 2026 incluye las calculadoras entre el material no permitido; solo se permitían dos hojas blancas, lápiz, goma y sacapuntas.' },
    ],
    fuentes: [F.unamInstr, F.unamOferta, F.excelsiorInforme, F.unamComision],
    relacionadas: [g('simulador-unam', 'como-estudiar-para-el-examen-unam'), g('simulador-unam', 'cuantos-aciertos-para-entrar-a-la-unam'), g('simulador-paa', 'paa-vs-examen-unam')],
  },
  {
    sim: 'simulador-unam', slug: 'cuantos-aciertos-para-entrar-a-la-unam', busqueda: 'cuántos aciertos necesito para entrar a la UNAM',
    titulo: '¿Cuántos aciertos necesito para entrar a la UNAM? | Vorka',
    descripcion: 'No hay un número fijo de aciertos para entrar a la UNAM: depende de tu carrera, plantel y año. Cómo se asignan los lugares y qué pasó en 2026.',
    h1: '¿Cuántos aciertos necesitas para entrar a la UNAM?',
    lead: 'La respuesta corta: no hay un número fijo. Depende de la carrera, el plantel y el año. Aquí está cómo se decide, con lo que dice la UNAM, y cómo ponerte una meta.',
    secciones: [
      { h2: 'Cómo se asignan los lugares', html: ul([
        'Te registras para <b>una sola</b> combinación de carrera, plantel y sistema o modalidad. Tienes que obtener los aciertos necesarios para ser seleccionado en esa combinación.',
        'Si tus aciertos no alcanzan para la que registraste, <b>no te asignan a otra</b> carrera ni a otro plantel.',
        'La convocatoria publica cuántos lugares ofrece cada licenciatura. Como el cupo es fijo, los aciertos que alcanzan dependen de cuántas personas compiten y de cuántos aciertos sacan.',
        'Además, para inscribirte necesitas haber terminado el bachillerato con promedio mínimo de 7.0, y algunas carreras tienen requisitos adicionales.',
      ]) + nota('Fuente: instructivo del Concurso de Selección 2026 de la DGAE.') },
      { h2: 'Lo que pasó en 2026', html: p('En 2026 el examen se aplicó en línea por primera vez y la UNAM detectó resultados fuera de lo normal. Según su Comisión Técnica:')
        + ul(['Entre 2021 y 2025, el <b>3.5 %</b> de los aspirantes obtuvo 100 aciertos o más; en 2026, el <b>16.3 %</b>.', 'Con 110 o más, la proporción pasó de alrededor de <b>0.9 %</b> a <b>5.5 %</b>.'])
        + p(`Por eso la UNAM aplicó un examen de control presencial a quienes recibieron aviso de selección y a quienes alcanzaron, en su programa, plantel y modalidad, <b>el menor número de aciertos requerido entre 2021 y 2026</b>, alrededor de 58,000 aspirantes. Para eso publicó el mínimo de esos años por programa. Búscalo en ${a('/simulador-unam/aciertos/', 'nuestra tabla de aciertos por carrera y plantel')}, con los datos de la DGAE.`)
        + caja('Qué significa para ti', p('Los aciertos de 2026 en línea no son buena referencia para tu meta: estuvieron inflados. Usa la de años anteriores o la que publique la UNAM para tu carrera y plantel.')) },
      { h2: 'Cómo ponerte una meta de aciertos', html: p('Esto es consejo nuestro:') + ol([
        ['Busca la referencia de tu carrera y plantel', 'La de varios años, no solo uno. El mismo programa puede pedir muy distinto en dos planteles.'],
        ['Súmale margen', 'El mínimo de un año fue el último que entró, no el que entró tranquilo.'],
        ['Mide cuánto te falta', `Haz un examen de práctica completo, con tiempo, y compara tus aciertos con tu meta.`],
        ['Elige con estrategia', 'Si tu carrera es de muy alta demanda en un plantel, revisa si se imparte en otro o en otra modalidad.'],
      ]) },
    ],
    faq: [
      { p: '¿Cuál es el mínimo de aciertos para entrar a la UNAM?', r: 'No hay un mínimo fijo. La UNAM asigna los lugares de cada carrera y plantel según los aciertos y el cupo, así que el número que alcanza cambia cada año y en cada combinación de carrera y plantel.' },
      { p: '¿Si no me alcanza para mi carrera, me dan otra?', r: 'No. Según el instructivo 2026, solo concursas por la carrera, plantel y sistema o modalidad que registraste; si tus aciertos no alcanzan, no te asignan a otra.' },
      { p: '¿Qué fue el examen de control de la UNAM en 2026?', r: 'Un examen presencial que la UNAM aplicó en agosto de 2026 a quienes recibieron aviso de selección y a quienes alcanzaron el menor número de aciertos requerido entre 2021 y 2026 en su programa, después de detectar una proporción inusual de puntajes altos en el examen en línea.' },
    ],
    fuentes: [F.unamInstr, F.unamComision, F.forbesControl],
    relacionadas: [g('simulador-unam', 'examen-unam-por-area'), g('simulador-unam', 'como-estudiar-para-el-examen-unam')],
  },
  {
    sim: 'simulador-unam', slug: 'como-estudiar-para-el-examen-unam', busqueda: 'cómo estudiar para el examen de la UNAM',
    titulo: 'Cómo estudiar para el examen de la UNAM | Vorka México',
    descripcion: 'Un plan para estudiar para el examen de licenciatura de la UNAM: tu área, la guía oficial, cuánto repasar de cada materia y cómo medir tu avance.',
    h1: 'Cómo estudiar para el examen de la UNAM',
    lead: 'Son 120 preguntas de muchas asignaturas: si estudias todo por igual, no te alcanza el tiempo. Este es un plan para repartir tu esfuerzo según tu área.',
    secciones: [
      { h2: 'Primero, lo que no es negociable', html: ul([
        `<b>Tu área.</b> Define qué asignaturas pesan más. Si no la tienes clara, revisa ${a(g('simulador-unam', 'examen-unam-por-area'), 'qué viene en el examen por área')}.`,
        '<b>La guía de la UNAM.</b> Viene incluida en tu pago por derecho a examen y es tu temario.',
        '<b>Las fechas.</b> En 2026 el registro fue del 23 de enero al 3 de febrero y el examen del 23 de mayo al 10 de junio. Revisa la convocatoria de tu año en dgae.unam.mx.',
      ]) },
      { h2: 'Un plan de 8 semanas', html: p('Esto es consejo nuestro; ajústalo a tu tiempo:') + ol([
        ['Semana 1: diagnóstico', `Haz un examen de tu área para saber cuántos aciertos llevas y en qué asignaturas.`],
        ['Semanas 2 a 5: asignaturas de más peso', 'Empieza por las que más pesan en tu área y en las que sacaste menos. En la distribución de referencia del simulador, Matemáticas y Español son las de más reactivos en las cuatro áreas. Un tema por día, con ejercicios.'],
        ['Semana 6: el resto del temario', 'Repaso rápido de las asignaturas de menos peso: un acierto vale lo mismo en cualquiera.'],
        ['Semana 7: examen completo', '120 preguntas en tres horas, de una sentada. Revisa cada error y su regla.'],
        ['Semana 8: solo tus errores', 'Repasa lo que fallaste, duerme bien y prepara tu equipo si el examen es en línea.'],
      ]) },
      { h2: 'Cómo estudiar cada asignatura', html: p('Guíate por las asignaturas y los temas que trae tu guía de la UNAM. Algunas ideas:') + ul([
        '<b>Matemáticas y Física:</b> haz ejercicios, no solo leas la teoría. Sin calculadora, como en el examen.',
        '<b>Español y Literatura:</b> practica comprensión de lectura con textos variados y repasa reglas de ortografía y puntuación.',
        '<b>Historia, Geografía, Biología y Química:</b> líneas del tiempo, mapas y esquemas; luego, preguntas para comprobar que lo recuerdas.',
        '<b>Errores:</b> lleva una lista. Un error repetido es el tema que más aciertos te puede dar.',
      ]) },
      { h2: 'Si el examen es en línea', html: p('En 2026 el examen fue en línea con un navegador seguro, cámara y micrófono, y la UNAM habilitó una prueba práctica y un simulador de la plataforma antes del examen. No te los saltes: según el instructivo, si descargas el navegador o haces las pruebas ya iniciado el examen, o entras tarde, el tiempo no se repone. Revisa cómo será la aplicación en la convocatoria de tu año.') },
    ],
    faq: [
      { p: '¿Con cuánto tiempo debo empezar a estudiar para la UNAM?', r: 'Mientras antes, mejor. Como consejo nuestro, dos meses de estudio constante alcanzan para repasar el temario con orden y hacer al menos un examen completo antes de la fecha.' },
      { p: '¿Dónde consigo la guía de la UNAM?', r: 'Viene incluida en el pago por derecho a examen. En 2026 se descargaba en la pestaña «Guía para preparar el examen» de TU SITIO, del 26 de enero al 22 de mayo.' },
      { p: '¿Qué materias estudio primero?', r: 'Las que más pesan en tu área y en las que sacaste menos en tu diagnóstico. Así cada hora de estudio rinde más aciertos.' },
    ],
    fuentes: [F.unamInstr, F.unamOferta],
    relacionadas: [g('simulador-unam', 'examen-unam-por-area'), g('simulador-unam', 'cuantos-aciertos-para-entrar-a-la-unam'), g('simulador-paa', 'paa-vs-examen-unam')],
  },

  // ===================== ECOEMS =====================
  {
    sim: 'simulador-ecoems', slug: 'que-viene-en-el-examen-ecoems', busqueda: 'qué viene en el examen COMIPEMS / ECOEMS',
    titulo: 'Qué viene en el examen ECOEMS (antes COMIPEMS) | Vorka',
    descripcion: 'Qué es el ECOEMS y «Mi derecho, mi lugar», quién presenta examen (solo UNAM e IPN), qué evalúa y qué requisito de promedio piden en 2026.',
    h1: 'Qué viene en el examen ECOEMS (antes COMIPEMS)',
    lead: 'Desde que el proceso se llama «Mi derecho, mi lugar», muchas familias tienen dudas: ¿todavía hay examen?, ¿quién lo presenta?, ¿qué viene? Aquí está lo que dice la convocatoria 2026.',
    secciones: [
      { h2: 'ECOEMS, COMIPEMS y «Mi derecho, mi lugar»', html: p('El <b>ECOEMS</b> (Espacio de Coordinación de la Educación Media Superior) es el grupo de instituciones que convoca el proceso para entrar a la prepa en la zona metropolitana del Valle de México: las 16 alcaldías de la Ciudad de México y 22 municipios del Estado de México. El proceso se llama <b>«Mi derecho, mi lugar»</b>. Mucha gente lo sigue llamando COMIPEMS, como se conocía antes.') },
      { h2: '¿Quién presenta examen?', html: p('Según la convocatoria 2026, <b>solo la UNAM y el IPN</b> asignan sus lugares con examen de admisión, y en 2026 fue en línea. Las demás instituciones (COLBACH, CONALEP, DGB, DGETAyCM, DGETI, IEMS, SECTI y el plantel Texcoco de la UAEMéx) dan acceso directo, sin examen.')
        + p(`Si eliges opciones de la UNAM (prepas y CCH) o del IPN (CECyT y CET), presentas el examen. Cómo combinar opciones con y sin examen lo explicamos en ${a(g('simulador-ecoems', 'como-elegir-tus-opciones-ecoems'), 'cómo elegir tus opciones')}.`) },
      { h2: 'Qué evalúa', html: p('El instructivo 2026 dice que, para asignar sus lugares, la UNAM y el IPN toman como base <b>los conocimientos básicos y las habilidades generales</b>, y que cada institución diseña, aplica y califica su examen.')
        + p('La convocatoria y el instructivo <b>no publican</b> el número de preguntas ni la duración: esos detalles se dan a quienes concluyen su registro para examen (en 2026, del 18 al 22 de mayo, en miderechomilugar.gob.mx).')
        + p(`En el ${a('/simulador-ecoems/', 'simulador de Vorka')} practicas con un examen de referencia de 128 reactivos en 3 horas, con habilidad verbal, habilidad matemática y ocho materias de secundaria. Es una referencia para entrenar, no el formato garantizado del examen.`) },
      { h2: 'Requisitos para que te asignen', html: ul([
        'Presentar el examen y tener <b>promedio mínimo de 7.0</b> en secundaria (base 8.3 de la convocatoria).',
        'La asignación toma en cuenta tus <b>aciertos</b>, el <b>orden de tus preferencias</b> y los <b>lugares disponibles</b> en cada opción.',
        'Contar con tu certificado de secundaria y cumplir los requisitos de cada institución para inscribirte.',
      ]) + nota('En 2026 los resultados se publicaron el 18 de agosto en la Gaceta Electrónica de Resultados. Del proceso 2027 todavía no hay convocatoria: revisa miderechomilugar.gob.mx.') },
    ],
    faq: [
      { p: '¿Todavía existe el examen COMIPEMS?', r: 'El proceso ahora se llama «Mi derecho, mi lugar» y lo convoca el ECOEMS. Según la convocatoria 2026, solo la UNAM y el IPN aplican examen; las demás instituciones dan acceso directo sin examen.' },
      { p: '¿Cuántas preguntas tiene el examen de la UNAM y el IPN para prepa?', r: 'La convocatoria y el instructivo 2026 no lo publican; esos detalles se informan a quienes se registran para el examen. Revisa la información de tu año en miderechomilugar.gob.mx.' },
      { p: '¿Qué promedio piden para la UNAM y el IPN?', r: 'Un promedio mínimo de 7.0 en secundaria, según la convocatoria 2026.' },
    ],
    fuentes: [F.mdmlConv, F.mdmlInstr, F.mdmlCatalogo],
    relacionadas: [g('simulador-ecoems', 'como-elegir-tus-opciones-ecoems'), g('simulador-ecoems', 'como-prepararte-para-el-examen-ecoems'), g('simulador-prepa-ug', 'examen-admision-prepa-ug')],
  },
  {
    sim: 'simulador-ecoems', slug: 'como-elegir-tus-opciones-ecoems', busqueda: 'cómo elegir tus opciones COMIPEMS / ECOEMS',
    titulo: 'Cómo elegir tus opciones en Mi derecho, mi lugar | Vorka',
    descripcion: 'Las tres modalidades del proceso de prepa en el Valle de México, cuántas opciones puedes registrar y cómo ordenarlas para no quedarte sin lugar.',
    h1: 'Cómo elegir tus opciones de prepa (ECOEMS)',
    lead: 'El orden de tu lista importa tanto como tus aciertos: se usa para asignarte. Aquí están las reglas de la convocatoria 2026 y cómo armar una lista con cabeza.',
    secciones: [
      { h2: 'Las tres modalidades', html: tabla(['Modalidad', 'Qué eliges', 'Cuántas opciones'], [
        ['1 · Sin examen', 'Solo instituciones de acceso directo.', 'Entre 5 y 10.'],
        ['2 · Con examen', 'Solo opciones de la UNAM y el IPN.', 'Hasta 5 del IPN y hasta 5 de la UNAM.'],
        ['3 · Combinada', 'Dos listas: una sin examen y otra con examen.', 'Hasta 20: máximo 10 sin examen y 10 con examen.'],
      ], 'Fuente: convocatoria 2026 de «Mi derecho, mi lugar». En 2026 se ofrecieron 1,073 opciones educativas en 545 planteles.') },
      { h2: 'Qué pasa si no te alcanza', html: ul([
        '<b>Modalidad 3:</b> si no quedas en tus opciones de la UNAM o el IPN, te asignan en alguna de tus opciones sin examen.',
        '<b>Modalidad 2:</b> si no quedas, puedes registrarte en el periodo extemporáneo y elegir una opción sin examen que todavía tenga lugares.',
        'Las opciones con examen se asignan por aciertos, orden de preferencia y lugares disponibles. Las de acceso directo, por tu orden de preferencia y los lugares de cada opción.',
      ]) + caja('Por eso', p('La modalidad 3 es la que te deja con una red de seguridad que tú elegiste. Es nuestra recomendación si vas a presentar examen.'))
      },
      { h2: 'Cómo ordenar tu lista', html: p('Esto es consejo nuestro:') + ol([
        ['Pon primero la que más quieres', 'Aunque sea difícil. El orden es tu preferencia real, no una apuesta.'],
        ['Mezcla niveles de demanda', 'Después de tus favoritas, incluye opciones con examen donde tus aciertos estimados tengan más margen.'],
        ['Piensa en el trayecto', 'Revisa la dirección de cada plantel en el catálogo y calcula cuánto tardarías en llegar diario.'],
        ['Revisa los requisitos de cada institución', 'Están en el documento «Requisitos e información de las instituciones».'],
        ['Decide en familia', 'La convocatoria pide ordenar las opciones según la preferencia de la persona aspirante, su mamá, papá o persona tutora.'],
      ]) + p(`Para saber dónde están tus aciertos hoy, haz un examen de práctica con tiempo, como el día del examen.`) },
    ],
    faq: [
      { p: '¿Cuántas opciones puedo elegir en «Mi derecho, mi lugar»?', r: 'Según la convocatoria 2026: entre 5 y 10 sin examen, hasta 5 del IPN y hasta 5 de la UNAM. En la modalidad combinada, hasta 20 en total.' },
      { p: '¿Importa el orden de mis opciones?', r: 'Sí. La convocatoria dice que el orden de preferencia se toma como criterio de asignación, junto con los aciertos y los lugares disponibles en las opciones con examen.' },
      { p: '¿Qué pasa si no quedo en la UNAM ni en el IPN?', r: 'Si elegiste la modalidad 3, te asignan en alguna de tus opciones sin examen. Si elegiste la 2, puedes registrarte en el periodo extemporáneo en una opción sin examen con lugares disponibles.' },
    ],
    fuentes: [F.mdmlConv, F.mdmlInstr, F.mdmlBuscador],
    relacionadas: [g('simulador-ecoems', 'que-viene-en-el-examen-ecoems'), g('simulador-ecoems', 'como-prepararte-para-el-examen-ecoems')],
  },
  {
    sim: 'simulador-ecoems', slug: 'como-prepararte-para-el-examen-ecoems', busqueda: 'cómo prepararte para el examen COMIPEMS / ECOEMS',
    actualizado: '2026-12-20', actualizadoTxt: 'diciembre de 2026',
    titulo: 'Cómo prepararte para el examen ECOEMS | Vorka México',
    descripcion: 'Plan de 10 semanas para el examen de prepa de la UNAM y el IPN: diagnóstico, lectura, matemáticas, materias de secundaria y consejos para papás.',
    h1: 'Cómo prepararte para el examen ECOEMS',
    lead: 'El examen para la prepa de la UNAM y el IPN evalúa lo que viste en secundaria y tus habilidades. Este plan es para quien va a presentarlo y para la familia que lo acompaña: qué estudiar primero, cómo repartir el tiempo y qué errores evitar.',
    secciones: [
      { h2: 'Lo esencial', html: caja('En corto', ul([
        'Solo presentas examen si eliges opciones de la <b>UNAM</b> o del <b>IPN</b>; las demás instituciones dan acceso directo.',
        'Según el instructivo 2026, el examen evalúa <b>conocimientos básicos y habilidades generales</b>.',
        'Para que te asignen en la UNAM o el IPN necesitas <b>promedio mínimo de 7.0</b> en secundaria.',
        'La convocatoria no publica el número de preguntas ni la duración: se informan a quien se registra para examen.',
        'Lo que más rinde: un diagnóstico, práctica diaria corta y al menos un examen completo con reloj.',
      ])) },
      { h2: 'Qué tienes que saber primero', html: ul([
        `Solo presentas examen si eliges opciones de la UNAM o el IPN (${a(g('simulador-ecoems', 'que-viene-en-el-examen-ecoems'), 'qué viene en el examen')}).`,
        'Según el instructivo 2026, evalúa <b>conocimientos básicos y habilidades generales</b>. Cada institución diseña, aplica y califica su examen.',
        'Necesitas promedio mínimo de 7.0 en secundaria para que te asignen en la UNAM o el IPN.',
        'La asignación toma en cuenta tus aciertos, el orden de tus opciones y los lugares disponibles: estudiar y elegir bien van de la mano.',
      ]) + p('Por qué importa esto para estudiar: como la convocatoria no detalla el examen, lo más seguro es repasar bien lo que viste en secundaria y entrenar las dos habilidades que aparecen en casi cualquier examen de admisión, leer con atención y razonar con números.') },
      { h2: '¿Cuánto tiempo necesitas?', html: p('Esto es consejo nuestro. Lo que más cambia el resultado no son las horas totales, sino estudiar un poco cada día con un plan:')
        + tabla(['Si empiezas...', 'Tiempo diario sugerido', 'Qué priorizar'], [
          ['3 meses o más antes', '40 a 60 minutos, 5 días', 'El plan completo de 10 semanas, con calma y dos exámenes completos.'],
          ['6 a 8 semanas antes', '60 a 90 minutos, 5 días', 'Junta las semanas de habilidades y deja las materias en las que vas mejor para el final.'],
          ['Menos de 1 mes', '90 minutos, 6 días', 'Diagnóstico, tus tres materias más bajas, habilidades y un examen completo.'],
        ]) },
      { h2: 'Un plan de 10 semanas', html: p('Esto es consejo nuestro; empieza con el tiempo que tengas:') + ol([
        ['Semana 1: diagnóstico', 'Un examen de práctica con reloj para ver en qué materias vas bien y en cuáles no. Anota tus aciertos por materia en una hoja: la vas a usar todo el plan.'],
        ['Semanas 2 a 4: habilidades', 'Comprensión de lectura y razonamiento matemático: sucesiones, proporciones y problemas. Se entrenan con práctica diaria corta.'],
        ['Semanas 5 a 8: materias de secundaria', 'Repasa lo que viste en secundaria, empezando por lo que salió más bajo en tu diagnóstico: Español, Matemáticas, Biología, Física, Química, Historia, Geografía y Formación cívica y ética.'],
        ['Semana 9: examen completo', 'Con cronómetro y de una sentada. Revisa cada error y escribe por qué te equivocaste.'],
        ['Semana 10: repaso y descanso', 'Solo tus errores. Si el examen es en línea, prueba antes tu equipo y tu conexión.'],
      ]) },
      { h2: 'Cómo estudiar la comprensión de lectura', html: p('Esto es consejo nuestro. Leer mucho ayuda, pero leer con un objetivo ayuda más:')
        + ol([
          ['Un texto corto al día', 'Una noticia, un artículo de divulgación o un cuento de dos páginas.'],
          ['La idea principal en una línea', 'Al terminar, escribe de qué trata el texto en una sola oración, sin volver a leer.'],
          ['Tres preguntas', 'Qué dice literalmente, qué se puede deducir y qué opina el autor. Es lo que suelen preguntar los exámenes.'],
          ['Busca las palabras que no conoces', 'Y úsalas en una oración tuya. El vocabulario es la base de entender rápido.'],
        ]) },
      { h2: 'Cómo estudiar el razonamiento matemático', html: p('Aquí la mayoría de los errores no son por no saber, sino por leer mal el problema o hacer operaciones con prisa. Lo que recomendamos:')
        + ul([
          '<b>Domina fracciones, porcentajes y proporciones.</b> Aparecen en problemas de casi todos los temas.',
          '<b>Practica sucesiones</b> de números y de figuras: encuentra la regla antes de buscar la respuesta.',
          '<b>Subraya qué te preguntan</b> antes de hacer cuentas. Muchas opciones incorrectas son resultados intermedios.',
          '<b>Estima antes de calcular.</b> Si el resultado debe estar cerca de 100 y te sale 1,000, algo falló.',
        ]) },
      { h2: 'Un ejemplo para practicar', html: ejemplo('En un grupo de 40 alumnos, el 35 % prefiere futbol y la mitad del resto prefiere basquetbol. ¿Cuántos prefieren basquetbol?',
          ['14', '13', '20', '26'], 1,
          'El 35 % de 40 es 14, así que quedan 26 alumnos. La mitad de 26 es 13. La opción 14 es el número de quienes prefieren futbol y 26 es el resto completo: son resultados intermedios que sirven de trampa.') },
      { h2: 'Para mamá, papá o quien acompaña', html: ul([
        '<b>Ayuden a armar la lista de opciones juntos.</b> El orden se usa para asignar el lugar.',
        '<b>Un horario fijo vale más que muchas horas.</b> 40 minutos diarios rinden más que una tarde entera el sábado.',
        '<b>Pregunten qué falló, no cuánto sacó.</b> El error repetido es lo que más puntos da al corregirlo.',
        '<b>Revisen las fechas en la fuente.</b> Solo miderechomilugar.gob.mx publica el calendario y los resultados oficiales.',
        '<b>Cuiden el promedio de tercero.</b> Sin el 7.0 mínimo, los aciertos no alcanzan para la UNAM o el IPN.',
      ]) },
      { h2: 'Errores comunes', html: ul([
        '<b>Estudiar sin diagnóstico.</b> Repasar todo por igual gasta semanas en lo que ya sabes.',
        '<b>Solo leer apuntes.</b> Lo que se recuerda en el examen es lo que practicaste resolviendo.',
        '<b>No hacer ningún examen completo.</b> El cansancio y el tiempo también se entrenan.',
        '<b>Creer en guías "filtradas".</b> Cada institución diseña su examen; lo seguro es dominar los temas de secundaria.',
        '<b>Dejar el equipo para el último día</b> si el examen es en línea, como fue en 2026.',
      ]) },
    ],
    faq: [
      { p: '¿Cuándo empezar a estudiar para el examen ECOEMS?', r: 'Como consejo nuestro, unos dos o tres meses antes alcanzan para repasar con orden y hacer al menos un examen completo. Lo importante es estudiar un poco cada día.' },
      { p: '¿Qué estudio para el examen de la UNAM y el IPN?', r: 'Según el instructivo 2026, el examen evalúa conocimientos básicos y habilidades generales. Repasa lo que viste en secundaria y practica comprensión de lectura y razonamiento matemático.' },
      { p: '¿Cuántas horas al día debo estudiar para el ECOEMS?', r: 'Como consejo nuestro, de 40 a 90 minutos diarios según cuánto tiempo falte. Rinde más estudiar todos los días que muchas horas un solo día.' },
      { p: '¿Qué pasa si no me quedo en la UNAM o el IPN?', r: 'La asignación sigue el orden de tus opciones. Por eso conviene incluir también opciones de instituciones con acceso directo; lo explicamos en la guía de cómo elegir tus opciones.' },
      { p: '¿El examen ECOEMS es en línea?', r: 'En 2026, la UNAM y el IPN aplicaron su examen en línea, según la convocatoria. Revisa la modalidad de tu año en miderechomilugar.gob.mx.' },
    ],
    fuentes: [F.mdmlConv, F.mdmlInstr],
    relacionadas: [g('simulador-ecoems', 'que-viene-en-el-examen-ecoems'), g('simulador-prepa-ug', 'examen-admision-prepa-ug'), g('simulador-ecoems', 'como-elegir-tus-opciones-ecoems')],
  },

  // ===================== PREPA UG =====================
  {
    sim: 'simulador-prepa-ug', slug: 'examen-admision-prepa-ug', busqueda: 'examen de admisión prepa UG: qué viene y cómo prepararte',
    titulo: 'Examen de admisión prepa UG: qué viene y cómo prepararte',
    descripcion: 'El examen para la prepa de la Universidad de Guanajuato: EXANI-I de 160 preguntas en 4 horas y media, cuánto vale cada área y cómo prepararte.',
    h1: 'Examen de admisión a la prepa de la UG: qué viene y cómo prepararte',
    lead: 'Para entrar al Bachillerato General o Bivalente de la Universidad de Guanajuato presentas el EXANI-I de CENEVAL. Aquí está cómo fue en el proceso de agosto-diciembre 2026, con la convocatoria y la ficha técnica.',
    secciones: [
      { h2: 'Cómo te seleccionan', html: p('Según la convocatoria de agosto-diciembre 2026, tu resultado se arma con tres elementos:')
        + tabla(['Elemento', 'Peso'], [
          ['EXANI-I de CENEVAL', '70 %'],
          ['Examen diagnóstico para el ingreso a Media Superior (lo coordina la Secretaría de Educación de Guanajuato)', '20 %'],
          ['Promedio de 1.º y 2.º de secundaria', '10 %'],
        ]) + p('El EXANI-I es la parte que más pesa, y la que más puedes mover estudiando ahora.') },
      { h2: 'Qué viene en el EXANI-I', html: p('La ficha técnica del Bachillerato General de la Escuela de Nivel Medio Superior de León da estas áreas, reactivos y pesos:')
        + tabla(['Área', 'Reactivos', 'Peso UG'], [
          ['Comprensión lectora', '30', '20 %'], ['Redacción indirecta', '30', '20 %'], ['Pensamiento matemático', '40', '27 %'],
          ['Pensamiento científico', '30', '26 %'], ['Inglés', '30', '7 %'], ['<b>Total</b>', '<b>160</b>', '<b>100 %</b>'],
        ], 'Revisa la ficha técnica de la escuela que te interesa: cada programa publica la suya.')
        + ul(['<b>160 preguntas</b> de opción múltiple, cada una con <b>tres opciones</b> (guía de CENEVAL).', 'Duración máxima de <b>4 horas y media</b>; en 2026 fue <b>presencial</b>, en la escuela correspondiente.', 'Sin calculadora ni material de apoyo, según la guía de CENEVAL.', 'CENEVAL trata Inglés como información diagnóstica, fuera de su puntaje global; la ficha de la UG sí le da 7 %.']) },
      { h2: 'Fechas: lo que sabemos', html: p('En el proceso de agosto-diciembre 2026: registro del 2 de febrero al 11 de abril, examen diagnóstico de la SEG el 20 de marzo, EXANI-I el 22 de mayo y resultados desde el 19 de junio. La cédula de admisión costó $1,645.')
        + p(`Al 31 de octubre de 2026, la UG solo tiene abiertos los procesos para entrar a 2.º y 4.º semestre; <b>la convocatoria de primer semestre 2027 todavía no se publica</b>. Revísala en ${ext('https://www.ugto.mx/admisionug/bachilleratos', 'ugto.mx/admisionug')}.`) },
      { h2: 'Cómo prepararte', html: p('Esto es consejo nuestro:') + ol([
        ['Mide dónde estás', `Un diagnóstico por área te dice dónde se van los aciertos. En el ${a('/simulador-prepa-ug/', 'simulador del examen de admisión de la prepa UG')} lo haces con preguntas tipo EXANI-I y el tiempo real.`],
        ['Prioriza por peso', 'Pensamiento matemático (27 %) y científico (26 %) valen más de la mitad del examen en la ficha de León.'],
        ['Lectura y redacción, diario', 'Un texto corto y unas preguntas al día. Valen 40 % juntas y mejoran con constancia.'],
        ['Entrena la resistencia', 'Cuatro horas y media es mucho para alguien de secundaria. Haz al menos un examen completo con cronómetro.'],
        ['No olvides el promedio', 'El promedio de 1.º y 2.º ya está decidido; enfócate en lo que todavía puedes mover.'],
      ]) },
    ],
    faq: [
      { p: '¿Qué examen piden para entrar a la prepa de la UG?', r: 'El EXANI-I de CENEVAL, que en el proceso de agosto-diciembre 2026 valió 70 %. Además cuentan el examen diagnóstico de la Secretaría de Educación de Guanajuato (20 %) y el promedio de 1.º y 2.º de secundaria (10 %).' },
      { p: '¿Cuántas preguntas tiene el EXANI-I de la UG?', r: '160 preguntas de opción múltiple con tres opciones cada una, en un máximo de 4 horas y media, según la ficha técnica de la UG y la guía de CENEVAL.' },
      { p: '¿Cuándo sale la convocatoria 2027 de la prepa UG?', r: 'Al 31 de octubre de 2026 no se ha publicado. En el proceso anterior se publicó en enero y el registro fue del 2 de febrero al 11 de abril de 2026; revisa ugto.mx/admisionug.' },
    ],
    fuentes: [F.ugConv, F.ugFicha, F.exani, F.ugBach],
    relacionadas: [g('simulador-ecoems', 'que-viene-en-el-examen-ecoems'), g('simulador-ecoems', 'como-prepararte-para-el-examen-ecoems'), g('simulador-ecoems', 'como-elegir-tus-opciones-ecoems')],
  },

  // ===================== IPN (nivel superior) =====================
  // Revisadas el 6 de noviembre de 2026 en las convocatorias del IPN (páginas HTML, sin PDF): escolarizada ago 2026 (F.ipnA)
  // y feb 2027 (F.ipnB), no escolarizada ago 2026 (F.ipnC), el temario oficial (F.ipnTemario) y la oferta de lugares (F.ipnOferta).
  // No usar las preguntas frecuentes del portal de admisión: están desactualizadas y contradicen la convocatoria.
  {
    sim: 'simulador-ipn', slug: 'que-viene-en-el-examen-ipn', busqueda: 'qué viene en el examen del IPN', actualizado: '2026-11-06', actualizadoTxt: 'noviembre de 2026',
    titulo: 'Qué viene en el examen del IPN (licenciatura) | Vorka',
    descripcion: 'El examen de licenciatura del IPN: 140 preguntas en 3 horas, tres áreas, las materias del temario oficial, si es en línea o presencial y qué llevar.',
    h1: 'Qué viene en el examen del IPN para licenciatura',
    lead: 'El examen de admisión a nivel superior del Instituto Politécnico Nacional tiene 140 preguntas y tres horas. Aquí está qué evalúa, cómo se aplica y qué puedes llevar, con lo que dicen la convocatoria y el temario oficial del IPN.',
    secciones: [
      { h2: 'El examen en números', html: tabla(['Dato', 'Lo que dice el IPN'], [
          ['Preguntas', '140, que tienes que contestar en un máximo de tres horas efectivas.'],
          ['Áreas', 'Tres: Ingeniería y Ciencias Físico Matemáticas, Ciencias Médico Biológicas, y Ciencias Sociales y Administrativas. Las preguntas se relacionan con el área que elegiste.'],
          ['Opciones de carrera', 'Dos, y las dos tienen que ser de la misma área.'],
          ['Idioma', 'En español, salvo la sección que evalúa el inglés.'],
          ['Promedio mínimo de bachillerato', 'No se pide.'],
        ], 'Fuente: convocatoria de admisión a nivel superior, modalidad escolarizada, para ingresar en agosto de 2026 (bases primera, segunda y séptima).') },
      { h2: 'Las materias del temario oficial', html: p(`El temario de estudio para el ingreso al IPN enumera siete materias:`)
        + ul([
          '<b>Matemáticas</b>',
          '<b>Comunicación</b>: competencia lectora y competencia escrita.',
          '<b>Inglés</b>',
          '<b>Historia y entorno socioeconómico de México</b>',
          '<b>Biología</b>',
          '<b>Química</b>',
          '<b>Física</b>',
        ])
        + caja('Lo que el IPN no publica', p('Ni la convocatoria ni el temario dicen cuántas preguntas hay de cada materia, ni qué materias pesan más en cada área. Desconfía de quien te lo asegure como dato oficial.')) },
      { h2: '¿En línea o presencial?', html: p('Depende del periodo y de dónde está tu primera opción de carrera:')
        + tabla(['Periodo de ingreso', 'Cómo fue el examen'], [
          ['Agosto de 2026', 'En línea para todos, en computadora con cámara y micrófono, con el navegador seguro que indica la convocatoria. No se permite presentarlo en celular ni en tableta.'],
          ['Febrero de 2027', 'Presencial el 26 de septiembre de 2026 si tu primera opción estaba en la Ciudad de México; en línea el 3 de octubre de 2026 si era una unidad foránea (UPIIG, UPIIH, UPIIP, UPIIAP, UPIIT o UPIIZ).'],
        ], 'Fuentes: convocatorias de nivel superior escolarizado para agosto de 2026 (bases primera y quinta) y febrero de 2027 (base cuarta). Revisa en tu convocatoria cómo será el tuyo.') },
      { h2: 'Qué puedes llevar', html: tabla(['Si tu examen es…', 'Lo que permite el IPN'], [
          ['En línea', 'Solo hojas blancas, lápiz, goma y sacapuntas; lentes graduados si los usas. Prohibidos los audífonos, la calculadora, el celular y el reloj inteligente.'],
          ['Presencial', 'Tu ficha de examen, una identificación oficial con foto, lápiz del número 2½, goma y sacapuntas. No se permite gorra, pulseras ni calculadora.'],
        ], 'Fuentes: convocatoria para agosto de 2026 (bases séptima y octava) y para febrero de 2027 (base cuarta).') },
      { h2: 'El simulador del IPN y el nuestro', html: p('La convocatoria menciona un simulador de la plataforma del propio IPN, de 20 a 30 minutos, y aclara que sus preguntas no tienen relación con los temas ni con la cantidad de preguntas del examen. Sirve para conocer la plataforma, no para estudiar.')
        + p(`Si vas a la prepa del IPN (CECyT o CET), tu examen es otro: el del proceso «Mi derecho, mi lugar». Lo explicamos en ${a(g('simulador-ecoems', 'que-viene-en-el-examen-ecoems'), 'qué viene en el examen ECOEMS')}.`) },
    ],
    faq: [
      { p: '¿Cuántas preguntas tiene el examen del IPN?', r: 'El examen de admisión a nivel superior tiene 140 preguntas y tienes un máximo de tres horas efectivas para contestarlo, según la convocatoria del IPN.' },
      { p: '¿Qué materias vienen en el examen del IPN?', r: 'El temario oficial enumera Matemáticas, Comunicación (competencia lectora y escrita), Inglés, Historia y entorno socioeconómico de México, Biología, Química y Física. El IPN no publica cuántas preguntas hay de cada una.' },
      { p: '¿El examen del IPN es en línea?', r: 'Depende del periodo. Para entrar en agosto de 2026 fue en línea para todos; para febrero de 2027 fue presencial si la primera opción estaba en la Ciudad de México y en línea en las unidades foráneas. Revisa tu convocatoria.' },
    ],
    fuentes: [F.ipnA, F.ipnB, F.ipnTemario],
    relacionadas: [g('simulador-ipn', 'cuantos-aciertos-para-entrar-al-ipn'), g('simulador-ipn', 'como-prepararte-para-el-examen-ipn'), g('simulador-unam', 'examen-unam-por-area')],
  },
  {
    sim: 'simulador-ipn', slug: 'cuantos-aciertos-para-entrar-al-ipn', busqueda: 'cuántos aciertos necesito para entrar al IPN', actualizado: '2026-11-06', actualizadoTxt: 'noviembre de 2026',
    titulo: '¿Cuántos aciertos necesito para entrar al IPN? | Vorka',
    descripcion: 'No hay un número fijo de aciertos para entrar al IPN: depende de la carrera y del cupo. Cómo asigna los lugares, qué publica y qué pasa si no quedas.',
    h1: '¿Cuántos aciertos necesitas para entrar al IPN?',
    lead: 'La respuesta corta: no hay un número fijo y el IPN no publica un mínimo por carrera. Aquí está cómo asigna los lugares, qué sí publica y qué puedes hacer si no quedas, con lo que dice su convocatoria.',
    secciones: [
      { h2: 'Cómo asigna los lugares el IPN', html: p('Según la convocatoria, el sistema ordena a los aspirantes por su <b>número total de aciertos</b>, del más alto al más bajo, y asigna los lugares de cada carrera tomando en cuenta el corte de cada una, hasta que se agota su cupo.')
        + ul([
          'Eliges <b>dos opciones de carrera</b> de la misma área.',
          'Cada carrera tiene un número fijo de lugares. El IPN los publica en la oferta de su convocatoria; por ejemplo, para agosto de 2026 la ESCOM ofreció 100 lugares en Ingeniería en Inteligencia Artificial y 350 en Ingeniería en Sistemas Computacionales.',
          'Como el cupo es fijo, los aciertos que alcanzan dependen de cuántas personas compiten por esa carrera y de cuántos aciertos sacan.',
        ]) + nota('Fuentes: convocatoria para agosto de 2026 (base novena) y su oferta de lugares por carrera.') },
      { h2: 'Lo que el IPN no publica', html: p('La convocatoria <b>no publica un puntaje mínimo ni de corte por carrera</b>. Si no te asignan lugar, puedes pedir tus propios aciertos por escrito, dentro de los 5 días hábiles siguientes a los resultados, al correo oficiosdae@ipn.mx con el asunto «solicitud de aciertos». El IPN solo te entrega tu número de aciertos.')
        + caja('Ojo con las tablas de «aciertos mínimos»', p('Las tablas que circulan en internet no son datos oficiales del IPN. Úsalas, si acaso, como referencia aproximada y nunca como garantía.')) },
      { h2: 'Si no quedaste', html: ul([
          'La convocatoria no prevé una segunda vuelta ni la asignación de lugares que sobren. La salida oficial es <b>presentarte en el siguiente periodo</b>; quien ya quedó asignado no puede participar en el otro.',
          'No hay permutas: para cambiarte de carrera tienes que cursar primero un semestre y usar la convocatoria de cambio de carrera.',
          'Existe una <b>modalidad no escolarizada y mixta</b>, con su propia convocatoria, solo con carreras de Ciencias Sociales y Administrativas; también son 140 preguntas en tres horas y se asigna igual. Por ejemplo, para agosto de 2026 ofreció 250 lugares en la Licenciatura en Turismo de la EST.',
        ]) + nota('Fuentes: convocatorias de nivel superior escolarizado (bases primera y décima) y no escolarizado para agosto de 2026.')
        + p(`Revisa también ${a('/learn/camino/que-hacer-si-no-te-quedaste-en-la-unam/', 'qué hacer si no te quedaste en tu primera opción')}: las ideas sirven igual para el IPN.`) },
      { h2: 'Cómo ponerte una meta', html: p('Esto es consejo nuestro:') + ol([
          ['Elige bien tus dos opciones', 'Una carrera con muchos lugares y otra con pocos no compiten igual. Revisa la oferta de lugares de cada escuela.'],
          ['Mide dónde estás', 'Haz un examen completo de 140 preguntas y cuenta tus aciertos totales: es lo único que cuenta para asignar.'],
          ['Sube tu total, no una materia', 'Como se ordena por aciertos totales, un acierto vale lo mismo en cualquier materia. Empieza por los temas donde fallas más y te cuesta menos mejorar.'],
        ]) },
    ],
    faq: [
      { p: '¿Cuál es el mínimo de aciertos para entrar al IPN?', r: 'No hay un mínimo fijo y el IPN no lo publica. Ordena a los aspirantes por aciertos totales y asigna los lugares de cada carrera hasta agotar su cupo, así que el número que alcanza cambia en cada carrera y en cada periodo.' },
      { p: '¿Puedo saber cuántos aciertos saqué en el IPN?', r: 'Si no te asignaron lugar, sí: pídelos por escrito dentro de los 5 días hábiles siguientes a los resultados, a oficiosdae@ipn.mx con el asunto «solicitud de aciertos».' },
      { p: '¿El IPN tiene segunda vuelta?', r: 'La convocatoria no prevé una segunda vuelta. Si no quedas, puedes presentarte en el siguiente periodo de admisión.' },
    ],
    fuentes: [F.ipnA, F.ipnOferta, F.ipnC],
    relacionadas: [g('simulador-ipn', 'que-viene-en-el-examen-ipn'), g('simulador-ipn', 'como-prepararte-para-el-examen-ipn'), g('simulador-unam', 'cuantos-aciertos-para-entrar-a-la-unam')],
  },
  {
    sim: 'simulador-ipn', slug: 'como-prepararte-para-el-examen-ipn', busqueda: 'cómo prepararte para el examen del IPN', actualizado: '2026-11-06', actualizadoTxt: 'noviembre de 2026',
    titulo: 'Cómo prepararte para el examen del IPN | Vorka México',
    descripcion: 'Cómo prepararte para el examen de licenciatura del IPN: el calendario de la convocatoria, el costo, el temario oficial y un plan de 8 semanas.',
    h1: 'Cómo prepararte para el examen del IPN',
    lead: 'Son 140 preguntas de siete materias y lo único que cuenta son tus aciertos totales. Aquí están las fechas y el costo que publicó el IPN en su última convocatoria, el temario oficial y un plan para estudiar con orden.',
    secciones: [
      { h2: 'Las fechas: cómo fue la última convocatoria', html: p('El IPN abre dos periodos de ingreso a licenciatura. Así fueron los del ciclo 2026-2027:')
        + tabla(['Etapa', 'Ingreso en agosto de 2026', 'Ingreso en febrero de 2027'], [
          ['Prerregistro', 'Del 31 de enero al 20 de marzo de 2026, escalonado por la primera letra del apellido', 'Del 15 de julio al 30 de agosto de 2026'],
          ['Examen', '30 de mayo de 2026 en unidades foráneas; 13 o 14 de junio en la Ciudad de México y zona metropolitana', '26 de septiembre de 2026 (presencial, CDMX); 3 de octubre (en línea, foráneas)'],
          ['Resultados', '11 de julio de 2026', '24 de octubre de 2026'],
        ], 'Fuentes: convocatorias de nivel superior escolarizado del IPN. Al 6 de noviembre de 2026 ya pasaron ambos resultados y la convocatoria para agosto de 2027 todavía no se publica: revisa admision.ipn.mx.') },
      { h2: 'Cuánto cuesta', html: p('Para entrar en agosto de 2026, el IPN pidió una <b>aportación voluntaria</b> de <b>540 pesos</b> para aspirantes nacionales y 1,055 pesos para extranjeros, y la convocatoria aclara que no se devuelve. La convocatoria de febrero de 2027 no publica el monto.')
        + nota('Fuente: convocatoria de nivel superior escolarizado para agosto de 2026 (base tercera).') },
      { h2: 'El temario oficial es tu guía', html: p(`El IPN publica el ${ext('https://www.ipn.mx/assets/files/des/docs/Temarios/temario-de-estudio-para-el-ingreso-al-ipn.pdf', 'temario de estudio para el ingreso al IPN')}: la lista de temas de las siete materias (Matemáticas, Comunicación, Inglés, Historia y entorno socioeconómico de México, Biología, Química y Física). No trae preguntas de práctica.`)
        + p('Esto es consejo nuestro: imprímelo o cópialo en una hoja de cálculo y marca cada tema con verde (lo domino), amarillo (más o menos) o rojo (no lo sé). Esa lista es tu plan.') },
      { h2: 'Un plan de 8 semanas', html: p('Esto es consejo nuestro; ajústalo a tu tiempo:') + ol([
          ['Semana 1: diagnóstico', 'Haz un examen completo de 140 preguntas en tres horas y cuenta tus aciertos por materia.'],
          ['Semanas 2 a 5: tus temas en rojo', 'Empieza por los temas que no sabes de las materias con más relación con tu área (por ejemplo, Física y Matemáticas si vas a Ingeniería). Un tema por día y ejercicios, no solo teoría.'],
          ['Semana 6: comunicación e inglés', 'Lectura de textos variados, ortografía y redacción, y vocabulario y lectura en inglés: suman aciertos en las tres áreas.'],
          ['Semana 7: examen completo', 'Otro examen de 140 preguntas de una sentada, sin calculadora, como lo pide el IPN. Revisa cada error y su regla.'],
          ['Semana 8: solo tus errores', 'Repasa lo que fallaste, duerme bien y, si tu examen es en línea, prueba tu computadora, tu cámara y tu micrófono con anticipación.'],
        ]) },
      { h2: 'Cuidado con quien te promete un lugar', html: p('La convocatoria del IPN es clara: si alguien en internet o en redes sociales te promete ayudarte con tu ingreso al IPN, <b>se trata de un fraude</b>, y el IPN rechaza cualquier garantía de ingreso por haber tomado cursos. Sus medios oficiales son ipn.mx, ipn.mx/dae y admision.ipn.mx.')
        + nota('Fuente: convocatoria para agosto de 2026, apartado «No te dejes sorprender» y base primera.') },
    ],
    faq: [
      { p: '¿Cuándo sale la convocatoria del IPN?', r: 'El IPN abre dos periodos al año. Para entrar en agosto de 2026, el prerregistro fue del 31 de enero al 20 de marzo de 2026; para febrero de 2027, del 15 de julio al 30 de agosto de 2026. La de agosto de 2027 no se había publicado al 6 de noviembre de 2026.' },
      { p: '¿Cuánto cuesta el examen del IPN?', r: 'Para entrar en agosto de 2026, el IPN pidió una aportación voluntaria de 540 pesos para aspirantes nacionales y 1,055 pesos para extranjeros, que no se devuelve.' },
      { p: '¿El IPN tiene guía de estudio?', r: 'El IPN publica un temario de estudio con la lista de temas de las siete materias, sin preguntas de práctica. Úsalo como base de tu plan.' },
    ],
    fuentes: [F.ipnA, F.ipnB, F.ipnTemario],
    relacionadas: [g('simulador-ipn', 'que-viene-en-el-examen-ipn'), g('simulador-ipn', 'cuantos-aciertos-para-entrar-al-ipn'), g('simulador-unam', 'como-estudiar-para-el-examen-unam')],
  },

  // ===================== EXANI-II =====================
  {
    sim: 'simulador-exani-ii', slug: 'como-estudiar-para-el-exani-ii', busqueda: 'cómo es el EXANI-II / cómo estudiar para el EXANI-II / cómo se califica el EXANI-II',
    actualizado: '2026-12-20', actualizadoTxt: 'diciembre de 2026',
    titulo: 'EXANI-II 2027: qué viene, cómo se califica y cómo estudiar | Vorka',
    descripcion: 'EXANI-II de CENEVAL: 168 preguntas de tres opciones, qué módulos te tocan, por qué no dejar nada en blanco y un plan de 8 semanas.',
    h1: 'EXANI-II: qué viene, cómo se califica y cómo estudiar',
    lead: 'El EXANI-II es el examen de CENEVAL con el que muchas universidades públicas eligen a sus alumnos de licenciatura. Trae 168 preguntas de tres opciones en una sola sesión de máximo cuatro horas y media, y una respuesta equivocada no te resta. Aquí está cómo viene, cómo se califica y un plan para estudiarlo, con lo que publica CENEVAL.',
    secciones: [
      { h2: 'Lo esencial', html: caja('En corto', ul([
        '<b>168 preguntas</b> de opción múltiple con <b>tres opciones</b>, en una sola sesión de <b>máximo 4.5 horas</b>.',
        'Tu puntaje global sale de <b>138 preguntas</b>: Comprensión lectora (30), Redacción indirecta (30), Pensamiento matemático (30) y <b>dos módulos de 24</b> que elige tu universidad según tu carrera.',
        '<b>Inglés (30 preguntas) es diagnóstico</b>: se reporta, pero no suma a tu puntaje global.',
        'Correcta vale 1 punto; equivocada o en blanco vale 0. <b>No se resta por error</b>: contesta todo.',
        'No hay calificación aprobatoria: CENEVAL entrega tu puntaje a la universidad y <b>cada universidad decide</b> a quién admite y cómo.',
      ])) },
      { h2: '¿Qué es el EXANI-II y quién lo pide?', html: p('EXANI-II es el Examen Nacional de Ingreso a la Educación Superior del <b>CENEVAL</b>. Lo presentan quienes terminan o están por terminar el bachillerato y quieren entrar a una licenciatura en una institución que contrató a CENEVAL para su proceso de admisión.')
        + p('Un detalle que confunde a mucha gente: <b>no te puedes registrar por tu cuenta</b>. CENEVAL lo dice en su página: el registro es personal y se hace solo a través de la institución. La convocatoria, las fechas, las sedes, el costo y los requisitos los publica tu universidad, no CENEVAL.')
        + p('Entre las universidades cuyo proceso revisamos, lo usan para licenciatura la UANL, la UADY, la UAA, la Universidad Veracruzana, la Universidad de Sonora, la UJAT, la UAdeC, la UACH, la UAN, la UATx, la UAEMéx, la Universidad de Colima, la UMSNH y la UAZ. La BUAP aplica una versión propia, el <b>EXANI-II-EPIU</b>, con una sección extra de habilidades blandas. Otras universidades usan otro examen: la UNAM y el IPN tienen el suyo, y la UAQ y la UG piden el EXCOBA para licenciatura.')
        + nota('Confirma siempre en la convocatoria de tu universidad qué examen te toca: cambia de un año a otro.') },
      { h2: '¿Qué viene en el EXANI-II?', html: p('Esta es la estructura que publica CENEVAL para el EXANI-II:')
        + tabla(['Área', 'Preguntas', '¿Cuenta para tu puntaje global?'], [
          ['Comprensión lectora', '30', 'Sí'],
          ['Redacción indirecta', '30', 'Sí'],
          ['Pensamiento matemático', '30', 'Sí'],
          ['Módulo de conocimientos 1', '24', 'Sí'],
          ['Módulo de conocimientos 2', '24', 'Sí'],
          ['Inglés como lengua extranjera', '30', 'No: es diagnóstico'],
          ['Total', '168', '138 forman el puntaje global'],
        ])
        + p('Además, CENEVAL incluye un 10 % de <b>preguntas piloto</b> y dos de control que <b>no se califican</b>. No sabrás cuáles son, así que tómalas todas en serio.')
        + p('<b>Comprensión lectora</b> trae textos académicos, literarios y de opinión, y te pide identificar información, interpretar y evaluar lo que dice el autor. <b>Redacción indirecta</b> no te pide escribir un texto: te pide elegir la mejor forma de escribir algo (orden de las ideas, gramática, palabras precisas y ortografía). <b>Pensamiento matemático</b> mezcla aritmética, álgebra, funciones, geometría, estadística y probabilidad aplicadas a problemas. <b>Inglés</b> está a nivel B1 del Marco Común Europeo.')
        + p('CENEVAL también aplica un cuestionario de autorreporte sobre habilidades socioemocionales (gusto por la escuela, cooperación, perseverancia, metacognición y compromiso académico). Su página no dice que cuente para el puntaje.') },
      { h2: '¿Qué módulos te tocan?', html: p('Los dos módulos de conocimientos los elige <b>tu universidad</b> según el perfil de tu carrera, no tú. CENEVAL tiene 16 módulos específicos:')
        + p('Administración, Aritmética, Biología, Cálculo diferencial e integral, Ciencias de la salud, Derecho, Economía, Filosofía, Física, Historia, Literatura, Matemáticas financieras, Premedicina, Probabilidad y estadística, Psicología y Química.')
        + p('Y dos <b>módulos generales</b>, Ciencias experimentales y Ciencias sociales, que se aplican siempre juntos y no se combinan con un módulo específico. El de <b>Premedicina</b> es especial: trae 48 preguntas, no se combina con otro módulo y ocupa el lugar de los dos.')
        + p('Ejemplos reales: la UANL publica una tabla con los módulos de cada facultad (por ejemplo, Biología con Ciencias de la salud, o Física con Química, según la carrera), y la BUAP combina un módulo general con uno de tu área. Busca la tabla de tu universidad antes de estudiar: estudiar Historia si te tocan Física y Química es perder semanas.') },
      { h2: '¿Cómo se califica el EXANI-II?', html: p('La regla de CENEVAL es simple: <b>una respuesta correcta vale 1 punto</b> y una incorrecta o sin respuesta vale 0. No hay penalización por equivocarte.')
        + p('Eso tiene una consecuencia práctica muy clara: <b>nunca dejes preguntas en blanco</b>. Con tres opciones, aunque adivines al azar tienes una de tres posibilidades de acertar; en blanco tienes cero. Si puedes descartar una opción, tu probabilidad sube a la mitad.')
        + p('CENEVAL reporta a tu universidad tu <b>puntaje global y el de cada área</b>. No hay "aprobado" ni "reprobado": la universidad decide cómo usa ese resultado, si lo combina con tu promedio de bachillerato u otros criterios, cómo te lo comunica y cuántos lugares abre por carrera.')
        + caja('¿Cuántos puntos necesito?', p('CENEVAL no publica una calificación mínima, y su página no fija una escala de puntaje para todas las universidades. El puntaje de corte depende de tu universidad, de tu carrera y de cuántos aspirantes hubo ese año. Si tu universidad publica resultados o puntajes de años anteriores, úsalos como meta; si no, apunta a tener el mayor número de aciertos posible en tus áreas más débiles.')) },
      { h2: 'Presencial, en línea o desde casa', html: p('CENEVAL aplica el EXANI-II en tres modalidades, y tu universidad decide cuál te toca:')
        + tabla(['Modalidad', 'Dónde', 'Qué cuidar'], [
          ['Presencial impreso', 'En la sede que asigna la universidad', 'Hoja de respuestas de lectura óptica: llena bien cada círculo.'],
          ['En línea', 'En salones con computadora de la institución', 'Llega temprano y lleva tu pase de ingreso e identificación.'],
          ['Desde casa', 'En tu casa u otro lugar aislado y seguro', 'Si se va la luz o el internet y no terminas, CENEVAL no repone el tiempo ni reprograma.'],
        ])
        + p('Para el día del examen presencial, CENEVAL pide tu <b>pase de ingreso</b> y una identificación vigente con fotografía (credencial escolar, INE si eres mayor de edad, pasaporte o tarjeta de residencia), y permite <b>calculadora solo con funciones básicas</b>. Confirma lo que aplica en la guía de aplicación de tu modalidad.') },
      { h2: 'Un plan de 8 semanas para estudiar', html: p('Esto es consejo nuestro. Funciona con unos 60 a 90 minutos diarios, cinco días a la semana; si tienes menos tiempo, junta semanas.')
        + ol([
          ['Semana 1: confirma tus módulos y haz un diagnóstico', 'Busca en tu convocatoria qué dos módulos te tocan. Luego haz un examen completo con cronómetro y anota tus aciertos por área. Ese número es tu punto de partida.'],
          ['Semanas 2 y 3: Pensamiento matemático', 'Es donde más gente pierde puntos. Repasa fracciones, porcentajes, proporciones, ecuaciones de primer grado, sistemas sencillos, áreas y probabilidad básica. Resuelve problemas, no solo teoría.'],
          ['Semana 4: Comprensión lectora y Redacción indirecta', 'Lee un texto de opinión al día y escribe en una línea cuál es la idea principal. Para Redacción, repasa acentuación, concordancia, puntuación y conectores.'],
          ['Semanas 5 y 6: tus dos módulos', 'Usa el temario oficial de cada módulo y marca cada tema en verde, amarillo o rojo. Empieza por los rojos. Son 24 preguntas por módulo: cada tema que dominas se nota.'],
          ['Semana 7: examen completo', 'Otro examen de 168 preguntas de una sentada, con tiempo real. Compara contra tu diagnóstico y revisa cada error.'],
          ['Semana 8: solo errores y descanso', 'Repasa lo que fallaste, practica la modalidad de tu examen (si es desde casa, revisa tu equipo con anticipación) y duerme bien la semana del examen.'],
        ])
        + p('Inglés no suma al puntaje global, así que dedícale tiempo solo cuando ya tengas cubiertas las áreas que sí cuentan, salvo que tu universidad diga que lo usa.') },
      { h2: 'Un ejemplo de Pensamiento matemático', html: ejemplo('Una tienda rebaja 20 % una mochila que costaba 650 pesos. Después del descuento, le cobran 16 % de IVA sobre el precio rebajado. ¿Cuánto pagas?',
          ['520 pesos', '603.20 pesos', '624 pesos'], 1,
          'El 20 % de 650 es 130, así que el precio rebajado es 520. El 16 % de 520 es 83.20, y 520 + 83.20 = 603.20. La opción de 624 sale de sumar 16 % y restar 20 % al precio original como si fueran un solo 4 %: es el error más común.') },
      { h2: 'Errores comunes', html: ul([
        '<b>Estudiar módulos que no te tocan.</b> Revisa primero la tabla de tu universidad y tu carrera.',
        '<b>Dejar preguntas en blanco.</b> No se resta por error: una en blanco es un punto que regalas.',
        '<b>Practicar sin reloj.</b> Son 168 preguntas en máximo 4.5 horas; si nunca hiciste un examen completo, el cansancio te gana al final.',
        '<b>Confiar en exámenes "filtrados".</b> CENEVAL arma versiones distintas y mete preguntas piloto; lo que sirve es dominar los temas.',
        '<b>Descuidar Redacción indirecta.</b> Parece fácil, pero son 30 preguntas que cuentan igual que las de matemáticas.',
      ]) },
      { h2: 'Materiales oficiales gratis', html: p(`CENEVAL publica en su página del EXANI-II la guía para el sustentante, las guías de aplicación de cada modalidad y los temarios de cada área y módulo, además de una ${ext('https://guias.ceneval.edu.mx/exani-ii/', 'guía interactiva')} con preguntas de muestra. Úsalos como base: el temario te dice qué estudiar y la guía, cómo se ven las preguntas.`)
        + p(`Si te interesa cómo se compara con otros exámenes, revisa también ${a(g('simulador-paa', 'que-es-la-paa'), 'qué es la PAA')} y ${a(g('simulador-excoba', 'excoba-guia-y-temario'), 'la guía del EXCOBA')}.`) },
    ],
    faq: [
      { p: '¿Cuántas preguntas tiene el EXANI-II?', r: 'Según CENEVAL, 168: Comprensión lectora 30, Redacción indirecta 30, Pensamiento matemático 30, dos módulos de conocimientos de 24 cada uno e Inglés 30. El puntaje global sale de 138; Inglés es diagnóstico.' },
      { p: '¿Cuánto dura el EXANI-II?', r: 'Una sola sesión de máximo cuatro horas y media, según CENEVAL.' },
      { p: '¿En el EXANI-II se restan puntos por error?', r: 'No. Una respuesta correcta vale 1 punto y una incorrecta o sin respuesta vale 0, así que conviene contestar todas.' },
      { p: '¿Cuántos puntos necesito en el EXANI-II?', r: 'CENEVAL no tiene calificación aprobatoria: entrega tu puntaje a la universidad y ella decide a quién admite. El puntaje de corte cambia por universidad, carrera y año.' },
      { p: '¿Puedo presentar el EXANI-II por mi cuenta?', r: 'No. CENEVAL indica que el registro se hace solo a través de la institución a la que quieres entrar, que publica la convocatoria, las fechas y el costo.' },
    ],
    fuentes: [F.cenevalExani2, F.cenevalExani2Guia, F.cenevalCasa, F.uanlTipos, F.buapConv],
    relacionadas: [g('simulador-excoba', 'excoba-guia-y-temario'), g('simulador-paa', 'que-es-la-paa'), g('simulador-unam', 'como-estudiar-para-el-examen-unam')],
  },

  // ===================== EXCOBA =====================
  {
    sim: 'simulador-excoba', slug: 'excoba-guia-y-temario', busqueda: 'excoba guía / excoba temario / excoba UAQ / excoba UG',
    actualizado: '2026-12-20', actualizadoTxt: 'diciembre de 2026',
    titulo: 'Guía EXCOBA 2027 (UAQ y UG): temario y cómo estudiar | Vorka',
    descripcion: 'EXCOBA de la UAQ y la UG: 180 preguntas de primaria a bachillerato, asignaturas por carrera, calificación por partes y plan de estudio.',
    h1: 'Guía del EXCOBA: temario, tipos de pregunta y cómo estudiar',
    lead: 'El EXCOBA es el examen de licenciatura de la Universidad Autónoma de Querétaro y de la Universidad de Guanajuato. Es distinto a casi todos los exámenes de admisión: evalúa desde primaria hasta bachillerato y muchas preguntas no son de opción múltiple. Aquí está cómo viene, según los instructivos oficiales, y cómo prepararte.',
    secciones: [
      { h2: 'Lo esencial', html: caja('En corto', ul([
        '<b>180 preguntas</b> en tres bloques: primaria (40), secundaria (80) y tres asignaturas de bachillerato (60).',
        'Las tres asignaturas de bachillerato <b>dependen de tu carrera</b>: cada universidad publica su tabla.',
        'Hay preguntas de <b>respuesta semiconstruida</b>: arrastrar elementos, elegir varios y escribir números o expresiones.',
        'Las preguntas de varias respuestas se califican <b>por partes</b>, y la UG indica que <b>no se restan puntos</b> por error.',
        'El examen trae <b>calculadora y formulario integrados</b>, y hay un <b>demo oficial</b> para conocer la plataforma.',
      ])) },
      { h2: '¿Qué es el EXCOBA y quién lo pide?', html: p('EXCOBA significa <b>Examen de Competencias Básicas</b>. Sus instructivos los elabora Métrica Educativa, A.C. Para entrar a licenciatura lo piden la <b>Universidad Autónoma de Querétaro (UAQ)</b> y la <b>Universidad de Guanajuato (UG)</b>; cada una publica su propio instructivo con temario y su tabla de asignaturas por carrera.')
        + p('En la UG, el examen se presenta en persona y en computadora, y algunos programas aplican además otros instrumentos que aparecen en la ficha técnica de cada carrera. Revisa la ficha de la tuya: a veces hay entrevistas, cursos o pruebas adicionales que cuentan para tu selección.')
        + p(`Si tu universidad pide otro examen, por ejemplo el EXANI-II de CENEVAL, revisa ${a(g('simulador-exani-ii', 'como-estudiar-para-el-exani-ii'), 'la guía del EXANI-II')}.`) },
      { h2: '¿Qué viene en el EXCOBA?', html: p('Los instructivos de la UAQ y de la UG traen la misma estructura de 180 preguntas:')
        + tabla(['Bloque', 'Asignaturas', 'Preguntas'], [
          ['Primaria', 'Español y Matemáticas', '20 + 20 = 40'],
          ['Secundaria', 'Español, Matemáticas, Ciencias naturales y Ciencias sociales', '20 cada una = 80'],
          ['Bachillerato', 'Las tres asignaturas más importantes para tu carrera', '20 cada una = 60'],
          ['Total', '', '180'],
        ])
        + p('En la UG hay una excepción: la Licenciatura en Economía tiene 170 preguntas, porque su primera asignatura de bachillerato trae 10. El instructivo no dice qué asignaturas lleva Economía; si vas a esa carrera, pregúntalo directamente a la UG.')
        + p('Que venga primaria no significa que sea fácil. Son 40 preguntas que muchos aspirantes contestan con prisa y pierden por descuido: fracciones, porcentajes, lectura de gráficas y ortografía. Son puntos que cualquiera puede asegurar con un repaso corto.') },
      { h2: 'Las asignaturas de bachillerato según tu carrera', html: p('Las asignaturas de bachillerato posibles son Lenguaje, Humanidades, Ciencias sociales, Matemáticas para la estadística, Matemáticas para el cálculo, Física, Química y Biología; la UG agrega una novena, <b>Ciencias económico-administrativas</b>. Algunos ejemplos de las tablas oficiales:')
        + tabla(['Carrera (ejemplos)', 'UAQ', 'UG'], [
          ['Medicina', 'Matemáticas para estadística, Biología y Química (Medicina General)', 'Física, Biología y Química (Médico Cirujano)'],
          ['Ingeniería Civil', 'Matemáticas para cálculo, Física y Lenguaje', 'Matemáticas para el cálculo, Física y Química'],
          ['Arquitectura', 'Matemáticas para cálculo, Física y Lenguaje', 'Matemáticas para el cálculo, Ciencias sociales y Lenguaje'],
          ['Administración y Contaduría', 'Matemáticas para estadística, Lenguaje y Humanidades', 'Matemáticas para la estadística, Ciencias sociales y Ciencias económico-administrativas'],
          ['Psicología', 'Consulta el Anexo I de tu convocatoria', 'Matemáticas para la estadística, Biología y Lenguaje'],
        ])
        + p('Fíjate en que la misma carrera puede pedir asignaturas distintas en cada universidad. Por eso el primer paso es buscar tu carrera en la tabla del instructivo de tu universidad y anotar tus tres asignaturas.') },
      { h2: 'Cómo son las preguntas', html: p('El EXCOBA usa preguntas de opción múltiple y de <b>respuesta semiconstruida</b>, que no se parecen a las de otros exámenes. Según los instructivos, hay tres tipos:')
        + ul([
          '<b>Arrastre de elementos:</b> clasificar cosas en grupos o ubicarlas en una imagen o una tabla.',
          '<b>Selección de elementos:</b> elegir varias respuestas correctas de una lista.',
          '<b>Escritura numérica o algebraica:</b> escribir tú el número o la expresión, sin opciones que te ayuden a adivinar.',
        ])
        + p('Las preguntas con una sola respuesta valen 1 o 0. Las de varias respuestas se califican <b>por partes</b>: el instructivo pone el ejemplo de clasificar cuatro elementos, donde cada uno bien puesto vale 0.25 de punto. Es decir, aunque no tengas todo, lo que aciertes cuenta. La guía de la UG agrega que <b>no se restan puntos por respuestas erróneas</b>.')
        + p('El examen tiene calculadora y formulario integrados, y te deja marcar preguntas para regresar a ellas. Conocer esas herramientas antes del examen te ahorra tiempo.') },
      { h2: 'Qué repasar de primaria y secundaria', html: p('Los temarios de la UAQ y de la UG son idénticos en primaria, secundaria y las ocho asignaturas comunes de bachillerato. Estos son los temas que conviene asegurar primero, porque aparecen en muchas preguntas y se repasan rápido (la selección es nuestra; el temario completo está en tu instructivo):')
        + tabla(['Asignatura', 'Temas que más rinden'], [
          ['Español', 'Idea principal de un texto, sinónimos y antónimos, ortografía y acentuación, signos de puntuación, tipos de texto.'],
          ['Matemáticas', 'Fracciones y decimales, porcentajes, proporciones y regla de tres, ecuaciones de primer grado, áreas, perímetros y volúmenes, lectura de gráficas.'],
          ['Ciencias naturales', 'Célula y sistemas del cuerpo, ecosistemas, estados de la materia, mezclas, fuerza y movimiento, energía.'],
          ['Ciencias sociales', 'Historia de México en sus grandes etapas, geografía de México y del mundo, derechos y forma de gobierno.'],
        ])
        + p('Un consejo práctico: en primaria y secundaria la dificultad está en no cometer errores tontos. Lee cada pregunta completa, revisa unidades y, en las de escribir la respuesta, comprueba tu resultado antes de pasar a la siguiente.') },
      { h2: 'UAQ y UG: lo mismo y lo distinto', html: tabla(['', 'UAQ', 'UG'], [
          ['Estructura', '180 preguntas', '180 preguntas (170 en Economía)'],
          ['Asignaturas de bachillerato', 'Ocho', 'Nueve: agrega Ciencias económico-administrativas'],
          ['Tiempo', 'El instructivo sugiere en promedio un minuto por pregunta', 'El instructivo no da un tiempo'],
          ['Respuestas erróneas', 'El instructivo explica la calificación parcial', 'No se restan puntos por error'],
          ['Otros instrumentos', 'Revisa tu convocatoria', 'Algunos programas los piden en su ficha técnica'],
          ['Demo', 'Disponible', 'Obligatorio antes del examen'],
        ]) },
      { h2: '¿Cuánto tiempo dura?', html: p('Aquí hay que ser precisos: <b>ninguno de los dos instructivos da un tiempo total oficial</b>. El de la UAQ dice que, en promedio, tienes alrededor de un minuto por pregunta, y sugiere saltar las que te tomen mucho tiempo para regresar después. El de la UG no trae esa frase.')
        + p('Como referencia para practicar, 180 preguntas a un minuto son tres horas. Confirma el tiempo real en tu pase de examen o con tu universidad.') },
      { h2: 'El demo oficial: hazlo sí o sí', html: p('Las dos universidades ofrecen un <b>demo del EXCOBA</b> con 45 preguntas (30 de primaria y secundaria y 15 de la especialidad). La guía del aspirante de la UG dice que es <b>obligatorio</b> hacerlo antes del examen. El demo no es el temario completo: sirve para que conozcas la plataforma, el arrastre, la calculadora y el formulario. Hazlo con calma una semana antes, no la noche anterior.') },
      { h2: 'Un plan de 8 semanas', html: p('Esto es consejo nuestro, pensado para unos 60 a 90 minutos diarios:')
        + ol([
          ['Semana 1: tus asignaturas y un diagnóstico', 'Busca tu carrera en la tabla de tu universidad y anota tus tres asignaturas de bachillerato. Haz un examen de práctica y cuenta tus aciertos por bloque.'],
          ['Semana 2: primaria y secundaria de Matemáticas', 'Fracciones, porcentajes, proporciones, ecuaciones y geometría básica. Practica escribiendo el resultado sin opciones, como en las preguntas de escritura numérica.'],
          ['Semana 3: Español, Ciencias naturales y Ciencias sociales de secundaria', 'Lectura, ortografía y gramática; y repaso de biología, química, física, historia y geografía de secundaria con el temario del instructivo.'],
          ['Semanas 4 a 6: tus tres asignaturas de bachillerato', 'Una por semana, con el temario oficial. Son 60 preguntas: es el bloque que más pesa de tu carrera.'],
          ['Semana 7: el demo y un examen completo', 'Haz el demo oficial para conocer la plataforma y, otro día, un examen completo de 180 preguntas con reloj.'],
          ['Semana 8: errores y descanso', 'Repasa solo lo que fallaste y revisa tu pase de examen, tu sede y tus documentos.'],
        ]) },
      { h2: 'Un ejemplo de respuesta numérica', html: p('Este ejemplo lo hicimos nosotros; no es un reactivo del examen. En el EXCOBA, una pregunta así se contesta escribiendo el número:')
        + caja('Pregunta', p('Un tanque de 1,200 litros está lleno al 35 %. ¿Cuántos litros faltan para llenarlo? Escribe solo el número.'))
        + p('<b>Respuesta: 780.</b> Lleva 1,200 × 0.35 = 420 litros, así que faltan 1,200 − 420 = 780. Sin opciones no puedes comprobar contra la lista, por eso conviene verificar: 420 + 780 = 1,200.') },
      { h2: 'Errores comunes', html: ul([
        '<b>Estudiar asignaturas que no te tocan.</b> Revisa tu carrera en la tabla oficial antes de empezar.',
        '<b>Subestimar primaria y secundaria.</b> Son 120 de 180 preguntas.',
        '<b>Dejar en blanco las preguntas de varias respuestas.</b> Valen por partes: lo que aciertes suma.',
        '<b>No conocer la plataforma.</b> Haz el demo: arrastrar y escribir respuestas cuesta más tiempo si es la primera vez.',
        '<b>Olvidar los otros instrumentos.</b> En la UG, algunos programas piden algo más en su ficha técnica.',
      ]) },
    ],
    faq: [
      { p: '¿Cuántas preguntas tiene el EXCOBA?', r: '180, según los instructivos de la UAQ y la UG: 40 de primaria, 80 de secundaria y 60 de tres asignaturas de bachillerato. En la UG, la Licenciatura en Economía tiene 170.' },
      { p: '¿Cuánto dura el EXCOBA?', r: 'Los instructivos no publican un tiempo total. El de la UAQ dice que en promedio tienes un minuto por pregunta; confirma el tiempo en tu pase de examen.' },
      { p: '¿El EXCOBA resta puntos por error?', r: 'La guía de la UG dice que no se restan puntos por respuestas erróneas. Las preguntas de varias respuestas se califican por partes.' },
      { p: '¿Qué asignaturas de bachillerato me tocan?', r: 'Las tres más importantes para tu carrera, según la tabla del instructivo de tu universidad. La misma carrera puede pedir asignaturas distintas en la UAQ y en la UG.' },
      { p: '¿Se puede usar calculadora en el EXCOBA?', r: 'El examen trae calculadora y formulario integrados en la plataforma; los instructivos sugieren conocerlos en el demo oficial.' },
    ],
    fuentes: [F.uaqExcoba, F.ugExcoba, F.ugConvLic, F.ugGuiaLic],
    relacionadas: [g('simulador-exani-ii', 'como-estudiar-para-el-exani-ii'), g('simulador-prepa-ug', 'examen-admision-prepa-ug'), g('simulador-paa', 'como-prepararte-para-la-paa')],
  },

  // ===================== PIENSE II (prepa UdeG) =====================
  {
    sim: 'simulador-piense-ii', slug: 'examen-prepa-udg-piense-ii', busqueda: 'examen prepa UdeG 2027 / guía examen prepa UdeG / PIENSE II UdeG',
    actualizado: '2026-12-20', actualizadoTxt: 'diciembre de 2026',
    titulo: 'Examen prepa UdeG 2027: el PIENSE II y cómo prepararte | Vorka',
    descripcion: 'Prepa UdeG: el PIENSE II vale 50 % y tu promedio de secundaria el otro 50 %. Qué viene, trámite paso a paso, fechas y plan de estudio.',
    h1: 'Examen para la prepa de la UdeG: cómo es el PIENSE II y cómo prepararte',
    lead: 'Para entrar a las preparatorias de la Universidad de Guadalajara presentas la prueba PIENSE II, una sola vez al año, y tu resultado pesa lo mismo que tu promedio de secundaria. Aquí está cómo se calcula tu puntaje, qué viene en el examen, el trámite paso a paso y un plan para prepararte.',
    secciones: [
      { h2: 'Lo esencial', html: caja('En corto', ul([
        'El examen de admisión a la prepa de la UdeG es la <b>Prueba PIENSE II</b> del College Board, presencial, en los planteles.',
        'Tu puntaje de admisión es <b>50 % el examen y 50 % tu promedio del certificado de secundaria</b>.',
        'Hay <b>un solo examen al año</b>: el de 2026 sirvió para los calendarios 2026-B y 2027-A.',
        'En 2026 lo presentaron <b>37,642 aspirantes</b> y el proceso de selección costó <b>1,003 pesos</b>.',
        'La UdeG <b>no publica un puntaje mínimo</b> ni cómo convierte los aciertos en puntos.',
      ])) },
      { h2: '¿Cómo se calcula tu puntaje de admisión?', html: p('El Sistema de Educación Media Superior (SEMS) de la UdeG lo explica en sus requisitos: la aplicación de la Prueba PIENSE II vale el <b>50 % del puntaje de admisión</b>, y el promedio del certificado de secundaria, el <b>50 % restante</b>. Con ese puntaje se ordena a los aspirantes y se asignan los lugares de cada prepa.')
        + p('Lo que la UdeG <b>no publica</b> es cómo pasa tus aciertos y tu promedio a una misma escala, ni un mínimo para entrar. Desconfía de cualquier página que te dé "el puntaje exacto que necesitas": no hay un dato oficial para eso, y cambia según la prepa que elijas y cuántos aspirantes hubo.')
        + caja('Qué significa para ti', p('Tu promedio ya cuenta la mitad. Si estás en tercero de secundaria, todavía puedes subirlo un poco con tus últimas calificaciones. Y como el examen es la otra mitad, cada acierto extra te acerca más que cualquier otra cosa que hagas en los próximos meses.')) },
      { h2: '¿Qué viene en el PIENSE II?', html: p('La guía de estudio del College Board describe la prueba PIENSE II con cuatro pruebas de opción múltiple:')
        + tabla(['Prueba', 'Ejercicios', 'Opciones por pregunta', 'Qué mide'], [
          ['Habilidad cognoscitiva', '42', '4', 'Razonamiento: no depende de lo que viste en la escuela.'],
          ['Español', '37', '5', 'Ortografía, acentuación, verbos y concordancia, comprensión de lectura y redacción.'],
          ['Matemáticas', '35', '5', 'Números y operaciones, álgebra, geometría y medición, estadística y probabilidad.'],
          ['Inglés', '40', '4', 'Vocabulario, gramática y lectura.'],
          ['Total', '154', '', 'En 2 horas 35 minutos.'],
        ])
        + p(`La UdeG publica su propia ${ext('https://escolar.udg.mx/guia-de-estudios-piense-ii-bachillerato-y-carreras-tecnicas', 'guía de estudios Piense II')} para bachillerato y carreras técnicas. Revisa en ella las secciones de tu examen: es la referencia que manda para la UdeG.`) },
      { h2: 'La Habilidad cognoscitiva, la parte que más sorprende', html: p('Es la prueba que menos se parece a la escuela. La guía del College Board la divide en ocho tipos de ejercicio:')
        + ul([
          '<b>Transformaciones lógicas:</b> figuras que cambian según una regla.',
          '<b>Metáforas:</b> entender qué quiere decir una frase en sentido figurado.',
          '<b>Analogías:</b> encontrar la misma relación entre dos pares de palabras.',
          '<b>Secuencias:</b> qué sigue en una serie de números o figuras.',
          '<b>Matrices:</b> qué falta en una tabla de figuras.',
          '<b>Diagramas:</b> qué dibujo representa la relación entre grupos.',
          '<b>Razonamiento condicional:</b> qué se puede concluir de un "si pasa esto, entonces...".',
          '<b>Razonamiento práctico:</b> resolver un problema de la vida diaria.',
        ])
        + p('Esto es consejo nuestro: aquí ayuda mucho conocer cada tipo antes del examen. Quien ve una matriz o un diagrama por primera vez el día de la prueba pierde minutos entendiendo qué le piden.') },
      { h2: 'Un ejemplo de analogía', html: ejemplo('Libro es a biblioteca como cuadro es a...', ['pintor', 'museo', 'marco', 'color'], 1,
          'Una biblioteca es el lugar donde se guardan y exhiben libros; el lugar equivalente para los cuadros es el museo. Pintor, marco y color tienen relación con un cuadro, pero no es la misma relación.') },
      { h2: 'El trámite paso a paso', html: p('Según la página de requisitos del SEMS, el proceso va así:')
        + ol([
          ['Registro en línea', 'Consulta el calendario de trámites y registra tu aspiración en escolar.udg.mx. Ahí creas tu contraseña.'],
          ['Pago', 'Imprime la ficha de depósito y paga en el banco. En 2026, el arancel del proceso de selección de preparatoria fue de 1,003 pesos.'],
          ['Comprobante y cita', 'Dos días hábiles después del pago, consulta tu comprobante y tu cita para entregar la solicitud.'],
          ['Entrega de solicitud', 'Acude a tu cita con identificación oficial con foto y firma. Es tu única oportunidad para recibir la solicitud y la cita del examen.'],
          ['Examen', 'Presenta la prueba con tu solicitud de ingreso. El resultado solo vale para ese ciclo de concurso.'],
          ['Documentos', 'Entrega acta de nacimiento y certificado de secundaria originales en el periodo del calendario.'],
        ])
        + nota('Ojo con los documentos: el SEMS solo recibe originales, sin raspaduras ni enmendaduras, y tu nombre debe coincidir exactamente con el de tu acta de nacimiento. Si hay una diferencia, hay que corregirla antes.') },
      { h2: 'PIENSE II en la UdeG y en PrepaTec', html: p('La prueba es la misma del College Board, pero cada escuela la usa a su manera. Esta comparación te ayuda si dudas entre las dos o si encuentras información de una y la aplicas a la otra:')
        + tabla(['', 'Prepa de la UdeG', 'PrepaTec'], [
          ['Cómo cuenta', '50 % del puntaje de admisión, junto con tu promedio de secundaria.', 'Es la prueba de admisión; el Tec la usa también para sus becas.'],
          ['Puntaje público', 'No publica mínimo ni conversión.', 'Publica puntajes para becas: al menos 134 para la Beca al Talento Académico y 107 para la socioeconómica.'],
          ['Cuántas veces', 'Una aplicación al año.', 'Según su calendario de admisión.'],
        ])
        + p('Por eso no conviene usar los 134 puntos del Tec como meta para la UdeG: son reglas distintas para cosas distintas.') },
      { h2: 'El día del examen', html: ul([
        '<b>Lleva tu solicitud de ingreso</b>: el SEMS indica que presentas el examen con ella.',
        '<b>Llega con tiempo</b> a tu plantel; revisa la ruta un día antes.',
        '<b>Administra el reloj:</b> si un ejercicio te atora, márcalo y sigue. Al final regresas.',
        '<b>Lee las instrucciones de cada prueba.</b> Cambia el número de opciones: cuatro en Habilidad cognoscitiva e Inglés, cinco en Español y Matemáticas.',
        '<b>Duerme y desayuna bien.</b> Son más de dos horas y media de concentración.',
      ]) },
      { h2: 'Fechas: lo que se sabe para 2027', html: p('En 2026, el registro fue del 1 al 28 de febrero, el examen el 30 de mayo y el 6 de junio, y el dictamen salió el 10 de agosto, según el calendario de trámites 2026-B.')
        + p('Al 20 de diciembre de 2026, la UdeG no ha publicado el calendario de 2027 para preparatoria. Si se repite el patrón de 2026, el registro sería a principios de año, pero <b>es una suposición</b>: revisa escolar.udg.mx desde enero y no dejes el registro para el último día.') },
      { h2: 'Un plan de 10 semanas', html: p('Esto es consejo nuestro; empieza con el tiempo que tengas, pero empieza:')
        + ol([
          ['Semana 1: diagnóstico', 'Haz un examen de práctica completo con reloj y anota tus aciertos por prueba.'],
          ['Semanas 2 y 3: Habilidad cognoscitiva', 'Un tipo de ejercicio por día: aprende la regla, haz diez y revisa los que fallaste.'],
          ['Semanas 4 y 5: Matemáticas', 'Fracciones, porcentajes, ecuaciones, áreas y perímetros, y lectura de gráficas. Practica sin calculadora.'],
          ['Semana 6: Español', 'Acentuación, concordancia y un texto corto al día con su idea principal.'],
          ['Semana 7: Inglés', 'Vocabulario de uso diario, tiempos verbales básicos y lecturas cortas.'],
          ['Semana 8: tus errores', 'Vuelve a los temas que más fallaste en el diagnóstico.'],
          ['Semana 9: examen completo', 'Otro examen de 154 ejercicios en 2 horas 35 minutos, de una sentada.'],
          ['Semana 10: repaso y descanso', 'Solo errores, revisa tu cita, tu sede y tus documentos, y duerme bien.'],
        ]) },
      { h2: 'Para mamá, papá o quien acompaña', html: ul([
        '<b>Apunten las fechas del calendario en cuanto salgan.</b> Perder la cita de entrega de solicitud significa no presentar ese año.',
        '<b>Revisen los documentos con tiempo.</b> Un nombre distinto entre el acta y el certificado puede detener el trámite.',
        '<b>El promedio también cuenta.</b> Acompañar las últimas calificaciones de secundaria es parte de la preparación.',
        '<b>Poco y diario rinde más.</b> 40 minutos al día valen más que un sábado entero.',
      ]) },
      { h2: 'Errores comunes', html: ul([
        '<b>Estudiar solo temas de la escuela.</b> La Habilidad cognoscitiva es un tercio del examen y no se parece a ninguna materia.',
        '<b>Practicar sin reloj.</b> Son 154 ejercicios en poco más de dos horas y media.',
        '<b>Creer que hay un mínimo oficial.</b> La UdeG no lo publica; tu lugar depende de tu puntaje frente al de los demás.',
        '<b>Dejar el registro para el final.</b> Cada paso tiene su fecha y algunos son tu única oportunidad.',
      ])
        + p(`Para licenciatura, la UdeG usa otro examen, la PAA. Si ya piensas en eso, revisa ${a(g('simulador-paa', 'que-es-la-paa'), 'qué es la PAA')}.`) },
    ],
    faq: [
      { p: '¿Qué examen piden para la prepa de la UdeG?', r: 'La Prueba PIENSE II del College Board, que se presenta en persona en los planteles. Vale el 50 % de tu puntaje de admisión.' },
      { p: '¿Cuántos aciertos necesito para entrar a la prepa de la UdeG?', r: 'La UdeG no publica un mínimo ni cómo convierte los aciertos en puntos. Tu puntaje es 50 % examen y 50 % promedio de secundaria, y los lugares se asignan según ese puntaje y la demanda de cada prepa.' },
      { p: '¿Cuántas veces al año hay examen para la prepa de la UdeG?', r: 'Una. El examen de 2026 sirvió para entrar en los calendarios 2026-B y 2027-A.' },
      { p: '¿Cuánto cuesta el examen de la prepa de la UdeG?', r: 'En 2026, el arancel del proceso de selección de preparatoria fue de 1,003 pesos. Confirma el monto de 2027 en los aranceles de la UdeG.' },
      { p: '¿Cuándo es el examen de la prepa de la UdeG 2027?', r: 'Al 20 de diciembre de 2026 no se había publicado el calendario. En 2026 el registro fue en febrero y el examen el 30 de mayo y el 6 de junio.' },
    ],
    fuentes: [F.semsReq, F.semsAspirantes, F.udgCalendario, F.udgGuiaPiense, F.udgAranceles, F.cbPiense, F.tecBecas],
    relacionadas: [g('simulador-ecoems', 'como-prepararte-para-el-examen-ecoems'), g('simulador-prepa-ug', 'examen-admision-prepa-ug'), g('simulador-paa', 'que-es-la-paa')],
  },
];

// ---------- consultas ----------
export const guiasDe = sim => GUIAS.filter(x => x.sim === sim);
export const guia = (sim, slug) => GUIAS.find(x => x.sim === sim && x.slug === slug) || null;
export const simDeClave = clave => Object.keys(SIMS).find(k => SIMS[k].clave === clave) || null;
export const rutaGuia = x => g(x.sim, x.slug);
export const rutaIndice = sim => `/learn/${SIMS[sim].clave}/`;
export { RUTA_LEARN };
// URL viejas (antes de Vorka Learn), para las redirecciones y las pruebas
export const rutaViejaGuia = x => `/${x.sim}/guias/${x.slug}/`;
export const rutaViejaIndice = sim => `/${sim}/guias/`;
const examenes = () => Object.keys(SIMS).filter(s => guiasDe(s).length);
// Todas las URL para el sitemap de Learn: portada, índices por examen, guías, Finanzas personales y «Acerca de Vorka Learn»
// Secciones de tema hechas con src/learn/tema.js (crearTema): clave → T (rutas, página de cada artículo, URL del sitemap)
const TEMAS_T = () => ({ camino: TEMA_CAMINO, negocio: TEMA_NEGOCIO, apps: TEMA_APPS, web: TEMA_WEB, fiestas: TEMA_FIESTAS });
export const urlsGuias = () => [RUTA_LEARN, ...examenes().map(rutaIndice), ...GUIAS.map(rutaGuia), RUTA_FINANZAS, ...ARTICULOS_FINANZAS.map(rutaArticuloFinanzas),
  ...Object.values(TEMAS_T()).flatMap(T => T.urls()), '/learn/acerca/', ...urlsHerramientas()];
export const tituloGuia = x => conMarca(x.titulo.replace(/\s*\|\s*Vorka( México)?$/, ''));
export const tituloIndice = sim => conMarca(SIMS[sim].indice.titulo);

// Cómo se ven las páginas (portada, índices, guía y su JSON-LD) vive en src/learn/; aquí solo los datos y las rutas.
export { paginaGuia, paginaIndiceExamen, paginaLearnPortada };
// Tarjeta de la sección «Guías para prepararte» de la página de venta (estilos propios en CSS_VENTA)
const tarjeta = (href, t, d) => `<a class="gu-card" href="${href}"><h3>${esc(t)}</h3><p>${esc(d)}</p></a>`;

// Portada de Vorka Learn (/learn/): sus textos (la página la arma src/learn/paginas.js con todas las secciones)
export const LEARN_PORTADA = {
  titulo: 'Vorka Learn: guías de admisión, dinero y negocio',
  descripcion: 'Guías con fuentes oficiales: exámenes de admisión, becas y cómo elegir carrera, finanzas personales y consejos para tu negocio pequeño.',
  h1: 'Guías para tu examen, tu dinero y tu negocio',
  corta: 'Guías claras con fuentes oficiales para tu examen de admisión, tu beca, tu dinero, tu negocio y tu app.',
  lead: 'Vorka Learn reúne lo que conviene saber antes de presentar tu examen (qué viene, cómo se califica y cómo estudiar), cómo elegir carrera y pedir una beca, guías claras de finanzas personales y de negocio pequeño, y cómo crear y vender tu propia app. Cada dato sale de la institución que lo publica, y lo citamos al final de cada guía.',
};
// Fecha (lastmod) de cada URL del sitemap: la más nueva entre su primer commit (FECHAS_LEARN, lo regenera solo cada npm test;
// ver scripts/fechas-learn.mjs) y el `actualizado` que trae la guía en el catálogo; un índice toma la más nueva de lo que
// cuelga de él. Así una guía que se engorda y cambia su `actualizado` sale fresca sin tocar el archivo generado.
export function fechasSitemap() {
  const urls = urlsGuias(), f = { ...FECHAS_LEARN };
  for (const a of articulosLearn()) {
    const act = a.x.actualizado;
    if (/^\d{4}-\d{2}-\d{2}$/.test(act || '') && (!f[a.ruta] || act > f[a.ruta])) f[a.ruta] = act;
  }
  for (const r of urls) {
    const hijos = urls.filter(x => x !== r && x.startsWith(r)).map(x => f[x]).filter(Boolean);
    if (hijos.length) f[r] = [f[r], ...hijos].filter(Boolean).sort().pop();
  }
  return f;
}
// Sitemap propio de Learn (vorka.mx/learn/sitemap.xml, declarado en el robots.txt de la raíz)
export function sitemapLearn() {
  // + el Club Negocio Lleno (src/club.js), que no es guía pero vive en /learn/
  const urls = [...urlsGuias(), '/learn/club/'].map(r => `<url><loc>${SITIO}${r}</loc><lastmod>${fechasSitemap()[r] || ACTUALIZADO}</lastmod></url>`);
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  ${urls.join('\n  ')}\n</urlset>\n`,
    { headers: { 'content-type': 'application/xml; charset=utf-8', 'cache-control': 'public, max-age=3600' } });
}

// Sección «Guías para prepararte» de la página de venta de cada simulador ('' si no tiene guías): liga a Vorka Learn
const CSS_VENTA = `<style>
.gu-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,260px),1fr));gap:14px;margin-top:22px}
.gu-card{display:block;background:var(--card);border:1px solid var(--line);border-radius:var(--r);padding:22px;box-shadow:var(--sombra);color:inherit;text-decoration:none;transition:border-color var(--t-rapido)}
.gu-card:hover{border-color:var(--line-2)}.gu-card h3{font-size:17.5px;letter-spacing:-.02em;margin-bottom:6px}.gu-card p{color:var(--fg-2);font-size:15px}
</style>`;
export function seccionGuias(sim) {
  const lista = guiasDe(sim);
  if (!lista.length) return '';
  return `${CSS_VENTA}<section class="t-sec" id="guias"><div class="marco">
  <div class="cab par"><div><span class="etiqueta">Vorka Learn</span><h2 class="h2" style="margin-top:14px">Guías para prepararte</h2></div>
  <p class="lead">Qué viene en el examen, cómo se califica y cómo estudiar, con las fuentes oficiales. <a href="${rutaIndice(sim)}">Ver todas las guías</a></p></div>
  <div class="gu-grid">${lista.map(x => tarjeta(rutaGuia(x), x.h1, x.descripcion)).join('')}</div>
</div></section>`;
}

// Tarjeta de compra del simulador dentro de sus guías, con el precio real de D1. Si no hay precio, la guía sale sin tarjeta.
async function compraGuia(env, sim) {
  const { tarjeta } = await compraSimulador(env, { app: sim, nombre: SIMS[sim].titulo, para: 'para practicar antes del examen' }).catch(() => ({ tarjeta: '' }));
  return tarjeta ? `${CSS_COMPRA}${tarjeta}` : '';
}
// Rutas de Learn y redirecciones de las URL viejas. 301 directo a la URL final (sin cadenas de redirección).
//   /learn/  /learn/<examen>/  /learn/<examen>/<guía>/  /learn/<tema>/  /learn/<tema>/<artículo>/  /learn/sitemap.xml
//   (temas: finanzas, camino, negocio, apps)
//   (sin barra final → con barra)
//   /<simulador>/guias/ y /<simulador>/guias/<guía>/ (con o sin barra) → su página en /learn/
export function rutasLearn(req, env, url) {
  if (req.method !== 'GET' && req.method !== 'HEAD') return null;
  const ir = destino => new Response(null, { status: 301, headers: { location: `${url.origin}${destino}${url.search}` } });
  const v = url.pathname.match(/^\/(simulador-[a-z-]+)\/guias(?:\/([a-z0-9-]{2,80}))?\/?$/);
  if (v && SIMS[v[1]]) {
    if (!v[2]) return guiasDe(v[1]).length ? ir(rutaIndice(v[1])) : null;
    const x = guia(v[1], v[2]);
    return x ? ir(rutaGuia(x)) : null;
  }
  if (url.pathname === '/learn/sitemap.xml') return sitemapLearn();
  const m = url.pathname.match(/^\/learn(?:\/([a-z0-9-]{2,30})(?:\/([a-z0-9-]{2,80}))?)?(\/?)$/);
  if (!m) return null;
  const anuncios = configAnuncios(env);
  let r;
  if (!m[1]) r = paginaLearnPortada(anuncios);
  else if (m[1] === FINANZAS.clave) r = m[2] ? paginaArticuloFinanzas(m[2], anuncios) : paginaIndiceSeccion(FINANZAS.clave, anuncios);
  else if (Object.hasOwn(TEMAS_T(), m[1])) r = m[2] ? TEMAS_T()[m[1]].pagina(m[2], anuncios) : paginaIndiceSeccion(m[1], anuncios);
  else {
    const sim = simDeClave(m[1]);
    if (!sim) return null;
    if (m[2] && m[3] && guia(sim, m[2])) return compraGuia(env, sim).then(compra => paginaGuia(sim, m[2], anuncios, compra));
    r = m[2] ? paginaGuia(sim, m[2], anuncios) : paginaIndiceExamen(sim, anuncios);
  }
  if (!r) return null;
  return m[3] ? r : ir(`/learn/${m[1] ? `${m[1]}/` : ''}${m[2] ? `${m[2]}/` : ''}`);
}

// El texto de una guía sin etiquetas (pruebas, búsqueda y minutos de lectura)
export const textoDeGuia = x => [x.lead, ...x.secciones.map(y => textoPlano(y.html)), ...(x.faq || []).map(f => f.r)].join(' ');
