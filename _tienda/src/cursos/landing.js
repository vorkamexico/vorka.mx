// Vorka Learn · Cursos: las landings públicas (se indexan), como la del Club.
//   /learn/cursos/          los cursos (Imagen Personal para mujeres, Imagen Masculina para hombres)
//   /learn/cursos/<slug>/   todo del curso: qué aprendes, temario, quién enseña, niveles y precios, certificación y preguntas
// Aquí se vende y se explica. La app (/learn/cursos/app/) ya no repite nada de esto: adentro solo hay clases, avance y perfil.
import { esc } from '../paginas.js';
import { pesos } from '../util.js';
import { listaCursos, leccionGratis, minutosDe, precioMeses, ORDEN_NIVELES } from './catalogo.js';
import { unidadesDeNivel, diaDeUnidad } from './acceso.js';
import { BASE, APP, I, landing } from './vista.js';

const sinMXN = cent => pesos(cent).replace(' MXN', '');
const et = t => `<p class="et">${esc(t)}</p>`;
const horas = c => { const m = c.unidades.filter(u => !u.avanzada).reduce((s, u) => s + minutosDe(u), 0); return `${Math.round(m / 6) / 10} h`; };
export const rutaGratisApp = c => `${APP}/${c.slug}/clase/${leccionGratis(c).leccion.id}/`;
const SIN = `<p class="sin osc"><span>${I.regalo} Clase 1 gratis</span><span>${I.tarjeta} Sin tarjeta</span><span>${I.correo} Solo tu correo</span></p>`;
export const portada = (c, grande = false) => `<span class="port${grande ? ' g' : ''}" style="--a:${c.tema[0]};--b:${c.tema[1]}"><small>${esc(c.para)}</small><b>${esc(c.titulo)}</b></span>`;

// ---------- catálogo ----------
export function paginaCatalogo({ sesion, vista } = {}) {
  const cursos = listaCursos();
  const cuerpo = `<div class="entra">
<section class="hero"><div class="hero-g"><div>
  <p class="et">Vorka Learn · Cursos en video</p>
  <h1>Tu imagen, <b>con método</b></h1>
  <p class="l">Dos cursos completos en video con ${esc(cursos[0].instructora.nombre)}: uno para mujeres y uno para hombres. Unidades cortas, ejercicios y certificado verificable. La primera clase es gratis.</p>
  ${SIN}
  <div class="bts">${cursos.map(c => `<a class="btn${c === cursos[0] ? ' claro' : '2'}" href="${BASE}/${c.slug}/">${esc(c.titulo)}</a>`).join('')}</div>
</div>
<div class="dos-c">${cursos.map(c => `<a href="${BASE}/${c.slug}/" aria-label="${esc(c.titulo)}">${portada(c, true)}</a>`).join('')}</div>
</div></section>
<section class="sec">${et('Cursos')}<h2 class="sec-t">Elige <b>tu curso</b></h2>
<div class="dos-c">${cursos.map(c => `<a href="${BASE}/${c.slug}/"><div class="card">${portada(c)}
  <h3>${esc(c.titulo)}</h3><p>${esc(c.subtitulo)}</p>
  <p>${unidadesDeNivel(c, 'esencial')} unidades · ${horas(c)} de video · desde ${sinMXN(c.niveles.esencial.precio)}</p>
  <span class="pie"><span class="chip ok">${I.regalo} Clase 1 gratis</span><span>Ver el curso ${I.flecha}</span></span></div></a>`).join('')}</div></section>
${comoFunciona()}
</div>`;
  return landing({ titulo: 'Cursos de imagen personal y masculina en video · Vorka Learn', cuerpo, sesion, vista, canonico: `${BASE}/`,
    descripcion: 'Cursos en video de Imagen Personal (mujeres) e Imagen Masculina (hombres) con Ana Laura Hernández. La primera clase es gratis, sin tarjeta.' });
}

const comoFunciona = c => `<section class="sec">${et('Cómo funciona')}<h2 class="sec-t">Pruébalo gratis, <b>sigue si te gusta</b></h2>
<div class="pasos">
  <div class="paso"><h3>Entra con tu correo</h3><p>Te mandamos un código de 6 dígitos. Sin contraseña y sin tarjeta.</p></div>
  <div class="paso"><h3>Ve la clase 1 completa</h3><p>${c ? `${esc(leccionGratis(c).leccion.titulo)}, con ${esc(c.instructora.nombre)}.` : 'La primera clase de cada curso es tuya, sin pagar nada.'}</p></div>
  <div class="paso"><h3>Elige tu nivel</h3><p>De contado con tarjeta u OXXO, o a 3 o 6 meses con tarjeta de crédito. Tu avance se queda.</p></div>
</div></section>`;

