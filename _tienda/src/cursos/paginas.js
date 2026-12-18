// Vorka Learn · Cursos: páginas (catálogo, ficha del curso, reproductor y Mis cursos). Diseño v3 con los tokens de tienda.css
// (cambian solos en tema oscuro). Clases con prefijo cu- para no chocar con la tienda ni con Learn.
import { pagina, esc } from '../paginas.js';
import { pesos } from '../util.js';
import { FLECHA } from '../marco.generado.js';
import { listaCursos, leccionGratis, minutosDe } from './catalogo.js';
import { mapaCurso, unidadesDeNivel, diaDeUnidad } from './acceso.js';

export const BASE = '/learn/cursos';
const rutaCurso = c => `${BASE}/${c.slug}/`;
const rutaClase = (c, id) => `${BASE}/${c.slug}/clase/${id}/`;
const ENTRAR = { url: `${BASE}/mis-cursos/`, app: 'Mis cursos', texto: 'Mis cursos' };

const ico = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const I = {
  candado: ico('<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>'),
  reloj: ico('<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>'),
  check: ico('<path d="M5 12.5l4.5 4.5L19 7.5"/>'),
  play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M8 5.5v13l11-6.5z"/></svg>',
  cam: ico('<rect x="3" y="6.5" width="13" height="11" rx="2.5"/><path d="M16 10.5l5-3v9l-5-3"/>'),
  medalla: ico('<circle cx="12" cy="15" r="5"/><path d="M8.5 3.5L12 10l3.5-6.5M12 13v4M10.5 15h3"/>'),
  doc: ico('<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4M9 12h6M9 16h6"/>'),
  escudo: ico('<path d="M12 3l8 3v6c0 4.5-3.4 8.2-8 9-4.6-.8-8-4.5-8-9V6z"/><path d="M8.5 12l2.5 2.5 4.5-5"/>'),
};
const fechaLarga = s => new Date(`${s}T12:00:00Z`).toLocaleDateString('es-MX', { day: 'numeric', month: 'long', timeZone: 'UTC' });
const horas = c => { const m = c.unidades.filter(u => !u.avanzada).reduce((s, u) => s + minutosDe(u), 0); return `${Math.round(m / 6) / 10} h`; };
const sinMXN = cent => pesos(cent).replace(' MXN', '');

