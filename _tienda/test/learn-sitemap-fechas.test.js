import { describe, it, expect } from 'vitest';
import { urlsGuias, sitemapLearn, fechasSitemap } from '../src/simulador/guias.js';
import { FECHAS_LEARN } from '../src/learn/fechas.generado.js';
import { articulos } from '../src/learn/datos.js';

describe('fechas del sitemap de Learn', () => {
  it('cada URL del sitemap tiene su fecha en fechas.generado.js', () => {
    const faltan = urlsGuias().filter(r => !FECHAS_LEARN[r]);
    expect(faltan, 'corre node _tienda/scripts/fechas-learn.mjs').toEqual([]);
  });
  it('una guía con actualizado más nuevo sale con esa fecha, y su índice también', () => {
    const f = fechasSitemap();
    for (const a of articulos()) {
      if (/^\d{4}-\d{2}-\d{2}$/.test(a.x.actualizado || '')) expect(f[a.ruta] >= a.x.actualizado).toBe(true);
      expect(f[a.s.ruta] >= f[a.ruta]).toBe(true);
    }
    expect(f['/learn/'] >= Object.values(FECHAS_LEARN).sort().pop()).toBe(true);
  });
  it('el XML usa esas fechas', async () => {
    const xml = await sitemapLearn().text();
    const f = fechasSitemap();
    for (const r of urlsGuias()) expect(xml).toContain(`${r}</loc><lastmod>${f[r]}</lastmod>`);
  });
});
