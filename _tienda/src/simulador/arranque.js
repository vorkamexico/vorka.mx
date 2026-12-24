// Compró y no ha entrado (dic 2026): un solo correo por compra, con el botón a su simulador, entre 24 h y 7 días después de
// que se confirmó el pago. Sale de 9 a 20 h del centro de México, en el cron de cada hora (src/index.js).
// No se manda si ya entró a cualquiera de los simuladores de esa compra, si se dio de baja de los avisos o si ya no tiene acceso.
import { all, run } from '../util.js';
import { enviar, marco, boton, esc, P } from '../correo.js';
import { enMexico } from './estudio.js';
import { ligaBajaAvisos } from './avisos.js';

const H = 36e5;
export const ARRANQUE = { desde: 24 * H, hasta: 7 * 24 * H, horario: [9, 20], lote: 25 };
const primerNombre = n => String(n || '').trim().split(/\s+/)[0] || '';
const appsDe = c => { try { const a = JSON.parse(c || '{}').acceso || {}; return ['intento', 'examen', 'liga'].includes(a.tipo) ? [] : (Array.isArray(a.apps) ? a.apps : [a.app]).filter(x => /^simulador-/.test(x || '')); } catch { return []; } };

export function correoArranque(env, { nombre, sims, baja }) {
  const n = primerNombre(nombre), uno = sims.length === 1, sitio = env.SITE_URL || 'https://vorka.mx';
  const titulo = uno ? `Tu ${sims[0].titulo} te está esperando` : 'Tus simuladores te están esperando';
  const url = s => `${sitio}${s.RUTA}/entrar/`;
  const pasos = `Entra con este mismo correo: te mandamos un código de 6 dígitos y listo, sin contraseña. Tu primera lección son 5 preguntas con tutor.`;
  const html = marco(titulo, `<p style="${P}">${n ? `Hola, ${esc(n)}. ` : ''}Tu acceso ya está activo y todavía no lo estrenas.</p>
<p style="${P}">${pasos}</p>
${sims.map(s => boton(url(s), uno ? 'Entrar a mi simulador' : `Entrar al ${s.titulo}`)).join('\n')}
<p style="${P}">¿Lo compraste para alguien más o no puedes entrar? Responde este correo y te ayudamos.</p>
<p style="${P};color:#8b8790;font-size:13px;text-align:center">Es el único recordatorio de esta compra. Si no quieres avisos del simulador, <a href="${esc(baja)}" style="color:#8b8790;text-decoration:underline">desactívalos aquí</a>.</p>`, { etiqueta: 'Tu simulador' });
  const texto = `${n ? `Hola, ${n}. ` : ''}Tu acceso ya está activo y todavía no lo estrenas.\n\n${pasos}\n\n${sims.map(s => `${s.titulo}: ${url(s)}`).join('\n')}\n\n¿Lo compraste para alguien más o no puedes entrar? Responde este correo y te ayudamos.\n\nSi no quieres avisos del simulador: ${baja}`;
  return { asunto: titulo, html, texto };
}

export async function avisosArranque(env, fecha = new Date(), sims = []) {
  const out = { revisados: 0, enviados: 0, fallidos: 0 }, { hora } = enMexico(fecha), t = fecha.getTime();
  if (hora < ARRANQUE.horario[0] || hora > ARRANQUE.horario[1]) return out;
  const filas = await all(env, `SELECT o.id, lower(o.email) email, o.nombre, p.contenido FROM orders o
    JOIN order_items i ON i.order_id = o.id JOIN products p ON p.id = i.product_id
    WHERE o.estado = 'paid' AND o.regalo = 0 AND o.paid_at BETWEEN ? AND ? AND p.contenido LIKE '%"simulador-%'
      AND lower(o.email) NOT LIKE '%@vorka.mx' AND lower(o.email) NOT LIKE '%prueba%'
      AND NOT EXISTS (SELECT 1 FROM simulador_arranque a WHERE a.order_id = o.id)
      AND NOT EXISTS (SELECT 1 FROM simulador_avisos v WHERE v.email = lower(o.email) AND v.correo_baja = 1)
    ORDER BY o.paid_at LIMIT 200`, new Date(t - ARRANQUE.hasta).toISOString(), new Date(t - ARRANQUE.desde).toISOString());
  const ordenes = new Map();
  for (const f of filas) { const o = ordenes.get(f.id) || { ...f, apps: new Set() }; appsDe(f.contenido).forEach(a => o.apps.add(a)); ordenes.set(f.id, o); }
  for (const o of ordenes.values()) {
    if (out.enviados + out.fallidos >= ARRANQUE.lote) break;
    let apartada = false;
    try {
      const suyos = sims.filter(s => o.apps.has(s.APP));
      if (!suyos.length) continue;
      const entro = (await all(env, 'SELECT DISTINCT app FROM simulador_dispositivos WHERE lower(email) = ?', o.email)).map(x => x.app);
      if (suyos.some(s => entro.includes(s.APP))) continue;
      const con = [];
      for (const s of suyos) if (await s.accesoPorCorreo(env, o.email)) con.push(s);
      if (!con.length) continue;
      out.revisados++;
      // Se aparta antes de mandar: dos corridas a la vez no mandan dos correos
      if (!(await run(env, 'INSERT OR IGNORE INTO simulador_arranque (order_id, enviado_at) VALUES (?, ?)', o.id, fecha.toISOString())).meta.changes) continue;
      apartada = true;
      const c = correoArranque(env, { nombre: o.nombre, sims: con, baja: await ligaBajaAvisos(env, o.email) });
      const r = await enviar(env, { para: o.email, asunto: c.asunto, html: c.html, texto: c.texto, idempotencia: `arranque-${o.id}` });
      if (r?.error) throw new Error(r.error);
      out.enviados++;
    } catch (e) {
      out.fallidos++; console.error('simulador: arranque', o.id, e?.message);
      if (apartada) await run(env, 'DELETE FROM simulador_arranque WHERE order_id = ?', o.id).catch(() => {});   // se reintenta en la siguiente hora
    }
  }
  return out;
}
