// Club Negocio Lleno · la app (no una página web): documento propio con barra de pestañas abajo en el celular y menú lateral
// en la computadora, tema claro/oscuro según el sistema, instalable (manifiesto + service worker con avisos) y un solo script
// con nonce. Sin frameworks: HTML del servidor; el script solo mejora (copiar, foto de prueba, +/−, avisos, instalar).
import { nonce, seguridad, esc } from '../paginas.js';

export const BASE = '/learn/club';
const ICONO = '/assets/learn/club/app';

// Íconos de trazo (24×24, currentColor)
const ic = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
export const I = {
  hoy: ic('<rect x="4" y="3.5" width="16" height="17" rx="3"/><path d="m8 9 1.6 1.6L12.5 7.7"/><path d="M14.5 9.5H17"/><path d="m8 15 1.6 1.6 2.9-2.9"/><path d="M14.5 15.5H17"/>'),
  ruta: ic('<circle cx="6" cy="18" r="2.2"/><circle cx="18" cy="6" r="2.2"/><path d="M8.2 18H15a3 3 0 0 0 0-6H9a3 3 0 0 1 0-6h6.8"/>'),
  numeros: ic('<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>'),
  tabla: ic('<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0V4Z"/><path d="M17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3"/>'),
  perfil: ic('<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>'),
  revisar: ic('<path d="M12 3 4 6v6c0 4.5 3.4 8.3 8 9 4.6-.7 8-4.5 8-9V6l-8-3Z"/><path d="m8.5 12 2.5 2.5 4.5-5"/>'),
  atras: ic('<path d="m15 18-6-6 6-6"/>'),
  flecha: ic('<path d="M5 12h14M13 6l6 6-6 6"/>'),
  check: ic('<path d="m5 12.5 4.5 4.5L19 7.5"/>'),
  candado: ic('<rect x="5" y="11" width="14" height="10" rx="2.5"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>'),
  camara: ic('<path d="M4 8h3l2-3h6l2 3h3v12H4Z"/><circle cx="12" cy="13.5" r="3.5"/>'),
  campana: ic('<path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15Z"/><path d="M10 20.5a2.2 2.2 0 0 0 4 0"/>'),
  copiar: ic('<rect x="8" y="8" width="12" height="12" rx="2.5"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>'),
  chat: ic('<path d="M4 19.5 5.3 16A8 8 0 1 1 8 18.7Z"/>'),
  fuego: ic('<path d="M12 21c3.9 0 7-2.8 7-6.6 0-3.3-2.2-5.5-3.6-7.4-.4 2-1.4 3.2-2.6 3.8C12.9 7.6 11.6 5 9 3c.3 3.4-1.6 5.3-3 7.2A7.2 7.2 0 0 0 5 14.4C5 18.2 8.1 21 12 21Z"/>'),
  estrella: ic('<path d="m12 3 2.7 5.6 6.1.8-4.5 4.2 1.1 6-5.4-3-5.4 3 1.1-6-4.5-4.2 6.1-.8Z"/>'),
  regalo: ic('<rect x="3" y="8" width="18" height="5" rx="1.5"/><path d="M5 13v8h14v-8M12 8v13M12 8S10.5 3.5 8 4.2C5.8 4.8 7 8 12 8Zm0 0s1.5-4.5 4-3.8C18.2 4.8 17 8 12 8Z"/>'),
  ojo: ic('<path d="M2.5 12S6 5 12 5s9.5 7 9.5 7-3.5 7-9.5 7S2.5 12 2.5 12Z"/><circle cx="12" cy="12" r="3"/>'),
  ia: ic('<path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M5.6 18.4l2.1-2.1M16.3 7.7l2.1-2.1"/><circle cx="12" cy="12" r="3.2"/>'),
  plantilla: ic('<path d="M6 3h9l4 4v14H6Z"/><path d="M14 3v5h5M9 13h7M9 17h5"/>'),
  libro: ic('<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21.5Z"/><path d="M4 19V5.5"/>'),
  instalar: ic('<rect x="6" y="2.5" width="12" height="19" rx="3"/><path d="M12 7v7M9 11.5l3 3 3-3"/>'),
  salir: ic('<path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3M10 16l-4-4 4-4M6 12h10"/>'),
  tarjeta: ic('<rect x="3" y="5.5" width="18" height="13" rx="2.5"/><path d="M3 10h18M7 15h3"/>'),
  alerta: ic('<path d="M12 3.5 2.5 20h19Z"/><path d="M12 10v4.5M12 17.5v.01"/>'),
  guia: ic('<circle cx="12" cy="12" r="9"/><path d="M9.5 9.3a2.6 2.6 0 0 1 5 .9c0 1.7-2.5 2.3-2.5 3.8M12 17.3v.01"/>'),
  reloj: ic('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'),
  mas: ic('<path d="M12 5v14M5 12h14"/>'),
  menos: ic('<path d="M5 12h14"/>'),
};

const TABS = [['hoy', 'Pendientes'], ['ruta', 'Tu ruta'], ['numeros', 'Números'], ['tabla', 'Tabla'], ['perfil', 'Perfil']];

