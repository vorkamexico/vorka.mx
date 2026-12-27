// Vorka Learn · enlaces entre guías (src/learn/enlaces.js) y tarjeta de compra en las guías de examen
import { describe, it, expect } from 'vitest';
import worker from '../src/index.js';
import { ENLACES } from '../src/learn/enlaces.js';
import { articulos } from '../src/learn/datos.js';

const pedir = ruta => worker.fetch(new Request(`https://vorka.mx${ruta}`), {}, { waitUntil() {}, passThroughOnException() {} });
const TODAS = articulos(), slugs = new Set(TODAS.map(a => a.slug));

describe('Vorka Learn: enlaces entre guías', () => {
  it('cada guía tiene su lista, sin repetidos, sin enlazarse a sí misma y sin guías que no existen', () => {
    expect(slugs.size).toBe(TODAS.length);
    expect(Object.keys(ENLACES).sort()).toEqual([...slugs].sort());
    for (const [s, l] of Object.entries(ENLACES)) {
      expect(new Set(l).size, s).toBe(l.length);
      expect(l, s).not.toContain(s);
      for (const x of l) expect(slugs.has(x), `${s} → ${x}`).toBe(true);
    }
  });
  it('«También te sirve» muestra 2 o 3 guías que no se repiten en la página, y ninguna guía queda con menos de 3 enlaces', async () => {
    const entran = Object.fromEntries(TODAS.map(a => [a.ruta, new Set()]));
    for (const a of TODAS) {
      const html = await (await pedir(a.ruta)).text(), art = html.split('<article')[1].split('</main>')[0];
      const cajas = art.match(/<nav class="lr-tambien"[\s\S]*?<\/nav>/g) || [];
      expect(cajas, a.ruta).toHaveLength(1);
      const l = [...cajas[0].matchAll(/href="([^"]+)"/g)].map(m => m[1]), resto = art.replace(cajas[0], '');
      expect(l.length, a.ruta).toBeGreaterThanOrEqual(2);
      const sigue = resto.split('class="lr-sigue"')[1] || '';
      for (const r of l) expect(sigue.includes(`href="${r}"`), `${a.ruta} repite ${r}`).toBe(false);
      for (const m of art.matchAll(/href="(\/learn\/[^"#?]+)/g)) if (m[1] !== a.ruta) entran[m[1]]?.add(a.ruta);
    }
    const pocas = Object.entries(entran).filter(([, s]) => s.size < 3).map(([r, s]) => `${r} (${s.size})`);
    expect(pocas).toEqual([]);
  });
});
