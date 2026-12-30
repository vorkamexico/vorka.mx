// Prueba gratis de los simuladores (nov 2026: reemplaza al diagnóstico gratis y al mini simulacro de 5): 5 reactivos REALES
// del banco de cada examen, sin registro, con el mismo flujo que la app (simulador/app.js): cronómetro al ritmo del examen
// que solo corre en el primer intento, tutor de dos intentos (pista de método → solución paso a paso y la regla) y, al final,
// cómo le fue, qué reforzar y la compra. Sin puntaje estimado: con 5 reactivos no se promete ninguno.
// Va dentro de la página de venta (venta.js › #probar) y en /tienda/demo/<simulador>/ para mandarla por WhatsApp.
//
// Los reactivos se toman del banco por id (si alguno cambia de id, falla al cargar y lo dicen las pruebas). Elegidos
// cortos, sin lectura, figura ni tabla, para que quepan en el celular. Las opciones van en el orden del banco, así que
// {A}…{D} de pistas y pasos se cambian por su letra tal cual.
import { SECCIONES as SECCIONES_PAA, TEMAS as TEMAS_PAA, REACTIVOS as REACTIVOS_PAA } from '../simulador/banco.js';
import * as U_MAT from '../simulador/unam/matematicas.js';
import * as U_FIS from '../simulador/unam/fisica.js';
import * as U_ESP from '../simulador/unam/espanol.js';
import * as U_HU from '../simulador/unam/historia_universal.js';
import * as U_BIO from '../simulador/unam/biologia.js';
import * as E_HV from '../simulador/ecoems/habilidad_verbal.js';
import * as E_HM from '../simulador/ecoems/habilidad_matematica.js';
import * as E_MAT from '../simulador/ecoems/matematicas.js';
import * as E_BIO from '../simulador/ecoems/biologia.js';
import * as E_QUI from '../simulador/ecoems/quimica.js';
import * as G_RED from '../simulador/prepa-ug/redaccion_indirecta.js';
import * as G_MAT from '../simulador/prepa-ug/pensamiento_matematico.js';
import * as G_USO from '../simulador/prepa-ug/pensamiento_matematico_usos.js';
import * as G_CIE from '../simulador/prepa-ug/pensamiento_cientifico.js';
import * as G_ING from '../simulador/prepa-ug/ingles.js';
import * as X_MAT from '../simulador/exani-ii/pensamiento_matematico.js';
import * as X_RED from '../simulador/exani-ii/redaccion_indirecta.js';
import * as X_BIO from '../simulador/exani-ii/biologia.js';
import * as C_PM from '../simulador/excoba/pri_matematicas.js';
import * as C_SE from '../simulador/excoba/sec_espanol.js';
import * as C_SN from '../simulador/excoba/sec_ciencias_naturales.js';
import * as U_QUI from '../simulador/unam/quimica.js';

import { LOBO_JS } from '../simulador/cliente.generado.js';
import { RETO } from '../simulador/reto-reglas.js';
import { VIDEOS } from '../simulador/videos.generado.js';

// Junta los REACTIVOS_* y TEMAS_* de varios módulos del banco
const juntar = mods => ({
  R: mods.flatMap(m => Object.entries(m).filter(([k]) => k.startsWith('REACTIVOS')).flatMap(([, v]) => v)),
  T: Object.assign({}, ...mods.flatMap(m => Object.entries(m).filter(([k]) => k.startsWith('TEMAS')).map(([, v]) => v))),
});

// ids → lo que necesita el cliente. seg(seccion): segundos por reactivo en esa sección del examen real (de la configuración
// de cada simulador). nombres: nombre de cada sección.
function tomar({ R, T }, ids, nombres, seg, app = '') {
  const vids = (VIDEOS[app] || []).filter(v => !v.borrador);
  return ids.map(id => {
    const r = R.find(x => x.id === id);
    if (!r || !Array.isArray(r.opciones) || r.texto || r.figura || r.tabla) throw new Error(`Demo del simulador: falta el reactivo ${id}`);
    const tema = T[r.tema];
    if (!tema) throw new Error(`Demo del simulador: falta el tema ${r.tema}`);
    const letras = t => String(t).replace(/\{([A-E])\}/g, '$1');
    return { s: nombres[r.seccion] || r.seccion, t: tema.nombre, c: tema.consejo || '', e: r.enunciado, o: r.opciones, k: r.correcta,
      p: letras(r.pista), pa: r.pasos.map(letras), rg: letras(r.regla), seg: Math.round(seg(r.seccion)),
      ...(vids.find(v => v.tema === r.tema) ? { v: { t: vids.find(v => v.tema === r.tema).titulo, d: Math.round(vids.find(v => v.tema === r.tema).duracion) } } : {}) };
  });
}

