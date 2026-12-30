// /tienda            → catálogo (productos activos de D1)
// /tienda/<slug>     → página de venta con formulario de compra
// /tienda/sitemap.xml → sitemap dinámico de la tienda
// ?ref=CODIGO en cualquier página de la tienda guarda la cookie vorka_ref (30 días) si el afiliado existe y está activo
// (y, si es una cuenta de Puntos Vorka, cuenta la visita).
import { MARCAS, lineaMarca, colorDe, CSS_MARCA, iconoApp } from './marca-producto.js';
import { pesos } from './util.js';
import { listarProductos, productoPorSlug, productoPorSlugAnterior, afiliadoActivo, registrarAnalitica } from './modelo.js';
import { pagina, aviso, esc, ICONOS, WHATSAPP } from './paginas.js';
import { eventoPagina } from './meta.js';
import { FLECHA, CHECK, LOGO } from './marco.generado.js';
import { ELEGIR } from './elegir.js';
import { todosLosTestimonios, franjaTestimonios } from './testimonios.js';
import { enCarrito, enSuscripcion, grupoCarrito, nombreCorto, combosNegocio } from './carrito.js';
import { contarVisita } from './puntos.js';
import { VARIANTES } from './brindi.js';
import { UNIVERSIDADES } from './simulador/paa-universidades.js';
import { conPagina as UNAM_CARRERAS } from './simulador/unam-aciertos.js';
import { CARRERAS_IPN } from './simulador/ipn-aciertos.js';
import { temporadaActual, decoracion } from './temporadas.js';
import { PCT_REFERIDO } from './descuentos.js';
import { seccionesCatalogo, sinAcentos } from './lineas.js';
import { avisoCupon } from './cupones-regalo.js';
import { oferta, ofertaSuscripcion, migas, ldScript } from './seo.js';
import { resenasDe, ldResenas, seccionResenas } from './resenas.js';
import { esSaas } from './creadores-saas.js';
import { waServicio, ICO_WA } from './servicios-wa.js';
import { precioIntervalo } from './modelo.js';
export { seccionesCatalogo };

const SITIO = 'https://vorka.mx';
export const CANDADO_PAGO = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/></svg>';
const COOKIE_DIAS = 30;
const BOT = /bot|crawl|spider|slurp|preview|facebookexternalhit|lighthouse|headless/i;

// Preguntas que aplican a todos los productos digitales (se suman a las del producto)
const FAQ_TIENDA = [
  { p: '¿Cómo recibo mis archivos?', r: 'En cuanto se confirma tu pago te llega un correo con un enlace de descarga. Funciona 7 días y puedes descargar cada archivo hasta 10 veces. Si se vence, pides uno nuevo en <a href="/descargas/reenviar">vorka.mx/descargas/reenviar</a>.' },
  { p: '¿Cómo puedo pagar?', r: 'Con tarjeta de crédito o débito, en efectivo en OXXO. El pago es seguro y lo procesa Stripe; nosotros nunca vemos los datos de tu tarjeta.' },
  { p: 'Pagué en OXXO, ¿cuándo me llega?', r: 'En cuanto el pago se refleja te llega el correo automáticamente. En OXXO, Stripe confirma el pago hasta 1 día hábil después de que pagas (tienes 3 días para pagar con tu referencia). Con tarjeta es al instante: si lo necesitas hoy, mejor paga con tarjeta.' },
  { p: '¿Hay reembolsos?', r: 'Por ser un producto digital descargable no hay reembolso una vez descargado. Si un archivo llega dañado o no abre, te lo reponemos. Consulta la <a href="/legal/reembolsos/">política de reembolsos</a>.' },
  { p: '¿Me pueden facturar?', r: 'Sí. Escríbenos a <a href="mailto:hola@vorka.mx">hola@vorka.mx</a> con tus datos fiscales y el número de orden que viene en tu correo, dentro del mismo mes de la compra.' },
];

// Para productos de acceso (apps como el Simulador PAA): cómo se recibe y la política de reembolso cambian
const FAQ_ACCESO = [
  { p: '¿Cómo recibo mi acceso?', r: 'En cuanto se confirma tu pago te llega un correo con el botón para entrar. Si cambias de dispositivo o lo pierdes, pide uno nuevo en <a href="/descargas/reenviar">vorka.mx/descargas/reenviar</a> con el correo de tu compra.' },
  FAQ_TIENDA[1], FAQ_TIENDA[2],
  { p: '¿Hay reembolsos?', r: 'Por ser un producto digital de acceso inmediato no hay reembolso una vez que entras. Si algo no funciona, escríbenos y lo resolvemos. Consulta la <a href="/legal/reembolsos/">política de reembolsos</a>.' },
  FAQ_TIENDA[4],
];

// Guarda la cookie de afiliado (si el código es válido) y devuelve el código vigente
export async function refDeVisita(env, req, url) {
  const nuevo = url.searchParams.get('ref');
  if (nuevo && /^[A-Za-z0-9_-]{1,40}$/.test(nuevo)) {
    const a = await afiliadoActivo(env, nuevo);
    if (a) {
      // Puntos Vorka: cuenta la visita para "N personas abrieron tu liga" (una por persona y día; no guarda IPs)
      if (req.method === 'GET') await contarVisita(env, req, a.code);
      return { code: a.code, cookie: `vorka_ref=${a.code}; Max-Age=${COOKIE_DIAS * 86400}; Path=/; Secure; HttpOnly; SameSite=Lax` };
    }
  }
  return { code: null, cookie: null };
}

// Portada: la imagen del producto o, si no hay, una portada con la V y el nombre
const portada = (p, clase = '') => p.imagen
  ? `<img class="t-portada-img ${clase}" src="${esc(p.imagen)}" alt="Portada de ${esc(p.nombre)}" width="1600" height="1200" decoding="async">`
  : `<div class="t-portada ${clase}" role="img" aria-label="Portada de ${esc(p.nombre)}"><span class="t-portada-v">${LOGO}</span><b>${esc(p.contenido.portada || p.nombre.split(':')[0])}</b><small>Vorka México</small></div>`;

export const precio = p => p.precio_centavos % 100 ? pesos(p.precio_centavos) : `$${(p.precio_centavos / 100).toLocaleString('es-MX')} MXN`;

// Producto que abre una app (Simulador PAA, Brindi) en lugar de entregar archivos
const esAcceso = p => !!p.contenido?.acceso;
// Los simuladores duran 6 meses; el resto de los accesos de pago único, un año
const vigenciaDe = p => String(p.contenido?.acceso?.app || '').startsWith('simulador') ? '6 meses' : 'un año';
const enlace = p => p.contenido?.acceso?.ruta || `/tienda/${p.slug}/`;

// Brindi es un solo producto (invitaciones y eventos con registro): en el catálogo es una sola tarjeta que lleva a /tienda/brindi/
export const PORTADA_BRINDI = '/assets/tienda/v3/brindi-portada.webp';
const BRINDI = {
  nombre: 'Brindi · Invitaciones y eventos',
  texto: 'Invitaciones digitales para XV años, bodas, bautizos y cumpleaños, y la página de tu posada, fiesta o evento con registro. Se comparten por WhatsApp, reciben confirmaciones y tienen entrada con QR.',
  incluye: ['Diseños premium para XV años, bodas y bautizos', 'Posadas y eventos con registro, gratis hasta 30 personas', 'Confirmaciones y entrada con QR'],
};
export const RUTA_BRINDI = '/tienda/brindi/';
const esBrindi = p => p.contenido?.acceso?.app === 'brindi';
const esCupo = p => p.contenido?.acceso?.app === 'cupo';
// Agenda se cobra por profesional: la tarjeta lo dice junto al precio
const AGENDA = {
  nombre: 'Agenda · Citas en línea',
  texto: 'Tu página de citas: tus clientes eligen servicio, profesional, día y hora, y su cita queda confirmada al instante. Recordatorios por correo y tu día en el celular.',
  incluye: ['Prueba 30 días gratis, sin tarjeta', 'Confirmación al instante y recordatorios', 'Paquete con Vuelve, la tarjeta de lealtad'],
};
const esAgenda = p => p.contenido?.acceso?.app === 'agenda';
// Negocio Completo (página + Agenda + Vuelve): se guarda como paquete Agenda + Vuelve, pero tiene su propia tarjeta y página
const NEGOCIO = {
  nombre: 'Negocio Completo · Página, agenda y lealtad',
  texto: 'Tu página web, tu agenda de citas en línea y tu tarjeta de lealtad digital en una sola suscripción. Arranque en 7 días opcional: te lo dejamos configurado.',
  incluye: ['Página web con WhatsApp y alta en Google', 'Agenda con recordatorios para tus clientes', 'Tarjeta de sellos en el celular de tus clientes'],
};
const esNegocio = p => !!p.contenido?.acceso?.pagina;
const esVuelveVista = v => v.p?.contenido?.acceso?.app === 'vuelve';

// Cómo se presenta cada producto en el catálogo (una sola tarjeta por página de destino)
// Los simuladores y sus paquetes son una sola tarjeta que lleva a /tienda/simuladores/ (para no llenar la tienda de simuladores)
const HUB_SIMULADORES = '/tienda/simuladores/';
const esSimulador = p => /^simulador(es$|-)/.test(p.contenido?.acceso?.app || '');
function vistas(productos, desdeBrindi) {
  const vistos = new Map();
  return productos.map(p => {
    const url = esSimulador(p) ? HUB_SIMULADORES : esCupo(p) ? RUTA_BRINDI : enlace(p);   // los eventos con registro son parte de Brindi
    // varios productos con la misma página (los planes del Simulador PAA): una tarjeta "Desde" el más barato
    if (vistos.has(url)) { const v = vistos.get(url); if (esCupo(v.p) && esBrindi(p)) v.p = p;   // la tarjeta de Brindi abre los planes de invitación
      if (v.min != null && p.precio_centavos < v.min) { v.min = p.precio_centavos; v.precio = `Desde ${precio(p)}`; } else if (v.min != null && !v.precio.startsWith('Desde')) v.precio = `Desde ${precio({ precio_centavos: v.min })}`; return null; }
    const v = vista(p, url, desdeBrindi);
    vistos.set(url, v);
    return v;
  }).filter(Boolean);
}
// Planes de los simuladores: en la tienda se presentan con el nombre del simulador (no el del plan)
const SIM_TIENDA = {
  'simulador-paa': { nombre: 'Simulador PAA en línea', texto: 'Práctica ilimitada con tutor y exámenes completos como la PAA real: elige uno o llévate el Completo con los dos.' },
  'simulador-unam': { nombre: 'Simulador UNAM en línea', texto: 'Las 4 áreas de licenciatura: práctica ilimitada con tutor y exámenes de 120 reactivos en 3 horas, como el real.' },
  'simulador-ecoems': { nombre: 'Simulador ECOEMS en línea', texto: 'Para la prepa de la UNAM y del IPN: práctica ilimitada con tutor y exámenes de 128 reactivos en 3 horas.' },
  'simulador-exani-ii': { nombre: 'Simulador EXANI-II en línea', texto: 'Un solo simulador para las universidades que usan EXANI-II (BUAP, UANL, UADY y más): eliges tus módulos, práctica ilimitada con tutor y exámenes de 168 reactivos en 4 horas y media.' },
  'simulador-excoba': { nombre: 'Simulador EXCOBA en línea', texto: 'Para el EXCOBA de la UAQ y la UG (licenciatura): eliges las 3 asignaturas de tu carrera, preguntas de clasificar, elegir varias y escribir con crédito parcial, práctica ilimitada con tutor y exámenes de 180 preguntas.' },
  'simulador-ipn': { nombre: 'Simulador IPN en línea', texto: 'Para licenciatura del IPN, en sus 3 áreas: práctica ilimitada con tutor y exámenes de 140 reactivos en 3 horas, como el real.' },
  'simulador-piense-ii': { nombre: 'Simulador PIENSE II en línea', texto: 'Para PrepaTec y otras prepas: las 4 pruebas del PIENSE II (Habilidad cognoscitiva, Español, Matemáticas e Inglés), práctica ilimitada con tutor y exámenes de 154 ejercicios en 2 horas y 35 minutos.' },
  'simulador-ingles': { nombre: 'Simulador de Inglés en línea', texto: 'Puro inglés con tutor, de nivel A2 a B2: gramática, vocabulario, conversación, lectura y redacción, práctica ilimitada, exámenes completos y modo juego con racha y ranking.' },
  'simulador-prepa-ug': { nombre: 'Simulador prepa UG (EXANI-I) en línea', texto: 'Para la prepa de la Universidad de Guanajuato: práctica ilimitada con tutor y exámenes EXANI-I de 160 reactivos en 4 horas y media.' },
};
const APPS_TIENDA = {
  vuelve: { nombre: 'Vuelve · Tarjetas de lealtad', precio: p => `${precio(p)} al mes` },
  brillo: { nombre: 'Brillo · Control para estéticas y salones', precio: p => `Desde ${precio(p)} al mes` },
  vende: { nombre: 'Vende · Pedidos y cobros', precio: () => 'Empieza gratis' },   // corto, en un renglón (el precio de Pro está en su ficha)
  cuentas: { nombre: 'Cuentas · Préstamos personales', precio: p => `${precio(p)} al mes` },
  'pagina-web': { nombre: 'Tu página web · Diseño y mantenimiento', precio: p => `${precio(p)} al mes` },
  'app-medida': { nombre: 'App a la medida · App Store y Google Play', precio: p => `${precio(p)} al mes` },
  'diseno-pymes': { nombre: 'Diseño para PyMEs · Tu departamento de diseño', precio: () => 'Desde $1,000 a la quincena + IVA' },   // 3 planes; en el catálogo solo Esencial (0105)
  clara: { nombre: 'Clara · Tus tarjetas y tu dinero', precio: () => 'Empieza gratis' },   // gratis con 1 tarjeta (el precio de Pro está en su ficha)
  mostrador: { nombre: 'Mostrador · Ventas, inventario y corte', precio: p => `Desde ${precio(p)} al mes` },
  'academias-vuelve': { nombre: 'Academias · Alumnos, asistencia y pagos', precio: p => `${precio(p)} al mes` },
  'academias-chica': { nombre: 'Academias · Alumnos, asistencia y pagos', precio: p => `Desde ${precio(p)} al mes` },   // en el catálogo va el plan chico (0100)
};
// Portada v3 por app (simulador/portadas_v3.py) para los productos que todavía no la tienen en D1 (migración 0062):
// así la tarjeta nunca cae en la portada genérica de la V. La imagen de D1 manda si existe.
export const PORTADAS_APP = {
  clara: '/assets/tienda/v3/clara-portada.webp',
  'test-vocacional': '/assets/tienda/v3/test-vocacional-portada.webp',
  'que-proyecto-social': '/assets/tienda/v3/que-proyecto-social-portada.webp',
  liderazgo: '/assets/tienda/v3/evaluacion-liderazgo-portada.webp',
  'pagina-web': '/assets/tienda/v3/pagina-web-portada.webp',
  'app-medida': '/assets/tienda/v3/app-medida-portada.webp?v=2',
  'diseno-pymes': '/assets/tienda/v3/diseno-pymes-portada.webp',
};
const conPortada = p => (p.imagen || !PORTADAS_APP[p.contenido?.acceso?.app] ? p : { ...p, imagen: PORTADAS_APP[p.contenido.acceso.app] });
function vista(p, url, desdeBrindi) {
  {
    // SaaS de un creador por suscripción: "por <creador>" y el precio por periodo
    if (esSaas(p)) return { p, url, nombre: p.nombre, texto: `Por ${p.creador_nombre || 'un creador'}. ${p.descripcion_corta || ''}`.trim(), incluye: (p.contenido?.incluye || []).slice(0, 3).map(x => x.titulo || x),
      cat: 'Suscripción', img: p, precio: precioSaas(p), regalable: false, min: p.precio_centavos };
    if (esBrindi(p) || esCupo(p)) return { p, url, nombre: BRINDI.nombre, texto: BRINDI.texto, incluye: BRINDI.incluye, cat: 'Acceso en línea',
      img: { ...p, imagen: esBrindi(p) && p.imagen || PORTADA_BRINDI }, precio: `Gratis · desde ${precio({ precio_centavos: desdeBrindi ?? 23900 })}`, regalable: false };
    if (esNegocio(p)) return { p, url, nombre: NEGOCIO.nombre, texto: NEGOCIO.texto, incluye: NEGOCIO.incluye, cat: 'Servicio',
      img: { ...p, imagen: p.imagen || '/assets/tienda/v3/negocio-completo-portada.webp' }, precio: `${precio(p)} al mes`, regalable: false, min: p.precio_centavos };
    if (esAgenda(p)) return { p, url, nombre: AGENDA.nombre, texto: AGENDA.texto, incluye: AGENDA.incluye, cat: 'Acceso en línea',
      img: { ...p, imagen: p.imagen || '/assets/tienda/v3/agenda-portada.webp' }, precio: `${precio(p)} al mes`, regalable: false, min: p.precio_centavos };
    // Las demás apps por suscripción: nombre de la app (no el del plan) y el precio "al mes", igual que Agenda
    const app = APPS_TIENDA[p.contenido?.acceso?.app];
    if (app) return { p, url, nombre: app.nombre, texto: p.descripcion_corta, incluye: (p.contenido?.incluye || []).slice(0, 3).map(x => x.titulo || x), cat: 'Acceso en línea',
      img: conPortada(p), precio: app.precio(p), regalable: false, min: p.precio_centavos };
    if (url === HUB_SIMULADORES) return { p, url, nombre: 'Simuladores de examen en línea', texto: 'PAA, UNAM, IPN, EXANI-II, EXCOBA, ECOEMS y prepa UG: práctica con tutor y exámenes completos como el real. Si presentas en varias, llévate 2 o más y se descuenta solo.',
      incluye: [], cat: 'Acceso en línea', img: { ...p, imagen: '/assets/tienda/v3/simuladores-portada.webp' }, precio: `Desde ${precio(p)}`, regalable: true, min: p.precio_centavos };
    // los planes del simulador se presentan con el nombre del simulador (no el del plan)
    const sim = p.contenido?.plan && SIM_TIENDA[p.contenido?.acceso?.app];
    return { p, url, nombre: sim ? sim.nombre : p.nombre, texto: sim ? sim.texto : p.descripcion_corta, incluye: (p.contenido?.incluye || []).slice(0, 3).map(x => x.titulo || x),
      cat: esAcceso(p) ? 'Acceso en línea' : 'Descarga digital', img: conPortada(p), precio: precio(p), regalable: !!p.contenido?.regalable, min: esBrindi(p) || esCupo(p) ? null : p.precio_centavos };
  }
}

