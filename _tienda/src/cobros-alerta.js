// Avisos de cobro a Vorka OS: ningún cobro fallido de una suscripción de cliente pasa desapercibido (dic 2026: a un cliente
// le rechazaron la tarjeta 3 veces en 4 días y nadie del equipo se enteró). Vale para TODAS las apps de Vorka (no para los SaaS
// de creadores: esos avisan a su creador en creadores-saas.js). Tabla cobros_alerta (migración 0115).
//  · Tarjeta rechazada (invoice.payment_failed): aviso en el primer fallo de cada factura, no en cada reintento; otro si fue el
//    último intento (Stripe ya no reintentará) y otro si la suscripción se pausa (unpaid) o se cancela por falta de pago.
//    Se cierra sola cuando la factura se paga (invoice.paid) y entonces avisa que ya pagó.
//  · Transferencia vencida (suscripciones por transferencia, src/transferencias.js): al pasar a past_due y al pausarse (unpaid).
//  · Tarjeta por vencer: una vez al día, las renovaciones con tarjeta de los próximos 3 días cuya tarjeta guardada vence antes
//    del cobro (o que no tienen tarjeta).
// El aviso va a Vorka OS (Correo.avisarCobro: campana y celular de quien ve la tienda y de Ejecutivo) y lo abierto sale en
// «Te toca» (Admin.cobrosPorAtender) con la liga de pago de Stripe y el mensaje de WhatsApp listo para copiar.
// Si Vorka OS no contesta, el cron de cada hora lo vuelve a intentar (etapas ≠ avisado). Nunca tumba el webhook.
import { one, all, run, ahoraISO } from './util.js';
import { llamar } from './pagos/stripe.js';
import { enviar, marco, boton, esc, P, SOPORTE } from './correo.js';

const DIA = 864e5;
export const DIAS_TARJETA = 3;            // cuántos días antes de la renovación se revisa la tarjeta
export const HORA_TARJETA_UTC = 15;       // 9:17 en el centro de México (el cron corre a los :17)
const DIAS_CERRAR = 14;                   // lo cancelado o vencido hace más de esto se cierra solo

const segISO = s => (s ? new Date(s * 1000).toISOString() : null);
const lista = t => String(t || '').split(',').filter(Boolean);
const unir = (...l) => [...new Set(l.flat().filter(Boolean))].join(',');
export const pesos = c => '$' + (Number(c || 0) / 100).toLocaleString('es-MX', { minimumFractionDigits: 0, maximumFractionDigits: 2 });
export const fechaCorta = iso => (iso ? new Date(iso).toLocaleDateString('es-MX', { timeZone: 'America/Mexico_City', day: 'numeric', month: 'long' }) : '');
const appCorta = r => String(r.producto || r.app || 'tu app').split(' · ')[0];
const primerNombre = n => String(n || '').trim().split(/\s+/)[0] || '';
const prueba = env => !!env.SITE_URL && env.SITE_URL !== 'https://vorka.mx';

async function datosDe(env, fila) {
  const p = await one(env, 'SELECT nombre FROM products WHERE id = ?', fila.product_id);
  const o = fila.order_id ? await one(env, 'SELECT nombre FROM orders WHERE id = ?', fila.order_id) : null;
  return { producto: p?.nombre || null, nombre: fila.nombre || o?.nombre || null };
}

async function guardar(env, a) {
  await run(env, `INSERT INTO cobros_alerta (id, tipo, suscripcion_id, email, nombre, app, producto, monto_centavos, intento, proximo_intento, vence, liga_pago, detalle, etapas)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)
    ON CONFLICT (id) DO UPDATE SET nombre = COALESCE(excluded.nombre, cobros_alerta.nombre), monto_centavos = excluded.monto_centavos,
      intento = MAX(COALESCE(excluded.intento, 0), COALESCE(cobros_alerta.intento, 0)), proximo_intento = excluded.proximo_intento,
      liga_pago = COALESCE(excluded.liga_pago, cobros_alerta.liga_pago), detalle = COALESCE(excluded.detalle, cobros_alerta.detalle), updated_at = ?`,
    a.id, a.tipo, a.suscripcion_id, a.email, a.nombre || null, a.app, a.producto || null, a.monto_centavos ?? null, a.intento ?? null, a.proximo_intento || null,
    a.vence || null, a.liga_pago || null, a.detalle || null, '', ahoraISO());
  await sumarEtapas(env, a.id, a.etapas);
}
async function sumarEtapas(env, id, etapas) {
  const r = await one(env, 'SELECT etapas FROM cobros_alerta WHERE id = ?', id);
  if (!r) return;
  const nuevas = unir(lista(r.etapas), etapas);
  if (nuevas !== r.etapas) await run(env, 'UPDATE cobros_alerta SET etapas = ?, updated_at = ? WHERE id = ?', nuevas, ahoraISO(), id);
}

