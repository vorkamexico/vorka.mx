// Cupo (eventos con registro, cover y QR; segunda app de Diversificación de Vorka México).
// /tienda/cupo/ → ficha comercial única: plan gratis, Cupo Pro por aforo, paquetes, preguntas y compra (usa /api/checkout de siempre).
// Los productos de Cupo (cupo-pro-*, cupo-paquete-*) no tienen página propia: redirigen aquí con ?plan=<slug>.
// La app vive en os.vorka.mx/cupo/ y los eventos en vorka.mx/cupo/<liga>. Aquí solo se vende.
import { attrPlanesCarrito } from './carrito.js';
import { productoPorSlug, registrarAnalitica } from './modelo.js';
import { pagina, esc } from './paginas.js';
import { refDeVisita, precio, masTienda, seccionFaq, seccionCompra, CANDADO_PAGO } from './tienda.js';
import { oferta, ofertas, migas } from './seo.js';
import { resenasDe, ldResenas, seccionResenas } from './resenas.js';
import { FLECHA, CHECK } from './marco.generado.js';
import { ELEGIR } from './elegir.js';
import { heroMarca, seccionQueEs, indiceProducto, CSS_MARCA, CSS_SECCIONES, planesParejos } from './marca-producto.js';
import { seccionDemo } from './demos/marco.js';
import { demoDe } from './demos/index.js';
import { barraCompra } from './barra-compra.js';

const OS = 'https://os.vorka.mx';
const BOT = /bot|crawl|spider|slurp|preview|facebookexternalhit|lighthouse|headless/i;
export const RUTA_CUPO = '/tienda/cupo/';

const NIVELES = [
  { slug: 'cupo-pro-100', personas: '100', para: 'Fiestas, reuniones y talleres' },
  { slug: 'cupo-pro', personas: '300', para: 'Fiestas grandes y eventos de negocio', recomendado: true },
  { slug: 'cupo-pro-1000', personas: '1,000', para: 'Antros, conciertos y festivales' },
  { slug: 'cupo-pro-3000', personas: '3,000', para: 'Eventos masivos' },
];
const PAQUETES = [
  { slug: 'cupo-paquete-5-100', nombre: '5 eventos de hasta 100', texto: 'Para cafés, talleres, comunidades y reuniones mensuales.' },
  { slug: 'cupo-paquete-5', nombre: '5 eventos de hasta 300', texto: 'Para organizadores que hacen un evento al mes.' },
  { slug: 'cupo-paquete-5-1000', nombre: '5 eventos de hasta 1,000', texto: 'Para antros, bares y fiestas de temporada.' },
];
const PRO = ['Entrada por correo y recordatorios un día y dos horas antes', '10 avisos por correo a tus asistentes', 'Cobro de cover sin comisión por transferencia o con tu liga de pago, y confirmas cada pago con un toque',
  'Ligas para tus RPs con ranking y panel', 'Aprobar registros y hasta 6 preguntas propias (matrícula, grupo, empresa…)', 'Check-in con tu equipo y lista en Excel'];
const GRATIS = ['Hasta 30 personas', 'Página del evento con tu foto o tema', 'Registro sin cuentas y entrada con QR, también para sus acompañantes', 'Cada quien se manda su entrada por WhatsApp', 'Cover en la puerta, si quieres cobrarlo', 'Check-in desde tu celular (también sin señal) y lista de espera', 'Sin correos ni RPs'];
// Demos: la de temporada va primero y en grande (Halloween en octubre, Día de Muertos el 1 y 2 de noviembre, Posada en diciembre)
const DEMOS = { halloween: ['demo-halloween', 'halloween', 'Noche de Brujas', 'Fiesta con cover · con acompañantes'], muertos: ['demo-muertos', 'muertos', 'Noche de Ofrendas', 'Día de Muertos · gratis, con acompañantes'],
  posada: ['demo-posada', 'posada', 'Posada de la oficina', 'Posada · cada quien con su acompañante'], networking: ['demo-networking', 'networking', 'Café & Networking', 'Evento de negocio · con aprobación'], fiesta: ['demo-fiesta', 'fiesta', 'Cumple de Vale', 'Fiesta gratis · 30 lugares'] };
