// Tienda › Diseño para PyMEs (vorka.mx/tienda/diseno-para-pymes/): tres paquetes de diseño para redes (migración 0105).
// Se venden a la quincena + IVA por transferencia (cotización de Vorka OS). Con tarjeta son suscripciones mensuales que ya traen
// la comisión de Stripe, para que a Vorka le llegue íntegro lo mismo que por transferencia con IVA.
// Escalera de precios (pedido del usuario, «como Cinépolis»): Esencial es la entrada, Crece suma videos y anuncios, e Imparable
// (el único donde publicamos por el cliente) es el que se destaca: por $2,000 más que Crece, casi el doble de todo y la página web.
import { attrPlanesCarrito } from './carrito.js';
import { pagina, esc } from './paginas.js';
import { productoPorSlug, registrarAnalitica } from './modelo.js';
import { refDeVisita, precio, seccionFaq } from './tienda.js';
import { FLECHA, CHECK } from './marco.generado.js';
import { barraCompra } from './barra-compra.js';
import { waServicio, panelPlatiquemos, CSS_PLATIQUEMOS, WA_VORKA, ICO_WA } from './servicios-wa.js';

export const RUTA_DISENO_PYMES = '/tienda/diseno-para-pymes/';
export const SLUG_DISENO_PYMES = 'diseno-pymes-mensual';
// [clave, nombre, slug, quincena antes de IVA, frase, incluye]
export const PLANES_DISENO = [
  { clave: 'esencial', nombre: 'Esencial', slug: 'diseno-pymes-mensual', quincena: 1000, frase: 'Para verte bien cada semana',
    incluye: ['10 diseños al mes: carruseles, publicaciones, historias o flyers', 'El texto de cada uno, listo para copiar y pegar', 'Tu calendario con día y hora para publicar', 'Una ronda de cambios por diseño', 'Tú publicas'] },
  { clave: 'crece', nombre: 'Crece', slug: 'diseno-crece-mensual', quincena: 2000, frase: 'Para que te escriban más', destacado: true, cinta: 'Recomendado',
    salto: 'Por $1,000 más que Esencial: 6 diseños más, 4 videos editados y tus anuncios.',
    incluye: ['16 diseños al mes, los que necesites', 'Edición de hasta 4 videos al mes con lo que grabes', 'Manejamos tus anuncios en Facebook e Instagram', 'Reporte mensual: qué funcionó y qué sigue', 'Dos rondas de cambios por diseño', 'Tú publicas, con tu calendario listo'] },
  { clave: 'imparable', nombre: 'Imparable', slug: 'diseno-total-mensual', quincena: 4000, frase: 'Tu departamento de marketing completo', cinta: 'Todo incluido',
    salto: 'Por $2,000 más que Crece: casi el doble de diseños, el doble de videos, publicamos por ti y tu página web incluida.',
    incluye: ['30 diseños y 8 videos al mes', 'Repártelos entre hasta 3 negocios o proyectos', 'Publicamos y programamos todo por ti', 'Tus anuncios y tu reporte mensual', 'Tu página web incluida, con sus cambios', 'Videollamada de estrategia cada mes', 'Diseños urgentes en 48 horas'] },
];
const pesos = n => `$${n.toLocaleString('es-MX')}`;
export const PRECIO_DESDE = `Desde ${pesos(PLANES_DISENO[0].quincena)} a la quincena + IVA`;
export const WA_DISENO_PYMES = `${WA_VORKA}?text=${encodeURIComponent('Hola Vorka, ya pagué mi plan de Diseño para PyMEs. Les mando mis fotos y lo que quiero vender este mes.')}`;
const waPlan = pl => `${WA_VORKA}?text=${encodeURIComponent(`Hola Vorka, me interesa el plan ${pl.nombre} de Diseño para PyMEs (${pesos(pl.quincena)} a la quincena).\n\nLes cuento de mi negocio:\n• Nombre del negocio:\n• A qué se dedica:\n• Ciudad:\n• Mis redes:`)}`;
const WA_DUDA = `${WA_VORKA}?text=${encodeURIComponent('Hola Vorka, me interesa Diseño para PyMEs. ¿Me ayudan a elegir mi plan?')}`;
const WA_MEDIDA = `${WA_VORKA}?text=${encodeURIComponent('Hola Vorka, me interesa un plan personalizado de Diseño para PyMEs. Les cuento qué necesito:')}`;
const BOT = /bot|crawl|spider|slurp|preview|facebookexternalhit|lighthouse|headless/i;
const CUENTA = [
  ['Carrusel', 'Hasta 5 láminas en una sola publicación'],
  ['Publicación', 'Una imagen para Facebook e Instagram'],
  ['Historias', 'Una historia o una serie de hasta 3'],
  ['Flyer de evento o promoción', 'En versión publicación y versión historia'],
  ['Estado de WhatsApp', 'Una imagen para tus estados o tu canal'],
];
const FAQ = [
  ['¿Cuál plan me conviene?', 'Si quieres verte bien y tú puedes publicar, Esencial. Para la mayoría recomendamos Crece: por $1,000 más tienes 6 diseños más, videos editados y tus anuncios para que te escriban más. Si no quieres preocuparte por nada, Imparable: es el único donde publicamos por ti, con tu página web incluida. Si ninguno te queda, te armamos un plan personalizado.'],
  ['¿Cómo funciona cada mes?', 'El día 1 nos mandas por WhatsApp tus fotos, tus videos grabados con el celular, lo que quieres vender, tus precios y lo que viene en el mes. A más tardar el día 6 te entregamos tus diseños, cada uno con su texto, y tu calendario.'],
  ['¿Y si tengo un evento o una promoción?', 'Avísanos con 5 días hábiles y diseñamos su flyer y sus historias en lugar de otras piezas del mes. Tus diseños se acomodan a lo que tu negocio necesite.'],
  ['¿Y si no tengo buenas fotos?', 'Te mandamos una guía corta para tomarlas con tu celular. Si un mes no llegan, trabajamos con las que ya tenemos de tu negocio para que no te quedes sin publicar.'],
  ['¿Los anuncios están incluidos?', 'En Crece e Imparable armamos, segmentamos y revisamos tus anuncios. Lo que inviertes en anuncios lo pagas tú directo a Facebook e Instagram, con tu tarjeta, y tú decides cuánto. Esencial no incluye anuncios.'],
  ['¿Qué no incluye ningún plan?', 'Contestar tus mensajes, ir a grabar o tomar fotos, logo e impresión. Si lo necesitas, te lo cotizamos aparte.'],
  ['¿Cómo se paga?', 'Por transferencia pagas a la quincena más IVA, siempre por adelantado: pídelo por WhatsApp. Con tarjeta se cobra solo cada mes, con todo incluido (IVA y la comisión del pago con tarjeta).'],
  ['¿Hay plazo forzoso?', 'No. Pagas por adelantado y cancelas o cambias de plan cuando quieras. Los diseños que no uses en un mes no se acumulan al siguiente.'],
  ['¿Es para cualquier negocio?', 'Es para negocios pequeños y medianos: fondas, tiendas, estéticas, talleres, reposterías, consultorios y más. Esencial y Crece son para un negocio.'],
  ['¿Tengo varios negocios o proyectos, me sirve?', 'Sí. En Imparable repartes tus 30 diseños y 8 videos entre hasta 3 negocios o proyectos, como quieras cada mes (por ejemplo 15, 10 y 5), y publicamos en las redes de cada uno. La página web incluida es para uno de ellos. Si son más de 3, te armamos un plan personalizado.'],
  ['¿Dónde cambio mi tarjeta o cancelo?', 'En vorka.mx/tienda/suscripcion, con el correo con el que te suscribiste.'],
];

