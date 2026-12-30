// Simuladores (nov 2026, migración 0087): lo que pasa después del diagnóstico gratis y después del examen real.
//
// 1. Seguimiento del diagnóstico (cron de cada hora, seguimientoDiagnosticos). Solo a quien no compró ese simulador, no se
//    dio de baja y pidió su diagnóstico desde SEGUIMIENTO_DESDE (los de octubre entran una vez por RESCATE, abajo):
//      · no terminó → un correo para retomarlo, 24 h después de pedir su clave;
//      · terminó → a los 2 días, su sección más débil con el consejo de los temas que le tocaron;
//      · 3 días después de ese → un código personal de 10 % que vence en 72 h (codigos_descuento, 1 uso).
//    Solo de 9:00 a 20:59 del centro de México. Cada correo trae /tienda/simulador-baja?i=&s= (GET pide confirmar, POST da
//    de baja: los revisores de correo abren las ligas solos).
// 2. Puntaje real (cron, pedirPuntajes): a quien usó un simulador (compra o liga de regalo) le preguntamos UNA vez cuánto
//    sacó en el examen de verdad, siempre después del correo de la reseña (que sale a los 14 días):
//      · con fecha de examen en su plan de estudio → 7 días después del examen (y nunca antes de 21 días de su compra);
//      · sin fecha → 45 días después de su compra.
//    /tienda/puntaje/<token> guarda puntaje, universidad, si se quedó, comentario y si podemos publicarlo (con su nombre).
//    El equipo lo ve en Vorka OS › Tienda › Reseñas › Puntajes (puntajesPanel).
import { one, all, run, enc, hex, iguales, sha256, aleatorio, ahoraISO, correoOculto } from '../util.js';
import { enviar, marco, boton, esc, P, SOPORTE } from '../correo.js';
import { pagina, aviso } from '../paginas.js';
import { dentroDelLimite } from '../modelo.js';
import { FLECHA, CHECK } from '../marco.generado.js';
import { enMexico } from './estudio.js';

const H = 36e5, DIA = 24 * H;
export const SEGUIMIENTO_DESDE = '2026-11-12T00:00:00.000Z';
// Rescate (pedido del dueño el 17 nov 2026): los diagnósticos de RESCATE.desde a SEGUIMIENTO_DESDE nunca recibieron correos
// (se siguieron a mano). Una sola vez y por lotes, en el mismo horario: quien terminó recibe ya su sección débil (y 3 días después
// su código, como todos); quien no terminó, el de retomarlo. Sin internos (@vorka.mx, «prueba»), sin bajas y sin quien ya compró.
export const RESCATE = { desde: '2026-10-01T00:00:00.000Z', hasta: SEGUIMIENTO_DESDE };
export const SEG = { retomar: 24 * H, tema: 48 * H, oferta: 72 * H, vigencia: 72 * H, ventana: 10 * DIA, pct: 10, lote: 25 };
export const PUNTAJE = { tras_examen: 7 * DIA, minimo: 21 * DIA, sin_fecha: 45 * DIA, ventana: 21 * DIA, lote: 25, desde_compra: 200 * DIA };
export const HORARIO = [9, 20];        // horas del centro de México en que salen estos correos

const enHorario = fecha => { const { hora } = enMexico(fecha); return hora >= HORARIO[0] && hora <= HORARIO[1]; };
const primerNombre = n => String(n || '').trim().split(/\s+/)[0] || '';
const examenDe = sim => (sim.nombre === 'Inglés' ? 'inglés' : sim.nombre === 'PAA' ? 'la PAA' : `el examen ${sim.nombre}`);
// Test de nivel de inglés (ingles-nivel.js): r.nivel va de 0 (antes de A1) a 4 (B2)
const NIVELES_EN = ['un nivel inicial, antes de A1', 'nivel A1 (principiante)', 'nivel A2 (básico)', 'nivel B1 (intermedio)', 'nivel B2 (intermedio alto)'];
const textoResultado = r => (NIVELES_EN[r.nivel] ? NIVELES_EN[r.nivel] : r.prueba ? `${r.global} de ${r.de} a la primera` : r.escala === 'paa' ? `alrededor de ${r.global} puntos (de 200 a 800)` : `alrededor de ${r.global} de ${r.de} aciertos`);
// La prueba gratis de 5 preguntas (página de cada simulador) entra al mismo seguimiento que el diagnóstico (nov 2026)
const queHiciste = r => (NIVELES_EN[r?.nivel] ? 'tu test de nivel' : r?.simulacro ? 'tu simulacro gratis' : r?.prueba ? 'tu prueba gratis' : 'tu diagnóstico');