// ---------- textos ----------
// El mensaje para el cliente, listo para pegar en WhatsApp: amable y sin tecnicismos
export function mensajeWhatsApp(r) {
  const hola = `Hola${primerNombre(r.nombre) ? ', ' + primerNombre(r.nombre) : ''}. ¿Cómo estás?`;
  const app = appCorta(r), monto = pesos(r.monto_centavos);
  const e = lista(r.etapas);
  if (r.tipo === 'transferencia_vencida')
    return `${hola} Te escribo de Vorka para recordarte que tu pago de ${app} por ${monto} venció el ${fechaCorta(r.vence)}.`
      + (e.includes('unpaid') ? ' Por ahora tu cuenta quedó en pausa; en cuanto llegue el pago se vuelve a activar sola.' : '')
      + ' Cuando hagas la transferencia, mándame el comprobante por aquí y queda al corriente. ¡Gracias!';
  if (r.tipo === 'tarjeta_por_vencer')
    return `${hola} Te escribo de Vorka: ${r.detalle === 'sin tarjeta guardada' ? 'no tenemos una tarjeta guardada para' : 'la tarjeta con la que pagas ' + app + ' vence antes de'} tu próximo cobro del ${fechaCorta(r.vence)}.`
      + ' Para que tu servicio no se interrumpa, actualízala desde tu cuenta en la app, en la parte de tu suscripción, o dime y te ayudo. ¡Gracias!';
  return `${hola} Te escribo de Vorka porque el banco no aceptó el cobro de ${monto} de tu suscripción de ${app}.`
    + ' A veces pasa por el límite de la tarjeta, porque ya venció o por un bloqueo de seguridad del banco.'
    + (e.includes('unpaid') || e.includes('canceled') ? ' Por ahora tu servicio quedó en pausa;' : ' Para que tu servicio siga sin pausas,')
    + (r.liga_pago ? ` puedes pagarlo aquí con la misma u otra tarjeta: ${r.liga_pago}` : ' dime y te mando la liga para pagar con otra tarjeta.')
    + '\n\nSi prefieres pagar por transferencia, dime y te paso los datos. ¡Gracias!';
}

// Título del aviso, resumen (lo que pasó, para «Te toca») y qué hacer, según la etapa más grave a la que llegó.
// cuerpo = resumen + qué hacer (campana y celular)
export function textoAviso(r) {
  const quien = r.nombre || r.email, app = appCorta(r), monto = pesos(r.monto_centavos), e = lista(r.etapas);
  const t = (titulo, resumen, accion) => ({ titulo, resumen, cuerpo: `${resumen}. ${accion}` });
  if (r.tipo === 'transferencia_vencida') {
    if (e.includes('unpaid')) return t(`Se pausó ${app} de ${quien}`, `${app} · ${monto} · venció el ${fechaCorta(r.vence)} y no llegó la transferencia`, 'Mándale el mensaje desde Te toca.');
    return t(`Venció la transferencia de ${quien}`, `${app} · ${monto} · venció el ${fechaCorta(r.vence)}; sigue con servicio unos días`, 'Mándale el mensaje desde Te toca.');
  }
  if (r.tipo === 'tarjeta_por_vencer')
    return t(`La tarjeta de ${quien} vence antes de su cobro`, `${app} · ${monto} el ${fechaCorta(r.vence)} · ${r.detalle || 'revisa su tarjeta'}`, 'Pídele que la actualice (mensaje listo en Te toca).');
  if (e.includes('canceled')) return t(`Se canceló por falta de pago: ${quien}`, `${app} · ${monto} · Stripe ya no lo cobrará`, 'Escríbele con la liga de pago desde Te toca.');
  if (e.includes('unpaid')) return t(`Se pausó la suscripción de ${quien}`, `${app} · ${monto} · fallaron todos los intentos`, 'Mándale la liga de pago desde Te toca.');
  if (e.includes('ultimo')) return t(`Último intento fallido: ${quien}`, `${app} · ${monto} · intento ${r.intento || 1} · Stripe ya no reintentará`, 'Mándale hoy la liga de pago desde Te toca.');
  return t(`No se pudo cobrar a ${quien}`, `${app} · ${monto} · intento ${r.intento || 1}${r.proximo_intento ? ` · Stripe reintenta el ${fechaCorta(r.proximo_intento)}` : ''}`, 'Mándale la liga de pago desde Te toca.');
}

