-- Modo juego (dic 2026): dos modos nuevos en la Liga.
--   Escalera: 12 preguntas que suben de nivel (4 básicas, 4 intermedias, 4 avanzadas).
--   Hasta fallar: preguntas sin parar hasta el primer error; se guarda el récord.
ALTER TABLE liga_jugadores ADD COLUMN mejor_aguante INTEGER NOT NULL DEFAULT 0;
ALTER TABLE liga_dias ADD COLUMN mejor_aguante INTEGER NOT NULL DEFAULT 0;
ALTER TABLE liga_dias ADD COLUMN escaleras INTEGER NOT NULL DEFAULT 0;