// ---------- estilos ----------
const CSS = `<style>
.cu{--cu-r:22px}
.cu-sec{padding:clamp(56px,8vw,104px) 0}
.cu-sec+.cu-sec{border-top:1px solid var(--line)}
.cu-cab{margin-bottom:clamp(28px,4vw,44px);max-width:720px}
.cu-cab .etiqueta{margin-bottom:14px}
.cu-h2{font-size:clamp(30px,4vw,46px);font-weight:750;letter-spacing:-.038em;line-height:1.05}
.cu-h2 span{font-weight:300}
.cu-lead{font-size:18px;line-height:1.55;color:var(--fg-2);margin-top:14px;max-width:62ch}
.cu-hero{padding:clamp(120px,14vw,150px) 0 clamp(48px,7vw,88px)}
.cu-hero .marco{display:grid;grid-template-columns:minmax(0,.95fr) minmax(0,1.05fr);gap:clamp(28px,4vw,60px);align-items:center}
@media(max-width:940px){.cu-hero .marco{grid-template-columns:1fr}}
.cu-h1{font-size:clamp(42px,5.6vw,70px);line-height:1;letter-spacing:-.046em;font-weight:800;margin:14px 0 18px}
.cu-h1 span{display:block;font-weight:250}
.cu-botones{display:flex;flex-wrap:wrap;gap:10px;margin-top:26px}
.cu-datos{display:flex;flex-wrap:wrap;gap:8px 22px;margin-top:26px;font-size:14.5px;color:var(--fg-2)}
.cu-datos b{color:var(--fg);font-weight:650}
.cu-tv{background:var(--noche);border-radius:26px;padding:10px;box-shadow:var(--sombra-2);color:#F4F2F5}
.cu-pant{position:relative;aspect-ratio:16/10;border-radius:18px;overflow:hidden;background:linear-gradient(135deg,#2a1f30,#0f0d10 60%,#3b2a14);display:flex;align-items:flex-end;padding:18px;text-decoration:none;color:inherit}
.cu-pant img{position:absolute;right:5%;bottom:0;height:94%;width:auto;mask-image:linear-gradient(to top,transparent,#000 24%);-webkit-mask-image:linear-gradient(to top,transparent,#000 24%)}
.cu-play{position:absolute;left:50%;top:45%;translate:-50% -50%;width:64px;height:64px;border-radius:50%;background:rgba(255,255,255,.94);color:#141114;display:flex;align-items:center;justify-content:center;transition:transform .2s}
.cu-play svg{width:26px;height:26px;margin-left:3px}
.cu-pant:hover .cu-play{transform:scale(1.06)}
.cu-pant-t{position:relative;max-width:56%}
.cu-pill{display:inline-block;font-size:12px;font-weight:700;padding:4px 10px;border-radius:999px;background:var(--oro);color:#141114;margin-bottom:8px}
.cu-pant-t b{display:block;font-size:17px;line-height:1.25;letter-spacing:-.02em}
.cu-tv-pie{display:flex;justify-content:space-between;gap:12px;padding:12px 10px 4px;font-size:13px;color:rgba(244,242,245,.64)}
.cu-tv-pie b{color:#F4F2F5;font-weight:650}
/* pasos */
.cu-pasos{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,230px),1fr));gap:16px;counter-reset:p}
.cu-paso{background:var(--card);border:1px solid var(--line);border-radius:var(--cu-r);padding:22px}
.cu-paso::before{counter-increment:p;content:counter(p);display:flex;width:30px;height:30px;border-radius:50%;background:var(--morado);color:var(--sobre-tinta);font-weight:800;font-size:14px;align-items:center;justify-content:center;margin-bottom:14px}
.cu-paso h3{font-size:18px;font-weight:700;letter-spacing:-.02em;margin-bottom:6px}
.cu-paso p{font-size:15px;color:var(--fg-2)}
/* temario */
.cu-temario{display:grid;gap:8px}
.cu-u{background:var(--card);border:1px solid var(--line);border-radius:18px}
.cu-u summary{list-style:none;display:grid;grid-template-columns:44px minmax(0,1fr) auto;gap:14px;align-items:center;padding:16px 18px;cursor:pointer;min-height:var(--tap)}
.cu-u summary::-webkit-details-marker{display:none}
.cu-u summary:focus-visible{outline:2px solid var(--foco);outline-offset:2px;border-radius:18px}
.cu-u .k{font-size:22px;font-weight:800;color:var(--morado);letter-spacing:-.04em}
.cu-u h3{font-size:16.5px;font-weight:700;letter-spacing:-.015em}
.cu-u h3+p{font-size:14px;color:var(--fg-2);margin-top:2px}
.cu-u .t{font-size:13px;color:var(--fg-2);text-align:right;white-space:nowrap}
.cu-u .t b{display:block;color:var(--fg);font-size:14px}
.cu-u ol{list-style:none;margin:0;padding:0 18px 14px 76px;display:grid;gap:2px}
.cu-u li{display:flex;justify-content:space-between;gap:12px;font-size:14.5px;padding:7px 0;border-top:1px solid var(--line);color:var(--fg-2)}
.cu-u li b{color:var(--fg);font-weight:550}
.cu-u.gratis{border-color:var(--oro)}
.cu-grupo{font-size:15px;font-weight:700;margin:22px 0 4px;display:flex;align-items:center;gap:10px}
.cu-grupo small{font-weight:500;color:var(--fg-2)}
/* instructora */
.cu-inst{display:grid;grid-template-columns:minmax(0,.7fr) minmax(0,1.3fr);gap:clamp(24px,4vw,56px);align-items:center}
@media(max-width:800px){.cu-inst{grid-template-columns:1fr}}
.cu-inst img{width:100%;max-width:380px;aspect-ratio:4/5;object-fit:cover;border-radius:26px;background:var(--bg-3)}
.cu-cifras{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,200px),1fr));gap:12px;margin-top:22px}
.cu-cifra{background:var(--bg-2);border-radius:18px;padding:16px 18px}
.cu-cifra b{display:block;font-size:30px;font-weight:800;letter-spacing:-.04em;line-height:1.05}
.cu-cifra span{font-size:14px;color:var(--fg-2)}
/* niveles */
.cu-niveles{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,280px),1fr));gap:16px}
.cu-nv{background:var(--card);border:1px solid var(--line);border-radius:26px;padding:26px;display:flex;flex-direction:column;gap:14px}
.cu-nv.dest{background:var(--noche);color:#F4F2F5;border-color:var(--noche)}
.cu-nv .nom{font-size:15px;font-weight:650;color:var(--fg-2)}
.cu-nv.dest .nom{color:var(--oro)}
.cu-nv .pr{font-size:46px;font-weight:800;letter-spacing:-.045em;line-height:1}
.cu-nv .pr small{font-size:15px;font-weight:500;letter-spacing:0;color:var(--fg-2)}
.cu-nv .sub{font-size:13.5px;color:var(--fg-2)}
.cu-nv.dest .sub,.cu-nv.dest .pr small,.cu-nv.dest li{color:rgba(244,242,245,.74)}
.cu-nv .sub b{color:var(--morado);font-weight:650}
.cu-nv.dest .sub b{color:var(--oro)}
.cu-nv ul{list-style:none;margin:0;padding:14px 0 0;border-top:1px solid var(--line);display:grid;gap:8px}
.cu-nv.dest ul{border-color:rgba(255,255,255,.12)}
.cu-nv li{font-size:14.5px;color:var(--fg-2);padding-left:16px;position:relative}
.cu-nv li::before{content:"";position:absolute;left:1px;top:.5em;width:3px;height:10px;background:var(--morado);transform:skewX(-28deg);border-radius:1px}
.cu-nv.dest li::before{background:var(--oro)}
.cu-nv .para{margin-top:auto;font-size:14px;font-weight:600}
.cu-nv .btn{width:100%}
.cu-nv.dest .btn.tinta{background:#F4F2F5;color:#141114}
.cu-letra{display:flex;flex-wrap:wrap;gap:8px 26px;margin-top:20px;font-size:14px;color:var(--fg-2)}
.cu-letra b{color:var(--fg)}
/* escalera */
.cu-esc{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,260px),1fr));gap:16px;align-items:end}
.cu-es{border:1px solid var(--line);background:var(--card);border-radius:22px;padding:22px;display:flex;flex-direction:column;gap:8px}
.cu-es:nth-child(1){min-height:250px}.cu-es:nth-child(2){min-height:290px}.cu-es:nth-child(3){min-height:330px;background:var(--noche);color:#F4F2F5;border-color:var(--noche)}
.cu-es svg{width:28px;height:28px;color:var(--morado)}
.cu-es:nth-child(3) svg{color:var(--oro)}
.cu-es h3{font-size:20px;font-weight:750;letter-spacing:-.025em;line-height:1.15}
.cu-es p{font-size:14.5px;color:var(--fg-2)}
.cu-es:nth-child(3) p{color:rgba(244,242,245,.74)}
.cu-es .req{margin-top:auto;font-size:13px;padding-top:10px;border-top:1px solid var(--line)}
.cu-es:nth-child(3) .req{border-color:rgba(255,255,255,.12)}
/* faq */
.cu-faq{display:grid;gap:8px;max-width:860px}
.cu-faq details{background:var(--card);border:1px solid var(--line);border-radius:16px;padding:0 18px}
.cu-faq summary{cursor:pointer;font-weight:650;padding:16px 0;min-height:var(--tap);list-style:none;display:flex;justify-content:space-between;gap:12px}
.cu-faq summary::after{content:"+";font-size:22px;line-height:1;color:var(--fg-2)}
.cu-faq details[open] summary::after{content:"–"}
.cu-faq p{padding:0 0 16px;color:var(--fg-2);font-size:15.5px}
/* catálogo */
.cu-cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,340px),1fr));gap:18px}
.cu-card{display:grid;grid-template-rows:auto 1fr;background:var(--card);border:1px solid var(--line);border-radius:26px;overflow:hidden;text-decoration:none;color:inherit;transition:transform .2s,box-shadow .2s}
.cu-card:hover{transform:translateY(-2px);box-shadow:var(--sombra-2)}
.cu-card .img{aspect-ratio:16/9;background:linear-gradient(135deg,#2a1f30,#0f0d10 60%,#3b2a14);position:relative;overflow:hidden}
.cu-card .img img{position:absolute;right:8%;bottom:0;height:96%;width:auto}
.cu-card .txt{padding:20px 22px 22px;display:flex;flex-direction:column;gap:6px}
.cu-card h3{font-size:21px;font-weight:750;letter-spacing:-.025em}
.cu-card p{color:var(--fg-2);font-size:15px}
.cu-card .pie{display:flex;justify-content:space-between;align-items:center;margin-top:10px;font-size:14px;font-weight:650}
.cu-pronto{border:1.5px dashed var(--line-2);border-radius:26px;display:flex;flex-direction:column;justify-content:center;gap:6px;padding:28px;color:var(--fg-2);min-height:260px}
.cu-pronto b{color:var(--fg);font-size:19px;letter-spacing:-.02em}
/* reproductor */
.cu-app{padding:28px 0 64px}
.cu-app .marco{display:grid;grid-template-columns:minmax(0,1fr) 360px;gap:22px;align-items:start}
@media(max-width:980px){.cu-app .marco{grid-template-columns:1fr}}
.cu-migas{font-size:14px;color:var(--fg-2);margin-bottom:12px;display:flex;gap:6px;flex-wrap:wrap}
.cu-migas a{color:inherit}
.cu-video{position:relative;aspect-ratio:16/9;border-radius:22px;overflow:hidden;background:var(--noche);color:#F4F2F5;display:flex;align-items:center;justify-content:center;text-align:center;padding:24px}
.cu-video .cu-play{position:static;translate:none;margin:0 auto 14px}
.cu-video p{color:rgba(244,242,245,.72);font-size:15px;max-width:44ch;margin:0 auto}
.cu-video b{display:block;font-size:20px;letter-spacing:-.02em;margin-bottom:6px}
.cu-video .ic{width:54px;height:54px;border-radius:50%;background:rgba(255,255,255,.08);display:flex;align-items:center;justify-content:center;margin:0 auto 14px}
.cu-video .ic svg{width:24px;height:24px}
.cu-video .btn{margin-top:18px}
.cu-video form{display:flex;gap:8px;flex-wrap:wrap;justify-content:center;margin-top:16px}
.cu-video input{min-height:48px;border-radius:999px;border:1px solid rgba(255,255,255,.16);background:rgba(255,255,255,.06);color:#F4F2F5;padding:0 18px;font:inherit;font-size:16px;width:min(100%,300px)}
.cu-video input::placeholder{color:rgba(244,242,245,.5)}
.cu-video .btn.plata{background:#F4F2F5;color:#141114}
.cu-lec h1{font-size:clamp(24px,3vw,32px);font-weight:750;letter-spacing:-.03em;line-height:1.12;margin:20px 0 6px}
.cu-lec .meta{font-size:14px;color:var(--fg-2)}
.cu-nav{display:flex;justify-content:space-between;gap:10px;margin-top:22px;flex-wrap:wrap}
.cu-lado{background:var(--card);border:1px solid var(--line);border-radius:22px;padding:14px;position:sticky;top:90px;max-height:calc(100vh - 110px);overflow:auto}
@media(max-width:980px){.cu-lado{position:static;max-height:none}}
.cu-lado h2{font-size:15px;font-weight:700;padding:6px 8px 4px}
.cu-avance{padding:0 8px 10px;font-size:13px;color:var(--fg-2)}
.cu-avance i{display:block;height:6px;border-radius:9px;background:var(--bg-3);margin-top:8px;overflow:hidden}
.cu-avance i span{display:block;height:100%;background:var(--morado);border-radius:9px}
.cu-ul{border-top:1px solid var(--line);padding:10px 0 6px}
.cu-ul h3{display:flex;justify-content:space-between;gap:8px;font-size:13.5px;font-weight:700;padding:4px 8px}
.cu-ul h3 small{font-weight:600;color:var(--fg-2);display:inline-flex;align-items:center;gap:4px;white-space:nowrap}
.cu-ul h3 small svg{width:13px;height:13px}
.cu-ul a{display:grid;grid-template-columns:22px 1fr auto;gap:8px;align-items:center;padding:8px;border-radius:12px;font-size:13.5px;text-decoration:none;color:var(--fg);min-height:40px}
.cu-ul a:hover{background:var(--bg-2)}
.cu-ul a[aria-current]{background:var(--morado-suave);font-weight:650}
.cu-ul a.cerrada{color:var(--fg-3)}
.cu-ul a svg{width:15px;height:15px}
.cu-ul a small{font-size:12px;color:var(--fg-2)}
.cu-ul .bola{width:18px;height:18px;border-radius:50%;border:1.5px solid var(--line-2)}
.cu-subir{margin:10px 8px 6px;background:var(--bg-2);border-radius:16px;padding:14px;font-size:14px}
.cu-subir b{display:block;margin-bottom:4px}
.cu-subir .btn{margin-top:10px;width:100%}
/* mis cursos */
.cu-mis{display:grid;gap:12px;max-width:820px}
.cu-mi{display:grid;grid-template-columns:120px minmax(0,1fr) auto;gap:18px;align-items:center;background:var(--card);border:1px solid var(--line);border-radius:22px;padding:14px}
.cu-mi .img{aspect-ratio:4/3;border-radius:14px;background:linear-gradient(135deg,#2a1f30,#0f0d10 60%,#3b2a14);overflow:hidden;position:relative}
.cu-mi .img img{position:absolute;right:6%;bottom:0;height:96%;width:auto}
.cu-mi h3{font-size:18px;font-weight:700;letter-spacing:-.02em}
.cu-mi p{font-size:14px;color:var(--fg-2)}
@media(max-width:600px){.cu-mi{grid-template-columns:1fr}.cu-mi .img{max-width:160px}}
/* vista previa */
.cu-vista{position:fixed;left:50%;bottom:14px;translate:-50% 0;z-index:200;display:flex;gap:8px;align-items:center;flex-wrap:nowrap;justify-content:center;background:var(--vidrio);backdrop-filter:blur(16px);-webkit-backdrop-filter:blur(16px);border:1px solid var(--line);border-radius:18px;padding:8px 10px;box-shadow:var(--sombra-2);font-size:13px;max-width:calc(100% - 20px)}
.cu-vista b{font-weight:700;color:var(--morado)}
.cu-vista select,.cu-vista input{min-height:36px;border-radius:10px;border:1px solid var(--line-2);background:var(--card);color:var(--fg);font:inherit;font-size:14px;padding:0 8px}
.cu-vista input[type=number]{width:62px}
.cu-vista .todo{display:flex;gap:5px;align-items:center;white-space:nowrap}
.cu-vista .todo input{min-height:0;width:16px;height:16px}
.cu-vista-esp{height:84px}
@media(max-width:600px){.cu-vista{gap:6px;padding:6px 8px;font-size:12px}.cu-vista b{display:none}.cu-vista select{max-width:118px}.cu-vista input[type=number]{width:48px}.cu-vista .btn{padding:0 12px}}
.cu-nota{font-size:13.5px;color:var(--fg-2);border-left:3px solid var(--oro);padding:2px 0 2px 12px;margin-top:22px;max-width:80ch}
</style>`;

