// Vorka Learn · Cursos: dos documentos, como el Club.
// - landing(): la página pública de cada curso (/learn/cursos/…): se indexa, trae toda la información y los precios.
// - documento(): la app (/learn/cursos/app/…): pestañas abajo en el celular y menú lateral en la computadora, claro/oscuro
//   según el sistema, instalable (manifiesto + service worker). Adentro solo hay cosas del curso: clases, avance y perfil.
// Ninguno lleva el menú ni el pie de la tienda, y cada uno tiene un solo script con nonce.
import { nonce, seguridad, esc } from '../paginas.js';
import { listaCursos } from './catalogo.js';
import { LOGO } from '../marco.generado.js';

export const BASE = '/learn/cursos';
export const APP = `${BASE}/app`;
export const ICONO = '/assets/learn/cursos/app';

const ic = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
// Marca de Oleynick by Ana Laura: cuadro con círculo y trazo en V (vectorizado de sus productos; se cambia por el archivo original cuando lo tengamos)
export const WA_ENSENA = `https://wa.me/528117804869?text=${encodeURIComponent('Hola, me interesa dar un curso en Vorka Learn')}`;
export const LOGO_OC = '<svg class="logo-oc" viewBox="0 0 100 100" aria-hidden="true" focusable="false"><rect x="2" y="2" width="96" height="96" fill="none" stroke="currentColor" stroke-width="4"/><circle cx="50" cy="50" r="36" fill="none" stroke="currentColor" stroke-width="8"/><path d="M24 34 L40 76 L72 14" fill="none" stroke="currentColor" stroke-width="2"/></svg>';
export const I = {
  lupa: ic('<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>'),
  inicio: ic('<path d="M3.5 10.5 12 4l8.5 6.5V20a1 1 0 0 1-1 1H15v-6h-6v6H4.5a1 1 0 0 1-1-1Z"/>'),
  cursos: ic('<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21.5Z"/><path d="M4 19V5.5"/><path d="m10 8 4.5 3-4.5 3Z"/>'),
  cuenta: ic('<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>'),
  flecha: ic('<path d="M5 12h14M13 6l6 6-6 6"/>'),
  atras: ic('<path d="m15 18-6-6 6-6"/>'),
  play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5Z" fill="currentColor"/></svg>',
  candado: ic('<rect x="5" y="11" width="14" height="10" rx="2.5"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>'),
  reloj: ic('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'),
  cam: ic('<rect x="3" y="6" width="13" height="12" rx="2.5"/><path d="m16 10 5-3v10l-5-3"/>'),
  check: ic('<path d="m5 12.5 4.5 4.5L19 7.5"/>'),
  tarjeta: ic('<rect x="3" y="5.5" width="18" height="13" rx="2.5"/><path d="M3 10h18M7 15h3"/><path d="M3 3l18 18"/>'),
  correo: ic('<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="m4 7 8 6 8-6"/>'),
  regalo: ic('<rect x="3" y="8" width="18" height="5" rx="1.5"/><path d="M5 13v8h14v-8M12 8v13M12 8S10.5 3.5 8 4.2C5.8 4.8 7 8 12 8Zm0 0s1.5-4.5 4-3.8C18.2 4.8 17 8 12 8Z"/>'),
  doc: ic('<path d="M6 3h9l4 4v14H6Z"/><path d="M14 3v5h5M9 13h7M9 17h5"/>'),
  medalla: ic('<circle cx="12" cy="9" r="6"/><path d="m8.5 14-1.5 7 5-2.5 5 2.5-1.5-7"/>'),
  escudo: ic('<path d="M12 3 4 6v6c0 4.5 3.4 8.3 8 9 4.6-.7 8-4.5 8-9V6l-8-3Z"/><path d="m8.5 12 2.5 2.5 4.5-5"/>'),
  instalar: ic('<rect x="6" y="2.5" width="12" height="19" rx="3"/><path d="M12 7v7M9 11.5l3 3 3-3"/>'),
  salir: ic('<path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3M10 16l-4-4 4-4M6 12h10"/>'),
  mas: ic('<path d="M12 5v14M5 12h14"/>'),
};

