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

-- Retos 1 a 1 por materia (desde la tabla de una sala). Quien reta juega 10 preguntas de esa materia; quien recibe el reto
-- tiene RETOS.horas para jugar las suyas. Mismo simulador = las mismas preguntas; distinto = cada quien con su banco
-- (nadie juega materias ni preguntas de un simulador que no compró). Gana más aciertos; si empatan, menos tiempo.
-- estado: armando (quien reta está jugando) → pendiente (espera respuesta) → jugando → terminado | rechazado | vencido
CREATE TABLE liga_retos (
  id            TEXT PRIMARY KEY,
  sala          TEXT NOT NULL,
  de_id         TEXT NOT NULL REFERENCES liga_jugadores (id) ON DELETE CASCADE,
  de_app        TEXT NOT NULL,
  de_ronda      TEXT NOT NULL,
  de_aciertos   INTEGER,
  de_ms         INTEGER,
  para_id       TEXT NOT NULL REFERENCES liga_jugadores (id) ON DELETE CASCADE,
  para_app      TEXT NOT NULL,
  para_ronda    TEXT,
  para_aciertos INTEGER,
  para_ms       INTEGER,
  estado        TEXT NOT NULL DEFAULT 'armando' CHECK (estado IN ('armando', 'pendiente', 'jugando', 'terminado', 'rechazado', 'vencido')),
  ganador_id    TEXT,
  creado        TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  vence         TEXT
);
CREATE INDEX idx_liga_retos_para ON liga_retos (para_id, estado);
CREATE INDEX idx_liga_retos_de ON liga_retos (de_id, creado);
CREATE INDEX idx_liga_retos_rondas ON liga_retos (de_ronda);
CREATE INDEX idx_liga_retos_para_ronda ON liga_retos (para_ronda);
