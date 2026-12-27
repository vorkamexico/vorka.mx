// Vorka Learn › Club Negocio Lleno (vorka.mx/learn/club/): comunidad de $99 al mes para dueños de negocio pequeño (migración 0126).
// Se cobra con Stripe Billing; al pagar entra al grupo de WhatsApp del club (variable CLUB_GRUPO_WA; sin ella, el botón escribe
// a Vorka para pedir la liga), recibe la misión 1 por correo y entra a su ruta (src/club/app.js) con correo y código.
// Precio de fundador: la suscripción de Stripe guarda el precio con el que entró, aunque el producto suba después.
// La landing explica todo con el contenido real de la ruta (src/club/misiones.js): las 12 misiones y la misión 1 por dentro.
import { pagina, esc } from './paginas.js';
import { productoPorSlug, registrarAnalitica } from './modelo.js';
import { refDeVisita, precio, seccionFaq } from './tienda.js';
import { FLECHA, CHECK } from './marco.generado.js';
import { barraCompra } from './barra-compra.js';
import { marco, boton, lista, esc as escCorreo, P, SOPORTE } from './correo.js';
import { all } from './util.js';
import { filasCortesia, appsQueCubren, VIGENTES } from './suscripciones.js';
import { DESCUENTOS_CLUB, resumenDescuentos } from './club/beneficios.js';
import { ETAPAS as ETAPAS_RUTA, MISIONES, NIVELES, PUNTOS_MISION, PUNTOS_A_TIEMPO, ABRE as ABRE_CLUB } from './club/misiones.js';

export const RUTA_CLUB = '/learn/club/';
export const SLUG_CLUB = 'club-negocio-lleno';
export const CLUB_ABRE = 'lunes 4 de enero';
const BOT = /bot|crawl|spider|slurp|preview|facebookexternalhit|lighthouse|headless/i;
const SITIO = 'https://vorka.mx';

// Cuántas personas hay hoy en la comunidad: correos distintos con el club vigente, pagando o con cortesía (cuenta a Brandon)
export async function miembrosClub(env) {
  const apps = appsQueCubren('club');
  const subs = await all(env, `SELECT DISTINCT lower(email) email FROM suscripciones WHERE app IN (${apps.map(() => '?').join(',')}) AND estado IN (${VIGENTES.map(() => '?').join(',')})`, ...apps, ...VIGENTES);
  const cort = (await filasCortesia(env, apps)).filter(f => f.vigente).map(f => String(f.email || '').toLowerCase());
  return new Set([...subs.map(s => s.email), ...cort].filter(Boolean)).size;
}
// /api/club/miembros: el número para la tarjeta del pie de todo vorka.mx (se guarda 10 minutos)
export async function apiMiembrosClub(env) {
  return new Response(JSON.stringify({ miembros: await miembrosClub(env) }), { headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'public, max-age=600' } });
}
// En la página del club el número se muestra hasta que anime a entrar; con menos miembros, no sale
export const CONTADOR_DESDE = 25;
const frasesMiembros = n => n === 1 ? 'persona ya está en la comunidad' : 'personas ya están en la comunidad';

// Liga del grupo de WhatsApp del club; mientras no exista, el botón le escribe a Vorka para pedirla
export const grupoClub = env => /^https:\/\/chat\.whatsapp\.com\//.test(env?.CLUB_GRUPO_WA || '') ? env.CLUB_GRUPO_WA
  : `${SOPORTE.whatsapp}?text=${encodeURIComponent('Hola Vorka, ya me uní al Club Negocio Lleno. ¿Me pasan la liga del grupo?')}`;