// ---------- piezas ----------
const etiqueta = t => `<p class="etiqueta">${esc(t)}</p>`;
const cab = (et, fuerte, suave, lead = '') => `<div class="cu-cab">${etiqueta(et)}<h2 class="cu-h2">${esc(fuerte)} <span>${esc(suave)}</span></h2>${lead ? `<p class="cu-lead">${lead}</p>` : ''}</div>`;

// Barra para revisar cada caso sin cuentas ni pagos. Solo existe con CURSOS_VISTA=1 (entorno de pruebas o wrangler dev).
export function barraVista(v) {
  if (!v) return '';
  const op = [['visita', 'Visita sin cuenta'], ['cuenta', 'Cuenta sin compra'], ['esencial', 'Esencial'], ['profesional', 'Profesional'], ['certificacion', 'Certificación']];
  return `<form class="cu-vista" method="get" aria-label="Vista previa">
  <b>Vista previa</b>
  <label class="sr" for="cu-v">Caso</label><select id="cu-v" name="vista">${op.map(([k, t]) => `<option value="${k}"${k === v.vista ? ' selected' : ''}>${t}</option>`).join('')}</select>
  <label for="cu-d">Día</label><input id="cu-d" name="dia" type="number" min="0" max="400" value="${v.dia}">
  <label class="todo" title="Simula que Ana Laura ya grabó todas las unidades, para revisar el goteo de 15 días"><input type="checkbox" name="todo" value="1"${v.todo ? ' checked' : ''}>Todo grabado</label>
  <button class="btn tinta chico" type="submit">Ver</button>
</form><div class="cu-vista-esp" aria-hidden="true"></div>`;
}
const SCRIPT_VISTA = `(function(){var f=document.querySelector('.cu-vista');if(!f)return;f.querySelectorAll('select,input[type=checkbox]').forEach(function(x){x.addEventListener('change',function(){f.submit()})});
var q=location.search;if(q)document.querySelectorAll('a[href^="/learn/cursos/"]').forEach(function(a){if(a.href.indexOf('?')<0)a.href+=q});})();`;

