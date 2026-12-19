// Vorka Learn · Cursos: la cuenta. Correo → código de 6 dígitos (simulador_codigos, app 'cursos') → cookie vk_cursos
// (Path=/learn/cursos: la ven la landing y la app). Cualquiera puede crear su cuenta (sin tarjeta ni pago): con ella ve la
// clase gratis de cada curso. Los niveles pagados salen de las órdenes pagadas (inscripciones.js).
import { one, run, iguales, sha256, correoOculto } from '../util.js';
import { hashToken } from '../entrega.js';
import { esc } from '../paginas.js';
import { dentroDelLimite } from '../modelo.js';
import { enviar, marco, P } from '../correo.js';
import { listaCursos } from './catalogo.js';
import { BASE, APP, ICONO, I, documento } from './vista.js';

const APP_ID = 'cursos', COOKIE = 'vk_cursos', DIAS = 90, CODIGO_MIN = 15, CODIGO_INTENTOS = 5;
const codigo6 = () => { const b = new Uint32Array(1); do crypto.getRandomValues(b); while (b[0] >= 4294000000); return String(b[0] % 1e6).padStart(6, '0'); };
const b64 = s => btoa(unescape(encodeURIComponent(s))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const deB64 = s => { try { return decodeURIComponent(escape(atob(s.replace(/-/g, '+').replace(/_/g, '/')))); } catch { return ''; } };
const correoValido = e => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);
export const redirige = (a, headers = {}) => new Response(null, { status: 303, headers: { location: a, 'cache-control': 'no-store', ...headers } });

// Solo rutas de la app: nada de dominios externos ni «//».
export const sigueSeguro = s => typeof s === 'string' && s.startsWith(`${BASE}/`) && !s.includes('//') && !s.includes('\\') && s.length < 300 ? s : `${APP}/`;

async function cookieCursos(env, email, ahora = Date.now()) {
  const exp = ahora + DIAS * 864e5;
  const firma = await hashToken(env, `cursos:${email}:${exp}`);
  return `${COOKIE}=${b64(email)}.${exp}.${firma}; Path=${BASE}; Max-Age=${DIAS * 86400}; HttpOnly; Secure; SameSite=Lax`;
}
export const cookieFuera = `${COOKIE}=; Path=${BASE}; Max-Age=0; HttpOnly; Secure; SameSite=Lax`;

export async function correoDeSesion(env, req, ahora = Date.now()) {
  const v = (req.headers.get('cookie') || '').split(';').map(s => s.trim()).find(s => s.startsWith(`${COOKIE}=`))?.slice(COOKIE.length + 1);
  const [e, exp, firma] = String(v || '').split('.');
  const email = deB64(e || '');
  if (!email || !firma || !(Number(exp) > ahora)) return null;
  return iguales(firma, await hashToken(env, `cursos:${email}:${exp}`)) ? email : null;
}

export async function alumno(env, email) {
  if (!email) return null;
  try { return await one(env, 'SELECT email, creado_at FROM cursos_alumnos WHERE email = ?', email); } catch { return null; }
}

export function mismoOrigen(req, env) {
  const o = req.headers.get('origin');
  return !o || o === new URL(env.SITE_URL || req.url).origin || o === new URL(req.url).origin;
}