const CSS = `
:root{--bg:#FBFAF8;--card:#fff;--s2:#F3F0EC;--s3:#EAE5DF;--fg:#141114;--fg2:#5C5660;--fg3:#948D99;--line:#ECE7E1;--line2:#DDD5CC;
--mo:#6B2A85;--mo2:#8E3FB0;--mo-s:#F3EAF7;--mo-t:#6B2A85;--oro:#C8A45C;--oro-s:#F7F0E1;--oro-t:#8A6A26;--ok:#1C8556;--ok-s:#E2F2E9;
--tabs:rgba(255,255,255,.86);--sombra:0 1px 2px rgba(20,17,20,.04),0 14px 34px -20px rgba(20,17,20,.28);--r:22px;--ease:cubic-bezier(.2,.8,.2,1);
--font:Inter,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;color-scheme:light}
@media (prefers-color-scheme:dark){:root{--bg:#0E0B10;--card:#17131A;--s2:#201B24;--s3:#29232E;--fg:#F3EFF5;--fg2:#B3ABB9;--fg3:#7F7786;--line:#27212C;--line2:#342C3A;
--mo:#7E3A9C;--mo2:#B57FD2;--mo-s:#271B30;--mo-t:#D3AAEA;--oro-s:#2A2214;--oro-t:#E6CF96;--ok:#3DC488;--ok-s:#132A1F;
--tabs:rgba(23,19,26,.86);--sombra:0 1px 0 rgba(255,255,255,.03) inset,0 18px 40px -24px rgba(0,0,0,.9);color-scheme:dark}}
*,*::before,*::after{box-sizing:border-box}
html{-webkit-text-size-adjust:100%;background:var(--bg)}
body{margin:0;min-height:100vh;background:var(--bg);color:var(--fg);font-family:var(--font);font-size:16px;line-height:1.5;-webkit-font-smoothing:antialiased}
h1,h2,h3,p,ul,ol,figure{margin:0}ul,ol{padding:0;list-style:none}a{color:inherit}img,svg{display:block;max-width:100%}button,input,select{font:inherit;color:inherit}
[hidden]{display:none!important}
.sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
:focus-visible{outline:2.5px solid var(--mo2);outline-offset:3px;border-radius:10px}
svg{flex:none}
/* armazón */
.shell{min-height:100vh}
.cab{position:sticky;top:0;z-index:30;display:flex;align-items:center;justify-content:space-between;gap:12px;padding:calc(10px + env(safe-area-inset-top)) 18px 10px;background:color-mix(in srgb,var(--bg) 86%,transparent);-webkit-backdrop-filter:saturate(1.5) blur(18px);backdrop-filter:saturate(1.5) blur(18px);border-bottom:1px solid var(--line)}
.marca{display:flex;align-items:center;gap:10px;text-decoration:none;min-width:0}
.marca img{width:34px;height:34px;border-radius:10px}
.marca b{display:block;font-size:15px;font-weight:750;letter-spacing:-.02em;line-height:1.15}.marca small{display:block;font-size:12px;color:var(--fg3);font-weight:550}
.cab-btn{display:inline-flex;align-items:center;gap:6px;min-height:38px;padding:0 14px;border-radius:999px;background:var(--mo-s);color:var(--mo-t);font-weight:700;font-size:14px;text-decoration:none}
.main{max-width:760px;margin:0 auto;padding:18px 18px calc(118px + env(safe-area-inset-bottom))}
.main.ancho{max-width:1240px}
.tabs{position:fixed;z-index:40;left:50%;transform:translateX(-50%);bottom:calc(12px + env(safe-area-inset-bottom));width:calc(100% - 24px);max-width:420px;display:grid;grid-template-columns:repeat(3,1fr);padding:7px 6px;border-radius:24px;background:var(--tabs);-webkit-backdrop-filter:saturate(1.6) blur(22px);backdrop-filter:saturate(1.6) blur(22px);border:1px solid var(--line2);box-shadow:0 20px 50px -24px rgba(20,17,20,.55)}
.tab{display:grid;justify-items:center;gap:2px;padding:7px 0 5px;border-radius:17px;color:var(--fg3);font-size:11.5px;font-weight:650;text-decoration:none;-webkit-tap-highlight-color:transparent;transition:color .2s,background .2s}
.tab svg{width:23px;height:23px}
.tab[aria-current="page"]{color:var(--mo-t);background:var(--mo-s)}
.lado-marca,.lado-pie{display:none}
@media (min-width:1000px){
  .shell{display:grid;grid-template-columns:248px minmax(0,1fr)}.shell.sin-tabs{display:block}
  .cab{display:none}
  .tabs{position:sticky;top:0;transform:none;left:auto;bottom:auto;width:auto;max-width:none;height:100vh;display:flex;flex-direction:column;gap:4px;padding:22px 16px;border-radius:0;border:0;border-right:1px solid var(--line);background:var(--card);box-shadow:none;-webkit-backdrop-filter:none;backdrop-filter:none}
  .lado-marca{display:flex;margin:0 6px 22px}
  .tab{display:flex;align-items:center;gap:12px;padding:11px 14px;font-size:15px;font-weight:600;color:var(--fg2);border-radius:14px}
  .tab:hover{background:var(--s2);color:var(--fg)}
  .lado-pie{display:block;margin-top:auto;padding:14px;border-radius:16px;background:var(--oro-s);font-size:13px;color:var(--fg2);line-height:1.45}
  .lado-pie b{display:block;color:var(--oro-t);font-size:13.5px;margin-bottom:2px}
  .main{max-width:1080px;padding:34px 40px 60px}
  .main.ancho{max-width:1320px}
}
/* tipografía */
.et{display:inline-flex;align-items:center;gap:8px;font-size:13px;font-weight:650;color:var(--fg2)}
.et::before{content:"";width:4px;height:15px;border-radius:2px;background:var(--mo2);transform:skewX(-28deg)}
.pag-t{font-size:clamp(30px,5vw,46px);font-weight:300;letter-spacing:-.045em;line-height:1.04;margin-top:8px}.pag-t b{font-weight:800}
.pag-s{color:var(--fg2);margin-top:10px;font-size:16px;max-width:620px}
.sec{margin-top:40px}
.sec-t{font-size:clamp(22px,3vw,28px);font-weight:300;letter-spacing:-.035em;line-height:1.1;margin:8px 0 14px}.sec-t b{font-weight:800}
.nota{font-size:13.5px;color:var(--fg2);line-height:1.5}
.card{background:var(--card);border:1px solid var(--line);border-radius:var(--r);padding:20px;box-shadow:var(--sombra)}
.entra>*{animation:entra .5s var(--ease) both}
@keyframes entra{from{opacity:0;transform:translateY(8px)}}
@media (prefers-reduced-motion:reduce){.entra>*{animation:none}}
/* botones */
.btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:52px;padding:0 24px;border-radius:999px;border:0;background:var(--fg);color:var(--bg);font-weight:700;font-size:16px;text-decoration:none;cursor:pointer;transition:transform .15s,opacity .2s}
.btn:active{transform:scale(.98)}.btn svg{width:19px;height:19px}
.btn.mo{background:var(--mo);color:#fff;box-shadow:0 12px 26px -14px rgba(107,42,133,.9)}
.btn.claro{background:#fff;color:#141114}
.btn.ancho{width:100%}.btn.chico{min-height:42px;padding:0 18px;font-size:14.5px}
.btn[disabled]{opacity:.6;pointer-events:none}
.btn2{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:46px;padding:0 18px;border-radius:999px;border:1.5px solid var(--line2);background:var(--card);color:var(--fg);font-weight:650;font-size:15px;text-decoration:none;cursor:pointer}
.btn2:hover{border-color:var(--fg3)}.btn2 svg{width:18px;height:18px}
.liga{color:var(--mo-t);font-weight:650;text-decoration:none;display:inline-flex;align-items:center;gap:6px;background:none;border:0;padding:0;cursor:pointer}.liga svg{width:17px;height:17px}
/* «gratis, sin tarjeta» */
.sin{display:flex;flex-wrap:wrap;gap:8px;margin-top:16px}
.sin span{display:inline-flex;align-items:center;gap:6px;padding:6px 12px;border-radius:999px;font-size:13px;font-weight:700;background:var(--ok-s);color:var(--ok)}
.sin svg{width:15px;height:15px}
.sin.osc span{background:rgba(255,255,255,.12);color:#fff}
.chip{display:inline-flex;align-items:center;gap:6px;padding:4px 10px;border-radius:999px;font-size:12px;font-weight:700;background:var(--mo-s);color:var(--mo-t);white-space:nowrap}
.chip.ok{background:var(--ok-s);color:var(--ok)}.chip.oro{background:var(--oro-s);color:var(--oro-t)}.chip.gris{background:var(--s2);color:var(--fg2)}
.chip svg{width:13px;height:13px}
/* portada oscura */
.hero{position:relative;overflow:hidden;border-radius:28px;padding:26px;color:#fff;background:radial-gradient(90% 80% at 100% 0%,rgba(200,164,92,.35),transparent 55%),radial-gradient(90% 90% at 0% 100%,rgba(142,63,176,.45),transparent 60%),linear-gradient(150deg,#2A1236 0%,#1A0E21 60%,#120A17 100%);box-shadow:0 28px 60px -30px rgba(107,42,133,.85)}
.hero .et{color:rgba(255,255,255,.75)}.hero .et::before{background:var(--oro)}
.hero h1{font-size:clamp(30px,5vw,48px);font-weight:300;letter-spacing:-.045em;line-height:1.04;margin-top:10px}.hero h1 b{font-weight:800;display:block}
.hero p.l{color:rgba(255,255,255,.78);margin-top:12px;max-width:560px}
.hero .bts{display:flex;flex-wrap:wrap;gap:10px;margin-top:20px}
.hero .btn2{background:transparent;color:#fff;border-color:rgba(255,255,255,.3)}
.hero-g{display:grid;gap:22px}
@media (min-width:900px){.hero{padding:36px}.hero-g{grid-template-columns:minmax(0,1.1fr) minmax(0,.9fr);align-items:center}}
.tv{position:relative;display:block;aspect-ratio:16/10;border-radius:20px;overflow:hidden;background:#000;text-decoration:none;color:#fff;box-shadow:0 24px 50px -24px rgba(0,0,0,.8)}
.tv img{position:absolute;right:0;top:0;height:100%;width:62%;object-fit:cover;object-position:top}
.tv::after{content:"";position:absolute;inset:0;background:linear-gradient(90deg,#120A17 38%,rgba(18,10,23,.2) 80%),linear-gradient(0deg,rgba(0,0,0,.75),transparent 55%)}
.tv .play{position:absolute;z-index:2;left:50%;top:44%;translate:-50% -50%;width:64px;height:64px;border-radius:50%;display:grid;place-items:center;background:#fff;color:#141114;box-shadow:0 10px 30px rgba(0,0,0,.4);transition:transform .2s var(--ease)}
.tv:hover .play{transform:scale(1.07)}.tv .play svg{width:26px;height:26px;margin-left:3px}
.tv .t{position:absolute;z-index:2;left:16px;bottom:14px;right:16px;display:grid;gap:6px}
.tv .t b{font-size:15px;line-height:1.25}.tv .t .chip{justify-self:start}
/* pasos */
.pasos{display:grid;gap:10px;counter-reset:p}
@media (min-width:760px){.pasos{grid-template-columns:repeat(3,1fr)}}
.paso{counter-increment:p;padding:18px;border-radius:20px;background:var(--card);border:1px solid var(--line)}
.paso::before{content:counter(p);display:grid;place-items:center;width:30px;height:30px;border-radius:50%;background:var(--mo-s);color:var(--mo-t);font-weight:800;font-size:14px;margin-bottom:10px}
.paso h3{font-size:16px;font-weight:750;letter-spacing:-.015em}.paso p{font-size:14px;color:var(--fg2);margin-top:4px}
/* tarjeta de curso */
.curso{display:grid;grid-template-columns:112px minmax(0,1fr);gap:16px;align-items:center;padding:14px;border-radius:24px;background:var(--card);border:1px solid var(--line);box-shadow:var(--sombra);text-decoration:none;transition:transform .2s var(--ease),border-color .2s}
.curso:hover{transform:translateY(-2px);border-color:var(--line2)}
.curso .img{aspect-ratio:1;border-radius:18px;overflow:hidden;background:linear-gradient(150deg,#2A1236,#120A17)}.curso .img img{width:100%;height:100%;object-fit:cover;object-position:top}
.curso h3{font-size:18px;font-weight:780;letter-spacing:-.025em;line-height:1.2;margin-top:6px}
.curso p{font-size:13.5px;color:var(--fg2);margin-top:3px}
.curso .pie{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:4px 10px;margin-top:10px;font-size:14px;font-weight:700}
.curso .pie span:last-child{display:inline-flex;align-items:center;gap:4px;color:var(--mo-t)}.curso .pie svg{width:16px;height:16px}
.curso .pie span:last-child{white-space:nowrap}
@media (max-width:520px){.curso{grid-template-columns:78px minmax(0,1fr);gap:12px;align-items:start}.curso h3{font-size:16.5px}}
.barra{height:7px;border-radius:9px;background:var(--s3);overflow:hidden;margin-top:10px}.barra span{display:block;height:100%;border-radius:9px;background:linear-gradient(90deg,var(--mo),var(--mo2))}
.pronto{padding:18px;border-radius:24px;border:1.5px dashed var(--line2);color:var(--fg2);font-size:14px}.pronto b{display:block;color:var(--fg);font-size:15.5px;margin-bottom:2px}
.bienv{display:grid;gap:22px;padding:clamp(20px,3vw,32px);border-radius:28px;background:var(--card);border:1px solid var(--line);box-shadow:var(--sombra)}
@media (min-width:900px){.bienv{grid-template-columns:minmax(0,1.3fr) minmax(0,1fr);align-items:center}}
.pasos-app{list-style:none;margin:0;padding:0;display:grid;gap:12px}.pasos-app li{display:flex;gap:12px;align-items:flex-start;padding:14px;border-radius:18px;background:var(--s2,rgba(127,127,127,.08))}
.pasos-app .n{flex:none;width:30px;height:30px;border-radius:50%;display:grid;place-items:center;background:var(--mo,#6B2A85);color:#fff;font-weight:800;font-size:14px}.pasos-app b{display:block;font-size:15px}.pasos-app li>span:last-child{font-size:13.5px;color:var(--fg2)}
.vids{display:grid;gap:14px}@media (min-width:760px){.vids{grid-template-columns:1fr 1fr}}
.vid{position:relative;display:block;border-radius:24px;overflow:hidden;text-decoration:none;color:var(--fg);background:var(--card);border:1px solid var(--line);box-shadow:var(--sombra)}.vid .port{min-height:230px;border-radius:0;justify-content:flex-start}.vid .port .con{display:none}.vid .port b{font-size:30px}
.vid-play{position:absolute;left:62%;top:115px;transform:translate(-50%,-50%);width:64px;height:64px;border-radius:50%;display:grid;place-items:center;background:rgba(255,255,255,.95);color:#111;box-shadow:0 10px 30px -10px rgba(0,0,0,.5);transition:transform .2s}.vid-play svg{width:26px;height:26px;margin-left:3px}
.vid:hover .vid-play{transform:translate(-50%,-50%) scale(1.06)}
.vid-t{display:grid;gap:6px;padding:16px 18px 18px}.vid-t .chip{justify-self:start}.vid-t b{font-size:17px;letter-spacing:-.02em;line-height:1.25}.vid-t small{font-size:13px;color:var(--fg2)}
.fichas{display:grid;gap:16px;margin-top:18px}@media (min-width:900px){.fichas{grid-template-columns:1fr 1fr}}
.ficha{display:grid;border-radius:26px;overflow:hidden;background:var(--card);border:1px solid var(--line);box-shadow:var(--sombra)}.ficha .port{border-radius:0;min-height:200px}
.ficha-c{display:grid;gap:10px;padding:20px}.ficha-c h2{font-size:22px;letter-spacing:-.03em}.ficha-c p{color:var(--fg2);font-size:14.5px;line-height:1.5}
.ficha .datos{list-style:none;margin:4px 0;padding:0;display:grid;grid-template-columns:repeat(3,1fr);gap:8px}.ficha .datos li{padding:10px;border-radius:14px;background:var(--s2,rgba(127,127,127,.08));font-size:12.5px;color:var(--fg2);text-align:center}.ficha .datos b{display:block;font-size:18px;color:var(--fg)}
.lista{display:grid;gap:12px}
@media (min-width:1000px){.lista.dos{grid-template-columns:1fr 1fr}}
/* temario */
.tem{display:grid;gap:8px}
.u{border-radius:18px;background:var(--card);border:1px solid var(--line)}
.u summary{display:grid;grid-template-columns:34px minmax(0,1fr) auto;gap:12px;align-items:center;padding:14px 16px;cursor:pointer;list-style:none}
.u summary::-webkit-details-marker{display:none}
.u .k{width:34px;height:34px;border-radius:11px;display:grid;place-items:center;background:var(--s2);font-weight:800;font-size:14px}
.u.gratis .k{background:var(--ok-s);color:var(--ok)}
.u h3{font-size:15.5px;font-weight:720;letter-spacing:-.01em;line-height:1.25}.u summary p{font-size:13px;color:var(--fg2);margin-top:2px}
.u .t{text-align:right;font-size:12px;color:var(--fg3);white-space:nowrap}.u .t b{display:block;font-size:13px;color:var(--fg2)}
.u ol{padding:0 16px 12px 62px;display:grid;gap:2px}
.u-in{padding-bottom:12px}.u-in ol{padding-bottom:6px}.u-k{padding:4px 16px 4px 62px;font-size:11px;font-weight:750;letter-spacing:.08em;text-transform:uppercase;color:var(--fg3)}.u-m{padding:0 16px 0 62px;font-size:14px;color:var(--fg2)}
.u li{display:flex;justify-content:space-between;gap:10px;font-size:14px;padding:6px 0;border-top:1px solid var(--line)}.u li span{color:var(--fg3);font-size:13px;white-space:nowrap}
.grupo{display:flex;align-items:center;gap:8px;margin:18px 2px 10px;font-weight:750;font-size:15px}.grupo svg{width:19px;height:19px;color:var(--oro-t)}.grupo small{color:var(--fg3);font-weight:550}
/* instructora */
.inst{display:grid;grid-template-columns:96px minmax(0,1fr);gap:16px;align-items:start}
.inst img{width:96px;height:96px;border-radius:24px;object-fit:cover;object-position:top}
.inst h3{font-size:20px;font-weight:800;letter-spacing:-.03em}.inst p{font-size:14.5px;color:var(--fg2);margin-top:4px}
.cifras{display:grid;grid-template-columns:repeat(2,1fr);gap:8px;margin-top:14px}
@media (min-width:760px){.cifras{grid-template-columns:repeat(4,1fr)}}
.cifra{padding:12px;border-radius:16px;background:var(--s2)}.cifra b{display:block;font-size:20px;font-weight:800;letter-spacing:-.03em}.cifra span{font-size:12.5px;color:var(--fg2);line-height:1.35;display:block}
/* niveles */
.nvs{display:grid;gap:12px}
@media (min-width:900px){.nvs{grid-template-columns:repeat(3,1fr);align-items:stretch}}
.nv{display:flex;flex-direction:column;gap:6px;padding:20px;border-radius:24px;background:var(--card);border:1px solid var(--line)}
.nv.dest{background:#141114;color:#fff;border-color:#141114;box-shadow:0 26px 50px -28px rgba(20,17,20,.8)}
.nv .nom{font-size:14px;font-weight:750;color:var(--mo-t)}.nv.dest .nom{color:var(--oro)}
.nv .pr{font-size:36px;font-weight:800;letter-spacing:-.045em;line-height:1.05}.nv .pr small{font-size:13px;font-weight:600;color:var(--fg3);letter-spacing:0}
.nv .sub{font-size:13px;color:var(--fg2)}.nv.dest .sub{color:rgba(255,255,255,.7)}.nv .sub b{color:var(--mo-t)}
.nv ul{display:grid;gap:6px;margin:10px 0;font-size:14px}
.nv li{display:grid;grid-template-columns:18px 1fr;gap:8px;line-height:1.4}.nv li svg{width:17px;height:17px;margin-top:1px;color:var(--ok)}
.nv.dest li svg{color:var(--oro)}
.nv .para{margin-top:auto;font-size:13px;font-weight:650;padding-top:10px;border-top:1px solid var(--line)}.nv.dest .para{border-color:rgba(255,255,255,.14)}
.nv .btn,.nv .btn2{margin-top:10px}
.letra{display:flex;flex-wrap:wrap;gap:6px 18px;margin-top:12px;font-size:13px;color:var(--fg2)}
/* certificados */
.cert{display:grid;gap:10px}@media (min-width:900px){.cert{grid-template-columns:repeat(3,1fr)}}
.ce{padding:18px;border-radius:20px;background:var(--card);border:1px solid var(--line);display:flex;flex-direction:column;gap:6px}
.ce svg{width:24px;height:24px;color:var(--mo-t)}.ce h3{font-size:15.5px;font-weight:750;line-height:1.25}.ce p{font-size:13.5px;color:var(--fg2)}
.ce .req{margin-top:auto;padding-top:8px;border-top:1px solid var(--line);font-size:12.5px}
.ce.top{background:#141114;color:#fff;border-color:#141114}.ce.top svg{color:var(--oro)}.ce.top p{color:rgba(255,255,255,.72)}.ce.top .req{border-color:rgba(255,255,255,.14)}
/* preguntas */
.faq{display:grid;gap:8px}
.faq details{border-radius:16px;background:var(--card);border:1px solid var(--line)}
.faq summary{padding:15px 16px;font-weight:680;font-size:15px;cursor:pointer;list-style:none;display:flex;justify-content:space-between;gap:10px}
.faq summary::-webkit-details-marker{display:none}.faq summary::after{content:"+";color:var(--fg3);font-weight:500;font-size:20px;line-height:1}
.faq details[open] summary::after{content:"−"}
.faq p{padding:0 16px 15px;font-size:14.5px;color:var(--fg2)}
/* reproductor */
.clase{display:grid;gap:18px}
@media (min-width:1100px){.clase{grid-template-columns:minmax(0,1fr) 340px;align-items:start}}
.volver{display:inline-flex;align-items:center;gap:4px;font-size:14px;font-weight:650;color:var(--fg2);text-decoration:none;margin-bottom:10px}.volver svg{width:18px;height:18px}
.pant{position:relative;aspect-ratio:16/9;border-radius:22px;overflow:hidden;background:#0E0B10;color:#fff;display:grid;place-items:center;text-align:center;padding:18px}
.pant>div{max-width:440px;display:grid;justify-items:center;gap:8px}
.pant .ic{width:54px;height:54px;border-radius:50%;display:grid;place-items:center;background:rgba(255,255,255,.1)}.pant .ic svg{width:24px;height:24px}
.pant b{font-size:20px;font-weight:780;letter-spacing:-.02em;line-height:1.2}.pant p{font-size:14.5px;color:rgba(255,255,255,.72)}
.pant .btn{margin-top:6px}
.pant .mini{font-size:13px;color:rgba(255,255,255,.6)}
.pant.gratis{aspect-ratio:auto;min-height:340px;background:radial-gradient(80% 80% at 100% 0%,rgba(200,164,92,.3),transparent 60%),linear-gradient(150deg,#2A1236,#120A17)}
@media (max-width:600px){.pant{aspect-ratio:auto;min-height:230px;border-radius:18px}}
.alta{display:grid;gap:8px;width:100%;max-width:380px;margin-top:8px}
.alta input{min-height:52px;border-radius:16px;border:1.5px solid rgba(255,255,255,.22);background:rgba(255,255,255,.08);color:#fff;padding:0 16px;font-size:16px}
.alta input::placeholder{color:rgba(255,255,255,.5)}
.clase h1{font-size:clamp(24px,3.4vw,32px);font-weight:800;letter-spacing:-.035em;line-height:1.12;margin-top:16px}
.clase .meta{color:var(--fg2);font-size:14.5px;margin-top:4px}
.navc{display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;margin-top:16px}
.lado{background:var(--card);border:1px solid var(--line);border-radius:var(--r);padding:16px}
@media (min-width:1100px){.lado{position:sticky;top:24px;max-height:calc(100vh - 48px);overflow:auto}}
.lado h2{font-size:16px;font-weight:780;letter-spacing:-.02em}
.lado .av{font-size:13px;color:var(--fg2);margin-top:2px}
.ul{border-top:1px solid var(--line);padding:10px 0 6px;margin-top:10px}
.ul h3{display:flex;justify-content:space-between;gap:8px;font-size:14px;font-weight:750;margin-bottom:4px}
.ul h3 small{display:inline-flex;align-items:center;gap:4px;font-size:12px;color:var(--fg3);font-weight:600;white-space:nowrap}.ul h3 small svg{width:13px;height:13px}
.ul a{display:grid;grid-template-columns:20px minmax(0,1fr) auto;gap:10px;align-items:center;padding:8px;border-radius:12px;font-size:14px;text-decoration:none}
.ul a:hover{background:var(--s2)}.ul a[aria-current="page"]{background:var(--mo-s);color:var(--mo-t);font-weight:700}
.ul a small{font-size:12px;color:var(--fg3)}.ul a.cerrada{color:var(--fg3)}.ul a svg{width:16px;height:16px}
.ul .bola{width:16px;height:16px;border-radius:50%;border:1.5px solid var(--line2)}
.temas-u{display:grid;gap:2px;padding:6px}
.fu{display:grid;grid-template-columns:20px minmax(0,1fr) auto;gap:12px;align-items:center;padding:11px 10px;border-radius:14px;font-size:14.5px;text-decoration:none;color:inherit}
.fu+.fu{border-top:1px solid var(--line)}.fu:hover{background:var(--s2)}.fu[aria-current="page"]{background:var(--mo-s);color:var(--mo-t)}
.fu b{display:block;font-size:11px;font-weight:750;letter-spacing:.06em;text-transform:uppercase;color:var(--fg3)}.fu[aria-current="page"] b{color:inherit}
.fu span{font-weight:650;line-height:1.3}.fu small{display:inline-flex;align-items:center;gap:4px;font-size:12px;color:var(--fg3);font-weight:600;white-space:nowrap}.fu small svg{width:13px;height:13px}
.fu.cerrada{color:var(--fg3)}.fu svg{width:16px;height:16px}.fu .bola{width:16px;height:16px;border-radius:50%;border:1.5px solid var(--line2)}
.lado .temas-u{padding:0;margin-top:12px}
.info-u{display:grid;gap:16px;margin-top:16px}@media (min-width:800px){.info-u{grid-template-columns:1fr 1fr}}
.info-u ul{display:grid;gap:6px;margin-top:8px;font-size:14.5px}.info-u li{display:flex;gap:8px}.info-u ul:not(.mat) li::before{content:"";flex:none;width:6px;height:6px;border-radius:50%;background:var(--mo);margin-top:8px}
.info-u .mat li{align-items:center}.info-u .mat svg{width:17px;height:17px;flex:none;color:var(--fg3)}.info-u .mat small{margin-left:auto;font-size:12px;color:var(--fg3)}
.subir{margin-top:12px;padding:14px;border-radius:16px;background:var(--oro-s);font-size:13.5px;color:var(--fg2);display:grid;gap:6px}.subir b{color:var(--fg);font-size:14px}.subir .btn{justify-self:start}
/* entrar */

.solo-lado{display:none}
@media (min-width:900px){
.solo-dos{display:grid;grid-template-columns:minmax(0,1.05fr) minmax(0,1fr);gap:56px;align-items:center;max-width:1080px;margin:6vh auto 0;padding:0 24px}
.solo-dos .solo{margin:0;justify-self:center;width:100%}
.solo-lado{display:block;position:relative;overflow:hidden;min-height:520px;padding:44px 40px;border-radius:4px;background:#F6F1EC;color:#171515;font-family:"Jost","Futura","Avenir Next",system-ui,sans-serif;isolation:isolate}
.solo-lado::after{content:"";position:absolute;inset:0;z-index:-1;background:url("/anaoleynick/img/ana-laura-recorte.webp") right -70px bottom/auto 76% no-repeat}
.solo-lado::before{content:"";position:absolute;right:-60px;bottom:-80px;width:340px;height:340px;border-radius:50%;background:#9C3656;opacity:.14;z-index:-1}
.solo-lado .oc{font-size:11px;font-weight:500;letter-spacing:.3em;text-transform:uppercase}
.solo-lado h2{font-size:44px;font-weight:500;line-height:1.02;margin:16px 0 22px;max-width:62%;letter-spacing:-.01em}.solo-lado h2 em{font-family:"Cormorant Garamond",Georgia,serif;font-style:italic;font-weight:600;color:#9C3656;font-size:1.12em}
.solo-lado ul{list-style:none;margin:0;padding:0;display:grid;gap:4px;max-width:50%}.solo-lado li{padding:12px 0;border-top:1px solid #DEDAD8}.solo-lado li b{display:block;font-weight:500;font-size:17px}.solo-lado li span{font-size:13.5px;color:#6B6461}
.solo-lado p{margin-top:18px;max-width:50%;font-size:14.5px;line-height:1.55;color:#3F3B3A}
}
.solo{max-width:440px;margin:6vh auto 0;display:grid;gap:14px;text-align:center}
.solo-logo{width:72px;height:72px;border-radius:20px;margin:0 auto 4px}
.solo .pag-t{font-size:32px}.solo .pag-s{margin:0 auto}
.solo .sin{justify-content:center;margin-top:0}
.solo-f{display:grid;gap:12px;text-align:left}
.campo label{display:block;font-size:13.5px;font-weight:650;margin-bottom:6px}
.in{width:100%;min-height:52px;border-radius:16px;border:1.5px solid var(--line2);background:var(--card);padding:0 16px;font-size:16px}
.in:focus{border-color:var(--mo2);outline:0}
.in.codigo{font-size:28px;font-weight:800;letter-spacing:.3em;text-align:center;font-family:"SF Mono",Menlo,Consolas,monospace}
.err{padding:10px 14px;border-radius:12px;background:#FBE7E4;color:#C0392B;font-size:14px;font-weight:600}
.solo-pie{font-size:14px;color:var(--fg2)}
/* pagar */
.formas{border:0;margin:0;padding:0;display:grid;gap:10px}
.forma{display:grid;grid-template-columns:22px minmax(0,1fr);gap:12px;align-items:start;padding:16px;border-radius:18px;border:1.5px solid var(--line2);cursor:pointer;transition:border-color .2s,background .2s}
.forma:has(input:checked){border-color:var(--mo2);background:var(--mo-s)}
.forma input{width:20px;height:20px;margin:2px 0 0;accent-color:var(--mo)}
.forma b{display:block;font-size:15.5px;line-height:1.3}.forma small{display:block;font-size:13px;color:var(--fg2);margin-top:4px;line-height:1.45}
.acepto{display:grid;grid-template-columns:20px 1fr;gap:10px;font-size:14px;align-items:start}.acepto input{width:18px;height:18px;margin:2px 0 0;accent-color:var(--mo)}
/* cuenta */
.fila{display:flex;justify-content:space-between;align-items:center;gap:12px;padding:14px 0;border-top:1px solid var(--line)}.fila:first-child{border-top:0;padding-top:0}
.fila b{display:block;font-size:15px}.fila span{font-size:13.5px;color:var(--fg2)}
/* portada de cada curso (sin foto: color del curso + título) */
/* portada de cada curso: el estilo de la página de Ana Laura Hernández (Jost, cursiva serif, crema, rosa y tinta) con su foto */
.port{--fondo:#F6F1EC;--tinta:#171515;--acento:#9C3656;position:relative;display:flex;flex-direction:column;justify-content:space-between;gap:10px;padding:18px 20px;border-radius:20px;color:var(--tinta);overflow:hidden;background:var(--fondo);isolation:isolate;min-height:130px;font-family:"Jost","Futura","Avenir Next",system-ui,sans-serif}
.port::before{content:"";position:absolute;right:-8%;bottom:-30%;width:62%;aspect-ratio:1;border-radius:50%;background:var(--acento);opacity:.16;z-index:-1}
.port::after{content:"";position:absolute;inset:0;background:url("/anaoleynick/img/ana-laura-recorte.webp") right -4% bottom/auto 98% no-repeat;z-index:-1}
.port .oc{font-size:10.5px;font-weight:500;letter-spacing:.32em;text-transform:uppercase;display:flex;align-items:center;gap:8px}.port .oc::before{content:"";width:18px;height:1px;background:currentColor}
.port b{display:grid;font-weight:500;font-size:26px;line-height:.98;letter-spacing:-.01em;max-width:58%}
.port b em{font-family:"Cormorant Garamond",Garamond,Georgia,serif;font-style:italic;font-weight:600;color:var(--acento);font-size:1.12em;letter-spacing:0}
.port .con{font-size:10.5px;font-weight:500;letter-spacing:.2em;text-transform:uppercase;opacity:.75;max-width:58%}
.port.osc{--fondo:#171515;--tinta:#F6F1EC;--acento:#C9A27A}.port.osc::after{filter:grayscale(.15) contrast(1.05)}
.port.g{min-height:240px;padding:26px 28px}.port.g b{font-size:clamp(34px,4.2vw,48px)}.port.g .oc,.port.g .con{font-size:11.5px}
.curso .port{min-height:100%;border-radius:16px;padding:0}.curso .port>*{display:none}.curso .port::after{background-position:center bottom;background-size:auto 96%}
/* landing pública */
.lnd .cab{position:sticky;top:0;z-index:30;background:var(--tabs);backdrop-filter:saturate(1.6) blur(18px);-webkit-backdrop-filter:saturate(1.6) blur(18px);border-bottom:1px solid var(--line)}
.lnd .cab{display:flex}.lnd .main{max-width:1120px;margin:0 auto;padding:18px 18px 60px}
@media (min-width:1000px){.lnd .cab{display:flex;padding:14px max(24px,calc(50% - 540px))}.lnd .main{padding:30px 24px 80px}}
.lnd .cab nav{display:flex;gap:6px;align-items:center}
.lnd .cab nav a.ln{display:none;font-size:14px;font-weight:650;color:var(--fg2);text-decoration:none;padding:8px 10px;border-radius:10px}
@media (min-width:760px){.lnd .cab nav a.ln{display:inline-block}}
.pie-l{border-top:1px solid var(--line);padding:26px 18px calc(30px + env(safe-area-inset-bottom));font-size:13px;color:var(--fg3);display:flex;flex-wrap:wrap;gap:8px 18px;justify-content:center}
.pie-l a{color:var(--fg2);text-decoration:none}
.fija{position:fixed;left:12px;right:12px;bottom:calc(12px + env(safe-area-inset-bottom));z-index:40;display:flex;gap:10px;align-items:center;justify-content:space-between;padding:10px 10px 10px 16px;border-radius:20px;background:#141114;color:#fff;box-shadow:0 20px 40px -18px rgba(0,0,0,.6)}
.fija small{display:block;font-size:12px;color:rgba(255,255,255,.65)}.fija b{font-size:14.5px}
@media (min-width:900px){.fija{display:none}}
.lnd .main{padding-bottom:110px}
.dos-c{display:grid;gap:14px}@media (min-width:800px){.dos-c{grid-template-columns:1fr 1fr}}
.dos-c a{text-decoration:none;color:inherit}
.dos-c .card{display:grid;gap:12px;padding:12px 12px 18px}.dos-c .card .port{min-height:200px}
.dos-c h3{font-size:20px;font-weight:800;letter-spacing:-.03em;padding:0 6px}.dos-c p{font-size:14.5px;color:var(--fg2);padding:0 6px}
.dos-c .pie{display:flex;justify-content:space-between;align-items:center;padding:0 6px;font-size:14px;font-weight:700}.dos-c .pie svg{width:18px;height:18px}
/* ===== páginas públicas de cursos: editorial, marca de Ana Laura (siempre en claro) ===== */
body.lnd{--bg:#FBF9F7;--card:#fff;--s2:#F6F1EC;--s3:#EDE6DF;--fg:#171515;--fg2:#5E5754;--fg3:#8F8784;--line:#E6E0DB;--line2:#D6CEC8;--tabs:rgba(251,249,247,.86);color-scheme:light;
  --rosa:#9C3656;--oro2:#B08A5B;font-family:Jost,"Helvetica Neue",Arial,sans-serif;background:var(--bg);color:var(--fg)}
body.lnd .marca-w b{font-family:Inter,system-ui,sans-serif}
.logo-oc{width:1em;height:1em;flex:none}
.sobre{font-size:12px;font-weight:500;letter-spacing:.26em;text-transform:uppercase;color:var(--fg3)}
.h2e{font-weight:400;font-size:clamp(32px,4vw,52px);line-height:1.04;letter-spacing:-.015em;margin-top:12px}
.h2e em,.lb-h h1 em,.ch h1 em{font-family:"Cormorant Garamond",Garamond,Georgia,serif;font-style:italic;font-weight:600;color:var(--rosa);font-size:1.1em;letter-spacing:0}
.h2e a{color:inherit;text-decoration:none}
.txt{font-size:17px;line-height:1.65;color:var(--fg2);margin-top:14px}
.bts-r{display:flex;flex-wrap:wrap;gap:10px;margin-top:28px}
.br,.br2{display:inline-flex;align-items:center;justify-content:center;min-height:52px;padding:0 26px;border-radius:0;font-family:Jost,sans-serif;font-size:13px;font-weight:500;letter-spacing:.2em;text-transform:uppercase;text-decoration:none;border:1px solid var(--fg);transition:background .2s,color .2s}
.br{background:var(--fg);color:var(--bg)}.br:hover{background:var(--rosa);border-color:var(--rosa)}
.br2{background:transparent;color:var(--fg)}.br2:hover{background:var(--fg);color:var(--bg)}
.lnk{display:inline-block;margin-top:22px;font-size:13px;font-weight:500;letter-spacing:.2em;text-transform:uppercase;color:var(--fg);text-decoration:none;border-bottom:1px solid currentColor;padding-bottom:4px}
.sec-e{padding:clamp(72px,9vw,128px) 0}.sec-e.crema{background:var(--s2)}
/* portada: marca */
.port .oc{display:flex;align-items:center;gap:9px}.port .oc::before{display:none}.port .oc .logo-oc{width:20px;height:20px}
/* hero de la biblioteca */
.lb-h{display:grid;grid-template-columns:minmax(0,1fr);background:var(--s2);border-bottom:1px solid var(--line);overflow:hidden}
.lb-t{padding:clamp(56px,8vw,112px) clamp(18px,4vw,40px) 40px;max-width:640px}
.lb-h h1{font-weight:400;font-size:clamp(46px,6.4vw,92px);line-height:.96;letter-spacing:-.025em;margin-top:22px}
.lb-h h1 em{display:block}
.lead{font-size:clamp(17px,1.5vw,20px);line-height:1.6;color:var(--fg2);margin-top:24px;max-width:520px}
.elige{margin-top:40px;border-top:1px solid var(--line2)}
.elige a{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:2px 16px;padding:20px 0;border-bottom:1px solid var(--line2);text-decoration:none;color:var(--fg)}
.elige span{grid-column:1;font-size:12px;letter-spacing:.24em;text-transform:uppercase;color:var(--fg3)}.elige b{grid-column:1;font-weight:400;font-size:clamp(24px,2.4vw,32px);letter-spacing:-.01em}
.elige svg{grid-column:2;grid-row:1/3;width:24px;height:24px;transition:transform .25s}.elige a:hover svg{transform:translateX(6px)}.elige a:hover b{color:var(--rosa)}
.lb-f{position:relative;min-height:420px}
.lb-f::before{content:"";position:absolute;left:50%;bottom:-16%;translate:-50% 0;width:min(92%,560px);aspect-ratio:1;border-radius:50%;background:var(--rosa);opacity:.14}
.lb-f img{position:absolute;left:50%;bottom:0;translate:-50% 0;height:100%;width:auto;max-width:none}
@media (min-width:960px){.lb-h{grid-template-columns:minmax(0,1fr) minmax(0,1fr)}.lb-t{justify-self:end;padding-right:56px;padding-bottom:96px}.lb-f{min-height:auto}}
.tuyos{background:var(--fg);color:var(--bg);font-size:15px;padding:14px 0}.tuyos a{color:inherit}
/* renglón de curso */
.cr{display:grid;gap:32px;align-items:center}.cr+.cr{margin-top:clamp(64px,8vw,112px);padding-top:clamp(64px,8vw,112px);border-top:1px solid var(--line)}
@media (max-width:640px){.cr-f .port b{font-size:30px!important}.cr-f .port::after{background-position:right -18% bottom}}
.cr-f{display:block;text-decoration:none;color:inherit}.cr-f .port{border-radius:0;min-height:clamp(300px,34vw,440px)}.cr-f .port b{font-size:clamp(34px,3.8vw,52px);max-width:52%}
.cr-s{font-size:18px;line-height:1.6;color:var(--fg2);margin-top:16px;max-width:520px}
.cr-u{margin-top:22px;font-size:15.5px;line-height:1.7;max-width:540px}.cr-u span{display:block;font-size:12px;letter-spacing:.24em;text-transform:uppercase;color:var(--fg3);margin-bottom:4px}
.cr-m{margin-top:18px;font-size:15.5px;color:var(--fg2);max-width:540px}.cr-m b{color:var(--fg);font-weight:500}
@media (min-width:900px){.cr{grid-template-columns:minmax(0,1.05fr) minmax(0,.95fr);gap:72px}.cr.inv .cr-f{order:2}}
/* quién enseña */
.ana-b{display:grid;gap:40px;align-items:center}.ana-b>img{width:100%;max-width:440px;aspect-ratio:4/5;object-fit:cover;object-position:center 18%}
@media (min-width:900px){.ana-b{grid-template-columns:minmax(0,5fr) minmax(0,7fr);gap:80px}}
.cargo-e{font-size:13px;letter-spacing:.2em;text-transform:uppercase;color:var(--fg3);margin-top:12px}
.bio-e{font-size:18px;line-height:1.65;margin-top:22px;max-width:600px}
.hechos{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));margin:30px 0 0;border-top:1px solid var(--line2)}
.hechos div{padding:18px 18px 18px 0;border-bottom:1px solid var(--line2)}.hechos dt{font-family:"Cormorant Garamond",Georgia,serif;font-style:italic;font-weight:600;font-size:38px;line-height:1;color:var(--rosa)}.hechos dd{margin:6px 0 0;font-size:14px;line-height:1.45;color:var(--fg2)}
@media (min-width:700px){.hechos{grid-template-columns:repeat(4,minmax(0,1fr))}}
/* preguntas */
.faq-e{display:grid;gap:36px}@media (min-width:900px){.faq-e{grid-template-columns:minmax(0,4fr) minmax(0,8fr);gap:72px}}
.faq-e details{border-bottom:1px solid var(--line2)}.faq-e details:first-child{border-top:1px solid var(--line2)}
.faq-e summary{list-style:none;cursor:pointer;display:flex;justify-content:space-between;gap:24px;padding:22px 0;font-size:18px;font-weight:400}
.faq-e summary::-webkit-details-marker{display:none}.faq-e summary::after{content:"+";font-weight:300;font-size:26px;line-height:.8;color:var(--fg3)}.faq-e details[open] summary::after{content:"–"}
.faq-e details p{padding:0 48px 22px 0;color:var(--fg2);line-height:1.65;font-size:16px}
/* hero de un curso */
.ch{display:grid;grid-template-columns:minmax(0,1fr);background:var(--s2);color:var(--fg);overflow:hidden;border-bottom:1px solid var(--line)}
.ch.osc{background:#171515;color:#F6F1EC;--rosa:#C9A27A;--fg2:#C4BAB3;--fg3:#948A84;--line2:#3A3433}
.ch-t{padding:clamp(48px,7vw,104px) clamp(18px,4vw,40px) 36px;max-width:660px}
.marca-oc{display:flex;align-items:center;gap:12px;font-size:13px;letter-spacing:.3em;text-transform:uppercase}.marca-oc .logo-oc{width:34px;height:34px}
.ch .sobre{margin-top:34px}
.ch h1{font-weight:400;font-size:clamp(54px,7.4vw,108px);line-height:.92;letter-spacing:-.025em;margin-top:14px}.ch h1 em{display:block}
.ch .lead{color:var(--fg2)}
.precio-h{margin-top:22px;font-size:16px;color:var(--fg2)}.precio-h b{color:inherit;font-weight:500}.ch .precio-h b{color:var(--fg)}.ch.osc .precio-h b{color:#F6F1EC}
.ch.osc .br{background:#F6F1EC;color:#171515;border-color:#F6F1EC}.ch.osc .br2{color:#F6F1EC;border-color:#F6F1EC}.ch.osc .br2:hover{background:#F6F1EC;color:#171515}
.mini-h{margin-top:14px;font-size:14px;color:var(--fg3)}
.ch-f{position:relative;min-height:440px}
.ch-f::before{content:"";position:absolute;left:50%;bottom:-18%;translate:-50% 0;width:min(90%,580px);aspect-ratio:1;border-radius:50%;background:var(--rosa);opacity:.16}
.ch-f img{position:absolute;left:50%;bottom:0;translate:-50% 0;height:100%;width:auto;max-width:none}
.ch-clase{position:absolute;left:18px;right:18px;bottom:18px;display:flex;align-items:center;gap:14px;padding:12px 16px 12px 12px;background:var(--bg);color:#171515;text-decoration:none;font-size:15px;line-height:1.3;box-shadow:0 24px 48px -28px rgba(0,0,0,.5)}
.ch-clase .pl{flex:none;width:46px;height:46px;border-radius:50%;display:grid;place-items:center;background:var(--rosa);color:#fff}.ch-clase .pl svg{width:18px;height:18px;margin-left:2px}
.ch-clase small{display:block;font-size:11px;letter-spacing:.22em;text-transform:uppercase;color:#8F8784}
@media (min-width:960px){.ch{grid-template-columns:minmax(0,1.05fr) minmax(0,.95fr)}.ch-t{justify-self:end;padding-right:40px;padding-bottom:96px}.ch-f{min-height:auto}.ch-clase{left:auto;right:40px;bottom:40px;max-width:320px}}
/* cita */
.cita-e{padding:clamp(64px,8vw,112px) 0;border-bottom:1px solid var(--line);text-align:center}
.cita-e blockquote{margin:0 auto;max-width:920px;font-family:"Cormorant Garamond",Georgia,serif;font-style:italic;font-weight:500;font-size:clamp(30px,3.8vw,50px);line-height:1.15}
.cita-e blockquote::before{content:"“"}.cita-e blockquote::after{content:"”"}
.cita-e p{margin-top:22px;font-size:12px;letter-spacing:.26em;text-transform:uppercase;color:var(--fg3)}
/* tres columnas con líneas */
.tres{display:grid;margin-top:40px;border-top:1px solid var(--line2)}
.tres div{padding:26px 0;border-bottom:1px solid var(--line2)}.tres b{display:block;font-weight:500;font-size:20px;line-height:1.3}.tres p{margin-top:8px;color:var(--fg2);line-height:1.6}
@media (min-width:900px){.tres{grid-template-columns:repeat(3,minmax(0,1fr));border-bottom:1px solid var(--line2)}.tres div{border-bottom:0;padding:30px 32px 30px 0}.tres div+div{border-left:1px solid var(--line2);padding-left:32px}}
.otro{margin-top:28px;font-size:16px;color:var(--fg2)}.otro a{color:var(--fg)}
/* temario */
.dos-e{display:grid;gap:40px}@media (min-width:960px){.dos-e{grid-template-columns:minmax(0,5fr) minmax(0,7fr);gap:80px}.pega{position:sticky;top:110px;align-self:start}}
.tem-e{border-top:1px solid var(--line2)}
.ue{border-bottom:1px solid var(--line2)}
.ue summary{list-style:none;cursor:pointer;display:grid;grid-template-columns:44px minmax(0,1fr) auto;gap:16px;align-items:baseline;padding:20px 0}
.ue summary::-webkit-details-marker{display:none}
.ue .k{font-family:"Cormorant Garamond",Georgia,serif;font-style:italic;font-weight:600;font-size:24px;color:var(--rosa)}
.ue .ut b{display:block;font-weight:500;font-size:19px}.ue .ut small{display:block;font-size:14.5px;color:var(--fg2);margin-top:2px}
.ue .t{font-size:12px;letter-spacing:.18em;text-transform:uppercase;color:var(--fg3);white-space:nowrap}.ue.gratis .t{color:var(--rosa)}
.ue-in{padding:0 0 22px 60px;font-size:15.5px;line-height:1.7}.ue-m{color:var(--fg3);font-size:14.5px;margin-top:6px}
.mas-e{margin-top:20px}.mas-e>summary{list-style:none;cursor:pointer;display:flex;align-items:baseline;gap:14px;padding:18px 0;font-size:13px;letter-spacing:.2em;text-transform:uppercase}
.mas-e>summary::-webkit-details-marker{display:none}.mas-e>summary small{letter-spacing:.1em;color:var(--fg3);text-transform:none;font-size:14px}
/* niveles */
.nv-e{display:grid;gap:0;margin-top:44px;border:1px solid var(--line2);background:var(--bg)}
.nv-e>div{display:flex;flex-direction:column;padding:32px 28px}.nv-e>div+div{border-top:1px solid var(--line2)}
@media (min-width:960px){.nv-e{grid-template-columns:repeat(3,minmax(0,1fr))}.nv-e>div+div{border-top:0;border-left:1px solid var(--line2)}}
.nv-e .dest{background:#171515;color:#F6F1EC;--fg2:#C4BAB3;--fg3:#948A84}
.nv-e .nom{font-size:13px;letter-spacing:.24em;text-transform:uppercase;color:var(--rosa)}.nv-e .dest .nom{color:#C9A27A}
.nv-e .pr{font-size:48px;font-weight:400;letter-spacing:-.02em;margin-top:14px;line-height:1}.nv-e .pr small{font-size:14px;color:var(--fg3);letter-spacing:.1em}
.nv-e .sub{margin-top:10px;font-size:14.5px;color:var(--fg2)}.nv-e .sub b{color:var(--rosa);font-weight:500}
.nv-e ul{margin:24px 0 0;display:grid;gap:10px;font-size:15.5px;line-height:1.45}.nv-e li{padding-left:18px;position:relative}.nv-e li::before{content:"";position:absolute;left:0;top:.62em;width:8px;height:1px;background:currentColor}
.nv-e .para{margin-top:auto;padding-top:26px;font-size:14.5px;color:var(--fg2)}
.nv-e .br,.nv-e .br2{margin-top:18px;width:100%}.nv-e .dest .br{background:#F6F1EC;color:#171515;border-color:#F6F1EC}.nv-e .dest .br2{color:#F6F1EC;border-color:#F6F1EC}
.incl{margin-top:18px;font-size:13px;letter-spacing:.16em;text-transform:uppercase;color:var(--fg3)}
.letra{margin-top:16px;font-size:14px;color:var(--fg2);max-width:760px}.letra+.letra{margin-top:6px}
/* final */
.fin-e{padding:clamp(72px,9vw,128px) 0;text-align:center;border-top:1px solid var(--line)}.fin-e .bts-r{justify-content:center}.fin-e .txt{max-width:560px;margin-left:auto;margin-right:auto}
.fin-e.osc{background:#171515;color:#F6F1EC;--rosa:#C9A27A;--fg2:#C4BAB3;--fg3:#948A84}.fin-e.osc .br{background:#F6F1EC;color:#171515;border-color:#F6F1EC}.fin-e.osc .br2{color:#F6F1EC;border-color:#F6F1EC}
/* curso masculino: bandas crema en tinta */
.sec-e.crema.osc{background:#1E1A19;color:#F6F1EC;--rosa:#C9A27A;--fg2:#C4BAB3;--fg3:#948A84;--line2:#3A3433;--bg:#171515}
.sec-e.crema.osc .br{background:#F6F1EC;color:#171515;border-color:#F6F1EC}.sec-e.crema.osc .br2{color:#F6F1EC;border-color:#F6F1EC}
.cita-e.osc{background:#171515;color:#F6F1EC;--fg3:#948A84}
.fija-e{position:fixed;left:0;right:0;bottom:0;z-index:40;display:flex;align-items:center;justify-content:space-between;gap:12px;padding:10px clamp(14px,4vw,24px) calc(10px + env(safe-area-inset-bottom));background:#171515;color:#F6F1EC;font-size:14.5px}
.fija-e small{display:block;font-size:12.5px;color:#C4BAB3}.fija-e .br{min-height:44px;background:#F6F1EC;color:#171515;border-color:#F6F1EC}
@media (min-width:960px){.fija-e{display:none}}
/* ===== sitio público (biblioteca y landings): encabezado, pie y secciones a todo lo ancho ===== */
.w{max-width:1200px;margin:0 auto;padding:0 clamp(18px,4vw,40px)}
.cab-w{position:sticky;top:0;z-index:40;background:color-mix(in srgb,var(--bg) 86%,transparent);backdrop-filter:saturate(1.5) blur(16px);-webkit-backdrop-filter:saturate(1.5) blur(16px);border-bottom:1px solid var(--line)}
.cab-w .w{display:flex;align-items:center;gap:28px;height:68px}
.marca-w{display:flex;align-items:center;gap:10px;text-decoration:none;color:var(--fg)}.marca-w img{width:32px;height:32px;border-radius:9px}
.marca-w span{white-space:nowrap}.marca-w b{display:block;font-size:15.5px;font-weight:750;letter-spacing:-.02em;line-height:1.1}.marca-w small{display:block;font-size:12px;color:var(--fg3);font-weight:550}
.nav-w{display:none;gap:4px;margin-right:auto}.nav-w a{font-size:14.5px;font-weight:550;color:var(--fg2);text-decoration:none;padding:8px 12px;border-radius:8px}.nav-w a:hover{color:var(--fg);background:var(--s2)}
.acc-w{display:flex;align-items:center;gap:6px;margin-left:auto}
.w-ln{display:none;font-size:14.5px;font-weight:600;color:var(--fg);text-decoration:none;padding:8px 12px}
.w-btn{display:inline-flex;align-items:center;height:40px;padding:0 16px;border-radius:9px;background:var(--fg);color:var(--bg);font-size:14.5px;font-weight:650;text-decoration:none;white-space:nowrap}
.menu-w{position:relative}.menu-w summary{list-style:none;cursor:pointer;width:40px;height:40px;border-radius:9px;border:1px solid var(--line2);display:grid;place-content:center;gap:5px}
.menu-w summary::-webkit-details-marker{display:none}.menu-w summary span{display:block;width:16px;height:1.5px;background:var(--fg)}
.menu-w nav{position:absolute;right:0;top:48px;width:220px;padding:8px;border-radius:12px;background:var(--card);border:1px solid var(--line);box-shadow:0 20px 50px -20px rgba(0,0,0,.35);display:grid}
.menu-w nav a{padding:11px 12px;border-radius:8px;text-decoration:none;color:var(--fg);font-size:15px;font-weight:550}.menu-w nav a:hover{background:var(--s2)}
@media (min-width:960px){.nav-w{display:flex}.w-ln{display:inline-block}.menu-w{display:none}.acc-w{margin-left:0}}
.con-vista .cab-w{top:0;padding-top:60px}
.pie-w{border-top:1px solid var(--line);margin-top:0;padding:56px 0 calc(28px + env(safe-area-inset-bottom));background:var(--bg)}
.pie-w-g{display:grid;grid-template-columns:minmax(0,1fr);gap:32px}@media (min-width:800px){.pie-w-g{grid-template-columns:1.6fr 1fr 1fr 1fr}}
.pie-w-m p{margin-top:14px;max-width:320px;font-size:14px;color:var(--fg2);line-height:1.55}
.pie-w h2{font-size:12px;font-weight:700;letter-spacing:.12em;text-transform:uppercase;color:var(--fg3)}
.pie-w ul{margin-top:14px;display:grid;gap:10px}.pie-w li a{font-size:14.5px;color:var(--fg2);text-decoration:none}.pie-w li a:hover{color:var(--fg)}
.pie-w-b{display:flex;flex-wrap:wrap;justify-content:space-between;gap:8px 20px;margin-top:44px;padding-top:20px;border-top:1px solid var(--line);font-size:13px;color:var(--fg3)}
.lnd .main{padding-bottom:80px}.lnd main.main{max-width:1200px;padding-left:clamp(18px,4vw,40px);padding-right:clamp(18px,4vw,40px)}
.web{display:block}
.web .kick{display:flex;align-items:center;gap:10px;font-size:12px;font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:var(--fg3)}
.web .kick::before{content:"";width:14px;height:3px;background:var(--mo);transform:skewX(-28deg)}
.web h2.t{font-size:clamp(30px,3.6vw,46px);font-weight:700;letter-spacing:-.04em;line-height:1.04;margin-top:12px}.web h2.t span{font-weight:300}
.web .sec-w{padding:clamp(64px,8vw,104px) 0}
.web .sh-w{display:flex;flex-wrap:wrap;align-items:flex-end;justify-content:space-between;gap:16px 40px;margin-bottom:34px}.web .sh-w p{max-width:440px;color:var(--fg2);font-size:16px}
/* hero */
.hero-w{border-bottom:1px solid var(--line)}
.hero-w .w{display:grid;grid-template-columns:minmax(0,1fr);gap:48px;padding-top:clamp(40px,6vw,80px);padding-bottom:clamp(48px,6vw,88px)}
@media (min-width:960px){.hero-w .w{grid-template-columns:minmax(0,1.08fr) minmax(0,.92fr);align-items:center;gap:64px}}
.hero-w h1{font-size:clamp(40px,4.9vw,68px);font-weight:750;letter-spacing:-.05em;line-height:.98;margin-top:20px}.hero-w h1 span{display:block;font-weight:300;color:var(--fg2)}
.hero-w .lead{font-size:clamp(16.5px,1.4vw,19px);color:var(--fg2);margin-top:22px;max-width:540px;line-height:1.55}
.bus-w{display:flex;align-items:center;gap:6px;margin-top:30px;max-width:560px;height:58px;padding:0 6px 0 16px;border-radius:12px;border:1px solid var(--line2);background:var(--card);box-shadow:0 1px 2px rgba(20,17,20,.04)}
.bus-w:focus-within{border-color:var(--fg3)}
.bus-w svg{width:20px;height:20px;color:var(--fg3);flex:none}
.bus-w input{flex:1;min-width:0;height:100%;border:0;outline:0;background:transparent;font:inherit;font-size:16px;color:var(--fg);padding:0 6px}
.bus-w button{height:46px;padding:0 20px;border:0;border-radius:9px;background:var(--mo);color:#fff;font:inherit;font-size:15px;font-weight:650;cursor:pointer}
.temas-w{display:flex;flex-wrap:wrap;align-items:center;gap:6px 14px;margin-top:16px;font-size:14px;color:var(--fg3)}
.temas-w button{border:0;background:none;padding:0;font:inherit;color:var(--fg2);text-decoration:underline;text-decoration-color:var(--line2);text-underline-offset:4px;cursor:pointer}.temas-w button:hover{color:var(--fg);text-decoration-color:currentColor}
.fig-w{position:relative;margin:0;justify-self:center;width:min(100%,460px)}
@media (min-width:960px){.fig-w{justify-self:end}}
.fig-w>img{display:block;width:100%;aspect-ratio:4/5;object-fit:cover;object-position:center 20%;border-radius:6px;background:var(--s2)}
.fig-w figcaption{display:flex;justify-content:space-between;align-items:baseline;gap:12px;margin-top:14px;font-size:14px;color:var(--fg2)}.fig-w figcaption b{color:var(--fg);font-weight:650}
.fig-w figcaption a{color:var(--fg);font-weight:600;text-decoration:none;white-space:nowrap}
.en-bib{position:absolute;left:-28px;bottom:64px;width:min(300px,78%);padding:14px;border-radius:10px;background:var(--card);border:1px solid var(--line);box-shadow:0 30px 60px -30px rgba(20,17,20,.45)}
.en-bib p{font-size:11px;font-weight:700;letter-spacing:.12em;text-transform:uppercase;color:var(--fg3);margin-bottom:8px}
.en-bib a{display:grid;grid-template-columns:44px minmax(0,1fr);gap:10px;align-items:center;padding:6px;border-radius:8px;text-decoration:none;color:var(--fg)}.en-bib a:hover{background:var(--s2)}
.en-bib a+a{margin-top:2px}.en-bib .mini{width:44px;height:44px;border-radius:7px;display:grid;place-items:center;font-family:"Cormorant Garamond",Georgia,serif;font-style:italic;font-size:22px;font-weight:600;background:#F6F1EC;color:#9C3656}.en-bib .mini.osc{background:#171515;color:#C9A27A}
.en-bib b{display:block;font-size:14px;font-weight:650;line-height:1.2}.en-bib small{font-size:12.5px;color:var(--fg3)}
@media (max-width:600px){.en-bib{left:12px;bottom:56px}}
/* franja de garantías */
.band-w{border-bottom:1px solid var(--line)}
.band-w .w{display:grid;grid-template-columns:repeat(2,minmax(0,1fr))}.ins-w,.faq-w,.ens-w .w,.pasos-w{grid-template-columns:minmax(0,1fr)}
.band-w div{padding:22px 18px 22px 0}.band-w div+div{padding-left:18px}
.band-w b{display:block;font-size:15px;font-weight:700;letter-spacing:-.01em}.band-w span{display:block;font-size:13.5px;color:var(--fg2);margin-top:2px;line-height:1.45}
@media (max-width:759px){.band-w div:nth-child(odd){padding-left:0}.band-w div:nth-child(n+3){border-top:1px solid var(--line)}.band-w div:nth-child(even){border-left:1px solid var(--line)}}
@media (min-width:760px){.band-w .w{grid-template-columns:repeat(4,minmax(0,1fr))}.band-w div+div{border-left:1px solid var(--line);padding-left:24px}}
/* biblioteca */
.tool-w{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px;border-bottom:1px solid var(--line);margin-bottom:28px}
.tabs-w{display:flex;gap:24px;overflow-x:auto}.tabs-w button{position:relative;border:0;background:none;padding:12px 0 14px;font:inherit;font-size:15px;font-weight:600;color:var(--fg3);cursor:pointer;white-space:nowrap}
.tabs-w button[aria-pressed="true"]{color:var(--fg)}.tabs-w button[aria-pressed="true"]::after{content:"";position:absolute;left:0;right:0;bottom:-1px;height:2px;background:var(--fg)}
.cuenta-w{font-size:14px;color:var(--fg3);padding-bottom:4px}
.grid-w{display:grid;gap:36px 24px}@media (min-width:640px){.grid-w{grid-template-columns:repeat(2,minmax(0,1fr))}}@media (min-width:1020px){.grid-w{grid-template-columns:repeat(3,minmax(0,1fr))}}
.cc{display:flex;flex-direction:column;text-decoration:none;color:inherit}
.cc-img{display:block;border-radius:8px;overflow:hidden}.cc-img .port{border-radius:0;min-height:232px;transition:transform .5s var(--ease)}.cc:hover .cc-img .port{transform:scale(1.025)}
.cc-meta{margin-top:16px;font-size:12px;font-weight:700;letter-spacing:.1em;text-transform:uppercase;color:var(--fg3)}
.cc h3{font-size:22px;font-weight:700;letter-spacing:-.03em;line-height:1.15;margin-top:6px}
.cc-aut{font-size:14.5px;color:var(--fg2);margin-top:4px}
.cc-esp{font-size:14px;color:var(--fg2);margin-top:12px;line-height:1.5}
.cc-pie{display:flex;justify-content:space-between;align-items:baseline;gap:12px;margin-top:16px;padding-top:14px;border-top:1px solid var(--line);font-size:14px}
.cc-pie b{font-size:17px;font-weight:700;letter-spacing:-.02em}.cc-pie small{color:var(--fg3)}.cc-pie .ok{color:var(--ok);font-weight:650}.cc-pie .ir{font-weight:650}
.cc-pronto{display:flex;flex-direction:column;justify-content:flex-end;min-height:232px;padding:24px;border-radius:8px;border:1px dashed var(--line2)}
.cc-pronto h3{font-size:20px;font-weight:700;letter-spacing:-.02em;margin-top:8px}.cc-pronto p{font-size:14.5px;color:var(--fg2);margin-top:6px;line-height:1.5}.cc-pronto a{margin-top:14px;font-size:14.5px;font-weight:650;color:var(--fg)}
.vacio-w{padding:28px 0;color:var(--fg2)}
/* instructores */
.sec-w.alt{background:var(--s2)}
.ins-w{display:grid;gap:36px}@media (min-width:900px){.ins-w{grid-template-columns:minmax(0,5fr) minmax(0,7fr);gap:64px;align-items:center}}
.ins-f{position:relative;max-width:460px;aspect-ratio:4/5;border-radius:6px;overflow:hidden;background:#F6F1EC;isolation:isolate}.ins-f::before{content:"";position:absolute;left:50%;bottom:-22%;translate:-50% 0;width:88%;aspect-ratio:1;border-radius:50%;background:#9C3656;opacity:.16;z-index:-1}.ins-f img{position:absolute;inset:auto 0 0 0;width:100%;height:94%;object-fit:contain;object-position:bottom}
.ins-w h3{font-size:clamp(28px,3vw,38px);font-weight:700;letter-spacing:-.04em}
.ins-w .cargo{font-size:15px;color:var(--fg2);margin-top:4px}
.ins-w .bio{font-size:16.5px;line-height:1.6;margin-top:18px;max-width:600px}
.datos-w{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:0;margin-top:28px;border-top:1px solid var(--line2)}
.datos-w div{padding:16px 16px 16px 0;border-bottom:1px solid var(--line2)}.datos-w b{display:block;font-size:28px;font-weight:750;letter-spacing:-.04em}.datos-w span{display:block;font-size:13.5px;color:var(--fg2);line-height:1.4;margin-top:2px}
@media (min-width:700px){.datos-w{grid-template-columns:repeat(4,minmax(0,1fr))}}
.sus-w{margin-top:28px}.sus-w p{font-size:12px;font-weight:700;letter-spacing:.12em;text-transform:uppercase;color:var(--fg3)}
.sus-w a{display:flex;justify-content:space-between;align-items:center;gap:12px;padding:14px 0;border-bottom:1px solid var(--line2);text-decoration:none;color:var(--fg);font-size:16.5px;font-weight:600}.sus-w a svg{width:18px;height:18px}
.sus-w a span small{display:block;font-size:13.5px;font-weight:450;color:var(--fg2)}
.mas-w{display:inline-block;margin-top:18px;font-size:15px;font-weight:600;color:var(--fg)}
/* cómo funciona */
.pasos-w{display:grid;gap:28px}@media (min-width:760px){.pasos-w{grid-template-columns:repeat(2,minmax(0,1fr))}}@media (min-width:1020px){.pasos-w{grid-template-columns:repeat(4,minmax(0,1fr))}}
.pasos-w li{border-top:2px solid var(--fg);padding-top:18px}.pasos-w .n{font-size:13px;font-weight:700;color:var(--fg3);font-variant-numeric:tabular-nums}
.pasos-w h3{font-size:19px;font-weight:700;letter-spacing:-.02em;margin-top:22px}.pasos-w p{font-size:15px;color:var(--fg2);margin-top:6px;line-height:1.55}
/* preguntas */
.faq-w{display:grid;gap:32px}@media (min-width:900px){.faq-w{grid-template-columns:minmax(0,4fr) minmax(0,8fr);gap:64px}}
.faq-w details{border-bottom:1px solid var(--line2)}.faq-w details:first-child{border-top:1px solid var(--line2)}
.faq-w summary{list-style:none;cursor:pointer;display:flex;justify-content:space-between;gap:20px;padding:20px 0;font-size:17px;font-weight:600;letter-spacing:-.01em}
.faq-w summary::-webkit-details-marker{display:none}.faq-w summary::after{content:"+";font-weight:300;font-size:24px;line-height:1;color:var(--fg3)}.faq-w details[open] summary::after{content:"−"}
.faq-w details p{padding:0 40px 20px 0;color:var(--fg2);line-height:1.6}
/* enseña */
.ens-w{background:#141114;color:#F4F2F5}@media (prefers-color-scheme:dark){.ens-w{background:#1A151E;border-top:1px solid var(--line);border-bottom:1px solid var(--line)}}
.ens-w .w{display:grid;gap:36px;padding-top:clamp(64px,8vw,104px);padding-bottom:clamp(64px,8vw,104px)}@media (min-width:900px){.ens-w .w{grid-template-columns:minmax(0,7fr) minmax(0,5fr);gap:64px;align-items:center}}
.ens-w .kick{color:rgba(244,242,245,.55)}.ens-w .kick::before{background:var(--oro)}
.ens-w h2.t span{color:rgba(244,242,245,.6)}
.ens-w p.l{color:rgba(244,242,245,.7);margin-top:16px;max-width:520px;font-size:16.5px;line-height:1.6}
.ens-w .w-btn{margin-top:28px;background:#F4F2F5;color:#141114;height:48px;padding:0 22px}
.ens-w ul{display:grid;border-top:1px solid rgba(255,255,255,.14)}.ens-w li{display:flex;gap:14px;padding:16px 0;border-bottom:1px solid rgba(255,255,255,.14);font-size:15.5px}.ens-w li span{color:var(--oro);font-variant-numeric:tabular-nums;font-size:13px;font-weight:700;padding-top:2px}
/* biblioteca de cursos (/learn/cursos/): como una plataforma de cursos, lista para muchos cursos */
.bib-hero{position:relative;overflow:hidden;border-radius:28px;padding:34px 24px;background:radial-gradient(70% 90% at 100% 0%,rgba(200,164,92,.28),transparent 60%),radial-gradient(70% 80% at 0% 100%,rgba(107,42,133,.55),transparent 60%),#0F0D10;color:#F4F2F5}
.bib-hero .et{color:rgba(244,242,245,.64)}.bib-hero .et::before{background:var(--oro)}
.bib-hero h1{font-size:clamp(34px,5.4vw,60px);font-weight:300;letter-spacing:-.045em;line-height:1.02;margin-top:12px;max-width:760px}
.bib-hero h1 b{font-weight:800;background:linear-gradient(100deg,#fff 0%,#c9ccd1 40%,#e3c47e 75%,#b8924a 100%);-webkit-background-clip:text;background-clip:text;color:transparent}
.bib-hero p.l{color:rgba(244,242,245,.72);margin-top:14px;max-width:600px;font-size:17px}
.busca{display:flex;gap:8px;margin-top:22px;max-width:620px;padding:6px;border-radius:999px;background:#fff}
.busca svg{width:20px;height:20px;color:#6D696E;flex:none;margin:0 2px 0 12px;align-self:center}
.busca input{flex:1;min-width:0;border:0;outline:0;background:transparent;font:inherit;font-size:16px;color:#141114}
.busca button{border:0;border-radius:999px;background:#141114;color:#fff;font-weight:700;padding:0 20px;min-height:44px;cursor:pointer}
.bib-cif{display:flex;flex-wrap:wrap;gap:8px 22px;margin-top:20px;font-size:14px;color:rgba(244,242,245,.72)}.bib-cif b{color:#fff}
.chips-f{display:flex;gap:8px;flex-wrap:wrap;margin:4px 0 16px}
.chips-f button{border:1.5px solid var(--line2);background:var(--card);color:var(--fg2);border-radius:999px;padding:8px 14px;font:inherit;font-size:14px;font-weight:650;cursor:pointer}
.chips-f button[aria-pressed="true"]{background:var(--fg);color:var(--bg);border-color:var(--fg)}
.bib{display:grid;gap:16px}@media (min-width:700px){.bib{grid-template-columns:repeat(2,minmax(0,1fr))}}@media (min-width:1100px){.bib{grid-template-columns:repeat(3,minmax(0,1fr))}}
.bc{display:flex;flex-direction:column;border-radius:22px;overflow:hidden;background:var(--card);border:1px solid var(--line);text-decoration:none;color:inherit;transition:transform .25s var(--ease),box-shadow .25s var(--ease)}
.bc:hover{transform:translateY(-3px);box-shadow:0 24px 50px -28px rgba(20,17,20,.45)}
.bc .port{border-radius:0;min-height:190px}
.bc-c{display:flex;flex-direction:column;gap:8px;padding:16px 18px 18px;flex:1}
.bc-p{font-size:12px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:var(--fg3)}
.bc h3{font-size:20px;font-weight:800;letter-spacing:-.03em;line-height:1.15}
.bc-i{display:flex;align-items:center;gap:8px;font-size:14px;color:var(--fg2)}.bc-i img{width:26px;height:26px;border-radius:50%;object-fit:cover;object-position:top}
.bc-d{font-size:14px;color:var(--fg2);display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.bc-m{display:flex;flex-wrap:wrap;gap:6px}.bc-m span{font-size:12.5px;font-weight:650;padding:4px 10px;border-radius:999px;background:var(--s2);color:var(--fg2)}
.bc-pie{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-top:auto;padding-top:12px;border-top:1px solid var(--line);font-size:14px}
.bc-pie b{font-size:17px;letter-spacing:-.02em}.bc-pie small{color:var(--fg3);font-size:12.5px;display:block}
.bc.pronto{border-style:dashed;justify-content:center;align-items:flex-start;padding:26px;gap:10px;min-height:280px;background:transparent}
.bc.pronto b{font-size:20px;letter-spacing:-.03em}.bc.pronto p{font-size:14.5px;color:var(--fg2)}
.mis{display:grid;gap:10px}@media (min-width:800px){.mis{grid-template-columns:repeat(2,minmax(0,1fr))}}
.mi{display:grid;grid-template-columns:120px minmax(0,1fr);gap:14px;align-items:center;padding:10px;border-radius:20px;background:var(--card);border:1px solid var(--line);text-decoration:none;color:inherit}
.mi .port{min-height:84px;padding:10px 12px;border-radius:14px}.mi .port b{font-size:15px}.mi .port .oc,.mi .port .con{display:none}
.mi h3{font-size:16px;font-weight:750;letter-spacing:-.02em}.mi span.n{font-size:13px;color:var(--fg2)}
.cta-ens{display:grid;gap:12px;padding:26px;border-radius:24px;background:var(--s2)}@media (min-width:800px){.cta-ens{grid-template-columns:1fr auto;align-items:center}}
.cta-ens h3{font-size:22px;font-weight:800;letter-spacing:-.03em}.cta-ens p{color:var(--fg2);margin-top:4px}
@media (min-width:900px){.bib-hero{padding:56px 52px}}
/* landing pública con la marca de Ana Laura: crema/tinta, Jost + Cormorant itálica, recorte de su foto */
.ana{--fondo:#F6F1EC;--tinta:#171515;--acento:#9C3656;--suave:#6B6461;position:relative;overflow:hidden;isolation:isolate;border-radius:10px;background:var(--fondo);color:var(--tinta);font-family:Jost,var(--sans,system-ui),sans-serif}
.ana.osc{--fondo:#171515;--tinta:#F6F1EC;--acento:#C9A27A;--suave:#B8AFA9}
@media (max-width:600px){.ana .oc{letter-spacing:.18em;font-size:10.5px}.ana .pills{letter-spacing:.1em}}
.ana-g{display:grid;gap:8px}
.ana-t{padding:28px 24px 8px;position:relative;z-index:2}
.ana .oc{font-size:11px;font-weight:500;letter-spacing:.32em;text-transform:uppercase;display:flex;align-items:center;gap:10px}.ana .oc::before{content:"";width:22px;height:1px;background:currentColor}
.ana h1{font-weight:400;font-size:clamp(38px,6vw,68px);line-height:.98;letter-spacing:-.02em;margin-top:18px}
.ana h1 span{display:block;font-size:.5em;font-weight:400;letter-spacing:.02em;color:var(--suave);margin-bottom:6px}
.ana h1 em{font-family:"Cormorant Garamond",Garamond,Georgia,serif;font-style:italic;font-weight:600;color:var(--acento);font-size:1.12em;letter-spacing:0}
.ana p.l{font-size:17px;line-height:1.55;color:var(--suave);margin-top:16px;max-width:520px}
.ana .pills{display:flex;flex-wrap:wrap;gap:8px 18px;margin-top:18px;font-size:11.5px;font-weight:500;letter-spacing:.18em;text-transform:uppercase}
.ana .pills span{display:inline-flex;align-items:center;gap:7px}.ana .pills svg{width:16px;height:16px;color:var(--acento)}
.ana .bts{display:flex;flex-wrap:wrap;gap:10px;margin-top:24px}
.ana .btn,.ana .btn2{border-radius:2px;letter-spacing:.14em;text-transform:uppercase;font-size:13px;font-weight:600}
.ana .btn{background:var(--tinta);color:var(--fondo)}.ana .btn2{background:transparent;color:var(--tinta);border-color:color-mix(in srgb,var(--tinta) 30%,transparent)}
.ana-f{position:relative;min-height:300px}
.ana-f::before{content:"";position:absolute;left:50%;bottom:-18%;translate:-50% 0;width:min(86%,420px);aspect-ratio:1;border-radius:50%;background:var(--acento);opacity:.18}
.ana-f img{position:absolute;left:50%;bottom:0;translate:-50% 0;height:100%;max-height:420px;width:auto;object-fit:contain}
.ana-f .clase{position:absolute;left:16px;right:16px;bottom:16px;z-index:2;display:flex;align-items:center;gap:12px;padding:10px 14px 10px 10px;background:var(--fondo);color:var(--tinta);border-radius:2px;text-decoration:none;box-shadow:0 18px 40px -22px rgba(0,0,0,.6)}
.ana-f .clase .play{flex:none;width:44px;height:44px;border-radius:50%;display:grid;place-items:center;background:var(--acento);color:#fff}.ana-f .clase .play svg{width:18px;height:18px;margin-left:2px}
.ana-f .clase small{display:block;font-size:10.5px;letter-spacing:.22em;text-transform:uppercase;color:var(--suave)}.ana-f .clase b{font-size:15px;font-weight:500;line-height:1.25}
@media (min-width:900px){.ana-g{grid-template-columns:minmax(0,1.15fr) minmax(0,.85fr);align-items:stretch}.ana-t{padding:52px 12px 52px 52px}.ana-f{min-height:480px}.ana-f img{max-height:none}.ana-f .clase{left:auto;right:24px;bottom:28px;max-width:300px}}
.ana-dos{display:grid;gap:14px;margin-top:22px}@media (min-width:800px){.ana-dos{grid-template-columns:1fr 1fr}}
.ana-dos a{text-decoration:none;color:inherit}
.ana-cita{padding:30px 26px;border-radius:10px;border:1px solid var(--line);background:var(--card)}
.ana-cita p{font-family:"Cormorant Garamond",Garamond,Georgia,serif;font-style:italic;font-weight:500;font-size:clamp(24px,3.2vw,34px);line-height:1.2}
.ana-cita small{display:block;margin-top:14px;font-size:11px;letter-spacing:.28em;text-transform:uppercase;color:var(--fg3)}
.quien{display:grid;gap:0;border-radius:10px;overflow:hidden;border:1px solid var(--line);background:var(--card)}
.quien img{width:100%;height:320px;object-fit:cover;object-position:center 18%}
.quien>div{padding:24px}
.quien h3{font-family:Jost,sans-serif;font-weight:400;font-size:30px;letter-spacing:-.01em}.quien h3 em{font-family:"Cormorant Garamond",Georgia,serif;font-style:italic;font-weight:600;color:#9C3656}
.quien .cargo{font-size:11px;letter-spacing:.26em;text-transform:uppercase;color:var(--fg3);margin-top:6px}
.quien p.bio{font-size:15px;color:var(--fg2);margin-top:12px;line-height:1.6}
.quien .mas{display:inline-flex;align-items:center;gap:6px;margin-top:14px;font-size:13px;font-weight:650;letter-spacing:.12em;text-transform:uppercase;color:inherit}.quien .mas svg{width:16px;height:16px}
@media (min-width:800px){.quien{grid-template-columns:minmax(0,.8fr) minmax(0,1.2fr)}.quien img{height:100%;min-height:380px}.quien>div{padding:34px}}
.mas-u{margin-top:16px}.mas-u>summary{list-style:none;cursor:pointer;display:flex;align-items:center;gap:10px;padding:14px 16px;border-radius:16px;border:1.5px dashed var(--line2);font-weight:700;font-size:15px}
.mas-u>summary::-webkit-details-marker{display:none}.mas-u>summary svg{width:19px;height:19px;color:var(--oro-t)}.mas-u>summary small{color:var(--fg3);font-weight:550;margin-left:auto}
.mas-u[open]>summary{margin-bottom:10px}
.final{text-align:center;padding:40px 24px}.final .bts{justify-content:center}.final h2{font-weight:400;font-size:clamp(30px,4.6vw,46px);line-height:1.05}
.final p.l{margin:12px auto 0}
/* vista previa (solo pruebas) */
.vista{position:fixed;left:50%;top:calc(10px + env(safe-area-inset-top));translate:-50% 0;z-index:60;display:flex;gap:6px;align-items:center;background:var(--tabs);backdrop-filter:blur(16px);-webkit-backdrop-filter:blur(16px);border:1px dashed var(--mo2);border-radius:16px;padding:6px 8px;box-shadow:var(--sombra);font-size:12.5px;max-width:calc(100% - 16px)}
.vista b{color:var(--mo-t)}
.vista select,.vista input[type=number]{min-height:32px;border-radius:9px;border:1px solid var(--line2);background:var(--card);padding:0 6px;font-size:13px}
.vista input[type=number]{width:54px}.vista label{display:flex;gap:4px;align-items:center;white-space:nowrap}
.vista button{min-height:32px;border-radius:9px;border:0;background:var(--fg);color:var(--bg);font-weight:700;padding:0 10px;cursor:pointer}
.con-vista .cab{padding-top:58px}
@media (min-width:1000px){.con-vista .main{padding-top:70px}}
@media (max-width:600px){.vista b{display:none}.vista select{max-width:112px}}
.toast{position:fixed;left:50%;bottom:calc(100px + env(safe-area-inset-bottom));translate:-50% 20px;opacity:0;pointer-events:none;z-index:70;background:var(--fg);color:var(--bg);padding:10px 16px;border-radius:999px;font-size:14px;font-weight:650;transition:opacity .25s,translate .25s}
.toast.ver{opacity:1;translate:-50% 0}
/* ===== Vorka Learn: la marca de la plataforma (Inter, títulos apretados, degradado morado-dorado, botones píldora).
   La marca de cada instructor/a vive solo en la portada de su curso. ===== */
body.lnd{--bg:#FBFAF8;--card:#fff;--s2:#F4F1ED;--s3:#EAE5DF;--fg:#141114;--fg2:#5C5660;--fg3:#8E8792;--line:#ECE7E1;--line2:#DDD5CC;--rosa:#6B2A85;--acc:#6B2A85;font-family:Inter,system-ui,-apple-system,"Segoe UI",sans-serif;-webkit-font-smoothing:antialiased}
.gr,.h2e em{background:linear-gradient(100deg,#5E2475 0%,#8E3F78 42%,#B8863E 100%);-webkit-background-clip:text;background-clip:text;color:transparent;-webkit-box-decoration-break:clone;box-decoration-break:clone;font-family:inherit;font-style:normal;font-weight:inherit;font-size:1em;letter-spacing:inherit}
.sobre{display:flex;align-items:center;gap:8px;font-size:13.5px;font-weight:600;letter-spacing:0;text-transform:none;color:var(--fg2)}
.sobre::before{content:"";width:12px;height:3px;background:var(--acc);transform:skewX(-28deg);flex:none}
.h2e{font-weight:800;font-size:clamp(30px,3.6vw,48px);line-height:1.04;letter-spacing:-.045em;margin-top:12px}
.txt{font-size:17px;line-height:1.6}
.br,.br2{min-height:50px;padding:0 24px;border-radius:999px;font-family:inherit;font-size:15.5px;font-weight:650;letter-spacing:-.01em;text-transform:none;gap:8px}
.br{background:#141114;color:#fff;border-color:#141114}.br:hover{background:#2E2633;border-color:#2E2633}
.br2{background:#fff;color:var(--fg);border-color:var(--line2)}.br2:hover{background:#fff;color:var(--fg);border-color:var(--fg)}
.lnk{margin-top:0;font-size:15px;font-weight:650;letter-spacing:0;text-transform:none;border:0;padding:0;align-self:center}
.lnk:hover{color:var(--acc)}
.sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
/* encabezado flotante, como vorka.mx */
.cab-w{background:transparent;border-bottom:0;backdrop-filter:none;-webkit-backdrop-filter:none;padding:12px 0 0;position:sticky;top:0}
.cab-w>.w{height:60px;gap:20px;background:color-mix(in srgb,#FBFAF8 82%,transparent);backdrop-filter:saturate(1.6) blur(18px);-webkit-backdrop-filter:saturate(1.6) blur(18px);border:1px solid var(--line);border-radius:999px;padding:0 10px 0 20px;max-width:1180px;box-shadow:0 8px 30px -18px rgba(20,17,20,.25)}
@media (max-width:640px){.cab-w{padding:8px 8px 0}.cab-w>.w{padding:0 8px 0 16px}}
.marca-w{gap:9px;font-size:17px;font-weight:650;letter-spacing:-.02em;white-space:nowrap}.marca-w svg{width:24px;height:24px;flex:none}.marca-w b{display:inline;font-size:inherit;font-weight:650;color:#6B2A85;font-family:inherit!important}
.marca-w .sep{font-weight:500;color:var(--fg3);padding-left:10px;margin-left:2px;border-left:1px solid var(--line2);font-size:15px}
.nav-w a{font-size:15px;font-weight:500;border-radius:999px;padding:8px 14px}
.w-btn{height:42px;border-radius:999px;padding:0 18px;background:#141114;color:#fff}
.menu-w summary{border-radius:999px;background:var(--s2);border:0}
.menu-w nav{border-radius:16px}
.con-vista .cab-w{padding-top:72px}
/* héroe de la biblioteca */
.vk-h{overflow:hidden}
.vk-h-g{display:grid;grid-template-columns:minmax(0,1fr);gap:48px;padding-top:clamp(40px,6vw,84px);padding-bottom:clamp(56px,7vw,96px)}
@media (min-width:980px){.vk-h-g{grid-template-columns:minmax(0,1.1fr) minmax(0,.9fr);align-items:center;gap:56px}}
.vk-h h1,.vc-h h1{font-weight:800;font-size:clamp(42px,5.6vw,78px);line-height:.98;letter-spacing:-.055em;margin-top:18px}
.vk-h .lead,.vc-h .lead{font-size:clamp(17px,1.45vw,19.5px);line-height:1.55;color:var(--fg2);margin-top:22px;max-width:560px}
.vk-bus{display:flex;align-items:center;gap:6px;margin-top:30px;max-width:560px;height:58px;padding:0 6px 0 20px;border-radius:999px;border:1px solid var(--line2);background:#fff;box-shadow:0 10px 30px -20px rgba(20,17,20,.35)}
.vk-bus:focus-within{border-color:var(--fg3)}.vk-bus svg{width:20px;height:20px;color:var(--fg3);flex:none}
.vk-bus input{flex:1;min-width:0;height:100%;border:0;outline:0;background:transparent;font:inherit;font-size:16px;color:var(--fg);padding:0 6px}
.vk-bus button{height:46px;padding:0 20px;border:0;border-radius:999px;background:#141114;color:#fff;font:inherit;font-size:15px;font-weight:650;cursor:pointer}
.vk-fac{display:flex;flex-wrap:wrap;gap:8px 22px;margin-top:22px;font-size:14px;color:var(--fg2)}.vk-fac b{color:var(--fg);font-weight:650}
.vk-pila{position:relative;height:clamp(320px,38vw,460px);max-width:520px;width:100%;justify-self:center}
.vk-pila a{position:absolute;display:block;width:74%;text-decoration:none;color:inherit;border-radius:18px;box-shadow:0 30px 60px -30px rgba(20,17,20,.55);transition:transform .35s cubic-bezier(.2,.7,.2,1)}
.vk-pila .port{min-height:clamp(240px,28vw,340px);border-radius:18px}.vk-pila .port b{font-size:clamp(26px,2.4vw,34px);max-width:50%}.vk-pila .port .con{max-width:46%}
.vk-pila .p0{left:0;top:0;transform:rotate(-4deg);z-index:2}.vk-pila .p1{right:0;bottom:0;transform:rotate(3deg);z-index:1}.vk-pila .p2{right:6%;top:4%;transform:rotate(8deg);z-index:0}
.vk-pila a:hover{transform:rotate(0) translateY(-6px);z-index:3}
/* secciones */
.sec-v{padding:clamp(64px,8vw,112px) 0}.sec-v.gris{background:var(--s2)}
.sec-e{padding:clamp(64px,8vw,112px) 0}.sec-e.crema{background:var(--s2)}
.vk-sh{display:flex;flex-wrap:wrap;align-items:flex-end;justify-content:space-between;gap:12px 32px;margin-bottom:26px}
.vk-n{font-size:15px;color:var(--fg3);font-weight:500}
.vk-cats{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:28px}
.vk-cats button{height:40px;padding:0 16px;border-radius:999px;border:1px solid var(--line2);background:#fff;font:inherit;font-size:14.5px;font-weight:550;color:var(--fg2);cursor:pointer}
.vk-cats button[aria-pressed=true]{background:#141114;border-color:#141114;color:#fff}
.vk-grid{display:grid;grid-template-columns:minmax(0,1fr);gap:20px}
@media (min-width:700px){.vk-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}@media (min-width:1060px){.vk-grid{grid-template-columns:repeat(3,minmax(0,1fr))}}
.vk-c{display:flex;flex-direction:column;background:#fff;border:1px solid var(--line);border-radius:20px;overflow:hidden;transition:box-shadow .25s,transform .25s}
.vk-c:hover{box-shadow:0 24px 50px -30px rgba(20,17,20,.4);transform:translateY(-2px)}
.vk-c[hidden]{display:none}
.vk-c-f{display:block;text-decoration:none;color:inherit}.vk-c-f .port{border-radius:0;min-height:210px}.vk-c-f .port b{font-size:32px}
.vk-c-b{display:flex;flex-direction:column;flex:1;padding:20px 22px 22px}
.vk-c-k{font-size:13px;font-weight:550;color:var(--fg3)}
.vk-c h3{font-size:22px;font-weight:750;letter-spacing:-.035em;line-height:1.15;margin-top:6px}.vk-c h3 a{color:inherit;text-decoration:none}.vk-c h3 a:hover{color:var(--acc)}
.vk-c-s{font-size:15px;line-height:1.5;color:var(--fg2);margin-top:8px}
.vk-por{display:flex;align-items:center;gap:10px;margin-top:16px;text-decoration:none;color:var(--fg)}
.vk-por img{width:32px;height:32px;border-radius:50%;object-fit:cover;object-position:center 18%;flex:none}
.vk-por b{display:block;font-size:14px;font-weight:650;line-height:1.2}.vk-por small{display:block;font-size:12.5px;color:var(--fg3);line-height:1.3}
.vk-por:hover b{color:var(--acc)}
.vk-por.g{margin-top:26px}.vk-por.g img{width:48px;height:48px}.vk-por.g b{font-size:16px}
.vk-c-m{font-size:13.5px;color:var(--fg3);margin-top:16px;padding-top:14px;border-top:1px solid var(--line)}
.vk-c-p{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-top:auto;padding-top:14px;font-size:15px;color:var(--fg2)}.vk-c-p b{color:var(--fg);font-weight:700}
.vk-c-p a{font-weight:650;color:var(--fg);text-decoration:none}
.tag{display:inline-flex;align-items:center;height:28px;padding:0 11px;border-radius:999px;background:#F1E9F4;color:#5E2475;font-size:13px;font-weight:650}.tag.mio{background:#E7F3EC;color:#155C38}
.vk-c-en{justify-content:flex-end;gap:12px;padding:28px;min-height:300px;background:#141114 linear-gradient(160deg,rgba(107,42,133,.55),rgba(184,134,62,.25));border:0;color:#fff;text-decoration:none}
.vk-c-en .vk-c-k{color:rgba(255,255,255,.65)}.vk-c-en b{font-size:26px;font-weight:750;letter-spacing:-.035em;line-height:1.12}.vk-c-en span:last-child{font-weight:650;color:#E7CF9F}
.vk-vacio{margin-top:24px;font-size:16px;color:var(--fg2)}
/* quién enseña */
.vk-ins{display:grid;gap:36px}@media (min-width:960px){.vk-ins{grid-template-columns:minmax(0,5fr) minmax(0,7fr);gap:64px;align-items:center}}
.vk-ins .txt{color:var(--fg2);max-width:480px}
.vk-ins-l{display:grid;gap:14px}
.vk-in{display:grid;grid-template-columns:112px minmax(0,1fr);gap:22px;align-items:center;padding:14px;background:#fff;border:1px solid var(--line);border-radius:20px;text-decoration:none;color:var(--fg)}
.vk-in img{width:112px;height:140px;border-radius:14px;object-fit:cover;object-position:center 18%}
.vk-in b{display:block;font-size:21px;font-weight:750;letter-spacing:-.03em}.vk-in small{display:block;font-size:14.5px;color:var(--fg2);margin-top:4px}
.vk-in .al{display:flex;align-items:center;gap:7px;color:var(--fg3);font-size:13px;letter-spacing:.14em;text-transform:uppercase;margin-top:10px}.vk-in .al .logo-oc{width:16px;height:16px}
.vk-in em{display:block;font-style:normal;font-weight:650;margin-top:12px;font-size:15px}.vk-in:hover em{color:var(--acc)}
/* enseña en Vorka */
.vk-en{display:grid;gap:36px;padding:clamp(32px,5vw,64px);border-radius:28px;background:#141114;color:#fff;--fg2:#C9C2CC;--fg3:#9A93A0;--line2:#3A3340}
@media (min-width:960px){.vk-en{grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:64px;align-items:center}}
.vk-en .sobre{color:#C9C2CC}.vk-en .sobre::before{background:#C79A4B}
.vk-en .h2e em{background:linear-gradient(100deg,#D9A7E8,#E7CF9F);-webkit-background-clip:text;background-clip:text;color:transparent}
.vk-en .txt{color:#C9C2CC;max-width:460px}.vk-en .br{background:#fff;color:#141114;border-color:#fff}
.vk-en ul{display:grid;gap:0;border-top:1px solid #3A3340}.vk-en li{display:grid;gap:4px;padding:18px 0;border-bottom:1px solid #3A3340}.vk-en li b{font-size:17px;font-weight:650}.vk-en li span{color:#C9C2CC;font-size:15px;line-height:1.5}
/* héroe de un curso */
.vc-h-g{display:grid;grid-template-columns:minmax(0,1fr);gap:40px;padding-top:clamp(28px,4vw,56px);padding-bottom:clamp(56px,7vw,96px)}
@media (min-width:980px){.vc-h-g{grid-template-columns:minmax(0,1.05fr) minmax(0,.95fr);align-items:center;gap:64px}}
.migas{display:flex;gap:8px;font-size:14px;color:var(--fg3);margin-bottom:26px}.migas a{color:var(--fg2);text-decoration:none}.migas a:hover{color:var(--fg)}
.vc-dat{display:flex;flex-wrap:wrap;gap:8px;margin-top:22px}.vc-dat li{height:36px;display:inline-flex;align-items:center;gap:5px;padding:0 14px;border-radius:999px;background:#fff;border:1px solid var(--line);font-size:14px;color:var(--fg2)}.vc-dat b{color:var(--fg);font-weight:700}
.vc-h .precio-h{margin-top:24px;font-size:16px}.vc-h .precio-h b{color:var(--fg);font-weight:700}
.vc-f{position:relative}.vc-f .port{min-height:clamp(340px,40vw,520px);border-radius:24px;box-shadow:0 40px 80px -40px rgba(20,17,20,.5)}.vc-f .port b{font-size:clamp(36px,3.6vw,52px);max-width:50%}
.vc-f .ch-clase{position:absolute;left:16px;right:16px;bottom:-22px;border-radius:16px;background:#fff;color:var(--fg)}
@media (min-width:980px){.vc-f .ch-clase{left:auto;right:-14px;max-width:320px}}
.ch-clase .pl{background:#141114}.ch-clase small{letter-spacing:0;text-transform:none;font-size:12.5px;font-weight:600;color:var(--fg3)}
/* resto de la página de un curso, en la tipografía de Vorka */
.cita-e{background:#fff}.cita-e blockquote{font-family:inherit;font-style:normal;font-weight:700;letter-spacing:-.035em;font-size:clamp(26px,3.2vw,40px);line-height:1.2;max-width:860px}
.cita-e p{letter-spacing:0;text-transform:none;font-size:14.5px;font-weight:550}
.cargo-e{letter-spacing:0;text-transform:none;font-size:15.5px;color:var(--fg2);margin-top:10px}
.bio-e{font-size:17.5px}
.hechos dt{font-family:inherit;font-style:normal;font-weight:800;letter-spacing:-.045em;font-size:34px;color:var(--fg)}
.ana-b>img{border-radius:24px}
.tres b{font-weight:700;letter-spacing:-.02em;font-size:19px}
.ue .k{font-family:inherit;font-style:normal;font-weight:700;font-size:15px;color:var(--acc)}
.ue .ut b{font-weight:650;letter-spacing:-.015em}
.ue .t{letter-spacing:0;text-transform:none;font-size:13px;font-weight:550}
.mas-e>summary{letter-spacing:0;text-transform:none;font-size:15px;font-weight:650}
.nv-e{border-radius:24px;overflow:hidden;background:#fff}
.nv-e .dest{background:#141114;color:#fff;--fg2:#C9C2CC;--fg3:#9A93A0}
.nv-e .nom{letter-spacing:0;text-transform:none;font-size:15px;font-weight:700;color:var(--acc)}.nv-e .dest .nom{color:#E7CF9F}
.nv-e .pr{font-weight:800;letter-spacing:-.05em}.nv-e .pr small{letter-spacing:0}
.nv-e .sub b{color:var(--acc);font-weight:650}.nv-e .dest .sub b{color:#E7CF9F}
.nv-e .dest .br{background:#fff;color:#141114;border-color:#fff}.nv-e .dest .br2{background:transparent;color:#fff;border-color:#fff}
.incl{letter-spacing:0;text-transform:none;font-size:14px;font-weight:550}
.faq-e summary{font-weight:600;font-size:17px;letter-spacing:-.01em}.faq-e details p a{color:inherit}
.fin-e{background:#fff}
.fija-e{background:#141114;color:#fff;border-radius:20px 20px 0 0}.fija-e .br{background:#fff;color:#141114;border-color:#fff}
.otro a{font-weight:600}
.tuyos{background:#141114;color:#fff}
/* pie */
.pie-w .marca-w{font-size:16px}
@media (max-width:520px){.marca-w .sep{display:none}.acc-w .w-btn{padding:0 14px;font-size:14px}.cab-w>.w{gap:10px}}
.vk-bus{max-width:100%}
`;

