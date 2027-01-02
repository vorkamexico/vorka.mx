-- Vorka Learn · Cursos: avance de cada alumna por unidad, y accesos de invitada (sin pago).
CREATE TABLE IF NOT EXISTS cursos_avance (
  email            TEXT NOT NULL,
  curso            TEXT NOT NULL,                    -- slug del curso (catalogo.js)
  unidad           INTEGER NOT NULL,
  video_seg        INTEGER NOT NULL DEFAULT 0,       -- dónde se quedó
  video_visto_at   TEXT,                             -- llegó al final
  lectura_at       TEXT,
  ejercicio        TEXT,                             -- JSON { campo: respuesta }
  ejercicio_at     TEXT,                             -- lo marcó como terminado (todas las respuestas)
  examen_mejor     INTEGER,                          -- mejor resultado, de 0 a 10
  examen_intentos  INTEGER NOT NULL DEFAULT 0,
  examen_at        TEXT,                             -- primera vez que aprobó
  actualizado_at   TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  PRIMARY KEY (email, curso, unidad)
);

-- Pase de invitada: un enlace con código (aquí solo su hash) que da un nivel por unos días en todos los cursos.
CREATE TABLE IF NOT EXISTS cursos_pases (
  codigo_hash  TEXT PRIMARY KEY,
  nota         TEXT,
  nivel        TEXT NOT NULL,
  dias         INTEGER NOT NULL,
  usos_max     INTEGER NOT NULL DEFAULT 1,
  vence_at     TEXT NOT NULL,                        -- AAAA-MM-DD, último día para activarlo
  creado_at    TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE TABLE IF NOT EXISTS cursos_invitadas (
  email        TEXT NOT NULL,
  codigo_hash  TEXT NOT NULL REFERENCES cursos_pases(codigo_hash),
  nivel        TEXT NOT NULL,
  desde        TEXT NOT NULL,                        -- AAAA-MM-DD
  hasta        TEXT NOT NULL,
  PRIMARY KEY (email, codigo_hash)
);