// Secciones a dos columnas en computadora (en celular, una debajo de otra): así no queda una columna angosta con vacío a los lados.
// Preguntas frecuentes: a la izquierda el título y cómo contactarnos; a la derecha las preguntas
export const seccionFaq = ({ titulo = 'Antes de comprar', items, pie = '', suave = false, whatsappTexto = '' }) => `<section class="t-sec${suave ? ' suave' : ''}" id="ayuda"><div class="marco t-dos">
  <div class="t-dos-a"><span class="etiqueta">Preguntas frecuentes</span><h2 class="h2">${titulo}</h2>
    <p class="t-dos-txt">¿No encuentras tu respuesta? Te contesta una persona del equipo, en horario laboral de México.</p>
    <div class="t-contacto"><a class="btn blanco chico" href="mailto:hola@vorka.mx">Escríbenos</a><a class="btn blanco chico" href="${WHATSAPP}${whatsappTexto ? `?text=${encodeURIComponent(whatsappTexto)}` : ''}" target="_blank" rel="noopener">WhatsApp</a></div></div>
  <div class="t-dos-b"><div class="t-faq">${items}</div>${pie}</div>
</div></section>`;
// Compra: a la izquierda qué pasa después y las garantías; a la derecha el formulario
export const seccionCompra = ({ titulo, intro = '', pasos, garantias, form }) => `<section class="t-sec suave" id="comprar"><div class="marco t-dos t-dos-compra">
  <div class="t-dos-a"><span class="etiqueta">Compra segura</span><h2 class="h2">${titulo}</h2>${intro ? `<p class="t-dos-txt">${intro}</p>` : ''}
    <ol class="t-pasos-compra">${pasos.map(([t, d], i) => `<li><span class="num">${i + 1}</span><span><b>${t}</b>${d ? `<small>${d}</small>` : ''}</span></li>`).join('')}</ol>
    <ul class="t-garantias">${garantias.map(g => `<li>${CHECK}<span>${g}</span></li>`).join('')}</ul></div>
  <div class="t-dos-b">${form}</div>
</div></section>`;
const faqHtml = l => l.map(f => `<details><summary>${esc(f.p)}</summary><div>${f.r}</div></details>`).join('');

// Barra de la tienda en cada página de producto: brincar a otra línea sin regresar al inicio
const NAV_TIENDA = [['examenes', 'Exámenes', '/tienda/#examenes'], ['ruta', 'Proyectos · Ruta de Impacto', '/tienda/ruta-de-impacto/'], ['invitaciones', 'Invitaciones y eventos · Brindi', '/tienda/brindi/'],
  ['salones', 'Salones · Brillo', '/tienda/brillo/'], ['citas', 'Citas · Agenda', '/tienda/agenda/'], ['lealtad', 'Lealtad · Vuelve', '/tienda/vuelve/'], ['vende', 'Ventas · Vende', '/tienda/vende/'], ['mostrador', 'Negocios · Mostrador', '/tienda/mostrador/'], ['academias', 'Academias', '/tienda/academias/'], ['inmobiliarias', 'Inmobiliarias · Portales', '/tienda/portales/'], ['finanzas', 'Préstamos · Cuentas', '/tienda/cuentas/'], ['emprender', 'Kits para emprender', '/tienda/#emprender'], ['puntos', 'Puntos Vorka', '/tienda/puntos/']];
export const navTienda = actual => `<nav class="t-nav-tienda" aria-label="Tienda"><a class="t-nav-inicio" href="/tienda/">← Toda la tienda</a>${NAV_TIENDA.map(([id, n, u]) => `<a href="${u}"${id === actual ? ' aria-current="page"' : ''}>${n}</a>`).join('')}</nav>`;
const seccionDe = p => seccionesCatalogo([p])[0]?.id;

// "También en la tienda": las demás líneas, con su portada y precio de entrada, al final de cada página
export async function masTienda(env, actual) {
  const productos = await listarProductos(env);
  const planes = (await env.DB.prepare('SELECT precio_centavos, contenido FROM products WHERE activo = 1').all()).results
    .filter(x => { try { const a = JSON.parse(x.contenido || '{}').acceso; return a?.app === 'brindi' && a?.tipo === 'plan'; } catch { return false; } });
  const desdeBrindi = planes.length ? Math.min(...planes.map(x => x.precio_centavos)) : null;
  const otras = seccionesCatalogo(productos).filter(g => g.id !== actual).map(g => ({ ...g, vistas: vistas(g.productos, desdeBrindi) })).filter(g => g.vistas.length);
  if (!otras.length) return '';
  const desde = g => g.vistas.some(v => esCupo(v.p)) ? 'gratis para empezar' : `desde ${g.vistas.find(v => esBrindi(v.p))?.precio.replace('Desde ', '') || precio({ precio_centavos: Math.min(...g.vistas.map(v => v.p.precio_centavos)) })}`;
  return `<section class="t-sec suave t-mas"><div class="marco">
  <div class="cab"><span class="etiqueta">También en la tienda</span><h2 class="h2">Sigue explorando</h2></div>
  <div class="t-lineas">${otras.map(g => `<a class="t-linea-t" href="${esc(g.vistas.length === 1 ? g.vistas[0].url : `/tienda/#${g.id}`)}">
    <span class="t-linea-t-img">${portada(g.vistas[0].img)}</span>
    <span class="t-linea-t-x"><small>${esc(g.linea)}</small><b>${esc(g.titulo)}</b><span>${g.vistas.length === 1 ? '1 producto' : `${g.vistas.length} productos`} · ${desde(g)}</span></span>
    <span class="t-linea-t-f" aria-hidden="true">${FLECHA}</span></a>`).join('')}</div>
  <p class="t-nota t-mas-pie">¿Compras para alguien más? Varios productos se pueden <b>regalar</b> desde su página. ¿Dudas? <a href="mailto:hola@vorka.mx">hola@vorka.mx</a></p>
</div></section>`;
}

