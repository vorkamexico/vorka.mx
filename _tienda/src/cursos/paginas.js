// Vorka Learn · Cursos: pantallas de la app (/learn/cursos/app/…), dentro de documento() (vista.js). Como en el Club, adentro
// solo hay cosas del curso: tus cursos y tu avance, el temario, las clases y tu perfil. Precios, temario completo, quién enseña
// y preguntas viven en la landing (landing.js); desde aquí solo se enlaza a ella o al pago.
import { esc } from '../paginas.js';
import { pesos } from '../util.js';
import { listaCursos, leccionGratis, ORDEN_NIVELES } from './catalogo.js';
import { mapaCurso, unidadesDeNivel, diaDeUnidad } from './acceso.js';
import { BASE, APP, I, documento } from './vista.js';
import { portada } from './landing.js';
import { VIDEOS } from './medios.js';
import { partesDe, unidadHecha } from './avance.js';
import { rutaParte, NOMBRE_PARTE } from './materiales.js';

export { BASE, APP };
const rutaApp = c => `${APP}/${c.slug}/`;
const rutaClase = (c, id) => `${APP}/${c.slug}/clase/${id}/`;
const rutaLanding = c => `${BASE}/${c.slug}/`;
const rutaGratis = c => rutaClase(c, leccionGratis(c).leccion.id);
const fechaLarga = s => new Date(`${s}T12:00:00Z`).toLocaleDateString('es-MX', { day: 'numeric', month: 'long', timeZone: 'UTC' });
const sinMXN = cent => pesos(cent).replace(' MXN', '');
const et = t => `<p class="et">${esc(t)}</p>`;
const pct = a => (a.total ? Math.round(a.abiertas / a.total * 100) : 0);

// Estado corto de una unidad para el temario
const estU = u => {
  if (u.estado === 'abierta') return '';
  if (u.estado === 'por-liberar') return `<small>${I.reloj} ${fechaLarga(u.libera)}</small>`;
  if (u.estado === 'proximamente') return '<small>Próximamente</small>';
  if (u.estado === 'gratis') return '<small>Gratis</small>';
  return `<small>${I.candado}${u.avanzada ? ' Certificación' : ''}</small>`;
};
// Una unidad = un video: una fila por unidad
const filaU = (c, u, actual) => u.lecciones.map(l => `<a class="fu${l.ok ? '' : ' cerrada'}" href="${rutaClase(c, l.id)}"${l.id === actual ? ' aria-current="page"' : ''}>${u.hecha ? `<span class="hecha" role="img" aria-label="Terminada">${I.check}</span>` : l.ok ? '<span class="bola"></span>' : I.candado}<span><b>${u.n === 0 ? 'Bienvenida' : `Unidad ${u.n}`}</b>${esc(u.n === 0 ? l.titulo : u.titulo)}</span>${l.gratis ? '<small>Gratis</small>' : estU(u)}</a>`).join('')
  || `<div class="fu cerrada">${I.candado}<span><b>Unidad ${u.n}</b>${esc(u.titulo)}</span><small>En grabación</small></div>`;

// Avance de una inscripción en un curso
function avance(c, insc, hoy, filas = {}) {
  const m = mapaCurso(c, insc, hoy);
  m.unidades.forEach(u => { u.hecha = unidadHecha(c, u, filas[u.n]); });
  const vis = m.unidades.filter(u => u.lecciones.length);
  const total = vis.reduce((s, u) => s + u.lecciones.length, 0), abiertas = vis.reduce((s, u) => s + u.lecciones.filter(l => l.ok).length, 0);
  const sigue = m.unidades.filter(u => !u.hecha).flatMap(u => u.lecciones).find(l => l.ok) || m.unidades.flatMap(u => u.lecciones).find(l => l.ok) || leccionGratis(c).leccion;
  return { m, total, abiertas, sigue, nivel: insc?.nivel ? `${c.niveles[insc.nivel].nombre}${insc.invitada ? ' · acceso de invitada' : ''}` : 'Cuenta gratis' };
}

