// Brindi (invitaciones digitales, marca propia de Diversificación de Vorka México).
// - /tienda/brindi/ → ficha comercial: demostraciones, comparador de planes, complementos, preguntas y compra (usa /api/checkout de siempre)
// - RPC para Vorka OS (clase Admin): validarAcceso, comprasApp, resumenApp, productosApp
// La app vive en os.vorka.mx/brindi/ y las invitaciones en os.vorka.mx/i/<evento>. Aquí solo se vende.
import { attrPlanesCarrito } from './carrito.js';
import { one, all } from './util.js';
import { productoPorSlug, registrarAnalitica } from './modelo.js';
import { hashToken } from './entrega.js';
import { pagina, esc } from './paginas.js';
import { refDeVisita, precio, seccionFaq, seccionCompra, CANDADO_PAGO } from './tienda.js';
import { heroMarca, seccionQueEs, indiceProducto, colorDe, CSS_MARCA, CSS_SECCIONES, planesParejos } from './marca-producto.js';
import { oferta, ofertas, migas } from './seo.js';
import { resenasDe, ldResenas, seccionResenas } from './resenas.js';
import { FLECHA, CHECK } from './marco.generado.js';
import { IMPACTO } from './gracias.js';
import { PCT_REFERIDO } from './descuentos.js';
import { productosEventos, GRATIS as EV_GRATIS, PRO as EV_PRO } from './cupo.js';

export const APP = 'brindi';
// Ícono de WhatsApp de los botones para compartir la demo (el mismo de demos/marco.js)
const WA = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.4.8 3.2.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.1-1.2l-.4-.3Z"/></svg>';
const OS = 'https://os.vorka.mx';
const BOT = /bot|crawl|spider|slurp|preview|facebookexternalhit|lighthouse|headless/i;
const accesoDe = c => { try { return JSON.parse(c || '{}').acceso || null; } catch { return null; } };

// ---------- RPC (solo Vorka OS por service binding) ----------
// Token del correo de compra (el mismo de /descargas/<token>): vigente, sin revocar, orden pagada y con un producto de la app
export async function validarAcceso(env, token, app) {
  if (!/^[a-f0-9]{64}$/.test(String(token || ''))) return null;
  const t = await one(env, `SELECT t.order_id, o.email, o.nombre FROM download_tokens t JOIN orders o ON o.id = t.order_id
    WHERE t.token_hash = ? AND t.revocado = 0 AND t.expires_at > ? AND o.estado = 'paid'`, await hashToken(env, token), new Date().toISOString());
  if (!t) return null;
  const items = await all(env, 'SELECT p.contenido FROM order_items i JOIN products p ON p.id = i.product_id WHERE i.order_id = ?', t.order_id);
  // Un paquete (Agenda + Vuelve) abre cada una de sus apps con el mismo enlace (acceso.apps)
  if (!items.some(i => { const a = accesoDe(i.contenido); return a?.app === app || a?.apps?.includes(app); })) return null;
  return { order_id: t.order_id, email: t.email, nombre: t.nombre };
}

// Compras de un correo con productos de la app (pagadas o reembolsadas: Vorka OS revoca lo reembolsado)
export async function comprasApp(env, email, app) {
  const filas = await all(env, `SELECT o.id order_id, o.estado, o.paid_at, i.product_id, i.nombre, i.cantidad, p.slug, p.contenido FROM orders o
    JOIN order_items i ON i.order_id = o.id JOIN products p ON p.id = i.product_id
    WHERE o.email = ? AND o.estado IN ('paid', 'refunded') AND o.regalo = 0 ORDER BY o.created_at`, String(email || '').trim().toLowerCase());
  const ordenes = new Map();
  for (const f of filas) {
    const acceso = accesoDe(f.contenido);
    if (acceso?.app !== app) continue;
    if (!ordenes.has(f.order_id)) ordenes.set(f.order_id, { order_id: f.order_id, estado: f.estado, paid_at: f.paid_at, items: [] });
    ordenes.get(f.order_id).items.push({ product_id: f.product_id, slug: f.slug, nombre: f.nombre, cantidad: f.cantidad, acceso });
  }
  return [...ordenes.values()];
}

export async function productosApp(env, app) {
  return (await all(env, 'SELECT id, slug, nombre, precio_centavos, activo, contenido FROM products ORDER BY orden'))
    .map(p => ({ ...p, activo: !!p.activo, acceso: accesoDe(p.contenido), contenido: undefined })).filter(p => p.acceso?.app === app);
}

// Embudo y ventas por producto desde una fecha (ISO). Las visitas de /tienda/brindi/ se registran en el plan Celebración.
export async function resumenApp(env, app, { desde } = {}) {
  desde = /^\d{4}-\d{2}-\d{2}T/.test(desde || '') ? desde : new Date(Date.now() - 30 * 864e5).toISOString();
  const productos = [];
  for (const p of await productosApp(env, app)) {
    const ev = Object.fromEntries((await all(env, 'SELECT tipo, COUNT(*) n FROM events WHERE product_id = ? AND created_at >= ? GROUP BY tipo', p.id, desde)).map(x => [x.tipo, x.n]));
    const v = await one(env, `SELECT COUNT(DISTINCT o.id) n, COALESCE(SUM(i.precio_centavos * i.cantidad), 0) monto FROM orders o JOIN order_items i ON i.order_id = o.id
      WHERE i.product_id = ? AND o.estado = 'paid' AND o.proveedor NOT IN ('regalo', 'cortesia') AND o.paid_at >= ?`, p.id, desde);
    const r = await one(env, "SELECT COUNT(DISTINCT o.id) n FROM orders o JOIN order_items i ON i.order_id = o.id WHERE i.product_id = ? AND o.estado = 'refunded' AND o.updated_at >= ?", p.id, desde);
    productos.push({ id: p.id, slug: p.slug, nombre: p.nombre, precio_centavos: p.precio_centavos, activo: p.activo, tipo: p.acceso.tipo,
      vistas: ev.view_product || 0, checkouts: ev.begin_checkout || 0, compras: v.n, monto_centavos: v.monto, reembolsos: r.n });
  }
  return { desde, productos };
}

// ---------- ficha comercial ----------
// Pensada para que sea lo más fácil entender y contratar: primero cómo funciona (tutorial), luego por qué Brindi,
// después qué plan te conviene según tus invitados y, aparte, los complementos para quien ya tiene su invitación.
const PLANES = [
  { slug: 'brindi-intimo', nombre: 'Íntimo', para: 'Una reunión en familia', invitados: '150', items: ['Tu invitación con tu diseño, fotos y textos', 'Un enlace y un QR para compartir con todos', 'Mapa para llegar', 'Tus invitados confirman desde su celular', 'Ves quién viene en tiempo real'] },
  { slug: 'brindi-esencial', nombre: 'Esencial', para: 'Una fiesta sencilla', invitados: '300', items: ['Todo lo de Íntimo', 'El doble de lugares: hasta 300 invitados', 'Ideal para cumpleaños, bautizos y fiestas grandes'] },
  { slug: 'brindi-celebracion', nombre: 'Celebración', para: 'Bodas, XV años y graduaciones', invitados: '600', recomendado: true, items: ['Todo lo de Esencial', 'Un enlace personal por invitado, listo para WhatsApp', 'Lugares contados por invitado (nadie lleva de más)', 'Sube tu lista desde Excel', 'Galería, cuenta regresiva e itinerario'] },
  { slug: 'brindi-premium', nombre: 'Premium', para: 'Eventos grandes con control en la entrada', invitados: '1,000', items: ['Todo lo de Celebración', 'Diseño Gala incluido', 'Pase con QR de acceso para cada invitado', 'Tu equipo lo escanea en la entrada con el celular', 'Nadie entra dos veces con el mismo pase', 'Álbum de fotos con QR por 6 meses', 'Música y mensaje de voz', 'Atención prioritaria'] },
];
// Complementos agrupados por la necesidad de quien ya tiene su invitación (el Paquete Organizador va con los planes)
const GRUPOS_EXTRA = [
  { titulo: '¿Te faltan lugares o tiempo?', items: [
    ['brindi-100-invitados', '+100 invitados', 'Tu lista creció: suma 100 lugares más. Puedes comprar los que necesites.'],
    ['brindi-extension-90', '90 días más en línea', 'Tu invitación y tu lista siguen disponibles 90 días más después del evento.'],
  ] },
  { titulo: '¿Quieres más funciones?', items: [
    ['brindi-album', 'Álbum de fotos con QR', 'Tus invitados escanean un QR y suben sus fotos desde su celular, sin instalar nada. Tú eliges cuáles se ven y las descargas todas. Sigue abierto durante 6 meses · hasta 200 fotos. Sirve para cualquier evento: invitación, registro abierto o el gratis.'],
    ['brindi-mejora-esencial', 'Subir de Íntimo a Esencial', 'Tu lista pasó de 150: llega hasta 300 invitados. Pagas solo la diferencia.'],
    ['brindi-mejora-celebracion', 'Subir de Esencial a Celebración', 'Para tener enlaces personales por invitado. Pagas solo la diferencia.'],
    ['brindi-mejora-premium', 'Subir de Celebración a Premium', 'Para tener pases con QR en la entrada. Pagas solo la diferencia.'],
    ['brindi-plantilla-premium', 'Diseño Gala', 'Usa el diseño Gala (glamour) sin cambiar de plan.'],
    ['brindi-musica', 'Música y mensaje de voz', 'Tu invitación suena al abrirla: elige una pieza de nuestra biblioteca o sube un mensaje de voz de hasta un minuto. Escucha el ejemplo de boda.'],
  ] },
  { titulo: '¿Prefieres que lo hagamos por ti?', items: [
    ['brindi-configuracion-asistida', 'Te ayudamos a configurarla', 'Una videollamada de 30 minutos: cargamos tu lista contigo y la dejamos lista.'],
    ['brindi-diseno-profesional', 'Diseño hecho por nuestro equipo', 'Nos dices qué quieres y diseñamos tu invitación. Incluye 2 rondas de cambios.'],
  ] },
];
const ORGANIZADOR = 'brindi-paquete-organizador';
// Íconos de línea para «Fina para tus invitados» (sobre, confirmar, mapa, diseño, secciones a la medida, álbum)
const ICO = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const ICONOS = [ICO('<rect x="3" y="6" width="18" height="13" rx="1.5"/><path d="M3 7.5l9 6 9-6"/>'),
  ICO('<path d="M5 12.5l4.5 4.5L19 7.5"/>'),
  ICO('<path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21Z"/><circle cx="12" cy="9.5" r="2.5"/>'),ICO('<path d="M12 3a9 9 0 1 0 0 18c1 0 1.6-.8 1.6-1.6 0-.5-.2-.8-.4-1.1-.3-.3-.4-.6-.4-1.1 0-.9.7-1.6 1.6-1.6H16a5 5 0 0 0 5-5C21 6.5 17 3 12 3Z"/><circle cx="7.5" cy="11" r="1"/><circle cx="10.5" cy="7" r="1"/><circle cx="15" cy="7.5" r="1"/>'),
  ICO('<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/>'),
  ICO('<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>')];
