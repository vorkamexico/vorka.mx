// Tienda › Tu página web (vorka.mx/tienda/pagina-web/): el plan de $499 al mes (migración 0082) como SUSCRIPCIÓN (Stripe Billing, como Cuentas).
// Diseño personalizado: $499 de pago único con el primer mes, siempre (migración 0091, suscripcion.instalacion_obligatoria).
// El dominio no se cobra aquí: se paga por transferencia a Vorka por WhatsApp. Producto: migración 0070 (pagina-web-mensual).
// La página del servicio, con todo el detalle, es /servicios/pagina-web/ (_tienda no la genera: _sitio/paginaweb.py).
// Las condiciones (12 meses, dominio, cambios) son las mismas que allá y que en Vorka Learn (src/learn-web.js › PLAN_WEB).
import { attrPlanesCarrito } from './carrito.js';
import { pagina, esc } from './paginas.js';
import { productoPorSlug, registrarAnalitica } from './modelo.js';
import { one } from './util.js';
import { sinInstalacion } from './suscripciones.js';
import { refDeVisita, precio, seccionFaq } from './tienda.js';
import { FLECHA, CHECK } from './marco.generado.js';
import { barraCompra } from './barra-compra.js';
import { waServicio, panelPlatiquemos, CSS_PLATIQUEMOS } from './servicios-wa.js';

export const RUTA_PAGINA_WEB = '/tienda/pagina-web/';
export const SLUG_PAGINA_WEB = 'pagina-web-mensual';
export const WA_PAGINA_WEB = `https://wa.me/528117804869?text=${encodeURIComponent('Hola Vorka, ya pagué mi suscripción de Tu página web. ¿Qué necesitan para empezar?')}`;
const WA_DUDA = `https://wa.me/528117804869?text=${encodeURIComponent('Hola Vorka, tengo una duda sobre Tu página web de $499 al mes.')}`;
const BOT = /bot|crawl|spider|slurp|preview|facebookexternalhit|lighthouse|headless/i;
const INCLUYE = ['Diseño personalizado con tu logo, fotos y colores ($499, una sola vez)', 'Hospedaje con candado de seguridad (HTTPS)', 'Hasta 3 cambios pequeños al mes', 'Botón de WhatsApp y formulario de contacto', 'Alta en Google Search Console y en tu Perfil de Negocio'];
const FAQ = [
  ['¿Cómo pago el dominio?', 'Aparte, por transferencia a Vorka México. Después de suscribirte nos escribes por WhatsApp, te decimos el costo exacto de tu dominio (depende de la terminación, como .mx o .com) y te pasamos los datos. Se paga una vez al año.'],
  ['¿Cómo funciona el plan de 12 meses?', 'Tu suscripción se cobra cada mes en tu tarjeta. El diseño personalizado se paga una sola vez ($499) junto con tu primer mes. Si cancelas antes de los 12 meses, pagas los meses que falten. Si dejas de pagar, tu página se da de baja. Después de los 12 meses sigues mes con mes.'],
  ['¿Cómo empiezo?', 'Nos escribes por WhatsApp con los datos de tu negocio. Te decimos cómo quedaría y cuánto cuesta para tu caso, y te mandamos la liga para suscribirte. Después te pedimos tu logo, fotos y textos, diseñamos tu página y te la mostramos antes de publicarla.'],
  ['¿El dominio queda a mi nombre?', 'Lo registramos nosotros para darte el servicio completo. Si dejas el plan al corriente, te lo transferimos para que lo sigas usando. Si dejas de pagar, la página se da de baja y el dominio se queda con nosotros hasta que se liquide su pago anual o los meses que falten del plan.'],
  ['¿Dónde cambio mi tarjeta o cancelo?', 'En vorka.mx/tienda/suscripcion, con el correo con el que te suscribiste.'],
];

