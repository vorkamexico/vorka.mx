// Vorka Learn · Cursos (/learn/cursos/…): una app propia, como la del Club. Ver _tienda/PLAN-CURSOS.md.
//
//   /                      inicio: cursos (y «sigue aprendiendo» si ya tienes cuenta)
//   <slug>/                el curso: temario, quién enseña, niveles, certificación, preguntas
//   <slug>/clase/<n-m>/    reproductor con temario lateral; la clase gratis pide solo el correo
//   mis-cursos/            tus cursos y tu avance
//   entrar/                correo → código de 6 dígitos → cuenta gratis (sin tarjeta). ?sigue=<ruta> regresa a donde estabas
//   cuenta/  salir/        tu cuenta · cerrar sesión
//   manifest.webmanifest, sw.js   para instalarla como app
//
//   <slug>/pagar/?nivel=k  elegir contado o a meses y pasar a Stripe (solo con CURSOS_VENTA=1)
//   <slug>/listo/?order=id regreso de Stripe: confirmado, OXXO pendiente, confirmando, reembolsado
//
// Cuenta gratis = la clase gratis. Los niveles pagados salen de las órdenes pagadas de la tienda (inscripciones.js). Para revisar cada
// nivel existe la vista previa (?vista=visita|cuenta|esencial|profesional|certificacion&dia=N&todo=1), que SOLO funciona con
// CURSOS_VISTA=1 (entorno de pruebas o wrangler dev); en producción se ignora.
import { cursoPorSlug, leccionPorId, listaCursos } from './catalogo.js';
import { sumarDias } from './acceso.js';
import { paginaInicio, paginaCurso, paginaClase, paginaMisCursos } from './paginas.js';
import { BASE, manifiesto, serviceWorker } from './vista.js';
import { nivelesPagados } from './inscripciones.js';
import { ventaAbierta, paginaPagar, pagar, paginaListo } from './pagar.js';
import { correoDeSesion, alumno, entrar, paginaCuenta, cookieFuera, redirige } from './cuenta.js';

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

export async function rutasCursos(request, env, url) {
  const p = url.pathname;
  if (p !== BASE && !p.startsWith(`${BASE}/`)) return null;
  if (p === `${BASE}/manifest.webmanifest`) return new Response(JSON.stringify(manifiesto()), { headers: { 'content-type': 'application/manifest+json', 'cache-control': 'public, max-age=3600' } });
  if (p === `${BASE}/sw.js`) return new Response(serviceWorker(), { headers: { 'content-type': 'text/javascript; charset=utf-8', 'cache-control': 'no-cache', 'service-worker-allowed': `${BASE}/` } });

  const hoy = hoyMX();
  const vista = leerVista(env, url, hoy);
  if (p === `${BASE}/entrar` || p === `${BASE}/entrar/`) {
    if (!p.endsWith('/')) return redir(url, `${BASE}/entrar/`);
    if (!['GET', 'HEAD', 'POST'].includes(request.method)) return new Response('Método no permitido', { status: 405, headers: { allow: 'GET, HEAD, POST' } });
    return entrar(request, env, url, { vista });
  }
  const esPagar = /^\/learn\/cursos\/[a-z0-9-]+\/pagar\/$/.test(p);
  if (request.method !== 'GET' && request.method !== 'HEAD' && !(esPagar && request.method === 'POST')) return new Response('Método no permitido', { status: 405, headers: { allow: 'GET, HEAD' } });
  if (p === `${BASE}/salir/` || p === `${BASE}/salir`) return redirige(`${BASE}/`, { 'set-cookie': cookieFuera });

  const sesion = await correoDeSesion(env, request);
  let gratis = null, pagados = {};
  if (sesion) {
    const alta = await alumno(env, sesion);
    gratis = { nivel: null, desde: alta?.creado_at ? hoyMX(Date.parse(alta.creado_at)) : hoy };   // cuenta gratis: la clase gratis de cada curso
    pagados = await nivelesPagados(env, sesion, hoy);
  }
  // Inscripción en un curso: lo pagado (nivel más alto vigente) o, si no, la cuenta gratis. En vista previa manda la vista.
  const inscripcionDe = c => (vista?.simula ? vista.inscripcion : pagados[c.slug] || gratis);
  const inscripcion = vista?.simula ? vista.inscripcion : gratis;
  const venta = ventaAbierta(env);
  const deCurso = c => (vista?.todo ? conTodoGrabado(c) : c);
  const opc = { sesion: sesion || (vista?.simula && inscripcion ? 'vista-previa' : null), vista, hoy, inscripcion, inscripcionDe, venta };   // en vista previa, las pestañas se ven como con cuenta

  if (p === BASE) return redir(url, `${BASE}/`);
  if (p === `${BASE}/`) return paginaInicio(opc);
  if (p === `${BASE}/cuenta` || p === `${BASE}/cuenta/`) {
    if (!p.endsWith('/')) return redir(url, `${BASE}/cuenta/`);
    if (!sesion) return redirige(`${BASE}/entrar/?sigue=${encodeURIComponent(`${BASE}/cuenta/`)}`);
    return paginaCuenta({ email: sesion, alta: await alumno(env, sesion), vista });
  }
  if (p === `${BASE}/mis-cursos`) return redir(url, `${BASE}/mis-cursos/`);
  if (p === `${BASE}/mis-cursos/`) {
    const inscripciones = listaCursos().map(curso => ({ curso: deCurso(curso), inscripcion: inscripcionDe(curso) })).filter(x => x.inscripcion);
    return paginaMisCursos({ ...opc, inscripciones });
  }
  const m = p.slice(BASE.length + 1).match(/^([a-z0-9-]+)(?:\/(?:clase\/([0-9]+-[0-9]+)\/?|(pagar|listo)\/?)?)?$/);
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
  if (!m[2]) return p.endsWith('/') ? paginaCurso(curso, enCurso) : redir(url, `${BASE}/${curso.slug}/`);
  const h = leccionPorId(curso, m[2]);
  if (!h) return null;
  if (!p.endsWith('/')) return redir(url, `${p}/`);
  return paginaClase(curso, h.unidad, h.leccion, enCurso);
}
