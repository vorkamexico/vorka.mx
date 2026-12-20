// Antes de las pruebas: agrega al archivo de fechas del sitemap de Learn las URL nuevas (src/learn/fechas.generado.js),
// para que una guía nueva nunca salga con la fecha vieja. Si no hay git (copia sin historial), no hace nada.
import { generarFechasLearn } from '../scripts/fechas-learn.mjs';
export default async function () {
  try {
    const r = await generarFechasLearn();
    if (r.cambio) console.log(`[fechas-learn] ${r.nuevas} URL nuevas en src/learn/fechas.generado.js: inclúyelo en tu commit`);
  } catch (e) { console.warn('[fechas-learn] no se pudo regenerar:', e.message); }
}
