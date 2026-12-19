// Vorka Learn · Cursos: las páginas públicas (se indexan). La plataforma es de Vorka; cada curso lo imparte una persona experta
// (hoy Ana Laura Hernández, de Oleynick Center) y su marca vive en la portada del curso y en su ficha, no en el sitio.
//   /learn/cursos/                       la biblioteca: buscador, categorías, todos los cursos, quién enseña y «Enseña en Vorka»
//   /learn/cursos/<slug>/                la página de venta de un curso (se puede mandar sola: para quién es, temario, niveles…)
//   /learn/cursos/instructores/<slug>/   la ficha de quien enseña, con sus cursos
import { esc } from '../paginas.js';
import { pesos } from '../util.js';
import { listaCursos, listaInstructores, slugCategoria, leccionGratis, materialesDe, precioMeses, ORDEN_NIVELES } from './catalogo.js';
import { unidadesDeNivel, diaDeUnidad } from './acceso.js';
import { BASE, APP, I, landing, LOGO_OC, WA_ENSENA } from './vista.js';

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
export const PREVENTA = c => `Preventa: los videos se están grabando. Al inscribirte entras a la app con tu nivel activo y cada unidad se publica en cuanto ${c.instructora.nombre} la graba; te avisamos por correo.`;

export const rutaInstructor = i => `${BASE}/instructores/${i.slug}/`;
const quien = (i, { titulo = 'Quién imparte el curso' } = {}) => `<div class="w ana-b">
  <img src="${i.foto}" alt="${esc(i.nombre)}" width="506" height="633" loading="lazy">
  <div>
    <p class="sobre">${esc(titulo)}</p>
    <h2 class="h2e">${nombreEm(i.nombre)}</h2>
    <p class="cargo-e">${esc(i.cargo)}${i.aliado ? ` · ${esc(i.aliado.nombre)}` : ''}</p>
    <p class="bio-e">${esc(i.bio)}</p>
    <dl class="hechos">${i.datos.map(([n, t]) => `<div><dt>${esc(n)}</dt><dd>${esc(t)}</dd></div>`).join('')}</dl>
    <p class="bts-r"><a class="br2" href="${rutaInstructor(i)}">Ver su perfil y sus cursos</a>${i.aliado ? `<a class="lnk" href="${i.aliado.sitio}">${esc(i.aliado.nombre)} →</a>` : ''}</p>
  </div>
</div>`;

// Tarjeta de un curso (biblioteca, ficha de instructor y «más cursos»)
const tarjeta = (c, pagados = {}) => {
  const mio = pagados[c.slug]?.nivel, i = c.instructora;
  const busca = [c.titulo, c.subtitulo, c.categoria, c.para, i.nombre, i.aliado?.nombre, ...c.unidades.map(u => u.titulo)].join(' ').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  return `<article class="vk-c" data-t="${esc(busca)}" data-c="${slugCategoria(c.categoria)}">
  <a class="vk-c-f" href="${BASE}/${c.slug}/" tabindex="-1" aria-hidden="true">${portada(c)}</a>
  <div class="vk-c-b">
    <p class="vk-c-k">${esc(c.categoria)} · ${esc(c.para.toLowerCase())}</p>
    <h3><a href="${BASE}/${c.slug}/">${esc(c.titulo)}</a></h3>
    <p class="vk-c-s">${esc(c.subtitulo)}</p>
    <a class="vk-por" href="${rutaInstructor(i)}"><img src="${i.foto}" alt="" width="32" height="32" loading="lazy"><span><b>${esc(i.nombre)}</b>${i.aliado ? `<small>${esc(i.aliado.nombre)}</small>` : ''}</span></a>
    <p class="vk-c-m">${unidadesDeNivel(c, 'esencial')} unidades en video · ${c.acceso_meses} meses de acceso · certificado con folio</p>
    <p class="vk-c-p">${mio ? `<span class="tag mio">Tu nivel: ${esc(c.niveles[mio].nombre)}</span><a href="${APP}/${c.slug}/">Ir a mi curso →</a>` : `<span class="tag">Clase 1 gratis</span><span>Desde <b>${sinMXN(c.niveles.esencial.precio)}</b></span>`}</p>
  </div>
</article>`;
};
const tarjetaEnsena = () => `<a class="vk-c vk-c-en" href="#ensena"><span class="vk-c-k">Próximos cursos</span><b>¿Sabes algo que otras personas quieren aprender?</b><span>Enseña en Vorka →</span></a>`;

