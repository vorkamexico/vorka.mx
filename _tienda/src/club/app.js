// Club Negocio Lleno: espacio de miembros (noindex) en vorka.mx/learn/club/…
//   /learn/club/entrar/        correo → código de 6 dígitos (tabla simulador_codigos, app 'club') → cookie vk_club (30 días)
//   /learn/club/ruta/          tu avance: nivel, puntos, racha, siguiente misión, las 4 etapas, tabla de la semana y tu perfil
//   /learn/club/mision/<id>/   la misión: qué ganas, pasos, plantilla e instrucción para la IA (con botón de copiar) y la prueba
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
import { grupoClub } from '../club.js';
import { ETAPAS, MISIONES, ABRE, misionPorId, indiceDe, abreEn, abierta, aTiempo, PUNTOS_MISION, PUNTOS_A_TIEMPO, NIVELES, nivelDe } from './misiones.js';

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
  const m = p.match(/^\/learn\/club\/(ruta|perfil|mision\/([a-z0-9-]+))\/?$/);
  if (!m) return null;
  if (!p.endsWith('/')) return redirige(`${p}/`);
  const email = await correoDeSesion(env, req);
  if (!email) return redirige(`${BASE}/entrar/`);
  if (!(await tieneClub(env, email))) return sinSuscripcion(email);
  if (metodo === 'POST' && !mismoOrigen(req, env)) return new Response('Solicitud inválida', { status: 403 });
  if (m[1] === 'ruta' && metodo === 'GET') return ruta(env, email, url);
  if (m[1] === 'perfil' && metodo === 'POST') return guardarPerfil(req, env, email);
  if (m[2]) {
    const mi = misionPorId(m[2]);
    if (!mi) return null;
    if (metodo === 'POST') return marcarMision(req, env, email, mi);
    if (metodo === 'GET') return paginaMision(env, email, mi, url);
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

async function tablaSemana(env, ahora = Date.now()) {
  const desde = new Date(lunesDe(ahora)).toISOString();
  return all(env, `SELECT a.email, SUM(a.puntos) puntos, p.nombre, p.negocio FROM club_avance a JOIN club_perfiles p ON p.email = a.email
    WHERE a.hecho_at >= ? AND p.en_tabla = 1 AND COALESCE(p.nombre, '') <> '' GROUP BY a.email ORDER BY puntos DESC, MIN(a.hecho_at) LIMIT 10`, desde);
}

// ---------- tu ruta ----------
async function ruta(env, email, url, ahora = Date.now()) {
  const [avance, perfil, tabla] = await Promise.all([avanceDe(env, email), perfilDe(env, email), tablaSemana(env, ahora)]);
  const hechas = new Map(avance.map(a => [a.mision, a]));
  const puntos = avance.reduce((s, a) => s + a.puntos, 0);
  const nivel = nivelDe(puntos), racha = rachaDe(avance.map(a => a.hecho_at), ahora);
  const sig = MISIONES.find((m, i) => !hechas.has(m.id) && abierta(i, ahora));
  const proxima = MISIONES.find((m, i) => !abierta(i, ahora));
  const nombre = perfil?.nombre || '';
  const piso = NIVELES[nivel.i].min;
  const desdeNivel = nivel.siguiente ? Math.min(100, Math.round(100 * (puntos - piso) / (nivel.siguiente.min - piso))) : 100;
  const estado = (m, i) => hechas.has(m.id) ? `<span class="cb-ok">${CHECK}Hecha</span>`
    : abierta(i, ahora) ? '<span class="cb-abierta">Abierta</span>' : `<span class="cb-cerrada">Abre el ${esc(fecha(abreEn(i), { day: 'numeric', month: 'long' }))}</span>`;
  const etapas = ETAPAS.map(e => `<section class="cb-etapa"><h3>${esc(e.nombre)} <span>${esc(e.frase)}</span></h3><ul>${MISIONES.map((m, i) => [m, i]).filter(([m]) => m.etapa === e.id).map(([m, i]) =>
    `<li>${abierta(i, ahora) ? `<a href="${BASE}/mision/${m.id}/">${esc(m.titulo)}</a>` : `<span class="cb-gris">${esc(m.titulo)}</span>`}${estado(m, i)}</li>`).join('')}</ul></section>`).join('');
  const antes = ahora < ABRE ? `<p class="cb-aviso">La ruta completa abre el <b>${esc(fecha(ABRE))}</b>. Mientras, empieza con la misión 1: queda contada.</p>` : '';
  const filaTabla = (t, i) => `<li${t.email === email ? ' class="cb-yo"' : ''}><span>${i + 1}</span><b>${esc(t.nombre)}</b><em>${esc(t.negocio || '')}</em><strong>${t.puntos}</strong></li>`;
  const guardado = url.searchParams.get('perfil') === '1' ? '<p class="cb-guardado" role="status">Listo, guardamos tu perfil.</p>' : '';
  const cuerpo = `<section class="cb-ruta"><div class="marco">
  <div class="cb-top">
    <div>
      <p class="cb-migas"><a href="/learn/">Vorka Learn</a> / Club Negocio Lleno</p>
      <h1 class="cb-h1">${nombre ? `Hola, ${esc(nombre)}` : 'Tu ruta'}</h1>
      ${antes}
    </div>
    <a class="cb-liga" href="${BASE}/salir/">Salir</a>
  </div>
  <div class="cb-resumen">
    <div><span>Nivel</span><b>${esc(nivel.nombre)}</b><small>${nivel.siguiente ? `Te faltan ${nivel.faltan} puntos para ${esc(nivel.siguiente.nombre)}` : 'Llegaste al último nivel'}</small><i class="cb-barra"><i style="width:${desdeNivel}%"></i></i></div>
    <div><span>Puntos</span><b>${puntos}</b><small>${hechas.size} de ${MISIONES.length} misiones</small></div>
    <div><span>Racha</span><b>${racha} ${racha === 1 ? 'semana' : 'semanas'}</b><small>Semanas seguidas con una misión hecha</small></div>
  </div>
  ${sig ? `<a class="cb-siguiente" href="${BASE}/mision/${sig.id}/"><span>Tu siguiente misión</span><b>${esc(sig.titulo)}</b><small>${esc(sig.ganas)}</small><em>Empezar ${FLECHA}</em></a>`
    : `<div class="cb-siguiente cb-al-dia"><span>Vas al día</span><b>${proxima ? `La siguiente misión abre el ${esc(fecha(abreEn(indiceDe(proxima.id))))}` : 'Terminaste la ruta'}</b><small>${proxima ? 'Mientras, comparte en el grupo cómo te fue.' : 'Sigue con tu sistema de cada semana y cuéntanos en el grupo cómo vas.'}</small></div>`}
  <div class="cb-g">
    <div><h2 class="cb-h2">La ruta</h2>${etapas}</div>
    <aside>
      <section class="cb-panel"><h2 class="cb-h2">Tabla de la semana</h2>
        ${tabla.length ? `<ol class="cb-tabla">${tabla.map(filaTabla).join('')}</ol>` : '<p class="cb-gris">Todavía nadie suma puntos esta semana. La primera misión que hagas te pone aquí.</p>'}
        <p class="cb-nota">Se reinicia cada lunes. Salen quienes pusieron su nombre en su perfil.</p></section>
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
async function paginaMision(env, email, mi, url, ahora = Date.now()) {
  const i = indiceDe(mi.id), etapa = ETAPAS.find(e => e.id === mi.etapa);
  const titulo = `${mi.titulo} · Club Negocio Lleno`, ruta_ = `${BASE}/mision/${mi.id}/`;
  if (!abierta(i, ahora)) return pagina({ titulo, ruta: ruta_, noindex: true, comunidad: false, head: `<style>${CSS}</style>`, headers: { 'cache-control': 'no-store' },
    cuerpo: `<section class="cb-entrar"><div class="marco"><div class="t-form cb-caja"><h1 class="cb-h1">${esc(mi.titulo)}</h1><p class="cb-sub">Esta misión abre el ${esc(fecha(abreEn(i)))}. Te avisamos en el grupo.</p><a class="btn cb-btn2" href="${BASE}/ruta/">Volver a mi ruta</a></div></div></section>` });
  const hecha = await one(env, 'SELECT * FROM club_avance WHERE email = ? AND mision = ?', email, mi.id);
  const sig = MISIONES[i + 1] && abierta(i + 1, ahora) ? MISIONES[i + 1] : null;
  const error = url.searchParams.get('error') || '';
  const recien = url.searchParams.get('hecha') === '1' && hecha;
  const copiable = (id, t) => `<div class="cb-copia"><pre id="${id}">${esc(t)}</pre><button type="button" class="btn cb-btn2 cb-copiar" data-copia="${id}">Copiar</button></div>`;
  const cuerpo = `<section class="cb-mision"><div class="marco">
  <p class="cb-migas"><a href="${BASE}/ruta/">Tu ruta</a> / ${esc(etapa.nombre)} / Misión ${i + 1} de ${MISIONES.length}</p>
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
      ${hecha ? `<p class="cb-ok">${CHECK}${hecha.puntos} puntos · ${esc(fecha(Date.parse(hecha.hecho_at), { day: 'numeric', month: 'long' }))}</p>` : `<p class="cb-nota">${PUNTOS_MISION} puntos${aTiempo(i, ahora) ? `, +${PUNTOS_A_TIEMPO} si la haces esta semana` : ''}.</p>`}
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

async function marcarMision(req, env, email, mi, ahora = Date.now()) {
  const i = indiceDe(mi.id), ruta_ = `${BASE}/mision/${mi.id}/`;
  if (!abierta(i, ahora)) return redirige(ruta_);
  const f = await req.formData().catch(() => null);
  const prueba = String(f?.get('prueba') || '').trim().slice(0, 1500);
  if (prueba.length < 15) return redirige(`${ruta_}?error=${encodeURIComponent('Cuéntanos un poco más de cómo quedó (mínimo 15 letras).')}#prueba`);
  const ya = await one(env, 'SELECT 1 FROM club_avance WHERE email = ? AND mision = ?', email, mi.id);
  if (ya) await run(env, 'UPDATE club_avance SET prueba = ? WHERE email = ? AND mision = ?', prueba, email, mi.id);   // los puntos no cambian
  else {
    const t = aTiempo(i, ahora);
    await run(env, 'INSERT OR IGNORE INTO club_avance (email, mision, prueba, puntos, a_tiempo, hecho_at) VALUES (?,?,?,?,?,?)',
      email, mi.id, prueba, PUNTOS_MISION + (t ? PUNTOS_A_TIEMPO : 0), t ? 1 : 0, new Date(ahora).toISOString());
  }
  return redirige(`${ruta_}?hecha=1#prueba`);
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
.cb-siguiente{display:grid;gap:4px;margin-top:16px;padding:20px 22px;border-radius:var(--r);background:var(--fg);color:#fff;text-decoration:none}
.cb-siguiente span{font-size:13.5px;opacity:.75}.cb-siguiente b{font-size:22px;letter-spacing:-.02em}.cb-siguiente small{opacity:.8}.cb-siguiente em{font-style:normal;font-weight:700;margin-top:6px;display:inline-flex;gap:6px;align-items:center}
.cb-siguiente svg,.cb-liga svg,.cb-caja .btn svg{width:18px;height:18px;flex:none}
.cb-al-dia{background:var(--card);color:var(--fg);border:1px solid var(--line)}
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
`;

const SCRIPT = `(function(){
  document.addEventListener('click',function(e){var b=e.target.closest('[data-copia]');if(!b)return;var t=document.getElementById(b.getAttribute('data-copia'));if(!t||!navigator.clipboard)return;
    navigator.clipboard.writeText(t.textContent).then(function(){var x=b.textContent;b.textContent='Copiado';setTimeout(function(){b.textContent=x;},1800);});});
})();`;