// Lo que se lleva quien se une (va también en el resumen del hero)
const INCLUYE = [
  'Una misión semanal todo el año, de menos de una hora',
  'Plantillas para copiar e instrucciones para la IA',
  'Clase en vivo cada mes con Brandon Oleynick',
  'El grupo del club en WhatsApp',
  'Tu app del club con tus pendientes y avisos',
  'Descuentos de miembro: 50 % en Vende Pro, 20 % en simuladores, Vuelve y más',
];
const ICONOS_B = ['<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 19.5 5.3 16A8 8 0 1 1 8 18.7Z"/><path d="M9 10h6M9 13.5h4"/></svg>', '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="6.5" y="2.5" width="11" height="19" rx="2.5"/><path d="M10.5 18.5h3"/><path d="m9.5 9.5 1.8 1.8 3.4-3.4"/></svg>', '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 12.6V4.5a1 1 0 0 1 1-1h8.1l8 8-9.1 9.1Z"/><circle cx="8.3" cy="8.3" r="1.4"/></svg>', '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 4h8v5a4 4 0 0 1-8 0Z"/><path d="M8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4"/><path d="M12 13v4M8.5 20.5h7M10 17h4v3.5h-4z"/></svg>', '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 4.5h11v15H6.5A1.5 1.5 0 0 1 5 18Z"/><path d="M16 8.5h3v9.5a1.5 1.5 0 0 1-3 0"/><path d="M8 8.5h5M8 12h5M8 15.5h3"/></svg>', '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="6" width="13" height="12" rx="2.5"/><path d="m16 10.5 5-3v9l-5-3"/></svg>'];
// Lo que te llevas por ser de la comunidad (sección "Por ser del club")
const BENEFICIOS = [
  ['El grupo del club', 'Un grupo de WhatsApp solo para miembros: dudas, ideas que sí funcionan y a quién recomendarle tu negocio. Entras con el WhatsApp de tu perfil.'],
  ['Tu app del club', 'Se instala en tu celular como cualquier app. Cada lunes te avisa tu misión y te muestra tus pendientes de la semana con palomita.'],
  ['Descuentos de miembro', 'En Vende Pro, simuladores de examen, Vuelve y en tu página web, diseño o app. Abajo ves cada uno; se validan con el correo con el que entras al club.'],
  ['Negocio del mes', 'Quien más avanza en el mes elige su premio: una revisión en vivo de su negocio o un mes gratis de Vuelve, la tarjeta de lealtad digital.'],
  ['Tu negocio en la revista', 'Con tres meses en primer lugar, seguidos o no, publicamos una nota sobre tu negocio en la revista de Vorka.'],
  ['Clase en vivo cada mes', 'Una hora para resolver dudas con tu caso. Si no llegas, queda grabada en el grupo.'],
];
const COMO = [
  ['Hoy', 'Te unes, entras al grupo del club y haces tu primera misión semanal: tu WhatsApp Business listo para vender.'],
  ['Cada lunes', 'Se abre tu siguiente misión semanal y tu app te avisa. Primero lo básico para vender; después, misiones que van con la época: 10 de mayo, regreso a clases, Buen Fin, Navidad.'],
  ['Cada semana', 'Tu app te muestra tus pendientes: tu misión y cuatro preguntas sencillas sobre tus ventas, con una foto que lo compruebe. Ves tu negocio crecer mes contra mes.'],
  ['Cada mes', 'Clase en vivo de una hora para resolver dudas con tu caso. Si no llegas, queda grabada en el grupo.'],
  ['Cuando quieras', 'Cancelas desde tu suscripción en un minuto, con el mismo correo.'],
];
const GIROS = ['Uñas y pestañas', 'Barbería y estética', 'Postres y pasteles', 'Comida y antojitos', 'Florería', 'Ropa y accesorios', 'Regalos y detalles', 'Servicios a domicilio'];
const PARA_TI = [
  'Vendes por WhatsApp, Instagram o Facebook y quieres que te escriban más personas.',
  'Te preguntan "¿precio?" y luego ya no contestan.',
  'Todavía no sales en Google Maps o tienes pocas reseñas.',
  'Tienes clientes que te compraron una vez y no han regresado.',
  'Quieres usar la IA para tu negocio y no sabes por dónde empezar.',
];
const FAQ = [
  ['¿Qué es el Club Negocio Lleno?', 'Un club para que tu negocio pequeño consiga más clientes cada semana con WhatsApp Business, Google Maps, reseñas y la IA. Cada lunes se abre tu misión semanal: primero lo básico para vender y después misiones que van con la época del año. Cada misión trae su paso a paso, una plantilla para copiar y una instrucción para la IA. Incluye el grupo del club en WhatsApp y una clase en vivo cada mes.'],
  ['¿Para quién es?', 'Para dueñas y dueños de negocio pequeño en México, con local o desde casa, que venden por WhatsApp y redes y quieren más clientes antes de pagar anuncios. Es para personas adultas.'],
  ['¿Cuándo empiezo?', `Hoy mismo. Al pagar te llega un correo con la liga del grupo y tu primera misión, y entras a tu ruta en vorka.mx/learn/club con tu correo. Cada lunes se abre tu siguiente misión, contando desde que entras.`],
  ['¿Y si entro a mitad de año?', 'Empiezas desde el principio, a tu ritmo: tu ruta cuenta desde el día que entras, no importa el mes. Además ves la misión de la temporada que esté corriendo, y la tabla del mes empieza en cero cada mes, así que puedes ser negocio del mes desde tu primer mes.'],
  ['¿Es un curso grabado?', 'Es una ruta de misiones para hacer en tu negocio, no videos largos. Cada semana haces una tarea concreta, la marcas como hecha y sumas puntos. Una vez al mes hay clase en vivo, y queda grabada.'],
  ['¿Se acaba en algún momento?', 'No. Cada lunes hay misión semanal, todo el año. Después de lo básico, las misiones van con el calendario de ventas de México, como el 10 de mayo, el regreso a clases, el Buen Fin y Navidad, para que llegues preparado a cada fecha fuerte.'],
  ['¿Para qué sirven los puntos?', 'Lo que de verdad ganas es la tarea hecha: cada misión deja algo funcionando en tu negocio. Los puntos te dicen si vas al día, te suben de nivel y deciden al negocio del mes, que elige su premio: una revisión en vivo de su negocio en la clase del mes o un mes gratis de Vuelve, la tarjeta de lealtad digital de Vorka. Quien gana el primer lugar tres meses (seguidos o no) sale en una nota de la revista de Vorka. Además lo presentamos en el grupo y en las redes de Vorka Learn, si quiere.'],
  ['¿Cómo sé si me está funcionando?', 'Cada semana contestas cuatro preguntas en "Tus números": cuántas personas nuevas te escribieron, cuántas ventas hiciste, cuántos clientes volvieron y cuántas reseñas te dejaron. La app te dice en una frase si vas mejor que el mes pasado y te muestra la gráfica. Solo tú y Vorka los ven.'],
  ['¿Es una app?', 'Sí. Entras con tu correo y un código, y la instalas en tu celular para abrirla de un toque. Tiene tus pendientes de la semana, tu ruta, tus números, la tabla y tu perfil, y te manda avisos cuando abre tu misión.'],
  ['¿Qué descuentos tengo por ser del club?', `${resumenDescuentos().replace(/^./, x => x.toUpperCase())}. Vende Pro, simuladores y Vuelve se compran en la tienda de Vorka: desde la app del club, en tu perfil, cada botón ya trae su código, y se valida con el mismo correo con el que entras al club. La página web, el diseño o la app se piden por WhatsApp y el 15 % va en tu cotización.`],
  ['¿Qué es el 50 % en Vende?', 'Vende es la app de Vorka para tener tu catálogo con foto y precio en una liga que mandas por WhatsApp. Por ser del club tienes 50 % en Vende Pro, plan mensual, mientras sigas en el club. Se valida con el mismo correo con el que entras al club.'],
  ['¿Para quién es el 20 % en simuladores?', 'Para lo que necesites tú, tus hijos o tu equipo: aplica en todos los simuladores de examen de admisión de Vorka, como PAA, UNAM, IPN, EXANI-II, EXCOBA y ECOEMS. Pagas tú, con el correo con el que entras al club; si es para alguien más, en la página del simulador eliges "Para regalar".'],
  ['¿Qué pasa si me atraso?', 'Nada. Las misiones que ya se abrieron se quedan abiertas y las haces a tu ritmo. Si la haces en su semana ganas puntos extra para la tabla.'],
  ['¿Necesito saber de tecnología?', 'No. Todo se hace desde tu celular con WhatsApp Business, tu perfil de Google y la IA gratuita (ChatGPT, Gemini o Claude), paso a paso.'],
  ['¿Sirve si vendo por Instagram o Facebook?', 'Sí. La ruta empieza por WhatsApp porque ahí se cierra la venta, y los mensajes, las promociones y lo de que tus clientes regresen te sirven igual en Instagram y Facebook.'],
  ['¿Qué es el precio de fundador?', 'Quien entra ahora paga $99 al mes mientras siga en el club, aunque el precio suba después.'],
  ['¿Cómo se paga?', 'Con tarjeta de crédito o débito, Apple Pay o Google Pay. Se cobra solo cada mes y te llega tu recibo por correo.'],
  ['¿Puedo cancelar?', 'Cuando quieras, sin plazo forzoso, en vorka.mx/tienda/suscripcion con el correo con el que te uniste.'],
  ['¿Y si prefiero que me lo hagan?', 'Dentro del club te decimos cómo te podemos ayudar en Vorka México con tu tarjeta de lealtad, tus citas en línea, tu página o tus diseños.'],
];
// Datos oficiales (INEGI) para "Tus clientes ya están en su celular". Revisados el 17 de diciembre de 2026.
const FUENTES = [
  ['INEGI, ENDUTIH 2025, comunicado de prensa 32/26 (16 de junio de 2026)', 'https://www.inegi.org.mx/contenidos/saladeprensa/boletines/2026/endutih/ENDUTIH_25.pdf'],
  ['INEGI, Censos Económicos 2024, comunicado de prensa 79/25 (24 de julio de 2025)', 'https://www.inegi.org.mx/contenidos/saladeprensa/boletines/2025/ce/CE2024_def.pdf'],
];
const CIFRAS = [
  ['84.6 %', 'de las personas de 6 años y más en México usó celular en 2025.', 0],
  ['95.4 %', 'de los negocios del país son microempresas, de 10 personas o menos (2023).', 1],
  ['1,444,950', 'negocios usaron internet para su trabajo en 2023, el primer año que el INEGI lo preguntó.', 1],
];
// Las fechas fuertes del año que van marcando la misión semanal (sección "Después, tu misión semanal va con la época del año")
const FECHAS = [
  ['Abril', ['Día del Niño', 'Fotos que venden']], ['Mayo', ['10 de mayo', 'Día del Maestro']], ['Junio', ['Día del Padre', 'Graduaciones']],
  ['Julio', ['Vacaciones de verano', 'Clientes que vuelven']], ['Agosto', ['Regreso a clases']], ['Septiembre', ['Fiestas patrias']],
  ['Octubre', ['Día de Muertos', 'Buen Fin con tiempo']], ['Noviembre', ['Buen Fin', 'Posadas']], ['Diciembre', ['Navidad', 'Intercambios']],
  ['Enero', ['Día de Reyes', 'Cuesta de enero']], ['Febrero', ['Candelaria', '14 de febrero']], ['Marzo', ['Vacaciones de primavera', 'Tu año en números']],
];
// Para qué sirven los puntos (landing y ruta)
export const PREMIOS = [
  ['Negocio del mes', 'Quien sume más puntos en el mes elige su premio: una revisión en vivo de su negocio en la clase del mes (su WhatsApp, su perfil de Google y su catálogo) o un mes gratis de Vuelve, la tarjeta de lealtad digital de Vorka. Con tres meses en primer lugar, seguidos o no, una nota sobre su negocio en la revista de Vorka.'],
  ['Te damos a conocer', 'Presentamos al negocio del mes en el grupo del club y en las redes de Vorka Learn, si quiere, para que más gente lo conozca.'],
  ['Tu nivel', 'Te dice qué tanto ha cambiado tu negocio: de Arrancando a Ordenado, Te encuentran, Vendes más y Negocio Lleno. No tiene tope.'],
  ['Tu racha', 'Las semanas seguidas con tu misión hecha. Hacer un poco cada semana es lo que más se nota en tus ventas.'],
];
// Lo que van a lograr (tira debajo de los datos): una por etapa de la ruta, sin cifras prometidas
const LOGROS = [['<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>', 'Te encuentran', 'en Google Maps'], ['<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 19.5 5.3 16A8 8 0 1 1 8 18.7Z"/><path d="M9 10h6M9 13.5h4"/></svg>', 'Te escriben', 'por WhatsApp'], ['<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 8h14l-1 12H6Z"/><path d="M9 8V6.5a3 3 0 0 1 6 0V8"/></svg>', 'Te compran', 'sin perseguir a nadie'], ['<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12a8 8 0 0 1 14-5.3L20 9"/><path d="M20 4v5h-5"/><path d="M20 12a8 8 0 0 1-14 5.3L4 15"/><path d="M4 20v-5h5"/></svg>', 'Regresan', 'y te recomiendan']];
// Para qué sirven los puntos, en corto (landing). El texto largo sigue en PREMIOS (app y preguntas)
const GANAS = [
  ['<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3.5" y="8" width="17" height="4" rx="1"/><path d="M5 12v8h14v-8M12 8v12"/><path d="M12 8C10 4 6.5 5 8 8M12 8c2-4 5.5-3 4 0"/></svg>', 'Negocio del mes', 'Elige su premio: una revisión en vivo de su negocio o un mes gratis de Vuelve.'],
  ['<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 4.5h11v15H6.5A1.5 1.5 0 0 1 5 18Z"/><path d="M16 8.5h3v9.5a1.5 1.5 0 0 1-3 0"/><path d="M8 8.5h5M8 12h5M8 15.5h3"/></svg>', 'Sal en la revista', 'Tres meses en primer lugar, seguidos o no, y publicamos una nota sobre tu negocio.'],
  ['<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 10v4a1 1 0 0 0 1 1h3l7 4V5L7 9H4a1 1 0 0 0-1 1z"/><path d="M18 8a5 5 0 0 1 0 8"/></svg>', 'Te damos a conocer', 'Presentamos al negocio del mes en el grupo y en las redes de Vorka Learn.'],
  ['<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 18 10 12l4 4 6-7"/><path d="M15 9h5v5"/></svg>', 'Tu nivel y tu racha', 'De Arrancando a Negocio Lleno: ves semana a semana cuánto avanzas.'],
];
// Capturas reales de la app de miembros (datos de ejemplo), 780 × 1600 con barra de celular
const CAPTURAS = [
  ['pendientes', 'Tus pendientes', 'Lo que te toca esta semana, con palomita.'],
  ['ruta', 'Tu ruta', 'Tus misiones en orden y tu avance por etapa.'],
  ['numeros', 'Tus números', 'Cuatro preguntas y una frase que te dice si vas mejor.'],
  ['tabla', 'La tabla', 'Quienes más avanzan, con su nombre y su negocio.'],
];