// Lo que ve Vorka OS (Te toca y el aviso)
export function formaAlerta(r) {
  return { id: r.id, tipo: r.tipo, suscripcion_id: r.suscripcion_id, email: r.email, nombre: r.nombre, app: r.app, producto: r.producto, monto_centavos: r.monto_centavos,
    intento: r.intento, proximo_intento: r.proximo_intento, vence: r.vence, liga_pago: r.liga_pago, detalle: r.detalle, etapas: lista(r.etapas),
    creada: r.created_at, ...textoAviso(r), mensaje: mensajeWhatsApp(r) };
}

// Avisa en Vorka OS las etapas que aún no se avisan. true si quedó avisado (o no había nada que avisar).
export async function notificar(env, id) {
  const r = await one(env, 'SELECT * FROM cobros_alerta WHERE id = ?', id);
  if (!r || r.estado !== 'abierta') return true;
  if (!lista(r.etapas).some(e => !lista(r.avisado).includes(e))) return true;
  const a = formaAlerta(r);
  try {
    if (!env.CORREO?.avisarCobro) throw new Error('Vorka OS sin avisarCobro');
    await env.CORREO.avisarCobro({ id: r.id, tipo: r.tipo, titulo: (prueba(env) ? 'Prueba · ' : '') + a.titulo, cuerpo: a.cuerpo, urgente: r.tipo !== 'tarjeta_por_vencer' });
  } catch (e) { console.error('cobros: aviso', r.id, e?.message); return false; }
  await run(env, 'UPDATE cobros_alerta SET avisado = ?, updated_at = ? WHERE id = ?', r.etapas, ahoraISO(), r.id);
  return true;
}

// ---------- desde el webhook de Stripe ----------
// fila: el renglón de suscripciones (guardarSuscripcion) · factura: la de Stripe (ya consultada en la API, nunca del webhook)
export async function eventoCobro(env, { tipo, sub, fila, factura }) {
  if (!fila || fila.creador_id) return;
  if (tipo === 'invoice.payment_failed' && factura) return facturaFallida(env, factura, fila);
  if (tipo === 'invoice.paid' && factura) return facturaPagada(env, factura, fila);
  if (tipo.startsWith('customer.subscription.')) return cambioSuscripcion(env, sub, fila);
}

export async function facturaFallida(env, f, fila) {
  if (f.status === 'paid' || f.status === 'void') return;
  const d = await datosDe(env, fila);
  const etapas = ['primero'];
  // Sin siguiente intento: ese fue el último (o la suscripción ya no cobra sola)
  if (!f.next_payment_attempt) etapas.push('ultimo');
  if (['unpaid', 'canceled'].includes(fila.estado)) etapas.push(fila.estado);
  await guardar(env, { id: f.id, tipo: 'tarjeta_rechazada', suscripcion_id: fila.id, email: fila.email, nombre: d.nombre || f.customer_name, app: fila.app, producto: d.producto,
    monto_centavos: f.amount_due ?? f.amount_remaining ?? fila.monto_centavos, intento: f.attempt_count || 1, proximo_intento: segISO(f.next_payment_attempt),
    vence: segISO(f.period_end || f.created), liga_pago: f.hosted_invoice_url || null, etapas });
  await notificar(env, f.id);
  await avisarCliente(env, f.id);
}