export async function paginaPaginaWeb(env, req, url) {
  const { code, cookie } = await refDeVisita(env, req, url);
  const p = await productoPorSlug(env, SLUG_PAGINA_WEB);
  // El diseño de pago único (prod_pagina_web_diseno): el checkout lo agrega siempre; aquí solo se muestra en el total
  // ?cupon=SOCIAL (proyectos sociales, migración 0092): el diseño no se cobra; el código viaja oculto al checkout
  const cupon = String(url.searchParams.get('cupon') || '').trim().toUpperCase().slice(0, 40);
  const social = p && sinInstalacion(p, cupon) ? cupon : null;
  const diseno = !social && p?.contenido?.suscripcion?.instalacion ? await one(env, 'SELECT precio_centavos FROM products WHERE id = ? AND activo = 1', p.contenido.suscripcion.instalacion) : null;
  if (p && !BOT.test(req.headers.get('user-agent') || '')) await registrarAnalitica(env, 'view_product', { product_id: p.id, ref_code: code }, req);
  const error = url.searchParams.get('error') || '';
  // Primero se platica por WhatsApp; la liga de pago (?pagar=1) la manda Vorka después. El cupón SOCIAL también la abre.
  const pagar = url.searchParams.has('pagar') || !!social;
  const form = !pagar ? panelPlatiquemos({ nombre: 'Tu página web', pasos: ['Nos cuentas de tu negocio por WhatsApp.', 'Te decimos cómo quedaría y cuánto cuesta para tu caso.', 'Te mandamos la liga para suscribirte y empezamos.'] })
    : p ? `<form class="t-form t-compra" id="form-pagina-web" method="post" action="/api/checkout" novalidate${attrPlanesCarrito([p])}>
    ${code ? `<input type="hidden" name="ref" value="${esc(code)}">` : ''}
    ${social ? `<input type="hidden" name="codigo" value="${esc(social)}">` : ''}
    <div class="t-campo"><label for="nombre">Tu nombre</label><input id="nombre" name="nombre" type="text" autocomplete="name" required minlength="2" maxlength="120"></div>
    <div class="t-campo"><label for="email">Correo electrónico</label><input id="email" name="email" type="email" autocomplete="email" inputmode="email" required maxlength="254"><small class="t-ayuda">Aquí te llegan tu recibo y el botón para empezar por WhatsApp.</small></div>
    <p class="pw-total">Pagas hoy <b id="pw-hoy">${diseno ? precio({ precio_centavos: p.precio_centavos + diseno.precio_centavos }) : precio(p)}</b> <span id="pw-luego">y luego ${precio(p)} cada mes</span></p>
    ${social ? `<p class="pw-desglose pw-social">Código ${esc(social)}: el diseño personalizado va por cuenta de Vorka ✓</p>` : ''}
    ${diseno ? `<p class="pw-desglose">Tu primer mes (${precio(p)}) + diseño personalizado (${precio(diseno)}, una sola vez).</p>` : ''}
    <p class="pw-dominio">El dominio se paga aparte, por transferencia, una vez al año: te pasamos el costo exacto por WhatsApp.</p>
    <label class="t-casilla"><input type="checkbox" name="terminos" value="on" required><span>Acepto los <a href="/legal/terminos/" target="_blank">términos</a>, el <a href="/servicios/pagina-web/#t-cond" target="_blank">plan de 12 meses</a> con renovación automática mensual (si dejo de pagar, la página se da de baja y el dominio se queda con Vorka hasta liquidar lo pendiente) y el <a href="/privacidad/" target="_blank">aviso de privacidad</a>.</span></label>
    <p class="t-error" id="error-compra" role="alert"${error ? '' : ' hidden'}>${esc(error)}</p>
    <button class="btn acento" type="submit" id="btn-compra">Suscribirme ${FLECHA}</button>
  </form>` : `<div class="t-aviso"><p>La suscripción abre muy pronto. Mientras, <a href="${WA_DUDA}">escríbenos por WhatsApp</a>.</p></div>`;
  const ld = [{ '@context': 'https://schema.org', '@type': 'Service', name: 'Tu página web', provider: { '@type': 'Organization', name: 'Vorka México', url: 'https://vorka.mx/' },
    description: 'Página web para tu negocio por suscripción mensual: diseño personalizado de pago único, hospedaje con SSL, cambios cada mes, botón de WhatsApp y alta en Google.', url: `https://vorka.mx${RUTA_PAGINA_WEB}`,
    ...(p ? { offers: { '@type': 'Offer', price: (p.precio_centavos / 100).toFixed(2), priceCurrency: 'MXN', url: `https://vorka.mx${RUTA_PAGINA_WEB}`,
      priceSpecification: { '@type': 'UnitPriceSpecification', price: (p.precio_centavos / 100).toFixed(2), priceCurrency: 'MXN', unitText: 'MONTH' } } } : {}) }];
  return pagina({ navActual: 'catalogo',
    titulo: 'Tu página web: diseño y mantenimiento desde $499 al mes | Vorka México', ruta: RUTA_PAGINA_WEB, imagen: 'https://vorka.mx/assets/tienda/v3/pagina-web-og.jpg',
    descripcion: 'La página web de tu negocio, diseñada, publicada y mantenida por Vorka, desde $499 al mes + diseño personalizado. Escríbenos por WhatsApp y te decimos cómo quedaría. Hospedaje con SSL, cambios cada mes, botón de WhatsApp y alta en Google. El dominio se paga aparte.',
    head: `<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script><style>${CSS}</style>`,
    headers: cookie ? { 'set-cookie': cookie } : {}, script: SCRIPT,
    cuerpo: `<section class="pw-hero"><div class="marco pw-g">
  <div>
    <nav class="t-volver" aria-label="Ruta"><a href="/tienda/">Tienda</a> / Servicios</nav>
    <span class="pw-chip">Suscripción mensual</span>
    <h1 class="t-h1">Tu página web desde <span class="metal">${p ? precio(p).replace(' MXN', '') : '$499'} al mes.</span></h1>
    <p class="t-lead">La diseñamos, la publicamos y la mantenemos por ti. ${pagar ? 'Te suscribes aquí con tarjeta y empezamos por WhatsApp.' : 'Escríbenos por WhatsApp, nos cuentas de tu negocio y te decimos cómo quedaría.'}</p>
    <ul class="pw-inc">${INCLUYE.map(x => `<li>${CHECK}<span>${esc(x)}</span></li>`).join('')}</ul>
    <p class="t-ya"><a href="/servicios/pagina-web/">Ver todo el detalle del servicio</a>${pagar ? ` · <a href="${WA_DUDA}" target="_blank" rel="noopener">¿Dudas? WhatsApp</a>` : ''}</p>
  </div>
${pagar ? barraCompra({ titulo: 'Tu página web', detalle: p ? `${precio(p)} al mes` : '', href: '#comprar', boton: 'Suscribirme' }) : barraCompra({ titulo: 'Tu página web', detalle: p ? `Desde ${precio(p)} al mes` : '', href: waServicio('Tu página web'), boton: 'WhatsApp' })}
  <aside id="comprar" aria-label="${pagar ? 'Suscribirme' : 'Escríbenos'}">${form}</aside>
</div></section>
${seccionFaq({ titulo: pagar ? 'Antes de suscribirte' : 'Preguntas frecuentes', items: FAQ.map(([q, a]) => `<details><summary>${esc(q)}</summary><div>${esc(a)}</div></details>`).join('') })}`,
  });
}

