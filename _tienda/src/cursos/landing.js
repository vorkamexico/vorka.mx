// Vorka Learn · Cursos: las páginas públicas (se indexan).
//   /learn/cursos/          los cursos: cada uno en su renglón, con a quién va dirigido, para recomendar el que toca
//   /learn/cursos/<slug>/   la página de venta de un curso: para quién es, temario, quién enseña, niveles, certificación y preguntas
// Diseño editorial con la marca de Ana Laura (crema y tinta, Jost y Cormorant itálica, botones rectos, líneas finas): nada de
// tarjetas dentro de tarjetas, burbujas ni listas numeradas de relleno. La app (/learn/cursos/app/) no repite nada de esto.
import { esc } from '../paginas.js';
import { pesos } from '../util.js';
import { listaCursos, leccionGratis, materialesDe, precioMeses, ORDEN_NIVELES } from './catalogo.js';
import { unidadesDeNivel, diaDeUnidad } from './acceso.js';
import { VIDEOS } from './medios.js';
import { BASE, APP, I, landing, LOGO_OC } from './vista.js';

const sinMXN = cent => pesos(cent).replace(' MXN', '');
export const rutaGratisApp = c => `${APP}/${c.slug}/clase/${leccionGratis(c).leccion.id}/`;
const partes = c => { const [uno, ...resto] = c.titulo.split(' '); return [uno, resto.join(' ')]; };
const titulo = c => { const [a, b] = partes(c); return `${esc(a)} <em>${esc(b)}</em>`; };
const osc = c => (c.portada === 'oscura' ? ' osc' : '');
const nombreEm = n => `${esc(n.split(' ').slice(0, -1).join(' '))} <em>${esc(n.split(' ').at(-1))}</em>`;

// Portada de un curso (la usan también la app y la biblioteca)
export const portada = (c, grande = false) => {
  const [uno, resto] = partes(c);
  return `<span class="port${grande ? ' g' : ''}${osc(c)}" role="img" aria-label="${esc(`${c.titulo}, con ${c.instructora.nombre}. ${c.marca}`)}"><small class="oc">${LOGO_OC}<span>${esc(c.marca)}</span></small><b><span>${esc(uno)}</span><em>${esc(resto)}</em></b><small class="con">${esc(c.para)} · con ${esc(c.instructora.nombre)}</small></span>`;
};

// Preventa honesta mientras se graban los videos
export const PREVENTA = c => `Preventa: hoy está disponible la sesión 1 en video y la unidad 1 con lectura, ejercicio y examen. El video de la unidad 1 y las demás unidades se publican en cuanto ${c.instructora.nombre} las graba; te avisamos por correo.`;

const quien = i => `<div class="w ana-b">
  <img src="${i.foto}" alt="${esc(i.nombre)}" width="506" height="633" loading="lazy">
  <div>
    <p class="sobre">Quién enseña</p>
    <h2 class="h2e">${nombreEm(i.nombre)}</h2>
    <p class="cargo-e">${esc(i.cargo)}</p>
    <p class="bio-e">${esc(i.bio)}</p>
    <dl class="hechos">${i.datos.map(([n, t]) => `<div><dt>${esc(n)}</dt><dd>${esc(t)}</dd></div>`).join('')}</dl>
    <a class="lnk" href="${i.sitio}">Conoce su trabajo →</a>
  </div>
</div>`;