function temporada(d = new Date(Date.now() - 6 * 3600e3)) {
  const m = d.getUTCMonth(), dia = d.getUTCDate();
  return m === 9 ? 'halloween' : m === 10 && dia <= 2 ? 'muertos' : m === 11 ? 'posada' : null;
}
const demosDe = t => [t || 'fiesta', ...['networking', 'fiesta', 'halloween'].filter(k => k !== (t || 'fiesta'))].slice(0, 3).map(k => DEMOS[k]);
const FAQ = [
  ['¿Puedo usar Brindi eventos gratis?', `Sí. Los eventos de hasta 30 personas son gratis: página, registro con acompañantes, entrada con QR, check-in y hasta cover cobrado en la puerta. Entra a <a href="${OS}/cupo/">os.vorka.mx/cupo</a>, arma tu evento sin cuenta y publícalo. Pro lo activas solo si necesitas más lugares, correos, cobro por transferencia o RPs.`],
  ['¿Puedo armar mi evento antes de pagar?', `Sí. Arma todo (portada, cover, preguntas, tu liga) y ve cómo queda. Al publicar eliges: gratis, o Pro según tu aforo.`],
  ['¿Cuánto cuesta si van más personas?', 'Brindi Pro se paga una vez por evento según tu aforo: hasta 100 personas $99, hasta 300 $199, hasta 1,000 $299 y hasta 3,000 $599. Si se te llena, subes de nivel desde tu evento.'],
  ['¿Los correos son gratis?', 'No: la entrada por correo, los recordatorios y los avisos vienen con Pro. En el plan gratis cada persona ve su entrada al registrarse, se la manda por WhatsApp con un botón y, si la pierde, la recupera en la página del evento con su correo y un NIP.'],
  ['¿Brindi cobra comisión por mi cover?', 'No. Las personas te pagan directo a ti. Si solo cobras en la puerta, es gratis hasta 30 personas: al escanear su QR te avisa a quién le falta pagar. Para que te paguen antes por transferencia o con tu liga de pago (y confirmar cada pago con un toque) necesitas Pro. Brindi solo cobra el plan Pro.'],
  ['¿Mis invitados pueden llevar a alguien?', 'Sí, si lo activas en tu evento (hasta 5 acompañantes por registro). Quien se registra escribe sus nombres y cada quien recibe su propio QR, que se manda por WhatsApp. Todos cuentan en tu cupo y en la puerta sabes quién llegó.'],
  ['¿Y si no hay señal en la puerta?', 'El check-in guarda la lista en tu celular al abrirlo. Si se cae la señal sigue validando entradas, sin dejar pasar dos veces el mismo QR, y sincroniza solo cuando vuelve.'],
  ['¿Sirve para escuelas o empresas?', 'Sí. Con Pro agregas hasta 6 preguntas al registro (texto, opciones, número o sí/no), como matrícula, grupo o grado en una escuela, o empresa y puesto en un evento de negocios, y las descargas en tu lista de Excel. Esos datos los decide y es responsable de ellos el organizador; Vorka México solo los guarda por su cuenta y los borra junto con el evento. No se permite pedir datos de salud, religión, bancarios, contraseñas ni identificaciones oficiales.'],
  ['¿Cómo funciona para quien asiste y para quien organiza?', 'Tenemos un tutorial paso a paso para cada uno en <a href="https://os.vorka.mx/cupo/#/como-funciona/organizador">os.vorka.mx/cupo/#/como-funciona</a>. Quien asiste no descarga nada ni crea cuenta: abre la liga, aparta su lugar y muestra su QR en la puerta.'],
  ['¿Cómo funcionan las ligas de RP?', 'En tu evento entras a “RPs”, escribes el nombre de cada uno y le compartes su liga y su panel. Tú ves el ranking (registros, pagos y llegadas) y cada RP ve solo a su gente, sin correos ni teléfonos.'],
  ['¿Alguien puede entrar con el QR de otra persona?', 'No dos veces: el check-in muestra el nombre de cada entrada y no deja pasar el mismo QR otra vez. Y nadie saca la entrada de otra persona con solo su correo: se necesita su liga personal, su NIP o su correo.'],
  ['¿Mis invitados pueden compartir sus fotos?', 'Sí, con el álbum de fotos ($199 por evento, también para eventos gratis). Imprimes el QR o lo mandas por WhatsApp; tus invitados lo escanean y suben sus fotos desde su celular, sin instalar nada. Tú eliges cuáles se ven y las descargas todas. Abre el día del evento, dura 6 meses y guarda hasta 200 fotos.'],
  ['¿Qué son los paquetes?', 'Cinco eventos Pro para usar en 12 meses, hasta 20 % más baratos que comprarlos sueltos. Los aplicas al publicar cada evento.'],
  ['¿Cómo lo uso después de pagar?', 'Te llega un correo con el botón para entrar a tus eventos. Al publicar tu evento eliges usar tu evento Pro; si ya está publicado, lo activas desde el evento.'],
  ['¿Y para una boda o XV años?', 'Para una boda, XV años o bautizo, donde la invitación es parte del recuerdo, Brindi también hace <a href="/tienda/brindi/">invitaciones con diseño</a> y confirmación por invitado. La página de evento con registro es para posadas, fiestas, Halloween, networking y talleres.'],
  ['¿Cómo pago? ¿Hay reembolsos?', 'Pago único con tarjeta u OXXO, procesado por Stripe. Con tarjeta tu acceso llega al instante; en OXXO el pago se confirma hasta 1 día hábil después. Si no has aplicado tu evento Pro a ningún evento publicado, te devolvemos tu dinero si lo pides dentro de los 10 días naturales siguientes. Detalles en las <a href="/legal/cupo/">condiciones de Brindi eventos</a>.'],
];