async function firmar(env, txt) {
  if (!env.DOWNLOAD_TOKEN_SECRET) throw new Error('Falta DOWNLOAD_TOKEN_SECRET');
  const k = await crypto.subtle.importKey('raw', enc.encode(env.DOWNLOAD_TOKEN_SECRET), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return hex(await crypto.subtle.sign('HMAC', k, enc.encode(txt))).slice(0, 32);
}
export const ligaBaja = async (env, id) => `${env.SITE_URL}/tienda/simulador-baja?i=${id}&s=${await firmar(env, `dxbaja:${id}`)}`;

// ¿Ya compró ese simulador? (plan propio o paquete de varios simuladores; no cuentan regalos ni cortesías)
const COMPRO = `EXISTS (SELECT 1 FROM orders o JOIN order_items i ON i.order_id = o.id JOIN products p ON p.id = i.product_id
  WHERE lower(o.email) = d.email AND o.estado = 'paid' AND o.proveedor NOT IN ('regalo', 'cortesia')
    AND (p.slug LIKE d.app || '%' OR p.slug LIKE 'simuladores-%' || replace(d.app, 'simulador-', '') || '%'))`;

// ---------------------------------------------------------------------------------------------------------------------
// Correos del seguimiento
// ---------------------------------------------------------------------------------------------------------------------

const pie = baja => `<p style="${P};color:#8b8790;font-size:13px;text-align:center">Te escribimos porque hiciste la prueba gratis del simulador. Si ya no quieres estos correos, <a href="${esc(baja)}" style="color:#8b8790;text-decoration:underline">avísanos aquí</a>.</p>`;
const pieTexto = baja => `Te escribimos porque hiciste la prueba gratis del simulador. Si ya no quieres estos correos: ${baja}`;

export function correoRetomar(env, sim, d, baja) {
  const n = primerNombre(d.nombre), url = `${env.SITE_URL}${sim.RUTA}/diagnostico/?ya=1`;
  const asunto = `Tu diagnóstico ${sim.nombre} gratis te espera`;
  const html = marco(asunto, `<p style="${P}">Hola${n ? `, ${esc(n)}` : ''}:</p>
<p style="${P}">Empezaste tu diagnóstico gratis para ${esc(examenDe(sim))} y quedó sin terminar. Son 12 preguntas con tutor, y al final ves tu puntaje estimado y dónde puedes ganar más puntos.</p>
<p style="${P}">Para retomarlo, escribe tu correo en la página y te mandamos una clave nueva.</p>
${boton(url, 'Terminar mi diagnóstico')}
<p style="${P}">Si la clave no te llega, revisa spam o promociones, o escríbenos por <a href="${SOPORTE.whatsapp}" style="color:#6b2a85;text-decoration:underline">WhatsApp</a>.</p>
${pie(baja)}`, { etiqueta: 'Diagnóstico gratis' });
  const texto = `Hola${n ? `, ${n}` : ''}:\n\nEmpezaste tu diagnóstico gratis para ${examenDe(sim)} y quedó sin terminar. Son 12 preguntas con tutor, y al final ves tu puntaje estimado y dónde puedes ganar más puntos.\n\nPara retomarlo, escribe tu correo en la página y te mandamos una clave nueva: ${url}\n\n${pieTexto(baja)}`;
  return { asunto, html, texto };
}

// Sección más débil del diagnóstico y los temas que le tocaron de ella, con su consejo del banco
export function temaDebil(sim, d, r) {
  // la prueba gratis guarda directo los temas que falló, con su consejo
  if (r.prueba) return r.temas?.length ? { id: r.reforzar, nombre: r.temas[0].seccion || r.temas[0].nombre, aciertos: null, total: null, temas: r.temas.slice(0, 3) } : null;
  const sec = r.reforzar || r.secciones?.slice().sort((a, b) => a.aciertos / (a.total || 1) - b.aciertos / (b.total || 1))[0]?.id;
  if (!sec) return null;
  const s = (r.secciones || []).find(x => x.id === sec);
  let items = [];
  try { items = (JSON.parse(d.items || '[]').find(x => x.id === sec)?.items) || []; } catch { }
  const vistos = new Set(), temas = [];
  for (const id of items) {
    const t = sim.BANCO.REACTIVOS.find(x => x.id === id)?.tema;
    const info = t && sim.BANCO.TEMAS[t];
    if (info?.consejo && !vistos.has(t)) { vistos.add(t); temas.push({ nombre: info.nombre, consejo: info.consejo }); }
  }
  return { id: sec, nombre: s?.nombre || sim.BANCO.SECCIONES.find(x => x.id === sec)?.nombre || sec, aciertos: s?.aciertos ?? null, total: s?.total ?? null, temas: temas.slice(0, 3) };
}

export function correoTema(env, sim, d, r, baja) {
  const n = primerNombre(d.nombre), t = temaDebil(sim, d, r);
  const url = `${env.SITE_URL}${sim.RUTA}/?plan=paquete#comprar`;
  const asunto = t ? `Cómo subir en ${t.nombre} para ${examenDe(sim)}` : `Tu siguiente paso para ${examenDe(sim)}`;
  const temasHtml = t?.temas.length ? t.temas.map(x => `<p style="${P};margin-bottom:6px"><b>${esc(x.nombre)}</b></p><p style="${P}">${esc(x.consejo)}</p>`).join('') : '';
  const html = marco(asunto, `<p style="${P}">Hola${n ? `, ${esc(n)}` : ''}:</p>
<p style="${P}">En ${queHiciste(r)} sacaste <b>${esc(textoResultado(r))}</b>.${t ? ` Donde más puntos puedes ganar es <b>${esc(t.nombre)}</b>${t.total ? ` (acertaste ${t.aciertos} de ${t.total})` : ''}.` : ''}</p>
${temasHtml ? `<p style="${P}">Estos son los temas de ${esc(t.nombre)} que te tocaron, con un consejo para cada uno:</p>${temasHtml}` : ''}
<p style="${P}">Un consejo solo sirve si lo practicas. En el plan Completo del ${esc(sim.titulo)} entrenas ${t ? esc(t.nombre) : 'cada sección'} por tema, todas las veces que quieras, con un tutor que te da una pista cuando fallas. Además haces 2 exámenes completos como el real y armas tu plan de estudio hasta la fecha de tu examen.</p>
${boton(url, 'Ver el plan Completo')}
<p style="${P}">¿Dudas? Responde este correo o escríbenos por <a href="${SOPORTE.whatsapp}" style="color:#6b2a85;text-decoration:underline">WhatsApp</a>.</p>
${pie(baja)}`, { etiqueta: 'Diagnóstico gratis' });
  const texto = `Hola${n ? `, ${n}` : ''}:\n\nEn ${queHiciste(r)} sacaste ${textoResultado(r)}.${t ? ` Donde más puntos puedes ganar es ${t.nombre}.` : ''}\n\n${t?.temas.length ? `${t.temas.map(x => `${x.nombre}: ${x.consejo}`).join('\n\n')}\n\n` : ''}En el plan Completo entrenas ${t ? t.nombre : 'cada sección'} por tema con tutor, haces 2 exámenes completos como el real y armas tu plan de estudio: ${url}\n\n${pieTexto(baja)}`;
  return { asunto, html, texto };
}

const fechaHora = iso => new Date(iso).toLocaleString('es-MX', { timeZone: 'America/Mexico_City', weekday: 'long', day: 'numeric', month: 'long', hour: 'numeric', minute: '2-digit' });

export function correoOferta(env, sim, d, r, codigo, hasta, baja) {
  const n = primerNombre(d.nombre), url = `${env.SITE_URL}${sim.RUTA}/?plan=paquete&cupon=${encodeURIComponent(codigo)}#comprar`;
  const asunto = `Tu ${SEG.pct} % para el ${sim.titulo} vence en 3 días`;
  const html = marco(asunto, `<p style="${P}">Hola${n ? `, ${esc(n)}` : ''}:</p>
<p style="${P}">Hace unos días hiciste ${queHiciste(r)} de ${esc(examenDe(sim))} y sacaste ${esc(textoResultado(r))}. Si quieres prepararte en serio, te dejamos un código personal con <b>${SEG.pct} % de descuento</b> en el ${esc(sim.titulo)}:</p>
<table role="presentation" cellpadding="0" cellspacing="0" style="margin:4px 0 22px;width:100%"><tr><td align="center" style="background:#F4F2EF;border-radius:16px;padding:18px 12px"><div style="font-size:26px;font-weight:800;letter-spacing:4px;color:#141114;font-family:'SF Mono',Menlo,Consolas,monospace">${esc(codigo)}</div><div style="font-size:12.5px;color:#8b8790;margin-top:6px">Vence el ${esc(fechaHora(hasta))} · un solo uso</div></td></tr></table>
<p style="${P}">El botón ya lo lleva escrito. Puedes pagar con tarjeta u OXXO, y entras en cuanto se confirma el pago.</p>
${boton(url, `Usar mi ${SEG.pct} %`)}
<p style="${P}">Si no es para ti, no pasa nada: este es el último correo de tu diagnóstico.</p>
${pie(baja)}`, { etiqueta: 'Diagnóstico gratis' });
  const texto = `Hola${n ? `, ${n}` : ''}:\n\nHace unos días hiciste ${queHiciste(r)} de ${examenDe(sim)} y sacaste ${textoResultado(r)}. Te dejamos un código personal con ${SEG.pct} % de descuento en el ${sim.titulo}: ${codigo}\n\nVence el ${fechaHora(hasta)} y es de un solo uso. Úsalo aquí: ${url}\n\nSi no es para ti, no pasa nada: este es el último correo de tu diagnóstico.\n\n${pieTexto(baja)}`;
  return { asunto, html, texto };
}

// Código personal: DX-XXXXXX (sin 0/O/1/I para que se lea bien)
const LETRAS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
export const codigoDx = () => 'DX-' + [...crypto.getRandomValues(new Uint8Array(6))].map(b => LETRAS[b % LETRAS.length]).join('');

// ---------------------------------------------------------------------------------------------------------------------
// Cron: seguimiento del diagnóstico
// ---------------------------------------------------------------------------------------------------------------------

export async function seguimientoDiagnosticos(env, ahora = new Date(), sims = []) {
  const out = { revisados: 0, retomar: 0, tema: 0, oferta: 0, fallidos: 0 };
  if (!enHorario(ahora)) return out;
  const t = ahora.getTime(), iso = x => new Date(x).toISOString();
  const desde = SEGUIMIENTO_DESDE > iso(t - SEG.ventana) ? SEGUIMIENTO_DESDE : iso(t - SEG.ventana);
  // Desde RESCATE.desde: las ventanas de cada paso (por fecha de pedido, de término o del correo anterior) ya dejan fuera lo viejo;
  // lo rescatado entra por las dos listas de abajo y de ahí sigue solo (su código 3 días después de su sección débil)
  const base = `d.seg_baja_at IS NULL AND d.created_at >= '${RESCATE.desde}' AND NOT ${COMPRO}
    AND lower(d.email) NOT LIKE '%@vorka.mx' AND lower(d.email) NOT LIKE '%prueba%'`;
  const viejos = `${base} AND d.created_at < '${RESCATE.hasta}' AND d.seg_retomar_at IS NULL AND d.seg_tema_at IS NULL`;
  const [retomar, tema, oferta, rescateRetomar, rescateTema] = await Promise.all([
    all(env, `SELECT d.* FROM simulador_diagnosticos d WHERE ${base} AND d.terminado_at IS NULL AND d.seg_retomar_at IS NULL
      AND d.created_at BETWEEN ? AND ? ORDER BY d.created_at LIMIT ?`, desde, iso(t - SEG.retomar), SEG.lote),
    all(env, `SELECT d.* FROM simulador_diagnosticos d WHERE ${base} AND d.resultado IS NOT NULL AND d.seg_tema_at IS NULL
      AND d.terminado_at BETWEEN ? AND ? ORDER BY d.terminado_at LIMIT ?`, desde, iso(t - SEG.tema), SEG.lote),
    all(env, `SELECT d.* FROM simulador_diagnosticos d WHERE ${base} AND d.resultado IS NOT NULL AND d.seg_oferta_at IS NULL
      AND d.seg_tema_at BETWEEN ? AND ? ORDER BY d.seg_tema_at LIMIT ?`, iso(t - SEG.ventana), iso(t - SEG.oferta), SEG.lote),
    all(env, `SELECT d.* FROM simulador_diagnosticos d WHERE ${viejos} AND d.terminado_at IS NULL ORDER BY d.created_at LIMIT ?`, SEG.lote),
    all(env, `SELECT d.* FROM simulador_diagnosticos d WHERE ${viejos} AND d.resultado IS NOT NULL ORDER BY d.terminado_at LIMIT ?`, SEG.lote),
  ]);
  out.revisados = retomar.length + tema.length + oferta.length + rescateRetomar.length + rescateTema.length;
  const sim = d => sims.find(s => s.APP === d.app);

  // Aparta el paso (si otra corrida ya lo tomó, no entra) y lo regresa si el correo falla
  const paso = async (d, col, armar, extra = async () => {}, deshacer = async () => {}) => {
    const s = sim(d); if (!s) return false;
    const marca = iso(t);
    const u = await run(env, `UPDATE simulador_diagnosticos SET ${col} = ?, updated_at = ? WHERE id = ? AND ${col} IS NULL`, marca, marca, d.id);
    if (!u.meta.changes) return false;
    try {
      const datos = await extra(s);
      const c = await armar(s, await ligaBaja(env, d.id), datos);
      await enviar(env, { para: d.email, asunto: c.asunto, html: c.html, texto: c.texto, idempotencia: `dx-seg-${col}-${d.id}` });
      return true;
    } catch (e) {
      out.fallidos++; console.error('seguimiento dx', col, d.id, correoOculto(d.email), e?.message);
      await run(env, `UPDATE simulador_diagnosticos SET ${col} = NULL WHERE id = ?`, d.id);
      await deshacer();
      return false;
    }
  };

  for (const d of [...retomar, ...rescateRetomar]) if (await paso(d, 'seg_retomar_at', (s, baja) => correoRetomar(env, s, d, baja))) out.retomar++;
  for (const d of [...tema, ...rescateTema]) if (await paso(d, 'seg_tema_at', (s, baja) => correoTema(env, s, d, JSON.parse(d.resultado), baja))) out.tema++;
  for (const d of oferta) {
    let codigo = null;
    const ok = await paso(d, 'seg_oferta_at',
      (s, baja, x) => correoOferta(env, s, d, JSON.parse(d.resultado), x.codigo, x.hasta, baja),
      async () => {
        const hasta = iso(t + SEG.vigencia);
        for (let i = 0; i < 4 && !codigo; i++) {
          const c = codigoDx();
          const r = await run(env, `INSERT OR IGNORE INTO codigos_descuento (codigo, pct, meses, solo_mensual, activo, desde, hasta, max_usos, max_por_app, nombre)
            VALUES (?, ?, NULL, 0, 1, NULL, ?, 1, NULL, ?)`, c, SEG.pct, hasta, `Diagnóstico ${d.app} · ${d.email}`);
          if (r.meta.changes) codigo = c;
        }
        if (!codigo) throw new Error('no se pudo crear el código');
        await run(env, 'UPDATE simulador_diagnosticos SET seg_codigo = ? WHERE id = ?', codigo, d.id);
        return { codigo, hasta };
      },
      async () => { if (codigo) { await run(env, 'UPDATE codigos_descuento SET activo = 0 WHERE codigo = ?', codigo); await run(env, 'UPDATE simulador_diagnosticos SET seg_codigo = NULL WHERE id = ?', d.id); } });
    if (ok) out.oferta++;
  }
  return out;
}

// /tienda/simulador-baja?i=<id>&s=<firma>: GET pide confirmar, POST da de baja
export async function bajaSeguimiento(request, env, url) {
  const id = Number(url.searchParams.get('i')) || 0, s = String(url.searchParams.get('s') || '');
  const valida = id > 0 && /^[0-9a-f]{32}$/.test(s) && iguales(s, await firmar(env, `dxbaja:${id}`));
  const d = valida ? await one(env, 'SELECT id, seg_baja_at FROM simulador_diagnosticos WHERE id = ?', id) : null;
  const pag = (cuerpo, status = 200) => pagina({ titulo: 'Correos del diagnóstico · Vorka México', ruta: '/tienda/', noindex: true, status, cuerpo, headers: { 'referrer-policy': 'same-origin' } });
  if (!d) return pag(aviso({ clase: 'alerta', titulo: 'Esta liga no es válida', texto: 'Si ya no quieres nuestros correos, escríbenos a <a href="mailto:hola@vorka.mx">hola@vorka.mx</a> y te damos de baja.' }), 404);
  const listo = aviso({ icono: CHECK, clase: 'exito', titulo: 'Listo, ya no te escribimos', texto: 'No te vamos a mandar más correos sobre tu diagnóstico. Si cambias de opinión, el simulador sigue en vorka.mx.' });
  if (d.seg_baja_at) return pag(listo);
  if (request.method === 'POST') { await run(env, 'UPDATE simulador_diagnosticos SET seg_baja_at = ?, updated_at = ? WHERE id = ?', ahoraISO(), ahoraISO(), id); return pag(listo); }
  return pag(aviso({ titulo: '¿Ya no quieres estos correos?', texto: 'Dejamos de mandarte correos sobre tu diagnóstico gratis.',
    extra: `<form method="post" class="botones t-centro"><button class="btn tinta" type="submit">Sí, darme de baja</button></form>` }));
}

// ---------------------------------------------------------------------------------------------------------------------
// Puntaje real del examen
// ---------------------------------------------------------------------------------------------------------------------

// Escala de cada examen para validar lo que escriben (los que no están: número libre)
export const ESCALAS = {
  'simulador-paa': { min: 200, max: 800, texto: 'Tu puntaje global (de 200 a 800)' },
  'simulador-exani-ii': { min: 700, max: 1300, texto: 'Tu puntaje (Índice Ceneval, de 700 a 1300)' },
  'simulador-prepa-ug': { min: 700, max: 1300, texto: 'Tu puntaje (Índice Ceneval, de 700 a 1300)' },
  'simulador-unam': { min: 0, max: 120, texto: 'Tus aciertos (de 120)' },
  'simulador-ecoems': { min: 0, max: 128, texto: 'Tus aciertos (de 128)' },
};
const escalaDe = app => ESCALAS[app] || { min: 0, max: 2000, texto: 'Tu puntaje o tus aciertos' };

export function correoPuntaje(env, sim, o, url) {
  const n = primerNombre(o.nombre);
  const asunto = `¿Cuánto sacaste en ${examenDe(sim)}?`;
  const html = marco(asunto, `<p style="${P}">Hola${n ? `, ${esc(n)}` : ''}:</p>
<p style="${P}">Te preparaste con el ${esc(sim.titulo)} y queremos saber cómo te fue en ${esc(examenDe(sim))}. Toma menos de un minuto: tu puntaje, a qué universidad aplicaste y si ya sabes si te quedaste.</p>
<p style="${P}">Nos ayuda a revisar qué tan cerca estuvo el simulador del examen real y a mejorarlo para quien viene detrás de ti. Solo lo publicamos si tú nos das permiso, con el nombre que elijas.</p>
${boton(url, 'Contar mi resultado')}
<p style="${P}">¿Todavía no tienes tu resultado? Puedes abrir la liga cuando te llegue: funciona 60 días.</p>
<p style="${P};color:#8b8790;font-size:13px;text-align:center">Te escribimos solo esta vez por este simulador.</p>`, { etiqueta: 'Tu resultado' });
  const texto = `Hola${n ? `, ${n}` : ''}:\n\nTe preparaste con el ${sim.titulo} y queremos saber cómo te fue en ${examenDe(sim)}. Toma menos de un minuto: ${url}\n\nSolo lo publicamos si tú nos das permiso, con el nombre que elijas. La liga funciona 60 días.\n\nTe escribimos solo esta vez por este simulador.`;
  return { asunto, html, texto };
}

export async function pedirPuntajes(env, ahora = new Date(), sims = []) {
  const out = { revisadas: 0, enviadas: 0, fallidas: 0 };
  if (!enHorario(ahora)) return out;
  const t = ahora.getTime(), iso = x => new Date(x).toISOString();
  // Quien usó un simulador: compra con cobro o liga de regalo canjeada, con al menos un resultado guardado
  const filas = await all(env, `SELECT o.id, lower(o.email) email, o.nombre, o.paid_at, json_extract(p.contenido, '$.acceso.app') app, CASE WHEN e.fecha_examen >= ? THEN e.fecha_examen ELSE MAX(COALESCE(e.fecha_examen, ''), COALESCE(f.fecha_examen, '')) END fecha_examen
    FROM orders o JOIN order_items i ON i.order_id = o.id JOIN products p ON p.id = i.product_id
    LEFT JOIN simulador_estudio e ON e.email = lower(o.email) AND e.app = json_extract(p.contenido, '$.acceso.app')
    LEFT JOIN simulador_examen f ON f.email = lower(o.email) AND f.app = json_extract(p.contenido, '$.acceso.app')
    WHERE o.estado = 'paid' AND o.regalo = 0 AND (o.monto_centavos > 0 OR o.proveedor = 'regalo')
      AND json_extract(p.contenido, '$.acceso.app') LIKE 'simulador-%'
      AND COALESCE(json_extract(p.contenido, '$.acceso.tipo'), '') NOT IN ('intento', 'examen', 'liga')
      AND o.paid_at BETWEEN ? AND ?
      AND EXISTS (SELECT 1 FROM simulador_resultados r WHERE r.order_id = o.id)
      AND NOT EXISTS (SELECT 1 FROM simulador_puntajes s WHERE s.email = lower(o.email) AND s.app = json_extract(p.contenido, '$.acceso.app'))
      AND NOT EXISTS (SELECT 1 FROM resenas_bajas b WHERE b.email = lower(o.email))
    ORDER BY o.paid_at LIMIT 200`, iso(t - 6 * 36e5).slice(0, 10), iso(t - PUNTAJE.desde_compra), iso(t - PUNTAJE.minimo));
  const vistos = new Set();
  for (const o of filas) {
    const k = `${o.app}|${o.email}`;
    if (vistos.has(k)) continue; vistos.add(k);
    const pagado = Date.parse(o.paid_at);
    const examen = o.fecha_examen ? Date.parse(`${o.fecha_examen}T12:00:00Z`) : null;
    const toca = examen ? Math.max(examen + PUNTAJE.tras_examen, pagado + PUNTAJE.minimo) : pagado + PUNTAJE.sin_fecha;
    if (t < toca || t > toca + PUNTAJE.ventana) continue;
    const s = sims.find(x => x.APP === o.app); if (!s) continue;
    if (out.revisadas >= PUNTAJE.lote) break;
    out.revisadas++;
    const token = aleatorio(32), hash = await sha256(token);
    const r = await run(env, 'INSERT OR IGNORE INTO simulador_puntajes (token_hash, app, email, order_id, pedida_at) VALUES (?, ?, ?, ?, ?)', hash, o.app, o.email, o.id, iso(t));
    if (!r.meta.changes) continue;
    try {
      const c = correoPuntaje(env, s, o, `${env.SITE_URL}/tienda/puntaje/${token}`);
      await enviar(env, { para: o.email, asunto: c.asunto, html: c.html, texto: c.texto, idempotencia: `puntaje-${o.app}-${hash.slice(0, 24)}` });
      out.enviadas++;
    } catch (e) {
      out.fallidas++; console.error('puntaje: pedir', o.id, correoOculto(o.email), e?.message);
      await run(env, 'DELETE FROM simulador_puntajes WHERE token_hash = ? AND respondida_at IS NULL', hash);
    }
  }
  return out;
}

export const VIGENCIA_PUNTAJE_DIAS = 60;
const QUEDO = { si: 'Sí, me quedé', no: 'No me quedé', espera: 'Todavía no sé' };
const limpiar = (s, max) => String(s ?? '').normalize('NFC').replace(/[\p{Cc}]/gu, ' ').replace(/\s+/g, ' ').trim().slice(0, max);

async function puntajePorToken(env, token) {
  if (!/^[a-f0-9]{64}$/.test(token)) return null;
  const p = await one(env, 'SELECT * FROM simulador_puntajes WHERE token_hash = ?', await sha256(token));
  if (!p || Date.parse(p.pedida_at) + VIGENCIA_PUNTAJE_DIAS * DIA < Date.now()) return null;
  return p;
}

export function validarPuntaje(app, d) {
  const e = escalaDe(app), quedo = String(d.quedo || '');
  if (!QUEDO[quedo]) return { error: { campo: 'quedo', texto: '¿Te quedaste? Elige una opción.' } };
  const crudo = String(d.puntaje ?? '').replace(/[,\s]/g, '');
  let puntaje = null;
  if (crudo) {
    puntaje = Number(crudo);
    if (!Number.isInteger(puntaje) || puntaje < e.min || puntaje > e.max) return { error: { campo: 'puntaje', texto: `Escribe un número entre ${e.min} y ${e.max}.` } };
  } else if (quedo !== 'espera') return { error: { campo: 'puntaje', texto: 'Escribe tu puntaje.' } };
  const publicar = d.publicar === '1' || d.publicar === 'on';
  const nombre = limpiar(d.nombre, 60);
  if (publicar && nombre.length < 2) return { error: { campo: 'nombre', texto: 'Para publicarlo, escribe con qué nombre quieres aparecer.' } };
  if (/@|https?:|www\./i.test(nombre)) return { error: { campo: 'nombre', texto: 'Escribe solo un nombre (sin correos ni ligas).' } };
  return { puntaje, quedo, universidad: limpiar(d.universidad, 80) || null, comentario: limpiar(d.comentario, 600) || null, publicar: publicar ? 1 : 0, nombre: nombre || null };
}

function formPuntaje(sim, p, token, { v = {}, error = null } = {}) {
  const e = escalaDe(p.app), err = k => (error?.campo === k ? ' aria-invalid="true" aria-describedby="pj-error"' : '');
  const val = { puntaje: p.puntaje ?? '', universidad: p.universidad || '', quedo: p.quedo || '', comentario: p.comentario || '', nombre: p.nombre_publico || '', publicar: !!p.publicar, ...v };
  return `<section class="t-sec"><div class="marco t-estrecho"><div class="rs-caja">
  <p class="rs-et">Tu resultado</p>
  <h1 class="t-h1 rs-h1">¿Cuánto sacaste en ${esc(examenDe(sim))}?</h1>
  <p class="t-lead">Nos ayuda a saber qué tan cerca estuvo el simulador del examen real. Si aún no tienes tu resultado, vuelve con esta misma liga cuando te llegue.</p>
  <form class="rs-form" method="post" action="/tienda/puntaje/${esc(token)}" novalidate>
    ${error ? `<p class="t-error" role="alert" id="pj-error">${esc(error.texto)}</p>` : ''}
    <fieldset class="t-campo"${err('quedo')}><legend>¿Te quedaste en la universidad que querías?</legend>
      ${Object.entries(QUEDO).map(([k, txt]) => `<label style="display:flex;gap:8px;align-items:center;margin:6px 0"><input type="radio" name="quedo" value="${k}"${val.quedo === k ? ' checked' : ''} required> ${txt}</label>`).join('')}</fieldset>
    <div class="t-campo"><label for="pj-puntaje">${esc(e.texto)}</label>
      <input id="pj-puntaje" name="puntaje" type="number" inputmode="numeric" min="${e.min}" max="${e.max}" value="${esc(val.puntaje)}"${err('puntaje')}>
      <small class="t-ayuda">Si todavía no lo tienes, déjalo vacío y elige «Todavía no sé».</small></div>
    <div class="t-campo"><label for="pj-uni">¿A qué universidad aplicaste? <small>(opcional)</small></label>
      <input id="pj-uni" name="universidad" type="text" maxlength="80" value="${esc(val.universidad)}" placeholder="Por ejemplo, UDEM"></div>
    <div class="t-campo"><label for="pj-com">¿Algo que quieras contarnos? <small>(opcional)</small></label>
      <textarea id="pj-com" name="comentario" rows="4" maxlength="600" placeholder="¿Qué se pareció al examen real? ¿Qué te faltó?">${esc(val.comentario)}</textarea></div>
    <div class="t-campo"><label style="display:flex;gap:8px;align-items:flex-start"><input type="checkbox" name="publicar" value="1"${val.publicar ? ' checked' : ''}> <span>Pueden publicar mi resultado en vorka.mx con el nombre de abajo</span></label></div>
    <div class="t-campo"><label for="pj-nombre">¿Con qué nombre? <small>(solo si aceptas que se publique)</small></label>
      <input id="pj-nombre" name="nombre" type="text" maxlength="60" value="${esc(val.nombre)}" placeholder="Mariana, Monterrey"${err('nombre')}>
      <small class="t-ayuda">Por ejemplo, tu nombre y tu ciudad. Tu correo nunca se publica.</small></div>
    <p class="rs-legal">Puedes cambiar tu respuesta con esta misma liga o pedir que la borremos escribiendo a <a href="mailto:hola@vorka.mx">hola@vorka.mx</a>. Más en el <a href="/privacidad/" target="_blank">aviso de privacidad</a>.</p>
    <button class="btn acento" type="submit">${p.respondida_at ? 'Guardar cambios' : 'Enviar mi resultado'} ${FLECHA}</button>
  </form></div></div></section>`;
}

const paginaPuntaje = (cuerpo, status = 200) => pagina({ titulo: 'Tu resultado · Vorka México', ruta: '/tienda/', noindex: true, status, cuerpo, headers: { 'referrer-policy': 'no-referrer' } });
const puntajeNoValido = () => paginaPuntaje(aviso({ clase: 'alerta', titulo: 'Esta liga ya no es válida', texto: 'Puede que esté incompleta o que ya hayan pasado 60 días. Si quieres contarnos tu resultado, escríbenos a <a href="mailto:hola@vorka.mx">hola@vorka.mx</a>.' }), 404);

// /tienda/puntaje/<token>: GET el formulario, POST lo guarda (funciona sin JavaScript)
export async function paginaPuntajeRuta(request, env, token, url, sims) {
  const p = await puntajePorToken(env, token);
  const sim = p && sims.find(s => s.APP === p.app);
  if (!p || !sim) return puntajeNoValido();
  if (request.method !== 'POST') {
    if (url.searchParams.has('gracias')) return paginaPuntaje(aviso({ icono: CHECK, clase: 'exito', titulo: '¡Gracias por contarnos!',
      texto: p.quedo === 'si' ? 'Felicidades. Nos da mucho gusto haberte acompañado.' : p.quedo === 'espera' ? 'Mucha suerte con tu resultado. Cuando lo tengas, puedes actualizarlo con esta misma liga.' : 'Gracias por la confianza. Tu respuesta nos ayuda a mejorar el simulador.',
      extra: `<div class="botones t-centro"><a class="btn blanco" href="/tienda/puntaje/${esc(token)}">Cambiar mi respuesta</a></div>` }));
    return paginaPuntaje(formPuntaje(sim, p, token));
  }
  if (!(await dentroDelLimite(env, `puntaje:${p.token_hash.slice(0, 24)}`, 20, 3600)))
    return paginaPuntaje(aviso({ clase: 'alerta', titulo: 'Demasiados intentos', texto: 'Espera un rato y vuelve a intentarlo.' }), 429);
  let d = {};
  try { d = Object.fromEntries(await request.formData()); } catch { }
  const v = validarPuntaje(p.app, d);
  if (v.error) return paginaPuntaje(formPuntaje(sim, p, token, { v: { puntaje: String(d.puntaje || '').slice(0, 8), universidad: String(d.universidad || '').slice(0, 80), quedo: String(d.quedo || ''), comentario: String(d.comentario || '').slice(0, 600), nombre: String(d.nombre || '').slice(0, 60), publicar: !!d.publicar }, error: v.error }), 422);
  await run(env, `UPDATE simulador_puntajes SET puntaje = ?, universidad = ?, quedo = ?, comentario = ?, nombre_publico = ?, publicar = ?, respondida_at = ? WHERE id = ?`,
    v.puntaje, v.universidad, v.quedo, v.comentario, v.nombre, v.publicar, ahoraISO(), p.id);
  return new Response(null, { status: 303, headers: { location: `/tienda/puntaje/${token}?gracias=1`, 'cache-control': 'no-store' } });
}

// Vorka OS › Tienda › Reseñas › Puntajes: respuestas (y cuántos se pidieron), con el último diagnóstico o simulacro para comparar
export async function puntajesPanel(env) {
  const [filas, conteo] = await Promise.all([
    all(env, `SELECT s.id, s.app, s.email, s.puntaje, s.universidad, s.quedo, s.comentario, s.nombre_publico, s.publicar, s.pedida_at, s.respondida_at
      FROM simulador_puntajes s WHERE s.respondida_at IS NOT NULL ORDER BY s.respondida_at DESC LIMIT 200`),
    one(env, 'SELECT COUNT(*) pedidos, SUM(respondida_at IS NOT NULL) respondidos FROM simulador_puntajes'),
  ]);
  return { pedidos: conteo?.pedidos || 0, respondidos: conteo?.respondidos || 0, puntajes: filas };
}


// ---------------------------------------------------------------------------------------------------------------------
// Prueba gratis de 5 preguntas → seguimiento (nov 2026)
// Al terminar la prueba de la página del simulador, quien deja su nombre y correo (y acepta el aviso de privacidad) recibe en
// ese momento su resultado y un plan de 7 días. Queda como un diagnóstico terminado, así que el seguimiento de siempre sigue
// solo: a las 48 h un correo con su tema débil y, 3 días después, su código personal de 10 % (si no compró ni se dio de baja).
// También aparece en Vorka OS › Tienda › Diagnósticos para que el equipo le escriba.
// ---------------------------------------------------------------------------------------------------------------------
const PLAN_7 = (tema) => [
  ['Día 1', `30 minutos de ${tema || 'tu tema más débil'}: lee la regla y resuelve 10 ejercicios sin prisa.`],
  ['Día 2', `Otra vez ${tema || 'ese tema'}, ahora con reloj. Anota en qué te equivocas.`],
  ['Día 3', 'Cambia de sección: practica la que mejor te salió para no perderle el ritmo.'],
  ['Día 4', 'Haz un bloque con cronómetro, como en el examen real, sin pausas.'],
  ['Día 5', 'Repasa tus errores del día 4: entiende por qué fallaste cada uno.'],
  ['Día 6', 'Practica tu segundo tema más débil.'],
  ['Día 7', 'Un simulacro completo con tiempo real. Compara contra tu prueba de hoy.'],
];
export function correoPrueba(env, sim, d, r, baja) {
  const n = primerNombre(d.nombre), t = r.temas?.[0];
  const url = `${env.SITE_URL}${sim.RUTA}/?plan=paquete#comprar`;
  const asunto = `Tu resultado y tu plan de 7 días para ${examenDe(sim)}`;
  const plan = PLAN_7(t?.nombre);
  const html = marco(asunto, `<p style="${P}">Hola${n ? `, ${esc(n)}` : ''}:</p>
<p style="${P}">En ${queHiciste(r)} de ${esc(examenDe(sim))} sacaste <b>${esc(textoResultado(r))}</b>.${t ? ` Lo que más te conviene reforzar es <b>${esc(t.nombre)}</b>.` : ' ¡Muy bien!'}</p>
${t?.consejo ? `<p style="${P}"><b>Un consejo para ${esc(t.nombre)}:</b> ${esc(t.consejo)}</p>` : ''}
<p style="${P};margin-bottom:8px"><b>Tu plan de 7 días</b></p>
${plan.map(([dia, x]) => `<p style="${P};margin-bottom:6px"><b>${dia}.</b> ${esc(x)}</p>`).join('')}
<p style="${P};margin-top:14px">En el ${esc(sim.titulo)} haces todo esto con un tutor que te da una pista cuando fallas, preguntas distintas en cada intento y exámenes completos como el real.</p>
${boton(url, `Ver el ${sim.titulo}`)}
<p style="${P}">¿Dudas? Responde este correo o escríbenos por <a href="${SOPORTE.whatsapp}" style="color:#6b2a85;text-decoration:underline">WhatsApp</a>.</p>
${pie(baja)}`, { etiqueta: 'Prueba gratis' });
  const texto = `Hola${n ? `, ${n}` : ''}:\n\nEn ${queHiciste(r)} de ${examenDe(sim)} sacaste ${textoResultado(r)}.${t ? ` Lo que más te conviene reforzar es ${t.nombre}.` : ''}\n\n${t?.consejo ? `Un consejo para ${t.nombre}: ${t.consejo}\n\n` : ''}Tu plan de 7 días:\n${plan.map(([dia, x]) => `${dia}. ${x}`).join('\n')}\n\nEl ${sim.titulo}: ${url}\n\n${pieTexto(baja)}`;
  return { asunto, html, texto };
}

const corto = (v, max) => String(v ?? '').trim().slice(0, max);
// POST /api/simulador/prueba { app, nombre, email, whatsapp?, acepto, resultados: [{ s: sección, t: tema, c: consejo, ok: 1|2|0 }] }
export async function registrarPrueba(request, env, sims = []) {
  let d; try { d = await request.json(); } catch { return Response.json({ error: 'Datos inválidos.' }, { status: 400 }); }
  if (d.sitio) return Response.json({ ok: true });                                        // campo trampa para bots
  const sim = sims.find(s => s.APP === d.app);
  if (!sim) return Response.json({ error: 'Simulador no encontrado.' }, { status: 404 });
  const nombre = corto(d.nombre, 80), email = corto(d.email, 254).toLowerCase(), whatsapp = corto(d.whatsapp, 20).replace(/[^\d+]/g, '');
  if (nombre.length < 2) return Response.json({ error: 'Escribe tu nombre.' }, { status: 400 });
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return Response.json({ error: 'Escribe un correo válido.' }, { status: 400 });
  if (!d.acepto) return Response.json({ error: 'Acepta el aviso de privacidad para mandarte tu resultado.' }, { status: 400 });
  const res = (Array.isArray(d.resultados) ? d.resultados : []).slice(0, 25).map(x => ({ s: corto(x.s, 60), t: corto(x.t, 80), c: corto(x.c, 400), ok: [0, 1, 2].includes(x.ok) ? x.ok : 0 }));
  if (!res.length) return Response.json({ error: 'Termina la prueba primero.' }, { status: 400 });
  const vistos = new Set(), temas = [];
  const fallas = {};
  for (const x of res) if (x.ok !== 1) fallas[x.s] = (fallas[x.s] || 0) + 1;
  for (const x of [...res].sort((a, b) => (fallas[b.s] || 0) - (fallas[a.s] || 0)))
    if (x.ok !== 1 && x.t && !vistos.has(x.t)) { vistos.add(x.t); temas.push({ nombre: x.t, consejo: x.c, seccion: x.s }); }
  const r = { prueba: true, ...(d.simulacro === true ? { simulacro: true } : {}), ...(sim.APP === 'simulador-ingles' && Number.isInteger(d.nivel) && NIVELES_EN[d.nivel] ? { nivel: d.nivel } : {}), global: res.filter(x => x.ok === 1).length, de: res.length, temas, reforzar: temas[0]?.seccion || null };
  const ahora = ahoraISO();
  const ins = await run(env, `INSERT OR IGNORE INTO simulador_diagnosticos (app, email, nombre, whatsapp, acepto_at, verificado_at, resultado, terminado_at, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`, sim.APP, email, nombre, whatsapp, ahora, ahora, JSON.stringify(r), ahora, ahora, ahora);
  if (!ins.meta.changes) return Response.json({ ok: true, ya: true });                   // ya estaba: no le volvemos a escribir
  const fila = await one(env, 'SELECT * FROM simulador_diagnosticos WHERE app = ? AND email = ?', sim.APP, email);
  try {
    const c = correoPrueba(env, sim, fila, r, await ligaBaja(env, fila.id));
    await enviar(env, { para: email, asunto: c.asunto, html: c.html, texto: c.texto, idempotencia: `prueba-${fila.id}` });
  } catch (e) { console.error('prueba gratis: correo', fila.id, correoOculto(email), e?.message); }
  return Response.json({ ok: true });
}

// Al terminar la prueba gratis (dic 2026): un código personal de 15 % que vence en 24 horas y sirve una sola vez.
// Se aplica solo: la página lo guarda en este navegador (vorka_cupon) y los botones de compra llevan ?cupon= (demos/simulador.js);
// antes duraba 2 horas y había que usarlo con su botón: de 50 códigos solo se usaron 3 (10–20 dic 2026).
// POST /api/simulador/prueba/codigo { app } → { codigo, hasta, pct }. Máximo 5 por IP al día, para que no se abuse.
export const PRUEBA_CODIGO = { pct: 15, vigencia: 24 * H };
export async function codigoPrueba(request, env, sims = [], dentroDelLimite) {
  let d; try { d = await request.json(); } catch { d = {}; }
  const sim = sims.find(s => s.APP === d.app);
  if (!sim) return Response.json({ error: 'Simulador no encontrado.' }, { status: 404 });
  const ip = request.headers.get('cf-connecting-ip') || 'sin-ip';
  if (dentroDelLimite && !(await dentroDelLimite(env, `prueba-codigo:${ip}`, 5, 86400))) return Response.json({ error: 'Ya pediste varios códigos hoy.' }, { status: 429 });
  const hasta = new Date(Date.now() + PRUEBA_CODIGO.vigencia).toISOString();
  for (let i = 0; i < 4; i++) {
    const c = 'PR-' + codigoDx().slice(3);
    const r = await run(env, `INSERT OR IGNORE INTO codigos_descuento (codigo, pct, meses, solo_mensual, activo, desde, hasta, max_usos, max_por_app, nombre)
      VALUES (?, ?, NULL, 0, 1, NULL, ?, 1, NULL, ?)`, c, PRUEBA_CODIGO.pct, hasta, `Prueba gratis ${sim.APP}`);
    if (r.meta.changes) return Response.json({ codigo: c, hasta, pct: PRUEBA_CODIGO.pct });
  }
  return Response.json({ error: 'No pudimos crear tu código. Intenta de nuevo.' }, { status: 500 });
}
