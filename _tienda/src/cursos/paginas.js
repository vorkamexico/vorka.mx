// Vorka Learn · Cursos: pantallas de la app (inicio, curso, clase, Mis cursos). Todas dentro de documento() (vista.js):
// nada de la tienda. Lo primero que se entiende en cada pantalla: la clase 1 es gratis, sin tarjeta, solo con tu correo.
import { esc } from '../paginas.js';
import { pesos } from '../util.js';
import { listaCursos, leccionGratis, minutosDe, precioMeses, ORDEN_NIVELES } from './catalogo.js';
import { mapaCurso, unidadesDeNivel, diaDeUnidad } from './acceso.js';
import { BASE, I, documento } from './vista.js';

export { BASE };
const rutaCurso = c => `${BASE}/${c.slug}/`;
const rutaClase = (c, id) => `${BASE}/${c.slug}/clase/${id}/`;
const rutaGratis = c => rutaClase(c, leccionGratis(c).leccion.id);
const fechaLarga = s => new Date(`${s}T12:00:00Z`).toLocaleDateString('es-MX', { day: 'numeric', month: 'long', timeZone: 'UTC' });
const horas = c => { const m = c.unidades.filter(u => !u.avanzada).reduce((s, u) => s + minutosDe(u), 0); return `${Math.round(m / 6) / 10} h`; };
const sinMXN = cent => pesos(cent).replace(' MXN', '');
const et = t => `<p class="et">${esc(t)}</p>`;
const SIN = (osc = false) => `<p class="sin${osc ? ' osc' : ''}"><span>${I.regalo} Clase 1 gratis</span><span>${I.tarjeta} Sin tarjeta</span><span>${I.correo} Solo tu correo</span></p>`;

// Avance de una inscripción en un curso (para tarjetas y Mis cursos)
function avance(c, insc, hoy) {
  const m = mapaCurso(c, insc, hoy);
  const vis = m.unidades.filter(u => u.lecciones.length);
  const total = vis.reduce((s, u) => s + u.lecciones.length, 0), abiertas = vis.reduce((s, u) => s + u.lecciones.filter(l => l.ok).length, 0);
  const sigue = m.unidades.flatMap(u => u.lecciones).find(l => l.ok) || leccionGratis(c).leccion;
  return { m, total, abiertas, sigue, nivel: insc?.nivel ? c.niveles[insc.nivel].nombre : 'Cuenta gratis' };
}

const tarjetaCurso = (c, insc, hoy) => {
  if (insc) {
    const a = avance(c, insc, hoy);
    return `<a class="curso" href="${rutaClase(c, a.sigue.id)}"><span class="img"><img src="${c.instructora.foto}" alt="" loading="lazy"></span>
      <span><span class="chip${insc.nivel ? '' : ' ok'}">${esc(a.nivel)}</span><h3>${esc(c.titulo)}</h3><p>con ${esc(c.instructora.nombre)} · ${a.abiertas} de ${a.total} clases disponibles</p>
      <span class="barra"><span style="width:${a.total ? Math.round(a.abiertas / a.total * 100) : 0}%"></span></span>
      <span class="pie"><span>${insc.nivel === 'esencial' && a.m.siguiente ? `Siguiente unidad: ${fechaLarga(a.m.siguiente.libera)}` : insc.nivel ? 'Tu curso' : 'Tu clase gratis te espera'}</span><span>${insc.nivel ? 'Seguir' : 'Ver clase 1'} ${I.flecha}</span></span></span></a>`;
  }
  return `<a class="curso" href="${rutaCurso(c)}"><span class="img"><img src="${c.instructora.foto}" alt="" loading="lazy"></span>
    <span><span class="chip ok">${I.regalo} Clase 1 gratis</span><h3>${esc(c.titulo)}</h3><p>con ${esc(c.instructora.nombre)} · ${unidadesDeNivel(c, 'esencial')} unidades · ${horas(c)} de video</p>
    <span class="pie"><span>Desde ${sinMXN(c.niveles.esencial.precio)}</span><span>Ver el curso ${I.flecha}</span></span></span></a>`;
};