// Tutorial: los 4 pasos de siempre y, abierto a quien quiera, el detalle de cada uno
// El camino completo, por momentos: de hoy a después de la fiesta
const PASOS = [
  ['Hoy', 'La armas en minutos', 'Eliges qué celebras y un diseño, y la haces tuya. Todavía no pagas nada.'],
  ['Cuando te guste', 'La publicas', 'Gratis para pocos invitados. Si son más, un solo pago con tarjeta u OXXO.'],
  ['Al mandarla', 'Llega por WhatsApp', 'Un enlace para tus grupos o uno personal por invitado. Nadie instala nada.'],
  ['Antes del día', 'Sabes quién viene', 'Ves quién confirmó, cuántos son y a quién recordarle.'],
  ['El día del evento', 'Todo en orden', 'Pases con QR en la entrada y el QR del álbum en las mesas.'],
  ['Después', 'Te quedas con las fotos', 'Las fotos de tus invitados en tu álbum, y tu lista en Excel.'],
];
const TUTORIAL = [
  ['Entra a Brindi', `Abre <a href="${OS}/brindi/">os.vorka.mx/brindi</a> y escribe tu correo. Te mandamos un código de 6 dígitos y lo escribes ahí mismo para entrar; ya adentro puedes crear tu contraseña y la próxima entras directo.`],
  ['Crea tu evento', 'Toca “Crear”, elige qué celebras (boda, XV años, bautizo, cumpleaños, graduación, aniversario u otra celebración a la que tú le pones nombre) y pon la fecha y el lugar. La invitación ya viene con las secciones que le van a ese evento.'],
  ['Elige un diseño', 'Escoge uno de los 7 diseños. Cambias la paleta de colores (hay 21) y la tipografía (hay 13) cuando quieras. Todos abren con un sobre ilustrado; en Diseño puedes verlo con «Ver cómo se abre» o apagarlo.'],
  ['Personalízala', 'Cambia los textos, sube tu foto de portada y elige qué secciones aparecen: padrinos, itinerario, vestimenta, mesa de regalos, hospedaje… La vista previa se actualiza mientras editas.'],
  ['Agrega a tus invitados', 'Escríbelos uno por uno o sube tu lista desde Excel (Celebración y Premium). A cada uno le pones cuántos lugares tiene.'],
  ['Publícala', 'Cuando te guste, toca “Publicar”. Si aún no tienes plan, ahí mismo te lleva a comprarlo; con el mismo correo se activa solo.'],
  ['Compártela', 'Copia el enlace o descarga el QR. En Celebración y Premium, junto a cada invitado hay un botón que abre WhatsApp con su mensaje y su enlace personal.'],
  ['Sigue las confirmaciones', 'En tu panel ves quién confirmó, cuántos van y quién falta. Puedes poner fecha límite y recordarles a los que no han contestado.'],
  ['El día del evento', 'En Premium, cada invitado confirmado trae su pase con QR. Tu equipo lo escanea en la entrada desde el celular y ve cuántos lugares tiene.'],
  ['Después del evento', 'Descarga tu lista en Excel. La invitación sigue en línea 30 días después del evento y luego muestra un mensaje de agradecimiento. Si tienes álbum de fotos, sigue abierto 6 meses para que tus invitados suban sus fotos.'],
];
const DEMOS = [['demo-boda-editorial', 'Boda', 'Atelier · editorial de lujo', 'revista'], ['demo-boda', 'Boda', 'Aurora · romántica y atemporal', 'aurora'],
  ['demo-xv', 'XV años', 'Gala · glamour para una noche de fiesta', 'gala'], ['demo-bautizo', 'Bautizo', 'Jardín · botánica contemporánea', 'jardin'],
  ['demo-graduacion', 'Graduación', 'Línea · moderna y arquitectónica', 'linea'], ['demo-cumple', 'Cumpleaños', 'Confeti · expresiva y colorida', 'confeti'],
  ['demo-pradera', 'Aniversario', 'Pradera · flores de acuarela', 'flores']];
// Las primeras 8 se ven siempre; el resto, en "Más preguntas"
const FAQ = [
  ['¿Para qué eventos sirve?', 'Para cualquiera: bodas, XV años, bautizos, primeras comuniones, baby showers, cumpleaños, graduaciones, aniversarios, posadas y eventos de empresa. Eliges qué celebras y la invitación ya trae las secciones que le van; si tu evento no está en la lista, eliges «Otra celebración» y le pones nombre. Para una posada o una fiesta abierta con registro, Brindi arma <a href="#eventos-abiertos">la página de tu evento</a> con QR en la puerta.'],
  ['¿Puedo probar antes de pagar?', `Sí. En <a href="${OS}/brindi/">os.vorka.mx/brindi</a> creas tu invitación gratis y la ves en vista previa. Solo pagas cuando la quieres publicar.`],
  ['¿Mis invitados tienen que instalar algo?', 'No. La invitación se abre en el navegador del celular desde WhatsApp, un mensaje o escaneando el QR. No necesitan cuenta.'],
  ['¿Cómo la comparto por WhatsApp?', 'Tú la mandas desde tu propio WhatsApp (Brindi no envía mensajes por ti): en tu panel tocas el ícono junto a cada invitado y el mensaje sale listo con su enlace personal (planes Celebración y Premium). También puedes mandar un enlace general a grupos.'],
  ['¿Qué plan me conviene?', 'Responde las dos preguntas de <a href="#planes">los precios</a> y te sale el tuyo. Para una invitación con lista, según cuántos invitados tienes: hasta 150, Íntimo; hasta 300, Esencial. Para una boda, XV años o graduación, Celebración (hasta 600): cada invitado recibe su enlace y confirma sus lugares. Si son más de 600 o quieres controlar quién entra, Premium.'],
  ['¿Puedo cambiar algo después de publicar?', 'Sí, cuantas veces quieras. Editas y tocas “Publicar cambios”; el enlace y los QR no cambian. Si cambia la fecha del evento, la actualizas igual y la vigencia se recalcula.'],
  ['¿Y si necesito más invitados?', 'Compras un paquete de +100 invitados y lo aplicas a tu evento desde Ajustes. O subes de plan pagando solo la diferencia.'],
  ['¿Cómo pago? ¿Hay reembolsos?', 'Pago único con tarjeta u OXXO, procesado por Stripe. Con tarjeta tu acceso llega al instante; en OXXO el pago se confirma hasta 1 día hábil después. Nunca vemos los datos de tu tarjeta. Si no has publicado ninguna invitación con tu plan, te devolvemos tu dinero completo si lo pides dentro de los 10 días naturales siguientes a la compra. Detalles en las <a href="/legal/brindi/">condiciones de Brindi</a>.'],
  ['¿Sirve para una posada o una fiesta abierta?', 'Sí. Para bodas, XV años, bautizos y aniversarios Brindi hace la invitación con diseño de autor y confirmación por invitado. Para una posada, una fiesta, un taller o un evento con cover, Brindi arma <a href="#eventos-abiertos">la página de tu evento</a>: registro en segundos, entrada con QR y cover directo a ti. Es gratis hasta 30 personas, y queda en tu misma cuenta junto con tus invitaciones.'],
  ['¿Cuánto cuesta un evento con registro para más de 30 personas?', 'Un solo pago por evento según cuántos van, desde $99 MXN para hasta 100 personas (los demás los ves en <a href="#planes">Tu precio en dos preguntas</a>, eligiendo «Con registro abierto»). Incluye entradas y recordatorios por correo, cobro de cover por transferencia, ligas para RPs y check-in con tu equipo. Si se te llena, subes de nivel desde tu evento.'],
  ['¿Brindi cobra comisión por el cover de mi evento?', 'No. Las personas te pagan directo a ti, en la puerta o (con Pro) por transferencia o tu liga de pago, y tú confirmas cada pago con un toque. Brindi solo cobra el plan.'],
  ['¿Dónde veo todo lo que he hecho?', `En <a href="${OS}/brindi/">tu cuenta de Brindi</a>: ahí ves juntas tus invitaciones y tus eventos con registro, sigues quién confirmó o se registró y creas los que siguen con el mismo correo.`],
  ['¿Cómo uso un complemento?', 'Cómpralo con el mismo correo de tu cuenta de Brindi. Luego entra a tu invitación → Ajustes → “Aplicar un complemento” y toca “Aplicar a este evento”.'],
  ['¿Qué tanto puedo personalizar?', 'Mucho: eliges entre 7 diseños y cualquiera de sus 21 paletas y 13 tipografías, ajustas colores, tamaño de los títulos y el encuadre de tu foto de portada, y sumas fotos destacadas y galería. También decides qué secciones aparecen y en qué orden: padres y padrinos, ubicaciones, itinerario, vestimenta, mesa de regalos, hospedaje, transporte y secciones libres. El contraste se corrige solo para que tu invitación siempre se lea bien.'],
  ['¿Cómo funcionan las confirmaciones?', 'Cada invitado dice si asiste, cuántas personas van (hasta los lugares que le reservaste) y si tiene alguna preferencia de alimentación. Tú ves todo en tiempo real y puedes poner una fecha límite.'],
  ['¿Qué diferencia hay entre el QR de invitación y el QR de acceso?', 'El QR de invitación abre la invitación (general o personal). El QR de acceso es el pase personal de cada invitado confirmado (plan Premium): en la entrada lo escaneas, ves cuántos lugares tiene y registras quién llegó. Si alguien intenta entrar dos veces con el mismo pase, te avisa.'],
  ['¿Puedo importar mi lista de invitados?', 'Sí, en Celebración y Premium: subes un Excel o CSV, o pegas las filas de tu hoja de cálculo. Antes de importar te mostramos qué filas tienen errores o están repetidas.'],
  ['¿Cuánto tiempo está en línea?', 'Hasta 30 días después de la fecha de tu evento. Después mostramos un mensaje de agradecimiento y guardamos tus datos 90 días más para que los descargues; luego se borran. Puedes extenderlo con el complemento de 90 días.'],
  ['¿Qué pasa con los datos de mis invitados?', 'Solo tú los ves. Las invitaciones no aparecen en Google (salvo que tú lo actives) y los enlaces personales usan códigos aleatorios que no revelan nombres. No vendemos ni compartimos datos y puedes borrar todo cuando quieras. Lee el <a href="/legal/brindi/privacidad-invitados/">aviso de privacidad para invitados</a>.'],
  ['¿Tienen soporte?', 'Sí. Escríbenos desde la sección Ayuda de tu panel o a <a href="mailto:hola@vorka.mx">hola@vorka.mx</a>. En Premium te atendemos con prioridad. Si prefieres que lo hagamos contigo, existe la configuración asistida.'],
  ['¿Mis invitados pueden compartir sus fotos?', 'Sí, con el álbum de fotos con QR: incluido en Premium y por $199 en cualquier otra invitación, también la gratis. Pones el QR en las mesas o lo mandas por WhatsApp, y desde el día del evento tus invitados suben sus fotos desde su celular o desde la misma invitación, sin instalar nada. Tú revisas cada foto antes de que la vean los demás y las descargas todas. Dura 6 meses y guarda hasta 200 fotos.'],
  ['¿Puedo ponerle música?', 'Sí, con el complemento Música y mensaje de voz ($99; incluido en Premium). Eliges una pieza de nuestra biblioteca (Canon en Re, marcha nupcial, vals, Gymnopédie y más, con licencia para usarse en invitaciones) o subes un mensaje de voz o una pieza tuya de hasta un minuto. Suena cuando tus invitados abren la invitación y tienen un botón para pausarla. Canciones comerciales no se pueden subir: necesitan permiso de sus autores.'],
  ['¿Sirve para eventos de empresa?', 'Sí: lanzamientos, posadas, congresos o cenas de gala. Con Premium controlas el acceso en la entrada. Para varios eventos al año, el paquete Organizador sale más barato.'],
];
const VISIBLES_FAQ = 8;

// Páginas por tipo de evento (SEO y anuncios): misma ficha, con su título, su demostración y su mensaje de WhatsApp.
// La principal es '' (/tienda/brindi/); las demás viven en /tienda/brindi/<clave>/ y entran en el sitemap.
import { GUIAS } from './brindi-guias.js';