// ---------- la biblioteca ----------
export function paginaCatalogo({ sesion, vista, pagados = {} } = {}) {
  const cursos = listaCursos(), gente = listaInstructores();
  const cats = [...new Map(cursos.map(c => [slugCategoria(c.categoria), c.categoria])).entries()];
  const mios = sesion ? cursos.filter(c => pagados[c.slug]?.nivel) : [];
  const cuerpo = `
<section class="vk-h"><div class="w vk-h-g">
  <div class="vk-h-t">
    <p class="sobre">Vorka Learn · Cursos en video</p>
    <h1>Aprende de quienes <span class="gr">viven de su oficio.</span></h1>
    <p class="lead">Cursos que Vorka produce junto con profesionales de México: un video por unidad, lecturas, ejercicios, exámenes y certificado con folio. La clase 1 de cada curso es gratis.</p>
    <form class="vk-bus" role="search" action="${BASE}/"><label class="sr" for="bq">Busca un curso</label>${I.lupa}<input id="bq" name="q" type="search" placeholder="Busca un curso o un tema" autocomplete="off"><button type="submit">Buscar</button></form>
    <p class="vk-fac"><span><b>Clase 1 gratis</b> solo con tu correo</span><span><b>Una cuenta</b> para todos tus cursos</span><span><b>A 3 y 6 meses</b> con tarjeta</span></p>
  </div>
  <div class="vk-pila" aria-hidden="true">${cursos.slice(0, 3).map((c, k) => `<a href="${BASE}/${c.slug}/" tabindex="-1" class="p${k}">${portada(c, true)}</a>`).join('')}</div>
</div></section>
${mios.length ? `<p class="tuyos"><span class="w">Tienes ${mios.length === 1 ? 'un curso' : `${mios.length} cursos`}: ${mios.map(c => `<a href="${APP}/${c.slug}/">${esc(c.titulo)}</a>`).join(', ')}. <a href="${APP}/">Ir a la app →</a></span></p>` : ''}
<section class="sec-v" id="cursos"><div class="w" id="biblioteca">
  <div class="vk-sh"><div><p class="sobre">Explora</p><h2 class="h2e">Todos los cursos</h2></div><p id="bcuenta" class="vk-n">${cursos.length} cursos</p></div>
  <div class="vk-cats" role="group" aria-label="Categorías"><button type="button" data-cat="todos" aria-pressed="true">Todos</button>${cats.map(([k, t]) => `<button type="button" data-cat="${k}" aria-pressed="false">${esc(t)}</button>`).join('')}</div>
  <div class="vk-grid" data-bib>${cursos.map(c => tarjeta(c, pagados)).join('')}${tarjetaEnsena()}</div>
  <p class="vk-vacio" id="bvacio" hidden>No encontramos cursos con esa búsqueda. Prueba con otra palabra o <a href="#ensena">propón un curso</a>.</p>
</div></section>
<section class="sec-v gris" id="instructores"><div class="w vk-ins">
  <div><p class="sobre">Quién enseña</p><h2 class="h2e">Personas con <em>trayectoria comprobable</em></h2>
    <p class="txt">Cada curso lo imparte alguien que vive de lo que enseña. Vorka lo produce con esa persona: temario, material de apoyo, exámenes, la app y los certificados.</p></div>
  <div class="vk-ins-l">${gente.map(i => `<a class="vk-in" href="${rutaInstructor(i)}"><img src="${i.foto}" alt="" width="120" height="150" loading="lazy"><span><b>${esc(i.nombre)}</b><small>${esc(i.cargo)}</small>${i.aliado ? `<small class="al">${LOGO_OC}${esc(i.aliado.nombre)}</small>` : ''}<em>${i.cursos.length === 1 ? '1 curso' : `${i.cursos.length} cursos`} →</em></span></a>`).join('')}</div>
</div></section>
<section class="sec-v" id="ensena"><div class="w"><div class="vk-en">
  <div><p class="sobre">Enseña en Vorka</p><h2 class="h2e">Tú pones lo que sabes. <em>Vorka arma el curso.</em></h2>
    <p class="txt">Grabas un video por unidad con tu experiencia. Nosotros preparamos lo demás y lo vendemos en Vorka Learn con tu nombre.</p>
    <p class="bts-r"><a class="br" href="${WA_ENSENA}">Platícanos tu curso</a></p></div>
  <ul>${[['Temario', 'Lo armamos contigo a partir de tu programa o tu taller.'], ['Material de cada unidad', 'Lecturas de apoyo, ejercicios prácticos y exámenes.'], ['La app y los cobros', 'Pagos con tarjeta, OXXO o a meses, y acceso con el correo de cada alumno.'], ['Certificados con folio', 'Constancia y diploma verificables en línea.']].map(([t, d]) => `<li><b>${t}</b><span>${d}</span></li>`).join('')}</ul>
</div></div></section>
<section class="sec-v gris" id="preguntas"><div class="w faq-e">
  <h2 class="h2e">Preguntas <em>frecuentes</em></h2>
  <div>
    <details><summary>¿La clase 1 es gratis de verdad?</summary><p>Sí, en todos los cursos. Entras solo con tu correo: te llega un código de 6 dígitos y la ves completa, sin tarjeta.</p></details>
    <details><summary>¿Una cuenta me sirve para varios cursos?</summary><p>Sí. Es la misma cuenta de Vorka Learn: cada curso que compras aparece en tu app, con tu avance y tus certificados.</p></details>
    <details><summary>¿Puedo pagar a meses?</summary><p>Sí, a 3 o 6 meses con tarjeta de crédito mexicana. De contado, con tarjeta de crédito o débito, u OXXO.</p></details>
    <details><summary>¿Cómo se comprueba un certificado?</summary><p>Cada constancia y diploma tiene un folio único y una página donde cualquiera puede comprobarlo.</p></details>
    <details><summary>¿Quién está detrás de Vorka Learn?</summary><p>Vorka México, consultora de estrategia, liderazgo y comunicación. Además de los cursos, en <a href="/learn/">Vorka Learn</a> hay guías gratis para tu examen, tu beca, tu dinero y tu negocio.</p></details>
  </div>
</div></section>`;
  return landing({ titulo: 'Cursos en video con certificado · Vorka Learn', cuerpo, sesion, vista, web: true, canonico: `${BASE}/`,
    descripcion: 'Cursos en video que Vorka produce con profesionales de México, con certificado con folio. La clase 1 de cada curso es gratis, sin tarjeta.' });
}

