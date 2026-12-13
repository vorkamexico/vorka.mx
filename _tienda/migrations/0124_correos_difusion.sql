-- Correos a un grupo (dic 2026): una fila por destinatario y campaña; el cron de cada hora manda las pendientes.
-- Las filas se cargan a mano (wrangler d1 execute). Ver src/difusion.js: el contenido vive en el código, por campaña.
CREATE TABLE IF NOT EXISTS correos_difusion (
  campana    TEXT NOT NULL,
  email      TEXT NOT NULL,
  nombre     TEXT,
  creado     TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  enviado_at TEXT,
  omitido    TEXT,   -- por qué no se mandó (se dio de baja de los correos del simulador)
  error      TEXT,
  intentos   INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (campana, email)
);
