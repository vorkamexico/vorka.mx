// POST /api/webhooks/<proveedor> · confirma pagos y dispara la entrega.
// 401 si la firma no es válida (no se guarda ni cambia nada) · 200 si se procesó o no nos importa ·
// 500 si algo falló: el evento queda con su error y la pasarela reintenta.
import { registrarRenovacion } from './cobros-suscripcion.js';
import { json, fail, run } from './util.js';
import { proveedor } from './pagos/index.js';
import { aplicarPago, registrarEvento, marcarEvento, registrarAnalitica, itemsDeOrden } from './modelo.js';
import { entregar } from './entrega.js';
import { programarTransferencias, anularTransferencias, anularPorPago } from './marketplace.js';
import { eventoSuscripcionCreador } from './creadores-saas.js';
import { puntosAlPagar, puntosAlReembolsar, puntosFactura } from './puntos.js';
import { guardarSuscripcion } from './suscripciones.js';
import { revocarRuta } from './ruta-entrega.js';
import { redAlReembolsoParcial } from './embajadores.js';
import { compraMeta } from './meta.js';
import { eventoCobro } from './cobros-alerta.js';
import { anularPremiosDeOrden } from './resenas.js';

export async function webhook(req, env, nombre) {
  let pasarela;
  try { pasarela = proveedor(nombre); } catch { return fail('No encontrado', 404); }

  const evento = await pasarela.leerWebhook(req, env);
  if (!evento) return fail('Firma inválida', 401);

  if (!(await registrarEvento(env, pasarela.nombre, evento.id, evento.tipo, evento.payload)))
    return json({ ok: true, repetido: true });

  try {
    const pago = await pasarela.interpretar(evento, env);
    if (pago) await procesarPago(env, pago);
    // Suscripciones (Vuelve): la primera compra, renovaciones, fallas de pago y cancelaciones actualizan su renglón
    if (pasarela.suscripcionDe) {
      const sub = await pasarela.suscripcionDe(evento, env, pago);
      const fila = sub ? await guardarSuscripcion(env, sub) : null;
      // Renovación pagada (no la primera factura, que ya es la orden): cuenta en el panel de la tienda (cobros_suscripcion)
      if (fila && evento.tipo === 'invoice.paid' && pasarela.facturaDe)
        await registrarRenovacion(env, evento.factura || await pasarela.facturaDe(evento, env), fila).catch(e => console.error('renovaciones: webhook', evento.id, e?.message));
      // SaaS de un creador: cada factura pagada programa su transferencia (Vorka ≥ 20 %) y el creador recibe sus avisos.
      // No dan puntos (los productos de creadores no dan puntos).
      if (fila?.creador_id) await eventoSuscripcionCreador(env, { evento, sub, fila, factura: evento.tipo.startsWith('invoice.') && pasarela.facturaDe ? evento.factura || await pasarela.facturaDe(evento, env) : null });
      else if (sub && evento.tipo === 'invoice.paid' && pasarela.facturaDe) {
        const factura = await pasarela.facturaDe(evento, env);
        // Renovación pagada de una suscripción que entró con una liga de puntos
        await puntosFactura(env, factura, sub);
      }
      // Cobro fallido, pagado o suscripción pausada de cualquier app de Vorka: aviso a Vorka OS (campana, celular y Te toca).
      // Un fallo del aviso no tumba el webhook: el cron de cada hora lo reintenta (src/cobros-alerta.js)
      if (fila && !fila.creador_id) {
        const factura = ['invoice.payment_failed', 'invoice.paid'].includes(evento.tipo)
          ? evento.factura || (pasarela.facturaDe ? await pasarela.facturaDe(evento, env) : null) : null;
        await eventoCobro(env, { tipo: evento.tipo, sub, fila, factura }).catch(e => console.error('cobros: webhook', evento.id, e?.message));
      }
    }
    // Reembolso o disputa del cobro de una factura de suscripción de creador: se cancela o revierte su transferencia.
    if (pasarela.pagoRevertido && ['charge.refunded', 'charge.dispute.created'].includes(evento.tipo)) {
      const rev = await pasarela.pagoRevertido(evento, env);
      if (rev) await anularPorPago(env, rev.pago_id, { parcial: rev.parcial });
      // Embajadores Vorka: un reembolso parcial de una orden revierte la parte proporcional de la red (el total va por puntosAlReembolsar)
      if (rev) await redAlReembolsoParcial(env, rev);
    }
    await marcarEvento(env, pasarela.nombre, evento.id);
    return json({ ok: true });
  } catch (e) {
    console.error('webhook', pasarela.nombre, evento.id, evento.tipo, e.message);
    await marcarEvento(env, pasarela.nombre, evento.id, String(e.message).slice(0, 500));
    return fail('Error al procesar', 500);
  }
}