async function facturaPagada(env, f, fila) {
  // La renovación se cobró: la tarjeta por vencer de esa suscripción ya no importa
  await run(env, "UPDATE cobros_alerta SET estado = 'resuelta', resuelta_at = ?, updated_at = ? WHERE suscripcion_id = ? AND tipo = 'tarjeta_por_vencer' AND estado = 'abierta'", ahoraISO(), ahoraISO(), fila.id);
  const r = await one(env, "SELECT * FROM cobros_alerta WHERE id = ? AND estado = 'abierta'", f.id);
  if (!r) return;
  await run(env, "UPDATE cobros_alerta SET estado = 'resuelta', resuelta_at = ?, updated_at = ? WHERE id = ?", ahoraISO(), ahoraISO(), r.id);
  if (r.avisado) await env.CORREO?.avisarCobro?.({ id: r.id, tipo: 'pagado', titulo: `${prueba(env) ? 'Prueba · ' : ''}${r.nombre || r.email} ya pagó`,
    cuerpo: `${appCorta(r)} · ${pesos(f.amount_paid ?? r.monto_centavos)}. Se resolvió el cobro que había fallado.`, urgente: false }).catch(e => console.error('cobros: aviso pagado', r.id, e?.message));
}

async function cambioSuscripcion(env, sub, fila) {
  const porFalta = fila.estado === 'unpaid' || (fila.estado === 'canceled' && sub?.cancellation_details?.reason === 'payment_failed');
  if (!porFalta) return;
  for (const r of await all(env, "SELECT id FROM cobros_alerta WHERE suscripcion_id = ? AND tipo = 'tarjeta_rechazada' AND estado = 'abierta'", fila.id)) {
    await sumarEtapas(env, r.id, [fila.estado]);
    await notificar(env, r.id);
    await avisarCliente(env, r.id);
  }
}

