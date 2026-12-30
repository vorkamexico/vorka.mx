// Test de nivel de inglés gratis (29-dic-2026): vorka.mx/simulador-ingles/test-de-nivel/
// Para quien busca «test de inglés para saber mi nivel», «qué nivel de inglés tengo» y «examen de inglés gratis para saber
// mi nivel» (autocompletado de Google MX). El simulacro /gratis/ da aciertos con pistas; este dice en qué nivel estás.
//
// - 4 bloques (A1, A2, B1, B2) de 6 preguntas: 3 de gramática, 2 de vocabulario y 1 de conversación. Con PASA (4 de 6)
//   sigues al siguiente; al primer bloque que no pasas, termina. Tu nivel es el último que pasaste. Atinarle a 4 de 6 por
//   suerte pasa menos de 4 de cada 100 veces, y por eso hay «No me la sé».
// - Sin pistas ni «correcto/incorrecto» mientras contestas (mide, no enseña). Al final se ven los errores con su regla.
// - Solo preguntas propias de Inglés (EN-*): son las que se escribieron por nivel. Las de otros exámenes traen su dificultad
//   relativa a ese examen. Es una estimación nuestra: la página dice que no es certificado y que no mide escuchar ni hablar.
// - Correo opcional (POST /api/simulador/prueba con `nivel`), cupón PR- y embudo (nivel_ini, nivel_fin) como en /gratis/.
import { esc, pagina } from '../paginas.js';
import { FLECHA } from '../marco.generado.js';
import { SITIO, migas } from '../seo.js';
import { MOTOR } from '../demos/simulador.js';
import { LOBO_JS } from './cliente.generado.js';
import { compraSimulador, CSS_COMPRA } from './compra-arriba.js';
import { colorDe } from './instalable.js';
import { CSS_MANADA } from './venta.js';
import { sirve, CSS_GRATIS } from './gratis.js';

export const RUTA_NIVEL = '/simulador-ingles/test-de-nivel/';
export const PASA = 4;
export const PLAN_NIVEL = [['en_gramatica', 3], ['en_vocabulario', 2], ['en_conversacion', 1]];
export const POR_NIVEL = PLAN_NIVEL.reduce((t, x) => t + x[1], 0);
const L = 'ABCD';

// Lo que ya puedes hacer en cada nivel (con nuestras palabras) y qué sigue. El 0 es para quien aún no pasa A1.
export const RESULTADOS = [
  { c: 'Antes de A1', n: 'Estás empezando', puedes: 'Reconoces algunas palabras y frases sueltas.', sigue: 'Empieza por el verbo to be, los saludos, los números y las preguntas de todos los días.' },
  { c: 'A1', n: 'Principiante', puedes: 'Te presentas, saludas y entiendes frases cortas sobre ti, tu familia y tu día.', sigue: 'Para llegar a A2, practica el pasado simple, el futuro con going to y cómo pedir cosas en una tienda o un restaurante.' },
  { c: 'A2', n: 'Básico', puedes: 'Platicas de tu rutina, cuentas algo que ya pasó y resuelves compras, comida y viajes sencillos.', sigue: 'Para llegar a B1, practica el presente perfecto, los condicionales y las palabras que se parecen al español pero significan otra cosa.' },
  { c: 'B1', n: 'Intermedio', puedes: 'Sigues una conversación sobre temas conocidos, cuentas experiencias y explicas por qué piensas algo.', sigue: 'Para llegar a B2, practica la voz pasiva, el estilo indirecto, los phrasal verbs y frases más naturales al conversar.' },
  { c: 'B2', n: 'Intermedio alto', puedes: 'Conversas con soltura, entiendes ideas complejas y defiendes tu opinión con detalles.', sigue: 'Este test llega hasta B2. Para saber si ya estás en C1 necesitas un examen que también mida escuchar, hablar y escribir.' },
];

