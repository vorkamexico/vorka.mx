// Vorka Learn · portada (/learn/), índice de cada sección (/learn/<sección>/) y guías de exámenes (/learn/<examen>/<guía>/).
// Todo sale del catálogo (learn/datos.js): una sección nueva aparece sola en la portada y tiene su índice con
// paginaIndiceSeccion(clave). Los artículos usan la plantilla común paginaArticulo (learn/articulo.js).
// Los textos viven en los archivos de datos (src/simulador/guias.js, src/learn-finanzas.js); aquí solo cómo se ven.
import { GRATIS, N_GRATIS } from '../simulador/gratis.js';
import { aspecto } from './secciones.js';
import { llamadoProducto } from './cta.js';
import { esc } from '../paginas.js';
import { listaCursos } from '../cursos/catalogo.js';
import { FLECHA } from '../marco.generado.js';
import { paginaLearn } from '../learn.js';
import { espacioAnuncio } from '../anuncios.js';
import { UNIVERSIDADES } from '../simulador/paa-universidades.js';
import { SIMS, guia, rutaGuia, rutaIndice, tituloGuia, ACTUALIZADO, ACTUALIZADO_TXT, LEARN_PORTADA } from '../simulador/guias.js';
import { SITIO, RUTA_LEARN, RUTA_BUSCAR, RUTA_ACERCA, ld, entrada, ORG, LEARN, SITIO_LEARN, migas, migasLd } from './piezas.js';
import { arte, arteHero } from './arte.js';
import { secciones, seccionDe, articulos, articuloEn, ogSeccion, OG_LEARN } from './datos.js';
import { iconoDe } from './encabezado.js';
import { ICONOS_LR } from './lectura.js';
import { paginaArticulo } from './articulo.js';
import { tarjetaArticulo, tarjeta } from './tarjetas.js';
import { panelAvance, avanceSeccion, insignias, NIVELES } from './avance.js';
import { HERRAMIENTAS, RUTA_HERRAMIENTAS } from './herramientas.js';

export { SITIO, ld, ORG, LEARN, SITIO_LEARN, migas, migasLd };
export { etiqueta, tarjeta, tarjetaArticulo } from './tarjetas.js';

// ---------- guía de un examen ----------
// Dos llamados al producto (decisión de Brandon: la compra arriba en cuanto AdSense aprobara, 18-dic-2026): la tarjeta con
// precio al terminar el primer apartado (compra; la arma rutasLearn con el precio de D1) y este al final del artículo.
// Sin barra fija: taparía los anuncios de AdSense, que lo prohíbe.
const llamadoSim = (sim, s) => llamadoProducto({ etiqueta: 'Practica con el simulador', producto: s.titulo, de: 'Simulador de práctica · Vorka México', icono: 'palomita',
  titulo: s.clave === 'paa' ? '¿Cuántos puntos sacarías hoy en la PAA?' : `¿Quieres saber cuántos aciertos llevas en el examen ${esc(s.examen)}?`,
  texto: 'Haz un examen de práctica con el formato de tu examen y descubre qué te falta antes del día real.',
  puntos: ['Reactivos originales, con el formato y el tiempo del examen.', 'Un reporte de qué materias y temas reforzar.', s.clave === 'paa' ? 'Tu puntaje estimado de 200 a 800 por parte, para compararlo con tu meta.' : 'Aciertos estimados para ponerte una meta.'],
  nota: 'Es un simulador de práctica de Vorka México: sus puntajes y aciertos son estimaciones para orientar tu estudio.',
  href: `/${sim}/`, boton: 'Practicar ahora', ...(GRATIS[sim] ? { href2: `/${sim}/gratis/`, boton2: `Probar ${N_GRATIS} preguntas gratis` } : { href2: rutaIndice(sim), boton2: `Más guías de ${esc(s.examen)}` }) });

