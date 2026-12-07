-- Nombre con el que el alumno quiere que le hable el simulador (lo corrige él mismo si la compra trae otro, p. ej. un regalo
-- a nombre de quien pagó). Uno por correo, en todos los simuladores. La compra (orders.nombre) no se toca.
CREATE TABLE IF NOT EXISTS simulador_nombres (
  email       TEXT PRIMARY KEY,
  nombre      TEXT NOT NULL,
  actualizado TEXT NOT NULL DEFAULT (datetime('now'))
);