const tarjeta = (c, insc, hoy) => {
  const a = avance(c, insc, hoy);
  const pie = !insc ? `<span>${I.regalo} Clase 1 gratis</span><span>Abrir ${I.flecha}</span>`
    : `<span>${insc.nivel === 'esencial' && a.m.siguiente ? `Siguiente unidad: ${fechaLarga(a.m.siguiente.libera)}` : insc.nivel ? `${a.abiertas} de ${a.total} unidades abiertas` : 'Tu clase gratis te espera'}</span><span>${insc.nivel ? 'Seguir' : 'Ver clase 1'} ${I.flecha}</span>`;
  return `<a class="curso" href="${rutaApp(c)}"><span class="img">${portada(c)}</span>
    <span>${insc ? `<span class="chip${insc.nivel ? '' : ' ok'}">${esc(a.nivel)}</span>` : `<span class="chip gris">${esc(c.para)}</span>`}<h3>${esc(c.titulo)}</h3><p>con ${esc(c.instructora.nombre)}</p>
      ${insc?.nivel ? `<span class="barra"><span style="width:${pct(a)}%"></span></span>` : ''}
      <span class="pie">${pie}</span></span></a>`;
};

// Clase gratis como video: portada grande con play y el título de la clase (Inicio)
const claseGratis = c => {
  const g = leccionGratis(c).leccion;
  return `<a class="vid" href="${rutaGratis(c)}">${portada(c, true)}<span class="vid-play">${I.play}</span>
    <span class="vid-t"><span class="chip ok">${I.regalo} Gratis · sin tarjeta</span><b>Clase 1 · ${esc(g.titulo)}</b><small>${esc(c.titulo)} · con ${esc(c.instructora.nombre)}</small></span></a>`;
};
const PASOS_APP = [['1', 'Entra con tu correo', 'Te mandamos un código de 6 dígitos. Sin contraseña.'], ['2', 'Ve la clase 1 completa', 'Gratis, de cualquiera de los cursos.'], ['3', 'Sigue a tu ritmo', 'Si te gusta, eliges tu nivel y tu avance se queda.']];

// ---------- inicio ----------
export function paginaInicio({ sesion, inscripcionDe = () => null, hoy, vista } = {}) {
  const cursos = listaCursos();
  if (!sesion) {
    return documento({ titulo: 'Inicio', tab: 'inicio', sesion, vista, cuerpo: `<div class="entra">
  <section class="bienv">
    <div>${et('Vorka Learn · Cursos en video')}<h1 class="pag-t">Aprende a tu ritmo, <b>empieza gratis hoy</b></h1>
    <p class="pag-s">Aquí ves tus clases, tu avance y tu certificado. Entra con tu correo y la clase 1 de cada curso es tuya, sin tarjeta.</p>
    <div class="bts" style="margin-top:18px"><a class="btn mo" href="${APP}/entrar/">Entrar con mi correo ${I.flecha}</a><a class="btn2" href="${BASE}/">Conocer los cursos</a></div></div>
    <ol class="pasos-app">${PASOS_APP.map(([n, t, d]) => `<li><span class="n">${n}</span><span><b>${t}</b>${d}</span></li>`).join('')}</ol>
  </section>
  <section class="sec">${et('Tus clases gratis')}<div class="vids">${cursos.map(claseGratis).join('')}</div></section>
</div>` });
  }
  const mios = cursos.filter(c => inscripcionDe(c)?.nivel), otros = cursos.filter(c => !inscripcionDe(c)?.nivel);
  const ultimo = mios[0] && avance(mios[0], inscripcionDe(mios[0]), hoy);
  const cuerpo = `<div class="entra">
  ${et('Vorka Learn')}<h1 class="pag-t">Hola, <b>qué gusto verte</b></h1>
  ${ultimo ? `<a class="card seguir" href="${rutaClase(mios[0], ultimo.sigue.id)}" style="display:grid;gap:10px;margin-top:18px;text-decoration:none;color:inherit">
    <span class="chip">${esc(mios[0].titulo)} · ${esc(ultimo.nivel)}</span>
    <b style="font-size:19px;letter-spacing:-.02em">Sigue con: ${esc(ultimo.sigue.titulo)}</b>
    <span class="barra"><span style="width:${pct(ultimo)}%"></span></span>
    <span class="nota">${ultimo.abiertas} de ${ultimo.total} unidades abiertas</span>
    <span class="btn mo chico" style="justify-self:start">${I.play} Continuar</span></a>` : ''}
  ${mios.length ? `<section class="sec">${et('Tus cursos')}<div class="lista">${mios.map(c => tarjeta(c, inscripcionDe(c), hoy)).join('')}</div></section>` : ''}
  ${otros.length ? `<section class="sec">${et(mios.length ? 'También puedes empezar gratis' : 'Tus clases gratis')}<div class="vids">${otros.map(claseGratis).join('')}</div></section>` : ''}
</div>`;
  return documento({ titulo: 'Inicio', tab: 'inicio', sesion, vista, cuerpo });
}