export async function entrar(req, env, url, { vista } = {}) {
  const sigueUrl = sigueSeguro(url.searchParams.get('sigue') || '');
  if (req.method !== 'POST') {
    if (await correoDeSesion(env, req)) return redirige(sigueUrl);
    return pantallaEntrar({ sigue: sigueUrl, vista });
  }
  if (!mismoOrigen(req, env)) return pantallaEntrar({ sigue: sigueUrl, vista, error: 'Solicitud inválida. Vuelve a abrir la página.' });
  const f = await req.formData().catch(() => null);
  const sigue = sigueSeguro(String(f?.get('sigue') || sigueUrl));
  const email = String(f?.get('email') || '').trim().toLowerCase().slice(0, 200);
  if (!correoValido(email)) return pantallaEntrar({ sigue, vista, email, error: 'Escribe un correo válido, por ejemplo tu@correo.com.' });
  const ip = await sha256(req.headers.get('cf-connecting-ip') || 'local');

  if (f.get('accion') === 'codigo') {
    if (!(await dentroDelLimite(env, `cursos-cod-ip:${ip}`, 30, 600))) return pantallaEntrar({ sigue, vista, email, codigo: true, error: 'Demasiados intentos. Espera unos minutos.' });
    const cod = String(f.get('codigo') || '').replace(/\D/g, '');
    const fila = await one(env, "SELECT * FROM simulador_codigos WHERE email = ? AND app = ? AND token_hash = 'correo' AND usado_at IS NULL ORDER BY id DESC LIMIT 1", email, APP_ID);
    if (!fila || Date.parse(fila.expira_at) < Date.now()) return pantallaEntrar({ sigue, vista, email, error: 'Ese código ya venció. Pide uno nuevo.' });
    if (fila.intentos >= CODIGO_INTENTOS) return pantallaEntrar({ sigue, vista, email, error: 'Demasiados intentos con ese código. Pide uno nuevo.' });
    if (!iguales(fila.codigo_hash, await hashToken(env, `cursos:cod:${email}:${cod}`))) {
      await run(env, 'UPDATE simulador_codigos SET intentos = intentos + 1 WHERE id = ?', fila.id);
      return pantallaEntrar({ sigue, vista, email, codigo: true, error: 'Ese código no es correcto. Revisa el último correo que te mandamos.' });
    }
    const ahora = new Date().toISOString();
    const usado = await run(env, 'UPDATE simulador_codigos SET usado_at = ? WHERE id = ? AND usado_at IS NULL', ahora, fila.id);
    if (!usado.meta.changes) return pantallaEntrar({ sigue, vista, email, error: 'Ese código ya se usó. Pide uno nuevo.' });
    await run(env, 'INSERT INTO cursos_alumnos (email, origen, ultimo_at) VALUES (?,?,?) ON CONFLICT(email) DO UPDATE SET ultimo_at = excluded.ultimo_at', email, sigue, ahora);
    return redirige(sigue, { 'set-cookie': await cookieCursos(env, email) });
  }

  if (!(await dentroDelLimite(env, `cursos-env-ip:${ip}`, 10, 600)) || !(await dentroDelLimite(env, `cursos-env:${await sha256(email)}`, 3, 600)))
    return pantallaEntrar({ sigue, vista, email, codigo: true, error: 'Ya te mandamos varios códigos. Espera unos minutos y revisa tu correo (también spam).' });
  const cod = codigo6(), ahora = new Date().toISOString();
  await run(env, "UPDATE simulador_codigos SET usado_at = ? WHERE email = ? AND app = ? AND token_hash = 'correo' AND usado_at IS NULL", ahora, email, APP_ID);
  await run(env, "INSERT INTO simulador_codigos (email, app, token_hash, codigo_hash, expira_at) VALUES (?,?,'correo',?,?)",
    email, APP_ID, await hashToken(env, `cursos:cod:${email}:${cod}`), new Date(Date.now() + CODIGO_MIN * 60e3).toISOString());
  let codigoLocal = null;
  try {
    await enviar(env, { para: email, asunto: `${cod} es tu código para entrar a Vorka Learn`, idempotencia: `cursos-cod-${await sha256(email + ahora)}`,
      html: marco('Tu código para entrar', `<p style="${P}">Escribe este código en Vorka Learn para entrar y ver tu clase gratis:</p><table role="presentation" cellpadding="0" cellspacing="0" style="margin:4px 0 22px;width:100%"><tr><td align="center" style="background:#F4F2EF;border-radius:16px;padding:18px 12px"><div style="font-size:34px;font-weight:800;letter-spacing:10px;color:#141114;font-family:'SF Mono',Menlo,Consolas,monospace">${cod}</div><div style="font-size:12.5px;color:#A8A4A9;margin-top:6px">Vence en ${CODIGO_MIN} minutos · un solo uso</div></td></tr></table><p style="${P}">No te pedimos tarjeta: tu cuenta es gratis. Si no fuiste tú, ignora este correo.</p>`, { etiqueta: 'Vorka Learn' }),
      texto: `Tu código para entrar a Vorka Learn: ${cod} (vence en ${CODIGO_MIN} minutos).\n\nTu cuenta es gratis, sin tarjeta. Si no fuiste tú, ignora este correo.` });
  } catch (e) {
    console.error('cursos: correo de código', e?.message);
    // En wrangler dev no corre Vorka OS: el código se muestra en pantalla para poder probar
    if (!String(env.SITE_URL || '').startsWith('http://localhost')) return pantallaEntrar({ sigue, vista, email, error: 'No pudimos mandar el código. Intenta de nuevo en un momento.' });
    codigoLocal = cod;
  }
  return pantallaEntrar({ sigue, vista, email, codigo: true, enviado: true, codigoLocal });
}

