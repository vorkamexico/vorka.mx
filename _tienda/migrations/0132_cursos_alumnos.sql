-- Vorka Learn · Cursos: cuentas de alumnas. Se crean al entrar con correo y código (sin tarjeta) y dan acceso a la clase gratis
-- de cada curso. Los niveles pagados se guardan en cursos_inscripciones (entrega 2, con Stripe).
CREATE TABLE IF NOT EXISTS cursos_alumnos (
  email      TEXT PRIMARY KEY,
  origen     TEXT,                                   -- ruta desde la que creó la cuenta (p. ej. la clase gratis de un curso)
  creado_at  TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  ultimo_at  TEXT
);
