// Cobros de renovación de suscripciones (Stripe Billing) para el panel de la tienda. La primera factura de cada suscripción
// ya es una orden; las siguientes (renovaciones y cambios de plan) no lo eran y el panel no las contaba. Aquí:
// - registrarRenovacion: el webhook invoice.paid guarda cada factura pagada que no es la primera (idempotente por factura).
// - sincronizarRenovaciones: trae de Stripe las facturas pagadas de los últimos días que falten (por si un webhook se perdió
//   o eran de antes de esta tabla) y completa la comisión de Stripe de las que aún no la tienen. Cron de cada hora y,
//   si lleva más de una hora sin correr, al abrir el panel.
// - registrarPagoTransferencia: los pagos de las suscripciones por transferencia (sin Stripe) que se registran en Vorka OS.
// - renovacionesEntre: totales de un rango para el tablero y la ganancia neta.
import { all, one, run, ahoraISO } from './util.js';
import { llamar } from './pagos/stripe.js';
import { cobroDeFactura, comisionDePago } from './pagos/connect.js';

const segISO = s => (s ? new Date(s * 1000).toISOString() : null);
// Desde la API 2025-03-31 la suscripción de una factura vive en parent.subscription_details; antes, en invoice.subscription
export const suscripcionDeFactura = f => {
  const s = f?.parent?.subscription_details?.subscription ?? f?.subscription ?? null;
  return typeof s === 'object' ? s?.id || null : s;
};
// La primera factura (subscription_create) ya es la orden de la compra; las demás son cobros nuevos
export const esRenovacion = f => !!f && f.status === 'paid' && (f.amount_paid || 0) > 0 && f.billing_reason !== 'subscription_create' && !!suscripcionDeFactura(f);

// Guarda una factura pagada de renovación. fila = renglón de suscripciones (si se conoce). cobro = { pago_id, fee } si ya se tiene.
export async function registrarRenovacion(env, f, fila = null, cobro = null) {
  if (!esRenovacion(f)) return false;
  const subId = suscripcionDeFactura(f);
  fila = fila || await one(env, 'SELECT * FROM suscripciones WHERE id = ?', subId);
  const meta = f?.parent?.subscription_details?.metadata || f?.subscription_details?.metadata || {};
  if (await one(env, 'SELECT 1 FROM cobros_suscripcion WHERE factura_id = ?', f.id)) return false;
  if (!cobro) cobro = await cobroDeFactura(env, f).catch(() => ({ pago_id: null, fee: null }));
  const pagada = segISO(f.status_transitions?.paid_at) || segISO(f.created) || ahoraISO();
  const r = await run(env, `INSERT OR IGNORE INTO cobros_suscripcion (factura_id, suscripcion_id, order_id, app, product_id, email, nombre, monto_centavos,
      stripe_fee_centavos, pago_id, motivo, creador_id, pagada_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)`,
    f.id, subId, fila?.order_id || meta.order_id || null, fila?.app || meta.app || null, fila?.product_id || meta.product_id || null,
    String(fila?.email || f.customer_email || meta.email || '').toLowerCase() || null, f.customer_name || null, f.amount_paid,
    cobro?.fee ?? null, cobro?.pago_id || null, f.billing_reason || null, fila?.creador_id || null, pagada);
  return !!r.meta.changes;
}

// Trae de Stripe las facturas pagadas de los últimos `dias` días que falten y completa comisiones pendientes.
// Devuelve { nuevas, comisiones }. Sin llave de Stripe no hace nada.
export async function sincronizarRenovaciones(env, { dias = 45, ahora = Date.now() } = {}) {
  if (!env.STRIPE_SECRET_KEY) return { nuevas: 0, comisiones: 0, sin_stripe: true };
  const desde = Math.floor(ahora / 1000) - dias * 86400;
  let nuevas = 0, despues = null;
  for (let pagina = 0; pagina < 10; pagina++) {
    const r = await llamar(env, 'GET', `/invoices?status=paid&limit=100&created[gte]=${desde}&expand[]=data.payments${despues ? `&starting_after=${encodeURIComponent(despues)}` : ''}`);
    for (const f of r?.data || []) if (esRenovacion(f) && await registrarRenovacion(env, f)) nuevas++;
    if (!r?.has_more || !r.data?.length) break;
    despues = r.data[r.data.length - 1].id;
  }
  // Comisión de Stripe que faltaba (el cargo aún no se liquidaba cuando llegó el webhook)
  let comisiones = 0;
  for (const c of await all(env, 'SELECT factura_id, pago_id FROM cobros_suscripcion WHERE stripe_fee_centavos IS NULL AND pago_id IS NOT NULL ORDER BY pagada_at DESC LIMIT 20')) {
    const x = await comisionDePago(env, c.pago_id).catch(() => null);
    if (x?.fee != null) { await run(env, 'UPDATE cobros_suscripcion SET stripe_fee_centavos = ? WHERE factura_id = ?', x.fee, c.factura_id); comisiones++; }
  }
  await run(env, "INSERT INTO sync_marcas (clave, at) VALUES ('renovaciones', ?) ON CONFLICT(clave) DO UPDATE SET at = excluded.at", new Date(ahora).toISOString());
  return { nuevas, comisiones };
}

// Al abrir el panel: si la sincronización lleva más de una hora sin correr, corre antes de contar (si Stripe falla, se cuenta lo que hay)
export async function sincronizarSiHaceFalta(env, { ahora = Date.now() } = {}) {
  const m = await one(env, "SELECT at FROM sync_marcas WHERE clave = 'renovaciones'").catch(() => null);
  if (m?.at && Date.parse(m.at) > ahora - 3600e3) return null;
  return sincronizarRenovaciones(env, { ahora }).catch(e => { console.error('renovaciones: sincronizar', e?.message); return null; });
}

// Totales de un rango [desde, hasta) en ISO: cuántas, cuánto se cobró, cuánto se quedó Stripe y cuántas sin comisión aún
export const renovacionesEntre = (env, desde, hasta) => one(env, `SELECT COUNT(*) n, COALESCE(SUM(monto_centavos), 0) bruto,
    COALESCE(SUM(stripe_fee_centavos), 0) fee, COALESCE(SUM(stripe_fee_centavos IS NULL), 0) sin_fee
  FROM cobros_suscripcion WHERE pagada_at >= ? AND pagada_at < ?`, desde, hasta);

// Pago de una suscripción por transferencia (sin Stripe; src/transferencias.js): al darla de alta ya pagada o al registrar un
// pago en Vorka OS. Una fila por pago (id 'tra:<suscripción>:<fecha>'), sin comisión de Stripe. Idempotente.
export async function registrarPagoTransferencia(env, s, { pagado, periodos = 1 } = {}) {
  const monto = (Number(s?.monto_centavos) || 0) * Math.max(1, Math.trunc(Number(periodos) || 1));
  if (!s?.id || !s.cobrar || monto <= 0 || !pagado) return false;
  const r = await run(env, `INSERT OR IGNORE INTO cobros_suscripcion (factura_id, suscripcion_id, order_id, app, product_id, email, nombre, monto_centavos,
      stripe_fee_centavos, pago_id, motivo, creador_id, pagada_at) VALUES (?,?,NULL,?,?,?,?,?,0,NULL,'transferencia',NULL,?)`,
    `tra:${s.id}:${pagado}`, s.id, s.app || null, s.product_id || null, s.email || null, s.nombre || null, monto, pagado);
  return !!r.meta.changes;
}
