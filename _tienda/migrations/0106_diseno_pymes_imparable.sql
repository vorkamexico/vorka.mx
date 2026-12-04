-- Diseño para PyMEs, ajuste del 3-12-2026 (pedido del usuario):
--   Crece: 16 diseños + edición de hasta 4 videos al mes + anuncios + reporte. Ya NO publicamos por el cliente.
--   Total → «Imparable»: el único donde publicamos por ti; 30 diseños + 8 videos + anuncios + página web + estrategia mensual
--     + urgentes en 48 h. Es el que se destaca («El que más conviene»). Mismos precios (0105). La clave en la liga es plan=imparable.
UPDATE products SET nombre = 'Diseño para PyMEs · Crece', descripcion_corta = '16 diseños y la edición de hasta 4 videos al mes, con tus anuncios y un reporte mensual.' WHERE id = 'prod_diseno_crece_mensual';
UPDATE products SET nombre = 'Diseño para PyMEs · Imparable', descripcion_corta = '30 diseños y 8 videos al mes, publicamos por ti, tus anuncios, tu página web y estrategia cada mes.' WHERE id = 'prod_diseno_total_mensual';
