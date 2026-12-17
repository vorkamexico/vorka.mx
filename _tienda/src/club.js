// Vorka Learn › Club Negocio Lleno (vorka.mx/learn/club/): comunidad de $99 al mes para dueños de negocio pequeño (migración 0126).
// Preventa (dic 2026): se cobra con Stripe Billing desde ya; al pagar entra al grupo de WhatsApp del club (variable CLUB_GRUPO_WA;
// sin ella, el botón escribe a Vorka para pedir la liga) y recibe la misión 1 por correo. La ruta completa abre el 11 de enero.
// Precio de fundador: la suscripción de Stripe guarda el precio con el que entró, aunque el producto suba después.
import { pagina, esc } from './paginas.js';
import { productoPorSlug, registrarAnalitica } from './modelo.js';
import { refDeVisita, precio, seccionFaq } from './tienda.js';
import { FLECHA, CHECK } from './marco.generado.js';
import { barraCompra } from './barra-compra.js';
import { marco, boton, lista, esc as escCorreo, P, SOPORTE } from './correo.js';

export const RUTA_CLUB = '/learn/club/';
export const SLUG_CLUB = 'club-negocio-lleno';
export const CLUB_ABRE = 'lunes 11 de enero';
const BOT = /bot|crawl|spider|slurp|preview|facebookexternalhit|lighthouse|headless/i;

// Liga del grupo de WhatsApp del club; mientras no exista, el botón le escribe a Vorka para pedirla
export const grupoClub = env => /^https:\/\/chat\.whatsapp\.com\//.test(env?.CLUB_GRUPO_WA || '') ? env.CLUB_GRUPO_WA
  : `${SOPORTE.whatsapp}?text=${encodeURIComponent('Hola Vorka, ya me uní al Club Negocio Lleno. ¿Me pasan la liga del grupo?')}`;

const LOGRAS = [
  'Tu WhatsApp Business armado para vender: catálogo, respuestas rápidas y estados que dan antojo',
  'Mensajes listos para contestar "¿precio?", cerrar la venta y cobrar',
  'Tu negocio bien puesto en Google Maps, con reseñas que llegan solas',
  'Un mensaje para que tus clientes regresen, en el momento justo',
  'La IA de tu lado para escribir respuestas, promociones y textos en minutos',
];
const ETAPAS = [
  ['Ordena', 'Tu WhatsApp Business, tu catálogo y tus respuestas rápidas, listos en una tarde.'],
  ['Atrae', 'Google Maps, reseñas y estados de WhatsApp para que te encuentren y te escriban.'],
  ['Vende', 'Qué contestar cuando preguntan precio, cómo cerrar la venta y cómo cobrar sin pena.'],
  ['Que regresen', 'El mensaje justo para que tu cliente vuelva y te recomiende.'],
];
const ADENTRO = [
  ['Una misión por semana', 'Cada lunes, una tarea concreta con su plantilla. La haces en menos de una hora.'],
  ['Mensajes para tu giro', 'Listos para copiar: uñas, pestañas, ropa, postres, comida, florería y estética.'],
  ['Instrucciones para la IA', 'Pégalas en ChatGPT, Gemini o Claude y cambia lo de tu negocio.'],
  ['Clase en vivo cada mes', 'Una hora con Brandon Oleynick para resolver tus dudas con tu caso.'],
  ['Reto de 30 días', 'Cada mes, con la comunidad, para que lo que aprendes sí se haga.'],
  ['El grupo del club', 'Dueñas y dueños de negocio que también están creciendo, en WhatsApp.'],
];
const FAQ = [
  ['¿Para quién es?', 'Para dueñas y dueños de negocio pequeño, con local o desde casa, que venden por WhatsApp y redes y quieren más clientes antes de pagar anuncios.'],
  ['¿Cuándo empiezo?', `Hoy mismo. Al pagar entras al grupo del club y te llega tu primera misión: tu WhatsApp listo para vender en una tarde. Tu ruta ya está abierta en vorka.mx/learn/club con la misión 1; desde el ${CLUB_ABRE} se abre una misión nueva cada lunes.`],
  ['¿Qué es el precio de fundador?', 'Quien entra ahora paga $99 al mes mientras siga en el club, aunque el precio suba después.'],
  ['¿Necesito saber de tecnología?', 'No. Todo se hace desde tu celular, con WhatsApp, Google Maps y la IA gratuita, paso a paso.'],
  ['¿Cuánto tiempo me toma?', 'Una misión por semana de menos de una hora, más la clase en vivo una vez al mes si puedes llegar. Si no, queda grabada.'],
  ['¿Cómo se paga?', 'Con tarjeta de crédito o débito, Apple Pay o Google Pay. Se cobra solo cada mes y te llega tu recibo por correo.'],
  ['¿Puedo cancelar?', 'Cuando quieras, sin plazo forzoso, en vorka.mx/tienda/suscripcion con el correo con el que te uniste.'],
  ['¿Y si prefiero que me lo hagan?', 'Dentro del club te decimos cómo te podemos ayudar en Vorka México con tu tarjeta de lealtad, tu página o tus diseños.'],
];

