// Página de venta de un simulador (la que encuentra Google): mismo diseño para PAA, UNAM, ECOEMS…; el contenido sale de
// la configuración de cada uno (paa.js, unam.js, …). Si el simulador aún no tiene planes en D1, muestra "muy pronto".
import { esc } from '../paginas.js';
import { pagina } from '../paginas.js';
import { productoPorSlug, registrarAnalitica } from '../modelo.js';
import { formCompra, SCRIPT_COMPRA, precio, refDeVisita } from '../tienda.js';
import { FLECHA, CHECK } from '../marco.generado.js';
import { oferta, ofertas, migas } from '../seo.js';
import { resenasDe, ldResenas, seccionResenas } from '../resenas.js';
import { seccionTestimonios } from '../testimonios.js';
import { seccionGuias } from './guias.js';
import { heroMarca, colorDe, MARCAS, CSS_MARCA, CSS_SECCIONES } from '../marca-producto.js';
import { demoDe } from '../demos/index.js';
import { GRATIS } from './gratis.js';
import { VIDEOS } from './videos.generado.js';
import { loboSVG } from './lobo.js';

// La manada (dic 2026): Vorka Wolf, la mascota de Vorka, da las pistas; cada estudiante arma su lobito, que festeja sus
// aciertos y lleva su racha y sus logros. Sección propia de la página, igual en los 7 simuladores.
const semanaDemo = ['L', 'M', 'M', 'J', 'V', 'S', 'D'].map((d, i) => `<li${i < 4 ? ' class="si"' : i === 4 ? ' class="hoy"' : ''}>${d}</li>`).join('');
export const CSS_MANADA = `
.sv-manada-g{display:grid;gap:16px;margin-top:28px}
@media(min-width:900px){.sv-manada-g{grid-template-columns:repeat(3,1fr)}}
.sv-mn{display:flex;flex-direction:column;background:var(--card);border:1px solid var(--line);border-radius:var(--r);padding:22px;box-shadow:var(--sombra)}
.sv-mn .lobo{width:128px;height:auto;display:block;margin:0 auto 12px;background:#F4F2EF;border-radius:50%;padding:6px}
.sv-mn h3{font-size:17px;letter-spacing:-.02em;margin:4px 0 6px}.sv-mn p{color:var(--fg-2);font-size:15px;margin:0}
.sv-mn-sem{list-style:none;margin:14px 0 0;padding:0;display:flex;gap:6px;justify-content:center}
.sv-mn-sem li{width:28px;height:28px;border-radius:50%;display:grid;place-items:center;font-size:12px;font-weight:700;background:var(--bg-2);color:var(--fg-2)}
.sv-mn-sem li.si{background:#6B2A85;color:#fff}.sv-mn-sem li.hoy{box-shadow:inset 0 0 0 2px #6B2A85;color:#6B2A85}
.sv-camino{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:22px;padding:18px;border-radius:var(--r);background:var(--card);border:1px solid var(--line)}
.sv-camino div{text-align:center}.sv-camino .lobo{width:min(112px,100%);height:auto;display:block;margin:0 auto 8px;background:#F4F2EF;border-radius:50%;padding:5px}
.sv-camino b{display:block;font-size:14.5px;letter-spacing:-.01em}.sv-camino small{display:block;color:var(--fg-2);font-size:13px;line-height:1.35;margin-top:2px}
.sv-hero-lobos{display:none}@media(max-width:959px){.sv-hero-lobos{display:flex;gap:6px;align-items:center;margin:18px 0 0;color:var(--fg-2);font-size:14.5px;line-height:1.35;text-decoration:none}.sv-hero-lobos .lobo{width:62px;flex:none;height:auto;background:#F4F2EF;border-radius:50%;padding:3px}.sv-hero-lobos span{margin-left:6px}}
.sv-paso-lobos figure{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:4px;background:#F4F2EF;padding:14px}
.sv-paso-lobos figure .lobo{width:31%;height:auto;object-fit:contain}.sv-paso-lobos .sv-mn-sem{width:100%;margin:4px 0 0}
.sv-precio-o{color:var(--fg-2)}.sv-estrellas{margin:8px 0 0;font-size:14.5px;color:var(--fg-2)}.sv-estrellas a{color:inherit}.sv-estrellas b{color:#B7791F;letter-spacing:1px}
.rs-sec + .t-sec{padding-top:0}
.sv-ingles{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:18px 28px;padding:24px;border:1px solid var(--line);border-radius:var(--r);background:var(--card);border-left:4px solid #C92A2A}
.sv-ingles p{color:var(--fg-2);margin:8px 0 0;max-width:62ch}.sv-ingles b{color:var(--fg)}
.sv-h2 .del{font-weight:300}.sv-h2 em{font-style:normal;color:#6B2A85}
`;
// Lo mismo para otras páginas (p. ej. PIENSE II por escuela): la sección «por dentro» con la manada y sus estilos
export const CSS_DENTRO = `
.sv-h2{font:800 clamp(26px,4vw,36px)/1.12 var(--font,Inter,sans-serif);letter-spacing:-.03em;margin:0;color:var(--fg)}
.sv-pasos{display:grid;gap:18px;margin-top:28px}
@media(min-width:900px){.sv-pasos{grid-template-columns:repeat(3,1fr)}}
.sv-paso{background:var(--card);border:1px solid var(--line);border-radius:var(--r);overflow:hidden;box-shadow:var(--sombra);display:flex;flex-direction:column}
.sv-paso figure{aspect-ratio:16/10;background:var(--bg-2);overflow:hidden}
.sv-paso img{width:100%;height:100%;object-fit:cover;display:block}
.sv-paso div{padding:20px 22px 24px}
.sv-paso small{font-size:13px;font-weight:700;color:var(--morado)}
.sv-paso h3{font-size:17px;letter-spacing:-.02em;margin:6px 0 6px}
.sv-paso p{color:var(--fg-2);font-size:15px}
`;
export function seccionDentro(nombre, img) {
  const yo = o => loboSVG({ pelaje: 'canela', playera: 'morado', ...o });
  return `<section class="t-sec suave" id="dentro" aria-labelledby="sv-dentro-t"><div class="marco"><span id="manada"></span>
  <h2 class="sv-h2" id="sv-dentro-t"><span class="del">Del primer simulacro </span><em>al día del examen</em></h2>
  <p class="lead" style="margin-top:10px">Así se ve por dentro el ${esc(nombre)}. Practicas acompañado: Vorka Wolf te da pistas cuando fallas y tu lobito festeja cada avance.</p>
  <div class="sv-camino" aria-label="Así cambia tu lobito mientras avanzas">
    <div>${yo({ animo: 'pensando' })}<b>Tu primer simulacro</b><small>Ves qué temas te faltan</small></div>
    <div>${yo({ animo: 'feliz' })}<b>Practicas lo que te falta</b><small>Tu medidor empieza a subir</small></div>
    <div>${yo({ animo: 'festejo' })}<b>El día del examen</b><small>Llegas sabiendo qué esperar</small></div>
  </div>
  <div class="sv-pasos">
    <article class="sv-paso"><figure><img src="${img.paso2 || img.og}" alt="Pista del tutor después del primer error" loading="lazy" width="${img.paso2 ? 1600 : 1200}" height="${img.paso2 ? 1000 : 630}"></figure><div><h3>Si fallas, te da una pista</h3><p>Vorka Wolf no te da la respuesta: te da una pista de método y otro intento. Si vuelves a fallar, te explica paso a paso y la regla que hay detrás.</p></div></article>
    <article class="sv-paso"><figure><img src="${img.reporte}" alt="Reporte con medidor de preparación, resultado por sección y aciertos por tema" loading="lazy" width="1600" height="900"></figure><div><h3>Sabes qué tan listo estás</h3><p>Al terminar cada simulacro ves tu medidor de 0 a 100, tu resultado por sección y los temas que más te restan, con un botón para practicarlos.</p></div></article>
    <article class="sv-paso sv-paso-lobos"><figure>${loboSVG({ pelaje: 'gris', playera: 'azul', animo: 'festejo' })}${loboSVG({ mentor: true, animo: 'feliz' })}${loboSVG({ pelaje: 'carbon', playera: 'rojo', animo: 'feliz' })}<ol class="sv-mn-sem" aria-hidden="true">${semanaDemo}</ol></figure><div><h3>Arma tu lobito y lleva tu racha</h3><p>Eliges su pelaje, su playera y su nombre. Ves qué días practicaste, cuántos llevas seguidos y los logros que vas ganando.</p></div></article>
  </div>
</div></section>`;
}

