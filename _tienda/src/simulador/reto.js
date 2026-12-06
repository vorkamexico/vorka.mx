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
    const id = azarTexto(8), codigo = `GRUPO-${azarTexto(6)}`;
    try {
      await env.DB.batch([
        env.DB.prepare(`INSERT INTO codigos_descuento (codigo, pct, meses, solo_mensual, activo, desde, hasta, max_usos, max_por_app, nombre, sus_apps)
          VALUES (?, ?, NULL, 0, 1, NULL, ?, ?, NULL, ?, '')`).bind(codigo, RETO.pct, hasta, RETO.usos, `Reto ${sim.APP}`),
        env.DB.prepare('INSERT INTO retos (id, app, semilla, nombre, email, codigo, hasta) VALUES (?,?,?,?,?,?,?)').bind(id, sim.APP, semilla, nombre, email || null, codigo, hasta),
        env.DB.prepare('INSERT INTO reto_jugadas (reto_id, nombre, aciertos, a2, segundos, creador) VALUES (?,?,?,?,?,1)').bind(id, nombre, aciertos, a2, segundos),
      ]);
      return Response.json({ id, liga: `${env.SITE_URL}/reto/${id}/`, codigo, pct: RETO.pct, premio: RETO.premioCompras, hasta });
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
    script: `window.SD=${JSON.stringify(datos).replace(/</g, '\\u003c')};${MOTOR.JS}`,
    cuerpo: `<div class="sg rt" style="--pm:${color};--pm-s:color-mix(in srgb,${color} 11%,#fff)">
<section class="sg-hero"><div class="marco">
  <nav class="t-volver" aria-label="Ruta"><a href="/reto/">Reto Vorka</a> / ${esc(g.examen)}</nav>
  <h1 class="t-h1">${esc(reto.nombre)} sacó <span class="rt-m">${creador.aciertos} de ${N_GRATIS}</span> en el simulacro ${esc(g.examen)}. ¿Le ganas?</h1>
  <p class="t-lead">Son las mismas ${N_GRATIS} preguntas que contestó. Gratis, sin cuenta y sin tarjeta; al final ves en qué lugar quedaste.</p>
</div></section>
<section class="sg-zona"><div class="marco sg-g">
  <div class="sg-quiz"><div class="sd-caja">${MOTOR.HTML}</div></div>
  <div class="sg-lado">
    <div class="rt-tabla"><h2>Tabla del reto</h2><ol>${tabla.slice(0, 10).map(fila).join('')}</ol>${tabla.length > 10 ? `<p class="rt-mas">y ${tabla.length - 10} más</p>` : ''}</div>
    ${vigente(reto) ? `<div class="rt-grupo"><b>Compren juntos y paguen menos</b><p>Con el código <span class="rt-cod">${esc(reto.codigo)}</span> cada quien paga ${RETO.pct} % menos el ${esc(g.nombre)}. Vence el ${new Date(reto.hasta).toLocaleDateString('es-MX', { day: 'numeric', month: 'long', timeZone: 'America/Mexico_City' })}.</p>
      <a class="btn acento" href="${RUTA}/?plan=paquete&cupon=${encodeURIComponent(reto.codigo)}#comprar">Usar el código ${FLECHA}</a></div>` : ''}
    ${tarjeta}
  </div>
</div></section>
<section class="t-sec suave"><div class="marco"><p class="t-nota">Simulacro de práctica de Vorka México con preguntas originales. No estamos afiliados ${esc(g.org)}. En la tabla solo se ve tu primer nombre y tus aciertos.</p></div></section>
${barra}
</div>`,
  });
}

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
    cuerpo: `<div class="ri">
<section class="ri-hero"><div class="marco">
  <h1 class="ri-h1"><span>Retas a tus amigos,</span> estudian juntos y <em>pagan menos</em></h1>
  <p class="t-lead">Haz el simulacro gratis de tu examen y manda la liga a tus amigos: contestan las mismas ${N_GRATIS} preguntas y ven quién sacó más. Si compran el simulador con el código del reto, <b>cada quien paga ${RETO.pct} % menos</b>, y a quien armó el reto le regalamos un simulador completo cuando se juntan ${RETO.premioCompras} compras.</p>
  <p class="ri-bt"><a class="btn acento" href="#examen">Elegir mi examen ${FLECHA}</a></p>
</div></section>

<section class="t-sec"><div class="marco ri-como">
  <div><h2>Haces el simulacro</h2><p>${N_GRATIS} preguntas de tu examen, con el reloj y las pistas de Vorka Wolf. Te toma unos 15 minutos.</p></div>
  <div><h2>Mandas tu reto</h2><p>Al terminar escribes tu nombre y te damos una liga para WhatsApp o tu historia. Tus amigos contestan lo mismo y aparecen en la tabla.</p></div>
  <div><h2>Compran juntos</h2><p>El reto trae un código de grupo: ${RETO.pct} % menos para cada quien durante ${RETO.dias} días. A la ${RETO.premioCompras}.ª compra, tu simulador va de regalo.</p></div>
</div></section>

<section class="t-sec suave" id="examen"><div class="marco">
  <h2 class="h2">¿Para qué examen te preparas?</h2>
  <div class="ri-ex">${lista.map(({ s, p }) => `<a class="ri-e" href="${s.RUTA}/gratis/" style="--pm:${colorDe(s.RUTA.slice(1))}"><b>${esc(GRATIS[s.APP].examen)}</b><span>Simulacro gratis y reto</span><small>Simulador completo: $${Math.round(p.precio_centavos / 100).toLocaleString('es-MX')} MXN</small></a>`).join('')}</div>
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
.ri-hero{padding:clamp(28px,6vw,72px) 0 12px}
.ri-h1{font-family:Inter,system-ui,sans-serif;font-weight:800;letter-spacing:-.035em;line-height:1.04;font-size:clamp(34px,6vw,64px);max-width:900px;margin:0}
.ri-h1 span{font-weight:300}.ri-h1 em{font-style:normal;color:var(--morado)}
.ri-hero .t-lead{margin-top:16px;max-width:720px}.ri-bt{margin-top:22px}
.ri-como{display:grid;gap:18px}@media(min-width:860px){.ri-como{grid-template-columns:repeat(3,1fr)}}
.ri-como div{background:var(--card);color:var(--fg);border:1px solid var(--line);border-radius:var(--r);padding:20px 22px}
.ri-como h2{margin:0 0 6px;font-size:19px;letter-spacing:-.015em}.ri-como p{margin:0;color:var(--fg-2);font-size:15.5px}
.ri-ex{margin-top:20px;display:grid;gap:12px;grid-template-columns:repeat(auto-fill,minmax(220px,1fr))}
.ri-e{display:grid;gap:3px;padding:16px 18px;border-radius:var(--r);background:var(--card);border:1px solid var(--line);border-top:3px solid var(--pm);color:var(--fg);text-decoration:none}
.ri-e b{font-size:19px;letter-spacing:-.01em}.ri-e span{color:var(--fg-2);font-size:15px}.ri-e small{color:var(--fg-2);font-size:13.5px;margin-top:4px}
.ri-e:hover{border-color:var(--pm)}
`;

