// Simulador UNAM por área (dic 2026): /simulador-unam/area-1/ … /area-4/. La gente busca «simulador unam área 2»; el PAA creció
// con páginas por universidad y la UNAM no tenía una página por área. Cada una dice qué materias trae el examen de esa área
// (distribución de referencia: la UNAM no publica el desglose oficial), qué carreras son de esa área con su mínimo 2021–2026
// (DGAE) y lleva la compra arriba. Datos: unam.js (MATERIA, DISTRIBUCION) y unam-aciertos.js (CARRERAS).
import { esc, pagina } from '../paginas.js';
import { FLECHA } from '../marco.generado.js';
import { SITIO } from '../seo.js';
import { CSS } from './paa-universidades.js';
import { MATERIA, DISTRIBUCION, FAQ_UNAM } from './unam.js';
import { CARRERAS, AREAS, MINIMO_PAGINA, RUTA_ACIERTOS, CSS_UA, nombreCorto } from './unam-aciertos.js';
import { compraSimulador, CSS_COMPRA } from './compra-arriba.js';

const RUTA = '/simulador-unam';
export const AREAS_UNAM = ['1', '2', '3', '4'];
export const rutaArea = a => `${RUTA}/area-${a}/`;
const CORTOS = { 1: 'Ingenierías y Físico-Matemáticas', 2: 'Ciencias de la Salud', 3: 'Ciencias Sociales', 4: 'Humanidades y Artes' };

function ld(faq, migas) {
  return `<script type="application/ld+json">${JSON.stringify([
    { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faq.map(f => ({ '@type': 'Question', name: f.p, acceptedAnswer: { '@type': 'Answer', text: f.r } })) },
    { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: migas.map(([n, u], i) => ({ '@type': 'ListItem', position: i + 1, name: n, item: `${SITIO}${u}` })) },
  ]).replace(/</g, '\\u003c')}</script>`;
}

const CSS_AREA = `<style>
.ar-t{width:100%;border-collapse:collapse;margin-top:18px;font-size:15px;background:var(--card);border-radius:var(--r);overflow:hidden;box-shadow:var(--sombra)}
.ar-t th,.ar-t td{text-align:left;padding:12px 14px;border-bottom:1px solid var(--line);vertical-align:top}
.ar-t thead th{font-size:13px;color:var(--fg-2);font-weight:650}.ar-t td:last-child{color:var(--fg-2)}
.ar-n{font-weight:800;font-size:17px;white-space:nowrap}
.ar-areas{display:flex;flex-wrap:wrap;gap:8px;margin-top:16px;padding:0;list-style:none}
.ar-areas a{display:inline-block;padding:8px 12px;border:1px solid var(--line);border-radius:999px;background:var(--card);font-size:14.5px;color:inherit;text-decoration:none}
@media(max-width:640px){.ar-t td:last-child,.ar-t thead th:last-child{display:none}}
</style>`;