// Guías gratis de Learn que van con el club
const GUIAS = [
  ['/learn/negocio/como-hacer-que-tus-clientes-regresen/', 'Cómo hacer que tus clientes regresen'],
  ['/learn/negocio/como-vender-por-catalogo/', 'Cómo vender por catálogo con cuentas claras'],
  ['/learn/negocio/como-dejar-de-perder-citas/', 'Cómo dejar de perder citas'],
  ['/learn/negocio/como-darse-de-alta-en-el-sat-por-primera-vez/', 'Cómo darte de alta en el SAT por primera vez'],
];

export async function paginaClub(env, req, url) {
  const { code, cookie } = await refDeVisita(env, req, url);
  const p = await productoPorSlug(env, SLUG_CLUB);
  if (p && !BOT.test(req.headers.get('user-agent') || '')) await registrarAnalitica(env, 'view_product', { product_id: p.id, ref_code: code }, req);
  const error = url.searchParams.get('error') || '';
  const n = await miembrosClub(env).catch(() => 0);
  const form = p ? `<form class="t-form t-compra" id="form-club" method="post" action="/api/checkout" novalidate>
    ${code ? `<input type="hidden" name="ref" value="${esc(code)}">` : ''}
    <p class="cl-precio"><b>${precio(p)}</b> al mes</p>
    <p class="cl-fundador">Precio de fundador: lo conservas mientras sigas en el club.</p>
    <div class="t-campo"><label for="nombre">Tu nombre</label><input id="nombre" name="nombre" type="text" autocomplete="name" required minlength="2" maxlength="120"></div>
    <div class="t-campo"><label for="email">Correo electrónico</label><input id="email" name="email" type="email" autocomplete="email" inputmode="email" required maxlength="254"><small class="t-ayuda">Aquí te llegan tu recibo, la liga del grupo y tu primera misión.</small></div>
    <label class="t-casilla"><input type="checkbox" name="terminos" value="on" required><span>Acepto los <a href="/legal/terminos/" target="_blank">términos</a>, la renovación automática mensual (cancelo cuando quiera) y el <a href="/privacidad/" target="_blank">aviso de privacidad</a>.</span></label>
    <p class="t-error" id="error-compra" role="alert"${error ? '' : ' hidden'}>${esc(error)}</p>
    <button class="btn acento" type="submit" id="btn-compra">Unirme al club ${FLECHA}</button>
    <p class="cl-nota">Pagas con tarjeta, Apple Pay o Google Pay. Cancelas cuando quieras.</p>
  </form>` : '<div class="t-aviso"><p>El club abre muy pronto.</p></div>';
  const m1 = MISIONES[0];
  const ld = [
    { '@context': 'https://schema.org', '@type': 'Course', name: 'Club Negocio Lleno', inLanguage: 'es-MX',
      description: 'Una misión semanal todo el año para dueños de negocio pequeño en México: vender por WhatsApp Business, aparecer en Google Maps, conseguir reseñas, que los clientes regresen y usar la IA.',
      provider: { '@type': 'Organization', name: 'Vorka México', url: `${SITIO}/` }, url: `${SITIO}${RUTA_CLUB}`, isAccessibleForFree: false,
      teaches: MISIONES.map(m => m.titulo),
      syllabusSections: ETAPAS_RUTA.map(e => ({ '@type': 'Syllabus', name: e.nombre, description: `${e.frase}: ${MISIONES.filter(m => m.etapa === e.id).map(m => m.titulo).join(', ')}.` })),
      ...(p ? { offers: { '@type': 'Offer', price: (p.precio_centavos / 100).toFixed(2), priceCurrency: 'MXN', category: 'Subscription', availability: 'https://schema.org/InStock', url: `${SITIO}${RUTA_CLUB}` } } : {}),
      hasCourseInstance: { '@type': 'CourseInstance', courseMode: 'Online', courseWorkload: 'PT1H', courseSchedule: { '@type': 'Schedule', repeatFrequency: 'P1W', startDate: '2026-12-28' } } },
    { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: FAQ.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) },
    { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [['Vorka Learn', '/learn/'], ['Club Negocio Lleno', RUTA_CLUB]].map(([n, r], i) => ({ '@type': 'ListItem', position: i + 1, name: n, item: `${SITIO}${r}` })) },
  ];
  const etapas = ETAPAS_RUTA.map(e => `<article class="cl-etapa">
      <h3>${esc(e.nombre)}</h3><p class="cl-etapa-f">${esc(e.frase)}</p>
      <ol>${MISIONES.filter(m => m.etapa === e.id).map(m => `<li><b>${esc(m.titulo)}</b><span>${esc(m.ganas)}</span></li>`).join('')}</ol>
    </article>`).join('');
  return pagina({ navActual: 'catalogo', entrar: { url: `${RUTA_CLUB}entrar/`, app: 'el club', texto: 'Entrar al club' },
    titulo: 'Club Negocio Lleno: aprende a vender por WhatsApp y Google Maps | Vorka Learn', ruta: RUTA_CLUB,
    descripcion: 'Para dueños de negocio pequeño: una misión cada semana todo el año para vender por WhatsApp Business, salir en Google Maps, conseguir reseñas y que tus clientes regresen, con plantillas e IA. $99 al mes.',
    head: `<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script><style>${CSS}</style>`,
    headers: cookie ? { 'set-cookie': cookie } : {}, script: SCRIPT,
    cuerpo: `<section class="cl-hero"><div class="marco cl-g">
  <div>
    <nav class="t-volver" aria-label="Ruta"><a href="/learn/">Vorka Learn</a> / Club Negocio Lleno</nav>
    <h1 class="cl-h1"><span>Más clientes para tu negocio,</span> <b>desde tu <em>WhatsApp</em></b></h1>
    <p class="cl-lead">La comunidad de Vorka para dueñas y dueños de negocio pequeño. Cada semana una misión con su plantilla para que te encuentren en Google Maps, te escriban, te compren y regresen, con la IA de tu lado y un grupo que también está creciendo.</p>
    <ul class="cl-incluye">${INCLUYE.map(x => `<li>${CHECK}<span>${esc(x)}</span></li>`).join('')}</ul>
    ${n >= CONTADOR_DESDE ? `<p class="cl-cuantos"><span class="cl-vivo" aria-hidden="true"></span><b data-contar="${n}">${n}</b> ${frasesMiembros(n)}</p>` : ''}
    <p class="cl-miembro">¿Ya eres miembro? <a href="${RUTA_CLUB}entrar/">Entra a tu ruta</a></p>
  </div>
${barraCompra({ titulo: 'Club Negocio Lleno', detalle: p ? `${precio(p)} al mes` : '', href: '#comprar', boton: 'Unirme' })}
  <aside id="comprar" aria-label="Unirme al club">${form}</aside>
</div></section>

<section class="cl-sec cl-datos" id="datos" aria-labelledby="datos-t"><div class="marco">
  <h2 class="cl-h2" id="datos-t"><span>Tus clientes ya están</span> <b>en su celular</b></h2>
  <div class="cl-datos-g">
    <div class="cl-dato-grande">
      <p class="cl-dato-n">104.9 <small>millones</small></p>
      <p class="cl-dato-t">de personas usaron internet en México en 2025: el 86.1 % de la población de 6 años y más.</p>
      <div class="cl-barras" role="img" aria-label="Personas usuarias de internet que compraron productos o servicios por internet en 2025: 41.1 % en zonas urbanas y 20.2 % en zonas rurales">
        <p class="cl-barras-t">Compraron productos o servicios por internet en 2025</p>
        <div class="cl-barra"><span>Ciudades</span><i style="--p:41.1%"></i><b>41.1 %</b></div>
        <div class="cl-barra"><span>Zonas rurales</span><i style="--p:20.2%"></i><b>20.2 %</b></div>
        <p class="cl-barras-n">Porcentaje de las personas que usan internet.</p>
      </div>
    </div>
    <div class="cl-datos-l">${CIFRAS.map(([n, t]) => `<div class="cl-dato"><p class="cl-dato-n">${esc(n)}</p><p class="cl-dato-t">${esc(t)}</p></div>`).join('')}</div>
  </div>
  <p class="cl-fuentes">Fuentes: ${FUENTES.map(([n, u]) => `<a href="${u}" target="_blank" rel="noopener">${esc(n)}</a>`).join(' · ')}.</p>
</div></section>

<section class="cl-numeros" aria-label="Lo que vas a lograr"><div class="marco"><p class="cl-logros-t">Lo que vas a lograr</p><ul>${LOGROS.map(([ic, t, d]) => `<li><span class="cl-logro-i">${ic}</span><span><b>${esc(t)}</b><small>${esc(d)}</small></span></li>`).join('')}</ul></div></section>

<section class="cl-sec" id="como-funciona" aria-labelledby="como-t"><div class="marco">
  <h2 class="cl-h2" id="como-t"><span>Así</span> <b>funciona</b></h2>
  <div class="cl-como">${COMO.map(([t, d]) => `<div><h3>${esc(t)}</h3><p>${esc(d)}</p></div>`).join('')}</div>
</div></section>

<section class="cl-sec cl-cel" id="en-tu-celular" aria-labelledby="cel-t"><div class="marco">
  <h2 class="cl-h2" id="cel-t"><span>Tu app del club,</span> <b>en tu celular</b></h2>
  <p class="cl-intro">Entras con tu correo y un código, y la instalas como cualquier app. Cada lunes te avisa tu misión. Así se ve por dentro.</p>
  <div class="cl-cels">${CAPTURAS.map(([f, t, d]) => `<figure><div class="cl-tel"><img src="/assets/learn/club/${f}.webp?v=3" width="780" height="1600" alt="${esc(`${t} en el Club Negocio Lleno: ${d}`)}" loading="lazy" decoding="async"></div><figcaption><b>${esc(t)}</b>${esc(d)}</figcaption></figure>`).join('')}</div>
  <p class="cl-fuentes">Capturas de la app del club con datos de ejemplo.</p>
</div></section>

<section class="cl-sec cl-comu" id="comunidad" aria-labelledby="comu-t"><div class="marco">
  <h2 class="cl-h2" id="comu-t"><span>Por ser</span> <b>del club</b></h2>
  <p class="cl-intro">No es un curso que compras y se queda guardado. Es la comunidad de Vorka para negocios pequeños, con beneficios que solo tienen los miembros.${n >= CONTADOR_DESDE ? ` Hoy <b data-contar="${n}">${n}</b> ${frasesMiembros(n)}.` : ''}</p>
  <div class="cl-benef">${BENEFICIOS.map(([t, d], i) => `<div><span class="cl-benef-i">${ICONOS_B[i]}</span><h3>${esc(t)}</h3><p>${esc(d)}</p></div>`).join('')}</div>
  <h3 class="cl-desc-t" id="descuentos">Tus descuentos de miembro</h3>
  <div class="cl-desc">${DESCUENTOS_CLUB.map(d => `<div><b class="cl-desc-p">${esc(d.pct)}</b><h4>${esc(d.titulo)}</h4><p>${esc(d.texto)}</p></div>`).join('')}</div>
  <p class="cl-fuentes">Vende Pro, simuladores y Vuelve: el código va en los botones de tu app del club y se valida con tu correo de miembro. Página web, diseño o app: por WhatsApp, con 15 % en tu cotización.</p>
  <a class="btn acento cl-benef-btn" href="#comprar">Unirme a la comunidad ${FLECHA}</a>
</div></section>

<section class="cl-sec cl-banda" id="misiones" aria-labelledby="mis-t"><div class="marco">
  <h2 class="cl-h2" id="mis-t"><span>Las primeras semanas:</span> <b>lo básico que vende</b></h2>
  <p class="cl-intro">Tu misión semanal empieza por aquí, en orden. Cada misión es algo que haces en tu negocio esa semana y se nota en tus ventas.</p>
  <div class="cl-etapas cl-plega">${etapas}</div>
  <button type="button" class="cl-mas" aria-expanded="false">Ver todas las misiones</button>
</div></section>

<section class="cl-sec" id="todo-el-ano" aria-labelledby="ano-t"><div class="marco">
  <h2 class="cl-h2" id="ano-t"><span>Después, tu misión semanal</span> <b>va con la época del año</b></h2>
  <p class="cl-intro">Cuando ya tienes lo básico, cada misión te prepara para la siguiente fecha fuerte de ventas en México, con tiempo para que no te agarre corriendo.</p>
  <div class="cl-meses cl-plega">${FECHAS.map(([mes, ts]) => `<div class="cl-mes"><b>${esc(mes)}</b><ul>${ts.map(t => `<li>${esc(t)}</li>`).join('')}</ul></div>`).join('')}</div>
  <button type="button" class="cl-mas" aria-expanded="false">Ver todo el año</button>
</div></section>

<section class="cl-sec cl-banda" id="tus-numeros" aria-labelledby="num-t"><div class="marco cl-dos">
  <div>
    <h2 class="cl-h2" id="num-t"><span>Tus números:</span> <b>ves cómo crece tu negocio</b></h2>
    <p class="cl-intro">Cada semana anotas en un minuto cuántos mensajes nuevos, ventas, clientes que regresaron y reseñas tuviste. La app te muestra la gráfica mes contra mes y te dice cuánto subiste. Solo tú los ves.</p>
  </div>
  <div class="cl-num-ej" role="img" aria-label="Ejemplo de la gráfica de mensajes nuevos por mes en Tus números">
    <p class="cl-m-migas">Ejemplo · Mensajes nuevos</p>
    <p class="cl-num-n">85 <small>en junio</small></p>
    <div class="cl-num-b">${[40, 46, 52, 61, 70, 85].map((v, i) => `<div><i style="height:${Math.round(v / 85 * 100)}%"${i === 5 ? ' class="cl-hoy"' : ''}></i><span>${['ene', 'feb', 'mar', 'abr', 'may', 'jun'][i]}</span></div>`).join('')}</div>
    <p class="cl-fuentes">Números de ejemplo para mostrar cómo se ve.</p>
  </div>
</div></section>

<section class="cl-sec" id="por-dentro" aria-labelledby="dentro-t"><div class="marco cl-dos">
  <div>
    <h2 class="cl-h2" id="dentro-t"><span>Así es</span> <b>una misión por dentro</b></h2>
    <p class="cl-intro">Esta es la primera misión semanal tal como la ves en tu ruta. Copias la plantilla, le pides a la IA que la adapte a tu negocio y escribes cómo quedó para marcarla como hecha.</p>
    <p class="cl-intro">Al marcarla como hecha sumas ${PUNTOS_MISION} puntos, y ${PUNTOS_A_TIEMPO} más si la haces en su semana. <a href="#puntos">¿Para qué sirven?</a></p>
  </div>
  <div class="cl-mision cl-plega" aria-label="Ejemplo: tu primera misión semanal">
    <p class="cl-m-migas">Misión semanal · Ordena</p>
    <h3>${esc(m1.titulo)}</h3>
    <p class="cl-m-ganas">${esc(m1.ganas)}</p>
    <ol class="cl-m-pasos">${m1.pasos.map(x => `<li>${esc(x)}</li>`).join('')}</ol>
    <p class="cl-m-et">Plantilla para copiar</p>
    <pre class="cl-m-caja">${esc(m1.plantilla)}</pre>
    <p class="cl-m-et">Pídeselo a la IA</p>
    <pre class="cl-m-caja">${esc(m1.ia)}</pre>
  </div>
  <button type="button" class="cl-mas" aria-expanded="false">Ver la misión completa</button>
</div></section>

<section class="cl-sec cl-puntos" id="puntos" aria-labelledby="puntos-t"><div class="marco">
  <h2 class="cl-h2" id="puntos-t"><span>Lo que ganas</span> <b>con cada misión</b></h2>
  <p class="cl-intro">Cada misión deja algo funcionando en tu negocio. Los puntos te mantienen constante y te dan premios.</p>
  <div class="cl-premios">${GANAS.map(([ic, t, d]) => `<div><span class="cl-premio-i">${ic}</span><h3>${esc(t)}</h3><p>${esc(d)}</p></div>`).join('')}</div>
</div></section>

<section class="cl-sec cl-banda" id="para-quien" aria-labelledby="quien-t"><div class="marco cl-dos">
  <div>
    <h2 class="cl-h2" id="quien-t"><span>Es para ti</span> <b>si tienes un negocio pequeño</b></h2>
    <ul class="cl-lista">${PARA_TI.map(x => `<li>${CHECK}<span>${esc(x)}</span></li>`).join('')}</ul>
  </div>
  <div>
    <h3 class="cl-h3">Sirve para giros como</h3>
    <ul class="cl-giros">${GIROS.map(g => `<li>${esc(g)}</li>`).join('')}</ul>
    <p class="cl-nota-izq">Las plantillas traen lo que cambias entre corchetes y la instrucción para la IA te ayuda a adaptarlas a lo que vendes.</p>
  </div>
</div></section>

<section class="cl-sec" id="quien-lo-arma" aria-labelledby="arma-t"><div class="marco cl-dos">
  <div>
    <h2 class="cl-h2" id="arma-t"><span>Quién</span> <b>lo arma</b></h2>
    <p class="cl-intro">Brandon Oleynick dirige <a href="/nosotros/">Vorka México</a>, donde hacemos herramientas para negocios pequeños: tarjetas de lealtad, citas en línea, venta por catálogo y páginas. El club junta lo que les funciona a esos negocios en una ruta que puedes seguir desde tu celular.</p>
    <p class="cl-intro"><a href="/oleynickhdz/">Conoce a Brandon</a></p>
  </div>
  <div class="cl-precio-c">
    <p class="cl-precio-t"><b>${p ? precio(p) : '$99'}</b> al mes</p>
    <p class="cl-fundador">Precio de fundador: lo conservas mientras sigas en el club.</p>
    <ul class="cl-lista">${[...INCLUYE, 'Puntos, niveles y premio al negocio del mes', 'Cancelas cuando quieras'].map(x => `<li>${CHECK}<span>${esc(x)}</span></li>`).join('')}</ul>
    <a class="btn acento" href="#comprar">Unirme al club ${FLECHA}</a>
  </div>
</div></section>

${seccionFaq({ titulo: 'Preguntas frecuentes', items: FAQ.map(([q, a]) => `<details><summary>${esc(q)}</summary><div>${esc(a)}</div></details>`).join('') })}

<section class="cl-sec" id="guias" aria-labelledby="guias-t"><div class="marco">
  <h2 class="cl-h2" id="guias-t"><span>Guías gratis</span> <b>para tu negocio</b></h2>
  <ul class="cl-guias">${GUIAS.map(([h, t]) => `<li><a href="${h}">${esc(t)} ${FLECHA}</a></li>`).join('')}<li><a href="/learn/negocio/">Todas las guías de negocio ${FLECHA}</a></li></ul>
</div></section>

<section class="cl-final"><div class="marco">
  <h2 class="cl-h2"><span>Empieza hoy</span> <b>con tu primera misión</b></h2>
  <p>En una tarde dejas tu WhatsApp Business listo para vender. Después, cada lunes te espera tu misión semanal.</p>
  <a class="btn cl-btn-claro" href="#comprar">Unirme al club ${FLECHA}</a>
</div></section>`,
  });
}