// ---------- cron de cada hora ----------
export async function revisarCobros(env, ahora = Date.now()) {
  const out = { transferencias: 0, red: 0, tarjetas: 0, reintentos: 0, cerradas: 0, recordatorios: 0 };
  // 1. Transferencias vencidas (revisarTransferencias ya las pasó a past_due / unpaid)
  for (const s of await all(env, `SELECT s.* FROM suscripciones s WHERE s.metodo = 'transferencia' AND s.cobrar = 1 AND s.estado IN ('past_due', 'unpaid') AND s.creador_id IS NULL`)) {
    const d = await datosDe(env, s), id = `tra:${s.id}:${String(s.periodo_fin).slice(0, 10)}`;
    const nueva = !(await one(env, 'SELECT 1 x FROM cobros_alerta WHERE id = ?', id));
    await guardar(env, { id, tipo: 'transferencia_vencida', suscripcion_id: s.id, email: s.email, nombre: d.nombre, app: s.app, producto: d.producto,
      monto_centavos: s.monto_centavos, vence: s.periodo_fin, etapas: [s.estado] });
    if (nueva) out.transferencias++;
  }
  // …y las que ya se pagaron (otro vencimiento), se apagaron o volvieron a estar al corriente
  for (const r of await all(env, `SELECT a.id FROM cobros_alerta a LEFT JOIN suscripciones s ON s.id = a.suscripcion_id
      WHERE a.tipo = 'transferencia_vencida' AND a.estado = 'abierta' AND (s.id IS NULL OR s.estado NOT IN ('past_due', 'unpaid') OR a.id != 'tra:' || s.id || ':' || substr(s.periodo_fin, 1, 10))`)) {
    await run(env, "UPDATE cobros_alerta SET estado = 'resuelta', resuelta_at = ?, updated_at = ? WHERE id = ?", ahoraISO(), ahoraISO(), r.id);
    out.cerradas++;
  }
  // 2. Red de seguridad: suscripciones con tarjeta atrasadas sin aviso abierto (un webhook que no llegó o falló)
  if (env.STRIPE_SECRET_KEY) {
    const l = await all(env, `SELECT * FROM suscripciones WHERE COALESCE(metodo, 'stripe') != 'transferencia' AND creador_id IS NULL AND estado IN ('past_due', 'unpaid')
      AND id NOT IN (SELECT suscripcion_id FROM cobros_alerta WHERE tipo = 'tarjeta_rechazada' AND estado = 'abierta') LIMIT 10`);
    for (const s of l) {
      try {
        const sub = await llamar(env, 'GET', `/subscriptions/${encodeURIComponent(s.id)}?expand[]=latest_invoice`);
        const f = typeof sub.latest_invoice === 'object' ? sub.latest_invoice : null;
        if (f?.status === 'open' && (f.attempt_count || 0) > 0) {
          await facturaFallida(env, f, { ...s, estado: sub.status });
          out.red++;
        }
      } catch (e) { console.error('cobros: red', s.id, e?.message); }
    }
  }
  // 3. Tarjeta por vencer: una vez al día
  if (new Date(ahora).getUTCHours() === HORA_TARJETA_UTC) out.tarjetas = await revisarTarjetas(env, ahora).catch(e => { console.error('cobros: tarjetas', e?.message); return 0; });
  // 3b. Recordatorio al cliente que sigue sin pagar: una vez al día se revisa a quién le toca
  if (new Date(ahora).getUTCHours() === HORA_RECORDAR_UTC) out.recordatorios = await recordarClientes(env, ahora).catch(e => { console.error('cobros: recordatorios', e?.message); return 0; });
  // 4. Lo que no se pudo avisar (Vorka OS no contestó)
  for (const r of await all(env, "SELECT id FROM cobros_alerta WHERE estado = 'abierta' AND etapas != avisado LIMIT 20"))
    if (await notificar(env, r.id)) out.reintentos++;
  // …y los correos al cliente que no salieron (Resend o Vorka OS caídos)
  for (const r of await all(env, `SELECT id FROM cobros_alerta WHERE estado = 'abierta' AND tipo IN ('tarjeta_rechazada', 'tarjeta_por_vencer')
      AND etapas != cliente_avisado LIMIT 20`))
    await avisarCliente(env, r.id);
  // 5. Limpieza: tarjetas por vencer cuya fecha ya pasó (si el cobro falló, ya hay aviso de tarjeta rechazada) y rechazos de
  //    suscripciones canceladas hace más de 2 semanas
  const viejo = new Date(ahora - DIAS_CERRAR * DIA).toISOString();
  out.cerradas += (await run(env, `UPDATE cobros_alerta SET estado = 'cerrada', resuelta_at = ?, updated_at = ? WHERE estado = 'abierta' AND (
      (tipo = 'tarjeta_por_vencer' AND vence < ?)
      OR (tipo = 'tarjeta_rechazada' AND suscripcion_id IN (SELECT id FROM suscripciones WHERE estado = 'canceled' AND COALESCE(cancelada_at, updated_at) < ?)))`,
    ahoraISO(), ahoraISO(), new Date(ahora - DIA).toISOString(), viejo)).meta.changes;
  return out;
}

// Renovaciones con tarjeta de los próximos DIAS_TARJETA días: ¿la tarjeta guardada sigue vigente el día del cobro?
export async function revisarTarjetas(env, ahora = Date.now()) {
  if (!env.STRIPE_SECRET_KEY) return 0;
  const l = await all(env, `SELECT * FROM suscripciones WHERE COALESCE(metodo, 'stripe') != 'transferencia' AND creador_id IS NULL AND estado IN ('active', 'trialing')
    AND cancelar_al_final = 0 AND periodo_fin > ? AND periodo_fin <= ?`, new Date(ahora).toISOString(), new Date(ahora + DIAS_TARJETA * DIA).toISOString());
  let n = 0;
  for (const s of l) {
    const id = `tarjeta:${s.id}:${String(s.periodo_fin).slice(0, 10)}`;
    if (await one(env, 'SELECT 1 x FROM cobros_alerta WHERE id = ?', id)) continue;
    try {
      const sub = await llamar(env, 'GET', `/subscriptions/${encodeURIComponent(s.id)}?expand[]=default_payment_method&expand[]=customer.invoice_settings.default_payment_method`);
      const pm = (typeof sub.default_payment_method === 'object' && sub.default_payment_method) || sub.customer?.invoice_settings?.default_payment_method || null;
      const pmObj = typeof pm === 'object' ? pm : null;
      const detalle = tarjetaVence(pmObj, s.periodo_fin);
      if (!detalle) continue;
      const d = await datosDe(env, s);
      await guardar(env, { id, tipo: 'tarjeta_por_vencer', suscripcion_id: s.id, email: s.email, nombre: d.nombre || sub.customer?.name, app: s.app, producto: d.producto,
        monto_centavos: s.monto_centavos, vence: s.periodo_fin, detalle, etapas: ['por_vencer'] });
      await notificar(env, id);
      await avisarCliente(env, id);
      n++;
    } catch (e) { console.error('cobros: tarjeta', s.id, e?.message); }
  }
  return n;
}

