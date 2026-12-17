-- Club Negocio Lleno (dic 2026): comunidad de Vorka Learn para dueños de negocio pequeño, decidida por el usuario el 17-12-2026.
-- $99 al mes con tarjeta (Stripe Billing), precio de fundador: la suscripción guarda el precio con el que entró aunque después suba.
-- Preventa: al pagar entra al grupo de WhatsApp del club (variable CLUB_GRUPO_WA) y recibe la misión 1; la ruta en
-- vorka.mx/learn/club/ abre el lunes 11 de enero de 2027. Página: /learn/club/ (src/club.js). Oculto del catálogo de la tienda.
INSERT OR IGNORE INTO products (id, slug, nombre, descripcion_corta, precio_centavos, activo, categoria, orden, r2_keys, imagen, contenido) VALUES
('prod_club_negocio_lleno', 'club-negocio-lleno', 'Club Negocio Lleno', 'Vende más por WhatsApp, Google Maps y con la IA: una misión por semana, mensajes listos y clase en vivo cada mes.', 9900, 1, 'Servicios', 67, '[]', NULL,
  json('{"oculto":true,"acceso":{"app":"club","tipo":"suscripcion","ruta":"/learn/club/","boton":"Entrar al grupo del club","detalle":"Suscripción mensual · cancelas cuando quieras"},"suscripcion":{"intervalo":"month"}}'));