// ---------- el motor compartido (un solo css/html/js, parametrizado por examen) ----------
const CSS = `
.sd{padding:18px 16px 22px;scroll-margin-top:96px}
.sd-et{margin:0;font-size:14px;font-weight:650;color:var(--pm)}
.sd h2{margin:8px 0 6px;font-size:24px;line-height:1.2;letter-spacing:-.02em}
.sd-lead{margin:0 0 18px;color:#5d5860;font-size:15.5px}
.sd-datos{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:18px 0;padding:0;list-style:none}
.sd-datos li{display:flex;flex-direction:column;gap:2px;padding:12px;border-radius:14px;background:#F4F3F5}
.sd-datos b{font-size:22px;font-weight:750;letter-spacing:-.03em;font-variant-numeric:tabular-nums}
.sd-datos span{font-size:12.5px;color:#5d5860;line-height:1.3}
.sd-reglas{margin:0 0 18px;padding:14px 16px;border-radius:16px;border:1px solid #E7E5E9;font-size:14.5px;color:#5d5860}
.sd-reglas ol{margin:6px 0 0;padding-left:20px;display:grid;gap:6px}.sd-reglas b{color:#141114}
.sd-btn{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;min-height:52px;border:0;border-radius:999px;background:#141114;color:#fff;font-weight:700;font-size:16px;text-decoration:none}
.sd-btn.pm{background:var(--pm)}
.sd-btn:disabled{opacity:.35;cursor:not-allowed}
.sd-btn.sd-sec{background:#fff;color:#141114;border:1.5px solid #E2E0E4;margin-top:10px}
.sd-prog{height:4px;border-radius:4px;background:#ECEAEE;overflow:hidden;margin-bottom:12px}
.sd-prog i{display:block;height:100%;background:var(--pm);border-radius:4px;transition:width .4s}
.sd-cab{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;font-size:13.5px;color:#5d5860;margin-bottom:14px}
.sd-cab b{color:#141114}
.sd-tema{font-size:12px;font-weight:650;color:var(--pm);background:var(--pm-s);padding:3px 10px;border-radius:999px}
.sd-reloj{display:inline-flex;align-items:center;gap:6px;padding:6px 11px;border-radius:999px;background:#141114;color:#fff;font-size:14px;font-weight:700;font-variant-numeric:tabular-nums}
.sd-reloj svg{width:15px;height:15px}.sd-reloj small{font-size:11.5px;font-weight:600;opacity:.75}
.sd-reloj.pausa{background:#ECEAEE;color:#5d5860}.sd-reloj.poco:not(.pausa){background:#B3261E}
.sd-enun{margin:0 0 16px;font-size:19px;font-weight:650;line-height:1.38;letter-spacing:-.015em}
.sd-ops{display:grid;gap:9px}
.sd-op{display:flex;align-items:flex-start;gap:12px;width:100%;min-height:52px;text-align:left;padding:12px 14px;border-radius:16px;border:1.5px solid #E2E0E4;background:#fff;font-size:16px;line-height:1.4}
.sd-op .l{width:28px;height:28px;border-radius:9px;background:#F2F1F3;display:grid;place-items:center;font-size:13px;font-weight:750;flex:none}
.sd-op .x{flex:1;padding-top:2px}
.sd-op.sel{border-color:#141114;box-shadow:0 0 0 3px rgba(20,17,20,.06)}.sd-op.sel .l{background:#141114;color:#fff}
.sd-op:disabled{cursor:default}
.sd-op.tachada{opacity:.55;border-style:dashed}.sd-op.tachada .x{text-decoration:line-through}
.sd-op.ok{border-color:#1E7A46;background:#EAF6EF;opacity:1}.sd-op.ok .l{background:#1E7A46;color:#fff}
.sd-op.mal{border-color:#E9B4B0;background:#FDF1F0}
html.sd-contestando .t-barra{display:none}
.sd-acc{margin-top:16px}
.sd-tutor{display:flex;gap:12px;margin-top:16px;padding:15px;border-radius:18px;border:1px solid #E7E5E9;font-size:15px;line-height:1.5}
.sd-tutor .i{width:34px;height:34px;border-radius:11px;background:#fff;display:grid;place-items:center;flex:none}.sd-tutor .i svg{width:19px;height:19px}
.sd-tutor .i.lb{width:58px;height:58px;border-radius:15px;padding:2px}.sd-tutor .i.lb svg,.sd-tutor .i.lb img{width:100%;height:100%;display:block}
.sd-cupon{display:grid;gap:6px;justify-items:center;text-align:center;margin:0 0 16px;padding:16px;border-radius:16px;border:2px dashed var(--pm);background:var(--pm-s)}.sd-cupon:empty{display:none}
.sd-cupon>b{font-size:16px}.sd-cupon span{font-size:13.5px;color:#5d5860}.sd-cupon .sd-cup-c2{font-size:12px;color:#8b8790}.sd-cupon .sd-btn{margin-top:6px;width:100%}
.sd-vid{margin:8px 0 0;font-size:13.5px;color:#5d5860}
.sd-hola{display:flex;gap:14px;align-items:center}.sd-intro{margin:0 0 18px;color:#5d5860;font-size:15.5px}.sd-intro p{margin:0}.sd-lb{width:78px;flex:none}.sd-lb svg,.sd-lb img{display:block;width:100%;height:auto}
.sd-tutor>div:last-child{min-width:0;flex:1}
.sd-tutor b.t{display:block;font-size:16px;margin-bottom:4px}
.sd-tutor p{margin:0}.sd-tutor small{display:block;margin-top:8px;font-size:13px;color:#5d5860}
.sd-tutor.pista{background:#FBF6EA;border-color:#EEDFB8}.sd-tutor.pista .i{color:#8a6a2c}
.sd-tutor.bien{background:#EAF6EF;border-color:#C6E5D2}.sd-tutor.bien .i{color:#1E7A46}
.sd-tutor.sol{background:var(--pm-s);border-color:color-mix(in srgb,var(--pm) 25%,#fff)}.sd-tutor.sol .i{color:var(--pm)}
.sd-tutor ol{margin:8px 0;padding-left:20px;display:grid;gap:4px}
.sd-tutor details{margin-top:8px}.sd-tutor summary{cursor:pointer;font-weight:650;font-size:14.5px;padding:6px 0}
.sd-regla{padding:10px 12px;border-radius:12px;background:rgba(255,255,255,.75);border-left:3px solid var(--pm)}
.sd-regla span{display:block;font-size:11.5px;font-weight:750;text-transform:uppercase;letter-spacing:.06em;color:var(--pm);margin-bottom:2px}
.sd-res{list-style:none;margin:0 0 18px;padding:0;display:grid;gap:8px}
.sd-lead{display:grid;gap:8px;margin:0 0 16px;padding:16px;border-radius:16px;background:#F6F5F7;text-align:left}.sd-lead b{font-size:15.5px}.sd-lead>span{font-size:13.5px;color:#5d5860;margin-bottom:4px}
.sd-lead input:not([type=checkbox]){width:100%;min-height:46px;padding:0 14px;border-radius:12px;border:1px solid #DDD8DE;background:#fff;font:inherit;font-size:15px;color:#1a171c}
.sd-lead .sd-trampa{position:absolute;left:-9999px;width:1px;height:1px;opacity:0}
.sd-acepto{display:flex;gap:8px;align-items:flex-start;font-size:13px;color:#5d5860}.sd-acepto input{margin-top:2px}.sd-acepto a{color:inherit}
.sd-msg{margin:0;font-size:13.5px;color:#B3261E;min-height:0}.sd-msg:empty{display:none}
.sd-res li{display:grid;grid-template-columns:26px 1fr auto;gap:10px;align-items:center;padding:11px 12px;border-radius:14px;background:#F6F5F7;font-size:14.5px}
.sd-res li b{display:block;font-size:14.5px}.sd-res li small{color:#5d5860;font-size:12.5px}
.sd-res .m{width:26px;height:26px;border-radius:50%;display:grid;place-items:center;font-size:13px;font-weight:800;color:#fff}
.sd-res .m.si{background:#1E7A46}.sd-res .m.dos{background:#C8A45C}.sd-res .m.no{background:#B3261E}
.sd-res time{font-size:13px;color:#5d5860;font-variant-numeric:tabular-nums}
.sd-h3{margin:20px 0 10px;font-size:17px;letter-spacing:-.01em}
.sd-ref{display:grid;gap:8px;margin:0 0 16px}
.sd-ref div{padding:12px 14px;border-radius:14px;border:1px solid #E7E5E9;font-size:14.5px;color:#5d5860;line-height:1.45}.sd-ref b{display:block;color:#141114;font-size:15px;margin-bottom:2px}
.sd-nota{margin:0 0 14px;font-size:13.5px;color:#5d5860}
.sd-lec{margin:0 0 14px;border:1px solid #E7E5E9;border-radius:14px;background:#FAF9FB}
.sd-lec summary{cursor:pointer;padding:11px 14px;font-size:14px;color:#5d5860}.sd-lec summary b{color:#141114}
.sd-lec-t{max-height:46vh;overflow:auto;padding:0 14px 12px;font-size:15.5px;line-height:1.55;-webkit-overflow-scrolling:touch}
.sd-lec-t p{margin:0 0 10px}.sd-lec-t small{display:inline-block;min-width:20px;margin-right:4px;font-size:11.5px;font-weight:750;color:var(--pm)}
.sd-g-h{margin:0 0 10px;font-size:22px;line-height:1.2;letter-spacing:-.02em}
.sd-sin{margin:10px 0 0;text-align:center}
.sd-g-sub{display:block;margin-top:4px;font-size:15px;font-weight:600;color:#5d5860;letter-spacing:0}
.sd-g-cta{display:grid;gap:8px;margin:16px 0 6px;padding:16px;border-radius:16px;border:1.5px solid var(--pm);background:var(--pm-s)}
.sd-g-cta>b{font-size:16.5px;line-height:1.3}.sd-g-cta>span{font-size:14px;color:#5d5860}.sd-g-cta .sd-cupon{margin:4px 0 0;background:#fff}
.sd-sec{list-style:none;margin:0 0 8px;padding:0;display:grid;gap:10px}
.sd-sec li{display:grid;gap:6px}.sd-sec li>span{display:flex;justify-content:space-between;gap:10px;font-size:14.5px}.sd-sec small{color:#5d5860;font-variant-numeric:tabular-nums;white-space:nowrap}
.sd-bar{display:block;height:8px;border-radius:8px;background:#ECEAEE;overflow:hidden}.sd-bar i{display:block;height:100%;border-radius:8px}
.sd-bar .si{background:#1E7A46}.sd-bar .dos{background:#C8A45C}.sd-bar .no{background:#B3261E}
.sd-ref b small{font-weight:500;color:#5d5860;font-size:13px}
.sd-rt{display:grid;gap:8px;margin:0 0 18px;padding:16px 18px;border-radius:14px;background:var(--pm-s,#f3eef6);border:1px solid color-mix(in srgb,var(--pm,#6B2A85) 25%,#fff)}
.sd-rt>b{font-size:17px;letter-spacing:-.01em}.sd-rt>span{color:#4a4550;font-size:15px}
.sd-rt form{display:grid;gap:8px;margin-top:4px}.sd-rt input[name=nombre],.sd-rt input[name=email],.sd-rt-liga input{width:100%;box-sizing:border-box;padding:12px 14px;border:1px solid #d9d4dc;border-radius:10px;font:inherit;font-size:16px;background:#fff}
.sd-rt-bt{display:grid;gap:8px}@media(min-width:560px){.sd-rt-bt{grid-template-columns:repeat(auto-fit,minmax(150px,1fr))}}
.sd-rt-cod{margin:2px 0 0;font-size:14.5px;color:#4a4550}.sd-rt-cod b{font-family:ui-monospace,Menlo,monospace;color:#141114}
.sd-rt-tabla{list-style:none;margin:4px 0;padding:0;display:grid;gap:5px}
.sd-rt-tabla li{display:grid;grid-template-columns:24px 1fr auto;gap:10px;padding:8px 10px;border-radius:9px;background:#fff;font-size:15px}
.sd-rt-tabla li.yo{outline:2px solid var(--pm,#6B2A85)}
.sd-rt-gana{list-style:none;margin:4px 0 2px;padding:0;display:grid;gap:6px}
.sd-rt-gana li{padding:9px 12px;border-radius:10px;background:#fff;font-size:14.5px;color:#4a4550;line-height:1.4}
.sd-rt-gana b{color:#141114;font-size:14.5px}
.sd-rt-correo{display:grid;gap:8px;margin-top:6px;padding-top:12px;border-top:1px solid color-mix(in srgb,var(--pm,#6B2A85) 20%,#fff)}
.sd-rt-correo>b{font-size:15.5px}.sd-rt-correo>span{color:#4a4550;font-size:14px}
.sd-rt-liga input{color:#4a4550;font-size:14px}
.sd-g-det{margin:0 0 16px}.sd-g-det summary{cursor:pointer;font-weight:650;font-size:14.5px;padding:8px 0}.sd-g-det .sd-res{margin-top:8px}
`;

