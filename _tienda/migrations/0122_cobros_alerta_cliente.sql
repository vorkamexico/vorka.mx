-- Avisos de cobro al CLIENTE (src/cobros-alerta.js › avisarCliente): además de avisarle a Vorka OS, al cliente le llega un
-- correo con la liga segura de Stripe para pagar con la misma u otra tarjeta, sin que nadie de Vorka tenga que contactarlo
-- (dic 2026: un negocio de Saltillo sin contacto directo). cliente_avisado: de qué etapas ya se le mandó correo.
ALTER TABLE cobros_alerta ADD COLUMN cliente_avisado TEXT NOT NULL DEFAULT '';
