// Club Negocio Lleno: espacio de miembros (noindex) en vorka.mx/learn/club/…
//   /learn/club/entrar/        correo → código de 6 dígitos (tabla simulador_codigos, app 'club') → cookie vk_club (30 días)
//   /learn/club/ruta/          tu avance: nivel, puntos, racha, siguiente misión, las 4 etapas, tabla de la semana y tu perfil
//   /learn/club/mision/<id>/   la misión: qué ganas, pasos, plantilla e instrucción para la IA (con botón de copiar) y la prueba
//   /learn/club/numeros/       "Tus números": anotar la semana (mensajes, ventas, clientes que regresaron, reseñas) y verlos mes contra mes
//   /learn/club/perfil/        (POST) nombre, negocio, giro y si sales en la tabla
//   /learn/club/salir/         cierra la sesión
// Acceso: suscripción vigente a la app 'club' (Stripe o cortesía de Vorka OS), revisada en cada visita. Sin JavaScript todo
// funciona (formularios normales); el script solo copia plantillas y llena el código.
import { one, all, run, iguales, sha256, correoOculto } from '../util.js';
import { hashToken } from '../entrega.js';
import { pagina, esc } from '../paginas.js';
import { dentroDelLimite } from '../modelo.js';
import { enviar, marco, P } from '../correo.js';
import { FLECHA, CHECK } from '../marco.generado.js';
import { suscripcionApp } from '../suscripciones.js';
import { grupoClub, PREMIOS } from '../club.js';
import { ETAPAS, MISIONES, ABRE, misionPorId, indiceDe, abreEn as abreEnBase, abierta as abiertaBase, aTiempo as aTiempoBase, inicioRuta, PUNTOS_MISION, PUNTOS_A_TIEMPO, nivelDe } from './misiones.js';
import { TEMPORADA_INICIO, temporadaPorId, temporadaAbiertas, siguienteTemporada, abreTemporada, cicloDe, temporadaATiempo } from './temporada.js';

export const PUNTOS_NUMEROS = 20;
const METRICAS = [['mensajes', 'Mensajes nuevos', 'Personas que te escribieron por primera vez'], ['ventas', 'Ventas', 'Cuántas ventas cerraste'], ['regresaron', 'Regresaron', 'Clientes que ya te habían comprado'], ['resenas', 'Reseñas', 'Reseñas nuevas en Google']];

const APP = 'club', COOKIE = 'vk_club', DIAS = 30, CODIGO_MIN = 15, CODIGO_INTENTOS = 5;
const BASE = '/learn/club';
const codigo6 = () => { const b = new Uint32Array(1); do crypto.getRandomValues(b); while (b[0] >= 4294000000); return String(b[0] % 1e6).padStart(6, '0'); };
const b64 = s => btoa(unescape(encodeURIComponent(s))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const deB64 = s => { try { return decodeURIComponent(escape(atob(s.replace(/-/g, '+').replace(/_/g, '/')))); } catch { return ''; } };
const fecha = (ms, o = { weekday: 'long', day: 'numeric', month: 'long' }) => new Date(ms).toLocaleDateString('es-MX', { timeZone: 'America/Mexico_City', ...o });
const redirige = (a, headers = {}) => new Response(null, { status: 303, headers: { location: a, 'cache-control': 'no-store', ...headers } });
const correoValido = e => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);
const limpio = (v, max) => String(v ?? '').replace(/\s+/g, ' ').trim().slice(0, max);

// ---------- sesión ----------
async function cookieClub(env, email, ahora = Date.now()) {
  const exp = ahora + DIAS * 864e5;
  const firma = await hashToken(env, `club:${email}:${exp}`);
  return `${COOKIE}=${b64(email)}.${exp}.${firma}; Path=${BASE}; Max-Age=${DIAS * 86400}; HttpOnly; Secure; SameSite=Lax`;
}
const cookieFuera = `${COOKIE}=; Path=${BASE}; Max-Age=0; HttpOnly; Secure; SameSite=Lax`;

