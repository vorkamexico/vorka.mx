// Fechas reales para el sitemap de Vorka Learn: para cada URL, el día del primer commit que agregó su página (git log -S).
// Los índices (portada, secciones, herramientas) toman la fecha más nueva de las páginas que cuelgan de ellos.
// Uso, desde la raíz del repo, cada vez que se agreguen páginas a Learn:
//   node _tienda/scripts/fechas-learn.mjs   → escribe _tienda/src/learn/fechas.generado.js
// (el sitemap usa ACTUALIZADO para una URL que no esté en el archivo)
import { execFileSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { urlsGuias } from '../src/simulador/guias.js';

// Páginas que se arman con plantilla (su ruta no aparece escrita tal cual en el código): qué texto buscar
const BUSCAR = r => { const b = r.match(/^\/learn\/herramientas\/fecha-de-corte-y-pago\/([a-z-]+)\/$/); return b ? `banco('${b[1]}'` : null; };
// Una página que todavía no está en ningún commit (se está agregando ahora) lleva la fecha de hoy
const HOY = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Mexico_City' }).format(new Date());
const primera = texto => {
  const out = execFileSync('git', ['log', '--reverse', '--format=%as', '-S', texto, '--', '_tienda/src'], { encoding: 'utf8' }).trim();
  return out.split('\n')[0] || null;
};
const urls = urlsGuias(), fechas = {};
for (const r of urls) {
  const slug = r.split('/').filter(Boolean).pop();
  const terminos = BUSCAR(r) ? [BUSCAR(r)] : [r, `'${slug}'`];
  for (const t of terminos) { const f = primera(t); if (f) { fechas[r] = f; break; } }
  fechas[r] ||= HOY;
}
// Índices: la fecha más nueva entre ellos y lo que cuelga de ellos
for (const r of urls) {
  const hijos = urls.filter(x => x !== r && x.startsWith(r)).map(x => fechas[x]).filter(Boolean);
  if (hijos.length) fechas[r] = [fechas[r], ...hijos].filter(Boolean).sort().pop();
}
writeFileSync(new URL('../src/learn/fechas.generado.js', import.meta.url),
  `// Generado por _tienda/scripts/fechas-learn.mjs: no editar a mano. Fecha de cada página de Learn para el sitemap.\nexport const FECHAS_LEARN = ${JSON.stringify(fechas, null, 1)};\n`);
console.log(Object.keys(fechas).length, 'de', urls.length);