// ---------- panel de Vorka OS (Tienda › Reto Vorka): resumen, retos recientes y moderar nombres ----------
// Nunca manda correos al panel: solo si quien retó dejó correo (para el premio). `por` = quien del equipo hizo el cambio.
export async function retosPanel(env, ahora = Date.now()) {
  const hace7 = new Date(ahora - 7 * DIA).toISOString(), hace30 = new Date(ahora - 30 * DIA).toISOString();
  const [r, j, c, retos] = await Promise.all([
    one(env, `SELECT COUNT(*) AS total, SUM(creado >= ?) AS d7, SUM(creado >= ?) AS d30, SUM(premio_at IS NOT NULL) AS premios FROM retos`, hace7, hace30),
    one(env, `SELECT SUM(creador = 0) AS amigos, SUM(creador = 0 AND creado >= ?) AS amigos7 FROM reto_jugadas`, hace7),
    one(env, `SELECT COUNT(*) AS compras, COALESCE(SUM(monto_centavos), 0) AS centavos, SUM(paid_at >= ?) AS compras7
      FROM orders WHERE estado = 'paid' AND monto_centavos > 0 AND descuento_codigo LIKE 'GRUPO-%'`, hace7),
    all(env, `SELECT r.id, r.app, r.nombre, r.codigo, r.creado, r.hasta, r.premio_at, (r.email IS NOT NULL) AS con_correo, COALESCE(c.usos, 0) AS compras, c.activo,
      (SELECT COUNT(*) FROM reto_jugadas j WHERE j.reto_id = r.id) AS jugadas
      FROM retos r LEFT JOIN codigos_descuento c ON c.codigo = r.codigo ORDER BY r.creado DESC LIMIT 60`),
  ]);
  const ids = retos.map(x => x.id);
  const jug = ids.length ? await all(env, `SELECT id, reto_id, nombre, aciertos, a2, creador, creado FROM reto_jugadas WHERE reto_id IN (${ids.map(() => '?').join(',')})
    ORDER BY reto_id, aciertos DESC, a2 DESC, id ASC`, ...ids) : [];
  const total = r?.total || 0, amigos = j?.amigos || 0;
  return {
    reglas: { ...RETO },
    resumen: { retos: total, retos7: r?.d7 || 0, retos30: r?.d30 || 0, amigos, amigos7: j?.amigos7 || 0,
      amigos_por_reto: total ? Math.round(10 * amigos / total) / 10 : 0, compras: c?.compras || 0, compras7: c?.compras7 || 0,
      cobrado_centavos: c?.centavos || 0, premios: r?.premios || 0 },
    retos: retos.map(x => ({ ...x, con_correo: !!x.con_correo, vigente: Date.parse(x.hasta) > ahora && x.activo !== 0, url: `${env.SITE_URL}/reto/${x.id}/`,
      tabla: jug.filter(y => y.reto_id === x.id).map(({ reto_id, ...y }) => ({ ...y, creador: !!y.creador })) })),
  };
}

