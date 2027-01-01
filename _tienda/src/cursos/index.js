// Vorka Learn · Cursos: la landing pública y la app, como el Club. Ver _tienda/PLAN-CURSOS.md.
//
// Landing (se indexa; aquí se explica y se vende):
//   /learn/cursos/                     los cursos: Imagen Personal (mujeres) e Imagen Masculina (hombres)
//   /learn/cursos/<slug>/              todo del curso: temario, quién enseña, niveles y precios, certificación, preguntas
//
// App (noindex, instalable; adentro solo cosas del curso):
//   app/                               inicio: continuar, tus cursos y tus clases gratis
//   app/cursos/                        los cursos dentro de la app (sin precios)
//   app/<slug>/                        el curso por dentro: avance, continuar, temario, tu nivel, subir de nivel
//   app/<slug>/clase/<n-m>/            reproductor con temario lateral; la clase gratis pide solo el correo
//     …/video · …/subtitulos.vtt · POST …/avance   el video (R2, por partes), sus subtítulos y dónde se quedó
//   app/<slug>/lectura/<n>/  ejercicio/<n>/  examen/<n>/   material de cada unidad (contenido.js, materiales.js)
//   app/pase/<código>/                 acceso de invitada: ver los cursos como inscrita, sin pago (cursos_pases)
//   app/<slug>/pagar/?nivel=k          contado o a meses → Stripe (solo con CURSOS_VENTA=1)
//   app/<slug>/listo/?order=id         regreso de Stripe
//   app/perfil/                        correo, tu nivel en cada curso, instalar, ayuda y salir
//   app/entrar/  app/salir/            correo → código de 6 dígitos (sin tarjeta) · cerrar sesión
//   app/manifest.webmanifest, app/sw.js
// Las rutas viejas de la app (/learn/cursos/entrar/, mis-cursos/, cuenta/, <slug>/clase/…, <slug>/pagar/…) redirigen a app/.
//
// Vista previa (?vista=visita|cuenta|esencial|profesional|certificacion&dia=N&todo=1): SOLO con CURSOS_VISTA=1 (pruebas).
import { cursoPorSlug, leccionPorId, listaCursos } from './catalogo.js';
import { sumarDias } from './acceso.js';
import { paginaInicio, paginaCursos, paginaCursoApp, paginaClase } from './paginas.js';
import { paginaCatalogo, paginaLanding } from './landing.js';
import { BASE, APP, manifiesto, serviceWorker } from './vista.js';
import { nivelesPagados } from './inscripciones.js';
import { ventaAbierta, paginaPagar, pagar, paginaListo } from './pagar.js';
import { servirVideo, servirSubtitulos } from './medios.js';
import { avanceDe, guardarVideo, guardarLectura, guardarEjercicio, guardarExamen, invitacionDe, verPase, activarPase } from './avance.js';
import { paginaLectura, paginaEjercicio, paginaExamen, paginaResultado, paginaPase, leerEjercicio, calificar, rutaParte } from './materiales.js';
import { contenidoDe, PASA } from './contenido.js';
import { puedeVer } from './acceso.js';
import { fail } from '../util.js';
import { mismoOrigen, correoDeSesion, alumno, entrar, paginaPerfil, cookieFuera, redirige } from './cuenta.js';

const VISTAS = ['visita', 'cuenta', 'esencial', 'profesional', 'certificacion'];
export const hoyMX = (ahora = Date.now()) => new Date(ahora - 6 * 3600000).toISOString().slice(0, 10);   // centro de México (UTC−6)

// Vista previa (solo con CURSOS_VISTA=1). null = sin vista previa. simula = false → se usa la sesión real.
export function leerVista(env, url, hoy) {
  if (env?.CURSOS_VISTA !== '1') return null;
  const p = url.searchParams.get('vista');
  const vista = VISTAS.includes(p) ? p : '';
  const dia = Math.min(400, Math.max(0, parseInt(url.searchParams.get('dia'), 10) || 0));
  const todo = url.searchParams.get('todo') === '1';
  if (!vista) return { vista, dia, todo, simula: false, inscripcion: null };
  const inscripcion = vista === 'visita' ? null : { nivel: vista === 'cuenta' ? null : vista, desde: sumarDias(hoy, -dia) };
  return { vista, dia, todo, simula: true, inscripcion };
}