const HTML = `<section class="sd" id="sd" aria-live="polite"></section>`;

const JS = `
(()=>{
const D=window.SD,app=document.getElementById('sd'),L='ABCDE',G=!!D.gratis;
// Liga de embajador: el botón de compra conserva ?ref= (además de la cookie que deja la página)
const REF=(()=>{const r=new URLSearchParams(location.search).get('ref')||'';return /^[A-Za-z0-9_-]{2,40}$/.test(r)?'&ref='+encodeURIComponent(r):''})();
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const rico=s=>esc(s).replace(/\\*\\*(.+?)\\*\\*/g,'<b>$1</b>').replace(/\\n/g,'<br>');
const mmss=s=>{s=Math.max(0,Math.round(s));return Math.floor(s/60)+':'+('0'+s%60).slice(-2)};
const ICO={reloj:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
 foco:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.4 1 1.1 1 1.8V16h5v-.3c0-.7.4-1.4 1-1.8A6 6 0 0 0 12 3Z"/></svg>',
 ok:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.2 4.2L19 7"/></svg>',
 libro:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5zM4 20.5A2.5 2.5 0 0 0 6.5 23H20v-5"/></svg>'};
// La manada (src/simulador/lobo.js): Vorka Wolf da las pistas y un lobito festeja tus aciertos
const LB=o=>window.LOBO?LOBO.loboSVG(Object.assign({pelaje:'gris',playera:'morado'},o)):'';
const N=D.r.length,TOTAL=D.r.reduce((a,r)=>a+r.seg,0);
let i=0,st=[],reloj=null,sel=null;
// Mientras contesta y la prueba está en pantalla, la barra de compra se quita: en el celular tapaba las opciones
let curso=false,enPantalla=true;
const barra=v=>{if(v!==undefined)curso=v;document.documentElement.classList.toggle('sd-contestando',curso&&enPantalla)};
if('IntersectionObserver' in window)new IntersectionObserver(e=>{enPantalla=e[e.length-1].isIntersecting;barra()}).observe(app);
// Al pasar de pregunta: si el inicio de la tarjeta quedó arriba de la pantalla, sube solo hasta ella (nunca al inicio de la página)
const top=()=>{const r=app.getBoundingClientRect();if(r.top<0||r.top>innerHeight*.6){try{app.scrollIntoView({block:'start',behavior:'smooth'})}catch(e){app.scrollIntoView()}}};
function intro(){
  detener();barra(false);i=0;st=D.r.map(()=>({fase:'r1',s1:null,s2:null,t:0}));
  app.innerHTML=G?'<h2 class="sd-g-h">'+N+' preguntas, resultado al instante</h2>'+
   '<div class="sd-hola sd-intro"><div class="sd-lb">'+LB({mentor:true,animo:'feliz'})+'</div><p>'+esc(D.secciones)+'. Te toma unos '+Math.max(5,Math.round(TOTAL/300)*5)+' minutos. El reloj corre en cada pregunta y se pausa cuando Vorka Wolf te da una pista.</p></div>'+
   '<button class="sd-btn pm" type="button" id="sd-ir">Empezar el simulacro</button><p class="sd-nota sd-sin">Sin cuenta y sin tarjeta.</p>'
   :'<p class="sd-et sd-i">Prueba gratis · '+esc(D.examen)+'</p><h2 class="sd-i">5 preguntas reales del simulador</h2>'+
   '<div class="sd-hola sd-intro"><div class="sd-lb">'+LB({mentor:true,animo:'feliz'})+'</div><p>'+esc(D.secciones)+'. El reloj corre al ritmo del examen y solo en tu primer intento. Si fallas, Vorka Wolf te da una pista y otra oportunidad.</p></div>'+
   '<button class="sd-btn pm" type="button" id="sd-ir">Empezar la prueba</button>';
  document.getElementById('sd-ir').onclick=()=>{paso(D.reto?'reto_ini':G?'gratis_ini':'prueba_ini');pregunta();top()};
}
function relojHTML(pausa){const r=D.r[i],resta=r.seg-st[i].t;return '<span class="sd-reloj'+(resta<=15?' poco':'')+(pausa?' pausa':'')+'" role="timer" aria-label="Tiempo restante '+mmss(resta)+(pausa?', en pausa':'')+'">'+ICO.reloj+'<span>'+mmss(resta)+'</span>'+(pausa?'<small>pausa</small>':'')+'</span>'}
function pintarReloj(p){const e=document.getElementById('sd-reloj');if(e)e.innerHTML=relojHTML(p)}
function correr(){detener();let antes=Date.now();reloj=setInterval(()=>{const a=Date.now();st[i].t+=(a-antes)/1000;antes=a;
  if(st[i].t>=D.r[i].seg){st[i].t=D.r[i].seg;st[i].fase='fin';st[i].sinTiempo=true;detener();pregunta();return}pintarReloj(false)},250)}
function detener(){if(reloj){clearInterval(reloj);reloj=null}}
function pregunta(){
  barra(true);
  const r=D.r[i],s=st[i];sel=null;
  const ops=r.o.map((o,k)=>{let c='',dis=s.fase==='fin';
    if(s.s1===k&&k!==r.k){c=' tachada';dis=true}
    if(s.fase==='fin'){if(k===r.k)c=' ok';else if(s.s2===k)c=' mal'}
    return '<button type="button" class="sd-op'+c+'" role="radio" aria-checked="false" data-o="'+k+'"'+(dis?' disabled':'')+'><span class="l">'+L[k]+'</span><span class="x">'+rico(o)+'</span></button>'}).join('');
  app.innerHTML='<div class="sd-prog" role="progressbar" aria-label="Reactivo '+(i+1)+' de '+N+'" aria-valuemin="0" aria-valuemax="'+N+'" aria-valuenow="'+(i+1)+'"><i style="width:'+Math.round(100*i/N)+'%"></i></div>'+
   '<div class="sd-cab"><span>'+esc(r.s)+' · <b>'+(i+1)+'</b> de '+N+'</span><span id="sd-reloj"></span></div>'+
   lectura(r)+'<span class="sd-tema">'+esc(r.t)+'</span><h3 class="sd-enun" style="margin-top:12px">'+rico(r.e)+'</h3>'+
   '<div class="sd-ops" role="radiogroup" aria-label="Opciones">'+ops+'</div><div id="sd-tutor">'+tutor()+'</div>'+
   (s.fase==='fin'?'':'<div class="sd-acc"><button class="sd-btn" type="button" id="sd-conf" disabled>'+(s.fase==='r2'?'Confirmar segundo intento':'Confirmar respuesta')+'</button></div>');
  pintarReloj(s.fase!=='r1');
  if(s.fase==='r1')correr();else detener();
}
// Reactivos de lectura (simulacro gratis): el texto va arriba, con sus párrafos numerados
function lectura(r){const x=r.x&&D.lec&&D.lec[r.x];if(!x)return '';
  return '<details class="sd-lec" open><summary>Lee el texto'+(x.t?': <b>'+esc(x.t)+'</b>':'')+'</summary><div class="sd-lec-t">'+x.p.map((p,k)=>'<p><small>'+(k+1)+'</small>'+rico(p)+'</p>').join('')+'</div></details>'}
function tutor(){
  const r=D.r[i],s=st[i];
  if(s.fase==='r1')return '';
  if(s.fase==='r2')return '<div class="sd-tutor pista" role="status"><div class="i lb">'+LB({mentor:true,animo:'pensando'})+'</div><div><b class="t">Todavía no. Pista de Vorka Wolf</b><p>'+rico(r.p)+'</p><small>Tienes un intento más. El reloj está en pausa.</small></div></div>';
  const ok=s.s1===r.k||s.s2===r.k,t=s.s1===r.k?'¡Correcto a la primera!':s.s2===r.k?'Bien, lo lograste en el segundo intento':s.sinTiempo?'Se acabó el tiempo en este reactivo':'Esta era la respuesta correcta';
  const cara=s.s1===r.k?LB({animo:'festejo'}):s.s2===r.k?LB({animo:'feliz'}):LB({mentor:true,animo:s.sinTiempo?'sorprendido':'tranquilo'});
  return '<div class="sd-tutor '+(ok?'bien':'sol')+'" role="status"><div class="i lb">'+cara+'</div><div><b class="t">'+t+'</b><p>Respuesta: <b>'+L[r.k]+') '+rico(r.o[r.k])+'</b></p>'+
   '<details'+(s.s1===r.k?'':' open')+'><summary>Solución paso a paso</summary><ol>'+r.pa.map(x=>'<li>'+rico(x)+'</li>').join('')+'</ol><div class="sd-regla"><span>La regla</span>'+rico(r.rg)+'</div></details>'+(r.v?'<p class="sd-vid">▶ En el simulador este tema trae su video explicado: <b>'+esc(r.v.t)+'</b> ('+mmss(r.v.d)+')</p>':'')+'</div></div>'+
   '<div class="sd-acc"><button class="sd-btn" type="button" id="sd-sig">'+(i<N-1?'Siguiente':G?'Ver mi resultado':'Ver mi mini reporte')+'</button></div>';
}
app.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled)return;
  if(b.dataset.o!==undefined){sel=+b.dataset.o;app.querySelectorAll('.sd-op').forEach(x=>{x.classList.toggle('sel',x===b);x.setAttribute('aria-checked',x===b)});const c=document.getElementById('sd-conf');if(c)c.disabled=false}
  else if(b.id==='sd-conf'&&sel!==null){const r=D.r[i],s=st[i];
    if(s.fase==='r1'){s.s1=sel;s.fase=sel===r.k?'fin':'r2';detener()}else if(s.fase==='r2'){s.s2=sel;s.fase='fin'}
    pregunta();const t=document.getElementById('sd-tutor');if(t&&t.firstChild)t.scrollIntoView({behavior:'smooth',block:'nearest'})}
  else if(b.id==='sd-sig'){i++;if(i<N){pregunta();top()}else{reporte();top()}}
  else if(b.id==='sd-otra'){if(G){location.replace(location.pathname+'?otro='+Date.now()+'#sd');return}intro();top()}
});
// Al terminar: el formulario manda el resultado al seguimiento (POST /api/simulador/prueba, src/simulador/seguimiento.js)
app.addEventListener('submit',function(e){var f=e.target.closest('#sd-lead');if(!f)return;e.preventDefault();var m=f.querySelector('.sd-msg'),b=f.querySelector('button');
  function msg(t,ok){m.textContent=t;m.className='sd-msg'+(ok?' ok':'')}
  if(!f.nombre.value.trim())return msg('Escribe tu nombre.');if(!f.email.checkValidity()||!f.email.value)return msg('Escribe un correo válido.');if(!f.acepto.checked)return msg('Acepta el aviso de privacidad para mandártelo.');
  b.disabled=true;b.textContent='Enviando…';
  var res=D.r.map(function(r,k){var s=st[k];return {s:r.s,t:r.t,c:r.c,ok:s.s1===r.k?1:s.s2===r.k?2:0}});
  fetch('/api/simulador/prueba',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({app:String(D.ruta).split('/')[1],simulacro:G,nombre:f.nombre.value,email:f.email.value,whatsapp:f.whatsapp.value,sitio:f.sitio.value,acepto:true,resultados:res})})
  .then(function(r){return r.json().then(function(j){return {ok:r.ok,j:j}})}).then(function(x){if(x.ok){f.innerHTML='<b>¡Listo! Revisa tu correo.</b><span>Si no lo ves en unos minutos, busca en spam o promociones.</span>'}else{msg((x.j&&x.j.error)||'No pudimos mandarlo. Intenta de nuevo.');b.disabled=false;b.textContent='Mándamelo'}})
  .catch(function(){msg('Sin conexión. Intenta de nuevo.');b.disabled=false;b.textContent='Mándamelo'});
});
// Cupón de la prueba: 15 % por 24 horas, uno por navegador mientras siga vigente (POST /api/simulador/prueba/codigo).
// Se aplica solo (dic 2026): se guarda como vorka_cupon (el formulario de compra de cualquier página lo prellena y lo aplica)
// y todos los botones de compra del resultado llevan ?cupon=. La persona no tiene que copiar nada.
const APP=String(D.ruta).split('/')[1],K_CUP='sd_cupon_'+APP;
// Embudo (dic 2026): cuenta anónima por día, simulador y paso (src/simulador/embudo.js). Sin datos de la persona.
function paso(p){try{const b=JSON.stringify({app:APP,paso:p});if(!(navigator.sendBeacon&&navigator.sendBeacon('/api/simulador/paso',new Blob([b],{type:'application/json'}))))fetch('/api/simulador/paso',{method:'POST',headers:{'content-type':'application/json'},body:b,keepalive:true}).catch(()=>{})}catch(e){}}
function conCupon(h,c){return /[?&]cupon=/.test(h)?h:h.replace(/(\\?plan=paquete)/,'$1&cupon='+encodeURIComponent(c))}
function cupon(){
  const caja=document.getElementById('sd-cupon');if(!caja)return;
  let iv=null;
  const pinta=c=>{const fin=Date.parse(c.hasta);
    try{localStorage.setItem('vorka_cupon',JSON.stringify({c:c.codigo,t:Date.now()}))}catch(e){}
    // Los botones de compra del resultado ya llevan el código; si hay botón principal debajo, la caja no pone otro
    app.querySelectorAll('a[href*="?plan=paquete"]').forEach(a=>{a.href=conCupon(a.getAttribute('href'),c.codigo)});
    const cta=caja.parentNode.querySelector('#sd-cupon + a.sd-btn.pm');
    if(cta)cta.textContent='Comprar con mi '+c.pct+' % de descuento';
    caja.innerHTML='<b>✓ Tu '+c.pct+' % ya está aplicado</b><span>Por terminar '+(G?'el simulacro':'la prueba')+'. Se aplica solo al comprar el simulador completo: vale <b id="sd-cup-t" class="num"></b> más (24 horas) y un solo uso.</span>'+
      (cta?'':'<a class="sd-btn pm" href="'+D.ruta+'?plan=paquete&cupon='+encodeURIComponent(c.codigo)+REF+'#comprar" target="_top">Comprar con mi '+c.pct+' % de descuento</a>')+
      '<small class="sd-cup-c2">Tu código, por si lo necesitas: '+esc(c.codigo)+'</small>';
    const tick=()=>{const s=Math.max(0,Math.round((fin-Date.now())/1000));const t=document.getElementById('sd-cup-t');if(!t){clearInterval(iv);return}
      t.textContent=Math.floor(s/3600)+':'+('0'+Math.floor(s%3600/60)).slice(-2)+':'+('0'+s%60).slice(-2);if(!s){clearInterval(iv);caja.innerHTML='<p class="sd-nota">Tu descuento ya venció.</p>'}};
    iv=setInterval(tick,1000);tick()};
  let c=null;try{c=JSON.parse(localStorage.getItem(K_CUP)||'null')}catch(e){}
  if(c&&Date.parse(c.hasta)>Date.now()+60e3)return pinta(c);
  fetch('/api/simulador/prueba/codigo',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({app:APP})})
    .then(r=>r.ok?r.json():null).then(j=>{if(!j||!j.codigo){caja.remove();return}try{localStorage.setItem(K_CUP,JSON.stringify(j))}catch(e){}pinta(j)}).catch(()=>caja.remove());
}
function reporte(){
  detener();barra(false);if(G)return reporteGratis();
  const a1=st.filter((s,k)=>s.s1===D.r[k].k).length,a2=st.filter((s,k)=>s.s1!==D.r[k].k&&s.s2===D.r[k].k).length;
  const fallas=[];D.r.forEach((r,k)=>{if(st[k].s1!==r.k&&!fallas.some(f=>f.t===r.t))fallas.push(r)});
  app.innerHTML='<div class="sd-hola"><div class="sd-lb">'+LB({animo:a1===N?'festejo':a1+a2>=2?'feliz':'pensando'})+'</div><div><p class="sd-et">Así te fue</p><h2>'+(a1===N?'Las '+N+' a la primera':a1+' de '+N+' a la primera'+(a2?', '+a2+' con la pista':''))+'</h2></div></div>'+
   '<ul class="sd-res">'+D.r.map((r,k)=>{const s=st[k],c=s.s1===r.k?'si':s.s2===r.k?'dos':'no';return '<li><span class="m '+c+'" aria-label="'+(c==='si'?'A la primera':c==='dos'?'En el segundo intento':'Fallada')+'">'+(c==='si'?'✓':c==='dos'?'2':'✕')+'</span><span><b>'+esc(r.s)+'</b><small>'+esc(r.t)+'</small></span><time>'+mmss(s.t)+'</time></li>'}).join('')+'</ul>'+
   (fallas.length?'<h3 class="sd-h3">Qué reforzar</h3><div class="sd-ref">'+fallas.map(r=>'<div><b>'+esc(r.t)+'</b>'+esc(r.c)+'</div>').join('')+'</div>':'')+
   '<div class="sd-cupon" id="sd-cupon" role="status"></div>'+
   (D.retoPct?'<div class="sd-rt"><b>Reta a tus amigos</b><span>Haz el simulacro gratis de 10 preguntas y mándales tu liga: contestan tus mismas preguntas y ven quién sacó más.</span>'+
    '<ul class="sd-rt-gana"><li><b>Tus amigos</b> pagan '+D.retoPct+' % menos con tu código.</li><li><b>Tú</b> ganas el simulador completo cuando '+D.retoPremio+' compran.</li></ul>'+
    '<a class="sd-btn" id="sd-a-reto" href="'+D.ruta+'gratis/" target="_top">Hacer mis 10 y retar</a></div>':'')+
   '<p class="sd-nota">'+esc(D.mas)+' Adentro armas tu propio lobito, que te acompaña con tu racha de días y tus logros.</p>'+
   '<form class="sd-lead" id="sd-lead" novalidate><b>¿Te mandamos tu resultado y un plan de 7 días?</b><span>Gratis, a tu correo, con un consejo para lo que más te conviene reforzar.</span>'+
   '<input name="nombre" placeholder="Tu nombre" autocomplete="name" maxlength="80"><input name="email" type="email" inputmode="email" placeholder="Tu correo" autocomplete="email" maxlength="254"><input name="whatsapp" type="tel" inputmode="tel" placeholder="WhatsApp (opcional)" maxlength="20">'+
   '<input name="sitio" class="sd-trampa" tabindex="-1" autocomplete="off" aria-hidden="true">'+
   '<label class="sd-acepto"><input type="checkbox" name="acepto"><span>Acepto el <a href="/privacidad/" target="_blank">aviso de privacidad</a> y que me escriban por correo.</span></label>'+
   '<button class="sd-btn" type="submit">Mándamelo</button><p class="sd-msg" role="status"></p></form>'+
   '<a class="sd-btn sd-sec" href="'+D.ruta+'?plan=paquete'+REF+'#comprar" target="_top">Ver los planes</a><button class="sd-btn sd-sec" type="button" id="sd-otra">Volver a empezar</button>';
  cupon();paso('prueba_fin');const ar=document.getElementById('sd-a-reto');if(ar)ar.addEventListener('click',()=>paso('prueba_a_reto'));
}
// Simulacro gratis: aciertos por sección, qué reforzar y la invitación a comprar arriba de todo lo demás
function reporteGratis(){
  const a1=st.filter((s,k)=>s.s1===D.r[k].k).length,a2=st.filter((s,k)=>s.s1!==D.r[k].k&&s.s2===D.r[k].k).length;
  const sec=[];D.r.forEach((r,k)=>{let x=sec.find(y=>y.s===r.s);if(!x)sec.push(x={s:r.s,n:0,a:0});x.n++;if(st[k].s1===r.k)x.a++});
  const flojas=sec.filter(x=>x.a/x.n<.7).sort((p,q)=>p.a/p.n-q.a/q.n);
  const fallas=[];D.r.forEach((r,k)=>{if(st[k].s1!==r.k&&!fallas.some(f=>f.t===r.t))fallas.push(r)});
  const pct=Math.round(100*a1/N);
  app.innerHTML='<div class="sd-hola"><div class="sd-lb">'+LB({animo:pct>=80?'festejo':pct>=50?'feliz':'pensando'})+'</div><div><p class="sd-et">Tu resultado · '+esc(D.examen)+'</p><h2>'+a1+' de '+N+' a la primera'+(a2?'<small class="sd-g-sub">y '+a2+' más con la pista de Vorka Wolf</small>':'')+'</h2></div></div>'+
   '<div class="sd-rt" id="sd-reto"></div>'+
   '<div class="sd-g-cta"><b>'+(flojas.length?'Lo que te faltó se practica con el simulador completo':'Vas bien: ahora pruébate con el examen completo')+'</b><span>'+esc(D.mas)+'</span>'+
   '<div class="sd-cupon" id="sd-cupon" role="status"></div><a class="sd-btn pm" href="'+D.ruta+'?plan=paquete'+REF+'#comprar" target="_top">'+esc(D.cta||'Quiero el simulador completo')+'</a></div>'+
   '<h3 class="sd-h3">Por sección</h3><ul class="sd-sec">'+sec.map(x=>{const p=Math.round(100*x.a/x.n);return '<li><span><b>'+esc(x.s)+'</b><small>'+x.a+' de '+x.n+'</small></span><i class="sd-bar"><i class="'+(p>=70?'si':p>=40?'dos':'no')+'" style="width:'+Math.max(4,p)+'%"></i></i></li>'}).join('')+'</ul>'+
   (fallas.length?'<h3 class="sd-h3">Qué reforzar</h3><div class="sd-ref">'+fallas.slice(0,4).map(r=>'<div><b>'+esc(r.t)+' <small>· '+esc(r.s)+'</small></b>'+esc(r.c)+'</div>').join('')+'</div>':'')+
   '<details class="sd-g-det"><summary>Ver pregunta por pregunta</summary><ul class="sd-res">'+D.r.map((r,k)=>{const s=st[k],c=s.s1===r.k?'si':s.s2===r.k?'dos':'no';return '<li><span class="m '+c+'" aria-label="'+(c==='si'?'A la primera':c==='dos'?'En el segundo intento':'Fallada')+'">'+(c==='si'?'✓':c==='dos'?'2':'✕')+'</span><span><b>'+(k+1)+'. '+esc(r.s)+'</b><small>'+esc(r.t)+'</small></span><time>'+mmss(s.t)+'</time></li>'}).join('')+'</ul></details>'+
   '<form class="sd-lead" id="sd-lead" novalidate><b>¿Te mandamos tu resultado y un plan de 7 días?</b><span>Es opcional. Te llega a tu correo con un consejo para lo que más te conviene reforzar.</span>'+
   '<input name="nombre" placeholder="Tu nombre" autocomplete="name" maxlength="80"><input name="email" type="email" inputmode="email" placeholder="Tu correo" autocomplete="email" maxlength="254"><input name="whatsapp" type="tel" inputmode="tel" placeholder="WhatsApp (opcional)" maxlength="20">'+
   '<input name="sitio" class="sd-trampa" tabindex="-1" autocomplete="off" aria-hidden="true">'+
   '<label class="sd-acepto"><input type="checkbox" name="acepto"><span>Acepto el <a href="/privacidad/" target="_blank">aviso de privacidad</a> y que me escriban por correo.</span></label>'+
   '<button class="sd-btn" type="submit">Mándamelo</button><p class="sd-msg" role="status"></p></form>'+
   (D.reto?'<a class="sd-btn sd-sec" href="'+D.ruta+'gratis/">Crear mi propio reto con preguntas nuevas</a>':'<button class="sd-btn sd-sec" type="button" id="sd-otra">Hacer otro simulacro con preguntas nuevas</button>');
  if(D.reto){const cc=document.getElementById('sd-cupon');if(cc)cc.remove()}else cupon();retoBloque(a1,a2);paso(D.reto?'reto_fin':'gratis_fin');
}
// Reto Vorka (src/simulador/reto.js): retar a los amigos con estas mismas preguntas, o ver tu lugar en el reto de alguien.
// Quien crea el reto solo escribe su nombre; después comparte y, si quiere su premio, deja su correo (POST /api/reto/<id>/correo).
// Sus retos se guardan en este navegador (vorka-retos) para volver a ver su tabla en la misma liga.
function retoBloque(a1,a2){
  const c=document.getElementById('sd-reto');if(!c)return;
  if(!D.reto&&!D.semilla){c.remove();return}
  const seg=Math.round(st.reduce((t,s)=>t+s.t,0));
  const wa=t=>'https://wa.me/?text='+encodeURIComponent(t);
  const compartir=(liga,texto)=>'<div class="sd-rt-bt"><a class="sd-btn pm" href="'+wa(texto+' '+liga)+'" target="_blank" rel="noopener">Mandar por WhatsApp</a><button class="sd-btn sd-sec" type="button" data-copiar="'+esc(texto+' '+liga)+'">Copiar liga</button>'+
    (navigator.share?'<button class="sd-btn sd-sec" type="button" data-compartir="'+esc(liga)+'" data-texto="'+esc(texto)+'">Más opciones</button>':'')+'</div>'+
    '<div class="sd-rt-liga"><input readonly value="'+esc(liga)+'" aria-label="Liga del reto"></div>';
  const ganan='<ul class="sd-rt-gana"><li><b>Tus amigos</b> pagan '+D.retoPct+' % menos con tu código.</li><li><b>Tú</b> ganas el simulador completo cuando '+D.retoPremio+' compran.</li></ul>';
  const correoForm='<form id="sd-rc" class="sd-rt-correo" novalidate><b>¿A qué correo te mandamos tu premio?</b><span>Solo lo usamos para eso y nunca se ve en la tabla.</span>'+
    '<input name="email" type="email" inputmode="email" placeholder="Tu correo" autocomplete="email" maxlength="254">'+
    '<label class="sd-acepto"><input type="checkbox" name="acepto"><span>Acepto el <a href="/privacidad/" target="_blank">aviso de privacidad</a>.</span></label>'+
    '<button class="sd-btn" type="submit">Guardar mi correo</button><p class="sd-msg" role="status"></p></form>';
  if(D.reto){
    c.innerHTML='<b>¿Le ganaste a '+esc(D.reto.de)+'?</b><span>Escribe tu nombre para ver tu lugar en la tabla.</span>'+
     '<form id="sd-rf" novalidate><input name="nombre" placeholder="Tu nombre" autocomplete="given-name" maxlength="40"><button class="sd-btn pm" type="submit">Ver mi lugar</button><p class="sd-msg" role="status"></p></form>';
  }else{
    c.innerHTML='<b>Reta a tus amigos</b><span>Les mandas una liga, contestan tus mismas '+N+' preguntas y ven quién sacó más.</span>'+ganan+
     '<form id="sd-rf" novalidate><input name="nombre" placeholder="Tu nombre" autocomplete="given-name" maxlength="40"><button class="sd-btn pm" type="submit">Crear mi reto</button><p class="sd-msg" role="status"></p></form>';
  }
  c.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
    if(b.dataset.copiar!==undefined){const t=b.dataset.copiar;(navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(()=>{b.textContent='¡Copiada!'}).catch(()=>{const i=c.querySelector('.sd-rt-liga input');if(i){i.select()}})}
    if(b.dataset.compartir!==undefined){navigator.share({title:'Reto Vorka',text:b.dataset.texto,url:b.dataset.compartir}).catch(()=>{})}});
  const enviar=(url,body)=>fetch(url,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body)}).then(r=>r.json().then(j=>({ok:r.ok,j:j})));
  c.addEventListener('submit',e=>{e.preventDefault();const f=e.target,m=f.querySelector('.sd-msg'),b=f.querySelector('button[type=submit]');
    const msg=t=>{m.textContent=t;m.className='sd-msg'};
    if(f.id==='sd-rc'){
      const email=f.email.value.trim();
      if(!email||!f.email.checkValidity())return msg('Escribe un correo válido.');
      if(!f.acepto.checked)return msg('Acepta el aviso de privacidad para mandarte tu premio.');
      b.disabled=true;b.textContent='Guardando…';
      enviar('/api/reto/'+f.dataset.id+'/correo',{llave:f.dataset.llave,email:email,acepto:true}).then(x=>{
        if(!x.ok){msg((x.j&&x.j.error)||'No se pudo. Intenta de nuevo.');b.disabled=false;b.textContent='Guardar mi correo';return}
        f.outerHTML='<p class="sd-rt-cod">Listo. Cuando '+D.retoPremio+' compren con tu código te mandamos tu simulador a '+esc(email)+'.</p>';
      }).catch(()=>{msg('Sin conexión. Intenta de nuevo.');b.disabled=false;b.textContent='Guardar mi correo'});
      return;
    }
    if(f.nombre.value.trim().length<2)return msg('Escribe tu nombre.');
    b.disabled=true;b.textContent=D.reto?'Buscando tu lugar…':'Creando tu reto…';
    const url=D.reto?'/api/reto/'+D.reto.id+'/jugar':'/api/reto';
    const body=D.reto?{nombre:f.nombre.value,aciertos:a1,a2:a2,segundos:seg}:{app:APP,semilla:D.semilla,nombre:f.nombre.value,aciertos:a1,a2:a2,segundos:seg};
    enviar(url,body).then(x=>{
      if(!x.ok){msg((x.j&&x.j.error)||'No se pudo. Intenta de nuevo.');b.disabled=false;b.textContent=D.reto?'Ver mi lugar':'Crear mi reto';return}
      const j=x.j;
      if(D.reto){
        const liga=location.origin+location.pathname;
        const yo=j.tabla.findIndex(t=>t.yo),cr=j.tabla.findIndex(t=>t.creador);
        const titulo=j.lugar===1?'¡Vas en primer lugar!':(yo>=0&&cr>=0&&yo<cr)?'¡Le ganaste a '+esc(D.reto.de)+'!':'Quedaste en el lugar '+j.lugar+' de '+j.total;
        c.innerHTML='<b>'+titulo+'</b>'+(j.lugar===1?'<span>De '+j.total+' que lo han jugado.</span>':(yo>=0&&cr>=0&&yo<cr)?'<span>Vas en el lugar '+j.lugar+' de '+j.total+'.</span>':'')+
         '<ol class="sd-rt-tabla">'+j.tabla.map((t,k)=>'<li'+(t.yo?' class="yo"':'')+'><span class="num">'+(k+1)+'</span><b>'+esc(t.n)+(t.yo?' (tú)':'')+'</b><span class="num">'+t.a+' de '+N+'</span></li>').join('')+'</ol>'+
         (j.codigo?'<p class="sd-rt-cod">Con el código <b>'+esc(j.codigo)+'</b> pagas '+j.pct+' % menos el simulador completo.</p>':'')+
         '<span>Pásalo a alguien más:</span>'+compartir(liga,'Quedé en el lugar '+j.lugar+' de '+j.total+' en el reto de '+D.reto.de+' ('+D.examen+'). ¿Me ganas?')+
         '<a class="sd-btn sd-sec" href="'+D.ruta+'gratis/">Crear mi propio reto</a>';
      }else{
        try{const k='vorka-retos',l=JSON.parse(localStorage.getItem(k)||'[]').filter(r=>r.id!==j.id);l.unshift({id:j.id,llave:j.llave,examen:D.examen,aciertos:a1,creado:Date.now()});localStorage.setItem(k,JSON.stringify(l.slice(0,20)))}catch(_){}
        c.innerHTML='<b>Tu reto está listo</b><span>Mándalo al grupo de tus amigos o del salón. Quien lo conteste aparece en tu tabla.</span>'+
         compartir(j.liga,'Saqué '+a1+' de '+N+' en el simulacro '+D.examen+'. ¿Me ganas? Son mis mismas '+N+' preguntas, gratis y sin cuenta:')+
         correoForm.replace('id="sd-rc"','id="sd-rc" data-id="'+j.id+'" data-llave="'+j.llave+'"')+
         '<p class="sd-rt-cod">Abre tu liga cuando quieras para ver tu tabla y cuántos llevan.</p>';
      }
    }).catch(()=>{msg('Sin conexión. Intenta de nuevo.');b.disabled=false;b.textContent=D.reto?'Ver mi lugar':'Crear mi reto'});
  });
}
intro();
})();`;

