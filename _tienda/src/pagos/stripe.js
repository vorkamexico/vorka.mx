// Stripe Checkout (página de pago hospedada por Stripe). Sin SDK: la API REST con fetch basta en Workers.
// Métodos dinámicos (Dashboard): tarjeta y OXXO. SPEI (customer_balance) se excluye en la sesión desde el 27-nov-2026:
// 5 de 6 compradores que lo eligieron nunca transfirieron (decisión del dueño).

import { enc, hex, iguales } from '../util.js';
import { suscripcionDeOrden } from '../suscripciones.js';
import { REFERIDO, esCuponRegalo, pesosTexto } from '../descuentos.js';

const API = 'https://api.stripe.com/v1';
// Aviso junto al botón de pagar de Stripe en pagos únicos: OXXO no es inmediato, para que quien lo necesita hoy elija otro método
export const TEXTO_OXXO = 'Si pagas en OXXO, Stripe confirma tu pago hasta 1 día hábil después y entonces te llega tu acceso. ¿Lo necesitas hoy? Paga con tarjeta: es al instante.';
// Cursos a meses: el plan se elige en la página de pago de Stripe, después de escribir la tarjeta
export const TEXTO_MESES = 'Escribe tu tarjeta de crédito y elige 3 o 6 meses. El total ya incluye el costo de pagar a meses. Si tu tarjeta no ofrece meses, vuelve y elige pagar de contado.';
export const STRIPE_VERSION = '2026-09-30.endive';
const TOLERANCIA_S = 300; // firmas con más de 5 min se rechazan (evita repetir un webhook viejo)

// { a: { b: [1, 2] } } → a[b][0]=1&a[b][1]=2  (formato que espera Stripe)
export function formulario(obj, prefijo = '', out = new URLSearchParams()) {
  for (const [k, v] of Object.entries(obj)) {
    if (v === undefined || v === null) continue;
    const clave = prefijo ? `${prefijo}[${k}]` : k;
    if (typeof v === 'object') formulario(v, clave, out);
    else out.append(clave, String(v));
  }
  return out;
}

export async function llamar(env, metodo, ruta, datos, { idempotencia } = {}) {
  // Versión fijada: un cambio de versión en la cuenta no puede romper el cobro. Crear el webhook con esta misma versión.
  const headers = { authorization: `Bearer ${env.STRIPE_SECRET_KEY}`, 'stripe-version': STRIPE_VERSION };
  if (datos) headers['content-type'] = 'application/x-www-form-urlencoded';
  if (idempotencia) headers['idempotency-key'] = idempotencia;
  const r = await fetch(API + ruta, { method: metodo, headers, body: datos ? formulario(datos) : undefined });
  const body = await r.json();
  if (!r.ok) {
    const e = new Error(`Stripe ${r.status}: ${body?.error?.message || 'error'}`);
    e.status = r.status;
    e.code = body?.error?.code || null;
    throw e;
  }
  return body;
}

// Etiqueta para comparar este flujo en el Dashboard (API 2026-03-25.dahlia o posterior)
export const INTEGRACION = 'vorka-tienda-checkout-qmzvhrtk';

// Cliente de Stripe reutilizado por correo (SPEI lo exige; también deja el historial de compras junto)
export async function clienteStripe(env, orden) {
  const ya = await env.DB.prepare('SELECT customer_id FROM stripe_clientes WHERE email = ?').bind(orden.email).first();
  if (ya) return ya.customer_id;
  const c = await llamar(env, 'POST', '/customers', { email: orden.email, name: orden.nombre, preferred_locales: ['es-419'], metadata: { fuente: 'vorka-tienda' } },
    { idempotencia: `cliente-${orden.email}` });
  await env.DB.prepare('INSERT OR IGNORE INTO stripe_clientes (email, customer_id) VALUES (?, ?)').bind(orden.email, c.id).run();
  return c.id;
}