export async function paginaClub(env, req, url) {
  const { code, cookie } = await refDeVisita(env, req, url);
  const p = await productoPorSlug(env, SLUG_CLUB);
  if (p && !BOT.test(req.headers.get('user-agent') || '')) await registrarAnalitica(env, 'view_product', { product_id: p.id, ref_code: code }, req);
  const error = url.searchParams.get('error') || '';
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
  const ld = [{ '@context': 'https://schema.org', '@type': 'Course', name: 'Club Negocio Lleno', inLanguage: 'es-MX',
    description: 'Ruta para dueños de negocio pequeño: vender más por WhatsApp, aparecer en Google Maps, conseguir reseñas, que los clientes regresen y usar la IA.',
    provider: { '@type': 'Organization', name: 'Vorka México', url: 'https://vorka.mx/' }, url: `https://vorka.mx${RUTA_CLUB}`,
    ...(p ? { offers: { '@type': 'Offer', price: (p.precio_centavos / 100).toFixed(2), priceCurrency: 'MXN', category: 'Subscription', url: `https://vorka.mx${RUTA_CLUB}` } } : {}),
    hasCourseInstance: { '@type': 'CourseInstance', courseMode: 'Online', courseWorkload: 'PT1H' } }];
  return pagina({ navActual: 'catalogo',
    titulo: 'Club Negocio Lleno: vende más por WhatsApp y Google Maps | Vorka Learn', ruta: RUTA_CLUB,
    descripcion: 'Para dueños de negocio pequeño: una misión por semana, mensajes listos para tu giro, instrucciones para la IA y clase en vivo cada mes. $99 al mes.',
    head: `<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script><style>${CSS}</style>`,
    headers: cookie ? { 'set-cookie': cookie } : {}, script: SCRIPT,
    cuerpo: `<section class="cl-hero"><div class="marco cl-g">
  <div>
    <nav class="t-volver" aria-label="Ruta"><a href="/learn/">Vorka Learn</a> / Club</nav>
    <h1 class="t-h1">Tu negocio con más clientes, desde tu WhatsApp.</h1>
    <p class="t-lead">Cada semana una misión con su plantilla para que te encuentren en Google Maps, te escriban, te compren y regresen. Con mensajes listos para tu giro y la IA de tu lado.</p>
    <p class="cl-quien">Lo arma Brandon Oleynick con lo que aplicamos en Vorka México con negocios de verdad: estéticas, florerías, cocinas y tiendas.</p>
    <p class="cl-quien">¿Ya eres miembro? <a href="${RUTA_CLUB}entrar/">Entra a tu ruta</a></p>
  </div>
${barraCompra({ titulo: 'Club Negocio Lleno', detalle: p ? `${precio(p)} al mes` : '', href: '#comprar', boton: 'Unirme' })}
  <aside id="comprar" aria-label="Unirme al club">${form}</aside>
</div></section>
<section class="cl-logras"><div class="marco">
  <h2 class="t-h2">En un mes vas a tener</h2>
  <ul class="cl-lista">${LOGRAS.map(x => `<li>${CHECK}<span>${esc(x)}</span></li>`).join('')}</ul>
</div></section>
<section class="cl-ruta"><div class="marco">
  <h2 class="t-h2">La ruta</h2>
  <p class="cl-intro">Cuatro etapas, en orden. Doce misiones, una por semana desde el ${esc(CLUB_ABRE)}. La primera la haces el día que te unes.</p>
  <div class="cl-etapas">${ETAPAS.map(([t, d]) => `<article><h3>${esc(t)}</h3><p>${esc(d)}</p></article>`).join('')}</div>
</div></section>
<section class="cl-adentro"><div class="marco">
  <h2 class="t-h2">Adentro del club</h2>
  <dl class="cl-adentro-g">${ADENTRO.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
</div></section>
${seccionFaq({ titulo: 'Preguntas', items: FAQ.map(([q, a]) => `<details><summary>${esc(q)}</summary><div>${esc(a)}</div></details>`).join('') })}`,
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
<p style="${P}"><b>Misión 1: tu WhatsApp listo para vender en una tarde</b></p>
${lista(mision.map(escCorreo))}
<p style="${P}">Cada misión tiene su paso a paso, una plantilla para copiar y la instrucción para la IA. Entra a tu ruta con este mismo correo (te mandamos un código, sin contraseña), marca la misión 1 como hecha y suma tus primeros puntos. Desde el ${CLUB_ABRE} se abre una misión nueva cada lunes.</p>
${boton(`${env.SITE_URL}${RUTA_CLUB}entrar/`, 'Entrar a mi ruta')}
<p style="${P}">Para cambiar tu tarjeta o cancelar, entra a <a href="${env.SITE_URL}/tienda/suscripcion" style="color:#6b2a85;text-decoration:underline">vorka.mx/tienda/suscripcion</a> con este mismo correo.</p>
<p style="${P};color:#8b8790;font-size:13px">Orden ${escCorreo(orden.id)}</p>`, { etiqueta: 'Club Negocio Lleno' });
  const texto = `Hola, ${nombre}:\n\n¡Te damos la bienvenida al Club Negocio Lleno! Ya eres parte de los fundadores: pagas $99 al mes mientras sigas en el club.\n\nEntra al grupo del club: ${grupo}\n\nMisión 1: tu WhatsApp listo para vender en una tarde\n${mision.map((x, i) => `${i + 1}. ${x}`).join('\n')}\n\nEntra a tu ruta con este mismo correo: ${env.SITE_URL}${RUTA_CLUB}entrar/ (desde el ${CLUB_ABRE} se abre una misión nueva cada lunes)\n\nPara cambiar tu tarjeta o cancelar: ${env.SITE_URL}/tienda/suscripcion\n\nOrden ${orden.id}\nVorka México`;
  return { asunto, html, texto };
}

const CSS = `
.cl-hero{padding:clamp(12px,3vw,40px) 0 clamp(28px,4vw,48px)}
.cl-g{display:grid;gap:28px 56px;align-items:start}@media(min-width:980px){.cl-g{grid-template-columns:minmax(0,1.1fr) minmax(340px,.9fr)}}
.cl-g>*{min-width:0}
.cl-hero h1{margin-top:14px;max-width:640px}.cl-hero .t-lead{margin-top:14px;max-width:580px}
.cl-quien{margin:18px 0 0;max-width:560px;color:var(--fg-2);font-size:15.5px}
#comprar .t-form{background:var(--card);border:1px solid var(--line);border-radius:var(--r);padding:clamp(18px,3vw,28px);box-shadow:var(--sombra-2)}
.cl-precio{margin:0;color:var(--fg-2)}.cl-precio b{font-size:44px;letter-spacing:-.04em;color:var(--fg)}
.cl-fundador{margin:2px 0 16px;font-size:14.5px;font-weight:600;color:var(--morado)}
.cl-nota{font-size:13.5px;color:var(--fg-2);margin:12px 0 0;text-align:center}
.cl-logras,.cl-ruta,.cl-adentro{padding:clamp(24px,4vw,48px) 0}
.cl-lista{display:grid;gap:12px;margin:20px 0 0;max-width:760px}.cl-lista li{display:flex;gap:12px;align-items:flex-start;font-size:17px}.cl-lista li svg{width:20px;height:20px;flex:none;margin-top:3px;color:var(--verde)}
.cl-intro{margin-top:10px;color:var(--fg-2);font-size:17px;max-width:720px}
.cl-etapas{display:grid;gap:14px;margin-top:22px}@media(min-width:760px){.cl-etapas{grid-template-columns:repeat(2,minmax(0,1fr))}}@media(min-width:1100px){.cl-etapas{grid-template-columns:repeat(4,minmax(0,1fr))}}
.cl-etapas article{background:var(--card);border:1px solid var(--line);border-radius:var(--r);padding:20px 22px}.cl-etapas h3{margin:0;font-size:20px;letter-spacing:-.02em}.cl-etapas p{margin:6px 0 0;color:var(--fg-2);font-size:15.5px}
.cl-adentro-g{display:grid;gap:14px;margin:22px 0 0}@media(min-width:760px){.cl-adentro-g{grid-template-columns:repeat(2,minmax(0,1fr))}}@media(min-width:1100px){.cl-adentro-g{grid-template-columns:repeat(3,minmax(0,1fr))}}
.cl-adentro-g>div{background:var(--card);border:1px solid var(--line);border-radius:var(--r);padding:18px 20px}.cl-adentro-g dt{font-weight:750;font-size:16px}.cl-adentro-g dd{margin:4px 0 0;color:var(--fg-2);font-size:15.5px}`;

const SCRIPT = `(function(){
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
})();`;
