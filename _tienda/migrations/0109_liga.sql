-- Liga Vorka (dic 2026): ligas semanales por examen en los simuladores. Ver src/simulador/liga.js y liga-reglas.js.
-- SIN vidas: practicar nunca se bloquea. La XP solo sale de rondas que arma y califica el servidor (la clave de cada
-- pregunta nunca llega al navegador antes de contestar), con tope diario y tiempo mínimo por respuesta.
--
-- Jugador: sin cuenta. El navegador guarda un token al azar (aquí solo su sha256). Si juega con el simulador comprado,
-- se le liga el correo de la compra (para sumar su racha a la del simulador); el correo nunca se muestra.
CREATE TABLE liga_jugadores (
  id          TEXT PRIMARY KEY CHECK (length(id) = 10),
  token_hash  TEXT NOT NULL UNIQUE,
  nombre      TEXT NOT NULL,             -- primer nombre limpio
  inicial     TEXT NOT NULL DEFAULT '',  -- inicial del apellido (una letra) o vacío
  email       TEXT,
  oculto      INTEGER NOT NULL DEFAULT 0, -- moderado desde Vorka OS: no sale en ninguna tabla
  creado      TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE INDEX idx_liga_jugadores_email ON liga_jugadores (email);

-- Grupos de la semana: hasta LIGA.grupo personas de la misma división y el mismo ámbito (un examen, o «general» mientras
-- ese examen no junte suficientes jugadores para su propia liga)
CREATE TABLE liga_grupos (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  semana      TEXT NOT NULL,             -- lunes de la semana (hora del centro de México), AAAA-MM-DD
  ambito      TEXT NOT NULL,             -- simulador-paa, simulador-unam… o 'general'
  division    INTEGER NOT NULL,
  n           INTEGER NOT NULL DEFAULT 0,
  cerrado_at  TEXT,
  creado      TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE INDEX idx_liga_grupos_semana ON liga_grupos (semana, ambito, division);

-- La semana de un jugador en un examen: su grupo, su XP y, al cerrar, si sube, se queda o baja
CREATE TABLE liga_semanas (
  semana      TEXT NOT NULL,
  jugador_id  TEXT NOT NULL REFERENCES liga_jugadores (id) ON DELETE CASCADE,
  app         TEXT NOT NULL,
  grupo_id    INTEGER NOT NULL REFERENCES liga_grupos (id),
  division    INTEGER NOT NULL,
  xp          INTEGER NOT NULL DEFAULT 0,
  lugar       INTEGER,
  resultado   TEXT,                      -- sube | queda | baja (al cerrar la semana)
  siguiente   INTEGER,                   -- división de la semana que sigue
  actualizado TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  PRIMARY KEY (semana, jugador_id, app)
);
CREATE INDEX idx_liga_semanas_grupo ON liga_semanas (grupo_id, xp);
CREATE INDEX idx_liga_semanas_global ON liga_semanas (semana, xp);
CREATE INDEX idx_liga_semanas_jugador ON liga_semanas (jugador_id, app, semana);

-- XP por día (hora del centro de México): tope diario, meta diaria y racha
CREATE TABLE liga_dias (
  jugador_id  TEXT NOT NULL REFERENCES liga_jugadores (id) ON DELETE CASCADE,
  dia         TEXT NOT NULL,
  xp          INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (jugador_id, dia)
);

-- Rondas armadas en el servidor. preguntas = [{ id, orden, k, dif, sec, rep }] (k = opción correcta ya barajada).
CREATE TABLE liga_rondas (
  id          TEXT PRIMARY KEY,
  jugador_id  TEXT NOT NULL REFERENCES liga_jugadores (id) ON DELETE CASCADE,
  app         TEXT NOT NULL,
  completo    INTEGER NOT NULL DEFAULT 0, -- 1 si la armó con el simulador comprado (rondas más largas y más XP posible)
  preguntas   TEXT NOT NULL,
  creado      TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE INDEX idx_liga_rondas_jugador ON liga_rondas (jugador_id, creado);

-- Una respuesta por pregunta de cada ronda (UNIQUE: no se puede contestar dos veces la misma)
CREATE TABLE liga_respuestas (
  ronda_id    TEXT NOT NULL REFERENCES liga_rondas (id) ON DELETE CASCADE,
  i           INTEGER NOT NULL,
  opcion      INTEGER NOT NULL,
  correcta    INTEGER NOT NULL,
  xp          INTEGER NOT NULL DEFAULT 0,
  motivo      TEXT,                      -- por qué no dio XP: rapido | tope
  ms          INTEGER NOT NULL,          -- Date.now() al contestar
  PRIMARY KEY (ronda_id, i)
);

-- Repaso de errores con repetición espaciada (cajas de Leitner): la pregunta fallada vuelve mañana, luego a los 3, 7 y 14 días
CREATE TABLE liga_repaso (
  jugador_id  TEXT NOT NULL REFERENCES liga_jugadores (id) ON DELETE CASCADE,
  app         TEXT NOT NULL,
  reactivo    TEXT NOT NULL,
  caja        INTEGER NOT NULL DEFAULT 0,
  proximo     TEXT NOT NULL,             -- AAAA-MM-DD
  PRIMARY KEY (jugador_id, app, reactivo)
);
CREATE INDEX idx_liga_repaso_toca ON liga_repaso (jugador_id, app, proximo);
