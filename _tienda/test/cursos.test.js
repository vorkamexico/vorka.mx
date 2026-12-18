import { describe, it, expect } from 'vitest';
import { CURSOS, leccionGratis, leccionPorId } from '../src/cursos/catalogo.js';
import { estadoUnidad, puedeVer, mapaCurso, diaDeUnidad, unidadesDeNivel, sumarDias } from '../src/cursos/acceso.js';
import { rutasCursos, leerVista } from '../src/cursos/index.js';
import { sigueSeguro } from '../src/cursos/cuenta.js';

const c = CURSOS.imagen;
const HOY = '2027-01-20';
const u = n => c.unidades.find(x => x.n === n);
const grabado = JSON.parse(JSON.stringify(c));          // copia con todo grabado, para probar el goteo sin depender del avance real
grabado.unidades.forEach(x => { x.grabada = true; });
const ug = n => grabado.unidades.find(x => x.n === n);
const insc = (nivel, dia) => ({ nivel, desde: sumarDias(HOY, -dia) });

describe('catálogo del curso de imagen', () => {
  it('tiene 8 unidades base y 16 en Certificación', () => {
    expect(unidadesDeNivel(c, 'esencial')).toBe(8);
    expect(unidadesDeNivel(c, 'profesional')).toBe(8);
    expect(unidadesDeNivel(c, 'certificacion')).toBe(16);
  });
  it('precios aprobados con IVA, en centavos', () => {
    expect(c.niveles.esencial.precio).toBe(149000);
    expect(c.niveles.profesional.precio).toBe(269000);
    expect(c.niveles.certificacion.precio).toBe(389000);
  });
  it('Certificación aclara que no incluye el costo de la certificación', () => {
    expect(c.niveles.certificacion.nota).toMatch(/no incluye el costo de la certificación/i);
  });
  it('meses sin intereses solo en Profesional y Certificación', () => {
    expect(c.niveles.esencial.msi).toEqual([]);
    expect(c.niveles.profesional.msi).toEqual([3, 6]);
  });
  it('hay exactamente una lección gratis y los ids no se repiten', () => {
    const todas = c.unidades.flatMap(x => x.lecciones);
    expect(todas.filter(l => l.gratis)).toHaveLength(1);
    expect(new Set(todas.map(l => l.id)).size).toBe(todas.length);
    expect(leccionGratis(c).leccion.id).toBe('0-1');
    expect(leccionPorId(c, '3-2').unidad.n).toBe(3);
  });
});

describe('goteo de Esencial: una unidad cada 15 días', () => {
  it('días de apertura', () => {
    expect([0, 1, 2, 3, 7].map(diaDeUnidad)).toEqual([0, 0, 15, 30, 90]);
  });
  it('el día 0 abre Bienvenida y unidad 1; la 2 queda por liberar con su fecha', () => {
    const i = insc('esencial', 0);
    expect(estadoUnidad(grabado, ug(0), i, HOY).estado).toBe('abierta');
    expect(estadoUnidad(grabado, ug(1), i, HOY).estado).toBe('abierta');
    expect(estadoUnidad(grabado, ug(2), i, HOY)).toEqual({ estado: 'por-liberar', libera: sumarDias(HOY, 15), gratis: false });
  });
  it('el día 14 la 2 sigue cerrada y el día 15 se abre', () => {
    expect(estadoUnidad(grabado, ug(2), insc('esencial', 14), HOY).estado).toBe('por-liberar');
    expect(estadoUnidad(grabado, ug(2), insc('esencial', 15), HOY).estado).toBe('abierta');
  });
  it('el día 90 todo el curso base está abierto, pero nunca las avanzadas', () => {
    const m = mapaCurso(grabado, insc('esencial', 90), HOY);
    expect(m.unidades.filter(x => !x.avanzada).every(x => x.estado === 'abierta')).toBe(true);
    expect(m.unidades.filter(x => x.avanzada).every(x => x.estado === 'nivel')).toBe(true);
    expect(m.siguiente).toBeNull();
  });
  it('Profesional abre el curso base desde el día 0', () => {
    const m = mapaCurso(grabado, insc('profesional', 0), HOY);
    expect(m.unidades.filter(x => !x.avanzada).every(x => x.estado === 'abierta')).toBe(true);
    expect(estadoUnidad(grabado, ug(8), insc('profesional', 0), HOY)).toEqual({ estado: 'nivel', requiere: 'certificacion' });
  });
  it('Certificación abre también las avanzadas', () => {
    expect(estadoUnidad(grabado, ug(12), insc('certificacion', 0), HOY).estado).toBe('abierta');
  });
});

describe('quién ve qué', () => {
  const gratis = leccionGratis(c);
  it('sin cuenta: la clase gratis pide cuenta y lo demás pide nivel', () => {
    expect(puedeVer(c, gratis.unidad, gratis.leccion, null, HOY)).toEqual({ ok: false, motivo: 'cuenta' });
    expect(puedeVer(c, u(1), u(1).lecciones[0], null, HOY).ok).toBe(false);
  });
  it('cuenta sin compra: solo la clase gratis', () => {
    const i = { nivel: null, desde: HOY };
    expect(puedeVer(c, gratis.unidad, gratis.leccion, i, HOY).ok).toBe(true);
    expect(puedeVer(c, gratis.unidad, gratis.unidad.lecciones[1], i, HOY).ok).toBe(false);
    expect(puedeVer(c, u(1), u(1).lecciones[0], i, HOY)).toMatchObject({ ok: false, motivo: 'nivel' });
  });
  it('una unidad sin grabar sale como próximamente aunque se haya pagado', () => {
    expect(estadoUnidad(c, u(5), insc('certificacion', 200), HOY).estado).toBe('proximamente');
  });
});