// ---------- inicio ----------
export function paginaInicio({ sesion, inscripcion, inscripcionDe, hoy, vista } = {}) {
  const cursos = listaCursos(), c0 = cursos[0];
  const de = inscripcionDe || (() => inscripcion);
  const cuerpo = inscripcion
    ? `<div class="entra">
  ${et('Vorka Learn')}<h1 class="pag-t">Sigue <b>aprendiendo</b></h1>
  <div class="lista" style="margin-top:20px">${cursos.map(c => tarjetaCurso(c, de(c), hoy)).join('')}</div>
  <section class="sec">${et('Cursos')}<h2 class="sec-t">Todos los <b>cursos</b></h2>
  <div class="lista dos">${cursos.map(c => tarjetaCurso(c, null, hoy)).join('')}<div class="pronto"><b>Más cursos en camino</b>Cada curso lo da una persona experta, con la misma app y el mismo certificado.</div></div></section>
</div>`
    : `<div class="entra">
  <section class="hero"><div class="hero-g"><div>
    <p class="et">Vorka Learn · Cursos en video</p>
    <h1>Aprende con quien <b>sabe hacerlo</b></h1>
    <p class="l">Cursos completos en video, con unidades, ejercicios y certificado verificable. Entra gratis y ve la primera clase de cualquier curso.</p>
    ${SIN(true)}
    <div class="bts"><a class="btn claro" href="${rutaGratis(c0)}">Ver la clase 1 gratis ${I.flecha}</a></div>
  </div>
  <a class="tv" href="${rutaGratis(c0)}" aria-label="Ver la clase gratis de ${esc(c0.titulo)}"><img src="${c0.instructora.foto}" alt=""><span class="play">${I.play}</span><span class="t"><span class="chip ok">Gratis</span><b>${esc(c0.titulo)}<br><small style="font-weight:500;opacity:.75">con ${esc(c0.instructora.nombre)}</small></b></span></a>
  </div></section>
  <section class="sec">${et('Cómo funciona')}<h2 class="sec-t">Entras gratis, <b>sigues si te gusta</b></h2>
  <div class="pasos">
    <div class="paso"><h3>Crea tu cuenta gratis</h3><p>Solo tu correo: te mandamos un código de 6 dígitos. Sin contraseña y sin tarjeta.</p></div>
    <div class="paso"><h3>Ve la clase 1 completa</h3><p>La primera clase de cada curso es tuya, sin pagar nada.</p></div>
    <div class="paso"><h3>Si te gusta, elige tu nivel</h3><p>Solo entonces pagas: de contado con tarjeta u OXXO, o a 3 o 6 meses con tarjeta de crédito.</p></div>
  </div></section>
  <section class="sec">${et('Cursos')}<h2 class="sec-t">Elige tu <b>curso</b></h2>
  <div class="lista dos">${cursos.map(c => tarjetaCurso(c, null, hoy)).join('')}<div class="pronto"><b>Más cursos en camino</b>Cada curso lo da una persona experta, con la misma app y el mismo certificado.</div></div></section>
</div>`;
  return documento({ titulo: 'Cursos', tab: 'inicio', sesion, vista, cuerpo, descripcion: 'Cursos completos en video con certificado verificable. La primera clase es gratis, sin tarjeta.' });
}

