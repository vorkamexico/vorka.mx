// Simuladores de examen de la tienda. Cada uno es una configuración del motor (motor.js):
//   vorka.mx/simulador-paa   → paa.js
//   vorka.mx/simulador-unam  → unam.js (4 áreas de licenciatura)
//   vorka.mx/simulador-ecoems → ecoems.js (bachillerato UNAM e IPN, sin áreas)
//   vorka.mx/simulador-prepa-ug → prepa-ug.js (EXANI-I para el bachillerato de la UG, sin áreas, 3 opciones)
//   vorka.mx/simulador-ipn   → ipn.js (nivel superior del IPN, 3 áreas; banco de los de UNAM y PAA)
//   vorka.mx/simulador-exani-ii → exani-ii.js (licenciatura en las universidades que usan EXANI-II; 2 módulos a elegir, 3 opciones)
//   vorka.mx/simulador-excoba → excoba.js (licenciatura en la UAQ y la UG; 3 asignaturas a elegir, respuesta semiconstruida)
//   vorka.mx/simulador-piense-ii → piense-ii.js (PrepaTec y otras prepas; 4 pruebas del College Board, 4 o 5 opciones)
//   vorka.mx/simulador-ingles → ingles.js (puro inglés con tutor, de A2 a B2; no prepara un examen oficial)
// Para sumar uno nuevo: su configuración, su banco y sus productos en D1 (con contenido.acceso.app = su ruta sin "/").
import { PAA } from './paa.js';
import { UNAM } from './unam.js';
import { ECOEMS } from './ecoems.js';
import { PREPA_UG } from './prepa-ug.js';
import { IPN } from './ipn.js';
import { EXANI_II } from './exani-ii.js';
import { paginaPaaUniversidad } from './paa-universidades.js';
import { paginaCalculadoraPaa } from './paa-calculadora.js';
import { paginaAciertosUnam, paginaCarreraUnam } from './unam-aciertos.js';
import { paginaAreaUnam } from './unam-areas.js';
import { paginaAciertosIpn, paginaCarreraIpn } from './ipn-aciertos.js';
import { EXCOBA } from './excoba.js';
import { paginaExaniUniversidad, paginaSelector } from './exani-universidades.js';
import { paginaExcobaUniversidad } from './excoba-universidades.js';
import { PIENSE_II } from './piense-ii.js';
import { paginaPienseEscuela } from './piense-escuelas.js';
import { paginaPienseGuia } from './piense-guia.js';
import { INGLES } from './ingles.js';
import { paginaGratis } from './gratis.js';
import { paginaNivel, RUTA_NIVEL } from './ingles-nivel.js';
import { paginaLiga, archivoLiga } from './liga.js';
import { MARCAS } from '../marca-producto.js';

// Se arma al usarse (no al cargar el módulo): los simuladores importan la tienda, que a su vez importa este archivo
export const simuladores = () => [PAA, UNAM, ECOEMS, PREPA_UG, IPN, EXANI_II, EXCOBA, PIENSE_II, INGLES];
export const simuladorDe = app => simuladores().find(s => s.APP === app) || null;
// Simulador al que da acceso un producto (por su contenido en D1), o null
export const simuladorDeContenido = contenido => {
  try { const c = typeof contenido === 'string' ? JSON.parse(contenido || '{}') : contenido || {}; return simuladorDe(c.acceso?.app); } catch { return null; }
};

// Varios simuladores con el mismo correo: cada uno guarda su propia sesión (cookie vk_<simulador>, Path=/), así que desde
// uno se sabe quién eres y se abre el otro sin pedir código. «Tus simuladores» los junta en la app.
async function correoDeSesion(env, req) {
  for (const s of simuladores()) {
    const a = await s.accesoLigaDe(env, req).catch(() => null);
    if (a && !a.cerrada) return String(a.orden.email).toLowerCase();
  }
  return null;
}
export async function misSimuladores(env, email) {
  const lista = await Promise.all(simuladores().map(async s => {
    const a = await s.accesoPorCorreo(env, email).catch(() => null);
    const m = MARCAS[s.APP] || [];
    return a && { app: s.APP, ruta: `${s.RUTA}/`, nombre: m[1] || s.titulo, color: m[0] || '#141114', vence: new Date(a.vence).toISOString().slice(0, 10), soloLiga: !!a.soloLiga };
  }));
  return lista.filter(Boolean);
}
const sinCache = { 'cache-control': 'no-store' };