// ---------- ficha de quien enseña ----------
export function paginaInstructor(i, { sesion, vista, pagados = {} } = {}) {
  const cuerpo = `
<section class="sec-v">${quien(i, { titulo: 'Imparte cursos en Vorka Learn' }).replace(/<p class="bts-r">.*?<\/p>/s, i.aliado ? `<p class="bts-r"><a class="br2" href="${i.aliado.sitio}">Conoce ${esc(i.aliado.nombre)}</a></p>` : '')}</section>
<section class="sec-v gris"><div class="w"><div class="vk-sh"><div><p class="sobre">Sus cursos</p><h2 class="h2e">Aprende con <em>${esc(i.nombre.split(' ')[0])} ${esc(i.nombre.split(' ').slice(1, 2).join(''))}</em></h2></div><p class="vk-n">${i.cursos.length === 1 ? '1 curso' : `${i.cursos.length} cursos`}</p></div>
  <div class="vk-grid">${i.cursos.map(c => tarjeta(c, pagados)).join('')}</div></div></section>`;
  return landing({ titulo: `${i.nombre} · Cursos en Vorka Learn`, cuerpo, sesion, vista, web: true, canonico: rutaInstructor(i), imagen: '',
    descripcion: `${i.nombre}, ${i.cargo.toLowerCase()}. Sus cursos en video en Vorka Learn.` });
}

