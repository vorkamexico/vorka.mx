// Reto Vorka (dic 2026): el simulacro gratis se vuelve un reto entre amigos.
// - Quien termina /<simulador>/gratis/ crea un reto (POST /api/reto): recibe vorka.mx/reto/<id>/ para mandar por WhatsApp.
// - Sus amigos abren la liga y contestan LAS MISMAS 10 preguntas (se rearman en el servidor con la semilla del simulacro;
//   el navegador nunca manda preguntas), y al final ven la tabla y en qué lugar quedaron (POST /api/reto/<id>/jugar).
// - Cada reto trae un código de grupo GRUPO-XXXXXX (codigos_descuento): RETO.pct % para cada compra, RETO.dias días,
//   solo en pagos únicos (sus_apps = '': no aplica en planes mensuales).
// - Cuando RETO.premioCompras compras pagadas usan el código, quien creó el reto recibe por correo una liga de regalo del
//   simulador completo (premiosRetos, en el cron de cada hora). Si ya lo tiene, la regala: así el reto sigue corriendo.
// - La tabla solo muestra el primer nombre y los aciertos. El correo es opcional y solo sirve para mandar el premio.
// - Las páginas de reto son noindex (nombres que escribe la gente); la página pública es /reto/ (paginaRetoInicio).
import { esc, pagina } from '../paginas.js';
import { one, all, run, ahoraISO, correoOculto } from '../util.js';
import { enviar, marco, boton, P, SOPORTE } from '../correo.js';
import { FLECHA } from '../marco.generado.js';
import { SITIO, migas } from '../seo.js';
import { crearCortesias } from '../regalos.js';
import { productoPorSlug } from '../modelo.js';
import { MOTOR, mas } from '../demos/simulador.js';
import { GRATIS, N_GRATIS, armarGratis, azarDe, CSS_GRATIS } from './gratis.js';
import { compraSimulador, CSS_COMPRA } from './compra-arriba.js';
import { colorDe } from './instalable.js';
import { CSS_MANADA } from './venta.js';
import { RETO } from './reto-reglas.js';
import { PREFIJO_RETO } from '../descuentos.js';

export { RETO };
const DIA = 864e5;
const LETRAS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const azarTexto = n => [...crypto.getRandomValues(new Uint8Array(n))].map(b => LETRAS[b % LETRAS.length]).join('');
export const ID_RETO = /^[A-Z2-9]{8}$/;

