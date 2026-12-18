// Club Negocio Lleno › 50 % en Vende Pro (CLUB50) mientras siga en el club. Corre una vez al día (9:17, Ciudad de México): a cada suscripción de
// Vende pagada con CLUB50 cuya persona ya no tiene el club vigente le quita el descuento en Stripe (desde su siguiente cobro
// paga el precio normal), lo marca en suscripciones.club_descuento_quitado_at y le avisa por correo. Si vuelve al club, el
// descuento no regresa solo (lo ve Vorka a mano).
import { all, run } from '../util.js';
import { suscripcionApp } from '../suscripciones.js';
import { llamar } from '../pagos/stripe.js';
import { enviar, marco, P } from '../correo.js';

export const CODIGO = 'CLUB50';

export async function quitarDescuentosClub(env, { ahora = new Date().toISOString() } = {}) {
  if (!env.STRIPE_SECRET_KEY) return { revisadas: 0 };
  const subs = await all(env, `SELECT s.id, s.email FROM suscripciones s JOIN orders o ON o.id = s.order_id
    WHERE o.descuento_codigo = ? AND s.id LIKE 'sub_%' AND s.estado IN ('active', 'trialing', 'past_due') AND s.club_descuento_quitado_at IS NULL LIMIT 50`, CODIGO);
  let quitados = 0;
  for (const s of subs) {
    if ((await suscripcionApp(env, s.email, 'club'))?.vigente) continue;
    try {
      await llamar(env, 'DELETE', `/subscriptions/${s.id}/discount`);
    } catch (e) {
      if (e.status !== 404) { console.error('club: quitar descuento', s.id, e.message); continue; }   // 404 = ya no tenía descuento
    }
    await run(env, 'UPDATE suscripciones SET club_descuento_quitado_at = ? WHERE id = ?', ahora, s.id);
    quitados++;
    await enviar(env, { para: s.email, asunto: 'Tu 50 % en Vende Pro terminó', idempotencia: `club-vende-fin-${s.id}`,
      html: marco('Tu 50 % en Vende Pro terminó', `<p style="${P}">El descuento de 50 % en Vende Pro era para miembros del Club Negocio Lleno. Como tu membresía del club ya no está activa, desde tu siguiente cobro Vende Pro queda en su precio normal.</p><p style="${P}">Tus datos en Vende siguen igual. Si quieres volver al club, entra a vorka.mx/learn/club.</p>`, { etiqueta: 'Club Negocio Lleno' }),
      texto: 'El descuento de 50 % en Vende Pro era para miembros del Club Negocio Lleno. Como tu membresía ya no está activa, desde tu siguiente cobro Vende Pro queda en su precio normal. Tus datos en Vende siguen igual.' }).catch(e => console.error('club: aviso fin descuento', e?.message));
  }
  return { revisadas: subs.length, quitados };
}