const SCRIPT = `(function(){
if('serviceWorker' in navigator)addEventListener('load',function(){navigator.serviceWorker.register(${JSON.stringify(`${APP}/sw.js`)},{scope:${JSON.stringify(`${APP}/`)}}).catch(function(){});});
document.addEventListener('submit',function(e){var b=e.target.querySelector('button[type=submit]');if(b&&!e.defaultPrevented){setTimeout(function(){b.disabled=true;},0);}});
var bib=document.querySelector('[data-bib]');if(bib){var qi=document.getElementById('bq'),cat='todos',cs=[].slice.call(bib.querySelectorAll('[data-t]')),vac=document.getElementById('bvacio'),cn=document.getElementById('bcuenta');
function fil(){var t=(qi.value||'').toLowerCase().normalize('NFD').replace(/[\\u0300-\\u036f]/g,'').trim(),n=0;cs.forEach(function(x){var ok=(!t||x.dataset.t.indexOf(t)>=0)&&(cat==='todos'||x.dataset.c.split(' ').indexOf(cat)>=0);x.hidden=!ok;if(ok)n++;});if(vac)vac.hidden=n>0;if(cn)cn.textContent=n===1?'1 curso':n+' cursos';}
function ir(){var d=document.getElementById('biblioteca');if(d)d.scrollIntoView({behavior:'smooth',block:'start'});}
qi.addEventListener('input',fil);qi.form.addEventListener('submit',function(e){e.preventDefault();fil();ir();});
document.querySelectorAll('[data-q]').forEach(function(b){b.addEventListener('click',function(){qi.value=b.dataset.q;fil();ir();});});
document.querySelectorAll('[data-cat]').forEach(function(b){b.addEventListener('click',function(){cat=b.dataset.cat;document.querySelectorAll('[data-cat]').forEach(function(o){o.setAttribute('aria-pressed',o===b);});fil();});});
var sp=new URLSearchParams(location.search),q0=sp.get('q'),c0=sp.get('cat');if(c0){var bc=document.querySelector('[data-cat="'+c0.replace(/[^a-z0-9-]/g,'')+'"]');if(bc)bc.click();}if(q0){qi.value=q0;fil();}}
var c=document.getElementById('codigo');if(c){c.addEventListener('input',function(){c.value=c.value.replace(/\\D/g,'').slice(0,6);if(c.value.length===6)c.form.requestSubmit();});}
var v=document.querySelector('.vista');if(v){v.querySelectorAll('select,input[type=checkbox]').forEach(function(x){x.addEventListener('change',function(){v.submit();});});
var q=location.search;if(q)document.querySelectorAll('a[href^="${BASE}/"]').forEach(function(a){if(a.href.indexOf('?')<0&&a.href.indexOf('/salir')<0)a.href+=q;});}
var ins=null;addEventListener('beforeinstallprompt',function(e){e.preventDefault();ins=e;document.querySelectorAll('[data-instalar]').forEach(function(b){b.hidden=false;});});
document.addEventListener('click',function(e){var b=e.target.closest('[data-instalar]');if(b&&ins){ins.prompt();ins=null;b.hidden=true;}});
})();`;