export async function rutasSimulador(req, env, url) {
  // GET /api/mis-simuladores → los simuladores vigentes del correo de esta sesión (para «Tus simuladores» en la app)
  if (url.pathname === '/api/mis-simuladores' && req.method === 'GET') {
    const email = await correoDeSesion(env, req);
    return Response.json({ simuladores: email ? await misSimuladores(env, email) : [] }, { headers: sinCache });
  }
  // GET /<simulador>/abrir/ → entra a ese simulador con la sesión de otro (mismo correo). Si no lo tiene, a su página de venta.
  const ab = url.pathname.match(/^\/(simulador-[a-z0-9-]+)\/abrir\/?$/);
  if (ab && req.method === 'GET') {
    const sim = simuladorDe(ab[1]);
    if (sim) {
      const ya = await sim.accesoLigaDe(env, req);
      if (ya && !ya.cerrada) return sim.irAlSimulador(null, ya.soloLiga);
      const email = await correoDeSesion(env, req);
      const a = email && await sim.accesoPorCorreo(env, email);
      if (!a) return new Response(null, { status: 303, headers: { location: email ? `${sim.RUTA}/` : `${sim.RUTA}/entrar/`, ...sinCache } });
      return sim.irAlSimulador(await sim.cookieAcceso(env, a.orden.id, a.vence, { ua: req.headers.get('user-agent') || '' }), a.soloLiga);
    }
  }
  // Las guías viven en Vorka Learn (/learn/…); /<simulador>/guias/… redirige (rutasLearn, en src/index.js)
  // Simulacro gratis de 10 preguntas: /<simulador>/gratis/ (gratis.js). Va primero: «gratis» no es una universidad.
  const g = url.pathname.match(/^\/(simulador-[a-z0-9-]+)\/gratis(\/?)$/);
  if (g && (req.method === 'GET' || req.method === 'HEAD')) {
    const sim = simuladorDe(g[1]);
    const r = sim && await paginaGratis(env, sim);
    if (r) return g[2] ? r : Response.redirect(`${url.origin}/${g[1]}/gratis/`, 301);
  }
  // Test de nivel de inglés gratis (ingles-nivel.js)
  if ((url.pathname === RUTA_NIVEL || `${url.pathname}/` === RUTA_NIVEL) && (req.method === 'GET' || req.method === 'HEAD'))
    return url.pathname === RUTA_NIVEL ? paginaNivel(env, simuladorDe('simulador-ingles')) : Response.redirect(`${url.origin}${RUTA_NIVEL}`, 301);
  // Liga semanal de cada examen (solo con el simulador comprado): /<simulador>/liga/ (liga.js). Antes de las universidades.
  // Dentro de la app: /<simulador>/liga/ es la pestaña Jugar y /<simulador>/liga/comunidad/ la pestaña Comunidad
  const la = url.pathname.match(/^\/(simulador-[a-z0-9-]+)\/liga\.(js|css)$/);
  if (la && (req.method === 'GET' || req.method === 'HEAD') && simuladorDe(la[1])) return archivoLiga(la[2]);
  const lg = url.pathname.match(/^\/(simulador-[a-z0-9-]+)\/liga(\/comunidad)?(\/?)$/);
  if (lg && (req.method === 'GET' || req.method === 'HEAD')) {
    const sim = simuladorDe(lg[1]);
    const r = sim && await paginaLiga(env, sim, req, lg[2] ? 'comunidad' : 'jugar');
    if (r) return lg[3] ? r : Response.redirect(`${url.origin}/${lg[1]}/liga${lg[2] || ''}/`, 301);
  }
  // Páginas de la PAA por universidad: /simulador-paa/<universidad>/
  const u = url.pathname.match(/^\/simulador-paa\/([a-z-]{2,30})(\/?)$/);
  if (u && (req.method === 'GET' || req.method === 'HEAD') && !['app.js', 'app.css', 'entrar', 'liga'].includes(u[1])) {
    const r = u[1] === 'calculadora' ? await paginaCalculadoraPaa(env) : await paginaPaaUniversidad(env, u[1]);
    if (r) return u[2] ? r : Response.redirect(`${url.origin}/simulador-paa/${u[1]}/`, 301);
  }
  // UNAM: aciertos por carrera y plantel (/simulador-unam/aciertos/ y /simulador-unam/aciertos/<carrera>/)
  const ua = url.pathname.match(/^\/simulador-unam\/aciertos(?:\/([a-z0-9-]{2,80}))?(\/?)$/);
  if (ua && (req.method === 'GET' || req.method === 'HEAD')) {
    const r = ua[1] ? await paginaCarreraUnam(env, ua[1]) : await paginaAciertosUnam(env);
    if (r) return ua[2] ? r : Response.redirect(`${url.origin}/simulador-unam/aciertos/${ua[1] ? `${ua[1]}/` : ''}`, 301);
  }
  // UNAM: una página por área (/simulador-unam/area-1/ … /area-4/)
  const ar = url.pathname.match(/^\/simulador-unam\/area-([1-4])(\/?)$/);
  if (ar && (req.method === 'GET' || req.method === 'HEAD')) {
    const r = await paginaAreaUnam(env, ar[1]);
    if (r) return ar[2] ? r : Response.redirect(`${url.origin}/simulador-unam/area-${ar[1]}/`, 301);
  }
  // IPN: aciertos y lugares por carrera (/simulador-ipn/aciertos/ y /simulador-ipn/aciertos/<carrera>/)
  const ia = url.pathname.match(/^\/simulador-ipn\/aciertos(?:\/([a-z0-9-]{2,60}))?(\/?)$/);
  if (ia && (req.method === 'GET' || req.method === 'HEAD')) {
    const r = ia[1] ? await paginaCarreraIpn(env, ia[1]) : await paginaAciertosIpn(env);
    if (r) return ia[2] ? r : Response.redirect(`${url.origin}/simulador-ipn/aciertos/${ia[1] ? `${ia[1]}/` : ''}`, 301);
  }
  // EXANI-II: «¿Cuál te sirve?» (/simulador-exani-ii/universidades/) y una página por universidad (/simulador-exani-ii/<universidad>/)
  const x = url.pathname.match(/^\/simulador-exani-ii\/([a-z-]{2,30})(\/?)$/);
  if (x && (req.method === 'GET' || req.method === 'HEAD')) {
    const r = x[1] === 'universidades' ? await paginaSelector(env) : await paginaExaniUniversidad(env, x[1]);
    if (r) return x[2] ? r : Response.redirect(`${url.origin}/simulador-exani-ii/${x[1]}/`, 301);
  }
  // EXCOBA: una página por universidad (/simulador-excoba/uaq/ y /simulador-excoba/ug/) con las asignaturas de cada carrera
  const e = url.pathname.match(/^\/simulador-excoba\/(uaq|ug)(\/?)$/);
  if (e && (req.method === 'GET' || req.method === 'HEAD')) {
    const r = await paginaExcobaUniversidad(env, e[1]);
    if (r) return e[2] ? r : Response.redirect(`${url.origin}/simulador-excoba/${e[1]}/`, 301);
  }
  // PIENSE II: una página por escuela (/simulador-piense-ii/prepatec/)
  const pz = url.pathname.match(/^\/simulador-piense-ii\/([a-z]+)(\/?)$/);
  if (pz && (req.method === 'GET' || req.method === 'HEAD')) {
    const r = pz[1] === 'guia' ? await paginaPienseGuia(env) : await paginaPienseEscuela(env, pz[1]);
    if (r) return pz[2] ? r : Response.redirect(`${url.origin}/simulador-piense-ii/${pz[1]}/`, 301);
  }
  for (const s of simuladores()) { const r = await s.rutas(req, env, url); if (r) return r; }
  return null;
}

// Compatibilidad: quien no dice de qué simulador habla, habla del PAA (el primero)
export const APP = 'simulador-paa';
export const cookieAcceso = (env, orderId, venceMs, app = APP, op = {}) => simuladorDe(app).cookieAcceso(env, orderId, venceMs, op);
export const ordenConAcceso = (env, orderId, ahora, app = APP) => simuladorDe(app).ordenConAcceso(env, orderId, ahora);
// Solo puede comprar simulacros o exámenes adicionales quien ya tiene ese simulador (lo revisa /api/checkout)
export const puedeComprarIntento = (env, email, app = APP) => (simuladorDe(app) || PAA).puedeComprarIntento(env, email);
