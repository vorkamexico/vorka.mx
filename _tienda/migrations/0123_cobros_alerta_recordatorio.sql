-- Recordatorio al cliente mientras su cobro siga pendiente (src/cobros-alerta.js › recordarClientes): uno cada 2 días a media
-- mañana, hasta 6, además de los correos de cada etapa. cliente_recordado_at: el último correo que se le mandó (etapa o recordatorio).
ALTER TABLE cobros_alerta ADD COLUMN cliente_recordado_at TEXT;
ALTER TABLE cobros_alerta ADD COLUMN cliente_recordatorios INTEGER NOT NULL DEFAULT 0;
