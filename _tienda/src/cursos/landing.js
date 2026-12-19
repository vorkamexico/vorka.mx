// Vorka Learn · Cursos: las landings públicas (se indexan), como la del Club.
//   /learn/cursos/          los cursos (Imagen Personal para mujeres, Imagen Masculina para hombres)
//   /learn/cursos/<slug>/   todo del curso: qué aprendes, temario, quién enseña, niveles y precios, certificación y preguntas
// Aquí se vende y se explica. La app (/learn/cursos/app/) ya no repite nada de esto: adentro solo hay clases, avance y perfil.
import { esc } from '../paginas.js';
import { pesos } from '../util.js';
import { listaCursos, leccionGratis, materialesDe, precioMeses, ORDEN_NIVELES } from './catalogo.js';
import { unidadesDeNivel, diaDeUnidad } from './acceso.js';
import { BASE, APP, I, landing } from './vista.js';

const sinMXN = cent => pesos(cent).replace(' MXN', '');
const et = t => `<p class="et">${esc(t)}</p>`;
export const rutaGratisApp = c => `${APP}/${c.slug}/clase/${leccionGratis(c).leccion.id}/`;
const PILLS = `<p class="pills"><span>${I.regalo} Clase 1 gratis</span><span>${I.tarjeta} Sin tarjeta</span><span>${I.correo} Solo tu correo</span></p>`;
const titulo = c => { const [uno, ...resto] = c.titulo.split(' '); return `${esc(uno)} <em>${esc(resto.join(' '))}</em>`; };
const nombreBonito = n => { const p = n.split(' '); return `${esc(p.slice(0, -1).join(' '))} <em>${esc(p.at(-1))}</em>`; };
const SIN = `<p class="sin osc"><span>${I.regalo} Clase 1 gratis</span><span>${I.tarjeta} Sin tarjeta</span><span>${I.correo} Solo tu correo</span></p>`;
export const portada = (c, grande = false) => {
  const [uno, ...resto] = c.titulo.split(' ');
  return `<span class="port${grande ? ' g' : ''}${c.portada === 'oscura' ? ' osc' : ''}" role="img" aria-label="${esc(`${c.titulo}, con ${c.instructora.nombre}. Oleynick Center`)}"><small class="oc">Oleynick Center</small><b><span>${esc(uno)}</span><em>${esc(resto.join(' '))}</em></b><small class="con">${esc(c.para)} · con ${esc(c.instructora.nombre)}</small></span>`;
};