// ---------- cursos (todos, dentro de la app) ----------
export function paginaCursos({ sesion, inscripcionDe = () => null, hoy, vista } = {}) {
  const ficha = c => {
    const insc = sesion ? inscripcionDe(c) : null, a = avance(c, insc, hoy);
    return `<article class="ficha">${portada(c, true)}
      <div class="ficha-c"><h2>${esc(c.titulo)}</h2><p>${esc(c.subtitulo)}</p>
      <ul class="datos"><li><b>${unidadesDeNivel(c, 'esencial')}</b>unidades</li><li><b>1</b>video por unidad</li><li><b>${I.doc.replace('<svg', '<svg width="20" height="20"')}</b>certificado</li></ul>
      ${insc?.nivel ? `<span class="chip">Tu nivel: ${esc(a.nivel)}</span><span class="barra" style="margin-top:10px"><span style="width:${pct(a)}%"></span></span>` : ''}
      <div class="bts"><a class="btn mo chico" href="${rutaApp(c)}">${insc?.nivel ? `${I.play} Seguir` : 'Abrir el curso'}</a><a class="btn2" href="${rutaLanding(c)}">Temario y niveles</a></div></div></article>`;
  };
  const cuerpo = `<div class="entra">
  ${et('Vorka Learn')}<h1 class="pag-t">Todos los <b>cursos</b></h1>
  <p class="pag-s">Cursos completos en video, con ejercicios y certificado. La clase 1 de cada uno es gratis con tu cuenta.</p>
  <div class="fichas">${listaCursos().map(ficha).join('')}</div>
  <div class="pronto" style="margin-top:12px"><b>Más cursos en camino</b>Cada curso lo da una persona experta, con la misma app y el mismo certificado.</div>
</div>`;
  return documento({ titulo: 'Cursos', tab: 'cursos', sesion, vista, cuerpo });
}

// ---------- el curso por dentro ----------
function desbloquear(c, insc, venta) {
  const actual = ORDEN_NIVELES.indexOf(insc?.nivel);
  const opciones = ORDEN_NIVELES.filter((k, i) => i > actual);
  if (!opciones.length) return '';
  const destino = k => (venta ? `${APP}/${c.slug}/pagar/?nivel=${k}` : `${rutaLanding(c)}#niveles`);
  return `<section class="sec" id="desbloquear"><div class="card" style="display:grid;gap:12px">
    <b style="font-size:18px;letter-spacing:-.02em">${insc?.nivel ? 'Sube de nivel' : 'Desbloquea el curso completo'}</b>
    <p class="nota">${insc?.nivel ? 'Pagas solo la diferencia y conservas tu avance.' : `Ya tienes la clase 1. Con un nivel sigues con las ${unidadesDeNivel(c, 'esencial')} unidades, desde ${sinMXN(c.niveles.esencial.precio)} o a 3 o 6 meses.`}</p>
    <div class="bts">${opciones.map(k => `<a class="${c.niveles[k].destacado ? 'btn mo chico' : 'btn2'}" href="${destino(k)}">${insc?.nivel ? 'Subir a ' : ''}${esc(c.niveles[k].nombre)}</a>`).join('')}</div>
    <a class="liga" href="${rutaLanding(c)}#niveles">Ver qué incluye cada nivel</a>
  </div></section>`;
}

