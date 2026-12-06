-- Comunidad de la Liga dentro de la app del simulador (va después de 0109_liga.sql y 0110_liga_renovacion.sql).
-- Sin chat: tablas por sala de materia (juntan a todos los simuladores) y reacciones fijas.

-- XP semanal por sala de materia (SALAS en liga-reglas.js). app = el simulador donde jugó (para mostrar su examen).
CREATE TABLE liga_salas (
  semana      TEXT NOT NULL,
  sala        TEXT NOT NULL,
  jugador_id  TEXT NOT NULL REFERENCES liga_jugadores (id) ON DELETE CASCADE,
  app         TEXT NOT NULL,
  xp          INTEGER NOT NULL DEFAULT 0,
  aciertos    INTEGER NOT NULL DEFAULT 0,
  actualizado TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  PRIMARY KEY (semana, sala, jugador_id)
);
CREATE INDEX idx_liga_salas_tabla ON liga_salas (semana, sala, xp DESC);

-- Reacciones fijas (aplauso, fuego, fuerza): una por día de cada quien a cada quien
CREATE TABLE liga_reacciones (
  dia         TEXT NOT NULL,
  de_id       TEXT NOT NULL REFERENCES liga_jugadores (id) ON DELETE CASCADE,
  para_id     TEXT NOT NULL REFERENCES liga_jugadores (id) ON DELETE CASCADE,
  tipo        TEXT NOT NULL CHECK (tipo IN ('aplauso', 'fuego', 'fuerza')),
  creado      TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  PRIMARY KEY (dia, de_id, para_id)
);
CREATE INDEX idx_liga_reacciones_para ON liga_reacciones (para_id, dia);