export const VARIANTES = {
  '': { titulo: 'Invitaciones digitales gratis, con confirmación de asistencia | Brindi',
    descripcion: 'Invitaciones digitales para cualquier evento: XV años, bodas, cumpleaños, baby shower, bautizos, posadas y empresas. Personalízala, mándala por WhatsApp y ve quién confirma.',
    h1: 'Invitaciones digitales para [cualquier evento.]', lead: 'La armas en minutos desde tu celular, la mandas por WhatsApp y ves quién va. Para una boda, unos XV o una posada.',
    demo: 'demo-boda', evento: 'mi evento' },
  bodas: { tipo: 'boda', titulo: 'Invitaciones digitales para boda gratis, con confirmación | Brindi',
    descripcion: 'Invitación digital de boda con sobre que se abre, padrinos, itinerario, mesa de regalos y confirmación por invitado. Créala gratis; desde $239 MXN.',
    h1: 'La invitación de su boda, [digital y con estilo.]', lead: 'Con padres y padrinos, itinerario, mesa de regalos y hospedaje. La mandan por WhatsApp, cada invitado confirma los lugares que le reservaron y ustedes saben quién viene.',
    demo: 'demo-boda', primero: ['demo-boda', 'demo-boda-editorial'], evento: 'mi boda', corta: 'Bodas' },
  'xv-anos': { tipo: 'xv', titulo: 'Invitación digital de XV años gratis, con confirmación | Brindi',
    descripcion: 'Invitación digital de XV años (15 años) con vals, padrinos, cuenta regresiva y galería. Se manda por WhatsApp, cada invitado confirma y entra con su QR. Créala gratis.',
    h1: 'Invitación digital [de XV años.]', lead: 'Con padrinos, cuenta regresiva, itinerario de la noche y galería. La mandas por WhatsApp, cada invitado confirma sus lugares y tú llegas a la fiesta sabiendo quién viene.',
    demo: 'demo-xv', primero: ['demo-xv'], evento: 'unos XV años', corta: 'XV años' },
  bautizo: { tipo: 'bautizo', titulo: 'Invitación digital de bautizo gratis, con confirmación | Brindi',
    descripcion: 'Invitación digital de bautizo con papás y padrinos, ceremonia, comida, mapa y confirmación de asistencia. Créala gratis; desde $239 MXN.',
    h1: 'Invitaciones digitales [para bautizo.]', lead: 'Con papás y padrinos, la ceremonia, la comida y el mapa para llegar. La mandas por WhatsApp y tus invitados confirman desde su celular.',
    demo: 'demo-bautizo', primero: ['demo-bautizo'], evento: 'un bautizo', corta: 'Bautizo' },
  graduacion: { tipo: 'graduacion', titulo: 'Invitación digital de graduación gratis, con confirmación | Brindi',
    descripcion: 'Invitación digital de graduación con ceremonia, cena, programa y confirmación de asistencia. Compártela por WhatsApp o QR. Desde $239 MXN.',
    h1: 'Invitaciones digitales [para tu graduación.]', lead: 'Ceremonia, cena y brindis en una sola invitación. La mandas por WhatsApp, tus invitados confirman y tú sabes cuántos lugares apartar.',
    demo: 'demo-graduacion', primero: ['demo-graduacion'], evento: 'una graduación', corta: 'Graduación' },
  // Temporada (nov–dic): la posada de la familia o los amigos además de la de la empresa. Sin plan preseleccionado: la familia
  // elige por número de invitados; la guía sigue explicando el QR de Premium para empresas.
  posadas: { eventos: 'posada', titulo: 'Invitación para posada navideña 2026, gratis | Brindi',
    descripcion: 'Invitación para tu posada navideña de la familia, los amigos o la empresa: cada quien aparta su lugar desde WhatsApp y entra con QR. Gratis hasta 30 personas.',
    h1: 'Invitación para tu posada navideña, [gratis y con confirmación.]', lead: 'Para la posada de la familia, de los amigos o de la empresa. Compartes una liga, cada quien aparta su lugar (y el de sus acompañantes) sin crear cuenta y sabes cuántos van para la comida y la piñata. En la puerta escaneas su QR. Gratis hasta 30 personas',
    demo: 'demo-graduacion', primero: ['demo-graduacion', 'demo-boda-editorial'], evento: 'una posada', corta: 'Posadas' },
  cumpleanos: { tipo: 'cumpleanos', titulo: 'Invitación de cumpleaños digital para WhatsApp, gratis | Brindi',
    descripcion: 'Invitación de cumpleaños digital para mandar por WhatsApp: fecha, lugar con mapa, confirmación de asistencia y galería. Para niños y adultos. Créala gratis.',
    h1: 'Invitación de cumpleaños digital, [lista para WhatsApp.]', lead: 'Para el cumpleaños de los niños, tus 30 o la fiesta de la abuela. La mandas por WhatsApp, cada invitado confirma desde su celular y sabes cuántos van antes de comprar el pastel.',
    demo: 'demo-cumple', primero: ['demo-cumple'], evento: 'un cumpleaños', corta: 'Cumpleaños' },
  'baby-shower': { tipo: 'otro', titulo: 'Invitación digital de baby shower gratis, con confirmación | Brindi',
    descripcion: 'Invitación digital para baby shower o revelación de género: fecha, lugar con mapa, mesa de regalos y confirmación de asistencia por WhatsApp. Créala gratis.',
    h1: 'Invitación digital [de baby shower.]', lead: 'Para el baby shower o la revelación de género. Pones la fecha, el lugar y la mesa de regalos, la mandas por WhatsApp y cada invitada confirma desde su celular.',
    demo: 'demo-bautizo', primero: ['demo-bautizo', 'demo-pradera'], evento: 'un baby shower', corta: 'Baby shower' },
  'primera-comunion': { tipo: 'otro', titulo: 'Invitación digital de primera comunión gratis | Brindi',
    descripcion: 'Invitación digital de primera comunión para niño o niña: misa, padrinos, comida, mapa y confirmación de asistencia por WhatsApp. Créala gratis.',
    h1: 'Invitación digital [de primera comunión.]', lead: 'Con la misa, los padrinos, la comida y el mapa para llegar. La mandas por WhatsApp y tus invitados confirman desde su celular, sin imprimir nada.',
    demo: 'demo-bautizo', primero: ['demo-bautizo'], evento: 'una primera comunión', corta: 'Primera comunión' },
  organizadores: { titulo: 'Invitaciones digitales para organizadores, salones y fotógrafos | Brindi',
    descripcion: 'Invitaciones digitales para tus clientes: 5 eventos Celebración en un paquete y puntos por cada cliente que contrate con tu liga. Para wedding planners.',
    h1: 'Invitaciones digitales [para tus clientes.]', lead: 'Para wedding planners, salones, fotógrafos y organizadores: armas la invitación de cada evento desde tu cuenta, tus clientes la mandan por WhatsApp y tú ves quién confirma.',
    demo: 'demo-boda-editorial', primero: ['demo-boda-editorial', 'demo-xv'], evento: 'mis clientes (soy organizador)', corta: 'Organizadores', plan: ORGANIZADOR },
};
// Testimonios: SOLO reales, con el permiso por escrito de quien lo dice (nombre como lo autorizó, evento y mes). Vacío = no se muestra la sección.
// Ej.: { texto: 'Confirmaron 180 de 200 sin que yo persiguiera a nadie.', quien: 'Mariana R.', evento: 'Boda · marzo 2027' }
const TESTIMONIOS = [];
// Comparación contra la invitación impresa: SOLO con cotizaciones reales (imprenta, fecha y lo que incluye). null = no se muestra.
// Fuente verificada el 23 de octubre de 2026: Event Planner México (CDMX) publica $45–$70 MXN por invitación impresa sencilla
// (papel 250 g, sobre coordinado y diseño; mínimo 30). Se usa el precio más bajo, sin entrega: la comparación es conservadora.
const COMPARA_PAPEL = { invitados: 200, impresa_centavos: 200 * 4500, fuente: 'Precio orientativo 2026 publicado por Event Planner México (CDMX): invitación impresa sencilla con sobre y diseño desde $45 por pieza. Sin contar la entrega.', url: 'https://www.eventplannermexico.mx/invitaciones-para-eventos/' };

// Invitación gratis (motor de crecimiento): la prende el equipo en Vorka OS › Diversificación › Brindi. Aquí solo se lee, por el
// binding OS (sin salir a internet), y se recuerda un minuto. Sin binding o si Vorka OS no contesta: apagada (no se promete nada).
const GRATIS_CACHE = new WeakMap();
export async function gratisBrindi(env) {
  if (!env.OS) return null;
  const c = GRATIS_CACHE.get(env.OS);
  if (c && c.hasta > Date.now()) return c.v;
  let v = null;
  try {
    const r = await env.OS.fetch(new Request(`${OS}/api/brindi/estado`));
    const d = r.ok ? await r.json() : null;
    v = d?.gratis === true && Number(d.max_invitados) > 0 ? { max_invitados: Number(d.max_invitados) } : null;
  } catch (e) { console.error('brindi gratis', e?.message); }
  GRATIS_CACHE.set(env.OS, { hasta: Date.now() + 60e3, v });
  return v;
}
const FAQ_GRATIS = n => ['¿De verdad es gratis?', `Sí. Una invitación por cuenta a la vez, para hasta ${n} invitados y sin tarjeta. Al pie dice «Invitación hecha gratis con Brindi». Si después necesitas más invitados, galería o enlaces personales, la pasas a un plan sin perder nada: mismo enlace, mismo diseño y las mismas respuestas.`];