// ---------- curso ----------
const FAQ = c => [
  ['¿La primera clase de verdad es gratis?', 'Sí. Creas tu cuenta solo con tu correo (te llega un código de 6 dígitos) y la ves completa. No te pedimos tarjeta ni ningún pago. Desde la misma cuenta desbloqueas el curso cuando quieras.'],
  ['¿Cómo funciona el nivel Esencial?', `Al inscribirte se abren la Bienvenida y la unidad 1. Cada ${diaDeUnidad(2)} días se libera la siguiente, hasta completar las ${unidadesDeNivel(c, 'esencial')}. En Profesional y Certificación todas las unidades están abiertas desde el primer día.`],
  ['¿Cuánto tiempo tengo acceso?', `${c.acceso_meses} meses desde tu inscripción, en tu celular o computadora. Puedes instalar Vorka Learn como app.`],
  ['¿Puedo pagar a meses?', `Sí, en cualquier nivel, a 3 o 6 meses con tarjeta de crédito mexicana. El precio a meses incluye el costo que cobra el banco por diferir el pago (por ejemplo, Profesional: ${sinMXN(c.niveles.profesional.precio)} de contado o ${sinMXN(precioMeses(c.niveles.profesional.precio))} a meses: 6 pagos de ${sinMXN(precioMeses(c.niveles.profesional.precio) / 6)}). De contado puedes pagar con tarjeta de crédito o débito, u OXXO.`],
  ['¿Qué incluye Certificación?', `Todo lo de Profesional, las ${unidadesDeNivel(c, 'certificacion')} unidades (las 8 del curso y 8 avanzadas) y la preparación para la evaluación de SDES 479. <b>El precio no incluye el costo de la certificación</b>: ese pago se hace aparte, directo a la entidad que certifica.`],
  ['¿Puedo cambiar de nivel después?', 'Sí. Pagas solo la diferencia y conservas tu avance.'],
  ['¿Cómo se comprueba mi certificado?', 'Cada constancia y diploma tiene un folio único y una página donde cualquiera puede comprobarlo. Lo puedes agregar a LinkedIn en «Licencias y certificaciones».'],
];