export function paginaCursoApp(c, { sesion, inscripcion, hoy, vista, venta = false, filas = {} } = {}) {
  const a = avance(c, inscripcion, hoy, filas);
  const n = inscripcion?.nivel ? c.niveles[inscripcion.nivel] : null;
  const temario = a.m.unidades.filter(u => u.lecciones.length || inscripcion?.nivel === 'certificacion').map(u => filaU(c, u)).join('');
  const cuerpo = `<div class="entra">
  <a class="volver" href="${APP}/">${I.atras} Inicio</a>
  ${portada(c, true)}
  <div class="card" style="display:grid;gap:10px;margin-top:12px">
    <span class="chip${n ? '' : ' ok'}" style="justify-self:start">${esc(a.nivel)}</span>
    <span class="barra"><span style="width:${pct(a)}%"></span></span>
    <span class="nota">${a.abiertas} de ${a.total} unidades abiertas${inscripcion?.nivel === 'esencial' && a.m.siguiente ? ` · siguiente unidad el ${fechaLarga(a.m.siguiente.libera)}` : ''}</span>
    <a class="btn mo" href="${sesion ? rutaClase(c, a.sigue.id) : rutaGratis(c)}">${I.play} ${n ? 'Continuar' : 'Ver la clase 1 gratis'}</a>
  </div>
  ${sesion ? desbloquear(c, inscripcion, venta) : ''}
  <section class="sec">${et('Temario')}<div class="card temas-u">${temario}</div></section>
  <section class="sec">${et('Tu curso')}<div class="card">
    ${n ? `<div class="fila"><div><b>Tu nivel: ${esc(n.nombre)}</b><span>${n.incluye.map(esc).join(' · ')}</span></div></div>` : ''}
    <div class="fila"><div><b>${esc(c.instructora.nombre)}</b><span>${esc(c.instructora.cargo)}</span></div><img src="${c.instructora.foto}" alt="" width="48" height="48" style="border-radius:14px;object-fit:cover;object-position:top"></div>
    <div class="fila"><div><b>Constancia con folio</b><span>Se emite sola al terminar todas las unidades de tu nivel con 8 o más en cada examen.</span></div>${I.doc.replace('<svg', '<svg width="22" height="22"')}</div>
    <div class="fila"><div><b>Dudas</b><span>Escríbenos por WhatsApp y te ayudamos.</span></div><a class="btn2" href="https://wa.me/528117804869?text=${encodeURIComponent(`Hola, tengo una duda del curso de ${c.titulo}`)}">WhatsApp</a></div>
    <div class="fila"><div><b>Información del curso</b><span>Temario completo, niveles y certificación.</span></div><a class="btn2" href="${rutaLanding(c)}">Ver</a></div>
  </div></section>
</div>`;
  return documento({ titulo: c.titulo, tab: 'cursos', sesion, vista, cuerpo });
}

// ---------- clase ----------
const reloj = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
// Reproductor: controles del navegador (pantalla completa, AirPlay, subtítulos), más capítulos, velocidad y «sigue donde te quedaste»
function reproductor(c, l, fila) {
  const v = VIDEOS[l.video], ruta = rutaClase(c, l.id);
  const desde = fila?.video_seg > 10 && fila.video_seg < v.dur * 0.95 ? fila.video_seg : 0;
  return `<div class="pant rep"><video id="video" controls playsinline preload="metadata" controlslist="nodownload" poster="${v.poster}" src="${ruta}video" data-avance="${ruta}avance" data-desde="${desde}" aria-label="${esc(l.titulo)}">
      ${v.vtt ? `<track kind="captions" srclang="es" label="Español" src="${ruta}subtitulos.vtt">` : ''}</video></div>
    <p class="aviso mal" id="video-err" role="alert" hidden>No pudimos cargar el video. Revisa tu internet y vuelve a abrir la clase.</p>
    <div class="rep-b"><label class="sr" for="vel">Velocidad</label><select id="vel">${[['0.75', '0.75×'], ['1', 'Velocidad normal'], ['1.25', '1.25×'], ['1.5', '1.5×'], ['2', '2×']].map(([x, t]) => `<option value="${x}"${x === '1' ? ' selected' : ''}>${t}</option>`).join('')}</select>
      ${desde ? `<button class="btn2" type="button" id="inicio-v">Ver desde el principio</button><span class="nota">Sigue en ${reloj(desde)}</span>` : ''}</div>
    ${v.capitulos ? `<details class="caps"><summary>Temas del video</summary><ol>${v.capitulos.map(([s, t]) => `<li><button type="button" data-seg="${s}"><small>${reloj(s)}</small><span>${esc(t)}</span></button></li>`).join('')}</ol></details>` : ''}`;
}
const SCRIPT_VIDEO = `(function(){var v=document.getElementById('video');if(!v)return;
var desde=+v.dataset.desde||0,ult=0,visto=false,listo=false,caps=[].slice.call(document.querySelectorAll('[data-seg]'));
function manda(fin){if(!listo)return;var s=Math.floor(v.currentTime||0);if(!fin&&Math.abs(s-ult)<5)return;ult=s;var d=JSON.stringify({seg:s,visto:visto});
if(navigator.sendBeacon)navigator.sendBeacon(v.dataset.avance,new Blob([d],{type:'application/json'}));else fetch(v.dataset.avance,{method:'POST',headers:{'content-type':'application/json'},body:d,keepalive:true}).catch(function(){});}
function pos(){if(desde&&v.currentTime<1)v.currentTime=desde;}
if(v.readyState>0)pos();else v.addEventListener('loadedmetadata',pos,{once:true});
v.addEventListener('play',function(){listo=true;});
v.addEventListener('timeupdate',function(){var t=v.currentTime;if(listo&&!visto&&v.duration&&t>=v.duration-25){visto=true;manda(true);}else if(t-ult>=15||t<ult)manda(false);
var k=-1;caps.forEach(function(b,i){if(+b.dataset.seg<=t+.3)k=i;});caps.forEach(function(b,i){if(i===k&&listo)b.setAttribute('aria-current','true');else b.removeAttribute('aria-current');});});
v.addEventListener('pause',function(){manda(false);});addEventListener('pagehide',function(){manda(false);});
v.addEventListener('error',function(){document.getElementById('video-err').hidden=false;});
caps.forEach(function(b){b.addEventListener('click',function(){listo=true;v.currentTime=+b.dataset.seg;v.play();v.scrollIntoView({behavior:'smooth',block:'center'});});});
document.getElementById('vel').addEventListener('change',function(e){v.playbackRate=v.defaultPlaybackRate=+e.target.value;});
var i=document.getElementById('inicio-v');if(i)i.addEventListener('click',function(){desde=0;listo=true;v.currentTime=0;v.play();});
})();`;

