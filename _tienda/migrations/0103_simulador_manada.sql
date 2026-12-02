-- La manada de los simuladores (dic 2026): días con práctica y lobito por cuenta, para que la racha y el lobito sean los
-- mismos en cualquier dispositivo. Los días son por simulador (la racha del PAA es del PAA); el lobito es uno por correo.
CREATE TABLE IF NOT EXISTS simulador_dias (
  email TEXT NOT NULL,
  app TEXT NOT NULL,
  dia TEXT NOT NULL,            -- AAAA-MM-DD en la hora del estudiante
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  PRIMARY KEY (email, app, dia)
);
CREATE TABLE IF NOT EXISTS simulador_lobos (
  email TEXT PRIMARY KEY,
  datos TEXT NOT NULL,          -- {"pelaje","accesorio","playera","nombre"}
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