export async function paginaCupo(env, req, url) {
  const { code, cookie } = await refDeVisita(env, req, url);
  const niveles = (await Promise.all(NIVELES.map(async n => ({ ...n, prod: await productoPorSlug(env, n.slug) })))).filter(n => n.prod);
  const paquetes = (await Promise.all(PAQUETES.map(async x => ({ ...x, prod: await productoPorSlug(env, x.slug) })))).filter(x => x.prod);
  // Complemento por evento (también para eventos gratis): el álbum de fotos con QR
  const album = await productoPorSlug(env, 'cupo-album').then(prod => prod ? { slug: 'cupo-album', prod } : null);
  const rec = niveles.find(n => n.recomendado) || niveles[0];
  if (rec && !BOT.test(req.headers.get('user-agent') || '')) await registrarAnalitica(env, 'view_product', { product_id: rec.prod.id, ref_code: code }, req);
  const todos = [...niveles, ...paquetes, ...(album ? [album] : [])];
  const elegido = todos.some(x => x.slug === url.searchParams.get('plan')) ? url.searchParams.get('plan') : rec?.slug;
  const error = url.searchParams.get('error') || '';
  const desde = niveles.length ? Math.min(...niveles.map(n => n.prod.precio_centavos)) : null;
  const t = temporada(), demos = demosDe(t), og = 'https://vorka.mx/assets/tienda/v3/cupo-og.jpg';
  const rs = niveles.length ? await resenasDe(env, RUTA_CUPO) : null;
  const ld = [{ '@context': 'https://schema.org', '@type': 'Product', name: 'Brindi eventos · Eventos y posadas con registro, cover y QR', brand: { '@type': 'Brand', name: 'Brindi' },
    description: 'Página de tu evento, registro sin cuentas, entrada con QR y check-in. Gratis hasta 30 personas; Brindi Pro desde $99 MXN con correos, cover sin comisión y ligas para RPs.',
    image: [og],
    // El plan gratis (hasta 30 personas) no está en la tienda: cuenta como una oferta más, desde $0
    ...(niveles.length ? { offers: ofertas({ ruta: RUTA_CUPO, centavos: todos.map(x => x.prod.precio_centavos), desde: 0, cuantas: todos.length + 1 }), ...ldResenas(rs) } : {}) },
  migas('Posadas y eventos', RUTA_CUPO, [['Brindi', '/tienda/brindi/']]),
  { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: FAQ.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a.replace(/<[^>]+>/g, '') } })) }];
  const opcion = x => `<option value="${esc(x.slug)}"${elegido === x.slug ? ' selected' : ''}>${esc(x.etiqueta)} · ${precio(x.prod)}</option>`;
  return pagina({ navActual: 'catalogo', entrar: { url: `${OS}/cupo/#entrar`, app: 'Brindi eventos' },
    titulo: 'Posadas y eventos con registro y QR | Brindi, gratis hasta 30', ruta: RUTA_CUPO, imagen: og,
    descripcion: 'La página de tu evento en un minuto: registro sin cuentas, entrada con QR y check-in. Gratis hasta 30 personas; Brindi Pro desde $99, cover sin comisión.',
    head: `<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script><style>${CSS}</style>`,
    headers: cookie ? { 'set-cookie': cookie } : {},
    script: SCRIPT,
    cuerpo: `<div class="cu">
${heroMarca('cupo', {
  apoyo: 'Una página bonita para tu fiesta, posada, taller o evento de negocio. La gente aparta su lugar (y el de sus acompañantes) en segundos, sin cuenta, se manda su entrada por WhatsApp y en la puerta escaneas su QR.',
  botones: `<a class="pm-btn" href="${OS}/cupo/#/nuevo">Crear mi evento gratis ${FLECHA}</a><a class="pm-btn sec" href="#planes">Ver precios</a>`,
  despues: `<p class="pm-precio"><b>Gratis hasta 30 personas.</b> Brindi Pro desde ${desde ? precio({ precio_centavos: desde }) : '$99 MXN'} por evento · sin comisión por tu cover · sin mensualidades</p><p class="t-ya">¿Ya tienes cuenta? <a href="${OS}/cupo/#entrar">Entra aquí</a></p>`,
})}
${indiceProducto('cupo', [['que-es', 'Qué es'], ['demo', 'Pruébalo'], ['como', 'Cómo funciona'], ['ejemplos', 'Ejemplos'], ['planes', 'Precios'], ['ayuda', 'Preguntas']], `<a class="pm-btn" href="${OS}/cupo/#/nuevo">Crear mi evento gratis</a>`)}
${seccionQueEs('cupo', { titulo: 'La página de tu evento, con registro y entrada con QR.',
  texto: 'Armas tu evento, compartes tu liga y la gente aparta su lugar (y el de sus acompañantes) en segundos, sin cuenta. <b>En la puerta escaneas su QR</b>, aunque no haya señal, y sabes quién llegó. Gratis hasta 30 personas.',
  para: [['Fiestas, posadas y Halloween', 'Saber cuántos van y cobrar tu cover sin comisión.'], ['Talleres, comunidades y eventos de negocio', 'Registro con tus propias preguntas (como empresa o puesto) y tu lista en Excel.'],
    ['Antros, conciertos y festivales', 'Ligas para tus RPs con ranking y check-in con tu equipo en la puerta.']] })}
${seccionDemo('cupo', demoDe('cupo'))}

<section class="t-sec" id="como"><div class="marco">
  <div class="cab rv"><span class="etiqueta">Así de fácil</span><h2 class="h2">De la idea a la puerta, desde tu celular</h2></div>
  <ol class="cu-pasos">${[['Arma tu evento', 'Título, fecha, lugar y portada. Lo ves como quedará, sin cuenta y sin pagar.'], ['Comparte tu liga', 'vorka.mx/cupo/tu-evento, con QR. La gente aparta su lugar con nombre y correo, y el de sus acompañantes.'],
    ['Cobra sin comisión', 'En la puerta, gratis. Con Pro, también por transferencia o tu liga de pago, y confirmas cada pago con un toque.'], ['Recibe a tu gente', 'Escaneas su QR en la puerta, aunque no haya señal: nadie entra dos veces y sabes quién llegó.']].map(([t, d], k) => `<li class="rv" style="--d:${k * .05}s"><b>${t}</b><p>${d}</p></li>`).join('')}</ol>
  <p class="cu-tuto"><a href="${OS}/cupo/#/como-funciona/organizador">Ver el tutorial paso a paso ${FLECHA}</a></p>
</div></section>

<section class="t-sec" id="ejemplos"><div class="marco">
  <div class="cab rv"><span class="etiqueta">Ejemplos</span><h2 class="h2">Así se ve la página de tu evento</h2><p class="lead">Ábrelos como si fueras a ir: son eventos de demostración.</p></div>
  <div class="cu-demos-h">${demos.map(([s, og, t, d], i) => `<a class="cu-demo${i === 0 ? ' g' : ''}" href="${OS}/e/${s}" target="_blank" rel="noopener"><img src="${OS}/cupo/og/${og}.png" alt="" loading="lazy" width="1200" height="630"><span><b>${t}</b><small>${d}</small></span></a>`).join('')}</div>
</div></section>

${barraCompra({ titulo: 'Brindi eventos', detalle: `Gratis hasta 30 personas · Pro desde ${desde ? precio({ precio_centavos: desde }) : '$99 MXN'} por evento`, href: '#planes', boton: 'Ver planes' })}
<section class="t-sec suave" id="planes"><div class="marco">
  <div class="cab rv"><span class="etiqueta">Precios</span><h2 class="h2">Gratis para empezar. Pro según tu aforo.</h2><p class="lead">Pago único por evento, en pesos mexicanos con IVA incluido. Sin mensualidades ni comisión por boleto.</p></div>
  <div class="cu-planes">
    <article class="cu-plan"><h3>Gratis</h3><p class="cu-para">Para probar y eventos chicos</p><p class="cu-precio"><b>$0</b></p>
      <ul>${GRATIS.map(x => `<li>${CHECK}<span>${x}</span></li>`).join('')}</ul>
      <a class="btn blanco" href="${OS}/cupo/#/nuevo">Crear mi evento gratis</a></article>
    <article class="cu-plan rec"><span class="cu-sello">Para eventos grandes, con cobro anticipado o RPs</span><h3>Brindi Pro</h3><p class="cu-para">Elige según cuántas personas recibes</p>
      <div class="cu-niveles">${niveles.map(n => `<a class="cu-nivel${n.recomendado ? ' dest' : ''}" href="?plan=${n.slug}#comprar" data-plan="${n.slug}"><span><b>Hasta ${n.personas} personas</b><small>${n.para}</small></span><b class="num">${precio(n.prod)}</b></a>`).join('')}</div>
      <ul>${PRO.map(x => `<li>${CHECK}<span>${x}</span></li>`).join('')}</ul></article>
  ${paquetes.length ? `<div class="cu-paq"><div><span class="etiqueta">Paquetes de 5 eventos</span><h3>Si haces eventos seguido, hasta 20 % menos</h3><p>Todo lo de Pro en cada evento, para usar en 12 meses.</p></div>
    <div class="cu-paq-l">${paquetes.map(x => `<a class="cu-nivel" href="?plan=${x.slug}#comprar" data-plan="${x.slug}"><span><b>${x.nombre}</b><small>${x.texto}</small></span><b class="num">${precio(x.prod)}</b></a>`).join('')}</div></div>` : ''}
  ${album ? `<div class="cu-paq" id="album"><div><span class="etiqueta">Para cualquier evento, también el gratis</span><h3>Álbum de fotos con QR</h3><p>Tus invitados escanean un QR y suben sus fotos desde su celular, sin instalar nada. Tú eliges cuáles se ven y las descargas todas. Dura 6 meses desde el día del evento, hasta 200 fotos.</p></div>
    <div class="cu-paq-l"><a class="cu-nivel" href="?plan=cupo-album#comprar" data-plan="cupo-album"><span><b>Álbum de fotos</b><small>Pago único por evento</small></span><b class="num">${precio(album.prod)}</b></a></div></div>` : ''}
  </div>
</div></section>

<section class="t-sec"><div class="marco">
  <div class="cab rv"><span class="etiqueta">Para quien organiza en serio</span><h2 class="h2">Lo que te ahorra Brindi Pro</h2></div>
  <ul class="cu-ben">${[['🎟️', 'Cover sin comisión', 'La gente te paga directo a ti. Avisan que ya pagaron y tú confirmas con un toque: les llega su entrada.'],
    ['📣', 'Ligas para tus RPs', 'Una liga y un QR por RP. Ves cuántos trajo cada quien, cuántos pagaron y cuántos llegaron. Se acabaron las capturas.'],
    ['📬', 'Correos y recordatorios', 'Cada persona recibe su entrada y un recordatorio un día antes y otro dos horas antes. Menos faltistas.'],
    ['📊', 'Tus números', 'Pon tus gastos y la ganancia que quieres: Brindi te dice cuántas entradas vender y cómo vas.']].map(([i, t, d], k) => `<li class="rv" style="--d:${(k % 2) * .05}s"><span aria-hidden="true">${i}</span><b>${t}</b><p>${d}</p></li>`).join('')}</ul>
</div></section>

${todos.length ? seccionCompra({ titulo: 'Activa Brindi Pro', intro: `¿Tu evento es de hasta 30 personas? No necesitas comprar nada: <a href="${OS}/cupo/#/nuevo">créalo gratis</a>.`,
  pasos: [['Eliges según tu aforo', 'O un paquete de 5 eventos si haces varios.'], ['Pagas con tarjeta u OXXO', 'Un pago por evento, sin comisión por boleto.'], ['Te llega tu acceso por correo', 'Pro se aplica al publicar tu evento.']],
  garantias: ['Pago seguro con Stripe: nunca vemos tu tarjeta', 'El cover de tus asistentes llega directo a ti', 'Soporte de personas por correo y WhatsApp'],
  form: `<form class="t-form t-compra" id="form-cupo" method="post" action="/api/checkout" novalidate${attrPlanesCarrito(todos.map(x => x.prod))}>
    ${code ? `<input type="hidden" name="ref" value="${esc(code)}">` : ''}
    <div class="t-campo"><label for="slug">¿Qué quieres comprar?</label><select id="slug" name="slug">
      <optgroup label="Brindi Pro (un evento)">${niveles.map(n => opcion({ ...n, etiqueta: `Hasta ${n.personas} personas` })).join('')}</optgroup>
      ${paquetes.length ? `<optgroup label="Paquetes (5 eventos, 12 meses)">${paquetes.map(x => opcion({ ...x, etiqueta: x.nombre })).join('')}</optgroup>` : ''}
      ${album ? `<optgroup label="Complemento">${opcion({ ...album, etiqueta: 'Álbum de fotos con QR (un evento)' })}</optgroup>` : ''}</select></div>
    <div class="t-campo"><label for="nombre">Tu nombre</label><input id="nombre" name="nombre" type="text" autocomplete="name" required minlength="2" maxlength="120"></div>
    <div class="t-campo"><label for="email">Correo electrónico</label><input id="email" name="email" type="email" autocomplete="email" inputmode="email" required maxlength="254"><small class="t-ayuda">Aquí te llega tu acceso a Brindi eventos. Si ya tienes eventos, usa el mismo correo.</small></div>
    <div id="puntos-cupo"></div>
    <label class="t-casilla"><input type="checkbox" name="terminos" value="on" required><span>Acepto los <a href="/legal/terminos/" target="_blank">términos</a>, las <a href="/legal/cupo/" target="_blank">condiciones de Brindi eventos</a> y el <a href="/legal/cupo/privacidad/" target="_blank">aviso de privacidad de Brindi eventos</a>.</span></label>
    <p class="t-error" id="error-compra" role="alert"${error ? '' : ' hidden'}>${esc(error)}</p>
    <button class="btn acento" type="submit" id="btn-compra">Ir a pagar ${FLECHA}</button>
    <p class="t-pago">${CANDADO_PAGO}<span><b>Pago 100% protegido</b> · Tarjeta u OXXO con Stripe · Te llega el acceso al confirmarse el pago</span></p>
  </form>` }) : ''}

${ELEGIR('cupo')}
${seccionResenas(rs)}
${seccionFaq({ titulo: 'Antes de empezar', items: FAQ.map(([q, a]) => `<details><summary>${esc(q)}</summary><div>${a}</div></details>`).join(''), pie: '<p class="t-nota t-legal"><a href="/legal/cupo/">Condiciones de Brindi eventos</a> · <a href="/legal/cupo/privacidad/">Aviso de privacidad</a> · <a href="/legal/cupo/privacidad-asistentes/">Privacidad para asistentes</a> · Brindi · Powered by vorka.mx</p>' })}
<section class="t-sec"><div class="marco"><div class="cu-cierre"><p><b>Arma tu evento gratis y ve cómo queda.</b> Sin cuenta y sin pagar; Pro solo si lo necesitas.</p><a class="pm-btn" href="${OS}/cupo/#/nuevo">Crear mi evento gratis ${FLECHA}</a></div></div></section>
${await masTienda(env, 'eventos')}
</div>`,
  });
}

