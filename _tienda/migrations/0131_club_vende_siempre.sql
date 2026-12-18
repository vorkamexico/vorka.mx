-- CLUB50: 50 % en Vende Pro mensual mientras siga en el club (decisión del dueño, 17-dic-2026). Cupón 'forever' en Stripe;
-- cuando su club deja de estar vigente, el cron le quita el descuento a su suscripción de Vende (src/club/vende.js).
UPDATE codigos_descuento SET meses = NULL WHERE codigo = 'CLUB50';
ALTER TABLE suscripciones ADD COLUMN club_descuento_quitado_at TEXT;
