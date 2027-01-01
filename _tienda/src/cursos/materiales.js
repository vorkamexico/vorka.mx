// Vorka Learn · Cursos: lectura de apoyo, ejercicio y examen de una unidad, y la pantalla del pase de invitada. Todo funciona
// sin JavaScript (formularios normales). El texto está en contenido.js; el examen se califica aquí, en el servidor.
import { esc } from '../paginas.js';
import { PASA, contenidoDe } from './contenido.js';
import { APP, I, documento } from './vista.js';

export const rutaParte = (c, n, parte) => parte === 'video' ? `${APP}/${c.slug}/clase/${n}-1/` : `${APP}/${c.slug}/${parte}/${n}/`;
export const NOMBRE_PARTE = { video: 'Video con Ana Laura', lectura: 'Lectura de apoyo', ejercicio: 'Ejercicio práctico', examen: 'Examen de la unidad' };
const nombreU = u => (u.n === 0 ? 'Bienvenida' : `Unidad ${u.n}`);
const volver = (c, u) => `<a class="volver" href="${rutaParte(c, u.n, 'video')}">${I.atras} ${esc(c.titulo)} · ${esc(nombreU(u))}</a>`;
const cab = (c, u, t, s) => `${volver(c, u)}<h1 class="pag-t">${t}</h1><p class="pag-s">${s}</p>`;
const doc = (c, titulo, cuerpo, o) => documento({ titulo: `${titulo} · ${c.titulo}`, tab: 'cursos', sesion: o.sesion, vista: o.vista, cuerpo: `<div class="mat-p entra">${cuerpo}</div>` });

