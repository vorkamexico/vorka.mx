-- Club Negocio Lleno: "Tus números". Cada semana el miembro anota sus números (lunes de la semana en CDMX, AAAA-MM-DD);
-- la app le muestra su avance mes contra mes. Anotar una semana suma 20 puntos (fila 'numeros@<semana>' en club_avance).
CREATE TABLE IF NOT EXISTS club_numeros (
  email TEXT NOT NULL,
  semana TEXT NOT NULL,
  mensajes INTEGER NOT NULL DEFAULT 0,
  ventas INTEGER NOT NULL DEFAULT 0,
  regresaron INTEGER NOT NULL DEFAULT 0,
  resenas INTEGER NOT NULL DEFAULT 0,
  actualizado_at TEXT NOT NULL,
  PRIMARY KEY (email, semana)
);
