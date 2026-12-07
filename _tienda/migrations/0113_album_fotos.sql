-- Álbum de fotos con QR (diciembre 2026): se queda en $199 por evento (decisión del 7-dic), mismo precio, para Brindi (invitaciones) y Brindi eventos (Cupo).
-- Cómo funciona (ver os/src/comun/album.js): tus invitados escanean un QR y suben sus fotos desde su celular, sin instalar nada;
-- tú eliges cuáles se ven y las descargas todas. Abre el día del evento y dura 6 meses. Hasta 200 fotos.
-- En Brindi sigue incluido en Premium y ahora también se puede agregar a la invitación gratis.
-- Se publica DESPUÉS de os.vorka.mx: la app de eventos ya debe reconocer el tipo "album".
UPDATE products SET nombre = 'Brindi · Álbum de fotos con QR', precio_centavos = 19900,
  descripcion_corta = 'Tus invitados escanean un QR y suben sus fotos desde su celular. Tú eliges cuáles se ven y las descargas todas. Dura 6 meses · hasta 200 fotos.',
  contenido = json_set(contenido, '$.acceso.detalle', 'Pago único por evento · se activa en tu invitación, pestaña Álbum'),
  updated_at = strftime('%Y-%m-%dT%H:%M:%fZ','now')
  WHERE id = 'prod_brindi_album';

INSERT OR IGNORE INTO products (id, slug, nombre, descripcion_corta, precio_centavos, activo, categoria, orden, r2_keys, imagen, contenido)
SELECT 'prod_cupo_album', 'cupo-album', 'Brindi eventos · Álbum de fotos con QR',
  'Tus invitados escanean un QR y suben sus fotos desde su celular. Tú eliges cuáles se ven y las descargas todas. Dura 6 meses · hasta 200 fotos.',
  19900, 1, categoria, 40, '[]', imagen,
  json('{"oculto":true,"acceso":{"app":"cupo","tipo":"album","ruta":"/tienda/cupo/","url":"https://os.vorka.mx/cupo/entrar/","boton":"Activarlo en mi evento","detalle":"Pago único por evento · se activa en tu evento, en Álbum de fotos"}}')
FROM products WHERE id = 'prod_cupo_pro';