// Métodos de pago dinámicos: cuáles aparecen (tarjeta, OXXO, SPEI…) se decide en Dashboard → Settings → Payment methods.
// Nunca se manda payment_method_types (en 2026-09-30.endive ya no existe para Checkout).
export function sesionCheckout(env, orden, { exito, cancelar }, customer, cupon = null) {
  // Cursos de Vorka Learn (src/cursos/): de contado sin meses (para que nadie elija meses al precio de contado y el cargo lo
  // pague Vorka); «a meses» solo con tarjeta (sin OXXO), con su precio que ya incluye el cargo de Stripe por meses.
  const curso = orden.items.some(i => String(i.product_id).startsWith('prod_curso_'));
  const aMeses = curso && orden.items.some(i => /^prod_curso_.+_meses$/.test(String(i.product_id)));
  return {
    ...(cupon ? { discounts: [{ coupon: cupon }] } : {}),
    mode: 'payment',
    locale: 'es-419',
    client_reference_id: orden.id,
    customer,
    integration_identifier: INTEGRACION,
    // Solo tarjeta (y sus billeteras) y OXXO: la configuración Default del Dashboard también la usan las facturas, así que
    // SPEI se quita aquí y no allá
    excluded_payment_method_types: aMeses ? ['customer_balance', 'oxxo'] : ['customer_balance'],
    payment_method_options: { ...(aMeses ? {} : { oxxo: { expires_after_days: 3 } }), ...(curso ? { card: { installments: { enabled: aMeses } } } : {}) },
    line_items: orden.items.map(i => ({
      quantity: i.cantidad,
      price_data: { currency: orden.moneda.toLowerCase(), unit_amount: i.precio_centavos, product_data: { name: i.nombre, metadata: { product_id: i.product_id } } },
    })),
    custom_text: { submit: { message: aMeses ? TEXTO_MESES : TEXTO_OXXO } },
    metadata: { order_id: orden.id },
    // También en el PaymentIntent: los reembolsos y contracargos llegan con él, no con la sesión
    payment_intent_data: { metadata: { order_id: orden.id } },
    success_url: exito,
    cancel_url: cancelar,
  };
}

// Suscripción (Vuelve y demás apps de cobro recurrente): precios recurrentes en línea, sin OXXO ni SPEI (no sirven
// para cobros automáticos). Los datos para reconocer la suscripción viajan en su metadata (order_id, app, email, product_id).
// cupon: el cupón por % de un código de descuento o del 5 % por recomendación. Con discounts no se manda
// allow_promotion_codes (Stripe no acepta los dos en la misma sesión).
export function sesionSuscripcion(env, orden, { exito, cancelar }, customer, sus, cupon = null) {
  return {
    ...(cupon ? { discounts: [{ coupon: cupon }] } : {}),
    mode: 'subscription',
    locale: 'es-419',
    client_reference_id: orden.id,
    customer,
    integration_identifier: INTEGRACION,
    line_items: orden.items.map(i => ({
      quantity: i.cantidad,
      // Un renglón de pago único (instalación) va sin recurring: Stripe lo cobra solo en la primera factura
      price_data: { currency: orden.moneda.toLowerCase(), unit_amount: i.precio_centavos,
        ...(sus.unicos?.includes(i.product_id) ? {} : { recurring: { interval: sus.intervalo } }),
        product_data: { name: i.nombre, metadata: { product_id: i.product_id } } },
    })),
    metadata: { order_id: orden.id },
    subscription_data: { metadata: { order_id: orden.id, app: sus.app || '', email: orden.email, product_id: sus.product_id, creador_id: sus.creador_id || undefined } },
    // Códigos de promoción de Stripe (p. ej. el de fundador) solo en planes mensuales: en el anual un cupón por meses
    // se aplicaría sobre todo el año. Nunca en suscripciones de creadores (sus productos no llevan descuentos de Vorka).
    ...(sus.intervalo === 'month' && !cupon && !sus.creador_id ? { allow_promotion_codes: true } : {}),
    success_url: exito,
    cancel_url: cancelar,
  };
}

// Nombre del cupón por monto de un pago único (Stripe lo muestra; máximo 40 caracteres)
export function nombreCupon(o) {
  const partes = [];
  if (o.descuento_codigo_centavos > 0) partes.push(o.descuento_codigo === REFERIDO ? `Recomendación ${o.descuento_pct} %` : o.descuento_codigo === 'CARRITO' ? `Por llevar varios ${o.descuento_pct} %`
    : o.descuento_pct == null ? `${o.descuento_codigo} ${pesosTexto(o.descuento_codigo_centavos).replace(' MXN', '')}` : `${o.descuento_codigo} ${o.descuento_pct} %`);
  if (o.puntos_usados > 0) partes.push('Puntos Vorka');
  return (partes.join(' + ') || 'Descuento').slice(0, 40);
}

