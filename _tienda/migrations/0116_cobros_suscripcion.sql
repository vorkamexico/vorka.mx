-- Cobros de renovación de suscripciones (Stripe Billing). La primera factura de cada suscripción ya es una orden de la
-- tienda; las siguientes (renovaciones, cambios de plan) no lo eran y no se contaban en el panel. Cada factura pagada que
-- no es la primera queda aquí (webhook invoice.paid) y la sincronización de cada hora trae las que falten de Stripe.
CREATE TABLE IF NOT EXISTS cobros_suscripcion (
  factura_id         TEXT PRIMARY KEY,
  suscripcion_id     TEXT NOT NULL,
  order_id           TEXT,                 -- la orden con que empezó la suscripción (si la hay)
  app                TEXT,
  product_id         TEXT,
  email              TEXT,
  nombre             TEXT,
  monto_centavos     INTEGER NOT NULL,
  stripe_fee_centavos INTEGER,             -- null = Stripe aún no liquida el cargo (se completa en la sincronización)
  pago_id            TEXT,
  motivo             TEXT,                 -- billing_reason de Stripe (subscription_cycle, subscription_update…)
  creador_id         TEXT,
  pagada_at          TEXT NOT NULL,
  creado             TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE INDEX IF NOT EXISTS cobros_suscripcion_pagada ON cobros_suscripcion(pagada_at);
CREATE TABLE IF NOT EXISTS sync_marcas (clave TEXT PRIMARY KEY, at TEXT NOT NULL);