// Borrar el nombre de una jugada: la de un amigo se quita de la tabla; la de quien retó se cambia por «Anónimo» (el reto sigue)
export async function borrarJugadaReto(env, id, { por = '' } = {}) {
  const j = Number.isInteger(id) ? await one(env, 'SELECT id, reto_id, creador FROM reto_jugadas WHERE id = ?', id) : null;
  if (!j) throw new Error('Esa jugada ya no existe.');
  if (j.creador) {
    await env.DB.batch([
      env.DB.prepare(`UPDATE reto_jugadas SET nombre = 'Anónimo' WHERE id = ?`).bind(j.id),
      env.DB.prepare(`UPDATE retos SET nombre = 'Anónimo' WHERE id = ?`).bind(j.reto_id),
    ]);
  } else await run(env, 'DELETE FROM reto_jugadas WHERE id = ?', j.id);
  console.log('reto: jugada borrada', j.reto_id, j.id, por ? 'por equipo' : '');
  return { ok: true, anonimo: !!j.creador };
}

// Borrar un reto completo: su página deja de existir y su código de grupo deja de servir
export async function borrarRetoPanel(env, id, { por = '' } = {}) {
  const r = ID_RETO.test(String(id)) ? await one(env, 'SELECT id, codigo FROM retos WHERE id = ?', id) : null;
  if (!r) throw new Error('Ese reto ya no existe.');
  await env.DB.batch([
    env.DB.prepare('UPDATE codigos_descuento SET activo = 0 WHERE codigo = ?').bind(r.codigo),
    env.DB.prepare('DELETE FROM reto_jugadas WHERE reto_id = ?').bind(r.id),
    env.DB.prepare('DELETE FROM retos WHERE id = ?').bind(r.id),
  ]);
  console.log('reto: borrado', r.id, por ? 'por equipo' : '');
  return { ok: true };
}