const conTodoGrabado = c => ({ ...c, unidades: c.unidades.map(u => ({ ...u, grabada: true })) });
const redir = (url, path) => Response.redirect(`${url.origin}${path}${url.search}`, 301);

const metodo = (request, ...ok) => (ok.includes(request.method) ? null : new Response('Método no permitido', { status: 405, headers: { allow: ok.join(', ') } }));

export async function rutasCursos(request, env, url) {
  const p = url.pathname;
  if (p !== BASE && !p.startsWith(`${BASE}/`)) return null;
  if (p === BASE) return redir(url, `${BASE}/`);
  const hoy = hoyMX();
  const vista = leerVista(env, url, hoy);
  const venta = ventaAbierta(env);

  // Rutas viejas (antes la app vivía en /learn/cursos/): a su lugar en app/
  const vieja = p.slice(BASE.length).match(/^\/(entrar|salir|cuenta|mis-cursos)\/?$/) || p.slice(BASE.length).match(/^\/([a-z0-9-]+)\/(clase\/[0-9]+-[0-9]+|pagar|listo)\/?$/);
  if (vieja) {
    const nuevo = vieja[2] ? `${APP}/${vieja[1]}/${vieja[2]}/` : `${APP}/${{ entrar: 'entrar/', salir: 'salir/', cuenta: 'perfil/', 'mis-cursos': '' }[vieja[1]]}`;
    return Response.redirect(`${url.origin}${nuevo}${url.search}`, request.method === 'POST' ? 308 : 301);
  }
  if (p === APP || p.startsWith(`${APP}/`)) return rutasApp(request, env, url, { hoy, vista, venta });

  // ---------- landing ----------
  const no = metodo(request, 'GET', 'HEAD');
  if (no) return no;
  if (p === `${BASE}/video/presentacion.mp4`) return servirVideo(request, env, 'presentacion', { publico: true });
  const sesion = await correoDeSesion(env, request);
  if (p === `${BASE}/`) return paginaCatalogo({ sesion, vista, pagados: vista?.simula ? {} : await nivelesPagados(env, sesion, hoy) });
  const m = p.slice(BASE.length + 1).match(/^([a-z0-9-]+)\/?$/);
  const c = m && cursoPorSlug(m[1]);
  if (!c) return null;
  if (!p.endsWith('/')) return redir(url, `${BASE}/${c.slug}/`);
  const pagados = vista?.simula ? {} : await nivelesPagados(env, sesion, hoy);
  const inscripcion = vista?.simula ? vista.inscripcion : pagados[c.slug] || null;
  return paginaLanding(c, { sesion, inscripcion, venta, vista });
}