// Catálogo para compartir con la liga de Puntos Vorka (Vorka OS › Comparte y gana, por RPC: Admin.catalogoPuntos).
// Lo mismo que muestra la portada de la tienda, agrupado por línea y una tarjeta por página de destino, con nombre y precio
// tal como se ven ahí (precio: el texto de la tarjeta, p. ej. «Desde $199 MXN» o «$99 MXN al mes»). Solo productos de Vorka: sin los de creadores (no dan puntos) ni los ocultos (intentos y exámenes
// adicionales, complementos y planes que se venden dentro de otra página). Todas las páginas de destino leen ?ref=
// (refDeVisita); nunca se usan las páginas por universidad del Simulador PAA, que no lo leen.
export async function catalogoCompartir(env, code = null) {
  const sitio = (env.SITE_URL || SITIO).replace(/\/$/, '');
  const ref = code && /^[A-Za-z0-9_-]{1,40}$/.test(code) ? String(code).toUpperCase() : null;
  const conRef = u => { if (!ref) return null; const x = new URL(u); x.searchParams.set('ref', ref); return x.toString(); };
  const abs = u => (!u ? null : /^https?:\/\//.test(u) ? u : `${sitio}${u.startsWith('/') ? '' : '/'}${u}`);
  const productos = (await listarProductos(env)).filter(p => !p.creador_id);
  const planes = (await env.DB.prepare('SELECT precio_centavos, contenido FROM products WHERE activo = 1').all()).results
    .filter(x => { try { const a = JSON.parse(x.contenido || '{}').acceso; return a?.app === 'brindi' && a?.tipo === 'plan'; } catch { return false; } });
  const desdeBrindi = planes.length ? Math.min(...planes.map(x => x.precio_centavos)) : null;
  const lineas = seccionesCatalogo(productos).map(g => ({
    id: g.id, linea: g.linea, titulo: g.titulo, texto: g.texto,
    productos: vistas(g.productos, desdeBrindi).map(v => {
      const url = abs(v.url);
      return { id: v.p.id, slug: v.p.slug, app: v.p.contenido?.acceso?.app || null, nombre: v.nombre, texto: v.texto || '', precio: v.precio,
        imagen: abs(v.img?.imagen), url, liga: conRef(url) };
    }),
  })).filter(g => g.productos.length);
  return { tienda: { url: `${sitio}/tienda/`, liga: conRef(`${sitio}/tienda/`) }, cuenta: `${sitio}/tienda/puntos/`, lineas };
}

// Banda del cupón de regalo en la portada (?cupon=)
// (va dentro del encabezado oscuro, arriba del título, para que el menú fijo no la tape)
const CSS_CUPON = '<style>.t-cupon{display:grid;gap:8px;margin:0 0 18px;padding:14px 16px;border-radius:18px;background:rgba(200,164,92,.16);border:1px solid rgba(226,194,124,.55);color:#F4F2F5;font-size:15px;line-height:1.45;max-width:560px;backdrop-filter:blur(6px)}.t-cupon b{color:#E6CF96}.t-cupon code{justify-self:start;font:800 15.5px/1.2 ui-monospace,SFMono-Regular,Menlo,monospace;letter-spacing:1.5px;color:#fff;border:1.5px dashed #E2C27C;border-radius:10px;padding:6px 10px;overflow-wrap:anywhere}.t-cupon a{color:#E6CF96;font-weight:700;display:inline-flex;gap:6px;align-items:center}.t-cupon a svg{width:16px;height:16px}.t-cupon.no{background:rgba(179,38,30,.22);border-color:rgba(242,194,189,.5)}</style>';
const bandaCupon = c => `<div class="t-cupon${c.valido ? '' : ' no'}" role="status" aria-label="Tu cupón">${c.valido ? `<span>${c.regalo ? '🎁 <b>Tienes un cupón de regalo</b>' : '<b>Tu código</b>'}</span><code>${esc(c.codigo)}</code>` : ''}<span>${esc(c.texto)}</span>${c.valido && c.linea ? `<a href="#${esc(c.linea)}" data-f="${esc(c.linea)}">Ver productos ${FLECHA}</a>` : ''}</div>`;

// Vitrina (rediseño nov 2026): blanca y con aire, como las portadas v4. Máximo 3 productos por fila y separación generosa;
// cada tarjeta solo con lo que decide la compra: portada, nombre, una línea, precio y «Ver detalles».
const CSS_VITRINA = `
.v-hero{background:var(--bg);color:var(--fg);margin-top:0;padding:64px 0 10px;text-align:center;min-height:0}
.v-hero::before,.v-hero::after{display:none}
.v-hero-in{display:flex;flex-direction:column;align-items:center}
.v-chip{display:inline-flex;align-items:center;gap:10px;padding:6px 8px 6px 6px;border-radius:999px;border:1px solid var(--line);background:var(--card,var(--bg));color:var(--fg);font-size:14.5px;text-decoration:none}
.v-chip b{background:var(--fg);color:var(--bg);border-radius:999px;padding:3px 10px;font-size:12.5px}.v-chip svg{width:16px;height:16px;opacity:.6}
.v-h1{font:800 clamp(36px,6vw,64px)/1.03 var(--font);letter-spacing:-.045em;max-width:900px;margin:22px auto 0;color:var(--fg)}
.v-h1 em{font-style:normal;color:#8A6A1F}
:root[data-tema=oscuro] .v-h1 em{color:#D8B56B}@media(prefers-color-scheme:dark){:root:not([data-tema=claro]) .v-h1 em{color:#D8B56B}}
.v-sub{font-size:clamp(17px,2vw,19px);line-height:1.55;color:var(--fg-2);max-width:640px;margin:18px auto 0}
.v-botones{display:flex;gap:10px;flex-wrap:wrap;justify-content:center;margin-top:28px}
.v-btn{background:var(--fg);color:var(--bg);border:0}.v-btn.sec{background:transparent;color:var(--fg);border:1.5px solid var(--line)}
.v-lineas{display:flex;gap:8px;flex-wrap:wrap;justify-content:center;margin-top:30px}
.v-lineas a{height:42px;padding:0 18px;display:inline-flex;align-items:center;gap:8px;border-radius:999px;background:var(--bg-2);color:var(--fg);font-weight:600;font-size:15px;text-decoration:none}
.v-lineas a small{color:var(--fg-2);font-weight:600}.v-lineas a:hover,.v-lineas a.dest{background:var(--fg);color:var(--bg)}.v-lineas a:hover small,.v-lineas a.dest small{color:inherit;opacity:.7}
/* Hero con confianza (nov 2026): texto a la izquierda, productos reales a la derecha; formas de pago a la vista */
.v-hero{padding:56px 0 8px}
.v-hero-in{display:grid;gap:30px;align-items:center}.v-hero-in>.v-chip,.v-hero-in>.t-cupon,.v-hero-in>.etiqueta{justify-self:center}
.v-hero-tx{display:flex;flex-direction:column;align-items:center;text-align:center}
@media(min-width:980px){.v-hero-in{grid-template-columns:1.08fr .92fr;gap:48px}.v-hero-in>.v-chip,.v-hero-in>.t-cupon,.v-hero-in>.etiqueta{grid-column:1/-1;justify-self:start}
  .v-hero-tx{align-items:flex-start;text-align:left}.v-hero-tx .v-h1{margin:0;max-width:640px;font-size:clamp(40px,4.6vw,60px)}.v-hero-tx .v-sub{margin-left:0;max-width:520px}.v-hero-tx .v-botones{justify-content:flex-start}}
.v-pagos{display:flex;flex-wrap:wrap;align-items:center;justify-content:inherit;gap:6px;margin-top:22px;font-size:13px;color:var(--fg-2)}
.v-pagos span{margin-right:4px}.v-pagos b{font-weight:650;font-size:12.5px;padding:4px 10px;border-radius:8px;border:1px solid var(--line);background:var(--card,var(--bg));color:var(--fg)}
@media(min-width:980px){.v-pagos{justify-content:flex-start}}@media(max-width:979px){.v-pagos{justify-content:center}}
.v-arte{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;width:100%;max-width:560px;justify-self:center}
.v-arte a{display:grid;gap:10px;text-decoration:none;color:var(--fg);text-align:center}
.v-arte a:nth-child(2){transform:translateY(-18px)}
.v-arte-img{display:block;aspect-ratio:3/4.2;border-radius:22px;overflow:hidden;background:#EFEFF2;box-shadow:0 18px 40px -24px rgba(0,0,0,.35);transition:transform .3s}
.v-arte a:hover .v-arte-img{transform:translateY(-4px)}.v-arte-img img{width:100%;height:100%;object-fit:cover;object-position:center 45%}
.v-arte b{font-size:14px;font-weight:650;line-height:1.25}
/* Navidad (dic 2026): noche verde con nieve, luces arriba y Vorka Wolf con su arbolito */
section.t-hero.v-hero.v-temp.v-navidad{position:relative;overflow:hidden;margin-top:-104px;padding:222px 0 170px;color:#F6F1E7;background:radial-gradient(55% 70% at 78% 62%,rgba(242,201,76,.22),transparent 62%),radial-gradient(50% 60% at 6% 8%,rgba(47,163,107,.30),transparent 66%),linear-gradient(180deg,#06140F 0%,#0A271E 58%,#0F3628 100%)}
/* Guirnalda fina de pino con micro-luces (la misma de soyimpacto.org), en lugar de los foquitos de colores */
.t-hero.v-hero.v-navidad .t-deco.guirnalda{position:absolute;left:0;top:80px;width:100%;height:clamp(90px,9.4vw,150px);z-index:0;pointer-events:none;animation:v-brillo 3.2s ease-in-out infinite alternate}
@keyframes v-brillo{to{filter:brightness(1.15)}}
.v-navidad .v-hero-in{position:relative;z-index:1}
.v-navidad .v-h1{color:#fff}.v-navidad .v-h1 em,:root[data-tema] .v-navidad .v-h1 em{color:#F7B33E}
.v-navidad .v-sub{color:rgba(246,241,231,.84)}
.v-navidad .v-chip{background:rgba(255,255,255,.08);border-color:rgba(255,255,255,.2);color:#fff;backdrop-filter:blur(8px)}.v-navidad .v-chip b{background:#D6283C;color:#fff}
.v-navidad .v-btn{background:#F7B33E;color:#1B1408}.v-navidad .v-btn.sec{background:transparent;color:#fff;border-color:rgba(255,255,255,.4)}
.v-navidad .v-pagos{color:rgba(246,241,231,.72)}.v-navidad .v-pagos b{background:rgba(255,255,255,.08);border-color:rgba(255,255,255,.18);color:#fff}
.v-navidad-arte{position:relative;margin:0 0 -30px;width:100%;max-width:640px;justify-self:center;z-index:1}
.v-navidad-arte::before{content:"";position:absolute;inset:12% 10% 6%;background:radial-gradient(closest-side,rgba(255,214,120,.38),transparent);filter:blur(24px);z-index:-1}
.v-lobo{position:relative;display:block;filter:drop-shadow(0 26px 30px rgba(0,0,0,.4));animation:v-flota 6s ease-in-out infinite}
.v-lobo .v-base{position:relative;z-index:1;display:block;width:100%;height:auto}
/* La manita va detrás del cuerpo (el puño tapa la unión) y gira desde la muñeca: saluda al cargar y cada vez que pasas el mouse */
.v-lobo .v-mano{position:absolute;left:45.3%;top:37.19%;width:11%;height:auto;z-index:0;transform-origin:38.2% 78.4%;animation:v-saluda 1.3s ease-in-out .9s 1}
.v-navidad-arte:hover .v-mano{animation:v-saluda2 1.3s ease-in-out 0s 2}
@keyframes v-saluda{0%,100%{transform:rotate(0)}18%{transform:rotate(12deg)}38%{transform:rotate(-8deg)}58%{transform:rotate(12deg)}78%{transform:rotate(-6deg)}}
@keyframes v-saluda2{0%,100%{transform:rotate(0)}18%{transform:rotate(12deg)}38%{transform:rotate(-8deg)}58%{transform:rotate(12deg)}78%{transform:rotate(-6deg)}}
@keyframes v-flota{50%{transform:translateY(-6px)}}
.v-nieve,.v-nieve::after{position:absolute;inset:0;pointer-events:none;background-repeat:repeat}
.v-nieve{z-index:0;opacity:.7;background-image:radial-gradient(2px 2px at 20px 30px,#fff 60%,transparent),radial-gradient(1.6px 1.6px at 140px 90px,#fff 60%,transparent),radial-gradient(2.2px 2.2px at 90px 170px,rgba(255,255,255,.85) 60%,transparent),radial-gradient(1.4px 1.4px at 230px 210px,#fff 60%,transparent),radial-gradient(1.8px 1.8px at 260px 50px,rgba(255,255,255,.8) 60%,transparent);background-size:290px 250px;animation:v-nieva 16s linear infinite}
.v-nieve::after{content:"";opacity:.6;background-image:radial-gradient(3px 3px at 60px 60px,#fff 55%,transparent),radial-gradient(2.6px 2.6px at 300px 200px,rgba(255,255,255,.9) 55%,transparent),radial-gradient(3.2px 3.2px at 420px 330px,#fff 55%,transparent);background-size:480px 400px;animation:v-nieva2 26s linear infinite}
@keyframes v-nieva{to{background-position:60px 250px}}@keyframes v-nieva2{to{background-position:-80px 400px}}
section.t-hero.v-hero.v-temp.v-navidad::after{content:"";display:block;position:absolute;left:0;right:0;bottom:-1px;height:clamp(150px,17vw,230px);background:linear-gradient(180deg,transparent 0%,color-mix(in srgb,var(--bg) 45%,transparent) 50%,var(--bg) 100%);z-index:0;pointer-events:none}
.v-nieve{-webkit-mask-image:linear-gradient(180deg,#000 60%,transparent);mask-image:linear-gradient(180deg,#000 60%,transparent)}
@media(max-width:979px){section.t-hero.v-hero.v-temp.v-navidad{padding:160px 0 130px}.t-hero.v-hero.v-navidad .t-deco.guirnalda{top:80px;height:66px}.v-navidad-arte{max-width:520px;margin-bottom:-36px}}
@media(prefers-reduced-motion:reduce){.v-nieve,.v-nieve::after,.v-lobo,.v-lobo .v-mano,.t-deco.guirnalda{animation:none!important}}
/* Regalo de Navidad del Vorka Wolf: globito → «¿qué te describe?» → 15 % con NAVIDAD15 (migración 0107). Sin JS no sale. */
.v-globo{position:absolute;left:-12%;top:-9%;z-index:3;display:grid;gap:2px;max-width:230px;padding:13px 16px 14px;border:0;border-radius:20px 20px 20px 6px;background:#FFFBF3;color:#1B1408;text-align:left;font:inherit;cursor:pointer;box-shadow:0 18px 40px rgba(0,0,0,.32);animation:v-globo-in .6s cubic-bezier(.2,.9,.3,1.3) 1.4s both}
.v-globo[hidden]{display:none}
.v-globo::after{content:"";position:absolute;right:28px;bottom:-9px;width:20px;height:20px;background:#FFFBF3;transform:rotate(45deg);border-radius:0 0 5px 0}
.v-globo b{font-size:16px;line-height:1.25;font-weight:700}
.v-globo span{display:inline-flex;align-items:center;gap:6px;margin-top:4px;font-size:14px;font-weight:600;color:#B3202F}
.v-globo svg,.v-premio .btn svg{width:16px;height:16px;flex:none}
.v-globo:hover span,.v-globo:focus-visible span{text-decoration:underline}
@keyframes v-globo-in{from{opacity:0;transform:translateY(10px) scale(.92)}to{opacity:1;transform:none}}
.v-regalo{width:min(440px,calc(100vw - 32px));padding:0;border:0;border-radius:24px;background:#FFFBF3;color:#1B1408;box-shadow:0 30px 80px rgba(0,0,0,.4)}
.v-regalo::backdrop{background:rgba(12,10,24,.55);backdrop-filter:blur(3px)}
.v-regalo-in{position:relative;padding:28px 26px 24px}
.v-regalo h2{margin:0 0 6px;font-size:23px;line-height:1.2;font-weight:700;letter-spacing:-.01em}
.v-regalo p{margin:0;color:#5A5146;font-size:15px;line-height:1.5}
.v-regalo-x{position:absolute;right:12px;top:12px;width:36px;height:36px;border:0;border-radius:50%;background:rgba(27,20,8,.06);color:#1B1408;font-size:20px;line-height:1;cursor:pointer}
.v-perfiles{display:grid;gap:10px;margin:18px 0 0;padding:0;list-style:none}
.v-perfiles button{display:flex;align-items:center;gap:12px;width:100%;padding:13px 14px;border:1px solid rgba(27,20,8,.12);border-radius:14px;background:#fff;color:#1B1408;font:inherit;font-size:15.5px;font-weight:600;text-align:left;cursor:pointer;transition:border-color .15s,transform .15s}
.v-perfiles button:hover,.v-perfiles button:focus-visible{border-color:#B3202F;transform:translateY(-1px)}
.v-perfiles i{flex:none;display:grid;place-items:center;width:38px;height:38px;border-radius:12px;background:#FBEFD9;font-style:normal;font-size:20px}
.v-perfiles small{display:block;font-weight:400;font-size:13px;color:#7A6F62}
.v-premio{text-align:center}
.v-premio .v-caja{display:block;width:64px;height:64px;margin:0 auto 10px;font-size:52px;line-height:64px;animation:v-abre .7s cubic-bezier(.2,.9,.3,1.4) both}
@keyframes v-abre{0%{transform:scale(.4) rotate(-12deg);opacity:0}60%{transform:scale(1.12) rotate(4deg);opacity:1}100%{transform:none}}
.v-premio .v-pct{display:block;margin:2px 0 8px;font-size:30px;font-weight:700;color:#B3202F;letter-spacing:-.01em}
.v-codigo{display:flex;align-items:center;justify-content:space-between;gap:10px;margin:16px 0 14px;padding:8px 8px 8px 16px;border:1.5px dashed #C9A35A;border-radius:14px;background:#fff}
.v-codigo code{font:700 18px/1 ui-monospace,SFMono-Regular,Menlo,monospace;letter-spacing:.06em;color:#1B1408}
.v-codigo button{padding:9px 14px;border:0;border-radius:10px;background:#1B1408;color:#fff;font:inherit;font-size:14px;font-weight:600;cursor:pointer}
.v-premio .btn{width:100%;justify-content:center;background:#F7B33E;color:#1B1408}
.v-premio .v-letra{margin-top:12px;font-size:12.5px;color:#7A6F62}
.v-otra{margin-top:8px;border:0;background:none;color:#7A6F62;font:inherit;font-size:13px;text-decoration:underline;cursor:pointer}
@media(max-width:979px){.v-globo{left:-2%;top:-12%;max-width:200px}}
@media(prefers-reduced-motion:reduce){.v-globo,.v-premio .v-caja{animation:none!important}}
@media(max-width:560px){.v-arte{gap:8px}.v-arte-img{border-radius:16px}.v-arte b{font-size:12.5px}.v-arte a:nth-child(2){transform:translateY(-10px)}}
.v-conf{padding:34px 0 0}
.v-conf-g{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px}
@media(max-width:900px){.v-conf-g{grid-template-columns:repeat(2,minmax(0,1fr))}}
.v-conf-g li{padding:18px;border-radius:20px;background:var(--card,var(--bg));border:1px solid var(--line);display:grid;gap:4px;align-content:start}
.v-conf-i{width:38px;height:38px;border-radius:12px;display:grid;place-items:center;background:color-mix(in srgb,var(--ok,#1F7A4A) 11%,transparent);color:var(--ok,#1F7A4A);margin-bottom:8px}
.v-conf-i svg{width:20px;height:20px}.v-conf-g b{font-size:15.5px;letter-spacing:-.01em}.v-conf-g p{margin:0;font-size:14px;line-height:1.45;color:var(--fg-2)}
@media(max-width:560px){.v-conf-g{gap:8px}.v-conf-g li{padding:14px}.v-conf-g p{font-size:13px}}
.v-conf-pie{margin:14px 0 0;text-align:center;font-size:14px;color:var(--fg-2)}
.v-catalogo .ts-sims{gap:14px}
@media(max-width:560px){.v-catalogo .ts-sims{gap:10px}.v-catalogo .ts-sim{padding:12px 14px}.v-catalogo .ts-sim-x small,.v-catalogo .ts-sim-f{display:none}.v-catalogo .ts-sim-img{width:64px;height:84px}.v-catalogo .ts-sim-x b{font-size:17px}.v-catalogo .ts-sim-pie{margin-top:10px;padding-top:10px}}.v-catalogo .t-cat-cab .h2{letter-spacing:-.03em}
.v-catalogo .t-grupos{gap:84px}
.v-catalogo .t-grupo-cab{margin-bottom:26px}
.v-catalogo .t-cards{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:48px 32px}
@media(max-width:980px){.v-catalogo .t-cards{grid-template-columns:repeat(2,minmax(0,1fr));gap:40px 22px}}
@media(max-width:560px){.v-catalogo .t-cards{grid-template-columns:1fr;gap:36px}}
.v-catalogo .t-card{background:none;border:0;box-shadow:none;padding:0;display:grid;gap:16px;overflow:visible}
.v-catalogo .t-card-img{border-radius:22px;overflow:hidden;background:var(--bg-2);aspect-ratio:4/3;display:block}
.v-catalogo .t-card-img img{width:100%;height:100%;object-fit:cover;transition:transform .35s var(--ease,ease)}.v-catalogo .t-card:hover .t-card-img img{transform:scale(1.025)}
.v-catalogo .t-card-ver{display:none}
.v-catalogo .t-card-t h3:has(.t-app-ico){display:flex;align-items:center;gap:10px}.t-app-ico{width:30px;height:30px;border-radius:8px;flex:none;box-shadow:0 1px 2px rgba(0,0,0,.18)}.v-catalogo .t-card-img{position:relative}.v-catalogo .t-card-img .t-card-cinta{position:absolute;inset:12px auto auto 12px;width:auto;height:auto;z-index:2;line-height:1.2;box-shadow:0 4px 12px rgba(0,0,0,.25);padding:5px 11px;border-radius:999px;background:var(--acento);color:var(--sobre-acento);font-size:12.5px;font-weight:750;letter-spacing:.01em}
section.t-hero.v-hero.v-temp{padding-top:92px}.t-hero.v-hero .t-deco.papel,.t-hero.v-hero .t-deco.luces{top:8px}
.v-catalogo .t-card-t{padding:0;display:grid;gap:6px}
.v-catalogo .t-card-t .t-cat{display:none}
.v-catalogo .t-card h3{font-size:17px;letter-spacing:-.015em;margin:0}.v-catalogo .t-card h3 a{color:var(--fg);text-decoration:none}
.v-catalogo .t-card p{font-size:15px;line-height:1.5;color:var(--fg-2);margin:0;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.v-catalogo .t-card-pie{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:6px 14px;margin-top:8px;padding:0;border:0}
.v-catalogo .t-card-pie b{font-size:16px}
.t-card-agregar{margin-top:10px;width:100%;justify-content:center}
.t-card-wa{display:inline-flex;align-items:center;gap:8px;text-decoration:none}.t-card-wa svg{color:#1FA855;flex:none}
.t-combos{margin:-6px 0 30px}.t-combos-t{margin:0 0 10px;font-weight:700;font-size:15px}
.t-combos-l{display:grid;gap:10px;grid-template-columns:repeat(auto-fill,minmax(min(100%,250px),1fr))}
.t-combo{display:grid;grid-template-columns:1fr auto;gap:2px 12px;align-items:center;text-align:left;padding:14px 16px;border-radius:16px;border:1px solid var(--line);background:var(--card,var(--bg));color:var(--fg);font:inherit;cursor:pointer;transition:border-color .2s,transform .2s}
.t-combo:hover{border-color:var(--fg);transform:translateY(-1px)}.t-combo b{font-size:15.5px}.t-combo>span{grid-column:1;font-size:14px;color:var(--fg-2)}
.t-combo em{grid-row:1/span 2;grid-column:2;font-style:normal;font-weight:700;font-size:14px;background:var(--fg);color:var(--bg);border-radius:999px;padding:8px 14px}
.t-card-mas{white-space:nowrap;display:inline-flex;align-items:center;gap:6px;font-weight:650;font-size:14.5px;color:var(--fg);text-decoration:none}.t-card-mas svg{width:15px;height:15px}
/* Catálogo compacto (por necesidad): 4 por fila en compu y, en celular, foto chica a la izquierda y el texto a la derecha */
.v-que{margin:30px 0 0;font-weight:700;font-size:15px;color:var(--fg-2)}.v-que+.v-lineas{margin-top:12px}
.v-catalogo .t-grupos{gap:64px}
.v-catalogo .t-card p{max-height:3em}
@media(min-width:1100px){.v-catalogo .t-cards{grid-template-columns:repeat(4,minmax(0,1fr));gap:40px 24px}.v-catalogo .t-card h3{font-size:16px}.v-catalogo .t-card p{font-size:14.5px}}
@media(max-width:560px){
  .v-catalogo .t-grupos{gap:48px}.v-catalogo .t-grupo-cab{margin-bottom:18px}.v-catalogo .t-grupo-cab p{font-size:15px}
  .v-catalogo .t-cards{gap:14px}
  .v-catalogo .t-card{grid-template-columns:116px minmax(0,1fr);gap:14px;align-items:start;padding-bottom:14px;border-bottom:1px solid var(--line);border-radius:0}
  .v-catalogo .t-card:last-child{border-bottom:0;padding-bottom:0}
  .v-catalogo .t-card-img{border-radius:14px}
  .v-catalogo .t-card-t{gap:4px}
  .v-catalogo .t-card h3{font-size:16px;line-height:1.25}
  .v-catalogo .t-card p{font-size:14px;line-height:1.45}
  .v-catalogo .t-card-pie{margin-top:4px;gap:4px 12px}.v-catalogo .t-card-pie b{font-size:15px}
  .v-catalogo .t-card p{max-height:2.9em}
  .v-catalogo .t-card-acc{display:none}   /* la foto y el nombre ya llevan a la ficha; ahí también se regala */
  .t-card-agregar{margin-top:6px;width:auto;justify-self:start;min-height:38px;padding:0 16px;font-size:14px}
}
`;

// Catálogo por necesidad (nov 2026): la gente no busca «líneas», busca qué resolver. Cada producto cae en la primera
// necesidad que le toca; una categoría nueva desde el panel sale como su propio grupo, como antes.
// Los ids de grupo siguen siendo los de las líneas (#examenes, #negocios…) para no romper ligas ni cupones por línea;
// cada tarjeta guarda además su línea (data-l) para que el filtro de un cupón de Educación muestre también «Conócete».
const PARA_TI = ['test-vocacional', 'que-proyecto-social', 'liderazgo', 'ruta'];
const NECESIDADES = [
  { id: 'examenes', linea: 'Exámenes', titulo: 'Para tu examen de admisión', si: v => esSimulador(v.p),
    texto: 'Simuladores con tutor para PAA, UNAM, IPN, EXANI-II, EXCOBA, ECOEMS y prepa UG. Practicas sin límite y llegas sabiendo qué esperar.' },
  { id: 'conocerte', linea: 'Conócete', titulo: 'Para conocerte y decidir', si: (v, g) => PARA_TI.includes(v.p.contenido?.acceso?.app) || g.id === 'examenes',
    texto: 'Qué carrera estudiar, qué proyecto social hacer y cómo lideras hoy: reportes completos que no vencen. Llévate dos o más y el descuento se aplica solo.' },
  { id: 'negocios', linea: 'Tu negocio', titulo: 'Para tu negocio', si: (v, g) => g.id === 'negocios',
    texto: 'Que tus clientes reserven solos, regresen y te paguen fácil. Cada app se prueba gratis; si quieres todo junto, Negocio Completo.' },
  { id: 'eventos', linea: 'Eventos', titulo: 'Para tus eventos', si: (v, g) => g.id === 'eventos',
    texto: 'Brindi: invitaciones digitales para XV años, bodas y toda celebración, y la página de tu posada o evento con registro y QR, gratis hasta 30 personas.' },
  { id: 'finanzas', linea: 'Tu dinero', titulo: 'Para tu dinero', si: (v, g) => g.id === 'finanzas',
    texto: 'Clara: tus tarjetas, fechas de pago y gastos claros, gratis con 1 tarjeta. Cuentas: lo que prestas a familiares y amigos, al día.' },
  { id: 'servicios', linea: 'Lo hacemos por ti', titulo: 'Que lo hagamos por ti', si: (v, g) => g.id === 'servicios',
    texto: 'Tu página web o tu propia app en las tiendas: la diseñamos, la publicamos y la mantenemos. Escríbenos por WhatsApp, nos cuentas de tu negocio y te decimos cómo queda.' },
];
export function porNecesidad(lineas) {
  const grupos = new Map(NECESIDADES.map(n => [n.id, { id: n.id, linea: n.linea, titulo: n.titulo, texto: n.texto, vistas: [] }]));
  for (const g of lineas) for (const v of g.vistas) {
    const n = NECESIDADES.find(x => x.si(v, g));
    if (n) { grupos.get(n.id).vistas.push({ ...v, l: g.id, ln: g.linea }); continue; }
    if (!grupos.has(g.id)) grupos.set(g.id, { id: g.id, linea: g.linea, titulo: g.titulo, texto: g.texto, vistas: [] });
    grupos.get(g.id).vistas.push({ ...v, l: g.id, ln: g.linea });
  }
  // Negocio Completo se vende como servicio, pero el dueño lo busca en «Tu negocio»: va ahí primero (y solo ahí)
  const neg = grupos.get('negocios'), serv = grupos.get('servicios'), nc = serv?.vistas.find(v => esNegocio(v.p));
  if (nc && neg.vistas.length) { serv.vistas = serv.vistas.filter(v => v !== nc); neg.vistas.unshift(nc); }
  // Vuelve es la app que más empujamos con negocios (decisión de Brandon, 3-dic-2026): va primero en «Para tu negocio», con su cinta
  const vu = neg?.vistas.find(esVuelveVista);
  if (vu) { neg.vistas = [vu, ...neg.vistas.filter(v => v !== vu)]; }
  return [...grupos.values()].filter(g => g.vistas.length);
}

export async function paginaCatalogo(env, req, url) {
  // Todo a la vez (antes en fila: cada viaje a la base desde México suma ~70 ms)
  // Llegó con ?cupon= (liga de un cupón de regalo): una banda arriba dice qué da y hasta cuándo; se aplica en la compra
  // Precio de entrada de Brindi: el plan más barato a la venta (los planes viven ocultos del catálogo)
  const [{ cookie }, productos, cupon, activos, combos] = await Promise.all([refDeVisita(env, req, url), listarProductos(env),
    url.searchParams.has('cupon') ? avisoCupon(env, url.searchParams.get('cupon')) : null,
    env.DB.prepare('SELECT slug, nombre, descripcion_corta, precio_centavos, contenido, categoria, creador_id, orden FROM products WHERE activo = 1 ORDER BY orden, precio_centavos').all(), combosNegocio(env).catch(() => [])]);
  // «Para tu examen»: cada simulador con su tarjeta (como en /tienda/simuladores/), en vez de una sola tarjeta general.
  // Llevan data-linea/data-buscar para que el filtro y el buscador del catálogo las encuentren.
  // (se importa aquí: simuladores-tienda.js importa de este archivo)
  const { tarjetasSimuladores, CSS_TARJETAS_SIM } = await import('./simuladores-tienda.js');
  const simsHtml = await tarjetasSimuladores(env, x => ` data-linea="examenes" data-l="examenes" data-buscar="${esc(sinAcentos(`${x[1]} ${x[2]} ${x[3]} examen admision simulador`))}"`).catch(() => '');
  // «Agregar al carrito» en la tarjeta: pago único con precio fijo (no «Desde») y los planes mensuales de las apps
  const agregable = v => !/^simulador/.test(grupoCarrito(v.p)) && ((enCarrito(v.p) && !/desde/i.test(String(v.precio))) || (enSuscripcion(v.p) && v.p.contenido.suscripcion.intervalo === 'month'));
  // Tarjetas «Desde» (Brindi, Cupo, simuladores): el botón abre «Elige tu plan» en el carrito lateral con cada opción y su precio
  const testimonios = todosLosTestimonios();
  const todosActivos = activos.results.map(r => { let c; try { c = JSON.parse(r.contenido || '{}'); } catch { c = {}; } return { ...r, contenido: c }; });
  const opcionesDe = v => {
    if (agregable(v)) return null;
    const ops = v.url === HUB_SIMULADORES ? todosActivos.filter(p => /^simulador-/.test(p.contenido.acceso?.app || '') && p.contenido.acceso?.tipo === 'paquete' && enCarrito(p))
      : /desde/i.test(String(v.precio)) && enCarrito(v.p) ? todosActivos.filter(p => p.contenido.acceso?.app === grupoCarrito(v.p) && enCarrito(p)).sort((a, b) => a.precio_centavos - b.precio_centavos) : [];
    return ops.length ? ops.map(p => ({ s: p.slug, a: grupoCarrito(p), n: nombreCorto(p), p: p.precio_centavos, d: String(p.descripcion_corta || '').slice(0, 110) })) : null;
  };
  const attrElige = v => { const o = opcionesDe(v); return o ? ` data-carrito-elige='${JSON.stringify(o).replace(/'/g, '&#39;').replace(/</g, '\\u003c')}' data-carrito-nombre="${esc(v.nombre)}"` : ''; };
  // Combos de «Para tu negocio»: un toque agrega las apps y el carrito cobra el precio del paquete
  const bloqueCombos = combos.length ? `<div class="t-combos"><p class="t-combos-t">Junta apps y pagas menos cada mes</p><div class="t-combos-l">${combos.map(c => `<button type="button" class="t-combo" data-carrito-combo='${JSON.stringify(c.items).replace(/'/g, '&#39;')}' data-carrito-nombre="${esc(c.nombre)}"><b>${esc(c.nombre)}</b><span><span class="num">${esc(precio({ precio_centavos: c.precio }).replace(' MXN', ''))}</span> al mes · ahorras ${esc(precio({ precio_centavos: c.ahorro }).replace(' MXN', ''))}</span><em>Agregar</em></button>`).join('')}</div></div>` : '';
  const planesBrindi = activos.results
    .filter(x => { try { const a = JSON.parse(x.contenido || '{}').acceso; return a?.app === 'brindi' && a?.tipo === 'plan'; } catch { return false; } });
  const desdeBrindi = planesBrindi.length ? Math.min(...planesBrindi.map(x => x.precio_centavos)) : null;
  const lineas = seccionesCatalogo(productos).map(g => ({ ...g, vistas: vistas(g.productos, desdeBrindi) }));
  const secciones = porNecesidad(lineas);
  const todas = secciones.flatMap(g => g.vistas);
  const ncVista = todas.find(v => esNegocio(v.p));

  // Portada de la tienda: menos es más. Arriba la promesa y una vitrina con las líneas; abajo una sola cuadrícula de
  // productos agrupados por línea, cada una con su título, y filtros por línea (sin JavaScript se ven todos).
  const desde = g => { const b = g.vistas.find(v => esBrindi(v.p)); if (g.vistas.some(v => esCupo(v.p))) return 'Gratis para empezar'; return `Desde ${b ? b.precio.replace('Desde ', '') : precio({ precio_centavos: Math.min(...g.vistas.map(v => v.p.precio_centavos)) })}`; };
  // Tarjeta de producto: la portada completa (4:3, sin recortar) sobre fondo neutro, nombre, precio y un solo botón
  const tarjeta = (v, g, primera) => `
    <article class="t-card" data-linea="${esc(g.id)}" data-l="${esc(v.l)}" data-buscar="${esc(sinAcentos(`${v.nombre} ${v.texto || ''} ${g.linea} ${g.titulo} ${v.ln || ''}`))}">
      <a class="t-card-img" href="${esc(v.url)}" tabindex="-1" aria-hidden="true">${portada(v.img)}<span class="t-card-ver">Ver detalles</span>${esVuelveVista(v) ? '<span class="t-card-cinta">Recomendado</span>' : ''}</a>
      <div class="t-card-t">
        <span class="t-cat">${esc(g.linea)}</span>
        <h3>${iconoApp(v.p?.contenido?.acceso?.app) ? `<img class="t-app-ico" src="${iconoApp(v.p.contenido.acceso.app)}" alt="" width="30" height="30" loading="lazy">` : ''}<a href="${esc(v.url)}">${esc(v.nombre)}</a></h3>
        <p>${esc(v.texto)}</p>
        <div class="t-card-pie"><b class="num">${(g.id === 'servicios' || esNegocio(v.p)) && !/desde/i.test(String(v.precio)) ? `Desde ${v.precio}` : v.precio}</b></div>
        ${g.id === 'servicios' || esNegocio(v.p) ? `<a class="btn blanco chico t-card-agregar t-card-wa" href="${esc(waServicio(v.nombre))}" target="_blank" rel="noopener">${ICO_WA}Escríbenos por WhatsApp</a>` : `${!agregable(v) && opcionesDe(v) ? `<button type="button" class="btn blanco chico t-card-agregar"${attrElige(v)}>Agregar al carrito</button>` : ''}
        ${agregable(v) ? `<button type="button" class="btn blanco chico t-card-agregar" data-carrito-slug="${esc(v.p.slug)}" data-carrito-app="${esc(grupoCarrito(v.p))}" data-carrito-nombre="${esc(v.nombre)}"${enSuscripcion(v.p) ? ' data-carrito-m' : ''}>Agregar al carrito</button>` : ''}`}
      </div>
    </article>`;
  // Temporada: su línea va primero (chips y producto destacado) y su aviso reemplaza la pastilla de "Nuevo"
  const temporada = temporadaActual(), navidad = temporada?.id === 'navidad', lineaT = temporada?.destacar && secciones.find(g => g.id === temporada.destacar);
  if (lineaT) secciones.sort((a, b) => (b === lineaT) - (a === lineaT));
  const destacado = (lineaT || secciones[0]) && { ...(lineaT || secciones[0]).vistas[0], linea: (lineaT || secciones[0]).linea };
  // Lo nuevo de la tienda (solo si está a la venta): la pastilla de arriba de la portada
  const negocios = secciones.find(g => g.id === 'negocios')?.vistas || [];
  const agendaV = negocios.find(v => esAgenda(v.p)), vuelveV = negocios.find(v => v.p.contenido?.acceso?.app === 'vuelve');
  const nuevo = ncVista ? { url: ncVista.url, chip: 'Negocio Completo: página, agenda y lealtad por $749 al mes' } : agendaV ? { url: agendaV.url, chip: 'Agenda: citas en línea para tu negocio' } : vuelveV ? { url: vuelveV.url, chip: 'Vuelve: tarjetas de lealtad para tu negocio' } : null;
  const ld = [{ '@context': 'https://schema.org', '@type': 'ItemList', itemListElement: todas.map((v, i) => ({ '@type': 'ListItem', position: i + 1, url: `${SITIO}${v.url}`, name: v.nombre })) },
    { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: FAQ_TIENDA.map(f => ({ '@type': 'Question', name: f.p, acceptedAnswer: { '@type': 'Answer', text: f.r.replace(/<[^>]+>/g, '') } })) }];
  return pagina({
    titulo: 'Tienda Vorka · Simuladores de examen, invitaciones y apps', ruta: '/tienda/', navActual: 'inicio', imagen: 'https://vorka.mx/assets/tienda/og/catalogo.jpg',
    descripcion: 'Simuladores de examen (PAA, UNAM, IPN, EXANI-II, EXCOBA, ECOEMS), invitaciones digitales con QR, eventos y apps para tu negocio. Entrega inmediata; paga con tarjeta u OXXO.',
    head: `<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>${cupon ? CSS_CUPON : ''}<style>${CSS_VITRINA}${CSS_TARJETAS_SIM}</style>`,
    headers: cookie ? { 'set-cookie': cookie } : {},
    script: navidad ? SCRIPT_CATALOGO + SCRIPT_REGALO : SCRIPT_CATALOGO, whatsapp: true,
    cuerpo: `
<section class="t-hero v-hero${temporada ? ' v-temp' : ''}${navidad ? ' v-navidad' : ''}">
  ${navidad ? '<img class="t-deco guirnalda" src="/assets/tienda/v3/navidad-guirnalda.webp" alt="" aria-hidden="true" width="1800" height="445" decoding="async"><div class="v-nieve" aria-hidden="true"></div>' : decoracion(temporada)}
  <div class="marco v-hero-in">
    ${cupon ? bandaCupon(cupon) : ''}
    ${temporada ? `<a class="v-chip temporada" href="${lineaT ? esc(lineaT.vistas.length === 1 ? lineaT.vistas[0].url : `#${lineaT.id}`) : '#productos'}"${lineaT && lineaT.vistas.length > 1 ? ` data-f="${esc(lineaT.id)}"` : ''}><b>${esc(temporada.nombre)}</b><span>${esc(temporada.aviso)}</span>${FLECHA}</a>`
      : nuevo ? `<a class="v-chip" href="${esc(nuevo.url)}"><b>Nuevo</b><span>${esc(nuevo.chip)}</span>${FLECHA}</a>` : '<span class="etiqueta">Tienda Vorka México</span>'}
    <div class="v-hero-tx">
      <h1 class="v-h1">Herramientas digitales para estudiar, celebrar y <em>hacer crecer tu negocio.</em></h1>
      <p class="v-sub">Simuladores de examen, invitaciones y apps para tu negocio, hechos en México. Pagas seguro y te llega al instante a tu correo.</p>
      <div class="v-botones"><a class="btn v-btn" href="#productos">Ver el catálogo ${FLECHA}</a><a class="btn v-btn sec" href="${WHATSAPP}" target="_blank" rel="noopener">Pregúntanos por WhatsApp</a></div>
      <div class="v-pagos" aria-label="Formas de pago"><span>Paga con</span><b>Visa</b><b>Mastercard</b><b>American Express</b><b>Apple Pay</b><b>OXXO</b></div>
    </div>
    ${navidad ? `<figure class="v-navidad-arte"><span class="v-lobo"><img class="v-mano" src="/assets/tienda/v3/navidad-vorka-wolf-mano.webp" alt="" width="110" height="111" decoding="async"><img class="v-base" src="/assets/tienda/v3/navidad-vorka-wolf-base.webp" alt="Vorka Wolf con gorro de Santa saluda junto a un árbol de Navidad con regalos" width="1000" height="777" fetchpriority="high" decoding="async"></span>${REGALO_NAVIDAD}</figure>` : `<div class="v-arte">${[['examenes', 'simulador-paa', 'Simuladores de examen'], ['eventos', 'brindi', 'Invitaciones digitales'], ['negocios', 'vuelve', 'Apps para tu negocio']]
      .filter(([id]) => secciones.some(g => g.id === id)).map(([id, img, t]) => `<a href="#${id}" data-f="${id}"><span class="v-arte-img"><img src="/assets/tienda/v3/${img}-objeto.webp" alt="" width="672" height="1200" decoding="async"></span><b>${t}</b></a>`).join('')}</div>`}
  </div>
</section>
<section class="t-sec v-conf" aria-label="Compra con confianza"><div class="marco">
  <ul class="v-conf-g">
    <li><span class="v-conf-i">${CANDADO_PAGO}</span><b>Pago protegido</b><p>Lo procesa Stripe. Nunca vemos los datos de tu tarjeta.</p></li>
    <li><span class="v-conf-i">${ICONOS.rayo}</span><b>Entrega inmediata</b><p>Tu acceso o tu archivo llega a tu correo en cuanto pagas.</p></li>
    <li><span class="v-conf-i">${ICONOS.tarjeta}</span><b>Tarjeta u OXXO</b><p>Crédito, débito, Apple Pay o efectivo en cualquier OXXO.</p></li>
    <li><span class="v-conf-i">${ICONOS.chat}</span><b>Personas reales</b><p>Te contesta alguien del equipo por WhatsApp o correo.</p></li>
  </ul>
  <p class="v-conf-pie">¿Necesitas factura? Te la hacemos. Las apps se prueban gratis y las cancelas cuando quieras.</p>
  ${franjaTestimonios(testimonios.filter(t => t.estrellas === 5))}
</div></section>
<section class="t-sec t-catalogo v-catalogo" id="productos"><div class="marco">
  <div class="t-cat-cab"><h2 class="h2">¿Qué necesitas?</h2>
    <label class="t-buscar" hidden><span class="vh">Buscar en la tienda</span>${ICONOS.buscar}<input type="search" id="buscar" placeholder="Buscar: simulador, boda, evento…" autocomplete="off" enterkeyhint="search"></label>
    ${secciones.length > 1 ? `<div class="t-filtros" role="group" aria-label="Filtrar por necesidad"><a href="#productos" data-f="" aria-current="true">Todo</a>${secciones.map(g => `<a href="#${esc(g.id)}" data-f="${esc(g.id)}">${esc(g.linea)}</a>`).join('')}</div>` : ''}</div>
  ${secciones.length ? `<div class="t-grupos">${secciones.map(g => `
  <section class="t-grupo" data-linea="${esc(g.id)}" id="${esc(g.id)}" aria-labelledby="g-${esc(g.id)}">
    <div class="t-grupo-cab"><div><h3 class="t-grupo-h" id="g-${esc(g.id)}">${esc(g.titulo)}</h3>${g.texto ? `<p>${esc(g.texto)}</p>` : ''}</div></div>
    ${g.id === 'negocios' ? bloqueCombos : ''}
    ${g.id === 'examenes' && simsHtml ? `<div class="ts-sims">${simsHtml}</div>` : `<div class="t-cards">${g.vistas.map((v, i) => tarjeta(v, g, i === 0)).join('')}</div>`}
  </section>`).join('')}</div>
  <p class="t-sin" id="sin-resultados" hidden role="status">No encontramos nada con esa búsqueda. Prueba con otra palabra o <a href="${WHATSAPP}" target="_blank" rel="noopener">pregúntanos por WhatsApp</a>.</p>`
    : `<p class="t-vacio">Muy pronto tendremos productos aquí. Mientras tanto, escríbenos a <a href="mailto:hola@vorka.mx">hola@vorka.mx</a>.</p>`}
  <a class="t-puntos-banda" href="/tienda/puntos/"><span><b>Recomienda y gana.</b> Del 10% al 30% de cada compra con tu liga en puntos, canjeables en toda la tienda (1 punto = $1). Y quien compra con tu liga tiene ${PCT_REFERIDO} % de descuento en su primer pago.</span><span class="btn acento chico">Crear mi cuenta de puntos ${FLECHA}</span></a>
</div></section>
${seccionFaq({ items: faqHtml(FAQ_TIENDA), pie: env.MARKETPLACE === '1' ? '<p class="t-nota">¿Creas recursos? <a href="/creadores">Vende en la tienda</a>.</p>' : '' })}`,
  });
}