const TABS = [['inicio', 'Inicio', `${APP}/`], ['cursos', 'Cursos', `${APP}/cursos/`], ['cuenta', 'Perfil', `${APP}/perfil/`]];

// Barra para revisar cada caso sin cuentas ni pagos. Solo existe con CURSOS_VISTA=1 (entorno de pruebas o wrangler dev).
export function barraVista(v) {
  if (!v) return '';
  const op = [['', 'Mi sesión real'], ['visita', 'Visita sin cuenta'], ['cuenta', 'Cuenta gratis'], ['esencial', 'Esencial'], ['profesional', 'Profesional'], ['certificacion', 'Certificación']];
  return `<form class="vista" method="get" aria-label="Vista previa (solo pruebas)">
  <b>Vista previa</b>
  <label class="sr" for="v-v">Caso</label><select id="v-v" name="vista">${op.map(([k, t]) => `<option value="${k}"${k === (v.vista || '') ? ' selected' : ''}>${t}</option>`).join('')}</select>
  <label for="v-d">Día</label><input id="v-d" name="dia" type="number" min="0" max="400" value="${v.dia}">
  <label title="Simula que ya se grabaron todas las unidades, para revisar el goteo de 15 días"><input type="checkbox" name="todo" value="1"${v.todo ? ' checked' : ''}>Todo grabado</label>
  <button type="submit">Ver</button>
</form>`;
}