export function paginaGuia(sim, slug, anuncios = null, compra = '') {
  const x = guia(sim, slug), s = SIMS[sim];
  if (!x || !s) return null;
  const ruta = rutaGuia(x);
  // Sigue leyendo: solo guías de Learn (las que la guía pide y, si faltan, las demás del mismo examen)
  const mismas = articulos().filter(a => a.clave === s.clave).map(a => a.ruta);
  const rel = [...new Set([...(x.relacionadas || []), ...mismas])].filter(r => r !== ruta && articuloEn(r)).slice(0, 3)
    .map(r => { const y = articuloEn(r).x; return { href: r, h1: y.h1, descripcion: y.descripcion }; });
  return paginaArticulo(x, {
    ruta, titulo: tituloGuia(x), lugares: [['Vorka Learn', RUTA_LEARN], [s.examen, rutaIndice(sim)], [x.h1, ruta]],
    kicker: `Guía · ${s.examen}`, imagen: s.og, actual: s.clave, anuncios, actualizado: x.actualizado || ACTUALIZADO, actualizadoTxt: x.actualizadoTxt || ACTUALIZADO_TXT,
    notaFuentes: `<p class="gu-nota">Actualizado: ${x.actualizadoTxt || ACTUALIZADO_TXT}. Revisamos cada dato en estas fuentes; los requisitos y las fechas cambian cada año, así que confírmalos siempre en la convocatoria vigente.</p>`,
    compra, llamado: llamadoSim(sim, s), compartirTexto: 'Compártela con quien también va a presentar el examen.',
    rel, relTitulo: 'Guías relacionadas',
    notaPie: `Vorka Learn es la sección de guías de Vorka México. Esta guía es informativa; el ${esc(s.titulo)} es un simulador de práctica con reactivos originales y los puntajes y aciertos que da son estimaciones para orientar el estudio. ${esc(s.aviso)}`,
  });
}


// ---------- Club Negocio Lleno (vorka.mx/learn/club/) ----------
// Bloque a la mitad de la portada y debajo de las guías de Negocio pequeño (nunca arriba: regla de AdSense en Learn).
const CSS_CLUB = `<style>.lr-club{display:grid;gap:18px 40px;align-items:center;background:#6B2A85;color:#fff;border-radius:22px;padding:clamp(22px,4vw,40px);margin:clamp(28px,4vw,48px) 0}
@media(min-width:860px){.lr-club{grid-template-columns:minmax(0,1.4fr) auto}}
.lr-club h2{margin:0;font-size:clamp(26px,3.2vw,36px);line-height:1.1;letter-spacing:-.035em;color:#fff}.lr-club h2 span{font-weight:300}.lr-club h2 b{font-weight:800}
.lr-club p{margin:10px 0 0;font-size:17px;line-height:1.5;opacity:.92;max-width:640px}
.lr-club ul{list-style:none;padding:0;margin:14px 0 0;display:flex;flex-wrap:wrap;gap:8px}.lr-club li{background:rgba(255,255,255,.14);border-radius:10px;padding:6px 11px;font-size:14.5px;font-weight:600}
.lr-club .btn{background:#fff;color:#3E1550;font-weight:700;white-space:nowrap}.lr-club .btn svg{width:18px;height:18px}</style>`;
export const bloqueClub = () => `<section class="lr-club" aria-labelledby="club-t">
    <div><h2 id="club-t"><span>¿Tienes un negocio pequeño?</span> <b>Únete al Club Negocio Lleno</b></h2>
    <p>Una misión por semana para vender más por WhatsApp, salir en Google Maps, conseguir reseñas y que tus clientes regresen, con plantillas e instrucciones para la IA.</p>
    <ul><li>12 misiones</li><li>Clase en vivo cada mes</li><li>Grupo en WhatsApp</li><li>Cancelas cuando quieras</li></ul></div>
    <a class="btn" href="/learn/club/">Conoce el club ${FLECHA}</a>
  </section>`;