const CSS = `
:root{--bg:#F6F3EF;--card:#fff;--s2:#F1ECE6;--s3:#E9E2DA;--fg:#16121A;--fg2:#5F5965;--fg3:#948D99;--line:#E9E2DA;--line2:#DCD3C9;
--mo:#6B2A85;--mo2:#8E3FB0;--mo-s:#F3EAF7;--mo-t:#6B2A85;--ok:#1C8556;--ok-s:#E2F2E9;--warn:#B5600F;--warn-s:#FBEEDC;--mal:#C0392B;--mal-s:#FBE7E4;
--tabs:rgba(255,255,255,.86);--sombra:0 1px 2px rgba(22,18,26,.04),0 14px 34px -20px rgba(22,18,26,.28);--r:22px;--ease:cubic-bezier(.2,.8,.2,1);
--font:Inter,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;color-scheme:light}
@media (prefers-color-scheme:dark){:root{--bg:#0E0B10;--card:#17131A;--s2:#201B24;--s3:#29232E;--fg:#F3EFF5;--fg2:#B3ABB9;--fg3:#7F7786;--line:#27212C;--line2:#342C3A;
--mo:#7E3A9C;--mo2:#B57FD2;--mo-s:#271B30;--mo-t:#D3AAEA;--ok:#3DC488;--ok-s:#132A1F;--warn:#F2A653;--warn-s:#2C1F10;--mal:#F07062;--mal-s:#311816;
--tabs:rgba(23,19,26,.86);--sombra:0 1px 0 rgba(255,255,255,.03) inset,0 18px 40px -24px rgba(0,0,0,.9);color-scheme:dark}}
*,*::before,*::after{box-sizing:border-box}
html{-webkit-text-size-adjust:100%;background:var(--bg)}
body{margin:0;min-height:100vh;background:var(--bg);color:var(--fg);font-family:var(--font);font-size:16px;line-height:1.5;-webkit-font-smoothing:antialiased}
h1,h2,h3,p,ul,ol,figure{margin:0}ul,ol{padding:0;list-style:none}a{color:inherit}img,svg{display:block;max-width:100%}button,input,textarea,select{font:inherit;color:inherit}
[hidden]{display:none!important}
:focus-visible{outline:2.5px solid var(--mo2);outline-offset:3px;border-radius:10px}
svg{flex:none}
/* armazón */
.shell{min-height:100vh}
.cab{position:sticky;top:0;z-index:30;display:flex;align-items:center;justify-content:space-between;gap:12px;padding:calc(10px + env(safe-area-inset-top)) 18px 10px;background:color-mix(in srgb,var(--bg) 86%,transparent);-webkit-backdrop-filter:saturate(1.5) blur(18px);backdrop-filter:saturate(1.5) blur(18px);border-bottom:1px solid var(--line)}
.marca{display:flex;align-items:center;gap:10px;text-decoration:none;min-width:0}
.marca img{width:34px;height:34px;border-radius:10px;box-shadow:0 6px 14px -8px rgba(228,87,46,.8)}
.marca b{display:block;font-size:15px;font-weight:750;letter-spacing:-.02em;line-height:1.15}.marca small{display:block;font-size:12px;color:var(--fg3);font-weight:550}
.cab-av{width:38px;height:38px;border-radius:50%;display:grid;place-items:center;background:var(--mo-s);color:var(--mo-t);font-weight:750;font-size:15px;text-decoration:none;border:1px solid var(--line2)}
.main{max-width:720px;margin:0 auto;padding:18px 18px calc(118px + env(safe-area-inset-bottom))}
.tabs{position:fixed;z-index:40;left:50%;transform:translateX(-50%);bottom:calc(12px + env(safe-area-inset-bottom));width:calc(100% - 24px);max-width:520px;display:grid;grid-template-columns:repeat(var(--n,5),1fr);padding:7px 6px;border-radius:24px;background:var(--tabs);-webkit-backdrop-filter:saturate(1.6) blur(22px);backdrop-filter:saturate(1.6) blur(22px);border:1px solid var(--line2);box-shadow:0 20px 50px -24px rgba(22,18,26,.55)}
.tab{position:relative;display:grid;justify-items:center;gap:2px;padding:7px 0 5px;border-radius:17px;color:var(--fg3);font-size:11px;font-weight:650;text-decoration:none;-webkit-tap-highlight-color:transparent;transition:color .2s,background .2s}
.tab svg{width:23px;height:23px;transition:transform .25s var(--ease)}
.tab[aria-current="page"]{color:var(--mo-t);background:var(--mo-s)}.tab[aria-current="page"] svg{transform:translateY(-1px)}
.lado-marca,.lado-pie{display:none}
@media (min-width:1000px){
  .shell{display:grid;grid-template-columns:264px minmax(0,1fr)}.shell.sin-tabs{display:block}
  .cab{display:none}
  .tabs{position:sticky;top:0;transform:none;left:auto;bottom:auto;width:auto;max-width:none;height:100vh;display:flex;flex-direction:column;gap:4px;padding:22px 16px;border-radius:0;border:0;border-right:1px solid var(--line);background:var(--card);box-shadow:none;-webkit-backdrop-filter:none;backdrop-filter:none}
  .lado-marca{display:flex;margin:0 6px 22px}
  .tab{display:flex;align-items:center;gap:12px;padding:11px 14px;font-size:15px;font-weight:600;color:var(--fg2);border-radius:14px}
  .tab:hover{background:var(--s2);color:var(--fg)}
  .lado-pie{display:block;margin-top:auto;padding:14px;border-radius:16px;background:var(--s2);font-size:13px;color:var(--fg2)}
  .lado-pie a{color:var(--mo-t);font-weight:650}
  .main{max-width:1080px;padding:34px 40px 60px}
}
/* tipografía y bloques */
.pag-t{font-size:clamp(28px,4vw,36px);font-weight:300;letter-spacing:-.04em;line-height:1.08}.pag-t b{font-weight:800}
.pag-s{color:var(--fg2);margin-top:6px;font-size:15.5px;max-width:640px}
.sec-t{display:flex;justify-content:space-between;align-items:baseline;gap:12px;margin:30px 2px 12px}
.sec-t h2{font-size:18px;font-weight:750;letter-spacing:-.02em}.sec-t a{font-size:14px;font-weight:650;color:var(--mo-t);text-decoration:none;white-space:nowrap}
.card{background:var(--card);border:1px solid var(--line);border-radius:var(--r);padding:20px;box-shadow:var(--sombra)}
.card+.card{margin-top:12px}
.card-t{display:flex;align-items:center;gap:10px;font-size:16.5px;font-weight:750;letter-spacing:-.015em}
.card-t .ico{width:36px;height:36px;border-radius:12px;display:grid;place-items:center;background:var(--mo-s);color:var(--mo-t)}.card-t .ico svg{width:19px;height:19px}
.nota{font-size:13.5px;color:var(--fg2);line-height:1.5}
.gris{color:var(--fg2)}
.g2{display:grid;gap:12px}@media (min-width:1000px){.g2{grid-template-columns:minmax(0,1.25fr) minmax(0,1fr);gap:20px;align-items:start}.g2>.col{display:grid;gap:12px}}
.entra>*{animation:entra .5s var(--ease) both;animation-delay:calc(var(--i,0)*60ms)}
@keyframes entra{from{opacity:0;transform:translateY(8px)}}
@media (prefers-reduced-motion:reduce){.entra>*{animation:none}}
/* botones */
.btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:52px;padding:0 24px;border-radius:999px;border:0;background:var(--mo);color:#fff;font-weight:700;font-size:16px;text-decoration:none;cursor:pointer;transition:transform .15s,background .2s,opacity .2s;box-shadow:0 12px 26px -14px rgba(107,42,133,.9)}
.btn:hover{background:#5A2271}.btn:active{transform:scale(.98)}.btn svg{width:19px;height:19px}
.btn[disabled],.btn.ocupado{opacity:.6;pointer-events:none}
.btn.ancho{width:100%}
.btn2{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:46px;padding:0 18px;border-radius:999px;border:1.5px solid var(--line2);background:var(--card);color:var(--fg);font-weight:650;font-size:15px;text-decoration:none;cursor:pointer;transition:border-color .2s,background .2s}
.btn2:hover{border-color:var(--fg3)}.btn2 svg{width:18px;height:18px}
.btn-ok{background:var(--ok);box-shadow:0 12px 26px -14px rgba(28,133,86,.9)}.btn-ok:hover{background:#176E47}
.liga{color:var(--mo-t);font-weight:650;text-decoration:none;display:inline-flex;align-items:center;gap:6px}.liga svg{width:17px;height:17px}
/* hero de Hoy */
.hero{position:relative;overflow:hidden;border-radius:28px;padding:22px;color:#fff;background:radial-gradient(110% 90% at 100% 0%,rgba(228,87,46,.45),transparent 55%),radial-gradient(90% 90% at 0% 100%,rgba(181,127,210,.35),transparent 60%),linear-gradient(150deg,#4A1A60 0%,#2D1238 55%,#1D0C25 100%);box-shadow:0 28px 60px -30px rgba(107,42,133,.85)}
.hero-g{display:grid;grid-template-columns:auto 1fr;gap:18px;align-items:center}
.anillo{position:relative;width:118px;height:118px}.anillo svg{width:118px;height:118px;transform:rotate(-90deg)}
.anillo circle{fill:none;stroke-width:11}.anillo .fondo{stroke:rgba(255,255,255,.14)}.anillo .lleno{stroke:url(#gClub);stroke-linecap:round;transition:stroke-dashoffset 1s var(--ease)}
.anillo div{position:absolute;inset:0;display:grid;place-content:center;text-align:center}.anillo b{font-size:28px;font-weight:800;letter-spacing:-.04em;line-height:1}.anillo span{font-size:11.5px;opacity:.75;margin-top:2px}
.hero-n small{display:block;font-size:13px;opacity:.72}.hero-n b{display:block;font-size:26px;font-weight:800;letter-spacing:-.03em;line-height:1.1;margin-top:2px}
.hero-n p{font-size:14px;opacity:.82;margin-top:6px}
.hero-pie{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:18px}
.hero-pie div{background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.12);border-radius:16px;padding:10px 12px}
.hero-pie b{display:block;font-size:19px;font-weight:800;letter-spacing:-.02em}.hero-pie span{font-size:12px;opacity:.75}
/* semanas de la racha */
.semanas{display:flex;gap:6px;margin-top:12px}
.semanas i{flex:1;height:30px;border-radius:9px;background:var(--s2);border:1px solid var(--line);display:grid;place-items:center;color:transparent}
.semanas i.si{background:linear-gradient(160deg,#F08A4B,#E4572E);border-color:transparent;color:#fff}.semanas i.si svg{width:15px;height:15px}
.semanas i.hoy{outline:2px dashed var(--fg3);outline-offset:2px}
.semanas-l{display:flex;justify-content:space-between;font-size:11.5px;color:var(--fg3);margin-top:6px}
/* misión de la semana */
.mision{position:relative;overflow:hidden;border-radius:var(--r);padding:20px;background:var(--card);border:1px solid var(--line);box-shadow:var(--sombra)}
.mision::before{content:"";position:absolute;inset:0 0 auto;height:5px;background:linear-gradient(90deg,var(--mo),#E4572E)}
.chip{display:inline-flex;align-items:center;gap:6px;padding:5px 11px;border-radius:999px;font-size:12.5px;font-weight:700;background:var(--mo-s);color:var(--mo-t);white-space:nowrap}
.chip svg{width:14px;height:14px}.chip.ok{background:var(--ok-s);color:var(--ok)}.chip.warn{background:var(--warn-s);color:var(--warn)}.chip.gris{background:var(--s2);color:var(--fg2)}.chip.mal{background:var(--mal-s);color:var(--mal)}
.mision h3{font-size:22px;font-weight:780;letter-spacing:-.03em;line-height:1.15;margin:12px 0 6px}
.mision p{color:var(--fg2);font-size:15px}
/* flujo de una misión */
.flujo{display:grid;grid-template-columns:repeat(4,1fr);gap:4px;margin:18px 0 16px;counter-reset:f}
.flujo li{position:relative;display:grid;justify-items:center;text-align:center;gap:6px;font-size:12px;font-weight:600;color:var(--fg3);line-height:1.25}
.flujo li::before{content:"";position:absolute;top:17px;left:calc(-50% + 20px);right:calc(50% + 20px);height:2.5px;border-radius:2px;background:var(--line2)}
.flujo li:first-child::before{display:none}
.flujo i{position:relative;z-index:1;width:36px;height:36px;border-radius:50%;display:grid;place-items:center;background:var(--s2);border:2px solid var(--line2);color:var(--fg3)}
.flujo i svg{width:17px;height:17px}
.flujo .hecho{color:var(--fg2)}.flujo .hecho i{background:var(--ok);border-color:var(--ok);color:#fff}.flujo .hecho::before{background:var(--ok)}
.flujo .ahora{color:var(--fg)}.flujo .ahora i{background:var(--mo);border-color:var(--mo);color:#fff;box-shadow:0 0 0 5px var(--mo-s)}.flujo .ahora::before{background:linear-gradient(90deg,var(--ok),var(--mo))}
/* configurar (avisos, instalar) */
.config{display:flex;gap:14px;align-items:center;padding:16px;border-radius:18px;background:var(--mo-s);border:1px solid color-mix(in srgb,var(--mo2) 25%,transparent)}
.config+.config{margin-top:10px}
/* pendientes de la semana */
.pend{display:grid;gap:10px;margin-top:14px}
.pend-i{display:flex;gap:14px;align-items:center;padding:16px;border-radius:18px;background:var(--card);border:1.5px solid var(--line);text-decoration:none;color:inherit}
.pend-i .marca{width:30px;height:30px;border-radius:50%;border:2px solid var(--line2);display:grid;place-items:center;flex:none;color:#fff}
.pend-i .marca svg{width:17px;height:17px}
.pend-i.listo .marca{background:var(--ok,#1F7A4A);border-color:transparent}
.pend-i.listo b{text-decoration:line-through;text-decoration-color:color-mix(in srgb,currentColor 40%,transparent);color:var(--fg2,inherit);opacity:.75}
.pend-i div{flex:1;min-width:0}.pend-i b{display:block;font-weight:800;font-size:16px}.pend-i span.d{display:block;font-size:14px;line-height:1.45;opacity:.78;margin-top:2px}
.pend-i .pts{display:inline-block;margin-top:8px;padding:3px 10px;border-radius:99px;background:var(--mo-s);font-weight:800;font-size:13px;color:var(--mo-t)}
.pend-i .ir{color:var(--fg3);flex:none}.pend-i .ir svg{width:18px;height:18px}.pend-i.listo .ir{display:none}
@media (max-width:600px){.pend-i{padding:14px 12px;gap:12px}}
.pend-i:not(.listo){border-color:color-mix(in srgb,var(--mo2) 35%,var(--line))}
.pend-barra{height:8px;border-radius:9px;background:var(--line2);overflow:hidden;margin-top:10px}.pend-barra i{display:block;height:100%;background:var(--mo2);border-radius:9px}
.config .ico{width:42px;height:42px;border-radius:14px;display:grid;place-items:center;background:var(--card);color:var(--mo-t);flex:none}.config .ico svg{width:21px;height:21px}
.config div{flex:1;min-width:0}.config b{display:block;font-size:15px;letter-spacing:-.01em}.config span{display:block;font-size:13.5px;color:var(--fg2)}
.config .btn2{min-height:40px;padding:0 16px;font-size:14px;flex:none}
/* mini gráfica */
.spark{width:100%;height:64px;margin-top:10px}
.spark path.l{fill:none;stroke:var(--mo2);stroke-width:2.5;stroke-linecap:round;stroke-linejoin:round}.spark path.a{fill:url(#gSpark);opacity:.9}.spark circle{fill:var(--mo2);stroke:var(--card);stroke-width:2.5}
.kpis{display:grid;grid-template-columns:repeat(2,1fr);gap:10px;margin-top:14px}
.kpi{padding:12px 14px;border-radius:16px;background:var(--s2)}.kpi b{display:block;font-size:24px;font-weight:800;letter-spacing:-.03em}.kpi span{font-size:12.5px;color:var(--fg2)}
.kpi em{display:block;font-style:normal;font-size:12px;font-weight:700;margin-top:2px}.kpi em.sube{color:var(--ok)}.kpi em.baja{color:var(--warn)}
/* podio y tabla */
.podio{display:grid;grid-template-columns:1fr 1.15fr 1fr;gap:8px;align-items:end;margin-top:8px}
.podio div{display:grid;justify-items:center;text-align:center;gap:6px;min-width:0}
.podio .av{width:52px;height:52px;border-radius:50%;display:grid;place-items:center;font-weight:800;font-size:18px;background:var(--s2);border:2.5px solid var(--line2)}
.podio .p1 .av{width:64px;height:64px;font-size:22px;background:linear-gradient(150deg,#F6C36B,#E39A2D);border-color:#F6C36B;color:#4A2A00}
.podio .p2 .av{background:linear-gradient(150deg,#E6E3EA,#B9B3C0);border-color:#D9D4DF;color:#2B2730}
.podio .p3 .av{background:linear-gradient(150deg,#E9B48C,#B97546);border-color:#E3A67A;color:#3A1D07}
.podio b{font-size:14px;font-weight:700;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.podio small{font-size:12px;color:var(--fg2);max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.podio .base{width:100%;border-radius:14px 14px 6px 6px;background:var(--s2);display:grid;place-items:center;font-weight:800;color:var(--fg2);font-size:15px}
.podio .p1 .base{height:74px;background:var(--mo-s);color:var(--mo-t)}.podio .p2 .base{height:54px}.podio .p3 .base{height:42px}
.lista{display:grid}.lista li{display:grid;grid-template-columns:32px 40px minmax(0,1fr) auto;gap:10px;align-items:center;padding:11px 2px;border-bottom:1px solid var(--line)}
.lista li:last-child{border-bottom:0}.lista .pos{font-weight:750;color:var(--fg3);text-align:center}
.lista .av{width:40px;height:40px;border-radius:50%;display:grid;place-items:center;background:var(--s2);font-weight:750}
.lista b{display:block;font-size:15px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.lista small{display:block;color:var(--fg2);font-size:13px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.lista strong{font-size:16px;font-variant-numeric:tabular-nums}
.lista li.yo{background:var(--mo-s);border-radius:14px;padding-left:8px;padding-right:10px;border-bottom-color:transparent}.lista li.yo b{color:var(--mo-t)}
.seg{display:inline-grid;grid-auto-flow:column;gap:4px;padding:4px;border-radius:999px;background:var(--s2);border:1px solid var(--line)}
.seg a{padding:8px 16px;border-radius:999px;font-size:14px;font-weight:650;color:var(--fg2);text-decoration:none}
.seg a[aria-current="true"]{background:var(--card);color:var(--fg);box-shadow:0 2px 8px -3px rgba(22,18,26,.3)}
/* premios */
.premios{display:grid;gap:10px}@media (min-width:640px){.premios{grid-template-columns:repeat(2,1fr)}}
.premio{display:flex;gap:12px;padding:16px;border-radius:18px;background:var(--s2)}
.premio .ico{width:40px;height:40px;border-radius:13px;display:grid;place-items:center;background:var(--card);color:var(--mo-t);flex:none}.premio .ico svg{width:20px;height:20px}
.premio b{display:block;font-size:15px}.premio p{font-size:13.5px;color:var(--fg2);margin-top:2px}
/* la ruta (camino) */
.etapa{margin-top:26px}.etapa-c{display:flex;justify-content:space-between;align-items:center;gap:12px;margin:0 2px 12px}
.etapa-c h2{font-size:18px;font-weight:750;letter-spacing:-.02em}.etapa-c p{font-size:13.5px;color:var(--fg2)}
.etapa-barra{width:90px;height:7px;border-radius:9px;background:var(--s3);overflow:hidden;flex:none}.etapa-barra i{display:block;height:100%;background:var(--ok);border-radius:9px}
.camino{position:relative;display:grid;gap:10px}
.camino::before{content:"";position:absolute;left:27px;top:24px;bottom:24px;width:2.5px;border-radius:2px;background:var(--line2)}
.paso{position:relative;display:grid;grid-template-columns:56px minmax(0,1fr) auto;gap:4px 12px;align-items:center;padding:12px 14px 12px 8px;border-radius:18px;background:var(--card);border:1px solid var(--line);text-decoration:none;box-shadow:var(--sombra)}
.paso .nodo{position:relative;z-index:1;width:40px;height:40px;margin-left:7px;border-radius:50%;display:grid;place-items:center;background:var(--s2);border:2px solid var(--line2);color:var(--fg3)}
.paso .nodo svg{width:18px;height:18px}
.paso b{display:block;font-size:15.5px;font-weight:700;letter-spacing:-.01em}.paso small{display:block;font-size:13px;color:var(--fg2)}
.paso.hecha .nodo{background:var(--ok);border-color:var(--ok);color:#fff}
.paso.abierta .nodo{background:var(--mo);border-color:var(--mo);color:#fff;box-shadow:0 0 0 5px var(--mo-s)}
.paso.cerrada{box-shadow:none;background:transparent;border-style:dashed}.paso.cerrada b{color:var(--fg2)}
a.paso:hover{border-color:var(--line2)}
/* números */
.metricas{display:grid;gap:10px}@media (min-width:640px){.metricas{grid-template-columns:repeat(2,1fr)}}
.contador{display:grid;grid-template-columns:1fr auto;gap:10px;align-items:center;padding:14px 14px 14px 16px;border-radius:18px;background:var(--s2);border:1.5px solid transparent;transition:border-color .2s}
.contador:focus-within{border-color:var(--mo2)}
.contador label{font-weight:700;font-size:15px}.contador small{display:block;font-size:12.5px;color:var(--fg2);font-weight:500}
.mm{display:flex;align-items:center;gap:6px}
.mm button{width:40px;height:40px;border-radius:50%;border:1.5px solid var(--line2);background:var(--card);display:grid;place-items:center;cursor:pointer;color:var(--fg)}
.mm button svg{width:18px;height:18px}.mm button:active{transform:scale(.94)}
.mm input{width:68px;height:44px;text-align:center;border:0;border-radius:12px;background:var(--card);font-size:20px;font-weight:800;font-variant-numeric:tabular-nums;-moz-appearance:textfield}
.mm input::-webkit-outer-spin-button,.mm input::-webkit-inner-spin-button{-webkit-appearance:none;margin:0}
.mm input:focus{outline:none}
.grafs{display:grid;gap:12px}@media (min-width:640px){.grafs{grid-template-columns:repeat(2,1fr)}}
.graf h3{font-size:14px;font-weight:650;color:var(--fg2)}.graf .n{font-size:30px;font-weight:800;letter-spacing:-.035em;margin-top:2px}.graf .n small{font-size:14px;font-weight:550;color:var(--fg2);letter-spacing:0}
.barras{display:grid;grid-template-columns:repeat(6,1fr);gap:8px;height:120px;margin-top:14px;align-items:end}
.barras div{height:100%;display:grid;grid-template-rows:1fr auto;gap:5px;align-items:end;text-align:center}
.barras i{display:block;min-height:4px;border-radius:8px 8px 3px 3px;background:color-mix(in srgb,var(--mo2) 30%,var(--s2))}.barras i.hoy{background:linear-gradient(180deg,var(--mo2),var(--mo))}
.barras span{font-size:11.5px;color:var(--fg3)}
/* formularios */
.campo{display:grid;gap:7px}.campo+.campo{margin-top:14px}
.campo>label,.campo>.lab{font-size:14px;font-weight:700;letter-spacing:-.005em}
.campo .ayuda{font-size:12.5px;color:var(--fg2);margin-top:-2px}
.in{width:100%;min-height:52px;padding:13px 16px;border-radius:15px;border:1.5px solid var(--line);background:var(--s2);font-size:16px;transition:border-color .2s,box-shadow .2s,background .2s;-webkit-appearance:none;appearance:none}
.in::placeholder{color:var(--fg3)}
.in:hover{border-color:var(--line2)}
.in:focus{outline:none;border-color:var(--mo2);background:var(--card);box-shadow:0 0 0 4px var(--mo-s)}
textarea.in{min-height:130px;resize:vertical;line-height:1.5}
.tel{display:flex;align-items:stretch;border-radius:15px;border:1.5px solid var(--line);background:var(--s2);transition:border-color .2s,box-shadow .2s}
.tel:focus-within{border-color:var(--mo2);background:var(--card);box-shadow:0 0 0 4px var(--mo-s)}
.tel span{display:flex;align-items:center;gap:6px;padding:0 4px 0 16px;font-weight:700;color:var(--fg2)}
.tel{overflow:hidden}.tel select{flex:none;max-width:44%;text-overflow:ellipsis;border:0;border-right:1.5px solid var(--line);background:transparent;padding:0 8px 0 14px;font:inherit;font-size:15px;font-weight:700;color:var(--fg2);border-radius:15px 0 0 15px}.tel select:focus{outline:none}
.tel input{flex:1;min-width:0;border:0;background:transparent;padding:13px 16px 13px 8px;font-size:16px;min-height:50px}.tel input:focus{outline:none}
.pildoras{display:flex;flex-wrap:wrap;gap:8px}
.pildoras label{position:relative}.pildoras input{position:absolute;opacity:0;inset:0;cursor:pointer}
.pildoras span{display:inline-flex;align-items:center;padding:9px 15px;border-radius:999px;border:1.5px solid var(--line2);background:var(--card);font-size:14px;font-weight:600;color:var(--fg2);transition:all .15s}
.pildoras input:checked+span{background:var(--mo);border-color:var(--mo);color:#fff}
.pildoras input:focus-visible+span{outline:2.5px solid var(--mo2);outline-offset:2px}
.interruptor{display:flex;justify-content:space-between;align-items:center;gap:16px;padding:14px 16px;border-radius:16px;background:var(--s2);cursor:pointer}
.interruptor b{display:block;font-size:15px}.interruptor small{display:block;font-size:13px;color:var(--fg2)}
.interruptor input{-webkit-appearance:none;appearance:none;flex:none;position:relative;width:52px;height:32px;border-radius:999px;background:var(--line2);cursor:pointer;transition:background .2s;margin:0}
.interruptor input::after{content:"";position:absolute;top:3px;left:3px;width:26px;height:26px;border-radius:50%;background:#fff;box-shadow:0 2px 6px rgba(0,0,0,.25);transition:transform .25s var(--ease)}
.interruptor input:checked{background:var(--ok)}.interruptor input:checked::after{transform:translateX(20px)}
.lista-g{margin:6px 0 0;padding-left:20px;display:grid;gap:8px;font-size:15px;line-height:1.5;color:var(--fg2)}.lista-g.ok{list-style:none;padding-left:0}.lista-g.ok li{position:relative;padding-left:26px}.lista-g.ok li::before{content:"";position:absolute;left:4px;top:5px;width:11px;height:6px;border:solid var(--ok);border-width:0 0 2.5px 2.5px;transform:rotate(-45deg)}
.paso-g+.paso-g{border-top:1px solid var(--line)}.como{margin:0 0 10px 42px}.como summary{cursor:pointer;font-size:14px;font-weight:700;color:var(--mo-t);list-style:none;display:inline-flex;align-items:center;gap:6px;padding:4px 0}.como summary::-webkit-details-marker{display:none}.como summary::before{content:"+";display:inline-grid;place-items:center;width:20px;height:20px;border-radius:50%;background:var(--s2);font-size:14px}.como[open] summary::before{content:"−"}.como p{margin-top:6px;font-size:14.5px;line-height:1.6;color:var(--fg2)}
.copia.ejemplo{background:var(--card)}.copia.ejemplo pre{margin:0}
.guia-ix{display:flex;flex-wrap:wrap;gap:8px;margin-top:14px}.guia-ix a{padding:8px 14px;border-radius:999px;background:var(--s2);border:1px solid var(--line);font-size:14px;font-weight:650;text-decoration:none;color:inherit}
.guia-s{scroll-margin-top:90px}.guia-s h2{font-size:21px;letter-spacing:-.02em;margin:0 0 4px}.guia-s ol,.guia-s ul{margin:10px 0 0;padding-left:20px;display:grid;gap:8px;font-size:15px;line-height:1.55;color:var(--fg2)}.guia-s h3{font-size:16px;margin:16px 0 0}
.grupo-ya{display:grid;grid-template-columns:auto minmax(0,1fr);gap:14px 16px;align-items:start;margin-top:16px;padding:20px;border-radius:24px;background:var(--ok-s);border:1.5px solid color-mix(in srgb,var(--ok) 35%,transparent);scroll-margin-top:90px}
.grupo-ya .ico{width:44px;height:44px;border-radius:14px;display:grid;place-items:center;background:var(--ok);color:#fff}.grupo-ya .ico svg{width:22px;height:22px}
.grupo-ya b{display:block;font-size:18px;letter-spacing:-.02em}.grupo-ya p{margin-top:4px;font-size:14.5px;line-height:1.5;color:var(--fg2)}
.grupo-ya .btn-wa{grid-column:1/-1;background:#1FA855;border-color:#1FA855;color:#fff;justify-content:center}
.grupo-ya.recien{animation:aparece .5s var(--ease,ease) both;box-shadow:0 18px 40px -22px var(--ok)}
@keyframes aparece{from{opacity:0;transform:translateY(8px) scale(.98)}to{opacity:1;transform:none}}
@media (min-width:760px){.grupo-ya{grid-template-columns:auto minmax(0,1fr) auto;align-items:center}.grupo-ya .btn-wa{grid-column:auto}}
.paso-tel{display:flex;gap:10px;align-items:center;padding:14px 16px;border-radius:18px;background:var(--warn-s);color:var(--fg);font-size:14.5px}.paso-tel svg{flex:none;width:20px;height:20px;color:var(--warn)}
.casilla{display:flex;gap:12px;align-items:flex-start;cursor:pointer;padding:10px 4px}
.casilla input{-webkit-appearance:none;appearance:none;flex:none;width:26px;height:26px;margin:0;border-radius:9px;border:2px solid var(--line2);background:var(--card);cursor:pointer;display:grid;place-items:center;transition:all .15s}
.casilla input:checked{background:var(--ok);border-color:var(--ok)}
.casilla input:checked::after{content:"";width:13px;height:7px;border:solid #fff;border-width:0 0 3px 3px;transform:translateY(-1px) rotate(-45deg)}
.casilla span{padding-top:2px}.casilla input:checked+span{color:var(--fg2);text-decoration:line-through;text-decoration-color:var(--fg3)}
.foto{position:relative;display:grid;place-items:center;gap:8px;min-height:150px;padding:20px;border-radius:18px;border:2px dashed var(--line2);background:var(--s2);text-align:center;cursor:pointer;transition:border-color .2s,background .2s;overflow:hidden}
.foto:hover{border-color:var(--mo2)}.foto input{position:absolute;inset:0;opacity:0;cursor:pointer}
.foto .ico{width:48px;height:48px;border-radius:16px;display:grid;place-items:center;background:var(--card);color:var(--mo-t)}.foto .ico svg{width:24px;height:24px}
.foto .vista{display:grid;justify-items:center;gap:6px}.foto b{font-size:15px}.foto small{font-size:13px;color:var(--fg2)}
.foto img{max-height:260px;border-radius:12px;object-fit:contain}
.foto.lista{border-style:solid;border-color:var(--ok);background:var(--ok-s)}
.err{padding:12px 14px;border-radius:14px;background:var(--mal-s);color:var(--mal);font-weight:600;font-size:14.5px}
.ok-msg{display:flex;gap:10px;align-items:center;padding:14px 16px;border-radius:16px;background:var(--ok-s);color:var(--ok);font-weight:650}.ok-msg svg{width:20px;height:20px}
/* contenido de misión */
.atras{display:inline-flex;align-items:center;gap:4px;font-weight:650;color:var(--fg2);text-decoration:none;font-size:15px;margin:-4px 0 12px -6px;padding:6px}.atras svg{width:20px;height:20px}
.pasos-m{display:grid;gap:2px}
.copia{position:relative;border-radius:16px;background:var(--s2);border:1px solid var(--line);padding:16px 16px 12px}
.copia pre{white-space:pre-wrap;word-break:break-word;font-family:inherit;font-size:15px;line-height:1.55;margin:0 0 12px}
.copia .btn2{min-height:40px;font-size:14px}
.pegajoso{position:sticky;bottom:calc(98px + env(safe-area-inset-bottom));z-index:5}
@media (min-width:1000px){.pegajoso{bottom:20px}}
/* revisión (Vorka) */
.rev{display:grid;gap:10px}.rev-f{display:grid;grid-template-columns:96px minmax(0,1fr);gap:12px;padding:12px;border-radius:16px;background:var(--s2)}
.rev-f img{width:96px;height:96px;object-fit:cover;border-radius:12px;background:var(--s3)}
.rev-f .acc{display:flex;gap:8px;margin-top:8px;flex-wrap:wrap}.rev-f .acc .btn2{min-height:36px;font-size:13.5px;padding:0 14px}
.marca-alerta{color:var(--warn);font-weight:700}
.solo{max-width:440px;margin:4vh auto 0;text-align:center}.solo .pag-s{margin:8px auto 18px}
.solo-logo{width:76px;height:76px;border-radius:20px;margin:0 auto 18px;box-shadow:0 16px 30px -16px rgba(228,87,46,.9)}
.solo-f{text-align:left;display:grid;gap:14px}.solo-pie{margin-top:16px}
.solo-lado{display:none}
@media (min-width:900px){
.solo-dos{display:grid;grid-template-columns:minmax(0,1.05fr) minmax(0,1fr);gap:56px;align-items:center;max-width:1080px;margin:6vh auto 0;padding:0 24px}
.solo-dos .solo{margin:0;max-width:440px;justify-self:center;width:100%}
.solo-lado{display:block;position:relative;overflow:hidden;border-radius:32px;padding:44px 40px;color:#fff;background:radial-gradient(120% 90% at 100% 0%,rgba(246,163,101,.35),transparent 60%),linear-gradient(150deg,#2A1236,#120A17);box-shadow:0 30px 60px -30px rgba(42,18,54,.7);isolation:isolate}
.solo-lado .chip.osc{background:rgba(255,255,255,.12);color:#fff;border-color:rgba(255,255,255,.18)}
.solo-lado h2{font-size:38px;line-height:1.05;letter-spacing:-.035em;font-weight:400;margin:18px 0 26px}.solo-lado h2 b{font-weight:800}
.solo-lado ul{list-style:none;margin:0;padding:0;display:grid;gap:18px}
.solo-lado li{display:flex;gap:14px;align-items:flex-start;font-size:14.5px;line-height:1.45;color:rgba(255,255,255,.72)}
.solo-lado li b{display:block;color:#fff;font-size:15.5px;margin-bottom:2px}
.solo-lado .ico{flex:none;width:40px;height:40px;border-radius:12px;display:grid;place-items:center;background:rgba(255,255,255,.1)}.solo-lado .ico svg{width:20px;height:20px}
.solo-ya{margin-top:30px;padding:16px 18px;border-radius:18px;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.14)}
.solo-ya small{display:block;font-size:12px;font-weight:750;letter-spacing:.06em;text-transform:uppercase;color:#F6A365}.solo-ya b{display:block;margin-top:4px;font-size:16px}
}
.boton-liga{background:none;border:0;padding:0;cursor:pointer;font:inherit;font-weight:650}
.in.codigo{font-size:28px;font-weight:800;letter-spacing:10px;text-align:center;font-variant-numeric:tabular-nums}
.rev-sin{display:grid;place-items:center;width:96px;height:96px;border-radius:12px;background:var(--s3);font-size:12px;color:var(--fg2)}
a.config:hover{border-color:var(--mo2)}.config .ir{width:36px;height:36px;border-radius:50%;display:grid;place-items:center;background:var(--mo);color:#fff;flex:none}.config .ir svg{width:18px;height:18px}
.g2>*{min-width:0}
.grafs{grid-template-columns:repeat(auto-fit,minmax(min(100%,230px),1fr))!important}
.frase{margin-top:4px;font-size:16.5px;line-height:1.5;color:var(--fg)}.frase .sube{color:var(--ok)}.frase .baja{color:var(--warn)}
.preguntas{display:grid;gap:12px;counter-reset:q}
.pregunta{padding:16px;border-radius:18px;background:var(--s2);border:1.5px solid transparent;transition:border-color .2s}
.pregunta:focus-within{border-color:var(--mo2)}
.pregunta-t{display:flex;gap:12px;align-items:flex-start}
.pregunta-t>i{counter-increment:q;flex:none;width:30px;height:30px;border-radius:50%;background:var(--mo);color:#fff;display:grid;place-items:center;font-style:normal;font-weight:800;font-size:14px}
.pregunta-t>i::before{content:counter(q)}
.pregunta label,.pregunta .lab{display:block;font-weight:750;font-size:16.5px;line-height:1.3;letter-spacing:-.01em}.pregunta small{display:block;color:var(--fg2);font-size:13.5px;margin-top:4px}
.mm.grande{margin-top:14px;display:grid;grid-template-columns:58px minmax(0,1fr) 58px;gap:10px}
.mm.grande button{width:58px;height:58px}.mm.grande button svg{width:22px;height:22px}
.mm.grande input{width:100%;height:58px;font-size:28px;border:1.5px solid var(--line)}
.ruta-g{margin-top:6px}@media (min-width:1000px){.ruta-g{grid-template-columns:minmax(0,1.5fr) minmax(0,1fr)}.pega{position:sticky;top:20px}}
.etapa-av{display:flex;align-items:center;gap:8px;flex:none}.etapa-av b{font-size:13px;color:var(--fg2);font-variant-numeric:tabular-nums}
.etapa-barra{background:var(--line2)}
.beneficio{border-color:color-mix(in srgb,var(--ok) 35%,var(--line))}
.desc-club{list-style:none;margin:0;padding:0;display:grid;gap:14px}.desc-club li{display:grid;gap:8px}.desc-club .btn2{width:100%}.desc-club strong{display:block;font-size:15px;margin-bottom:2px}.desc-club .beneficio-p span{font-size:13.5px;color:var(--fg-2)}.desc-club .beneficio-p strong{color:var(--fg)}
.beneficio-p{display:flex;align-items:center;gap:12px;padding:12px 14px;border-radius:16px;background:var(--ok-s)}.beneficio-p b{white-space:nowrap;font-size:28px;font-weight:800;letter-spacing:-.03em;color:var(--ok)}.beneficio-p span{font-size:14px;color:var(--fg)}
.revista{display:flex;align-items:center;gap:8px}.revista i{width:38px;height:38px;border-radius:12px;display:grid;place-items:center;background:var(--s2);border:1.5px dashed var(--line2);color:var(--fg3)}.revista i svg{width:18px;height:18px}
.revista i.si{background:linear-gradient(150deg,#F6C36B,#E39A2D);border:0;color:#4A2A00}.revista span{margin-left:6px;font-weight:650;font-size:14px}
.toast{position:fixed;left:50%;bottom:calc(104px + env(safe-area-inset-bottom));transform:translate(-50%,20px);opacity:0;pointer-events:none;z-index:60;padding:12px 18px;border-radius:14px;background:var(--fg);color:var(--bg);font-weight:650;font-size:14.5px;transition:all .3s var(--ease);box-shadow:0 16px 40px -16px rgba(0,0,0,.5)}
.toast.ver{opacity:1;transform:translate(-50%,0)}
`;

