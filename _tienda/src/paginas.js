// Marco HTML de las páginas de la tienda: mismo menú, pie y CSS (v3) que el resto de vorka.mx.
// El menú y el pie vienen de _sitio/partes.py vía marco.generado.js (python3 _tienda/marco.py).
import { PIE, VERSION, CSS_TIENDA, LOGO, FLECHA } from './marco.generado.js';
import { esc } from './correo.js';
import { TEMA_HEAD } from './tema.js';
import { temporadaActual, estiloTemporada } from './temporadas.js';
import { CLIENTE_DESCUENTO } from './descuentos.js';
import { DOMINIOS_ADSENSE } from './anuncios.js';
import { CSS_BARRA, SCRIPT_BARRA } from './barra-compra.js';
import { CSS_CARRITO, SCRIPT_CARRITO } from './carrito-global.js';

// Versión del CSS de la tienda según su contenido (cambia sola cuando se edita)
export const ESTILOS = CSS_TIENDA;
const VERSION_CSS = [...CSS_TIENDA].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7).toString(36);

export { esc };
export const nonce = () => btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(16))));

// CSP estricta solo en las rutas de la tienda (el resto del sitio no pasa por el Worker).
// form-action incluye Stripe porque /api/checkout redirige al pago con un 303.
// stripe: páginas del portal de creadores con los componentes incrustados de Stripe Connect
// anuncios: SOLO las páginas de Vorka Learn con AdSense encendido (src/anuncios.js) abren script/frame/connect a Google.
export function seguridad(n, { stripe = false, frames = [], anuncios = false } = {}) {
  const st = stripe ? ' https://connect-js.stripe.com https://js.stripe.com' : '';
  const ad = k => anuncios ? ` ${DOMINIOS_ADSENSE[k].join(' ')}` : '';
  const fr = stripe ? ['https://connect-js.stripe.com', 'https://js.stripe.com'] : [...frames, ...(anuncios ? DOMINIOS_ADSENSE.frame : [])];
  return {
    'content-security-policy': [
      "default-src 'self'",
      `script-src 'self' 'nonce-${n}' https://static.cloudflareinsights.com https://connect.facebook.net${st}${ad('script')}`,
      ...(fr.length ? [`frame-src 'self' ${fr.join(' ')}`] : []),
      "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
      "font-src 'self' https://fonts.gstatic.com",
      "img-src 'self' data: https:",
      `connect-src 'self' https://cloudflareinsights.com https://www.facebook.com https://connect.facebook.net${stripe ? ' https://api.stripe.com https://*.stripe.com' : ''}${ad('connect')}`,
      "form-action 'self' https://checkout.stripe.com",
      "frame-ancestors 'none'",
      "base-uri 'self'",
      "object-src 'none'",
    ].join('; '),
    'strict-transport-security': 'max-age=31536000; includeSubDomains',
    'x-content-type-options': 'nosniff',
    'referrer-policy': 'strict-origin-when-cross-origin',
    'x-frame-options': 'DENY',
    // La verificación de identidad de Stripe puede pedir la cámara dentro de su iframe
    'permissions-policy': stripe ? 'camera=(self "https://connect-js.stripe.com" "https://js.stripe.com"), microphone=(), geolocation=()' : 'camera=(), microphone=(), geolocation=()',
    ...(stripe ? { 'cross-origin-opener-policy': 'unsafe-none' } : {}),
  };
}

/**
 * pagina({ titulo, descripcion, ruta, cuerpo, head?, script?, noindex?, status?, headers? }) → Response
 * `script` va inline con nonce; `head` acepta JSON-LD u otras etiquetas.
 */
