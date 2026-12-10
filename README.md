# Vorka México · vorka.mx

Sitio oficial de **Vorka México**: consultora de estrategia, liderazgo e influencia. Sitio estático en **Cloudflare Pages**: cada commit a `main` se publica solo.

## Estructura

Cada URL es una carpeta con `index.html` (`/servicios/estrategia/` → `servicios/estrategia/index.html`).

### Páginas públicas (indexadas, en `sitemap.xml`)

| Carpeta | URL | Cómo se edita |
|---|---|---|
| `index.html`, `servicios/`, `agenda/`, `fc/`, `nosotros/`, `contacto/`, `404.html` | `/`, `/servicios/…`, `/agenda/`, `/fc/`, `/nosotros/` (Acerca de), `/contacto/` | **Generadas**: edita `_sitio/` y corre `python3 _sitio/build.py` (Acerca de y Contacto: `_sitio/institucional.py`) |
| `voluntariado/`, `sparks/`, `sparks/sumate/`, `privacidad/` | | A mano (su pie copia el de `_sitio/partes.py`: si cambian las ligas de abajo, `BASE_PIE`, cámbialas también aquí) |
| `legal/` | | **Generadas**: `python3 _tienda/legales.py` |
| `sparks/celaya/` | `/sparks/celaya/` | **Automática** (bot cada hora). No editar a mano: ver `_sparks/GUIA-INSTALACION.md` |
| `oleynickhdz/`, `mentoriaoleynick/` | Sitio de Brandon Oleynick | A mano |
| `anaoleynick/` | Sitio de Ana Laura Hernández: inicio, `talleres/`, `portafolio/`, `trayectoria/`, `makeup/` (su tienda de maquillaje, conectada a la API de Vende: `makeup/tienda.js`) y `estilo.css` compartido. Sin marca Vorka, sólo "Powered by vorka.mx" al pie. `makeup/_vende/` = SQL y script de fotos para cargar su tienda en Vende (no se publica, `_redirects`) | A mano |
| `heymaya/`, `aviso/` | | A mano |

### Documentos de clientes y material interno (se abren con la URL, Google no los indexa)

`propuesta/`, `cotizacion/`, `diagnostico/`, `consultor/`, `acuerdosaltamesa/`, `manual/`, `clubers/`, `imagen/`, `vorkacortazar/`, `eugetuagente/`, `fundamentos/`

Los reportes trimestrales de Sparks ya no viven aquí: se capturan en Vorka México (os.vorka.mx › Reportes Sparks › Trimestres) y se ven con el reporte completo del cliente. `/1ertrimestrecelaya` y `/2dotrimestrecelaya` redirigen a esa liga (`_redirects`).

Llevan `<meta name="robots" content="noindex">` y además la cabecera `X-Robots-Tag: noindex` (en `_headers`). **Si agregas una carpeta de este tipo, agrégala también en `_headers`**, y no la pongas en `sitemap.xml`.

### Código y herramientas (no se publican)

| Carpeta | Qué es |
|---|---|
| `_sitio/` | Generador de las páginas principales (Python) |
| `_sparks/` | Generador de Sparks Celaya + guía |
| `_impacto/` | Generador del directorio de IMPACTO (se ve en soyimpacto.org/directorio) |
| `_tienda/` | Worker de la tienda (`/tienda`, `/api`, `/descargas`, `/creadores`, ficha de Brindi en `/tienda/brindi/`): ver `_tienda/README-TIENDA.md` |
| `.github/workflows/` | Bots de Sparks e IMPACTO |

`_redirects` manda estas carpetas al inicio para que no se vean desde internet.

### Recursos compartidos

- `assets/v3/`: `vorka.css` y `vorka.js` (la misma tipografía y paleta que os.vorka.mx)
- `img/ciudades/`: fotos WebP en 960 / 1600 / 2400 (ver `img/README.md`)
- `img/fc/`: fotos de Celaya en blanco y negro y el lobo de Vorka FC (créditos al pie de `/fc/`)
- `assets/v3/fc.css`: estilos propios de Vorka FC (azul de Vorka Run, naranja, Anton)
- `vorka-logo.png`

## Archivos de Cloudflare

- `_redirects`: redirecciones (IMPACTO → soyimpacto.org, URLs viejas, carpetas internas)
- `_headers`: cabeceras de seguridad y `noindex` de documentos privados
- `robots.txt`, `sitemap.xml`

## Conexiones

- Agenda, voluntariado, boletín e inscripciones de Vorka FC (`/fc/`): van a **os.vorka.mx** (`/api/publico/…`)
- Formularios de `oleynickhdz/` y `heymaya/`: Formsubmit → hola@vorka.mx
- Fotos de Sparks: `fotos.vorka.mx` (Cloudflare R2)

## Preview local

```bash
python3 -m http.server 8000
```

Abre `http://localhost:8000` (los enlaces son absolutos, con doble clic en el archivo no navegan).

## Contacto

hola@vorka.mx · WhatsApp +52 81 1780 4869 · [@vorka.mx](https://www.instagram.com/vorka.mx/)