export function paginaCurso(c, { sesion, inscripcion, hoy, vista, venta = false } = {}) {
  const actual = ORDEN_NIVELES.indexOf(inscripcion?.nivel);
  const g = leccionGratis(c);
  const base = c.unidades.filter(u => !u.avanzada), avz = c.unidades.filter(u => u.avanzada);
  const unidad = u => `<details class="u${u.lecciones.some(l => l.gratis) ? ' gratis' : ''}">
    <summary><span class="k">${u.n}</span><span><h3>${esc(u.titulo)}</h3><p>${esc(u.resumen)}</p></span>
    <span class="t">${u.lecciones.length ? `<b>${u.lecciones.length} ${u.lecciones.length === 1 ? 'clase' : 'clases'}</b>~${minutosDe(u)} min` : '<b>Certificación</b>Por grabar'}</span></summary>
    ${u.lecciones.length ? `<ol>${u.lecciones.map(l => `<li><b style="font-weight:550">${esc(l.titulo)}</b>${l.gratis ? '<span class="chip ok">Gratis</span>' : `<span>${l.min} min</span>`}</li>`).join('')}</ol>` : ''}
  </details>`;
  const nv = Object.entries(c.niveles);
  const tiene = inscripcion?.nivel;
  const cta = tiene ? `<a class="btn claro" href="${rutaClase(c, avance(c, inscripcion, hoy).sigue.id)}">Seguir mi curso ${I.flecha}</a>`
    : `<a class="btn claro" href="${rutaClase(c, g.leccion.id)}">Ver la clase 1 gratis ${I.flecha}</a><a class="btn2" href="#niveles">Niveles y precios</a>`;
  const cuerpo = `<div class="entra">
<a class="volver" href="${BASE}/">${I.atras} Cursos</a>
<section class="hero"><div class="hero-g"><div>
  <p class="et">Curso en video · con ${esc(c.instructora.nombre)}</p>
  <h1>Curso de <b>${esc(c.titulo)}</b></h1>
  <p class="l">${esc(c.subtitulo)} Basado en el taller presencial de ${esc(c.marca)}, ahora a tu ritmo.</p>
  ${tiene ? '' : SIN(true)}
  <div class="bts">${cta}</div>
</div>
<a class="tv" href="${rutaClase(c, g.leccion.id)}" aria-label="Ver la clase gratis"><img src="${c.instructora.foto}" alt="${esc(c.instructora.nombre)}"><span class="play">${I.play}</span><span class="t"><span class="chip ok">Gratis · sin tarjeta</span><b>Clase 1 · ${esc(g.leccion.titulo)}</b></span></a>
</div></section>

<section class="sec">${et('Cómo funciona')}<h2 class="sec-t">Pruébalo gratis, <b>sigue cuando quieras</b></h2>
<div class="pasos">
  <div class="paso"><h3>Entra con tu correo</h3><p>Te mandamos un código de 6 dígitos. Sin contraseña y sin tarjeta.</p></div>
  <div class="paso"><h3>Ve la clase 1 completa</h3><p>${esc(g.leccion.titulo)}, con ${esc(c.instructora.nombre)}.</p></div>
  <div class="paso"><h3>Elige tu nivel si te gusta</h3><p>Desde la misma cuenta. Tu avance se queda y obtienes tu certificado.</p></div>
</div></section>

<section class="sec" id="temario">${et('Temario')}<h2 class="sec-t">${base.length} unidades, <b>del diagnóstico al proyecto final</b></h2>
<p class="nota" style="margin:-6px 0 14px">${unidadesDeNivel(c, 'esencial')} unidades, ${horas(c)} de video en clases cortas. En Esencial se libera una unidad cada ${diaDeUnidad(2)} días.</p>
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
<div class="nvs">${nv.map(([k, n]) => `<div class="nv${n.destacado ? ' dest' : ''}">
  <span class="nom">${esc(n.nombre)}</span>
  <span class="pr">${sinMXN(n.precio)}<small> MXN</small></span>
  <span class="sub">${n.nota ? `<b>${esc(n.nota)}</b>` : `o 6 pagos de ${sinMXN(precioMeses(n.precio) / 6)} a meses`} · ${unidadesDeNivel(c, k)} unidades</span>
  <ul>${n.incluye.map(t => `<li>${I.check}<span>${esc(t)}</span></li>`).join('')}</ul>
  <span class="para">${esc(n.para)}</span>
  ${inscripcion?.nivel === k ? `<span class="chip ok" style="align-self:flex-start;margin-top:10px">${I.check} Tu nivel</span>` : venta && ORDEN_NIVELES.indexOf(k) < actual ? `<span class="chip gris" style="align-self:flex-start;margin-top:10px">Incluido en tu nivel</span>`
    : venta ? `<a class="${n.destacado ? 'btn claro' : 'btn2'}" href="${rutaCurso(c)}pagar/?nivel=${k}">${actual >= 0 ? `Subir a ${esc(n.nombre)}` : 'Inscribirme'}</a>`
    : `<a class="${n.destacado ? 'btn claro' : 'btn2'}" href="${rutaClase(c, g.leccion.id)}">Empieza gratis</a>`}
</div>`).join('')}</div>
<div class="letra"><span>Precios con IVA incluido.</span><span><b>Fundadoras:</b> ${c.fundadoras.descuento} % de descuento para las primeras ${c.fundadoras.lugares}.</span><span><b>A meses:</b> 3 o 6 pagos con tarjeta de crédito; el precio a meses incluye el costo del banco.</span></div>
<p class="nota" style="margin-top:8px">${venta ? 'Antes de inscribirte puedes ver la clase 1 gratis. El pago es con Stripe y regresas aquí con tu curso abierto.' : 'La inscripción abre con la generación de fundadoras. La clase 1 ya se puede ver gratis.'}</p></section>

<section class="sec">${et('Certificación')}<h2 class="sec-t">Tres escalones, <b>cada uno verificable</b></h2>
<div class="cert">
  <div class="ce">${I.doc}<h3>Constancia de finalización</h3><p>Se emite sola al terminar todas las unidades de tu nivel.</p><p class="req"><b>Requisito:</b> ver todas las clases y sacar 8 o más en cada examen.</p></div>
  <div class="ce">${I.medalla}<h3>Diploma de Asesora de Imagen Personal, ${esc(c.marca)}</h3><p>${esc(c.instructora.nombre)} o su equipo revisan tu proyecto final: una asesoría real con su carpeta de evidencias.</p><p class="req"><b>Requisito:</b> proyecto final aprobado. Incluido en Profesional.</p></div>
  <div class="ce top">${I.escudo}<h3>Certificación SDES 479</h3><p>Presentas tu carpeta ante un evaluador externo. El nivel Certificación te prepara para esa evaluación.</p><p class="req"><b>Requisito:</b> evaluación aprobada. El costo de la certificación se paga aparte.</p></div>
</div></section>

<section class="sec">${et('Preguntas')}<h2 class="sec-t">Lo que <b>más nos preguntan</b></h2>
<div class="faq">${FAQ(c).map(([q, r]) => `<details><summary>${esc(q)}</summary><p>${r}</p></details>`).join('')}</div></section>
</div>`;
  return documento({ titulo: c.titulo, tab: 'inicio', sesion, vista, cuerpo, descripcion: `${c.subtitulo} Primera clase gratis, sin tarjeta.` });
}