// Cupón por % reutilizable con id fijo: vorka_<CÓDIGO> (vorka_FUNDADOR30) o vorka_ref5. Si ya existe con los mismos datos
// se usa; si no existe, se crea. Si alguien lo cambió en Stripe (o cambió el % o los meses del código en la tabla), se usa
// uno con el % y los meses en el id para no cobrar con datos viejos. Lo que falle (p. ej. la llave restringida sin permiso
// de Coupons) lo distingue el checkout con e.cupon.
// Cupón de regalo (solo el primer cobro, 'once'), reutilizable por valor: vorka_regalo_20p_once (percent_off) si el % se
// aplica a todo el primer cobro tal cual; si no (cupón por monto, o un % que topó con el cobro mínimo), vorka_regalo_<centavos>c_once
// (amount_off por lo que de verdad se descuenta, para que Stripe cobre exactamente lo de la orden).
function datosRegalo(o) {
  const sub = o.subtotal_centavos ?? (o.items || []).reduce((s, i) => s + i.precio_centavos * i.cantidad, 0);
  if (o.descuento_pct != null && o.descuento_codigo_centavos === Math.round(sub * o.descuento_pct / 100)) {
    const p = String(o.descuento_pct).replace('.', '_');
    return { id: `vorka_regalo_${p}p_once`, datos: { percent_off: o.descuento_pct, duration: 'once' }, nombre: `Cupón de regalo ${o.descuento_pct} %` };
  }
  const c = o.descuento_codigo_centavos;
  return { id: `vorka_regalo_${c}c_once`, datos: { amount_off: c, currency: String(o.moneda || 'MXN').toLowerCase(), duration: 'once' }, nombre: `Cupón de regalo ${pesosTexto(c)}`.slice(0, 40) };
}
export function datosCupon(o) {
  if (esCuponRegalo(o.descuento_codigo)) return datosRegalo(o);
  const ref = o.descuento_codigo === REFERIDO;
  const datos = { percent_off: o.descuento_pct, duration: o.descuento_duracion, ...(o.descuento_duracion === 'repeating' ? { duration_in_months: o.descuento_meses } : {}) };
  const nombre = ref ? `Recomendación ${o.descuento_pct} %` : `${o.descuento_codigo} ${o.descuento_pct} %${o.descuento_meses ? ` · ${o.descuento_meses} ${o.descuento_meses === 1 ? 'mes' : 'meses'}` : ''}`;
  const id = ref ? `vorka_ref${o.descuento_pct}`.replace('.', '_') : `vorka_${o.descuento_codigo}`;
  return { id, datos, nombre: nombre.slice(0, 40) };
}
const mismoCupon = (c, d) => c && c.valid !== false && c.duration === d.duration
  && (d.amount_off != null ? Number(c.amount_off) === Number(d.amount_off) && String(c.currency).toLowerCase() === d.currency && !c.percent_off
    : Number(c.percent_off) === Number(d.percent_off))
  && (d.duration !== 'repeating' || Number(c.duration_in_months) === Number(d.duration_in_months));

export async function cuponFijo(env, o) {
  const { id, datos, nombre } = datosCupon(o);
  const ids = [id, datos.amount_off != null ? `${id}_v2` : `${id}_${String(datos.percent_off).replace('.', '_')}p_${datos.duration}${datos.duration_in_months || ''}`];
  for (const cid of ids) {
    let c = null;
    try { c = await llamar(env, 'GET', `/coupons/${encodeURIComponent(cid)}`); }
    catch (e) { if (e.status !== 404) throw e; }
    if (c) { if (mismoCupon(c, datos)) return c.id; continue; }
    try {
      return (await llamar(env, 'POST', '/coupons', { id: cid, name: nombre, ...datos, metadata: { fuente: 'vorka-tienda', codigo: o.descuento_codigo } }, { idempotencia: `cupon-${cid}` })).id;
    } catch (e) {
      // Otra compra lo creó al mismo tiempo
      if (e.code !== 'resource_already_exists') throw e;
      c = await llamar(env, 'GET', `/coupons/${encodeURIComponent(cid)}`);
      if (mismoCupon(c, datos)) return c.id;
    }
  }
  const e = new Error(`Stripe: el cupón ${id} existe con otros datos`); e.status = 409; throw e;
}

