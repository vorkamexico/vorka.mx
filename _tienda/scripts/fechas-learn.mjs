// Fechas reales para el sitemap de Vorka Learn: para cada URL, el día del primer commit que agregó su página (git log -S).
// Los índices (portada, secciones, herramientas) toman la fecha más nueva de las páginas que cuelgan de ellos.
// Se corre SOLO antes de cada `npm test` (test/fechas-learn.setup.js), así que una guía nueva entra al archivo sin que nadie
// se acuerde; a mano: node _tienda/scripts/fechas-learn.mjs [--todas]   → escribe _tienda/src/learn/fechas.generado.js
//  - por omisión solo calcula las URL que faltan (rápido) y respeta las que ya están;
//  - --todas recalcula todo desde git.
// El sitemap además toma el `actualizado` de cada guía si es más nuevo (src/simulador/guias.js › sitemapLearn), y la prueba
// test/learn-sitemap-fechas.test.js falla si una URL del sitemap no tiene fecha aquí.
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const ARCHIVO = new URL('../src/learn/fechas.generado.js', import.meta.url);
const RAIZ = fileURLToPath(new URL('../../', import.meta.url));

// Páginas que se arman con plantilla (su ruta no aparece escrita tal cual en el código): qué texto buscar
const BUSCAR = r => { const b = r.match(/^\/learn\/herramientas\/fecha-de-corte-y-pago\/([a-z-]+)\/$/); return b ? `banco('${b[1]}'` : null; };
const primera = texto => {
  const out = execFileSync('git', ['log', '--reverse', '--format=%as', '-S', texto, '--', '_tienda/src', ':(exclude)_tienda/src/learn/fechas.generado.js'], { cwd: RAIZ, encoding: 'utf8' }).trim();
  return out.split('\n')[0] || null;
};
const leerActual = () => {
  try { return JSON.parse(readFileSync(ARCHIVO, 'utf8').replace(/^[\s\S]*?=\s*/, '').replace(/;\s*$/, '')); } catch { return {}; }
};

export async function generarFechasLearn({ todas = false } = {}) {
  const { urlsGuias } = await import('../src/simulador/guias.js');
  // Una página que todavía no está en ningún commit (se está agregando ahora) lleva la fecha de hoy
  const HOY = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Mexico_City' }).format(new Date());
  const urls = urlsGuias(), antes = leerActual(), fechas = {};
  let nuevas = 0;
  for (const r of urls) {
    if (!todas && antes[r]) { fechas[r] = antes[r]; continue; }
    const slug = r.split('/').filter(Boolean).pop();
    const terminos = BUSCAR(r) ? [BUSCAR(r)] : [r, `'${slug}'`];
    // la más antigua de las dos búsquedas (la ruta completa puede aparecer después, p. ej. en una liga nueva)
    fechas[r] = terminos.map(primera).filter(Boolean).sort()[0] || HOY;
    if (!antes[r]) nuevas++;
  }
  // Índices: la fecha más nueva entre ellos y lo que cuelga de ellos
  for (const r of urls) {
    const hijos = urls.filter(x => x !== r && x.startsWith(r)).map(x => fechas[x]).filter(Boolean);
    if (hijos.length) fechas[r] = [fechas[r], ...hijos].filter(Boolean).sort().pop();
  }
  const texto = `// Generado por _tienda/scripts/fechas-learn.mjs (corre solo antes de npm test): no editar a mano. Fecha de cada página de Learn para el sitemap.\nexport const FECHAS_LEARN = ${JSON.stringify(fechas, null, 1)};\n`;
  const cambio = texto !== readFileSync(ARCHIVO, 'utf8');
  if (cambio) writeFileSync(ARCHIVO, texto);
  return { total: urls.length, nuevas, cambio };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const r = await generarFechasLearn({ todas: process.argv.includes('--todas') });
  console.log(`${r.total} URL; ${r.nuevas} nuevas; ${r.cambio ? 'archivo actualizado' : 'sin cambios'}`);
}
