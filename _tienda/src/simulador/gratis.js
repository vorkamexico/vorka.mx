// Simulacro gratis de cada simulador (dic 2026): vorka.mx/<simulador>/gratis/
// Para las búsquedas con «gratis» («simulador PAA gratis», «examen UNAM gratis»…), que tienen mucho más volumen que las de
// comprar. 10 preguntas del banco real repartidas por sección, sin cuenta: cronómetro, Vorka Wolf con pistas cuando fallas,
// el lobito festejando y, al terminar, aciertos por sección, qué reforzar, el código PR- de 15 % y la compra arriba.
//
// - Usa el mismo motor que la prueba de 5 preguntas (src/demos/simulador.js › MOTOR) con D.gratis = true.
// - Cada visita arma 10 preguntas nuevas al azar (la página es no-store) y solo esas 10 van al navegador: nunca el banco.
// - El correo es opcional al final: va al seguimiento de siempre (POST /api/simulador/prueba, seguimiento.js).
// - Las secciones de lectura (PAA, IPN, EXANI-II, prepa UG) traen su texto; las demás, preguntas sin texto, figura ni tabla.
import { esc, pagina } from '../paginas.js';
import { FLECHA } from '../marco.generado.js';
import { SITIO, migas } from '../seo.js';
import { MOTOR, mas } from '../demos/simulador.js';
import { compraSimulador, CSS_COMPRA } from './compra-arriba.js';
import { colorDe } from './instalable.js';
import { CSS_MANADA } from './venta.js';
import { RETO } from './reto-reglas.js';

export const N_GRATIS = 10;   // dic 2026: Brandon lo bajó de 20 a 10, para que se queden con ganas de más
const L = 'ABCDE';
const LARGO = 260;            // letras del enunciado: con más, en el celular ya no se ven las opciones sin deslizar