// El simulacro gratis de 10 preguntas (src/simulador/gratis.js) usa este mismo motor con D.gratis = true
export const MOTOR = { CSS, HTML, JS: LOBO_JS + JS };
// data: { examen, secciones (texto), r: [reactivos], ruta, mas (qué trae el simulador completo) }
function demo({ examen, nombre, titulo, texto, data }) {
  return {
    titulo, texto,
    prueba: ['El cronómetro al ritmo del examen real, que se pausa mientras lees la pista', 'Si fallas, el tutor te da una pista y otro intento; luego, la solución paso a paso', 'Al final, cómo te fue, qué tema reforzar y un 15 % de descuento por 24 horas'],
    cta: `Quiero el ${nombre}`,
    css: CSS, html: HTML,
    js: `window.SD=${JSON.stringify({ examen, ...data, retoPct: RETO.pct, retoPremio: RETO.premioCompras }).replace(/</g, '\\u003c')};` + LOBO_JS + JS,
  };
}
// Lo que trae el simulador completo (sin el tamaño del banco: decisión de Brandon, nov 2026)
export const mas = () => 'En el simulador tienes este mismo tutor en cada pregunta, preguntas distintas en cada intento, exámenes como el real, el medidor de preparación y tu reporte por tema.';

// PAA: el ritmo de cada sección es el de su simulacro (banco.js › SECCIONES: minutos ÷ reactivos)
const NOM_PAA = Object.fromEntries(SECCIONES_PAA.map(s => [s.id, s.nombre]));
const SEG_PAA = Object.fromEntries(SECCIONES_PAA.map(s => [s.id, s.minutos * 60 / s.reactivos]));
const paa = demo({ examen: 'PAA', nombre: 'Simulador PAA',
  titulo: 'Contesta 5 preguntas tipo PAA con cronómetro y tutor.',
  texto: 'Preguntas reales del banco del simulador: Lectura, Redacción, Matemáticas e Inglés. Si fallas, el tutor te da una pista; al final ves qué reforzar.',
  data: { secciones: 'Lectura, Redacción, Matemáticas e Inglés', ruta: '/simulador-paa/', mas: mas('simulador-paa'),
    r: tomar({ R: REACTIVOS_PAA, T: TEMAS_PAA }, ['L4-voc-7', 'R-ort-4', 'M2-ari-3', 'E2-str-5', 'M3-ari-1'], NOM_PAA, s => SEG_PAA[s], 'simulador-paa') } });