// La prueba va en una tarjeta clara (su motor usa colores fijos de fondo blanco, también en tema oscuro). En celular la compra
// queda primero, justo debajo del inicio; en compu, la prueba a la izquierda y la compra fija a la derecha.
const CSS_PRUEBA = `
.sd-caja{margin-top:18px;background:#fff;color:#141114;border:1px solid var(--line);border-radius:var(--r);box-shadow:var(--sombra);overflow:hidden;scroll-margin-top:70px}
.sd-caja .sd{padding:clamp(18px,3vw,28px)}
.sd-caja .sd-regla span{text-transform:none;letter-spacing:0;font-size:13px}
.sv-probar-t{margin:8px 0 0;color:var(--fg-2);font-size:16px}
.sd-caja .sd-i{display:none}.sd-caja .sd-lead{margin:0 0 18px}
/* Compu: a la izquierda «Lo que te llevas» y la prueba, fijos mientras bajas por los planes (se sueltan al empezar la prueba).
   Celular: una sola columna — lo que te llevas, la compra y luego la prueba. */
@media(min-width:980px){.sv-izq{order:1;position:sticky;top:96px;align-self:start}.sv-hero-g>.sv-compra{order:2;position:static}
  .sv-izq:has(.sd-op,.sd-res){position:static}.sv-izq .sv-probar{margin-top:36px}}
@media(max-width:979px){.sv-hero-g{display:flex;flex-direction:column;gap:32px}.sv-izq{display:contents}.sv-valor{order:1}.sv-hero-g>.sv-compra{order:2;position:static}.sv-izq .sv-probar{order:3}}
`;
// Solo para la página de los simuladores: en celular la portada (el objeto) no empuja la compra hacia abajo; sin letreros en mayúsculas
const CSS_ORDEN = `<style>
.sv .t-sec{padding:clamp(48px,7vw,88px) 0}.sv .pm-sec{padding-top:clamp(48px,7vw,80px)}
.sv .cab{margin-bottom:0}.sv .cab .lead{margin-top:10px}
.sv-h2{font:800 clamp(26px,4vw,36px)/1.12 var(--font,Inter,sans-serif);letter-spacing:-.03em;margin:0;color:var(--fg)}
.sv .pm-ctas{margin-top:22px}.sv .pm-datos:empty{display:none}.sv .pm-precio{margin-top:14px}
@media(max-width:600px){.sv .sv-btn-grande{width:100%}}
.sv-o-prueba{margin:10px 0 0;font-size:15px;color:var(--fg-2)}.sv-o-prueba a{color:var(--pm-t);font-weight:700}
.sv-valor{padding:0}
.sv-barra small{white-space:normal!important}.sv-barra b{font-size:15.5px!important}
.sv-valor-l{display:grid;gap:14px;margin-top:18px}
.sv-valor-l li{display:flex;gap:12px;align-items:flex-start;font-size:16.5px;line-height:1.5;color:var(--fg-2)}.sv-valor-l b{color:var(--fg)}
.sv-valor-l svg{width:20px;height:20px;color:var(--pm-t);flex:none;margin-top:3px}
.sv .sv-planes-cab{margin-bottom:14px}
.sv-probar{margin-top:8px}
@media(max-width:959px){.sv .pm-obj{display:none}.sv .pm-hero{padding-bottom:0}.sv .pm-indice{display:none}}
.sv .pm-et{text-transform:none;letter-spacing:0;font-size:15px;font-weight:650}
.sv-zona{padding-top:clamp(28px,5vw,48px);padding-bottom:0}
.sv-regalar{margin:14px 0 0;text-align:center;font-size:15px}.sv-regalar a{color:var(--pm-t);font-weight:650}
.sv-app{margin-top:36px;padding:clamp(20px,3vw,30px);border-radius:var(--r);border:1px solid var(--line);background:var(--card)}
.sv-app h3{font-size:19px;letter-spacing:-.02em}
.sv-app ul{display:grid;gap:10px;margin-top:14px}@media(min-width:760px){.sv-app ul{grid-template-columns:1fr 1fr;gap:12px 28px}}
.sv-app li{display:flex;gap:10px;align-items:flex-start;color:var(--fg-2);font-size:16px}.sv-app li b{color:var(--fg)}
.sv-app svg{width:18px;height:18px;color:var(--verde);flex:none;margin-top:3px}
.sv .cab .h2{margin-top:0}
</style>`;
// Quien llega desde la página de su universidad (?uni=udem) deja esa meta lista para cuando entre a la app
const UNI_PENDIENTE = `;(function(){try{var u=new URLSearchParams(location.search).get('uni');if(u&&/^[a-z0-9-]{2,30}$/.test(u))localStorage.setItem('vk_uni_pendiente',u)}catch(e){}})();`;
const BOT = /bot|crawl|spider|slurp|preview|facebookexternalhit|lighthouse|headless/i;
const CSS = `<style>
.sv-hero{padding:clamp(12px,3vw,40px) 0 clamp(40px,5vw,64px)}
.sv-hero-g{display:grid;gap:32px 56px;align-items:start}
@media(min-width:980px){.sv-hero-g{grid-template-columns:minmax(0,1.15fr) minmax(340px,.85fr)}}
.sv-chips{display:flex;flex-wrap:wrap;gap:8px;margin-top:14px}
.sv-chip{display:inline-flex;align-items:center;gap:6px;font-size:13px;font-weight:700;padding:6px 12px;border-radius:999px;background:var(--morado-suave);color:var(--morado)}
.sv-chip.oro{background:#fbf3e2;color:#8a6a2c}
.sv-hero h1{margin-top:16px}
.sv-hero .t-lead{margin-top:16px;max-width:600px}
.sv-sellos{display:flex;flex-wrap:wrap;gap:8px 18px;margin-top:18px;font-size:14.5px;color:var(--fg-2)}
.sv-sellos li{display:flex;align-items:center;gap:6px}.sv-sellos svg{width:16px;height:16px;color:var(--verde)}
.sv-links{display:flex;flex-wrap:wrap;gap:10px;margin-top:16px}
.sv-diag{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px 16px;margin-top:16px;padding:16px 18px;border-radius:18px;background:var(--fg);color:var(--bg);text-decoration:none;box-shadow:var(--sombra-2)}
.sv-diag span{display:grid;gap:2px}.sv-diag b{font-size:15.5px;letter-spacing:-.015em}.sv-diag small{font-size:14px;opacity:.78}
.sv-diag em{font-style:normal;font-weight:750;font-size:14.5px;display:inline-flex;align-items:center;gap:6px;color:var(--acento)}.sv-diag em svg{width:16px;height:16px}
/* En oscuro la tarjeta del diagnóstico se invierte a clara: el oro no alcanza 4.5:1 ahí, va en la tinta de la tarjeta */
:root[data-tema="oscuro"] .sv-diag em{color:var(--bg)}
.sv-compra{position:sticky;top:96px}
.sv-planes{display:grid;gap:10px;margin-bottom:14px}
.sv-plan{position:relative;display:block;padding:16px 18px;border-radius:18px;background:var(--card);border:1.5px solid var(--line);color:inherit;text-decoration:none;transition:border-color var(--t-rapido),box-shadow var(--t-rapido)}
.sv-plan:hover{border-color:var(--line-2)}.sv-plan.sel{border-color:var(--fg);box-shadow:var(--sombra-2)}
.sv-plan.sel::before{content:"";position:absolute;top:18px;right:18px;width:18px;height:18px;border-radius:50%;background:var(--fg);box-shadow:inset 0 0 0 4px var(--card)}
.sv-plan-c{display:flex;align-items:baseline;gap:10px;padding-right:28px}.sv-plan-c b{font-size:15.5px;letter-spacing:-.015em}.sv-plan-c em{font-style:normal;font-weight:750;margin-left:auto}
.sv-plan small{display:block;color:var(--fg-2);font-size:13.5px;margin-top:2px}
.sv-plan ul{display:none;margin:10px 0 0;gap:6px}.sv-plan.sel ul{display:grid}
.sv-plan li{display:flex;gap:8px;align-items:flex-start;font-size:14px;color:var(--fg-2)}.sv-plan li svg{width:16px;height:16px;flex:none;margin-top:2px;color:var(--verde)}
.sv-ahorro{position:absolute;top:-10px;left:16px;padding:3px 10px;border-radius:999px;background:var(--acento);color:var(--sobre-acento);font-size:12px;font-weight:800}
.sv-plan.rec{border-color:color-mix(in srgb,var(--acento) 60%,var(--line))}.sv-plan.rec.sel{border-color:var(--fg)}
.sv-tag{display:inline-block;margin-left:6px;padding:2px 8px;border-radius:999px;background:var(--morado-suave);color:var(--morado);font-size:11.5px;font-weight:700;vertical-align:2px}.sv-tag.oro{background:color-mix(in srgb,var(--acento) 18%,transparent);color:color-mix(in srgb,var(--acento) 55%,var(--fg))}
.sv-pronto{background:var(--card);border:1px solid var(--line);border-radius:var(--r);padding:26px;box-shadow:var(--sombra)}
.sv-pronto p{color:var(--fg-2);margin:8px 0 18px}
.sv-cifras{display:grid;grid-template-columns:repeat(2,1fr);gap:1px;background:var(--linea-o);border-radius:var(--r);overflow:hidden}
@media(min-width:760px){.sv-cifras{grid-template-columns:repeat(4,1fr)}}
.sv-cifras div{background:var(--noche-2);padding:26px 22px}
.sv-cifras b{display:block;font-size:clamp(36px,4.4vw,52px);font-weight:750;letter-spacing:-.04em;line-height:1;background:var(--metal-osc);-webkit-background-clip:text;background-clip:text;color:transparent}
.sv-cifras span{display:block;margin-top:8px;font-size:14.5px;color:var(--claro-2)}
.sv-pasos{display:grid;gap:18px;margin-top:28px}
@media(min-width:900px){.sv-pasos{grid-template-columns:repeat(3,1fr)}}
.sv-paso{background:var(--card);border:1px solid var(--line);border-radius:var(--r);overflow:hidden;box-shadow:var(--sombra);display:flex;flex-direction:column}
.sv-paso figure{aspect-ratio:16/10;background:var(--bg-2);overflow:hidden}
.sv-paso img{width:100%;height:100%;object-fit:cover;display:block}
.sv-paso div{padding:20px 22px 24px}
.sv-paso small{font-size:13px;font-weight:700;color:var(--morado)}
.sv-paso h3{font-size:17px;letter-spacing:-.02em;margin:6px 0 6px}
.sv-paso p{color:var(--fg-2);font-size:15px}
.sv-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,240px),1fr));gap:14px;margin-top:28px}
.sv-app{display:grid;gap:14px;margin-top:18px}@media(min-width:760px){.sv-app{grid-template-columns:repeat(3,1fr)}}.sv-app .sv-card h3{margin-top:6px}.sv-app-i{font-size:26px;line-height:1}.sv-tem{display:grid;gap:10px;margin-top:22px}.sv-tem details{background:var(--card);border:1px solid var(--line);border-radius:var(--r);padding:4px 18px}.sv-tem summary{cursor:pointer;display:flex;justify-content:space-between;gap:12px;align-items:center;padding:14px 0;font-weight:700;font-size:17px;list-style:none}.sv-tem summary::-webkit-details-marker{display:none}.sv-tem summary::after{content:'+';font-size:22px;font-weight:500;color:var(--fg-2)}.sv-tem details[open] summary::after{content:'–'}.sv-tem summary small{font-weight:500;color:var(--fg-2);font-size:13.5px;margin-left:auto}.sv-tem ul{list-style:none;margin:0 0 14px;padding:0;display:grid;gap:2px}.sv-tem li{display:flex;justify-content:space-between;gap:10px;padding:9px 0;border-top:1px solid var(--line);font-size:15px}.sv-tem li span{color:var(--fg-2);font-size:13.5px;white-space:nowrap}.sv-tem .sv-vid{display:inline-block;margin-left:6px;padding:1px 8px;border-radius:99px;background:var(--bg-2,#f3eff5);font-size:12px;color:var(--fg,#17141a)}.sv-tem-n{display:flex;flex-wrap:wrap;gap:8px 22px;margin-top:6px;font-size:15px}.sv-tem-n b{font-size:22px;margin-right:4px}
.sv-card{background:var(--card);border:1px solid var(--line);border-radius:var(--r);padding:24px;box-shadow:var(--sombra)}
.sv-card h3{font-size:16px;letter-spacing:-.02em;margin-bottom:8px}.sv-card p{color:var(--fg-2);font-size:15.5px}
.sv-tabla{width:100%;border-collapse:collapse;margin-top:24px;font-size:15px}
.sv-tabla th,.sv-tabla td{text-align:left;padding:14px 12px;border-bottom:1px solid var(--line);vertical-align:top}
.sv-tabla thead th{font-size:13px;color:var(--fg-2);font-weight:650}
.sv-tabla td:last-child{color:var(--fg-2)}
.sv-dot{display:inline-block;width:7px;height:16px;border-radius:2px;transform:skewX(var(--skew));margin-right:10px;vertical-align:-2px}
.s-morado{background:var(--morado)}.s-oro{background:var(--oro)}.s-verde{background:var(--verde)}.s-tinta{background:var(--fg)}
@media(max-width:640px){.sv-tabla.sec td:last-child,.sv-tabla.sec thead th:last-child{display:none}}
.sv-comp th{font-weight:600}.sv-comp td{text-align:center;width:120px}.sv-comp thead th:not(:first-child){text-align:center}
.sv-comp thead th:nth-child(2){color:var(--morado)}
.sv-si svg{width:20px;height:20px;color:var(--verde);display:inline-block}
.sv-no{color:var(--fg-3);font-weight:700}
.sv-ej{background:var(--card);border:1px solid var(--line);border-radius:var(--r);padding:clamp(20px,3vw,32px);margin-top:24px;box-shadow:var(--sombra)}
.sv-ej .sv-tema{display:inline-block;font-size:12.5px;font-weight:650;color:var(--morado);background:var(--morado-suave);padding:3px 10px;border-radius:999px}
.sv-ej h3{font-size:17px;letter-spacing:-.02em;line-height:1.4;margin-top:12px}
.sv-ops{display:flex;flex-direction:column;gap:9px;margin:16px 0 0}
.sv-ops button{display:flex;gap:12px;align-items:center;width:100%;text-align:left;padding:13px 15px;border:1.5px solid var(--line);border-radius:15px;background:var(--card);font:inherit;font-size:16px;cursor:pointer;transition:border-color .15s,background .15s}
.sv-ops button:hover:not(:disabled){border-color:var(--fg)}
.sv-ops button span{width:28px;height:28px;border-radius:9px;background:var(--bg-2);display:grid;place-items:center;font-size:13px;font-weight:750;flex:none}
.sv-ops button.sv-x{opacity:.5;border-style:dashed;text-decoration:line-through}
.sv-ops button.sv-ok{border-color:var(--verde);background:var(--verde-suave);opacity:1}.sv-ops button.sv-ok span{background:var(--verde);color:#fff}
.sv-ops button.sv-mal{border-color:#e9b4b0;background:#fdf1f0}
.sv-ops button:disabled{cursor:default}
.sv-tutor{margin-top:16px;padding:16px 18px;border-radius:16px;border:1px solid var(--line);font-size:15.5px;line-height:1.55}
.sv-tutor > b{display:block;margin-bottom:4px}.sv-tutor p b{display:inline}
.sv-tutor.pista{background:#fbf6ea;border-color:#eedfb8}.sv-tutor.bien{background:var(--verde-suave);border-color:#c6e5d2}.sv-tutor.sol{background:var(--morado-suave);border-color:#e3d4ea}
.sv-tutor ol{list-style:decimal;padding-left:20px;margin:8px 0;display:flex;flex-direction:column;gap:4px}
.sv-tutor small{display:block;margin-top:6px;color:var(--fg-2);font-size:13px}
.sv-ej-cta{margin-top:10px;font-weight:650}.sv-ej-cta a{color:var(--morado)}
.sv-regalo{display:grid;gap:28px 56px;align-items:center}
@media(min-width:900px){.sv-regalo{grid-template-columns:1fr 1fr}}
.sv-regalo img{width:100%;height:auto;border-radius:var(--r);display:block}
.sv-regalo ul{display:flex;flex-direction:column;gap:10px;margin:20px 0 26px}
.sv-regalo li{display:flex;gap:10px;align-items:flex-start;color:var(--fg-2);font-size:16px}
.sv-regalo li svg{width:18px;height:18px;color:var(--verde);flex:none;margin-top:3px}
.sv-final{text-align:center}
.sv-final .h2{max-width:760px;margin:0 auto}
.sv-final p{margin:16px auto 28px;max-width:560px}
.sv-final .botones{justify-content:center}
.sv-dos{display:grid;gap:28px 64px;align-items:start}
@media(min-width:960px){.sv-dos{grid-template-columns:minmax(0,.85fr) minmax(0,1.15fr)}.sv-pegado{position:sticky;top:110px}}
.sv-dos .sv-ej{margin-top:0}
.sv-probar{margin-top:26px}.sv-probar > b{display:block;font-size:15px;letter-spacing:-.01em}.sv-probar > small{display:block;color:var(--fg-2);font-size:14px;margin-top:2px}
.sv-probar .sv-ej{margin-top:12px}
.t-barra .sv-barra-b{display:flex;gap:6px}.t-barra b,.t-barra small{white-space:nowrap}.t-barra .sv-barra-b .btn{padding-inline:12px;font-size:14px}@media(max-width:370px){.t-barra small{display:none}}
.sv-mini-l{display:flex;flex-direction:column;gap:10px;margin-top:22px}
.sv-mini-l li{display:flex;gap:10px;align-items:flex-start;font-size:16px;color:var(--fg-2)}.sv-mini-l li b{color:var(--fg)}
.sv-mini-l svg{width:18px;height:18px;color:var(--verde);flex:none;margin-top:3px}
.sv-dos .t-faq{margin-top:0}
.sv-disc{padding:28px 0 56px}
.sv-ya{margin-top:28px;padding:22px;border-radius:var(--r);border:1px dashed var(--line-2);display:flex;flex-wrap:wrap;gap:12px 20px;align-items:center;justify-content:space-between}
.sv-ya p{color:var(--fg-2);font-size:15.5px;max-width:520px}
.sv-planes-cab{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:baseline;gap:4px 12px;margin-bottom:20px}.sv-planes-cab b{font-size:15.5px;letter-spacing:-.015em}.sv-planes-cab a{font-size:14px;font-weight:650;color:var(--morado)}
.sv-planes{gap:14px}
.sv-plan-c em{white-space:nowrap}.sv-plan-c em s{color:var(--fg-2);font-weight:500;font-size:14px;margin-right:2px}
.sv-falta{color:var(--fg-2)!important;font-size:13px!important}.sv-falta::before{content:"✕ ";font-weight:700}
.sv-plan.rec{background:color-mix(in srgb,var(--acento) 7%,var(--card))}
.sv-empuje{display:flex;flex-direction:column;gap:6px;margin:-2px 0 14px;padding:14px 16px;border-radius:16px;border:1.5px dashed color-mix(in srgb,var(--acento) 60%,var(--line));color:inherit;text-decoration:none;font-size:14.5px;line-height:1.45}
.sv-empuje > b{color:var(--morado);display:inline-flex;align-items:center;gap:6px}.sv-empuje svg{width:15px;height:15px}
.sv-dif-w{margin-top:28px;overflow-x:auto}
.sv-dif{width:100%;border-collapse:separate;border-spacing:0;font-size:15px;table-layout:fixed}.sv-dif thead th:first-child{width:40%}
.sv-dif th,.sv-dif td{padding:14px 10px;border-bottom:1px solid var(--line);text-align:center;vertical-align:middle}
.sv-dif tbody th{text-align:left;font-weight:600}
.sv-dif thead th{vertical-align:bottom}.sv-dif thead b{display:block;font-size:15.5px;letter-spacing:-.015em}.sv-dif thead span{display:block;color:var(--fg-2);font-weight:650;margin-top:2px}
.sv-dif thead small{display:inline-block;margin-bottom:6px;padding:2px 9px;border-radius:999px;background:var(--acento);color:var(--sobre-acento);font-size:11.5px;font-weight:800}
.sv-dif .rec{background:color-mix(in srgb,var(--acento) 9%,transparent)}.sv-dif thead .rec{border-radius:16px 16px 0 0}.sv-dif tfoot .rec{border-radius:0 0 16px 16px}
.sv-parcial{font-size:12.5px;font-weight:650;color:var(--fg-2);line-height:1.3}
.sv-dif tfoot td,.sv-dif tfoot th{border-bottom:0}
@media(max-width:560px){.sv-dif{font-size:13px}.sv-dif thead th:first-child{width:37%}.sv-dif th,.sv-dif td{padding:11px 3px}.sv-dif tbody th{padding-right:8px}.sv-dif thead b{font-size:13.5px;letter-spacing:-.02em}.sv-dif thead small{display:none}.sv-dif tfoot .btn{padding:8px 4px;font-size:12.5px;width:100%;justify-content:center}}
/* Marca del producto (portadas v4): blanco, tinta y un solo color, el del simulador (--pm). Los morados y dorados de la
   tienda toman ese color dentro de la página; en oscuro, el texto en color se aclara para que se lea. */
.sv{--pm-t:var(--pm);--morado:var(--pm-t);--morado-suave:color-mix(in srgb,var(--pm) 11%,transparent);--acento:var(--pm);--acento-2:var(--pm);--sobre-acento:#fff}
:root[data-tema="oscuro"] .sv{--pm-t:color-mix(in srgb,var(--pm) 55%,#fff);--morado-suave:color-mix(in srgb,var(--pm) 24%,transparent)}
.sv .btn.acento{box-shadow:0 10px 24px -14px var(--pm)}
.sv .pm-precio{margin:16px 0 0;font-size:15px;color:var(--fg-2)}.sv .pm-precio b{font-size:22px;color:var(--fg);letter-spacing:-.02em}
.sv-em{font-style:normal;color:var(--pm-t)}
.sv .pm-grande b,.sv .pm-et:not(.gris){color:var(--pm-t)}
.sv-zona{padding-bottom:clamp(40px,6vw,72px)}
.sv-compra{top:72px}
.sv-probar{margin-top:0}.sv-probar>small{display:block;color:var(--fg-2);font-size:15px;margin-top:10px}.sv-probar .sv-ej{margin-top:18px}
.sv-ej .sv-tema{color:var(--pm-t)}
.sv-diag{margin-top:18px;background:var(--bg-2);color:var(--fg);border:1px solid var(--line);box-shadow:none}.sv-diag small{color:var(--fg-2);opacity:1}
.sv-diag em,:root[data-tema="oscuro"] .sv-diag em{color:var(--pm-t)}
.sv-links{margin-top:18px}
.sv-tutor.pista{background:color-mix(in srgb,#c8a45c 14%,var(--card));border-color:color-mix(in srgb,#c8a45c 40%,var(--line))}
.sv-tutor.bien{border-color:color-mix(in srgb,var(--verde) 40%,var(--line))}.sv-tutor.sol{border-color:color-mix(in srgb,var(--pm) 35%,var(--line))}
.sv-ops button{color:var(--fg)}.sv-ops button.sv-mal{background:color-mix(in srgb,#c0392b 10%,var(--card));border-color:color-mix(in srgb,#c0392b 45%,var(--line))}
.sv-cifras{background:var(--line);margin-top:8px}.sv-cifras div{background:var(--card);padding:30px 24px}
.sv-cifras b{background:none;-webkit-background-clip:border-box;background-clip:border-box;color:var(--pm-t)}.sv-cifras span{color:var(--fg-2)}
.sv-plan.rec{background:color-mix(in srgb,var(--pm) 6%,var(--card))}
.sv-tag.oro{background:var(--morado-suave);color:var(--pm-t)}
.sv-dif thead small{color:#fff}
.sv-tabla-w{overflow-x:auto;margin-top:32px}.sv-tabla-w .sv-tabla{margin-top:0}
.sv-final{text-align:center;padding-top:clamp(56px,8vw,96px)}.sv-final .botones{display:flex;flex-wrap:wrap;gap:10px;justify-content:center}
.sv .etiqueta{color:var(--fg-2)}.sv .etiqueta::before{background:var(--pm)}
@media(max-width:600px){.sv-cifras div{padding:22px 16px}.sv-pasos{gap:22px}}
</style>`;