// ---------- catálogo ----------
export function paginaCatalogo({ vista } = {}) {
  const cursos = listaCursos();
  const cuerpo = `<div class="cu">
<section class="cu-hero" style="padding-bottom:24px"><div class="marco" style="display:block">
  ${etiqueta('Vorka Learn · Cursos')}
  <h1 class="cu-h1"><span>Cursos en video</span>con quien sabe hacerlo</h1>
  <p class="cu-lead">Cursos completos, con unidades, ejercicios y certificado verificable. La primera clase de cada curso es gratis: crea tu cuenta y pruébala.</p>
</div></section>
<section class="cu-sec" style="padding-top:24px"><div class="marco">
  <div class="cu-cards">
    ${cursos.map(c => `<a class="cu-card" href="${rutaCurso(c)}">
      <span class="img"><img src="${c.instructora.foto}" alt="" loading="lazy"></span>
      <span class="txt"><span class="cu-pill" style="align-self:flex-start">Clase 1 gratis</span><h3>${esc(c.titulo)}</h3><p>con ${esc(c.instructora.nombre)} · ${unidadesDeNivel(c, 'esencial')} unidades · ${horas(c)}</p>
      <span class="pie"><span>Desde ${sinMXN(c.niveles.esencial.precio)}</span><span>Ver el curso ${FLECHA}</span></span></span>
    </a>`).join('')}
    <div class="cu-pronto"><b>Más cursos en camino</b><span>Cada curso lo da una persona experta en su tema, con la misma plataforma y el mismo certificado.</span></div>
  </div>
</div></section>
</div>${barraVista(vista)}`;
  return pagina({ titulo: 'Cursos en video | Vorka Learn', descripcion: 'Cursos completos en video con certificado verificable. La primera clase es gratis.', ruta: `${BASE}/`, cuerpo, head: CSS, script: SCRIPT_VISTA, noindex: true, comunidad: false, entrar: ENTRAR });
}