// Correo al pagar (entrega.js): bienvenida, liga del grupo y la misión 1
export function correoClub(env, orden) {
  const nombre = orden.nombre.split(' ')[0];
  const grupo = grupoClub(env);
  const asunto = 'Ya estás en el Club Negocio Lleno: tu primera misión';
  const mision = [
    'Descarga WhatsApp Business (es gratis) y pásale tu número de siempre: tus chats se quedan.',
    'Llena tu perfil: foto o logo, horario, dirección o zona de entrega y una descripción de una línea que diga qué vendes.',
    'Sube a tu catálogo tus 5 productos o servicios más vendidos, con foto clara, nombre que diga qué es, precio y lo que siempre te preguntan.',
    'Crea tu respuesta rápida para "¿precio?": lo que incluye, luego el precio y una pregunta para seguir la plática.',
    'Cuéntanos en el grupo que ya quedó, con una captura de tu perfil.',
  ];
  const html = marco(asunto, `
<p style="${P}">Hola, ${escCorreo(nombre)}:</p>
<p style="${P}">¡Te damos la bienvenida al <b>Club Negocio Lleno</b>! Ya eres parte de los fundadores: pagas $99 al mes mientras sigas en el club. Primero entra al grupo, ahí avisamos las misiones y las clases en vivo.</p>
${boton(grupo, 'Entrar al grupo del club')}
<p style="${P}"><b>Tu primera misión semanal: tu WhatsApp listo para vender en una tarde</b></p>
${lista(mision.map(escCorreo))}
<p style="${P}">Cada misión tiene su paso a paso, una plantilla para copiar y la instrucción para la IA. Entra a tu ruta con este mismo correo (te mandamos un código, sin contraseña), márcala como hecha y suma tus primeros puntos. Cada lunes se abre tu siguiente misión semanal, contando desde que entras${Date.now() < ABRE_CLUB ? ` (la segunda abre el lunes 18 de enero)` : ''}.</p>
${boton(`${env.SITE_URL}${RUTA_CLUB}entrar/`, 'Entrar a mi ruta')}
<p style="${P}">Para cambiar tu tarjeta o cancelar, entra a <a href="${env.SITE_URL}/tienda/suscripcion" style="color:#6b2a85;text-decoration:underline">vorka.mx/tienda/suscripcion</a> con este mismo correo.</p>
<p style="${P};color:#8b8790;font-size:13px">Orden ${escCorreo(orden.id)}</p>`, { etiqueta: 'Club Negocio Lleno' });
  const texto = `Hola, ${nombre}:\n\n¡Te damos la bienvenida al Club Negocio Lleno! Ya eres parte de los fundadores: pagas $99 al mes mientras sigas en el club.\n\nEntra al grupo del club: ${grupo}\n\nTu primera misión semanal: tu WhatsApp listo para vender en una tarde\n${mision.map((x, i) => `${i + 1}. ${x}`).join('\n')}\n\nEntra a tu ruta con este mismo correo: ${env.SITE_URL}${RUTA_CLUB}entrar/ (cada lunes se abre tu siguiente misión semanal)\n\nPara cambiar tu tarjeta o cancelar: ${env.SITE_URL}/tienda/suscripcion\n\nOrden ${orden.id}\nVorka México`;
  return { asunto, html, texto };
}

