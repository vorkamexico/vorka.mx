// Motor de los simuladores de examen de la tienda (PAA, UNAM, ECOEMS…). Cada simulador es una configuración
// (paa.js, unam.js, …) y aquí vive lo que comparten: acceso con cookie firmada, intentos, resultados y la app.
//
// /<app>/                 → la app si hay acceso; si no, página de venta con el botón a la tienda
// /<app>/entrar/<token>   → valida el token del correo de compra y deja la cookie de acceso (la primera vez que se usa
//                           esa liga; si ya se usó, pide un código que llega al correo del dueño). POST: código.
// /<app>/app.js|app.css   → cliente (público: no trae respuestas)
// /api/<app>/banco        → reactivos con respuestas y explicaciones (solo con acceso) y la configuración del examen
// /api/<app>/yo           → nombre, correo e historial de resultados (y la manada: días con práctica y su lobito)
// /api/<app>/dia          → POST { dia }: marca un día con práctica (la racha es la misma en cualquier dispositivo)
// /api/<app>/lobo         → POST { pelaje, accesorio, playera, nombre }: guarda su lobito (uno por correo, en todos los simuladores)
// /api/<app>/resultados   → POST guarda un resultado
// /api/<app>/iniciar      → POST abre un simulacro (gasta 1 intento; si hay uno abierto, lo retoma). { tipo, area? }
// /api/<app>/abandonar    → POST cierra el simulacro abierto (el intento ya se gastó)
// /api/<app>/salir        → POST borra la cookie
// /<app>/entrar/           → «Entrar con mi correo»: código de 6 dígitos al correo de la compra (para la app instalada, que en
//                           iPhone no siempre comparte la sesión de Safari). POST: accion=enviar|codigo
// /<app>/manifest.webmanifest, /<app>/sw.js → la app instalable (instalable.js)
// /api/<app>/estudio, apuntes, push → plan de estudio, apuntes y recordatorios del plan Completo (estudio.js)
//
// Acceso: cookie HttpOnly firmada con HMAC (DOWNLOAD_TOKEN_SECRET) que lleva el id del dispositivo. En cada petición se
// revisa en D1 que la orden siga pagada (un reembolso corta el acceso), que esté dentro de su vigencia (venceDe) y que el
// dispositivo siga activo. Todo se suma por correo del comprador.
// Cuentas compartidas: máximo MAX_DISPOSITIVOS por correo y simulador. Al entrar uno más se cierra el que lleva más
// tiempo sin usarse y se avisa al dueño; una liga del correo entra directo solo la primera vez (luego pide código).
//
// Planes por simulador: "Práctica" (Calentamientos, Medios y práctica sin límite), "Examen"
// (exámenes completos) y "Completo" (los dos). Adicionales: "intento" suma 1 Medio y "examen" suma 1 examen oficial.
import { one, all, run, json, fail, enc, hex, iguales, aleatorio, sha256, correoOculto } from '../util.js';
import { hashToken } from '../entrega.js';
import { pagina, aviso, nonce, seguridad, esc } from '../paginas.js';
import { dentroDelLimite } from '../modelo.js';
import { enviar, marco, boton, P, SOPORTE } from '../correo.js';
import { FLECHA, CHECK, LOGO, VERSION } from '../marco.generado.js';
import { APP_JS, APP_CSS } from './cliente.generado.js';
import { crearDiagnostico } from './diagnostico.js';
import { manifiesto, serviceWorker, iconoDe, colorDe } from './instalable.js';
import { crearEstudio, tieneEstudio, enMexico } from './estudio.js';
import { VIDEOS } from './videos.generado.js';
import { loboValido, loboSVG } from './lobo.js';
import { nombreGrosero, nombreLiga } from './liga-reglas.js';
import { suscripcionApp, finCortesia } from '../suscripciones.js';
import { codigoDe, saldoDe, nivelActual } from '../puntos.js';
import { NIVELES } from '../puntos-reglas.js';
import { PCT_REFERIDO } from '../descuentos.js';
import { ligaResena, yaReseno } from '../resenas.js';
import { siguienteDe } from '../siguiente.js';
import { TEMA_HEAD } from '../tema.js';

// Vigencia: 6 meses desde la compra. Lo comprado antes del corte conserva el año que se le prometió (un regalo cuenta
// por la fecha en que se compró, no en la que se abrió).
export const VIGENCIA_MESES = 6;
export const VIGENCIA_TXT = '6 meses';
const CORTE_VIGENCIA = Date.parse('2026-10-29T06:00:00Z');   // 29 oct 2026, 00:00 CDMX
export function venceDe(inicio, compra = inicio) {
  const ini = new Date(inicio).getTime();
  if (new Date(compra).getTime() < CORTE_VIGENCIA) return ini + 365 * 864e5;
  const d = new Date(ini); d.setUTCMonth(d.getUTCMonth() + VIGENCIA_MESES); return d.getTime();
}
// La Liga sola siempre dura VIGENCIA_MESES (salió después del corte del año)
const sumarVigencia = ini => { const d = new Date(ini); d.setUTCMonth(d.getUTCMonth() + VIGENCIA_MESES); return d.getTime(); };
const MAX_RESULTADO = 60_000;   // bytes de JSON por resultado
const MAX_PROGRESO = 200000;    // el examen más largo a medias pesa bastante menos
const MAX_HISTORIAL = 60;       // resultados que se guardan por compra
const ILIMITADO = 9999;
export const MAX_DISPOSITIVOS = 2;
const CODIGO_MIN = 15;          // vigencia del código para entrar desde otro dispositivo
const CODIGO_INTENTOS = 5;
const codigo6 = () => { const b = new Uint32Array(1); do crypto.getRandomValues(b); while (b[0] >= 4294000000); return String(b[0] % 1e6).padStart(6, '0'); };
// "iPhone · Safari": solo para que el dueño reconozca el dispositivo en el aviso
const MOVILES = ['iPhone', 'iPad', 'Android'];
const soDe = (ua = '') => etiquetaDe(ua).split(' · ')[0];
function etiquetaDe(ua = '') {
  const so = /iPhone/.test(ua) ? 'iPhone' : /iPad/.test(ua) ? 'iPad' : /Android/.test(ua) ? 'Android' : /Macintosh/.test(ua) ? 'Mac' : /Windows/.test(ua) ? 'Windows' : /Linux/.test(ua) ? 'Linux' : 'otro dispositivo';
  const nav = /Edg\//.test(ua) ? 'Edge' : /OPR\//.test(ua) ? 'Opera' : /Firefox\//.test(ua) ? 'Firefox' : /Chrome\//.test(ua) ? 'Chrome' : /Safari\//.test(ua) ? 'Safari' : '';
  return nav ? `${so} · ${nav}` : so;
}
const OS = 'https://os.vorka.mx'; // boletín de la Revista Sparks
// Nombre corto de cada simulador para el aviso «tu correo tiene otro simulador»
const NOMBRE_SIM = { paa: 'PAA', unam: 'UNAM', ipn: 'IPN', 'exani-ii': 'EXANI-II', excoba: 'EXCOBA', ecoems: 'ECOEMS', 'prepa-ug': 'prepa UG', 'piense-ii': 'PIENSE II' };
const SIN_REFERER = { 'referrer-policy': 'no-referrer' };
const versionDe = s => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7).toString(36);
const V_JS = versionDe(APP_JS), V_CSS = versionDe(APP_CSS);
const num = (v, min, max) => { const n = Math.round(Number(v) || 0); return Math.min(max, Math.max(min, n)); };
// Aciertos con crédito parcial (EXCOBA: las preguntas de varias respuestas valen 0.25, 0.5…): dos decimales
const num2 = (v, min, max) => { const n = Math.round((Number(v) || 0) * 100) / 100; return Math.min(max, Math.max(min, n)); };
const estatico = (cuerpo, tipo) => new Response(cuerpo, {
  headers: { 'content-type': tipo, 'cache-control': 'public, max-age=31536000, immutable', 'x-content-type-options': 'nosniff' },
});

// c: { app, ruta, cookie, firma, nombre, titulo, planes, slugIntento, slugExamen, incluidos, escala, banco, armar, cliente, venta }
//   escala: { tipo: 'paa' } (cada sección de 200 a 800) o { tipo: 'aciertos', total } (aciertos sobre el total del examen)
//   banco: { SECCIONES, SECCIONES_CALENTAMIENTO, SECCIONES_EXAMEN?, TEMAS, TEXTOS, REACTIVOS, AREAS? }
//   armar: { corto, examen, calentamiento } (azar, vistos, area) → [[ids por sección]]; minutos?(tipo, seccion, n) para los que
//          derivan sus secciones de los reactivos (UNAM: el examen depende del área)
// Regalo de Clara Pro para quien estudia con un simulador (motor.js › claraDe)
export const CLARA_REGALO = { meses: 3, metodo: 'cortesía: simulador Vorka (3 meses Clara Pro)' };