// ---------- ficha del curso ----------
const FAQ = c => [
  ['¿La primera clase de verdad es gratis?', 'Sí. Solo creas tu cuenta con tu correo y la ves completa, sin tarjeta. Desde la misma cuenta desbloqueas el curso cuando quieras.'],
  ['¿Cómo funciona el nivel Esencial?', `Al inscribirte se abren la Bienvenida y la unidad 1. Cada ${diaDeUnidad(2)} días se libera la siguiente, hasta completar las ${unidadesDeNivel(c, 'esencial')}. Así avanzas a un ritmo que se puede sostener. En Profesional y Certificación las unidades están abiertas desde el primer día.`],
  ['¿Cuánto tiempo tengo acceso?', `${c.acceso_meses} meses desde tu inscripción, en tu celular o computadora.`],
  ['¿Puedo pagar a meses sin intereses?', 'Sí, en Profesional y Certificación, a 3 y 6 meses con tarjeta de crédito mexicana. También puedes pagar con tarjeta de débito, OXXO o transferencia SPEI.'],
  ['¿Qué incluye Certificación?', `Todo lo de Profesional, las ${unidadesDeNivel(c, 'certificacion')} unidades (las 8 del curso y 8 avanzadas) y la preparación para la evaluación de SDES 479. <b>El precio no incluye el costo de la certificación</b>: ese pago se hace aparte, directo a la entidad que certifica.`],
  ['¿Puedo cambiar de nivel después?', 'Sí. Pagas solo la diferencia y conservas tu avance.'],
  ['¿Cómo se comprueba mi certificado?', 'Cada constancia y diploma tiene un folio único y una página pública donde cualquiera puede comprobarlo. Lo puedes agregar a LinkedIn en «Licencias y certificaciones».'],
];

