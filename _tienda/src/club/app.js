// Club Negocio Lleno · la app de miembros (noindex, instalable) en vorka.mx/learn/club/…
//   entrar/              correo → código de 6 dígitos (simulador_codigos, app 'club') → cookie vk_club (30 días)
//   hoy/                 inicio: nivel (anillo), racha, tu misión semanal con su flujo, números, tabla y para qué sirven los puntos
//   ruta/                el camino: misiones de temporada y lo básico, cada una con su estado
//   mision/<id>/         pasos que se palomean, plantilla e instrucción para la IA (copiar) y la prueba con FOTO
//   numeros/             anotar la semana con +/− y foto de prueba; gráficas por mes
//   tabla/               semana o mes, podio, ganadores del mes pasado y cómo se gana el negocio del mes
//   perfil/              nombre, negocio, giro, WhatsApp (obligatorio para entrar al grupo), tabla, avisos e instalar
//   revisar/             solo Vorka (CLUB_ADMINS): pruebas con foto para validar o quitar puntos, y miembros con su WhatsApp
//   foto/?k=…            la foto de una prueba (solo quien la subió o Vorka)
//   push/                activar o quitar avisos en este celular (Web Push)
//   manifest.webmanifest, sw.js   para instalarla como app
// ¿Cómo sabemos que es real? Sin foto no hay puntos (misión ni números); una semana en ceros no suma; Vorka revisa las pruebas
// (revisar/) y una que no corresponde se queda en 0 puntos, así que no cuenta para la tabla ni para el negocio del mes.
import { one, all, run, iguales, sha256, correoOculto } from '../util.js';
import { hashToken } from '../entrega.js';
import { esc } from '../paginas.js';
import { dentroDelLimite } from '../modelo.js';
import { enviar, marco, P } from '../correo.js';
import { suscripcionApp } from '../suscripciones.js';
import { llavesPush, mandarPush } from '../puntos-push.js';
import { grupoClub, PREMIOS } from '../club.js';
import { ETAPAS, MISIONES, ABRE, misionPorId, indiceDe, abreEn as abreEnBase, abierta as abiertaBase, aTiempo as aTiempoBase, inicioRuta, PUNTOS_MISION, PUNTOS_A_TIEMPO, nivelDe } from './misiones.js';
import { TEMPORADA_INICIO, temporadaPorId, temporadaAbiertas, siguienteTemporada, abreTemporada, cicloDe, temporadaATiempo } from './temporada.js';
import { BASE, I, documento, manifiesto, serviceWorker, iniciales } from './vista.js';
import { guiaDe } from './guias.js';
import { DESCUENTOS_CLUB } from './beneficios.js';
import { paginaGuia } from './guia.js';

export const PUNTOS_NUMEROS = 20;
// Cada número como pregunta sencilla (para quien no se lleva con la tecnología)
const PREGUNTAS = {
  mensajes: ['¿Cuántas personas nuevas te escribieron?', 'Gente que nunca te había escrito, por WhatsApp, Instagram o Facebook.'],
  ventas: ['¿Cuántas ventas hiciste?', 'Cada pedido o cliente que te pagó cuenta como una.'],
  regresaron: ['¿Cuántos clientes volvieron a comprarte?', 'Personas que ya te habían comprado antes.'],
  resenas: ['¿Cuántas reseñas nuevas te dejaron en Google?', 'Las ves en tu perfil de Google Maps. Si no tienes perfil, deja 0.'],
};
const METRICAS = [['mensajes', 'Mensajes nuevos', 'Personas que te escribieron por primera vez'], ['ventas', 'Ventas', 'Cuántas ventas cerraste'], ['regresaron', 'Regresaron', 'Clientes que ya te habían comprado'], ['resenas', 'Reseñas', 'Reseñas nuevas en Google']];

const APP = 'club', COOKIE = 'vk_club', DIAS = 30, CODIGO_MIN = 15, CODIGO_INTENTOS = 5, MAX_FOTO = 8e6, MAX_PUSH = 5;
const SEM = 7 * 864e5;
const codigo6 = () => { const b = new Uint32Array(1); do crypto.getRandomValues(b); while (b[0] >= 4294000000); return String(b[0] % 1e6).padStart(6, '0'); };
const b64 = s => btoa(unescape(encodeURIComponent(s))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const deB64 = s => { try { return decodeURIComponent(escape(atob(s.replace(/-/g, '+').replace(/_/g, '/')))); } catch { return ''; } };
const fecha = (ms, o = { weekday: 'long', day: 'numeric', month: 'long' }) => new Date(ms).toLocaleDateString('es-MX', { timeZone: 'America/Mexico_City', ...o });
const diaMes = ms => fecha(ms, { day: 'numeric', month: 'long' });
const redirige = (a, headers = {}) => new Response(null, { status: 303, headers: { location: a, 'cache-control': 'no-store', ...headers } });
const json = (d, status = 200) => new Response(JSON.stringify(d), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });
const correoValido = e => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);
const limpio = (v, max) => String(v ?? '').replace(/\s+/g, ' ').trim().slice(0, max);
const fmt = n => Number(n || 0).toLocaleString('es-MX');
export const esAdmin = (env, email) => !!email && String(env.CLUB_ADMINS || '').toLowerCase().split(',').map(s => s.trim()).filter(Boolean).includes(email);

// WhatsApp de México: 10 dígitos (acepta +52, 52 o 521 al inicio)
export function telefonoMx(v) {
  let d = String(v || '').replace(/\D/g, '');
  if (d.length === 13 && d.startsWith('521')) d = d.slice(3);
  else if (d.length === 12 && d.startsWith('52')) d = d.slice(2);
  return /^[1-9]\d{9}$/.test(d) ? d : null;
}
// Otros países. Cómo se guarda: México, 10 dígitos (como siempre); los demás, '+' con la clave y el número ('+12145551234').
export const PAISES_TEL = [['52', 'México'], ['1', 'EE. UU. y Canadá'], ['502', 'Guatemala'], ['503', 'El Salvador'], ['504', 'Honduras'], ['57', 'Colombia'], ['34', 'España'], ['otro', 'Otro país']];
export function telefonoDe(pais, v) {
  const crudo = String(v || '').trim();
  let d = crudo.replace(/\D/g, '');
  if (!pais || pais === '52') return telefonoMx(crudo);
  if (pais === 'otro') return /^[1-9]\d{7,14}$/.test(d) ? `+${d}` : null;                 // escriben la clave y el número
  if (!PAISES_TEL.some(([c]) => c === pais)) return null;
  if (d.startsWith('00')) d = d.slice(2);
  if (d.startsWith(pais) && d.length > (pais === '1' ? 10 : 8)) d = d.slice(pais.length);
  if (pais === '1') return /^[2-9]\d{9}$/.test(d) ? `+1${d}` : null;
  return /^\d{7,12}$/.test(d) ? `+${pais}${d}` : null;
}
export const telIntl = t => (!t ? '' : t.startsWith('+') ? t.slice(1) : `52${t}`);           // para wa.me
const paisDe = t => (!t || !t.startsWith('+') ? '52' : (PAISES_TEL.find(([c]) => c !== '52' && c !== 'otro' && t.slice(1).startsWith(c)) || ['otro'])[0]);
const nacional = t => { if (!t) return ''; const p = paisDe(t); return p === '52' ? t : p === 'otro' ? t.slice(1) : t.slice(1 + p.length); };
const telBonito = t => { if (!t) return ''; const p = paisDe(t), n = nacional(t); const b = n.length === 10 ? `${n.slice(0, 3)} ${n.slice(3, 6)} ${n.slice(6)}` : n; return p === '52' ? b : p === 'otro' ? `+${n}` : `+${p} ${b}`; };

// ---------- sesión ----------
async function cookieClub(env, email, ahora = Date.now()) {
  const exp = ahora + DIAS * 864e5;
  const firma = await hashToken(env, `club:${email}:${exp}`);
  return `${COOKIE}=${b64(email)}.${exp}.${firma}; Path=${BASE}; Max-Age=${DIAS * 86400}; HttpOnly; Secure; SameSite=Lax`;
}
const cookieFuera = `${COOKIE}=; Path=${BASE}; Max-Age=0; HttpOnly; Secure; SameSite=Lax`;

export async function correoDeSesion(env, req, ahora = Date.now()) {
  const v = (req.headers.get('cookie') || '').split(';').map(s => s.trim()).find(s => s.startsWith(`${COOKIE}=`))?.slice(COOKIE.length + 1);
  const [e, exp, firma] = String(v || '').split('.');
  const email = deB64(e || '');
  if (!email || !firma || !(Number(exp) > ahora)) return null;
  return iguales(firma, await hashToken(env, `club:${email}:${exp}`)) ? email : null;
}
const tieneClub = async (env, email) => !!(await suscripcionApp(env, email, APP))?.vigente;

// ---------- rutas ----------
export async function rutasClubApp(req, env, url) {
  const p = url.pathname;
  if (!p.startsWith(`${BASE}/`) || p === `${BASE}/`) return null;
  const metodo = req.method === 'HEAD' ? 'GET' : req.method;
  if (p === `${BASE}/manifest.webmanifest`) return new Response(JSON.stringify(manifiesto()), { headers: { 'content-type': 'application/manifest+json', 'cache-control': 'public, max-age=3600' } });
  if (p === `${BASE}/sw.js`) return new Response(serviceWorker(), { headers: { 'content-type': 'text/javascript; charset=utf-8', 'cache-control': 'no-cache' } });
  if (p === `${BASE}/entrar/` || p === `${BASE}/entrar`) return p.endsWith('/') ? entrar(req, env, metodo) : redirige(`${BASE}/entrar/`);
  if (p === `${BASE}/salir/`) return redirige(`${BASE}/`, { 'set-cookie': cookieFuera });
  const m = p.match(/^\/learn\/club\/(hoy|ruta|perfil|numeros|tabla|guia|revisar|foto|push|mision\/([a-z0-9-]+))\/?$/);
  if (!m) return null;
  if (!p.endsWith('/')) return redirige(`${p}/${url.search}`);
  const email = await correoDeSesion(env, req);
  if (!email) return m[1] === 'push' ? json({ error: 'Sin sesión' }, 401) : redirige(`${BASE}/entrar/`);
  if (!(await tieneClub(env, email))) return m[1] === 'push' ? json({ error: 'Sin club' }, 403) : sinSuscripcion(email);
  if (metodo !== 'GET' && !mismoOrigen(req, env)) return new Response('Solicitud inválida', { status: 403 });
  const ahora = Date.now();
  const G = metodo === 'GET', PO = metodo === 'POST';
  switch (m[1]) {
    case 'hoy': if (G) return hoy(env, email, ahora); break;
    case 'ruta': if (G) return paginaRuta(env, email, ahora); break;
    case 'tabla': if (G) return paginaTabla(env, email, url, ahora); break;
    case 'guia': if (G) return app(env, email, { titulo: 'Guía del club', tab: 'hoy', nombre: (await perfilDe(env, email))?.nombre, cuerpo: paginaGuia() }); break;
    case 'perfil': if (G) return paginaPerfil(env, email, url); if (PO) return guardarPerfil(req, env, email); break;
    case 'numeros': if (G) return paginaNumeros(env, email, url, ahora); if (PO) return guardarNumeros(req, env, email, ahora); break;
    case 'foto': if (G) return verFoto(env, email, url); break;
    case 'push': if (PO || metodo === 'DELETE') return push(req, env, email, metodo); break;
    case 'revisar':
      if (!esAdmin(env, email)) return null;
      if (G) return paginaRevisar(env, email, url);
      if (PO) return guardarRevision(req, env); break;
    default: {
      const { inicio } = await perfilConInicio(env, email, ahora);
      const d = misionDe(m[2], ahora, inicio);
      if (!d) return null;
      if (PO) return marcarMision(req, env, email, d, ahora);
      if (G) return paginaMision(env, email, d, url);
    }
  }
  return new Response('Método no permitido', { status: 405 });
}