function pantalla(c, l, ver, insc, fila) {
  if (ver.ok) {
    if (l.video && VIDEOS[l.video]) return reproductor(c, l, fila);
    return `<div class="pant"><div><span class="ic">${I.cam}</span><b>Video en grabación</b><p>${esc(c.instructora.nombre)} está grabando el video de esta unidad. Mientras, ya puedes hacer la lectura, el ejercicio y el examen.</p></div></div>`;
  }
  if (ver.motivo === 'cuenta') return `<div class="pant gratis"><div>
    <span class="chip ok">${I.regalo} Clase gratis</span>
    <b>Esta clase es gratis. Solo entra con tu correo.</b>
    <p>Te mandamos un código de 6 dígitos y la ves completa. No te pedimos tarjeta ni ningún pago.</p>
    <form class="alta" method="post" action="${APP}/entrar/">
      <input type="hidden" name="accion" value="enviar"><input type="hidden" name="sigue" value="${esc(rutaClase(c, l.id))}">
      <label class="sr" for="alta-correo">Tu correo</label><input id="alta-correo" name="email" type="email" autocomplete="email" inputmode="email" placeholder="tu@correo.com" required maxlength="200">
      <button class="btn claro ancho" type="submit">Ver la clase gratis ${I.flecha}</button>
    </form>
    <p class="mini">Gratis · Sin tarjeta · Sin contraseña</p>
  </div></div>`;
  if (ver.motivo === 'por-liberar') return `<div class="pant"><div><span class="ic">${I.reloj}</span><b>Se libera el ${fechaLarga(ver.libera)}</b><p>En Esencial se abre una unidad cada ${diaDeUnidad(2)} días. ¿No quieres esperar? Con Profesional tienes todo abierto desde hoy.</p><a class="btn claro chico" href="${rutaApp(c)}#desbloquear">Subir a Profesional</a></div></div>`;
  if (ver.motivo === 'proximamente') return `<div class="pant"><div><span class="ic">${I.cam}</span><b>Próximamente</b><p>Esta unidad está en grabación. Te avisamos por correo cuando esté lista.</p></div></div>`;
  const req = ver.requiere === 'certificacion' ? 'Certificación' : 'tu nivel';
  return `<div class="pant"><div><span class="ic">${I.candado}</span><b>${insc?.nivel ? `Incluida en ${req}` : 'Desbloquea el curso completo'}</b><p>${insc?.nivel ? 'Tu nivel no incluye esta unidad. Sube de nivel pagando solo la diferencia.' : insc ? `Ya tienes la clase 1 gratis. Elige tu nivel para seguir con las ${unidadesDeNivel(c, 'esencial')} unidades.` : `Empieza con la clase 1: es gratis, solo con tu correo. Después eliges tu nivel para seguir con las ${unidadesDeNivel(c, 'esencial')} unidades.`}</p><a class="btn claro chico" href="${insc ? `${rutaApp(c)}#desbloquear` : rutaGratis(c)}">${insc ? 'Ver niveles' : 'Ver la clase 1 gratis'}</a></div></div>`;
}