export async function paginaDisenoPymes(env, req, url) {
  const { code, cookie } = await refDeVisita(env, req, url);
  const prods = await Promise.all(PLANES_DISENO.map(pl => productoPorSlug(env, pl.slug)));
  const planes = PLANES_DISENO.map((pl, i) => ({ ...pl, p: prods[i] }));
  const pedido = url.searchParams.get('plan') === 'total' ? 'imparable' : url.searchParams.get('plan');   // ligas viejas (#395)
  const elegido = planes.find(pl => pl.clave === pedido) || planes.find(pl => pl.destacado);
  if (elegido.p && !BOT.test(req.headers.get('user-agent') || '')) await registrarAnalitica(env, 'view_product', { product_id: elegido.p.id, ref_code: code }, req);
  const error = url.searchParams.get('error') || '';
  // Primero se platica por WhatsApp; la liga de pago con tarjeta (?pagar=1&plan=…) la manda Vorka después
  const pagar = url.searchParams.has('pagar');
  const aLaVenta = planes.filter(pl => pl.p);
  const form = !pagar ? panelPlatiquemos({ nombre: 'Diseño para PyMEs', pasos: ['Nos cuentas de tu negocio y qué quieres vender.', 'Te ayudamos a elegir tu plan y cómo prefieres pagar.', 'Nos mandas tus fotos y en 5 días tienes tus primeros diseños.'] })
    : aLaVenta.length ? `<form class="t-form t-compra" id="form-diseno-pymes" method="post" action="/api/checkout" novalidate${attrPlanesCarrito(aLaVenta.map(pl => pl.p))}>
    ${code ? `<input type="hidden" name="ref" value="${esc(code)}">` : ''}
    <fieldset class="dp-elige"><legend>Tu plan</legend>${aLaVenta.map(pl => `<label><input type="radio" name="plan" value="${esc(pl.slug)}"${pl === elegido || (!elegido.p && pl === aLaVenta[0]) ? ' checked' : ''}><span><b>${esc(pl.nombre)}</b> ${precio(pl.p)} al mes</span></label>`).join('')}</fieldset>
    <div class="t-campo"><label for="nombre">Tu nombre</label><input id="nombre" name="nombre" type="text" autocomplete="name" required minlength="2" maxlength="120"></div>
    <div class="t-campo"><label for="email">Correo electrónico</label><input id="email" name="email" type="email" autocomplete="email" inputmode="email" required maxlength="254"><small class="t-ayuda">Aquí te llegan tu recibo y el botón para mandarnos tus fotos por WhatsApp.</small></div>
    <p class="dp-desglose">Con tarjeta se cobra solo cada mes e incluye IVA y la comisión del pago con tarjeta. Por transferencia pagas a la quincena + IVA.</p>
    <label class="t-casilla"><input type="checkbox" name="terminos" value="on" required><span>Acepto los <a href="/legal/terminos/" target="_blank">términos</a>, la renovación automática mensual (cancelo cuando quiera), que los diseños del mes no se acumulan, que la inversión en anuncios la pago yo a Meta, y el <a href="/privacidad/" target="_blank">aviso de privacidad</a>.</span></label>
    <p class="t-error" id="error-compra" role="alert"${error ? '' : ' hidden'}>${esc(error)}</p>
    <button class="btn acento" type="submit" id="btn-compra">Empezar mi plan ${FLECHA}</button>
    <p class="dp-wa"><a href="${WA_DUDA}" target="_blank" rel="noopener">¿Prefieres pagar por transferencia? Escríbenos por WhatsApp</a></p>
  </form>` : `<div class="t-aviso"><p>La contratación en línea abre muy pronto. Mientras, <a href="${WA_DUDA}">escríbenos por WhatsApp</a>.</p></div>`;
  const tarjeta = pl => `<article class="dp-plan${pl.destacado ? ' dp-dest' : ''}">
    ${pl.cinta ? `<span class="dp-cinta${pl.destacado ? '' : ' dp-cinta-2'}">${esc(pl.cinta)}</span>` : ''}
    <h3>${esc(pl.nombre)}</h3><p class="dp-frase">${esc(pl.frase)}</p>
    <p class="dp-monto"><b>${pesos(pl.quincena)}</b> a la quincena <span>+ IVA</span></p>
    ${pl.salto ? `<p class="dp-salto">${esc(pl.salto)}</p>` : ''}
    <ul>${pl.incluye.map(x => `<li>${CHECK}<span>${esc(x)}</span></li>`).join('')}</ul>
    <a class="btn ${pl.destacado ? 'acento' : 'borde'} dp-btn" href="${pagar && pl.p ? `?pagar=1&plan=${pl.clave}#comprar` : waPlan(pl)}"${pagar && pl.p ? '' : ' target="_blank" rel="noopener"'}>${pagar && pl.p ? `Elegir ${esc(pl.nombre)}` : `${ICO_WA}Quiero ${esc(pl.nombre)}`}</a>
    ${pl.p ? `<p class="dp-tarjeta">Con tarjeta: ${precio(pl.p)} al mes, todo incluido</p>` : ''}
  </article>`;
  const ld = [{ '@context': 'https://schema.org', '@type': 'Service', name: 'Diseño para PyMEs', provider: { '@type': 'Organization', name: 'Vorka México', url: 'https://vorka.mx/' },
    description: 'Diseño para redes sociales de negocios pequeños: carruseles, publicaciones, historias y flyers de eventos con su texto listo, en tres planes.', url: `https://vorka.mx${RUTA_DISENO_PYMES}`,
    offers: planes.map(pl => ({ '@type': 'Offer', name: pl.nombre, price: pl.quincena.toFixed(2), priceCurrency: 'MXN', url: `https://vorka.mx${RUTA_DISENO_PYMES}`,
      priceSpecification: { '@type': 'UnitPriceSpecification', price: pl.quincena.toFixed(2), priceCurrency: 'MXN', valueAddedTaxIncluded: false, referenceQuantity: { '@type': 'QuantitativeValue', value: 15, unitCode: 'DAY' } } })) }];
  return pagina({ navActual: 'catalogo',
    titulo: 'Diseño para redes sociales para PyMEs, desde $1,000 a la quincena | Vorka México', ruta: RUTA_DISENO_PYMES,
    descripcion: 'Tu propio departamento de diseño y marketing: carruseles, publicaciones, historias y flyers de eventos con su texto listo para publicar. Tres planes desde $1,000 a la quincena.',
    head: `<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script><style>${CSS}</style>`,
    headers: cookie ? { 'set-cookie': cookie } : {}, script: SCRIPT,
    cuerpo: `<section class="dp-hero"><div class="marco dp-g">
  <div>
    <nav class="t-volver" aria-label="Ruta"><a href="/tienda/">Tienda</a> / Servicios</nav>
    <span class="dp-chip">Planes para PyMEs</span>
    <h1 class="t-h1">Tu propio departamento de <span class="metal">diseño y marketing.</span></h1>
    <p class="t-lead">Nos mandas fotos y lo que quieres vender. Cada mes te entregamos tus diseños listos para publicar, con su texto y el día en que conviene subirlos, para que te escriban por lo que publicaste.</p>
    <figure class="dp-portada"><img src="/assets/tienda/v3/diseno-pymes-portada.webp" width="1600" height="1200" alt="Ejemplos de diseños para negocios: un carrusel, una historia y el flyer de un evento"></figure>
    ${pagar ? `<p class="t-ya"><a href="${WA_DUDA}" target="_blank" rel="noopener">¿Dudas? WhatsApp</a></p>` : ''}
  </div>
${pagar ? barraCompra({ titulo: 'Diseño para PyMEs', detalle: elegido.p ? `${elegido.nombre} · ${precio(elegido.p)} al mes` : '', href: '#comprar', boton: 'Empezar' }) : barraCompra({ titulo: 'Diseño para PyMEs', detalle: PRECIO_DESDE, href: waServicio('Diseño para PyMEs'), boton: 'WhatsApp' })}
  <aside id="comprar" aria-label="${pagar ? 'Empezar mi plan' : 'Escríbenos'}">${form}</aside>
</div></section>
<section class="dp-planes" id="planes"><div class="marco">
  <h2 class="t-h2">Elige cuánto quieres crecer</h2>
  <p class="dp-intro">Los tres son mes con mes, sin plazo forzoso. Cambias de plan cuando quieras.</p>
  <div class="dp-planes-g">${planes.map(tarjeta).join('')}</div>
  <div class="dp-medida"><p><b>¿Necesitas algo distinto?</b> También armamos planes personalizados: más diseños, varias marcas o solo lo que te hace falta.</p><a class="btn borde" href="${WA_MEDIDA}" target="_blank" rel="noopener">${ICO_WA}Armar mi plan</a></div>
</div></section>
<section class="dp-cuenta"><div class="marco">
  <h2 class="t-h2">Tus diseños, como los necesites</h2>
  <p class="dp-cuenta-intro">Cada uno de estos cuenta como un diseño. Los mezclas como quieras cada mes.</p>
  <dl class="dp-cuenta-g">${CUENTA.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
</div></section>
${seccionFaq({ titulo: 'Antes de empezar', items: FAQ.map(([q, a]) => `<details><summary>${esc(q)}</summary><div>${esc(a)}</div></details>`).join('') })}`,
  });
}