const barajar = (a, azar) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(azar() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export const sirveNivel = x => sirve(x) && !x.texto && /^EN-/.test(x.id) && x.enunciado.length <= 200;

// 24 preguntas: 6 por nivel, sin repetir tema dentro del bloque mientras alcance, con las opciones barajadas
export function armarNivel(sim, azar = Math.random) {
  const B = sim.BANCO, r = [];
  for (const n of [1, 2, 3, 4]) {
    for (const [sec, cuantas] of PLAN_NIVEL) {
      const pool = barajar(B.REACTIVOS.filter(x => x.nivel === n && x.seccion === sec && sirveNivel(x)), azar), temas = new Set(), elegidos = [];
      for (const x of pool) if (elegidos.length < cuantas && !temas.has(x.tema)) { temas.add(x.tema); elegidos.push(x); }
      for (const x of pool) if (elegidos.length < cuantas && !elegidos.includes(x)) elegidos.push(x);
      if (elegidos.length < cuantas) throw new Error(`Test de nivel: faltan preguntas de ${sec} en el nivel ${n}`);
      for (const x of elegidos) {
        const orden = barajar(x.opciones.map((_, k) => k), azar), tema = B.TEMAS[x.tema];
        const letra = t => String(t).replace(/\{([A-E])\}/g, (m, l) => { const k = orden.indexOf('ABCDE'.indexOf(l)); return k >= 0 ? L[k] : l; });
        r.push({ n, s: B.SECCIONES.find(y => y.id === sec).nombre, t: tema.nombre, c: tema.consejo || '', e: x.enunciado.replace(/ \/ (?=[A-Z][^/]{0,30}:)/g, '\n'), o: orden.map(k => x.opciones[k]), k: orden.indexOf(x.correcta), rg: letra(x.regla) });
      }
    }
  }
  return r;
}

const FAQ = [
  { p: '¿Cómo saber qué nivel de inglés tengo?', r: 'Contesta el test de esta página. Empieza con preguntas de A1 y sube a A2, B1 y B2. Cuando un nivel ya se te complica, termina y te dice cuál es el último que dominas.' },
  { p: '¿El test de nivel de inglés es gratis?', r: 'Sí. Lo haces y ves tu resultado completo sin crear cuenta, sin dar tu correo y sin tarjeta.' },
  { p: '¿Cuánto dura?', r: `Entre ${POR_NIVEL} y ${POR_NIVEL * 4} preguntas, según tu nivel. A la mayoría le debe tomar menos de 10 minutos y no hay cronómetro.` },
  { p: '¿Me da un certificado?', r: 'No. Es una estimación para saber por dónde empezar. Si tu escuela o trabajo te pide un certificado, necesitas un examen oficial, como los de Cambridge, el TOEFL o el IELTS. Pregunta primero cuál te aceptan.' },
  { p: '¿Qué tan exacto es?', r: 'Mide gramática, vocabulario y conversación escrita, así que te da una buena idea, no un diagnóstico oficial. No mide escuchar, hablar ni escribir textos, y ahí puedes estar un poco arriba o abajo.' },
  { p: '¿Qué significa ser B1 en inglés?', r: 'Que te defiendes por tu cuenta. Puedes seguir una conversación sobre temas conocidos, contar experiencias y explicar tus planes, aunque todavía cometas errores.' },
  { p: '¿Puedo repetirlo?', r: 'Sí. Cada vez salen preguntas distintas. Practica unas semanas y vuelve a hacerlo para ver si subiste.' },
];

const JS = `
(()=>{
const D=window.SN,app=document.getElementById('sd'),L='ABCD';
const REF=(()=>{const r=new URLSearchParams(location.search).get('ref')||'';return /^[A-Za-z0-9_-]{2,40}$/.test(r)?'&ref='+encodeURIComponent(r):''})();
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const rico=s=>esc(s).replace(/\\*\\*(.+?)\\*\\*/g,'<b>$1</b>').replace(/\\n/g,'<br>');
const LB=o=>window.LOBO?LOBO.loboSVG(Object.assign({pelaje:'gris',playera:'morado'},o)):'';
const N=D.r.length,B=D.bloque;
let i=0,resp=[],sel=null,nivel=0,curso=false,enPantalla=true;
const barra=v=>{if(v!==undefined)curso=v;document.documentElement.classList.toggle('sd-contestando',curso&&enPantalla)};
if('IntersectionObserver' in window)new IntersectionObserver(e=>{enPantalla=e[e.length-1].isIntersecting;barra()}).observe(app);
const top=()=>{const r=app.getBoundingClientRect();if(r.top<0||r.top>innerHeight*.6){try{app.scrollIntoView({block:'start',behavior:'smooth'})}catch(e){app.scrollIntoView()}}};
function paso(p){try{const b=JSON.stringify({app:'simulador-ingles',paso:p});if(!(navigator.sendBeacon&&navigator.sendBeacon('/api/simulador/paso',new Blob([b],{type:'application/json'}))))fetch('/api/simulador/paso',{method:'POST',headers:{'content-type':'application/json'},body:b,keepalive:true}).catch(()=>{})}catch(e){}}
function intro(){
  app.innerHTML='<h2 class="sd-g-h">¿Qué nivel de inglés tienes?</h2><div class="sd-hola sd-intro"><div class="sd-lb">'+LB({mentor:true,animo:'feliz'})+'</div><p>Empieza fácil y va subiendo. Termina cuando un nivel ya se te complica, así que te toman unos minutos. Contesta sin traductor.</p></div>'+
   '<button class="sd-btn pm" type="button" id="sn-ir">Empezar el test</button><p class="sd-nota sd-sin">Gratis, sin cuenta y sin tarjeta.</p>';
}
function pregunta(){
  barra(true);sel=null;const r=D.r[i];
  app.innerHTML='<div class="sd-prog" role="progressbar" aria-label="Avance del test" aria-valuemin="0" aria-valuemax="'+N+'" aria-valuenow="'+(i+1)+'"><i style="width:'+Math.round(100*i/N)+'%"></i></div>'+
   '<div class="sd-cab"><span>Pregunta <b>'+(i+1)+'</b></span><span class="sd-tema">'+esc(r.s)+'</span></div>'+
   '<h3 class="sd-enun" id="sn-e" tabindex="-1" lang="en">'+rico(r.e)+'</h3>'+
   '<div class="sd-ops" role="radiogroup" aria-labelledby="sn-e">'+r.o.map((o,k)=>'<button type="button" class="sd-op" role="radio" aria-checked="false" data-o="'+k+'" lang="en"><span class="l">'+L[k]+'</span><span class="x">'+rico(o)+'</span></button>').join('')+'</div>'+
   '<div class="sd-acc"><button class="sd-btn" type="button" id="sn-sig" disabled>Siguiente</button><button class="sn-nose" type="button" id="sn-nose">No me la sé</button></div>';
}
const bien=k=>resp[k]===D.r[k].k;
function sigue(v){
  resp[i]=v;i++;
  if(i%B===0){let a=0;for(let k=i-B;k<i;k++)if(bien(k))a++;if(a>=D.pasa)nivel=i/B;else return fin(a);if(i>=N)return fin(a)}
  pregunta();top();const e=document.getElementById('sn-e');if(e)e.focus({preventScroll:true});
}
function fin(a){
  barra(false);paso('nivel_fin');
  const R=D.res[nivel],sec=[],fallas=[],temas=[];
  resp.forEach((v,k)=>{const r=D.r[k];let x=sec.find(y=>y.s===r.s);if(!x)sec.push(x={s:r.s,n:0,a:0});x.n++;if(bien(k))x.a++;else fallas.push(k)});
  const falto=nivel<4?'<p class="sn-falto">En las preguntas de '+D.res[nivel+1].c+' acertaste '+a+' de '+B+'. Con '+D.pasa+' pasas de nivel.</p>':'';
  const url=location.origin+location.pathname,txt=nivel?'Mi nivel de inglés es '+R.c+' según este test. ¿Cuál es el tuyo?':'Hice este test de inglés para saber mi nivel. ¿Cuál es el tuyo?';
  app.innerHTML='<div class="sd-hola"><div class="sd-lb">'+LB({animo:nivel>=3?'festejo':'feliz'})+'</div><div><p class="sd-et">Tu nivel de inglés</p><h2 class="sn-n" id="sn-n" tabindex="-1">'+R.c+(nivel?' <span>'+R.n+'</span>':'')+'</h2></div></div>'+
   '<ol class="sn-esc" aria-label="Niveles">'+D.res.slice(1).map((x,k)=>'<li class="'+(k+1<nivel?'ya':k+1===nivel?'tu':'')+'"'+(k+1===nivel?' aria-current="true"':'')+'>'+x.c+'</li>').join('')+'</ol>'+
   '<p class="sn-p"><b>Lo que ya puedes.</b> '+esc(R.puedes)+'</p><p class="sn-p"><b>Lo que sigue.</b> '+esc(R.sigue)+'</p>'+falto+
   '<div class="sd-g-cta"><b>'+(nivel===4?'Mantén tu nivel practicando':'Sube de '+(nivel?R.c+' a '+D.res[nivel+1].c:'nivel desde cero')+' con el Simulador de Inglés')+'</b><span>Lecciones por nivel y práctica por sección, con un tutor que te explica en español por qué fallaste.</span>'+
   '<div class="sd-cupon" id="sd-cupon" role="status"></div><a class="sd-btn pm" href="'+D.ruta+'?plan=paquete'+REF+'#comprar">Quiero practicar</a></div>'+
   '<div class="sn-comp"><a class="sd-btn sd-sec" href="https://wa.me/?text='+encodeURIComponent(txt+' '+url)+'" target="_blank" rel="noopener">Mandar por WhatsApp</a><button class="sd-btn sd-sec" type="button" id="sn-comp" data-t="'+esc(txt)+'">'+(navigator.share?'Compartir':'Copiar liga')+'</button></div>'+
   '<h3 class="sd-h3">Cómo te fue por tema</h3><ul class="sd-sec">'+sec.map(x=>{const p=Math.round(100*x.a/x.n);return '<li><span><b>'+esc(x.s)+'</b><small>'+x.a+' de '+x.n+'</small></span><i class="sd-bar"><i class="'+(p>=70?'si':p>=40?'dos':'no')+'" style="width:'+Math.max(4,p)+'%"></i></i></li>'}).join('')+'</ul>'+
   (fallas.length?'<details class="sd-g-det"><summary>Ver mis errores y su explicación</summary><div class="sd-ref">'+fallas.map(k=>{const r=D.r[k];return '<div><b lang="en">'+rico(r.e)+'</b>'+(resp[k]<0?'No la contestaste.':'Pusiste <span lang="en">«'+rico(r.o[resp[k]])+'»</span>.')+' La correcta es <strong lang="en">'+rico(r.o[r.k])+'</strong><br>'+rico(r.rg)+'</div>'}).join('')+'</div></details>':'')+
   '<form class="sd-lead" id="sn-lead" novalidate><b>¿Te mandamos tu nivel y un plan de 7 días?</b><span>Es opcional. Te llega a tu correo con un consejo para lo que más te conviene practicar.</span>'+
   '<input name="nombre" placeholder="Tu nombre" aria-label="Tu nombre" autocomplete="name" maxlength="80"><input name="email" type="email" inputmode="email" placeholder="Tu correo" aria-label="Tu correo" autocomplete="email" maxlength="254">'+
   '<input name="sitio" class="sd-trampa" tabindex="-1" autocomplete="off" aria-hidden="true"><label class="sd-acepto"><input type="checkbox" name="acepto"><span>Acepto el <a href="/privacidad/" target="_blank">aviso de privacidad</a> y que me escriban por correo.</span></label>'+
   '<button class="sd-btn" type="submit">Mándamelo</button><p class="sd-msg" role="status"></p></form><button class="sd-btn sd-sec" type="button" id="sn-otra">Hacerlo otra vez con otras preguntas</button>'+
   '<p class="sd-nota sn-aviso">Es una estimación de Vorka México, no un certificado. No mide escuchar, hablar ni escribir textos.</p>';
  cupon();top();document.getElementById('sn-n').focus({preventScroll:true});
}
// El mismo 15 % por 24 horas del simulacro gratis (POST /api/simulador/prueba/codigo), uno por navegador mientras siga vigente
function cupon(){
  const caja=document.getElementById('sd-cupon'),K='sd_cupon_simulador-ingles';
  const pinta=c=>{try{localStorage.setItem('vorka_cupon',JSON.stringify({c:c.codigo,t:Date.now()}))}catch(e){}
    app.querySelectorAll('a[href*="?plan=paquete"]').forEach(a=>{a.href=a.getAttribute('href').replace(/(\\?plan=paquete)/,'$1&cupon='+encodeURIComponent(c.codigo));a.textContent='Practicar con mi '+c.pct+' % de descuento'});
    const f=new Date(c.hasta).toLocaleString('es-MX',{weekday:'long',hour:'2-digit',minute:'2-digit',hour12:false});
    caja.innerHTML='<b>✓ Tu '+c.pct+' % ya está aplicado</b><span>Por terminar el test. Vale un solo uso y vence el '+esc(f)+'.</span><small class="sd-cup-c2">Tu código, por si lo necesitas '+esc(c.codigo)+'</small>'};
  let c=null;try{c=JSON.parse(localStorage.getItem(K)||'null')}catch(e){}
  if(c&&Date.parse(c.hasta)>Date.now()+60e3)return pinta(c);
  fetch('/api/simulador/prueba/codigo',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({app:'simulador-ingles'})})
   .then(r=>r.ok?r.json():null).then(j=>{if(!j||!j.codigo){caja.remove();return}try{localStorage.setItem(K,JSON.stringify(j))}catch(e){}pinta(j)}).catch(()=>caja.remove());
}
app.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled)return;
  if(b.dataset.o!==undefined){sel=+b.dataset.o;app.querySelectorAll('.sd-op').forEach(x=>{x.classList.toggle('sel',x===b);x.setAttribute('aria-checked',x===b)});document.getElementById('sn-sig').disabled=false}
  else if(b.id==='sn-ir'){paso('nivel_ini');pregunta();top()}
  else if(b.id==='sn-sig'&&sel!==null)sigue(sel);
  else if(b.id==='sn-nose')sigue(-1);
  else if(b.id==='sn-otra')location.replace(location.pathname+'?otro='+Date.now()+'#sd');
  else if(b.id==='sn-comp'){const u=location.origin+location.pathname,t=b.dataset.t;
    if(navigator.share)navigator.share({title:'Test de nivel de inglés',text:t,url:u}).catch(()=>{});
    else if(navigator.clipboard)navigator.clipboard.writeText(t+' '+u).then(()=>{b.textContent='¡Copiada!'}).catch(()=>{})}
});
app.addEventListener('submit',e=>{const f=e.target;if(f.id!=='sn-lead')return;e.preventDefault();const m=f.querySelector('.sd-msg'),b=f.querySelector('button'),msg=t=>{m.textContent=t};
  if(f.nombre.value.trim().length<2)return msg('Escribe tu nombre.');if(!f.email.value||!f.email.checkValidity())return msg('Escribe un correo válido.');if(!f.acepto.checked)return msg('Acepta el aviso de privacidad para mandártelo.');
  b.disabled=true;b.textContent='Enviando…';const otra=t=>{msg(t);b.disabled=false;b.textContent='Mándamelo'};
  fetch('/api/simulador/prueba',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({app:'simulador-ingles',nivel:nivel,nombre:f.nombre.value,email:f.email.value,sitio:f.sitio.value,acepto:true,resultados:resp.map((v,k)=>({s:D.r[k].s,t:D.r[k].t,c:D.r[k].c,ok:bien(k)?1:0}))})})
   .then(r=>r.json().then(j=>({ok:r.ok,j:j}))).then(x=>{if(x.ok)f.innerHTML='<b>¡Listo! Revisa tu correo.</b><span>Si no lo ves en unos minutos, busca en spam o promociones.</span>';else otra((x.j&&x.j.error)||'No pudimos mandarlo. Intenta de nuevo.')}).catch(()=>otra('Sin conexión. Intenta de nuevo.'));
});
intro();
})();`;

const CSS = `
.sn-nose{display:block;margin:8px auto 0;min-height:44px;padding:0 16px;border:0;background:none;color:#5d5860;font:inherit;font-size:15px;font-weight:650;text-decoration:underline;text-underline-offset:3px;cursor:pointer}
.sd .sn-n{margin:2px 0 0;font-size:44px;line-height:1.05;letter-spacing:-.03em}.sn-n span{font-size:20px;letter-spacing:-.01em;color:#5d5860}
.sn-n:focus,.sd-enun:focus{outline:0}
.sn-esc{list-style:none;display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin:16px 0;padding:0}
.sn-esc li{padding:9px 0;border-radius:10px;background:#F0EEF2;color:#5d5860;text-align:center;font-size:14.5px;font-weight:700}
.sn-esc .ya{background:var(--pm-s);color:#141114}.sn-esc .tu{background:var(--pm);color:#fff}
.sn-p{margin:0 0 10px;font-size:16px;line-height:1.5;color:#4a4550}.sn-p b{color:#141114}
.sn-falto{margin:0 0 10px;font-size:14.5px;color:#5d5860}
.sn-comp{display:grid;gap:0 10px;margin-bottom:6px}@media(min-width:560px){.sn-comp{grid-template-columns:1fr 1fr}}
.sn-aviso{margin:16px 0 0}
.sn-tabla{width:100%;border-collapse:collapse;margin-top:18px;font-size:15.5px}.sn-tabla th,.sn-tabla td{padding:13px 12px;border-bottom:1px solid var(--line);text-align:left;vertical-align:top}.sn-tabla th[scope=row]{white-space:nowrap}
.sn-tabla small{display:block;font-weight:500;color:var(--fg-2)}
@media(max-width:640px){.sn-tabla thead{display:none}.sn-tabla tr{display:block;padding:14px 0;border-bottom:1px solid var(--line)}.sn-tabla th,.sn-tabla td{display:block;padding:2px 0;border:0}.sn-tabla td[data-t]::before{content:attr(data-t) " ";color:var(--fg-2)}}
.sn-txt{display:grid;gap:12px;margin-top:14px;max-width:720px;font-size:16.5px;line-height:1.6;color:var(--fg-2)}.sn-txt p{margin:0}.sn-txt b{color:var(--fg)}.sn-txt a{color:var(--morado);font-weight:600}
`;

export async function paginaNivel(env, sim) {
  const { tarjeta, barra } = await compraSimulador(env, { app: sim.APP, nombre: 'Simulador de Inglés', gratis: true, nota: 'Al terminar el test te damos un 15 % de descuento por 24 horas.',
    puntos: ['Lecciones por nivel, de A1 a B2', 'Tutor que te explica tus errores en español', 'Practica por sección, sin cronómetro'] });
  const color = colorDe(sim.APP);
  const ld = [
    { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: FAQ.map(f => ({ '@type': 'Question', name: f.p, acceptedAnswer: { '@type': 'Answer', text: f.r } })) },
    { '@context': 'https://schema.org', '@type': 'Quiz', name: 'Test de nivel de inglés', url: `${SITIO}${RUTA_NIVEL}`, inLanguage: 'es-MX', isAccessibleForFree: true, educationalLevel: 'A1, A2, B1, B2',
      about: { '@type': 'Thing', name: 'Idioma inglés' }, provider: { '@type': 'Organization', name: 'Vorka México', url: `${SITIO}/` } },
    migas('Test de nivel', RUTA_NIVEL, [['Simulador de Inglés', `${sim.RUTA}/`]]),
  ];
  const datos = { r: armarNivel(sim), bloque: POR_NIVEL, pasa: PASA, res: RESULTADOS, ruta: `${sim.RUTA}/` };
  const examen = ['', '', 'A2 Key (KET)', 'B1 Preliminary (PET)', 'B2 First (FCE)'];
  return pagina({
    titulo: 'Test de nivel de inglés gratis: descubre si eres A1, A2, B1 o B2', ruta: RUTA_NIVEL, imagen: `${SITIO}/assets/tienda/v3/simulador-ingles-og.jpg`,
    descripcion: '¿Qué nivel de inglés tienes? Haz este test gratis en menos de 10 minutos y ve tu nivel al instante, de A1 a B2, con tus errores explicados en español. Sin cuenta.',
    head: `<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script><style>${CSS_MANADA}${MOTOR.CSS}${CSS_GRATIS}${CSS}</style>${CSS_COMPRA}`,
    script: `window.SN=${JSON.stringify(datos).replace(/</g, '\\u003c')};${LOBO_JS}${JS}`,
    cuerpo: `<div class="sg" style="--pm:${color};--pm-s:color-mix(in srgb,${color} 11%,#fff)">
<section class="sg-hero"><div class="marco">
  <nav class="t-volver" aria-label="Ruta"><a href="${sim.RUTA}/">Simulador de Inglés</a> / Test de nivel</nav>
  <h1 class="t-h1">Test de nivel de inglés gratis</h1>
  <p class="t-lead">Descubre en menos de 10 minutos si tu inglés es A1, A2, B1 o B2. Ves tu resultado al instante, con tus errores explicados en español.</p>
</div></section>

<section class="sg-zona"><div class="marco sg-g">
  <div class="sg-quiz"><div class="sd-caja">${MOTOR.HTML}<noscript><p style="padding:18px">Para hacer el test activa JavaScript en tu navegador.</p></noscript></div></div>
  <div class="sg-lado">${tarjeta}</div>
</div></section>

<section class="t-sec suave"><div class="marco">
  <h2 class="h2">¿Qué significa cada nivel de inglés?</h2>
  <div class="sn-txt"><p>Los niveles vienen del Marco Común Europeo de Referencia, que va de A1 a C2. Este test llega hasta B2.</p></div>
  <table class="sn-tabla"><thead><tr><th scope="col">Nivel</th><th scope="col">Lo que puedes hacer</th><th scope="col">Examen de Cambridge de ese nivel</th></tr></thead><tbody>
  ${RESULTADOS.slice(1).map((x, k) => `<tr><th scope="row">${x.c}<small>${esc(x.n)}</small></th><td>${esc(x.puedes)}</td><td data-t="Examen de Cambridge">${examen[k + 1] || 'No tiene uno para adultos'}</td></tr>`).join('')}
  </tbody></table>
</div></section>

<section class="t-sec"><div class="marco">
  <h2 class="h2">¿Cómo calculamos tu nivel?</h2>
  <div class="sn-txt">
    <p>El test tiene 4 bloques, uno por nivel, y cada bloque trae ${POR_NIVEL} preguntas de gramática, vocabulario y conversación. Si aciertas ${PASA} o más, pasas al siguiente. Cuando un bloque ya no te sale, termina, y tu nivel es el último que pasaste.</p>
    <p><b>Usa «No me la sé».</b> Si adivinas, el resultado te puede poner en un nivel que todavía no tienes y vas a practicar cosas demasiado difíciles.</p>
    <p><b>Lo que no mide.</b> Escuchar, hablar y escribir textos. Por eso es una estimación y no sustituye un examen oficial.</p>
  </div>
</div></section>

<section class="t-sec suave"><div class="marco">
  <h2 class="h2">Ya sé mi nivel, ¿cómo lo subo?</h2>
  <div class="sn-txt">
    <p><b>Practica poco, pero diario.</b> Quince minutos al día te sirven más que dos horas el domingo.</p>
    <p><b>Empieza en tu nivel.</b> Si entiendes casi todo y fallas algunas, vas bien. Si fallas la mitad, baja un nivel y luego regresa.</p>
    <p><b>Entiende por qué fallaste.</b> En el <a href="${sim.RUTA}/">Simulador de Inglés</a> el tutor te da una pista, te deja intentarlo otra vez y luego te explica la regla en español. También puedes probar <a href="${sim.RUTA}/gratis/">10 preguntas gratis con tutor</a>.</p>
  </div>
  <div class="sg-botones"><a class="btn acento" href="${sim.RUTA}/?plan=paquete#comprar">Ver el Simulador de Inglés ${FLECHA}</a></div>
</div></section>

<section class="t-sec"><div class="marco">
  <h2 class="h2">Preguntas frecuentes</h2>
  <div class="t-faq" style="margin-top:22px">${FAQ.map(f => `<details><summary>${esc(f.p)}</summary><div>${esc(f.r)}</div></details>`).join('')}</div>
</div></section>

<section class="t-sec"><div class="marco"><p class="t-nota">Test de Vorka México con preguntas originales. No estamos afiliados a Cambridge, a ETS ni a ninguna institución certificadora.</p></div></section>
${barra}
</div>`,
  });
}