// Casilla "Usar mis puntos" en cualquier formulario de compra de la tienda (si hay sesión con saldo)
const SCRIPT_PUNTOS = `(function(){
  var f=document.getElementById('form-compra')||document.getElementById('form-brindi')||document.getElementById('form-cupo'); if(!f||!window.fetch) return;
  fetch('/api/puntos/saldo',{credentials:'same-origin'}).then(function(r){return r.json();}).then(function(d){
    if(!d.cuenta||!(d.disponibles>0)) return;
    var l=document.createElement('label'); l.className='t-casilla t-puntos';
    l.innerHTML='<input type="checkbox" name="usar_puntos" value="on" checked><span>Usar mis <b>'+d.disponibles+' puntos</b> (hasta $'+d.disponibles+' de descuento). Compra con <b></b>.</span>';
    l.querySelectorAll('b')[1].textContent=d.email;
    var t=f.querySelector('input[name=terminos]'); (t?t.closest('label'):f.lastChild).before(l);
    if(f.email&&!f.email.value) f.email.value=d.email;
  }).catch(function(){});
})();`;

// «¿Tienes un código?» en cualquier formulario de compra: DOS campos.
// - «Código de descuento» (FUNDADOR30, NAVIDAD15, cupones de regalo, PR- de la prueba gratis: «Tu 15 % … ya está aplicado»): la liga ?cupon=CODIGO (o el que se guardó al abrir esa
//   liga en otra página, ver SCRIPT_CUPON) lo prellena. Si el guardado ya no sirve, se olvida sin avisar.
// - «Código de referido» (quien te recomendó): si llegaste con su liga (?ref= → cookie vorka_ref) ya sale puesto. Así quien
//   recomendó guarda su bonificación aunque uses un descuento de Vorka; el 5 % por recomendación no se suma con el código
//   (gana el mayor).
// Antes de pagar dice qué descuento se aplica y por qué, sin datos de quien recomendó. Se revisa al escribir y al cambiar de
// plan (/api/puntos/liga ?c= ?r=, con límite por IP); el servidor lo vuelve a revisar al pagar.
// #codigo-sobra: con un cupón por monto que no se usa completo, dice cuánto se pierde antes de pagar (lo escribe VD.hoy).
const SCRIPT_SOCIO = `(function(){
  var f=document.getElementById('form-compra')||document.getElementById('form-brindi')||document.getElementById('form-cupo')||document.getElementById('form-vuelve')||document.getElementById('form-agenda')||document.getElementById('form-vende')||document.getElementById('form-portales')||document.getElementById('form-cuentas')||document.getElementById('form-clara')||document.getElementById('form-ac')||document.getElementById('form-mo'); if(!f||!window.fetch) return;
  var w=document.createElement('div'); w.className='t-campo t-socio';
  w.innerHTML='<button type="button" class="t-socio-abrir" aria-expanded="false">¿Tienes un código de descuento o de quien te recomendó?</button><div class="t-socio-c" hidden>'
   +'<div class="t-socio-campo"><label for="codigo">Código de descuento <small>(opcional)</small></label><input id="codigo" name="codigo" type="text" maxlength="40" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="Ej. NAVIDAD15"><p class="t-desc" id="codigo-msj" role="status" aria-live="polite"></p><p class="t-desc t-desc-aviso" id="codigo-sobra" role="status" aria-live="polite" hidden></p></div>'
   +'<div class="t-socio-campo" style="margin-top:14px"><label for="referido">Código de referido <small>(opcional)</small></label><input id="referido" name="referido" type="text" maxlength="40" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="El código de quien te recomendó"><p class="t-desc" id="referido-msj" role="status" aria-live="polite">Si alguien te recomendó, escribe su código: así recibe su bonificación aunque uses un descuento.</p></div></div>';
  var t=f.querySelector('input[name=terminos]'); (t?t.closest('label'):f.lastChild).before(w);
  var b=w.querySelector('button'), c=w.querySelector('.t-socio-c'), i=w.querySelector('#codigo'), ir=w.querySelector('#referido'), m=w.querySelector('#codigo-msj'), mr=w.querySelector('#referido-msj'), AYUDA=mr.textContent, tm, guardado=false, url=null;
  function abrir(){ c.hidden=false; b.hidden=true; b.setAttribute('aria-expanded','true'); }
  function plan(){ var s=f.querySelector('[name=slug]:checked')||f.querySelector('[name=slug]'); return s?s.value:''; }
  function pinta(d){
    var v=i.value.trim(); m.textContent=''; m.className='t-desc';
    if(v&&d.aviso){ m.classList.add('t-desc-aviso'); m.appendChild(document.createTextNode(d.aviso+' ')); }
    else if(v&&!d.valido&&d.tipo!=='referido'){ m.classList.add('t-desc-aviso'); m.appendChild(document.createTextNode('Ese código no existe o ya no está activo. ')); }
    if(d.texto){ var x=document.createElement('b'); x.textContent=d.tipo==='codigo'&&d.descuento&&/^PR-/i.test(v)?'Tu '+d.descuento.pct+' % por terminar la prueba gratis ya está aplicado ✓':'Descuento aplicado: '+d.texto+' ✓'; m.appendChild(x); m.classList.add('t-desc-ok'); }
    else if(v) m.appendChild(document.createTextNode('Puedes comprar sin descuento.'));
    var r=d.referido; mr.className='t-desc'; mr.textContent='';
    if(r&&r.de==='liga'&&r.codigo&&!ir.value.trim()){ ir.value=r.codigo; abrir(); }
    if(r&&r.aviso){ mr.classList.add('t-desc-aviso'); mr.textContent=r.aviso; }
    else if(r&&r.valido){ var y=document.createElement('b'); y.textContent='Código de referido aplicado ✓'; mr.appendChild(y); mr.classList.add('t-desc-ok'); mr.appendChild(document.createTextNode(' Quien te recomendó recibe su bonificación.')); }
    else mr.textContent=AYUDA;
  }
  function fija(d){ if(window.VD) VD.fijar(d&&d.descuento||null); }
  function revisa(){ var v=i.value.trim(), vr=ir.value.trim();
    fetch('/api/puntos/liga?'+(v?'c='+encodeURIComponent(v)+'&':'')+(vr?'r='+encodeURIComponent(vr)+'&':'')+'slug='+encodeURIComponent(plan()),{credentials:'same-origin'}).then(function(r){return r.json();}).then(function(d){
      if(!('valido' in d)) return;
      // el cupón guardado de otra página ya no sirve: se olvida sin avisar
      if(guardado&&!url&&v&&!d.valido){ guardado=false; try{ localStorage.removeItem('vorka_cupon'); }catch(e){} i.value=''; return revisa(); }
      // escribió el código de quien lo recomendó en «descuento»: se pasa a su campo
      if(d.tipo==='referido'&&v&&!vr){ ir.value=v; i.value=''; return revisa(); }
      pinta(d); fija(d); if(i.value.trim()||ir.value.trim()) abrir(); }).catch(function(){}); }
  b.addEventListener('click',function(){ abrir(); i.focus(); });
  i.addEventListener('input',function(){ guardado=false; clearTimeout(tm); tm=setTimeout(revisa,450); });
  ir.addEventListener('input',function(){ clearTimeout(tm); tm=setTimeout(revisa,450); });
  f.addEventListener('change',function(e){ if(e.target&&e.target.name==='slug') revisa(); });
  document.querySelectorAll('[data-plan]').forEach(function(a){ a.addEventListener('click',function(){ setTimeout(revisa,50); }); });
  try{ url=new URLSearchParams(location.search).get('cupon'); }catch(e){}
  var cup=String(url||'').trim().toUpperCase();
  if(!cup){ try{ var g=JSON.parse(localStorage.getItem('vorka_cupon')||'null'); if(g&&g.c&&Date.now()-g.t<30*864e5){ cup=String(g.c).toUpperCase(); guardado=true; } }catch(e){} }
  if(/^[A-Z0-9_-]{1,40}$/.test(cup)) i.value=cup;
  revisa();
})();`;