// ---------- Cursos en video (vorka.mx/learn/cursos/) ----------
// Junto al bloque del Club, a la mitad de la portada (misma regla: nunca arriba).
const CSS_CURSOS = `<style>.lr-cursos{margin:clamp(28px,4vw,48px) 0}
.lr-cursos-g{display:grid;gap:14px;margin-top:16px}@media(min-width:760px){.lr-cursos-g{grid-template-columns:1fr 1fr}}
.lr-curso{position:relative;display:flex;flex-direction:column;justify-content:flex-end;min-height:240px;padding:24px;border-radius:22px;color:#fff;text-decoration:none;overflow:hidden;isolation:isolate;background:linear-gradient(140deg,var(--a),var(--b))}
.lr-curso::after{content:"";position:absolute;inset:0;z-index:-1;background:url("/anaoleynick/img/ana-laura-recorte.webp") right bottom/auto 96% no-repeat;-webkit-mask-image:linear-gradient(90deg,transparent 35%,#000 75%);mask-image:linear-gradient(90deg,transparent 35%,#000 75%)}
.lr-curso small{font-size:12px;font-weight:750;letter-spacing:.07em;text-transform:uppercase;opacity:.85}
.lr-curso b{font-size:clamp(26px,3vw,32px);font-weight:800;letter-spacing:-.035em;line-height:1.05;margin-top:4px;max-width:60%}
.lr-curso p{margin:8px 0 0;max-width:58%;font-size:15px;line-height:1.45;opacity:.9}
.lr-curso span{margin-top:14px;display:inline-flex;align-self:flex-start;gap:6px;align-items:center;padding:9px 14px;border-radius:999px;background:#fff;color:#1a1020;font-weight:700;font-size:14.5px}.lr-curso span svg{width:16px;height:16px}
.lr-curso:hover span{transform:translateX(2px)}</style>`;
export const bloqueCursos = () => `<section class="lr-bloque lr-cursos" aria-labelledby="cursos-t">
    <div class="lr-cab lr-cab-par"><div><span class="etiqueta">Cursos en video</span><h2 class="lr-h2" id="cursos-t">Aprende con una experta, a tu ritmo</h2></div><p>Cursos completos de imagen con Ana Laura Hernández. La primera clase es gratis, sin tarjeta.</p></div>
    <div class="lr-cursos-g">${listaCursos().map(c => `<a class="lr-curso" href="/learn/cursos/${c.slug}/" style="--a:${c.tema[0]};--b:${c.tema[1]}"><small>${esc(c.para)}</small><b>${esc(c.titulo)}</b><p>${esc(c.gancho)}</p><span>Ver la clase 1 gratis ${FLECHA}</span></a>`).join('')}</div>
    <p class="lr-herr-mas"><a href="/learn/cursos/">Ver los cursos ${FLECHA}</a></p>
  </section>`;