// ---------- biblioteca de cursos ----------
// Como una plataforma de cursos: buscador, filtros por tema y una tarjeta por curso que lleva a su landing. Con sesión, arriba
// salen «Tus cursos» (los que compraste, con tu nivel). Una sola cuenta para todos los cursos: lo que compras aparece en la app.
const norm = t => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const slugCat = t => norm(t).replace(/[^a-z0-9]+/g, '-');
export function paginaCatalogo({ sesion, vista, pagados = {} } = {}) {
  const cursos = listaCursos();
  const cats = [...new Set(cursos.map(c => c.categoria))];
  const mios = sesion ? cursos.filter(c => pagados[c.slug]?.nivel) : [];
  const tarjeta = c => {
    const mio = pagados[c.slug]?.nivel;
    const busca = norm([c.titulo, c.subtitulo, c.para, c.categoria, c.instructora.nombre, c.marca, ...c.unidades.map(u => u.titulo)].join(' '));
    return `<a class="bc" href="${BASE}/${c.slug}/" data-t="${esc(busca)}" data-c="${slugCat(c.categoria)}${mio ? '' : ' gratis'}">${portada(c)}
  <div class="bc-c"><span class="bc-p">${esc(c.marca)} · ${esc(c.categoria)}</span><h3>${esc(c.titulo)}</h3>
  <span class="bc-i"><img src="${c.instructora.foto}" alt="" width="26" height="26" loading="lazy">con ${esc(c.instructora.nombre)}</span>
  <p class="bc-d">${esc(c.subtitulo)}</p>
  <span class="bc-m"><span>${esc(c.para)}</span><span>${unidadesDeNivel(c, 'esencial')} unidades en video</span><span>Certificado</span></span>
  <span class="bc-pie">${mio ? `<span><small>Tu curso</small><b>Nivel ${esc(c.niveles[mio].nombre)}</b></span><span class="chip">Abrir ${I.flecha}</span>`
    : `<span><small>Desde</small><b>${sinMXN(c.niveles.esencial.precio)} <small style="display:inline">MXN</small></b></span><span class="chip ok">${I.regalo} Clase 1 gratis</span>`}</span></div></a>`;
  };
  const cuerpo = `<div class="entra">
<section class="bib-hero">
  <p class="et">Vorka Learn · Biblioteca de cursos</p>
  <h1>Cursos en video para crecer, <b>a tu ritmo</b></h1>
  <p class="l">Cursos completos con personas expertas: un video por unidad, material de apoyo, ejercicios y certificado con folio. La primera clase de cada curso es gratis.</p>
  <form class="busca" role="search" action="${BASE}/">${I.lupa}<label class="sr" for="bq">Buscar cursos</label><input id="bq" name="q" type="search" placeholder="Busca un curso o un tema" autocomplete="off"><button type="submit">Buscar</button></form>
  <p class="bib-cif"><span><b>${cursos.length}</b> cursos</span><span><b>1</b> cuenta para todos</span><span><b>Clase 1</b> gratis, sin tarjeta</span></p>
</section>
${mios.length ? `<section class="sec">${et('Tus cursos')}<div class="mis">${mios.map(c => `<a class="mi" href="${APP}/${c.slug}/">${portada(c)}<span><h3>${esc(c.titulo)}</h3><span class="n">Nivel ${esc(c.niveles[pagados[c.slug].nivel].nombre)} · Seguir en la app ${I.flecha}</span></span></a>`).join('')}</div></section>` : ''}
<section class="sec" data-bib>${et('Biblioteca')}<h2 class="sec-t">Todos los <b>cursos</b></h2>
  <div class="chips-f" role="group" aria-label="Filtrar cursos"><button type="button" data-cat="todos" aria-pressed="true">Todos</button>${cats.map(t => `<button type="button" data-cat="${slugCat(t)}" aria-pressed="false">${esc(t)}</button>`).join('')}<button type="button" data-cat="gratis" aria-pressed="false">Empieza gratis</button></div>
  <div class="bib">${cursos.map(tarjeta).join('')}
    <div class="bc pronto"><span class="chip gris">Próximamente</span><b>Más cursos en camino</b><p>Cada curso lo da una persona experta, con la misma app, la misma cuenta y el mismo certificado.</p></div></div>
  <p class="nota" id="bvacio" hidden style="margin-top:12px">No encontramos cursos con esa búsqueda. Prueba con otra palabra o <a href="https://wa.me/528117804869?text=${encodeURIComponent('Hola, busco un curso de ')}">dinos qué te gustaría aprender</a>.</p>
</section>
<section class="sec">${et('Cómo funciona')}<h2 class="sec-t">Una cuenta, <b>todos tus cursos</b></h2>
<div class="pasos">
  <div class="paso"><h3>Entra con tu correo</h3><p>Te mandamos un código de 6 dígitos. Sin contraseña y sin tarjeta.</p></div>
  <div class="paso"><h3>Prueba la clase 1 gratis</h3><p>De cualquier curso de la biblioteca, completa y sin pagar nada.</p></div>
  <div class="paso"><h3>Todo en tu cuenta</h3><p>Cada curso que compras aparece en tu app, con tu avance, tus videos y tu certificado.</p></div>
</div></section>
<section class="sec"><div class="cta-ens"><div><h3>¿Quieres dar un curso en Vorka Learn?</h3><p>Si tienes un taller o una especialidad, lo convertimos en curso en video con su landing, cobros y certificado.</p></div><a class="btn" href="https://wa.me/528117804869?text=${encodeURIComponent('Hola, me interesa dar un curso en Vorka Learn')}">Platicarlo por WhatsApp</a></div></section>
</div>`;
  return landing({ titulo: 'Biblioteca de cursos en video · Vorka Learn', cuerpo, sesion, vista, canonico: `${BASE}/`,
    descripcion: 'Biblioteca de cursos en video de Vorka Learn: Imagen Personal, Imagen Masculina y más. La primera clase de cada curso es gratis, sin tarjeta.' });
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
    <span class="t">${u.lecciones.length ? (u.lecciones[0].gratis ? '<b>Video gratis</b>Con tu correo' : '<b>1 video</b>y material') : '<b>Certificación</b>Por grabar'}</span></summary>
    ${u.temas.length ? `<div class="u-in"><p class="u-k">Qué verás</p><ol>${u.temas.map(t => `<li><b style="font-weight:550">${esc(t)}</b></li>`).join('')}</ol>
    <p class="u-k">Incluye</p><p class="u-m">${materialesDe(u).map(esc).join(' · ')}</p></div>` : ''}
  </details>`;
  const pagar = k => `${APP}/${c.slug}/pagar/?nivel=${k}`;
  const boton = (k, n) => {
    if (tiene === k) return `<a class="btn2" href="${APP}/${c.slug}/">${I.check} Tu nivel · Ir al curso</a>`;
    if (tiene && ORDEN_NIVELES.indexOf(k) < actual) return `<span class="chip gris" style="align-self:flex-start;margin-top:10px">Incluido en tu nivel</span>`;
    if (!venta) return `<a class="${n.destacado ? 'btn claro' : 'btn2'}" href="${rutaGratisApp(c)}">Empieza gratis</a>`;
    return `<a class="${n.destacado ? 'btn claro' : 'btn2'}" href="${pagar(k)}">${tiene ? `Subir a ${esc(n.nombre)}` : 'Inscribirme'}</a>`;
  };
  const cta = tiene ? `<a class="btn" href="${APP}/${c.slug}/">Ir a mi curso ${I.flecha}</a>`
    : `<a class="btn" href="${rutaGratisApp(c)}">Ver la clase 1 gratis ${I.flecha}</a><a class="btn2" href="#niveles">Niveles y precios</a>`;
  const cuerpo = `<div class="entra">
<a class="volver" href="${BASE}/">${I.atras} Cursos</a>
<section class="ana${c.portada === 'oscura' ? ' osc' : ''}"><div class="ana-g"><div class="ana-t">
  <p class="oc">${esc(c.marca)} · ${esc(c.para)}</p>
  <h1><span>Curso en video de</span>${titulo(c)}</h1>
  <p class="l">${esc(c.subtitulo)} Basado en el taller presencial de ${esc(c.marca)}, ahora a tu ritmo, con ${esc(c.instructora.nombre)}.</p>
  ${tiene ? '' : PILLS}
  <div class="bts">${cta}</div>
</div>
<div class="ana-f"><img src="/anaoleynick/img/ana-laura-recorte.webp" alt="${esc(c.instructora.nombre)}" width="506" height="633">
  <a class="clase" href="${rutaGratisApp(c)}" aria-label="Ver la clase gratis"><span class="play">${I.play}</span><span><small>${tiene ? 'Clase 1' : 'Clase 1 · gratis'}</small><b>${esc(g.leccion.titulo)}</b></span></a></div>
</div></section>

<section class="sec"><div class="ana-cita"><p>“${esc(c.gancho)}”</p><small>${esc(c.instructora.nombre)} · ${esc(c.marca)}</small></div></section>

${comoFunciona(c)}

<section class="sec" id="temario">${et('Temario')}<h2 class="sec-t">${base.length} unidades, <b>del diagnóstico al proyecto final</b></h2>
<p class="nota" style="margin:-6px 0 14px">Cada unidad trae un video con ${esc(c.instructora.nombre)}, una lectura de apoyo, un ejercicio práctico y su examen. En Esencial se libera una unidad cada ${diaDeUnidad(2)} días.</p>
<div class="tem">${base.map(unidad).join('')}</div>
<details class="mas-u"><summary>${I.medalla} Ver las ${avz.length} unidades avanzadas <small>Solo en Certificación</small></summary>
<div class="tem">${avz.map(unidad).join('')}</div></details></section>

<section class="sec">${et('Quién enseña')}
<div class="quien" style="margin-top:12px"><img src="${c.instructora.foto}" alt="${esc(c.instructora.nombre)}" loading="lazy" width="506" height="633"><div>
  <h3>${nombreBonito(c.instructora.nombre)}</h3><p class="cargo">${esc(c.instructora.cargo)}</p>
  <p class="bio">${esc(c.instructora.bio)}</p>
  <div class="cifras">${c.instructora.datos.map(([n, t]) => `<div class="cifra"><b>${esc(n)}</b><span>${esc(t)}</span></div>`).join('')}</div>
  <a class="mas" href="/anaoleynick/">Conoce más de su trabajo ${I.flecha}</a>
</div></div></section>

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
  <div class="ce">${I.doc}<h3>Constancia de finalización</h3><p>Se emite sola al terminar todas las unidades de tu nivel.</p><p class="req"><b>Requisito:</b> ver todos los videos y sacar 8 o más en cada examen.</p></div>
  <div class="ce">${I.medalla}<h3>${esc(c.diploma)}, ${esc(c.marca)}</h3><p>${esc(c.instructora.nombre)} o su equipo revisan tu proyecto final: una asesoría real con su carpeta de evidencias.</p><p class="req"><b>Requisito:</b> proyecto final aprobado. Incluido en Profesional.</p></div>
  <div class="ce top">${I.escudo}<h3>Certificación SDES 479</h3><p>Presentas tu carpeta ante un evaluador externo. El nivel Certificación te prepara para esa evaluación.</p><p class="req"><b>Requisito:</b> evaluación aprobada. El costo de la certificación se paga aparte.</p></div>
</div></section>

${tiene ? '' : `<section class="sec"><div class="ana${c.portada === 'oscura' ? ' osc' : ''} final"><p class="oc" style="justify-content:center">Empieza hoy</p><h2>La clase 1 es <em style="font-family:'Cormorant Garamond',Georgia,serif;font-style:italic;font-weight:600;color:var(--acento)">gratis</em></h2><p class="l">${esc(g.leccion.titulo)}. Solo necesitas tu correo: sin tarjeta y sin contraseña.</p><div class="bts"><a class="btn" href="${rutaGratisApp(c)}">Ver la clase 1 ${I.flecha}</a><a class="btn2" href="#niveles">Niveles y precios</a></div></div></section>`}

<section class="sec">${et('Preguntas')}<h2 class="sec-t">Lo que <b>más nos preguntan</b></h2>
<div class="faq">${FAQ(c).map(([q, r]) => `<details><summary>${esc(q)}</summary><p>${r}</p></details>`).join('')}</div></section>
</div>`;
  const fija = tiene ? '' : `<div class="fija"><span><b>Clase 1 gratis</b><small>Sin tarjeta · desde ${sinMXN(c.niveles.esencial.precio)}</small></span><a class="btn claro chico" href="${rutaGratisApp(c)}">Verla gratis</a></div>`;
  return landing({ titulo: `Curso de ${c.titulo} en video · ${c.para} · Vorka Learn`, cuerpo, fija, sesion, vista, canonico: `${BASE}/${c.slug}/`,
    descripcion: `${c.subtitulo} Con ${c.instructora.nombre}. Primera clase gratis, sin tarjeta.` });
}
