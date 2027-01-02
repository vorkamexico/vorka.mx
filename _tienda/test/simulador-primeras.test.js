// Alguien nuevo empieza con 3 preguntas; el lobito, la fecha y el recorrido van después (ene 2027)
import { describe, it, expect } from 'vitest';
import { simuladores } from '../src/simulador/index.js';
import { LOGICA_JS, APP_JS } from '../src/simulador/cliente.generado.js';
const L = new Function(`${LOGICA_JS}\nreturn ${/var (\w+) = \(function/.exec(LOGICA_JS)[1]};`)();

describe('simulador: las 3 primeras preguntas', () => {
  it('en los 9 simuladores salen 3 distintas, de opción múltiple, sin lectura y de materias que llevan todas las áreas', () => {
    expect(simuladores()).toHaveLength(9);
    for (const s of simuladores()) {
      const B = s.BANCO, areas = B.AREAS || null, ids = new Set();
      for (let i = 0; i < 40; i++) {
        const l = L.primeras(B.REACTIVOS, B.SECCIONES, areas);
        expect(l, s.APP).toHaveLength(3);
        expect(new Set(l.map(r => r.id)).size).toBe(3);
        const secs = new Set(l.map(r => r.seccion)); ids.add(l[0].id);
        if (B.SECCIONES.length >= 3) expect(secs.size, s.APP).toBe(3);
        for (const r of l) {
          expect(r.texto || r.tabla || r.figura || r.retirado, r.id).toBeFalsy();
          expect(r.opciones[r.correcta], r.id).toBeTruthy(); expect(r.pista, r.id).toBeTruthy(); expect(B.TEMAS[r.tema], r.id).toBeTruthy();
          for (const a of areas || []) expect(a.materias.some(m => m.id === r.seccion), `${r.id} área ${a.id}`).toBe(true);
        }
      }
      expect(ids.size, `${s.APP} varía`).toBeGreaterThan(1);
    }
  });
  it('sin preguntas que sirvan no estorba: se sigue a la bienvenida de siempre', () => {
    expect(L.primeras([], [{ id: 'x' }], null)).toEqual([]);
    expect(APP_JS).toContain('if (!primerasPreguntas()) bienvenida()');
  });
  it('a quien no le salió ninguna no le decimos «0 de 3»', () => {
    expect(APP_JS).toContain('Estas 3 no salieron, y está bien. Para eso es practicar.');
  });
});