// Filtros del catálogo: muestran solo una línea sin recargar (sin JavaScript, los enlaces bajan a esa línea)
// y el buscador (sin JavaScript no aparece): filtra por nombre, descripción y línea, sin importar acentos
// ---------- Regalo de Navidad del Vorka Wolf (portada en temporada navidad; código NAVIDAD15, migración 0107) ----------
// El globito abre una ventana: «¿qué te describe mejor?» → regalo con un texto para su perfil y el botón que lleva a su
// sección del catálogo. Al abrirlo el código queda guardado (vorka_cupon, igual que ?cupon=) y se aplica solo al pagar.
export const CODIGO_NAVIDAD = 'NAVIDAD15';
export const PERFILES_REGALO = [
  { id: 'estudiante', ico: '📚', t: 'Voy a presentar un examen', d: 'PAA, UNAM, IPN, EXANI, prepa…', f: 'examenes', cta: 'Ver simuladores',
    regalo: 'En tu simulador, para que llegues al examen sabiendo exactamente cómo te van a preguntar.' },
  { id: 'negocio', ico: '🚀', t: 'Tengo un negocio o emprendo', d: 'Tienda, estética, fonda, consultorio…', f: 'negocios', cta: 'Ver apps para tu negocio',
    regalo: 'En tu primer pago de Vuelve y las apps para tu negocio, para que en enero tus clientes regresen más.' },
  { id: 'celebro', ico: '🥂', t: 'Voy a celebrar algo', d: 'Posada, XV años, boda, cumpleaños…', f: 'eventos', cta: 'Ver invitaciones',
    regalo: 'En tu invitación digital con QR, lista hoy mismo para mandarla por WhatsApp.' },
  { id: 'familia', ico: '🍎', t: 'Soy mamá, papá o maestro', d: 'Quiero que mis hijos o alumnos pasen', f: 'examenes', cta: 'Ver simuladores',
    regalo: 'En el simulador de tus hijos o alumnos, para que practiquen con el examen tal como viene.' }];