// Script de toda la app (con nonce): service worker, copiar, ±, foto (se comprime en el celular), avisos, instalar y la lista de pasos
const SCRIPT = `(function(){
var B=${JSON.stringify(BASE)};
function toast(t){var e=document.getElementById('toast');if(!e)return;e.textContent=t;e.classList.add('ver');clearTimeout(e._t);e._t=setTimeout(function(){e.classList.remove('ver');},2400);}
if('serviceWorker' in navigator)navigator.serviceWorker.register(B+'/sw.js',{scope:B+'/'}).catch(function(){});
document.addEventListener('click',function(e){
  var c=e.target.closest('[data-copia]');if(c){var t=document.getElementById(c.getAttribute('data-copia'));if(t&&navigator.clipboard)navigator.clipboard.writeText(t.textContent).then(function(){toast('Copiado. Pégalo donde lo vas a usar.');});}
  var m=e.target.closest('[data-mm]');if(m){var i=document.getElementById(m.getAttribute('data-mm'));if(i){var v=Math.max(0,(parseInt(i.value,10)||0)+(m.hasAttribute('data-menos')?-1:1));i.value=v;}}
});
document.querySelectorAll('form').forEach(function(f){f.addEventListener('submit',function(){var b=f.querySelector('[type=submit]');if(b)setTimeout(function(){b.classList.add('ocupado');},0);});});
// Foto de prueba: vista previa y se reduce a 1600 px en JPEG antes de subirla
document.querySelectorAll('[data-foto]').forEach(function(inp){
  var caja=inp.closest('.foto');
  inp.addEventListener('change',function(){
    var f=inp.files&&inp.files[0];if(!f)return;
    var lector=new FileReader();
    lector.onload=function(){
      var img=new Image();
      img.onload=function(){
        var k=Math.min(1,1600/Math.max(img.width,img.height)),cv=document.createElement('canvas');cv.width=Math.round(img.width*k);cv.height=Math.round(img.height*k);
        cv.getContext('2d').drawImage(img,0,0,cv.width,cv.height);
        var url=cv.toDataURL('image/jpeg',.82);
        caja.classList.add('lista');caja.querySelector('.vista').innerHTML='<img alt="Tu foto de prueba" src="'+url+'"><small>Lista. Toca para cambiarla.</small>';
        if(window.DataTransfer&&cv.toBlob)cv.toBlob(function(b){try{var dt=new DataTransfer();dt.items.add(new File([b],'prueba.jpg',{type:'image/jpeg'}));inp.files=dt.files;}catch(x){}},'image/jpeg',.82);
      };
      img.onerror=function(){caja.classList.add('lista');caja.querySelector('.vista').innerHTML='<b>'+f.name+'</b><small>Lista para subir.</small>';};
      img.src=lector.result;
    };
    lector.readAsDataURL(f);
  });
});
// Lista de pasos: cada quien palomea lo que ya hizo (se queda en su celular)
document.querySelectorAll('[data-paso]').forEach(function(c){var k='club-paso:'+c.getAttribute('data-paso');try{c.checked=localStorage.getItem(k)==='1';}catch(x){}c.addEventListener('change',function(){try{localStorage.setItem(k,c.checked?'1':'0');}catch(x){}});});
// Instalar
var instalada=window.matchMedia('(display-mode: standalone)').matches||navigator.standalone;
var ios=/iphone|ipad|ipod/i.test(navigator.userAgent),aviso=null;
document.querySelectorAll('[data-instalar-caja]').forEach(function(c){if(instalada)c.hidden=true;else if(ios){var t=c.querySelector('[data-ios]');if(t)t.hidden=false;var b=c.querySelector('[data-instalar]');if(b)b.hidden=true;}});
window.addEventListener('beforeinstallprompt',function(e){e.preventDefault();aviso=e;});
document.addEventListener('click',function(e){var b=e.target.closest('[data-instalar]');if(!b)return;if(aviso){aviso.prompt();aviso.userChoice.then(function(){aviso=null;});}else toast(ios?'En Safari: Compartir y luego Agregar a inicio.':'Abre el menú del navegador y elige Instalar app.');});
// Avisos al celular (Web Push)
function b64(s){var p='='.repeat((4-s.length%4)%4),r=atob((s+p).replace(/-/g,'+').replace(/_/g,'/')),a=new Uint8Array(r.length);for(var i=0;i<r.length;i++)a[i]=r.charCodeAt(i);return a;}
function estadoAvisos(){
  document.querySelectorAll('[data-avisos-caja]').forEach(function(c){
    var sin=!('Notification' in window)||!('serviceWorker' in navigator)||!('PushManager' in window);
    var t=c.querySelector('[data-avisos-texto]'),b=c.querySelector('[data-avisos]'),chk=c.querySelector('input[data-avisos]');
    if(sin){if(t)t.textContent=ios&&!instalada?'En iPhone primero agrégala a tu pantalla de inicio.':'Este navegador no recibe avisos.';if(b&&!chk)b.hidden=true;if(chk)chk.disabled=true;return;}
    navigator.serviceWorker.ready.then(function(r){return r.pushManager.getSubscription();}).then(function(s){
      var on=!!s&&Notification.permission==='granted';
      if(chk)chk.checked=on;
      if(c.hasAttribute('data-ocultar-si'))c.hidden=on;
      if(t)t.textContent=on?'Te avisamos cuando abra tu misión y antes de que se acabe la semana.':Notification.permission==='denied'?'Los bloqueaste en este celular. Actívalos en los ajustes del navegador.':'Te avisamos cuando abra tu misión semanal.';
    });
  });
}
function activar(){
  var k=document.documentElement.getAttribute('data-vapid');
  return Notification.requestPermission().then(function(p){
    if(p!=='granted')throw new Error('no');
    return navigator.serviceWorker.ready;
  }).then(function(r){return r.pushManager.getSubscription().then(function(s){return s||r.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:b64(k)});});})
  .then(function(s){return fetch(B+'/push/',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(s)});})
  .then(function(){toast('Listo, te avisamos aquí.');estadoAvisos();});
}
function desactivar(){
  return navigator.serviceWorker.ready.then(function(r){return r.pushManager.getSubscription();}).then(function(s){if(!s)return;return fetch(B+'/push/',{method:'DELETE',headers:{'content-type':'application/json'},body:JSON.stringify({endpoint:s.endpoint})}).then(function(){return s.unsubscribe();});}).then(function(){toast('Avisos apagados.');estadoAvisos();});
}
document.addEventListener('click',function(e){var b=e.target.closest('button[data-avisos]');if(!b)return;activar().catch(function(){toast('No se activaron. Revisa los permisos del navegador.');estadoAvisos();});});
document.addEventListener('change',function(e){var c=e.target.closest('input[data-avisos]');if(!c)return;(c.checked?activar():desactivar()).catch(function(){c.checked=false;toast('No se activaron. Revisa los permisos del navegador.');estadoAvisos();});});
if(document.querySelector('[data-avisos-caja]'))estadoAvisos();
})();`;