describe('rutas /learn/cursos', () => {
  const pedir = (path, env = {}) => rutasCursos(new Request(`https://vorka.mx${path}`), env, new URL(`https://vorka.mx${path}`));
  it('catálogo, ficha y clase responden 200 y sin índice', async () => {
    for (const p of ['/learn/cursos/', '/learn/cursos/imagen/', '/learn/cursos/imagen/clase/0-1/', '/learn/cursos/mis-cursos/']) {
      const r = await pedir(p);
      expect(r.status, p).toBe(200);
      expect(await r.text()).toContain('noindex');
    }
  });
  it('la ficha muestra los tres precios y la nota de Certificación', async () => {
    const h = await (await pedir('/learn/cursos/imagen/')).text();
    for (const t of ['$1,490', '$2,690', '$3,890', 'No incluye el costo de la certificación', 'meses sin intereses']) expect(h).toContain(t);
  });
  it('sin barra diagonal redirige; un curso o clase que no existe sigue de largo', async () => {
    expect((await pedir('/learn/cursos/imagen')).status).toBe(301);
    expect((await pedir('/learn/cursos/imagen/clase/0-1')).status).toBe(301);
    expect(await pedir('/learn/cursos/nada/')).toBeNull();
    expect(await pedir('/learn/cursos/imagen/clase/9-9/')).toBeNull();
    expect(await pedir('/learn/club/')).toBeNull();
  });
  it('la vista previa solo existe con CURSOS_VISTA=1', () => {
    const url = new URL('https://vorka.mx/learn/cursos/imagen/?vista=esencial&dia=20');
    expect(leerVista({}, url, HOY)).toBeNull();
    expect(leerVista({ CURSOS_VISTA: '1' }, url, HOY)).toEqual({ vista: 'esencial', dia: 20, todo: false, simula: true, inscripcion: { nivel: 'esencial', desde: sumarDias(HOY, -20) } });
    expect(leerVista({ CURSOS_VISTA: '1' }, new URL('https://vorka.mx/learn/cursos/'), HOY).simula).toBe(false);
  });
  it('«todo grabado» muestra la fecha de liberación en Esencial', async () => {
    const h = await (await pedir('/learn/cursos/imagen/clase/3-1/?vista=esencial&dia=20&todo=1', { CURSOS_VISTA: '1' })).text();
    expect(h).toMatch(/Se libera el/i);
  });
  it('es una app propia: sin menú ni pie de la tienda, con pestañas e instalable', async () => {
    const h = await (await pedir('/learn/cursos/imagen/')).text();
    expect(h).not.toContain('Vorka Tienda');
    expect(h).not.toContain('Club Negocio Lleno');
    expect(h).toContain('class="tabs"');
    expect(h).toContain('/learn/cursos/manifest.webmanifest');
    const m = await (await pedir('/learn/cursos/manifest.webmanifest')).json();
    expect(m.scope).toBe('/learn/cursos/');
    expect((await pedir('/learn/cursos/sw.js')).headers.get('content-type')).toMatch(/javascript/);
  });
  it('deja claro que la clase 1 es gratis y sin tarjeta', async () => {
    for (const p of ['/learn/cursos/', '/learn/cursos/imagen/', '/learn/cursos/imagen/clase/0-1/', '/learn/cursos/entrar/']) {
      const h = await (await pedir(p)).text();
      expect(h, p).toContain('Sin tarjeta');
    }
    const clase = await (await pedir('/learn/cursos/imagen/clase/0-1/')).text();
    expect(clase).toContain('action="/learn/cursos/entrar/"');
    expect(clase).toContain('name="sigue" value="/learn/cursos/imagen/clase/0-1/"');
  });
  it('cuenta pide entrar; salir borra la sesión', async () => {
    const r = await pedir('/learn/cursos/cuenta/');
    expect(r.status).toBe(303);
    expect(r.headers.get('location')).toBe('/learn/cursos/entrar/?sigue=%2Flearn%2Fcursos%2Fcuenta%2F');
    const s = await pedir('/learn/cursos/salir/');
    expect(s.headers.get('set-cookie')).toMatch(/vk_cursos=;.*Max-Age=0/);
  });
  it('solo regresa a rutas de la app después de entrar', () => {
    expect(sigueSeguro('/learn/cursos/imagen/clase/0-1/')).toBe('/learn/cursos/imagen/clase/0-1/');
    for (const malo of ['https://otro.com/', '//otro.com/learn/cursos/', '/learn/cursos//otro.com', '/tienda/', '', null]) expect(sigueSeguro(malo)).toBe('/learn/cursos/mis-cursos/');
  });
  it('POST solo en entrar', async () => {
    const r = await rutasCursos(new Request('https://vorka.mx/learn/cursos/imagen/', { method: 'POST' }), {}, new URL('https://vorka.mx/learn/cursos/imagen/'));
    expect(r.status).toBe(405);
  });
  it('en producción la clase gratis pide cuenta aunque venga ?vista=', async () => {
    const h = await (await pedir('/learn/cursos/imagen/clase/0-1/?vista=certificacion')).text();
    expect(h).toContain('Esta clase es gratis');
    expect(h).not.toContain('class="vista"');
  });
});