// ?cupon=CODIGO en cualquier página de la tienda: se guarda en este navegador (30 días) para prellenar el campo «código»
// en la página de compra a la que se llegue después (p. ej. de vorka.mx/tienda/?cupon=… a un producto)
const SCRIPT_CUPON = `(function(){ try{ var c=new URLSearchParams(location.search).get('cupon'); if(c&&/^[A-Za-z0-9_-]{1,40}$/.test(c)) localStorage.setItem('vorka_cupon',JSON.stringify({c:c.toUpperCase(),t:Date.now()})); }catch(e){} })();`;

// Formularios de compra: llevan el campo «código» y el ayudante del descuento (window.VD) antes del script de la página
const COMPRA = /id="form-(compra|brindi|cupo|vuelve|agenda|vende|portales|cuentas|clara|ac|mo)"/;

// Íconos de trazo de la tienda (heredan el color del texto)
const ico = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
export const ICONOS = {
  buscar: ico('<circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4-4"/>'), cuenta: ico('<circle cx="12" cy="8.5" r="3.8"/><path d="M4.5 20.5c1.4-3.6 4.2-5.4 7.5-5.4s6.1 1.8 7.5 5.4"/>'),
  rayo: ico('<path d="M13.5 2.8L5.2 13.4h6.1l-1 7.8 8.4-10.7h-6.2z"/>'), tarjeta: ico('<rect x="2.8" y="5.2" width="18.4" height="13.6" rx="2.6"/><path d="M2.8 9.8h18.4M6.5 15h3.5"/>'),
  chat: ico('<path d="M20.5 11.6a8.1 8.1 0 0 1-11.8 7.2L3.5 20.5l1.7-4.9A8.1 8.1 0 1 1 20.5 11.6z"/><path d="M8.6 11.7h.01M12.4 11.7h.01M16.2 11.7h.01"/>'),
  whatsapp: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2.2a9.7 9.7 0 0 0-8.4 14.6L2.3 21.7l5-1.3A9.7 9.7 0 1 0 12 2.2zm0 17.7a8 8 0 0 1-4.1-1.1l-.3-.2-3 .8.8-2.9-.2-.3A8 8 0 1 1 12 19.9zm4.4-6c-.2-.1-1.4-.7-1.7-.8-.2-.1-.4-.1-.5.1l-.8 1c-.1.2-.3.2-.5.1a6.6 6.6 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.5-.4h-.5a.9.9 0 0 0-.7.3 2.8 2.8 0 0 0-.9 2.1 4.9 4.9 0 0 0 1 2.6 11.2 11.2 0 0 0 4.3 3.8c1.6.7 2.2.7 3 .6a2.6 2.6 0 0 0 1.7-1.2 2.1 2.1 0 0 0 .1-1.2c0-.1-.2-.2-.5-.3z"/></svg>',
};
export const WHATSAPP = 'https://wa.me/528117804869';