const iniciales = n => String(n || '?').trim().split(/\s+/).slice(0, 2).map(x => x[0] || '').join('').toUpperCase() || '?';
export { iniciales };

// El documento de la app. tab: la pestaña marcada; admin: muestra "Revisar"
export function documento({ titulo, tab = '', cuerpo, nombre = '', admin = false, vapid = '', status = 200, headers = {} }) {
  const n = nonce();
  const tabs = admin ? [...TABS, ['revisar', 'Revisar']] : TABS;
  const marca = `<a class="marca" href="${BASE}/hoy/"><img src="${ICONO}/icono-192.png" alt="" width="34" height="34"><span><b>Negocio Lleno</b><small>Club de Vorka Learn</small></span></a>`;
  const html = `<!doctype html>
<html lang="es-MX"${vapid ? ` data-vapid="${esc(vapid)}"` : ''}>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(titulo)} · Club Negocio Lleno</title>
<meta name="robots" content="noindex, nofollow">
<meta name="theme-color" content="#F6F3EF" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#0E0B10" media="(prefers-color-scheme: dark)">
<meta name="color-scheme" content="light dark">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="default">
<meta name="apple-mobile-web-app-title" content="Negocio Lleno">
<link rel="manifest" href="${BASE}/manifest.webmanifest">
<link rel="icon" href="${ICONO}/icono-192.png" type="image/png">
<link rel="apple-touch-icon" href="${ICONO}/icono-180.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&display=swap" rel="stylesheet">
<style>${CSS}</style>
</head>
<body>
<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
<linearGradient id="gClub" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F6A365"/><stop offset="1" stop-color="#E4572E"/></linearGradient>
<linearGradient id="gSpark" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#B57FD2" stop-opacity=".35"/><stop offset="1" stop-color="#B57FD2" stop-opacity="0"/></linearGradient>
</defs></svg>
<div class="shell${tab ? '' : ' sin-tabs'}">
${tab ? `<nav class="tabs" style="--n:${tabs.length}" aria-label="Secciones del club">
  <div class="lado-marca">${marca}</div>
  ${tabs.map(([k, t]) => `<a class="tab" href="${BASE}/${k}/"${k === tab ? ' aria-current="page"' : ''}>${I[k]}<span>${t}</span></a>`).join('')}
  <div class="lado-pie">¿Dudas? Escríbenos en el grupo del club o en <a href="${BASE}/perfil/#grupo">tu perfil</a>.</div>
</nav>` : ''}
<div>
<header class="cab">${marca}${tab ? `<a class="cab-av" href="${BASE}/perfil/" aria-label="Tu perfil">${esc(iniciales(nombre))}</a>` : ''}</header>
<main class="main" id="contenido">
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

export function manifiesto() {
  return {
    id: `${BASE}/`,
    name: 'Club Negocio Lleno',
    short_name: 'Negocio Lleno',
    description: 'Tu misión semanal, tus números y la tabla del club para tener más clientes en tu negocio.',
    lang: 'es-MX',
    start_url: `${BASE}/hoy/?app=1`,
    scope: `${BASE}/`,
    display: 'standalone',
    orientation: 'portrait',
    background_color: '#F6F3EF',
    theme_color: '#E4572E',
    categories: ['business', 'education'],
    icons: [
      { src: `${ICONO}/icono-192.png`, sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: `${ICONO}/icono-512.png`, sizes: '512x512', type: 'image/png', purpose: 'any' },
      { src: `${ICONO}/icono-512.png`, sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  };
}

// Service worker: avisos al celular y una pantalla amable sin internet. No guarda la app en caché (cada pantalla trae lo
// vigente del servidor).
export function serviceWorker() {
  const offline = `<!doctype html><html lang="es-MX"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Sin conexión</title></head><body style="margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;background:#F6F3EF;color:#16121A;font-family:system-ui,-apple-system,sans-serif;text-align:center;padding:24px"><div><img src="${ICONO}/icono-192.png" alt="" width="72" height="72" style="border-radius:18px;margin:0 auto"><h1 style="font-size:24px;letter-spacing:-.02em;margin:18px 0 8px">Sin conexión</h1><p style="color:#5F5965;max-width:320px;margin:0 auto 20px">Tu avance está guardado. Cuando vuelva la señal, sigue donde te quedaste.</p><button onclick="location.reload()" style="font:inherit;font-weight:700;border:0;border-radius:999px;background:#6B2A85;color:#fff;padding:12px 22px">Reintentar</button></div></body></html>`;
  return `// Service worker del Club Negocio Lleno (src/club/vista.js)
const B = ${JSON.stringify(BASE)}, ICONO = ${JSON.stringify(`${ICONO}/icono-192.png`)}, OFFLINE = ${JSON.stringify(offline)};
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  if (e.request.mode !== 'navigate') return;
  e.respondWith(fetch(e.request).catch(() => new Response(OFFLINE, { headers: { 'content-type': 'text/html; charset=utf-8' } })));
});
self.addEventListener('push', e => {
  let d = {}; try { d = e.data ? e.data.json() : {}; } catch (x) { d = { cuerpo: e.data ? e.data.text() : '' }; }
  e.waitUntil(self.registration.showNotification(d.titulo || 'Club Negocio Lleno', {
    body: d.cuerpo || '', icon: ICONO, badge: ICONO, tag: d.tag || 'club', renotify: true, data: { url: d.url || B + '/hoy/?app=1' },
  }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const url = new URL((e.notification.data && e.notification.data.url) || B + '/hoy/', self.location.origin).href;
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(l => {
    for (const c of l) if (c.url.startsWith(self.registration.scope) && 'focus' in c) return (c.navigate ? c.navigate(url) : Promise.resolve()).then(() => c.focus());
    return self.clients.openWindow(url);
  }));
});
`;
}