const REGALO_NAVIDAD = `<button type="button" class="v-globo" id="v-globo" hidden aria-haspopup="dialog"><b>¡Te traje un regalo de Navidad!</b><span>Ábrelo ${FLECHA}</span></button>
<dialog class="v-regalo" id="v-regalo" aria-labelledby="v-regalo-t"><div class="v-regalo-in">
  <button type="button" class="v-regalo-x" data-cerrar aria-label="Cerrar">×</button>
  <div id="v-paso1"><h2 id="v-regalo-t">Antes de abrirlo, ¿qué te describe mejor?</h2><p>Así te doy el regalo que de verdad te sirve.</p>
    <ul class="v-perfiles">${PERFILES_REGALO.map(x => `<li><button type="button" data-perfil="${x.id}"><i aria-hidden="true">${x.ico}</i><span>${esc(x.t)}<small>${esc(x.d)}</small></span></button></li>`).join('')}</ul></div>
  <div id="v-paso2" class="v-premio" hidden><span class="v-caja" aria-hidden="true">🎁</span><h2>Tu regalo de Navidad</h2><span class="v-pct">15 % de descuento</span><p id="v-regalo-txt"></p>
    <div class="v-codigo"><code>${CODIGO_NAVIDAD}</code><button type="button" id="v-copiar">Copiar</button></div>
    <a class="btn v-btn" id="v-usar" href="#productos" data-f="">Usar mi regalo ${FLECHA}</a>
    <p class="v-letra">Ya quedó guardado y se aplica al pagar. Válido hasta el 25 de diciembre; no se junta con otros códigos.</p>
    <button type="button" class="v-otra" id="v-otra">Cambiar mi respuesta</button></div>
</div></dialog>`;
const SCRIPT_REGALO = `(function(){
  var g=document.getElementById('v-globo'), d=document.getElementById('v-regalo'); if(!g||!d||!d.showModal) return;
  var P=${JSON.stringify(Object.fromEntries(PERFILES_REGALO.map(x => [x.id, { f: x.f, cta: x.cta, regalo: x.regalo }]))).replace(/</g, '\\u003c')}, K='vorka_regalo_navidad', C='${CODIGO_NAVIDAD}';
  var p1=document.getElementById('v-paso1'), p2=document.getElementById('v-paso2'), txt=document.getElementById('v-regalo-txt'), usar=document.getElementById('v-usar'), cop=document.getElementById('v-copiar');
  var mano=document.querySelector('.v-lobo .v-mano');
  function premio(id){ var x=P[id]; if(!x) return; txt.textContent=x.regalo; usar.dataset.f=x.f; usar.href='#'+x.f; usar.firstChild.nodeValue=x.cta+' ';
    p1.hidden=true; p2.hidden=false;
    try{ localStorage.setItem(K,id); localStorage.setItem('vorka_cupon',JSON.stringify({c:C,t:Date.now()})); }catch(e){} }
  function paso1(){ p2.hidden=true; p1.hidden=false; }
  g.hidden=false;
  g.addEventListener('click',function(){ var y=null; try{ y=localStorage.getItem(K); }catch(e){} if(y&&P[y]) premio(y); else paso1(); d.showModal();
    if(mano){ mano.style.animation='none'; void mano.offsetWidth; mano.style.animation='v-saluda2 1.3s ease-in-out 0s 1'; } });
  d.addEventListener('click',function(e){ if(e.target===d||e.target.closest('[data-cerrar]')) d.close(); var b=e.target.closest('[data-perfil]'); if(b) premio(b.dataset.perfil); });
  usar.addEventListener('click',function(){ d.close(); });
  document.getElementById('v-otra').addEventListener('click',paso1);
  cop.addEventListener('click',function(){ var ok=function(){ cop.textContent='¡Copiado!'; setTimeout(function(){ cop.textContent='Copiar'; },1800); };
    if(navigator.clipboard) navigator.clipboard.writeText(C).then(ok,function(){}); });
})();`;