// null si la tarjeta sirve el día del cobro; si no, el texto para el aviso. Una tarjeta vale hasta el último día de su mes.
export function tarjetaVence(pm, cobroISO) {
  if (!pm) return 'sin tarjeta guardada';
  const c = pm.card;
  if (!c) return null;   // otro método (no es tarjeta): no se revisa
  const finTarjeta = Date.UTC(c.exp_year, c.exp_month, 1);   // primer día del mes siguiente
  if (finTarjeta > Date.parse(cobroISO)) return null;
  const marca = String(c.brand || 'Tarjeta').replace(/^./, x => x.toUpperCase()).replace('Amex', 'American Express');
  return `${marca} •••• ${c.last4 || '????'}, vence ${String(c.exp_month).padStart(2, '0')}/${c.exp_year}`;
}

// ---------- correo al cliente ----------
// Cada app dice dónde administra el cliente su suscripción (para «o entra a tu cuenta»). Sin app conocida, solo la liga.
const CUENTA_APP = {
  vuelve: 'https://os.vorka.mx/vuelve/#/cuenta', mostrador: 'https://os.vorka.mx/vuelve/#/cuenta', agenda: 'https://os.vorka.mx/agenda/#/cuenta',
  portales: 'https://inmuebles.vorka.mx/panel#/ajustes',
};
// Lo que pierde si no paga, dicho claro (solo lo que de verdad pasa en cada app)
const PIERDE = {
  vuelve: 'Si se pausa, tus clientes dejan de sumar visitas y de recibir tus avisos, y después de 90 días en pausa se borran todos tus clientes registrados, sus visitas y su historial. No se pueden recuperar.',
  portales: 'Si se pausa, tu panel queda solo para consulta y después tu sitio deja de verse, así que dejan de llegarte prospectos.',
};
export const DIAS_RECORDAR = 2, MAX_RECORDATORIOS = 6, HORA_RECORDAR_UTC = 16;   // 10:17 en el centro de México
// Qué etapa se le cuenta al cliente (la más grave a la que llegó). canceled no lleva correo: ya no hay factura que pagar.
const ETAPAS_CLIENTE = ['por_vencer', 'primero', 'ultimo', 'unpaid'];
const etapaCliente = e => [...ETAPAS_CLIENTE].reverse().find(x => e.includes(x)) || null;

