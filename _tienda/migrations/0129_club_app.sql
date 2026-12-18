-- Club Negocio Lleno como app: teléfono (WhatsApp) en el perfil para dar acceso al grupo, foto de prueba en cada misión y en
-- los números de la semana (sin foto no suman puntos), revisión de pruebas por Vorka y avisos al celular (Web Push).
ALTER TABLE club_perfiles ADD COLUMN telefono TEXT;
ALTER TABLE club_perfiles ADD COLUMN en_grupo INTEGER NOT NULL DEFAULT 0;   -- Vorka ya lo agregó al grupo de WhatsApp
ALTER TABLE club_avance ADD COLUMN foto TEXT;                                -- llave en R2 (PRODUCTOS, club/pruebas/…)
ALTER TABLE club_avance ADD COLUMN revision INTEGER NOT NULL DEFAULT 0;      -- 0 sin revisar · 1 bien · -1 no corresponde (puntos en 0)
ALTER TABLE club_numeros ADD COLUMN foto TEXT;
CREATE TABLE IF NOT EXISTS club_push (
  id           INTEGER PRIMARY KEY AUTOINCREMENT,
  email        TEXT NOT NULL,
  endpoint     TEXT NOT NULL UNIQUE,
  p256dh       TEXT NOT NULL,
  auth         TEXT NOT NULL,
  creado_at    TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  ultimo_ok    TEXT,
  ultimo_error TEXT
);
CREATE INDEX IF NOT EXISTS idx_club_push ON club_push (email);
-- Avisos ya mandados (uno por persona y clave, p. ej. 'lunes:2027-01-18'), para no repetirlos
CREATE TABLE IF NOT EXISTS club_avisos (
  email    TEXT NOT NULL,
  clave    TEXT NOT NULL,
  enviado_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  PRIMARY KEY (email, clave)
);
