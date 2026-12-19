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
//   app/<slug>/pagar/?nivel=k          contado o a meses → Stripe (solo con CURSOS_VENTA=1)
//   app/<slug>/listo/?order=id         regreso de Stripe
//   app/perfil/                        correo, tu nivel en cada curso, instalar, ayuda y salir
//   app/entrar/  app/salir/            correo → código de 6 dígitos (sin tarjeta) · cerrar sesión
//   app/manifest.webmanifest, app/sw.js
// Las rutas viejas de la app (/learn/cursos/entrar/, mis-cursos/, cuenta/, <slug>/clase/…, <slug>/pagar/…) redirigen a app/.
//
// Vista previa (?vista=visita|cuenta|esencial|profesional|certificacion&dia=N&todo=1): SOLO con CURSOS_VISTA=1 (pruebas).
import { cursoPorSlug, leccionPorId, listaCursos, instructorPorSlug } from './catalogo.js';
import { sumarDias } from './acceso.js';
import { paginaInicio, paginaCursos, paginaCursoApp, paginaClase } from './paginas.js';
import { paginaCatalogo, paginaLanding, paginaInstructor } from './landing.js';
import { BASE, APP, manifiesto, serviceWorker } from './vista.js';
import { nivelesPagados } from './inscripciones.js';
import { ventaAbierta, paginaPagar, pagar, paginaListo } from './pagar.js';
import { correoDeSesion, alumno, entrar, paginaPerfil, cookieFuera, redirige } from './cuenta.js';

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
  const sesion = await correoDeSesion(env, request);
  if (p === `${BASE}/`) return paginaCatalogo({ sesion, vista, pagados: vista?.simula ? {} : await nivelesPagados(env, sesion, hoy) });
  const mi = p.slice(BASE.length + 1).match(/^instructores\/([a-z0-9-]+)(\/?)$/);
  if (mi) {
    const i = instructorPorSlug(mi[1]);
    if (!i) return null;
    if (!mi[2]) return redir(url, `${BASE}/instructores/${i.slug}/`);
    return paginaInstructor(i, { sesion, vista, pagados: vista?.simula ? {} : await nivelesPagados(env, sesion, hoy) });
  }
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
  const esPagar = /^\/learn\/cursos\/app\/[a-z0-9-]+\/pagar\/$/.test(p);
  const no = esPagar ? metodo(request, 'GET', 'HEAD', 'POST') : metodo(request, 'GET', 'HEAD');
  if (no) return no;
  if (p === `${APP}/salir/` || p === `${APP}/salir`) return redirige(`${BASE}/`, { 'set-cookie': cookieFuera });

  const sesion = await correoDeSesion(env, request);
  let gratis = null, pagados = {};
  if (sesion) {
    const alta = await alumno(env, sesion);
    gratis = { nivel: null, desde: alta?.creado_at ? hoyMX(Date.parse(alta.creado_at)) : hoy };   // cuenta gratis: la clase gratis de cada curso
    pagados = await nivelesPagados(env, sesion, hoy);
  }
  // Inscripción en un curso: lo pagado (nivel más alto vigente) o, si no, la cuenta gratis. En vista previa manda la vista.
  const inscripcionDe = c => (vista?.simula ? vista.inscripcion : pagados[c.slug] || gratis);
  const deCurso = c => (vista?.todo ? conTodoGrabado(c) : c);
  const opc = { sesion: sesion || (vista?.simula && vista.inscripcion ? 'vista-previa' : null), vista, hoy, inscripcionDe, venta };   // en vista previa, las pestañas se ven como con cuenta

  if (p === `${APP}/`) return paginaInicio(opc);
  if (p === `${APP}/cursos` || p === `${APP}/cursos/`) return p.endsWith('/') ? paginaCursos(opc) : redir(url, `${APP}/cursos/`);
  if (p === `${APP}/perfil` || p === `${APP}/perfil/`) {
    if (!p.endsWith('/')) return redir(url, `${APP}/perfil/`);
    if (!sesion) return redirige(`${APP}/entrar/?sigue=${encodeURIComponent(`${APP}/perfil/`)}`);
    return paginaPerfil({ email: sesion, alta: await alumno(env, sesion), cursos: listaCursos().map(curso => ({ curso, inscripcion: inscripcionDe(curso) })), vista });
  }
  const m = p.slice(APP.length + 1).match(/^([a-z0-9-]+)(?:\/(?:clase\/([0-9]+-[0-9]+)\/?|(pagar|listo)\/?)?)?$/);
  const hallado = m && cursoPorSlug(m[1]);
  if (!hallado) return null;
  const curso = deCurso(hallado);
  const enCurso = { ...opc, inscripcion: inscripcionDe(curso) };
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