// ---------- los cursos ----------
export function paginaCatalogo({ sesion, vista, pagados = {} } = {}) {
  const cursos = listaCursos();
  const ana = cursos[0].instructora;
  const mios = sesion ? cursos.filter(c => pagados[c.slug]?.nivel) : [];
  const renglon = (c, i) => {
    const mio = pagados[c.slug]?.nivel;
    const temas = c.unidades.filter(u => !u.avanzada && u.n > 0).map(u => u.titulo);
    return `<article class="cr${i % 2 ? ' inv' : ''}">
  <a class="cr-f" href="${BASE}/${c.slug}/" tabindex="-1" aria-hidden="true">${portada(c, true)}</a>
  <div class="cr-t">
    <p class="sobre">${esc(c.para)}</p>
    <h2 class="h2e"><a href="${BASE}/${c.slug}/">${titulo(c)}</a></h2>
    <p class="cr-s">${esc(c.subtitulo)}</p>
    <p class="cr-u"><span>Qué verás</span>${temas.map(esc).join(' · ')}</p>
    <p class="cr-m">${unidadesDeNivel(c, 'esencial')} unidades, un video por unidad, ejercicios y certificado con folio. ${mio ? `Tu nivel: <b>${esc(c.niveles[mio].nombre)}</b>.` : `Desde <b>${sinMXN(c.niveles.esencial.precio)} MXN</b> o a meses.`}</p>
    <div class="bts-r">${mio ? `<a class="br" href="${APP}/${c.slug}/">Ir a mi curso</a>` : `<a class="br" href="${BASE}/${c.slug}/">Ver el curso</a><a class="br2" href="${rutaGratisApp(c)}">Clase 1 gratis</a>`}</div>
  </div></article>`;
  };
  const cuerpo = `
<section class="lb-h">
  <div class="lb-t">
    <p class="sobre">Vorka Learn · Cursos en video</p>
    <h1>Aprende imagen <em>con Ana Laura</em></h1>
    <p class="lead">Dos cursos basados en el taller presencial de ${esc(cursos[0].marca)}: uno para mujeres y otro para hombres. Empiezas gratis con la clase 1, solo con tu correo.</p>
    <nav class="elige" aria-label="Elige tu curso">${cursos.map(c => `<a href="${BASE}/${c.slug}/"><span>${esc(c.para)}</span><b>${esc(c.titulo)}</b>${I.flecha}</a>`).join('')}</nav>
  </div>
  <div class="lb-f"><img src="/anaoleynick/img/ana-laura-recorte.webp" alt="${esc(ana.nombre)}" width="506" height="633" fetchpriority="high"></div>
</section>
${mios.length ? `<p class="tuyos"><span class="w">Tienes ${mios.length === 1 ? 'un curso' : `${mios.length} cursos`}: ${mios.map(c => `<a href="${APP}/${c.slug}/">${esc(c.titulo)}</a>`).join(', ')}. <a href="${APP}/">Ir a la app →</a></span></p>` : ''}
<section class="sec-e" id="cursos"><div class="w">${cursos.map(renglon).join('')}</div></section>
<section class="sec-e crema" id="ana">${quien(ana)}</section>
<section class="sec-e" id="preguntas"><div class="w faq-e">
  <h2 class="h2e">Antes de <em>empezar</em></h2>
  <div>
    <details><summary>¿La clase 1 es gratis de verdad?</summary><p>Sí. Entras solo con tu correo: te llega un código de 6 dígitos y la ves completa, sin tarjeta.</p></details>
    <details><summary>¿Una cuenta me sirve para los dos cursos?</summary><p>Sí. Es la misma cuenta: cada curso que compras aparece en tu app de Vorka Learn, con tu avance y tu certificado.</p></details>
    <details><summary>¿Puedo pagar a meses?</summary><p>Sí, a 3 o 6 meses con tarjeta de crédito mexicana. De contado, con tarjeta de crédito o débito, u OXXO.</p></details>
    <details><summary>¿Cuánto tiempo tengo acceso?</summary><p>${cursos[0].acceso_meses} meses desde que te inscribes. Si después quieres más, subes de nivel pagando la diferencia.</p></details>
  </div>
</div></section>`;
  return landing({ titulo: 'Cursos de imagen personal y masculina en video · Vorka Learn', cuerpo, sesion, vista, web: true, canonico: `${BASE}/`,
    descripcion: 'Cursos en video de Imagen Personal (mujeres) e Imagen Masculina (hombres) con Ana Laura Hernández, de Oleynick Center. La clase 1 es gratis, sin tarjeta.' });
}