// ---------- un curso ----------
const FAQ = (c, venta) => [
  ['¿La primera clase de verdad es gratis?', 'Sí. Creas tu cuenta solo con tu correo (te llega un código de 6 dígitos) y la ves completa. No te pedimos tarjeta ni ningún pago.'],
  ...(venta ? [['¿Ya están los videos?', esc(PREVENTA(c))]] : []),
  ['¿Dónde veo el curso?', 'En la app de Vorka Learn, desde tu celular o tu computadora. Entras con tu correo, sin contraseña, y es la misma cuenta para todos los cursos.'],
  ['¿Cómo funciona el nivel Esencial?', `Al inscribirte se abren la Bienvenida y la unidad 1. Cada ${diaDeUnidad(2)} días se libera la siguiente, hasta completar las ${unidadesDeNivel(c, 'esencial')}. En Profesional y Certificación todas las unidades están abiertas desde el primer día.`],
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
  const otros = listaCursos().filter(x => x.slug !== c.slug);
  const unidad = u => `<details class="ue${u.lecciones.some(l => l.gratis) ? ' gratis' : ''}">
    <summary><span class="k">${u.n === 0 ? '·' : String(u.n).padStart(2, '0')}</span><span class="ut"><b>${esc(u.titulo)}</b><small>${esc(u.resumen)}</small></span><span class="t">${u.lecciones.length ? (u.lecciones[0].gratis ? 'Gratis' : '1 video') : 'Por grabar'}</span></summary>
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
<section class="vc-h"><div class="w vc-h-g">
  <div class="vc-h-t">
    <nav class="migas" aria-label="Ruta"><a href="${BASE}/">Cursos</a><span>/</span><a href="${BASE}/?cat=${slugCategoria(c.categoria)}">${esc(c.categoria)}</a></nav>
    <p class="sobre">Curso en video · ${esc(c.para.toLowerCase())}</p>
    <h1>${esc(partes(c)[0])} <span class="gr">${esc(partes(c)[1])}</span></h1>
    <p class="lead">${esc(c.subtitulo)}</p>
    <a class="vk-por g" href="${rutaInstructor(c.instructora)}"><img src="${c.instructora.foto}" alt="" width="44" height="44"><span><small>Lo imparte</small><b>${esc(c.instructora.nombre)}</b>${c.instructora.aliado ? `<small>${esc(c.instructora.cargo)} · ${esc(c.instructora.aliado.nombre)}</small>` : ''}</span></a>
    <ul class="vc-dat"><li><b>${base.length}</b> unidades en video</li><li><b>${c.acceso_meses}</b> meses de acceso</li><li><b>Certificado</b> con folio</li></ul>
    <p class="precio-h">${tiene ? `Tu nivel: <b>${esc(c.niveles[tiene].nombre)}</b>` : `Desde <b>${sinMXN(c.niveles.esencial.precio)} MXN</b> · o a 3 y 6 meses`}</p>
    <div class="bts-r">${cta}</div>
    ${tiene ? '' : '<p class="mini-h">La clase 1 es gratis: solo tu correo, sin tarjeta.</p>'}
  </div>
  <div class="vc-f">${portada(c, true)}
    <a class="ch-clase" href="${rutaGratisApp(c)}"><span class="pl">${I.play}</span><span><small>Clase 1${tiene ? '' : ' · gratis'}</small>${esc(g.leccion.titulo)}</span></a></div>
</div></section>

<section class="cita-e"><div class="w"><blockquote>${esc(c.gancho)}</blockquote><p>${esc(c.instructora.nombre)}, ${esc(c.marca)}</p></div></section>

<section class="sec-e"><div class="w">
  <h2 class="h2e">¿Para <em>quién</em> es?</h2>
  <div class="tres">${Object.values(c.niveles).map(n => `<div><b>${esc(n.para)}</b><p>Nivel ${esc(n.nombre)}: ${esc(n.incluye[0].charAt(0).toLowerCase() + n.incluye[0].slice(1))}.</p></div>`).join('')}</div>
  ${otros.length ? `<p class="otro">¿Lo buscas ${esc(otros[0].para.toLowerCase())}? Mira <a href="${BASE}/${otros[0].slug}/">${esc(otros[0].titulo)}</a>.</p>` : ''}
</div></section>

<section class="sec-e crema" id="temario"><div class="w dos-e">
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

<section class="sec-e crema" id="niveles"><div class="w">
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

<section class="sec-e crema"><div class="w faq-e">
  <h2 class="h2e">Lo que más <em>nos preguntan</em></h2>
  <div>${FAQ(c, venta).map(([q, r]) => `<details><summary>${esc(q)}</summary><p>${r}</p></details>`).join('')}</div>
</div></section>

${otros.length ? `<section class="sec-e"><div class="w"><div class="vk-sh"><div><p class="sobre">Más en Vorka Learn</p><h2 class="h2e">Otros <em>cursos</em></h2></div><a class="lnk" href="${BASE}/">Ver todos →</a></div><div class="vk-grid">${otros.slice(0, 3).map(x => tarjeta(x)).join('')}</div></div></section>` : ''}
${tiene ? '' : `<section class="fin-e"><div class="w"><p class="sobre">Empieza hoy</p><h2 class="h2e">La clase 1 es <em>gratis</em></h2><p class="txt">${esc(g.leccion.titulo)}. Solo necesitas tu correo.</p><div class="bts-r"><a class="br" href="${rutaGratisApp(c)}">Ver la clase 1</a><a class="br2" href="#niveles">Niveles y precios</a></div></div></section>`}`;
  const fija = tiene ? '' : `<div class="fija-e"><span><b>Clase 1 gratis</b><small>Sin tarjeta · desde ${sinMXN(c.niveles.esencial.precio)}</small></span><a class="br" href="${rutaGratisApp(c)}">Verla</a></div>`;
  return landing({ titulo: `Curso de ${c.titulo} en video · ${c.para} · Vorka Learn`, cuerpo, fija, sesion, vista, web: true, canonico: `${BASE}/${c.slug}/`,
    descripcion: `${c.subtitulo} Con ${c.instructora.nombre}. Primera clase gratis, sin tarjeta.` });
}
