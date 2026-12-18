import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { CURSOS, leccionGratis, leccionPorId, precioMeses, productoId, productoSlug } from '../src/cursos/catalogo.js';
import { nivelesDe } from '../src/cursos/inscripciones.js';
import { opcionesPago } from '../src/cursos/pagar.js';
import { correoCursos } from '../src/cursos/correo.js';
import { sesionCheckout, formulario } from '../src/pagos/stripe.js';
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
  it('a meses (3 o 6) en los tres niveles, con un precio a meses que cubre el cargo de Stripe', () => {
    for (const k of ['esencial', 'profesional', 'certificacion']) expect(c.niveles[k].msi).toEqual([3, 6]);
    expect(precioMeses(149000)).toBe(164400);
    expect(precioMeses(269000)).toBe(296400);
    expect(precioMeses(389000)).toBe(428400);
    for (const k of ['esencial', 'profesional', 'certificacion']) {
      const P = c.niveles[k].precio, M = precioMeses(P);
      expect(M % 600).toBe(0);                                    // 3 y 6 pagos en pesos cerrados
      const neto = x => x * (1 - 0.036 * 1.16) - 300 * 1.16;      // 3.6 % + $3, con IVA
      expect(neto(M) - M * 0.075 * 1.16).toBeGreaterThanOrEqual(neto(P) - 1);   // a 6 meses Vorka recibe lo mismo que de contado
    }
  });
  it('la migración 0133 da de alta los 6 productos con los precios del catálogo', () => {
    const sql = readFileSync(new URL('../migrations/0133_cursos_productos.sql', import.meta.url), 'utf8');
    for (const k of ['esencial', 'profesional', 'certificacion']) {
      for (const m of [false, true]) {
        const id = productoId(c, k, m), precio = m ? precioMeses(c.niveles[k].precio) : c.niveles[k].precio;
        expect(sql).toMatch(new RegExp(`'${id}',\\s*'${productoSlug(c, k, m)}'[^\\n]*\\b${precio}\\b`));
      }
    }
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
    for (const t of ['$1,490', '$2,690', '$3,890', 'No incluye el costo de la certificación', 'a meses', '6 pagos de $494']) expect(h).toContain(t);
    expect(h).not.toContain('sin intereses');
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

describe('pagar un nivel dentro de la app', () => {
  const pedir = (path, env = {}, init) => rutasCursos(new Request(`https://vorka.mx${path}`, init), env, new URL(`https://vorka.mx${path}`));
  const fila = (nivel, paid_at, meses = 0, curso = 'imagen') => ({ order_id: `o-${nivel}`, paid_at,
    contenido: JSON.stringify({ oculto: true, acceso: { app: 'cursos', curso, nivel, meses, ruta: '/learn/cursos/imagen/' } }) });

  it('nivelesDe: el nivel más alto vigente, desde el primer pago, 12 meses desde el último', () => {
    const r = nivelesDe([fila('esencial', '2027-01-05T18:00:00Z'), fila('profesional', '2027-02-01T18:00:00Z', 6)], '2027-03-01');
    expect(r.imagen).toMatchObject({ nivel: 'profesional', desde: '2027-01-05', hasta: '2028-02-01', orden: 'o-profesional' });
  });
  it('nivelesDe: ignora vencidos, otros productos y cursos que no existen', () => {
    expect(nivelesDe([fila('esencial', '2026-01-05T18:00:00Z')], '2027-03-01')).toEqual({});
    expect(nivelesDe([{ order_id: 'x', paid_at: '2027-01-01T00:00:00Z', contenido: '{"acceso":{"app":"club"}}' }], '2027-03-01')).toEqual({});
    expect(nivelesDe([fila('esencial', '2027-01-05T18:00:00Z', 0, 'no-existe')], '2027-03-01')).toEqual({});
  });
  it('opcionesPago: contado y a meses con 3 o 6 pagos exactos', () => {
    const o = opcionesPago(c, 'profesional');
    expect(o.contado.total).toBe(269000);
    expect(o.meses).toMatchObject({ total: 296400, extra: 27400 });
    expect(o.meses.pagos).toEqual([{ m: 3, cada: 98800 }, { m: 6, cada: 49400 }]);
  });
  it('Stripe: un curso de contado apaga meses; a meses solo tarjeta, sin OXXO', () => {
    const orden = id => ({ id: 'o', email: 'a@b.mx', moneda: 'MXN', items: [{ product_id: id, nombre: 'x', precio_centavos: 1, cantidad: 1 }] });
    const contado = sesionCheckout({}, orden('prod_curso_imagen_profesional'), { exito: 'e', cancelar: 'c' }, 'cus');
    expect(contado.payment_method_options.card.installments.enabled).toBe(false);
    expect(contado.excluded_payment_method_types).toEqual(['customer_balance']);
    expect(formulario(contado).get('payment_method_options[card][installments][enabled]')).toBe('false');
    const meses = sesionCheckout({}, orden('prod_curso_imagen_profesional_meses'), { exito: 'e', cancelar: 'c' }, 'cus');
    expect(meses.payment_method_options.card.installments.enabled).toBe(true);
    expect(meses.excluded_payment_method_types).toEqual(['customer_balance', 'oxxo']);
    expect(meses.payment_method_options.oxxo).toBeUndefined();
    const otro = sesionCheckout({}, orden('prod_otro'), { exito: 'e', cancelar: 'c' }, 'cus');
    expect(otro.payment_method_options.card).toBeUndefined();      // el resto de la tienda no cambia
  });
  it('con la venta cerrada, los niveles invitan a la clase gratis y pagar dice que abre pronto', async () => {
    const h = await (await pedir('/learn/cursos/imagen/')).text();
    expect(h).not.toContain('/pagar/?nivel=');
    expect(h).toContain('generación de fundadoras');
    const r = await pedir('/learn/cursos/imagen/pagar/?nivel=profesional');
    expect(await r.text()).toContain('abre pronto');
  });
  it('con la venta abierta, cada nivel lleva a pagar dentro de la app', async () => {
    const h = await (await pedir('/learn/cursos/imagen/', { CURSOS_VENTA: '1' })).text();
    for (const k of ['esencial', 'profesional', 'certificacion']) expect(h).toContain(`/learn/cursos/imagen/pagar/?nivel=${k}`);
    expect(h).toContain('Inscribirme');
    expect(h).not.toContain('/tienda/');
  });
  it('pagar sin sesión pide entrar y regresa a pagar', async () => {
    const r = await pedir('/learn/cursos/imagen/pagar/?nivel=esencial', { CURSOS_VENTA: '1' });
    expect(r.status).toBe(303);
    expect(r.headers.get('location')).toContain('/learn/cursos/entrar/?sigue=' + encodeURIComponent('/learn/cursos/imagen/pagar/?nivel=esencial'));
  });
  it('vista previa: la pantalla de pago muestra contado y a meses con el total', async () => {
    const h = await (await pedir('/learn/cursos/imagen/pagar/?nivel=certificacion&vista=cuenta', { CURSOS_VENTA: '1', CURSOS_VISTA: '1' })).text();
    for (const t of ['De contado · $3,890', '3 pagos de $1,428', '6 pagos de $714', 'Total $4,284', 'name="terminos"', 'Ir a pagar']) expect(h).toContain(t);
  });
  it('vista previa con Esencial: subir de nivel es por la diferencia; el mismo nivel ya está activo', async () => {
    const env = { CURSOS_VENTA: '1', CURSOS_VISTA: '1' };
    expect(await (await pedir('/learn/cursos/imagen/pagar/?nivel=profesional&vista=esencial', env)).text()).toContain('$1,200');
    expect(await (await pedir('/learn/cursos/imagen/pagar/?nivel=esencial&vista=esencial', env)).text()).toContain('Ya tienes');
    expect(await (await pedir('/learn/cursos/imagen/?vista=esencial', env)).text()).toContain('Subir a Profesional');
  });
  it('POST solo en pagar; en otras rutas sigue siendo 405', async () => {
    expect((await pedir('/learn/cursos/imagen/', {}, { method: 'POST' })).status).toBe(405);
    const r = await pedir('/learn/cursos/imagen/pagar/', { CURSOS_VENTA: '1' }, { method: 'POST', body: new URLSearchParams({ nivel: 'esencial' }) });
    expect(r.status).toBe(303);                                    // sin sesión: a entrar
    expect(r.headers.get('location')).toContain('/learn/cursos/entrar/');
  });
  it('listo sin sesión pide entrar', async () => {
    const r = await pedir('/learn/cursos/imagen/listo/?order=x');
    expect(r.status).toBe(303);
    expect(r.headers.get('location')).toContain('/learn/cursos/entrar/');
  });
  it('el correo de compra lleva a la app, no a un enlace de un solo uso', () => {
    const m = correoCursos({ SITE_URL: 'https://vorka.mx' }, { id: 'o1', nombre: 'Ana Pérez' }, { app: 'cursos', curso: 'imagen', nivel: 'esencial', ruta: '/learn/cursos/imagen/' });
    expect(m.html).toContain('https://vorka.mx/learn/cursos/imagen/');
    expect(m.texto).toContain('cada 15 días'.replace('cada', 'Cada'));
    expect(m.html).not.toContain('/entrar/');
  });
});
