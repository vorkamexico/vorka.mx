// Vorka Learn · Cursos (/learn/cursos/…): catálogo, ficha de cada curso, reproductor y Mis cursos. Ver _tienda/PLAN-CURSOS.md.
//
// Entrega 1 (esta): páginas, temario, niveles y reglas de acceso (acceso.js). Todavía sin cuentas ni cobro: toda visita es
// «sin cuenta». Para revisar cada caso existe la vista previa (?vista=visita|cuenta|esencial|profesional|certificacion&dia=N),
// que SOLO funciona con la variable CURSOS_VISTA=1 (entorno de pruebas o wrangler dev); en producción se ignora.
import { cursoPorSlug, leccionPorId, listaCursos } from './catalogo.js';
import { sumarDias } from './acceso.js';
import { paginaCatalogo, paginaCurso, paginaClase, paginaMisCursos, BASE } from './paginas.js';

const VISTAS = ['visita', 'cuenta', 'esencial', 'profesional', 'certificacion'];
export const hoyMX = (ahora = Date.now()) => new Date(ahora - 6 * 3600000).toISOString().slice(0, 10);   // centro de México (UTC−6)

// Vista previa → inscripción simulada. null = sin vista previa.
export function leerVista(env, url, hoy) {
  if (env?.CURSOS_VISTA !== '1') return null;
  const vista = VISTAS.includes(url.searchParams.get('vista')) ? url.searchParams.get('vista') : null;
  const todo = url.searchParams.get('todo') === '1';
  if (!vista) return { vista: 'visita', dia: 0, todo, inscripcion: null };
  const dia = Math.min(400, Math.max(0, parseInt(url.searchParams.get('dia'), 10) || 0));
  const inscripcion = vista === 'visita' ? null : { nivel: vista === 'cuenta' ? null : vista, desde: sumarDias(hoy, -dia) };
  return { vista, dia, todo, inscripcion };
}

const GET = r => r.method === 'GET' || r.method === 'HEAD';
const redir = (url, path) => Response.redirect(`${url.origin}${path}${url.search}`, 301);

export async function rutasCursos(request, env, url) {
  const p = url.pathname;
  if (p !== BASE && !p.startsWith(`${BASE}/`)) return null;
  if (!GET(request)) return new Response('Método no permitido', { status: 405, headers: { allow: 'GET, HEAD' } });
  const hoy = hoyMX();
  const v = leerVista(env, url, hoy);
  const opc = { vista: v, hoy, inscripcion: v?.inscripcion ?? null };

  if (p === BASE) return redir(url, `${BASE}/`);
  if (p === `${BASE}/`) return paginaCatalogo(opc);
  if (p === `${BASE}/mis-cursos` ) return redir(url, `${BASE}/mis-cursos/`);
  if (p === `${BASE}/mis-cursos/`) {
    const comoGrabado = c => v?.todo ? { ...c, unidades: c.unidades.map(u => ({ ...u, grabada: true })) } : c;
    const inscripciones = opc.inscripcion ? listaCursos().map(curso => ({ curso: comoGrabado(curso), inscripcion: opc.inscripcion })) : [];
    return paginaMisCursos({ ...opc, inscripciones });
  }
  const m = p.slice(BASE.length + 1).match(/^([a-z0-9-]+)(?:\/(?:clase\/([0-9]+-[0-9]+)\/?)?)?$/);
  let curso = m && cursoPorSlug(m[1]);
  if (curso && v?.todo) curso = { ...curso, unidades: curso.unidades.map(u => ({ ...u, grabada: true })) };   // vista previa: «todo grabado»
  if (!curso) return null;
  if (!m[2]) return p.endsWith('/') ? paginaCurso(curso, opc) : redir(url, `${BASE}/${curso.slug}/`);
  const hallada = leccionPorId(curso, m[2]);
  if (!hallada) return null;
  if (!p.endsWith('/')) return redir(url, `${p}/`);
  return paginaClase(curso, hallada.unidad, hallada.leccion, opc);
}