// Titular de la página: primero lo que gana la persona (quedarse), después el producto. Las portadas siguen con el suyo (MARCAS).
const TITULAR = {
  'simulador-paa': 'Sube tu puntaje PAA y [entra a la universidad que quieres.]',
  'simulador-unam': 'Junta los aciertos [que pide tu carrera en la UNAM.]',
  'simulador-ipn': 'Junta los aciertos [que pide tu carrera en el IPN.]',
  'simulador-ecoems': 'Quédate en la prepa [que elegiste.]',
  'simulador-exani-ii': 'Llega al EXANI-II listo para [quedarte en tu carrera.]',
  'simulador-excoba': 'Llega al EXCOBA listo para [quedarte en la UAQ o la UG.]',
  'simulador-piense-ii': 'Llega al PIENSE II listo para [entrar a PrepaTec.]',
  'simulador-ingles': 'Mejora tu inglés [con un tutor que te explica en español.]',
  'simulador-prepa-ug': 'Llega al EXANI-I listo para [quedarte en la prepa de la UG.]',
};
// Simuladores de universidad que se venden también en paquete (/tienda/simuladores/, migración 0077)
const PAQUETE_UNI = ['simulador-paa', 'simulador-unam', 'simulador-ipn'];
// sim: lo que devuelve crearSimulador · v: contenido de la página (ver paa.js)
// Sección para mamás y papás (nov 2026): quien muchas veces paga el simulador
const WHATSAPP_PAPAS = `https://wa.me/528117804869?text=${encodeURIComponent('Hola, soy mamá/papá y tengo una duda sobre el simulador.')}`;
const CSS_PAPAS = `<style>.sv-papas-g{display:grid;gap:18px}@media(min-width:900px){.sv-papas-g{grid-template-columns:1fr 1.4fr;column-gap:48px}.sv-papas-b{grid-column:2}}
.sv-papas-p{margin:10px 0 0;color:var(--fg-2);font-size:16px;line-height:1.55}
.sv-papas-l{list-style:none;margin:0;padding:0;display:grid;gap:14px}.sv-papas-l li{display:grid;grid-template-columns:22px 1fr;gap:10px;font-size:15.5px;line-height:1.5}.sv-papas-l svg{width:20px;height:20px;color:var(--ok,#1F7A4A);margin-top:2px}
.sv-papas-b{display:flex;flex-wrap:wrap;gap:10px}</style>`;
// «Todo el temario»: cada sección (o materia) con sus temas y si tiene video explicado. Sale del banco real del simulador,
// así que siempre está al día. Solo temas con al menos un reactivo. Sin cantidades de reactivos (regla: no se publica el
// tamaño del banco en las páginas de venta).
export function seccionTemario(sim, extra = '') {
  const B = sim.BANCO; if (!B?.TEMAS || !B?.REACTIVOS) return '';
  const cuenta = {}; for (const r of B.REACTIVOS) if (r.tema) cuenta[r.tema] = (cuenta[r.tema] || 0) + 1;
  const conVideo = new Set((VIDEOS[sim.APP] || []).filter(x => !x.borrador).map(x => x.tema));
  const grupos = B.SECCIONES.map(s => ({ s, temas: Object.keys(B.TEMAS).filter(k => B.TEMAS[k].seccion === s.id && cuenta[k]).map(k => ({ k, n: cuenta[k], nombre: B.TEMAS[k].nombre, video: conVideo.has(k) })) }))
    .filter(g => g.temas.length);
  const nTemas = grupos.reduce((a, g) => a + g.temas.length, 0);
  if (nTemas < 4) return '';
  const nVid = grupos.reduce((a, g) => a + g.temas.filter(x => x.video).length, 0);
  // Cuántos exámenes completos DISTINTOS alcanzan con el banco (sin publicar su tamaño): «preguntas de sobra»
  const tamExamen = (B.SECCIONES_EXAMEN || B.SECCIONES).reduce((a, s) => a + (s.reactivos || 0), 0);
  const vecesExamen = tamExamen ? Math.floor(B.REACTIVOS.length / tamExamen) : 0;
  const numTxt = n => ['', 'un', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve', 'diez'][n] || String(n);
  const sobra = vecesExamen >= 2 ? ` Te alcanzan para hacer el examen completo ${numTxt(vecesExamen)} veces sin repetir una sola pregunta.` : '';
  return `<section class="t-sec" id="temario"><div class="marco">
  <div class="cab par"><div><h2 class="h2">Todo el temario, tema por tema</h2></div>
  <p class="lead">Esto es lo que trae el ${esc(sim.titulo)}, ordenado como lo estudias.${sobra} Con la práctica ilimitada eliges cualquier tema y lo repasas las veces que quieras.</p></div>
  <p class="sv-tem-n"><span><b class="num">${grupos.length}</b>${grupos.length === 1 ? 'sección' : 'secciones'}</span><span><b class="num">${nTemas}</b>temas</span>${nVid ? (nVid === nTemas ? '<span>▶ todos con video explicado</span>' : `<span><b class="num">${nVid}</b>temas con video explicado</span>`) : ''}</p>
  <div class="sv-tem">${grupos.map((g, i) => `<details${i === 0 ? ' open' : ''}><summary>${esc(g.s.nombre)}<small>${g.temas.length} ${g.temas.length === 1 ? 'tema' : 'temas'}</small></summary>
    ${g.s.descripcion ? `<p class="sv-tem-d" style="margin:0 0 8px;color:var(--fg-2);font-size:14.5px">${esc(g.s.descripcion)}</p>` : ''}
    <ul>${g.temas.map(x => `<li><b style="font-weight:600">${esc(x.nombre)}${x.video ? '<small class="sv-vid">▶ video</small>' : ''}</b></li>`).join('')}</ul></details>`).join('')}${extra}</div>
</div></section>`;
}

export async function paginaVentaSimulador(sim, v, env, req, url) {
  const RUTA = sim.RUTA;
  // Los que traen sección de Inglés lo dicen, y llevan al Simulador de Inglés (solo si ya está a la venta)
  const nIngles = sim.APP === 'simulador-ingles' ? 0 : sim.BANCO.REACTIVOS.filter(r => r.seccion === 'ingles').length;
  const pIngles = nIngles ? productoPorSlug(env, 'simulador-ingles-paquete').catch(() => null) : null;
  // Planes a la venta; si todavía no están, la compra de siempre (PAA) o "muy pronto"
  const planes = (await Promise.all(v.planesVenta.map(async x => ({ ...x, prod: await productoPorSlug(env, sim.planes[x.k]) })))).filter(x => x.prod);
  const conIngles = await pIngles;
  const bandaIngles = nIngles ? `<section class="t-sec" id="ingles" aria-labelledby="sv-ingles-t"><div class="marco"><div class="sv-ingles">
  <div><h2 class="h2" id="sv-ingles-t">También practicas inglés</h2>
  <p>El ${esc(sim.titulo)} trae su sección de Inglés, como la del examen, con el mismo tutor que te explica en español.${conIngles ? ' Si quieres reforzarlo a fondo, el Simulador de Inglés es puro inglés, de A2 a B2.' : ''}</p></div>
  ${conIngles ? `<a class="btn blanco" href="/simulador-ingles/">Ver Simulador de Inglés ${FLECHA}</a>` : ''}
</div></div></section>` : '';
  const elegido = planes.find(x => x.k === url.searchParams.get('plan')) || planes.find(x => x.k === v.planInicial) || planes.find(x => x.k === 'paquete') || planes[0];
  const prod = elegido?.prod || (v.slugLegado ? await productoPorSlug(env, v.slugLegado) : null);
  const pk = k => planes.find(x => x.k === k);
  const ahorro = pk('practica') && pk('completo') && pk('paquete') ? pk('practica').prod.precio_centavos + pk('completo').prod.precio_centavos - pk('paquete').prod.precio_centavos : 0;
  // El Completo va primero y marcado; a quien elige solo una parte le decimos cuánto más cuesta llevarse las dos
  const orden = [...planes].sort((a, b) => (b.k === 'paquete') - (a.k === 'paquete'));
  const otro = { practica: pk('completo'), completo: pk('practica') }[elegido?.k];
  const extra = otro && pk('paquete') ? pk('paquete').prod.precio_centavos - elegido.prod.precio_centavos : 0;
  const empuje = extra > 0 ? `<a class="sv-empuje" href="?plan=paquete#comprar"><span>Por <b>${precio({ precio_centavos: extra })} más</b> te llevas también ${elegido.k === 'practica' ? 'los 2 exámenes completos' : 'la práctica ilimitada con tutor'} (${elegido.k === 'practica' ? 'solos cuestan' : 'sola cuesta'} ${precio(otro.prod)}).</span><b>Cambiar a Completo ${FLECHA}</b></a>` : '';
  const selector = planes.length ? `<div class="sv-planes-cab"><b>Elige tu plan</b>${v.diferencias ? '<a href="#diferencias">¿Cuál es la diferencia?</a>' : ''}</div>
    <div class="sv-planes" role="radiogroup" aria-label="Elige tu plan">${orden.map(x => `<a class="sv-plan${x === elegido ? ' sel' : ''}${x.k === 'paquete' ? ' rec' : ''}" role="radio" aria-checked="${x === elegido}" href="?plan=${x.k}#comprar">
      ${x.k === 'paquete' ? `<span class="sv-ahorro">Recomendado${ahorro > 0 ? ` · Ahorras ${precio({ precio_centavos: ahorro })}` : ''}</span>` : ''}<span class="sv-plan-c"><b>${x.nombre}</b><em class="num">${x.k === 'paquete' && ahorro > 0 ? `<s>${precio({ precio_centavos: x.prod.precio_centavos + ahorro }).replace(' MXN', '')}</s> ` : ''}${precio(x.prod)}</em></span><small>${esc(x.para)}</small>${x.falta ? `<small class="sv-falta">${esc(x.falta)}</small>` : ''}
      <ul>${x.trae().map(t => `<li>${CHECK}<span>${esc(t)}</span></li>`).join('')}</ul></a>`).join('')}</div>${empuje}${PAQUETE_UNI.includes(sim.APP) ? `<a class="sv-empuje sv-paquetes" href="/tienda/simuladores/"><span>¿Presentas en varias universidades? Agrega otro simulador al carrito: con 2 te descontamos <b>15 %</b> y con 3, <b>25 %</b>.</span> ${FLECHA}</a>` : ''}` : '';
  // Tabla "¿Cuál es la diferencia?" (Práctica · Examen · Completo)
  const cols = ['practica', 'completo', 'paquete'].map(pk);
  const marca = b => typeof b === 'string' ? `<span class="sv-parcial">${esc(b)}</span>` : b ? `<span class="sv-si">${CHECK}<span class="sr">Incluye</span></span>` : '<span class="sv-no" aria-label="No incluye">—</span>';
  const diferencias = v.diferencias && cols.every(Boolean) ? `<section class="t-sec" id="diferencias"><div class="marco">
  <div class="cab"><span class="etiqueta">Los planes</span><h2 class="h2" style="margin-top:14px">¿Cuál es la diferencia?</h2>
  <p class="lead"><b>Práctica</b> es para entrenar. <b>Examen</b> es para medirte como el día del examen. <b>Completo</b> trae las dos cosas${ahorro > 0 ? ` y cuesta ${precio({ precio_centavos: ahorro })} menos que comprarlas por separado` : ''}.</p></div>
  <div class="sv-dif-w"><table class="sv-dif"><thead><tr><th scope="col"><span class="sr">Qué incluye</span></th>${cols.map(x => `<th scope="col"${x.k === 'paquete' ? ' class="rec"' : ''}>${x.k === 'paquete' ? '<small>Recomendado</small>' : ''}<b>${x.nombre}</b><span class="num">${precio(x.prod).replace(' MXN', '')}</span></th>`).join('')}</tr></thead>
  <tbody>${v.diferencias.map(([t, ...b]) => `<tr><th scope="row">${esc(t)}</th>${b.map((y, i) => `<td${i === 2 ? ' class="rec"' : ''}>${marca(y)}</td>`).join('')}</tr>`).join('')}</tbody>
  <tfoot><tr><th scope="row"></th>${cols.map(x => `<td${x.k === 'paquete' ? ' class="rec"' : ''}><a class="btn ${x.k === 'paquete' ? 'acento' : 'blanco'} chico" href="?plan=${x.k}#comprar">Elegir</a></td>`).join('')}</tr></tfoot></table></div>
</div></section>` : '';
  const { code, cookie } = await refDeVisita(env, req, url);
  // Visita a la página de venta (como en el resto de la tienda)
  if (prod && req.method === 'GET' && !BOT.test(req.headers.get('user-agent') || '')) await registrarAnalitica(env, 'view_product', { product_id: prod.id, ref_code: code });
  const precioTxt = prod ? precio(prod) : null;
  const rs = await resenasDe(env, `${RUTA}/`);
  const ld = [
    { '@context': 'https://schema.org', '@type': 'Product', name: v.nombreProducto, description: v.descripcion, image: v.imagenesLD,
      brand: { '@type': 'Brand', name: 'Vorka México' }, category: 'Preparación para exámenes de admisión', sku: v.sku,
      ...(planes.length ? { offers: ofertas({ ruta: `${RUTA}/`, centavos: planes.map(x => x.prod.precio_centavos), moneda: planes[0].prod.moneda }) }
        : prod ? { offers: oferta({ ruta: `${RUTA}/`, centavos: prod.precio_centavos, moneda: prod.moneda }) } : {}), ...ldResenas(rs) },
    { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: v.faq.map(f => ({ '@type': 'Question', name: f.p, acceptedAnswer: { '@type': 'Answer', text: f.r } })) },
    migas(sim.titulo, `${RUTA}/`),
  ];
  const img = v.imagenes;
  // Marca del producto (portadas v4): la clave es la ruta sin la diagonal (simulador-paa, simulador-unam…)
  const clave = RUTA.slice(1), color = colorDe(clave);
  const desde = planes.length ? planes.reduce((m, x) => x.prod.precio_centavos < m.prod.precio_centavos ? x : m) : null;
  const precioHero = elegido && desde && desde !== elegido ? `<b>${precio(elegido.prod)}</b> con todo incluido <span class="sv-precio-o">· o desde ${precio(desde.prod)}</span>`
    : desde ? `Desde <b>${precio(desde.prod)}</b> · acceso inmediato` : prod ? `<b>${precioTxt}</b> · acceso inmediato` : 'Muy pronto en la tienda';
  const q = v.queEs || {};
  // Lo único gratis: la prueba de 5 preguntas (src/demos/simulador.js), dentro de la página
  const prueba = demoDe(clave);
  const conVideos = (VIDEOS[sim.APP] || []).some(x => !x.borrador);
  const faqPagina = [
    ...(q.texto ? [{ p: `¿Qué es el ${sim.titulo}?`, html: q.texto }] : []),
    ...(q.para?.length ? [{ p: '¿Para quién es?', html: `<ul class="sv-para">${q.para.map(([t, d]) => `<li><b>${esc(t)}.</b> ${esc(d)}</li>`).join('')}</ul>` }] : []),
    ...v.faq,
  ];
  return pagina({ entrar: { url: `${RUTA}/entrar/`, app: sim.titulo },
    titulo: v.tituloSEO, ruta: `${RUTA}/`, descripcion: v.descripcion, imagen: v.og,
    headers: cookie ? { 'set-cookie': cookie } : {},
    script: (prod ? SCRIPT_COMPRA : '') + (prueba ? prueba.js : '') + UNI_PENDIENTE,
    head: `<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>
<style>${CSS_MARCA}${CSS_SECCIONES}${CSS_MANADA}</style>${CSS}${CSS_ORDEN}${prueba ? `<style>${prueba.css}${CSS_PRUEBA}</style>` : ''}${v.css || ''}${prod ? CSS_PAPAS : ''}`,
    cuerpo: `<div class="sv" style="--pm:${color};--pm-s:color-mix(in srgb,${color} 11%,#fff)">
${heroMarca(clave, {
  titular: TITULAR[clave],
  datos: [],
  apoyo: q.apoyo || v.hero.lead,
  // ene 2027: el simulacro gratis es un botón, junto a Comprar y antes del precio (antes era una liga chica al final y solo ~11 % de las visitas al PAA empezaba algo gratis)
  botones: prod ? `<a class="pm-btn sv-btn-grande" href="#comprar">Comprar ${FLECHA}</a>${GRATIS[sim.APP] ? `<a class="pm-btn sec sv-btn-grande" href="${RUTA}/gratis/">Probar 10 preguntas gratis</a>` : ''}` : (prueba ? `<a class="pm-btn" href="#probar">Prueba 5 preguntas ${FLECHA}</a>` : ''),
  antes: '',
  despues: `<p class="pm-precio">${precioHero}</p>${rs?.total ? `<p class="sv-estrellas"><a href="#resenas"><b aria-hidden="true">★★★★★</b> ${String(rs.promedio).replace('.', '.')} · ${rs.total === 1 ? '1 reseña verificada' : `${rs.total} reseñas verificadas`}</a></p>` : ''}${prod && GRATIS[sim.APP] ? '<p class="sv-o-prueba">Las 10 preguntas gratis no piden cuenta ni tarjeta.</p>' : prueba && prod ? '<p class="sv-o-prueba">¿Quieres verlo antes? <a href="#probar">Contesta 5 preguntas gratis</a></p>' : ''}<a class="sv-hero-lobos" href="#dentro">${loboSVG({ mentor: true, animo: 'feliz', ansioso: true })}${loboSVG({ pelaje: 'canela', playera: 'morado', animo: 'festejo', ansioso: true })}<span>Vorka Wolf y tu lobito te acompañan en cada práctica</span></a>`,
})}

<section class="sv-zona"><div class="marco sv-hero-g">
  <div class="sv-izq">
  <div class="sv-valor" id="valor">
    <h2 class="sv-h2">Lo que te llevas</h2>
    <ul class="sv-valor-l">
      <li>${CHECK}<span><b>${esc(v.valorExamen || 'Exámenes como el real.')}</b> Simulacros completos con cronómetro y preguntas distintas en cada intento.</span></li>
      <li>${CHECK}<span><b>Un tutor que te enseña.</b> Si fallas te da una pista; si vuelves a fallar, la solución paso a paso.</span></li>
      <li>${CHECK}<span><b>Sabes cuánto te falta.</b> Medidor de preparación de 0 a 100 y tu resultado por sección y tema.</span></li>
      <li>${CHECK}<span><b>Practicas acompañado.</b> Vorka Wolf te guía, tu lobito festeja tus avances y ves tu racha de días${conVideos ? '. Cada tema trae su video explicado' : ''}.</span></li>
    </ul>
  </div>
  ${prueba ? `<div class="sv-probar" id="probar">
    <h2 class="sv-h2">Pruébalo gratis</h2>
    <div class="sd-caja">${prueba.html}</div>
    ${GRATIS[sim.APP] ? `<p class="sv-probar-t">¿Quieres más? <a href="${RUTA}/gratis/">Haz el simulacro gratis de 10 preguntas</a> con resultado por sección.</p>` : ''}
  </div>` : sim.APP === 'simulador-ingles' ? `<div class="sv-probar" id="probar">
    <h2 class="sv-h2">¿Qué nivel de inglés tienes?</h2>
    <p class="sv-probar-t">Haz el test gratis y descubre en unos minutos si eres A1, A2, B1 o B2. Sin cuenta y sin tarjeta.</p>
    <p style="margin:16px 0 0"><a class="btn blanco" href="${RUTA}/test-de-nivel/">Hacer el test de nivel gratis ${FLECHA}</a></p>
    <p class="sv-probar-t">¿Prefieres ver cómo te ayuda el tutor? <a href="${RUTA}/gratis/">Haz el simulacro gratis de 10 preguntas</a>.</p>
  </div>` : ''}
  </div>
  <aside class="sv-compra" id="comprar" aria-label="Comprar el simulador">
    ${selector}${prod ? formCompra(prod, { error: url.searchParams.get('error') || '', ref: code || '', regalo: url.searchParams.get('regalo') === '1' }) : `<div class="sv-pronto"><b class="h3">Muy pronto en la tienda</b><p>Estamos por abrir las ventas del ${esc(sim.titulo)}.</p><a class="btn tinta" href="/tienda/">Ver la tienda ${FLECHA}</a></div>`}
    ${prod ? `<p class="sv-regalar"><a href="?regalo=1#comprar">¿Es para alguien más? Regálalo</a></p>` : ''}
  </aside>
</div></section>

${seccionDentro(sim.titulo, img)}
${seccionResenas(rs)}
${seccionTestimonios(sim.APP, { titulo: rs?.total ? 'Más de quienes lo usan' : 'Lo que nos cuentan quienes lo usan' })}
${v.antesRegalo || ''}
${diferencias}
${bandaIngles}
${seccionTemario(sim, v.estructura ? `<details><summary>Cuántas preguntas trae cada formato<small>${esc(v.estructura.titulo)}</small></summary><p class="sv-tem-d" style="margin:0 0 8px;color:var(--fg-2);font-size:14.5px">${v.estructura.lead}</p><div class="sv-tabla-w">${v.estructura.tabla}</div></details>` : '')}
${prod ? `<section class="t-sec suave sv-papas" aria-labelledby="sv-papas-t"><div class="marco"><div class="sv-papas-g">
  <div><h2 class="h2" id="sv-papas-t">¿Eres mamá o papá?</h2><p class="sv-papas-p">Muchas veces el simulador lo compra la familia. Esto es lo que te conviene saber.</p></div>
  <ul class="sv-papas-l">
    <li>${CHECK}<span><b>Sabes si de verdad está practicando.</b> Pídele que te enseñe su medidor de preparación: dice de 0 a 100 qué tan listo está y qué temas le faltan.</span></li>
    <li>${CHECK}<span><b>Practica con un plan.</b> Con el plan Completo arma su plan de estudio con la fecha de su examen y le llegan recordatorios a su celular.</span></li>
    <li>${CHECK}<span><b>Se lo puedes regalar.</b> Pagas tú, eliges «Para regalar» y le llega su propia liga para entrar con su correo.</span></li>
    <li>${CHECK}<span><b>Pago seguro y con factura.</b> Tarjeta u OXXO con Stripe; si necesitas factura, te la hacemos.</span></li>
  </ul>
  <div class="sv-papas-b"><a class="btn acento" href="?regalo=1#comprar">Regalárselo ${FLECHA}</a><a class="btn blanco" href="${esc(WHATSAPP_PAPAS)}" target="_blank" rel="noopener">Tengo una duda</a></div>
</div></div></section>` : ''}
${v.despuesHero || ''}
<section class="t-sec" id="ayuda"><div class="marco sv-dos">
  <div class="sv-dos-t sv-pegado">
    <h2 class="h2">${esc(v.faqTitulo)}</h2>
    <div class="sv-ya"><p><b>¿Ya lo compraste o te lo regalaron?</b> Entra con el correo de tu compra: te mandamos un código de 6 dígitos, sin contraseñas.</p><a class="btn blanco chico" href="${RUTA}/entrar/">Entrar a mi simulador ${FLECHA}</a></div>
  </div>
  <div class="t-faq">${faqPagina.map(f => `<details><summary>${esc(f.p)}</summary><div>${f.html || esc(f.r)}</div></details>`).join('')}</div>
</div></section>
${seccionGuias(RUTA.slice(1))}
${prod ? `<section class="t-sec sv-final"><div class="marco">
  <h2 class="h2">Llega al examen sabiendo <em class="sv-em">qué esperar</em></h2>
  <p class="lead">${esc(v.final)}</p>
  <div class="botones"><a class="pm-btn" href="#comprar">Comprar por ${precioTxt} ${FLECHA}</a></div>
</div></section>` : ''}
<section class="sv-disc"><div class="marco"><p class="t-nota">${esc(v.aviso)}</p></div></section>
${prod ? `<div class="t-barra sv-barra" id="sv-barra" data-ocultar="#comprar form"><div><b>${esc(sim.titulo)}</b><small>${elegido ? `${esc(elegido.nombre)} · ` : ''}<span class="num">${precioTxt}</span> · acceso inmediato</small></div><a class="btn acento chico" href="#comprar">Comprar</a></div>` : ''}
</div>`,
  });
}
