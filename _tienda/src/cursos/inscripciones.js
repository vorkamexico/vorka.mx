// Vorka Learn · Cursos: qué nivel tiene cada correo en cada curso. Sale de las órdenes pagadas de la tienda (productos
// prod_curso_…, migración 0133): no hay tabla aparte, así que un reembolso o contracargo (estado 'refunded') quita el acceso
// solo, y los reportes, el panel y el reparto ven la venta como cualquier otra.
import { all, one } from '../util.js';
import { cursoPorSlug, ORDEN_NIVELES } from './catalogo.js';

const contenidoDe = c => { try { return typeof c === 'string' ? JSON.parse(c || '{}') : c || {}; } catch { return {}; } };
const fecha = iso => new Date(Date.parse(iso) - 6 * 3600000).toISOString().slice(0, 10);   // centro de México (UTC−6)
const sumaMeses = (d, m) => { const x = new Date(`${d}T12:00:00Z`); x.setUTCMonth(x.getUTCMonth() + m); return x.toISOString().slice(0, 10); };

// Compras pagadas → { [curso]: { nivel, desde, hasta, orden } } con el nivel más alto vigente de cada curso.
// desde: el día del primer pago vigente del curso (el goteo de Esencial cuenta desde ahí); hasta: ese día + acceso_meses.
export function nivelesDe(filas, hoy) {
  const porCurso = {};
  for (const f of filas) {
    const a = contenidoDe(f.contenido).acceso || {};
    const c = cursoPorSlug(a.curso);
    if (a.app !== 'cursos' || !c || !c.niveles[a.nivel] || !f.paid_at) continue;
    const desde = fecha(f.paid_at), hasta = sumaMeses(desde, c.acceso_meses || 12);
    if (hasta <= hoy) continue;
    const ya = porCurso[c.slug];
    if (!ya) { porCurso[c.slug] = { nivel: a.nivel, desde, hasta, orden: f.order_id }; continue; }
    if (ORDEN_NIVELES.indexOf(a.nivel) > ORDEN_NIVELES.indexOf(ya.nivel)) Object.assign(ya, { nivel: a.nivel, orden: f.order_id });
    if (desde < ya.desde) ya.desde = desde;
    if (hasta > ya.hasta) ya.hasta = hasta;
  }
  return porCurso;
}

export async function nivelesPagados(env, email, hoy) {
  if (!email) return {};
  try {
    const filas = await all(env, `SELECT o.id AS order_id, o.paid_at, p.contenido FROM orders o
      JOIN order_items i ON i.order_id = o.id JOIN products p ON p.id = i.product_id
      WHERE o.email = ? AND o.estado = 'paid' AND p.id LIKE 'prod_curso_%'`, email.toLowerCase());
    return nivelesDe(filas, hoy);
  } catch (e) { console.error('cursos: niveles', e?.message); return {}; }
}

// La orden de un pago (página «listo» después de Stripe): solo si es de este correo y de un curso
export async function ordenDeCurso(env, id, email) {
  if (!/^[0-9a-f-]{36}$/.test(String(id || ''))) return null;
  const o = await one(env, `SELECT o.id, o.estado, o.metodo_pago, o.monto_centavos, o.email, p.contenido FROM orders o
    JOIN order_items i ON i.order_id = o.id JOIN products p ON p.id = i.product_id WHERE o.id = ? AND p.id LIKE 'prod_curso_%' LIMIT 1`, id);
  if (!o || o.email !== String(email || '').toLowerCase()) return null;
  return { ...o, acceso: contenidoDe(o.contenido).acceso || {} };
}