const CSS = `${CSS_PLATIQUEMOS}
.dp-hero{padding:clamp(12px,3vw,40px) 0 clamp(28px,4vw,48px)}
.dp-g{display:grid;gap:28px 56px;align-items:start}@media(min-width:980px){.dp-g{grid-template-columns:minmax(0,1.1fr) minmax(340px,.9fr)}}
.dp-g>*{min-width:0}
.dp-chip{display:inline-flex;margin-top:14px;font-size:13px;font-weight:700;padding:6px 12px;border-radius:999px;background:var(--morado-suave);color:var(--morado)}
.dp-portada{margin:22px 0 0;border-radius:var(--r);overflow:hidden;border:1px solid var(--line);box-shadow:var(--sombra-2)}.dp-portada img{display:block;width:100%;height:auto}
.dp-hero h1{margin-top:14px}.dp-hero .t-lead{margin-top:14px;max-width:560px}
#comprar .t-form{background:var(--card);border:1px solid var(--line);border-radius:var(--r);padding:clamp(18px,3vw,28px);box-shadow:var(--sombra-2)}
.dp-elige{border:0;padding:0;margin:0 0 6px;display:grid;gap:8px}.dp-elige legend{font-weight:700;margin-bottom:6px}
.dp-elige label{display:flex;gap:10px;align-items:center;border:1px solid var(--line);border-radius:12px;padding:10px 14px;cursor:pointer}.dp-elige label:has(input:checked){border-color:var(--morado);background:var(--morado-suave)}
.dp-desglose{font-size:14px;color:var(--fg-2);margin:4px 0 12px}
.dp-planes{padding:clamp(20px,3vw,40px) 0}.dp-intro{margin-top:10px;color:var(--fg-2);font-size:17px}
.dp-planes-g{display:grid;gap:18px;margin-top:24px;align-items:stretch}@media(min-width:900px){.dp-planes-g{grid-template-columns:repeat(3,minmax(0,1fr))}}
.dp-plan{position:relative;display:flex;flex-direction:column;background:var(--card);border:1px solid var(--line);border-radius:var(--r);padding:26px 24px}
.dp-dest{border:2px solid var(--morado);box-shadow:var(--sombra-2)}@media(min-width:900px){.dp-dest{transform:translateY(-10px)}}
.dp-cinta{position:absolute;top:-14px;left:24px;background:var(--morado);color:#fff;font-size:13px;font-weight:700;padding:5px 12px;border-radius:999px}
.dp-plan h3{font-size:24px;letter-spacing:-.02em;margin:0}.dp-frase{margin:4px 0 0;color:var(--fg-2)}
.dp-monto{margin:16px 0 0;color:var(--fg-2)}.dp-monto b{font-size:40px;letter-spacing:-.04em;color:var(--fg)}.dp-monto span{font-size:14px}
.dp-cinta-2{background:var(--fg)}
.dp-medida{display:flex;flex-wrap:wrap;gap:14px 24px;align-items:center;justify-content:space-between;margin-top:22px;padding:18px 24px;border:1px dashed var(--line);border-radius:var(--r);background:var(--card)}.dp-medida p{margin:0;color:var(--fg-2);max-width:640px}.dp-medida b{color:var(--fg)}
.dp-salto{margin:10px 0 0;font-size:14.5px;font-weight:600;color:var(--morado)}
.dp-plan ul{display:grid;gap:9px;margin:18px 0 22px;flex:1}.dp-plan li{display:flex;gap:10px;align-items:flex-start;font-size:15.5px;color:var(--fg-2)}.dp-plan li svg{width:18px;height:18px;flex:none;margin-top:3px;color:var(--verde)}
.dp-btn{display:inline-flex;align-items:center;justify-content:center;gap:10px;width:100%}.dp-tarjeta{margin:10px 0 0;font-size:13px;color:var(--fg-2);text-align:center}
.dp-cuenta{padding:clamp(28px,4vw,56px) 0}.dp-cuenta-intro{margin-top:12px;max-width:720px;font-size:17px;color:var(--fg-2)}
.dp-cuenta-g{display:grid;gap:14px;margin:22px 0 0}@media(min-width:760px){.dp-cuenta-g{grid-template-columns:repeat(2,minmax(0,1fr))}}@media(min-width:1100px){.dp-cuenta-g{grid-template-columns:repeat(5,minmax(0,1fr))}}
.dp-cuenta-g>div{background:var(--card);border:1px solid var(--line);border-radius:var(--r);padding:18px 20px}.dp-cuenta-g dt{font-weight:750;font-size:16px}.dp-cuenta-g dd{margin:4px 0 0;color:var(--fg-2);font-size:15.5px}
.dp-wa{font-size:14px;margin:12px 0 0;text-align:center}`;

const SCRIPT = `(function(){
  var f=document.getElementById('form-diseno-pymes'); if(!f||!window.fetch) return;
  var err=document.getElementById('error-compra'), btn=document.getElementById('btn-compra'), txt=btn.innerHTML;
  function mostrar(m){ err.textContent=m; err.hidden=false; btn.disabled=false; btn.innerHTML=txt; }
  f.addEventListener('submit',function(e){
    e.preventDefault();
    var pl=f.querySelector('input[name=plan]:checked');
    var d={ slug:pl?pl.value:'${SLUG_DISENO_PYMES}', sucursales:0, nombre:f.nombre.value, email:f.email.value.trim(), terminos:!!f.terminos.checked }; if(f.ref) d.ref=f.ref.value;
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