// UNAM: 1.5 min por reactivo (unam.js › MIN_POR_REACTIVO: 120 reactivos en 3 horas)
const unam = demo({ examen: 'UNAM', nombre: 'Simulador UNAM',
  titulo: 'Contesta 5 preguntas del examen UNAM con cronómetro.',
  texto: 'Preguntas reales del banco del simulador, al ritmo del examen: 1.5 minutos por reactivo. Si fallas, el tutor te da una pista.',
  data: { secciones: 'Matemáticas, Física, Español, Química y Biología', ruta: '/simulador-unam/', mas: mas('simulador-unam'),
    r: tomar(juntar([U_MAT, U_FIS, U_ESP, U_QUI, U_BIO]), ['U-mat-3', 'U-fis-1', 'U-esp-42', 'U-qui-20', 'U-bio-14'],
      { matematicas: 'Matemáticas', fisica: 'Física', espanol: 'Español', quimica: 'Química', biologia: 'Biología' }, () => 90) } });

// ECOEMS: minutos ÷ reactivos de cada materia en el examen (ecoems.js › MATERIA: 22 min para 16 en las habilidades, 17 para 12)
const SEG_ECOEMS = { habilidad_verbal: 22 * 60 / 16, habilidad_matematica: 22 * 60 / 16, biologia: 17 * 60 / 12, matematicas: 17 * 60 / 12, quimica: 17 * 60 / 12 };
const ecoems = demo({ examen: 'ECOEMS', nombre: 'Simulador ECOEMS',
  titulo: 'Contesta 5 preguntas tipo ECOEMS con cronómetro.',
  texto: 'Preguntas reales del banco del simulador: habilidad verbal, habilidad matemática y Biología. Si fallas, el tutor te da una pista.',
  data: { secciones: 'Habilidad verbal, habilidad matemática, Matemáticas, Biología y Química', ruta: '/simulador-ecoems/', mas: mas('simulador-ecoems'),
    r: tomar(juntar([E_HV, E_HM, E_BIO, E_MAT, E_QUI]), ['E-hv-23', 'E-hm-7', 'E-mat-4', 'E-bio-7', 'E-qui-14'],
      { habilidad_verbal: 'Habilidad verbal', habilidad_matematica: 'Habilidad matemática', biologia: 'Biología', matematicas: 'Matemáticas', quimica: 'Química' }, s => SEG_ECOEMS[s]) } });