async function rutasApp(request, env, url, { hoy, vista, venta }) {
  const p = url.pathname;
  if (p === APP) return redir(url, `${APP}/`);
  if (p === `${APP}/manifest.webmanifest`) return new Response(JSON.stringify(manifiesto()), { headers: { 'content-type': 'application/manifest+json', 'cache-control': 'public, max-age=3600' } });
  if (p === `${APP}/sw.js`) return new Response(serviceWorker(), { headers: { 'content-type': 'text/javascript; charset=utf-8', 'cache-control': 'no-cache', 'service-worker-allowed': `${APP}/` } });
  if (p === `${APP}/entrar` || p === `${APP}/entrar/`) {
    if (!p.endsWith('/')) return redir(url, `${APP}/entrar/`);
    return metodo(request, 'GET', 'HEAD', 'POST') || entrar(request, env, url, { vista });
  }
  const esPost = /^\/learn\/cursos\/app\/(?:pase\/[a-z0-9]+\/|[a-z0-9-]+\/(?:clase\/[0-9]+-[0-9]+\/avance|(?:lectura|ejercicio|examen)\/[0-9]+\/))$/.test(p);
  const esPagar = esPost || /^\/learn\/cursos\/app\/[a-z0-9-]+\/pagar\/$/.test(p);
  const no = esPagar ? metodo(request, 'GET', 'HEAD', 'POST') : metodo(request, 'GET', 'HEAD');
  if (no) return no;
  if (p === `${APP}/salir/` || p === `${APP}/salir`) return redirige(`${BASE}/`, { 'set-cookie': cookieFuera });

  const sesion = await correoDeSesion(env, request);
  let gratis = null, pagados = {}, invitada = null;
  if (sesion) {
    const alta = await alumno(env, sesion);
    gratis = { nivel: null, desde: alta?.creado_at ? hoyMX(Date.parse(alta.creado_at)) : hoy };   // cuenta gratis: la clase gratis de cada curso
    [pagados, invitada] = await Promise.all([nivelesPagados(env, sesion, hoy), invitacionDe(env, sesion, hoy)]);
  }
  // Inscripción en un curso: lo pagado (nivel más alto vigente) o, si no, la cuenta gratis. En vista previa manda la vista.
  const inscripcionDe = c => (vista?.simula ? vista.inscripcion : pagados[c.slug] || invitada || gratis);
  const deCurso = c => (vista?.todo ? conTodoGrabado(c) : c);
  const opc = { sesion: sesion || (vista?.simula && vista.inscripcion ? 'vista-previa' : null), vista, hoy, inscripcionDe, venta };   // en vista previa, las pestañas se ven como con cuenta

  if (p === `${APP}/`) return paginaInicio(opc);
  if (p === `${APP}/cursos` || p === `${APP}/cursos/`) return p.endsWith('/') ? paginaCursos(opc) : redir(url, `${APP}/cursos/`);
  if (p === `${APP}/perfil` || p === `${APP}/perfil/`) {
    if (!p.endsWith('/')) return redir(url, `${APP}/perfil/`);
    if (!sesion) return redirige(`${APP}/entrar/?sigue=${encodeURIComponent(`${APP}/perfil/`)}`);
    return paginaPerfil({ email: sesion, alta: await alumno(env, sesion), cursos: listaCursos().map(curso => ({ curso, inscripcion: inscripcionDe(curso) })), vista });
  }
  const pase = p.match(/\/app\/pase\/([a-z0-9]+)\/?$/);
  if (pase) {
    if (!p.endsWith('/')) return redir(url, `${p}/`);
    if (!sesion) return redirige(`${APP}/entrar/?sigue=${encodeURIComponent(p)}`);
    if (request.method === 'POST') {
      if (!mismoOrigen(request, env)) return fail('Solicitud inválida.', 403);
      return await activarPase(env, pase[1], sesion, hoy) ? redirige(`${APP}/`) : paginaPase({ sesion, vista, estado: 'no' });
    }
    const v = await verPase(env, pase[1], sesion, hoy);
    return v.estado === 'activo' ? redirige(`${APP}/`) : paginaPase({ sesion, vista, ...v });
  }
  const mat = p.slice(APP.length + 1).match(/^([a-z0-9-]+)\/(?:clase\/([0-9]+)-1\/(video|subtitulos\.vtt|avance)|(lectura|ejercicio|examen)\/([0-9]+)\/?)$/);
  if (mat) return rutasMaterial(request, env, url, { mat, opc, sesion, inscripcionDe, deCurso });
  const m = p.slice(APP.length + 1).match(/^([a-z0-9-]+)(?:\/(?:clase\/([0-9]+-[0-9]+)\/?|(pagar|listo)\/?)?)?$/);
  const hallado = m && cursoPorSlug(m[1]);
  if (!hallado) return null;
  const curso = deCurso(hallado);
  const enCurso = { ...opc, inscripcion: inscripcionDe(curso), filas: vista?.simula ? {} : await avanceDe(env, sesion, curso) };
  const nivelActual = vista?.simula ? vista.inscripcion?.nivel || null : pagados[curso.slug]?.nivel || null;
  if (m[3]) {
    if (!p.endsWith('/')) return redir(url, `${p}/`);
    if (m[3] === 'listo') return paginaListo(env, curso, url, { sesion, vista });
    const o = { sesion: enCurso.sesion, nivelActual, vista };
    return request.method === 'POST' ? pagar(request, env, curso, url, o) : paginaPagar(env, curso, url, o);
  }
  if (!m[2]) return p.endsWith('/') ? paginaCursoApp(curso, enCurso) : redir(url, `${APP}/${curso.slug}/`);
  const h = leccionPorId(curso, m[2]);
  if (!h) return null;
  if (!p.endsWith('/')) return redir(url, `${p}/`);
  return paginaClase(curso, h.unidad, h.leccion, enCurso);
}