export async function paginaBrindi(env, req, url, clave = '') {
  const V = VARIANTES[clave] || VARIANTES[''];
  const ruta = clave ? `/tienda/brindi/${clave}/` : '/tienda/brindi/';
  const { code, cookie } = await refDeVisita(env, req, url);
  // Quien llega desde el pie de una invitación: la cuenta nueva queda marcada con ese origen (se mide en Diversificación)
  const APP = `${OS}/brindi/${url.searchParams.get('desde') === 'invitacion' ? '?origen=invitacion' : ''}#/nuevo`;   // arma su invitación sin cuenta; el correo se pide al final
  const planes = await Promise.all(PLANES.map(async p => ({ ...p, prod: await productoPorSlug(env, p.slug) })));
  const gratis = await gratisBrindi(env);
  const faqs = gratis ? [FAQ_GRATIS(gratis.max_invitados), ...FAQ] : FAQ;
  const grupos = (await Promise.all(GRUPOS_EXTRA.map(async g => ({ ...g, items: (await Promise.all(g.items.map(async ([slug, titulo, texto]) => ({ slug, titulo, texto, prod: await productoPorSlug(env, slug) })))).filter(x => x.prod) })))).filter(g => g.items.length);
  const extras = grupos.flatMap(g => g.items);
  // Se pueden sumar a un plan en la misma compra (las mejoras no: son para quien ya tiene un plan)
  const conPlan = extras.filter(x => !/mejora/.test(x.slug));
  const org = await productoPorSlug(env, ORGANIZADOR);
  // Brindi eventos (posadas, fiestas y eventos abiertos): se explica aquí mismo, con su precio, sus ejemplos y para empezar sin cuenta
  // Una sola página para las dos (antes /tienda/cupo/): sus niveles, paquetes y álbum se ven y se compran aquí mismo
  const ev = await productosEventos(env);
  const cuPro = ev.niveles[0]?.prod, cuAlbum = ev.album?.prod;
  const evTodos = [...ev.niveles, ...ev.paquetes, ...(ev.album ? [ev.album] : [])];
  const appEventos = `${OS}/brindi/eventos?tema=${V.eventos || 'posada'}`;
  const gala = extras.find(x => x.slug === 'brindi-plantilla-premium');
  const aLaVenta = planes.some(p => p.prod);
  const rec = planes.find(p => p.recomendado);
  if (rec.prod && !BOT.test(req.headers.get('user-agent') || '')) await registrarAnalitica(env, 'view_product', { product_id: rec.prod.id, ref_code: code }, req);
  const desde = planes.filter(p => p.prod).map(p => p.prod.precio_centavos).sort((a, b) => a - b)[0];
  const ahorroOrg = org && rec.prod ? rec.prod.precio_centavos * 5 - org.precio_centavos : 0;
  const error = url.searchParams.get('error') || '';
  const elegido = url.searchParams.get('plan') || (V.plan === ORGANIZADOR && !org ? null : V.plan) || (V.eventos && (ev.niveles.find(n => n.recomendado) || ev.niveles[0])?.slug) || rec.slug;
  const msgWa = `Hola, tengo dudas sobre Brindi para ${V.evento}.`;
  const ordenDemos = V.primero ? [...V.primero.map(s => DEMOS.find(d => d[0] === s)).filter(Boolean), ...DEMOS.filter(d => !V.primero.includes(d[0]))] : DEMOS;
  // Reseñas: las de todo Brindi (sus planes viven en /tienda/brindi/), en la página general y en cada tipo de evento
  const rs = aLaVenta ? await resenasDe(env, '/tienda/brindi/') : null;
  const ld = [{ '@context': 'https://schema.org', '@type': aLaVenta ? 'Product' : 'Service', name: 'Brindi · Invitaciones digitales', ...(aLaVenta ? {} : { serviceType: 'Invitaciones digitales', areaServed: 'MX', provider: { '@type': 'Organization', name: 'Vorka México', url: 'https://vorka.mx/' } }), description: 'Invitaciones digitales con QR para bodas, XV años, cumpleaños y toda celebración: confirmaciones, control de acompañantes y acceso con QR.',
    ...(aLaVenta ? { brand: { '@type': 'Brand', name: 'Brindi' } } : {}), image: ['https://vorka.mx/assets/tienda/v3/brindi-og.jpg'],
    ...(aLaVenta ? { offers: ofertas({ ruta, centavos: planes.filter(p => p.prod).map(p => p.prod.precio_centavos) }), ...ldResenas(rs) } : {}) },
  clave ? migas(V.corta || 'Brindi', ruta, [['Brindi', '/tienda/brindi/']]) : migas('Brindi', ruta),
  { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: [...(GUIAS[clave]?.preguntas || []), ...faqs].map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a.replace(/<[^>]+>/g, '') } })) },
  { '@context': 'https://schema.org', '@type': 'HowTo', name: 'Cómo hacer tu invitación digital con Brindi', step: TUTORIAL.map(([n, t], i) => ({ '@type': 'HowToStep', position: i + 1, name: n, text: t.replace(/<[^>]+>/g, '') })) }];
  const opcion = (p, n) => `<option value="${esc(p.slug)}" data-precio="${p.precio_centavos}"${elegido === p.slug ? ' selected' : ''}>${esc(n)} · ${precio(p)}</option>`;
  const faq = ([q, a]) => `<details><summary>${esc(q)}</summary><div>${a.replaceAll(`${OS}/brindi/"`, `${APP}"`)}</div></details>`;
  // Lo que el plan Premium ya incluye no se ofrece como complemento (el diseño Gala)
  const incluido = slug => ['brindi-plantilla-premium', 'brindi-album', 'brindi-musica'].includes(slug) ? ' data-incluido-en="brindi-premium"' : '';
  // Página general: lo primero es «¿Qué vas a celebrar?». Las invitaciones abren la app con el tipo ya elegido; posada y fiesta, el editor de eventos.
  const conTipo = t => { const u = new URL(APP); u.searchParams.set('tipo', t); return u.href; };
  const IR = V.eventos ? `${OS}/brindi/eventos?tema=${V.eventos}#/nuevo` : V.tipo ? conTipo(V.tipo) : APP;   // a dónde lleva «Créala gratis» en esta página
  // En el orden en que más se buscan (autocompletado de Google México, dic-2026)
  const ORDEN_V = ['xv-anos', 'bodas', 'cumpleanos', 'baby-shower', 'bautizo', 'primera-comunion', 'graduacion', 'posadas', 'organizadores'];
  // Calculadora «Tu precio en dos preguntas»: cómo invitas (con lista o con registro abierto) y cuántas personas → una sola tarjeta
  const crearInv = V.tipo ? conTipo(V.tipo) : APP, crearReg = `${appEventos}#/nuevo`;
  const TARJ = {
    inv: [...(gratis ? [{ id: 'gratis', nombre: 'Gratis', para: 'Para una reunión pequeña, sin tarjeta', n: String(gratis.max_invitados), items: ['Tu invitación con tu diseño y tus textos', 'Un enlace y un QR para compartir', 'Mapa para llegar', 'Tus invitados confirman desde su celular', 'Al pie dice «Invitación hecha gratis con Brindi»'] }] : []),
      ...planes.map(p => ({ id: p.slug, nombre: p.nombre, para: p.para, n: p.invitados, items: p.items, prod: p.prod, rec: p.recomendado, pronto: !p.prod }))],
    reg: [{ id: 'reg-gratis', nombre: 'Gratis', para: 'Para probar y eventos chicos', n: '30', items: EV_GRATIS.slice(1, 6) },
      ...ev.niveles.map((x, i) => ({ id: x.slug, nombre: `Registro ${x.personas}`, para: x.para, n: x.personas, items: [i ? `Todo lo de Registro ${ev.niveles[i - 1].personas}, para más gente` : 'Todo lo del gratis, para más gente', ...EV_PRO.slice(0, 4)], prod: x.prod, rec: x.recomendado }))],
  };
  const pedido = url.searchParams.get('plan');
  const modo = TARJ.reg.some(t => t.id === elegido) || (V.eventos && !TARJ.inv.some(t => t.id === pedido)) ? 'reg' : 'inv';
  const defInv = TARJ.inv.some(t => t.id === elegido) ? elegido : rec.slug;
  const defReg = TARJ.reg.some(t => t.id === elegido) ? elegido : (TARJ.reg.find(t => t.rec) || TARJ.reg[0]).id;
  const tarjeta = (m, t) => `<article class="br-plan br-res${t.rec ? ' rec' : ''}" id="plan-${t.id}" data-modo="${m}"${m === modo && t.id === (m === 'inv' ? defInv : defReg) ? '' : ' hidden'}>${t.rec ? '<span class="br-sello">Recomendado</span>' : ''}
    <div class="br-res-a"><span class="br-cuando">${m === 'inv' ? 'Invitación con lista' : 'Registro abierto'} · hasta ${t.n} ${m === 'inv' ? 'invitados' : 'personas'}</span><h3>${t.nombre}</h3><p class="br-para">${t.para}</p>
    <p class="br-precio">${t.prod ? `<b>${precio(t.prod)}</b><small>un solo pago por evento</small>` : t.pronto ? '<b>Muy pronto</b>' : '<b>$0</b><small>sin tarjeta</small>'}</p>
    <div class="br-res-b"><a class="btn tinta" href="${m === 'inv' ? crearInv : crearReg}" rel="noopener">${m === 'inv' ? 'Créala gratis' : 'Arma tu evento gratis'}</a>${t.prod ? `<a class="br-ya" href="?plan=${t.id}#comprar" data-plan="${t.id}">¿Ya la armaste? Paga aquí</a>` : `<small class="br-res-n">${t.pronto ? 'Ya puedes crearla y verla en vista previa.' : 'Si después necesitas más lugares, la pasas a un plan sin perder nada.'}</small>`}</div></div>
    <ul>${t.items.map(x => `<li>${CHECK}<span>${x}</span></li>`).join('')}</ul></article>`;
  const otras = Object.entries(VARIANTES).filter(([k]) => k && k !== clave).sort(([a], [b]) => (ORDEN_V.indexOf(a) + 1 || 99) - (ORDEN_V.indexOf(b) + 1 || 99));
  return pagina({ navActual: 'catalogo', entrar: { url: `${OS}/brindi/`, app: 'Brindi' },
    titulo: V.titulo, ruta, imagen: 'https://vorka.mx/assets/tienda/v3/brindi-og.jpg', descripcion: V.descripcion, whatsappTexto: msgWa,
    head: `<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script><style>${CSS}</style>`,
    headers: cookie ? { 'set-cookie': cookie } : {},
    frames: [OS],   // demostración interactiva en el celular
    script: SCRIPT,
    cuerpo: `<div class="br">
${heroMarca('brindi', {
  titular: V.h1, apoyo: V.lead,
  // En vez del objeto genérico: tres de los diseños reales, como se ven en el celular (capturas de las demostraciones)
  objeto: `<a class="br-abanico" href="#demos" aria-label="Ver los 7 diseños y probarlos">${[['atelier', 'Atelier', 'brindi-diseno-atelier', 'Invitación con el diseño Atelier'], ['pradera', 'Pradera', 'brindi-sobre-pradera', 'Invitación Pradera cerrada en su sobre con moño, lista para abrir'], ['gala', 'Gala', 'brindi-diseno-gala', 'Invitación con el diseño Gala']].map(([k, n, img, alt]) => `<figure class="br-ab-${k}"><img src="/assets/tienda/v3/${img}.webp" alt="${alt}" width="520" height="1000"${k === 'pradera' ? ' fetchpriority="high"' : ''} decoding="async"></figure>`).join('')}<span class="br-ab-pie">Se abre como un sobre · 7 diseños</span></a>`,
  botones: `<a class="pm-btn" id="br-cta" href="${clave ? IR : '#eventos-abiertos'}"${clave ? ' rel="noopener"' : ''}>Créala gratis ${FLECHA}</a>${aLaVenta ? '<a class="pm-btn sec" href="#planes">Ver precios</a>' : ''}`,
  despues: `<p class="pm-precio">${gratis ? `<b>Gratis hasta ${gratis.max_invitados} invitados</b>${aLaVenta ? ` · después, un solo pago por evento` : ''}` : aLaVenta ? `<b>Desde ${precio({ precio_centavos: desde })}</b> un pago por evento · pagas solo cuando la quieras publicar, sin mensualidades` : 'Muy pronto a la venta. Ya puedes crear tu invitación gratis y verla en vista previa.'}</p><p class="t-ya">¿Ya tienes cuenta? <a href="${OS}/brindi/">Entra aquí</a></p>`,
})}
${indiceProducto('brindi', [...(clave === 'organizadores' ? [] : [['eventos-abiertos', 'Cómo invitar']]), ['demos', 'Pruébala'], ['como-funciona', 'Cómo funciona'], ...(GUIAS[clave] ? [['guia', V.corta]] : []), ...(clave === 'organizadores' ? [['organizadores', 'Para organizadores']] : []), ['planes', 'Precios'], ['ayuda', 'Preguntas']],
  `<a class="pm-btn" href="${APP}" rel="noopener">Créala gratis</a>`)}
${clave === 'organizadores' ? '' : `
<section class="t-sec" id="eventos-abiertos"><div class="marco">
  <div class="cab rv br-cab-c"><span class="etiqueta">Para cualquier evento</span><h2 class="h2">¿Cómo vas a invitar?</h2><p class="lead">Elige una forma. Las dos se crean gratis y quedan en tu misma cuenta.</p></div>
  <div class="br-formas">
    <article class="br-forma br-forma-inv rv"><figure class="br-forma-img"><img src="/assets/tienda/v3/brindi-diseno-pradera.webp" alt="Invitación de aniversario con flores de acuarela en un celular" width="520" height="1000" loading="lazy" decoding="async"></figure>
      <div class="br-forma-c"><span class="br-forma-t">Con lista de invitados</span><h3>Invitación con diseño</h3>
      <dl class="br-dl">${[['Quién va', 'Solo a quien tú invitas'], ['Confirman', 'Cada quien con su enlace, y los lugares que le diste'], ['En la puerta', 'Pase con QR, si lo necesitas'], ['Gratis', `Hasta ${gratis ? gratis.max_invitados : 30} invitados`]].map(([t, d]) => `<div><dt>${t}</dt><dd>${d}</dd></div>`).join('')}</dl>
      <p class="br-elige-t">¿Qué vas a celebrar?</p><div class="br-elige-l">${[['xv', 'XV años'], ['boda', 'Boda'], ['bautizo', 'Bautizo'], ['cumpleanos', 'Cumpleaños'], ['graduacion', 'Graduación'], ['aniversario', 'Aniversario'], ['otro', 'Otro']].map(([t, n]) => `<a href="${conTipo(t)}" rel="noopener">${n}</a>`).join('')}</div></div></article>
    <article class="br-forma br-forma-reg rv" style="--d:.06s"><figure class="br-forma-img"><img src="/assets/tienda/v3/brindi-registro-posada.webp" alt="Página de una posada con el botón Apartar lugar en un celular" width="520" height="1000" loading="lazy" decoding="async"></figure>
      <div class="br-forma-c"><span class="br-forma-t">Con registro abierto</span><h3>Página de tu evento</h3>
      <dl class="br-dl">${[['Quién va', 'Cualquiera con la liga'], ['Confirman', 'Apartan su lugar en segundos, sin cuenta'], ['En la puerta', 'Escaneas su entrada con QR'], ['Cover', 'La gente te paga directo a ti: Brindi no cobra comisión'], ['Gratis', 'Hasta 30 personas']].map(([t, d]) => `<div><dt>${t}</dt><dd>${d}</dd></div>`).join('')}</dl>
      <p class="br-elige-t">¿Qué organizas?</p><div class="br-elige-l">${[['posada', 'Posada'], ['fiesta', 'Fiesta'], ['fiesta', 'Taller o clase'], ['fiesta', 'Evento con cover']].map(([t, n]) => `<a href="${OS}/brindi/eventos?tema=${t}#/nuevo" rel="noopener">${n}</a>`).join('')}</div>
      <p class="br-ev-demos">Míralo como invitado: ${[['demo-posada', 'Posada'], ['demo-fiesta', 'Fiesta'], ['demo-networking', 'Evento de negocios']].map(([s, n]) => `<a href="${OS}/e/${s}" target="_blank" rel="noopener">${n}</a>`).join(' · ')}</p></div></article>
  </div>
</div></section>`}
<section class="t-sec" id="demos"><div class="marco">
  <div class="cab rv"><span class="etiqueta">Pruébala aquí</span><h2 class="h2">Ábrela como si fueras invitado</h2><p class="lead">Toca un diseño para verlo en el celular y toca el moño para abrir el sobre. Es de demostración: nada se guarda.</p></div>
  <div class="br-vivo">
  <div class="br-tel" aria-label="Ejemplo de invitación en un celular"><iframe id="br-iframe" src="${OS}/i/${V.demo}" title="Demostración de una invitación" loading="lazy"></iframe><span class="br-tel-cinta">Toca y explora · demostración</span></div>
  <div class="br-demos">${ordenDemos.map(([s, t, d, og]) => `<a class="br-demo rv${s === V.demo ? ' si' : ''}" href="${OS}/i/${s}" data-demo="${OS}/i/${s}" target="_blank" rel="noopener"><img src="${OS}/brindi/og/${og}.webp" alt="" loading="lazy" width="1200" height="630"><b>${t}</b><span>${d}</span>${og === 'gala' ? `<span class="br-demo-nota">Diseño Gala · incluido en Premium${gala ? ` o +${precio(gala.prod)} en otro plan` : ''}</span>` : ''}<span class="flecha">Ver en el celular</span></a>`).join('')}</div>
  </div>
  <div class="pm-demo-acc br-comp" style="--pm:${colorDe('brindi')}"><a class="pm-btn" id="br-abrir" href="${OS}/i/${V.demo}" target="_blank" rel="noopener">Abrir en pantalla completa</a>
    <a class="pm-btn sec" href="https://wa.me/?text=${encodeURIComponent(`Mira esta invitación de ejemplo de Brindi y ábrela como si fueras invitado: ${OS}/i/${V.demo}`)}" target="_blank" rel="noopener">${WA} Mandar por WhatsApp</a>
    <button class="pm-btn sec" type="button" data-copiar="${OS}/i/${V.demo}">Copiar liga</button></div>
</div></section>

<section class="t-sec" id="como-funciona"><div class="marco">
  <div class="cab rv"><span class="etiqueta">Cómo funciona</span><h2 class="h2">De hoy a la fiesta, así te acompaña</h2></div>
  <ol class="br-momentos">${PASOS.map(([c, t, d], i) => `<li class="rv" style="--d:${(i % 3) * .05}s"><span class="br-cuando">${c}</span><b>${t}</b><p>${d}</p></li>`).join('')}</ol>
  ${clave ? `<p class="br-tuto-fin"><a href="/tienda/brindi/#tutorial">Ver el tutorial paso a paso</a></p>` : `  <details class="br-tuto" id="tutorial"><summary><span>Ver el tutorial paso a paso</span><small>${TUTORIAL.length} pasos · 3 minutos de lectura</small></summary>
    <ol>${TUTORIAL.map(([t, d]) => `<li><b>${t}</b><p>${d.replaceAll(`${OS}/brindi/"`, `${APP}"`)}</p></li>`).join('')}</ol>
    <p class="br-tuto-fin"><a class="btn tinta" href="${APP}" rel="noopener">Empezar mi invitación gratis ${FLECHA}</a></p>
  </details>`}
</div></section>
${GUIAS[clave] ? `
<section class="t-sec" id="guia"><div class="marco">
  <div class="cab rv"><span class="etiqueta">${esc(V.corta)}</span><h2 class="h2">${esc(GUIAS[clave].titulo)}</h2><p class="lead">${esc(GUIAS[clave].intro)}</p></div>
  <div class="br-guia-g">
    <div><h3 class="h3">Qué poner</h3><ul class="br-incluir">${GUIAS[clave].incluir.map(([t, d]) => `<li class="rv"><b>${esc(t)}</b><p>${esc(d)}</p></li>`).join('')}</ul></div>
    <div><h3 class="h3">Cuándo mandarla</h3><ol class="br-tiempos">${GUIAS[clave].tiempos.map(([t, d]) => `<li class="rv"><b>${esc(t)}</b><p>${esc(d)}</p></li>`).join('')}</ol><p class="t-nota">Son sugerencias: ajústalas a tu evento.</p>
      <h3 class="h3">Dudas de ${esc(V.corta.toLowerCase())}</h3><div class="t-faq">${GUIAS[clave].preguntas.map(faq).join('')}</div></div>
  </div>
</div></section>` : ''}
${clave === 'organizadores' ? `
<section class="t-sec suave" id="organizadores"><div class="marco">
  <div class="cab rv"><span class="etiqueta">Para organizadores</span><h2 class="h2">Un servicio más para tus clientes, sin trabajo extra</h2><p class="lead"><a class="btn tinta" href="${OS}/brindi/#/organizador" rel="noopener">Entrar a mi portal de organizador ${FLECHA}</a></p></div>
  <ul class="br-ben">${[['Paquete de 5 eventos', `5 eventos Celebración${org ? ` por ${precio(org)}${ahorroOrg > 0 ? `: ahorras ${precio({ precio_centavos: ahorroOrg })} contra comprarlos uno por uno` : ''}` : ''}. Los usas cuando quieras, uno por evento.`],
    ['Gana con tu liga', `Con <a href="/tienda/puntos/">Puntos Vorka</a> tienes una liga para recomendar Brindi. Cada cliente que contrata con ella te da del 10% al 30% de lo que pagó en puntos (1 punto = $1 en la tienda), y tu cliente tiene ${PCT_REFERIDO} % de descuento en su primer pago.`],
    ['Diseños con tu marca', `Nuestro equipo diseña contigo una plantilla con tu logo, tus colores y tu tipografía para usarla con todos tus clientes. La pides desde tu <a href="${OS}/brindi/#/organizador">portal de organizador</a> y te cotizamos sin compromiso.`],
    ['Tu portal de organizador', `En <a href="${OS}/brindi/#/organizador">os.vorka.mx/brindi</a> ves tus paquetes, tu saldo de puntos y tu liga, y sigues cada pedido de diseño.`],
    ['Te ayudamos con el primero', 'Con la configuración asistida cargamos contigo la lista de invitados de tu primer evento en una videollamada de 30 minutos.']]
    .map(([t, d]) => `<li class="rv"><b>${t}</b><p>${d}</p></li>`).join('')}</ul>
</div></section>` : `
<section class="t-sec suave"><div class="marco">
  <div class="cab rv"><span class="etiqueta">Lo que la hace especial</span><h2 class="h2">Fina para tus invitados, fácil para ti</h2></div>
  <ul class="br-ben br-ben-t">${[['Se abre como un sobre', 'Tus invitados tocan el moño y el sobre se abre con el arte de tu diseño. Si es liga personal, el sobre trae su nombre.'],
    ['Confirman en un toque', 'Al bajar por la invitación aparece el botón «Confirmar asistencia». Cada quien dice cuántos van y tú lo ves al momento.'],
    ['Llegan sin perderse', 'Cada lugar trae su mapa dentro de la invitación, además de los botones para abrir Google Maps o Mapas.'],
    ['Se ve increíble', '7 diseños de autor, 21 paletas y 13 letras. Los haces tuyos sin saber de diseño.'],
    ['A la medida de tu evento', 'Padrinos, vals, misa, itinerario, mesa de regalos: pones solo lo que tu evento necesita.'],
    ['Álbum de fotos con QR', `Tus invitados suben sus fotos con un QR y tú eliges cuáles se ven. Dura 6 meses${extras.find(x => x.slug === 'brindi-album') ? ` · ${precio(extras.find(x => x.slug === 'brindi-album').prod)} o incluido en Premium` : ''}.`]].map(([t, d], k) => `<li class="rv" style="--d:${(k % 3) * .05}s"><i class="br-ico" aria-hidden="true">${ICONOS[k]}</i><b>${t}</b><p>${d}</p></li>`).join('')}</ul>
</div></section>`}

${TESTIMONIOS.length ? `
<section class="t-sec suave" id="testimonios"><div class="marco">
  <div class="cab rv"><span class="etiqueta">Lo que dicen</span><h2 class="h2">Quienes ya celebraron con Brindi</h2></div>
  <ul class="br-testi">${TESTIMONIOS.map(t => `<li class="rv"><blockquote>“${esc(t.texto)}”</blockquote><b>${esc(t.quien)}</b><small>${esc(t.evento)}</small></li>`).join('')}</ul>
</div></section>` : ''}

<section class="t-sec suave" id="planes"><div class="marco"><span id="precios-eventos" aria-hidden="true"></span>
  <div class="cab rv"><span class="etiqueta">Precios</span><h2 class="h2">Tu precio en dos preguntas</h2><p class="lead">La creas gratis y pagas solo si tu evento lo necesita: un solo pago por evento, sin mensualidades. Precios en pesos con IVA incluido.</p></div>
  <div class="br-calc" data-modo="${modo}" data-def-inv="${defInv}" data-def-reg="${defReg}">
    <div><p class="br-q-t">¿Cómo vas a invitar?</p>
      <div class="br-modos" role="group" aria-label="¿Cómo vas a invitar?">
        <button type="button" data-modo-sel="inv" aria-pressed="${modo === 'inv'}"><b>Con lista de invitados</b><span>Bodas, XV años, bautizos, cumpleaños, aniversarios</span></button>
        <button type="button" data-modo-sel="reg" aria-pressed="${modo === 'reg'}"><b>Con registro abierto</b><span>Posadas, fiestas, talleres, eventos con cover</span></button></div></div>
    <div><p class="br-q-t">¿Cuántas personas, como máximo?</p>
      <div class="br-chips" role="group" aria-label="¿Cuántas personas?">${['inv', 'reg'].map(m => TARJ[m].map(t => `<button type="button" data-ver="${t.id}" data-modo="${m}" aria-pressed="${t.id === (m === 'inv' ? defInv : defReg)}"${m === modo ? '' : ' hidden'}><span>Hasta ${t.n}</span><em>${t.prod ? precio(t.prod) : t.pronto ? 'Muy pronto' : 'Gratis'}</em></button>`).join('')).join('')}</div></div>
    <div class="br-res-l" aria-live="polite">${['inv', 'reg'].map(m => TARJ[m].map(t => tarjeta(m, t)).join('')).join('')}</div>
  </div>
  <details class="br-todos"><summary>Ver todos los precios juntos</summary><div class="br-tabla">
    ${[['inv', 'Invitación con lista', 'invitados'], ['reg', 'Registro abierto', 'personas']].map(([m, n, q]) => `<div><h3>${n}</h3><ul>${TARJ[m].map(t => `<li><span>${t.nombre} · hasta ${t.n} ${q}</span><b class="num">${t.prod ? precio(t.prod) : t.pronto ? 'Muy pronto' : 'Gratis'}</b></li>`).join('')}</ul></div>`).join('')}
  </div></details>
  ${org || ev.paquetes.length ? `<div class="br-seg"><div><b>¿Haces eventos seguido?</b><span>Paquetes para varios eventos, más baratos que comprarlos uno por uno. Para salones, planners, fotógrafos, cafés y comunidades.</span></div>
    <div class="br-evp-l">${org ? `<a class="br-evp-n" href="?plan=${ORGANIZADOR}#comprar" data-plan="${ORGANIZADOR}"><span><b>5 invitaciones Celebración</b><small>Paquete Organizador${ahorroOrg > 0 ? ` · ahorras ${precio({ precio_centavos: ahorroOrg })}` : ''}</small></span><b class="num">${precio(org)}</b></a>` : ''}${ev.paquetes.map(x => `<a class="br-evp-n" href="?plan=${x.slug}#comprar" data-plan="${x.slug}"><span><b>Registro abierto: ${esc(x.nombre)}</b><small>${esc(x.texto)} Los usas en 12 meses.</small></span><b class="num">${precio(x.prod)}</b></a>`).join('')}</div>
    ${clave === 'organizadores' ? '' : '<p class="br-org-mas"><a href="/tienda/brindi/organizadores/">Ver todo para organizadores</a></p>'}</div>` : ''}
  ${COMPARA_PAPEL && rec.prod ? `<div class="br-papel"><b>Contra la invitación impresa</b><span>Imprimir ${COMPARA_PAPEL.invitados} invitaciones con sobre: desde ${precio({ precio_centavos: COMPARA_PAPEL.impresa_centavos })}, más llevarlas una por una. Brindi Celebración, hasta 600 invitados y sin repartir nada: ${precio(rec.prod)}.</span><small>${esc(COMPARA_PAPEL.fuente)} <a href="${esc(COMPARA_PAPEL.url)}" target="_blank" rel="noopener nofollow">Ver fuente</a></small></div>` : ''}
</div></section>

${grupos.length ? `<section class="t-sec" id="complementos"><div class="marco">
  <details class="br-compl"><summary><span class="etiqueta">Complementos</span><b>Complementos opcionales</b><small>Álbum de fotos, música, más invitados, subir de plan o que lo hagamos por ti. No los necesitas para empezar.</small></summary>
  <ol class="br-como"><li><i>1</i><span>Compra con el <b>mismo correo</b> de tu cuenta de Brindi</span></li><li><i>2</i><span>Entra a tu invitación → <b>Ajustes</b></span></li><li><i>3</i><span>Toca <b>“Aplicar a este evento”</b></span></li></ol>
  <div class="br-grupos">${grupos.map(g => `<div class="br-grupo"><h3>${g.titulo}</h3>${g.items.map(x => `<div class="br-extra"><div><b>${esc(x.titulo)}</b><span>${esc(x.texto)}${x.slug === 'brindi-musica' ? ` <a href="${OS}/i/demo-boda" target="_blank" rel="noopener">Escuchar ejemplo</a>` : ''}</span></div><span class="br-extra-p"><b class="num">${precio(x.prod)}</b><a class="btn blanco chico" href="?plan=${x.slug}#comprar" data-plan="${x.slug}"${x.slug === 'brindi-album' && ev.album ? ' data-inv="brindi-album" data-reg="cupo-album"' : ''}>Agregar</a></span></div>`).join('')}</div>`).join('')}</div>
  </details>
</div></section>` : ''}

${aLaVenta || evTodos.length ? seccionCompra({ titulo: clave === 'organizadores' ? 'Compra tu paquete' : '¿Ya la armaste? Paga aquí', intro: 'Usa el mismo correo de tu cuenta de Brindi y el plan se activa solo. ¿Todavía no la haces? <a href="' + APP + '">Créala gratis primero</a>: pagas al publicar.',
  pasos: [['Eliges tu plan', 'Y si quieres, le sumas complementos en la misma compra.'], ['Pagas con tarjeta u OXXO', 'Un solo pago, sin mensualidades.'], ['Te llega tu acceso por correo', 'Entras con el botón del correo o con tu correo y un código de 6 dígitos.'], ['Terminas y publicas tu invitación', 'Y la compartes por WhatsApp.']],
  garantias: ['Pago seguro con Stripe: nunca vemos tu tarjeta', 'Si no has publicado, te devolvemos tu dinero en los primeros 10 días', 'Soporte de personas por correo y WhatsApp'],
  form: `<form class="t-form t-compra" id="form-brindi" method="post" action="/api/checkout" novalidate${attrPlanesCarrito([...planes.map(x => x.prod), org, ...evTodos.map(x => x.prod)])}>
    ${code ? `<input type="hidden" name="ref" value="${esc(code)}">` : ''}
    <div class="br-elegido" id="br-elegido" hidden><div><small>Vas a pagar</small><b id="br-el-n"></b></div><b class="num" id="br-el-p"></b><button type="button" class="br-cambiar" id="br-cambiar">Cambiar</button></div>
    <div class="t-campo" id="br-campo-slug"><label for="slug">¿Qué vas a comprar?</label><select id="slug" name="slug">
      <optgroup label="Invitación con lista (un evento)">${planes.filter(p => p.prod).map(p => opcion(p.prod, `Invitación ${p.nombre} · hasta ${p.invitados} invitados`)).join('')}</optgroup>
      ${ev.niveles.length ? `<optgroup label="Registro abierto (un evento)">${ev.niveles.map(n => opcion(n.prod, `Registro abierto · hasta ${n.personas} personas`)).join('')}</optgroup>` : ''}
      ${org || ev.paquetes.length ? `<optgroup label="Paquetes para varios eventos">${org ? opcion(org, 'Paquete Organizador · 5 invitaciones Celebración') : ''}${ev.paquetes.map(x => opcion(x.prod, `Registro abierto · ${x.nombre}`)).join('')}</optgroup>` : ''}
      ${extras.length || ev.album ? `<optgroup label="Complementos">${extras.map(x => opcion(x.prod, x.slug === 'brindi-album' ? 'Álbum de fotos con QR · para una invitación' : x.titulo)).join('')}${ev.album ? opcion(ev.album.prod, 'Álbum de fotos con QR · para un evento con registro') : ''}</optgroup>` : ''}</select></div>
    ${conPlan.length ? `<fieldset class="br-suma" id="br-suma" hidden><legend>¿Le agregas algo a tu plan? <small>(opcional)</small></legend>
      <details class="br-suma-d"><summary>Ver complementos: álbum, música, más invitados…</summary>${conPlan.map(x => `<label class="t-casilla"><input type="checkbox" name="extra" value="${esc(x.slug)}" data-precio="${x.prod.precio_centavos}"${incluido(x.slug)}><span><b>${esc(x.titulo)}</b> · ${precio(x.prod)}</span></label>`).join('')}
</details>
      <p class="br-total">Total: <b class="num" id="br-total"></b></p></fieldset>` : ''}
    <div class="t-campo"><label for="nombre">Tu nombre</label><input id="nombre" name="nombre" type="text" autocomplete="name" required minlength="2" maxlength="120"></div>
    <div class="t-campo"><label for="email">Tu correo</label><input id="email" name="email" type="email" autocomplete="email" inputmode="email" required maxlength="254"><small class="t-ayuda">Aquí te llega tu acceso. Si ya creaste tu invitación o tu evento, usa ese mismo correo y se activa solo.</small></div>
    <label class="t-casilla"><input type="checkbox" name="terminos" value="on" required><span>Acepto los <a href="/legal/terminos/" target="_blank">términos</a>, las <a href="/legal/brindi/" target="_blank">condiciones de Brindi</a> (y las de <a href="/legal/cupo/" target="_blank">eventos con registro</a>, si compras para uno) y el <a href="/legal/brindi/privacidad/" target="_blank">aviso de privacidad de Brindi</a>.</span></label>
    <p class="t-error" id="error-compra" role="alert"${error ? '' : ' hidden'}>${esc(error)}</p>
    <button class="btn acento" type="submit" id="btn-compra">Ir a pagar ${FLECHA}</button>
    <p class="t-pago">${CANDADO_PAGO}<span><b>Pago 100% protegido</b> · Tarjeta u OXXO con Stripe</span></p>
  </form>` }) : ''}

${seccionResenas(rs, { titulo: 'Lo que dicen quienes ya usaron Brindi' })}
${seccionFaq({ titulo: 'Lo que más nos preguntan', whatsappTexto: msgWa, items: faqs.slice(0, clave ? 4 : VISIBLES_FAQ).map(faq).join(''), pie: clave ? `<p class="br-tuto-fin"><a href="/tienda/brindi/#ayuda">Ver todas las preguntas sobre Brindi</a></p>` : `<details class="br-mas"><summary>Más preguntas</summary><div class="t-faq">${faqs.slice(VISIBLES_FAQ).map(faq).join('')}</div></details>` })}

<section class="t-sec"><div class="marco">
  <nav class="br-tipos" aria-label="Brindi por tipo de evento"><b>Brindi para:</b>${otras.map(([k, v]) => `<a href="/tienda/brindi/${k}/">${esc(v.corta)}</a>`).join('')}<a href="/tienda/brindi/#eventos-abiertos">Eventos con registro</a>${clave ? '<a href="/tienda/brindi/">Todas las celebraciones</a>' : ''}</nav>
  <div class="br-confianza">${[['Pago seguro', 'Stripe procesa el pago; nunca vemos tu tarjeta. Factura disponible escribiendo a hola@vorka.mx.'], ['Tus datos, tuyos', 'Invitaciones fuera de Google por defecto, enlaces con códigos aleatorios y borrado cuando tú quieras.'],
    ['Soporte de personas', 'Escríbenos desde tu panel o a hola@vorka.mx. Respondemos en horario laboral de México.'], ['Respaldo', `Brindi es una marca desarrollada por Vorka México. ${IMPACTO}`]].map(([t, d]) => `<div><b>${t}</b><p>${d}</p></div>`).join('')}</div>
  <div class="br-cierre"><p>${V.eventos ? '<b>Arma tu posada gratis y ve cómo queda.</b> Gratis hasta 30 personas, sin tarjeta.' : '<b>Créala gratis y ve cómo queda.</b> Pagas solo cuando la quieras publicar.'}</p><a class="pm-btn" href="${IR}" rel="noopener">Créala gratis ${FLECHA}</a></div>
  <p class="t-nota t-legal"><a href="/legal/brindi/">Condiciones de Brindi</a> · <a href="/legal/brindi/privacidad/">Aviso de privacidad</a> · <a href="/legal/brindi/privacidad-invitados/">Privacidad para invitados</a> · <a href="/legal/reembolsos/">Reembolsos</a> · Hecha con Brindi · Powered by vorka.mx</p>
</div></section>
<div class="t-barra br-barra" id="barra-brindi" data-ocultar="#form-brindi"><div><b>Créala gratis</b><small>${V.eventos ? 'Gratis hasta 30 personas' : 'Pagas solo al publicar'}</small></div><a class="btn tinta chico" href="${IR}" rel="noopener">Empezar ${FLECHA}</a></div>
</div>`,
  });
}