// tab: 'inicio' | 'cursos' | 'cuenta' | '' (sin pestañas: entrar)
export function documento({ titulo, tab = 'inicio', cuerpo, sesion = null, vista = null, ancho = false, descripcion = '', status = 200, headers = {} }) {
  const n = nonce();
  const marca = `<a class="marca" href="${APP}/"><img src="${ICONO}/icono-192.png" alt="" width="34" height="34"><span><b>Vorka Learn</b><small>Cursos en video</small></span></a>`;
  const tabs = TABS.map(([k, t, href]) => k === 'cuenta' && !sesion ? [k, 'Entrar', `${APP}/entrar/`] : [k, t, href]);
  const html = `<!doctype html>
<html lang="es-MX">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(titulo)} · Vorka Learn</title>
${descripcion ? `<meta name="description" content="${esc(descripcion)}">` : ''}
<meta name="robots" content="noindex, nofollow">
<meta name="theme-color" content="#FBFAF8" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#0E0B10" media="(prefers-color-scheme: dark)">
<meta name="color-scheme" content="light dark">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="Vorka Learn">
<link rel="manifest" href="${APP}/manifest.webmanifest">
<link rel="icon" href="${ICONO}/icono-192.png" type="image/png">
<link rel="apple-touch-icon" href="${ICONO}/icono-180.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&family=Jost:wght@400;500&family=Cormorant+Garamond:ital,wght@1,500;1,600&display=swap" rel="stylesheet">
<style>${CSS}</style>
</head>
<body${vista ? ' class="con-vista"' : ''}>
${barraVista(vista)}
<div class="shell${tab ? "" : " sin-tabs"}">
${tab ? `<nav class="tabs" aria-label="Secciones">
  <div class="lado-marca">${marca}</div>
  ${tabs.map(([k, t, href]) => `<a class="tab" href="${href}"${k === tab ? ' aria-current="page"' : ''}>${I[k]}<span>${t}</span></a>`).join('')}
  <div class="lado-pie"><b>Primera clase gratis</b>Sin tarjeta: solo tu correo.</div>
</nav>` : ''}
<div>
<header class="cab">${marca}${tab && !sesion ? `<a class="cab-btn" href="${APP}/entrar/">Entrar</a>` : ''}</header>
<main class="main${ancho ? ' ancho' : ''}" id="contenido">
${cuerpo}
</main>
</div>
</div>
<div class="toast" id="toast" role="status" aria-live="polite"></div>
<script nonce="${n}">${SCRIPT}</script>
</body>
</html>`;
  return new Response(html, { status, headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store', ...seguridad(n), ...headers } });
}

// La landing pública de un curso o del catálogo: se indexa, sin pestañas, con un botón a la app arriba.
export function landing({ titulo, cuerpo, descripcion = '', canonico = '', imagen = '', sesion = null, fija = '', status = 200, vista = null, web = false }) {
  const n = nonce();
  const html = `<!doctype html>
<html lang="es-MX">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(titulo)}</title>
${descripcion ? `<meta name="description" content="${esc(descripcion)}">` : ''}
${vista ? '<meta name="robots" content="noindex, nofollow">' : ''}
${canonico ? `<link rel="canonical" href="https://vorka.mx${canonico}">` : ''}
<meta property="og:type" content="website">
<meta property="og:title" content="${esc(titulo)}">
${descripcion ? `<meta property="og:description" content="${esc(descripcion)}">` : ''}
${canonico ? `<meta property="og:url" content="https://vorka.mx${canonico}">` : ''}
<meta property="og:image" content="https://vorka.mx${imagen || '/anaoleynick/img/og-ana-laura.jpg'}">
<meta name="theme-color" content="#FBFAF8" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#0E0B10" media="(prefers-color-scheme: dark)">
<meta name="color-scheme" content="light dark">
<link rel="icon" href="${ICONO}/icono-192.png" type="image/png">
<link rel="apple-touch-icon" href="${ICONO}/icono-180.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&family=Jost:wght@400;500&family=Cormorant+Garamond:ital,wght@1,500;1,600&display=swap" rel="stylesheet">
<style>${CSS}</style>
</head>
<body class="lnd${vista ? ' con-vista' : ''}">
${barraVista(vista)}
${cabWeb(sesion)}
<main class="${web ? 'web' : 'main'}" id="contenido">
${cuerpo}
</main>
${fija}
${pieWeb()}
<script nonce="${n}">${SCRIPT}</script>
</body>
</html>`;
  return new Response(html, { status, headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store', ...seguridad(n) } });
}

// Encabezado y pie de las páginas públicas (biblioteca y landing de cada curso): un sitio web, no la app.
const NAV_WEB = [['Explorar', `${BASE}/#cursos`], ['Quién enseña', `${BASE}/#instructores`], ['Enseña en Vorka', `${BASE}/#ensena`], ['Guías gratis', '/learn/']];
function cabWeb(sesion) {
  const acc = sesion ? `<a class="w-btn" href="${APP}/">Mis cursos</a>` : `<a class="w-ln" href="${APP}/entrar/">Entrar</a><a class="w-btn" href="${APP}/entrar/">Empieza gratis</a>`;
  return `<header class="cab-w"><div class="w">
  <a class="marca-w" href="${BASE}/" aria-label="Vorka Learn · Cursos">${LOGO}<span>Vorka <b>Learn</b></span><span class="sep">Cursos</span></a>
  <nav class="nav-w" aria-label="Principal">${NAV_WEB.map(([t, h]) => `<a href="${h}">${t}</a>`).join('')}</nav>
  <div class="acc-w">${acc}</div>
  <details class="menu-w"><summary aria-label="Menú"><span></span><span></span></summary><nav aria-label="Menú">${NAV_WEB.map(([t, h]) => `<a href="${h}">${t}</a>`).join('')}${sesion ? `<a href="${APP}/perfil/">Mi perfil</a>` : `<a href="${APP}/entrar/">Entrar</a>`}</nav></details>
</div></header>`;
}
function pieWeb() {
  const col = (t, ls) => `<div><h2>${t}</h2><ul>${ls.map(([x, h]) => `<li><a href="${h}">${x}</a></li>`).join('')}</ul></div>`;
  return `<footer class="pie-w"><div class="w pie-w-g">
  <div class="pie-w-m"><a class="marca-w" href="${BASE}/" aria-label="Vorka Learn · Cursos">${LOGO}<span>Vorka <b>Learn</b></span><span class="sep">Cursos</span></a>
    <p>Cursos en video que Vorka México produce con profesionales. La clase 1 de cada curso es gratis.</p><p>Dudas: <a href="https://wa.me/528117804869">WhatsApp</a></p></div>
  ${col('Cursos', listaCursos().map(c => [c.titulo, `${BASE}/${c.slug}/`]))}
  ${col('Tu cuenta', [['Entrar', `${APP}/entrar/`], ['Mis cursos', `${APP}/`], ['Perfil', `${APP}/perfil/`]])}
  ${col('Vorka', [['Vorka Learn', '/learn/'], ['vorka.mx', '/'], ['Términos', '/legal/terminos/'], ['Privacidad', '/privacidad/'], ['Enseña en Vorka', WA_ENSENA]])}
  </div><div class="w pie-w-b"><span>© ${new Date().getFullYear()} Vorka México</span><span>Pagos con Stripe: tarjeta, OXXO o a meses</span></div></footer>`;
}

export function manifiesto() {
  return {
    id: `${APP}/`,
    name: 'Vorka Learn · Cursos',
    short_name: 'Vorka Learn',
    description: 'Cursos en video con certificado verificable. La primera clase es gratis.',
    lang: 'es-MX',
    start_url: `${APP}/?app=1`,
    scope: `${APP}/`,
    display: 'standalone',
    background_color: '#0E0B10',
    theme_color: '#0E0B10',
    icons: [
      { src: `${ICONO}/icono-192.png`, sizes: '192x192', type: 'image/png', purpose: 'any maskable' },
      { src: `${ICONO}/icono-512.png`, sizes: '512x512', type: 'image/png', purpose: 'any maskable' },
    ],
  };
}

// Sin caché de páginas (el acceso cambia con la sesión): solo una pantalla sin conexión.
export function serviceWorker() {
  const offline = `<!doctype html><html lang="es-MX"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Sin conexión</title><body style="margin:0;min-height:100vh;display:grid;place-items:center;font-family:system-ui;background:#0E0B10;color:#F3EFF5;text-align:center;padding:24px"><div><p style="font-size:22px;font-weight:800;margin:0 0 6px">Sin conexión</p><p style="opacity:.7;margin:0">Revisa tu internet y vuelve a intentar.</p></div></body></html>`;
  return `const OFFLINE = ${JSON.stringify(offline)};
self.addEventListener('install', e => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  if (e.request.mode !== 'navigate') return;
  e.respondWith(fetch(e.request).catch(() => new Response(OFFLINE, { headers: { 'content-type': 'text/html; charset=utf-8' } })));
});`;
}