export function paginaCurso(c, { vista } = {}) {
  const g = leccionGratis(c);
  const base = c.unidades.filter(u => !u.avanzada), avz = c.unidades.filter(u => u.avanzada);
  const unidad = u => `<details class="cu-u${u.lecciones.some(l => l.gratis) ? ' gratis' : ''}">
    <summary><span class="k">${u.n}</span><span><h3>${esc(u.titulo)}</h3><p>${esc(u.resumen)}</p></span>
    <span class="t">${u.lecciones.length ? `<b>${u.lecciones.length} ${u.lecciones.length === 1 ? 'clase' : 'clases'}</b>~${minutosDe(u)} min` : '<b>Certificación</b>Por grabar'}</span></summary>
    ${u.lecciones.length ? `<ol>${u.lecciones.map(l => `<li><b>${esc(l.titulo)}</b><span>${l.gratis ? '<span class="cu-pill" style="margin:0">Gratis</span>' : `${l.min} min`}</span></li>`).join('')}</ol>` : ''}
  </details>`;
  const nv = Object.entries(c.niveles);
  const cuerpo = `<div class="cu">
<section class="cu-hero"><div class="marco">
  <div>
    ${etiqueta(`Curso en video · con ${c.instructora.nombre}`)}
    <h1 class="cu-h1"><span>Curso de</span>${esc(c.titulo)}</h1>
    <p class="cu-lead">${esc(c.subtitulo)} Basado en el taller presencial de ${esc(c.marca)}, ahora a tu ritmo.</p>
    <div class="cu-botones">
      <a class="btn tinta" href="${rutaClase(c, g.leccion.id)}">Ver la clase 1 gratis ${FLECHA}</a>
      <a class="btn blanco" href="#niveles">Ver niveles y precios</a>
    </div>
    <div class="cu-datos"><span><b>${unidadesDeNivel(c, 'esencial')} unidades</b> · ${horas(c)} de video</span><span><b>Certificado</b> con folio</span><span><b>Meses sin intereses</b></span></div>
  </div>
  <div class="cu-tv">
    <a class="cu-pant" href="${rutaClase(c, g.leccion.id)}" aria-label="Ver la clase gratis">
      <img src="${c.instructora.foto}" alt="${esc(c.instructora.nombre)}">
      <span class="cu-play">${I.play}</span>
      <span class="cu-pant-t"><span class="cu-pill">Gratis</span><b>Clase 1 · ${esc(g.leccion.titulo)}</b></span>
    </a>
    <div class="cu-tv-pie"><span><b>${esc(c.titulo)}</b><br>con ${esc(c.instructora.nombre)}</span><span>${g.leccion.min} min</span></div>
  </div>
</div></section>

<section class="cu-sec"><div class="marco">
  ${cab('Cómo funciona', 'Pruébalo gratis,', 'sigue cuando quieras')}
  <div class="cu-pasos">
    <div class="cu-paso"><h3>Crea tu cuenta</h3><p>Con tu correo y un código de 6 dígitos. Sin tarjeta.</p></div>
    <div class="cu-paso"><h3>Ve la clase 1 completa</h3><p>${esc(g.leccion.titulo)}, con ${esc(c.instructora.nombre)}.</p></div>
    <div class="cu-paso"><h3>Desbloquea tu nivel</h3><p>Desde la misma cuenta, con tarjeta, OXXO o SPEI. Tu avance se queda.</p></div>
    <div class="cu-paso"><h3>Obtén tu certificado</h3><p>Constancia, diploma o certificación, según tu nivel, con folio verificable.</p></div>
  </div>
</div></section>

<section class="cu-sec" id="temario"><div class="marco">
  ${cab('Temario', `${base.length} unidades,`, 'del diagnóstico al proyecto final', `El programa del taller presencial de ${esc(c.marca)}, en clases cortas. En Esencial se libera una unidad cada ${diaDeUnidad(2)} días.`)}
  <div class="cu-temario">${base.map(unidad).join('')}</div>
  <p class="cu-grupo">${I.medalla.replace('<svg', '<svg width="20" height="20"')} ${avz.length} unidades avanzadas <small>· solo en Certificación</small></p>
  <div class="cu-temario">${avz.map(unidad).join('')}</div>
</div></section>

<section class="cu-sec"><div class="marco cu-inst">
  <img src="${c.instructora.foto}" alt="${esc(c.instructora.nombre)}" loading="lazy">
  <div>
    ${etiqueta('Quién enseña')}
    <h2 class="cu-h2">${esc(c.instructora.nombre)}</h2>
    <p class="cu-lead">${esc(c.instructora.cargo)}. ${esc(c.instructora.bio)}</p>
    <div class="cu-cifras">${c.instructora.datos.map(([n, t]) => `<div class="cu-cifra"><b>${esc(n)}</b><span>${esc(t)}</span></div>`).join('')}</div>
  </div>
</div></section>

<section class="cu-sec" id="niveles"><div class="marco">
  ${cab('Niveles', 'Elige hasta dónde', 'quieres llegar', 'Un solo pago por 12 meses de acceso. Puedes subir de nivel después pagando la diferencia.')}
  <div class="cu-niveles">${nv.map(([k, n]) => `<div class="cu-nv${n.destacado ? ' dest' : ''}">
    <span class="nom">${esc(n.nombre)}</span>
    <span class="pr">${sinMXN(n.precio)}<small> MXN</small></span>
    <span class="sub">${n.nota ? `<b>${esc(n.nota)}</b>` : n.msi.length ? `Hasta ${Math.max(...n.msi)} meses sin intereses` : 'Pago único'} · ${unidadesDeNivel(c, k)} unidades</span>
    <ul>${n.incluye.map(t => `<li>${esc(t)}</li>`).join('')}</ul>
    <span class="para">${esc(n.para)}</span>
    <a class="btn ${n.destacado ? 'tinta' : 'blanco'}" href="${rutaClase(c, g.leccion.id)}">Empieza con la clase gratis</a>
  </div>`).join('')}</div>
  <div class="cu-letra"><span>Precios con IVA incluido.</span><span><b>Fundadoras:</b> ${c.fundadoras.descuento} % de descuento para las primeras ${c.fundadoras.lugares}.</span><span><b>Meses sin intereses</b> a 3 y 6 meses en Profesional y Certificación.</span></div>
  <p class="cu-nota">La inscripción abre con la generación de fundadoras. Mientras tanto, la clase 1 ya se puede ver con cuenta.</p>
</div></section>

<section class="cu-sec"><div class="marco">
  ${cab('Certificación', 'Tres escalones,', 'cada uno verificable')}
  <div class="cu-esc">
    <div class="cu-es">${I.doc}<h3>Constancia de finalización</h3><p>Se emite sola al terminar todas las unidades de tu nivel.</p><p class="req"><b>Requisito:</b> ver todas las clases y sacar 8 o más en cada examen.</p></div>
    <div class="cu-es">${I.medalla}<h3>Diploma de Asesora de Imagen Personal, ${esc(c.marca)}</h3><p>${esc(c.instructora.nombre)} o su equipo revisan tu proyecto final: una asesoría real con su carpeta de evidencias.</p><p class="req"><b>Requisito:</b> proyecto final aprobado. Incluido en Profesional.</p></div>
    <div class="cu-es">${I.escudo}<h3>Certificación SDES 479</h3><p>Presentas tu carpeta ante un evaluador externo. El nivel Certificación te prepara para esa evaluación.</p><p class="req"><b>Requisito:</b> evaluación aprobada. El costo de la certificación se paga aparte.</p></div>
  </div>
</div></section>

<section class="cu-sec"><div class="marco">
  ${cab('Preguntas', 'Lo que', 'más nos preguntan')}
  <div class="cu-faq">${FAQ(c).map(([q, r]) => `<details><summary>${esc(q)}</summary><p>${r}</p></details>`).join('')}</div>
</div></section>
</div>${barraVista(vista)}`;
  const ld = { '@context': 'https://schema.org', '@type': 'Course', name: `Curso de ${c.titulo}`, description: c.subtitulo, inLanguage: 'es-MX',
    provider: { '@type': 'Organization', name: 'Vorka México', url: 'https://vorka.mx' }, instructor: { '@type': 'Person', name: c.instructora.nombre },
    offers: nv.map(([, n]) => ({ '@type': 'Offer', name: n.nombre, price: (n.precio / 100).toFixed(2), priceCurrency: 'MXN', category: 'Paid' })) };
  const head = CSS + `<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>`;
  return pagina({ titulo: `Curso de ${c.titulo} con ${c.instructora.nombre} | Vorka Learn`, descripcion: `${c.subtitulo} Primera clase gratis.`, ruta: rutaCurso(c), cuerpo, head, script: SCRIPT_VISTA, noindex: true, comunidad: false, entrar: ENTRAR, imagen: `https://vorka.mx/anaoleynick/img/og-ana-laura.jpg` });
}