const SIN = `<p class="sin"><span>${I.regalo} Gratis</span><span>${I.tarjeta} Sin tarjeta</span><span>${I.correo} Solo tu correo</span></p>`;

// En computadora, a la izquierda: qué te llevas con tu cuenta (en celular se oculta)
const ladoEntrar = () => `<aside class="solo-lado" aria-hidden="true">
  <small class="oc">Vorka Learn · Oleynick Center</small>
  <h2>Tu primera clase, <em>gratis</em></h2>
  <ul>${listaCursos().map(c => `<li><b>${esc(c.titulo)}</b><span>${esc(c.para)} · con ${esc(c.instructora.nombre)}</span></li>`).join('')}</ul>
  <p>Con tu cuenta ves la clase 1 de cada curso completa, guardas tu avance y, si te gusta, eliges tu nivel. Sin tarjeta y sin contraseña.</p>
</aside>`;

function pantallaEntrar({ sigue, vista, email = '', codigo = false, enviado = false, error = '', codigoLocal = null }) {
  const err = error ? `<p class="err" role="alert">${esc(error)}</p>` : '';
  const ocultos = `<input type="hidden" name="email" value="${esc(email)}"><input type="hidden" name="sigue" value="${esc(sigue)}">`;
  const cuerpo = codigo
    ? `<h1 class="pag-t">Revisa tu <b>correo</b></h1>
    <p class="pag-s">${enviado ? `Te mandamos un código de 6 dígitos a <b>${esc(correoOculto(email))}</b>. Vence en ${CODIGO_MIN} minutos.` : 'Escribe el código de 6 dígitos que te mandamos.'}</p>
    <form method="post" class="card solo-f">
      ${codigoLocal ? `<p class="chip gris">Prueba local: ${esc(codigoLocal)}</p>` : ''}
      ${ocultos}<input type="hidden" name="accion" value="codigo">
      <div class="campo"><label for="codigo">Código</label><input class="in codigo" id="codigo" name="codigo" inputmode="numeric" autocomplete="one-time-code" pattern="[0-9]{6}" maxlength="6" required placeholder="000000"></div>
      ${err}<button class="btn mo ancho" type="submit">Entrar ${I.flecha}</button>
    </form>
    <form method="post" class="solo-pie">${ocultos}<input type="hidden" name="accion" value="enviar"><button type="submit" class="liga">Mandarme otro código</button></form>`
    : `<h1 class="pag-t">Crea tu cuenta <b>gratis</b></h1>
    <p class="pag-s">Con tu cuenta ves la primera clase de cada curso completa. Te mandamos un código a tu correo, sin contraseña.</p>
    ${SIN}
    <form method="post" class="card solo-f">
      <input type="hidden" name="accion" value="enviar"><input type="hidden" name="sigue" value="${esc(sigue)}">
      <div class="campo"><label for="email">Tu correo</label><input class="in" id="email" name="email" type="email" autocomplete="email" inputmode="email" required maxlength="200" value="${esc(email)}" placeholder="tu@correo.com"></div>
      ${err}<button class="btn mo ancho" type="submit">Mandarme el código ${I.flecha}</button>
      <p class="nota">Si ya tienes cuenta, es el mismo paso: escribe tu correo y entras.</p>
    </form>
    <p class="solo-pie"><a class="liga" href="${BASE}/">${I.atras} Ver los cursos</a></p>`;
  return documento({ titulo: codigo ? 'Tu código' : 'Crea tu cuenta gratis', tab: '', vista,
    cuerpo: `<div class="solo-dos">${ladoEntrar()}<div class="solo entra"><img class="solo-logo" src="${ICONO}/icono-192.png" alt="" width="72" height="72">${cuerpo}</div></div>` });
}

