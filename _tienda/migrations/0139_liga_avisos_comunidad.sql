-- Comunidad de los simuladores: que el ánimo y los retos sí lleguen (31-dic-2026)
-- Aviso al celular por reto o ánimo: aparte de los de racha (a esos se les prometió «solo cuando no hayas practicado»)
ALTER TABLE simulador_avisos ADD COLUMN comunidad INTEGER NOT NULL DEFAULT 0;
-- Hasta cuándo vio la Comunidad cada quien: lo que llegó después sale con punto en la pestaña
ALTER TABLE liga_jugadores ADD COLUMN comunidad_vista TEXT;
-- Cuándo se resolvió un reto, para avisarle a quien lo mandó
ALTER TABLE liga_retos ADD COLUMN resuelto TEXT;