// Stripe-Signature: "t=1700000000,v1=abc…,v1=def…". Firma = HMAC-SHA256(secreto, `${t}.${cuerpo}`)
export async function firmaValida(cuerpo, cabecera, secreto, ahora = Date.now()) {
  if (!cabecera || !secreto) return false;
  const partes = cabecera.split(',').map(p => p.split('='));
  const t = Number(partes.find(([k]) => k === 't')?.[1]);
  const firmas = partes.filter(([k]) => k === 'v1').map(([, v]) => v);
  if (!t || !firmas.length || Math.abs(ahora / 1000 - t) > TOLERANCIA_S) return false;
  const llave = await crypto.subtle.importKey('raw', enc.encode(secreto), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const esperada = hex(await crypto.subtle.sign('HMAC', llave, enc.encode(`${t}.${cuerpo}`)));
  return firmas.some(f => iguales(f, esperada));
}

const EVENTOS_SESION = ['checkout.session.completed', 'checkout.session.async_payment_succeeded', 'checkout.session.async_payment_failed', 'checkout.session.expired'];
const EVENTOS_SUSCRIPCION = ['customer.subscription.created', 'customer.subscription.updated', 'customer.subscription.deleted', 'invoice.paid', 'invoice.payment_failed'];
export const EVENTOS = [...EVENTOS_SESION, 'charge.refunded', 'charge.dispute.created', ...EVENTOS_SUSCRIPCION];

// Estado del PaymentIntent → resultado normalizado
function resultadoDeIntent(pi) {
  if (!pi) return null;
  if (pi.status === 'succeeded') return 'aprobado';
  if (['processing', 'requires_action', 'requires_confirmation'].includes(pi.status)) return 'pendiente'; // OXXO/SPEI esperando pago
  return 'rechazado'; // requires_payment_method (vencido/rechazado) o canceled
}

export default {
  nombre: 'stripe',

  async crearCobro(env, orden, urls) {
    // Idempotency-Key = id de la orden: un reintento de red no crea dos sesiones
    const customer = await clienteStripe(env, orden);
    const sus = await suscripcionDeOrden(env, orden);
    if (sus) {
      // Código de descuento o 5 % por recomendación: cupón por % reutilizable (vorka_FUNDADOR30, vorka_ref5); cupón de regalo:
      // por % o por monto, solo el primer cobro (vorka_regalo_…)
      let cupon = null;
      if (orden.descuento_codigo && orden.descuento_codigo_centavos > 0 && orden.descuento_duracion) {
        try { cupon = await cuponFijo(env, orden); } catch (e) { e.cupon = true; throw e; }
      }
      const s = await llamar(env, 'POST', '/checkout/sessions', sesionSuscripcion(env, orden, urls, customer, sus, cupon), { idempotencia: `checkout-${orden.id}` });
      return { sessionId: s.id, url: s.url };
    }
    // Pago único: un solo cupón de un solo uso por el monto exacto de todo el descuento (código o 5 % por recomendación
    // más Puntos Vorka); Stripe lo muestra en el pago y el recibo
    let cupon = null;
    if (orden.descuento_centavos > 0) {
      const nombre = nombreCupon(orden);
      try {
        const c = await llamar(env, 'POST', '/coupons', { amount_off: orden.descuento_centavos, currency: orden.moneda.toLowerCase(), duration: 'once', max_redemptions: 1, name: nombre.slice(0, 40), metadata: { order_id: orden.id } },
          { idempotencia: `cupon-${orden.id}` });
        cupon = c.id;
      } catch (e) { e.cupon = true; throw e; }   // el checkout lo distingue: ofrece pagar sin el descuento
    }
    const s = await llamar(env, 'POST', '/checkout/sessions', sesionCheckout(env, orden, urls, customer, cupon), { idempotencia: `checkout-${orden.id}` });
    return { sessionId: s.id, url: s.url };
  },

  async leerWebhook(request, env) {
    const cuerpo = await request.text();
    if (!(await firmaValida(cuerpo, request.headers.get('stripe-signature'), env.STRIPE_WEBHOOK_SECRET))) return null;
    const ev = JSON.parse(cuerpo);
    // pago: id del PaymentIntent del objeto (para reembolsos); se vuelve a consultar en la API antes de usarlo
    return { id: ev.id, tipo: ev.type, objeto: ev.data?.object?.id, pago: ev.data?.object?.payment_intent || null, payload: cuerpo };
  },

  // Nunca se usa el contenido del webhook: solo su tipo y el id del objeto, y se consulta a Stripe.
  async interpretar(evento, env) {
    if (EVENTOS_SESION.includes(evento.tipo)) {
      const s = await llamar(env, 'GET', `/checkout/sessions/${encodeURIComponent(evento.objeto)}?expand[]=payment_intent.payment_method&expand[]=payment_intent.latest_charge.balance_transaction`);
      const orderId = s.metadata?.order_id || s.client_reference_id;
      if (!orderId) return null;
      const pi = typeof s.payment_intent === 'object' ? s.payment_intent : null;
      let resultado;
      if (s.payment_status === 'paid' || s.payment_status === 'no_payment_required') resultado = 'aprobado';
      else if (s.status === 'expired') resultado = 'rechazado';
      else resultado = resultadoDeIntent(pi) || 'pendiente';
      return {
        orderId, resultado,
        monto_centavos: s.amount_total, moneda: s.currency,
        provider_payment_id: pi?.id || null,
        metodo_pago: pi?.payment_method?.type || null,
        // Para el reparto a creadores: el cargo (source_transaction) y la comisión real que cobró Stripe
        provider_charge_id: typeof pi?.latest_charge === 'object' ? pi.latest_charge?.id : pi?.latest_charge || null,
        stripe_fee_centavos: pi?.latest_charge?.balance_transaction?.fee ?? null,
        // Modo suscripción: no hay PaymentIntent en la sesión; la suscripción se guarda aparte (suscripcionDe)
        suscripcion_id: typeof s.subscription === 'object' ? s.subscription?.id : s.subscription || null,
      };
    }
    if (evento.tipo === 'charge.refunded') {
      // Se consulta el PaymentIntent (no la API de Charges) y su último cargo
      if (!evento.pago) return null;
      const pi = evento.pi = await llamar(env, 'GET', `/payment_intents/${encodeURIComponent(evento.pago)}?expand[]=latest_charge`);
      const orderId = pi.metadata?.order_id;
      // Reembolso parcial: no se revoca el acceso (se decide a mano en el panel)
      if (!orderId || !pi.latest_charge?.refunded) return null;
      return { orderId, resultado: 'reembolsado', provider_payment_id: pi.id };
    }
    if (evento.tipo === 'charge.dispute.created') {
      const d = evento.disputa = await llamar(env, 'GET', `/disputes/${encodeURIComponent(evento.objeto)}?expand[]=payment_intent`);
      const orderId = d.payment_intent?.metadata?.order_id;
      if (!orderId) return null;
      return { orderId, resultado: 'reembolsado', provider_payment_id: d.payment_intent.id };
    }
    return null;
  },

  // Suscripción afectada por el evento, leída de la API (con los productos de cada renglón) para guardarla. null si no aplica.
  async suscripcionDe(evento, env, pago) {
    let id = pago?.suscripcion_id || null;
    if (!id && evento.tipo.startsWith('customer.subscription.')) id = evento.objeto;
    if (!id && evento.tipo.startsWith('invoice.')) {
      // payments: el cobro de la factura (para el reparto a creadores; connect.js › cobroDeFactura)
      const inv = evento.factura = await llamar(env, 'GET', `/invoices/${encodeURIComponent(evento.objeto)}?expand[]=payments`);
      // Desde la API 2025-03-31 la suscripción de la factura vive en parent.subscription_details
      id = inv.parent?.subscription_details?.subscription || inv.subscription || null;
      if (typeof id === 'object') id = id?.id;
    }
    if (!id) return null;
    return llamar(env, 'GET', `/subscriptions/${encodeURIComponent(id)}?expand[]=items.data.price.product`);
  },

  // Factura de un invoice.paid, leída de la API (la misma consulta de suscripcionDe si ya se hizo). Para los puntos de renovaciones (Puntos Vorka).
  async facturaDe(evento, env) {
    if (evento.tipo !== 'invoice.paid') return null;
    return evento.factura || llamar(env, 'GET', `/invoices/${encodeURIComponent(evento.objeto)}?expand[]=payments`);
  },

  // Reembolso o disputa: el PaymentIntent afectado (lo usa el reparto de suscripciones de creadores, que se liga al cobro de
  // cada factura y no a una orden). Reusa lo que ya consultó interpretar. null si el evento no es de ese tipo.
  async pagoRevertido(evento, env) {
    if (evento.tipo === 'charge.refunded') {
      if (!evento.pago) return null;
      const pi = evento.pi || await llamar(env, 'GET', `/payment_intents/${encodeURIComponent(evento.pago)}?expand[]=latest_charge`);
      // monto / reembolsado: del cargo, para revertir la parte proporcional de un reembolso parcial (Embajadores Vorka)
      const ch = typeof pi.latest_charge === 'object' ? pi.latest_charge : null;
      return { pago_id: pi.id, parcial: !ch?.refunded, monto: ch?.amount ?? null, reembolsado: ch?.amount_refunded ?? null };
    }
    if (evento.tipo === 'charge.dispute.created') {
      const d = evento.disputa || await llamar(env, 'GET', `/disputes/${encodeURIComponent(evento.objeto)}?expand[]=payment_intent`);
      const pi = typeof d.payment_intent === 'object' ? d.payment_intent?.id : d.payment_intent;
      return pi ? { pago_id: pi, parcial: false } : null;
    }
    return null;
  },
};