// Menú propio de la tienda (mismas piezas que el del sitio, así vorka.js le da el menú del celular y la sombra al bajar):
// Inicio · Catálogo · Puntos · Contacto; a la derecha la lupa (lleva al buscador del catálogo), tu cuenta de
// puntos y la pastilla destacada "Gana puntos". oscuro: sobre la foto de la portada.
const MENU_TIENDA = [['inicio', 'Inicio', '/tienda/'], ['catalogo', 'Catálogo', '/tienda/#productos'], ['puntos', 'Puntos', '/tienda/puntos/'], ['contacto', 'Contacto', '/tienda/#ayuda']];
// entrar: { url, app } en las páginas de un producto con cuenta (Vuelve, Brindi, Cupo, Cuentas, Simulador): la pastilla de la
// derecha pasa a ser "Entrar" y lleva directo a iniciar sesión en esa app (o a su panel si ya tiene sesión). Se ve también en celular.
// El botón del encabezado dice a qué app entra («Entrar a Vuelve»); los nombres largos van cortos («Entrar a Ruta»)
const CORTOS_ENTRAR = { 'Ruta de Impacto': 'Ruta', 'Simulador PAA': 'Simulador', 'la Evaluación de liderazgo': 'Evaluación' };
// Nombre largo sin atajo: la primera palabra que no sea artículo («la Evaluación de…» → «Evaluación»)
const textoEntrar = app => { const a = String(app || '').trim(); if (!a) return 'Entrar'; const c = CORTOS_ENTRAR[a] || (a.length <= 10 ? a : a.split(/\s+/).find(w => !/^(la|el|los|las|mi|tu)$/i.test(w)) || a); return `Entrar a ${c}`; };
export const navTiendaSup = (actual = '', { oscuro = false, entrar = null } = {}) => `<header class="nav t-navs${oscuro ? ' oscuro' : ''}">
  <div class="nav-in">
    <a class="marca" href="/tienda/" aria-label="Tienda Vorka México, inicio">${LOGO}Vorka <span>Tienda</span></a>
    <nav class="nav-links" aria-label="Tienda">${MENU_TIENDA.map(([k, t, u]) => `<a href="${u}"${k === actual ? ' aria-current="page"' : ''}>${t}</a>`).join('')}</nav>
    <a class="t-nav-ico" href="/tienda/#buscar" aria-label="Buscar en la tienda" title="Buscar">${ICONOS.buscar}</a>
    ${entrar ? '' : `<a class="t-nav-ico t-nav-cuenta" href="/tienda/puntos/" aria-label="Mi cuenta de puntos" title="Mi cuenta">${ICONOS.cuenta}</a>`}
    ${entrar ? `<a class="btn acento t-pastilla t-entrar" href="${esc(entrar.url)}" aria-label="Entrar a ${esc(entrar.app)}">${ICONOS.cuenta}<span>${esc(entrar.texto || textoEntrar(entrar.app))}</span></a>` : '<a class="btn acento t-pastilla" href="/tienda/puntos/">Gana puntos</a>'}
    <button class="menu-btn" type="button" aria-label="Abrir menú" aria-expanded="false" aria-controls="menu-movil"><i></i></button>
  </div>
</header>
<div class="menu-movil" id="menu-movil">${entrar ? `<a class="btn acento" href="${esc(entrar.url)}">${esc(entrar.texto || `Entrar a ${entrar.app}`)} ${FLECHA}</a>` : ''}${MENU_TIENDA.map(([, t, u]) => `<a href="${u}">${t}</a>`).join('')}<a href="/">Vorka México</a><a class="btn acento" href="/tienda/puntos/">Gana puntos ${FLECHA}</a></div>
`;

