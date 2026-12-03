// PIENSE II por escuela (vorka.mx/simulador-piense-ii/prepatec/): qué pide la escuela, cuántos puntos y cómo prepararse.
// Regla: solo datos de fuentes oficiales (tec.mx/prepatec y la guía del College Board, revisados el 2-dic-2026); lo que es
// consejo nuestro se presenta como tal. Sin logos ni escudos.
import { esc, pagina } from '../paginas.js';
import { FLECHA, CHECK } from '../marco.generado.js';
import { RUTA, EXAMEN_REACTIVOS, HORAS, PRUEBA } from './piense-ii.js';
import { compraSimulador, CSS_COMPRA } from './compra-arriba.js';

const SITIO = 'https://vorka.mx';
const VERIFICADO = '2 de diciembre de 2026';
const GUIA = 'https://secure-media.collegeboard.org/digitalServices/pdf/oprla/guia-piense-2.pdf';

export const ESCUELAS_PIENSE = {
  prepatec: {
    nombre: 'PrepaTec', completo: 'Tec de Monterrey (PrepaTec)', art: '',
    titulo: 'PIENSE II PrepaTec 2027: 134 puntos, qué viene y simulador | Vorka México',
    descripcion: `PrepaTec pide la prueba PIENSE II: ${EXAMEN_REACTIVOS} ejercicios en ${HORAS}. La Beca al Talento Académico pide 134 puntos y la socioeconómica 107. Qué viene y cómo practicar.`,
    h1: 'PIENSE II para PrepaTec: qué viene y cuántos puntos piden',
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
    fechas: 'Según la página de becas del Tec, la convocatoria nacional cierra el 22 de enero de 2027 y la de los campus de Monterrey cerró el 23 de noviembre de 2026. Revisa las fechas de tu campus en tec.mx/prepatec.',
    nota: 'El Tec no publica en su página un mínimo de puntos para la admisión ni cómo se convierten los aciertos en puntos. Confirma con Admisiones de tu campus.',
  },
};

