// Guía de estudio PIENSE II (vorka.mx/simulador-piense-ii/guia/), dic 2026.
// Demanda comprobada en el autocompletado de Google México (15-dic-2026): «guia piense ii», «guia piense ii 2026»,
// «guia piense ii pdf», «piense 2 guia de estudio», «piense 2 prueba de practica», «examen piense ii pdf»,
// «temario examen de admision prepa tec», «guia examen prepa udg».
// Regla: los datos del examen salen de la guía del College Board (los mismos de piense-ii.js); el plan de estudio y los
// consejos son nuestros y se dicen como tales. Los ejemplos son ejercicios originales del banco del simulador.
import { esc, pagina } from '../paginas.js';
import { FLECHA } from '../marco.generado.js';
import { RUTA, EXAMEN_REACTIVOS, HORAS, PRUEBA, REACTIVOS, TEMAS_PIENSE, FAQ_PIENSE, bloqueRetoPiense, CSS_RETO_PIENSE } from './piense-ii.js';
import { compraSimulador, CSS_COMPRA } from './compra-arriba.js';
import { loboSVG } from './lobo.js';

const SITIO = 'https://vorka.mx';
const RUTA_GUIA = `${RUTA}/guia/`;
const LETRAS = 'ABCDE';

// Guías oficiales en PDF o en línea (las mismas fuentes que piense-escuelas.js, revisadas el 2-dic-2026)
const OFICIALES = [
  ['College Board: Guía de estudio PIENSE II (PDF)', 'https://secure-media.collegeboard.org/digitalServices/pdf/oprla/guia-piense-2.pdf', 'La guía de quien hace el examen: las 4 pruebas, instrucciones y ejercicios de muestra.'],
  ['Universidad de Guadalajara: Guía de estudios Piense II', 'https://escolar.udg.mx/guia-de-estudios-piense-ii-bachillerato-y-carreras-tecnicas', 'La que publica la UdeG para entrar a sus prepas y carreras técnicas.'],
  ['CETYS: Guía de estudio PIENSE II (PDF)', 'https://www.cetys.mx/wp-content/uploads/2019/03/Guia-de-estudio-PIENSE-II-2019.pdf', 'La copia que comparte CETYS para su preparatoria.'],
];

// Un ejemplo por tipo de Habilidad cognoscitiva (el primero de dificultad 1) y uno de cada otra prueba
const TIPOS_HC = ['hc_transformaciones', 'hc_metaforas', 'hc_analogias', 'hc_secuencias', 'hc_matrices', 'hc_diagramas', 'hc_condicional', 'hc_practico'];
const OTROS = ['P2-esp-77', 'P2-mat-24'];
const primero = f => REACTIVOS.find(r => f(r) && r.dificultad === 1) || REACTIVOS.find(f);
export const ejemplosGuia = () => [
  ...TIPOS_HC.map(t => primero(r => r.tema === t)),
  ...OTROS.map(id => REACTIVOS.find(r => r.id === id)),
  primero(r => r.tema === 'ing_uso' && !r.texto),
].filter(Boolean);

// Regla de comillas (15-dic-2026): en páginas nuevas, comillas dobles; el banco usa « » y aquí se cambian al mostrarlo
const cd = t => esc(String(t).replace(/[«»]/g, '"'));
const nombrePrueba = s => (PRUEBA.find(p => p[0] === s) || [])[1] || '';
function ejemplo(r, i) {
  const t = TEMAS_PIENSE[r.tema] || {};
  const tabla = r.tabla ? `<table class="pg-mtz">${r.tabla.map((f, j) => `<tr>${f.map(c => j === 0 || c.startsWith('Fila') ? `<th>${cd(c)}</th>` : `<td>${cd(c)}</td>`).join('')}</tr>`).join('')}</table>` : '';
  // figura: SVG propio del banco (contenido nuestro, sin datos de usuarios)
  const figura = r.figura ? `<div class="pg-fig">${r.figura}</div>` : '';
  return `<article class="pg-ej" id="ejemplo-${i + 1}">
  <p class="pg-tag">${esc(nombrePrueba(r.seccion))}${t.nombre ? ` · ${esc(t.nombre)}` : ''}</p>
  <h3>${cd(r.enunciado)}</h3>${tabla}${figura}
  <ol class="pg-op">${r.opciones.map((o, k) => `<li><b>${LETRAS[k]})</b> ${cd(o)}</li>`).join('')}</ol>
  <details><summary>Ver la respuesta y cómo se resuelve</summary>
    <p class="pg-ok">Respuesta: <b>${LETRAS[r.correcta]}) ${cd(r.opciones[r.correcta])}</b></p>
    <ol class="pg-pasos">${r.pasos.map(p => `<li>${cd(p)}</li>`).join('')}</ol>
    ${r.regla ? `<p class="pg-regla"><b>La regla:</b> ${cd(r.regla)}</p>` : ''}
    ${t.consejo ? `<p class="pg-regla"><b>Cómo atacarlo:</b> ${cd(t.consejo)}</p>` : ''}
  </details>
</article>`;
}