// El correo de la sesión (firma válida y sin vencer) o null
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
  if (p === `${BASE}/entrar/` || p === `${BASE}/entrar`) return p.endsWith('/') ? entrar(req, env, metodo) : redirige(`${BASE}/entrar/`);
  if (p === `${BASE}/salir/`) return redirige(`${BASE}/`, { 'set-cookie': cookieFuera });
  const m = p.match(/^\/learn\/club\/(ruta|perfil|numeros|mision\/([a-z0-9-]+))\/?$/);
  if (!m) return null;
  if (!p.endsWith('/')) return redirige(`${p}/`);
  const email = await correoDeSesion(env, req);
  if (!email) return redirige(`${BASE}/entrar/`);
  if (!(await tieneClub(env, email))) return sinSuscripcion(email);
  if (metodo === 'POST' && !mismoOrigen(req, env)) return new Response('Solicitud inválida', { status: 403 });
  if (m[1] === 'ruta' && metodo === 'GET') return ruta(env, email, url);
  if (m[1] === 'perfil' && metodo === 'POST') return guardarPerfil(req, env, email);
  if (m[1] === 'numeros' && metodo === 'GET') return paginaNumeros(env, email, url);
  if (m[1] === 'numeros' && metodo === 'POST') return guardarNumeros(req, env, email);
  if (m[2]) {
    const { inicio } = await perfilConInicio(env, email);
    const d = misionDe(m[2], Date.now(), inicio);
    if (!d) return null;
    if (metodo === 'POST') return marcarMision(req, env, email, d);
    if (metodo === 'GET') return paginaMision(env, email, d, url);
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
  if (ya && (await tieneClub(env, ya))) return redirige(`${BASE}/ruta/`);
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
    return redirige(`${BASE}/ruta/`, { 'set-cookie': await cookieClub(env, email) });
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
        html: marco('Tu código para entrar al club', `<p style="${P}">Escribe este código en la página para entrar:</p><table role="presentation" cellpadding="0" cellspacing="0" style="margin:4px 0 22px;width:100%"><tr><td align="center" style="background:#F4F2EF;border-radius:16px;padding:18px 12px"><div style="font-size:34px;font-weight:800;letter-spacing:10px;color:#141114;font-family:'SF Mono',Menlo,Consolas,monospace">${cod}</div><div style="font-size:12.5px;color:#A8A4A9;margin-top:6px">Vence en ${CODIGO_MIN} minutos · un solo uso</div></td></tr></table><p style="${P}">Si no fuiste tú, ignora este correo: sin el código nadie puede entrar.</p>`, { etiqueta: 'Club Negocio Lleno' }),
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

function pantallaEntrar({ email = '', codigo = false, enviado = false, error = '', codigoLocal = null }) {
  const err = error ? `<p class="t-error" role="alert">${esc(error)}</p>` : '';
  const cuerpo = codigo ? `<form method="post" class="t-form cb-caja" id="form-codigo">
      <h1 class="cb-h1">Revisa tu correo</h1>
      <p class="cb-sub">${enviado ? `Si <b>${esc(correoOculto(email))}</b> es de un miembro del club, te llegó un código de 6 dígitos. Vence en ${CODIGO_MIN} minutos.` : 'Escribe el código de 6 dígitos que te mandamos.'}</p>
      ${codigoLocal ? `<p class="cb-local">Prueba local: ${esc(codigoLocal)}</p>` : ''}
      <input type="hidden" name="email" value="${esc(email)}"><input type="hidden" name="accion" value="codigo">
      <div class="t-campo"><label for="codigo">Código</label><input id="codigo" name="codigo" inputmode="numeric" autocomplete="one-time-code" pattern="[0-9]{6}" maxlength="6" required class="cb-codigo"></div>
      ${err}<button class="btn acento" type="submit">Entrar ${FLECHA}</button>
    </form>
    <form method="post" class="cb-otra"><input type="hidden" name="email" value="${esc(email)}"><input type="hidden" name="accion" value="enviar"><button type="submit" class="cb-liga">Mandarme otro código</button></form>`
    : `<form method="post" class="t-form cb-caja">
      <h1 class="cb-h1">Entra al club</h1>
      <p class="cb-sub">Escribe el correo con el que te uniste. Te mandamos un código para entrar, sin contraseña.</p>
      <input type="hidden" name="accion" value="enviar">
      <div class="t-campo"><label for="email">Correo electrónico</label><input id="email" name="email" type="email" autocomplete="email" inputmode="email" required maxlength="200" value="${esc(email)}"></div>
      ${err}<button class="btn acento" type="submit">Mandarme el código ${FLECHA}</button>
      <p class="cb-nota">¿Todavía no eres miembro? <a href="${BASE}/">Conoce el club</a></p>
    </form>`;
  return pagina({ titulo: 'Entrar · Club Negocio Lleno', ruta: `${BASE}/entrar/`, noindex: true, comunidad: false, head: `<style>${CSS}</style>`,
    headers: { 'cache-control': 'no-store' }, cuerpo: `<section class="cb-entrar"><div class="marco">${cuerpo}</div></section>` });
}

function sinSuscripcion(email) {
  return pagina({ titulo: 'Tu suscripción no está activa · Club Negocio Lleno', ruta: `${BASE}/ruta/`, noindex: true, comunidad: false, head: `<style>${CSS}</style>`,
    headers: { 'cache-control': 'no-store', 'set-cookie': cookieFuera },
    cuerpo: `<section class="cb-entrar"><div class="marco"><div class="t-form cb-caja">
      <h1 class="cb-h1">Tu suscripción no está activa</h1>
      <p class="cb-sub">No encontramos una suscripción vigente al club con <b>${esc(correoOculto(email))}</b>. Si cambiaste de tarjeta o se rechazó un cobro, puedes revisarlo en tu suscripción.</p>
      <a class="btn acento" href="/tienda/suscripcion">Revisar mi suscripción ${FLECHA}</a>
      <p class="cb-nota"><a href="${BASE}/">Volver a unirme al club</a></p>
    </div></div></section>` });
}

// ---------- datos ----------
const avanceDe = (env, email) => all(env, 'SELECT mision, prueba, puntos, a_tiempo, hecho_at FROM club_avance WHERE email = ?', email);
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
  if (!semanas.has(s)) s -= 7 * 864e5;
  let n = 0;
  while (semanas.has(s)) { n++; s -= 7 * 864e5; }
  return n;
}

// Día 1 del mes de `ms` (más `delta` meses) a las 00:00 de la Ciudad de México
export function inicioMes(ms, delta = 0) {
  const mx = new Date(ms - 6 * 3600e3);
  return Date.UTC(mx.getUTCFullYear(), mx.getUTCMonth() + delta, 1) + 6 * 3600e3;
}
const tablaEntre = (env, desde, hasta, n = 10) => all(env, `SELECT a.email, SUM(a.puntos) puntos, p.nombre, p.negocio FROM club_avance a JOIN club_perfiles p ON p.email = a.email
    WHERE a.hecho_at >= ? AND a.hecho_at < ? AND p.en_tabla = 1 AND COALESCE(p.nombre, '') <> '' GROUP BY a.email ORDER BY puntos DESC, MIN(a.hecho_at) LIMIT ${n}`,
  new Date(desde).toISOString(), new Date(hasta).toISOString());
