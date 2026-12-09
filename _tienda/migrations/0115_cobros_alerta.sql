-- Avisos de cobro a Vorka OS (src/cobros-alerta.js): ningún cobro fallido de una suscripción de cliente pasa desapercibido.
-- Un renglón por problema de cobro, abierto hasta que se resuelve (Te toca de os.vorka.mx lo muestra mientras esté abierto):
--   tarjeta_rechazada      id = la factura de Stripe (in_…): el banco rechazó el cobro de una renovación
--   transferencia_vencida  id = 'tra:<suscripción>:<fecha de vencimiento>': venció una suscripción por transferencia sin pago
--   tarjeta_por_vencer     id = 'tarjeta:<suscripción>:<fecha del cobro>': la tarjeta guardada vence antes del siguiente cobro
-- etapas: a dónde llegó (primero, ultimo, unpaid, canceled, past_due, por_vencer) · avisado: de cuáles ya se avisó.
-- Así se avisa una sola vez por etapa y no por cada reintento de Stripe; lo que no se pudo avisar lo reintenta el cron.
CREATE TABLE IF NOT EXISTS cobros_alerta (
  id              TEXT PRIMARY KEY,
  tipo            TEXT NOT NULL,
  suscripcion_id  TEXT NOT NULL,
  email           TEXT,
  nombre          TEXT,
  app             TEXT,
  producto        TEXT,
  monto_centavos  INTEGER,
  intento         INTEGER,
  proximo_intento TEXT,            -- siguiente reintento de Stripe (NULL = ya no reintentará)
  vence           TEXT,            -- fecha del cobro (renovación) o del vencimiento de la transferencia
  liga_pago       TEXT,            -- hosted_invoice_url de Stripe: ahí el cliente paga con otra tarjeta
  detalle         TEXT,            -- tarjeta_por_vencer: «Visa •••• 4242, vence 11/2026» o «sin tarjeta guardada»
  etapas          TEXT NOT NULL DEFAULT '',
  avisado         TEXT NOT NULL DEFAULT '',
  estado          TEXT NOT NULL DEFAULT 'abierta',   -- abierta | resuelta | cerrada (quitada a mano o vieja)
  created_at      TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  updated_at      TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  resuelta_at     TEXT
);
CREATE INDEX IF NOT EXISTS idx_cobros_alerta_estado ON cobros_alerta (estado, tipo);
CREATE INDEX IF NOT EXISTS idx_cobros_alerta_sub ON cobros_alerta (suscripcion_id, estado);