// La pastilla "Entrar" se queda visible en celular (la de "Gana puntos" se esconde en pantallas chicas). Para que «Entrar a Evaluación»
// quepa en 360 px, en celular se esconden la lupa, la palabra «Tienda» y el ícono del botón (la búsqueda sigue en Catálogo).
const ENTRAR_CSS = '<style>.nav.t-navs .t-entrar{gap:7px}.nav.t-navs .t-entrar svg{width:18px;height:18px}@media (max-width:430px){.nav.t-navs .t-pastilla.t-entrar{display:inline-flex;min-height:40px;padding:0 14px}}@media (max-width:480px){.nav.t-navs .t-nav-ico,.nav.t-navs .marca>span,.nav.t-navs .t-entrar svg{display:none}.nav.t-navs .t-pastilla.t-entrar{font-size:14px}}.t-ya{margin:14px 0 0;font-size:15px;opacity:.85}.t-ya a{color:inherit;font-weight:700;text-decoration:underline;text-underline-offset:3px}</style>';
// Botones «Copiar liga» (demos en vivo y otros): copian data-copiar y avisan en el mismo botón
const SCRIPT_COPIAR = `document.querySelectorAll('[data-copiar]').forEach(b=>b.addEventListener('click',async()=>{const t=b.textContent;try{await navigator.clipboard.writeText(b.dataset.copiar);b.textContent='¡Liga copiada!'}catch(e){prompt('Copia la liga:',b.dataset.copiar)}setTimeout(()=>b.textContent=t,2200)}));`;
// Título para Google: corta a ~60 caracteres. Si ya es largo, la marca del final (« | Vorka México», « | Brindi») se quita;
// la tarjeta al compartir (og:title) conserva el título completo.
export const tituloSeo = t => { t = String(t || ''); if (t.length <= 65) return t; const m = t.match(/^(.+) [|·] (Vorka México|Vorka|Brindi)$/);
  return m ? m[1] : t; };