const PLAN = [
  ['Semana 1', 'Mide de dónde partes', 'Haz el simulacro gratis de 10 preguntas y anota en qué prueba fallaste más. Lee los 8 tipos de Habilidad cognoscitiva de esta guía y practica los 4 primeros: transformaciones, metáforas, analogías y secuencias.'],
  ['Semana 2', 'Razonamiento y Matemáticas', 'Practica los otros 4 tipos (matrices, diagramas, razonamiento condicional y práctico). En Matemáticas repasa operaciones con signos, fracciones, porcentajes, ecuaciones de primer grado y áreas.'],
  ['Semana 3', 'Español e Inglés', 'Lecturas cortas con cronómetro, acentos, mayúsculas, conectores y concordancia. En Inglés, tiempos verbales y comprensión de textos breves.'],
  ['Semana 4', 'Examen completo', `Presenta un examen de ${EXAMEN_REACTIVOS} ejercicios de corrido, con reloj: son ${HORAS}, cerca de 1 minuto por ejercicio. Después repasa solo tus errores y vuelve a practicar esos temas.`],
];

const faqGuia = () => [
  { p: '¿Dónde descargo la guía PIENSE II en PDF?', r: 'La guía oficial la publica el College Board, que hace el examen. También la comparten la Universidad de Guadalajara y CETYS. Las ligas están en esta página, en "Guías oficiales". Úsala para conocer las instrucciones y los ejercicios de muestra, y practica con más ejercicios aparte.' },
  { p: '¿Cuántas preguntas tiene el PIENSE II y cuánto dura?', r: `Según la guía oficial del College Board, ${EXAMEN_REACTIVOS} ejercicios de opción múltiple en ${HORAS}: Habilidad cognoscitiva 42, Español 37, Matemáticas 35 e Inglés 40.` },
  { p: '¿Qué es lo más difícil del PIENSE II?', r: 'Para muchos es Habilidad cognoscitiva, porque no se parece a ninguna materia de la escuela: mide razonamiento con 8 tipos de ejercicio. Se mejora rápido cuando conoces cada tipo y lo practicas con tiempo. Esta opinión es nuestra.' },
  { p: '¿Con cuánto tiempo empiezo a estudiar?', r: 'Recomendamos al menos 4 semanas, con 30 a 45 minutos al día, como el plan de esta guía. Si buscas beca en PrepaTec, la convocatoria nacional cierra el 22 de enero de 2027 según la página de becas del Tec.' },
  FAQ_PIENSE.find(f => f.p.startsWith('¿Cuál es el puntaje máximo')),
  { p: '¿Esta guía es oficial?', r: 'No. Es una guía de Vorka México con ejercicios originales que siguen las pruebas y los tipos de ejercicio de la guía del College Board. No estamos afiliados al College Board, al Tec de Monterrey, a CETYS ni a la UdeG.' },
].filter(Boolean);