function mismoOrigen(req, env) {
  const o = req.headers.get('origin');
  return !o || o === new URL(env.SITE_URL).origin || o === new URL(req.url).origin;
}

// ---------- entrar ----------
async function entrar(req, env, metodo) {
  const ya = await correoDeSesion(env, req);
  if (ya && (await tieneClub(env, ya))) return redirige(`${BASE}/hoy/`);
  if (metodo !== 'POST') return pantallaEntrar({});
  if (!mismoOrigen(req, env)) return pantallaEntrar({ error: 'Solicitud inválida. Vuelve a abrir la página.' });
  const f = await req.formData().catch(() => null);
  const email = String(f?.get('email') || '').trim().toLowerCase().slice(0, 200);
  if (!correoValido(email)) return pantallaEntrar({ error: 'Escribe el correo con el que te uniste al club.' });
  const ip = await sha256(req.headers.get('cf-connecting-ip') || 'local');
  if (f.get('accion') === 'codigo') {
    if (!(await dentroDelLimite(env, `club-cod-ip:${ip}`, 30, 600))) return pantallaEntrar({ email, codigo: true, error: 'Demasiados intentos. Espera unos minutos.' });
    const cod = String(f.get('codigo') || '').replace(/\D/g, '');
    const fila = await one(env, "SELECT * FROM simulador_codigos WHERE email = ? AND app = ? AND token_hash = 'correo' AND usado_at IS NULL ORDER BY id DESC LIMIT 1", email, APP);
    if (!fila || Date.parse(fila.expira_at) < Date.now()) return pantallaEntrar({ email, error: 'Ese código ya venció. Pide uno nuevo.' });
    if (fila.intentos >= CODIGO_INTENTOS) return pantallaEntrar({ email, error: 'Demasiados intentos con ese código. Pide uno nuevo.' });
    if (!iguales(fila.codigo_hash, await hashToken(env, `club:cod:${email}:${cod}`))) {
      await run(env, 'UPDATE simulador_codigos SET intentos = intentos + 1 WHERE id = ?', fila.id);
      return pantallaEntrar({ email, codigo: true, error: 'Ese código no es correcto. Revisa el último correo que te mandamos.' });
    }
    if (!(await tieneClub(env, email))) return sinSuscripcion(email);
    const usado = await run(env, 'UPDATE simulador_codigos SET usado_at = ? WHERE id = ? AND usado_at IS NULL', new Date().toISOString(), fila.id);
    if (!usado.meta.changes) return pantallaEntrar({ email, error: 'Ese código ya se usó. Pide uno nuevo.' });
    return redirige(`${BASE}/hoy/`, { 'set-cookie': await cookieClub(env, email) });
  }
  if (!(await dentroDelLimite(env, `club-env-ip:${ip}`, 10, 600)) || !(await dentroDelLimite(env, `club-env:${await sha256(email)}`, 3, 600)))
    return pantallaEntrar({ email, codigo: true, error: 'Ya te mandamos varios códigos. Espera unos minutos y revisa tu correo (también spam).' });
  let codigoLocal = null;
  // La respuesta es la misma tenga o no el club ese correo (no revela quién es miembro)
  if (await tieneClub(env, email)) {
    const cod = codigo6(), ahora = new Date().toISOString();
    await run(env, "UPDATE simulador_codigos SET usado_at = ? WHERE email = ? AND app = ? AND token_hash = 'correo' AND usado_at IS NULL", ahora, email, APP);
    await run(env, "INSERT INTO simulador_codigos (email, app, token_hash, codigo_hash, expira_at) VALUES (?,?,'correo',?,?)",
      email, APP, await hashToken(env, `club:cod:${email}:${cod}`), new Date(Date.now() + CODIGO_MIN * 60e3).toISOString());
    try {
      await enviar(env, { para: email, asunto: `${cod} es tu código para entrar al Club Negocio Lleno`, idempotencia: `club-cod-${await sha256(email + ahora)}`,
        html: marco('Tu código para entrar al club', `<p style="${P}">Escribe este código en la app del club para entrar:</p><table role="presentation" cellpadding="0" cellspacing="0" style="margin:4px 0 22px;width:100%"><tr><td align="center" style="background:#F4F2EF;border-radius:16px;padding:18px 12px"><div style="font-size:34px;font-weight:800;letter-spacing:10px;color:#141114;font-family:'SF Mono',Menlo,Consolas,monospace">${cod}</div><div style="font-size:12.5px;color:#A8A4A9;margin-top:6px">Vence en ${CODIGO_MIN} minutos · un solo uso</div></td></tr></table><p style="${P}">Si no fuiste tú, ignora este correo: sin el código nadie puede entrar.</p>`, { etiqueta: 'Club Negocio Lleno' }),
        texto: `Tu código para entrar al Club Negocio Lleno: ${cod} (vence en ${CODIGO_MIN} minutos).\n\nSi no fuiste tú, ignora este correo.` });
    } catch (e) {
      console.error('club: correo de código', e?.message);
      // En la Mac (wrangler dev) no corre Vorka OS: el código se muestra en pantalla para poder probar
      if (!String(env.SITE_URL || '').startsWith('http://localhost')) return pantallaEntrar({ email, error: 'No pudimos mandar el código. Intenta de nuevo en un momento.' });
      codigoLocal = cod;
    }
    if (!env.RESEND_API_KEY && !env.CORREO) codigoLocal = cod;
  }
  return pantallaEntrar({ email, codigo: true, enviado: true, codigoLocal });
}

// Pantallas sueltas (entrar, sin suscripción). En computadora van a dos columnas: qué hay adentro del club y el formulario.
const LADO_PUNTOS = [
  [I.libro, 'Una misión cada lunes', 'Con paso a paso, ejemplos reales y qué evitar.'],
  [I.plantilla, 'Plantillas e IA', 'Mensajes listos para copiar e instrucciones para ChatGPT, Gemini o Claude.'],
  [I.numeros, 'Tus números', 'Mensajes, ventas y clientes que regresan, semana a semana.'],
  [I.estrella, 'Puntos y negocio del mes', 'Suma con cada misión y gana premios.'],
];
const ladoSolo = () => `<aside class="solo-lado" aria-hidden="true">
  <span class="chip osc">Club Negocio Lleno</span>
  <h2>Tu negocio, <b>más lleno</b> cada semana</h2>
  <ul>${LADO_PUNTOS.map(([ic, t, d]) => `<li><span class="ico">${ic}</span><span><b>${t}</b>${d}</span></li>`).join('')}</ul>
  <div class="solo-ya"><small>Ya está abierta</small><b>Misión 1 · ${esc(MISIONES[0].titulo)}</b></div>
</aside>`;
const solo = (titulo, cuerpo, extra = {}) => documento({ titulo, ...extra, cuerpo: `<div class="solo-dos">${ladoSolo()}<div class="solo entra">
  <img class="solo-logo" src="/assets/learn/club/app/icono-192.png" alt="" width="76" height="76">${cuerpo}</div></div>` });

function pantallaEntrar({ email = '', codigo = false, enviado = false, error = '', codigoLocal = null }) {
  const err = error ? `<p class="err" role="alert">${esc(error)}</p>` : '';
  if (codigo) return solo('Entrar', `<h1 class="pag-t">Revisa tu <b>correo</b></h1>
    <p class="pag-s">${enviado ? `Si <b>${esc(correoOculto(email))}</b> es de un miembro del club, te llegó un código de 6 dígitos. Vence en ${CODIGO_MIN} minutos.` : 'Escribe el código de 6 dígitos que te mandamos.'}</p>
    <form method="post" class="card solo-f" id="form-codigo">
      ${codigoLocal ? `<p class="chip gris">Prueba local: ${esc(codigoLocal)}</p>` : ''}
      <input type="hidden" name="email" value="${esc(email)}"><input type="hidden" name="accion" value="codigo">
      <div class="campo"><label for="codigo">Código</label><input class="in codigo" id="codigo" name="codigo" inputmode="numeric" autocomplete="one-time-code" pattern="[0-9]{6}" maxlength="6" required placeholder="000000"></div>
      ${err}<button class="btn ancho" type="submit">Entrar ${I.flecha}</button>
    </form>
    <form method="post" class="solo-pie"><input type="hidden" name="email" value="${esc(email)}"><input type="hidden" name="accion" value="enviar"><button type="submit" class="liga boton-liga">Mandarme otro código</button></form>`);
  return solo('Entrar', `<h1 class="pag-t">Entra al <b>club</b></h1>
    <p class="pag-s">Escribe el correo con el que te uniste. Te mandamos un código, sin contraseña.</p>
    <form method="post" class="card solo-f">
      <input type="hidden" name="accion" value="enviar">
      <div class="campo"><label for="email">Correo electrónico</label><input class="in" id="email" name="email" type="email" autocomplete="email" inputmode="email" required maxlength="200" value="${esc(email)}" placeholder="tu@correo.com"></div>
      ${err}<button class="btn ancho" type="submit">Mandarme el código ${I.flecha}</button>
    </form>
    <p class="solo-pie nota">¿Todavía no eres miembro? <a class="liga" href="${BASE}/">Conoce el club</a></p>`);
}

function sinSuscripcion(email) {
  return solo('Tu suscripción no está activa', `<h1 class="pag-t">Tu suscripción <b>no está activa</b></h1>
    <p class="pag-s">No encontramos una suscripción vigente al club con <b>${esc(correoOculto(email))}</b>. Si cambiaste de tarjeta o se rechazó un cobro, revísalo en tu suscripción.</p>
    <div class="card solo-f"><a class="btn ancho" href="/tienda/suscripcion">Revisar mi suscripción ${I.flecha}</a></div>
    <p class="solo-pie nota"><a class="liga" href="${BASE}/">Volver a unirme al club</a></p>`, { headers: { 'set-cookie': cookieFuera } });
}

// ---------- datos ----------
const avanceDe = (env, email) => all(env, 'SELECT mision, prueba, puntos, a_tiempo, hecho_at, foto, revision FROM club_avance WHERE email = ?', email);
const perfilDe = (env, email) => one(env, 'SELECT * FROM club_perfiles WHERE email = ?', email);
// La primera vez que entra se guarda su perfil vacío: su creado_at es el día en que empieza su ruta
async function perfilConInicio(env, email, ahora = Date.now()) {
  await run(env, 'INSERT OR IGNORE INTO club_perfiles (email, creado_at) VALUES (?, ?)', email, new Date(ahora).toISOString());
  const p = await perfilDe(env, email);
  return { perfil: p, entro: Date.parse(p.creado_at), inicio: inicioRuta(Date.parse(p.creado_at)) };
}

// Lunes 00:00 de la semana de `ms` en la Ciudad de México (UTC−6, sin horario de verano desde 2022)
export function lunesDe(ms) {
  const mx = new Date(ms - 6 * 3600e3);
  const dia = (mx.getUTCDay() + 6) % 7;   // 0 = lunes
  return Date.UTC(mx.getUTCFullYear(), mx.getUTCMonth(), mx.getUTCDate() - dia) + 6 * 3600e3;
}
// Semanas seguidas (hasta esta o la anterior) con al menos una misión hecha
export function rachaDe(fechas, ahora = Date.now()) {
  const semanas = new Set(fechas.map(f => lunesDe(Date.parse(f))));
  let s = lunesDe(ahora);
  if (!semanas.has(s)) s -= SEM;
  let n = 0;
  while (semanas.has(s)) { n++; s -= SEM; }
  return n;
}
export function inicioMes(ms, delta = 0) {
  const mx = new Date(ms - 6 * 3600e3);
  return Date.UTC(mx.getUTCFullYear(), mx.getUTCMonth() + delta, 1) + 6 * 3600e3;
}
const tablaEntre = (env, desde, hasta, n = 10) => all(env, `SELECT a.email, SUM(a.puntos) puntos, p.nombre, p.negocio FROM club_avance a JOIN club_perfiles p ON p.email = a.email
    WHERE a.hecho_at >= ? AND a.hecho_at < ? AND p.en_tabla = 1 AND COALESCE(p.nombre, '') <> '' GROUP BY a.email HAVING SUM(a.puntos) > 0 ORDER BY puntos DESC, MIN(a.hecho_at) LIMIT ${n}`,
  new Date(desde).toISOString(), new Date(hasta).toISOString());