export function correoCliente(r) {
  const e = lista(r.etapas), etapa = etapaCliente(e);
  if (!etapa) return null;
  const app = appCorta(r), monto = pesos(r.monto_centavos), hola = `Hola${primerNombre(r.nombre) ? ', ' + esc(primerNombre(r.nombre)) : ''}.`;
  const cuenta = CUENTA_APP[r.app];
  const ayuda = `<p style="${P}">¿Prefieres pagar por transferencia o tienes alguna duda? Escríbenos a <a href="mailto:${SOPORTE.correo}">${SOPORTE.correo}</a> o por <a href="${SOPORTE.whatsapp}">WhatsApp</a> y lo resolvemos contigo.</p>`;
  if (etapa === 'por_vencer') {
    if (!cuenta) return null;
    const asunto = `Actualiza tu tarjeta para que ${app} siga sin pausas`;
    const html = marco(asunto, `<p style="${P}">${hola} ${r.detalle === 'sin tarjeta guardada' ? 'No tenemos una tarjeta guardada para' : `La tarjeta con la que pagas ${esc(app)} (${esc(r.detalle || '')}) vence antes de`} tu próximo cobro del ${fechaCorta(r.vence)}.</p>
<p style="${P}">Para que tu servicio siga igual, pon una tarjeta vigente desde tu cuenta. Toma un minuto.</p>${boton(cuenta, 'Actualizar mi tarjeta')}${ayuda}`, { etiqueta: app });
    return { asunto, html, texto: `${hola.replace(/<[^>]+>/g, '')} La tarjeta con la que pagas ${app} vence antes de tu cobro del ${fechaCorta(r.vence)}. Actualízala aquí: ${cuenta}\n\n¿Dudas? ${SOPORTE.correo}` };
  }
  if (!r.liga_pago) return null;
  const pausa = etapa === 'unpaid';
  const asunto = pausa ? `Tu ${app} está en pausa: págalo aquí y se reactiva` : `No pudimos cobrar tu ${app}: págalo aquí en un minuto`;
  const html = marco(asunto, `<p style="${P}">${hola} Tu banco no aceptó el cobro de ${monto} de tu suscripción de ${esc(app)}. Pasa seguido: por el límite de la tarjeta, porque ya venció o por un bloqueo de seguridad del banco.</p>
<p style="${P}">${pausa ? 'Por ahora tu servicio quedó en pausa. En cuanto pagues se reactiva solo, con todo como lo dejaste.' : etapa === 'ultimo' ? 'Era el último intento automático: si no se paga, tu servicio se pausa.' : `Tu servicio sigue funcionando${r.proximo_intento ? ` y volveremos a intentar el ${fechaCorta(r.proximo_intento)}` : ''}, pero puedes dejarlo al corriente ya.`} En esta página segura puedes pagar con la misma u otra tarjeta:</p>
${PIERDE[r.app] ? `<p style="${P}"><b>${PIERDE[r.app]}</b></p>` : ''}
${boton(r.liga_pago, `Pagar ${monto}`)}${cuenta ? `<p style="${P}">Para cambiar la tarjeta de tus siguientes cobros, entra a <a href="${cuenta}">tu cuenta</a>.</p>` : ''}${ayuda}`, { etiqueta: app });
  return { asunto, html, texto: `${hola.replace(/<[^>]+>/g, '')} Tu banco no aceptó el cobro de ${monto} de ${app}.${PIERDE[r.app] ? ' ' + PIERDE[r.app] : ''} Págalo con la misma u otra tarjeta aquí: ${r.liga_pago}\n\n¿Dudas? ${SOPORTE.correo}` };
}

// Le manda al cliente el correo de la etapa nueva (una vez por factura y etapa; si falla, el cron lo reintenta).
export async function avisarCliente(env, id) {
  const r = await one(env, 'SELECT * FROM cobros_alerta WHERE id = ?', id);
  if (!r || r.estado !== 'abierta' || !r.email || !['tarjeta_rechazada', 'tarjeta_por_vencer'].includes(r.tipo)) return false;
  const e = lista(r.etapas), ya = lista(r.cliente_avisado);
  if (!e.some(x => !ya.includes(x))) return false;
  const etapa = etapaCliente(e), c = correoCliente(r);
  // Nada que mandar (cancelada, sin liga): se marca para no volver a intentarlo
  if (c && !ya.includes(etapa)) {
    try { await enviar(env, { para: r.email, ...c, idempotencia: `cobro-cliente-${r.id}-${etapa}`.slice(0, 120) }); }
    catch (x) { console.error('cobros: correo al cliente', r.id, x?.message); return false; }
  }
  const mandado = !!c && !ya.includes(etapa);
  if (mandado) await run(env, 'UPDATE cobros_alerta SET cliente_avisado = ?, cliente_recordado_at = ?, updated_at = ? WHERE id = ?', r.etapas, ahoraISO(), ahoraISO(), r.id);
  else await run(env, 'UPDATE cobros_alerta SET cliente_avisado = ?, updated_at = ? WHERE id = ?', r.etapas, ahoraISO(), r.id);
  return !!c;
}