function lado(c, a, actual, insc) {
  const nivel = insc?.nivel ? c.niveles[insc.nivel].nombre : insc ? 'Cuenta gratis' : 'Sin cuenta';
  return `<aside class="lado" aria-label="Temario">
  <h2>${esc(c.titulo)}</h2>
  <p class="av">${esc(nivel)} · ${a.abiertas} de ${a.total} unidades disponibles</p>
  <div class="barra"><span style="width:${pct(a)}%"></span></div>
  <div class="temas-u">${a.m.unidades.filter(u => u.lecciones.length).map(u => filaU(c, u, actual)).join('')}</div>
  ${insc?.nivel === 'esencial' && a.m.siguiente ? `<div class="subir"><b>Siguiente unidad: ${fechaLarga(a.m.siguiente.libera)}</b>${esc(a.m.siguiente.titulo)}. Con Profesional se abre todo hoy.<a class="btn2" href="${rutaApp(c)}#desbloquear">Subir de nivel</a></div>` : ''}
  ${!insc?.nivel ? `<div class="subir"><b>${insc ? 'Desbloquea el curso' : 'La clase 1 es gratis'}</b>${insc ? `Desde ${sinMXN(c.niveles.esencial.precio)}, o a 3 o 6 meses con tarjeta de crédito.` : 'Entra con tu correo, sin tarjeta, y vela completa.'}<a class="btn2" href="${insc ? `${rutaApp(c)}#desbloquear` : `${APP}/entrar/?sigue=${encodeURIComponent(rutaGratis(c))}`}">${insc ? 'Ver niveles' : 'Entrar gratis'}</a></div>` : ''}
</aside>`;
}

// Lectura, ejercicio y examen de la unidad, con su estado. Cerradas si no tiene acceso; «En preparación» si aún no existen.
function partes(c, u, l, fila) {
  const IC = { lectura: I.doc, ejercicio: I.lapiz, examen: I.medalla };
  return partesDe(c, u, fila).filter(p => p.clave !== 'video').map(p => {
    const t = `<b>${NOMBRE_PARTE[p.clave]}</b>`;
    if (!p.hay) return `<div class="parte cerrada">${IC[p.clave]}${t}<small>En preparación</small></div>`;
    if (!l.ok) return `<div class="parte cerrada">${I.candado}${t}<small></small></div>`;
    const est = p.listo ? (p.clave === 'examen' ? `Aprobado, ${fila.examen_mejor} de 10` : 'Hecho') : p.clave === 'examen' && fila?.examen_intentos ? `${fila.examen_mejor} de 10` : p.clave === 'ejercicio' && fila?.ejercicio ? 'A medias' : 'Abrir';
    return `<a class="parte${p.listo ? ' hecha' : ''}" href="${rutaParte(c, u.n, p.clave)}">${IC[p.clave]}${t}<small>${est}</small></a>`;
  }).join('');
}

export function paginaClase(c, unidad, leccion, { sesion, inscripcion, hoy, vista, filas = {} } = {}) {
  const a = avance(c, inscripcion, hoy, filas), fila = filas[unidad.n];
  const u = a.m.unidades.find(x => x.n === unidad.n), l = u.lecciones.find(x => x.id === leccion.id);
  const todas = a.m.unidades.flatMap(x => x.lecciones), i = todas.findIndex(x => x.id === l.id);
  const ant = todas[i - 1], sig = todas[i + 1];
  const cuerpo = `<div class="clase">
  <div>
    <a class="volver" href="${rutaApp(c)}">${I.atras} ${esc(c.titulo)}</a>
    ${pantalla(c, l, l, inscripcion, fila)}
    <h1>${esc(l.titulo)}</h1>
    <p class="meta">${u.n === 0 ? 'Bienvenida' : `Unidad ${u.n}`} · Video con ${esc(c.instructora.nombre)}${l.gratis ? ' · Gratis' : ''}</p>
    <div class="partes">${partes(c, u, l, fila)}</div>
    ${u.temas?.length ? `<div class="card info-u" style="grid-template-columns:1fr"><div><p class="et">Qué verás</p><ul>${u.temas.map(t => `<li>${esc(t)}</li>`).join('')}</ul></div></div>` : ''}
    <div class="navc">
      ${ant ? `<a class="btn2" href="${rutaClase(c, ant.id)}">${I.atras} Anterior</a>` : '<span></span>'}
      ${sig ? `<a class="btn chico" href="${rutaClase(c, sig.id)}">Siguiente ${I.flecha}</a>` : ''}
    </div>
  </div>
  ${lado(c, a, l.id, inscripcion)}
</div>`;
  return documento({ titulo: l.titulo, tab: 'cursos', sesion, vista, cuerpo, ancho: true, script: l.ok && l.video ? SCRIPT_VIDEO : '' });
}
