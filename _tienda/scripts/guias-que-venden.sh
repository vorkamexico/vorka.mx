#!/bin/sh
# ¿Qué guía de Learn vende? Pasos a la tienda, pagos abiertos, compras y pesos por guía. Uso: sh scripts/guias-que-venden.sh [días]
DIAS="${1:-30}"
case "$DIAS" in *[!0-9]*|'') echo "Días: un número"; exit 1;; esac
npx wrangler d1 execute vorka-tienda --remote --command "SELECT guia, SUM(p) AS pasos, SUM(a) AS pagos_abiertos, SUM(c) AS compras, SUM(m)/100.0 AS pesos FROM (
  SELECT guia, pasos AS p, 0 AS a, 0 AS c, 0 AS m FROM learn_pasos WHERE dia >= date('now','-6 hours','-$DIAS days')
  UNION ALL SELECT l.guia, 0, 1, o.estado='paid', CASE WHEN o.estado='paid' THEN o.monto_centavos ELSE 0 END FROM learn_ordenes l JOIN orders o ON o.id=l.order_id WHERE date(o.created_at,'-6 hours') >= date('now','-6 hours','-$DIAS days')
) GROUP BY guia ORDER BY pesos DESC, compras DESC, pasos DESC"