// ---------- un curso ----------
const FAQ = (c, venta) => [
  ['¿La primera clase de verdad es gratis?', 'Sí. Creas tu cuenta solo con tu correo (te llega un código de 6 dígitos) y la ves completa. No te pedimos tarjeta ni ningún pago.'],
  ...(venta ? [['¿Ya están los videos?', esc(PREVENTA(c))]] : []),
  ['¿Dónde veo el curso?', 'En la app de Vorka Learn, desde tu celular o tu computadora. Entras con tu correo, sin contraseña, y es la misma cuenta para todos los cursos.'],
  ['¿Cómo funciona el nivel Esencial?', `Al inscribirte se abren la Bienvenida y la unidad 1. Cada ${diaDeUnidad(2)} días se libera la siguiente, hasta completar las ${unidadesDeNivel(c, 'esencial')}. En Profesional y Certificación no esperas esos días: tienes abiertas desde el inicio todas las unidades ya publicadas.`],
  ['¿Cuánto tiempo tengo acceso?', `${c.acceso_meses} meses desde tu inscripción.`],
  ['¿Puedo pagar a meses?', `Sí, en cualquier nivel, a 3 o 6 meses con tarjeta de crédito mexicana. El precio a meses incluye el costo que cobra el banco por diferir el pago (por ejemplo, Profesional: ${sinMXN(c.niveles.profesional.precio)} de contado o ${sinMXN(precioMeses(c.niveles.profesional.precio))} a meses: 6 pagos de ${sinMXN(precioMeses(c.niveles.profesional.precio) / 6)}). De contado puedes pagar con tarjeta de crédito o débito, u OXXO.`],
  ['¿Qué incluye Certificación?', `Todo lo de Profesional, las ${unidadesDeNivel(c, 'certificacion')} unidades (las 8 del curso y 8 avanzadas) y la preparación para la evaluación de SDES 479. <b>El precio no incluye el costo de la certificación</b>: ese pago se hace aparte, directo a la entidad que certifica.`],
  ['¿Puedo cambiar de nivel después?', 'Sí. Pagas solo la diferencia y conservas tu avance.'],
  ['¿Cómo se comprueba mi certificado?', 'Cada constancia y diploma tiene un folio único y una página donde cualquiera puede comprobarlo. Lo puedes agregar a LinkedIn en «Licencias y certificaciones».'],
];