// ---------- índice de una sección (cualquiera: examen o tema) ----------
export function paginaIndiceSeccion(clave, anuncios = null) {
  const s = seccionDe(clave);
  if (!s) return null;
  const lista = articulos().filter(a => a.clave === clave), lugares = [['Vorka Learn', RUTA_LEARN], [s.nombre, s.ruta]];
  const datos = [
    { '@context': 'https://schema.org', '@type': 'CollectionPage', name: s.indice.h1, description: s.indice.descripcion, inLanguage: 'es-MX', url: `${SITIO}${s.ruta}`, publisher: ORG, isPartOf: SITIO_LEARN,
      mainEntity: { '@type': 'ItemList', itemListElement: lista.map((a, i) => ({ '@type': 'ListItem', position: i + 1, url: `${SITIO}${a.ruta}`, name: a.x.h1 })) } },
    migasLd(lugares),
  ];
  const otros = secciones().filter(o => o.clave !== clave);
  return paginaLearn({ titulo: s.titulo, ruta: s.ruta, descripcion: s.indice.descripcion, imagen: `${SITIO}${ogSeccion(clave)}`, imagenAlt: s.indice.h1, actual: clave, anuncios,
    head: ld(datos) + (clave === 'negocio' ? CSS_CLUB : ''),
    cuerpo: `<div class="marco"><div class="lr-col lr-ancha">
  ${migas(lugares)}
  <section class="lr-banner">
    <div><span class="lr-kicker">${iconoDe(clave)}Vorka Learn · ${esc(s.corto)}</span>
    <h1 class="lr-h1">${esc(s.indice.h1)}</h1>
    <p class="lr-lead">${esc(s.indice.lead)}</p>
    <div class="lr-banner-av">${avanceSeccion(s.ruta, s.n)}<span class="lr-banner-av-t">Cada guía que terminas suma a <a href="${RUTA_LEARN}#logros">tu avance</a>.</span></div></div>
    <div class="lr-banner-arte">${arte(clave, { semilla: 'indice', id: 'b' }).replace('<svg ', '<svg preserveAspectRatio="xMidYMid slice" ')}</div>
  </section>
  <div class="gu-grid">${lista.map(tarjetaArticulo).join('')}</div>
  ${clave === 'paa' ? `<section class="lr-grupo"><h2 class="lr-h2">La PAA en cada universidad</h2><p class="lr-grupo-lead">Cómo usa la PAA cada universidad, con la fuente oficial de cada una.</p>
  <div class="gu-grid">${Object.entries(UNIVERSIDADES).map(([u, d]) => tarjeta(`/simulador-paa/${u}/`, `PAA ${d.nombre}`, d.completo, 'paa', { semilla: u })).join('')}</div></section>` : ''}
  ${clave === 'negocio' ? bloqueClub() : ''}
  ${espacioAnuncio(anuncios, 'indice')}
  ${otros.length ? `<section class="lr-grupo"><h2 class="lr-h2">Otras secciones de Vorka Learn</h2>
  <div class="gu-grid">${otros.map(o => tarjeta(o.ruta, o.indice.h1, o.indice.descripcion, o.clave, { etq: o.nombre })).join('')}</div></section>` : ''}
  <p class="lr-nota">Guías informativas de Vorka Learn, la sección de guías de Vorka México, con las fuentes oficiales al final de cada una.${s.simulador ? ` Para practicar, el <a href="${s.simulador.href}">${esc(s.simulador.titulo)}</a> es un simulador de práctica con reactivos originales.` : ''} ${esc(s.aviso || '')}</p>
</div></div>`,
  });
}
export const paginaIndiceExamen = (sim, anuncios = null) => SIMS[sim] ? paginaIndiceSeccion(SIMS[sim].clave, anuncios) : null;