// Por simulador: cuántas preguntas de cada sección (suman N_GRATIS), cómo se llama el examen y quién lo aplica (para el aviso).
// plan: [id de la sección, cuántas, lectura?]. Las secciones de lectura toman un texto completo con sus preguntas.
export const GRATIS = {
  'simulador-paa': {
    examen: 'PAA', nombre: 'Simulador PAA', frase: 'Simulador PAA gratis', org: 'al College Board ni a ninguna universidad',
    plan: [['lectura', 3, true], ['redaccion', 2], ['matematicas', 3], ['ingles', 2]],
    secciones: 'Lectura, Redacción, Matemáticas e Inglés',
    lead: 'Contesta 10 preguntas tipo PAA de Lectura, Redacción, Matemáticas e Inglés y ve al instante cómo te fue en cada sección. Sin cuenta y sin tarjeta.',
    puntaje: 'El puntaje de 200 a 800 por sección lo da el simulador completo, con exámenes del tamaño del real.',
    ligas: [['/simulador-paa/calculadora/', 'Calculadora de puntaje PAA'], ['/simulador-paa/tec-de-monterrey/', 'PAA del Tec de Monterrey'], ['/simulador-paa/udeg/', 'PAA de la UdeG'], ['/simulador-paa/udem/', 'PAA de la UDEM']],
  },
  'simulador-unam': {
    examen: 'UNAM', nombre: 'Simulador UNAM', frase: 'Simulador UNAM gratis', org: 'a la UNAM',
    plan: [['matematicas', 1], ['fisica', 1], ['quimica', 1], ['biologia', 1], ['historia_universal', 1], ['historia_mexico', 1], ['literatura', 1], ['geografia', 1], ['espanol', 1], ['filosofia', 1]],
    secciones: 'Las 10 materias del examen: Matemáticas, Física, Química, Biología, Historia universal y de México, Literatura, Geografía, Español y Filosofía',
    lead: 'Contesta 10 preguntas tipo examen UNAM, una de cada materia, y ve al instante en cuáles vas bien y cuáles te conviene reforzar. Sin cuenta y sin tarjeta.',
    puntaje: 'Los aciertos sobre 120 con el peso de las materias de tu área los da el simulador completo.',
    ligas: [['/simulador-unam/aciertos/', 'Aciertos mínimos por carrera UNAM'], ['/simulador-unam/area-1/', 'Área 1'], ['/simulador-unam/area-2/', 'Área 2'], ['/simulador-unam/area-3/', 'Área 3'], ['/simulador-unam/area-4/', 'Área 4']],
  },
  'simulador-ipn': {
    examen: 'IPN', nombre: 'Simulador IPN', frase: 'Simulador IPN gratis', org: 'al IPN',
    plan: [['matematicas', 2], ['escrita', 1], ['lectora', 2, true], ['fisica', 2], ['quimica', 1], ['biologia', 1], ['ingles', 1]],
    secciones: 'Matemáticas, Comunicación escrita, Comprensión lectora, Física, Química, Biología e Inglés',
    lead: 'Contesta 10 preguntas tipo examen de admisión del IPN (nivel superior) y ve al instante cómo te fue en cada materia. Sin cuenta y sin tarjeta.',
    puntaje: 'Los aciertos sobre 140 con el peso de las materias de tu área los da el simulador completo.',
    ligas: [['/simulador-ipn/aciertos/', 'Lugares por carrera del IPN']],
  },
  'simulador-exani-ii': {
    examen: 'EXANI-II', nombre: 'Simulador EXANI-II', frase: 'Simulador EXANI-II gratis', org: 'al CENEVAL ni a ninguna universidad',
    plan: [['comprension_lectora', 3, true], ['redaccion_indirecta', 2], ['pensamiento_matematico', 3], ['ingles', 2]],
    secciones: 'Comprensión lectora, Redacción indirecta, Pensamiento matemático e Inglés',
    lead: 'Contesta 10 preguntas tipo EXANI-II de las secciones que presentan todos (Comprensión lectora, Redacción indirecta y Pensamiento matemático) más Inglés, y ve al instante cómo te fue. Sin cuenta y sin tarjeta.',
    puntaje: 'Los módulos de tu carrera y el examen de 168 reactivos van en el simulador completo.',
    ligas: [['/simulador-exani-ii/universidades/', '¿Qué examen pide tu universidad?'], ['/simulador-exani-ii/buap/', 'EXANI-II BUAP'], ['/simulador-exani-ii/uanl/', 'EXANI-II UANL'], ['/simulador-exani-ii/uady/', 'EXANI-II UADY']],
  },
  'simulador-excoba': {
    examen: 'EXCOBA', nombre: 'Simulador EXCOBA', frase: 'Simulador EXCOBA gratis', org: 'a la UAQ, a la UG ni a quienes elaboran el EXCOBA',
    plan: [['pri_espanol', 2], ['pri_matematicas', 2], ['sec_espanol', 1], ['sec_matematicas', 2], ['sec_ciencias_naturales', 2], ['sec_ciencias_sociales', 1]],
    secciones: 'Español y Matemáticas de primaria, y Español, Matemáticas, Ciencias naturales y Ciencias sociales de secundaria',
    lead: 'Contesta 10 preguntas tipo EXCOBA de la parte que presentan todos (primaria y secundaria) y ve al instante cómo te fue en cada asignatura. Sin cuenta y sin tarjeta.',
    puntaje: 'Las asignaturas de bachillerato de tu carrera y las preguntas de elegir varias, clasificar y escribir la respuesta van en el simulador completo.',
    ligas: [['/simulador-excoba/uaq/', 'EXCOBA UAQ'], ['/simulador-excoba/ug/', 'EXCOBA UG']],
  },
  'simulador-ecoems': {
    examen: 'ECOEMS', nombre: 'Simulador ECOEMS', frase: 'Simulador ECOEMS gratis', org: 'a la COMIPEMS, a la UNAM ni al IPN',
    plan: [['habilidad_verbal', 1], ['habilidad_matematica', 1], ['espanol', 1], ['matematicas', 1], ['biologia', 1], ['fisica', 1], ['quimica', 1], ['historia', 1], ['geografia', 1], ['formacion_civica', 1]],
    secciones: 'Habilidad verbal y matemática, Español, Matemáticas, Biología, Física, Química, Historia, Geografía y Formación cívica',
    lead: 'Contesta 10 preguntas tipo ECOEMS de las 10 materias y ve al instante cuáles te conviene reforzar para entrar a la prepa de la UNAM o del IPN. Sin cuenta y sin tarjeta.',
    puntaje: 'Los aciertos sobre 128 del examen completo los da el simulador completo.',
    ligas: [],
  },
  'simulador-prepa-ug': {
    examen: 'prepa UG (EXANI-I)', nombre: 'Simulador prepa UG', frase: 'Simulador prepa UG gratis', org: 'al CENEVAL ni a la Universidad de Guanajuato',
    plan: [['comprension_lectora', 2, true], ['redaccion_indirecta', 2], ['pensamiento_matematico', 3], ['pensamiento_cientifico', 2], ['ingles', 1]],
    secciones: 'Comprensión lectora, Redacción indirecta, Pensamiento matemático, Pensamiento científico e Inglés',
    lead: 'Contesta 10 preguntas tipo EXANI-I para la prepa de la Universidad de Guanajuato y ve al instante cómo te fue en cada área. Sin cuenta y sin tarjeta.',
    puntaje: 'Los aciertos sobre 160 con el peso de cada área los da el simulador completo.',
    ligas: [],
  },
  'simulador-piense-ii': {
    examen: 'PIENSE II', nombre: 'Simulador PIENSE II', frase: 'Simulador PIENSE II gratis', org: 'al College Board, al Tec de Monterrey ni a ninguna escuela',
    plan: [['habilidad_cognoscitiva', 3], ['espanol', 2], ['matematicas', 3], ['ingles', 2]],
    secciones: 'Habilidad cognoscitiva, Español, Matemáticas e Inglés',
    lead: 'Contesta 10 ejercicios tipo PIENSE II de las 4 pruebas (Habilidad cognoscitiva, Español, Matemáticas e Inglés) y ve al instante cómo te fue en cada una. Sin cuenta y sin tarjeta.',
    puntaje: 'Los aciertos de las 4 pruebas completas (154 ejercicios) los da el simulador completo.',
    ligas: [['/simulador-piense-ii/guia/', 'Guía PIENSE II con ejemplos resueltos'], ['/simulador-piense-ii/prepatec/', 'PIENSE II PrepaTec'], ['/simulador-piense-ii/cetys/', 'PIENSE II CETYS'], ['/simulador-piense-ii/udeg/', 'PIENSE II prepa UdeG']],
  },
  'simulador-ingles': {
    examen: 'inglés', nombre: 'Simulador de Inglés', frase: 'Examen de inglés gratis', org: 'a Cambridge, a ETS ni a ninguna institución certificadora',
    plan: [['en_lectura', 2, true], ['en_gramatica', 3], ['en_vocabulario', 2], ['en_conversacion', 2], ['en_redaccion', 1]],
    secciones: 'Gramática, Vocabulario, Conversación, Lectura y Redacción',
    lead: 'Contesta 10 preguntas de inglés de nivel A2 a B2 y ve al instante cómo te fue en gramática, vocabulario, conversación, lectura y redacción. Sin cuenta y sin tarjeta.',
    puntaje: 'Tus aciertos en el examen completo de 100 ejercicios, por sección y por tema, los da el simulador completo.',
    ligas: [['/simulador-ingles/test-de-nivel/', 'Test de nivel de inglés gratis']],
  },
};