const tablaSemana = (env, ahora = Date.now()) => tablaEntre(env, lunesDe(ahora), lunesDe(ahora) + SEM);
const tablaMes = (env, ahora = Date.now(), delta = 0, n = 10) => tablaEntre(env, inicioMes(ahora, delta), inicioMes(ahora, delta + 1), n);
const nombreMes = ms => fecha(ms + 864e5, { month: 'long' });

// ---------- misiones: lo básico (12, con fecha desde que entras) y de temporada (una cada lunes, se repiten cada año) ----------
function misionDe(id, ahora = Date.now(), inicio = ABRE) {
  const abreEn = i => abreEnBase(i, inicio), abierta = (i, a) => abiertaBase(i, a, inicio), aTiempo = (i, a) => aTiempoBase(i, a, inicio);
  const f = misionPorId(id);
  if (f) {
    const i = indiceDe(id), etapa = ETAPAS.find(e => e.id === f.etapa), sig = MISIONES[i + 1];
    return { m: f, clave: f.id, abierta: abierta(i, ahora), abre: abreEn(i), aTiempo: aTiempo(i, ahora), hastaATiempo: abreEn(i + 1),
      migas: `Lo básico · ${etapa.nombre}`, sig: sig && abierta(i + 1, ahora) ? sig : null };
  }
  const t = temporadaPorId(id);
  if (!t) return null;
  const ab = temporadaAbiertas(ahora).find(x => x.id === id);
  const c = cicloDe(Math.max(ahora, TEMPORADA_INICIO));
  const abre = ab ? ab.abre : [abreTemporada(t, c), abreTemporada(t, c + 1)].find(x => x > ahora);
  return { m: t, clave: ab?.clave || null, abierta: !!ab, abre: ab ? abre : null, aTiempo: ab ? temporadaATiempo(ab, ahora) : false, hastaATiempo: ab ? ab.abre + SEM : null,
    migas: ab ? `De la temporada · semana del ${diaMes(ab.abre)}` : 'De la temporada', sig: null };
}

// Todo lo que necesitan Hoy, Tu ruta y los avisos
async function estadoDe(env, email, ahora = Date.now()) {
  const { perfil, entro, inicio } = await perfilConInicio(env, email, ahora);
  const abreEn = i => abreEnBase(i, inicio), abierta = (i, a = ahora) => abiertaBase(i, a, inicio);
  const avance = await avanceDe(env, email);
  const hechas = new Map(avance.map(a => [a.mision, a]));
  const puntos = avance.reduce((s, a) => s + a.puntos, 0);
  const misionesHechas = avance.filter(a => !a.mision.startsWith('numeros@') && a.revision !== -1).length;
  const temporada = temporadaAbiertas(ahora).filter(t => t.abre + SEM > entro), semanaT = temporada[0] || null;   // las de antes de que entrara no le tocan
  const sigFund = MISIONES.find((m, i) => !hechas.has(m.id) && abierta(i));
  const sig = (semanaT && !hechas.has(semanaT.clave) ? semanaT : null) || sigFund || temporada.find(t => !hechas.has(t.clave)) || null;
  const esDeLaSemana = !!sig && (sig === semanaT || sig === sigFund);
  const proxima = MISIONES.find((m, i) => !abierta(i));
  const proximaT = siguienteTemporada(ahora);
  const abreSiguiente = proxima ? abreEn(indiceDe(proxima.id)) : proximaT ? proximaT.abre : null;
  return { perfil, entro, inicio, abreEn, abierta, avance, hechas, puntos, misionesHechas, nivel: nivelDe(puntos), racha: rachaDe(avance.map(a => a.hecho_at), ahora),
    temporada, semanaT, sigFund, sig, esDeLaSemana, proxima, proximaT, abreSiguiente };
}

// ---------- piezas de diseño ----------
const pct = (a, b) => b > 0 ? Math.max(0, Math.min(100, Math.round(100 * a / b))) : 0;
function anillo(p, centro, pie) {
  const C = 2 * Math.PI * 50;
  return `<div class="anillo" role="img" aria-label="${p} % del nivel"><svg viewBox="0 0 120 120"><circle class="fondo" cx="60" cy="60" r="50"/><circle class="lleno" cx="60" cy="60" r="50" stroke-dasharray="${C.toFixed(1)}" stroke-dashoffset="${(C * (1 - p / 100)).toFixed(1)}"/></svg><div><b>${centro}</b><span>${pie}</span></div></div>`;
}
// El flujo de una misión: abre → pasos → foto → puntos (el estado lo marca: 0 nada, 1 abierta, 2 con foto, 3 hecha y sumó)
function flujo(n) {
  const ps = [[I.candado, 'Abre el lunes'], [I.libro, 'Haz los pasos'], [I.camara, 'Sube tu foto'], [I.estrella, 'Sumas puntos']];
  return `<ol class="flujo" aria-label="Cómo va tu misión">${ps.map(([ic, t], i) => `<li class="${i < n ? 'hecho' : i === n ? 'ahora' : ''}"><i>${i < n ? I.check : ic}</i>${t}</li>`).join('')}</ol>`;
}
const chipRevision = a => !a ? '' : a.revision === -1 ? `<span class="chip mal">No corresponde</span>` : a.revision === 1 ? `<span class="chip ok">${I.check}Revisada</span>` : `<span class="chip ok">${I.check}+${a.puntos}</span>`;

// ---------- Hoy ----------
async function hoy(env, email, ahora) {
  const e = await estadoDe(env, email, ahora);
  const [tabla, nums] = await Promise.all([tablaSemana(env, ahora), numerosDe(env, email)]);
  const { perfil, nivel, sig } = e;
  const nombre = perfil?.nombre || '';
  const pNivel = pct(e.puntos - nivel.min, nivel.siguiente.min - nivel.min);
  const d = sig ? misionDe(sig.id, ahora, e.inicio) : null;
  const tarjeta = sig ? `<a class="mision" href="${BASE}/mision/${sig.id}/" style="display:block;text-decoration:none">
      <span class="chip${e.esDeLaSemana ? '' : ' warn'}">${e.esDeLaSemana ? `${I.reloj}Esta semana` : 'Te quedó pendiente'}</span>
      <h3>${esc(sig.titulo)}</h3><p>${esc(sig.ganas)}</p>
      ${flujo(1)}
      <span class="btn ancho">Empezar mi misión ${I.flecha}</span>
      <p class="nota" style="margin-top:10px;text-align:center">${PUNTOS_MISION} puntos${d?.aTiempo && d.hastaATiempo ? ` · +${PUNTOS_A_TIEMPO} si la terminas antes del ${esc(fecha(d.hastaATiempo))}` : ''}</p></a>`
    : `<div class="mision"><span class="chip ok">${I.check}Vas al día</span><h3>${e.abreSiguiente ? `Tu siguiente misión abre el ${esc(fecha(e.abreSiguiente))}` : 'Hiciste todas tus misiones'}</h3>
      <p>Mientras, anota tus números de la semana y cuéntanos en el grupo cómo te fue.</p>${flujo(4)}</div>`;
  // racha: las últimas 8 semanas
  const conAlgo = new Set(e.avance.filter(a => a.puntos > 0).map(a => lunesDe(Date.parse(a.hecho_at))));
  const semanas = Array.from({ length: 8 }, (_, k) => lunesDe(ahora) - (7 - k) * SEM);
  const tiraRacha = `<div class="semanas" role="img" aria-label="Semanas con misión o números: ${semanas.filter(s => conAlgo.has(s)).length} de 8">${semanas.map((s, k) => `<i class="${conAlgo.has(s) ? 'si' : ''}${k === 7 ? ' hoy' : ''}">${I.fuego}</i>`).join('')}</div><div class="semanas-l"><span>Hace 7 semanas</span><span>Esta</span></div>`;
  // números: ventas por semana (8)
  const esta = nums.find(f => f.semana === semanaISO(ahora));
  const [ant, act] = porMes(nums, ahora, 2);
  const serie = semanas.map(s => Number(nums.find(f => f.semana === semanaISO(s))?.ventas || 0));
  // Pendientes de esta semana: lo que tiene que hacer, en lista, con palomita (se reinicia cada lunes)
  const lunes = lunesDe(ahora);
  const misionSemana = e.avance.find(a => !a.mision.startsWith('numeros@') && Date.parse(a.hecho_at) >= lunes && a.revision !== -1);
  const pend = [];
  if (sig) pend.push({ listo: false, href: `${BASE}/mision/${sig.id}/`, t: e.esDeLaSemana ? 'Haz tu misión semanal' : 'Termina tu misión pendiente', d: `${sig.titulo}. Menos de una hora.${d?.aTiempo && d.hastaATiempo ? ` Antes del ${fecha(d.hastaATiempo)} sumas ${PUNTOS_A_TIEMPO} extra.` : ''}`, pts: `+${PUNTOS_MISION}` });
  else pend.push({ listo: !!misionSemana || !e.abreSiguiente, href: `${BASE}/ruta/`, t: 'Haz tu misión semanal', d: misionSemana ? `Lista: ${misionPorId(misionSemana.mision)?.titulo || temporadaPorId(misionSemana.mision.split('@')[0])?.titulo || 'tu misión'}.` : e.abreSiguiente ? `Vas al día. La siguiente abre el ${fecha(e.abreSiguiente)}.` : 'Hiciste todas tus misiones.', pts: '' });
  pend.push({ listo: !!esta?.foto, href: `${BASE}/numeros/`, t: 'Anota tus números de la semana', d: esta?.foto ? 'Listo. Mira cómo vas contra el mes pasado.' : esta ? 'Te falta la foto que lo compruebe para sumar tus puntos.' : 'Cuatro preguntas: quién te escribió, cuántas ventas, quién volvió y tus reseñas.', pts: `+${PUNTOS_NUMEROS}` });
  if (!nombre || !perfil?.telefono) pend.push({ listo: false, href: `${BASE}/perfil/#datos`, t: 'Completa tu perfil', d: !perfil?.telefono ? 'Registra tu WhatsApp para entrar al grupo del club. Solo una vez.' : 'Pon tu nombre para salir en la tabla. Solo una vez.', pts: '' });
  const listos = pend.filter(x => x.listo).length;
  const pendientes = `<section class="card" style="--i:1;margin-top:18px">
    <div class="card-t"><span class="ico">${I.hoy}</span>Tus pendientes de esta semana</div>
    <p class="nota">${listos === pend.length ? '¡Terminaste todo esta semana! El lunes se abre tu nueva lista.' : `Llevas ${listos} de ${pend.length}. La lista se renueva cada lunes.`}</p>
    <div class="pend-barra" role="img" aria-label="${listos} de ${pend.length} listos"><i style="width:${pct(listos, pend.length)}%"></i></div>
    <div class="pend">${pend.map(x => `<a class="pend-i${x.listo ? ' listo' : ''}" href="${x.href}"><span class="marca">${x.listo ? I.check : ''}</span><div><b>${esc(x.t)}</b><span class="d">${esc(x.d)}</span>${x.pts && !x.listo ? `<span class="pts">${x.pts} puntos</span>` : ''}</div><span class="ir">${I.flecha}</span></a>`).join('')}</div>
  </section>`;
  const cuerpo = `<div class="entra">
  <div style="--i:0"><h1 class="pag-t">${nombre ? `Hola, <b>${esc(nombre)}</b>` : 'Te damos la <b>bienvenida</b>'}</h1><p class="pag-s">${esc(fecha(ahora))}${ahora < abreEnBase(1) ? ` · Tu misión 1 ya está abierta; la 2 abre el ${esc(fecha(abreEnBase(1)))}.` : ''}</p></div>
  ${pendientes}
  <section class="hero" style="--i:1;margin-top:18px">
    <div class="hero-g">${anillo(pNivel, `${pNivel}%`, 'del nivel')}
      <div class="hero-n"><small>Tu nivel</small><b>${esc(nivel.nombre)}</b><p>Te faltan ${fmt(nivel.faltan)} puntos para ${esc(nivel.siguiente.nombre)}</p></div></div>
    <div class="hero-pie"><div><b>${fmt(e.puntos)}</b><span>puntos</span></div><div><b>${e.racha}</b><span>${e.racha === 1 ? 'semana seguida' : 'semanas seguidas'}</span></div><div><b>${e.misionesHechas}</b><span>${e.misionesHechas === 1 ? 'misión' : 'misiones'}</span></div></div>
  </section>
  <div class="g2" style="--i:2">
    <div class="col">
      <div class="sec-t"><h2>Tu misión semanal</h2><a href="${BASE}/ruta/">Ver tu ruta</a></div>
      ${tarjeta}
      <div class="sec-t"><h2>Tu racha</h2></div>
      <div class="card">${tiraRacha}<p class="nota" style="margin-top:12px">Cada semana con tu misión o tus números (con foto) prende un fuego. La racha cuenta para tu premio.</p></div>
    </div>
    <div class="col">
      <div class="sec-t"><h2>Tus números</h2><a href="${BASE}/numeros/">Ver todo</a></div>
      <div class="card">
        <div class="card-t"><span class="ico">${I.numeros}</span>Ventas por semana</div>
        ${sparkline(serie)}
        <div class="kpis">${METRICAS.slice(0, 2).map(([k, t]) => { const c = cambioN(act, ant, k); return `<div class="kpi"><b>${fmt(act[k])}</b><span>${esc(t.toLowerCase())} en ${esc(nombreMes(act.mes))}</span>${c ? `<em class="${c > 0 ? 'sube' : 'baja'}">${c > 0 ? '+' : '−'}${Math.abs(c)} % por semana</em>` : ''}</div>`; }).join('')}</div>
        <a class="${esta ? 'btn2' : 'btn'} ancho" style="margin-top:14px;width:100%" href="${BASE}/numeros/">${esta ? 'Ver mis números' : `Anotar esta semana · +${PUNTOS_NUMEROS}`}</a>
      </div>
      <div class="sec-t"><h2>Tabla de la semana</h2><a href="${BASE}/tabla/">Ver tabla</a></div>
      <div class="card">${tabla.length ? `<ol class="lista">${tabla.slice(0, 3).map((t, i) => filaLista(t, i, email)).join('')}</ol>` : '<p class="nota">Todavía nadie suma puntos esta semana. Tu siguiente misión te pone hasta arriba.</p>'}</div>
      <div data-avisos-caja data-ocultar-si style="margin-top:12px"><div class="config"><span class="ico">${I.campana}</span><div><b>Avisos en tu celular</b><span data-avisos-texto>Te avisamos cuando abra tu misión semanal.</span></div><button class="btn2" type="button" data-avisos>Activar</button></div></div>
      <div data-instalar-caja style="margin-top:10px"><div class="config"><span class="ico">${I.instalar}</span><div><b>Tenla como app</b><span data-ios hidden>En Safari toca Compartir y luego "Agregar a inicio".</span><span>Ábrela de un toque, como cualquier app.</span></div><button class="btn2" type="button" data-instalar>Instalar</button></div></div>
    </div>
  </div>
  <div class="sec-t" style="--i:3"><h2>¿Para qué sirven tus puntos?</h2></div>
  <div class="premios" style="--i:3">${premiosHtml()}</div>
  <a class="card liga" style="--i:3;margin-top:14px;justify-content:space-between;width:100%" href="${BASE}/guia/"><span style="display:flex;gap:10px;align-items:center"><span class="ico">${I.guia}</span><span><b>Guía del club</b><br><small class="nota">Cómo funciona tu semana, capturas, la IA y qué hacer si te atoras</small></span></span>${I.flecha}</a>
</div>`;
  return app(env, email, { titulo: 'Pendientes', tab: 'hoy', nombre, cuerpo });
}