const CSS = `${CSS_MARCA}${CSS_SECCIONES}${planesParejos('br')}
/* Marca de producto: blanco, tinta y un solo color (el vino de Brindi); en oscuro el vino se aclara con la tinta del tema */
.br{--pm:#8A2E4A;--br-vino:#8A2E4A;--br-vino-t:color-mix(in srgb,#8A2E4A 70%,var(--fg));--br-champan:var(--bg-2);--br-oro:var(--br-vino-t)}
.pm-precio{margin:16px 0 0;font-size:15px;color:var(--fg-2)}.pm-precio b{font-size:22px;color:var(--fg);letter-spacing:-.02em}
.br .t-sec{padding-top:clamp(64px,8vw,96px)}
.br .etiqueta{color:var(--br-vino-t)}.br .etiqueta::before{background:var(--br-vino)}
.br .btn.tinta,.br #form-brindi .btn.acento{background:var(--br-vino);color:#fff;box-shadow:0 12px 28px -14px var(--br-vino)}
.br-guia-g{display:grid;gap:28px}@media(min-width:900px){.br-guia-g{grid-template-columns:1fr 1fr;gap:48px}}
.br-incluir,.br-tiempos{list-style:none;margin:12px 0 0;padding:0;display:grid;gap:14px}
.br-incluir li,.br-tiempos li{border-left:3px solid var(--br-vino);padding:2px 0 2px 14px}.br-incluir p,.br-tiempos p{margin:4px 0 0;color:var(--fg-2)}
.br-guia-g .h3{margin:0}.br-guia-g .t-faq{margin-top:12px}.br-guia-g .t-nota{margin:10px 0 24px}
/* inicio: tres diseños reales en abanico */
.br-abanico{position:relative;display:block;justify-self:center;width:100%;max-width:520px;aspect-ratio:1/1.02;border-radius:28px;background:color-mix(in srgb,var(--br-vino) 7%,var(--bg-2));overflow:hidden;text-decoration:none;color:inherit}
.br-abanico figure{position:absolute;margin:0;top:9%;width:40%;border:6px solid #1f1a1d;border-radius:26px;overflow:hidden;background:#fff;box-shadow:0 30px 60px -28px rgba(31,26,29,.6);transition:transform .5s cubic-bezier(.2,.7,.2,1)}
.br-abanico img{display:block;width:100%;height:auto;aspect-ratio:520/1000;object-fit:cover;object-position:top}
.br-ab-atelier{left:7%;transform:rotate(-8deg) translateY(16px)}.br-ab-gala{right:7%;transform:rotate(8deg) translateY(16px)}
.br-ab-pradera{left:50%;width:44%!important;top:6%!important;z-index:2;transform:translateX(-50%)}
.br-abanico:hover .br-ab-atelier{transform:rotate(-11deg) translate(-8px,10px)}.br-abanico:hover .br-ab-gala{transform:rotate(11deg) translate(8px,10px)}
.br-ab-pie{position:absolute;left:0;right:0;bottom:16px;text-align:center;font-size:14px;font-weight:700;color:var(--br-vino-t)}
@media(max-width:959px){.br-abanico{max-width:400px}}
@media(prefers-reduced-motion:reduce){.br-abanico figure{transition:none}}
/* el celular con la demostración, junto a los ejemplos */
.br-comp{margin-top:20px}
.br-vivo{display:grid;gap:32px;align-items:start}.br-vivo>*{min-width:0}
@media(min-width:960px){.br-vivo{grid-template-columns:340px 1fr;gap:48px}.br-vivo .br-demos{grid-template-columns:repeat(2,1fr)}}
.br-tel{position:relative;justify-self:center;width:min(340px,86vw);aspect-ratio:9/18.5;border:10px solid #1f1a1d;border-radius:44px;overflow:hidden;background:var(--card);box-shadow:0 40px 80px -30px rgba(31,26,29,.55)}@media(min-width:960px){.br-tel{position:sticky;top:80px}}
.br-tel iframe{width:100%;height:100%;border:0;display:block}
.br-tel-cinta{position:absolute;left:50%;bottom:12px;transform:translateX(-50%);background:rgba(31,26,29,.85);color:#fff;font-size:12px;font-weight:700;padding:6px 12px;border-radius:999px;white-space:nowrap;pointer-events:none}
.br-ben{list-style:none;padding:0;margin:0;display:grid;gap:16px;grid-template-columns:repeat(auto-fill,minmax(min(100%,300px),1fr))}
.br-ev-demos{margin:26px 0 0;color:var(--fg-2)}.br-ev-demos a{color:var(--br-vino-t);font-weight:700}
.br-ben{gap:28px 36px}.br-ben li{border-top:2px solid var(--br-vino);padding:18px 0 0}.br-ben b{display:block;font-size:19px;letter-spacing:-.02em;margin:0 0 6px}.br-ben p{margin:0;color:var(--fg-2);line-height:1.55}
/* el camino por momentos: línea de tiempo en celular, 3 columnas en compu */
.br-momentos{list-style:none;margin:0;padding:0;display:grid;gap:0}
.br-momentos li{position:relative;padding:0 0 30px 26px;border-left:2px solid color-mix(in srgb,var(--br-vino) 30%,transparent)}.br-momentos li:last-child{padding-bottom:0;border-left-color:transparent}
.br-momentos li::before{content:"";position:absolute;left:-7px;top:4px;width:12px;height:12px;border-radius:50%;background:var(--bg);border:2px solid var(--br-vino)}
.br-cuando{display:block;color:var(--br-vino-t);font-weight:700;font-size:14px;margin-bottom:4px}.br-momentos b{display:block;font-size:19px;letter-spacing:-.02em}.br-momentos p{margin:6px 0 0;color:var(--fg-2);line-height:1.55}
@media(min-width:900px){.br-momentos{grid-template-columns:repeat(3,1fr);gap:40px 36px}.br-momentos li{border-left:0;border-top:2px solid color-mix(in srgb,var(--br-vino) 30%,transparent);padding:22px 0 0}.br-momentos li:last-child{border-top-color:color-mix(in srgb,var(--br-vino) 30%,transparent)}.br-momentos li::before{left:0;top:-7px}}
.br-demos{display:grid;gap:16px;grid-template-columns:repeat(auto-fill,minmax(min(100%,240px),1fr))}
.br-demo{align-content:start}.br-vivo+.br-comp{justify-content:center;margin-top:28px}.br-comp .pm-btn{min-height:44px}
.br-demo.si{border-color:var(--br-vino);box-shadow:0 0 0 1.5px var(--br-vino)}
@media(max-width:959px){.br-demos{display:flex;overflow-x:auto;scroll-snap-type:x mandatory;gap:12px;margin:0 calc(-1*var(--pad,20px));padding:4px var(--pad,20px) 8px;scrollbar-width:none}.br-demos::-webkit-scrollbar{display:none}.br-demo{flex:0 0 74%;scroll-snap-align:center}.br-vivo{gap:24px}.br-vivo .br-demos{order:-1}}
.br-demo{display:grid;gap:4px;background:var(--card);border-radius:18px;overflow:hidden;text-decoration:none;color:inherit;border:1px solid var(--line);padding-bottom:14px}
.br-demo img{width:100%;height:auto;aspect-ratio:1200/630;object-fit:cover}.br-demo b,.br-demo span{padding:0 16px}.br-demo b{font-size:16px;margin-top:8px}.br-demo span{color:var(--fg-2);font-size:14px}.br-demo .flecha{color:var(--br-vino-t);font-weight:700}
.br-planes{display:grid;gap:16px;align-items:start}
/* la tarjeta Gratis va a lo ancho: gana a planesParejos (display:flex!important en .br-plan) con un selector más específico */
.br-plan.br-plan-gratis{display:grid!important;gap:14px;margin:0 0 16px;align-items:center}.br-plan.br-plan-gratis ul{margin:0}.br-plan.br-plan-gratis .btn{justify-self:start}
@media(min-width:900px){.br-plan.br-plan-gratis{grid-template-columns:1fr 1.6fr auto;gap:28px}.br-plan.br-plan-gratis ul{columns:2;column-gap:22px}.br-plan.br-plan-gratis ul li{break-inside:avoid}}
@media(min-width:700px){.br-planes{grid-template-columns:repeat(2,1fr);gap:22px}}
.br-plan{position:relative;background:var(--card);border:1.5px solid var(--line);border-radius:22px;padding:24px;display:grid;gap:8px}
.br-plan.rec{border-color:var(--br-vino-t);box-shadow:0 24px 50px -28px rgba(138,46,74,.6)}
.br-sello{position:absolute;top:-12px;left:24px;background:var(--br-vino);color:#fff;font-size:12px;font-weight:800;padding:4px 12px;border-radius:999px;letter-spacing:.04em}
.br-plan h3{font-weight:800;font-size:26px;letter-spacing:-.035em;margin:4px 0 0}.br-para{color:var(--fg-2);margin:0}
.br-precio{margin:6px 0 0;display:flex;align-items:baseline;gap:8px}.br-precio b{font-size:34px;letter-spacing:-.02em}.br-precio small{color:var(--fg-2)}
.br-inv{margin:0;color:var(--fg)}.br-plan ul{list-style:none;padding:0;margin:8px 0 12px;display:grid;gap:8px}.br-plan li{display:flex;gap:8px;align-items:flex-start;font-size:15px}.br-plan li svg{flex:none;width:18px;height:18px;margin-top:3px;color:var(--br-vino-t)}.br-plan li span{min-width:0}
.br-tuto{margin-top:18px;background:var(--card);border:1px solid var(--line);border-radius:18px;padding:0 20px}
.br-tuto summary{cursor:pointer;list-style:none;padding:18px 0;display:flex;flex-wrap:wrap;align-items:baseline;gap:4px 12px;font-weight:700;font-size:15.5px;color:var(--br-vino-t)}
.br-tuto summary::-webkit-details-marker{display:none}.br-tuto summary span::after{content:" ↓"}.br-tuto[open] summary span::after{content:" ↑"}.br-tuto summary small{font-weight:500;color:var(--fg-2);font-size:14px}
.br-tuto ol{margin:0;padding:0 0 4px 22px;display:grid;gap:14px}.br-tuto li::marker{color:var(--br-vino-t);font-weight:800}.br-tuto li b{display:block;font-size:16px}.br-tuto li p{margin:2px 0 0;color:var(--fg-2)}
.br-tuto-fin{margin:18px 0 20px}
.br-guia{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin:0 0 18px}.br-guia>b{margin-right:4px}
.br-guia button{display:grid;text-align:left;gap:1px;padding:8px 14px;border-radius:14px;border:1.5px solid var(--line-2);background:var(--card);font:inherit;cursor:pointer;color:var(--fg)}
.br-guia button span{font-size:13px;color:var(--fg-2)}.br-guia button em{font-style:normal;font-weight:700}.br-guia button.si{border-color:var(--br-vino-t);box-shadow:0 0 0 3px color-mix(in srgb,var(--br-vino) 15%,transparent)}
.br-plan.si{outline:3px solid var(--br-vino);outline-offset:3px}
.br-gratis{margin:18px 0 0;color:var(--fg-2)}.br-gratis a{color:var(--br-vino-t);font-weight:700}
.br-org{margin-top:16px;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px;background:var(--card);border:1px dashed var(--line-2);border-radius:16px;padding:16px 18px}
.br-org b{display:block}.br-org span{color:var(--fg-2);font-size:15px}
.pm-ctas:has(.br-elige){display:block}.br-elige{max-width:560px}.br-elige-t{margin:0 0 10px;font-weight:700;font-size:18px}
.br-elige-l{display:flex;flex-wrap:wrap;gap:8px}.br-elige-l a{display:inline-flex;align-items:center;min-height:44px;padding:0 16px;border-radius:999px;border:1px solid var(--line-2);background:var(--card);color:inherit;text-decoration:none;font-weight:600;font-size:15px;transition:border-color .15s,background .15s}
.br-elige-l a:hover{border-color:var(--pm);background:color-mix(in srgb,var(--pm) 6%,var(--card))}
.br-elige-p{display:inline-block;margin-top:12px;font-size:15px;color:var(--fg-2)}
.br-como{list-style:none;padding:0;margin:0 0 20px;display:flex;flex-wrap:wrap;gap:8px}
.br-como li{background:var(--br-champan);border-radius:12px;padding:10px 14px;font-size:15px;display:flex;align-items:center;gap:8px}.br-como li>i{flex:none;font-style:normal;font-weight:800;display:grid;place-items:center;width:22px;height:22px;border-radius:50%;background:var(--br-vino);color:#fff;font-size:12px}
.br-grupos{display:grid;gap:18px}
@media(min-width:900px){.br-grupos{grid-template-columns:repeat(3,1fr);align-items:start}}
.br-grupo h3{font-size:15.5px;margin:0 0 10px}
.br-extra{background:var(--card);border-radius:16px;padding:16px;display:grid;gap:10px;border:1px solid var(--line);margin-bottom:10px}.br-extra b{display:block;font-size:16px}.br-extra span{color:var(--fg-2);font-size:14px}
.br-extra-p{display:flex;align-items:center;justify-content:space-between;gap:10px}.br-extra-p b{color:var(--fg);font-size:16px}
.br-suma{border:1px solid var(--line);border-radius:14px;padding:12px 14px;margin:0;display:grid;gap:8px}.br-suma legend{font-weight:700;padding:0 4px}.br-suma legend small{font-weight:500;color:var(--fg-2)}.br-suma .t-casilla{margin:0}.br-total{margin:4px 0 0;font-size:15px}.br-total b{font-size:16px}
.br-ya{justify-self:center;font-size:14px;color:var(--fg-2);text-decoration:underline;text-underline-offset:3px}
.br-org-a{display:flex;flex-wrap:wrap;gap:8px}
.br-demo-nota{font-size:13px!important;color:var(--br-vino-t)!important;font-weight:600}
.br-testi{list-style:none;padding:0;margin:0;display:grid;gap:14px;grid-template-columns:repeat(auto-fill,minmax(260px,1fr))}.br-testi li{background:var(--card);border:1px solid var(--line);border-radius:18px;padding:20px}.br-testi blockquote{margin:0 0 10px;font-size:17px;line-height:1.4}.br-testi small{display:block;color:var(--fg-2)}
.br-papel{margin-top:16px;display:grid;gap:4px;background:var(--card);border:1px solid var(--line);border-radius:16px;padding:16px 18px}.br-papel small{color:var(--fg-2)}
.br-compl>summary{cursor:pointer;list-style:none;display:grid;gap:6px;padding:4px 0 8px}.br-compl>summary::-webkit-details-marker{display:none}.br-compl>summary b{font-size:clamp(22px,3vw,28px);letter-spacing:-.02em;color:var(--fg)}.br-compl>summary b::after{content:" ↓";color:var(--br-vino-t)}.br-compl[open]>summary b::after{content:" ↑"}.br-compl>summary small{color:var(--fg-2);font-size:15px}.br-compl[open]>summary{margin-bottom:18px}
.br-cupo{margin:0 0 22px}.br-cupo .h2{margin:0 0 12px}.br-org{display:grid;gap:10px;grid-template-columns:repeat(auto-fit,minmax(240px,1fr))}.br-org a{display:block;padding:16px 18px;border:1px solid var(--borde,rgba(0,0,0,.12));border-radius:14px;text-decoration:none;color:inherit;background:var(--bg-2,transparent)}.br-org a:hover{border-color:var(--br-vino-t)}.br-org b{display:block;color:var(--br-vino-t);margin-bottom:4px}.br-org span{color:var(--fg-2);font-size:.95em}.br-org-mas{margin:10px 0 0}.br-org-mas a{color:var(--br-vino-t);font-weight:700}
.br-tipos{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin:0 0 22px}.br-tipos a{border:1px solid var(--line-2);border-radius:999px;padding:6px 12px;font-size:14px;color:var(--fg);text-decoration:none}
.br-barra.oculta{transform:translateY(140%);opacity:0;pointer-events:none}
.br-mas{margin-top:10px}.br-mas>summary{cursor:pointer;font-weight:700;color:var(--br-vino-t);padding:10px 0}
.br-confianza{display:grid;gap:20px;grid-template-columns:repeat(auto-fill,minmax(min(100%,240px),1fr))}.br-confianza div{border-top:2px solid var(--br-vino);padding-top:10px}.br-confianza p{margin:4px 0 0;color:var(--fg-2);font-size:15px}
.br-cierre{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:16px 24px;margin:40px 0 8px;padding:28px;border-radius:24px;background:var(--bg-2)}.br-cierre p{margin:0;font-size:15.5px;color:var(--fg-2);max-width:36em}.br-cierre b{color:var(--fg)}
.br-cierre .pm-btn{color:#fff}
/* Títulos de sección centrados, como en las demás páginas de producto */
.br .cab{text-align:center;margin-left:auto;margin-right:auto;max-width:760px}.br .cab .etiqueta{justify-content:center}.br .cab .lead{margin-left:auto;margin-right:auto}
.br-ben.br-ben-t li{border:1px solid var(--line);border-radius:22px;background:var(--card);padding:24px}
.br-ico{display:grid;place-items:center;width:44px;height:44px;border-radius:14px;margin-bottom:14px;background:color-mix(in srgb,var(--br-vino) 9%,var(--card));color:var(--br-vino-t)}.br-ico svg{width:22px;height:22px}
.br-suma-d>summary{cursor:pointer;color:var(--br-vino-t);font-weight:600;font-size:15px;padding:6px 0;min-height:36px}.br-suma-d[open]>summary{margin-bottom:6px}.br-suma-d .t-casilla{margin:0 0 8px}
/* ¿Cómo vas a invitar? Dos tarjetas que se distinguen a simple vista: imagen real, renglones cortos y por qué evento empiezas */
.br-cab-c{text-align:center;margin-left:auto;margin-right:auto}.br-cab-c .etiqueta{justify-content:center}.br-cab-c .lead{margin-left:auto;margin-right:auto}
.br .br-forma{padding:0;overflow:hidden;gap:0;border-radius:26px}
.br-forma-img{margin:0;height:230px;overflow:hidden;display:grid;justify-items:center;align-items:start;padding-top:26px}
.br-forma-inv .br-forma-img{background:color-mix(in srgb,var(--br-vino) 9%,var(--bg-2))}.br-forma-reg .br-forma-img{background:#F6EEDF}
.br-forma-img img{width:190px;height:auto;border:6px solid #1f1a1d;border-radius:28px;box-shadow:0 30px 50px -26px rgba(31,26,29,.55);transform:rotate(-3deg)}.br-forma-reg .br-forma-img img{transform:rotate(3deg)}
.br-forma-c{padding:22px clamp(20px,3vw,28px) 26px;display:flex;flex-direction:column;gap:6px;flex:1}
.br-forma-t{font-size:14px;font-weight:700;color:var(--br-vino-t)}
.br-dl{margin:10px 0 14px;display:grid}.br-dl>div{display:grid;grid-template-columns:7.5em 1fr;gap:12px;padding:9px 0;border-top:1px solid var(--line)}
.br-dl dt{color:var(--fg-2);font-size:14px}@media(max-width:520px){.br-dl>div{grid-template-columns:6.2em 1fr;gap:10px}.br-forma-img{height:200px}.br-forma-img img{width:170px}}.br-dl dd{margin:0;font-weight:600;font-size:15px}
.br-forma .br-elige-t{font-size:15px;margin:4px 0 8px}.br-forma .br-elige-l a{min-height:40px;font-size:14px;padding:0 14px}
.br-forma .br-elige-l a:hover{border-color:var(--br-vino)}
/* Dos formas de invitar */
.br-formas{display:grid;gap:18px}@media(min-width:900px){.br-formas{grid-template-columns:1fr 1fr;gap:22px}}
.br-forma{background:var(--card);border:1.5px solid var(--line);border-radius:22px;padding:clamp(20px,3vw,28px);display:flex;flex-direction:column;gap:10px}
.br-forma h3{font-weight:800;font-size:24px;letter-spacing:-.03em;margin:0}.br-forma>p{margin:0;color:var(--fg-2);line-height:1.55}
.br-forma ul{list-style:none;padding:0;margin:6px 0 10px;display:grid;gap:8px;flex:1 0 auto;align-content:start}.br-forma li{display:flex;gap:8px;font-size:15px}.br-forma li svg{flex:none;width:18px;height:18px;margin-top:3px;color:var(--br-vino-t)}
.br-forma .btn{align-self:flex-start}.br-forma .br-ev-demos{margin:6px 0 0;font-size:14px}
/* Calculadora de precio */
.br .br-plan[hidden],.br .br-chips [hidden]{display:none!important}
.br-calc{display:grid;gap:24px;background:var(--card);border:1.5px solid var(--line);border-radius:26px;padding:clamp(18px,3vw,30px)}
.br-q-t{margin:0 0 10px;font-weight:700;font-size:17px}
.br-modos{display:grid;gap:10px}@media(min-width:640px){.br-modos{grid-template-columns:1fr 1fr}}
.br-modos button,.br-chips button{display:grid;gap:2px;text-align:left;border:1.5px solid var(--line-2);background:var(--bg);font:inherit;color:var(--fg);cursor:pointer;min-height:44px;transition:border-color .15s,background .15s}
.br-modos button{padding:14px 16px;border-radius:16px}.br-modos button b{font-size:17px}.br-modos button span{font-size:14px;color:var(--fg-2)}
.br-chips{display:flex;flex-wrap:wrap;gap:8px}.br-chips button{padding:8px 16px;border-radius:14px}.br-chips button span{font-weight:700}.br-chips button em{font-style:normal;font-size:13px;color:var(--fg-2)}
.br-modos button[aria-pressed=true],.br-chips button[aria-pressed=true]{border-color:var(--br-vino);background:color-mix(in srgb,var(--br-vino) 7%,var(--card));box-shadow:0 0 0 1.5px var(--br-vino)}
.br .br-res{border-color:var(--br-vino-t);background:var(--bg)}
.br-res-a{display:grid;gap:8px}.br .br-res .br-precio{flex-wrap:wrap;gap:2px 10px}.br .br-res .br-precio b{white-space:nowrap}.br-res-b{display:flex;flex-wrap:wrap;align-items:center;gap:10px 16px;margin-top:8px}.br-res-b .br-ya{justify-self:auto}.br-res-n{color:var(--fg-2)}
@media(min-width:800px){.br .br-res{display:grid!important;grid-template-columns:1fr 1.15fr;gap:8px 40px;align-items:start;padding:28px}.br-res>ul{margin:4px 0 0}}
.br-todos{margin-top:14px}.br-todos>summary{cursor:pointer;font-weight:700;color:var(--br-vino-t);padding:10px 0;min-height:44px}
.br-tabla{display:grid;gap:18px;background:var(--card);border:1px solid var(--line);border-radius:18px;padding:18px 20px}@media(min-width:800px){.br-tabla{grid-template-columns:1fr 1fr;gap:36px}}
.br-tabla h3{font-size:16px;margin:0 0 4px}.br-tabla ul{list-style:none;margin:0;padding:0}.br-tabla li{display:flex;justify-content:space-between;gap:12px;padding:9px 0;border-bottom:1px solid var(--line);font-size:15px}.br-tabla li:last-child{border-bottom:0}
.br-seg{margin-top:16px;display:grid;gap:12px;background:var(--card);border:1px solid var(--line);border-radius:22px;padding:20px 22px}.br-seg>div>b{display:block;font-size:18px;margin-bottom:2px}.br-seg>div>span{color:var(--fg-2)}
@media(min-width:900px){.br-seg .br-evp-l{grid-template-columns:repeat(2,1fr)}}.br-seg .br-org-mas{margin:0}
/* Compra: lo elegido, con «Cambiar» */
.br-elegido{display:flex;align-items:center;gap:8px 14px;flex-wrap:wrap;padding:12px 16px;border:1.5px solid var(--br-vino);border-radius:14px;background:color-mix(in srgb,var(--br-vino) 5%,var(--card))}
.br-elegido>div{flex:1;min-width:12em}.br-elegido small{display:block;color:var(--fg-2);font-size:13px}.br-elegido .num{font-size:18px}
.br-cambiar{background:none;border:0;padding:0 4px;font:inherit;color:var(--br-vino-t);font-weight:700;text-decoration:underline;text-underline-offset:3px;cursor:pointer;min-height:44px}
/* Precios de eventos con registro (antes /tienda/cupo/) */
.br-evp{display:grid;gap:18px;align-items:start}@media(min-width:900px){.br-evp{grid-template-columns:.85fr 1.15fr;column-gap:22px}}
.br-evp-c{position:relative;background:var(--card);border:1.5px solid var(--line);border-radius:22px;padding:24px;display:grid;gap:8px}.br-evp-c.rec{border-color:var(--br-vino)}
.br-evp-c h3{font:800 24px/1.1 system-ui,-apple-system,sans-serif;letter-spacing:-.02em;margin:0}
.br-evp-c ul{list-style:none;padding:0;margin:8px 0 12px;display:grid;gap:8px}.br-evp-c li{display:flex;gap:8px;align-items:flex-start;font-size:15px}.br-evp-c li svg{flex:none;width:18px;height:18px;margin-top:3px;color:var(--br-vino-t)}
.br-evp-l{display:grid;gap:10px;margin:6px 0}
.br-evp-n{display:flex;justify-content:space-between;align-items:center;gap:12px;padding:12px 14px;border-radius:14px;border:1px solid var(--line);background:var(--bg-2);text-decoration:none;color:var(--fg)}
.br-evp-n.dest{border:2px solid var(--br-vino);background:var(--card)}.br-evp-n small{display:block;color:var(--fg-2);font-size:13px}.br-evp-n .num{font-size:19px;white-space:nowrap}
.br-evp-x{display:grid;gap:18px;margin-top:18px}@media(min-width:900px){.br-evp-x{grid-template-columns:1fr 1fr}}
.br-evp-x>div{background:var(--card);border:1.5px solid var(--line);border-radius:22px;padding:22px;display:grid;gap:6px;align-content:start}.br-evp-x>div>span{color:var(--fg-2)}`;