export async function paginaPienseGuia(env) {
  const FAQ = faqGuia(), EJEMPLOS = ejemplosGuia();
  const { tarjeta, barra } = await compraSimulador(env, { app: 'simulador-piense-ii', nombre: 'Simulador PIENSE II', para: 'con 405 ejercicios',
    puntos: [`Exámenes de ${EXAMEN_REACTIVOS} ejercicios con cronómetro`, 'Los 8 tipos de razonamiento, cada uno con su práctica', 'Tutor con pistas y aciertos por prueba'] });
  const ld = [
    { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: FAQ.map(f => ({ '@type': 'Question', name: f.p, acceptedAnswer: { '@type': 'Answer', text: f.r } })) },
    { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Simulador PIENSE II', item: `${SITIO}${RUTA}/` },
      { '@type': 'ListItem', position: 2, name: 'Guía de estudio PIENSE II', item: `${SITIO}${RUTA_GUIA}` }] },
  ];
  const filas = PRUEBA.map(([, nombre, , desc, n, , op]) => `<tr><th scope="row">${esc(nombre)}</th><td data-c="Ejercicios">${n}</td><td data-c="Opciones">${op}</td><td data-c="Qué evalúa">${esc(desc)}</td></tr>`).join('');
  return pagina({
    titulo: 'Guía PIENSE II 2027: ejemplos resueltos y plan de estudio | Vorka México', ruta: RUTA_GUIA,
    descripcion: `Guía de estudio del PIENSE II: qué viene en las 4 pruebas (${EXAMEN_REACTIVOS} ejercicios en ${HORAS}), ${EJEMPLOS.length} ejemplos resueltos, la guía oficial en PDF y un plan de 4 semanas.`,
    imagen: `${SITIO}/assets/tienda/v3/simulador-piense-ii-og.jpg`,
    head: `<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>${CSS_COMPRA}<style>${CSS}${CSS_RETO_PIENSE}</style>`,
    cuerpo: `
<section class="pg-hero"><div class="marco">
  <nav class="t-volver" aria-label="Ruta"><a href="${RUTA}/">Simulador PIENSE II</a> / Guía de estudio</nav>
  <h1 class="t-h1">Guía de estudio PIENSE II 2027: qué viene, ejemplos resueltos y plan de 4 semanas</h1>
  <p class="t-lead">El PIENSE II es el examen de admisión de PrepaTec, de la prepa de CETYS y de las prepas de la UdeG. Aquí tienes cómo viene, un ejemplo resuelto de cada tipo de ejercicio y un plan para llegar listo.</p>
  <div class="pg-esencial"><h2>Lo esencial</h2><ul>
    <li><b>${EXAMEN_REACTIVOS} ejercicios en ${HORAS}</b>, de opción múltiple, en 4 pruebas: Habilidad cognoscitiva, Español, Matemáticas e Inglés.</li>
    <li><b>Habilidad cognoscitiva no se estudia como materia:</b> son 8 tipos de razonamiento que se aprenden practicando.</li>
    <li><b>La guía oficial existe en PDF</b> (College Board, UdeG y CETYS): las ligas están abajo.</li>
    <li><b>Ritmo:</b> cerca de 1 minuto por ejercicio. Practicar con reloj es lo que más se nota el día del examen.</li>
  </ul></div>
  <p class="pg-saltos"><a href="#ejemplos">Ejemplos resueltos</a> · <a href="#plan">Plan de 4 semanas</a> · <a href="#oficiales">Guía oficial en PDF</a></p>
  ${tarjeta}
</div></section>

<section class="t-sec suave"><div class="marco">
  <div class="cab"><h2 class="h2">Qué viene en el PIENSE II</h2>
  <p class="lead">El reparto de la guía de estudio oficial del College Board.</p></div>
  <table class="pg-tabla"><thead><tr><th scope="col">Prueba</th><th scope="col">Ejercicios</th><th scope="col">Opciones</th><th scope="col">Qué evalúa</th></tr></thead><tbody>${filas}</tbody></table>
</div></section>

<section class="t-sec" id="ejemplos"><div class="marco">
  <div class="cab"><h2 class="h2">Ejemplos resueltos del PIENSE II</h2>
  <p class="lead">Uno de cada tipo de Habilidad cognoscitiva y uno de Español, Matemáticas e Inglés. Intenta contestar antes de abrir la respuesta.</p></div>
  <div class="pg-ejs">${EJEMPLOS.map(ejemplo).join('')}</div>
  <p class="pg-mas">${loboSVG({ mentor: true, animo: 'feliz' })}<span>¿Te gustaron? Hay 10 más, distintos cada vez, en el <a href="${RUTA}/gratis/">simulacro gratis</a>. El simulador completo tiene ${REACTIVOS.length} y un tutor que te da una pista cuando fallas.</span></p>
</div></section>

${bloqueRetoPiense('suave')}

<section class="t-sec" id="plan"><div class="marco">
  <div class="cab"><h2 class="h2">Plan de estudio de 4 semanas</h2>
  <p class="lead">Es nuestra recomendación: de 30 a 45 minutos al día, cinco días a la semana.</p></div>
  <div class="pg-plan">${PLAN.map(([s, t, p]) => `<div class="pg-sem"><span>${s}</span><h3>${t}</h3><p>${esc(p)}</p></div>`).join('')}</div>
  <div class="pg-botones"><a class="btn acento" href="${RUTA}/?plan=paquete#comprar">Seguir el plan con el simulador ${FLECHA}</a><a class="btn blanco" href="${RUTA}/gratis/">Empezar con el simulacro gratis</a></div>
</div></section>

<section class="t-sec suave" id="oficiales"><div class="marco">
  <div class="cab"><h2 class="h2">Guías oficiales del PIENSE II en PDF</h2>
  <p class="lead">Úsalas para conocer las instrucciones y los ejercicios de muestra. Traen pocos ejercicios: para practicar con reloj necesitas más.</p></div>
  <div class="pg-ofi">${OFICIALES.map(([n, u, d]) => `<a class="pg-of" href="${esc(u)}" rel="noopener"><b>${esc(n)}</b><span>${esc(d)}</span></a>`).join('')}</div>
  <p class="pg-nota">Ligas revisadas el 2 de diciembre de 2026. Si alguna cambia, búscala en el sitio de tu escuela.</p>
</div></section>

<section class="t-sec"><div class="marco">
  <h2 class="h2">Qué pide tu prepa</h2>
  <div class="pg-ofi" style="margin-top:20px">
    <a class="pg-of" href="${RUTA}/prepatec/"><b>Examen de admisión PrepaTec</b><span>134 puntos para la Beca al Talento Académico y 107 para la socioeconómica.</span></a>
    <a class="pg-of" href="${RUTA}/udeg/"><b>Examen de la prepa de la UdeG</b><span>El PIENSE II vale el 50 % de tu puntaje; tu promedio, el otro 50 %.</span></a>
    <a class="pg-of" href="${RUTA}/cetys/"><b>Examen de la prepa de CETYS</b><span>53 y 64 puntos para sus becas.</span></a>
  </div>
</div></section>

<section class="t-sec suave"><div class="marco">
  <h2 class="h2">Preguntas frecuentes sobre la guía PIENSE II</h2>
  <div class="t-faq" style="margin-top:22px">${FAQ.map(f => `<details><summary>${esc(f.p)}</summary><div>${esc(f.r)}</div></details>`).join('')}</div>
</div></section>

<section class="t-sec"><div class="marco"><p class="t-nota">Guía de Vorka México con ejercicios originales. No estamos afiliados al College Board, al Tec de Monterrey, a CETYS ni a la Universidad de Guadalajara. PIENSE II es una prueba del College Board.</p></div></section>
${barra}`,
  });
}