// /simulador-unam/area-<n>/
export async function paginaAreaUnam(env, a) {
  if (!DISTRIBUCION[a]) return null;
  const nombre = AREAS[a], corto = CORTOS[a], ruta = rutaArea(a);
  const materias = MATERIA.filter(([id]) => DISTRIBUCION[a][id]).map(([id, n, , d]) => ({ n, d, r: DISTRIBUCION[a][id] })).sort((x, y) => y.r - x.r);
  const fuertes = materias.filter(m => m.n !== 'Español').slice(0, 3).map(m => m.n);
  const yFuertes = `${fuertes.slice(0, -1).join(', ')} y ${fuertes.at(-1)}`;
  const carreras = Object.entries(CARRERAS).filter(([, c]) => c.area === +a).sort((x, y) => y[1].max - x[1].max);
  const conPagina = carreras.filter(([, c]) => c.max >= MINIMO_PAGINA);
  const { tarjeta, barra } = await compraSimulador(env, { app: 'simulador-unam', nombre: 'Simulador UNAM', para: `Área ${a}`,
    puntos: [`Examen del Área ${a}: 120 preguntas en 3 horas`, 'Tutor con pistas cuando fallas', 'Tus aciertos estimados contra el mínimo de tu carrera'] });
  const faq = [
    { p: `¿Qué materias vienen en el examen UNAM del Área ${a}?`, r: `${materias.map(m => `${m.n} (${m.r})`).join(', ')}: 120 preguntas en total. Es la distribución de referencia en la que coinciden las guías de preparación; la UNAM no publica un desglose oficial por materia.` },
    { p: `¿Qué carreras son del Área ${a}?`, r: `${carreras.length} carreras de la UNAM, entre ellas ${carreras.slice(0, 6).map(([, c]) => c.carrera).join(', ')}. La lista completa, con su mínimo de aciertos 2021–2026 por plantel, está en esta página.` },
    { p: `¿Cuántos aciertos piden en el Área ${a}?`, r: `Depende de la carrera y el plantel. Según la DGAE, el menor número de aciertos con el que alguien entró entre 2021 y 2026 va de ${Math.min(...carreras.map(([, c]) => c.min))} a ${Math.max(...carreras.map(([, c]) => c.max))} en las carreras del Área ${a}. La UNAM no fija un mínimo: el corte cambia cada año.` },
    FAQ_UNAM.find(f => /Cuándo es el examen/.test(f.p)),
    { p: '¿Puedo practicar con otra área en el simulador?', r: 'Sí. Eliges tu área al entrar y puedes cambiarla cuando quieras; cada examen se arma con las materias y el peso del área elegida.' },
  ].filter(Boolean);
  return pagina({
    titulo: `Simulador UNAM Área ${a} 2027: ${corto} | Vorka México`, ruta,
    descripcion: `Examen de práctica UNAM del Área ${a} (${nombre}): 120 preguntas en 3 horas con el peso de ${yFuertes}, tutor con pistas y aciertos por materia. Prueba 10 preguntas gratis.`,
    imagen: `${SITIO}/assets/tienda/v3/simulador-unam-og.jpg`,
    head: ld(faq, [['Simulador UNAM', `${RUTA}/`], [`Área ${a}`, ruta]]) + CSS + CSS_UA + CSS_AREA + CSS_COMPRA,
    cuerpo: `
<section class="pu-hero"><div class="marco">
  <nav class="t-volver" aria-label="Ruta"><a href="${RUTA}/">Simulador UNAM</a> / Área ${a}</nav>
  <h1 class="t-h1">Simulador UNAM Área ${a}: ${esc(nombre)}</h1>
  <p class="t-lead">El examen de licenciatura de la UNAM tiene 120 preguntas en 3 horas, y en el Área ${a} pesan más ${esc(yFuertes)}. Practícalo con ese peso, con un tutor que te da pistas cuando fallas, y ve cuántos aciertos sacas contra el mínimo de tu carrera.</p>
  ${tarjeta}
</div></section>

<section class="t-sec suave"><div class="marco">
  <h2 class="h2">Las materias del examen del Área ${a}</h2>
  <table class="ar-t"><thead><tr><th scope="col">Materia</th><th scope="col">Preguntas</th><th scope="col">Qué evalúa</th></tr></thead>
  <tbody>${materias.map(m => `<tr><th scope="row">${esc(m.n)}</th><td class="ar-n">${m.r}</td><td>${esc(m.d)}</td></tr>`).join('')}<tr><th scope="row">Total</th><td class="ar-n">120 · 3 h</td><td>Todas de opción múltiple.</td></tr></tbody></table>
  <p class="pu-fuente">Distribución de referencia en la que coinciden las guías de preparación: la UNAM no publica un desglose oficial por materia. Las 120 preguntas y las 3 horas son del instructivo 2026 de la DGAE.</p>
</div></section>

<section class="t-sec"><div class="marco">
  <h2 class="h2">Carreras del Área ${a} y sus aciertos</h2>
  <p class="lead" style="margin-top:10px">El menor número de aciertos con el que alguien entró entre 2021 y 2026, según la DGAE. Toca tu carrera para verla por plantel y calcular si te alcanza.</p>
  <table class="ar-t"><thead><tr><th scope="col">Carrera</th><th scope="col">Mínimo 2021–2026</th><th scope="col">Programas</th></tr></thead>
  <tbody>${carreras.map(([s, c]) => `<tr><th scope="row">${c.max >= MINIMO_PAGINA ? `<a href="${RUTA_ACIERTOS}${s}/">${esc(nombreCorto(s) !== c.carrera ? `${c.carrera} (${nombreCorto(s)})` : c.carrera)}</a>` : esc(c.carrera)}</th><td class="ar-n">${c.max === c.min ? c.max : `${c.min}–${c.max}`}</td><td>${c.programas.length}</td></tr>`).join('')}</tbody></table>
  <p class="pu-nota">${conPagina.length} de ${carreras.length} carreras tienen su página con la calculadora. <a href="${RUTA_ACIERTOS}">Ver las 220 opciones de las 4 áreas</a>.</p>
</div></section>

<section class="t-sec suave"><div class="marco">
  <h2 class="h2">Cómo practicar para el Área ${a}</h2>
  <div class="pu-grid">
    <div class="pu-card"><h3>Primero, mide dónde estás</h3><p>Haz un simulacro Medio (60 preguntas en 90 minutos) y ve qué materias te restan más aciertos.</p></div>
    <div class="pu-card"><h3>Practica por materia</h3><p>Empieza por las que más pesan en tu área: ${esc(fuertes.join(', '))}. Cada error trae pista y explicación paso a paso.</p></div>
    <div class="pu-card"><h3>Cierra con el examen completo</h3><p>120 preguntas en 3 horas, sin pistas, para llegar sabiendo cuántos aciertos sacas y cuántos te faltan.</p></div>
  </div>
  <div class="pu-botones"><a class="btn acento" href="${RUTA}/?plan=paquete#comprar">Comprar el simulador UNAM ${FLECHA}</a><a class="btn blanco" href="${RUTA}/gratis/">Simulacro gratis de 10 preguntas</a></div>
  <ul class="ar-areas" aria-label="Otras áreas">${AREAS_UNAM.filter(x => x !== a).map(x => `<li><a href="${rutaArea(x)}">Área ${x} · ${esc(CORTOS[x])}</a></li>`).join('')}</ul>
</div></section>

<section class="t-sec"><div class="marco">
  <div><span class="etiqueta">Preguntas frecuentes</span><h2 class="h2" style="margin-top:14px">El examen UNAM del Área ${a}</h2></div>
  <div class="t-faq" style="margin-top:22px">${faq.map(f => `<details><summary>${esc(f.p)}</summary><div>${esc(f.r)}</div></details>`).join('')}</div>
  <p class="t-nota" style="margin-top:22px">Simulador de práctica de Vorka México con reactivos originales. No estamos afiliados a la UNAM. Confirma siempre la convocatoria vigente.</p>
</div></section>${barra}`,
  });
}