// Prepa UG (EXANI-I, 3 opciones): minutos ÷ reactivos de cada área (prepa-ug.js › AREA)
const SEG_UG = { redaccion_indirecta: 51 * 60 / 30, pensamiento_matematico: 67 * 60 / 40, pensamiento_cientifico: 51 * 60 / 30, ingles: 50 * 60 / 30 };
const prepaUg = demo({ examen: 'prepa UG (EXANI-I)', nombre: 'Simulador prepa UG',
  titulo: 'Contesta 5 preguntas tipo EXANI-I con cronómetro.',
  texto: 'Preguntas reales del banco del simulador para la prepa de la UG: Redacción indirecta, Pensamiento matemático y Pensamiento científico.',
  data: { secciones: 'Redacción indirecta, Pensamiento matemático, Pensamiento científico e Inglés', ruta: '/simulador-prepa-ug/', mas: mas('simulador-prepa-ug'),
    r: tomar(juntar([G_RED, G_MAT, G_USO, G_CIE, G_ING]), ['UG-red-47', 'UG-mat-38', 'UG-cie-14', 'UG-ing-56', 'UG-mat-39'],
      { redaccion_indirecta: 'Redacción indirecta', pensamiento_matematico: 'Pensamiento matemático', pensamiento_cientifico: 'Pensamiento científico', ingles: 'Inglés' }, s => SEG_UG[s]) } });

