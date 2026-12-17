-- Club Negocio Lleno: el espacio de miembros en vorka.mx/learn/club/ruta/ (src/club/app.js).
-- Se entra con el correo de la suscripción y un código de 6 dígitos (tabla simulador_codigos con app = 'club').
-- Perfil: nombre corto, negocio y giro; en_tabla = 0 para no salir en la tabla de la semana.
CREATE TABLE club_perfiles (
  email      TEXT PRIMARY KEY,
  nombre     TEXT,
  negocio    TEXT,
  giro       TEXT,
  en_tabla   INTEGER NOT NULL DEFAULT 1,
  creado_at  TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
-- Una fila por misión hecha: la prueba que escribió el miembro y los puntos que ganó (100, +50 si fue en su semana)
CREATE TABLE club_avance (
  email      TEXT NOT NULL,
  mision     TEXT NOT NULL,
  prueba     TEXT NOT NULL,
  puntos     INTEGER NOT NULL,
  a_tiempo   INTEGER NOT NULL DEFAULT 0,
  oculto     INTEGER NOT NULL DEFAULT 0,      -- moderación: la prueba no se muestra (los puntos se quedan)
  hecho_at   TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  PRIMARY KEY (email, mision)
);
CREATE INDEX idx_club_avance_fecha ON club_avance (hecho_at);