const tablaSemana = (env, ahora = Date.now()) => tablaEntre(env, lunesDe(ahora), lunesDe(ahora) + 7 * 864e5);
const tablaMes = (env, ahora = Date.now(), delta = 0, n = 10) => tablaEntre(env, inicioMes(ahora, delta), inicioMes(ahora, delta + 1), n);
const nombreMes = ms => fecha(ms + 864e5, { month: 'long' });

// ---------- misiones: fundamentos (12, con fecha fija) y de temporada (una cada lunes, se repiten cada año) ----------
function misionDe(id, ahora = Date.now(), inicio = ABRE) {
  const abreEn = i => abreEnBase(i, inicio), abierta = (i, a) => abiertaBase(i, a, inicio), aTiempo = (i, a) => aTiempoBase(i, a, inicio);
  const f = misionPorId(id);
  if (f) {
    const i = indiceDe(id), etapa = ETAPAS.find(e => e.id === f.etapa), sig = MISIONES[i + 1];
    return { m: f, clave: f.id, abierta: abierta(i, ahora), abre: abreEn(i), aTiempo: aTiempo(i, ahora),
      migas: `Misión semanal / ${etapa.nombre}`, sig: sig && abierta(i + 1, ahora) ? sig : null };
  }
  const t = temporadaPorId(id);
  if (!t) return null;
  const ab = temporadaAbiertas(ahora).find(x => x.id === id);
  const c = cicloDe(Math.max(ahora, TEMPORADA_INICIO));
  const abre = ab ? ab.abre : [abreTemporada(t, c), abreTemporada(t, c + 1)].find(x => x > ahora);
  return { m: t, clave: ab?.clave || null, abierta: !!ab, abre: ab ? abre : null, aTiempo: ab ? temporadaATiempo(ab, ahora) : false,
    migas: ab ? `Misión semanal / Semana del ${fecha(ab.abre, { day: 'numeric', month: 'long' })}` : 'Misión semanal', sig: null };
}