// ---------- lectura ----------
export function paginaLectura(c, u, o) {
  const k = contenidoDe(c, u.n).lectura;
  const sec = s => `<section><h2>${esc(s.t)}</h2>${(s.p || []).map(x => `<p>${esc(x)}</p>`).join('')}${s.l ? `<ul>${s.l.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}</section>`;
  return doc(c, 'Lectura de apoyo', `${cab(c, u, 'Lectura de <b>apoyo</b>', `${esc(k.intro)} Se lee en unos ${k.minutos} minutos.`)}
  <article class="card lectura">${k.secciones.map(sec).join('')}<p class="cierre-l">${esc(k.cierre)}</p></article>
  <form method="post" class="bts sig-p"><button class="btn mo" type="submit">${o.fila?.lectura_at ? 'Ir al ejercicio' : 'Terminé, ir al ejercicio'} ${I.flecha}</button></form>`, o);
}

// ---------- ejercicio ----------
export const MAX_RESPUESTA = 3000;
export function leerEjercicio(c, u, f) {
  const campos = contenidoDe(c, u.n).ejercicio.campos;
  const r = Object.fromEntries(campos.map(x => [x.id, String(f?.get(x.id) || '').replace(/\r\n/g, '\n').trim().slice(0, MAX_RESPUESTA)]));
  return { respuestas: r, completo: campos.every(x => r[x.id]) };
}
export function paginaEjercicio(c, u, o) {
  const k = contenidoDe(c, u.n).ejercicio;
  let r = o.respuestas || {};
  if (!o.respuestas && o.fila?.ejercicio) try { r = JSON.parse(o.fila.ejercicio); } catch { /* se empieza en blanco */ }
  const campo = x => `<div class="campo"><label for="e-${x.id}">${esc(x.t)}</label>${x.ayuda ? `<p class="nota" id="a-${x.id}">${esc(x.ayuda)}</p>` : ''}${x.largo
    ? `<textarea class="in" id="e-${x.id}" name="${x.id}" rows="4" maxlength="${MAX_RESPUESTA}"${x.ayuda ? ` aria-describedby="a-${x.id}"` : ''}>${esc(r[x.id] || '')}</textarea>`
    : `<input class="in" id="e-${x.id}" name="${x.id}" maxlength="${MAX_RESPUESTA}" value="${esc(r[x.id] || '')}"${x.ayuda ? ` aria-describedby="a-${x.id}"` : ''}>`}</div>`;
  const sigue = u.n === 0 ? '' : `<a class="btn2" href="${rutaParte(c, u.n, 'examen')}">Ir al examen ${I.flecha}</a>`;
  const aviso = o.guardado ? `<p class="aviso ok" role="status">${o.completo ? 'Ejercicio terminado. Tus respuestas quedaron guardadas.' : 'Guardamos lo que llevas. Contesta todas las preguntas para terminarlo.'}</p>` : '';
  return doc(c, 'Ejercicio práctico', `${cab(c, u, 'Ejercicio <b>práctico</b>', `${esc(k.intro)} Toma unos ${k.minutos} minutos y puedes guardar y seguir después.`)}
  ${aviso}<form method="post" class="card ejer">${k.campos.map(campo).join('')}
    <div class="bts"><button class="btn mo" type="submit">Guardar</button>${sigue}</div></form>`, o);
}

// ---------- examen ----------
const revuelve = a => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = crypto.getRandomValues(new Uint32Array(1))[0] % (i + 1); [b[i], b[j]] = [b[j], b[i]]; } return b; };

// Formulario → { aciertos, faltan, detalle: [{ q, elegida, ok }] }
export function calificar(c, u, f) {
  const ps = contenidoDe(c, u.n).examen.preguntas;
  const detalle = ps.map((p, i) => { const v = String(f?.get(`p${i}`) ?? ''); const e = /^[0-3]$/.test(v) ? Number(v) : null; return { i, elegida: e, ok: e === p.r }; });
  return { total: ps.length, aciertos: detalle.filter(d => d.ok).length, faltan: detalle.filter(d => d.elegida === null).length, detalle };
}

export function paginaExamen(c, u, o) {
  const ps = contenidoDe(c, u.n).examen.preguntas, f = o.fila;
  const antes = f?.examen_intentos ? `<p class="aviso${f.examen_at ? ' ok' : ''}">${f.examen_at ? 'Ya aprobaste este examen.' : 'Aún no lo apruebas.'} Tu mejor resultado es ${f.examen_mejor} de ${ps.length}.</p>` : '';
  const falta = o.faltan ? `<p class="aviso mal" role="alert">Te ${o.faltan === 1 ? 'faltó 1 pregunta' : `faltaron ${o.faltan} preguntas`}. Contéstalas todas para calificar.</p>` : '';
  const orden = o.faltan ? ps.map((_, i) => i) : revuelve(ps.map((_, i) => i));
  const pregunta = i => { const p = ps[i]; const ya = o.detalle?.[i]?.elegida;
    return `<fieldset class="card preg"><legend>${esc(p.q)}</legend>${revuelve([0, 1, 2, 3]).map(j => `<label><input type="radio" name="p${i}" value="${j}" required${ya === j ? ' checked' : ''}><span>${esc(p.o[j])}</span></label>`).join('')}</fieldset>`; };
  return doc(c, 'Examen', `${cab(c, u, 'Examen de la <b>unidad</b>', `Son ${ps.length} preguntas y apruebas con ${PASA} aciertos. No hay límite de tiempo y puedes repetirlo.`)}
  ${falta || antes}<form method="post" class="examen">${orden.map(pregunta).join('')}<div class="bts"><button class="btn mo" type="submit">Calificar</button></div></form>`, o);
}

export function paginaResultado(c, u, r, o) {
  const ps = contenidoDe(c, u.n).examen.preguntas, ok = r.aciertos >= PASA;
  // Si no aprobó, se explica el tema de cada error sin dar la respuesta; al aprobar se ve la correcta
  const fila = d => { const p = ps[d.i]; return `<li class="${d.ok ? 'bien' : 'mal'}"><b>${esc(p.q)}</b><span>Contestaste: ${esc(p.o[d.elegida])}</span>${!d.ok && ok ? `<span>Respuesta correcta: ${esc(p.o[p.r])}</span>` : ''}${ok || d.ok ? `<p>${esc(p.x)}</p>` : '<p>Repasa este punto en la lectura y vuelve a intentarlo.</p>'}</li>`; };
  return doc(c, 'Resultado', `${volver(c, u)}<section class="card result${ok ? ' ok' : ''}"><p class="et">${esc(nombreU(u))}</p><h1 class="pag-t">${ok ? 'Aprobaste, <b>felicidades</b>' : 'Aún no <b>apruebas</b>'}</h1>
    <p class="nota-g"><b>${r.aciertos}</b> de ${r.total} aciertos</p>
    <p class="pag-s">${ok ? 'Tu resultado quedó guardado en tu cuenta.' : `Necesitas ${PASA} para aprobar. Repasa la lectura e inténtalo de nuevo cuando quieras.`}</p>
    <div class="bts">${ok ? `<a class="btn mo" href="${APP}/${c.slug}/">Volver al curso ${I.flecha}</a>` : `<a class="btn mo" href="${rutaParte(c, u.n, 'examen')}">Intentar de nuevo</a><a class="btn2" href="${rutaParte(c, u.n, 'lectura')}">Repasar la lectura</a>`}</div></section>
  <section class="sec"><p class="et">Tus respuestas</p><ul class="card revisa">${r.detalle.map(fila).join('')}</ul></section>`, o);
}

// ---------- pase de invitada ----------
export function paginaPase({ sesion, vista, estado, pase }) {
  const cuerpo = estado === 'no'
    ? `<h1 class="pag-t">Este pase <b>ya no está disponible</b></h1><p class="pag-s">Puede que haya vencido o que ya se haya usado. Escríbenos por WhatsApp y lo revisamos.</p><div class="bts sig-p"><a class="btn mo" href="https://wa.me/528117804869">WhatsApp</a><a class="btn2" href="${APP}/">Ir al inicio</a></div>`
    : `<h1 class="pag-t">Tienes un <b>acceso de invitada</b></h1><p class="pag-s">Puedes recorrer los dos cursos como los ve una persona inscrita, durante ${pase.dias} días. No pide tarjeta ni hace ningún cobro.</p>
    <form method="post" class="bts sig-p"><button class="btn mo" type="submit">Activar mi acceso ${I.flecha}</button></form><p class="nota">Se activa en la cuenta ${esc(sesion)}.</p>`;
  return documento({ titulo: 'Acceso de invitada', tab: 'inicio', sesion, vista, cuerpo: `<div class="mat-p entra"><p class="et">Vorka Learn</p>${cuerpo}</div>`, status: estado === 'no' ? 404 : 200 });
}
