-- Vuelve (30 nov 2026): la 2.ª y la 3.ª sucursal bajan de $249 a $199 al mes (anual de $2,490 a $1,990), igual que de la
-- 4.ª a la 10.ª. Queda abajo de la competencia directa ($200). El plan base ($399/mes, $3,990/año) y desde la 11.ª ($169) no cambian.
-- Solo aplica a compras nuevas: las suscripciones que ya existen conservan su precio en Stripe.
UPDATE products SET precio_centavos = 19900, updated_at = strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE id = 'prod_vuelve_sucursal_mensual';
UPDATE products SET precio_centavos = 199000, updated_at = strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE id = 'prod_vuelve_sucursal_anual';