// Perfil: tu correo, tu nivel en cada curso, instalar la app y salir
export function paginaPerfil({ email, alta, cursos = [], vista }) {
  const desde = alta?.creado_at ? new Date(alta.creado_at).toLocaleDateString('es-MX', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'America/Mexico_City' }) : '';
  const fecha = d => new Date(`${d}T12:00:00Z`).toLocaleDateString('es-MX', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
  return documento({ titulo: 'Perfil', tab: 'cuenta', sesion: email, vista, cuerpo: `<div class="entra">
  <p class="et">Vorka Learn</p><h1 class="pag-t">Tu <b>perfil</b></h1>
  <div class="card" style="margin-top:20px">
    <div class="fila"><div><b>${esc(email)}</b><span>Cuenta${desde ? ` desde el ${desde}` : ''}. Entras con un código a este correo, sin contraseña.</span></div><span class="chip ok">${I.check} Activa</span></div>
  </div>
  <section class="sec"><p class="et">Tus cursos</p><div class="card">
    ${cursos.filter(x => x.inscripcion?.nivel).map(({ curso, inscripcion }) => `<div class="fila"><div><b>${esc(curso.titulo)}</b><span>Nivel ${esc(curso.niveles[inscripcion.nivel].nombre)}${inscripcion.hasta ? ` · acceso hasta el ${fecha(inscripcion.hasta)}` : ''}</span></div><a class="btn2" href="${APP}/${curso.slug}/">Abrir</a></div>`).join('')
      || '<div class="fila"><div><b>Aún no compras un curso</b><span>Con tu cuenta ya puedes ver la clase 1 de cada curso, gratis.</span></div></div>'}
    ${cursos.filter(x => !x.inscripcion?.nivel).map(({ curso }) => `<div class="fila"><div><b>${esc(curso.titulo)}</b><span>Cuenta gratis: clase 1</span></div><a class="btn2" href="${APP}/${curso.slug}/">Ver clase 1</a></div>`).join('')}
    <div class="fila"><div><b>Biblioteca de cursos</b><span>Todo lo que compres aparece aquí, en la misma cuenta.</span></div><a class="btn2" href="${BASE}/">Explorar</a></div>
  </div></section>
  <section class="sec"><p class="et">App</p><div class="card">
    <div class="fila"><div><b>Instala la app</b><span>Ábrela desde tu pantalla de inicio, como cualquier app.</span></div><button class="btn2" type="button" data-instalar hidden>${I.instalar} Instalar</button></div>
    <div class="fila"><div><b>Pagos</b><span>No guardamos tu tarjeta. Tus comprobantes te llegan por correo.</span></div></div>
    <div class="fila"><div><b>Ayuda</b><span>Escríbenos por WhatsApp.</span></div><a class="btn2" href="https://wa.me/528117804869">WhatsApp</a></div>
    <div class="fila"><div><b>Salir</b><span>Para entrar de nuevo solo necesitas tu correo.</span></div><a class="btn2" href="${APP}/salir/">${I.salir} Salir</a></div>
  </div></section>
  <p class="nota" style="margin-top:14px">En iPhone: abre el menú Compartir de Safari y elige «Agregar a inicio».</p>
</div>` });
}