// ---------- tu ruta ----------
async function ruta(env, email, url, ahora = Date.now()) {
  const { perfil, entro, inicio } = await perfilConInicio(env, email, ahora);
  const abreEn = i => abreEnBase(i, inicio), abierta = (i, a) => abiertaBase(i, a, inicio);
  const [avance, tabla, tablaM, ganadores, nums] = await Promise.all([avanceDe(env, email), tablaSemana(env, ahora),
    tablaMes(env, ahora), tablaMes(env, ahora, -1, 3), numerosDe(env, email)]);
  const hechas = new Map(avance.map(a => [a.mision, a]));
  const puntos = avance.reduce((s, a) => s + a.puntos, 0);
  const nivel = nivelDe(puntos), racha = rachaDe(avance.map(a => a.hecho_at), ahora);
  const hechasN = avance.filter(a => !a.mision.startsWith('numeros@')).length;
  const temporada = temporadaAbiertas(ahora).filter(t => t.abre + 7 * 864e5 > entro), semanaT = temporada[0] || null;   // las de antes de que entrara no le tocan
  const sigFund = MISIONES.find((m, i) => !hechas.has(m.id) && abierta(i, ahora));
  const sig = (semanaT && !hechas.has(semanaT.clave) ? semanaT : null) || sigFund || temporada.find(t => !hechas.has(t.clave)) || null;
  const proxima = MISIONES.find((m, i) => !abierta(i, ahora));
  const proximaT = siguienteTemporada(ahora);
  const nombre = perfil?.nombre || '';
  const desdeNivel = Math.min(100, Math.round(100 * (puntos - nivel.min) / (nivel.siguiente.min - nivel.min)));
  const estado = (m, i) => hechas.has(m.id) ? `<span class="cb-ok">${CHECK}Hecha</span>`
    : abierta(i, ahora) ? '<span class="cb-abierta">Abierta</span>' : `<span class="cb-cerrada">Abre el ${esc(fecha(abreEn(i), { day: 'numeric', month: 'long' }))}</span>`;
  const etapas = ETAPAS.map(e => `<section class="cb-etapa"><h3>${esc(e.nombre)} <span>${esc(e.frase)}</span></h3><ul>${MISIONES.map((m, i) => [m, i]).filter(([m]) => m.etapa === e.id).map(([m, i]) =>
    `<li>${abierta(i, ahora) ? `<a href="${BASE}/mision/${m.id}/">${esc(m.titulo)}</a>` : `<span class="cb-gris">${esc(m.titulo)}</span>`}${estado(m, i)}</li>`).join('')}</ul></section>`).join('');
  const antes = ahora < ABRE ? `<p class="cb-aviso">La ruta completa abre el <b>${esc(fecha(ABRE))}</b>. Mientras, empieza con tu primera misión: queda contada.</p>` : '';
  const filaTabla = (t, i) => `<li${t.email === email ? ' class="cb-yo"' : ''}><span>${i + 1}</span><b>${esc(t.nombre)}</b><em>${esc(t.negocio || '')}</em><strong>${t.puntos}</strong></li>`;
  const guardado = url.searchParams.get('perfil') === '1' ? '<p class="cb-guardado" role="status">Listo, guardamos tu perfil.</p>' : '';
  const cuerpo = `<section class="cb-ruta"><div class="marco">
  <div class="cb-top">
    <div>
      <p class="cb-migas"><a href="/learn/">Vorka Learn</a> / Club Negocio Lleno</p>
      <h1 class="cb-h1">${nombre ? `Hola, ${esc(nombre)}` : 'Tu ruta'}</h1>
      ${antes}
    </div>
    <nav class="cb-nav"><a href="${BASE}/numeros/">Tus números</a><a href="${BASE}/salir/">Salir</a></nav>
  </div>
  <div class="cb-resumen">
    <div><span>Nivel</span><b>${esc(nivel.nombre)}</b><small>Te faltan ${nivel.faltan} puntos para ${esc(nivel.siguiente.nombre)}</small><i class="cb-barra"><i style="width:${desdeNivel}%"></i></i></div>
    <div><span>Puntos</span><b>${puntos}</b><small>${hechasN} ${hechasN === 1 ? 'misión hecha' : 'misiones hechas'} · <a href="#para-que">¿para qué sirven?</a></small></div>
    <div><span>Racha</span><b>${racha} ${racha === 1 ? 'semana' : 'semanas'}</b><small>Semanas seguidas con una misión o tus números</small></div>
  </div>
  ${sig ? `<a class="cb-siguiente" href="${BASE}/mision/${sig.id}/"><span>${sig === semanaT || sig === sigFund ? 'Tu misión semanal' : 'Te quedó pendiente'}</span><b>${esc(sig.titulo)}</b><small>${esc(sig.ganas)}</small><em>Empezar ${FLECHA}</em></a>`
    : `<div class="cb-siguiente cb-al-dia"><span>Vas al día</span><b>${proxima ? `La siguiente misión abre el ${esc(fecha(abreEn(indiceDe(proxima.id))))}` : proximaT ? `La siguiente misión abre el ${esc(fecha(proximaT.abre))}` : 'Vas al día'}</b><small>Mientras, anota tus números de la semana y cuéntanos en el grupo cómo te fue.</small></div>`}
  <div class="cb-g">
    <div>
      ${temporada.length ? `<h2 class="cb-h2">De la temporada</h2><section class="cb-etapa"><h3>Tu misión semanal <span>va con la época del año</span></h3><ul>${temporada.map(t => `<li><a href="${BASE}/mision/${t.id}/">${esc(t.titulo)}</a>${hechas.has(t.clave) ? `<span class="cb-ok">${CHECK}Hecha</span>` : `<span class="cb-abierta">${t === semanaT ? 'Esta semana' : 'Abierta'}</span>`}</li>`).join('')}</ul></section>` : ''}
      <h2 class="cb-h2">Lo básico</h2>${etapas}
      ${!temporada.length && proximaT ? `<p class="cb-nota cb-despues">Después de lo básico, tu misión semanal va con la época del año. La siguiente, "${esc(proximaT.titulo)}", abre el ${esc(fecha(proximaT.abre))}.</p>` : ''}
    </div>
    <aside>
      <section class="cb-panel"><h2 class="cb-h2">Tabla de la semana</h2>
        ${tabla.length ? `<ol class="cb-tabla">${tabla.map(filaTabla).join('')}</ol>` : '<p class="cb-gris">Todavía nadie suma puntos esta semana. La primera misión que hagas te pone aquí.</p>'}
        <p class="cb-nota">Se reinicia cada lunes. Salen quienes pusieron su nombre en su perfil.</p></section>
      <section class="cb-panel"><h2 class="cb-h2">Tabla de ${esc(nombreMes(inicioMes(ahora)))}</h2>
        ${tablaM.length ? `<ol class="cb-tabla">${tablaM.map(filaTabla).join('')}</ol>` : '<p class="cb-gris">Este mes empieza en cero para todos: cualquiera puede ganarlo.</p>'}
        ${ganadores.length ? `<p class="cb-nota">Ganaron ${esc(nombreMes(inicioMes(ahora, -1)))}: ${ganadores.map((g, i) => `${i + 1}. ${esc(g.nombre)}${g.negocio ? ` (${esc(g.negocio)})` : ''}`).join(' · ')}</p>` : ''}</section>
      ${panelNumeros(nums, ahora)}
      <section class="cb-panel" id="para-que"><h2 class="cb-h2">¿Para qué sirven tus puntos?</h2>
        <ul class="cb-premios">${PREMIOS.map(([t, d]) => `<li><b>${esc(t)}</b>${esc(d)}</li>`).join('')}</ul></section>
      <section class="cb-panel"><h2 class="cb-h2">El grupo del club</h2><p class="cb-gris">Ahí avisamos las misiones y las clases en vivo.</p><a class="btn cb-btn2" href="${esc(grupoClub(env))}" target="_blank" rel="noopener">Abrir el grupo</a></section>
      <section class="cb-panel"><h2 class="cb-h2">Tu perfil</h2>${guardado}
        <form method="post" action="${BASE}/perfil/" class="t-form">
          <div class="t-campo"><label for="nombre">Tu nombre</label><input id="nombre" name="nombre" maxlength="40" value="${esc(perfil?.nombre || '')}" autocomplete="given-name"></div>
          <div class="t-campo"><label for="negocio">Tu negocio</label><input id="negocio" name="negocio" maxlength="60" value="${esc(perfil?.negocio || '')}"></div>
          <div class="t-campo"><label for="giro">¿A qué se dedica?</label><input id="giro" name="giro" maxlength="60" value="${esc(perfil?.giro || '')}" placeholder="Uñas, pasteles, ropa…"></div>
          <label class="t-casilla"><input type="checkbox" name="en_tabla" value="1"${perfil && !perfil.en_tabla ? '' : ' checked'}><span>Aparecer en la tabla de la semana con mi nombre y mi negocio</span></label>
          <button class="btn cb-btn2" type="submit">Guardar</button>
        </form>
        <p class="cb-nota">Tu tarjeta o cancelar: <a href="/tienda/suscripcion">vorka.mx/tienda/suscripcion</a></p></section>
    </aside>
  </div>
</div></section>`;
  return pagina({ titulo: 'Tu ruta · Club Negocio Lleno', ruta: `${BASE}/ruta/`, noindex: true, comunidad: false, head: `<style>${CSS}</style>`, headers: { 'cache-control': 'no-store' }, cuerpo });
}