// ---------- clase ----------
function pantalla(c, l, ver, insc) {
  if (ver.ok) {
    if (l.video) return `<div class="pant" data-video="${esc(l.video)}"><span class="ic">${I.play}</span></div>`;
    return `<div class="pant"><div><span class="ic">${I.cam}</span><b>Video en grabación</b><p>Aquí va el video de esta clase en cuanto ${esc(c.instructora.nombre)} lo grabe. Ya tienes acceso.</p></div></div>`;
  }
  if (ver.motivo === 'cuenta') return `<div class="pant gratis"><div>
    <span class="chip ok">${I.regalo} Clase gratis</span>
    <b>Esta clase es gratis. Solo entra con tu correo.</b>
    <p>Te mandamos un código de 6 dígitos y la ves completa. No te pedimos tarjeta ni ningún pago.</p>
    <form class="alta" method="post" action="${BASE}/entrar/">
      <input type="hidden" name="accion" value="enviar"><input type="hidden" name="sigue" value="${esc(rutaClase(c, l.id))}">
      <label class="sr" for="alta-correo">Tu correo</label><input id="alta-correo" name="email" type="email" autocomplete="email" inputmode="email" placeholder="tu@correo.com" required maxlength="200">
      <button class="btn claro ancho" type="submit">Ver la clase gratis ${I.flecha}</button>
    </form>
    <p class="mini">Gratis · Sin tarjeta · Sin contraseña</p>
  </div></div>`;
  if (ver.motivo === 'por-liberar') return `<div class="pant"><div><span class="ic">${I.reloj}</span><b>Se libera el ${fechaLarga(ver.libera)}</b><p>En Esencial se abre una unidad cada ${diaDeUnidad(2)} días. ¿No quieres esperar? Con Profesional tienes todo abierto desde hoy.</p><a class="btn claro chico" href="${rutaCurso(c)}#niveles">Subir a Profesional</a></div></div>`;
  if (ver.motivo === 'proximamente') return `<div class="pant"><div><span class="ic">${I.cam}</span><b>Próximamente</b><p>Esta unidad está en grabación. Te avisamos por correo cuando esté lista.</p></div></div>`;
  const req = ver.requiere === 'certificacion' ? 'Certificación' : 'tu nivel';
  return `<div class="pant"><div><span class="ic">${I.candado}</span><b>${insc?.nivel ? `Incluida en ${req}` : 'Desbloquea el curso completo'}</b><p>${insc?.nivel ? 'Tu nivel no incluye esta unidad. Sube de nivel pagando solo la diferencia.' : insc ? `Ya tienes la clase 1 gratis. Elige tu nivel para seguir con las ${unidadesDeNivel(c, 'esencial')} unidades.` : `Empieza con la clase 1: es gratis, solo con tu correo. Después eliges tu nivel para seguir con las ${unidadesDeNivel(c, 'esencial')} unidades.`}</p><a class="btn claro chico" href="${insc ? `${rutaCurso(c)}#niveles` : rutaGratis(c)}">${insc ? 'Ver niveles' : 'Ver la clase 1 gratis'}</a></div></div>`;
}

