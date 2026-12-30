// Vorka Learn · ¿qué guía vende? (migración 0137). Cuando alguien pasa de una guía o herramienta de Learn a una página de la
// tienda o de un simulador, se suma 1 al total del día de esa guía y se deja la cookie vorka_guia (30 días) con la dirección
// de la guía. Si después compra, la orden queda ligada a la última guía desde la que llegó. No se guarda quién es.
// Límites: lo que se abre fuera de este Worker (WhatsApp, las apps en su propio dominio) no se cuenta, y si la persona cambia
// de navegador o borra sus cookies la compra sale sin guía. La consulta: scripts/guias-que-venden.sh
import { articuloEn } from './datos.js';
import { HERRAMIENTAS } from './herramientas.js';
import { run, all } from '../util.js';

const DIAS = 30;
const BOT = /bot|crawl|spider|slurp|preview|facebookexternalhit|lighthouse|headless/i;
const galleta = req => (req.headers.get('cookie') || '').split(';').map(s => s.trim()).find(s => s.startsWith('vorka_guia='))?.slice(11) || '';
// Solo direcciones que existen en Learn: ni el Referer ni la cookie pueden meter texto ajeno a la base
export const guiaValida = r => (typeof r === 'string' && r.length <= 140 && (articuloEn(r) || HERRAMIENTAS.some(h => h.ruta === r)) ? r : null);
export function guiaDeReferer(req, sitio) {
  try { const u = new URL(req.headers.get('referer') || ''); return u.origin === new URL(sitio).origin ? guiaValida(u.pathname) : null; } catch { return null; }
}

// Tras atender una visita: si viene de una guía, cuenta el paso (una vez por navegador y guía mientras dure la cookie) y deja la cookie
export async function anotarPaso(env, req, url, res) {
  if (req.method !== 'GET' || res.status !== 200 || /^\/(learn|api)(\/|$)/.test(url.pathname)) return res;
  if (!/text\/html/.test(res.headers.get('content-type') || '') || BOT.test(req.headers.get('user-agent') || '') || /prefetch/.test(req.headers.get('sec-purpose') || '')) return res;
  const guia = guiaDeReferer(req, env.SITE_URL || url.origin);
  if (!guia) return res;
  if (galleta(req) !== guia)
    await run(env, `INSERT INTO learn_pasos (dia, guia, destino, pasos) VALUES (date('now', '-6 hours'), ?, ?, 1)
      ON CONFLICT (dia, guia, destino) DO UPDATE SET pasos = pasos + 1`, guia, url.pathname.slice(0, 120)).catch(e => console.error('learn: paso', e?.message));
  const r = new Response(res.body, res);
  r.headers.append('set-cookie', `vorka_guia=${guia}; Max-Age=${DIAS * 86400}; Path=/; Secure; HttpOnly; SameSite=Lax`);
  r.headers.set('cache-control', 'private, no-store');
  return r;
}

// Al abrir el pago: la orden queda ligada a la guía (la página desde donde pagó, si es una guía, o la de la cookie)
export async function anotarOrden(env, req, orden) {
  const guia = guiaDeReferer(req, env.SITE_URL) || guiaValida(galleta(req));
  if (guia) await run(env, 'INSERT OR IGNORE INTO learn_ordenes (order_id, guia) VALUES (?, ?)', orden, guia);
  return guia;
}

// Por guía, en los últimos `dias`: pasos a la tienda, pagos abiertos, compras pagadas y lo cobrado
export const SQL_VENTAS = `SELECT guia, SUM(pasos) AS pasos, SUM(pagos_abiertos) AS pagos_abiertos, SUM(compras) AS compras, SUM(centavos) / 100.0 AS pesos FROM (
  SELECT guia, pasos, 0 AS pagos_abiertos, 0 AS compras, 0 AS centavos FROM learn_pasos WHERE dia >= date('now', '-6 hours', ?1)
  UNION ALL
  SELECT l.guia, 0, 1, o.estado = 'paid', CASE WHEN o.estado = 'paid' THEN o.monto_centavos ELSE 0 END
    FROM learn_ordenes l JOIN orders o ON o.id = l.order_id WHERE date(o.created_at, '-6 hours') >= date('now', '-6 hours', ?1)
) GROUP BY guia ORDER BY pesos DESC, compras DESC, pasos DESC`;
export const ventasPorGuia = (env, dias = 30) => all(env, SQL_VENTAS, `-${Math.max(1, Math.min(366, Math.floor(dias) || 30))} days`);
