-- Regalo de Navidad del Vorka Wolf en la portada de la tienda (3-12-2026, pedido del dueño): al abrir el regalo, quien
-- visita contesta qué le describe (examen, negocio, celebración, familia o escuela) y recibe 15 % con NAVIDAD15.
-- Un solo código para todos; aplica en toda la tienda de Vorka (no en productos de creadores), en suscripciones solo en el
-- primer pago, y no se junta con otros códigos (se aplica el mayor). Vence el 25 de diciembre (fin del día, hora del centro).
INSERT OR IGNORE INTO codigos_descuento (codigo, pct, meses, solo_mensual, activo, desde, hasta, max_usos, max_por_app, nombre)
  VALUES ('NAVIDAD15', 15, NULL, 0, 1, '2026-12-01', '2026-12-25', NULL, NULL, 'regalo de Navidad 2026');
