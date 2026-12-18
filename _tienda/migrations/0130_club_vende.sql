-- Club Negocio Lleno: 50 % en Vende Pro mensual los primeros 12 meses para miembros (CLUB50). solo_club = el código solo
-- vale si el correo de quien compra tiene el club vigente (src/descuentos.js › evaluarCodigo).
ALTER TABLE codigos_descuento ADD COLUMN solo_club INTEGER NOT NULL DEFAULT 0;
INSERT OR IGNORE INTO codigos_descuento (codigo, pct, meses, solo_mensual, sus_apps, nombre, solo_club)
  VALUES ('CLUB50', 50, 12, 1, 'vende', 'Club Negocio Lleno', 1);