const CSS = `
/* Paleta del club (elegida por Brandon, 17-dic-2026): azul marino de confianza + dorado; el botón de compra siempre dorado */
:root[data-app][data-app]{--cl:#1B2A4A;--cl-t:#1B2A4A;--cl-s:#E9EDF5;--cl-osc:#111C33;--cl-claro:#E6CF96;--cl-barra:linear-gradient(90deg,#B8924A,#E6CF96);--cl-marco:#111C33;--cl-f:#1B2A4A;--acento:#C8A45C;--acento-2:#D9BA74;--sobre-acento:#1B1408}
:root[data-app][data-app][data-tema="oscuro"]{--cl-f:#2E4372;--cl:#9DB2DC;--cl-t:#C3D0EC;--cl-s:rgba(157,178,220,.12);--cl-osc:#0C1426}
.btn.acento{box-shadow:inset 0 1px 0 rgba(255,255,255,.35),0 10px 24px -10px rgba(200,164,92,.7)}
.cl-h1 em,.cl-h2 em{color:var(--cl-t)}
.cl-fundador{background:#FBF5E8;color:#7A5A1E}
.cl-hero{padding:clamp(12px,3vw,40px) 0 clamp(36px,5vw,64px)}
.cl-g{display:grid;gap:28px 56px;align-items:start}@media(min-width:980px){.cl-g{grid-template-columns:minmax(0,1.1fr) minmax(340px,.9fr)}}
.cl-g>*,.cl-dos>*{min-width:0}
.cl-h1{font-size:clamp(38px,5.6vw,64px);line-height:1.02;letter-spacing:-.045em;margin:16px 0 0;max-width:680px}
.cl-h1 span,.cl-h2 span{font-weight:300}.cl-h1 b,.cl-h2 b{font-weight:800}.cl-h1 em,.cl-h2 em{font-style:normal;color:var(--cl-t)}
.cl-lead{font-size:clamp(17px,1.6vw,19.5px);color:var(--fg-2);margin:18px 0 0;max-width:600px;line-height:1.5}
.cl-incluye{list-style:none;padding:0;margin:22px 0 0;display:grid;gap:10px}@media(min-width:620px){.cl-incluye{grid-template-columns:1fr 1fr;max-width:640px}}
.cl-incluye li,.cl-lista li{display:flex;gap:10px;align-items:flex-start;font-size:16px;line-height:1.45}
.cl-incluye svg,.cl-lista svg{width:20px;height:20px;flex:none;margin-top:2px;color:var(--cl-t)}
.cl-miembro{margin:22px 0 0;color:var(--fg-2);font-size:15px}.cl-miembro a{color:var(--cl-t);font-weight:650}
#comprar .t-form{background:var(--card);border:1px solid var(--line);border-radius:var(--r);padding:clamp(18px,3vw,28px);box-shadow:var(--sombra-2)}
.cl-precio{margin:0;color:var(--fg-2)}.cl-precio b{font-size:44px;letter-spacing:-.04em;color:var(--fg)}
.cl-fundador{margin:2px 0 16px;font-size:14.5px;font-weight:600;color:var(--cl-t)}
.cl-nota{font-size:13.5px;color:var(--fg-2);margin:12px 0 0;text-align:center}
.cl-sec{padding:clamp(40px,6vw,80px) 0}
.cl-banda{background:var(--bg-2);border-block:1px solid var(--line)}
.cl-h2{font-size:clamp(30px,3.8vw,44px);line-height:1.08;letter-spacing:-.035em;margin:0;max-width:760px}
.cl-h3{font-size:19px;letter-spacing:-.02em;margin:6px 0 14px}
.cl-intro{margin:14px 0 0;color:var(--fg-2);font-size:17.5px;line-height:1.55;max-width:680px}.cl-intro a{color:var(--cl-t);font-weight:650}
.cl-como{display:grid;gap:24px;margin-top:32px;position:relative}@media(min-width:760px){.cl-como{grid-template-columns:repeat(2,minmax(0,1fr));gap:28px}}@media(min-width:1100px){.cl-como{grid-template-columns:repeat(5,minmax(0,1fr));gap:26px}}
.cl-como>div{border-top:3px solid var(--acento);padding-top:16px}
.cl-como h3{margin:0;font-size:21px;letter-spacing:-.02em;color:var(--cl-t)}.cl-como p{margin:8px 0 0;color:var(--fg-2);font-size:16px;line-height:1.5}
.cl-etapas{display:grid;gap:16px;margin-top:28px}@media(min-width:760px){.cl-etapas{grid-template-columns:repeat(2,minmax(0,1fr))}}@media(min-width:1180px){.cl-etapas{grid-template-columns:repeat(4,minmax(0,1fr))}}
.cl-etapa{background:var(--card);border-radius:var(--r);padding:22px 22px 18px}
.cl-etapa h3{margin:0;font-size:24px;letter-spacing:-.03em}.cl-etapa-f{margin:2px 0 14px;color:var(--cl-t);font-weight:600;font-size:15px}
.cl-etapa ol{list-style:none;margin:0;padding:0;display:grid;gap:12px}
.cl-etapa li{display:grid;gap:3px;padding-top:12px;border-top:1px solid var(--line)}.cl-etapa li b{font-size:16px;letter-spacing:-.01em}.cl-etapa li span{color:var(--fg-2);font-size:14.5px;line-height:1.45}
.cl-dos{display:grid;gap:32px 64px;align-items:start}@media(min-width:960px){.cl-dos{grid-template-columns:minmax(0,1fr) minmax(0,1fr)}}
.cl-lista{list-style:none;padding:0;margin:22px 0 0;display:grid;gap:12px}
.cl-mision{background:var(--card);border:1px solid var(--line);border-radius:var(--r);padding:clamp(20px,3vw,28px);box-shadow:var(--sombra-2)}
.cl-m-migas{margin:0;font-size:13.5px;color:var(--fg-2)}.cl-mision h3{margin:6px 0 0;font-size:24px;letter-spacing:-.03em}
.cl-m-ganas{margin:8px 0 0;color:var(--fg-2)}
.cl-m-pasos{margin:16px 0 0;padding-left:20px;display:grid;gap:6px;font-size:15px}
.cl-m-et{margin:18px 0 6px;font-weight:700;font-size:15px}
.cl-mas{display:none}
/* Modo oscuro: marco del celular visible, barras de ejemplo con contraste y ligas del formulario legibles */
:root[data-tema="oscuro"] .cl-tel{box-shadow:0 0 0 1px rgba(195,208,236,.22),0 30px 60px -30px rgba(0,0,0,.9)}
:root[data-tema="oscuro"] .cl-num-b i{background:rgba(157,178,220,.22)}:root[data-tema="oscuro"] .cl-num-b i.cl-hoy{background:#C8A45C}
:root[data-tema="oscuro"] #form-club a,:root[data-tema="oscuro"] .cl-hero a{color:#E6CF96}
/* Celular: lo largo se pliega detrás de «Ver…» (el texto sigue en la página para Google) */
@media(max-width:719px){
  .cl-mas{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;margin-top:14px;padding:13px 16px;border-radius:99px;border:1px solid var(--line);background:var(--card);color:var(--cl-t);font:inherit;font-size:15.5px;font-weight:700;cursor:pointer}
  .cl-mas::after{content:"";width:8px;height:8px;border-right:2px solid currentColor;border-bottom:2px solid currentColor;transform:translateY(-2px) rotate(45deg)}
  .cl-plega:not(.abierto) .cl-etapa ol{display:none}
  .cl-plega:not(.abierto) .cl-etapa-f{margin-bottom:0}
  .cl-etapas.cl-plega:not(.abierto){gap:10px}
  .cl-meses.cl-plega:not(.abierto) .cl-mes:nth-child(n+5){display:none}
  .cl-mision.cl-plega:not(.abierto) .cl-m-pasos~*{display:none}
  .cl-mision.cl-plega:not(.abierto) .cl-m-pasos li:nth-child(n+3){display:none}
  .cl-faq-p:not(.abierto)>details:nth-child(n+7){display:none}
  .abierto+.cl-mas{display:none}
  #por-dentro .cl-intro+.cl-intro{display:none}
}
.cl-m-caja{white-space:pre-wrap;font-family:inherit;font-size:14.5px;line-height:1.5;margin:0;background:var(--bg-2);border-radius:12px;padding:12px 14px}
.cl-giros{list-style:none;padding:0;margin:0;display:flex;flex-wrap:wrap;gap:8px}
.cl-giros li{background:var(--card);border:1px solid var(--line);border-radius:10px;padding:8px 12px;font-size:15px;font-weight:550}
.cl-nota-izq{margin:16px 0 0;color:var(--fg-2);font-size:15px}
.cl-precio-c{background:var(--card);border:1px solid var(--line);border-radius:var(--r);padding:clamp(22px,3vw,30px);box-shadow:var(--sombra-2)}
.cl-precio-t{margin:0;color:var(--fg-2)}.cl-precio-t b{font-size:48px;letter-spacing:-.04em;color:var(--fg)}
.cl-precio-c .cl-lista{margin:8px 0 22px}.cl-precio-c .btn{width:100%;justify-content:center}
.cl-guias{list-style:none;padding:0;margin:24px 0 0;display:grid;gap:10px}@media(min-width:760px){.cl-guias{grid-template-columns:repeat(2,minmax(0,1fr))}}@media(min-width:1100px){.cl-guias{grid-template-columns:repeat(3,minmax(0,1fr))}}
.cl-guias a{display:flex;justify-content:space-between;align-items:center;gap:12px;background:var(--card);border:1px solid var(--line);border-radius:12px;padding:14px 16px;color:var(--fg);font-weight:600;text-decoration:none;height:100%}
.cl-guias a:hover{border-color:var(--cl-t)}.cl-guias svg,.cl-final svg,.cl-precio-c svg.fl{width:18px;height:18px;flex:none}
.cl-final{background:var(--cl-osc);color:#fff;padding:clamp(44px,6vw,80px) 0;text-align:center}
.cl-final .cl-h2{margin:0 auto;color:#fff}.cl-final .cl-h2 b{color:#fff}.cl-final p{margin:12px auto 24px;max-width:560px;font-size:17.5px;opacity:.9}
.cl-btn-claro{background:var(--acento);color:#fff;font-weight:700}.cl-btn-claro:hover{background:var(--acento-2)}
.cl-datos{background:var(--cl-osc);color:#fff}.cl-datos .cl-h2{color:#fff}.cl-datos .cl-h2 b{color:var(--cl-claro)}
.cl-datos-g{display:grid;gap:16px;margin-top:30px}@media(min-width:960px){.cl-datos-g{grid-template-columns:minmax(0,1.15fr) minmax(0,1fr)}}
.cl-dato-grande,.cl-dato{background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.12);border-radius:var(--r);padding:clamp(20px,3vw,30px)}
.cl-dato-n{margin:0;font-size:clamp(40px,5vw,60px);font-weight:800;letter-spacing:-.045em;line-height:1;color:var(--cl-claro)}.cl-dato-n small{font-size:.45em;font-weight:600;letter-spacing:-.01em}
.cl-dato .cl-dato-n{font-size:clamp(32px,3.6vw,42px)}
.cl-dato-t{margin:10px 0 0;font-size:16.5px;line-height:1.5;color:rgba(255,255,255,.85)}
.cl-datos-l{display:grid;gap:16px}
.cl-barras{margin-top:26px;padding-top:20px;border-top:1px solid rgba(255,255,255,.14)}
.cl-barras-t{margin:0 0 12px;font-weight:700;font-size:15.5px}
.cl-barra{display:grid;grid-template-columns:110px 1fr 64px;gap:12px;align-items:center;margin-top:10px;font-size:14.5px}
.cl-barra i{display:block;height:14px;border-radius:99px;background:rgba(255,255,255,.1);position:relative;overflow:hidden}
.cl-barra i::after{content:"";position:absolute;inset:0 auto 0 0;width:var(--p);background:var(--cl-barra);border-radius:99px}
.cl-barra b{text-align:right}.cl-barras-n{margin:10px 0 0;font-size:13px;color:rgba(255,255,255,.6)}
.cl-fuentes{margin:18px 0 0;font-size:13px;color:var(--fg-2);max-width:900px}.cl-fuentes a{color:inherit}
.cl-datos .cl-fuentes{color:rgba(255,255,255,.6)}
.cl-numeros{background:var(--cl-osc);color:#fff;padding:0 0 clamp(36px,5vw,56px)}
.cl-numeros .marco{border-top:1px solid rgba(230,207,150,.22);padding-top:clamp(26px,4vw,36px)}
.cl-logros-t{margin:0 0 18px;text-align:center;font-size:14px;font-weight:700;color:#E6CF96}
.cl-numeros ul{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:18px 16px}@media(min-width:860px){.cl-numeros ul{grid-template-columns:repeat(4,minmax(0,1fr))}}
.cl-numeros li{display:flex;align-items:center;gap:12px;justify-content:center}
.cl-logro-i{width:44px;height:44px;border-radius:14px;display:grid;place-items:center;background:rgba(230,207,150,.14);color:#E6CF96;flex:none}.cl-logro-i svg{width:22px;height:22px}
.cl-numeros li b{display:block;font-size:clamp(18px,1.9vw,22px);font-weight:800;letter-spacing:-.02em;line-height:1.15}.cl-numeros li small{display:block;font-size:14px;color:rgba(255,255,255,.72)}
.cl-cels{display:grid;gap:24px;margin-top:32px;grid-template-columns:repeat(4,minmax(200px,1fr));overflow-x:auto;scroll-snap-type:x mandatory;padding-bottom:6px}
@media(max-width:759px){.cl-cels{grid-template-columns:repeat(4,78%)}}
.cl-cels figure{margin:0;scroll-snap-align:center}
.cl-tel{padding:9px;border-radius:44px;background:var(--cl-marco);box-shadow:0 0 0 1px rgba(255,255,255,.08) inset,0 26px 50px -22px rgba(17,28,51,.55);max-width:300px;margin:0 auto}
.cl-tel img{display:block;width:100%;height:auto;aspect-ratio:390/800;border-radius:35px;background:#F6F3EF}
.cl-cels figcaption{margin:14px auto 0;max-width:320px;text-align:center;color:var(--fg-2);font-size:15px}.cl-cels figcaption b{display:block;color:var(--fg);font-size:17px}

.cl-meses{display:grid;gap:12px;margin-top:28px;grid-template-columns:repeat(2,minmax(0,1fr))}@media(min-width:760px){.cl-meses{grid-template-columns:repeat(4,minmax(0,1fr))}}@media(min-width:1100px){.cl-meses{grid-template-columns:repeat(6,minmax(0,1fr))}}
.cl-mes{background:var(--card);border:1px solid var(--line);border-radius:var(--r);padding:14px 16px}.cl-mes b{color:var(--cl-t);font-size:16px}
.cl-mes ul{margin:8px 0 0;padding:0;list-style:none;display:grid;gap:6px;font-size:14px;color:var(--fg-2);line-height:1.35}
.cl-num-ej{background:var(--card);border:1px solid var(--line);border-radius:var(--r);padding:22px 24px;box-shadow:var(--sombra-2)}
.cl-num-n{margin:6px 0 0;font-size:44px;font-weight:800;letter-spacing:-.04em}.cl-num-n small{font-size:16px;font-weight:500;color:var(--fg-2);letter-spacing:0}
.cl-num-b{display:grid;grid-template-columns:repeat(6,1fr);gap:10px;height:150px;margin-top:16px;align-items:end}
.cl-num-b div{height:100%;display:grid;grid-template-rows:1fr auto;gap:6px;align-items:end;text-align:center}
.cl-num-b i{display:block;background:var(--cl-s);border-radius:8px 8px 3px 3px}.cl-num-b i.cl-hoy{background:var(--cl-f)}.cl-num-b span{font-size:13px;color:var(--fg-2)}
.cl-puntos{background:var(--cl-osc);color:#fff}.cl-puntos .cl-h2{color:#fff}.cl-puntos .cl-h2 b{color:var(--cl-claro)}.cl-puntos .cl-intro{color:rgba(255,255,255,.88)}
.cl-puntos .marco{text-align:center}.cl-puntos .cl-h2,.cl-puntos .cl-intro{margin-left:auto;margin-right:auto}
.cl-premios{display:grid;gap:16px;margin-top:30px;text-align:left}@media(min-width:640px){.cl-premios{grid-template-columns:repeat(2,minmax(0,1fr))}}@media(min-width:1100px){.cl-premios{grid-template-columns:repeat(4,minmax(0,1fr))}}
.cl-premios>div{background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.14);border-radius:var(--r);padding:24px 22px}
.cl-premio-i{width:46px;height:46px;border-radius:14px;display:grid;place-items:center;background:#C8A45C;color:#1B1408}.cl-premio-i svg{width:23px;height:23px}
.cl-premios h3{margin:16px 0 0;font-size:19px;letter-spacing:-.02em}.cl-premios p{margin:8px 0 0;color:rgba(255,255,255,.85);font-size:15.5px;line-height:1.5}
.t-faq,.cl-faq{scroll-margin-top:80px}
.cl-cuantos{display:inline-flex;align-items:center;gap:10px;margin:22px 0 0;padding:9px 16px 9px 12px;border-radius:99px;background:var(--cl-s);color:var(--cl-t);font-size:15.5px;font-weight:600}
.cl-cuantos b{font-size:19px;font-weight:800;letter-spacing:-.02em;font-variant-numeric:tabular-nums}
.cl-vivo{width:10px;height:10px;border-radius:50%;background:#2FA36B;box-shadow:0 0 0 0 rgba(47,163,107,.5);animation:cl-pulso 2s infinite}
@keyframes cl-pulso{70%{box-shadow:0 0 0 9px rgba(47,163,107,0)}100%{box-shadow:0 0 0 0 rgba(47,163,107,0)}}
@media(prefers-reduced-motion:reduce){.cl-vivo{animation:none}}
.cl-incluye svg,.cl-lista svg{color:var(--cl)}
.cl-comu{background:var(--cl-s)}
.cl-benef{display:grid;gap:16px;margin-top:30px}@media(min-width:720px){.cl-benef{grid-template-columns:repeat(2,minmax(0,1fr))}}@media(min-width:1080px){.cl-benef{grid-template-columns:repeat(3,minmax(0,1fr))}}
.cl-benef>div{background:var(--card);border-radius:var(--r);padding:22px;border:1px solid var(--line)}
.cl-benef-i{width:46px;height:46px;border-radius:14px;display:grid;place-items:center;background:var(--cl-f);color:#fff}.cl-benef-i svg{width:24px;height:24px}
.cl-benef>div:nth-child(3) .cl-benef-i,.cl-benef>div:nth-child(5) .cl-benef-i{background:var(--acento)}
.cl-benef h3{margin:14px 0 0;font-size:19px;letter-spacing:-.02em}.cl-benef p{margin:6px 0 0;color:var(--fg-2);font-size:15.5px;line-height:1.5}
.cl-benef-btn{margin-top:26px}
.cl-desc-t{margin:40px 0 0;font-size:22px;letter-spacing:-.02em;scroll-margin-top:80px}
.cl-desc{display:grid;gap:14px;margin-top:16px}@media(min-width:720px){.cl-desc{grid-template-columns:repeat(2,minmax(0,1fr))}}@media(min-width:1080px){.cl-desc{grid-template-columns:repeat(4,minmax(0,1fr))}}
.cl-desc>div{background:var(--card);border-radius:var(--r);padding:20px;border:1px solid var(--line)}
.cl-desc-p{display:block;font-size:34px;font-weight:800;letter-spacing:-.04em;line-height:1;color:var(--cl-t)}
.cl-desc h4{margin:10px 0 0;font-size:17px;letter-spacing:-.015em}.cl-desc p{margin:6px 0 0;color:var(--fg-2);font-size:15px;line-height:1.5}
/* Celular: tarjetas compactas (ícono a la izquierda del título) y tira de logros en 2×2 con ícono arriba */
@media(max-width:719px){
  .cl-benef>div,.cl-premios>div{display:grid;grid-template-columns:40px 1fr;column-gap:14px;align-items:center;padding:16px 18px}
  .cl-benef-i,.cl-premio-i{width:40px;height:40px;border-radius:12px}.cl-benef-i svg,.cl-premio-i svg{width:20px;height:20px}
  .cl-benef h3,.cl-premios h3{margin:0;font-size:17px}
  .cl-benef p,.cl-premios p{grid-column:1/-1;margin-top:10px;font-size:15px}
  .cl-benef,.cl-premios{gap:12px;margin-top:22px}
  .cl-numeros li{flex-direction:column;justify-content:flex-start;text-align:center;gap:8px}
  .cl-numeros li b{font-size:17px}.cl-numeros li small{font-size:13px}
  .cl-numeros ul{gap:20px 12px}
}
.cl-fundador{display:inline-block;padding:5px 12px;border-radius:99px;background:#FBF5E8;color:#7A5A1E}:root[data-tema="oscuro"] .cl-fundador{background:rgba(200,164,92,.16);color:#E6CF96}`;


