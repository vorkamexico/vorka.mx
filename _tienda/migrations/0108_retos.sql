-- Reto Vorka (dic 2026): reta a tus amigos con el simulacro gratis. Ver src/simulador/reto.js.
-- Quien termina /<simulador>/gratis/ crea un reto: sus amigos abren vorka.mx/reto/<id>/ y contestan LAS MISMAS 10 preguntas
-- (se rearman en el servidor con la semilla: nunca se guarda ni se confía en el texto que manda el navegador).
-- Cada reto trae un código de grupo (GRUPO-XXXXXX, en codigos_descuento) que da el mismo % a cada quien lo use; cuando
-- PREMIO_COMPRAS compras pagadas lo usan, a quien creó el reto le llega por correo una liga de regalo del simulador completo.
--
-- id          8 letras sin ambiguas; va en la liga
-- semilla     entero con el que armarGratis vuelve a sacar las mismas preguntas
-- nombre      primer nombre de quien reta (se muestra en la tabla)
-- email       opcional: solo para mandarle su premio; nunca se muestra
-- codigo      código de grupo en codigos_descuento
-- premio_at   cuándo se mandó el premio (una sola vez por reto); premio_order_id = la cortesía creada
CREATE TABLE retos (
  id               TEXT PRIMARY KEY CHECK (length(id) = 8),
  app              TEXT NOT NULL,
  semilla          INTEGER NOT NULL,
  nombre           TEXT NOT NULL,
  email            TEXT,
  codigo           TEXT NOT NULL UNIQUE,
  premio_order_id  TEXT,
  premio_at        TEXT,
  hasta            TEXT NOT NULL,
  creado           TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE INDEX idx_retos_premio ON retos (premio_at, email);

-- Quién jugó cada reto y cómo le fue (la primera fila es la de quien lo creó: creador = 1)
CREATE TABLE reto_jugadas (
  id        INTEGER PRIMARY KEY AUTOINCREMENT,
  reto_id   TEXT NOT NULL REFERENCES retos (id) ON DELETE CASCADE,
  nombre    TEXT NOT NULL,
  aciertos  INTEGER NOT NULL CHECK (aciertos >= 0),
  a2        INTEGER NOT NULL DEFAULT 0 CHECK (a2 >= 0),
  segundos  INTEGER,
  creador   INTEGER NOT NULL DEFAULT 0,
  creado    TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE INDEX idx_reto_jugadas_reto ON reto_jugadas (reto_id);
