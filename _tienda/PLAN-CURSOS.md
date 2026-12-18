# Vorka Learn · Cursos

Plataforma de cursos en video dentro del Worker `vorka-tienda`, en `vorka.mx/learn/cursos/`.
Primer curso: **Asesoría de Imagen Personal** con Ana Laura Hernández (Oleynick Center).

## Decisiones aprobadas

| Tema | Decisión |
|---|---|
| Modelo de cobro | Pago único por nivel (no por clase), 12 meses de acceso. La clase 1 es gratis con cuenta. |
| Esencial · $1,490 | 8 unidades. **Se libera una unidad cada 15 días** (se graba por partes). Sin MSI (el mínimo de Stripe para 3 meses es $300, pero dejamos MSI para niveles altos). |
| Profesional · $2,690 | 8 unidades abiertas desde el día 1, diploma Oleynick, 2 sesiones de dudas. MSI 3 y 6. |
| Certificación · $3,890 | **16 unidades** (8 del curso + 8 avanzadas). Preparación para SDES 479. **No incluye el costo de la certificación**, que se paga aparte a la entidad. MSI 3 y 6. |
| Fundadoras | 30 lugares con 30 % de descuento. |

Precios con IVA incluido. Unidades sin grabar se muestran como «Próximamente» aunque el nivel ya las incluya.

## Entrega 1 (esta rama)

- `src/cursos/catalogo.js`: curso, niveles, temario. Fuente única de verdad.
- `src/cursos/acceso.js`: reglas puras: goteo de 15 días, candados por nivel, avanzadas solo en Certificación, clase gratis.
- `src/cursos/paginas.js`: catálogo, ficha del curso, reproductor con temario lateral, Mis cursos. Diseño v3, claro y oscuro. Todo con `noindex`.
- `src/cursos/index.js`: rutas `/learn/cursos/…`.
- `test/cursos.test.js`.

### Vista previa (solo pruebas)

Con `CURSOS_VISTA=1` (activo en `--env pruebas` y en `wrangler dev --var CURSOS_VISTA:1`) aparece una barra para simular
cada caso: `?vista=visita|cuenta|esencial|profesional|certificacion&dia=N&todo=1`.
`todo=1` simula que ya se grabaron todas las unidades, para revisar el goteo. En producción la barra no existe y los parámetros se ignoran.

## Entrega 2 (pendiente)

1. Cuentas con código de 6 dígitos por correo (reusar el motor de Ruta de Impacto o cuentas de la tienda).
2. Tablas D1: `cursos_inscripciones`, `cursos_progreso`, `cursos_constancias`.
3. Stripe Checkout por nivel con `payment_method_options.card.installments.enabled` (MSI) en Profesional y Certificación; OXXO y SPEI sin MSI.
4. Video con Cloudflare Stream y URLs firmadas.
5. Constancias con folio verificable y PDF.
6. Reparto con Ana Laura vía Stripe Connect (porcentaje por definir).

## Pendientes de decisión

- Quién absorbe la comisión de MSI (Vorka, Ana Laura o se traslada al precio).
- Confirmar con Ana Laura los temas de las 8 unidades avanzadas y la evaluación en línea de SDES 479 y su costo.
- Coordinar con la rama del rediseño de Learn (README-TIENDA lo menciona).
