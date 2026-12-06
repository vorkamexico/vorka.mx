-- Liga Vorka (dic 2026): ranking semanal, «modo juego» y progreso de largo plazo (racha, nivel, misiones, logros, dominio)
-- SOLO para quienes compraron el simulador. Ver src/simulador/liga.js.
-- SIN vidas: jugar nunca se bloquea. La XP solo sale de rondas que arma y califica el servidor (la respuesta correcta
-- nunca llega al navegador antes de contestar), con tope diario y tiempo mínimo por respuesta.
--
-- Jugador = el correo de la compra (cookie de acceso del simulador). En las tablas solo se ve nombre e inicial; el correo nunca.
CREATE TABLE liga_jugadores (
  id          TEXT PRIMARY KEY CHECK (length(id) = 10),
  email       TEXT NOT NULL UNIQUE,
  nombre      TEXT NOT NULL,             -- primer nombre limpio
  inicial     TEXT NOT NULL DEFAULT '',  -- inicial del apellido (una letra) o vacío
  oculto      INTEGER NOT NULL DEFAULT 0, -- moderado desde Vorka OS o salió de la liga: no sale en las tablas de otros
  -- Progreso de largo plazo (no se reinicia el lunes; sigue aunque venza el acceso y vuelve al renovar)
  xp_total    INTEGER NOT NULL DEFAULT 0, -- de aquí sale el nivel (nivelDe)
  racha       INTEGER NOT NULL DEFAULT 0, -- días seguidos con la meta cumplida
  racha_max   INTEGER NOT NULL DEFAULT 0,
  racha_dia   TEXT,                       -- último día (centro de México) con la meta cumplida
  escudos     INTEGER NOT NULL DEFAULT 0, -- protegen la racha un día sin jugar; se ganan cada 7 días
  rondas      INTEGER NOT NULL DEFAULT 0,
  perfectas   INTEGER NOT NULL DEFAULT 0,
  mejor_combo INTEGER NOT NULL DEFAULT 0,
  mejor_relampago INTEGER NOT NULL DEFAULT 0,
  maestrias   INTEGER NOT NULL DEFAULT 0, -- materias con las 5 huellas
  division_max INTEGER NOT NULL DEFAULT 1,
  primeros    INTEGER NOT NULL DEFAULT 0, -- semanas en primer lugar de su grupo
  titulo      TEXT,                       -- logro elegido para verse en el ranking («racha:3»)
  creado      TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);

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
CREATE INDEX idx_liga_semanas_global ON liga_semanas (semana, app, xp);
CREATE INDEX idx_liga_semanas_jugador ON liga_semanas (jugador_id, app, semana);

-- XP por día (hora del centro de México), para el tope diario
-- y para las misiones del día (contadores del día)
CREATE TABLE liga_dias (
  jugador_id  TEXT NOT NULL REFERENCES liga_jugadores (id) ON DELETE CASCADE,
  dia         TEXT NOT NULL,
  xp          INTEGER NOT NULL DEFAULT 0, -- XP de respuestas (la del tope diario)
  bono        INTEGER NOT NULL DEFAULT 0, -- XP de misiones y rondas perfectas (fuera del tope, con su propio límite)
  rondas      INTEGER NOT NULL DEFAULT 0,
  aciertos    INTEGER NOT NULL DEFAULT 0,
  mejor_seguidas INTEGER NOT NULL DEFAULT 0,
  mejor_relampago INTEGER NOT NULL DEFAULT 0,
  materias    INTEGER NOT NULL DEFAULT 0, -- rondas de «Entrena una materia»
  perfectas   INTEGER NOT NULL DEFAULT 0,
  misiones    TEXT NOT NULL DEFAULT '',   -- misiones ya cobradas hoy, separadas por coma
  PRIMARY KEY (jugador_id, dia)
);

-- Rondas del modo juego armadas en el servidor. preguntas = [{ id, orden, k, dif, sec }] (k = opción correcta ya barajada).
CREATE TABLE liga_rondas (
  id          TEXT PRIMARY KEY,
  jugador_id  TEXT NOT NULL REFERENCES liga_jugadores (id) ON DELETE CASCADE,
  app         TEXT NOT NULL,
  preguntas   TEXT NOT NULL,
  modo        TEXT NOT NULL DEFAULT 'clasica', -- clasica | relampago | materia
  sec         TEXT,                      -- la materia, en modo materia
  terminada_at TEXT,
  creado      TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE INDEX idx_liga_rondas_jugador ON liga_rondas (jugador_id, creado);

-- Una respuesta por pregunta de cada ronda (no se puede contestar dos veces la misma)
CREATE TABLE liga_respuestas (
  ronda_id    TEXT NOT NULL REFERENCES liga_rondas (id) ON DELETE CASCADE,
  i           INTEGER NOT NULL,
  opcion      INTEGER NOT NULL,
  correcta    INTEGER NOT NULL,
  sec         TEXT,
  xp          INTEGER NOT NULL DEFAULT 0,
  motivo      TEXT,                      -- por qué no dio XP: rapido | tope
  ms          INTEGER NOT NULL,          -- Date.now() al contestar
  PRIMARY KEY (ronda_id, i)
);

-- Dominio de cada materia (huellas): aciertos acumulados por jugador, examen y materia
CREATE TABLE liga_dominio (
  jugador_id  TEXT NOT NULL REFERENCES liga_jugadores (id) ON DELETE CASCADE,
  app         TEXT NOT NULL,
  sec         TEXT NOT NULL,
  aciertos    INTEGER NOT NULL DEFAULT 0,
  intentos    INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (jugador_id, app, sec)
);