const CSS = `
.pg-hero{padding:clamp(12px,3vw,40px) 0 clamp(32px,4vw,56px)}.pg-hero h1{margin-top:14px;max-width:860px}.pg-hero .t-lead{margin-top:14px;max-width:720px}
.pg-esencial{margin-top:22px;max-width:720px;background:var(--card);border:1px solid var(--line);border-left:3px solid var(--morado);border-radius:var(--r);padding:18px 22px}
.pg-esencial h2{font-size:16px;letter-spacing:-.01em}.pg-esencial ul{margin:10px 0 0;padding-left:18px;display:grid;gap:6px;color:var(--fg-2);font-size:15.5px}.pg-esencial b{color:var(--fg)}
.pg-saltos{margin-top:14px;font-size:15px}.pg-saltos a{color:var(--morado);font-weight:600}
.pg-tabla{width:100%;border-collapse:collapse;margin-top:18px;font-size:15.5px;background:var(--card);border-radius:var(--r);overflow:hidden;box-shadow:var(--sombra)}
.pg-tabla th,.pg-tabla td{text-align:left;padding:13px 16px;border-bottom:1px solid var(--line);vertical-align:top}.pg-tabla thead th{font-size:13px;color:var(--fg-2);font-weight:650}.pg-tabla td{color:var(--fg-2)}
@media(max-width:640px){.pg-tabla thead{display:none}.pg-tabla tr{display:block;padding:8px 0;border-bottom:1px solid var(--line)}.pg-tabla th{display:block;border:0;padding-bottom:4px}.pg-tabla td{display:block;border:0;padding:4px 16px}.pg-tabla td::before{content:attr(data-c);display:block;font-size:12px;font-weight:600;color:var(--fg-2)}}
.pg-ejs{display:grid;gap:14px;margin-top:24px}@media(min-width:900px){.pg-ejs{grid-template-columns:1fr 1fr}}
.pg-ej{background:var(--card);border:1px solid var(--line);border-radius:var(--r);padding:22px;box-shadow:var(--sombra)}
.pg-tag{font-size:13px;color:var(--morado);font-weight:650}.pg-ej h3{font-size:17px;line-height:1.4;letter-spacing:-.01em;margin-top:6px;font-weight:600;white-space:pre-line}
.pg-op{margin:12px 0 0;padding:0;list-style:none;display:grid;gap:4px;color:var(--fg-2)}.pg-op b{color:var(--fg);margin-right:4px}
.pg-ej details{margin-top:14px;border-top:1px solid var(--line);padding-top:10px}.pg-ej summary{cursor:pointer;font-weight:650;color:var(--morado);font-size:15px}
.pg-ok{margin-top:10px}.pg-pasos{margin:8px 0 0;padding-left:20px;display:grid;gap:4px;color:var(--fg-2);font-size:15px}.pg-regla{margin-top:10px;color:var(--fg-2);font-size:15px}.pg-regla b{color:var(--fg)}
.pg-mtz{border-collapse:collapse;margin-top:12px;font-size:15px}.pg-mtz th,.pg-mtz td{border:1px solid var(--line);padding:6px 12px;text-align:center}.pg-mtz th{color:var(--fg-2);font-weight:600;font-size:13px}
.pg-fig{margin-top:12px;max-width:340px}.pg-fig svg{width:100%;height:auto}
.pg-mas{display:flex;align-items:center;gap:14px;margin-top:22px;max-width:760px;color:var(--fg-2)}.pg-mas .lobo{width:60px;height:auto;flex:none;background:#F4F2EF;border-radius:50%;padding:3px}.pg-mas a{color:var(--morado);font-weight:650}
.pg-plan{display:grid;gap:14px;margin-top:24px;grid-template-columns:repeat(auto-fit,minmax(min(100%,240px),1fr))}
.pg-sem{background:var(--card);border:1px solid var(--line);border-radius:var(--r);padding:22px;box-shadow:var(--sombra)}.pg-sem span{font-size:13px;color:var(--morado);font-weight:650}.pg-sem h3{font-size:17.5px;letter-spacing:-.02em;margin:4px 0 6px}.pg-sem p{color:var(--fg-2);font-size:15.5px}
.pg-botones{display:flex;flex-wrap:wrap;gap:10px;margin-top:22px}
.pg-ofi{display:grid;gap:12px;margin-top:22px;grid-template-columns:repeat(auto-fit,minmax(min(100%,260px),1fr))}
.pg-of{display:block;background:var(--card);border:1px solid var(--line);border-radius:var(--r);padding:18px 20px;text-decoration:none;color:inherit;box-shadow:var(--sombra)}.pg-of b{display:block;font-size:16px}.pg-of span{display:block;margin-top:4px;color:var(--fg-2);font-size:15px}.pg-of:hover b{color:var(--morado)}
.pg-nota{margin-top:14px;font-size:14px;color:var(--fg-2)}`;