export function crearSimulador(c) {
  const { app: APP, ruta: RUTA, cookie: COOKIE, banco: BANCO } = c;
  const API = `/api/${APP}`;
  const TODOS = BANCO.REACTIVOS_TODOS || BANCO.REACTIVOS;   // con las retiradas: historiales y simulacros a medias las siguen encontrando
  const REACTIVO = Object.fromEntries(TODOS.map(r => [r.id, r]));
  const AREAS = BANCO.AREAS || null;
  const areaValida = a => (AREAS ? (AREAS.some(x => x.id === a) ? a : AREAS[0].id) : null);
  const escalaPAA = c.escala.tipo === 'paa';

  // ---------- firma de la cookie ----------
  async function firma(env, texto) {
    if (!env.DOWNLOAD_TOKEN_SECRET) throw new Error('Falta DOWNLOAD_TOKEN_SECRET');
    const llave = await crypto.subtle.importKey('raw', enc.encode(env.DOWNLOAD_TOKEN_SECRET), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
    return hex(await crypto.subtle.sign('HMAC', llave, enc.encode(`${c.firma}|${texto}`)));
  }
  // Cookie de un dispositivo nuevo de esta compra (lo registra; si ya hay MAX_DISPOSITIVOS, cierra el más antiguo)
  async function cookieAcceso(env, orderId, venceMs, { ua = '' } = {}) {
    const orden = await one(env, 'SELECT email FROM orders WHERE id = ?', orderId);
    const dev = await nuevoDispositivo(env, String(orden?.email || '').toLowerCase(), ua);
    return cookieDe(env, orderId, venceMs, dev);
  }
  async function cookieDe(env, orderId, venceMs, dev) {
    const exp = Math.floor(venceMs / 1000);
    const valor = `${orderId}.${exp}.${dev}.${await firma(env, `${orderId}.${exp}.${dev}`)}`;
    const maxAge = Math.max(0, exp - Math.floor(Date.now() / 1000));
    return `${COOKIE}=${valor}; Max-Age=${maxAge}; Path=/; Secure; HttpOnly; SameSite=Lax`;
  }
  const cookieBorrar = () => `${COOKIE}=; Max-Age=0; Path=/; Secure; HttpOnly; SameSite=Lax`;
  const leerCookie = req => { const m = (req.headers.get('cookie') || '').match(new RegExp(`(?:^|;\\s*)${COOKIE}=([^;]+)`)); return m ? m[1] : null; };
  // { orderId, exp, dev } si la cookie es de este simulador y su firma es buena (no revisa la orden ni el dispositivo)
  async function cookieValida(env, req, ahora = Date.now()) {
    const k = leerCookie(req);
    const m = k && k.match(/^([0-9a-f-]{36})\.(\d{9,11})\.([0-9a-f]{32})\.([0-9a-f]{64})$/);
    if (!m) return null;
    const [, orderId, exp, dev, sig] = m;
    if (Number(exp) * 1000 < ahora) return null;
    if (!iguales(sig, await firma(env, `${orderId}.${exp}.${dev}`))) return null;
    return { orderId, exp: Number(exp), dev };
  }

  // ---------- dispositivos ----------
  // app: entra desde la app instalada en el celular. Esa app y el navegador del mismo celular son el mismo aparato, así que
  // la sesión del navegador (Safari, Chrome…) del mismo tipo de celular se cierra sin aviso y la app ocupa su lugar: el límite
  // de MAX_DISPOSITIVOS sigue contando aparatos, no navegadores.
  async function nuevoDispositivo(env, email, ua, { app = false } = {}) {
    const id = aleatorio(16), ahora = new Date().toISOString(), so = soDe(ua);
    const etiqueta = app ? `${so} · App` : etiquetaDe(ua);
    if (app && MOVILES.includes(so))
      await run(env, "UPDATE simulador_dispositivos SET revocado_at = ?, motivo = 'app' WHERE email = ? AND app = ? AND revocado_at IS NULL AND etiqueta <> ? AND (etiqueta = ? OR etiqueta LIKE ?)",
        ahora, email, APP, `${so} · App`, so, `${so} · %`);
    await run(env, 'INSERT INTO simulador_dispositivos (id, email, app, etiqueta, creado_at, usado_at) VALUES (?,?,?,?,?,?)', id, email, APP, etiqueta, ahora, ahora);
    // Se quedan los MAX_DISPOSITIVOS usados más recientemente (el nuevo es el más reciente)
    const activos = await all(env, 'SELECT id FROM simulador_dispositivos WHERE email = ? AND app = ? AND revocado_at IS NULL ORDER BY usado_at DESC, rowid DESC', email, APP);
    const sobran = activos.slice(MAX_DISPOSITIVOS);
    for (const d of sobran) await run(env, "UPDATE simulador_dispositivos SET revocado_at = ?, motivo = 'limite' WHERE id = ?", ahora, d.id);
    if (sobran.length) await avisoNuevoDispositivo(env, email, etiqueta).catch(e => console.error('simulador: aviso de dispositivo', e?.message));
    return id;
  }
  async function avisoNuevoDispositivo(env, email, etiqueta) {
    await enviar(env, { para: email, asunto: `Tu ${c.titulo} se abrió en otro dispositivo`, idempotencia: `sim-disp-${aleatorio(8)}`,
      html: marco('Se abrió tu simulador en otro dispositivo', `<p style="${P}">Alguien entró a tu ${esc(c.titulo)} desde <b>${esc(etiqueta)}</b>. Cada cuenta funciona en máximo ${MAX_DISPOSITIVOS} dispositivos a la vez, así que cerramos la sesión en el que tenía más tiempo sin usarse.</p><p style="${P}">Si fuiste tú, no tienes que hacer nada. Si no, no compartas los enlaces de tus correos de Vorka: son tu llave de entrada. ¿Dudas? Escríbenos a hola@vorka.mx.</p>`, { etiqueta: 'Simulador' }),
      texto: `Alguien entró a tu ${c.titulo} desde ${etiqueta}. Cada cuenta funciona en máximo ${MAX_DISPOSITIVOS} dispositivos a la vez, así que cerramos la sesión en el que tenía más tiempo sin usarse.\n\nSi fuiste tú, no tienes que hacer nada. Si no, no compartas los enlaces de tus correos de Vorka. ¿Dudas? hola@vorka.mx` });
  }

  // Un paquete de simuladores (acceso.apps) cuenta en cada simulador que incluye como su plan Completo
  const accesoDeItem = x => { try { const a = JSON.parse(x || '{}').acceso; return a?.app === APP ? a : Array.isArray(a?.apps) && a.apps.includes(APP) ? { ...a, app: APP, paqueteDe: a.app } : null; } catch { return null; } };
  // Compras pagadas de este correo con productos de este simulador: [{ orden_id, paid_at, cantidad, acceso }]
  async function comprasDe(env, email, porOrden = null) {
    const filas = await all(env, `SELECT o.id orden_id, o.paid_at, o.created_at, COALESCE((SELECT g.paid_at FROM orders g WHERE g.id = o.regalo_de), o.paid_at, o.created_at) compra_at, i.cantidad, p.contenido FROM orders o
      JOIN order_items i ON i.order_id = o.id JOIN products p ON p.id = i.product_id
      WHERE o.email = ${porOrden ? '(SELECT lower(email) FROM orders WHERE id = ?)' : '?'} AND o.estado = 'paid' AND o.regalo = 0
        AND (o.regalo_de IS NULL OR EXISTS (SELECT 1 FROM orders g WHERE g.id = o.regalo_de AND g.estado = 'paid'))
      ORDER BY o.paid_at DESC`, porOrden || String(email).toLowerCase());
    return filas.map(f => ({ ...f, acceso: accesoDeItem(f.contenido) })).filter(f => f.acceso);
  }
  // Compra base = el simulador; 'intento' suma simulacros Medios y 'examen' suma exámenes completos
  // 'liga' renueva solo la Liga semanal: tampoco es base (no abre los simulacros)
  const esBase = x => x.acceso.tipo !== 'intento' && x.acceso.tipo !== 'examen' && x.acceso.tipo !== 'liga';
  const esLiga = x => x.acceso.tipo === 'liga';

  // La cookie puede ser de la compra del simulador o de un adicional: el acceso siempre lo da la compra base más reciente
  // del mismo correo (pagada y vigente). Devuelve { orden (base), vence } o null.
  // Orden de la cookie, compras de su correo y el nombre que el alumno eligió, en una sola vuelta a D1 (cada consulta
  // cuesta ~70 ms en producción y esto corre en cada petición de la app)
  async function ordenYCompras(env, orderId) {
    const [orden, compras, nom] = await Promise.all([
      one(env, "SELECT * FROM orders WHERE id = ? AND estado = 'paid'", orderId),
      comprasDe(env, null, orderId),
      one(env, 'SELECT nombre FROM simulador_nombres WHERE email = (SELECT lower(email) FROM orders WHERE id = ?)', orderId).catch(() => null)]);
    return { orden, compras, nombre: nom?.nombre || null };
  }
  const conNombre = (o, nombre) => nombre ? { ...o, nombre, nombreCompra: o.nombre } : o;
  async function ordenConAcceso(env, orderId, ahora = Date.now()) {
    const { orden, compras, nombre } = await ordenYCompras(env, orderId);
    if (!orden) return null;
    const base = compras.find(esBase);
    if (!base) return null;
    const vence = venceDe(base.paid_at || base.created_at, base.compra_at);
    if (vence < ahora) return null;
    const ordenBase = base.orden_id === orden.id ? orden : await one(env, 'SELECT * FROM orders WHERE id = ?', base.orden_id);
    return { orden: conNombre(ordenBase, nombre), vence, compras };
  }

  // Acceso a la Liga semanal: el del simulador o, si ya venció, el de la Liga sola. Cada compra de la Liga suma
  // VIGENCIA_MESES desde que termina lo anterior (el simulador o la Liga ya pagada), así que renovar antes no pierde días.
  // Devuelve { orden, vence } (con el simulador vigente), { orden, vence, soloLiga: true } o null.
  async function ligaConAcceso(env, orderId, ahora = Date.now()) {
    const { orden, compras, nombre } = await ordenYCompras(env, orderId);
    if (!orden) return null;
    const base = compras.find(esBase);
    const venceBase = base ? venceDe(base.paid_at || base.created_at, base.compra_at) : 0;
    let fin = venceBase, ultima = null;
    for (const l of compras.filter(esLiga).reverse()) {   // comprasDe trae primero la más nueva
      fin = sumarVigencia(Math.max(Date.parse(l.paid_at || l.created_at), fin)); ultima = l;
    }
    if (base && venceBase >= ahora) {
      const ordenBase = base.orden_id === orden.id ? orden : await one(env, 'SELECT * FROM orders WHERE id = ?', base.orden_id);
      return { orden: conNombre(ordenBase, nombre), vence: Math.max(venceBase, fin), compras };
    }
    if (!ultima || fin < ahora) return null;
    const ordenLiga = ultima.orden_id === orden.id ? orden : await one(env, 'SELECT * FROM orders WHERE id = ?', ultima.orden_id);
    return { orden: conNombre(ordenLiga, nombre), vence: fin, soloLiga: true, compras };
  }

  // Intentos por tipo: 'calentamiento', 'corto' (Medio) o 'examen' (Oficial). Un intento abandonado también cuenta:
  // si no, bastaría con abandonar para cambiar de preguntas gratis.
  const cuantos = (x, tipo) => {
    const a = x.acceso;
    if (a.ilimitado && (tipo === 'calentamiento' || tipo === 'corto')) return ILIMITADO;
    if (tipo === 'calentamiento') return a.calentamientos != null ? Number(a.calentamientos) || 0 : esBase(x) ? c.incluidos.calentamiento : 0;
    if (tipo === 'examen') return a.examenes != null ? Number(a.examenes) || 0 : esBase(x) ? c.incluidos.examen : a.tipo === 'examen' ? 1 : 0;
    return a.intentos != null ? Number(a.intentos) || 0 : esBase(x) ? c.incluidos.corto : a.tipo === 'intento' ? 1 : 0;
  };
  // compras: las de accesoDe (a.compras) para no volver a pedirlas; las consultas van en paralelo
  async function cuentaIntentos(env, email, tipo = 'corto', compras = null) {
    const [cs, u, abierto, min] = await Promise.all([
      compras || comprasDe(env, email),
      one(env, 'SELECT COUNT(*) n FROM simulador_intentos WHERE email = ? AND app = ? AND tipo = ?', email, APP, tipo),
      one(env, "SELECT id, items, progreso_n FROM simulador_intentos WHERE email = ? AND app = ? AND tipo = ? AND estado = 'abierto' ORDER BY id DESC LIMIT 1", email, APP, tipo),
      tipo === 'examen' ? one(env, "SELECT MIN(id) n FROM simulador_intentos WHERE email = ? AND app = ? AND tipo = 'examen'", email, APP) : null]);
    const incluidos = cs.reduce((s, x) => s + cuantos(x, tipo) * (x.cantidad || 1), 0);
    const usados = u.n;
    const ilimitado = incluidos >= ILIMITADO;
    // Examen de entrenamiento: con 2 o más exámenes, el primero que abre la cuenta va con tutor; los demás (y los
    // adicionales) van en condiciones reales, sin pistas
    const primero = tipo === 'examen' && incluidos >= 2 ? min?.n ?? null : null;
    return { incluidos: ilimitado ? null : incluidos, usados, disponibles: ilimitado ? ILIMITADO : Math.max(0, incluidos - usados), ilimitado,
      ...(tipo === 'examen' ? { tutorSiguiente: incluidos >= 2 && !usados } : {}),
      abierto: abierto ? { id: abierto.id, hechas: abierto.progreso_n || 0, items: JSON.parse(abierto.items), secciones: seccionesDe(JSON.parse(abierto.items), tipo), ...(tipo === 'examen' ? { tutor: abierto.id === primero } : {}) } : null };
  }
  // Secciones de un intento (UNAM: dependen del área, así que se derivan de los reactivos que salieron). null = las fijas del banco
  function seccionesDe(items, tipo) {
    if (!c.armar.minutos) return null;
    return items.map(l => { const sid = REACTIVO[l[0]]?.seccion; return { id: sid, reactivos: l.length, minutos: c.armar.minutos(tipo, sid, l.length) }; });
  }

  // Reactivos que ya salieron en sus simulacros (para no repetirlos en el siguiente)
  async function vistosDe(env, email) {
    const filas = await all(env, 'SELECT items FROM simulador_intentos WHERE email = ? AND app = ?', email, APP);
    return new Set(filas.flatMap(f => { try { return JSON.parse(f.items).flat(); } catch { return []; } }));
  }
  // Solo puede comprar simulacros adicionales quien ya tiene el simulador (lo revisa /api/checkout)
  async function puedeComprarIntento(env, email) { return (await comprasDe(env, email)).some(esBase); }

  // { orden, vence, dispositivo } si hay acceso; { cerrada: true } si este dispositivo se cerró (entró otro); o null
  async function accesoDe(env, req, ahora = Date.now()) { return accesoCon(env, req, ahora, ordenConAcceso); }
  // Igual, para la Liga semanal: también entra quien solo tiene la Liga vigente (soloLiga: true)
  async function accesoLigaDe(env, req, ahora = Date.now()) { return accesoCon(env, req, ahora, ligaConAcceso); }
  async function accesoCon(env, req, ahora, conAcceso) {
    const k = await cookieValida(env, req, ahora);
    if (!k) return null;
    const [a, d] = await Promise.all([conAcceso(env, k.orderId, ahora),
      one(env, 'SELECT email, usado_at, revocado_at, motivo FROM simulador_dispositivos WHERE id = ? AND app = ?', k.dev, APP)]);
    if (!a || !d || d.email !== String(a.orden.email).toLowerCase()) return null;
    if (d.revocado_at) return { cerrada: true, motivo: d.motivo };
    if (Date.parse(d.usado_at) < ahora - 3600e3) await run(env, 'UPDATE simulador_dispositivos SET usado_at = ? WHERE id = ?', new Date(ahora).toISOString(), k.dev);
    return { ...a, dispositivo: k.dev };
  }

  // Diagnóstico gratis (diagnostico.js): sus rutas no piden compra
  const diagnostico = crearDiagnostico({ c, APP, RUTA, API, BANCO, REACTIVO, firma, cssUrl: `${RUTA}/app.css?v=${V_CSS}` });
  // Plan de estudio, apuntes y recordatorios (plan Completo)
  const estudio = crearEstudio({ APP, RUTA, BANCO, REACTIVO });
  const SW_JS = serviceWorker({ ruta: RUTA, app: APP, titulo: c.titulo });

  // ---------- rutas ----------
  // Banco serializado una sola vez por instancia (antes se volvía a armar ~670 KB de JSON en cada visita)
  let BANCO_RES = null;
  function bancoRes() {
    if (!BANCO_RES) {
      const cuerpo = JSON.stringify({ config: c.cliente, secciones: BANCO.SECCIONES, examen: BANCO.SECCIONES_EXAMEN || null, calentamiento: BANCO.SECCIONES_CALENTAMIENTO, areas: AREAS,
        temas: BANCO.TEMAS, textos: BANCO.TEXTOS, reactivos: TODOS });
      let h = 7; for (let i = 0; i < cuerpo.length; i++) h = (h * 31 + cuerpo.charCodeAt(i)) >>> 0;
      BANCO_RES = { cuerpo, v: h.toString(36) + cuerpo.length.toString(36) };
    }
    return BANCO_RES;
  }
  async function rutas(req, env, url) {
    const p = url.pathname;
    if (!p.startsWith(RUTA) && !p.startsWith(API)) return null;
    if (p.startsWith(RUTA) && p.length > RUTA.length && p[RUTA.length] !== '/') return null;   // /simulador-paa-x no es este simulador
    if (p.startsWith(`${RUTA}/diagnostico`) || p.startsWith(`${API}/diagnostico/`)) { const r = await diagnostico.rutas(req, env, url); if (r) return r; }
    const M = req.method;
    if (p === `${RUTA}/app.js`) return estatico(APP_JS, 'text/javascript; charset=utf-8');
    if (p === `${RUTA}/app.css`) return estatico(APP_CSS, 'text/css; charset=utf-8');
    if (p === `${RUTA}/manifest.webmanifest`) return new Response(JSON.stringify(manifiesto({ app: APP, ruta: RUTA, nombre: c.nombre, titulo: c.titulo })),
      { headers: { 'content-type': 'application/manifest+json; charset=utf-8', 'cache-control': 'public, max-age=3600', 'x-content-type-options': 'nosniff' } });
    // El service worker no se guarda en caché larga: así una versión nueva llega sola
    if (p === `${RUTA}/sw.js`) return new Response(SW_JS, { headers: { 'content-type': 'text/javascript; charset=utf-8', 'cache-control': 'no-cache', 'service-worker-allowed': `${RUTA}/`, 'x-content-type-options': 'nosniff' } });
    if (p === `${RUTA}/entrar` || p === `${RUTA}/entrar/`) {
      if (p === `${RUTA}/entrar`) return Response.redirect(`${url.origin}${RUTA}/entrar/`, 301);
      if (M === 'GET' || M === 'HEAD' || M === 'POST') return entrarConCorreo(env, req);
    }
    const ent = p.match(new RegExp(`^${RUTA}/entrar/([^/]{1,100})/?$`));
    if (ent && (M === 'GET' || M === 'HEAD' || M === 'POST')) return entrar(env, req, ent[1]);
    // Botón «Deja tu reseña» de la app: lo manda directo a su formulario (sin esperar el correo)
    if (p === `${RUTA}/resena` && M === 'GET') {
      const a = await accesoDe(env, req);
      const pid = a && !a.cerrada ? await productoParaResena(env, a) : null;
      const token = pid ? await ligaResena(env, { order_id: a.orden.id, product_id: pid, email: a.orden.email }) : null;
      return new Response(null, { status: 303, headers: { location: token ? `/tienda/resena/${token}` : '/tienda/resena/', 'cache-control': 'no-store' } });
    }
    if ((p === RUTA || p === `${RUTA}/`) && (M === 'GET' || M === 'HEAD')) {
      if (p === RUTA) return Response.redirect(`${url.origin}${RUTA}/`, 301);
      const a = await accesoDe(env, req);
      if (a?.cerrada) return sesionCerrada(a.motivo);
      if (a) { // A quien apenas llega no se le pide reseña ni se le ofrece otra cosa: primero que practique 3 días
        const dias = (await one(env, 'SELECT COUNT(DISTINCT dia) n FROM simulador_dias WHERE lower(email) = ?', String(a.orden?.email || '').toLowerCase()).catch(() => null))?.n || 0;
        if (dias < 3) return appShell(a);
        const resena = await mostrarResena(env, a); return appShell(a, resena, resena ? null : await franjaSiguiente(env, a)); }
      // Solo con la Liga vigente (el simulador venció): su app abre la Liga. Con ?plan= ve la venta para volver a comprarlo.
      if (!url.searchParams.has('plan')) { const l = await accesoLigaDe(env, req); if (l?.soloLiga) return irAlSimulador(null, true); }
      // La app instalada abre con ?app=1: sin sesión va a «Entrar con mi correo», no a la página de venta
      if (url.searchParams.get('app') === '1') return new Response(null, { status: 303, headers: { location: `${RUTA}/entrar/?app=1`, 'cache-control': 'no-store' } });
      return c.venta(env, req, url);
    }
    if (p.startsWith(`${API}/`)) {
      if (p === `${API}/salir` && M === 'POST') {
        // Cerrar sesión libera el lugar de este dispositivo
        const k = await cookieValida(env, req);
        if (k) await run(env, "UPDATE simulador_dispositivos SET revocado_at = ?, motivo = 'salir' WHERE id = ? AND app = ? AND revocado_at IS NULL", new Date().toISOString(), k.dev, APP);
        return json({ ok: true }, 200, { 'set-cookie': cookieBorrar() });
      }
      const a = await accesoDe(env, req);
      if (a?.cerrada) return fail(a.motivo === 'app' ? 'Ahora usas la app del simulador en este celular: ábrela desde tu pantalla de inicio.' : `Tu sesión se cerró porque tu cuenta se abrió en otro dispositivo (máximo ${MAX_DISPOSITIVOS}). Entra de nuevo con el enlace de tu correo.`, 401);
      if (!a) return fail('Tu acceso no está activo. Entra con el enlace de tu correo de compra.', 401);
      // El banco es igual para todos y solo cambia al desplegar: con ?v=<versión> el navegador lo guarda y no lo vuelve a bajar
      if (p === `${API}/banco` && M === 'GET') {
        const b = bancoRes(), fijo = url.searchParams.get('v') === b.v;
        return new Response(b.cuerpo, { headers: { 'content-type': 'application/json; charset=utf-8', 'x-content-type-options': 'nosniff',
          'cache-control': fijo ? 'private, max-age=31536000, immutable' : 'private, max-age=300' } });
      }
      if (p === `${API}/yo` && M === 'GET') return yo(env, a);
      if (p === `${API}/dia` && M === 'POST') return marcarDia(req, env, a);
      if (p === `${API}/lobo` && M === 'POST') return guardarLobo(req, env, a);
      if (p === `${API}/fecha` && M === 'POST') return guardarFecha(req, env, a);
      if (p === `${API}/nombre` && M === 'POST') return cambiarNombre(req, env, a);
      if (p === `${API}/clara` && (M === 'GET' || M === 'POST')) return json(await claraDe(env, a, M === 'POST'));
      if (p === `${API}/puntos` && (M === 'GET' || M === 'POST')) return json(await puntosDe(env, a.orden, M === 'POST'));
      if (p === `${API}/resultados` && M === 'POST') return guardarResultado(req, env, a);
      if (p === `${API}/iniciar` && M === 'POST') {
        const b = await req.json().catch(() => ({}));
        return iniciar(env, a, ['examen', 'calentamiento'].includes(b.tipo) ? b.tipo : 'corto', areaValida(b.area), b.retomar === true);
      }
      if (p === `${API}/abandonar` && M === 'POST') return abandonar(req, env, a);
      if (p === `${API}/progreso` && M === 'POST') return guardarProgreso(req, env, a);
      // Videos explicativos (plan Completo). Sin él solo se listan (para ofrecerlos), sin la animación ni el audio.
      if (p === `${API}/videos` && M === 'GET') {
        // Los borradores (sin voz o sin aprobar) solo salen en pruebas locales con VIDEOS_BORRADOR=1 y ?borradores=1
        const vs = (VIDEOS[APP] || []).filter(v => !v.borrador || (env.VIDEOS_BORRADOR === '1' && url.searchParams.get('borradores') === '1'));
        const conEstudio = tieneEstudio((await planDe(env, a.orden.email, { sinOfertas: true, compras: a.compras })).plan);
        return json(conEstudio ? { videos: vs } : { bloqueado: true, videos: vs.map(v => ({ id: v.id, tema: v.tema, titulo: v.titulo, duracion: v.duracion, ...(v.reactivo ? { reactivo: v.reactivo } : {}) })) },
          200, { 'cache-control': 'private, max-age=300' });
      }
      const e = await estudio.rutas(req, env, p, a, tieneEstudio((await planDe(env, a.orden.email, { sinOfertas: true, compras: a.compras })).plan));
      if (e) return e;
      return fail('No encontrado', 404);
    }
    return null;
  }

  // Liga del correo. Si este navegador ya es uno de sus dispositivos, entra. Si la liga nunca se ha usado, entra directo
  // (así entra el dueño desde su correo). Si ya se usó, pide un código que llega al correo del dueño: reenviar la liga
  // no basta para entrar. POST: accion=enviar (manda el código) o accion=codigo (lo revisa).
  async function entrar(env, req, token) {
    if (!/^[a-f0-9]{64}$/.test(token)) return errorAcceso('invalido');
    const th = await hashToken(env, token);
    const t = await one(env, 'SELECT * FROM download_tokens WHERE token_hash = ?', th);
    if (!t || t.revocado) return errorAcceso('invalido');
    // El token de descarga dura 7 días, pero el acceso al simulador dura 6 meses desde la compra:
    // un token vencido sigue demostrando la compra (la vigencia la decide la orden).
    const a = await ligaConAcceso(env, t.order_id);
    if (!a) {
      const pagada = await one(env, "SELECT paid_at FROM orders WHERE id = ? AND estado = 'paid'", t.order_id);
      return errorAcceso(pagada ? 'vencido' : 'revocado');
    }
    const email = String(a.orden.email).toLowerCase();
    const ya = await accesoLigaDe(env, req);
    if (ya && !ya.cerrada && String(ya.orden.email).toLowerCase() === email) return irAlSimulador(null, ya.soloLiga);
    const ua = req.headers.get('user-agent') || '';
    if (req.method === 'HEAD') return paginaCodigo({ email });
    if (req.method === 'GET') {
      // El enlace del correo entra directo una vez a cada simulador de la compra (un paquete trae varios): se guarda
      // «fecha|app1,app2». El formato anterior (solo la fecha) cuenta como ya usado.
      const usado = t.simulador_usado_at || '';
      if (!usado || (usado.includes('|') && !usado.split('|')[1].split(',').includes(APP))) {
        const nuevo = usado ? `${usado},${APP}` : `${new Date().toISOString()}|${APP}`;
        const r = await run(env, 'UPDATE download_tokens SET simulador_usado_at = ? WHERE id = ? AND COALESCE(simulador_usado_at, \'\') = ?', nuevo, t.id, usado);
        if (r.meta.changes) return irAlSimulador(await cookieDe(env, a.orden.id, a.vence, await nuevoDispositivo(env, email, ua)), a.soloLiga);
      }
      return paginaCodigo({ email });
    }
    // POST
    const o = req.headers.get('origin');
    if (o && o !== new URL(env.SITE_URL).origin && o !== new URL(req.url).origin) return paginaCodigo({ email, error: 'Solicitud inválida. Vuelve a abrir el enlace de tu correo.' });
    const f = await req.formData().catch(() => null);
    const accion = f?.get('accion');
    const ip = await sha256(req.headers.get('cf-connecting-ip') || 'local');
    if (accion === 'codigo') {
      if (!(await dentroDelLimite(env, `sim-cod-ip:${ip}`, 30, 600))) return paginaCodigo({ email, escribir: true, error: 'Demasiados intentos. Espera unos minutos.' });
      const cod = String(f.get('codigo') || '').replace(/\D/g, '');
      const fila = await one(env, 'SELECT * FROM simulador_codigos WHERE email = ? AND app = ? AND token_hash = ? AND usado_at IS NULL ORDER BY id DESC LIMIT 1', email, APP, th);
      if (!fila || Date.parse(fila.expira_at) < Date.now()) return paginaCodigo({ email, error: 'Ese código ya venció. Pide uno nuevo.' });
      if (fila.intentos >= CODIGO_INTENTOS) return paginaCodigo({ email, error: 'Demasiados intentos con ese código. Pide uno nuevo.' });
      if (!iguales(fila.codigo_hash, await hashToken(env, `sim:${APP}:${email}:${cod}`))) {
        await run(env, 'UPDATE simulador_codigos SET intentos = intentos + 1 WHERE id = ?', fila.id);
        return paginaCodigo({ email, escribir: true, error: 'Ese código no es correcto. Revisa el último correo que te mandamos.' });
      }
      const usado = await run(env, 'UPDATE simulador_codigos SET usado_at = ? WHERE id = ? AND usado_at IS NULL', new Date().toISOString(), fila.id);
      if (!usado.meta.changes) return paginaCodigo({ email, error: 'Ese código ya se usó. Pide uno nuevo.' });
      return irAlSimulador(await cookieDe(env, a.orden.id, a.vence, await nuevoDispositivo(env, email, ua)), a.soloLiga);
    }
    // accion=enviar: código nuevo al correo del dueño (el último es el único que vale)
    if (!(await dentroDelLimite(env, `sim-env-ip:${ip}`, 10, 600)) || !(await dentroDelLimite(env, `sim-env:${APP}:${await sha256(email)}`, 3, 600)))
      return paginaCodigo({ email, escribir: true, error: 'Ya te mandamos varios códigos. Espera unos minutos y revisa tu correo (también spam).' });
    const cod = codigo6(), ahora = new Date().toISOString();
    await run(env, 'UPDATE simulador_codigos SET usado_at = ? WHERE email = ? AND app = ? AND usado_at IS NULL', ahora, email, APP);
    await run(env, 'INSERT INTO simulador_codigos (email, app, token_hash, codigo_hash, expira_at) VALUES (?,?,?,?,?)',
      email, APP, th, await hashToken(env, `sim:${APP}:${email}:${cod}`), new Date(Date.now() + CODIGO_MIN * 60e3).toISOString());
    try {
      await enviar(env, { para: email, asunto: `${cod} es tu código para entrar al ${c.titulo}`, idempotencia: `sim-cod-${aleatorio(8)}`,
        html: marco(`Tu código para entrar al ${c.titulo}`, `<p style="${P}">Alguien quiere abrir tu ${esc(c.titulo)} en un dispositivo nuevo (${esc(etiquetaDe(ua))}). Si fuiste tú, escribe este código:</p><table role="presentation" cellpadding="0" cellspacing="0" style="margin:4px 0 22px;width:100%"><tr><td align="center" style="background:#F4F2EF;border-radius:16px;padding:18px 12px"><div style="font-size:34px;font-weight:800;letter-spacing:10px;color:#141114;font-family:'SF Mono',Menlo,Consolas,monospace">${cod}</div><div style="font-size:12.5px;color:#A8A4A9;margin-top:6px">Vence en ${CODIGO_MIN} minutos · un solo uso</div></td></tr></table><p style="${P}">Si no fuiste tú, ignora este correo: sin el código nadie puede entrar. Tu cuenta funciona en máximo ${MAX_DISPOSITIVOS} dispositivos.</p>`, { etiqueta: 'Simulador' }),
        texto: `Tu código para entrar al ${c.titulo}: ${cod} (vence en ${CODIGO_MIN} minutos).\n\nSi no fuiste tú, ignora este correo: sin el código nadie puede entrar.` });
    } catch (e) {
      console.error('simulador: correo de código', e?.message);
      return paginaCodigo({ email, error: 'No pudimos mandar el código. Intenta de nuevo en un momento.' });
    }
    // Sin correo configurado (pruebas locales) el código se muestra en la página
    return paginaCodigo({ email, escribir: true, enviado: true, codigoLocal: !env.RESEND_API_KEY && !env.CORREO ? cod : null });
  }

  // soloLiga: quien solo tiene la Liga vigente entra directo a ella
  const irAlSimulador = (cookie, soloLiga) => new Response(null, { status: 303, headers: { location: soloLiga ? `${RUTA}/liga/` : `${RUTA}/`, 'cache-control': 'no-store', ...SIN_REFERER, ...(cookie ? { 'set-cookie': cookie } : {}) } });

  // Enlace del correo que ya se usó: confirma con un código al correo del dueño (misma pantalla que /entrar/)
  function paginaCodigo({ email, escribir = false, enviado = false, error = '', codigoLocal = null }) {
    // same-origin (no no-referrer): la liga no sale a otros sitios y el formulario manda su Origin (con no-referrer llega "null")
    return pantallaEntrar({ paso: escribir ? 'codigo' : 'confirmar', email, enviado, error, codigoLocal, conEmail: false, ruta: `${RUTA}/`, titulo: `Confirma que eres tú · ${c.titulo}` });
  }

  function sesionCerrada(motivo) {
    if (motivo === 'app') return pagina({ titulo: `Ya tienes la app · ${c.titulo}`, ruta: `${RUTA}/`, noindex: true, headers: { 'set-cookie': cookieBorrar(), 'cache-control': 'no-store', ...SIN_REFERER },
      cuerpo: aviso({ titulo: 'Ahora usas la app en este celular', texto: `Instalaste tu ${esc(c.titulo)} en este celular, así que cerramos la sesión del navegador (tu cuenta funciona en máximo ${MAX_DISPOSITIVOS} dispositivos y la app ocupa este lugar). Ábrela desde el ícono del librito en tu pantalla de inicio: ahí siguen tu avance, tu plan y tus apuntes.`,
        extra: `<div class="botones t-centro"><a class="btn blanco" href="${RUTA}/entrar/">Entrar aquí de nuevo</a></div>` }) });
    return pagina({ titulo: `Tu sesión se cerró · ${c.titulo}`, ruta: `${RUTA}/`, noindex: true, headers: { 'set-cookie': cookieBorrar(), 'cache-control': 'no-store', ...SIN_REFERER },
      cuerpo: aviso({ titulo: 'Tu sesión se cerró en este dispositivo', texto: `Tu ${esc(c.titulo)} se abrió en otro dispositivo. Cada cuenta funciona en máximo ${MAX_DISPOSITIVOS} dispositivos a la vez, así que cerramos este. Para volver a entrar aquí, pide un enlace nuevo a tu correo.`,
        extra: `<div class="botones t-centro"><a class="btn tinta" href="${RUTA}/entrar/">Entrar con mi correo ${FLECHA}</a></div>` }) });
  }

  function errorAcceso(motivo) {
    const t = {
      invalido: ['Enlace no válido', 'Revisa que hayas abierto el enlace completo de tu correo de compra. Si sigue sin funcionar, entra con tu correo: te mandamos un código de 6 dígitos.'],
      vencido: ['Tu acceso terminó', `El acceso al simulador dura ${VIGENCIA_TXT} desde la compra. Puedes volver a comprarlo o renovar solo la Liga semanal: tu racha, nivel y logros siguen en tu correo.`],
      revocado: ['Este acceso ya no está activo', 'Si crees que es un error, escríbenos a <a href="mailto:hola@vorka.mx">hola@vorka.mx</a> y lo revisamos.'],
    }[motivo];
    const extra = motivo === 'invalido'
      ? `<div class="botones t-centro"><a class="btn tinta" href="${RUTA}/entrar/">Entrar con mi correo ${FLECHA}</a></div>`
      : motivo === 'vencido' ? `<div class="botones t-centro"><a class="btn tinta" href="${RUTA}/?plan=paquete#comprar">Volver a comprarlo ${FLECHA}</a><a class="btn blanco" href="${RUTA}/liga/#renovar">Renovar solo la Liga</a></div>` : '';
    return pagina({ titulo: `${t[0]} · ${c.titulo}`, ruta: `${RUTA}/`, noindex: true, status: motivo === 'invalido' ? 404 : 410, headers: SIN_REFERER,
      cuerpo: aviso({ clase: 'alerta', titulo: t[0], texto: t[1], extra }) });
  }

  // ---------- la manada (migración 0103) ----------
  // El día lo manda el navegador (su hora local); se acepta solo si está a un día o menos de la fecha UTC del servidor
  async function marcarDia(req, env, a) {
    const b = await req.json().catch(() => ({}));
    const dia = String(b.dia || '');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(dia) || Math.abs(Date.parse(`${dia}T12:00:00Z`) - Date.now()) > 36 * 3600e3) return fail('Día inválido', 400);
    await run(env, 'INSERT OR IGNORE INTO simulador_dias (email, app, dia) VALUES (?, ?, ?)', String(a.orden.email).toLowerCase(), APP, dia);
    return json({ ok: true });
  }
  // «¿No es tu nombre?»: el alumno corrige cómo le habla el simulador (p. ej. un regalo a nombre de quien pagó).
  // Se guarda por correo en simulador_nombres (vale en todos los simuladores) y también renombra su jugador de la Liga.
  // La compra no se toca. Vacío = volver al nombre de la compra.
  // Clara de Vorka: 3 meses de Pro gratis por estudiar con Vorka (una vez por correo). Es una cortesía de $0 del plan mensual
  // × 3 a su correo (proveedor 'cortesia', como las del panel), así Clara la reconoce sola por suscripcionApp. Sin correo:
  // entra a clara.vorka.mx con el mismo correo y ya es Pro. GET solo dice cómo va; POST la activa.
  async function claraDe(env, a, activar) {
    const email = String(a.orden.email).toLowerCase(), url = 'https://clara.vorka.mx/entrar';
    const [ya, sus, prod] = await Promise.all([
      one(env, `SELECT o.id FROM orders o JOIN order_items i ON i.order_id = o.id WHERE lower(o.email) = ? AND o.proveedor = 'cortesia' AND o.metodo_pago = ? LIMIT 1`, email, CLARA_REGALO.metodo),
      suscripcionApp(env, email, 'clara').catch(() => null),
      one(env, "SELECT id, nombre FROM products WHERE slug = 'clara-mensual'")]);
    if (sus?.vigente) return { estado: ya ? 'activo' : 'pro', hasta: sus.periodo_fin, url };
    if (ya) return { estado: 'usado', url };
    if (!prod) return { estado: 'no', url };
    if (!activar) return { estado: 'disponible', meses: CLARA_REGALO.meses, url };
    const id = crypto.randomUUID(), ahora = new Date().toISOString();
    await env.DB.batch([
      env.DB.prepare(`INSERT INTO orders (id, email, nombre, monto_centavos, moneda, estado, proveedor, regalo, paid_at, metodo_pago)
        VALUES (?, ?, ?, 0, 'MXN', 'paid', 'cortesia', 0, ?, ?)`).bind(id, email, a.orden.nombreCompra || a.orden.nombre || 'Estudiante Vorka', ahora, CLARA_REGALO.metodo),
      env.DB.prepare("INSERT INTO order_items (order_id, product_id, nombre, precio_centavos, cantidad, intervalo) VALUES (?,?,?,0,?,'month')").bind(id, prod.id, prod.nombre, CLARA_REGALO.meses),
    ]);
    return { estado: 'activo', hasta: finCortesia(ahora, 'month', CLARA_REGALO.meses), url, nuevo: true };
  }
  async function cambiarNombre(req, env, a) {
    const b = await req.json().catch(() => ({}));
    const email = String(a.orden.email).toLowerCase();
    const txt = String(b.nombre ?? '').normalize('NFC').replace(/\s+/g, ' ').trim();
    if (!txt) {
      await run(env, 'DELETE FROM simulador_nombres WHERE email = ?', email);
      const n = String(a.orden.nombreCompra || a.orden.nombre || '').trim();
      return json({ ok: true, nombre: n, corto: n.split(' ')[0] || '' });
    }
    if (txt.length < 2 || txt.length > 40 || !/^[\p{L}\p{M}' .-]+$/u.test(txt)) return fail('Escribe tu nombre solo con letras, de 2 a 40.');
    const palabras = txt.split(' ');
    if (palabras.some(nombreGrosero)) return fail('Ese nombre no se puede usar. Escribe tu nombre real.');
    // NOMBRE EN MAYÚSCULAS o en minúsculas → Nombre
    const nombre = palabras.map(w => (w === w.toLocaleUpperCase('es-MX') || w === w.toLocaleLowerCase('es-MX') ? w.toLocaleLowerCase('es-MX') : w)
      .replace(/^\p{L}/u, l => l.toLocaleUpperCase('es-MX'))).join(' ');
    const ahora = new Date().toISOString();
    await run(env, 'INSERT INTO simulador_nombres (email, nombre, actualizado) VALUES (?,?,?) ON CONFLICT (email) DO UPDATE SET nombre = excluded.nombre, actualizado = excluded.actualizado', email, nombre, ahora);
    const l = nombreLiga(palabras[0], palabras[1] || '');
    if (l) await run(env, 'UPDATE liga_jugadores SET nombre = ?, inicial = ? WHERE email = ?', l.nombre, l.inicial, email).catch(() => {});
    return json({ ok: true, nombre, corto: nombre.split(' ')[0] });
  }
  // Fecha del examen: la del plan de estudio si sigue vigente; si no, la que dijo al entrar (POST /fecha, para todos los planes)
  async function fechaDe(env, email) {
    const e = String(email).toLowerCase();
    const [plan, dicha] = await Promise.all([
      one(env, 'SELECT fecha_examen FROM simulador_estudio WHERE email = ? AND app = ?', e, APP).catch(() => null),
      one(env, 'SELECT fecha_examen FROM simulador_examen WHERE email = ? AND app = ?', e, APP).catch(() => ({}))]);
    const hoy = enMexico().dia, delPlan = plan?.fecha_examen;
    return { fechaExamen: (delPlan >= hoy ? delPlan : dicha?.fecha_examen || delPlan) || null, fechaPendiente: !plan && !dicha, fechaDelPlan: !!plan };
  }
  async function guardarFecha(req, env, a) {
    const b = await req.json().catch(() => ({})), f = b.fecha ?? null, email = String(a.orden.email).toLowerCase();
    if (f !== null) {
      const t = typeof f === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(f) ? Date.parse(`${f}T12:00:00Z`) : NaN;
      if (isNaN(t) || new Date(t).toISOString().slice(0, 10) !== f) return fail('Escribe la fecha de tu examen.');
      const faltan = Math.round((t - Date.parse(`${enMexico().dia}T12:00:00Z`)) / 864e5);
      if (faltan < 0) return fail('Esa fecha ya pasó. Escribe la de tu próximo examen.');
      if (faltan > 730) return fail('Esa fecha está muy lejos. Revisa el año.');
    }
    await run(env, `INSERT INTO simulador_examen (email, app, fecha_examen, actualizado) VALUES (?,?,?,?)
      ON CONFLICT(email, app) DO UPDATE SET fecha_examen = excluded.fecha_examen, actualizado = excluded.actualizado`, email, APP, f, new Date().toISOString());
    return json({ ok: true, ...(await fechaDe(env, email)) });
  }

  async function guardarLobo(req, env, a) {
    const lobo = loboValido(await req.json().catch(() => null));
    if (!lobo) return fail('Lobito inválido', 400);
    await run(env, `INSERT INTO simulador_lobos (email, datos) VALUES (?, ?)
      ON CONFLICT(email) DO UPDATE SET datos = excluded.datos, updated_at = strftime('%Y-%m-%dT%H:%M:%fZ','now')`, String(a.orden.email).toLowerCase(), JSON.stringify(lobo));
    return json({ ok: true, lobo });
  }
  async function manadaDe(env, email) {
    const e = String(email).toLowerCase();
    const [dias, lobo] = await Promise.all([
      all(env, 'SELECT dia FROM simulador_dias WHERE email = ? AND app = ? ORDER BY dia DESC LIMIT 400', e, APP).catch(() => []),
      one(env, 'SELECT datos FROM simulador_lobos WHERE email = ?', e).catch(() => null)]);
    let l = null; try { l = lobo ? loboValido(JSON.parse(lobo.datos)) : null; } catch { l = null; }
    return { dias: dias.map(x => x.dia).reverse(), lobo: l };
  }
  // Todo en paralelo: es lo primero que pide la app al abrir
  async function yo(env, a) {
    const email = a.orden.email, compras = a.compras || null;
    const [filas, intentos, examenes, calentamientos, extra, extraEx, plan, vistos, manada, fecha] = await Promise.all([
      all(env, `SELECT id, modo, resultado, created_at FROM simulador_resultados
        WHERE order_id IN (SELECT id FROM orders WHERE email = ?) AND app = ? ORDER BY created_at DESC LIMIT ?`, email, APP, MAX_HISTORIAL),
      cuentaIntentos(env, email, 'corto', compras), cuentaIntentos(env, email, 'examen', compras), cuentaIntentos(env, email, 'calentamiento', compras),
      c.slugIntento ? one(env, 'SELECT precio_centavos FROM products WHERE slug = ? AND activo = 1', c.slugIntento) : null,
      c.slugExamen ? one(env, 'SELECT precio_centavos FROM products WHERE slug = ? AND activo = 1', c.slugExamen) : null,
      planDe(env, email, { compras }), vistosDe(env, email), manadaDe(env, email),
      fechaDe(env, email)]);
    const historial = filas.map(f => { try { return { id: f.id, modo: f.modo, fecha: f.created_at, ...JSON.parse(f.resultado) }; } catch { return null; } }).filter(Boolean);
    return json({ nombre: a.orden.nombre, email, vence: new Date(a.vence).toISOString(), historial,
      videos: (VIDEOS[APP] || []).filter(v => !v.borrador).length,
      ...plan, ...fecha,
      intentos, examenes, calentamientos, vistos: [...vistos], ...manada,
      intentoExtra: extra ? { slug: c.slugIntento, precio_centavos: extra.precio_centavos } : null,
      examenExtra: extraEx ? { slug: c.slugExamen, precio_centavos: extraEx.precio_centavos } : null });
  }

  // «Recomienda y gana» (Puntos Vorka): su liga a la página de este simulador, sus puntos y su nivel. GET solo lee (no crea
  // nada); POST crea su liga la primera vez (como el portal de Brindi: affiliates + puntos_cuentas). La liga lleva ?ref, que
  // la página de venta guarda en la cookie de afiliado (venta.js › refDeVisita).
  async function puntosDe(env, orden, crear) {
    const email = String(orden.email || '').trim().toLowerCase();
    const base = { pct_min: NIVELES[0].pct, pct_max: NIVELES.at(-1).pct, pct_referido: PCT_REFERIDO };
    let a = await one(env, "SELECT code, publico FROM affiliates WHERE email = ? AND tipo = 'puntos'", email);
    if (!a && !crear) return { activa: false, ...base };
    if (!a) {
      const nombre = String(orden.nombre || '').trim().split(/\s+/)[0] || null;
      await codigoDe(env, email, nombre);
      await run(env, 'INSERT OR IGNORE INTO puntos_cuentas (email) VALUES (?)', email);
      a = await one(env, "SELECT code, publico FROM affiliates WHERE email = ? AND tipo = 'puntos'", email);
    }
    const code = a.publico || a.code;
    const [s, n] = await Promise.all([saldoDe(env, email), nivelActual(env, email)]);
    return { activa: true, ...base, code, liga: `${env.SITE_URL || 'https://vorka.mx'}${RUTA}/?ref=${encodeURIComponent(code)}`,
      disponibles: s.disponibles, ventas: n.ventas, pct: n.pct, nivel: n.nivel.actual.nombre,
      siguiente: n.nivel.siguiente ? { nombre: n.nivel.siguiente.nombre, pct: n.nivel.siguiente.pct, faltan: n.nivel.faltan } : null };
  }

  // Qué tiene esta persona (practica: sin límite · completo: exámenes completos · legado: la compra de antes) y los planes a la
  // venta (para invitarla a llevarse el que le falta)
  // estudio: plan de estudio, recordatorios y apuntes (plan Completo = paquete, o Práctica + Examen, o la compra de antes)
  async function planDe(env, email, { sinOfertas = false, compras: ya = null } = {}) {
    const compras = ya || await comprasDe(env, email);
    const plan = { practica: compras.some(x => x.acceso.ilimitado), completo: compras.some(x => x.acceso.tipo === 'completo' || x.acceso.tipo === 'paquete'), legado: compras.some(x => esBase(x) && !x.acceso.tipo),
      paquete: compras.some(x => x.acceso.tipo === 'paquete'), examen: compras.some(x => x.acceso.tipo === 'completo') };
    plan.estudio = tieneEstudio(plan);
    if (sinOfertas) return { plan };
    const ofertas = {};
    const slugs = Object.values(c.planes);
    const precios = slugs.length ? new Map((await all(env, `SELECT slug, precio_centavos FROM products WHERE activo = 1 AND slug IN (${slugs.map(() => '?').join(',')})`, ...slugs)).map(p => [p.slug, p.precio_centavos])) : new Map();
    for (const [k, slug] of Object.entries(c.planes)) if (precios.has(slug)) ofertas[k] = { slug, precio_centavos: precios.get(slug) };
    return { plan, ofertas };
  }

  // ¿Sigue teniendo acceso vigente con plan Completo? (para los recordatorios del cron)
  async function estudioVigente(env, email, ahora = Date.now()) {
    const compras = await comprasDe(env, email), base = compras.find(esBase);
    if (!base || venceDe(base.paid_at || base.created_at, base.compra_at) < ahora) return false;
    return (await planDe(env, email, { sinOfertas: true })).plan.estudio;
  }

  // «Entrar con mi correo»: para la app instalada (en iPhone la de la pantalla de inicio no siempre comparte la sesión de
  // Safari) o si perdió el correo. Manda un código de 6 dígitos al correo de la compra; la respuesta es la misma tenga o no
  // acceso ese correo (no revela quién compró). Entra como un dispositivo más (máximo MAX_DISPOSITIVOS).
  // Acceso vigente de este correo a este simulador (o solo a su Liga): { orden, vence, soloLiga } o null
  async function accesoPorCorreo(env, email) {
    const b = (await comprasDe(env, String(email).toLowerCase())).find(x => esBase(x) || esLiga(x));
    return b ? ligaConAcceso(env, b.orden_id) : null;
  }
  async function entrarConCorreo(env, req) {
    const ua = req.headers.get('user-agent') || '';
    // ?app=1: viene de la app instalada (su start_url); el formulario no tiene action, así que la dirección se conserva
    const desdeApp = new URL(req.url).searchParams.get('app') === '1';
    const ya = await accesoLigaDe(env, req);
    if (ya && !ya.cerrada) return irAlSimulador(null, ya.soloLiga);
    if (req.method !== 'POST') return paginaCorreo({});
    const o = req.headers.get('origin');
    if (o && o !== new URL(env.SITE_URL).origin && o !== new URL(req.url).origin) return paginaCorreo({ error: 'Solicitud inválida. Vuelve a abrir la app.' });
    const f = await req.formData().catch(() => null);
    const email = String(f?.get('email') || '').trim().toLowerCase().slice(0, 200);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return paginaCorreo({ error: 'Escribe el correo con el que compraste.' });
    const ip = await sha256(req.headers.get('cf-connecting-ip') || 'local');
    const base = () => accesoPorCorreo(env, email);
    if (f.get('accion') === 'codigo') {
      if (!(await dentroDelLimite(env, `sim-cod-ip:${ip}`, 30, 600))) return paginaCorreo({ email, codigo: true, error: 'Demasiados intentos. Espera unos minutos.' });
      const cod = String(f.get('codigo') || '').replace(/\D/g, '');
      const fila = await one(env, "SELECT * FROM simulador_codigos WHERE email = ? AND app = ? AND token_hash = 'correo' AND usado_at IS NULL ORDER BY id DESC LIMIT 1", email, APP);
      if (!fila || Date.parse(fila.expira_at) < Date.now()) return paginaCorreo({ email, error: 'Ese código ya venció. Pide uno nuevo.' });
      if (fila.intentos >= CODIGO_INTENTOS) return paginaCorreo({ email, error: 'Demasiados intentos con ese código. Pide uno nuevo.' });
      if (!iguales(fila.codigo_hash, await hashToken(env, `sim:${APP}:${email}:${cod}`))) {
        await run(env, 'UPDATE simulador_codigos SET intentos = intentos + 1 WHERE id = ?', fila.id);
        return paginaCorreo({ email, codigo: true, error: 'Ese código no es correcto. Revisa el último correo que te mandamos.' });
      }
      const a = await base();
      if (!a) return errorAcceso('vencido');
      const usado = await run(env, 'UPDATE simulador_codigos SET usado_at = ? WHERE id = ? AND usado_at IS NULL', new Date().toISOString(), fila.id);
      if (!usado.meta.changes) return paginaCorreo({ email, error: 'Ese código ya se usó. Pide uno nuevo.' });
      return irAlSimulador(await cookieDe(env, a.orden.id, a.vence, await nuevoDispositivo(env, email, ua, { app: desdeApp })), a.soloLiga);
    }
    // accion=enviar
    if (!(await dentroDelLimite(env, `sim-env-ip:${ip}`, 10, 600)) || !(await dentroDelLimite(env, `sim-env:${APP}:${await sha256(email)}`, 3, 600)))
      return paginaCorreo({ email, codigo: true, error: 'Ya te mandamos varios códigos. Espera unos minutos y revisa tu correo (también spam).' });
    let codigoLocal = null;
    if (await base()) {
      const cod = codigo6(), ahora = new Date().toISOString();
      await run(env, "UPDATE simulador_codigos SET usado_at = ? WHERE email = ? AND app = ? AND token_hash = 'correo' AND usado_at IS NULL", ahora, email, APP);
      await run(env, "INSERT INTO simulador_codigos (email, app, token_hash, codigo_hash, expira_at) VALUES (?,?,'correo',?,?)",
        email, APP, await hashToken(env, `sim:${APP}:${email}:${cod}`), new Date(Date.now() + CODIGO_MIN * 60e3).toISOString());
      try {
        await enviar(env, { para: email, asunto: `${cod} es tu código para entrar al ${c.titulo}`, idempotencia: `sim-cod-${aleatorio(8)}`,
          html: marco(`Tu código para entrar al ${c.titulo}`, `<p style="${P}">Escribe este código en la app para entrar (${esc(etiquetaDe(ua))}):</p><table role="presentation" cellpadding="0" cellspacing="0" style="margin:4px 0 22px;width:100%"><tr><td align="center" style="background:#F4F2EF;border-radius:16px;padding:18px 12px"><div style="font-size:34px;font-weight:800;letter-spacing:10px;color:#141114;font-family:'SF Mono',Menlo,Consolas,monospace">${cod}</div><div style="font-size:12.5px;color:#A8A4A9;margin-top:6px">Vence en ${CODIGO_MIN} minutos · un solo uso</div></td></tr></table><p style="${P}">Si no fuiste tú, ignora este correo: sin el código nadie puede entrar. Tu cuenta funciona en máximo ${MAX_DISPOSITIVOS} dispositivos.</p>`, { etiqueta: 'Simulador' }),
          texto: `Tu código para entrar al ${c.titulo}: ${cod} (vence en ${CODIGO_MIN} minutos).\n\nSi no fuiste tú, ignora este correo: sin el código nadie puede entrar.` });
      } catch (e) {
        console.error('simulador: correo de código (correo)', e?.message);
        return paginaCorreo({ email, error: 'No pudimos mandar el código. Intenta de nuevo en un momento.' });
      }
      if (!env.RESEND_API_KEY && !env.CORREO) codigoLocal = cod;
    } else await avisarOtroSimulador(env, email);
    return paginaCorreo({ email, codigo: true, enviado: true, codigoLocal });
  }

  // Pidió entrar a ESTE simulador con un correo que no lo tiene, pero sí tiene otro: le avisamos por correo cuál tiene y dónde
  // entrar. La página responde igual (no revela qué compró nadie); sin ninguna compra de simuladores no se manda nada.
  async function avisarOtroSimulador(env, email) {
    const filas = await all(env, `SELECT DISTINCT p.nombre, p.contenido FROM orders o JOIN order_items i ON i.order_id = o.id JOIN products p ON p.id = i.product_id
      WHERE o.email = ? AND o.estado = 'paid' AND o.regalo = 0 AND p.contenido LIKE '%"app":"simulador%'`, email).catch(() => []);
    const apps = new Map();
    for (const f of filas) {
      let a; try { a = JSON.parse(f.contenido || '{}').acceso; } catch { continue; }
      if (!a || ['intento', 'examen', 'liga'].includes(a.tipo)) continue;
      for (const x of Array.isArray(a.apps) ? a.apps : [a.app]) if (/^simulador-[a-z0-9-]+$/.test(x || '') && x !== APP && !apps.has(x))
        apps.set(x, NOMBRE_SIM[x.replace(/^simulador-/, '')] || x.replace(/^simulador-/, '').toUpperCase());
    }
    if (!apps.size) return;
    const lista = [...apps].map(([app, n]) => ({ n: `Simulador ${n}`, url: `${env.SITE_URL}/${app}/entrar/` }));
    try {
      await enviar(env, { para: email, asunto: `Tu correo tiene el ${lista[0].n}, no el ${c.titulo}`, idempotencia: `sim-otro-${aleatorio(8)}`,
        html: marco(`Entra a tu ${lista.length === 1 ? lista[0].n : 'simulador'}`, `<p style="${P}">Pediste entrar al <b>${esc(c.titulo)}</b> con este correo, pero tu compra es de otro simulador. Entra aquí con este mismo correo:</p>${lista.map(x => boton(x.url, `Entrar al ${x.n}`)).join('')}<p style="${P}">Si querías el ${esc(c.titulo)}, lo encuentras en <a href="${env.SITE_URL}${RUTA}/" style="color:#6b2a85;text-decoration:underline">vorka.mx${RUTA}</a>. Si no fuiste tú, ignora este correo.</p>`, { etiqueta: 'Simulador' }),
        texto: `Pediste entrar al ${c.titulo} con este correo, pero tu compra es de otro simulador. Entra aquí con este mismo correo:\n\n${lista.map(x => `${x.n}: ${x.url}`).join('\n')}\n\nSi no fuiste tú, ignora este correo.` });
    } catch (e) { console.error('simulador: aviso de otro simulador', e?.message); }
  }

  function paginaCorreo({ email = '', codigo = false, enviado = false, error = '', codigoLocal = null }) {
    return pantallaEntrar({ paso: codigo ? 'codigo' : 'correo', email, enviado, error, codigoLocal, conEmail: true, ruta: `${RUTA}/entrar/`, titulo: `Entrar · ${c.titulo}` });
  }

  // ---------- pantalla de entrada (vorka.mx/<simulador>/entrar/ y enlace del correo ya usado) ----------
  // paso: 'correo' (pide el correo) · 'codigo' (6 cajas, se envía solo al llenarlas) · 'confirmar' (el enlace ya se usó).
  // Sin JavaScript sigue funcionando: el campo del código es un input normal y las cajas solo lo pintan.
  // conEmail: el flujo de /entrar/ manda el correo en cada formulario; el del enlace lo saca del token.
  function pantallaEntrar({ paso, email = '', enviado = false, error = '', codigoLocal = null, conEmail, ruta, titulo }) {
    const color = colorDe(RUTA.slice(1)), oc = email ? esc(correoOculto(email)) : '';
    const hEmail = conEmail ? `<input type="hidden" name="email" value="${esc(email)}">` : '';
    const err = error ? `<p class="en-err" role="alert">${esc(error)}</p>` : '';
    const dom = String(email).split('@')[1] || '';
    const buzon = /^(gmail|googlemail)\.com$/.test(dom) ? ['Abrir Gmail', 'https://mail.google.com/mail/u/0/#search/' + encodeURIComponent(`"código para entrar"`)]
      : /^(outlook|hotmail|live|msn)\.(com|es|com\.mx)$/.test(dom) ? ['Abrir Outlook', 'https://outlook.live.com/mail/0/']
      : /^yahoo\.(com|com\.mx|es)$/.test(dom) ? ['Abrir Yahoo Mail', 'https://mail.yahoo.com/']
      : /^(icloud|me|mac)\.com$/.test(dom) ? ['Abrir iCloud Mail', 'https://www.icloud.com/mail/'] : null;
    const otro = (txt, clase = 'en-bt2') => `<form method="post" class="en-otro"><input type="hidden" name="accion" value="enviar">${hEmail}<button class="${clase}" type="submit"${enviado && clase === 'en-bt2' ? ' data-espera="45"' : ''}>${txt}</button></form>`;
    let cab, cuerpo;
    if (paso === 'correo') {
      cab = [`Entra a tu ${esc(c.titulo)}`, 'Escribe el correo de tu compra. Te mandamos un código de 6 dígitos para entrar, sin contraseñas.'];
      cuerpo = `<form method="post" class="en-form" novalidate><input type="hidden" name="accion" value="enviar">
        <label class="en-lbl" for="email">Correo de tu compra</label>
        <input class="en-in" id="email" name="email" type="email" inputmode="email" autocomplete="email" autocapitalize="off" spellcheck="false" required autofocus value="${esc(email)}" placeholder="tu@correo.com"${error ? ' aria-invalid="true"' : ''}>
        ${err}<button class="en-bt" type="submit">Enviarme mi código</button></form>
        <p class="en-nota">Tu avance, tu racha y tu lobito se guardan en tu cuenta. Funciona en hasta ${MAX_DISPOSITIVOS} dispositivos.</p>`;
    } else if (paso === 'confirmar') {
      cab = ['Confirma que eres tú', `Este enlace ya se usó para entrar. Para abrir tu ${esc(c.titulo)} en este dispositivo, te mandamos un código a <b>${oc}</b>.`];
      cuerpo = `${err}${otro('Enviarme mi código', 'en-bt')}<p class="en-nota">Funciona en hasta ${MAX_DISPOSITIVOS} dispositivos. El código vence en ${CODIGO_MIN} minutos.</p>`;
    } else {
      cab = ['Revisa tu correo', conEmail
        ? `Si <b>${oc}</b> tiene el ${esc(c.titulo)}, ${enviado ? 'ya te llegó' : 'te llega'} un código de 6 dígitos. Vence en ${CODIGO_MIN} minutos.`
        : `${enviado ? 'Te mandamos' : 'Mandamos'} un código de 6 dígitos a <b>${oc}</b>. Vence en ${CODIGO_MIN} minutos.`];
      cuerpo = `<form method="post" class="en-form" id="en-codigo"><input type="hidden" name="accion" value="codigo">${hEmail}
        <label class="en-lbl" for="codigo">Código de 6 dígitos</label>
        <div class="en-cod"><input class="en-in" id="codigo" name="codigo" inputmode="numeric" autocomplete="one-time-code" pattern="[0-9]{6}" maxlength="6" required autofocus placeholder="000000"${error ? ' aria-invalid="true"' : ''}><div class="en-cajas" aria-hidden="true">${'<span></span>'.repeat(6)}</div></div>
        ${err}${codigoLocal ? `<p class="en-nota">Modo local, sin correo: tu código es <b>${codigoLocal}</b>.</p>` : ''}
        <button class="en-bt" type="submit">Entrar</button></form>
        ${buzon ? `<a class="en-bt2 en-buzon" href="${buzon[1]}" target="_blank" rel="noopener">${buzon[0]}</a>` : ''}
        ${otro('Mandar otro código')}
        <p class="en-nota">Búscalo como «código para entrar al ${esc(c.titulo)}». Si no está, revisa Spam o Promociones.${conEmail ? ` <a href="${RUTA}/entrar/" data-otro>Usar otro correo</a>` : ''}</p>`;
    }
    const css = `<style>
.en{--pm:${color};min-height:calc(100svh - 160px);display:grid;place-items:start center;padding:28px 18px 48px;background:radial-gradient(120% 60% at 50% 0%,color-mix(in srgb,var(--pm) 10%,transparent),transparent 70%)}
.en-caja{width:100%;max-width:420px;background:var(--card,#fff);border:1px solid var(--line,#e7e3e8);border-radius:28px;padding:26px 22px 24px;box-shadow:0 30px 60px -40px rgba(40,20,50,.35)}
.en-top{display:flex;align-items:center;gap:12px;margin-bottom:18px}
.en-ico{width:52px;height:52px;border-radius:14px;flex:none;box-shadow:0 6px 16px -8px color-mix(in srgb,var(--pm) 70%,transparent)}
.en-app{font-size:15px;font-weight:700;line-height:1.2}.en-app small{display:block;font-weight:500;font-size:13px;color:var(--fg-2,#6f6a72)}
.en-lobo{margin-left:auto;width:64px;height:64px}.en-lobo .lobo{width:64px;height:64px}
.en h1{font-size:clamp(26px,7vw,32px);line-height:1.1;letter-spacing:-.02em;margin:0 0 8px;font-weight:700}
.en-sub{margin:0 0 20px;color:var(--fg-2,#5f5a63);font-size:15.5px;line-height:1.5}.en-sub b{color:var(--fg,#141114);font-weight:600}
.en-form{display:grid;gap:8px}.en-lbl{font-size:14px;font-weight:600}
.en-in{width:100%;font:inherit;font-size:17px;padding:15px 16px;border-radius:16px;border:1.5px solid var(--line-2,#d9d4db);background:var(--bg,#fff);color:var(--fg,#141114);transition:border-color .15s,box-shadow .15s}
.en-in:focus{outline:none;border-color:#6B2A85;box-shadow:0 0 0 4px rgba(107,42,133,.14)}.en-in[aria-invalid=true]{border-color:var(--er,#b02a30)}
.en-bt{display:flex;align-items:center;justify-content:center;width:100%;min-height:54px;margin-top:8px;border:0;border-radius:16px;background:#6B2A85;color:#fff;font:inherit;font-size:16.5px;font-weight:700;cursor:pointer;box-shadow:0 12px 24px -14px rgba(107,42,133,.8);transition:transform .1s,background .15s}
.en-bt:hover{background:#5a2270}.en-bt:active{transform:scale(.985)}.en-bt[disabled]{opacity:.7;cursor:progress}
.en-bt2{display:flex;align-items:center;justify-content:center;width:100%;min-height:48px;margin-top:10px;border:1.5px solid var(--line-2,#d9d4db);border-radius:16px;background:transparent;color:var(--fg,#141114);font:inherit;font-size:15px;font-weight:600;text-decoration:none;cursor:pointer}
.en-bt2[disabled]{color:var(--fg-2,#8b8790);cursor:default}.en-otro{margin:0}
.en-err{margin:2px 0 0;color:var(--er,#b02a30);font-size:14px;font-weight:500}
.en-nota{margin:16px 0 0;font-size:13.5px;line-height:1.5;color:var(--fg-2,#6f6a72)}.en-nota a,.en-pie a{color:#6B2A85;font-weight:600}
.en-cod{position:relative}
.en-cod.js .en-in{position:absolute;inset:0;opacity:0;font-size:16px;letter-spacing:0;caret-color:transparent;z-index:1;cursor:text}
.en-cajas{display:none}.en-cod.js .en-cajas{display:grid;grid-template-columns:repeat(6,1fr);gap:8px}
.en-cajas span{height:60px;border-radius:14px;border:1.5px solid var(--line-2,#d9d4db);background:var(--bg,#fff);display:grid;place-items:center;font-size:26px;font-weight:700;font-variant-numeric:tabular-nums;transition:border-color .12s,box-shadow .12s}
.en-cajas span.on{border-color:#6B2A85;box-shadow:0 0 0 4px rgba(107,42,133,.14)}.en-cajas span.lleno{border-color:color-mix(in srgb,#6B2A85 45%,var(--line-2,#d9d4db))}
.en-cod.mal .en-cajas span{border-color:var(--er,#b02a30)}
.en-cod:not(.js) .en-in{font-size:26px;letter-spacing:10px;text-align:center}
.en-pie{max-width:420px;margin:18px auto 0;text-align:center;font-size:14px;line-height:1.6;color:var(--fg-2,#6f6a72)}
@media (prefers-reduced-motion:reduce){.en-bt,.en-in,.en-cajas span{transition:none}}
</style>`;
    const js = `(()=>{const b=document.querySelector('.en-cod');if(b){const i=b.querySelector('input'),cs=[...b.querySelectorAll('.en-cajas span')],f=b.closest('form');b.classList.add('js');if(${error ? 'true' : 'false'})b.classList.add('mal');
const pinta=()=>{const v=i.value.replace(/\\D/g,'').slice(0,6);if(v!==i.value)i.value=v;cs.forEach((c,k)=>{c.textContent=v[k]||'';c.classList.toggle('lleno',!!v[k]);c.classList.toggle('on',document.activeElement===i&&k===Math.min(v.length,5))});if(v.length===6&&!f.dataset.va){f.dataset.va='1';b.classList.remove('mal');const bt=f.querySelector('.en-bt');bt.disabled=true;bt.textContent='Entrando…';f.submit()}};
i.addEventListener('input',()=>{b.classList.remove('mal');pinta()});i.addEventListener('focus',pinta);i.addEventListener('blur',pinta);i.value='';pinta()}
document.querySelectorAll('form').forEach(f=>f.addEventListener('submit',()=>{const bt=f.querySelector('button[type=submit]');if(bt&&f.id!=='en-codigo'){setTimeout(()=>{bt.disabled=true;bt.textContent='Enviando…'},0)}}));
const o=document.querySelector('[data-otro]');if(o&&/app=1/.test(location.search))o.href=location.pathname+'?app=1';
const e=document.querySelector('[data-espera]');if(e){let s=+e.dataset.espera;const t0=e.textContent;e.disabled=true;const tic=()=>{if(s<=0){e.disabled=false;e.textContent=t0;return}e.textContent=t0+' en 0:'+String(s).padStart(2,'0');s--;setTimeout(tic,1000)};tic()}})();`;
    return pagina({ titulo, ruta, noindex: true, headers: { 'cache-control': 'no-store', 'referrer-policy': 'same-origin' }, head: css, script: js,
      cuerpo: `<div class="en"><div><div class="en-caja">
        <div class="en-top"><img class="en-ico" src="${iconoDe(APP, 'icono-192')}" width="52" height="52" alt=""><div class="en-app">${esc(c.titulo)}<small>Vorka México</small></div><div class="en-lobo">${loboSVG({ mentor: true, animo: paso === 'codigo' ? 'pensando' : 'feliz', ansioso: true })}</div></div>
        <h1>${cab[0]}</h1><p class="en-sub">${cab[1]}</p>${cuerpo}</div>
        <p class="en-pie">¿Todavía no lo tienes? <a href="${RUTA}/">Conoce el ${esc(c.titulo)}</a><br>¿No te llega el código? <a href="${SOPORTE.whatsapp}?text=${encodeURIComponent(`Hola Vorka, no puedo entrar a mi ${c.titulo}.`)}" target="_blank" rel="noopener">Escríbenos por WhatsApp</a></p></div></div>` });
  }

  // Abre un simulacro: retoma el abierto o gasta un intento y arma los reactivos en el servidor
  async function iniciar(env, a, tipo = 'corto', area = null, soloRetomar = false) {
    const email = a.orden.email;
    const [k, vistos] = await Promise.all([cuentaIntentos(env, email, tipo, a.compras), vistosDe(env, email)]);
    if (k.abierto) return json({ progreso: await progresoDe(env, k.abierto.id), id: k.abierto.id, items: k.abierto.items, secciones: k.abierto.secciones, retomado: true, tipo, tutor: tipo !== 'examen' || !!k.abierto.tutor, intentos: k });
    // «Continuar» nunca gasta otro intento: si ya se cerró en otro dispositivo, se avisa
    if (soloRetomar) return fail('Ese simulacro ya se terminó o se descartó en otro dispositivo.', 409);
    if (k.disponibles <= 0) return json({ error: !k.usados && !k.incluidos ? (tipo === 'examen' ? 'El examen completo viene en los planes Examen y Completo.' : 'Los simulacros de práctica vienen en los planes Práctica y Completo.') : tipo === 'examen' ? 'Ya usaste tus exámenes completos. Compra uno adicional para seguir.' : tipo === 'calentamiento' ? 'Ya usaste tus calentamientos. Sigue con el nivel Medio.' : 'Ya usaste tus simulacros de nivel Medio. Compra uno adicional para seguir.', sinIntentos: true, tipo, intentos: k }, 402);
    const items = c.armar[tipo === 'corto' ? 'corto' : tipo](Math.random, vistos, area);
    const r = await run(env, 'INSERT INTO simulador_intentos (email, app, items, tipo) VALUES (?,?,?,?)', email, APP, JSON.stringify(items), tipo);
    const id = r.meta.last_row_id ?? (await one(env, 'SELECT id FROM simulador_intentos WHERE email = ? ORDER BY id DESC LIMIT 1', email)).id;
    return json({ id, items, secciones: seccionesDe(items, tipo), retomado: false, tipo, tutor: tipo !== 'examen' || !!k.tutorSiguiente, intentos: await cuentaIntentos(env, email, tipo, a.compras) });
  }

  // Respuestas de un simulacro a medias: se guardan en la cuenta para seguir en otro dispositivo. Solo del intento abierto de
  // este comprador, con sus mismos reactivos, y nunca se pisa un avance mayor (dos dispositivos a la vez).
  async function guardarProgreso(req, env, a) {
    const texto = await req.text();
    if (texto.length > MAX_PROGRESO) return fail('Avance demasiado grande.', 413);
    let b; try { b = JSON.parse(texto); } catch { return fail('Avance inválido.'); }
    const r = b?.run, id = Number(b?.id) || 0;
    if (!r || typeof r !== 'object' || r.v !== 1 || r.intento !== id || !Array.isArray(r.secciones) || !r.resp || typeof r.resp !== 'object') return fail('Avance inválido.');
    const fila = await one(env, "SELECT items FROM simulador_intentos WHERE id = ? AND email = ? AND app = ? AND estado = 'abierto'", id, a.orden.email, APP);
    if (!fila) return fail('Este simulacro ya no está abierto.', 409);
    if (JSON.stringify(r.secciones.map(s => s?.items)) !== JSON.stringify(JSON.parse(fila.items))) return fail('Avance inválido.');
    const n = Object.values(r.resp).filter(x => x?.fase === 'fin').length;
    await run(env, "UPDATE simulador_intentos SET progreso = ?, progreso_n = ? WHERE id = ? AND estado = 'abierto' AND progreso_n <= ?", JSON.stringify(r), n, id, n);
    return json({ ok: true, n });
  }
  async function progresoDe(env, id) {
    const f = await one(env, 'SELECT progreso FROM simulador_intentos WHERE id = ?', id);
    try { return f?.progreso ? JSON.parse(f.progreso) : null; } catch { return null; }
  }

  async function abandonar(req, env, a) {
    const b = await req.json().catch(() => ({}));
    await run(env, "UPDATE simulador_intentos SET estado = 'abandonado', progreso = NULL, terminado_at = ? WHERE id = ? AND email = ? AND estado = 'abierto'", new Date().toISOString(), Number(b.id) || 0, a.orden.email);
    const [intentos, examenes, calentamientos] = await Promise.all(['corto', 'examen', 'calentamiento'].map(t => cuentaIntentos(env, a.orden.email, t, a.compras)));
    return json({ ok: true, intentos, examenes, calentamientos });
  }

  // Rangos de los puntajes según la escala del examen
  const R_PUNTAJE = escalaPAA ? [200, 800] : [0, 100];
  const R_GLOBAL = escalaPAA ? [200, 800] : [0, c.escala.total];
  async function guardarResultado(req, env, a) {
    const texto = await req.text();
    if (texto.length > MAX_RESULTADO) return fail('Resultado demasiado grande.', 413);
    let r; try { r = JSON.parse(texto); } catch { return fail('Resultado inválido.'); }
    if (!r || typeof r !== 'object' || !['calentamiento', 'completo', 'examen', 'seccion', 'practica'].includes(r.modo)) return fail('Resultado inválido.');
    // El simulacro solo se guarda si corresponde a un intento abierto de este comprador (y lo cierra)
    if (['calentamiento', 'completo', 'examen'].includes(r.modo)) {
      const cerrado = await run(env, "UPDATE simulador_intentos SET estado = 'terminado', progreso = NULL, terminado_at = ? WHERE id = ? AND email = ? AND estado = 'abierto' AND tipo = ?",
        new Date().toISOString(), Number(r.intento) || 0, a.orden.email, r.modo === 'examen' ? 'examen' : r.modo === 'calentamiento' ? 'calentamiento' : 'corto');
      if (!cerrado.meta.changes) return fail('Este simulacro ya no está abierto.', 409);
    }
    // Solo se guardan los campos que el dashboard usa
    const limpio = {
      modo: r.modo,
      ...(r.modo === 'examen' && r.tutor === true ? { tutor: true } : {}),
      ...(AREAS && r.area ? { area: areaValida(r.area) } : {}),
      secciones: Array.isArray(r.secciones) ? r.secciones.slice(0, 12).map(s => ({
        id: String(s.id || '').slice(0, 24), puntaje: num(s.puntaje, ...R_PUNTAJE), aciertos: num2(s.aciertos, 0, 200),
        segundo: num(s.segundo, 0, 200), total: num(s.total, 0, 200), tiempo: num(s.tiempo, 0, 36000), limite: num(s.limite, 0, 36000), sinResponder: num(s.sinResponder, 0, 200),
      })) : [],
      temas: r.temas && typeof r.temas === 'object' ? Object.fromEntries(Object.entries(r.temas).filter(([k]) => BANCO.TEMAS[k]).map(([k, v]) => [k, { ok: num2(v?.ok, 0, 200), total: num(v?.total, 0, 200), ...(v?.seg ? { seg: num(v.seg, 0, 36000) } : {}), ...(v?.d ? { d: num(v.d, 0, 600), dok: num2(v?.dok, 0, 600) } : {}) }])) : {},
      fallados: Array.isArray(r.fallados) ? r.fallados.filter(id => typeof id === 'string' && id.length < 40).slice(0, 150) : [],
      global: r.global == null ? null : num(r.global, ...R_GLOBAL),
      meta: num(r.meta, ...R_GLOBAL),
      confianza: num(r.confianza, 0, 100),
    };
    await run(env, 'INSERT INTO simulador_resultados (order_id, app, modo, resultado) VALUES (?,?,?,?)', a.orden.id, APP, limpio.modo, JSON.stringify(limpio));
    // Conserva solo los más recientes
    await run(env, `DELETE FROM simulador_resultados WHERE order_id = ? AND app = ? AND id NOT IN
      (SELECT id FROM simulador_resultados WHERE order_id = ? AND app = ? ORDER BY created_at DESC, id DESC LIMIT ?)`, a.orden.id, APP, a.orden.id, APP, MAX_HISTORIAL);
    return json({ ok: true });
  }

  // ---------- reseña desde el simulador ----------
  // El producto del simulador en su compra base (no un simulacro adicional). null si fue cortesía o no se puede calificar.
  async function productoParaResena(env, a) {
    if (!a?.orden || a.orden.proveedor === 'cortesia' || (a.orden.monto_centavos <= 0 && a.orden.proveedor !== 'regalo')) return null;
    const it = await all(env, 'SELECT i.product_id, p.contenido FROM order_items i JOIN products p ON p.id = i.product_id WHERE i.order_id = ?', a.orden.id);
    const x = it.find(i => { const ac = accesoDeItem(i.contenido); return ac && ac.tipo !== 'intento' && ac.tipo !== 'examen'; });
    return x ? x.product_id : null;
  }
  // ¿Mostrar el botón? Solo si puede calificarlo y todavía no la escribe
  async function mostrarResena(env, a) {
    const pid = await productoParaResena(env, a).catch(() => null);
    return pid ? !(await yaReseno(env, a.orden.email, [pid]).catch(() => true)) : false;
  }

  // «Lo que sigue» dentro del simulador (cuando ya dejó su reseña o no aplica): la primera sugerencia de siguiente.js,
  // con su cupón del segundo producto si lo tiene. Nunca rompe la app.
  async function franjaSiguiente(env, a) {
    try {
      if (!a?.orden?.id) return null;
      const o = await one(env, 'SELECT id, estado, regalo, monto_centavos, proveedor FROM orders WHERE id = ?', a.orden.id);
      const items = await all(env, 'SELECT p.slug, p.contenido FROM order_items i JOIN products p ON p.id = i.product_id WHERE i.order_id = ?', a.orden.id);
      const s = await siguienteDe(env, o, items);
      return s?.sugerencias[0] || null;
    } catch { return null; }
  }

  // ---------- la app (con acceso) ----------
  // Barra de abajo de la app: Estudiar (los simulacros) · Jugar (la Liga) · Comunidad. Con la Liga sola, Estudiar lleva a
  // volver a comprar el simulador (está cerrado y se nota).
  const ICO_TAB = {
    estudiar: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5zM4 20.5A2.5 2.5 0 0 0 6.5 23H20v-5"/>',
    jugar: '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
    comunidad: '<circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6"/><circle cx="17" cy="9" r="2.6"/><path d="M15.5 14.3c3 .1 5.5 2.6 5.5 5.7"/>',
    candado: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  };
  const svgTab = k => `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ICO_TAB[k]}</svg>`;
  function navApp(tab, soloLiga = false) {
    const it = (k, href, txt, extra = '') => `<a href="${href}"${tab === k ? ' aria-current="page"' : ''}${extra}>${svgTab(soloLiga && k === 'estudiar' ? 'candado' : k)}<span>${txt}</span></a>`;
    return `<nav class="sim-tabs" aria-label="Secciones de tu simulador">${it('estudiar', soloLiga ? `${RUTA}/?plan=paquete#comprar` : `${RUTA}/`, 'Estudiar', soloLiga ? ' title="Los simulacros vienen con el simulador completo"' : '')}${it('jugar', `${RUTA}/liga/`, 'Jugar')}${it('comunidad', `${RUTA}/liga/comunidad/`, 'Comunidad')}</nav>`;
  }
  // Estudiar, Jugar y Comunidad son páginas aparte: Chrome (Android) empieza a cargar la pestaña al poner el dedo encima, así
  // que al soltar ya está lista. Safari lo ignora sin romper nada.
  const precargaTabs = n => `<script type="speculationrules" nonce="${n}">{"prerender":[{"where":{"selector_matches":".sim-tabs a:not([aria-current])"},"eagerness":"conservative"}]}</script>`;
  // Botones que se sienten botones: al poner el dedo se hunden ese mismo cuadro (clase .apretado), sin esperar al «click» ni
  // a :active (que en iPhone casi no se nota). En la barra de abajo la pestaña tocada se marca de inmediato.
  const TOQUE_JS = "(function(){var Q='button,a[href],summary,[role=button],label,.sim-opc,.lg-ops button',a=null;function suelta(){if(a){var x=a;a=null;setTimeout(function(){x.classList.remove('apretado')},90)}}" +
    "document.addEventListener('pointerdown',function(e){if(e.button)return;var b=e.target.closest&&e.target.closest(Q);if(!b||b.disabled)return;suelta();a=b;b.classList.add('apretado');" +
    "var t=b.closest('.sim-tabs a');if(t&&!t.hasAttribute('aria-current')){[].forEach.call(document.querySelectorAll('.sim-tabs a'),function(x){x.classList.toggle('yendo',x===t)})}},true);" +
    "['pointerup','pointercancel','dragstart'].forEach(function(n){document.addEventListener(n,suelta,true)});document.addEventListener('scroll',suelta,{passive:true,capture:true});" +
    "window.addEventListener('pageshow',function(){[].forEach.call(document.querySelectorAll('.sim-tabs a.yendo'),function(x){x.classList.remove('yendo')})})})();";
  const toqueScript = n => `<script nonce="${n}">${TOQUE_JS}</script>`;
  // Pantallas de la app que no son los simulacros (Jugar y Comunidad): mismo encabezado, misma barra de abajo, instalable
  function paginaApp({ titulo, cuerpo, head = '', script = '', scriptSrc = '', tab, soloLiga = false }) {
    const n = nonce(), cab = seguridad(n);
    const html = `<!doctype html>
<html lang="es-MX" data-sim>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(titulo)} · ${c.titulo}</title>
<meta name="robots" content="noindex, nofollow">
<meta name="theme-color" content="#FBFAF8" data-claro="#FBFAF8" data-oscuro="#141216">
<script nonce="${n}">${TEMA_HEAD}</script>
<link rel="manifest" href="${RUTA}/manifest.webmanifest">
<link rel="icon" href="${iconoDe(APP, 'icono-192')}" type="image/png">
<link rel="apple-touch-icon" href="${iconoDe(APP, 'apple-180')}">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="mobile-web-app-capable" content="yes">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/assets/v3/vorka.css?v=${VERSION}">
<link rel="stylesheet" href="${RUTA}/app.css?v=${V_CSS}">
${head}
</head>
<body class="sim">
<a class="saltar" href="#app">Saltar al contenido</a>
<header class="sim-barra">
  <a class="sim-marca" href="${soloLiga ? `${RUTA}/liga/` : `${RUTA}/`}" aria-label="${c.titulo}, inicio">${LOGO}<span class="sim-marca-t">Vorka <b>Learn</b></span><span class="sim-marca-ex">${c.nombre}</span></a>
</header>
<main id="app" class="sim-main" tabindex="-1">${cuerpo}</main>
<footer class="sim-pie"><a href="https://vorka.mx/" target="_blank" rel="noopener">Powered by <b>vorka.mx</b></a></footer>
${navApp(tab, soloLiga)}${precargaTabs(n)}${toqueScript(n)}
${script ? `<script nonce="${n}">${script}</script>` : ''}
${scriptSrc ? `<script src="${scriptSrc}" defer></script>` : ''}
</body>
</html>`;
    return new Response(html, { headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store', 'x-sim-app': '1', ...cab } });
  }

  function appShell(a, resena = false, siguiente = null) {
    const n = nonce();
    const cab = seguridad(n);
    // El botón del boletín de la Revista Sparks se suscribe directo en os.vorka.mx (CORS para vorka.mx)
    cab['content-security-policy'] = cab['content-security-policy'].replace("connect-src 'self'", `connect-src 'self' ${OS}`);
    const html = `<!doctype html>
<html lang="es-MX" data-sim>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${c.titulo} · Vorka México</title>
<meta name="robots" content="noindex, nofollow">
<meta name="theme-color" content="#FBFAF8" data-claro="#FBFAF8" data-oscuro="#141216">
<script nonce="${n}">${TEMA_HEAD}</script>
<link rel="manifest" href="${RUTA}/manifest.webmanifest">
<link rel="icon" href="${iconoDe(APP, 'icono-192')}" type="image/png">
<link rel="apple-touch-icon" href="${iconoDe(APP, 'apple-180')}">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="default">
<meta name="apple-mobile-web-app-title" content="${esc(manifiesto({ app: APP, ruta: RUTA, nombre: c.nombre, titulo: c.titulo }).short_name)}">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Caveat:wght@600;700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/assets/v3/vorka.css?v=${VERSION}">
<link rel="stylesheet" href="${RUTA}/app.css?v=${V_CSS}">
</head>
<body class="sim">
<a class="saltar" href="#app">Saltar al contenido</a>
<header class="sim-barra">
  <a class="sim-marca" href="${RUTA}/" aria-label="${c.titulo}, inicio">${LOGO}<span class="sim-marca-t">Vorka <b>Learn</b></span><span class="sim-marca-ex">${c.nombre}</span></a>
  <div class="sim-barra-der" id="barra-der"></div>
</header>
${resena ? `<a class="sim-resena" href="${RUTA}/resena"><span>¿Te está sirviendo? <b>Deja tu reseña</b> y te regalamos 20 % en otro producto.</span>${FLECHA}</a>` : siguiente ? `<a class="sim-resena" href="${esc(siguiente.href)}"${/^https:/.test(siguiente.href) ? ' target="_blank" rel="noopener"' : ''}><span>${esc(siguiente.titulo)} <b>${esc(siguiente.boton)}</b></span>${FLECHA}</a>` : ''}
<main id="app" class="sim-main" tabindex="-1" aria-live="polite">
  <div class="sim-cargando"><span class="sim-giro" aria-hidden="true"></span>Preparando tu simulador…</div>
</main>
<footer class="sim-pie"><a href="https://vorka.mx/" target="_blank" rel="noopener">Powered by <b>vorka.mx</b></a></footer>
${navApp('estudiar')}${precargaTabs(n)}${toqueScript(n)}
<script nonce="${n}">window.SIM = ${JSON.stringify({ nombre: a.orden.nombre.split(' ')[0], app: APP, ruta: RUTA, os: OS, bv: bancoRes().v, logo: LOGO, check: CHECK, flecha: FLECHA, icono: iconoDe(APP, 'icono-192'), color: colorDe(APP) }).replace(/</g, '\\u003c')};</script>
<script src="${RUTA}/app.js?v=${V_JS}" defer></script>
</body>
</html>`;
    return new Response(html, { headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store', 'x-sim-app': '1', ...cab } });
  }

  return { APP, RUTA, COOKIE, BANCO, nombre: c.nombre, titulo: c.titulo, planes: c.planes, slugIntento: c.slugIntento, slugExamen: c.slugExamen,
    slugLiga: `${APP}-liga`, paginaApp, rutas, accesoDe, accesoLigaDe, accesoPorCorreo, irAlSimulador, cookieAcceso, ordenConAcceso, ligaConAcceso, cuentaIntentos, vistosDe, puedeComprarIntento, planDe, estudioVigente };
}