// ---------- un curso ----------
const FAQ = c => [
  ['¿La primera clase de verdad es gratis?', 'Sí. Creas tu cuenta solo con tu correo (te llega un código de 6 dígitos) y la ves completa. No te pedimos tarjeta ni ningún pago. Desde la misma cuenta desbloqueas el curso cuando quieras.'],
  ['¿Dónde veo el curso?', 'En la app de Vorka Learn, desde tu celular o tu computadora. Puedes instalarla en tu pantalla de inicio. Entras con tu correo, sin contraseña.'],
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
  const unidad = u => `<details class="u${u.lecciones.some(l => l.gratis) ? ' gratis' : ''}">
    <summary><span class="k">${u.n}</span><span><h3>${esc(u.titulo)}</h3><p>${esc(u.resumen)}</p></span>
    <span class="t">${u.lecciones.length ? `<b>${u.lecciones.length} ${u.lecciones.length === 1 ? 'clase' : 'clases'}</b>~${minutosDe(u)} min` : '<b>Certificación</b>Por grabar'}</span></summary>
    ${u.lecciones.length ? `<ol>${u.lecciones.map(l => `<li><b style="font-weight:550">${esc(l.titulo)}</b>${l.gratis ? '<span class="chip ok">Gratis</span>' : `<span>${l.min} min</span>`}</li>`).join('')}</ol>` : ''}
  </details>`;
  const pagar = k => `${APP}/${c.slug}/pagar/?nivel=${k}`;
  const boton = (k, n) => {
    if (tiene === k) return `<a class="btn2" href="${APP}/${c.slug}/">${I.check} Tu nivel · Ir al curso</a>`;
    if (tiene && ORDEN_NIVELES.indexOf(k) < actual) return `<span class="chip gris" style="align-self:flex-start;margin-top:10px">Incluido en tu nivel</span>`;
    if (!venta) return `<a class="${n.destacado ? 'btn claro' : 'btn2'}" href="${rutaGratisApp(c)}">Empieza gratis</a>`;
    return `<a class="${n.destacado ? 'btn claro' : 'btn2'}" href="${pagar(k)}">${tiene ? `Subir a ${esc(n.nombre)}` : 'Inscribirme'}</a>`;
  };
  const cta = tiene ? `<a class="btn claro" href="${APP}/${c.slug}/">Ir a mi curso ${I.flecha}</a>`
    : `<a class="btn claro" href="${rutaGratisApp(c)}">Ver la clase 1 gratis ${I.flecha}</a><a class="btn2" href="#niveles">Niveles y precios</a>`;
  const cuerpo = `<div class="entra">
<a class="volver" href="${BASE}/">${I.atras} Cursos</a>
<section class="hero"><div class="hero-g"><div>
  <p class="et">Curso en video · ${esc(c.para.toLowerCase())} · con ${esc(c.instructora.nombre)}</p>
  <h1>Curso de <b>${esc(c.titulo)}</b></h1>
  <p class="l">${esc(c.subtitulo)} Basado en el taller presencial de ${esc(c.marca)}, ahora a tu ritmo.</p>
  ${tiene ? '' : SIN}
  <div class="bts">${cta}</div>
</div>
<a class="tv" href="${rutaGratisApp(c)}" aria-label="Ver la clase gratis"><img src="${c.instructora.foto}" alt="${esc(c.instructora.nombre)}"><span class="play">${I.play}</span><span class="t"><span class="chip ok">Gratis · sin tarjeta</span><b>Clase 1 · ${esc(g.leccion.titulo)}</b></span></a>
</div></section>

<section class="sec"><div class="card" style="padding:22px"><p style="font-size:clamp(19px,2.4vw,24px);font-weight:720;letter-spacing:-.02em;line-height:1.3">${esc(c.gancho)}</p></div></section>

${comoFunciona(c)}

<section class="sec" id="temario">${et('Temario')}<h2 class="sec-t">${base.length} unidades, <b>del diagnóstico al proyecto final</b></h2>
<p class="nota" style="margin:-6px 0 14px">${horas(c)} de video en clases cortas. En Esencial se libera una unidad cada ${diaDeUnidad(2)} días.</p>
<div class="tem">${base.map(unidad).join('')}</div>
<p class="grupo">${I.medalla} ${avz.length} unidades avanzadas <small>· solo en Certificación</small></p>
<div class="tem">${avz.map(unidad).join('')}</div></section>

<section class="sec">${et('Quién enseña')}
<div class="card inst" style="margin-top:12px"><img src="${c.instructora.foto}" alt="${esc(c.instructora.nombre)}" loading="lazy"><div>
  <h3>${esc(c.instructora.nombre)}</h3><p>${esc(c.instructora.cargo)}. ${esc(c.instructora.bio)}</p>
</div></div>
<div class="cifras">${c.instructora.datos.map(([n, t]) => `<div class="cifra"><b>${esc(n)}</b><span>${esc(t)}</span></div>`).join('')}</div></section>

<section class="sec" id="niveles">${et('Niveles')}<h2 class="sec-t">Elige hasta dónde <b>quieres llegar</b></h2>
<p class="nota" style="margin:-6px 0 14px">Un solo pago por ${c.acceso_meses} meses de acceso. Antes de pagar puedes ver la clase 1 gratis. Si después quieres más, subes de nivel pagando la diferencia.</p>
<div class="nvs">${Object.entries(c.niveles).map(([k, n]) => `<div class="nv${n.destacado ? ' dest' : ''}">
  <span class="nom">${esc(n.nombre)}</span>
  <span class="pr">${sinMXN(n.precio)}<small> MXN</small></span>
  <span class="sub">${n.nota ? `<b>${esc(n.nota)}</b>` : `o 6 pagos de ${sinMXN(precioMeses(n.precio) / 6)} a meses`} · ${unidadesDeNivel(c, k)} unidades</span>
  <ul>${n.incluye.map(t => `<li>${I.check}<span>${esc(t)}</span></li>`).join('')}</ul>
  <span class="para">${esc(n.para)}</span>
  ${boton(k, n)}
</div>`).join('')}</div>
<div class="letra"><span>Precios con IVA incluido.</span><span><b>Fundadores:</b> ${c.fundadoras.descuento} % de descuento para los primeros ${c.fundadoras.lugares} lugares.</span><span><b>A meses:</b> 3 o 6 pagos con tarjeta de crédito; el precio a meses incluye el costo del banco.</span></div>
<p class="nota" style="margin-top:8px">${venta ? 'El pago es con Stripe y entras directo a la app con tu curso abierto.' : 'La inscripción abre con la generación de fundadores. La clase 1 ya se puede ver gratis.'}</p></section>

<section class="sec">${et('Certificación')}<h2 class="sec-t">Tres escalones, <b>cada uno verificable</b></h2>
<div class="cert">
  <div class="ce">${I.doc}<h3>Constancia de finalización</h3><p>Se emite sola al terminar todas las unidades de tu nivel.</p><p class="req"><b>Requisito:</b> ver todas las clases y sacar 8 o más en cada examen.</p></div>
  <div class="ce">${I.medalla}<h3>${esc(c.diploma)}, ${esc(c.marca)}</h3><p>${esc(c.instructora.nombre)} o su equipo revisan tu proyecto final: una asesoría real con su carpeta de evidencias.</p><p class="req"><b>Requisito:</b> proyecto final aprobado. Incluido en Profesional.</p></div>
  <div class="ce top">${I.escudo}<h3>Certificación SDES 479</h3><p>Presentas tu carpeta ante un evaluador externo. El nivel Certificación te prepara para esa evaluación.</p><p class="req"><b>Requisito:</b> evaluación aprobada. El costo de la certificación se paga aparte.</p></div>
</div></section>

<section class="sec">${et('Preguntas')}<h2 class="sec-t">Lo que <b>más nos preguntan</b></h2>
<div class="faq">${FAQ(c).map(([q, r]) => `<details><summary>${esc(q)}</summary><p>${r}</p></details>`).join('')}</div></section>
</div>`;
  const fija = tiene ? '' : `<div class="fija"><span><b>Clase 1 gratis</b><small>Sin tarjeta · desde ${sinMXN(c.niveles.esencial.precio)}</small></span><a class="btn claro chico" href="${rutaGratisApp(c)}">Verla gratis</a></div>`;
  return landing({ titulo: `Curso de ${c.titulo} en video · ${c.para} · Vorka Learn`, cuerpo, fija, sesion, vista, canonico: `${BASE}/${c.slug}/`,
    descripcion: `${c.subtitulo} Con ${c.instructora.nombre}. Primera clase gratis, sin tarjeta.` });
}
