// Arma el calendario de las 52 misiones de temporada del Club Negocio Lleno para que Brandon lo apruebe.
// Uso (desde _tienda): node scripts/club-calendario.mjs <archivo.md>
// Para aprobar: poner los ids en APROBADAS (src/club/temporada.js). Solo esas se abren.
import { writeFileSync } from 'node:fs';
import { TEMPORADA, APROBADAS, abreTemporada } from '../src/club/temporada.js';

const f = ms => new Date(ms).toLocaleDateString('es-MX', { timeZone: 'America/Mexico_City', weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
const filas = TEMPORADA.map((m, i) => `### ${i + 1}. ${m.titulo}
- **Abre:** ${f(abreTemporada(m, 2027))} · id \`${m.id}\` · ${APROBADAS.has(m.id) ? 'APROBADA' : 'por aprobar'}
- **Qué ganas:** ${m.ganas}
- **Pasos:** ${m.pasos.map((p, k) => `(${k + 1}) ${p}`).join(' ')}
- **Plantilla:** ${m.plantilla.replace(/\n/g, ' / ')}
- **Para la IA:** ${m.ia}
- **Prueba:** ${m.prueba}
`).join('\n');
const md = `# Club Negocio Lleno · Calendario de temporada (52 misiones)

Después de los 12 fundamentos (11 de enero al 29 de marzo de 2027) el club sigue con una misión nueva cada lunes, amarrada al
calendario de ventas de México. El ciclo va de abril a marzo y se repite cada año (las fechas se recorren a lo más 6 días).

**Cómo se trabaja (decisión del 17-dic-2026):** el calendario completo está aprobado como plan, pero se pule y se abre un mes
a la vez, aplicando lo aprendido del mes anterior. Antes de que empiece cada mes se revisan sus misiones y se agregan a
APROBADAS (src/club/temporada.js). Las que dicen "por aprobar" todavía no aparecen.

${filas}`;
writeFileSync(process.argv[2], md);
console.log(`${TEMPORADA.length} misiones → ${process.argv[2]}`);