// EXANI-II: 168 reactivos en 4.5 h (exani-ii.js › MIN_POR_REACTIVO), parejo en todas las secciones
const exani = demo({ examen: 'EXANI-II', nombre: 'Simulador EXANI-II',
  titulo: 'Contesta 5 preguntas tipo EXANI-II con cronómetro.',
  texto: 'Preguntas reales del banco del simulador: Redacción indirecta, Pensamiento matemático y un módulo de Biología. Si fallas, el tutor te da una pista.',
  data: { secciones: 'Redacción indirecta, Pensamiento matemático y Biología', ruta: '/simulador-exani-ii/', mas: mas('simulador-exani-ii'),
    r: tomar(juntar([X_RED, X_MAT, X_BIO]), ['EX2-red-26', 'EX2-mat-5', 'EX2-bio-3', 'EX2-mat-16', 'EX2-bio-22'],
      { redaccion_indirecta: 'Redacción indirecta', pensamiento_matematico: 'Pensamiento matemático', biologia: 'Biología' }, () => 270 * 60 / 168) } });

// EXCOBA: «en promedio, tienes un minuto para contestar cada pregunta» (excoba.js › MIN_POR_REACTIVO)
const excoba = demo({ examen: 'EXCOBA', nombre: 'Simulador EXCOBA',
  titulo: 'Contesta 5 preguntas tipo EXCOBA con cronómetro.',
  texto: 'Preguntas reales del banco del simulador: Matemáticas de primaria, Español y Ciencias naturales de secundaria. Si fallas, el tutor te da una pista.',
  data: { secciones: 'Matemáticas de primaria, Español y Ciencias naturales de secundaria', ruta: '/simulador-excoba/', mas: mas('simulador-excoba'),
    r: tomar(juntar([C_PM, C_SE, C_SN]), ['EXC-pm-4', 'EXC-se-15', 'EXC-sn-3', 'EXC-pm-31', 'EXC-se-14'],
      { pri_matematicas: 'Matemáticas (primaria)', sec_espanol: 'Español (secundaria)', sec_ciencias_naturales: 'Ciencias naturales (secundaria)' }, () => 60) } });

// IPN: 140 reactivos en 3 horas (ipn.js); su banco usa los reactivos de la UNAM en las materias del IPN
const ipn = demo({ examen: 'IPN', nombre: 'Simulador IPN',
  titulo: 'Contesta 5 preguntas tipo IPN con cronómetro.',
  texto: 'Preguntas reales del banco del simulador: Matemáticas, Física y Química, al ritmo del examen. Si fallas, el tutor te da una pista.',
  data: { secciones: 'Matemáticas, Física, Química y Biología', ruta: '/simulador-ipn/', mas: mas('simulador-ipn'),
    r: tomar(juntar([U_MAT, U_FIS, U_QUI, U_BIO]), ['U-mat-3', 'U-fis-1', 'U-qui-4', 'U-bio-14', 'U-mat-29'],
      { matematicas: 'Matemáticas', fisica: 'Física', quimica: 'Química', biologia: 'Biología' }, () => 180 * 60 / 140) } });

export default { paa, unam, ecoems, 'prepa-ug': prepaUg, 'exani-ii': exani, excoba, ipn };
