// Vorka Learn · ¿qué guía vende? (migración 0137). Cuando alguien pasa de una guía o herramienta de Learn a una página de la
// tienda o de un simulador, se suma 1 al total del día de esa guía y se deja la cookie vorka_guia (30 días) con la dirección
// de la guía. Si después compra, la orden queda ligada a la última guía desde la que llegó. No se guarda quién es.
// Límites: lo que se abre fuera de este Worker (WhatsApp, las apps en su propio dominio) no se cuenta, y si la persona cambia
// de navegador o borra sus cookies la compra sale sin guía. Se ve en Vorka OS › Tienda › Guías que venden (o con scripts/guias-que-venden.sh)
import { articuloEn } from './datos.js';
import { HERRAMIENTAS } from './herramientas.js';
import { run, all } from '../util.js';
import { esInterno } from '../portafolio.js';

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

// Vorka OS › Tienda › Guías que venden (RPC guiasQueVenden). Por guía, en los últimos `dias`: pasos a la tienda y a dónde,
// pagos abiertos, compras pagadas y lo cobrado. Sin cortesías, regalos ni correos internos (los mismos del Portafolio).
export const DESDE_MEDICION = '2026-12-30';
export async function ventasPorGuia(env, { dias = 30, internos = [] } = {}) {
  dias = Math.min(365, Math.max(1, Math.floor(Number(dias)) || 30));
  internos = (Array.isArray(internos) ? internos : []).map(x => String(x || '').trim().toLowerCase()).filter(Boolean).slice(0, 200);
  const atras = `-${dias - 1} days`;   // hoy cuenta como el primer día
  const [pasos, ordenes] = await Promise.all([
    all(env, "SELECT guia, destino, SUM(pasos) n FROM learn_pasos WHERE dia >= date('now', '-6 hours', ?) GROUP BY guia, destino ORDER BY n DESC", atras),
    all(env, `SELECT l.guia, o.email, o.estado, o.monto_centavos FROM learn_ordenes l JOIN orders o ON o.id = l.order_id
      WHERE date(o.created_at, '-6 hours') >= date('now', '-6 hours', ?) AND o.proveedor NOT IN ('regalo', 'cortesia')`, atras),
  ]);
  const G = new Map();
  const de = guia => {
    if (!G.has(guia)) G.set(guia, { guia, titulo: articuloEn(guia)?.x.titulo || HERRAMIENTAS.find(h => h.ruta === guia)?.nombre || guia, pasos: 0, destinos: [], pagos_abiertos: 0, compras: 0, monto_centavos: 0 });
    return G.get(guia);
  };
  for (const p of pasos) { const g = de(p.guia); g.pasos += p.n; g.destinos.push({ destino: p.destino, pasos: p.n }); }
  for (const o of ordenes) {
    if (esInterno(o.email, internos)) continue;
    const g = de(o.guia); g.pagos_abiertos++;
    if (o.estado === 'paid' && o.monto_centavos > 0) { g.compras++; g.monto_centavos += o.monto_centavos; }
  }
  const guias = [...G.values()].sort((a, b) => b.monto_centavos - a.monto_centavos || b.compras - a.compras || b.pagos_abiertos - a.pagos_abiertos || b.pasos - a.pasos);
  const suma = k => guias.reduce((s, g) => s + g[k], 0);
  return { dias, medido_desde: DESDE_MEDICION, total: { guias: guias.length, pasos: suma('pasos'), pagos_abiertos: suma('pagos_abiertos'), compras: suma('compras'), monto_centavos: suma('monto_centavos') }, guias };
}