// Sirve para el simulacro: opción única, sin figura ni tabla y con todo el tutor (pista, pasos y regla)
export const sirve = r => Array.isArray(r.opciones) && r.opciones.length >= 3 && r.opciones.length <= 5 && Number.isInteger(r.correcta)
  && r.correcta >= 0 && r.correcta < r.opciones.length && !r.figura && !r.tabla && r.pista && Array.isArray(r.pasos) && r.pasos.length && r.regla;
// Azar con semilla (mulberry32): el Reto Vorka (reto.js) vuelve a sacar las mismas 10 preguntas con la semilla del simulacro
export const azarDe = semilla => { let a = semilla >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
export const semillaNueva = () => (crypto.getRandomValues(new Uint32Array(1))[0] % 2147483646) + 1;
const barajar = (a, azar) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(azar() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

// Las preguntas de un intento, ya en el formato del motor: { r: [...], lec: { id: { t, p } } }.
// Las opciones se barajan y los {A}…{E} de pistas, pasos y regla se cambian por la letra que les tocó.
export function armarGratis(sim, cfg, azar = Math.random) {
  const B = sim.BANCO, r = [], lec = {};
  for (const [id, n, lectura] of cfg.plan) {
    // El ritmo es el del examen completo (si el simulador lo tiene); el nombre, el de la sección
    const base = B.SECCIONES.find(x => x.id === id), ex = (B.SECCIONES_EXAMEN || []).find(x => x.id === id) || base;
    if (!base || !ex) throw new Error(`Simulacro gratis ${sim.APP}: falta la sección ${id}`);
    const s = { nombre: base.nombre || ex.nombre }, seg = Math.round(ex.minutos * 60 / ex.reactivos);
    const pool = B.REACTIVOS.filter(x => x.seccion === id && sirve(x));
    let elegidos = [];
    if (lectura) {
      const porTexto = {};
      for (const x of pool) if (x.texto && B.TEXTOS?.[x.texto]?.parrafos?.length) (porTexto[x.texto] ||= []).push(x);
      for (const t of barajar(Object.keys(porTexto), azar)) {
        if (elegidos.length >= n) break;
        const toma = porTexto[t].slice(0, n - elegidos.length);
        elegidos.push(...toma.map((x, k) => ({ x, t, primero: k === 0 })));
        lec[t] = { t: B.TEXTOS[t].titulo || '', p: B.TEXTOS[t].parrafos };
      }
    } else {
      elegidos = barajar(pool.filter(x => !x.texto), azar).slice(0, n).map(x => ({ x }));
    }
    if (elegidos.length < n) throw new Error(`Simulacro gratis ${sim.APP}: faltan preguntas en ${id}`);
    for (const { x, t, primero } of elegidos) {
      const tema = B.TEMAS[x.tema] || {};
      const orden = barajar(x.opciones.map((_, k) => k), azar);
      const letra = t2 => String(t2).replace(/\{([A-E])\}/g, (m, l) => { const k = orden.indexOf(L.indexOf(l)); return k >= 0 ? L[k] : l; });
      r.push({ s: s.nombre, t: tema.nombre || s.nombre, c: tema.consejo || '', e: x.enunciado, o: orden.map(k => x.opciones[k]), k: orden.indexOf(x.correcta),
        p: letra(x.pista), pa: x.pasos.map(letra), rg: letra(x.regla), seg: seg + (primero ? 90 : 0), ...(t ? { x: t } : {}) });
    }
  }
  // Las lecturas van al final (dic 2026): en el celular la primera pregunta era un texto largo y más de la mitad se iba.
  // Se ordena ya armado, así una semilla vieja del Reto sigue dando las mismas 10 preguntas.
  // Primero las cortas, luego las de enunciado largo (los «segmentos» de Redacción) y al final las lecturas.
  const grupo = x => x.x ? 2 : x.e.length > LARGO ? 1 : 0;
  return { r: [0, 1, 2].flatMap(g => r.filter(x => grupo(x) === g)), lec };
}

const faqDe = (g, n) => [
  { p: `¿El simulacro gratis del ${g.examen} es de verdad gratis?`, r: `Sí. Contestas las ${n} preguntas y ves tu resultado sin crear cuenta ni dar tarjeta. Al final puedes dejar tu correo si quieres que te mandemos el resultado con un plan de 7 días, pero no es obligatorio.` },
  { p: '¿Cuántas preguntas trae y cuánto dura?', r: `${n} preguntas de ${g.secciones}. Te toma entre 10 y 15 minutos. Cada pregunta tiene su cronómetro, que se pausa mientras lees la pista.` },
  { p: '¿Las preguntas son del examen oficial?', r: `No. Son preguntas originales del banco del ${g.nombre}, escritas con el temario y el tipo de preguntas del examen. No estamos afiliados ${g.org}.` },
  { p: '¿Me da un puntaje?', r: `Te da tus aciertos por sección y qué temas reforzar. Con ${n} preguntas no se puede estimar un puntaje serio. ${g.puntaje}` },
  { p: '¿Puedo hacerlo otra vez?', r: 'Sí. Cada vez que lo empiezas salen preguntas distintas del banco del simulador.' },
  { p: '¿Qué tiene el simulador completo?', r: `${mas()} Además, tu lobito te acompaña con tu racha de días y tus logros.` },
];

export async function paginaGratis(env, sim) {
  const g = GRATIS[sim.APP];
  if (!g) return null;
  const RUTA = sim.RUTA, ruta = `${RUTA}/gratis/`, n = N_GRATIS;
  const semilla = semillaNueva();
  const { r, lec } = armarGratis(sim, g, azarDe(semilla));
  const { tarjeta, barra } = await compraSimulador(env, { app: sim.APP, nombre: g.nombre, gratis: true, nota: 'Al terminar el simulacro gratis te damos un 15 % de descuento por 24 horas.' });
  const faq = faqDe(g, n);
  const ld = [
    { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faq.map(f => ({ '@type': 'Question', name: f.p, acceptedAnswer: { '@type': 'Answer', text: f.r } })) },
    migas('Simulacro gratis', ruta, [[g.nombre, `${RUTA}/`]]),
  ];
  const datos = { gratis: true, examen: g.examen, secciones: g.secciones, ruta: `${RUTA}/`, mas: mas(), cta: `Quiero el ${g.nombre} completo`, r, lec,
    semilla, retoPct: RETO.pct, retoPremio: RETO.premioCompras };   // Reto Vorka: al terminar puede retar a sus amigos con estas mismas 10
  const color = colorDe(RUTA.slice(1));
  const secciones = [];
  for (const x of r) { const s = secciones.find(y => y.s === x.s); s ? s.n++ : secciones.push({ s: x.s, n: 1 }); }
  return pagina({
    titulo: `${g.frase} 2027: ${n} preguntas con resultado | Vorka México`, ruta,
    descripcion: `${g.frase}: ${n} preguntas tipo ${g.examen} con cronómetro, pistas del tutor y resultado por sección al instante. Sin cuenta y sin tarjeta.`,
    head: `<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script><style>${CSS_MANADA}${MOTOR.CSS}${CSS_GRATIS}</style>${CSS_COMPRA}`,
    script: `window.SD=${JSON.stringify(datos).replace(/</g, '\\u003c')};${MOTOR.JS}`,
    cuerpo: `<div class="sg" style="--pm:${color};--pm-s:color-mix(in srgb,${color} 11%,#fff)">
<section class="sg-hero"><div class="marco">
  <nav class="t-volver" aria-label="Ruta"><a href="${RUTA}/">${esc(g.nombre)}</a> / Simulacro gratis</nav>
  <h1 class="t-h1">${esc(g.frase)}: ${n} preguntas con resultado al instante</h1>
  <p class="t-lead">${esc(g.lead)}</p>
</div></section>

<section class="sg-zona"><div class="marco sg-g">
  <div class="sg-quiz"><div class="sd-caja">${MOTOR.HTML}</div></div>
  <div class="sg-lado">${tarjeta}</div>
</div></section>

<section class="sg-zona"><div class="marco">
  <div class="sg-esencial">
    <h2>Lo esencial</h2>
    <ul>
      <li><b>${n} preguntas</b> del banco real del ${esc(g.nombre)}, repartidas por sección.</li>
      <li><b>Gratis y sin cuenta.</b> Empiezas en un clic; el correo solo si quieres que te mandemos tu resultado.</li>
      <li><b>Vorka Wolf te ayuda.</b> Si fallas, te da una pista y otra oportunidad; luego, la solución paso a paso.</li>
      <li><b>Resultado al instante</b> por sección, con los temas que te conviene reforzar.</li>
    </ul>
  </div>
</div></section>

<section class="t-sec suave"><div class="marco">
  <div class="cab"><h2 class="h2">Qué trae este simulacro</h2>
  <p class="lead">Cada vez que lo empiezas salen preguntas distintas de estas secciones:</p></div>
  <ul class="sg-lista">${secciones.map(s => `<li><span>${esc(s.s)}</span><b class="num">${s.n}</b></li>`).join('')}</ul>
  <p class="sg-nota">${esc(g.puntaje)}</p>
  <div class="sg-botones"><a class="btn acento" href="${RUTA}/?plan=paquete#comprar">Ver el ${esc(g.nombre)} completo ${FLECHA}</a></div>
</div></section>

<section class="t-sec"><div class="marco sg-reto">
  <h2 class="h2">Hazlo con tus amigos</h2>
  <p class="lead">Al terminar te damos una liga para retar a tus amigos con estas mismas ${n} preguntas. Ellos pagan ${RETO.pct} % menos con tu código y tú ganas el simulador completo cuando ${RETO.premioCompras} compran. <a href="/reto/">Así funciona el Reto Vorka</a></p>
</div></section>

<section class="t-sec"><div class="marco">
  <h2 class="h2">Preguntas frecuentes del ${esc(g.frase.replace('Simulador', 'simulador'))}</h2>
  <div class="t-faq" style="margin-top:22px">${faq.map(f => `<details><summary>${esc(f.p)}</summary><div>${esc(f.r)}</div></details>`).join('')}</div>
  ${g.ligas.length ? `<p class="sg-ligas">También te puede servir: ${g.ligas.map(([u, t]) => `<a href="${u}">${esc(t)}</a>`).join(' · ')}</p>` : ''}
</div></section>

<section class="t-sec"><div class="marco"><p class="t-nota">Simulacro de práctica de Vorka México con preguntas originales. No estamos afiliados ${esc(g.org)}.</p></div></section>
${barra}
</div>`,
  });
}

export const CSS_GRATIS = `
.sg-hero{padding:clamp(12px,3vw,36px) 0 8px}
.sg-hero h1{margin-top:14px;max-width:820px}.sg-hero .t-lead{margin-top:12px;max-width:720px}
.sg-esencial{margin-top:18px;max-width:720px;padding:16px 18px;border-radius:var(--r);background:var(--card);border-left:3px solid var(--pm)}
.sg-esencial h2{margin:0 0 8px;font-size:16px;letter-spacing:-.01em}
.sg-esencial ul{margin:0;padding-left:18px;display:grid;gap:5px;color:var(--fg-2);font-size:15.5px}.sg-esencial b{color:var(--fg)}
.sg-zona{padding:10px 0 clamp(36px,5vw,64px)}
.sg-g{display:grid;gap:24px;align-items:start}
@media(min-width:980px){.sg-g{grid-template-columns:minmax(0,1.5fr) minmax(0,1fr)}.sg-lado{position:sticky;top:96px}.sg-lado .ca-caja{margin-top:0;grid-template-columns:1fr}}
.sg-quiz .sd-caja{background:#fff;color:#141114;border:1px solid var(--line);border-radius:var(--r);box-shadow:var(--sombra);overflow:hidden;scroll-margin-top:70px}
.sg-quiz .sd{padding:clamp(18px,3vw,28px)}
.sg-quiz .sd-regla span{text-transform:none;letter-spacing:0;font-size:13px}
.sg-lista{list-style:none;margin:18px 0 0;padding:0;display:grid;gap:8px;max-width:620px}
.sg-lista li{display:flex;justify-content:space-between;gap:12px;padding:12px 16px;border-radius:12px;background:var(--card);border:1px solid var(--line);font-size:15.5px}
.sg-nota{margin-top:14px;color:var(--fg-2);font-size:15px;max-width:720px}
.sg-botones{margin-top:18px}
.sg-reto .lead a{color:var(--morado);font-weight:650}
.sg-ligas{margin-top:22px;color:var(--fg-2);font-size:15px}.sg-ligas a{color:var(--morado)}
`;