const SCRIPT = `(function(){
  // Tocar un diseño lo abre en el celular de la página (con Ctrl/⌘ se abre aparte, como cualquier liga)
  var ifr=document.getElementById('br-iframe');
  if(ifr) document.querySelectorAll('[data-demo]').forEach(function(a){ a.addEventListener('click',function(e){
    if(e.metaKey||e.ctrlKey||e.shiftKey) return; e.preventDefault();
    ifr.src=a.dataset.demo; document.querySelectorAll('[data-demo]').forEach(function(x){ x.classList.toggle('si', x===a); });
    var c=document.querySelector('.br-comp [data-copiar]'), o=document.getElementById('br-abrir'); if(c) c.dataset.copiar=a.dataset.demo; if(o) o.href=a.dataset.demo;
    var r=ifr.getBoundingClientRect(); if(r.top<0||r.bottom>innerHeight) ifr.parentNode.scrollIntoView({behavior:'smooth',block:'center'});
  }); });
  // La barra fija la maneja barra-compra.js (se esconde con el formulario de pago: data-ocultar)
  // Calculadora: cómo invitas + cuántas personas → se ve una sola tarjeta con su precio
  var calc=document.querySelector('.br-calc');
  if(calc){ var modo=calc.dataset.modo, sel={inv:calc.dataset.defInv, reg:calc.dataset.defReg};
    var pintar=function(){
      [].forEach.call(calc.querySelectorAll('[data-modo-sel]'),function(b){ b.setAttribute('aria-pressed', String(b.dataset.modoSel===modo)); });
      [].forEach.call(calc.querySelectorAll('[data-ver]'),function(b){ b.hidden=b.dataset.modo!==modo; b.setAttribute('aria-pressed', String(b.dataset.ver===sel[modo])); });
      [].forEach.call(calc.querySelectorAll('.br-res'),function(t){ t.hidden=t.id!=='plan-'+sel[modo]; });
      // El álbum de los complementos: el de invitación o el de registro, según lo elegido aquí
      [].forEach.call(document.querySelectorAll('a[data-reg]'),function(a){ var v=modo==='reg'?a.dataset.reg:a.dataset.inv; a.dataset.plan=v; a.href='?plan='+v+'#comprar'; });
    };
    calc.addEventListener('click',function(e){ var b=e.target.closest('[data-modo-sel],[data-ver]'); if(!b) return; if(b.dataset.modoSel) modo=b.dataset.modoSel; else sel[modo]=b.dataset.ver; pintar(); });
    pintar(); }
  var f=document.getElementById('form-brindi'); if(!f||!window.fetch) return;
  document.querySelectorAll('[data-plan]').forEach(function(a){ a.addEventListener('click',function(e){ var s=document.getElementById('slug'); if(!s) return; e.preventDefault(); s.value=a.dataset.plan; s.dispatchEvent(new Event('change')); document.getElementById('comprar').scrollIntoView({behavior:'smooth'}); setTimeout(function(){ f.nombre.focus({preventScroll:true}); },500); }); });
  // Complementos en la misma compra: solo cuando lo elegido es un plan
  var suma=document.getElementById('br-suma'), tot=document.getElementById('br-total');
  // Arriba del formulario solo se ve lo que eligió («Vas a pagar: … · Cambiar»); la lista completa, si toca «Cambiar»
  var res=document.getElementById('br-elegido'), campo=document.getElementById('br-campo-slug');
  function resumen(){ if(!res) return; var o=f.slug.options[f.slug.selectedIndex]; if(!o) return; var t=o.textContent.split(' · '); var p=t.pop();
    document.getElementById('br-el-n').textContent=t.join(' · '); document.getElementById('br-el-p').textContent=p; }
  if(res&&campo){ res.hidden=false; campo.hidden=true; resumen();
    document.getElementById('br-cambiar').addEventListener('click',function(){ res.hidden=true; campo.hidden=false; f.slug.focus(); }); }
  function esPlan(){ return /^brindi-(intimo|esencial|celebracion|premium)$/.test(f.slug.value); }
  function extrasElegidos(){ return suma&&esPlan()?[].slice.call(suma.querySelectorAll('input[name=extra]:checked')):[]; }
  function precioDe(){ var o=f.slug.options[f.slug.selectedIndex]; return o?+o.dataset.precio||0:0; }
  function total(){ if(!suma) return; suma.hidden=!esPlan();
    // Lo que el plan ya incluye (Gala en Premium) no se ofrece ni se cobra
    [].forEach.call(suma.querySelectorAll('[data-incluido-en]'),function(x){ var dentro=x.dataset.incluidoEn===f.slug.value; x.closest('label').hidden=dentro; if(dentro) x.checked=false; });
    // b: la parte a la que aplica el descuento (un cupón de regalo de un producto no descuenta los complementos)
    var c=precioDe(), b=VD.en(f.slug.value)?c:0; extrasElegidos().forEach(function(x){ c+=+x.dataset.precio; if(VD.en(x.value)) b+=+x.dataset.precio; }); tot.textContent=VD.pesos(VD.hoy(c,b)); }
  document.addEventListener('vorka:descuento',total); f.slug.addEventListener('change',function(){ total(); resumen(); }); if(suma) suma.addEventListener('change',total); total();
  var err=document.getElementById('error-compra'), btn=document.getElementById('btn-compra'), txt=btn.innerHTML;
  function mostrar(m){ err.textContent=m; err.hidden=false; btn.disabled=false; btn.innerHTML=txt; }
  f.addEventListener('submit',function(e){
    e.preventDefault();
    var d={ slug:f.slug.value, nombre:f.nombre.value, email:f.email.value.trim(), terminos:!!f.terminos.checked }; if(f.ref) d.ref=f.ref.value; if(f.codigo&&f.codigo.value) d.codigo=f.codigo.value.trim(); if(f.usar_puntos&&f.usar_puntos.checked) d.usar_puntos=true;
    var ex=extrasElegidos(); if(ex.length){ d.items=[{slug:d.slug}].concat(ex.map(function(x){return {slug:x.value};})); }
    if(!d.nombre||d.nombre.trim().length<2){ f.nombre.focus(); return mostrar('Escribe tu nombre.'); }
    if(!f.email.checkValidity()||!d.email){ f.email.focus(); return mostrar('Escribe un correo válido.'); }
    if(!d.terminos) return mostrar('Debes aceptar los términos y el aviso de privacidad.');
    err.hidden=true; btn.disabled=true; btn.textContent='Abriendo el pago…';
    fetch('/api/checkout',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(d)})
      .then(function(r){return r.json().then(function(j){return {ok:r.ok,j:j};});})
      .then(function(x){ if(x.ok&&x.j.url) location.href=x.j.url; else mostrar(x.j.error||'No pudimos abrir el pago. Intenta de nuevo.'); })
      .catch(function(){ mostrar('Sin conexión. Revisa tu internet e intenta de nuevo.'); });
  });
})();`;
