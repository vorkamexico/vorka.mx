# Vorka Learn · Cursos

Plataforma de cursos en video dentro del Worker `vorka-tienda`, en `vorka.mx/learn/cursos/`.
Primer curso: **Asesoría de Imagen Personal** con Ana Laura Hernández (Oleynick Center).

## Decisiones aprobadas

| Tema | Decisión |
|---|---|
| Modelo de cobro | Pago único por nivel (no por clase), 12 meses de acceso. La clase 1 es gratis con cuenta. |
| Esencial · $1,490 | 8 unidades. **Se libera una unidad cada 15 días** (se graba por partes). A meses: $1,644 (3×$548 o 6×$274). |
| Profesional · $2,690 | 8 unidades abiertas desde el día 1, diploma Oleynick, 2 sesiones de dudas. A meses: $2,964 (3×$988 o 6×$494). |
| Certificación · $3,890 | **16 unidades** (8 del curso + 8 avanzadas). Preparación para SDES 479. **No incluye el costo de la certificación**, que se paga aparte a la entidad. A meses: $4,284 (3×$1,428 o 6×$714). |
| Pago a meses | **Lo paga quien elige meses.** Un solo precio «a meses» por nivel = precio de contado + el cargo de Stripe a 6 meses (7.5 % + IVA), redondeado a múltiplo de $6. Vale para 3 o 6 pagos. Se dice «a meses», no «sin intereses», y se muestra el total. |
| Fundadoras | 30 lugares con 30 % de descuento. |

Precios con IVA incluido. Unidades sin grabar se muestran como «Próximamente» aunque el nivel ya las incluya.

## Entrega 1 (esta rama)

**Es una app propia, como la del Club** (no páginas de la tienda): documento propio sin menú ni pie de la tienda, pestañas abajo
en el celular (Inicio · Mis cursos · Cuenta) y menú lateral en la computadora, claro/oscuro según el sistema e instalable
(manifiesto + service worker, íconos en `assets/learn/cursos/app/`).

**La clase 1 es gratis y no pide tarjeta.** Se entra con correo y código de 6 dígitos (`simulador_codigos`, app `cursos`,
cookie `vk_cursos` de 90 días). La cuenta se guarda en `cursos_alumnos` (migración 0132) y regresa a la clase desde la que
se pidió (`?sigue=`, solo rutas de la app). En cada pantalla se repite: *Clase 1 gratis · Sin tarjeta · Solo tu correo*.

- `src/cursos/vista.js`: armazón de la app (estilos, pestañas, manifiesto, service worker).
- `src/cursos/cuenta.js`: entrar, sesión, tu cuenta y salir.
- `src/cursos/catalogo.js`: curso, niveles, temario. Fuente única de verdad.
- `src/cursos/acceso.js`: reglas puras: goteo de 15 días, candados por nivel, avanzadas solo en Certificación, clase gratis.
- `src/cursos/paginas.js`: inicio, curso, clase con temario lateral y Mis cursos. Todo con `noindex`.
- `src/cursos/index.js`: rutas `/learn/cursos/…`.
- `test/cursos.test.js`.

### Vista previa (solo pruebas)

Con `CURSOS_VISTA=1` (activo en `--env pruebas` y en `wrangler dev --var CURSOS_VISTA:1`) aparece una barra para simular
cada caso: `?vista=visita|cuenta|esencial|profesional|certificacion&dia=N&todo=1`.
Sin `vista` se usa la sesión real. `todo=1` simula que ya se grabaron todas las unidades, para revisar el goteo. En producción la barra no existe y los parámetros se ignoran.

## Entrega 2: pagar dentro de la app (esta rama)