const SCRIPT_CATALOGO = `(function(){
  var fs=[].slice.call(document.querySelectorAll('.t-filtros [data-f]')), cards=[].slice.call(document.querySelectorAll('.t-cards .t-card, .ts-sims .ts-sim'));
  var caja=document.querySelector('.t-buscar'), q=document.getElementById('buscar'), sin=document.getElementById('sin-resultados'), linea='';
  var norm=function(t){ return String(t||'').normalize('NFD').replace(/[\\u0300-\\u036f]/g,'').toLowerCase().trim(); };
  function pinta(){ var t=norm(q&&q.value), n=0; cards.forEach(function(c){ var ver=(!linea||c.dataset.linea===linea||c.dataset.l===linea)&&(!t||t.split(/\\s+/).every(function(p){ return c.dataset.buscar.indexOf(p)>-1; })); c.hidden=!ver; if(ver) n++; }); [].forEach.call(document.querySelectorAll('.t-grupo'),function(g){ g.hidden=!g.querySelector('.t-card:not([hidden]),.ts-sim:not([hidden])'); }); if(sin) sin.hidden=n>0; }
  function filtra(k){ linea=k; fs.forEach(function(a){ if(a.dataset.f===k) a.setAttribute('aria-current','true'); else a.removeAttribute('aria-current'); }); pinta(); }
  document.addEventListener('click',function(e){ var a=e.target.closest('[data-f]'); if(!a||!fs.length) return; e.preventDefault(); filtra(a.dataset.f); document.getElementById('productos').scrollIntoView({behavior:'smooth'}); history.replaceState(null,'',a.dataset.f?'#'+a.dataset.f:'#productos'); });
  if(caja&&q){ caja.hidden=false; q.addEventListener('input',pinta); }
  // la lupa del menú lleva aquí y abre el buscador
  function enfocar(){ if(location.hash==='#buscar'&&q){ document.getElementById('productos').scrollIntoView(); q.focus(); } }
  window.addEventListener('hashchange',enfocar);
  var h=location.hash.slice(1); if(h&&(fs.some(function(a){ return a.dataset.f===h; })||cards.some(function(c){ return c.dataset.l===h; }))) filtra(h); else enfocar();
})();`;

// Formulario de compra: funciona sin JavaScript (POST normal → 303 a Stripe) y con JavaScript (fetch + errores en línea)
// Formulario de compra. Los productos con contenido.regalable muestran "Para mí / Para regalar":
// al regalar se eligen cuántos (una liga de un solo uso por unidad), para quién y un mensaje.
// Sin JavaScript también funciona (el bloque de regalo se muestra con :has() y el servidor valida).
export const formCompra = (p, { error = '', ref = '', regalo = false, mensajeEjemplo = '¡Mucho éxito en tu examen!' } = {}) => {
  const regalable = !!p.contenido?.regalable;
  return `
<form class="t-form t-compra${regalable ? ' t-regalable' : ''}" id="form-compra" method="post" action="/api/checkout" novalidate data-unidad="${p.precio_centavos}"${enCarrito(p) ? ` data-carrito="${esc(grupoCarrito(p))}" data-carrito-nombre="${esc(nombreCorto(p))}"` : ''}>
  <input type="hidden" name="slug" value="${esc(p.slug)}">
  ${ref ? `<input type="hidden" name="ref" value="${esc(ref)}">` : ''}
  ${regalable ? `<div class="t-modo" role="radiogroup" aria-label="¿Para quién es?">
    <label><input type="radio" name="para_quien" value="yo"${regalo ? '' : ' checked'}><span>Para mí</span></label>
    <label><input type="radio" name="para_quien" value="regalo"${regalo ? ' checked' : ''}><span>🎁 Para regalar</span></label>
  </div>
  <input type="checkbox" name="regalo" value="on" id="es-regalo" hidden${regalo ? ' checked' : ''}>` : ''}
  <div class="t-precio"><b class="num" id="precio-total">${precio(p)}</b><span id="precio-nota" data-vig="${vigenciaDe(p)}"${String(p.contenido?.acceso?.app || "").match(/^(test-vocacional|que-proyecto-social)$/) ? ' data-regalo="cada una da un reporte completo que no vence"' : ''}>${esc(['cupo', 'brindi', 'test-vocacional', 'que-proyecto-social'].includes(p.contenido?.acceso?.app) && p.contenido.acceso.detalle ? p.contenido.acceso.detalle : `Pago único · ${esAcceso(p) ? `acceso inmediato por ${vigenciaDe(p)}` : 'descarga inmediata'}`)}</span></div>
  ${regalable ? `<fieldset class="t-regalo-campos" id="regalo-campos">
    <legend class="sr">Datos del regalo</legend>
    <div class="t-cant"><span><b>¿Cuántos regalas?</b><small>Una liga por persona; cada una funciona una sola vez.</small></span>
      <div class="t-cant-c"><button type="button" data-cant="-1" aria-label="Uno menos">−</button><input id="cantidad" name="cantidad" type="number" inputmode="numeric" min="1" max="10" value="1" aria-label="Cantidad de regalos"><button type="button" data-cant="1" aria-label="Uno más">+</button></div></div>
    <div class="t-campo"><label for="regalo_para">¿Para quién es? <small>(opcional)</small></label><input id="regalo_para" name="regalo_para" type="text" maxlength="80" placeholder="Ej. Sofía"></div>
    <div class="t-campo"><label for="regalo_mensaje">Mensaje en la tarjeta <small>(opcional)</small></label><textarea id="regalo_mensaje" name="regalo_mensaje" maxlength="280" rows="3" placeholder="${esc(mensajeEjemplo)}"></textarea></div>
  </fieldset>` : ''}
  <div class="t-campo"><label for="nombre">Tu nombre</label><input id="nombre" name="nombre" type="text" autocomplete="name" required minlength="2" maxlength="120"></div>
  <div class="t-campo"><label for="email">Correo electrónico</label><input id="email" name="email" type="email" autocomplete="email" inputmode="email" required maxlength="254"><small class="t-ayuda" id="ayuda-email">${esAcceso(p) ? 'Aquí te llega tu acceso. Úsalo también para entrar después.' : 'Aquí te llegan tus archivos.'}</small>${regalable ? '<small class="t-ayuda t-ayuda-regalo">Aquí te llegan las ligas de regalo para que las compartas.</small>' : ''}</div>
  <label class="t-casilla"><input type="checkbox" name="terminos" value="on" required><span>Acepto los <a href="/legal/terminos/" target="_blank">términos y condiciones</a> y el <a href="/privacidad/" target="_blank">aviso de privacidad</a>.</span></label>
  <p class="t-error" id="error-compra" role="alert"${error ? '' : ' hidden'}>${esc(error)}</p>
  <button class="btn acento" type="submit" id="btn-compra"><span class="t-btn-yo">Comprar ahora</span>${regalable ? '<span class="t-btn-regalo">Comprar regalo</span>' : ''} ${FLECHA}</button>
  <p class="t-pago">${CANDADO_PAGO}<span><b>Pago 100% protegido</b> · Tarjeta u OXXO con Stripe</span></p>
</form>`;
};

const SCRIPT_PESTANAS = `(function(){ var ts=[].slice.call(document.querySelectorAll('.t-tabs [role=tab]')); if(!ts.length) return;
  var ps=ts.map(function(t){ return document.getElementById(t.getAttribute('aria-controls')); }); document.documentElement.classList.add('con-pestanas');
  function ve(i,foco){ ts.forEach(function(t,k){ t.setAttribute('aria-selected',k===i?'true':'false'); t.tabIndex=k===i?0:-1; ps[k].hidden=k!==i; }); if(foco) ts[i].focus(); }
  ts.forEach(function(t,i){ t.addEventListener('click',function(){ ve(i); }); t.addEventListener('keydown',function(e){ var k=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0; if(k){ e.preventDefault(); ve((i+k+ts.length)%ts.length,true); } }); });
  ve(0);
})();`;
export const SCRIPT_COMPRA = `(function(){
  var f=document.getElementById('form-compra'); if(!f||!window.fetch) return;
  // Para mí / Para regalar: cantidad, precio total y textos
  var cant=document.getElementById('cantidad'), nota=document.getElementById('precio-nota'), total=document.getElementById('precio-total'), regalo=document.getElementById('es-regalo'), unidad=+f.dataset.unidad;
  function pinta(){ var esR=regalo&&regalo.checked, n=cant?Math.min(10,Math.max(1,parseInt(cant.value,10)||1)):1; if(cant) cant.value=n; if(total) total.textContent=VD.pesos(VD.hoy(unidad*(esR?n:1))); if(nota){ if(!nota.dataset.base) nota.dataset.base=nota.textContent; nota.textContent=esR?(n>1?n+' ligas de regalo':'1 liga de regalo')+' · '+(nota.dataset.regalo||('cada una da '+(nota.dataset.vig||'un año')+' de acceso')):nota.dataset.base; } f.classList.toggle('es-regalo',!!esR); }
  f.querySelectorAll('input[name=para_quien]').forEach(function(r){ r.addEventListener('change',function(){ if(regalo) regalo.checked=(r.value==='regalo'&&r.checked); pinta(); }); });
  f.querySelectorAll('[data-cant]').forEach(function(b){ b.addEventListener('click',function(){ cant.value=(parseInt(cant.value,10)||1)+(+b.dataset.cant); pinta(); }); });
  if(cant) cant.addEventListener('input',pinta);
  document.addEventListener('vorka:descuento',pinta); pinta();
  var err=document.getElementById('error-compra'), btn=document.getElementById('btn-compra'), txt=btn.innerHTML;
  function mostrar(m){ err.textContent=m; err.hidden=false; btn.disabled=false; btn.innerHTML=txt; }
  f.addEventListener('submit',function(e){
    e.preventDefault();
    var d={}; new FormData(f).forEach(function(v,k){d[k]=v;}); d.terminos=!!f.terminos.checked; delete d.para_quien;
    if(regalo&&regalo.checked){ d.regalo=true; d.cantidad=+cant.value||1; } else { delete d.regalo; delete d.cantidad; delete d.regalo_para; delete d.regalo_mensaje; }
    if(!d.nombre||d.nombre.trim().length<2){ f.nombre.focus(); return mostrar('Escribe tu nombre.'); }
    if(!f.email.checkValidity()||!d.email){ f.email.focus(); return mostrar('Escribe un correo válido.'); }
    if(!d.terminos){ return mostrar('Debes aceptar los términos y el aviso de privacidad.'); }
    err.hidden=true; btn.disabled=true; btn.textContent='Abriendo el pago…';
    fetch('/api/checkout',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(d)})
      .then(function(r){return r.json().then(function(j){return {ok:r.ok,j:j};});})
      .then(function(x){ if(x.ok&&x.j.url){ location.href=x.j.url; } else mostrar(x.j.error||'No pudimos abrir el pago. Intenta de nuevo.'); })
      .catch(function(){ mostrar('Sin conexión. Revisa tu internet e intenta de nuevo.'); });
  });
  // La barra fija la maneja barra-compra.js (pagina() la agrega cuando hay class="t-barra")
})();`;

// Pestañas de la ficha (Descripción · Detalles · Preguntas): solo las que tienen contenido. Sin JavaScript se ven todas, una tras otra.
const pestanas = l => { const v = l.filter(([, , h]) => h); if (!v.length) return '';
  return `<section class="t-sec t-ficha"><div class="marco"><div class="t-tabs" role="tablist" aria-label="Información del producto">${v.map(([id, t], i) =>
    `<button type="button" role="tab" id="tab-${id}" aria-controls="panel-${id}" aria-selected="${i === 0}"${i ? ' tabindex="-1"' : ''}>${esc(t)}</button>`).join('')}</div>
  ${v.map(([id, t, h], i) => `<div class="t-panel" role="tabpanel" id="panel-${id}" aria-labelledby="tab-${id}" data-i="${i}">${h}</div>`).join('')}</div></section>`; };