const ICONOS_PREMIO = [I.regalo, I.ojo, I.estrella, I.fuego];
const premiosHtml = () => PREMIOS.map(([t, d], i) => `<div class="premio"><span class="ico">${ICONOS_PREMIO[i] || I.estrella}</span><div><b>${esc(t)}</b><p>${esc(d)}</p></div></div>`).join('');

function sparkline(v) {
  const W = 300, H = 64, max = Math.max(1, ...v), x = i => (i * W / (v.length - 1)).toFixed(1), y = n => (H - 6 - (n / max) * (H - 14)).toFixed(1);
  const l = v.map((n, i) => `${i ? 'L' : 'M'}${x(i)} ${y(n)}`).join(' ');
  return `<svg class="spark" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" role="img" aria-label="Ventas de las últimas 8 semanas: ${v.join(', ')}"><path class="a" d="${l} L${W} ${H} L0 ${H} Z"/><path class="l" d="${l}" vector-effect="non-scaling-stroke"/></svg>`;
}

// ---------- Tu ruta ----------
async function paginaRuta(env, email, ahora) {
  const e = await estadoDe(env, email, ahora);
  const paso = (m, clave, abierta, abre, extra = '') => {
    const h = e.hechas.get(clave);
    const cls = h ? 'hecha' : abierta ? 'abierta' : 'cerrada';
    const nodo = `<span class="nodo">${h ? I.check : abierta ? I.flecha : I.candado}</span>`;
    const txt = `<span><b>${esc(m.titulo)}</b><small>${h ? `Hecha el ${esc(diaMes(Date.parse(h.hecho_at)))}` : abierta ? esc(m.ganas) : `Abre el ${esc(fecha(abre))}`}</small></span>`;
    const der = h ? chipRevision(h) : abierta ? `<span class="chip">${extra || 'Abierta'}</span>` : '';
    return abierta ? `<a class="paso ${cls}" href="${BASE}/mision/${m.id}/">${nodo}${txt}${der}</a>` : `<div class="paso ${cls}">${nodo}${txt}${der}</div>`;
  };
  const basicas = ETAPAS.map(et => {
    const ms = MISIONES.map((m, i) => [m, i]).filter(([m]) => m.etapa === et.id);
    const listas = ms.filter(([m]) => e.hechas.has(m.id)).length;
    return `<section class="etapa"><div class="etapa-c"><div><h2>${esc(et.nombre)}</h2><p>${esc(et.frase)}</p></div><span class="etapa-av"><b>${listas}/${ms.length}</b><span class="etapa-barra" role="img" aria-label="${listas} de ${ms.length}"><i style="width:${pct(listas, ms.length)}%"></i></span></span></div>
      <div class="camino">${ms.map(([m, i]) => paso(m, m.id, e.abierta(i), e.abreEn(i), m === e.sigFund ? 'Te toca' : '')).join('')}</div></section>`;
  }).join('');
  const tituloBasico = `<div class="sec-t" style="margin-top:30px"><h2>Lo básico</h2></div><p class="nota" style="margin:-6px 2px 0">Doce misiones que todo negocio necesita, una cada lunes desde que entraste.</p>`;
  const tempo = e.temporada.length || e.proximaT ? `<section class="etapa"><div class="etapa-c"><div><h2>De la temporada</h2><p>Tu misión semanal va con la época del año</p></div></div>
      <div class="camino">${e.temporada.map(t => paso(t, t.clave, true, t.abre, t === e.semanaT ? 'Esta semana' : '')).join('')}${e.proximaT ? paso(e.proximaT, null, false, e.proximaT.abre) : ''}</div></section>` : '';
  const total = MISIONES.length + e.temporada.length, hechas = e.misionesHechas;
  const cuerpo = `<div class="entra">
  <div><h1 class="pag-t">Tu <b>ruta</b></h1><p class="pag-s">Una misión semanal de menos de una hora. Cada una te deja algo que vende: no se acumulan, se abren contando desde que entraste.</p></div>
  <div class="g2 ruta-g">
    <div class="col">${tempo}${tituloBasico}${basicas}</div>
    <div class="col pega"><div class="card" style="margin-top:26px">
      <div class="card-t"><span class="ico">${I.ruta}</span>Así funciona cada misión</div>
      ${flujo(-1)}
      <p class="nota">Sin foto no hay puntos. Vorka revisa las pruebas: si una no corresponde a la misión, se queda en cero y no cuenta para el negocio del mes.</p>
      <div class="kpis"><div class="kpi"><b>${hechas}</b><span>misiones hechas</span></div><div class="kpi"><b>${pct(hechas, total)}%</b><span>de lo abierto hasta hoy</span></div></div>
      ${e.sig ? `<a class="btn ancho" style="margin-top:14px;width:100%" href="${BASE}/mision/${e.sig.id}/">Ir a mi misión ${I.flecha}</a>` : ''}
    </div></div>
  </div>
</div>`;
  return app(env, email, { titulo: 'Tu ruta', tab: 'ruta', nombre: e.perfil?.nombre, cuerpo });
}