// Comunidad Vorka: antes del pie de cada página pública de la tienda (y en «gracias»), la invitación al canal de WhatsApp
// y a Instagram, contada como lo que es: un ecosistema de herramientas y una comunidad que se ayuda a crecer.
export const CANAL_WA = 'https://whatsapp.com/channel/0029VbCGm5h3gvWWoDrohp1p';
export const INSTAGRAM = 'https://www.instagram.com/vorka.mx/';
const IG_SVG = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none"/></svg>';
export const bloqueComunidad = () => `<section class="t-comunidad" aria-labelledby="t-com-t"><div class="marco"><div class="t-com">
  <div class="t-com-tx"><h2 id="t-com-t">Únete a la comunidad Vorka</h2>
    <p>Vorka es un ecosistema: simuladores para tu examen, herramientas para tus eventos, apps para tu negocio y una comunidad de estudiantes, emprendedores y negocios de todo México que se ayudan a crecer. En el canal y en Instagram compartimos tips, herramientas nuevas y avisos de la comunidad.</p></div>
  <div class="t-com-b"><a class="t-com-wa" href="${CANAL_WA}" target="_blank" rel="noopener">${ICONOS.whatsapp}<span>Únete al canal de WhatsApp</span></a><a class="t-com-ig" href="${INSTAGRAM}" target="_blank" rel="noopener">${IG_SVG}<span>Síguenos en Instagram</span></a></div>
</div></div></section>`;
const CSS_COMUNIDAD = `<style>.t-comunidad{padding:clamp(40px,6vw,72px) 0 clamp(12px,3vw,28px)}
.t-com{display:grid;gap:22px;align-items:center;padding:clamp(22px,4vw,40px);border-radius:28px;background:var(--card,var(--bg));border:1px solid var(--line)}
@media(min-width:900px){.t-com{grid-template-columns:1.4fr 1fr;gap:40px}}
.t-com-e{font-size:13.5px;font-weight:700;color:var(--morado,#6B2FA0)}.t-com h2{margin:6px 0 10px;font-size:clamp(24px,3vw,32px);letter-spacing:-.025em;line-height:1.15}
.t-com p{margin:0;font-size:15.5px;line-height:1.55;color:var(--fg-2)}
.t-com-b{display:grid;gap:10px}
.t-com-b a{display:flex;align-items:center;justify-content:center;gap:10px;min-height:52px;border-radius:999px;font-weight:700;font-size:15.5px;text-decoration:none}
.t-com-b svg{width:20px;height:20px;flex:none}
.t-com-wa{background:#1FA855;color:#fff}.t-com-wa:hover{background:#178f47}
.t-com-ig{border:1.5px solid var(--line-2,var(--line));color:var(--fg)}.t-com-ig:hover{border-color:var(--fg)}</style>`;
// Versión de las imágenes para compartir (-og.jpg): al regenerarlas con portadas_v4.py se sube este número, así Facebook,
// WhatsApp y LinkedIn ven una dirección nueva y vuelven a bajar la imagen en lugar de mostrar la vieja que tienen guardada.
export const OG_V = '20261216';
export const ogConVersion = u => /\/assets\/tienda\/v3\/[a-z0-9-]+-og\.jpg$/.test(u || '') ? `${u}?v=${OG_V}` : u;
export function pagina({ titulo, navActual = '', descripcion = '', ruta, cuerpo, head = '', script = '', modulo = '', noindex = false, comunidad = null, status = 200, headers = {}, imagen, stripe = false, frames = [], whatsapp = false, navOscuro = false, entrar = null, whatsappTexto = '', ogTipo = 'website' }) {
  const n = nonce(), temporada = temporadaActual();
  const og = ogConVersion(imagen) || 'https://vorka.mx/img/ciudades/cdmx-reforma-1600.webp';
  const html = `<!doctype html>
<html lang="es-MX" data-app="tienda"${temporada ? ` data-temporada="${temporada.id}"` : ''}>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<script nonce="${n}">${TEMA_HEAD}</script>
<title>${esc(tituloSeo(titulo))}</title>
<meta name="description" content="${esc(descripcion)}">
${noindex ? '<meta name="robots" content="noindex, nofollow">' : `<link rel="canonical" href="https://vorka.mx${esc(ruta)}">`}
<meta name="color-scheme" content="light dark">
<meta name="theme-color" content="#FBFAF8" data-claro="#FBFAF8" data-oscuro="#141216">
<meta property="og:type" content="${ogTipo}">
<meta property="og:site_name" content="Vorka México">
<meta property="og:locale" content="es_MX">
<meta property="og:title" content="${esc(titulo)}">
<meta property="og:description" content="${esc(descripcion)}">
<meta property="og:url" content="https://vorka.mx${esc(ruta)}">
<meta property="og:image" content="${esc(og)}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/assets/v3/icono.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/vorka-logo.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/assets/v3/vorka.css?v=${VERSION}">
<link rel="stylesheet" href="/tienda/estilos.css?v=${VERSION_CSS}">
${estiloTemporada(temporada)}${entrar ? ENTRAR_CSS : ''}${head}${(comunidad ?? !noindex) ? CSS_COMUNIDAD : ''}${cuerpo.includes('class="t-barra') ? CSS_BARRA : ''}${CSS_CARRITO}</head>
<body>
<a class="saltar" href="#contenido">Saltar al contenido</a>
${navTiendaSup(navActual, { oscuro: navOscuro, entrar })}<main id="contenido" class="t-main">
${cuerpo}
${(comunidad ?? !noindex) ? bloqueComunidad() : ''}</main>
${whatsapp ? `<a class="t-wa" href="${WHATSAPP}?text=${encodeURIComponent('Hola, tengo una duda sobre la tienda de Vorka')}" target="_blank" rel="noopener" aria-label="Escríbenos por WhatsApp">${ICONOS.whatsapp}<span>¿Dudas?</span></a>` : ''}
${pieCon(whatsappTexto).replace(/<script /g, `<script nonce="${n}" `)}<script nonce="${n}">${SCRIPT_CUPON}</script>${COMPRA.test(cuerpo) ? `<script nonce="${n}">${CLIENTE_DESCUENTO}</script>` : ''}${script ? `<script nonce="${n}">${script}</script>` : ''}${cuerpo.includes('class="t-barra') ? `<script nonce="${n}">${SCRIPT_BARRA}</script>` : ''}${cuerpo.includes('data-copiar=') ? `<script nonce="${n}">${SCRIPT_COPIAR}</script>` : ''}${/id="form-(compra|brindi|cupo)"/.test(cuerpo) ? `<script nonce="${n}">${SCRIPT_PUNTOS}</script>` : ''}${COMPRA.test(cuerpo) ? `<script nonce="${n}">${SCRIPT_SOCIO}</script>` : ''}${modulo ? `<script type="module" nonce="${n}">${modulo}</script>` : ''}<script nonce="${n}">${SCRIPT_CARRITO}</script>
</body>
</html>`;
  return new Response(html, {
    status,
    headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store', ...seguridad(n, { stripe, frames }), ...headers },
  });
}

// El WhatsApp del pie lleva el mensaje de la página (en Brindi: dudas sobre la invitación, no el de la consultoría)
const pieCon = texto => texto ? PIE.replace(/https:\/\/wa\.me\/(\d+)\?text=[^"]*/, (_, num) => `https://wa.me/${num}?text=${encodeURIComponent(texto)}`) : PIE;

// Tarjeta centrada para estados (gracias, descargas, errores)
export const aviso = ({ icono = '', clase = '', titulo, texto = '', extra = '' }) => `
<section class="t-sec"><div class="marco t-estrecho">
  <div class="t-aviso ${clase}">
    ${icono ? `<div class="t-icono" aria-hidden="true">${icono}</div>` : ''}
    <h1 class="t-h1">${titulo}</h1>
    ${texto ? `<p class="t-lead">${texto}</p>` : ''}
    ${extra}
  </div>
</div></section>`;