// El video de una clase y el material de una unidad. Mismo permiso que la clase (acceso.js › puedeVer).
async function rutasMaterial(request, env, url, { mat, opc, sesion, inscripcionDe, deCurso }) {
  const [, slug, nVideo, medio, parte, nParte] = mat;
  const hallado = cursoPorSlug(slug), n = Number(nVideo ?? nParte);
  const curso = hallado && deCurso(hallado), unidad = curso?.unidades.find(u => u.n === n), leccion = unidad?.lecciones[0];
  if (!leccion) return null;
  const { vista, hoy } = opc, post = request.method === 'POST';
  const ver = puedeVer(curso, unidad, leccion, inscripcionDe(curso), hoy);
  const guarda = sesion && !vista?.simula;                       // en vista previa se califica, pero no se guarda nada
  if (post && !mismoOrigen(request, env)) return fail('Solicitud inválida.', 403);
  if (medio) {
    if (!ver.ok || !leccion.video) return fail('No tienes acceso a este video.', ver.ok ? 404 : 403);
    if (medio === 'video') return servirVideo(request, env, leccion.video);
    if (medio === 'subtitulos.vtt') return servirSubtitulos(env, leccion.video);
    if (!post) return fail('Método no permitido', 405);
    const b = await request.json().catch(() => null), seg = Math.floor(Number(b?.seg));
    if (!(seg >= 0 && seg < 36000)) return fail('Datos inválidos.', 400);
    if (guarda) await guardarVideo(env, sesion, curso, n, seg, b.visto === true);
    return new Response(null, { status: 204 });
  }
  if (!url.pathname.endsWith('/')) return redir(url, `${url.pathname}/`);
  const k = contenidoDe(curso, n);
  if (!ver.ok || !k?.[parte]) return redirige(rutaParte(curso, n, 'video') + (vista ? url.search : ''));   // la clase explica por qué está cerrada
  const fila = guarda ? (await avanceDe(env, sesion, curso))[n] : null, o = { ...opc, fila };
  const f = post ? await request.formData().catch(() => null) : null;
  if (parte === 'lectura') {
    if (!post) return paginaLectura(curso, unidad, o);
    if (guarda) await guardarLectura(env, sesion, curso, n);
    return redirige(rutaParte(curso, n, 'ejercicio') + (vista ? url.search : ''));
  }
  if (parte === 'ejercicio') {
    if (!post) return paginaEjercicio(curso, unidad, o);
    const r = leerEjercicio(curso, unidad, f);
    if (guarda) await guardarEjercicio(env, sesion, curso, n, r.respuestas, r.completo);
    return paginaEjercicio(curso, unidad, { ...o, ...r, guardado: true });
  }
  if (!post) return paginaExamen(curso, unidad, o);
  const r = calificar(curso, unidad, f);
  if (r.faltan) return paginaExamen(curso, unidad, { ...o, ...r });
  if (guarda) await guardarExamen(env, sesion, curso, n, r.aciertos, r.aciertos >= PASA);
  return paginaResultado(curso, unidad, r, o);
}
