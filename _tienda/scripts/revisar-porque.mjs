// Revisa el campo `porque` de los bancos: una explicación por cada opción equivocada, null en la correcta.
// Uso: node _tienda/scripts/revisar-porque.mjs <archivo.js> [más archivos]   (sale con 1 si hay errores)
import { resolve } from 'node:path';
let errores = 0, conPorque = 0, total = 0;
const textos = new Map();
for (const f of process.argv.slice(2)) {
  const m = await import(resolve(f) + '?t=' + Date.now());
  for (const lista of Object.values(m)) {
    if (!Array.isArray(lista) || !lista[0]?.enunciado) continue;
    for (const r of lista) {
      if (!Array.isArray(r.opciones) || typeof r.correcta !== 'number') continue;   // abiertas y de varias respuestas: no aplica
      total++;
      const mal = msg => { errores++; console.log(`✗ ${r.id}: ${msg}`); };
      if (!r.porque) { mal('falta porque'); continue; }
      conPorque++;
      if (!Array.isArray(r.porque) || r.porque.length !== r.opciones.length) { mal(`porque debe tener ${r.opciones.length} elementos`); continue; }
      r.porque.forEach((t, i) => {
        if (i === r.correcta) { if (t !== null) mal(`la opción correcta (${i}) va en null`); return; }
        if (typeof t !== 'string' || t.trim().length < 25) return mal(`opción ${i}: explicación vacía o muy corta`);
        if (t.length > 260) mal(`opción ${i}: muy larga (${t.length} caracteres, máximo 260)`);
        if (/\{[A-F]\}|\b(opción|inciso|respuesta) [A-F]\b/i.test(t)) mal(`opción ${i}: no menciones letras`);
        if (textos.has(t)) mal(`opción ${i}: texto repetido con ${textos.get(t)}`); else textos.set(t, r.id);
      });
    }
  }
}
console.log(`${conPorque} de ${total} preguntas con porque · ${errores} errores`);
process.exit(errores ? 1 : 0);
