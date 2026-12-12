-- Avisos de racha de los simuladores (dic 2026, estilo Duolingo): qué se le mandó a cada quien hoy y si quiere correo.
-- Ver src/simulador/avisos.js. Uno por correo (aunque tenga varios simuladores, el aviso es uno).
CREATE TABLE IF NOT EXISTS simulador_avisos (
  email       TEXT PRIMARY KEY,
  dia         TEXT,                       -- último día (centro de México) con algún aviso
  canales     TEXT NOT NULL DEFAULT '',   -- avisos de ese día: dia, noche, liga (máximo 2)
  ultimo_tipo TEXT,                       -- riesgo, lobo, ultima, perdida, inactivo, adios, liga
  correo_dia  TEXT,                       -- último día con correo (uno al día como máximo)
  correo_baja INTEGER NOT NULL DEFAULT 0, -- 1 = no quiere avisos por correo (liga del correo o la app)
  adios_at    TEXT,                       -- día de la despedida: no se le escribe hasta que vuelva a practicar
  actualizado TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