async function guardarPerfil(req, env, email) {
  const f = await req.formData().catch(() => null);
  const nombre = limpio(f?.get('nombre'), 40), negocio = limpio(f?.get('negocio'), 60), giro = limpio(f?.get('giro'), 60), enTabla = f?.get('en_tabla') ? 1 : 0;
  await run(env, `INSERT INTO club_perfiles (email, nombre, negocio, giro, en_tabla) VALUES (?,?,?,?,?)
    ON CONFLICT(email) DO UPDATE SET nombre = excluded.nombre, negocio = excluded.negocio, giro = excluded.giro, en_tabla = excluded.en_tabla`, email, nombre, negocio, giro, enTabla);
  return redirige(`${BASE}/ruta/?perfil=1`);
}

// ---------- una misión ----------
async function paginaMision(env, email, d, url, ahora = Date.now()) {
  const mi = d.m;
  const titulo = `${mi.titulo} · Club Negocio Lleno`, ruta_ = `${BASE}/mision/${mi.id}/`;
  if (!d.abierta) return pagina({ titulo, ruta: ruta_, noindex: true, comunidad: false, head: `<style>${CSS}</style>`, headers: { 'cache-control': 'no-store' },
    cuerpo: `<section class="cb-entrar"><div class="marco"><div class="t-form cb-caja"><h1 class="cb-h1">${esc(mi.titulo)}</h1><p class="cb-sub">${d.abre ? `Esta misión abre el ${esc(fecha(d.abre))}.` : 'Esta misión todavía no abre.'} Te avisamos en el grupo.</p><a class="btn cb-btn2" href="${BASE}/ruta/">Volver a mi ruta</a></div></div></section>` });
  const hecha = await one(env, 'SELECT * FROM club_avance WHERE email = ? AND mision = ?', email, d.clave);
  const sig = d.sig;
  const error = url.searchParams.get('error') || '';
  const recien = url.searchParams.get('hecha') === '1' && hecha;
  const copiable = (id, t) => `<div class="cb-copia"><pre id="${id}">${esc(t)}</pre><button type="button" class="btn cb-btn2 cb-copiar" data-copia="${id}">Copiar</button></div>`;
  const cuerpo = `<section class="cb-mision"><div class="marco">
  <p class="cb-migas"><a href="${BASE}/ruta/">Tu ruta</a> / ${esc(d.migas)}</p>
  <h1 class="cb-h1">${esc(mi.titulo)}</h1>
  <p class="cb-ganas">${esc(mi.ganas)}</p>
  ${recien ? `<p class="cb-guardado" role="status">¡Misión hecha! Sumaste ${hecha.puntos} puntos${hecha.a_tiempo ? ', con el extra por hacerla en su semana' : ''}.</p>` : ''}
  <div class="cb-g">
    <div>
      <h2 class="cb-h2">Paso a paso</h2>
      <ol class="cb-pasos">${mi.pasos.map(x => `<li>${esc(x)}</li>`).join('')}</ol>
      <h2 class="cb-h2">Plantilla para copiar</h2>
      <p class="cb-gris">Cambia lo que está entre corchetes por lo de tu negocio.</p>
      ${copiable('cb-plantilla', mi.plantilla)}
      <h2 class="cb-h2">Pídeselo a la IA</h2>
      <p class="cb-gris">Pégalo en ChatGPT, Gemini o Claude, cambia los corchetes y revisa lo que te da antes de usarlo.</p>
      ${copiable('cb-ia', mi.ia)}
    </div>
    <aside class="cb-panel" id="prueba">
      <h2 class="cb-h2">${hecha ? 'Hecha' : 'Márcala como hecha'}</h2>
      <p class="cb-gris">${esc(mi.prueba)}</p>
      ${hecha ? `<p class="cb-ok">${CHECK}${hecha.puntos} puntos · ${esc(fecha(Date.parse(hecha.hecho_at), { day: 'numeric', month: 'long' }))}</p>` : `<p class="cb-nota">${PUNTOS_MISION} puntos${d.aTiempo ? `, +${PUNTOS_A_TIEMPO} si la haces esta semana` : ''}.</p>`}
      <form method="post" class="t-form">
        <div class="t-campo"><label for="prueba-txt">Tu prueba</label><textarea id="prueba-txt" name="prueba" rows="6" minlength="15" maxlength="1500" required>${esc(hecha?.prueba || '')}</textarea></div>
        ${error ? `<p class="t-error" role="alert">${esc(error)}</p>` : ''}
        <button class="btn acento" type="submit">${hecha ? 'Guardar cambios' : 'Marcar como hecha'}</button>
      </form>
      ${sig ? `<a class="cb-liga" href="${BASE}/mision/${sig.id}/">Siguiente: ${esc(sig.titulo)} ${FLECHA}</a>` : `<a class="cb-liga" href="${BASE}/ruta/">Volver a mi ruta ${FLECHA}</a>`}
    </aside>
  </div>
</div></section>`;
  return pagina({ titulo, ruta: ruta_, noindex: true, comunidad: false, head: `<style>${CSS}</style>`, headers: { 'cache-control': 'no-store' }, cuerpo, script: SCRIPT });
}

async function marcarMision(req, env, email, d, ahora = Date.now()) {
  const mi = d.m, ruta_ = `${BASE}/mision/${mi.id}/`;
  if (!d.abierta) return redirige(ruta_);
  const f = await req.formData().catch(() => null);
  const prueba = String(f?.get('prueba') || '').trim().slice(0, 1500);
  if (prueba.length < 15) return redirige(`${ruta_}?error=${encodeURIComponent('Cuéntanos un poco más de cómo quedó (mínimo 15 letras).')}#prueba`);
  const ya = await one(env, 'SELECT 1 FROM club_avance WHERE email = ? AND mision = ?', email, d.clave);
  if (ya) await run(env, 'UPDATE club_avance SET prueba = ? WHERE email = ? AND mision = ?', prueba, email, d.clave);   // los puntos no cambian
  else {
    const t = d.aTiempo;
    await run(env, 'INSERT OR IGNORE INTO club_avance (email, mision, prueba, puntos, a_tiempo, hecho_at) VALUES (?,?,?,?,?,?)',
      email, d.clave, prueba, PUNTOS_MISION + (t ? PUNTOS_A_TIEMPO : 0), t ? 1 : 0, new Date(ahora).toISOString());
  }
  return redirige(`${ruta_}?hecha=1#prueba`);
}