function lado(c, a, actual, insc) {
  const est = u => {
    if (u.estado === 'abierta') return '';
    if (u.estado === 'por-liberar') return `<small>${I.reloj} ${fechaLarga(u.libera)}</small>`;
    if (u.estado === 'proximamente') return '<small>Próximamente</small>';
    if (u.estado === 'gratis') return '<small>1 gratis</small>';
    return `<small>${I.candado}${u.avanzada ? ' Certificación' : ''}</small>`;
  };
  const nivel = insc?.nivel ? c.niveles[insc.nivel].nombre : insc ? 'Cuenta gratis' : 'Sin cuenta';
  return `<aside class="lado" aria-label="Temario">
  <h2>${esc(c.titulo)}</h2>
  <p class="av">${esc(nivel)} · ${a.abiertas} de ${a.total} clases disponibles</p>
  <div class="barra"><span style="width:${a.total ? Math.round(a.abiertas / a.total * 100) : 0}%"></span></div>
  ${a.m.unidades.map(u => `<div class="ul"><h3><span>${u.n} · ${esc(u.titulo)}</span>${est(u)}</h3>
    ${u.lecciones.map(l => `<a href="${rutaClase(c, l.id)}"${l.id === actual ? ' aria-current="page"' : ''}${l.ok ? '' : ' class="cerrada"'}>${l.ok ? '<span class="bola"></span>' : I.candado}<span>${esc(l.titulo)}</span><small>${l.gratis ? 'Gratis' : `${l.min} min`}</small></a>`).join('')}
  </div>`).join('')}
  ${insc?.nivel === 'esencial' && a.m.siguiente ? `<div class="subir"><b>Siguiente unidad: ${fechaLarga(a.m.siguiente.libera)}</b>${esc(a.m.siguiente.titulo)}. Con Profesional se abre todo hoy.<a class="btn2" href="${rutaCurso(c)}#niveles">Subir de nivel</a></div>` : ''}
  ${!insc?.nivel ? `<div class="subir"><b>${insc ? 'Desbloquea el curso' : 'La clase 1 es gratis'}</b>${insc ? `Desde ${sinMXN(c.niveles.esencial.precio)}, o a 3 o 6 meses con tarjeta de crédito.` : 'Entra con tu correo, sin tarjeta, y vela completa.'}<a class="btn2" href="${insc ? `${rutaCurso(c)}#niveles` : `${BASE}/entrar/?sigue=${encodeURIComponent(rutaGratis(c))}`}">${insc ? 'Ver niveles' : 'Entrar gratis'}</a></div>` : ''}
</aside>`;
}

export function paginaClase(c, unidad, leccion, { sesion, inscripcion, hoy, vista } = {}) {
  const a = avance(c, inscripcion, hoy);
  const u = a.m.unidades.find(x => x.n === unidad.n), l = u.lecciones.find(x => x.id === leccion.id);
  const todas = a.m.unidades.flatMap(x => x.lecciones), i = todas.findIndex(x => x.id === l.id);
  const ant = todas[i - 1], sig = todas[i + 1];
  const cuerpo = `<div class="clase">
  <div>
    <a class="volver" href="${rutaCurso(c)}">${I.atras} ${esc(c.titulo)}</a>
    ${pantalla(c, l, l, inscripcion)}
    <h1>${esc(l.titulo)}</h1>
    <p class="meta">Unidad ${u.n} · ${esc(u.titulo)} · ${l.min} min${l.gratis ? ' · Clase gratis' : ''}</p>
    <div class="navc">
      ${ant ? `<a class="btn2" href="${rutaClase(c, ant.id)}">${I.atras} Anterior</a>` : '<span></span>'}
      ${sig ? `<a class="btn chico" href="${rutaClase(c, sig.id)}">Siguiente ${I.flecha}</a>` : ''}
    </div>
  </div>
  ${lado(c, a, l.id, inscripcion)}
</div>`;
  return documento({ titulo: l.titulo, tab: 'cursos', sesion, vista, cuerpo, ancho: true });
}

// ---------- Mis cursos ----------
export function paginaMisCursos({ sesion, inscripciones = [], hoy, vista } = {}) {
  const cuerpo = `<div class="entra">
  ${et('Vorka Learn')}<h1 class="pag-t">Mis <b>cursos</b></h1>
  ${inscripciones.length
    ? `<div class="lista" style="margin-top:20px">${inscripciones.map(({ curso, inscripcion }) => tarjetaCurso(curso, inscripcion, hoy)).join('')}</div>`
    : `<div class="card" style="margin-top:20px;display:grid;gap:12px;justify-items:start">
      <b style="font-size:18px">Empieza con una clase gratis</b>
      <p class="nota">Entra con tu correo y ve la primera clase de cualquier curso. Sin tarjeta.</p>
      ${SIN()}
      <a class="btn mo" href="${BASE}/entrar/?sigue=${encodeURIComponent(`${BASE}/mis-cursos/`)}">Entrar gratis ${I.flecha}</a>
    </div>`}
</div>`;
  return documento({ titulo: 'Mis cursos', tab: 'cursos', sesion, vista, cuerpo });
}
