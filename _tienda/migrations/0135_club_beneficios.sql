-- Club Negocio Lleno: beneficios nuevos para miembros (decisión del dueño, 20-dic-2026). Como CLUB50, solo valen con el correo
-- de un miembro vigente (solo_club, src/descuentos.js › evaluarCodigo).
-- solo_prefijo: el código solo descuenta los productos cuyo slug empieza así (p. ej. 'simulador' = simulador-* y simuladores-*);
--   NULL = todo lo de Vorka, como siempre. Si la compra no trae ninguno, el código no aplica.
ALTER TABLE codigos_descuento ADD COLUMN solo_prefijo TEXT;
-- CLUB20: 20 % en todos los simuladores de examen (pagos únicos; sus_apps '' = no aplica en planes)
INSERT OR IGNORE INTO codigos_descuento (codigo, pct, meses, solo_mensual, sus_apps, nombre, solo_club, solo_prefijo)
  VALUES ('CLUB20', 20, NULL, 0, '', 'Club Negocio Lleno', 1, 'simulador');
-- CLUBVUELVE: 50 % el primer mes de Vuelve mensual (cupón de Stripe 'repeating' de 1 mes, igual que NAVIDAD50)
INSERT OR IGNORE INTO codigos_descuento (codigo, pct, meses, solo_mensual, sus_apps, nombre, solo_club, solo_prefijo)
  VALUES ('CLUBVUELVE', 50, 1, 1, 'vuelve', 'Club Negocio Lleno', 1, NULL);