export async function paginaPienseEscuela(env, clave) {
  const u = ESCUELAS_PIENSE[clave];
  if (!u) return null;
  const { tarjeta, barra } = await compraSimulador(env, { app: 'simulador-piense-ii', nombre: 'Simulador PIENSE II', para: `para ${u.nombre}` });
  const ruta = `${RUTA}/${clave}/`;
  const faq = [
    { p: `¿Qué examen pide ${u.nombre}?`, r: `La prueba PIENSE II del College Board: ${EXAMEN_REACTIVOS} ejercicios de opción múltiple en ${HORAS}, en cuatro pruebas (Habilidad cognoscitiva, Español, Matemáticas e Inglés).` },
    { p: `¿Cuántos puntos necesito en el PIENSE II para ${u.nombre}?`, r: `Para la Beca al Talento Académico, al menos 134 puntos; para la beca socioeconómica, al menos 107. ${u.nota}` },
    { p: '¿Cuándo son las fechas?', r: u.fechas },
    { p: '¿Cómo me preparo para la Habilidad cognoscitiva?', r: 'Es la prueba que menos se parece a la escuela: mide razonamiento con 8 tipos de ejercicio (transformaciones lógicas, metáforas, analogías, secuencias, matrices, diagramas, razonamiento condicional y práctico). Lo que más ayuda es conocer cada tipo y practicarlo con tiempo. Este consejo es nuestro.' },
    { p: '¿El simulador de Vorka es la prueba oficial?', r: `No. Es un simulador de práctica con ejercicios originales que siguen las pruebas y el tipo de ejercicios de la guía del College Board. No estamos afiliados al College Board ni al ${u.completo}.` },
  ];
  const ld = [
    { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faq.map(f => ({ '@type': 'Question', name: f.p, acceptedAnswer: { '@type': 'Answer', text: f.r } })) },
    { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Simulador PIENSE II', item: `${SITIO}${RUTA}/` },
      { '@type': 'ListItem', position: 2, name: `PIENSE II ${u.nombre}`, item: `${SITIO}${ruta}` }] },
  ];
  const filas = PRUEBA.map(([, nombre, , desc, n, min, op]) => `<tr><th scope="row">${esc(nombre)}</th><td data-c="Ejercicios">${n}</td><td data-c="Opciones">${op}</td><td data-c="Qué evalúa">${esc(desc)}</td></tr>`).join('');
  return pagina({ titulo: u.titulo, ruta, descripcion: u.descripcion, imagen: `${SITIO}/assets/tienda/v3/simulador-piense-ii-og.jpg`,
    head: `<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>${CSS}${CSS_COMPRA}`,
    cuerpo: `
<section class="pu-hero"><div class="marco">
  <nav class="t-volver" aria-label="Ruta"><a href="${RUTA}/">Simulador PIENSE II</a> / ${esc(u.nombre)}</nav>
  <h1 class="t-h1">${esc(u.h1)}</h1>
  <p class="t-lead">${esc(u.lead)}</p>
  <p class="pi-resp">${u.resp}</p>
  ${tarjeta}
  <p class="pu-fuente">Fuentes: ${u.fuentes.map(x => `<a href="${esc(x.url)}" rel="noopener">${esc(x.nombre)}</a>`).join('; ')}. Revisado el ${VERIFICADO}. Confirma siempre los requisitos vigentes con el ${esc(u.completo)}.</p>
</div></section>

<section class="t-sec suave"><div class="marco">
  <div class="cab"><h2 class="h2">Lo que pide ${esc(u.nombre)}</h2></div>
  <div class="pu-grid">${u.pide.map(([t, p]) => `<div class="pu-card"><h3>${esc(t)}</h3><p>${esc(p)}</p></div>`).join('')}</div>
  <p class="pu-nota">${CHECK.replace('<svg', '<svg style="width:14px;height:14px;vertical-align:-2px"')} ${esc(u.fechas)}</p>
  <p class="pu-nota">${esc(u.nota)}</p>
</div></section>

<section class="t-sec"><div class="marco">
  <div class="cab"><h2 class="h2">Qué viene en el PIENSE II</h2>
  <p class="lead">${EXAMEN_REACTIVOS} ejercicios de opción múltiple en ${HORAS}, según la guía de estudio oficial del College Board.</p></div>
  <table class="pu-tabla"><thead><tr><th scope="col">Prueba</th><th scope="col">Ejercicios</th><th scope="col">Opciones</th><th scope="col">Qué evalúa</th></tr></thead><tbody>${filas}</tbody></table>
  <div class="pu-botones"><a class="btn acento" href="${RUTA}/?plan=paquete#comprar">Comprar el simulador PIENSE II ${FLECHA}</a><a class="btn blanco" href="${RUTA}/diagnostico/">Prueba gratis</a></div>
</div></section>

<section class="t-sec suave"><div class="marco">
  <h2 class="h2">PIENSE II y ${esc(u.nombre)}</h2>
  <div class="t-faq" style="margin-top:22px">${faq.map(f => `<details><summary>${esc(f.p)}</summary><div>${esc(f.r)}</div></details>`).join('')}</div>
</div></section>

<section class="t-sec"><div class="marco"><p class="t-nota">Página informativa de Vorka México. No estamos afiliados al ${esc(u.completo)} ni al College Board. Los datos salen de las fuentes oficiales citadas arriba y pueden cambiar.</p></div></section>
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
.pu-card p{color:var(--fg-2);font-size:15.5px}
.pu-nota{margin-top:14px;font-size:14px;color:var(--fg-2)}.pu-nota a{color:var(--morado)}
.eu-buscar{display:block;margin-top:22px;max-width:520px}
.eu-buscar input{width:100%;font:inherit;font-size:17px;padding:14px 18px;border-radius:14px;border:1.5px solid var(--line-2);background:var(--card);color:var(--fg)}
.eu-buscar input:focus{outline:2px solid var(--fg);outline-offset:1px}
.eu-vacio{margin-top:14px;color:var(--fg-2)}
</style>`;
