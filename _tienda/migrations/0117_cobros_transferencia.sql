-- Suscripciones por transferencia: su último pago registrado (desde noviembre de 2026) también cuenta como cobro en el panel
-- de la tienda. Los pagos nuevos los guarda src/transferencias.js › pagoTransferencia (y crearTransferencia si ya viene pagada).
INSERT OR IGNORE INTO cobros_suscripcion (factura_id, suscripcion_id, order_id, app, product_id, email, nombre, monto_centavos,
  stripe_fee_centavos, pago_id, motivo, creador_id, pagada_at)
SELECT 'tra:' || id || ':' || ultimo_pago, id, NULL, app, product_id, email, nombre, monto_centavos, 0, NULL, 'transferencia', NULL, ultimo_pago
FROM suscripciones WHERE metodo = 'transferencia' AND cobrar = 1 AND monto_centavos > 0 AND ultimo_pago >= '2026-11-01';
