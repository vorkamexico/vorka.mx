-- Embudo anónimo de la prueba gratis, el simulacro gratis y el Reto Vorka (dic 2026).
-- Solo cuenta por día (hora del centro de México), simulador y paso. No guarda IP, correo ni nada de la persona.
CREATE TABLE IF NOT EXISTS simulador_embudo (
  dia  TEXT NOT NULL,
  app  TEXT NOT NULL,
  paso TEXT NOT NULL,
  n    INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (dia, app, paso)
);