const CSS = `${CSS_PLATIQUEMOS}
.pw-hero{padding:clamp(12px,3vw,40px) 0 clamp(40px,5vw,64px)}
.pw-g{display:grid;gap:28px 56px;align-items:start}@media(min-width:980px){.pw-g{grid-template-columns:minmax(0,1.1fr) minmax(340px,.9fr)}}
.pw-g>*{min-width:0}
.pw-chip{display:inline-flex;margin-top:14px;font-size:13px;font-weight:700;padding:6px 12px;border-radius:999px;background:var(--morado-suave);color:var(--morado)}
.pw-hero h1{margin-top:14px}.pw-hero .t-lead{margin-top:14px;max-width:560px}
.pw-inc{display:grid;gap:10px;margin:22px 0 0}.pw-inc li{display:flex;gap:10px;align-items:flex-start;font-size:16px;color:var(--fg-2)}.pw-inc svg{width:18px;height:18px;flex:none;margin-top:3px;color:var(--verde)}
#comprar .t-form{background:var(--card);border:1px solid var(--line);border-radius:var(--r);padding:clamp(18px,3vw,28px);box-shadow:var(--sombra-2)}
.pw-total{font-size:15.5px;margin:6px 0 4px}.pw-desglose{font-size:14px;color:var(--fg-2);margin:0 0 10px}.pw-social{color:var(--verde);font-weight:600}.pw-total b{font-size:22px;letter-spacing:-.02em}
.pw-dominio{font-size:14px;color:var(--fg-2);margin:0 0 12px;padding:10px 12px;border-radius:12px;background:var(--bg-2)}`;

const SCRIPT = `(function(){
  var f=document.getElementById('form-pagina-web'); if(!f||!window.fetch) return;
  var err=document.getElementById('error-compra'), btn=document.getElementById('btn-compra'), txt=btn.innerHTML;
  function mostrar(m){ err.textContent=m; err.hidden=false; btn.disabled=false; btn.innerHTML=txt; }
  f.addEventListener('submit',function(e){
    e.preventDefault();
    var d={ slug:'${SLUG_PAGINA_WEB}', sucursales:0, nombre:f.nombre.value, email:f.email.value.trim(), terminos:!!f.terminos.checked, instalacion:true }; if(f.ref) d.ref=f.ref.value; if(f.codigo&&f.codigo.value) d.codigo=f.codigo.value.trim();
    if(!d.nombre||d.nombre.trim().length<2){ f.nombre.focus(); return mostrar('Te faltó poner tu nombre.'); }
    if(!f.email.checkValidity()||!d.email){ f.email.focus(); return mostrar('Revisa tu correo: parece que le falta algo.'); }
    if(!d.terminos) return mostrar('Para seguir, acepta los términos, el plan de 12 meses y el aviso de privacidad.');
    err.hidden=true; btn.disabled=true; btn.textContent='Abriendo el pago…';
    fetch('/api/checkout',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(d)})
      .then(function(r){return r.json().then(function(j){return {ok:r.ok,j:j};});})
      .then(function(x){ if(x.ok&&x.j.url) location.href=x.j.url; else mostrar(x.j.error||'No pudimos abrir el pago. Intenta de nuevo.'); })
      .catch(function(){ mostrar('Sin conexión. Revisa tu internet e intenta de nuevo.'); });
  });
})();`;