// ---------- una misión ----------
async function paginaMision(env, email, d, url) {
  const mi = d.m;
  const g = guiaDe(mi.id);
  const perfil = await perfilDe(env, email);
  if (!d.abierta) return app(env, email, { titulo: mi.titulo, tab: 'ruta', nombre: perfil?.nombre, cuerpo: `<div class="entra">
    <a class="atras" href="${BASE}/ruta/">${I.atras}Tu ruta</a>
    <div class="mision"><span class="chip gris">${I.candado}Todavía no abre</span><h3>${esc(mi.titulo)}</h3><p>${d.abre ? `Abre el ${esc(fecha(d.abre))}. Te avisamos ese día.` : 'Todavía no abre. Te avisamos cuando abra.'}</p>${flujo(0)}</div></div>` });
  const hecha = await one(env, 'SELECT * FROM club_avance WHERE email = ? AND mision = ?', email, d.clave);
  const ok = url.searchParams.get('ok');
  const error = { foto: 'Sube una foto o captura de lo que hiciste: sin foto no se puede marcar.', texto: 'Cuéntanos un poco más de cómo quedó (mínimo 15 letras).', grande: 'La foto pesa más de 8 MB. Toma una captura de pantalla o una foto más ligera.', tipo: 'Ese archivo no es una foto. Sube una imagen (JPG o PNG).' }[url.searchParams.get('error')] || '';
  const copiable = (id, t) => `<div class="copia"><pre id="${id}">${esc(t)}</pre><button type="button" class="btn2" data-copia="${id}">${I.copiar}Copiar</button></div>`;
  const cuerpo = `<div class="entra">
  <a class="atras" href="${BASE}/ruta/">${I.atras}Tu ruta</a>
  <div><span class="chip">${esc(d.migas)}</span><h1 class="pag-t" style="margin-top:12px"><b>${esc(mi.titulo)}</b></h1><p class="pag-s">${esc(mi.ganas)}</p></div>
  ${ok ? `<p class="ok-msg" role="status" style="margin-top:16px">${I.check}${ok === 'nueva' ? `¡Misión hecha! Sumaste ${hecha?.puntos || PUNTOS_MISION} puntos${hecha?.a_tiempo ? ', con el extra por hacerla en su semana' : ''}.` : 'Guardamos tus cambios.'}</p>` : ''}
  <div class="card" style="margin-top:18px">${flujo(hecha ? 4 : 1)}</div>
  <div class="g2" style="margin-top:12px">
    <div class="col">
      ${g ? `<div class="card antes"><div class="card-t"><span class="ico">${I.reloj}</span>Antes de empezar</div>
        <p class="nota" style="margin:8px 0 10px"><b>Te toma:</b> ${esc(g.tiempo)}</p>
        <p class="nota" style="margin-bottom:6px"><b>Ten a la mano:</b></p><ul class="lista-g">${g.necesitas.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>` : ''}
      <div class="card"><div class="card-t"><span class="ico">${I.libro}</span>Paso a paso</div><p class="nota" style="margin:6px 0 4px">Palomea cada paso conforme lo haces.${g ? ' Toca «Cómo se hace» para ver el detalle.' : ''}</p>
        <div class="pasos-m">${mi.pasos.map((x, i) => `<div class="paso-g"><label class="casilla"><input type="checkbox" data-paso="${esc(`${d.clave}:${i}`)}"><span>${esc(x)}</span></label>${g?.como?.[i] ? `<details class="como"><summary>Cómo se hace</summary><p>${esc(g.como[i])}</p></details>` : ''}</div>`).join('')}</div></div>
      <div class="card"><div class="card-t"><span class="ico">${I.plantilla}</span>Plantilla para copiar</div><p class="nota" style="margin:6px 0 12px">Cambia lo que está entre corchetes por lo de tu negocio.</p>${copiable('c-plantilla', mi.plantilla)}</div>
      ${g?.ejemplo ? `<div class="card"><div class="card-t"><span class="ico">${I.ojo}</span>Así queda en un negocio real</div><p class="nota" style="margin:6px 0 12px">Ejemplo: ${esc(g.ejemplo.giro)}. Úsalo de guía, no lo copies tal cual.</p><div class="copia ejemplo"><pre>${esc(g.ejemplo.texto)}</pre></div></div>` : ''}
      <div class="card"><div class="card-t"><span class="ico">${I.ia}</span>Pídeselo a la IA</div><p class="nota" style="margin:6px 0 12px">Pégalo en ChatGPT, Gemini o Claude, cambia los corchetes y revisa lo que te da antes de usarlo. <a href="${BASE}/guia/#ia">¿Primera vez con la IA?</a></p>${copiable('c-ia', mi.ia)}</div>
      ${g?.errores?.length ? `<div class="card"><div class="card-t"><span class="ico">${I.alerta || I.revisar}</span>Errores que más vemos</div><ul class="lista-g">${g.errores.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>` : ''}
    </div>
    <div class="col">
      ${g?.listo?.length ? `<div class="card listo"><div class="card-t"><span class="ico">${I.check}</span>Ya quedó si…</div><ul class="lista-g ok">${g.listo.map(x => `<li>${esc(x)}</li>`).join('')}</ul><p class="nota" style="margin-top:8px">Si todo esto se cumple, sube tu prueba. <a href="${BASE}/guia/#captura">¿Cómo tomo una captura?</a></p></div>` : ''}
      <form class="card" id="prueba" method="post" enctype="multipart/form-data">
        <div class="card-t" style="justify-content:space-between"><span style="display:flex;gap:10px;align-items:center"><span class="ico">${I.camara}</span>Tu prueba</span>${chipRevision(hecha)}</div>
        <p class="nota" style="margin:8px 0 14px">${esc(mi.prueba)}</p>
        <label class="foto${hecha?.foto ? ' lista' : ''}"><input type="file" name="foto" accept="image/*" data-foto${hecha?.foto ? '' : ' required'}>
          <span class="vista">${hecha?.foto ? `<img alt="Tu foto de prueba" src="${BASE}/foto/?k=${encodeURIComponent(hecha.foto)}"><small>Toca para cambiarla.</small>` : `<span class="ico">${I.camara}</span><b>Sube tu foto o captura</b><small>De lo que publicaste, mandaste o acomodaste</small>`}</span></label>
        <div class="campo" style="margin-top:14px"><label for="prueba-txt">¿Cómo te fue?</label><textarea class="in" id="prueba-txt" name="prueba" rows="4" minlength="15" maxlength="1500" required placeholder="Qué hiciste y qué pasó (quién respondió, qué vendiste…)">${esc(hecha?.prueba || '')}</textarea></div>
        ${error ? `<p class="err" role="alert" style="margin-top:12px">${esc(error)}</p>` : ''}
        <button class="btn ${hecha ? '' : 'btn-ok '}ancho" type="submit" style="margin-top:14px">${hecha ? 'Guardar cambios' : `${I.check}Marcar como hecha`}</button>
        <p class="nota" style="margin-top:10px;text-align:center">${hecha ? `${hecha.puntos} puntos · ${esc(diaMes(Date.parse(hecha.hecho_at)))}` : `${PUNTOS_MISION} puntos${d.aTiempo ? ` · +${PUNTOS_A_TIEMPO} si la terminas antes del ${esc(fecha(d.hastaATiempo))}` : ''}`}</p>
      </form>
      ${/catalogo/.test(mi.id) ? tarjetaVende() : ''}
      <div class="card"><div class="card-t"><span class="ico">${I.revisar}</span>Cómo revisamos</div><p class="nota" style="margin-top:8px">Vorka mira cada prueba. Si la foto no tiene que ver con la misión, los puntos se quitan y no cuenta para la tabla ni para el negocio del mes. Solo tú y Vorka ven tu foto.</p></div>
      ${d.sig ? `<a class="card liga" style="justify-content:space-between;width:100%" href="${BASE}/mision/${d.sig.id}/">Siguiente: ${esc(d.sig.titulo)} ${I.flecha}</a>` : ''}
    </div>
  </div>
</div>`;
  return app(env, email, { titulo: mi.titulo, tab: 'ruta', nombre: perfil?.nombre, cuerpo });
}

// Vende con 50 % para miembros mientras sigan en el club (CLUB50: solo vale con el correo de un miembro vigente, migraciones 0130–0131)
export const CODIGO_VENDE = 'CLUB50';
const tarjetaVende = () => `<div class="card beneficio"><div class="card-t"><span class="ico">${I.regalo}</span>¿No tienes catálogo? Usa Vende</div>
  <p class="nota" style="margin:8px 0 12px">Vende es la app de Vorka para tener tus productos con foto y precio en una liga que mandas por WhatsApp, recibir pedidos y llevar tus piezas. Puedes empezar gratis.</p>
  <div class="beneficio-p"><b>50 %</b><span>en Vende Pro (sin límites), plan mensual, mientras sigas en el club</span></div>
  <p class="nota" style="margin:10px 0 14px">Se valida con tu cuenta: usa en Vende y al pagar el mismo correo con el que entras al club. El código ${CODIGO_VENDE} ya va puesto.</p>
  <a class="btn ancho" style="width:100%" href="/tienda/vende/?plan=vende-mensual&amp;cupon=${CODIGO_VENDE}#comprar">Ver Vende con 50 % ${I.flecha}</a></div>`;

// Perfil › tus descuentos de miembro (src/club/beneficios.js): cada botón ya trae su código; el de servicios abre WhatsApp
const tarjetaDescuentos = email => `<div class="card beneficio" id="descuentos"><div class="card-t"><span class="ico">${I.regalo}</span>Tus descuentos de miembro</div>
  <p class="nota" style="margin:8px 0 12px">Al pagar usa el mismo correo con el que entras al club: así se valida que eres miembro. El código ya va puesto.</p>
  <ul class="desc-club">${DESCUENTOS_CLUB.map(d => `<li><div class="beneficio-p"><b>${esc(d.pct)}</b><span><strong>${esc(d.titulo)}</strong>${esc(d.texto)}</span></div>
    <a class="btn2 ancho" href="${esc(d.href(email))}"${d.wa ? ' target="_blank" rel="noopener"' : ''}>${d.wa ? I.chat : ''}${esc(d.boton)}${d.codigo ? ` · ${esc(d.codigo)}` : ''} ${d.wa ? '' : I.flecha}</a></li>`).join('')}</ul></div>`;

// Foto de prueba → R2 (privada). Devuelve { key } o { error }
async function subirFoto(env, email, f, clave) {
  const foto = f?.get('foto');
  if (!foto || typeof foto === 'string' || !foto.size) return {};
  if (foto.size > MAX_FOTO) return { error: 'grande' };
  if (!/^image\/(jpeg|png|webp|heic|heif)$/.test(foto.type || '')) return { error: 'tipo' };
  const ext = { 'image/png': 'png', 'image/webp': 'webp', 'image/heic': 'heic', 'image/heif': 'heif' }[foto.type] || 'jpg';
  const key = `club/pruebas/${(await sha256(email)).slice(0, 24)}/${clave.replace(/[^a-z0-9@-]/gi, '')}-${Date.now()}.${ext}`;
  await env.PRODUCTOS.put(key, await foto.arrayBuffer(), { httpMetadata: { contentType: foto.type } });
  return { key };
}

async function marcarMision(req, env, email, d, ahora) {
  const ruta_ = `${BASE}/mision/${d.m.id}/`;
  if (!d.abierta) return redirige(ruta_);
  const f = await req.formData().catch(() => null);
  const prueba = String(f?.get('prueba') || '').trim().slice(0, 1500);
  if (prueba.length < 15) return redirige(`${ruta_}?error=texto#prueba`);
  const ya = await one(env, 'SELECT foto FROM club_avance WHERE email = ? AND mision = ?', email, d.clave);
  const { key, error } = await subirFoto(env, email, f, d.clave);
  if (error) return redirige(`${ruta_}?error=${error}#prueba`);
  if (!key && !ya?.foto) return redirige(`${ruta_}?error=foto#prueba`);
  if (ya) {   // los puntos no cambian; una foto nueva vuelve a revisión
    await run(env, `UPDATE club_avance SET prueba = ?, foto = COALESCE(?, foto), revision = CASE WHEN ? IS NULL THEN revision ELSE 0 END WHERE email = ? AND mision = ?`, prueba, key || null, key || null, email, d.clave);
    return redirige(`${ruta_}?ok=1#prueba`);
  }
  const t = d.aTiempo;
  await run(env, 'INSERT OR IGNORE INTO club_avance (email, mision, prueba, puntos, a_tiempo, hecho_at, foto) VALUES (?,?,?,?,?,?,?)',
    email, d.clave, prueba, PUNTOS_MISION + (t ? PUNTOS_A_TIEMPO : 0), t ? 1 : 0, new Date(ahora).toISOString(), key);
  return redirige(`${ruta_}?ok=nueva#prueba`);
}

async function verFoto(env, email, url) {
  const k = String(url.searchParams.get('k') || '');
  if (!/^club\/pruebas\/[0-9a-f]{24}\/[\w@.-]+$/.test(k)) return new Response('No encontrada', { status: 404 });
  if (!k.startsWith(`club/pruebas/${(await sha256(email)).slice(0, 24)}/`) && !esAdmin(env, email)) return new Response('No encontrada', { status: 404 });
  const o = await env.PRODUCTOS.get(k);
  if (!o) return new Response('No encontrada', { status: 404 });
  return new Response(o.body, { headers: { 'content-type': o.httpMetadata?.contentType || 'image/jpeg', 'cache-control': 'private, max-age=86400', 'x-content-type-options': 'nosniff' } });
}

// ---------- tus números ----------
const semanaISO = ms => new Date(lunesDe(ms) - 6 * 3600e3).toISOString().slice(0, 10);   // AAAA-MM-DD del lunes (fecha de CDMX)
const msDeSemana = s => Date.parse(`${s}T06:00:00Z`);
const numerosDe = (env, email) => all(env, 'SELECT * FROM club_numeros WHERE email = ? ORDER BY semana DESC LIMIT 60', email);

export function porMes(filas, ahora = Date.now(), n = 6) {
  const meses = Array.from({ length: n }, (_, k) => inicioMes(ahora, k - n + 1));
  const tot = meses.map(m => ({ mes: m, semanas: 0, ...Object.fromEntries(METRICAS.map(([k]) => [k, 0])) }));
  for (const f of filas) {
    const i = meses.findIndex((m, j) => { const ms = msDeSemana(f.semana); return ms >= m && ms < (meses[j + 1] || inicioMes(ahora, 1)); });
    if (i < 0) continue;
    tot[i].semanas++;
    for (const [k] of METRICAS) tot[i][k] += Number(f[k] || 0);
  }
  return tot;
}
// Cambio del promedio por semana anotada contra el mes pasado (un mes a medias no se ve como baja); null sin comparación
const cambioN = (act, ant, k) => {
  const a = act.semanas ? act[k] / act.semanas : 0, b = ant.semanas ? ant[k] / ant.semanas : 0;
  return b ? Math.round(100 * (a - b) / b) : null;
};
const cambio = (act, ant, k) => { const c = cambioN(act, ant, k); return c == null ? (act[k] ? 'Primer mes con números' : '') : `${c >= 0 ? '+' : '−'}${Math.abs(c)} % por semana contra el mes pasado`; };

async function paginaNumeros(env, email, url, ahora) {
  const [nums, perfil] = await Promise.all([numerosDe(env, email), perfilDe(env, email)]);
  const semanas = [semanaISO(ahora), semanaISO(ahora - SEM)];
  const pedida = semanas.includes(url.searchParams.get('semana')) ? url.searchParams.get('semana') : semanas[0];
  const fila = nums.find(f => f.semana === pedida) || {};
  const sumo = await one(env, 'SELECT puntos, revision FROM club_avance WHERE email = ? AND mision = ?', email, `numeros@${pedida}`);
  const meses = porMes(nums, ahora, 6), act = meses[5], ant = meses[4];
  const graficas = METRICAS.map(([k, t, d]) => {
    const max = Math.max(1, ...meses.map(m => m[k]));
    return `<div class="card graf"><h3>${esc(t)}</h3><p class="n">${fmt(act[k])} <small>en ${esc(nombreMes(act.mes))}</small></p><p class="nota">${esc(cambio(act, ant, k) || d)}</p>
      <div class="barras" role="img" aria-label="${esc(`${t} por mes: ${meses.map(m => `${nombreMes(m.mes)} ${m[k]}`).join(', ')}`)}">${meses.map(m => `<div><i style="height:${Math.max(3, Math.round(100 * m[k] / max))}%"${m === act ? ' class="hoy"' : ''}></i><span>${esc(nombreMes(m.mes).slice(0, 3))}</span></div>`).join('')}</div></div>`;
  }).join('');
  // El mes en una frase: lo primero que entiende cualquiera
  const frase = act.semanas ? `En ${esc(nombreMes(act.mes))} llevas <b>${fmt(act.mensajes)}</b> ${act.mensajes === 1 ? 'persona nueva' : 'personas nuevas'} que te escribieron y <b>${fmt(act.ventas)}</b> ${act.ventas === 1 ? 'venta' : 'ventas'}${(() => { const c = cambioN(act, ant, 'ventas'); return c == null ? '.' : c >= 0 ? `: <b class="sube">${c} % más</b> por semana que el mes pasado.` : `: <b class="baja">${Math.abs(c)} % menos</b> por semana que el mes pasado.`; })()}`
    : 'Todavía no anotas ningún número. Empieza con esta semana: es un minuto.';
  const msj = { puntos: `Guardamos tus números y sumaste ${PUNTOS_NUMEROS} puntos.`, guardado: 'Guardamos tus números.', sinfoto: `Guardamos tus números. Para sumar los ${PUNTOS_NUMEROS} puntos, sube una foto de prueba.`, ceros: 'Guardamos tus números. Una semana en ceros no suma puntos.' }[url.searchParams.get('ok')];
  const err = { grande: 'La foto pesa más de 8 MB. Toma una captura más ligera.', tipo: 'Ese archivo no es una foto.' }[url.searchParams.get('error')];
  const lun = msDeSemana(pedida);
  const cuerpo = `<div class="entra">
  <div><h1 class="pag-t">Tus <b>números</b></h1><p class="pag-s">Cuatro preguntas cada semana. Así sabes si tu negocio está creciendo y qué misión te funcionó.</p></div>
  ${msj ? `<p class="ok-msg" role="status" style="margin-top:16px">${I.check}${esc(msj)}</p>` : ''}
  <div class="card" style="margin-top:18px">
    <ol class="flujo"><li class="hecho"><i>${I.numeros}</i>Contestas 4 preguntas</li><li class="hecho"><i>${I.camara}</i>Subes una foto</li><li class="hecho"><i>${I.estrella}</i>Sumas ${PUNTOS_NUMEROS} puntos</li><li class="ahora"><i>${I.ojo}</i>Ves si creces</li></ol>
    <p class="frase">${frase}</p>
  </div>
  <div class="g2" style="margin-top:12px">
    <form class="card" id="anotar" method="post" enctype="multipart/form-data">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap">
        <nav class="seg" aria-label="Semana">${semanas.map((x, i) => `<a href="?semana=${x}#anotar"${x === pedida ? ' aria-current="true"' : ''}>${i ? 'La pasada' : 'Esta semana'}</a>`).join('')}</nav>
        ${sumo ? chipRevision(sumo) : `<span class="chip gris">+${PUNTOS_NUMEROS} con foto</span>`}
      </div>
      <p class="nota" style="margin:12px 2px 14px">Del lunes ${esc(diaMes(lun))} al domingo ${esc(diaMes(lun + 6 * 864e5))}</p><input type="hidden" name="semana" value="${pedida}">
      <ol class="preguntas">${METRICAS.map(([k]) => `<li class="pregunta"><div class="pregunta-t"><i aria-hidden="true"></i><div><label for="n-${k}">${esc(PREGUNTAS[k][0])}</label><small>${esc(PREGUNTAS[k][1])}</small></div></div>
        <div class="mm grande"><button type="button" data-mm="n-${k}" data-menos aria-label="Uno menos">${I.menos}</button><input class="in" id="n-${k}" name="${k}" type="number" inputmode="numeric" min="0" max="100000" value="${fila[k] ?? 0}"><button type="button" data-mm="n-${k}" aria-label="Uno más">${I.mas}</button></div></li>`).join('')}
        <li class="pregunta"><div class="pregunta-t"><i aria-hidden="true"></i><div><span class="lab">Sube una foto que lo compruebe</span><small>Una captura de tus chats, tu libreta de ventas o tus reseñas. Solo tú y Vorka la ven.</small></div></div>
          <label class="foto${fila.foto ? ' lista' : ''}" style="margin-top:12px"><input type="file" name="foto" accept="image/*" data-foto>
            <span class="vista">${fila.foto ? `<img alt="Tu foto de prueba" src="${BASE}/foto/?k=${encodeURIComponent(fila.foto)}"><small>Toca para cambiarla.</small>` : `<span class="ico">${I.camara}</span><b>Toca para subir tu foto</b><small>Sin foto se guardan, pero no suman puntos</small>`}</span></label></li>
      </ol>
      ${err ? `<p class="err" role="alert" style="margin-top:12px">${esc(err)}</p>` : ''}
      <button class="btn ancho" type="submit" style="margin-top:16px">${I.check}Guardar mis números</button>
    </form>
    <div class="col">
      <div class="sec-t" style="margin-top:4px"><h2>Cómo vas, mes por mes</h2></div>
      <div class="grafs">${graficas}</div>
      <p class="nota">Solo tú ves tus números. Entre más exactos, más te dicen.</p>
    </div>
  </div>
</div>`;
  return app(env, email, { titulo: 'Tus números', tab: 'numeros', nombre: perfil?.nombre, cuerpo });
}

async function guardarNumeros(req, env, email, ahora) {
  const f = await req.formData().catch(() => null);
  const semanas = [semanaISO(ahora), semanaISO(ahora - SEM)];
  const semana = semanas.includes(f?.get('semana')) ? f.get('semana') : semanas[0];
  const v = Object.fromEntries(METRICAS.map(([k]) => [k, Math.max(0, Math.min(100000, Math.floor(Number(f?.get(k)) || 0)))]));
  const { key, error } = await subirFoto(env, email, f, `numeros@${semana}`);
  if (error) return redirige(`${BASE}/numeros/?semana=${semana}&error=${error}#anotar`);
  await run(env, `INSERT INTO club_numeros (email, semana, mensajes, ventas, regresaron, resenas, actualizado_at, foto) VALUES (?,?,?,?,?,?,?,?)
    ON CONFLICT(email, semana) DO UPDATE SET mensajes = excluded.mensajes, ventas = excluded.ventas, regresaron = excluded.regresaron, resenas = excluded.resenas,
      actualizado_at = excluded.actualizado_at, foto = COALESCE(excluded.foto, club_numeros.foto)`,
    email, semana, v.mensajes, v.ventas, v.regresaron, v.resenas, new Date(ahora).toISOString(), key || null);
  const foto = key || (await one(env, 'SELECT foto FROM club_numeros WHERE email = ? AND semana = ?', email, semana))?.foto;
  const resumen = `${v.mensajes} mensajes · ${v.ventas} ventas · ${v.regresaron} regresaron · ${v.resenas} reseñas`;
  const clave = `numeros@${semana}`;
  const total = METRICAS.reduce((s, [k]) => s + v[k], 0);
  const ya = await one(env, 'SELECT 1 FROM club_avance WHERE email = ? AND mision = ?', email, clave);
  if (ya) {
    await run(env, `UPDATE club_avance SET prueba = ?, foto = COALESCE(?, foto), revision = CASE WHEN ? IS NULL THEN revision ELSE 0 END WHERE email = ? AND mision = ?`, resumen, key || null, key || null, email, clave);
    return redirige(`${BASE}/numeros/?semana=${semana}&ok=guardado`);
  }
  if (!total) return redirige(`${BASE}/numeros/?semana=${semana}&ok=ceros`);
  if (!foto) return redirige(`${BASE}/numeros/?semana=${semana}&ok=sinfoto#anotar`);
  await run(env, 'INSERT OR IGNORE INTO club_avance (email, mision, prueba, puntos, a_tiempo, hecho_at, foto) VALUES (?,?,?,?,0,?,?)',
    email, clave, resumen, PUNTOS_NUMEROS, new Date(ahora).toISOString(), foto);
  return redirige(`${BASE}/numeros/?semana=${semana}&ok=puntos`);
}

// ---------- tabla ----------
const filaLista = (t, i, email) => `<li${t.email === email ? ' class="yo"' : ''}><span class="pos">${i + 1}</span><span class="av">${esc(iniciales(t.nombre))}</span><span><b>${esc(t.nombre)}</b><small>${esc(t.negocio || '')}</small></span><strong>${fmt(t.puntos)}</strong></li>`;

async function paginaTabla(env, email, url, ahora) {
  const mes = url.searchParams.get('ver') === 'mes';
  const [tabla, ganadores, perfil] = await Promise.all([mes ? tablaMes(env, ahora, 0, 20) : tablaEntre(env, lunesDe(ahora), lunesDe(ahora) + SEM, 20), tablaMes(env, ahora, -1, 3), perfilDe(env, email)]);
  const [desde, hasta] = mes ? [inicioMes(ahora), inicioMes(ahora, 1)] : [lunesDe(ahora), lunesDe(ahora) + SEM];
  const mios = (await one(env, 'SELECT COALESCE(SUM(puntos), 0) n FROM club_avance WHERE email = ? AND hecho_at >= ? AND hecho_at < ?', email, new Date(desde).toISOString(), new Date(hasta).toISOString())).n;
  const top = tabla.slice(0, 3), resto = tabla.slice(3);
  const podio = top.length ? `<div class="podio">${[1, 0, 2].map(i => top[i] ? `<div class="p${i + 1}"><span class="av">${esc(iniciales(top[i].nombre))}</span><b>${esc(top[i].nombre)}</b><small>${esc(top[i].negocio || '')}</small><span class="base">${fmt(top[i].puntos)}</span></div>` : '<div></div>').join('')}</div>` : '';
  const yoDentro = tabla.some(t => t.email === email);
  const mis1 = (await primerosLugares(env, ahora)).get(email) || 0;
  const cuerpo = `<div class="entra">
  <div><h1 class="pag-t">La <b>tabla</b></h1><p class="pag-s">${mes ? `Se cierra el último día de ${esc(nombreMes(desde))}. El primer lugar elige su premio.` : 'Se reinicia cada lunes. Cualquiera puede ganar la semana.'}</p></div>
  <nav class="seg" aria-label="Periodo" style="margin-top:16px"><a href="?ver=semana"${mes ? '' : ' aria-current="true"'}>Esta semana</a><a href="?ver=mes"${mes ? ' aria-current="true"' : ''}>${esc(nombreMes(inicioMes(ahora)).replace(/^./, c => c.toUpperCase()))}</a></nav>
  <div class="g2" style="margin-top:16px">
    <div class="card">
      ${tabla.length ? `${podio}${resto.length ? `<ol class="lista" start="4" style="margin-top:14px">${resto.map((t, i) => filaLista(t, i + 3, email)).join('')}</ol>` : ''}` : '<p class="nota">Todavía nadie suma puntos. La primera misión que hagas te pone hasta arriba.</p>'}
      ${!yoDentro ? `<ol class="lista" style="margin-top:12px"><li class="yo"><span class="pos">·</span><span class="av">${esc(iniciales(perfil?.nombre || 'Tú'))}</span><span><b>Tú</b><small>${perfil?.en_tabla === 0 ? 'Elegiste no salir en la tabla' : !perfil?.nombre ? 'Pon tu nombre en tu perfil para salir' : 'Haz tu misión para subir'}</small></span><strong>${fmt(mios)}</strong></li></ol>` : ''}
    </div>
    <div class="col">
      <div class="card"><div class="card-t"><span class="ico">${I.tabla}</span>Cómo se gana el negocio del mes</div>
        <ol class="flujo" style="margin-bottom:6px"><li class="hecho"><i>${I.estrella}</i>Sumas puntos</li><li class="hecho"><i>${I.camara}</i>Con tu foto</li><li class="hecho"><i>${I.revisar}</i>Vorka revisa</li><li class="ahora"><i>${I.regalo}</i>Eliges premio</li></ol>
        <p class="nota">Solo cuentan las pruebas revisadas. El primer lugar del mes elige: una revisión en vivo de su negocio en la clase del mes o un mes gratis de Vuelve.</p></div>
      <div class="card"><div class="card-t"><span class="ico">${I.libro}</span>Tu negocio en la revista</div>
        <p class="nota" style="margin:8px 0 12px">Con tres meses en primer lugar, seguidos o no, publicamos una nota sobre tu negocio en la revista de Vorka.</p>
        <div class="revista" role="img" aria-label="${Math.min(3, mis1)} de 3 meses en primer lugar">${[0, 1, 2].map(i => `<i class="${i < mis1 ? 'si' : ''}">${I.estrella}</i>`).join('')}<span>${mis1 >= 3 ? '¡Ya ganaste tu nota! Te escribimos para hacerla.' : `Llevas ${mis1} de 3`}</span></div></div>
      ${ganadores.length ? `<div class="card"><div class="card-t"><span class="ico">${I.regalo}</span>Ganaron ${esc(nombreMes(inicioMes(ahora, -1)))}</div><ol class="lista" style="margin-top:8px">${ganadores.map((g, i) => filaLista(g, i, email)).join('')}</ol></div>` : ''}
    </div>
  </div>
  <div class="sec-t"><h2>¿Para qué sirven tus puntos?</h2></div>
  <div class="premios">${premiosHtml()}</div>
</div>`;
  return app(env, email, { titulo: 'La tabla', tab: 'tabla', nombre: perfil?.nombre, cuerpo });
}

// Cuántos meses cerrados ganó cada quien (primer lugar de la tabla del mes; empate: quien llegó primero)
export async function primerosLugares(env, ahora = Date.now()) {
  const filas = await all(env, `SELECT a.email, a.puntos, a.hecho_at FROM club_avance a JOIN club_perfiles p ON p.email = a.email
    WHERE a.puntos > 0 AND a.hecho_at < ? AND p.en_tabla = 1 AND COALESCE(p.nombre, '') <> ''`, new Date(inicioMes(ahora)).toISOString());
  const meses = new Map();
  for (const f of filas) {
    const m = inicioMes(Date.parse(f.hecho_at));
    if (!meses.has(m)) meses.set(m, new Map());
    const x = meses.get(m).get(f.email) || { p: 0, primero: f.hecho_at };
    x.p += f.puntos; if (f.hecho_at < x.primero) x.primero = f.hecho_at;
    meses.get(m).set(f.email, x);
  }
  const ganados = new Map();
  for (const tabla of meses.values()) {
    const [g] = [...tabla.entries()].sort((a, b) => b[1].p - a[1].p || (a[1].primero < b[1].primero ? -1 : 1));
    if (g) ganados.set(g[0], (ganados.get(g[0]) || 0) + 1);
  }
  return ganados;
}

// ---------- perfil ----------
async function paginaPerfil(env, email, url) {
  const { perfil } = await perfilConInicio(env, email);
  const tel = perfil?.telefono;
  const okP = url.searchParams.get('ok'), ok = okP === '1', recien = okP === 'grupo', errTel = url.searchParams.get('error') === 'tel';
  const linkGrupo = esc(grupoClub(env)), esWA = /^https:\/\/chat\.whatsapp\.com\//.test(env?.CLUB_GRUPO_WA || '');
  // Con WhatsApp registrado y sin estar en el grupo: el acceso va hasta arriba, para que se note (más si lo acaba de guardar)
  const avisoGrupo = tel && !perfil.en_grupo ? `<div class="grupo-ya${recien ? ' recien' : ''}" id="entra-grupo" role="${recien ? 'status' : 'region'}" aria-label="Entrar al grupo del club">
    <span class="ico">${I.chat}</span>
    <div><b>${recien ? `¡Listo${perfil?.nombre ? `, ${esc(perfil.nombre)}` : ''}! Ya puedes entrar al grupo del club` : 'Entra al grupo del club'}</b>
    <p>${esWA ? 'Toca el botón, se abre WhatsApp y le das «Unirme al grupo».' : 'Toca el botón y te mandamos la liga del grupo por WhatsApp.'} Ahí avisamos las misiones, las clases en vivo y resolvemos dudas. Si no puedes entrar, te agregamos con el ${esc(telBonito(tel))} en menos de 24 horas.</p></div>
    <a class="btn btn-wa" href="${linkGrupo}" target="_blank" rel="noopener">${I.chat}Entrar al grupo de WhatsApp</a></div>` : '';
  const cuerpo = `<div class="entra">
  <div style="display:flex;gap:16px;align-items:center"><span class="cab-av" style="width:64px;height:64px;font-size:24px">${esc(iniciales(perfil?.nombre || email))}</span>
    <div><h1 class="pag-t">${perfil?.nombre ? `<b>${esc(perfil.nombre)}</b>` : 'Tu <b>perfil</b>'}</h1><p class="pag-s" style="margin-top:2px">${esc(perfil?.negocio || correoOculto(email))}</p></div></div>
  ${ok ? `<p class="ok-msg" role="status" style="margin-top:16px">${I.check}Listo, guardamos tu perfil.</p>` : ''}
  ${avisoGrupo}
  ${!tel ? `<p class="paso-tel" style="margin-top:16px">${I.chat}<span><b>Falta un paso:</b> registra tu WhatsApp abajo para entrar al grupo del club.</span></p>` : ''}
  <div class="g2" style="margin-top:18px">
    <form class="card" id="datos" method="post">
      <div class="card-t"><span class="ico">${I.perfil}</span>Tus datos</div>
      <div style="margin-top:16px">
        <div class="campo"><label for="nombre">Tu nombre</label><input class="in" id="nombre" name="nombre" maxlength="40" required value="${esc(perfil?.nombre || '')}" autocomplete="given-name" placeholder="Como te dicen"></div>
        <div class="campo"><label for="negocio">Tu negocio</label><input class="in" id="negocio" name="negocio" maxlength="60" value="${esc(perfil?.negocio || '')}" autocomplete="organization" placeholder="Nombre de tu negocio"></div>
        <div class="campo"><label for="giro">¿A qué se dedica?</label><input class="in" id="giro" name="giro" maxlength="60" value="${esc(perfil?.giro || '')}" placeholder="Uñas, pasteles, ropa…"></div>
        <div class="campo" id="whatsapp"><label for="telefono">Tu WhatsApp</label><span class="ayuda">Con este número te agregamos al grupo del club. No lo mostramos a nadie.</span>
          <div class="tel"><select name="pais" aria-label="País de tu WhatsApp">${PAISES_TEL.map(([c, t]) => `<option value="${c}"${paisDe(tel) === c ? ' selected' : ''}>${c === 'otro' ? t : `${t} +${c}`}</option>`).join('')}</select><input id="telefono" name="telefono" type="tel" inputmode="tel" autocomplete="tel-national" required maxlength="20" value="${esc(nacional(tel).replace(/^(\d{3})(\d{3})(\d{4})$/, '$1 $2 $3'))}" placeholder="461 123 4567"></div>
          <span class="ayuda" style="margin-top:6px">Elige tu país y escribe tu número. En «Otro país», escribe la clave y el número.</span>
          ${errTel ? '<p class="err" role="alert">Revisa tu WhatsApp: en México son 10 dígitos; en Estados Unidos y Canadá, 10 dígitos sin el 1.</p>' : ''}</div>
        <label class="interruptor" style="margin-top:16px"><span><b>Salir en la tabla</b><small>Con tu nombre y tu negocio</small></span><input type="checkbox" name="en_tabla" value="1"${perfil && !perfil.en_tabla ? '' : ' checked'}></label>
        <button class="btn ancho" type="submit" style="margin-top:18px">Guardar</button>
      </div>
    </form>
    <div class="col">
      <div class="card" id="grupo"><div class="card-t"><span class="ico">${I.chat}</span>El grupo del club</div>
        ${tel ? `<p class="nota" style="margin:8px 0 14px">${perfil.en_grupo ? 'Ya estás en el grupo. Ahí avisamos las misiones y las clases en vivo.' : `Tu número: ${esc(telBonito(tel))}. Si no puedes entrar con el botón, te agregamos en menos de 24 horas.`}</p><a class="btn2 ancho" href="${linkGrupo}" target="_blank" rel="noopener">${I.chat}Abrir el grupo</a>`
          : '<p class="nota" style="margin-top:8px">Registra tu WhatsApp en tus datos y aquí aparece tu acceso al grupo, donde avisamos las misiones y las clases en vivo.</p>'}</div>
      <div class="card"><div class="card-t"><span class="ico">${I.campana}</span>Avisos y app</div>
        <div data-avisos-caja style="margin-top:14px"><label class="interruptor"><span><b>Avisos en este celular</b><small data-avisos-texto>Te avisamos cuando abra tu misión semanal.</small></span><input type="checkbox" data-avisos></label></div>
        <div data-instalar-caja style="margin-top:10px"><div class="config"><span class="ico">${I.instalar}</span><div><b>Tenla como app</b><span data-ios hidden>En Safari toca Compartir y luego "Agregar a inicio".</span><span>Con su ícono en tu pantalla de inicio.</span></div><button class="btn2" type="button" data-instalar>Instalar</button></div></div></div>
      ${tarjetaDescuentos(email)}
      <div class="card"><div class="card-t"><span class="ico">${I.tarjeta}</span>Tu suscripción</div><p class="nota" style="margin:8px 0 14px">Tu tarjeta, tus cobros o cancelar.</p>
        <div style="display:flex;gap:10px;flex-wrap:wrap"><a class="btn2" href="${BASE}/guia/">${I.guia}Guía del club</a><a class="btn2" href="/tienda/suscripcion">Ver mi suscripción</a><a class="btn2" href="${BASE}/salir/">${I.salir}Salir</a></div></div>
    </div>
  </div>
</div>`;
  return app(env, email, { titulo: 'Tu perfil', tab: 'perfil', nombre: perfil?.nombre, cuerpo });
}

async function guardarPerfil(req, env, email) {
  const f = await req.formData().catch(() => null);
  const nombre = limpio(f?.get('nombre'), 40), negocio = limpio(f?.get('negocio'), 60), giro = limpio(f?.get('giro'), 60), enTabla = f?.get('en_tabla') ? 1 : 0;
  const tel = telefonoDe(String(f?.get('pais') || '52'), f?.get('telefono'));
  await run(env, `INSERT INTO club_perfiles (email, nombre, negocio, giro, en_tabla) VALUES (?,?,?,?,?)
    ON CONFLICT(email) DO UPDATE SET nombre = excluded.nombre, negocio = excluded.negocio, giro = excluded.giro, en_tabla = excluded.en_tabla`, email, nombre, negocio, giro, enTabla);
  if (!tel) return redirige(`${BASE}/perfil/?error=tel#whatsapp`);
  const antes = await one(env, 'SELECT telefono, en_grupo FROM club_perfiles WHERE email = ?', email);
  await run(env, 'UPDATE club_perfiles SET telefono = ?, en_grupo = CASE WHEN telefono = ? THEN en_grupo ELSE 0 END WHERE email = ?', tel, tel, email);
  // Número nuevo: regresa al acceso del grupo, hasta arriba y bien visible
  return redirige(antes?.telefono !== tel ? `${BASE}/perfil/?ok=grupo#entra-grupo` : `${BASE}/perfil/?ok=1`);
}

// ---------- revisar (solo Vorka) ----------
const nombreClave = c => {
  if (c.startsWith('numeros@')) return `Números de la semana del ${diaMes(msDeSemana(c.slice(8)))}`;
  const id = c.split('@')[0];
  return (misionPorId(id) || temporadaPorId(id))?.titulo || c;
};
async function paginaRevisar(env, email, url) {
  const ver = url.searchParams.get('ver') === 'miembros' ? 'miembros' : 'pruebas';
  let cuerpoV;
  if (ver === 'pruebas') {
    const filas = await all(env, `SELECT a.*, p.nombre, p.negocio FROM club_avance a LEFT JOIN club_perfiles p ON p.email = a.email
      ORDER BY (a.revision = 0) DESC, a.hecho_at DESC LIMIT 80`);
    // Números que brincan: más de 3 veces su mejor semana anterior (y más de 20) se marcan para revisar
    const nums = await all(env, `SELECT email, semana, mensajes + ventas + regresaron + resenas t FROM club_numeros`);
    const brinco = new Set(nums.filter(n => { const antes = nums.filter(x => x.email === n.email && x.semana < n.semana).map(x => x.t); return antes.length && n.t > 20 && n.t > 3 * Math.max(...antes); }).map(n => `${n.email}|numeros@${n.semana}`));
    const pend = filas.filter(f => f.revision === 0).length;
    cuerpoV = `<p class="nota" style="margin:12px 0">${pend} por revisar. "No corresponde" deja la prueba en 0 puntos (no cuenta para la tabla ni el negocio del mes).</p><div class="rev">${filas.map(f => `<div class="rev-f">
      ${f.foto ? `<a href="${BASE}/foto/?k=${encodeURIComponent(f.foto)}" target="_blank" rel="noopener"><img alt="Prueba" loading="lazy" src="${BASE}/foto/?k=${encodeURIComponent(f.foto)}"></a>` : '<span class="rev-sin">Sin foto</span>'}
      <div><b>${esc(f.nombre || f.email)}</b>${f.negocio ? ` <span class="gris">· ${esc(f.negocio)}</span>` : ''}<br><small class="gris">${esc(nombreClave(f.mision))} · ${esc(diaMes(Date.parse(f.hecho_at)))} · ${f.puntos} pts</small>
        ${brinco.has(`${f.email}|${f.mision}`) ? '<br><small class="marca-alerta">Subió mucho contra sus semanas anteriores</small>' : ''}
        <p class="nota" style="margin-top:6px">${esc(f.prueba || '')}</p>
        <div class="acc">${f.revision === 1 ? `<span class="chip ok">${I.check}Revisada</span>` : f.revision === -1 ? '<span class="chip mal">No corresponde</span>' : ''}
          <form method="post"><input type="hidden" name="email" value="${esc(f.email)}"><input type="hidden" name="mision" value="${esc(f.mision)}">
            ${f.revision !== 1 ? `<button class="btn2" name="accion" value="bien">${I.check}Está bien</button>` : ''}${f.revision !== -1 ? '<button class="btn2" name="accion" value="no">No corresponde</button>' : ''}</form></div></div></div>`).join('') || '<p class="nota">Todavía no hay pruebas.</p>'}</div>`;
  } else {
    const ms = await all(env, 'SELECT email, nombre, negocio, giro, telefono, en_grupo, creado_at FROM club_perfiles ORDER BY (telefono IS NOT NULL AND en_grupo = 0) DESC, creado_at DESC LIMIT 300');
    const ganados = await primerosLugares(env);
    cuerpoV = `<p class="nota" style="margin:12px 0">${ms.filter(m => m.telefono && !m.en_grupo).length} por agregar al grupo.</p><ol class="lista">${ms.map(m => `<li><span class="pos">${m.en_grupo ? `<span style="color:var(--ok)">${I.check}</span>` : ''}</span><span class="av">${esc(iniciales(m.nombre || m.email))}</span>
      <span><b>${esc(m.nombre || correoOculto(m.email))}</b><small>${esc([m.negocio, m.giro].filter(Boolean).join(' · ') || 'Sin perfil')}${m.telefono ? ` · <a class="liga" href="https://wa.me/${esc(telIntl(m.telefono))}" target="_blank" rel="noopener">${esc(telBonito(m.telefono))}</a>` : ' · sin WhatsApp'}${ganados.get(m.email) ? ` · <span class="marca-alerta">1.er lugar ${ganados.get(m.email)} ${ganados.get(m.email) === 1 ? 'mes' : 'meses'}${ganados.get(m.email) >= 3 ? ': le toca su nota en la revista' : ''}</span>` : ''}</small></span>
      ${m.telefono ? `<form method="post"><input type="hidden" name="email" value="${esc(m.email)}"><button class="btn2" style="min-height:36px;font-size:13.5px" name="accion" value="${m.en_grupo ? 'fuera' : 'grupo'}">${m.en_grupo ? 'Quitar' : 'Ya lo agregué'}</button></form>` : '<span></span>'}</li>`).join('')}</ol>`;
  }
  const cuerpo = `<div class="entra"><div><h1 class="pag-t"><b>Revisar</b></h1><p class="pag-s">Solo lo ve Vorka.</p></div>
    <nav class="seg" style="margin-top:16px"><a href="?ver=pruebas"${ver === 'pruebas' ? ' aria-current="true"' : ''}>Pruebas</a><a href="?ver=miembros"${ver === 'miembros' ? ' aria-current="true"' : ''}>Miembros</a></nav>
    <div class="card" style="margin-top:16px">${cuerpoV}</div></div>`;
  return app(env, email, { titulo: 'Revisar', tab: 'revisar', cuerpo });
}

async function guardarRevision(req, env) {
  const f = await req.formData().catch(() => null);
  const email = String(f?.get('email') || ''), mision = String(f?.get('mision') || ''), accion = f?.get('accion');
  if (accion === 'grupo' || accion === 'fuera') {
    await run(env, 'UPDATE club_perfiles SET en_grupo = ? WHERE email = ?', accion === 'grupo' ? 1 : 0, email);
    return redirige(`${BASE}/revisar/?ver=miembros`);
  }
  const a = await one(env, 'SELECT * FROM club_avance WHERE email = ? AND mision = ?', email, mision);
  if (a && accion === 'bien') {
    const pts = mision.startsWith('numeros@') ? PUNTOS_NUMEROS : PUNTOS_MISION + (a.a_tiempo ? PUNTOS_A_TIEMPO : 0);
    await run(env, 'UPDATE club_avance SET revision = 1, puntos = ? WHERE email = ? AND mision = ?', pts, email, mision);
  }
  if (a && accion === 'no') await run(env, 'UPDATE club_avance SET revision = -1, puntos = 0 WHERE email = ? AND mision = ?', email, mision);
  return redirige(`${BASE}/revisar/?ver=pruebas`);
}

// ---------- avisos al celular ----------
async function push(req, env, email, metodo) {
  const b = await req.json().catch(() => ({}));
  const e = String(b.endpoint || '');
  if (metodo === 'DELETE') { await run(env, 'DELETE FROM club_push WHERE endpoint = ? AND email = ?', e, email); return json({ ok: true }); }
  const k = b.keys || {};
  if (!/^https:\/\/[^\s]{8,800}$/.test(e) || !/^[\w-]{20,200}$/.test(k.p256dh || '') || !/^[\w-]{8,100}$/.test(k.auth || '')) return json({ error: 'Suscripción inválida' }, 400);
  await run(env, `INSERT INTO club_push (email, endpoint, p256dh, auth) VALUES (?,?,?,?)
    ON CONFLICT(endpoint) DO UPDATE SET email = excluded.email, p256dh = excluded.p256dh, auth = excluded.auth`, email, e, k.p256dh, k.auth);
  await run(env, 'DELETE FROM club_push WHERE email = ? AND id NOT IN (SELECT id FROM club_push WHERE email = ? ORDER BY id DESC LIMIT ?)', email, email, MAX_PUSH);
  const sub = await one(env, 'SELECT * FROM club_push WHERE endpoint = ?', e);
  const ok = await mandarA(env, await llavesPush(env), sub, { titulo: 'Listo, avisos activados', cuerpo: 'Te avisamos aquí cuando abra tu misión semanal.', url: `${BASE}/hoy/`, tag: 'prueba' });
  return json({ ok: true, prueba: ok });
}

async function mandarA(env, v, sub, datos) {
  try {
    const r = await mandarPush(v, sub, datos, { ttl: 6 * 3600 });
    if (r.status === 404 || r.status === 410) await run(env, 'DELETE FROM club_push WHERE id = ?', sub.id);
    else await run(env, `UPDATE club_push SET ${r.ok ? 'ultimo_ok' : 'ultimo_error'} = ? WHERE id = ?`, new Date().toISOString(), sub.id);
    return r.ok;
  } catch (e) { console.error('club: push', e?.message); return false; }
}

// Corre cada hora (cron :17). Hora del centro de México: lunes 9 → abrió tu misión; sábado 10 → te quedan 2 días para el extra;
// domingo 18 → anota tus números. Una vez por persona y aviso (club_avisos).
export async function avisosClub(env, ahora = Date.now()) {
  const mx = new Date(ahora - 6 * 3600e3), dia = mx.getUTCDay(), hora = mx.getUTCHours();
  const tipo = dia === 1 && hora === 9 ? 'lunes' : dia === 6 && hora === 10 ? 'sabado' : dia === 0 && hora === 18 ? 'domingo' : null;
  if (!tipo) return { revisados: 0 };
  const correos = (await all(env, 'SELECT DISTINCT email FROM club_push')).map(r => r.email);
  let enviados = 0;
  const v = correos.length ? await llavesPush(env) : null;
  for (const email of correos) {
    const clave = `${tipo}:${semanaISO(ahora)}`;
    if (await one(env, 'SELECT 1 FROM club_avisos WHERE email = ? AND clave = ?', email, clave)) continue;
    if (!(await tieneClub(env, email))) continue;
    const e = await estadoDe(env, email, ahora);
    let d = null;
    if (tipo === 'lunes' && e.sig && e.esDeLaSemana) d = { titulo: 'Ya abrió tu misión semanal', cuerpo: `${e.sig.titulo}: ${e.sig.ganas}`, url: `${BASE}/mision/${e.sig.id}/` };
    if (tipo === 'sabado' && e.sig && e.esDeLaSemana) d = { titulo: 'Te quedan 2 días para el extra', cuerpo: `Termina "${e.sig.titulo}" antes del lunes y suma ${PUNTOS_MISION + PUNTOS_A_TIEMPO} puntos.`, url: `${BASE}/mision/${e.sig.id}/` };
    if (tipo === 'domingo' && !e.hechas.has(`numeros@${semanaISO(ahora)}`)) d = { titulo: 'Anota tus números de la semana', cuerpo: `Un minuto: mensajes, ventas y reseñas. Con tu foto sumas ${PUNTOS_NUMEROS} puntos.`, url: `${BASE}/numeros/` };
    if (!d) continue;
    await run(env, 'INSERT OR IGNORE INTO club_avisos (email, clave) VALUES (?,?)', email, clave);
    for (const sub of await all(env, 'SELECT * FROM club_push WHERE email = ?', email)) if (await mandarA(env, v, sub, { ...d, tag: tipo })) enviados++;
  }
  return { revisados: correos.length, enviados };
}

// ---------- el documento de cada pestaña ----------
async function app(env, email, o) {
  const vapid = (await llavesPush(env).catch(() => null))?.pub || '';
  return documento({ ...o, admin: esAdmin(env, email), vapid });
}