// Primer nombre limpio para la tabla: solo letras, máximo 20, con mayúscula inicial
export function nombreTabla(v) {
  const p = String(v ?? '').normalize('NFC').trim().split(/\s+/)[0] || '';
  const limpio = [...p].filter(c => /[\p{L}\p{M}'-]/u.test(c)).join('').slice(0, 20);
  return limpio ? limpio[0].toLocaleUpperCase('es-MX') + limpio.slice(1).toLocaleLowerCase('es-MX') : '';
}
const entero = (v, min, max) => { const n = Number(v); return Number.isInteger(n) && n >= min && n <= max ? n : null; };
const correoValido = v => typeof v === 'string' && v.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);

// Las 10 preguntas del reto (las mismas que contestó quien lo creó), o null si la semilla ya no arma con el banco actual
export function preguntasReto(sim, semilla) {
  const g = GRATIS[sim.APP];
  if (!g) return null;
  try { return armarGratis(sim, g, azarDe(semilla)); } catch { return null; }
}

// Tabla ordenada: más aciertos a la primera, luego con pista, luego menos tiempo, luego quien llegó antes
export async function tablaReto(env, id) {
  return all(env, `SELECT id, nombre, aciertos, a2, segundos, creador FROM reto_jugadas WHERE reto_id = ?
    ORDER BY aciertos DESC, a2 DESC, COALESCE(segundos, 99999) ASC, id ASC`, id);
}
const vigente = r => Date.parse(r.hasta) > Date.now();

// Llave de quien creó el reto: HMAC del id con DOWNLOAD_TOKEN_SECRET (sin columna nueva). Se guarda en su navegador y
// le deja volver a ver su tabla y su avance al premio, y dejar su correo después de crear el reto.
export async function llaveReto(env, id) {
  const enc = new TextEncoder();
  const k = await crypto.subtle.importKey('raw', enc.encode(env.DOWNLOAD_TOKEN_SECRET || 'vorka-dev'), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return [...new Uint8Array(await crypto.subtle.sign('HMAC', k, enc.encode(`reto:${id}`)))].slice(0, 12).map(b => b.toString(16).padStart(2, '0')).join('');
}
async function esDueno(env, id, llave) {
  if (typeof llave !== 'string' || llave.length !== 24) return false;
  const buena = await llaveReto(env, id);
  let dif = 0; for (let i = 0; i < 24; i++) dif |= buena.charCodeAt(i) ^ llave.charCodeAt(i);
  return dif === 0;
}

// POST /api/reto { app, semilla, nombre, email?, acepto?, aciertos, a2, segundos } → { id, liga, codigo, pct, premio, hasta }
export async function crearReto(request, env, sims, dentroDelLimite) {
  let d; try { d = await request.json(); } catch { d = {}; }
  const sim = sims.find(s => s.APP === d.app);
  if (!sim || !GRATIS[sim.APP]) return Response.json({ error: 'Simulador no encontrado.' }, { status: 404 });
  const semilla = entero(d.semilla, 1, 2147483647), aciertos = entero(d.aciertos, 0, N_GRATIS), a2 = entero(d.a2 ?? 0, 0, N_GRATIS);
  const segundos = entero(Math.round(Number(d.segundos) || 0), 0, 36000);
  const nombre = nombreTabla(d.nombre);
  if (!nombre || nombre.length < 2) return Response.json({ error: 'Escribe tu nombre.' }, { status: 400 });
  if (semilla === null || aciertos === null || a2 === null || aciertos + a2 > N_GRATIS) return Response.json({ error: 'No pudimos leer tu resultado. Vuelve a hacer el simulacro.' }, { status: 400 });
  const email = String(d.email || '').trim().toLowerCase();
  if (email && !correoValido(email)) return Response.json({ error: 'Escribe un correo válido o déjalo vacío.' }, { status: 400 });
  if (email && d.acepto !== true) return Response.json({ error: 'Acepta el aviso de privacidad para mandarte tu premio.' }, { status: 400 });
  if (!preguntasReto(sim, semilla)) return Response.json({ error: 'Ese simulacro ya no está disponible. Haz uno nuevo.' }, { status: 409 });
  const ip = request.headers.get('cf-connecting-ip') || 'sin-ip';
  if (dentroDelLimite && !(await dentroDelLimite(env, `reto:${ip}`, 10, 86400))) return Response.json({ error: 'Ya creaste varios retos hoy. Intenta mañana.' }, { status: 429 });
  const hasta = new Date(Date.now() + RETO.dias * DIA).toISOString();
  for (let i = 0; i < 4; i++) {
    const id = azarTexto(8), codigo = `${PREFIJO_RETO}${azarTexto(6)}`;
    try {
      await env.DB.batch([
        env.DB.prepare(`INSERT INTO codigos_descuento (codigo, pct, meses, solo_mensual, activo, desde, hasta, max_usos, max_por_app, nombre, sus_apps)
          VALUES (?, ?, NULL, 0, 1, NULL, ?, ?, NULL, ?, '')`).bind(codigo, RETO.pct, hasta, RETO.usos, `Reto ${sim.APP}`),
        env.DB.prepare('INSERT INTO retos (id, app, semilla, nombre, email, codigo, hasta) VALUES (?,?,?,?,?,?,?)').bind(id, sim.APP, semilla, nombre, email || null, codigo, hasta),
        env.DB.prepare('INSERT INTO reto_jugadas (reto_id, nombre, aciertos, a2, segundos, creador) VALUES (?,?,?,?,?,1)').bind(id, nombre, aciertos, a2, segundos),
      ]);
      return Response.json({ id, liga: `${env.SITE_URL}/reto/${id}/`, llave: await llaveReto(env, id), codigo, pct: RETO.pct, premio: RETO.premioCompras, hasta });
    } catch (e) { if (!/UNIQUE|PRIMARY/i.test(e?.message || '')) throw e; }
  }
  return Response.json({ error: 'No pudimos crear tu reto. Intenta de nuevo.' }, { status: 500 });
}

// POST /api/reto/<id>/jugar { nombre, aciertos, a2, segundos } → { lugar, total, tabla: [{ n, a, a2, yo, creador }], codigo?, pct }
export async function jugarReto(request, env, id, dentroDelLimite) {
  let d; try { d = await request.json(); } catch { d = {}; }
  const reto = ID_RETO.test(id) ? await one(env, 'SELECT * FROM retos WHERE id = ?', id) : null;
  if (!reto) return Response.json({ error: 'Ese reto no existe.' }, { status: 404 });
  const nombre = nombreTabla(d.nombre), aciertos = entero(d.aciertos, 0, N_GRATIS), a2 = entero(d.a2 ?? 0, 0, N_GRATIS);
  const segundos = entero(Math.round(Number(d.segundos) || 0), 0, 36000);
  if (!nombre || nombre.length < 2) return Response.json({ error: 'Escribe tu nombre.' }, { status: 400 });
  if (aciertos === null || a2 === null || aciertos + a2 > N_GRATIS) return Response.json({ error: 'No pudimos leer tu resultado.' }, { status: 400 });
  const ip = request.headers.get('cf-connecting-ip') || 'sin-ip';
  if (dentroDelLimite && !(await dentroDelLimite(env, `reto-jugar:${ip}`, 40, 86400))) return Response.json({ error: 'Ya jugaste muchos retos hoy. Intenta mañana.' }, { status: 429 });
  const n = await one(env, 'SELECT COUNT(*) AS n FROM reto_jugadas WHERE reto_id = ?', id);
  if (n.n >= RETO.maxJugadas) return Response.json({ error: 'Este reto ya se llenó. Crea el tuyo desde el simulacro gratis.' }, { status: 409 });
  const ins = await run(env, 'INSERT INTO reto_jugadas (reto_id, nombre, aciertos, a2, segundos) VALUES (?,?,?,?,?)', id, nombre, aciertos, a2, segundos);
  const nuevo = (await one(env, 'SELECT MAX(id) AS id FROM reto_jugadas WHERE reto_id = ?', id)).id;
  const tabla = await tablaReto(env, id);
  const lugar = tabla.findIndex(x => x.id === nuevo) + 1;
  return Response.json({
    ok: Boolean(ins.meta.changes), lugar, total: tabla.length,
    tabla: tabla.slice(0, 10).map(x => ({ n: x.nombre, a: x.aciertos, a2: x.a2, yo: x.id === nuevo, creador: !!x.creador })),
    ...(vigente(reto) ? { codigo: reto.codigo, pct: RETO.pct, hasta: reto.hasta } : {}),
  });
}

// GET /api/reto/<id>/mio?llave= → lo que ve quien creó el reto: tabla, compras con su código y si ya dejó correo
export async function miReto(env, id, llave) {
  const reto = ID_RETO.test(id) ? await one(env, 'SELECT r.*, c.usos FROM retos r LEFT JOIN codigos_descuento c ON c.codigo = r.codigo WHERE r.id = ?', id) : null;
  if (!reto || !(await esDueno(env, id, llave))) return Response.json({ error: 'Ese reto no es tuyo.' }, { status: 404 });
  const tabla = await tablaReto(env, id);
  return Response.json({
    nombre: reto.nombre, total: tabla.length, compras: Math.min(reto.usos || 0, RETO.premioCompras), premio: RETO.premioCompras,
    conCorreo: !!reto.email, premioListo: !!reto.premio_at, codigo: reto.codigo, pct: RETO.pct, hasta: reto.hasta, vigente: vigente(reto),
    tabla: tabla.slice(0, 10).map(x => ({ n: x.nombre, a: x.aciertos, creador: !!x.creador })),
  }, { headers: { 'cache-control': 'no-store' } });
}

// POST /api/reto/<id>/correo { llave, email, acepto } → el correo para mandarle su premio, después de crear el reto
export async function correoReto(request, env, id, dentroDelLimite) {
  let d; try { d = await request.json(); } catch { d = {}; }
  if (!ID_RETO.test(id) || !(await esDueno(env, id, d.llave))) return Response.json({ error: 'Ese reto no es tuyo.' }, { status: 404 });
  const email = String(d.email || '').trim().toLowerCase();
  if (!correoValido(email)) return Response.json({ error: 'Escribe un correo válido.' }, { status: 400 });
  if (d.acepto !== true) return Response.json({ error: 'Acepta el aviso de privacidad para mandarte tu premio.' }, { status: 400 });
  const ip = request.headers.get('cf-connecting-ip') || 'sin-ip';
  if (dentroDelLimite && !(await dentroDelLimite(env, `reto-correo:${ip}`, 20, 86400))) return Response.json({ error: 'Intenta más tarde.' }, { status: 429 });
  const r = await run(env, 'UPDATE retos SET email = ? WHERE id = ? AND premio_at IS NULL', email, id);
  if (!r.meta.changes) return Response.json({ error: 'Tu premio ya se mandó.' }, { status: 409 });
  return Response.json({ ok: true });
}

// ---------- premio: a la RETO.premioCompras compra con el código, una liga de regalo del simulador completo ----------
export function correoPremio(env, sim, reto, liga) {
  const titulo = GRATIS[sim.APP]?.nombre || sim.titulo;
  const asunto = `Ganaste un ${titulo} completo con tu reto`;
  const html = marco(asunto, `<p style="${P}">Hola, ${esc(reto.nombre)}:</p>
<p style="${P}">Tus amigos compraron el simulador con el código de tu reto, así que te ganaste un <b>${esc(titulo)} completo</b> de regalo.</p>
<p style="${P}">Esta liga es tuya. Si todavía no tienes el simulador, ábrela y empieza a practicar. Si ya lo tienes, regálasela a quien tú quieras: le da el acceso completo a esa persona.</p>
${boton(liga, 'Abrir mi regalo')}
<p style="${P}">La liga sirve una sola vez. ¿Dudas? Responde este correo o escríbenos por <a href="${SOPORTE.whatsapp}" style="color:#6b2a85;text-decoration:underline">WhatsApp</a>.</p>`, { etiqueta: 'Reto Vorka' });
  const texto = `Hola, ${reto.nombre}:\n\nTus amigos compraron el simulador con el código de tu reto, así que te ganaste un ${titulo} completo de regalo.\n\nSi todavía no lo tienes, abre la liga y empieza a practicar. Si ya lo tienes, regálasela a quien quieras.\n\n${liga}\n\nLa liga sirve una sola vez.`;
  return { asunto, html, texto };
}

export async function premiosRetos(env, sims = []) {
  const filas = await all(env, `SELECT r.*, c.usos FROM retos r JOIN codigos_descuento c ON c.codigo = r.codigo
    WHERE r.premio_at IS NULL AND r.email IS NOT NULL AND c.usos >= ? ORDER BY r.creado LIMIT 20`, RETO.premioCompras);
  let enviados = 0;
  for (const r of filas) {
    const sim = sims.find(s => s.APP === r.app);
    const prod = sim && await productoPorSlug(env, `${r.app}-paquete`).catch(() => null);
    if (!prod) continue;
    // Se aparta primero: si dos crons coinciden, solo uno manda el premio
    const ap = await run(env, 'UPDATE retos SET premio_at = ? WHERE id = ? AND premio_at IS NULL', ahoraISO(), r.id);
    if (!ap.meta.changes) continue;
    try {
      const c = await crearCortesias(env, { product_id: prod.id, cantidad: 1, para: r.nombre, nota: `Premio Reto Vorka ${r.id}`, mensaje: 'Premio del Reto Vorka' });
      await run(env, 'UPDATE retos SET premio_order_id = ? WHERE id = ?', c.id, r.id);
      const m = correoPremio(env, sim, r, c.ligas[0]);
      await enviar(env, { para: r.email, asunto: m.asunto, html: m.html, texto: m.texto, idempotencia: `reto-premio-${r.id}` });
      enviados++;
    } catch (e) {
      console.error('reto: premio', r.id, correoOculto(r.email), e?.message);
      await run(env, 'UPDATE retos SET premio_at = NULL WHERE id = ? AND premio_order_id IS NULL', r.id);
    }
  }
  return { revisados: filas.length, enviados };
}

// ---------- página de un reto: vorka.mx/reto/<id>/ ----------
const fila = (x, k) => `<li${x.creador ? ' class="rt-c"' : ''}><span class="rt-l num">${k + 1}</span><b>${esc(x.nombre)}</b><span class="rt-a num">${x.aciertos}<small> de ${N_GRATIS}</small></span></li>`;

export async function paginaReto(env, id, sims) {
  const reto = ID_RETO.test(id) ? await one(env, 'SELECT * FROM retos WHERE id = ?', id) : null;
  const sim = reto && sims.find(s => s.APP === reto.app);
  const q = sim && preguntasReto(sim, reto.semilla);
  if (!q) return pagina({ titulo: 'Reto no encontrado | Vorka México', ruta: `/reto/${id}/`, noindex: true, status: 404,
    cuerpo: `<section class="t-sec"><div class="marco"><h1 class="t-h1">Este reto ya no está</h1><p class="t-lead" style="margin-top:12px">Puede que la liga esté incompleta o que el reto sea muy viejo. Crea uno nuevo con el simulacro gratis de tu examen.</p><p style="margin-top:22px"><a class="btn acento" href="/reto/">Ver el Reto Vorka ${FLECHA}</a></p></div></section>` });
  const g = GRATIS[sim.APP], RUTA = sim.RUTA;
  const tabla = await tablaReto(env, id);
  const creador = tabla.find(x => x.creador) || { nombre: reto.nombre, aciertos: 0 };
  const { tarjeta, barra } = await compraSimulador(env, { app: sim.APP, nombre: g.nombre, gratis: true,
    nota: vigente(reto) ? `Con el código ${reto.codigo} cada quien paga ${RETO.pct} % menos.` : '' });
  const datos = { gratis: true, reto: { id, de: reto.nombre }, examen: g.examen, secciones: g.secciones, ruta: `${RUTA}/`, mas: mas(),
    cta: `Quiero el ${g.nombre} completo`, r: q.r, lec: q.lec, retoPct: RETO.pct, retoPremio: RETO.premioCompras };
  const color = colorDe(RUTA.slice(1));
  const titulo = `${reto.nombre} te reta: sacó ${creador.aciertos} de ${N_GRATIS} en el simulacro ${g.examen}`;
  return pagina({
    titulo: `${titulo}. ¿Le ganas?`, ruta: `/reto/${id}/`, noindex: true,
    descripcion: `Contesta las mismas ${N_GRATIS} preguntas tipo ${g.examen} y ve en qué lugar quedas. Gratis, sin cuenta y sin tarjeta.`,
    imagen: `${SITIO}/assets/tienda/v3/${sim.APP}-og.jpg`,
    head: `<style>${CSS_MANADA}${MOTOR.CSS}${CSS_GRATIS}${CSS}</style>${CSS_COMPRA}`,
    script: `window.SD=${JSON.stringify(datos).replace(/</g, '\\u003c')};${MOTOR.JS};${JS_MIO}`,
    cuerpo: `<div class="sg rt" style="--pm:${color};--pm-s:color-mix(in srgb,${color} 11%,#fff)">
<section class="sg-zona rt-mio" id="rt-mio" hidden data-id="${id}" data-n="${N_GRATIS}" data-examen="${esc(g.examen)}"></section>
<section class="sg-hero rt-jugar"><div class="marco">
  <nav class="t-volver" aria-label="Ruta"><a href="/reto/">Reto Vorka</a> / ${esc(g.examen)}</nav>
  <h1 class="t-h1">${esc(reto.nombre)} sacó <span class="rt-m">${creador.aciertos} de ${N_GRATIS}</span> en el simulacro ${esc(g.examen)}. ¿Le ganas?</h1>
  <p class="t-lead">Mismas ${N_GRATIS} preguntas, unos 15 minutos. Gratis y sin cuenta.</p>
</div></section>
<section class="sg-zona rt-jugar"><div class="marco sg-g">
  <div class="sg-quiz"><div class="sd-caja">${MOTOR.HTML}</div></div>
  <div class="sg-lado">
    <div class="rt-tabla"><h2>Tabla del reto</h2><ol>${tabla.slice(0, 10).map(fila).join('')}</ol>${tabla.length > 10 ? `<p class="rt-mas">y ${tabla.length - 10} más</p>` : ''}</div>
    ${vigente(reto) ? `<div class="rt-grupo"><b>${RETO.pct} % menos para quien juegue este reto</b><p>Con el código <span class="rt-cod">${esc(reto.codigo)}</span> pagas menos el ${esc(g.nombre)}. Vence el ${new Date(reto.hasta).toLocaleDateString('es-MX', { day: 'numeric', month: 'long', timeZone: 'America/Mexico_City' })}.</p>
      <a class="btn acento" href="${RUTA}/?plan=paquete&cupon=${encodeURIComponent(reto.codigo)}#comprar">Usar el código ${FLECHA}</a></div>` : ''}
    ${tarjeta}
  </div>
</div></section>
<section class="t-sec suave"><div class="marco"><p class="t-nota">Simulacro de práctica de Vorka México con preguntas originales. No estamos afiliados ${esc(g.org)}. En la tabla solo se ve tu primer nombre y tus aciertos.</p></div></section>
${barra}
</div>`,
  });
}

// Panel de quien creó el reto: corre en la página del reto y en /reto/ (lista «Tus retos»). Lee vorka-retos del navegador.
const JS_MIO = `(()=>{let l=[];try{l=JSON.parse(localStorage.getItem('vorka-retos')||'[]')}catch(_){}
const esc=t=>String(t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const lista=document.getElementById('ri-mios');
if(lista&&l.length){lista.hidden=false;lista.querySelector('ul').innerHTML=l.slice(0,6).map(r=>'<li><a href="/reto/'+esc(r.id)+'/"><b>'+esc(r.examen||'Reto')+'</b><span>Sacaste '+esc(r.aciertos)+' · ver tu tabla</span></a></li>').join('')}
const caja=document.getElementById('rt-mio');if(!caja)return;
const id=caja.dataset.id,yo=l.find(r=>r.id===id);if(!yo)return;
fetch('/api/reto/'+id+'/mio?llave='+encodeURIComponent(yo.llave)).then(r=>r.ok?r.json():null).then(j=>{if(!j)return;
const N=+caja.dataset.n,liga=location.origin+'/reto/'+id+'/',ex=caja.dataset.examen;
const txt='Saqué '+(yo.aciertos)+' de '+N+' en el simulacro '+ex+'. ¿Me ganas? Son mis mismas '+N+' preguntas, gratis y sin cuenta:';
const pct=Math.round(100*j.compras/j.premio);
const premio=j.premioListo?'<p class="rt-ok">Ya te mandamos tu simulador de regalo a tu correo.</p>'
 :'<div class="rt-avance"><div class="rt-avance-t"><b>Tu premio</b><span>'+j.compras+' de '+j.premio+' compras con tu código</span></div><i><i style="width:'+Math.max(4,pct)+'%"></i></i>'
 +(j.conCorreo?'<small>Cuando lleguen a '+j.premio+' te mandamos el simulador completo a tu correo.</small>'
 :'<form class="rt-correo" novalidate><small>Deja tu correo para mandarte el simulador cuando lleguen a '+j.premio+'.</small><input name="email" type="email" inputmode="email" placeholder="Tu correo" autocomplete="email" maxlength="254"><label><input type="checkbox" name="acepto"> Acepto el <a href="/privacidad/" target="_blank">aviso de privacidad</a>.</label><button class="btn" type="submit">Guardar mi correo</button><p class="rt-msg" role="status"></p></form>')+'</div>';
caja.innerHTML='<div class="marco"><p class="t-volver">Tu reto</p><h1 class="t-h1">'+(j.total<2?'Todavía nadie juega tu reto':(j.total-1)+(j.total===2?' persona ya jugó':' personas ya jugaron')+' tu reto')+'</h1>'
 +'<p class="t-lead">Mándalo a más amigos: cada quien que lo conteste aparece aquí'+(j.vigente?' y con tu código paga '+j.pct+' % menos el simulador':'')+'.</p>'
 +'<div class="rt-mio-g"><div class="rt-mio-c"><div class="rt-bt"><a class="btn acento" target="_blank" rel="noopener" href="https://wa.me/?text='+encodeURIComponent(txt+' '+liga)+'">Mandar por WhatsApp</a><button class="btn" type="button" data-copiar>Copiar liga</button></div>'+premio+'</div>'
 +'<div class="rt-tabla"><h2>Tu tabla</h2><ol>'+j.tabla.map((x,k)=>'<li'+(x.creador?' class="rt-c"':'')+'><span class="rt-l num">'+(k+1)+'</span><b>'+esc(x.n)+(x.creador?' (tú)':'')+'</b><span class="rt-a num">'+x.a+'<small> de '+N+'</small></span></li>').join('')+'</ol>'+(j.total>10?'<p class="rt-mas">y '+(j.total-10)+' más</p>':'')+'</div></div></div>';
caja.hidden=false;document.querySelectorAll('.rt-jugar').forEach(e=>e.hidden=true);
caja.querySelector('[data-copiar]').onclick=e=>{(navigator.clipboard?navigator.clipboard.writeText(txt+' '+liga):Promise.reject()).then(()=>{e.target.textContent='¡Copiada!'}).catch(()=>{})};
const f=caja.querySelector('.rt-correo');if(f)f.onsubmit=e=>{e.preventDefault();const m=f.querySelector('.rt-msg'),b=f.querySelector('button');
 if(!f.email.value.trim()||!f.email.checkValidity()){m.textContent='Escribe un correo válido.';return}
 if(!f.acepto.checked){m.textContent='Acepta el aviso de privacidad para mandarte tu premio.';return}
 b.disabled=true;fetch('/api/reto/'+id+'/correo',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({llave:yo.llave,email:f.email.value.trim(),acepto:true})}).then(r=>r.json().then(x=>({ok:r.ok,x}))).then(r=>{
  if(!r.ok){m.textContent=(r.x&&r.x.error)||'No se pudo.';b.disabled=false;return}f.outerHTML='<small>Listo. Te lo mandamos a '+esc(f.email.value.trim())+' cuando lleguen a '+j.premio+'.</small>'}).catch(()=>{m.textContent='Sin conexión.';b.disabled=false})};
}).catch(()=>{})})();`;

// ---------- página pública: vorka.mx/reto/ ----------
const FAQ = () => [
  { p: '¿Cuánto cuesta el reto?', r: `Nada. El simulacro de ${N_GRATIS} preguntas y el reto son gratis, sin cuenta y sin tarjeta. Solo pagas si decides comprar el simulador completo.` },
  { p: '¿Qué ven mis amigos de mí?', r: 'Tu primer nombre y cuántos aciertos sacaste. Tu correo, si lo das, solo sirve para mandarte tu premio y nunca se muestra.' },
  { p: '¿Cómo funciona el código de grupo?', r: `Cada reto trae un código. Cada persona que compre el simulador con él paga ${RETO.pct} % menos. Dura ${RETO.dias} días y no se suma con otros descuentos: se aplica el mayor.` },
  { p: '¿Cómo gano el simulador de regalo?', r: `Si al crear tu reto nos dejas tu correo, cuando ${RETO.premioCompras} compras usen tu código te mandamos una liga de regalo del simulador completo. Cuenta también tu compra si usas el código.` },
  { p: '¿Y si ya tengo el simulador?', r: 'La liga de regalo le da el acceso completo a quien la abra. Puedes dársela a un amigo o a tu hermano.' },
  { p: 'Soy maestro u orientador, ¿puedo hacer un reto con mi grupo?', r: 'Sí. Haz el simulacro gratis, crea el reto y comparte la liga en el grupo de WhatsApp del salón. Para precio por volumen escríbenos por WhatsApp.' },
];

export async function paginaRetoInicio(env, sims) {
  const ps = await Promise.all(sims.filter(s => GRATIS[s.APP]).map(async s => ({ s, p: await productoPorSlug(env, `${s.APP}-paquete`).catch(() => null) })));
  const lista = ps.filter(x => x.p);
  const faq = FAQ();
  const ld = [
    { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faq.map(f => ({ '@type': 'Question', name: f.p, acceptedAnswer: { '@type': 'Answer', text: f.r } })) },
    migas('Reto Vorka', '/reto/', []),
  ];
  return pagina({
    titulo: 'Reto Vorka: reta a tus amigos con un simulacro gratis', ruta: '/reto/',
    descripcion: `Haz el simulacro gratis de tu examen, reta a tus amigos con las mismas ${N_GRATIS} preguntas y, si compran juntos el simulador, cada quien paga ${RETO.pct} % menos.`,
    imagen: `${SITIO}/assets/tienda/v3/simuladores-og.jpg`,
    head: `<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script><style>${CSS}</style>`,
    script: JS_MIO,
    cuerpo: `<div class="ri">
<section class="ri-hero"><div class="marco ri-hero-g">
  <div class="ri-hero-t">
    <p class="ri-eti">Reto Vorka · gratis</p>
    <h1 class="ri-h1"><span>¿Quién de tus amigos</span> saca más en el examen?</h1>
    <p class="t-lead">Haces el simulacro gratis de tu examen, mandas tu liga y tus amigos contestan tus mismas ${N_GRATIS} preguntas. Al final, una tabla dice quién ganó.</p>
    <div class="ri-bt"><a class="btn acento" href="#examen">Crear mi reto ${FLECHA}</a><a class="btn" href="#como">Cómo funciona</a></div>
    <p class="ri-mini">Sin cuenta, sin tarjeta y en unos 15 minutos.</p>
  </div>
  <div class="ri-demo" aria-hidden="true">
    <div class="ri-demo-c">
      <div class="ri-demo-h"><img src="/assets/simulador/manada/lobito-canela-morado-festejo.webp" alt="" width="64" height="64"><div><b>Reto de Sofía</b><span>Simulacro PAA · ${N_GRATIS} preguntas</span></div></div>
      <ol class="ri-demo-t">
        <li><span>1</span><b>Diego</b><em>9 de ${N_GRATIS}</em></li>
        <li class="cr"><span>2</span><b>Sofía</b><em>7 de ${N_GRATIS}</em></li>
        <li><span>3</span><b>Ana</b><em>6 de ${N_GRATIS}</em></li>
        <li class="tu"><span>4</span><b>Tú</b><em>Te toca</em></li>
      </ol>
      <p class="ri-demo-p">Con el código del reto, cada quien paga ${RETO.pct} % menos el simulador.</p>
    </div>
    <img class="ri-demo-l" src="/assets/simulador/manada/lobito-gris-azul-festejo.webp" alt="" width="120" height="120">
  </div>
</div></section>

<section class="t-sec" id="ri-mios" hidden><div class="marco"><h2 class="h2">Tus retos</h2><ul class="ri-mios"></ul></div></section>

<section class="t-sec"><div class="marco">
  <h2 class="h2">Todos ganan</h2>
  <div class="ri-gana">
    <div><img src="/assets/simulador/manada/lobito-canela-verde-festejo.webp" alt="" width="84" height="84" loading="lazy"><div><h3>Tus amigos</h3><p>Con el código de tu reto pagan <b>${RETO.pct} % menos</b> el simulador completo durante ${RETO.dias} días.</p></div></div>
    <div><img src="/assets/simulador/manada/vorka-wolf-feliz.webp" alt="" width="84" height="84" loading="lazy"><div><h3>Tú</h3><p>Cuando <b>${RETO.premioCompras} compran</b> con tu código te regalamos el simulador completo. Si ya lo tienes, se lo regalas a quien quieras.</p></div></div>
  </div>
</div></section>

<section class="t-sec suave" id="como"><div class="marco">
  <h2 class="h2">Así funciona</h2>
  <div class="ri-como">
    <div><i class="ri-ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 4h6M12 4v3"/><circle cx="12" cy="14" r="7"/><path d="M12 11v3l2 2"/></svg></i><h3>Haces el simulacro</h3><p>${N_GRATIS} preguntas de tu examen con reloj y las pistas de Vorka Wolf.</p></div>
    <div><i class="ri-ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 3 10 14"/><path d="M21 3l-7 18-4-7-7-4z"/></svg></i><h3>Mandas tu liga</h3><p>Escribes tu nombre y la mandas al grupo por WhatsApp.</p></div>
    <div><i class="ri-ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M17 6h3a3 3 0 0 1-3 4M7 6H4a3 3 0 0 0 3 4"/></svg></i><h3>Ves quién gana</h3><p>Abre tu liga cuando quieras: tu tabla y cuánto te falta para tu premio.</p></div>
  </div>
</div></section>

<section class="t-sec" id="examen"><div class="marco">
  <h2 class="h2">Elige tu examen y empieza</h2>
  <div class="ri-ex">${lista.map(({ s, p }) => `<div class="ri-e" style="--pm:${colorDe(s.RUTA.slice(1))}"><i></i><span class="ri-e-t"><b>${esc(GRATIS[s.APP].examen)}</b><small>Simulador completo $${Math.round(p.precio_centavos / 100).toLocaleString('es-MX')}</small></span><span class="ri-e-a"><a class="ri-e-g" href="${s.RUTA}/gratis/">Retar gratis</a><a class="ri-e-c" href="${s.RUTA}/?plan=paquete#comprar">Comprar</a></span></div>`).join('')}</div>
</div></section>

<section class="ri-banda"><div class="marco ri-banda-g">
  <div><h2>Mándalo al grupo del salón</h2><p>Funciona igual con tus amigos, tus primos o todo tu grupo. Si eres maestro u orientador, también.</p></div>
  <a class="btn ri-banda-b" href="#examen">Crear mi reto ${FLECHA}</a>
</div></section>

<section class="t-sec"><div class="marco">
  <h2 class="h2">Preguntas frecuentes</h2>
  <div class="t-faq" style="margin-top:22px">${faq.map(f => `<details><summary>${esc(f.p)}</summary><div>${esc(f.r)}</div></details>`).join('')}</div>
</div></section>
</div>`,
  });
}

const CSS = `
.rt .rt-m{color:var(--pm)}
.rt-tabla,.rt-grupo{background:var(--card);color:var(--fg);border:1px solid var(--line);border-radius:var(--r);padding:16px 18px;margin-bottom:16px}
.rt-tabla h2{margin:0 0 10px;font-size:17px;letter-spacing:-.01em}
.rt-tabla ol{list-style:none;margin:0;padding:0;display:grid;gap:6px}
.rt-tabla li{display:grid;grid-template-columns:26px 1fr auto;align-items:center;gap:10px;padding:8px 10px;border-radius:10px;background:color-mix(in srgb,var(--fg) 5%,transparent);font-size:15.5px}
.rt-tabla li.rt-c{box-shadow:inset 3px 0 0 var(--pm)}
.rt-l{color:var(--fg-2);font-weight:700}.rt-a{font-weight:750}.rt-a small{font-weight:500;color:var(--fg-2)}
.rt-mas{margin:8px 0 0;color:var(--fg-2);font-size:14px}
.rt-grupo b{font-size:16.5px}.rt-grupo p{margin:6px 0 12px;color:var(--fg-2);font-size:15px}
.rt-cod{font-family:ui-monospace,Menlo,monospace;font-weight:700;color:var(--fg);background:color-mix(in srgb,var(--fg) 8%,transparent);padding:2px 6px;border-radius:6px}
.ri-hero{padding:clamp(24px,5vw,64px) 0 clamp(20px,4vw,48px);overflow:hidden}
.ri-hero-g{display:grid;gap:36px;align-items:center}@media(min-width:960px){.ri-hero-g{grid-template-columns:minmax(0,1.1fr) minmax(0,.9fr);gap:56px}}
.ri-eti{margin:0 0 14px;font-size:14px;font-weight:650;color:var(--morado)}
.ri-h1{font-family:Inter,system-ui,sans-serif;font-weight:800;letter-spacing:-.035em;line-height:1.03;font-size:clamp(36px,5.6vw,66px);margin:0}
.ri-h1 span{display:block;font-weight:300}
.ri-hero .t-lead{margin-top:18px;max-width:560px}
.ri-bt{margin-top:24px;display:flex;flex-wrap:wrap;gap:10px}
.ri-mini{margin:14px 0 0;color:var(--fg-2);font-size:14.5px}
.ri-demo{position:relative;max-width:440px;width:100%;justify-self:center;padding:18px 18px 34px;box-sizing:border-box}
.ri-demo::before{content:"";position:absolute;inset:34px 0 10px 34px;border-radius:24px;background:var(--morado-suave,#efe6f3);transform:rotate(4deg)}
.ri-demo-c{position:relative;background:var(--card);border:1px solid var(--line);border-radius:22px;padding:20px;box-shadow:var(--sombra)}
.ri-demo-h{display:flex;gap:12px;align-items:center;margin-bottom:14px}.ri-demo-h img{width:56px;height:56px;object-fit:contain}
.ri-demo-h b{display:block;font-size:18px;letter-spacing:-.01em}.ri-demo-h span{color:var(--fg-2);font-size:14px}
.ri-demo-t{list-style:none;margin:0;padding:0;display:grid;gap:6px}
.ri-demo-t li{display:grid;grid-template-columns:24px 1fr auto;gap:10px;align-items:center;padding:10px 12px;border-radius:12px;background:color-mix(in srgb,var(--fg) 5%,transparent);font-size:15.5px}
.ri-demo-t span{color:var(--fg-2);font-weight:700}.ri-demo-t em{font-style:normal;font-weight:700}
.ri-demo-t li.cr{box-shadow:inset 3px 0 0 var(--morado)}
.ri-demo-t li.tu{background:transparent;border:1.5px dashed color-mix(in srgb,var(--morado) 55%,transparent)}.ri-demo-t li.tu em{color:var(--morado)}
.ri-demo-p{margin:14px 0 0;font-size:14px;color:var(--fg-2);padding-right:70px}
.ri-demo-l{position:absolute;right:-6px;bottom:-4px;width:104px;height:104px;object-fit:contain}
@media(max-width:520px){.ri-demo-l{width:78px;height:78px;right:-4px}}
.ri-como,.ri-gana{display:grid;gap:14px;margin-top:20px}@media(min-width:860px){.ri-como{grid-template-columns:repeat(3,1fr)}}
@media(min-width:760px){.ri-gana{grid-template-columns:1fr 1fr}}
.ri-como>div,.ri-gana>div{background:var(--card);color:var(--fg);border:1px solid var(--line);border-radius:var(--r);padding:20px 22px}
.ri-gana>div{display:grid;grid-template-columns:72px 1fr;gap:16px;align-items:center}.ri-gana img{width:72px;height:72px;object-fit:contain}
.ri-como h3,.ri-gana h3{margin:0 0 6px;font-size:19px;letter-spacing:-.015em}.ri-como p,.ri-gana p{margin:0;color:var(--fg-2);font-size:15.5px}.ri-gana b{color:var(--fg)}
.ri-ic{display:grid;place-items:center;width:44px;height:44px;border-radius:12px;background:var(--morado-suave,#efe6f3);color:var(--morado);margin-bottom:14px}.ri-ic svg{width:22px;height:22px}
.ri-ex{margin-top:20px;display:grid;gap:10px;grid-template-columns:repeat(auto-fill,minmax(250px,1fr))}
.ri-e{display:grid;grid-template-columns:10px 1fr;gap:14px;align-items:center;padding:16px 18px;border-radius:var(--r);background:var(--card);border:1px solid var(--line);color:var(--fg);text-decoration:none;transition:border-color .15s,transform .15s}
.ri-e>i{width:10px;height:10px;border-radius:50%;background:var(--pm)}
.ri-e-t{display:grid;gap:2px}.ri-e b{font-size:18px;letter-spacing:-.01em}.ri-e small{color:var(--fg-2);font-size:13.5px}
.ri-e:hover{border-color:var(--pm)}
.ri-e-a{grid-column:1/-1;display:grid;grid-template-columns:1fr 1fr;gap:8px}
.ri-e-a a{display:flex;align-items:center;justify-content:center;min-height:42px;border-radius:99px;font-weight:650;font-size:15px;text-decoration:none}
.ri-e-g{background:var(--pm);color:#fff}.ri-e-c{border:1.5px solid var(--line-2,var(--line));color:var(--fg)}.ri-e-c:hover{border-color:var(--fg)}
.ri-banda{background:#3D1A4D;color:#fff;padding:clamp(32px,5vw,56px) 0}
.ri-banda-g{display:grid;gap:18px;align-items:center}@media(min-width:820px){.ri-banda-g{grid-template-columns:1fr auto;gap:40px}}
.ri-banda h2{margin:0;font-size:clamp(24px,3.2vw,34px);letter-spacing:-.025em;color:#fff}.ri-banda p{margin:8px 0 0;color:rgba(255,255,255,.78);max-width:560px}
.ri-banda .ri-banda-b{background:#fff;color:#3D1A4D;border-color:#fff;justify-self:start}
.ri-mios{list-style:none;margin:18px 0 0;padding:0;display:grid;gap:10px;grid-template-columns:repeat(auto-fill,minmax(220px,1fr))}
.ri-mios a{display:grid;gap:2px;padding:14px 16px;border-radius:var(--r);background:var(--card);border:1px solid var(--line);color:var(--fg);text-decoration:none}
.ri-mios a:hover{border-color:var(--morado)}.ri-mios span{color:var(--fg-2);font-size:14.5px}
.rt-mio{padding-top:clamp(16px,4vw,48px)}
.rt-mio .t-h1{margin-top:6px}.rt-mio .t-lead{margin-top:10px;max-width:640px}
.rt-mio-g{display:grid;gap:18px;margin-top:22px;align-items:start}@media(min-width:900px){.rt-mio-g{grid-template-columns:minmax(0,1fr) minmax(0,1fr)}}
.rt-mio-c{display:grid;gap:16px}
.rt-bt{display:grid;gap:10px}@media(min-width:440px){.rt-bt{grid-template-columns:minmax(0,1fr) minmax(0,1fr)}}.rt-bt .btn{justify-content:center;text-align:center;white-space:normal;min-width:0;padding-left:12px;padding-right:12px}.rt-mio-g>*{min-width:0}
.rt-avance{background:var(--card);border:1px solid var(--line);border-radius:var(--r);padding:16px 18px;display:grid;gap:10px}
.rt-avance-t{display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap}.rt-avance-t span{color:var(--fg-2);font-size:15px}
.rt-avance>i{display:block;height:10px;border-radius:99px;background:color-mix(in srgb,var(--fg) 9%,transparent);overflow:hidden}
.rt-avance>i>i{display:block;height:100%;border-radius:99px;background:var(--pm)}
.rt-avance small{color:var(--fg-2);font-size:14px}
.rt-correo{display:grid;gap:8px}.rt-correo input[type=email]{width:100%;box-sizing:border-box;padding:12px 14px;border:1px solid var(--line);border-radius:10px;font:inherit;font-size:16px;background:var(--bg);color:var(--fg)}
.rt-correo label{font-size:14px;color:var(--fg-2)}.rt-correo label a{color:var(--morado)}.rt-msg{margin:0;color:#b42318;font-size:14px}
.rt-ok{margin:0;padding:14px 16px;border-radius:var(--r);background:var(--card);border:1px solid var(--line)}
`;