// Aplica un resultado de pago a su orden y hace todo lo que sigue (entrega, analítica, creadores, puntos). Idempotente:
// lo usan el webhook y la conciliación de cada hora (conciliar.js).
export async function procesarPago(env, pago) {
  const r = await aplicarPago(env, pago.orderId, pago);
  if (r.motivo === 'monto_no_coincide') console.error('webhook: monto no coincide', pago.orderId, pago.monto_centavos, pago.moneda);
  if (r.accion === 'entregar')
    for (const it of await itemsDeOrden(env, pago.orderId))
      await registrarAnalitica(env, 'purchase', { product_id: it.product_id, order_id: pago.orderId, ref_code: r.orden.ref_code });
  // También en reintentos: si el correo falló la vez pasada, la orden ya está paid pero sin correo
  if (r.orden?.estado === 'paid') await entregar(env, pago.orderId);
  // Reparto a creadores (si hay productos de creadores). Idempotente.
  // Comisión real de Stripe en la orden (para el neto del panel). Solo la primera vez.
  if (r.orden?.estado === 'paid' && pago.stripe_fee_centavos != null)
    await run(env, 'UPDATE orders SET stripe_fee_centavos = ? WHERE id = ? AND stripe_fee_centavos IS NULL', pago.stripe_fee_centavos, pago.orderId);
  if (r.orden?.estado === 'paid' && pago.stripe_fee_centavos != null) await programarTransferencias(env, pago.orderId, { fee: pago.stripe_fee_centavos });
  if (r.accion === 'revocar') await anularTransferencias(env, pago.orderId);
  // Puntos Vorka: % en puntos al que compartió la liga (según su nivel del semestre) y descuenta los usados;
  // en reembolso, se revierten. Idempotente.
  if (r.orden?.estado === 'paid') await puntosAlPagar(env, pago.orderId);
  if (r.accion === 'revocar') await puntosAlReembolsar(env, pago.orderId);
  // Cupón del 20 % por reseña de esta orden: un reembolso o contracargo lo anula si aún no se usa (idempotente)
  if (r.accion === 'revocar') await anularPremiosDeOrden(env, pago.orderId);
  // Meta (API de conversiones): la compra, una sola vez por orden (meta_compra_at). Un fallo de Meta no detiene el webhook;
  // la orden queda sin marcar y la conciliación de cada hora lo vuelve a intentar.
  if (r.orden?.estado === 'paid') await compraMeta(env, pago.orderId).catch(e => console.error('meta: compra', pago.orderId, e?.message));
  // Ruta de Impacto: el acceso (o la liga de regalo) vive en Vorka OS y se apaga allá. También en reintentos del mismo
  // reembolso: si os no respondió la vez pasada, la orden ya está refunded pero el acceso sigue (revocar es idempotente).
  if (r.accion === 'revocar' || (pago.resultado === 'reembolsado' && r.orden?.estado === 'refunded' && r.orden?.paid_at)) await revocarRuta(env, pago.orderId);
  return r;
}