const lista = items => `<ul class="t-lista">${items.map(t => `<li>${CHECK}<span>${typeof t === 'string' ? esc(t) : `<b>${esc(t.titulo)}</b>${t.texto ? ` ${esc(t.texto)}` : ''}`}</span></li>`).join('')}</ul>`;

// Kits de idea de negocio (activo = 0 desde oct 2026): Search Console marcaba 404 en /tienda/idea-en-orden/. Si se
// reactivan, su página vuelve sola (esto solo aplica cuando el producto no está activo).
export const RETIRADOS = {
  'idea-en-orden': '/learn/negocio/',
  'idea-negocio-kit-para-validar-tu-idea-y-hacer-tus-numeros': '/learn/negocio/',
};
export async function paginaProducto(env, req, url, slug) {
  const p = await productoPorSlug(env, slug);
  if (!p) {
    // Le cambiaron el enlace: redirigir para siempre al nuevo (conserva ?ref= y demás)
    const nuevo = await productoPorSlugAnterior(env, slug);
    if (nuevo) return new Response(null, { status: 301, headers: { location: `/tienda/${nuevo.slug}/${url.search}`, 'cache-control': 'public, max-age=3600' } });
    // Productos dados de baja que Google aún tiene indexados: a la página viva más parecida (no a un 404)
    if (RETIRADOS[slug]) return new Response(null, { status: 301, headers: { location: RETIRADOS[slug], 'cache-control': 'public, max-age=3600' } });
  }
  // Cupo: todos sus niveles y paquetes se venden en su página única, con el plan ya elegido
  // Vuelve: sus planes y sucursales se contratan en su página única
  if (p?.contenido?.acceso?.app === 'vuelve') {
    const q = new URLSearchParams(url.search); q.set('plan', p.slug);
    return new Response(null, { status: 301, headers: { location: `/tienda/vuelve/?${q}#comprar`, 'cache-control': 'public, max-age=3600' } });
  }
  // Vorka Learn · Cursos: los niveles se compran dentro de la app del curso, no en la tienda
  if (p?.contenido?.acceso?.app === 'cursos') return new Response(null, { status: 301, headers: { location: `${p.contenido.acceso.ruta || '/learn/cursos/'}#niveles`, 'cache-control': 'public, max-age=3600' } });
  // Negocio Completo (se guarda como paquete Agenda + Vuelve) tiene su propia página
  if (p?.contenido?.acceso?.pagina) return new Response(null, { status: 301, headers: { location: p.contenido.acceso.ruta || '/tienda/', 'cache-control': 'public, max-age=3600' } });
  // Brillo y su paquete con Vuelve: planes y sucursales en su página única
  if (['brillo', 'brillo-paquete'].includes(p?.contenido?.acceso?.app)) {
    const q = new URLSearchParams(url.search); q.set('plan', p.slug);
    return new Response(null, { status: 301, headers: { location: `/tienda/brillo/?${q}#comprar`, 'cache-control': 'public, max-age=3600' } });
  }
  // Academias + Vuelve y Mostrador + Vuelve: su página
  if (['academias-vuelve', 'academias-chica', 'mostrador-vuelve', 'mostrador'].includes(p?.contenido?.acceso?.app)) {
    const q = new URLSearchParams(url.search); q.set('plan', p.slug);
    return new Response(null, { status: 301, headers: { location: `${p.contenido.acceso.ruta}?${q}#comprar`, 'cache-control': 'public, max-age=3600' } });
  }
  // Vende y su paquete con Vuelve: planes en su página única
  if (['vende', 'vende-vuelve'].includes(p?.contenido?.acceso?.app)) {
    const q = new URLSearchParams(url.search); q.set('plan', p.slug);
    return new Response(null, { status: 301, headers: { location: `/tienda/vende/?${q}#comprar`, 'cache-control': 'public, max-age=3600' } });
  }
  // Agenda y su paquete con Vuelve: planes y profesionales en su página única
  if (['agenda', 'agenda-vuelve'].includes(p?.contenido?.acceso?.app)) {
    const q = new URLSearchParams(url.search); q.set('plan', p.slug);
    return new Response(null, { status: 301, headers: { location: `/tienda/agenda/?${q}#comprar`, 'cache-control': 'public, max-age=3600' } });
  }
  if (p?.contenido?.acceso?.app === 'cupo') {
    const q = new URLSearchParams(url.search); q.set('plan', p.slug);
    return new Response(null, { status: 301, headers: { location: `/tienda/brindi/?${q}#comprar`, 'cache-control': 'public, max-age=3600' } });
  }
  // Productos ocultos (simulacros adicionales) se compran desde su app, no tienen página propia
  if (p?.contenido?.oculto) return new Response(null, { status: 302, headers: { location: p.contenido.acceso?.ruta || '/tienda/' } });
  if (!p) return pagina({
    titulo: 'Producto no disponible · Vorka México', ruta: `/tienda/${slug}/`, noindex: true, status: 404,
    cuerpo: aviso({ clase: 'alerta', titulo: 'Este producto no está disponible', texto: 'Puede que ya no esté a la venta o que el enlace tenga un error.',
      extra: `<div class="botones t-centro"><a class="btn tinta" href="/tienda/">Ver la tienda ${FLECHA}</a></div>` }),
  });
  const { code, cookie } = await refDeVisita(env, req, url);
  if (!BOT.test(req.headers.get('user-agent') || '')) await registrarAnalitica(env, 'view_product', { product_id: p.id, ref_code: code }, req);
  if (esSaas(p)) return paginaSaas(env, url, p, cookie);

  const c = p.contenido;
  // Si el producto tiene su propia página (p. ej. vorka.mx/simulador-paa/), esa es la canónica para Google
  const ruta = c.acceso?.ruta || `/tienda/${p.slug}/`;
  // Para compartir: la imagen -og.jpg del producto (JPG, que WhatsApp sí muestra) si su portada es de la tienda (v3); si no, la portada
  const imagen = p.imagen ? new URL(/^\/assets\/tienda\/v3\/[a-z0-9-]+-portada\.webp$/.test(p.imagen) ? p.imagen.replace(/-portada\.webp$/, '-og.jpg') : p.imagen, SITIO).toString() : undefined;
  const rs = await resenasDe(env, ruta);
  const ld = [{
    '@context': 'https://schema.org', '@type': 'Product', name: p.nombre, description: p.descripcion_corta, sku: p.id,
    brand: { '@type': 'Brand', name: 'Vorka México' }, ...(imagen ? { image: [imagen] } : {}),
    offers: oferta({ ruta, centavos: p.precio_centavos, moneda: p.moneda }), ...ldResenas(rs),
  }, migas(p.nombre, ruta)];
  const faq = [...(c.faq || []), ...(esAcceso(p) ? FAQ_ACCESO : FAQ_TIENDA)];
  const pasos = c.pasos || [];

  return pagina({
    titulo: `${p.nombre} · Vorka México`, descripcion: p.descripcion_corta, ruta, imagen,
    head: ldScript(ld) + (MARCAS[p.slug] ? `<style>${CSS_MARCA}.t-hero .pm-marca{margin-bottom:6px}.t-hero{--pm:${colorDe(p.slug)}}.t-hero .btn.acento{background:var(--pm);color:#fff}</style>` : ''),
    headers: cookie ? { 'set-cookie': cookie } : {},
    script: SCRIPT_COMPRA + SCRIPT_PESTANAS + eventoPagina('ViewContent', { content_ids: [p.id], content_name: p.nombre, content_type: 'product', value: p.precio_centavos / 100, currency: p.moneda || 'MXN' }), navActual: 'catalogo',
    cuerpo: `
<section class="t-sec t-hero"><div class="marco t-hero-g">
  <div class="t-hero-txt">
    ${MARCAS[p.slug] ? lineaMarca(p.slug) : navTienda(seccionDe(p))}
    <h1 class="t-h1 t-nombre">${esc(c.titular || p.nombre)}</h1>
    ${c.titular ? `<p class="t-sub">${esc(p.nombre)}</p>` : ''}
    <p class="t-lead">${esc(c.subtitulo || p.descripcion_corta)}</p>
    <div class="t-portada-hero">${MARCAS[p.slug] ? `<div class="pm-obj"><img src="/assets/tienda/v3/${esc(p.slug)}-objeto.webp" alt="" width="672" height="1200" fetchpriority="high" decoding="async"></div>` : portada(p, 'grande')}</div>
  </div>
  <aside class="t-hero-compra" id="comprar" aria-label="Comprar">
    ${formCompra(p, { error: url.searchParams.get('error') || '', ref: code || '', regalo: url.searchParams.get('regalo') === '1' })}
  </aside>
</div></section>
${pestanas([
  ['descripcion', 'Descripción', [c.para_quien?.length ? `<h2 class="t-h2">Te sirve si…</h2>${lista(c.para_quien)}` : '', c.incluye?.length ? `<h2 class="t-h2">Qué incluye</h2>${lista(c.incluye)}` : ''].filter(Boolean).join('')],
  ['detalles', pasos.length === 7 ? 'Los 7 pasos' : 'Paso a paso', pasos.length ? `<ol class="t-pasos">${pasos.map((s, i) => `<li><span class="t-paso-n num">${String(i + 1).padStart(2, '0')}</span><h3>${esc(s.titulo)}</h3>${s.texto ? `<p>${esc(s.texto)}</p>` : ''}</li>`).join('')}</ol>` : ''],
  ['preguntas', 'Preguntas', `<h2 class="t-h2 sr">Preguntas frecuentes</h2><div class="t-faq">${faqHtml(faq)}</div>
    <p class="t-nota">¿No encuentras tu respuesta? Te contesta una persona: <a href="mailto:hola@vorka.mx">hola@vorka.mx</a> o <a href="${WHATSAPP}" target="_blank" rel="noopener">WhatsApp</a>.</p>
    <div class="botones t-faq-cta"><a class="btn acento" href="#comprar">Comprar por ${precio(p)} ${FLECHA}</a></div>`],
])}
${seccionResenas(rs)}
${c.acceso?.app === 'cupo' ? ELEGIR('cupo') : ''}
${await masTienda(env, seccionDe(p))}
<div class="t-barra" id="barra-compra"><div><b class="num">${precio(p)}</b><small>${esAcceso(p) ? 'Acceso inmediato' : 'Descarga inmediata'}</small></div><a class="btn acento chico" href="#comprar">Comprar</a></div>`,
  });
}

// ---------- SaaS de creadores por suscripción ----------
const POR = { month: 'al mes', year: 'al año' };
const CORTO = { month: '/mes', year: '/año' };
// Texto del precio en la tarjeta: el mensual si lo hay; si no, el anual
export const precioSaas = p => { const m = precioIntervalo(p, 'month'); return m ? `${precio({ precio_centavos: m })} ${POR.month}` : `${precio({ precio_centavos: precioIntervalo(p, 'year') || p.precio_centavos })} ${POR.year}`; };

const faqSaas = (p, a) => [
  { p: '¿Cómo entro a la app?', r: `En cuanto se confirma tu pago te llega un correo con el botón para entrar a ${esc(p.nombre)}. Entra con el <b>mismo correo con el que pagas</b>: así la app reconoce tu suscripción.` },
  { p: '¿Cómo pago y cuándo se cobra?', r: 'Con tarjeta de crédito o débito; el pago lo procesa Stripe y nosotros nunca vemos los datos de tu tarjeta. La suscripción se renueva sola cada periodo hasta que la canceles. En suscripciones no hay pago en OXXO.' },
  { p: '¿Cómo cambio mi tarjeta o cancelo?', r: 'Cuando quieras, en <a href="/tienda/suscripcion">vorka.mx/tienda/suscripcion</a> con el correo de tu compra (o desde la app, si lo ofrece). Al cancelar, tu acceso sigue hasta el final del periodo que ya pagaste.' },
  { p: '¿Quién da el soporte?', r: `La app la crea y la opera ${esc(p.creador_nombre || 'su creador')}: dudas de uso${a.soporte ? ` a <a href="mailto:${esc(a.soporte)}">${esc(a.soporte)}</a>` : ''}. Cobros, recibos, facturas y cancelaciones los atiende Vorka México en <a href="mailto:hola@vorka.mx">hola@vorka.mx</a>.` },
  { p: '¿Hay reembolsos?', r: 'En planes anuales, si cancelas dentro de los 10 días naturales siguientes al primer cobro te devolvemos tu dinero completo. Fuera de eso no hay reembolsos proporcionales por cancelar a mitad de un periodo, salvo que la app no funcione y no se resuelva en un plazo razonable. Consulta la <a href="/legal/reembolsos/">política de reembolsos</a>.' },
  { p: '¿Me pueden facturar?', r: 'Sí. Escríbenos a <a href="mailto:hola@vorka.mx">hola@vorka.mx</a> con tus datos fiscales y el número de orden de tu correo, dentro del mismo mes del cobro.' },
];

const CSS_SAAS = `<style>
.s-por{display:inline-flex;gap:6px;align-items:center;margin:4px 0 0;font-weight:650;color:inherit;opacity:.85}
.s-planes{display:grid;gap:10px;margin:0 0 6px;border:0;padding:0}.s-planes legend{font-weight:650;margin-bottom:6px}
.s-plan{display:flex;justify-content:space-between;align-items:center;gap:10px;border:1px solid var(--line);border-radius:14px;padding:12px 14px;cursor:pointer}
.s-plan:has(input:checked){border-color:var(--fg,#141114);box-shadow:0 0 0 1px var(--fg,#141114)}.s-plan span{display:grid}.s-plan small{color:var(--fg-2)}.s-plan input{margin:0}
.s-ahorro{font-size:12.5px;font-weight:700;color:#1d6b3a}
.s-quien{display:grid;gap:10px;grid-template-columns:repeat(auto-fit,minmax(min(100%,240px),1fr));margin:0;padding:0;list-style:none}
.s-quien li{border:1px solid var(--line);border-radius:16px;padding:14px 16px;display:grid;gap:4px}.s-quien small{color:var(--fg-2)}
.s-capturas{display:grid;gap:14px;grid-template-columns:repeat(auto-fit,minmax(min(100%,260px),1fr))}
.s-capturas img{width:100%;height:auto;border-radius:14px;border:1px solid var(--line);display:block}
</style>`;