// ---------- reproductor ----------
function pantalla(c, u, l, ver, insc) {
  if (ver.ok) {
    if (l.video) return `<div class="cu-video" data-video="${esc(l.video)}"><span class="cu-play">${I.play}</span></div>`;
    return `<div class="cu-video"><div><span class="ic">${I.cam}</span><b>Video en grabación</b><p>Aquí va el video de esta clase en cuanto ${esc(c.instructora.nombre)} lo grabe. Ya tienes acceso.</p></div></div>`;
  }
  if (ver.motivo === 'cuenta') return `<div class="cu-video"><div><span class="cu-play">${I.play}</span><b>Esta clase es gratis</b><p>Crea tu cuenta con tu correo para verla completa. Sin tarjeta.</p>
    <form class="cu-cuenta" action="#" method="post" novalidate><label class="sr" for="cu-correo">Tu correo</label><input id="cu-correo" name="correo" type="email" autocomplete="email" placeholder="tu@correo.com" required><button class="btn plata" type="submit">Recibir mi código</button></form>
    <p style="font-size:13px;margin-top:10px">Te mandamos un código de 6 dígitos para entrar.</p></div></div>`;
  if (ver.motivo === 'por-liberar') return `<div class="cu-video"><div><span class="ic">${I.reloj}</span><b>Se libera el ${fechaLarga(ver.libera)}</b><p>En Esencial se abre una unidad cada ${diaDeUnidad(2)} días. ¿No quieres esperar? Con Profesional tienes todo abierto desde hoy.</p><a class="btn plata" href="${rutaCurso(c)}#niveles">Subir a Profesional</a></div></div>`;
  if (ver.motivo === 'proximamente') return `<div class="cu-video"><div><span class="ic">${I.cam}</span><b>Próximamente</b><p>Esta unidad está en grabación. Te avisamos por correo cuando esté lista.</p></div></div>`;
  const req = ver.requiere === 'certificacion' ? 'Certificación' : 'tu nivel';
  return `<div class="cu-video"><div><span class="ic">${I.candado}</span><b>${insc?.nivel ? `Incluida en ${req}` : 'Desbloquea el curso completo'}</b><p>${insc?.nivel ? 'Tu nivel no incluye esta unidad. Sube de nivel pagando solo la diferencia.' : `Ya viste la clase gratis. Elige tu nivel para seguir con las ${unidadesDeNivel(c, 'esencial')} unidades.`}</p><a class="btn plata" href="${rutaCurso(c)}#niveles">Ver niveles</a></div></div>`;
}

function lado(c, mapa, actual, insc) {
  const est = u => {
    if (u.estado === 'abierta') return '';
    if (u.estado === 'por-liberar') return `<small>${I.reloj} ${fechaLarga(u.libera)}</small>`;
    if (u.estado === 'proximamente') return '<small>Próximamente</small>';
    if (u.estado === 'gratis') return '<small>1 gratis</small>';
    return `<small>${I.candado}${u.avanzada ? ' Certificación' : ''}</small>`;
  };
  const visibles = mapa.unidades.filter(u => u.lecciones.length);
  const total = visibles.reduce((s, u) => s + u.lecciones.length, 0), abiertas = visibles.reduce((s, u) => s + u.lecciones.filter(l => l.ok).length, 0);
  const nivel = insc?.nivel ? c.niveles[insc.nivel].nombre : insc ? 'Cuenta gratis' : 'Sin cuenta';
  return `<aside class="cu-lado" aria-label="Temario">
  <h2>${esc(c.titulo)}</h2>
  <div class="cu-avance">${esc(nivel)} · ${abiertas} de ${total} clases disponibles<i><span style="width:${total ? Math.round(abiertas / total * 100) : 0}%"></span></i></div>
  ${mapa.unidades.map(u => `<div class="cu-ul"><h3><span>${u.n} · ${esc(u.titulo)}</span>${est(u)}</h3>
    ${u.lecciones.map(l => `<a href="${rutaClase(c, l.id)}"${l.id === actual ? ' aria-current="page"' : ''}${l.ok ? '' : ' class="cerrada"'}>${l.ok ? '<span class="bola"></span>' : I.candado}<span>${esc(l.titulo)}</span><small>${l.gratis ? 'Gratis' : `${l.min} min`}</small></a>`).join('')}
  </div>`).join('')}
  ${insc?.nivel === 'esencial' && mapa.siguiente ? `<div class="cu-subir"><b>Siguiente unidad: ${fechaLarga(mapa.siguiente.libera)}</b>${esc(mapa.siguiente.titulo)}. Con Profesional se abre todo hoy.<a class="btn blanco chico" href="${rutaCurso(c)}#niveles">Subir de nivel</a></div>` : ''}
  ${!insc?.nivel ? `<div class="cu-subir"><b>Desbloquea el curso</b>Desde ${sinMXN(c.niveles.esencial.precio)}, o a meses sin intereses en Profesional.<a class="btn tinta chico" href="${rutaCurso(c)}#niveles">Ver niveles</a></div>` : ''}
</aside>`;
}