- La venta se abre con `CURSOS_VENTA=1` (hoy solo en `--env pruebas`). Sin ella los niveles llevan a la clase gratis y `pagar/` dice que abre pronto.
- `<slug>/pagar/?nivel=k`: contado (tarjeta u OXXO) o a meses (solo tarjeta de crédito), nombre y términos → `crearOrden` de la tienda → Stripe Checkout → `<slug>/listo/?order=…` (confirmado · OXXO pendiente · confirmando · reembolsado).
- Productos ocultos `prod_curso_imagen_<nivel>[_meses]` (migración 0133, `contenido.oculto`, `acceso.app = 'cursos'`); su ficha de la tienda redirige a la app.
- El nivel sale de las órdenes pagadas (`inscripciones.js`), sin tabla aparte: un reembolso quita el acceso solo. 12 meses desde la compra.
- Stripe (`pagos/stripe.js`): curso de contado con `card.installments.enabled=false`; a meses con `enabled=true` y sin OXXO. El resto de la tienda no cambia.
- Correo de compra (`cursos/correo.js`): botón a la app; se entra con el mismo correo.
- Subir de nivel: por WhatsApp pagando la diferencia (por ahora).

**Antes de abrir la venta en producción:** en el Dashboard de Stripe, Settings → Payment methods → Cards → Installments, dejar solo 3 y 6 meses (si no, alguien podría elegir 12 al precio de 6 y la diferencia la pagaría Vorka). Probar una compra real de cada forma en pruebas.

## Entrega 2b: dos cursos y landing aparte de la app (esta rama)

- Dos cursos con Ana Laura: **Imagen Personal** (mujeres, `imagen`) e **Imagen Masculina** (hombres, `imagen-masculina`). Mismos niveles y precios.
- Como el Club: la **landing pública** (`/learn/cursos/` y `/learn/cursos/<slug>/`, se indexa) explica y vende: temario, instructora, niveles, certificación, preguntas.
- La **app** vive en `/learn/cursos/app/` (noindex, instalable): Inicio · Cursos · Perfil, el curso por dentro, clases, pagar y listo. Adentro no hay precios, salvo «Sube de nivel».
- Las rutas viejas (`/learn/cursos/entrar/`, `mis-cursos/`, `cuenta/`, `<slug>/clase/…`, `<slug>/pagar/…`) redirigen 301 a la app.
- Migración 0134: 6 productos de Imagen Masculina y el nombre nuevo «Imagen Personal» en los del curso de mujeres.
- **Por confirmar con Ana Laura:** el temario del curso de hombres (borrador), si la certificación SDES 479 aplica igual, y fotos propias para la portada del curso de hombres (hoy usa la de Ana Laura).

## Entrega 3a: reproductor, unidad 1 y pase de invitada (1-ene-2027)

- Videos en R2 privado (`vorka-productos`, `cursos/videos/<clave>.mp4` y `.vtt`), servidos por partes desde el Worker (`src/cursos/medios.js`) con el mismo permiso que la clase. La presentación es pública: `/learn/cursos/video/presentacion.mp4`. Portadas en `assets/learn/cursos/videos/`.
- Sesión 1 de Ana Laura = clase gratis de los dos cursos (mismo video). Publicar otro video: subirlo a R2 (≤300 MB con wrangler), agregarlo en `VIDEOS` y poner `video: 'clave'` en la primera lección de la unidad en `catalogo.js`.
- Lectura, ejercicio y examen de la Bienvenida y la unidad 1 en `src/cursos/contenido.js`. Falta el visto bueno de Ana Laura y el video de la unidad 1.
- Avance por alumna en `cursos_avance` (migración 0138). El examen se califica en el servidor: 10 preguntas, aprueba con 8, sin límite de intentos.
- Pase de invitada: `app/pase/<código>/` da un nivel por unos días sin pago. Alta: `INSERT INTO cursos_pases (codigo_hash, nota, nivel, dias, usos_max, vence_at)` con `codigo_hash = sha256('cursos:pase:' || código)`; código de 24 a 64 letras minúsculas y números. Quitar: borrar sus filas de `cursos_invitadas`.

## Entrega 3b (pendiente)

1. `cursos_constancias`: emitir la constancia al terminar.
2. Constancias con folio verificable y PDF.
3. Reparto con Ana Laura vía Stripe Connect (porcentaje por definir).
4. Cupón de fundadoras (30 lugares, 30 %) y subir de nivel en línea.

## Pendientes de decisión

- Confirmar con Ana Laura los temas de las 8 unidades avanzadas y la evaluación en línea de SDES 479 y su costo.
- Coordinar con la rama del rediseño de Learn (README-TIENDA lo menciona).