function formSaas(p, { error = '' } = {}) {
  const m = precioIntervalo(p, 'month'), y = precioIntervalo(p, 'year');
  const def = m ? 'month' : 'year';
  const ahorro = m && y && m * 12 > y ? m * 12 - y : 0;
  const plan = (k, c) => `<label class="s-plan"><span><b>${k === 'month' ? 'Mensual' : 'Anual'}</b><small>${precio({ precio_centavos: c })} ${POR[k]}</small>${k === 'year' && ahorro ? `<span class="s-ahorro">Ahorras ${precio({ precio_centavos: ahorro })} al año</span>` : ''}</span>
    <input type="radio" name="intervalo" value="${k}" data-precio="${esc(precio({ precio_centavos: c }))}" data-por="${CORTO[k]}"${k === def ? ' checked' : ''}></label>`;
  return `
<form class="t-form t-compra" id="form-saas" method="post" action="/api/checkout" novalidate>
  <input type="hidden" name="slug" value="${esc(p.slug)}">
  ${m && y ? `<fieldset class="s-planes"><legend>Elige tu plan</legend>${plan('month', m)}${plan('year', y)}</fieldset>` : `<input type="hidden" name="intervalo" value="${def}">`}
  <div class="t-precio"><b class="num" id="precio-total">${precio({ precio_centavos: def === 'month' ? m : y })}<small id="precio-por"> ${CORTO[def]}</small></b><span>Suscripción · se renueva sola · cancela cuando quieras</span></div>
  <div class="t-campo"><label for="nombre">Tu nombre</label><input id="nombre" name="nombre" type="text" autocomplete="name" required minlength="2" maxlength="120"></div>
  <div class="t-campo"><label for="email">Correo electrónico</label><input id="email" name="email" type="email" autocomplete="email" inputmode="email" required maxlength="254"><small class="t-ayuda">Con este correo entras a ${esc(p.nombre)}.</small></div>
  <label class="t-casilla"><input type="checkbox" name="terminos" value="on" required><span>Acepto los <a href="/legal/terminos/" target="_blank">términos y condiciones</a>, el cobro automático en cada periodo y el <a href="/privacidad/" target="_blank">aviso de privacidad</a>.</span></label>
  <p class="t-error" id="error-compra" role="alert"${error ? '' : ' hidden'}>${esc(error)}</p>
  <button class="btn acento" type="submit" id="btn-compra">Suscribirme ${FLECHA}</button>
  <p class="t-pago">${CANDADO_PAGO}<span><b>Pago 100% protegido</b> · Tarjeta con Stripe · cobra Vorka México</span></p>
</form>`;
}
const SCRIPT_SAAS = `(function(){
  var f=document.getElementById('form-saas'); if(!f) return;
  var total=document.getElementById('precio-total'), por=document.getElementById('precio-por');
  f.querySelectorAll('input[name=intervalo][type=radio]').forEach(function(r){ r.addEventListener('change',function(){ if(r.checked){ total.firstChild.nodeValue=r.dataset.precio; por.textContent=' '+r.dataset.por; } }); });
  if(!window.fetch) return;
  var err=document.getElementById('error-compra'), btn=document.getElementById('btn-compra'), txt=btn.innerHTML;
  function mostrar(m){ err.textContent=m; err.hidden=false; btn.disabled=false; btn.innerHTML=txt; }
  f.addEventListener('submit',function(e){
    e.preventDefault();
    var d={}; new FormData(f).forEach(function(v,k){d[k]=v;}); d.terminos=!!f.terminos.checked;
    if(!d.nombre||d.nombre.trim().length<2){ f.nombre.focus(); return mostrar('Escribe tu nombre.'); }
    if(!f.email.checkValidity()||!d.email){ f.email.focus(); return mostrar('Escribe un correo válido.'); }
    if(!d.terminos){ return mostrar('Debes aceptar los términos y el aviso de privacidad.'); }
    err.hidden=true; btn.disabled=true; btn.textContent='Abriendo el pago…';
    fetch('/api/checkout',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(d)})
      .then(function(r){return r.json().then(function(j){return {ok:r.ok,j:j};});})
      .then(function(x){ if(x.ok&&x.j.url){ location.href=x.j.url; } else mostrar(x.j.error||'No pudimos abrir el pago. Intenta de nuevo.'); })
      .catch(function(){ mostrar('Sin conexión. Revisa tu internet e intenta de nuevo.'); });
  });
})();`;

async function paginaSaas(env, url, p, cookie) {
  const c = p.contenido, a = c.acceso || {};
  const ruta = `/tienda/${p.slug}/`;
  // Para compartir: la imagen -og.jpg del producto (JPG, que WhatsApp sí muestra) si su portada es de la tienda (v3); si no, la portada
  const imagen = p.imagen ? new URL(/^\/assets\/tienda\/v3\/[a-z0-9-]+-portada\.webp$/.test(p.imagen) ? p.imagen.replace(/-portada\.webp$/, '-og.jpg') : p.imagen, SITIO).toString() : undefined;
  const rs = await resenasDe(env, ruta);
  const planes = ['month', 'year'].map(k => [k, precioIntervalo(p, k)]).filter(([, v]) => v);
  const creador = p.creador_nombre || 'su creador';
  const ld = [{
    '@context': 'https://schema.org', '@type': 'Product', name: p.nombre, description: p.descripcion_corta, sku: p.id,
    // La marca es la del creador (es su app); quien vende y cobra es Vorka México (seller de cada oferta)
    brand: { '@type': 'Brand', name: creador }, ...(imagen ? { image: [imagen] } : {}), category: 'Software por suscripción',
    offers: planes.map(([k, v]) => ofertaSuscripcion({ ruta, centavos: v, intervalo: k, moneda: p.moneda, nombre: k === 'month' ? 'Plan mensual' : 'Plan anual' })),
    ...ldResenas(rs),
  }, migas(p.nombre, ruta)];
  const faq = [...(c.faq || []), ...faqSaas(p, a)];
  const desde = precioSaas(p);
  return pagina({
    titulo: `${p.nombre} · por ${creador} · Vorka México`, descripcion: p.descripcion_corta, ruta, imagen,
    head: ldScript(ld) + CSS_SAAS, headers: cookie ? { 'set-cookie': cookie } : {},
    script: SCRIPT_SAAS + SCRIPT_PESTANAS, navActual: 'catalogo',
    cuerpo: `
<section class="t-sec t-hero"><div class="marco t-hero-g">
  <div class="t-hero-txt">
    ${navTienda(seccionDe(p))}
    <h1 class="t-h1 t-nombre">${esc(c.titular || p.nombre)}</h1>
    <p class="s-por">${c.titular ? `${esc(p.nombre)} · ` : ''}por ${esc(creador)}</p>
    <p class="t-lead">${esc(c.subtitulo || p.descripcion_corta)}</p>
    <div class="t-portada-hero">${portada(p, 'grande')}</div>
  </div>
  <aside class="t-hero-compra" id="comprar" aria-label="Suscribirme">
    ${formSaas(p, { error: url.searchParams.get('error') || '' })}
  </aside>
</div></section>
<section class="t-sec"><div class="marco">
  <h2 class="t-h2">Quién hace qué</h2>
  <ul class="s-quien">
    <li><b>La app y su soporte</b><span>${esc(p.nombre)} la crea y la opera <b>${esc(creador)}</b>.</span>${a.soporte ? `<small>Dudas de uso: <a href="mailto:${esc(a.soporte)}">${esc(a.soporte)}</a></small>` : ''}</li>
    <li><b>El cobro</b><span>Lo hace <b>Vorka México</b> con Stripe: tu tarjeta, tus recibos y tu factura.</span><small><a href="mailto:hola@vorka.mx">hola@vorka.mx</a></small></li>
    <li><b>Cambiar tarjeta o cancelar</b><span>Cuando quieras, sin llamadas.</span><small><a href="/tienda/suscripcion">vorka.mx/tienda/suscripcion</a></small></li>
  </ul>
</div></section>
${(c.capturas || []).length ? `<section class="t-sec suave"><div class="marco"><h2 class="t-h2">Así se ve</h2><div class="s-capturas">${c.capturas.map((x, i) => `<img src="${esc(x.src)}" alt="Captura ${i + 1} de ${esc(p.nombre)}" loading="lazy" decoding="async">`).join('')}</div></div></section>` : ''}
${pestanas([
  ['descripcion', 'Descripción', [c.para_quien?.length ? `<h2 class="t-h2">Te sirve si…</h2>${lista(c.para_quien)}` : '', c.incluye?.length ? `<h2 class="t-h2">Qué incluye</h2>${lista(c.incluye)}` : ''].filter(Boolean).join('')],
  ['detalles', 'Paso a paso', (c.pasos || []).length ? `<ol class="t-pasos">${c.pasos.map((s, i) => `<li><span class="t-paso-n num">${String(i + 1).padStart(2, '0')}</span><h3>${esc(s.titulo)}</h3>${s.texto ? `<p>${esc(s.texto)}</p>` : ''}</li>`).join('')}</ol>` : ''],
  ['preguntas', 'Preguntas', `<h2 class="t-h2 sr">Preguntas frecuentes</h2><div class="t-faq">${faqHtml(faq)}</div>
    <div class="botones t-faq-cta"><a class="btn acento" href="#comprar">Suscribirme desde ${desde} ${FLECHA}</a></div>`],
])}
${seccionResenas(rs)}
${await masTienda(env, seccionDe(p))}
<div class="t-barra" id="barra-compra"><div><b class="num">${desde}</b><small>Suscripción · por ${esc(creador)}</small></div><a class="btn acento chico" href="#comprar">Suscribirme</a></div>`,
  });
}

export async function sitemapTienda(env) {
  // EXANI-II por universidad: import dinámico (exani-universidades → simulador → tienda haría un ciclo al cargar)
  const { UNIVERSIDADES: UNIVERSIDADES_EXANI } = await import('./simulador/exani-universidades.js');
  const { UNIVERSIDADES_EXCOBA } = await import('./simulador/excoba-universidades.js');
  const { GRATIS } = await import('./simulador/gratis.js');
  const ps = await listarProductos(env);
  const urls = [`<url><loc>${SITIO}/tienda/</loc><priority>0.8</priority></url>`,
    `<url><loc>${SITIO}/tienda/catalogo/</loc><priority>0.7</priority></url>`,   // catálogo para compartir (con código no se indexa)
    `<url><loc>${SITIO}/tienda/mira-tu-negocio/</loc><priority>0.8</priority></url>`,
    `<url><loc>${SITIO}/tienda/academias/</loc><priority>0.8</priority></url>`,   // Academias + Vuelve (página propia)
    `<url><loc>${SITIO}/tienda/mostrador/</loc><priority>0.8</priority></url>`,
    `<url><loc>${SITIO}/tienda/app-a-la-medida/</loc><priority>0.8</priority></url>`,
    `<url><loc>${SITIO}/tienda/diseno-para-pymes/</loc><priority>0.8</priority></url>`,   // Diseño para PyMEs (página propia)   // App a la medida (página propia)   // Mostrador + Vuelve (página propia)   // tarjeta de lealtad, agenda y página con su nombre (por giro)
    `<url><loc>${SITIO}/tienda/brindi/</loc><priority>0.9</priority></url>`,   // Brindi tiene página aunque sus planes aún estén ocultos
    ...Object.keys(VARIANTES).filter(Boolean).map(k => `<url><loc>${SITIO}/tienda/brindi/${k}/</loc><priority>0.8</priority></url>`),   // por tipo de evento
    ...Object.keys(UNIVERSIDADES).map(k => `<url><loc>${SITIO}/simulador-paa/${k}/</loc><priority>0.7</priority></url>`),   // PAA por universidad
    `<url><loc>${SITIO}/simulador-paa/calculadora/</loc><priority>0.7</priority></url>`,   // calculadora de puntaje PAA
    `<url><loc>${SITIO}/simulador-unam/aciertos/</loc><priority>0.7</priority></url>`,   // UNAM: aciertos por carrera
    ...[1, 2, 3, 4].map(a => `<url><loc>${SITIO}/simulador-unam/area-${a}/</loc><priority>0.7</priority></url>`),   // UNAM por área
    ...UNAM_CARRERAS().map(s => `<url><loc>${SITIO}/simulador-unam/aciertos/${s}/</loc><priority>0.6</priority></url>`),
    `<url><loc>${SITIO}/simulador-ipn/aciertos/</loc><priority>0.7</priority></url>`,   // IPN: aciertos y lugares por carrera
    ...Object.keys(CARRERAS_IPN).map(s => `<url><loc>${SITIO}/simulador-ipn/aciertos/${s}/</loc><priority>0.6</priority></url>`),
    `<url><loc>${SITIO}/simulador-exani-ii/universidades/</loc><priority>0.7</priority></url>`,   // ¿Cuál te sirve?
    ...Object.keys(UNIVERSIDADES_EXANI).map(k => `<url><loc>${SITIO}/simulador-exani-ii/${k}/</loc><priority>0.7</priority></url>`),   // EXANI-II por universidad
    ...Object.keys(UNIVERSIDADES_EXCOBA).map(k => `<url><loc>${SITIO}/simulador-excoba/${k}/</loc><priority>0.7</priority></url>`),   // EXCOBA por universidad
    `<url><loc>${SITIO}/reto/</loc><priority>0.7</priority></url>`,   // Reto Vorka (simulador/reto.js)
    // Simulacro gratis de 10 preguntas (simulador/gratis.js): uno por simulador a la venta
    ...Object.keys(GRATIS).filter(app => ps.some(p => p.contenido.acceso?.app === app)).map(app => `<url><loc>${SITIO}/${app}/gratis/</loc><priority>0.8</priority></url>`),
    // Test de nivel de inglés gratis (simulador/ingles-nivel.js)
    ...(ps.some(p => p.contenido.acceso?.app === 'simulador-ingles') ? [`<url><loc>${SITIO}/simulador-ingles/test-de-nivel/</loc><priority>0.9</priority></url>`] : []),
    // PIENSE II por escuela: solo cuando el simulador está a la venta
    ...(ps.some(p => p.contenido.acceso?.app === 'simulador-piense-ii') ? ['guia', 'prepatec', 'cetys', 'udeg'].map(k => `<url><loc>${SITIO}/simulador-piense-ii/${k}/</loc><priority>0.7</priority></url>`) : []),
    // Test vocacional para escuelas (licencias para grupo): página propia, aunque las licencias estén ocultas en el catálogo
    ...(ps.some(p => p.slug === 'test-vocacional') ? [`<url><loc>${SITIO}/test-vocacional/escuelas/</loc><priority>0.8</priority></url>`] : []),
    // Las guías viven en Vorka Learn y tienen su propio sitemap: /learn/sitemap.xml (en robots.txt)
    // Varios productos comparten página (Brindi): cada ruta va una sola vez
    // Si el producto tiene página propia (p. ej. /simulador-paa/), en el sitemap va esa (es la canónica)
    ...ps.map(p => p.contenido.acceso?.ruta
      ? `<url><loc>${SITIO}${p.contenido.acceso.ruta}</loc><lastmod>${p.updated_at.slice(0, 10)}</lastmod><priority>0.9</priority></url>`
      : `<url><loc>${SITIO}/tienda/${p.slug}/</loc><lastmod>${p.updated_at.slice(0, 10)}</lastmod><priority>0.7</priority></url>`)].filter((u, i, a) => a.findIndex(x => x.split('</loc>')[0] === u.split('</loc>')[0]) === i);
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  ${urls.join('\n  ')}\n</urlset>\n`,
    { headers: { 'content-type': 'application/xml; charset=utf-8', 'cache-control': 'public, max-age=3600' } });
}
