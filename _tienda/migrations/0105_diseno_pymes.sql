-- Diseño para PyMEs (dic 2026): tres paquetes de diseño para redes, decididos por el usuario el 3-12-2026.
-- Se anuncian a la quincena + IVA (transferencia, cotizado desde Vorka OS): Esencial $1,000 · Crece $2,000 · Total $4,000.
--   Esencial: 10 diseños al mes con su texto y calendario; solo diseño y caption (el negocio publica; sin reels ni pauta).
--   Crece (el que se recomienda): 20 diseños + 2 reels + publicamos por ti + manejo de anuncios (regla: contenido > $3,000/mes
--     incluye pauta; la inversión la paga el cliente a Meta) + reporte mensual.
--   Total: 30 diseños + 6 reels + lo de Crece + página web incluida + videollamada mensual de estrategia + urgentes en 48 h.
-- Con tarjeta (estas suscripciones) se suma la comisión de Stripe para que a Vorka le llegue íntegro lo de transferencia con IVA:
--   G − 1.16 × (4.3 % × G + $3) = neto  (3.6 % + $3 de la tarjeta, 0.7 % de Billing, IVA sobre la comisión)
--   Esencial neto $2,320 → $2,446 · Crece neto $4,640 → $4,888 · Total neto $9,280 → $9,771.
-- Mes con mes, sin plazo forzoso. Página: /tienda/diseno-para-pymes/ (src/disenopymes.js). Se platica primero por WhatsApp y
-- Vorka manda la liga con ?pagar=1&plan=… Solo Esencial sale en el catálogo («Desde»); Crece y Total están ocultos y se venden en la página.
INSERT OR IGNORE INTO products (id, slug, nombre, descripcion_corta, precio_centavos, activo, categoria, orden, r2_keys, imagen, contenido) VALUES
('prod_diseno_pymes_mensual', 'diseno-pymes-mensual', 'Diseño para PyMEs · Esencial', 'Tu propio departamento de diseño y marketing: 10 diseños al mes con su texto listo para publicar.', 244600, 1, 'Servicios', 64, '[]', NULL,
  json('{"acceso":{"app":"diseno-pymes","tipo":"suscripcion","ruta":"/tienda/diseno-para-pymes/","boton":"Escribir por WhatsApp","detalle":"Suscripción mensual · cancelas cuando quieras"},"suscripcion":{"intervalo":"month"}}')),
('prod_diseno_crece_mensual', 'diseno-crece-mensual', 'Diseño para PyMEs · Crece', '20 diseños y 2 reels al mes, publicamos por ti y manejamos tus anuncios.', 488800, 1, 'Servicios', 65, '[]', NULL,
  json('{"oculto":true,"acceso":{"app":"diseno-pymes","tipo":"suscripcion","ruta":"/tienda/diseno-para-pymes/","boton":"Escribir por WhatsApp","detalle":"Suscripción mensual · cancelas cuando quieras"},"suscripcion":{"intervalo":"month"}}')),
('prod_diseno_total_mensual', 'diseno-total-mensual', 'Diseño para PyMEs · Total', '30 diseños y 6 reels al mes, publicación, anuncios, página web y estrategia mensual.', 977100, 1, 'Servicios', 66, '[]', NULL,
  json('{"oculto":true,"acceso":{"app":"diseno-pymes","tipo":"suscripcion","ruta":"/tienda/diseno-para-pymes/","boton":"Escribir por WhatsApp","detalle":"Suscripción mensual · cancelas cuando quieras"},"suscripcion":{"intervalo":"month"}}'));
