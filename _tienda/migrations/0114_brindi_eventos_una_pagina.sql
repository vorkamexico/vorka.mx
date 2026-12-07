-- Brindi y Brindi eventos son una sola marca con una sola página de venta (/tienda/brindi/): los productos de eventos con
-- registro (cupo-*) apuntan ahí. /tienda/cupo/ redirige a /tienda/brindi/ (con ?plan= va directo a la compra).
-- Las reseñas de eventos se suman a las de Brindi (resenasDe agrupa por acceso.ruta).
UPDATE products SET contenido = json_set(contenido, '$.acceso.ruta', '/tienda/brindi/'), updated_at = strftime('%Y-%m-%dT%H:%M:%fZ','now')
  WHERE json_extract(contenido, '$.acceso.app') = 'cupo';