// ---------- portada ----------
// Orden (de lo más útil a lo de apoyo): portada corta con buscador y «Tu avance» · confianza · ¿por dónde empiezas?
// (mosaico de secciones con su avance) · anuncio · sigue donde te quedaste · todas las guías con filtros (todas van en el
// HTML para Google; con JavaScript se ven 9 y «Ver más») · herramientas gratis · logros · practica · nota.
const CONFIANZA = () => [
  [ICONOS_LR.fuentes, 'Fuentes oficiales', 'citadas al final de cada guía'],
  [ICONOS_LR.fecha, `Revisado en ${ACTUALIZADO_TXT}`, 'las reglas cambian; anotamos cuándo'],
  [ICONOS_LR.persona, 'Gratis y sin registro', 'tu avance se guarda en tu dispositivo'],
];
const ATAJOS = [['paa', 'PAA'], ['unam', 'UNAM'], ['camino', 'Becas'], ['finanzas', 'Tu dinero']];
const mosaico = l => l.map(s => `<a class="lr-mos lr-s-${s.clave}" href="${s.ruta}"><span class="lr-m-ico">${iconoDe(s.clave)}</span><span class="lr-mos-t"><b>${esc(s.nombre)}</b><small>${esc(aspecto(s.clave).lema || s.indice.descripcion)}</small></span>${avanceSeccion(s.ruta, s.n)}</a>`).join('');
export function paginaLearnPortada(anuncios = null) {
  const lista = secciones(), p0 = LEARN_PORTADA, todos = articulos();
  const datos = [{ '@context': 'https://schema.org', '@type': 'CollectionPage', name: p0.h1, description: p0.descripcion, inLanguage: 'es-MX', url: `${SITIO}${RUTA_LEARN}`, publisher: ORG,
    isPartOf: SITIO_LEARN, about: LEARN, mainEntity: { '@type': 'ItemList', itemListElement: todos.map((a, i) => ({ '@type': 'ListItem', position: i + 1, url: `${SITIO}${a.ruta}`, name: a.x.h1 })) } }];
  const h1 = esc(p0.h1).replace(/^(.*?\bpara\s)(.+)$/, '$1<span>$2</span>');
  const sims = lista.filter(s => s.simulador), examenes = lista.filter(s => s.grupo === 'examen'), temas = lista.filter(s => s.grupo !== 'examen');
  // Las más nuevas primero en «Todas las guías» (las últimas de cada archivo de datos son las más recientes)
  const orden = [...todos].reverse();
  return paginaLearn({ titulo: p0.titulo, ruta: RUTA_LEARN, descripcion: p0.descripcion, imagen: `${SITIO}${OG_LEARN}`, imagenAlt: p0.h1, anuncios, head: ld(datos) + CSS_CLUB + CSS_CURSOS,
    cuerpo: `<div class="marco"><div class="lr-col lr-ancha">
  <section class="lr-portada">
    <div class="lr-portada-txt">
      <span class="lr-kicker">${iconoDe('learn')}Vorka Learn</span>
      <h1 class="lr-h1">${h1}</h1>
      <p class="lr-lead">${entrada(p0.corta || p0.lead)}</p>
      <form class="lr-buscador" action="${RUTA_BUSCAR}" method="get" role="search"><label class="vh" for="lr-q">Buscar en Vorka Learn</label><input id="lr-q" name="q" type="search" placeholder="Busca una guía o un tema" enterkeyhint="search" maxlength="80" autocomplete="off"><button type="submit" aria-label="Buscar">${ICONOS_LR.lupa}</button></form>
      <div class="lr-chips">${ATAJOS.filter(([k]) => seccionDe(k)).map(([k, t]) => `<a class="lr-chip lr-s-${k}" href="${seccionDe(k).ruta}">${iconoDe(k)}${t}</a>`).join('')}<a class="lr-chip" href="${RUTA_HERRAMIENTAS}">${ICONOS_LR.herramienta}Herramientas</a><a class="lr-chip" href="/learn/cursos/">${iconoDe('learn')}Cursos en video</a></div>
    </div>
    <div class="lr-portada-arte">${arteHero(lista.map(s => s.clave))}<div class="lr-portada-av">${panelAvance()}</div></div>
  </section>
  <ul class="lr-confianza">${CONFIANZA().map(([i, t, d]) => `<li>${i}<span><b>${t}</b>${d}</span></li>`).join('')}</ul>

  <section class="lr-bloque" id="secciones" aria-labelledby="sec-t">
    <div class="lr-cab"><span class="etiqueta">Elige un tema</span><h2 class="lr-h2" id="sec-t">¿Por dónde empiezas?</h2></div>
    <h3 class="lr-sub">Prepárate para tu examen</h3>
    <div class="lr-mosaico">${mosaico(examenes)}</div>
    <h3 class="lr-sub">Aprende algo útil</h3>
    <div class="lr-mosaico">${mosaico(temas)}</div>
  </section>
  <section class="lr-bloque" id="herramientas" aria-labelledby="her-t">
    <div class="lr-cab lr-cab-par"><div><span class="etiqueta">Herramientas gratis</span><h2 class="lr-h2" id="her-t">Resuélvelo en un minuto</h2></div><p>Calculadoras de tu tarjeta y tu quincena, PDF, fotos y más. Funcionan en tu navegador y no piden cuenta.</p></div>
    <div class="lr-herr">${HERRAMIENTAS.map(h => `<a href="${h.ruta}"><span class="lr-herr-ico">${ICONOS_LR.herramienta}</span><span><b>${esc(h.corto)}</b><small>${esc(h.usos ? h.usos.join(' · ') : h.nombre)}</small></span><span class="lr-m-fl" aria-hidden="true">›</span></a>`).join('')}</div>
    <p class="lr-herr-mas"><a href="${RUTA_HERRAMIENTAS}">Ver todas las herramientas ${FLECHA}</a></p>
  </section>
  ${bloqueCursos()}
  ${bloqueClub()}
  ${espacioAnuncio(anuncios, 'indice')}

  <section class="lr-bloque lr-sigue-sec" data-av-sigue hidden aria-labelledby="sigue-t">
    <div class="lr-sigue-in"><div><span class="etiqueta">Tu siguiente guía</span><h2 class="lr-h2" id="sigue-t">Sigue donde te quedaste</h2><p>Elegimos la que sigue en el tema que estabas leyendo.</p></div><div class="lr-sigue-tarjeta" data-av-sigue-tarjeta></div></div>
  </section>

  <section class="lr-bloque" id="indice" aria-labelledby="indice-t" data-explora>
    <div class="lr-cab lr-cab-par"><div><span class="etiqueta">Todas las guías</span><h2 class="lr-h2" id="indice-t">Explora las ${todos.length} guías</h2></div><p>Primero las más nuevas. Filtra por tema.</p></div>
    <div class="lr-filtros" role="group" aria-label="Filtrar guías por tema"><button type="button" data-filtro="" aria-pressed="true">Todas</button>${lista.map(s => `<button type="button" class="lr-s-${s.clave}" data-filtro="${s.ruta}" aria-pressed="false">${esc(s.corto)}</button>`).join('')}</div>
    <div class="gu-grid">${orden.map(tarjetaArticulo).join('')}</div>
    <p class="lr-mas-p"><button type="button" class="btn blanco" data-mas hidden>Ver más guías</button></p>
  </section>

  <section class="lr-bloque lr-logros-sec" id="logros" aria-labelledby="logros-t">
    <div class="lr-logros-in">
      <div><span class="etiqueta">Tu avance</span><h2 class="lr-h2" id="logros-t">Lee, junta puntos y sube de nivel</h2>
      <p>Cada guía que terminas suma 10 puntos y cuenta para tu racha. Los logros suman 25. No necesitas cuenta: tu avance se guarda solo en este dispositivo.</p>
      <p class="lr-niveles">${NIVELES.map(([n, t]) => `<span>${t}<small>${n ? `${n} guías` : 'al empezar'}</small></span>`).join('')}</p></div>
      ${insignias()}
    </div>
  </section>

  ${sims.length ? `<section class="lr-practica-sec" id="practica" aria-labelledby="practica-t"><span class="etiqueta">Practica</span><h2 class="lr-h2" id="practica-t">Ponte a prueba antes del examen</h2>
    <p>Cuando ya leíste la guía, lo que más ayuda es practicar con el formato del examen. Estos son los simuladores de práctica de Vorka México, con reactivos originales.</p>
    <div class="lr-sims">${sims.map(s => `<a class="lr-sim lr-s-${s.clave}" href="${s.simulador.href}"><span class="lr-m-ico">${iconoDe(s.clave)}</span><span>${esc(s.simulador.titulo)}<small>Examen de práctica y reporte</small></span><span class="lr-m-fl" aria-hidden="true">›</span></a>`).join('')}<a class="lr-sim" href="/test-vocacional/"><span>Test vocacional Vorka<small>Gratis: tus 3 tipos de interés y tu carrera más afín</small></span><span class="lr-m-fl" aria-hidden="true">›</span></a></div></section>` : ''}
  <p class="lr-nota">Vorka Learn es la sección de guías de Vorka México. Las guías son informativas y no estamos afiliados a las instituciones que aplican estos exámenes ni a ninguna institución financiera; confirma siempre fechas y requisitos en la convocatoria vigente. Las guías de finanzas y de negocio son información general con fines educativos; no son asesoría financiera, legal ni fiscal personalizada. <a href="${RUTA_ACERCA}">Cómo hacemos Vorka Learn</a>.</p>
</div></div>`,
  });
}