// ---------- tus números ----------
const semanaISO = ms => new Date(lunesDe(ms) - 6 * 3600e3).toISOString().slice(0, 10);   // AAAA-MM-DD del lunes (fecha de CDMX)
const msDeSemana = s => Date.parse(`${s}T06:00:00Z`);
const numerosDe = (env, email) => all(env, 'SELECT * FROM club_numeros WHERE email = ? ORDER BY semana DESC LIMIT 60', email);
const fmt = n => Number(n || 0).toLocaleString('es-MX');

// Totales por mes (los últimos `n`, del más viejo al más nuevo); la semana cuenta en el mes de su lunes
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
// Compara el promedio por semana anotada (un mes a medias no se ve como baja)
const cambio = (act, ant, k) => {
  const a = act.semanas ? act[k] / act.semanas : 0, b = ant.semanas ? ant[k] / ant.semanas : 0;
  if (!b) return a ? 'Primer mes con números' : '';
  return `${a >= b ? '+' : '−'}${Math.abs(Math.round(100 * (a - b) / b))} % por semana contra el mes pasado`;
};

function panelNumeros(nums, ahora) {
  const esta = nums.find(f => f.semana === semanaISO(ahora));
  const [ant, act] = porMes(nums, ahora, 2);
  return `<section class="cb-panel"><h2 class="cb-h2">Tus números</h2>
    ${nums.length ? `<ul class="cb-mini">${METRICAS.slice(0, 2).map(([k, t]) => `<li><b>${fmt(act[k])}</b><span>${esc(t.toLowerCase())} en ${esc(nombreMes(act.mes))}</span><small>${esc(cambio(act, ant, k))}</small></li>`).join('')}</ul>`
      : '<p class="cb-gris">Anota cada semana cuántos mensajes, ventas y reseñas tuviste. En un mes ves cuánto creció tu negocio.</p>'}
    <a class="btn ${esta ? 'cb-btn2' : 'acento'}" href="${BASE}/numeros/">${esta ? 'Ver mis números' : `Anotar esta semana (+${PUNTOS_NUMEROS} puntos)`}</a></section>`;
}

async function paginaNumeros(env, email, url, ahora = Date.now()) {
  const nums = await numerosDe(env, email);
  const semanas = [semanaISO(ahora), semanaISO(ahora - 7 * 864e5)];
  const pedida = semanas.includes(url.searchParams.get('semana')) ? url.searchParams.get('semana') : semanas[0];
  const fila = nums.find(f => f.semana === pedida) || {};
  const meses = porMes(nums, ahora, 6), act = meses[5], ant = meses[4];
  const graficas = METRICAS.map(([k, t, d]) => {
    const max = Math.max(1, ...meses.map(m => m[k]));
    return `<section class="cb-graf"><h3>${esc(t)}</h3><p class="cb-graf-n">${fmt(act[k])} <small>en ${esc(nombreMes(act.mes))}</small></p><p class="cb-nota">${esc(cambio(act, ant, k) || d)}</p>
      <div class="cb-barras" role="img" aria-label="${esc(`${t} por mes: ${meses.map(m => `${nombreMes(m.mes)} ${m[k]}`).join(', ')}`)}">${meses.map(m => `<div><i style="height:${Math.round(100 * m[k] / max)}%"${m === act ? ' class="cb-hoy"' : ''}></i><span>${esc(nombreMes(m.mes).slice(0, 3))}</span></div>`).join('')}</div></section>`;
  }).join('');
  const guardado = url.searchParams.get('ok') === '1' ? `<p class="cb-guardado" role="status">Listo, guardamos tus números${url.searchParams.get('puntos') ? ` y sumaste ${PUNTOS_NUMEROS} puntos` : ''}.</p>` : '';
  const cuerpo = `<section class="cb-ruta"><div class="marco">
  <div class="cb-top"><div><p class="cb-migas"><a href="${BASE}/ruta/">Tu ruta</a> / Tus números</p><h1 class="cb-h1">Tus números</h1>
    <p class="cb-ganas">Un minuto cada semana. Así ves, mes contra mes, cuánto está creciendo tu negocio.</p></div>
    <nav class="cb-nav"><a href="${BASE}/ruta/">Tu ruta</a><a href="${BASE}/salir/">Salir</a></nav></div>
  ${guardado}
  <div class="cb-g">
    <div><div class="cb-grafs">${graficas}</div>
      <p class="cb-nota">Solo tú ves tus números. Los anotas tú: entre más exactos, más te dicen.</p></div>
    <aside class="cb-panel" id="anotar"><h2 class="cb-h2">Anotar</h2>
      <form method="post" class="t-form">
        <p class="cb-semanas">${semanas.map((x, i) => `<a href="?semana=${x}#anotar"${x === pedida ? ' aria-current="true"' : ''}>${i ? 'La semana pasada' : 'Esta semana'}</a>`).join('')}</p>
        <p class="cb-nota">Semana del ${esc(fecha(msDeSemana(pedida), { day: 'numeric', month: 'long' }))}</p><input type="hidden" name="semana" value="${pedida}">
        ${METRICAS.map(([k, t, d]) => `<div class="t-campo"><label for="n-${k}">${esc(t)}</label><input id="n-${k}" name="${k}" type="number" inputmode="numeric" min="0" max="100000" value="${fila[k] ?? ''}" placeholder="0"><small class="cb-nota">${esc(d)}</small></div>`).join('')}
        <button class="btn acento" type="submit">Guardar</button>
      </form>
      <p class="cb-nota">La primera vez que anotas una semana sumas ${PUNTOS_NUMEROS} puntos y cuenta para tu racha.</p></aside>
  </div>
</div></section>`;
  return pagina({ titulo: 'Tus números · Club Negocio Lleno', ruta: `${BASE}/numeros/`, noindex: true, comunidad: false, head: `<style>${CSS}</style>`, headers: { 'cache-control': 'no-store' }, cuerpo });
}

