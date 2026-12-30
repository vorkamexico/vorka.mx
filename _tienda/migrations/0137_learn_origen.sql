-- ¿Qué guía de Vorka Learn vende? (src/learn/origen.js). Totales por día, sin datos de quien visita.
CREATE TABLE IF NOT EXISTS learn_pasos (
  dia     TEXT NOT NULL,               -- AAAA-MM-DD, centro de México
  guia    TEXT NOT NULL,               -- /learn/<sección>/<guía>/
  destino TEXT NOT NULL,               -- página de la tienda o del simulador a la que pasó
  pasos   INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (dia, guia, destino)
);
-- La última guía desde la que llegó quien abrió un pago
CREATE TABLE IF NOT EXISTS learn_ordenes (
  order_id   TEXT PRIMARY KEY,
  guia       TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE INDEX IF NOT EXISTS idx_learn_ordenes_guia ON learn_ordenes (guia);