export function paginaLanding(c, { sesion, inscripcion, venta = false, vista } = {}) {
  const g = leccionGratis(c);
  const base = c.unidades.filter(u => !u.avanzada), avz = c.unidades.filter(u => u.avanzada);
  const actual = ORDEN_NIVELES.indexOf(inscripcion?.nivel);
  const tiene = inscripcion?.nivel;
  const otro = listaCursos().find(x => x.slug !== c.slug);
  const unidad = u => `<details class="ue${u.lecciones.some(l => l.gratis) ? ' gratis' : ''}">
    <summary><span class="k">${u.n === 0 ? '·' : String(u.n).padStart(2, '0')}</span><span class="ut"><b>${esc(u.titulo)}</b><small>${esc(u.resumen)}</small></span><span class="t">${u.lecciones.length ? (u.lecciones[0].gratis ? 'Gratis' : u.grabada ? 'Disponible' : 'Próximamente') : 'Por grabar'}</span></summary>
    ${u.temas.length ? `<div class="ue-in"><p>${u.temas.map(esc).join(' · ')}</p><p class="ue-m">Incluye ${materialesDe(u).map(t => esc(t.toLowerCase())).join(', ')}.</p></div>` : ''}
  </details>`;
  const pagar = k => `${APP}/${c.slug}/pagar/?nivel=${k}`;
  const boton = (k, n) => {
    if (tiene === k) return `<a class="br2" href="${APP}/${c.slug}/">Tu nivel · Ir al curso</a>`;
    if (tiene && ORDEN_NIVELES.indexOf(k) < actual) return '<p class="incl">Incluido en tu nivel</p>';
    if (!venta) return `<a class="${n.destacado ? 'br' : 'br2'}" href="${rutaGratisApp(c)}">Empieza gratis</a>`;
    return `<a class="${n.destacado ? 'br' : 'br2'}" href="${pagar(k)}">${tiene ? `Subir a ${esc(n.nombre)}` : 'Inscribirme'}</a>`;
  };
  const cta = tiene ? `<a class="br" href="${APP}/${c.slug}/">Ir a mi curso</a>`
    : `<a class="br" href="${rutaGratisApp(c)}">Ver la clase 1 gratis</a><a class="br2" href="#niveles">Niveles y precios</a>`;
  const cuerpo = `
<section class="ch${osc(c)}">
  <div class="ch-t">
    <p class="marca-oc">${LOGO_OC}<span>${esc(c.marca)}</span></p>
    <p class="sobre">Curso en video · ${esc(c.para.toLowerCase())}</p>
    <h1>${titulo(c)}</h1>
    <p class="lead">${esc(c.subtitulo)}</p>
    <p class="precio-h">${tiene ? `Tu nivel: <b>${esc(c.niveles[tiene].nombre)}</b>` : `Desde <b>${sinMXN(c.niveles.esencial.precio)} MXN</b> · o a 3 y 6 meses`}</p>
    <div class="bts-r">${cta}</div>
    ${tiene ? '' : '<p class="mini-h">La clase 1 es gratis: solo tu correo, sin tarjeta.</p>'}
  </div>
  <div class="ch-f"><img src="/anaoleynick/img/ana-laura-recorte.webp" alt="${esc(c.instructora.nombre)}" width="506" height="633" fetchpriority="high">
    <a class="ch-clase" href="${rutaGratisApp(c)}"><span class="pl">${I.play}</span><span><small>Clase 1${tiene ? '' : ' · gratis'}</small>${esc(g.leccion.titulo)}</span></a></div>
</section>

<section class="cita-e${osc(c)}"><div class="w"><blockquote>${esc(c.gancho)}</blockquote><p>${esc(c.instructora.nombre)}, ${esc(c.marca)}</p></div></section>

<section class="sec-e" id="video"><div class="w"><div class="pres-v">
  <video controls playsinline preload="none" poster="${VIDEOS.presentacion.poster}" src="${BASE}/video/presentacion.mp4" aria-label="De qué trata el curso, con ${esc(c.instructora.nombre)}"></video></div>
</div></section>

<section class="sec-e"><div class="w">
  <h2 class="h2e">¿Para <em>quién</em> es?</h2>
  <div class="tres">${Object.values(c.niveles).map(n => `<div><b>${esc(n.para)}</b><p>Nivel ${esc(n.nombre)}: ${esc(n.incluye[0].charAt(0).toLowerCase() + n.incluye[0].slice(1))}.</p></div>`).join('')}</div>
  ${otro ? `<p class="otro">¿Lo buscas ${esc(otro.para.toLowerCase())}? Mira el curso de <a href="${BASE}/${otro.slug}/">${esc(otro.titulo)}</a>.</p>` : ''}
</div></section>

<section class="sec-e crema${osc(c)}" id="temario"><div class="w dos-e">
  <div class="pega">
    <p class="sobre">Temario</p>
    <h2 class="h2e">${base.length} unidades, <em>un video cada una</em></h2>
    <p class="txt">Cada unidad trae un video con ${esc(c.instructora.nombre)}, una lectura de apoyo, un ejercicio práctico y su examen. En Esencial se libera una unidad cada ${diaDeUnidad(2)} días.</p>
  </div>
  <div>
    <div class="tem-e">${base.map(unidad).join('')}</div>
    <details class="mas-e"><summary>Ver las ${avz.length} unidades avanzadas <small>Solo en Certificación</small></summary><div class="tem-e">${avz.map(unidad).join('')}</div></details>
  </div>
</div></section>

<section class="sec-e">${quien(c.instructora)}</section>

<section class="sec-e crema${osc(c)}" id="niveles"><div class="w">
  <p class="sobre">Niveles</p>
  <h2 class="h2e">Elige hasta dónde <em>quieres llegar</em></h2>
  <p class="txt" style="max-width:640px">Un solo pago por ${c.acceso_meses} meses de acceso. Antes de pagar puedes ver la clase 1 gratis. Si después quieres más, subes de nivel pagando la diferencia.</p>
  <div class="nv-e">${Object.entries(c.niveles).map(([k, n]) => `<div class="${n.destacado ? 'dest' : ''}">
    <p class="nom">${esc(n.nombre)}</p>
    <p class="pr">${sinMXN(n.precio)} <small>MXN</small></p>
    <p class="sub">${n.nota ? `<b>${esc(n.nota)}</b>` : `o 6 pagos de ${sinMXN(precioMeses(n.precio) / 6)} a meses`} · ${unidadesDeNivel(c, k)} unidades</p>
    <ul>${n.incluye.map(t => `<li>${esc(t)}</li>`).join('')}</ul>
    <p class="para">${esc(n.para)}</p>
    ${boton(k, n)}
  </div>`).join('')}</div>
  <p class="letra">Precios con IVA incluido. A meses: 3 o 6 pagos con tarjeta de crédito; el precio a meses incluye el costo del banco.</p>
  <p class="letra">${venta ? esc(PREVENTA(c)) : 'La inscripción abre pronto. Mientras, la clase 1 ya se puede ver gratis.'}</p>
</div></section>

<section class="sec-e"><div class="w">
  <p class="sobre">Certificación</p>
  <h2 class="h2e">Tres escalones, <em>cada uno verificable</em></h2>
  <div class="tres">
    <div><b>Constancia de finalización</b><p>Se emite sola al terminar todas las unidades de tu nivel. Requisito: ver todos los videos y sacar 8 o más en cada examen.</p></div>
    <div><b>${esc(c.diploma)}, ${esc(c.marca)}</b><p>${esc(c.instructora.nombre)} o su equipo revisan tu proyecto final. Requisito: proyecto final aprobado. Incluido en Profesional.</p></div>
    <div><b>Certificación SDES 479</b><p>Presentas tu carpeta ante un evaluador externo; el nivel Certificación te prepara. El costo de la certificación se paga aparte.</p></div>
  </div>
</div></section>

<section class="sec-e crema${osc(c)}"><div class="w faq-e">
  <h2 class="h2e">Lo que más <em>nos preguntan</em></h2>
  <div>${FAQ(c, venta).map(([q, r]) => `<details><summary>${esc(q)}</summary><p>${r}</p></details>`).join('')}</div>
</div></section>

${tiene ? '' : `<section class="fin-e${osc(c)}"><div class="w"><p class="sobre">Empieza hoy</p><h2 class="h2e">La clase 1 es <em>gratis</em></h2><p class="txt">${esc(g.leccion.titulo)}. Solo necesitas tu correo.</p><div class="bts-r"><a class="br" href="${rutaGratisApp(c)}">Ver la clase 1</a><a class="br2" href="#niveles">Niveles y precios</a></div></div></section>`}`;
  const fija = tiene ? '' : `<div class="fija-e"><span><b>Clase 1 gratis</b><small>Sin tarjeta · desde ${sinMXN(c.niveles.esencial.precio)}</small></span><a class="br" href="${rutaGratisApp(c)}">Verla</a></div>`;
  return landing({ titulo: `Curso de ${c.titulo} en video · ${c.para} · Vorka Learn`, cuerpo, fija, sesion, vista, web: true, canonico: `${BASE}/${c.slug}/`,
    descripcion: `${c.subtitulo} Con ${c.instructora.nombre}. Primera clase gratis, sin tarjeta.` });
}