async function guardarNumeros(req, env, email, ahora = Date.now()) {
  const f = await req.formData().catch(() => null);
  const semanas = [semanaISO(ahora), semanaISO(ahora - 7 * 864e5)];
  const semana = semanas.includes(f?.get('semana')) ? f.get('semana') : semanas[0];
  const v = Object.fromEntries(METRICAS.map(([k]) => [k, Math.max(0, Math.min(100000, Math.floor(Number(f?.get(k)) || 0)))]));
  await run(env, `INSERT INTO club_numeros (email, semana, mensajes, ventas, regresaron, resenas, actualizado_at) VALUES (?,?,?,?,?,?,?)
    ON CONFLICT(email, semana) DO UPDATE SET mensajes = excluded.mensajes, ventas = excluded.ventas, regresaron = excluded.regresaron, resenas = excluded.resenas, actualizado_at = excluded.actualizado_at`,
    email, semana, v.mensajes, v.ventas, v.regresaron, v.resenas, new Date(ahora).toISOString());
  const r = await run(env, 'INSERT OR IGNORE INTO club_avance (email, mision, prueba, puntos, a_tiempo, hecho_at) VALUES (?,?,?,?,0,?)',
    email, `numeros@${semana}`, 'Anotó sus números', PUNTOS_NUMEROS, new Date(ahora).toISOString());
  const nuevos = (r?.meta?.changes ?? r?.changes ?? 0) > 0;
  return redirige(`${BASE}/numeros/?semana=${semana}&ok=1${nuevos ? '&puntos=1' : ''}`);
}