const SCRIPT = `(function(){
  var fq=document.querySelector('.t-faq'); if(fq&&fq.children.length>6){ fq.classList.add('cl-plega','cl-faq-p'); var bb=document.createElement('button'); bb.type='button'; bb.className='cl-mas'; bb.setAttribute('aria-expanded','false'); bb.textContent='Ver todas las preguntas'; fq.after(bb); }
  document.querySelectorAll('.cl-mas').forEach(function(b){ b.addEventListener('click',function(){ var c=b.previousElementSibling; c.classList.add('abierto'); b.setAttribute('aria-expanded','true'); }); });
  var ns=document.querySelectorAll('[data-contar]'), quieto=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  function contar(el){ var fin=+el.dataset.contar||0; if(quieto||fin<5) return; var t0=null, dur=Math.min(1600,500+fin*40); el.textContent='0';
    function paso(t){ if(!t0) t0=t; var p=Math.min(1,(t-t0)/dur); el.textContent=Math.round(fin*(1-Math.pow(1-p,3))).toLocaleString('es-MX'); if(p<1) requestAnimationFrame(paso); } requestAnimationFrame(paso); }
  if('IntersectionObserver' in window){ var io=new IntersectionObserver(function(es){ es.forEach(function(e){ if(e.isIntersecting){ io.unobserve(e.target); contar(e.target); } }); },{threshold:.6}); ns.forEach(function(el){ io.observe(el); }); }
  var f=document.getElementById('form-club'); if(!f||!window.fetch) return;
  var err=document.getElementById('error-compra'), btn=document.getElementById('btn-compra'), txt=btn.innerHTML;
  function mostrar(m){ err.textContent=m; err.hidden=false; btn.disabled=false; btn.innerHTML=txt; }
  f.addEventListener('submit',function(e){
    e.preventDefault();
    var d={ slug:'${SLUG_CLUB}', nombre:f.nombre.value, email:f.email.value.trim(), terminos:!!f.terminos.checked }; if(f.ref) d.ref=f.ref.value;
    if(!d.nombre||d.nombre.trim().length<2){ f.nombre.focus(); return mostrar('Te faltó poner tu nombre.'); }
    if(!f.email.checkValidity()||!d.email){ f.email.focus(); return mostrar('Revisa tu correo: parece que le falta algo.'); }
    if(!d.terminos) return mostrar('Para seguir, acepta los términos y el aviso de privacidad.');
    err.hidden=true; btn.disabled=true; btn.textContent='Abriendo el pago…';
    fetch('/api/checkout',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(d)})
      .then(function(r){return r.json().then(function(j){return {ok:r.ok,j:j};});})
      .then(function(x){ if(x.ok&&x.j.url) location.href=x.j.url; else mostrar(x.j.error||'No pudimos abrir el pago. Intenta de nuevo.'); })
      .catch(function(){ mostrar('Sin conexión. Revisa tu internet e intenta de nuevo.'); });
  });
})();
`;
