-- Simuladores (dic 2026): las respuestas de un simulacro a medias se guardan en la cuenta (antes solo en el dispositivo) y
-- a quien compró y no ha entrado le llega un solo correo con su botón (src/simulador/arranque.js).
ALTER TABLE simulador_intentos ADD COLUMN progreso TEXT;                          -- JSON del simulacro en curso (app.js › run)
ALTER TABLE simulador_intentos ADD COLUMN progreso_n INTEGER NOT NULL DEFAULT 0;  -- cuántas lleva respondidas
CREATE TABLE IF NOT EXISTS simulador_arranque (
  order_id   TEXT PRIMARY KEY,
  enviado_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