const CSS = `
.cb-entrar{padding:clamp(24px,6vw,72px) 0}
.cb-caja{max-width:460px;margin:0 auto;background:var(--card);border:1px solid var(--line);border-radius:var(--r);padding:clamp(20px,4vw,32px);box-shadow:var(--sombra-2)}
.cb-h1{font-size:clamp(28px,4vw,40px);letter-spacing:-.03em;margin:6px 0 0;line-height:1.1}
.cb-h2{font-size:20px;letter-spacing:-.02em;margin:28px 0 10px}
.cb-sub{color:var(--fg-2);margin:10px 0 18px}
.cb-nota{font-size:13.5px;color:var(--fg-2);margin:12px 0 0}
.cb-local{font-family:monospace;background:var(--morado-suave);padding:8px 12px;border-radius:10px}
.cb-codigo{font-size:26px;letter-spacing:8px;text-align:center}
.cb-otra{max-width:460px;margin:12px auto 0;text-align:center}
.cb-liga{background:none;border:0;padding:0;color:var(--morado);font:inherit;font-weight:600;text-decoration:underline;cursor:pointer;display:inline-flex;gap:6px;align-items:center;margin-top:14px}
.cb-ruta,.cb-mision{padding:clamp(12px,3vw,36px) 0 clamp(32px,5vw,64px)}
.cb-migas{font-size:14px;color:var(--fg-2);margin:0}.cb-migas a{color:inherit}
.cb-top{display:flex;justify-content:space-between;align-items:flex-start;gap:16px}
.cb-aviso{margin:14px 0 0;padding:12px 16px;border-radius:12px;background:var(--morado-suave);color:var(--fg);max-width:640px}
.cb-resumen{display:grid;gap:12px;margin-top:22px}@media(min-width:760px){.cb-resumen{grid-template-columns:repeat(3,minmax(0,1fr))}}
.cb-resumen>div{background:var(--card);border:1px solid var(--line);border-radius:var(--r);padding:16px 18px;display:grid;gap:2px}
.cb-resumen span{font-size:13.5px;color:var(--fg-2)}.cb-resumen b{font-size:26px;letter-spacing:-.02em}.cb-resumen small{color:var(--fg-2);font-size:13.5px}
.cb-barra{display:block;height:8px;border-radius:99px;background:var(--line);margin-top:8px;overflow:hidden}.cb-barra i{display:block;height:100%;background:var(--morado);border-radius:99px}
.cb-siguiente{display:grid;gap:4px;margin-top:16px;padding:20px 22px;border-radius:var(--r);background:#6B2A85;color:#fff;text-decoration:none;box-shadow:0 18px 40px -22px rgba(62,21,80,.6)}.cb-siguiente:hover{background:#5A2271}
.cb-siguiente span{font-size:13.5px;opacity:.75}.cb-siguiente b{font-size:22px;letter-spacing:-.02em}.cb-siguiente small{opacity:.8}.cb-siguiente em{font-style:normal;font-weight:700;margin-top:6px;display:inline-flex;gap:6px;align-items:center}
.cb-siguiente svg,.cb-liga svg,.cb-caja .btn svg{width:18px;height:18px;flex:none}
.cb-al-dia,.cb-al-dia:hover{background:var(--card);color:var(--fg);border:1px solid var(--line);box-shadow:none}
.cb-g{display:grid;gap:8px 40px;align-items:start}@media(min-width:980px){.cb-g{grid-template-columns:minmax(0,1.4fr) minmax(300px,.8fr)}}
.cb-g>*{min-width:0}
.cb-etapa{background:var(--card);border:1px solid var(--line);border-radius:var(--r);padding:16px 18px;margin-bottom:12px}
.cb-etapa h3{margin:0 0 8px;font-size:18px}.cb-etapa h3 span{font-weight:500;color:var(--fg-2);font-size:14.5px;margin-left:6px}
.cb-etapa ul{display:grid;gap:8px;margin:0;padding:0;list-style:none}.cb-etapa li{display:flex;justify-content:space-between;gap:12px;align-items:center;font-size:15.5px}
.cb-etapa a{color:var(--fg);font-weight:600}
.cb-ok{display:inline-flex;gap:6px;align-items:center;color:var(--verde);font-weight:650;font-size:14px;white-space:nowrap}.cb-ok svg{width:16px;height:16px}
.cb-abierta{font-size:13.5px;color:var(--morado);font-weight:650;white-space:nowrap}.cb-cerrada{font-size:13.5px;color:var(--fg-2);white-space:nowrap}
.cb-gris{color:var(--fg-2)}
.cb-btn2{background:var(--card);color:var(--fg);border:1.5px solid var(--line)}.cb-btn2:hover{border-color:var(--fg)}
.cb-panel{background:var(--card);border:1px solid var(--line);border-radius:var(--r);padding:4px 20px 20px;margin-top:16px}
.cb-panel .t-form{background:none;border:0;padding:0;box-shadow:none;max-width:none}
.cb-tabla{list-style:none;margin:0;padding:0;display:grid;gap:6px}
.cb-tabla li{display:grid;grid-template-columns:22px 1fr auto;gap:2px 10px;align-items:baseline;padding:6px 0;border-bottom:1px solid var(--line)}
.cb-tabla li span{color:var(--fg-2);font-size:13.5px}.cb-tabla li em{grid-column:2;font-style:normal;color:var(--fg-2);font-size:13.5px}.cb-tabla li strong{grid-row:1;grid-column:3}
.cb-yo b{color:var(--morado)}
.cb-guardado{margin:14px 0 0;padding:10px 14px;border-radius:12px;background:#E8F4EE;color:#1F5C41;font-weight:600}
.cb-ganas{font-size:18px;color:var(--fg-2);max-width:680px;margin:10px 0 0}
.cb-pasos{display:grid;gap:10px;padding-left:24px;margin:0;font-size:16.5px;list-style:decimal}.cb-pasos li{padding-left:4px}.cb-pasos li::marker{color:var(--morado);font-weight:800}
.cb-copia{position:relative;background:var(--card);border:1px solid var(--line);border-radius:14px;padding:14px 16px}
.cb-copia pre{white-space:pre-wrap;font-family:inherit;font-size:15.5px;margin:0 0 10px}
.cb-nav{display:flex;gap:16px;flex-wrap:wrap;justify-content:flex-end}.cb-nav a{color:var(--morado);font-weight:600;white-space:nowrap}@media(max-width:600px){.cb-top{flex-direction:column;gap:10px}.cb-nav{justify-content:flex-start}}
.cb-despues{background:var(--morado-suave);padding:12px 16px;border-radius:12px;color:var(--fg)}
.cb-mini{list-style:none;margin:0 0 14px;padding:0;display:grid;gap:10px}.cb-mini li{display:grid}.cb-mini b{font-size:26px;letter-spacing:-.02em}.cb-mini span{color:var(--fg-2);font-size:14px}.cb-mini small{color:var(--morado);font-weight:650;font-size:13px}
.cb-grafs{display:grid;gap:12px;margin-top:20px}@media(min-width:640px){.cb-grafs{grid-template-columns:repeat(2,minmax(0,1fr))}}
.cb-graf{background:var(--card);border:1px solid var(--line);border-radius:var(--r);padding:16px 18px}
.cb-graf h3{margin:0;font-size:15px;color:var(--fg-2);font-weight:600}.cb-graf-n{margin:4px 0 0;font-size:32px;font-weight:800;letter-spacing:-.03em}.cb-graf-n small{font-size:14px;font-weight:500;color:var(--fg-2);letter-spacing:0}
.cb-graf .cb-nota{margin-top:2px}
.cb-barras{display:grid;grid-template-columns:repeat(6,1fr);gap:8px;height:110px;margin-top:14px;align-items:end}
.cb-barras div{height:100%;display:grid;grid-template-rows:1fr auto;gap:4px;align-items:end;text-align:center}
.cb-barras i{display:block;width:100%;min-height:3px;background:#E3D2EC;border-radius:6px 6px 2px 2px}.cb-barras i.cb-hoy{background:var(--morado)}
.cb-barras span{font-size:12px;color:var(--fg-2)}
.cb-premios{list-style:none;margin:0;padding:0;display:grid;gap:12px;font-size:14.5px;color:var(--fg-2)}.cb-premios b{display:block;color:var(--fg);font-size:15.5px}
.cb-semanas{display:flex;gap:6px;margin:0}.cb-semanas a{padding:7px 12px;border-radius:99px;border:1.5px solid var(--line);color:var(--fg);text-decoration:none;font-weight:600;font-size:14px}.cb-semanas a[aria-current]{background:var(--morado);border-color:var(--morado);color:#fff}
`;

const SCRIPT = `(function(){
  document.addEventListener('click',function(e){var b=e.target.closest('[data-copia]');if(!b)return;var t=document.getElementById(b.getAttribute('data-copia'));if(!t||!navigator.clipboard)return;
    navigator.clipboard.writeText(t.textContent).then(function(){var x=b.textContent;b.textContent='Copiado';setTimeout(function(){b.textContent=x;},1800);});});
})();`;