// Recordatorio mientras siga sin pagarse: cada DIAS_RECORDAR días (a media mañana), hasta MAX_RECORDATORIOS. Solo tarjetas
// rechazadas con liga y suscripción no cancelada; se cuenta desde el último correo (de etapa o recordatorio).
export function correoRecordatorio(r) {
  const c = correoCliente({ ...r, etapas: lista(r.etapas).includes('unpaid') ? 'unpaid' : 'primero', proximo_intento: null });
  if (!c) return null;
  const app = appCorta(r), monto = pesos(r.monto_centavos);
  const asunto = lista(r.etapas).includes('unpaid') ? `Recordatorio: tu ${app} sigue en pausa por ${monto}` : `Recordatorio: tu pago de ${app} (${monto}) sigue pendiente`;
  return { ...c, asunto, html: c.html.replaceAll(esc(c.asunto), esc(asunto)) };
}
// Se cuenta en días de calendario del centro de México (UTC−6, sin horario de verano): si el último correo fue hace
// DIAS_RECORDAR días o más, sale el de hoy a media mañana. Antes se pedían ~48 h exactas y, si la tarjeta se rechazó
// después del mediodía, el primer recordatorio se iba al tercer día (12-dic).
const MX_MS = 6 * 3600e3;
export function limiteRecordatorio(ahora) {
  const inicioHoyMx = Math.floor((ahora - MX_MS) / DIA) * DIA + MX_MS;
  return inicioHoyMx - (DIAS_RECORDAR - 1) * DIA;
}
export async function recordarClientes(env, ahora = Date.now()) {
  const antes = new Date(limiteRecordatorio(ahora)).toISOString();
  const l = await all(env, `SELECT * FROM cobros_alerta WHERE estado = 'abierta' AND tipo = 'tarjeta_rechazada' AND liga_pago IS NOT NULL AND email IS NOT NULL
      AND cliente_avisado != '' AND instr(etapas, 'canceled') = 0 AND cliente_recordatorios < ? AND COALESCE(cliente_recordado_at, created_at) < ? LIMIT 30`, MAX_RECORDATORIOS, antes);
  let n = 0;
  for (const r of l) {
    const c = correoRecordatorio(r), k = (r.cliente_recordatorios || 0) + 1;
    if (!c) continue;
    try { await enviar(env, { para: r.email, ...c, idempotencia: `cobro-cliente-${r.id}-rec${k}`.slice(0, 120) }); }
    catch (x) { console.error('cobros: recordatorio al cliente', r.id, x?.message); continue; }
    await run(env, 'UPDATE cobros_alerta SET cliente_recordatorios = ?, cliente_recordado_at = ?, updated_at = ? WHERE id = ?', k, new Date(ahora).toISOString(), ahoraISO(), r.id);
    n++;
  }
  return n;
}

// Para las apps (Vuelve, Portales…): el cobro pendiente de esa suscripción, con la liga segura para pagarlo con otra tarjeta
export async function cobroPendienteDe(env, suscripcionId) {
  const r = await one(env, "SELECT * FROM cobros_alerta WHERE suscripcion_id = ? AND tipo = 'tarjeta_rechazada' AND estado = 'abierta' ORDER BY created_at DESC LIMIT 1", suscripcionId);
  return r ? { monto_centavos: r.monto_centavos, liga: r.liga_pago, intento: r.intento, proximo_intento: r.proximo_intento, ultimo: lista(r.etapas).includes('ultimo') } : null;
}

// ---------- RPC para Vorka OS ----------
export async function cobrosPorAtender(env) {
  return (await all(env, "SELECT * FROM cobros_alerta WHERE estado = 'abierta' ORDER BY created_at LIMIT 50")).map(formaAlerta);
}
// «Quitar» desde Te toca (ya se atendió por fuera): no se vuelve a mostrar ni a avisar
export async function cerrarCobroAlerta(env, id) {
  const r = await run(env, "UPDATE cobros_alerta SET estado = 'cerrada', resuelta_at = ?, updated_at = ? WHERE id = ? AND estado = 'abierta'", ahoraISO(), ahoraISO(), String(id || ''));
  return { ok: r.meta.changes > 0 };
}