const CSS = `${CSS_MARCA}${CSS_SECCIONES}${planesParejos('cu')}
/* Marca de producto: blanco, tinta y un solo color (el burdeos de Brindi); en oscuro se aclara con la tinta del tema */
.cu{--pm:#8A2E4A;--cu-a:#8A2E4A;--cu-at:color-mix(in srgb,#8A2E4A 80%,var(--fg));--cu-t:var(--fg);--cu-f:var(--bg-2)}
.pm-precio{margin:16px 0 0;font-size:15px;color:var(--fg-2)}.pm-precio b{color:var(--fg)}
.cu .t-sec{padding-top:clamp(64px,8vw,96px)}
.cu .etiqueta{color:var(--cu-at)}.cu .etiqueta::before{background:var(--cu-a)}
.cu .btn.tinta,.cu #form-cupo .btn.acento{background:var(--cu-a);color:#fff;box-shadow:0 12px 28px -14px var(--cu-a)}
.cu-tuto{margin:22px 0 0}.cu-tuto a{color:var(--cu-at);font-weight:700;text-decoration:none;display:inline-flex;align-items:center;gap:6px}.cu-tuto svg{width:16px;height:16px}
.cu-cierre{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:16px 24px;padding:28px;border-radius:24px;background:var(--bg-2)}.cu-cierre p{margin:0;font-size:15.5px;color:var(--fg-2);max-width:36em}.cu-cierre b{color:var(--fg)}.cu-cierre .pm-btn{color:#fff}
.cu-demos-h{display:grid;gap:16px;grid-template-columns:repeat(auto-fit,minmax(min(100%,280px),1fr))}
.cu-demo{display:grid;background:var(--card);border-radius:18px;overflow:hidden;text-decoration:none;color:inherit;border:1px solid var(--line);}
.cu-demo img{width:100%;height:auto;aspect-ratio:1200/630;object-fit:cover;display:block}
.cu-demo span{padding:10px 14px 12px}.cu-demo b{display:block;font-size:16px}.cu-demo small{color:var(--fg-2);font-size:13px}
.cu-pasos{list-style:none;padding:0;margin:0;display:grid;gap:16px;grid-template-columns:repeat(auto-fill,minmax(min(100%,230px),1fr));counter-reset:p}
.cu-pasos li{background:var(--card);border:1px solid var(--line);border-radius:22px;padding:24px;counter-increment:p}.cu-pasos li::before{content:counter(p);display:grid;place-items:center;width:32px;height:32px;border-radius:50%;background:var(--cu-a);color:#fff;font-weight:800;margin-bottom:10px}
.cu-pasos b{font-size:15.5px}.cu-pasos p{margin:4px 0 0;color:var(--fg-2)}
.cu-planes{display:grid;gap:18px;align-items:start}
@media(min-width:900px){.cu-planes{grid-template-columns:.85fr 1.15fr;grid-template-areas:'gratis pro' 'paq pro';column-gap:22px}.cu-planes>.cu-plan:first-child{grid-area:gratis}.cu-planes>.cu-plan.rec{grid-area:pro}.cu-planes>.cu-paq{grid-area:paq}}
.cu-plan{position:relative;background:var(--card);border:1.5px solid var(--line);border-radius:22px;padding:24px;display:grid;gap:8px}
.cu-plan.rec{border-color:var(--cu-a);box-shadow:0 24px 50px -28px rgba(109,40,217,.45)}
.cu-sello{position:absolute;top:-12px;left:24px;background:var(--cu-a);color:#fff;font-size:12px;font-weight:800;padding:4px 12px;border-radius:999px}
.cu-plan h3{font:800 26px/1.1 system-ui,-apple-system,sans-serif;letter-spacing:-.03em;margin:4px 0 0}.cu-para{color:var(--fg-2);margin:0}
.cu-precio{margin:6px 0 0}.cu-precio b{font-size:36px;letter-spacing:-.03em}
.cu-plan ul{list-style:none;padding:0;margin:8px 0 12px;display:grid;gap:8px}.cu-plan li{display:flex;gap:8px;align-items:flex-start;font-size:15px}.cu-plan li svg{flex:none;width:18px;height:18px;margin-top:3px;color:var(--cu-at)}
.cu-niveles,.cu-paq-l{display:grid;gap:10px;margin:6px 0}
.cu-nivel{display:flex;justify-content:space-between;align-items:center;gap:12px;padding:12px 14px;border-radius:14px;border:1px solid var(--line);background:var(--cu-f);text-decoration:none;color:var(--cu-t)}
.cu-nivel.dest{border:2px solid var(--cu-a);background:var(--card)}.cu-nivel small{display:block;color:var(--fg-2);font-size:13px}.cu-nivel .num{font-size:20px;white-space:nowrap}
.cu-paq{background:var(--card);border:1.5px solid var(--line);border-radius:22px;padding:24px;display:grid;gap:16px;align-content:start}
.cu-paq h3{font:800 22px/1.15 system-ui,-apple-system,sans-serif;letter-spacing:-.02em;margin:6px 0}.cu-paq p{margin:0;color:var(--fg-2)}
.cu-ben{list-style:none;padding:0;margin:0;display:grid;gap:16px;grid-template-columns:repeat(auto-fill,minmax(min(100%,280px),1fr))}
.cu-ben li{background:var(--card);border:1px solid var(--line);border-radius:22px;padding:24px}.cu-ben span{font-size:28px}.cu-ben b{display:block;font-size:16px;margin:8px 0 4px}.cu-ben p{margin:0;color:var(--fg-2)}`;

const SCRIPT = `(function(){
  var f=document.getElementById('form-cupo'); if(!f||!window.fetch) return;
  document.querySelectorAll('[data-plan]').forEach(function(a){ a.addEventListener('click',function(e){ var s=document.getElementById('slug'); if(!s) return; e.preventDefault(); s.value=a.dataset.plan; document.getElementById('comprar').scrollIntoView({behavior:'smooth'}); setTimeout(function(){ f.nombre.focus({preventScroll:true}); },500); }); });
  var err=document.getElementById('error-compra'), btn=document.getElementById('btn-compra'), txt=btn.innerHTML;
  function mostrar(m){ err.textContent=m; err.hidden=false; btn.disabled=false; btn.innerHTML=txt; }
  f.addEventListener('submit',function(e){
    e.preventDefault();
    var d={ slug:f.slug.value, nombre:f.nombre.value, email:f.email.value.trim(), terminos:!!f.terminos.checked }; if(f.ref) d.ref=f.ref.value; if(f.codigo&&f.codigo.value) d.codigo=f.codigo.value.trim(); if(f.usar_puntos&&f.usar_puntos.checked) d.usar_puntos=true;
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