export function paginaClase(c, unidad, leccion, { inscripcion, hoy, vista } = {}) {
  const mapa = mapaCurso(c, inscripcion, hoy);
  const u = mapa.unidades.find(x => x.n === unidad.n), l = u.lecciones.find(x => x.id === leccion.id);
  const todas = mapa.unidades.flatMap(x => x.lecciones), i = todas.findIndex(x => x.id === l.id);
  const ant = todas[i - 1], sig = todas[i + 1];
  const cuerpo = `<div class="cu"><section class="cu-app"><div class="marco">
  <div class="cu-lec">
    <nav class="cu-migas" aria-label="Migas"><a href="${BASE}/">Cursos</a><span>›</span><a href="${rutaCurso(c)}">${esc(c.titulo)}</a><span>›</span><span>Unidad ${u.n}</span></nav>
    ${pantalla(c, u, l, l, inscripcion)}
    <h1>${esc(l.titulo)}</h1>
    <p class="meta">Unidad ${u.n} · ${esc(u.titulo)} · ${l.min} min${l.gratis ? ' · Clase gratis' : ''}</p>
    <div class="cu-nav">
      ${ant ? `<a class="btn blanco chico" href="${rutaClase(c, ant.id)}">← ${esc(ant.titulo)}</a>` : '<span></span>'}
      ${sig ? `<a class="btn tinta chico" href="${rutaClase(c, sig.id)}">${esc(sig.titulo)} ${FLECHA}</a>` : ''}
    </div>
  </div>
  ${lado(c, mapa, l.id, inscripcion)}
</div></section></div>${barraVista(vista)}`;
  const script = SCRIPT_VISTA + `(function(){var f=document.querySelector('.cu-cuenta');if(!f)return;f.addEventListener('submit',function(e){e.preventDefault();var b=f.querySelector('button');b.textContent='Muy pronto: la cuenta se conecta en la siguiente entrega';b.disabled=true;});})();`;
  return pagina({ titulo: `${l.titulo} · ${c.titulo} | Vorka Learn`, descripcion: `Unidad ${u.n} del curso de ${c.titulo} con ${c.instructora.nombre}.`, ruta: rutaClase(c, l.id), cuerpo, head: CSS, script, noindex: true, comunidad: false, entrar: ENTRAR });
}

// ---------- Mis cursos ----------
export function paginaMisCursos({ inscripciones = [], hoy, vista } = {}) {
  const fila = ({ curso: c, inscripcion }) => {
    const m = mapaCurso(c, inscripcion, hoy);
    const nivel = inscripcion.nivel ? c.niveles[inscripcion.nivel].nombre : 'Clase gratis';
    const prim = m.unidades.flatMap(u => u.lecciones).find(l => l.ok) || leccionGratis(c).leccion;
    return `<div class="cu-mi"><span class="img"><img src="${c.instructora.foto}" alt=""></span>
      <div><h3>${esc(c.titulo)}</h3><p>${esc(nivel)} · ${m.abiertas} de ${unidadesDeNivel(c, inscripcion.nivel || 'esencial')} unidades abiertas${m.siguiente && inscripcion.nivel === 'esencial' ? ` · la siguiente se libera el ${fechaLarga(m.siguiente.libera)}` : ''}</p></div>
      <a class="btn tinta chico" href="${rutaClase(c, prim.id)}">Seguir ${FLECHA}</a></div>`;
  };
  const cuerpo = `<div class="cu"><section class="cu-hero" style="padding-bottom:20px"><div class="marco" style="display:block">
  ${etiqueta('Vorka Learn · Cursos')}<h1 class="cu-h1" style="font-size:clamp(36px,4.6vw,54px)">Mis cursos</h1>
</div></section><section class="cu-sec" style="padding-top:10px"><div class="marco">
  ${inscripciones.length ? `<div class="cu-mis">${inscripciones.map(fila).join('')}</div>` : `<div class="cu-mis"><p class="cu-lead">Todavía no tienes cursos. Empieza con una clase gratis.</p><a class="btn tinta" style="justify-self:start" href="${BASE}/">Ver cursos ${FLECHA}</a></div>`}
  <p class="cu-nota">La entrada con correo y código se conecta en la siguiente entrega.</p>
</div></section></div>${barraVista(vista)}`;
  return pagina({ titulo: 'Mis cursos | Vorka Learn', descripcion: 'Tus cursos de Vorka Learn.', ruta: `${BASE}/mis-cursos/`, cuerpo, head: CSS, script: SCRIPT_VISTA, noindex: true, comunidad: false, entrar: ENTRAR });
}
