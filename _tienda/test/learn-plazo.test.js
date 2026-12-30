// Guías de la INE que cambian solas el 26 de enero de 2027 (src/learn/plazo.js)
import { describe, it, expect, vi, afterEach } from 'vitest';
import { ARTICULOS_CAMINO, TEMA_CAMINO } from '../src/learn-camino.js';
import { PLAZOS } from '../src/learn/plazo.js';
import { textoPlano } from '../src/learn/piezas.js';

const SLUGS = ['renovar-ine-2026', 'primera-credencial-ine', 'cambio-de-domicilio-ine'];
const de = s => ARTICULOS_CAMINO.find(x => x.slug === s);
const todo = x => [x.titulo, x.descripcion, x.h1, x.lead, ...x.secciones.flatMap(s => [s.h2, s.html]), ...x.faq.flatMap(f => [f.p, f.r])].join('\n');
const el = t => { vi.useFakeTimers({ toFake: ['Date'] }); vi.setSystemTime(new Date(t)); };
afterEach(() => vi.useRealTimers());

describe('guías con plazo', () => {
  it('son las tres de la INE y cada texto por cambiar existe', () => {
    expect(PLAZOS.map(p => p.guia.slug).sort()).toEqual([...SLUGS].sort());
    for (const { guia, plazo } of PLAZOS) {
      const cuerpo = [...guia.secciones.flatMap(s => [s.h2, s.html]), ...guia.faq.flatMap(f => [f.p, f.r])].join('\n');
      for (const [antes] of plazo.cambios) expect(cuerpo, `${guia.slug}: ${antes}`).toContain(antes);
      expect(plazo.titulo.length, guia.slug).toBeLessThanOrEqual(60);
      expect(plazo.descripcion.length, guia.slug).toBeGreaterThanOrEqual(71);
      expect(plazo.descripcion.length, guia.slug).toBeLessThanOrEqual(155);
    }
  });
  it('el 25 de enero a las 23:59 siguen igual; a las 0:00 del 26 (centro de México) dicen que ya cerró', async () => {
    for (const s of SLUGS) {
      el('2027-01-26T05:59:59Z');
      const antes = todo(de(s));
      expect(antes).not.toMatch(/ya cerró|cerró el/);
      el('2027-01-26T06:00:00Z');
      const x = de(s), html = await TEMA_CAMINO.pagina(s).text();
      expect(todo(x)).not.toBe(antes);
      expect(html).toContain(`<title>${x.titulo}`);
      expect(textoPlano(x.lead)).toContain('25 de enero');
      expect(textoPlano(html)).toMatch(/cerró el 25 de enero/);
      // nada que mande a hacer el trámite «a más tardar» el 25, ni que prometa cuándo se reabre
      expect(todo(x)).not.toMatch(/a más tardar el (<b>)?25 de enero|Último día para tramitarl?[ao]|necesitas margen|última semana de enero/);
      expect(todo(x)).toContain('800 433 2000');
    }
  });
  it('la de renovar enlaza arriba a primera vez, robada y cambio de domicilio, antes de la tabla', () => {
    const h = de('renovar-ine-2026').secciones[0].html;
    for (const s of ['primera-credencial-ine', 'ine-robada-o-extraviada', 'cambio-de-domicilio-ine']) {
      const i = h.indexOf(`/learn/camino/${s}/`);
      expect(i, s).toBeGreaterThan(0); expect(i, s).toBeLessThan(h.indexOf('<table'));
    }
  });
});
