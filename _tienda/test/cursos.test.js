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
    expect(leccionPorId(c, '3-1').unidad.n).toBe(3);
  });
  it('un video por unidad grabada; los títulos de antes quedan como temas', () => {
    for (const x of Object.values(CURSOS)) for (const un of x.unidades) {
      if (un.avanzada) { expect(un.lecciones).toHaveLength(0); continue; }
      expect(un.lecciones).toHaveLength(1);
      expect(un.lecciones[0].id).toBe(`${un.n}-1`);
      expect(un.temas.length).toBeGreaterThan(0);
    }
  });
});

describe('curso de Imagen Masculina', () => {
  const h = CURSOS['imagen-masculina'];
  it('existe con su propio título, público y diploma', () => {
    expect(h.titulo).toBe('Imagen Masculina');
    expect(h.para).toMatch(/hombres/i);
    expect(c.titulo).toBe('Imagen Personal');
    expect(c.para).toMatch(/mujeres/i);
    expect(h.diploma).toMatch(/Asesor de Imagen Masculina/);
  });
  it('misma estructura: 8 unidades base, 16 en Certificación, una clase gratis y los mismos precios', () => {
    expect(unidadesDeNivel(h, 'esencial')).toBe(8);
    expect(unidadesDeNivel(h, 'certificacion')).toBe(16);
    const todas = h.unidades.flatMap(x => x.lecciones);
    expect(todas.filter(l => l.gratis)).toHaveLength(1);
    expect(new Set(todas.map(l => l.id)).size).toBe(todas.length);
    expect(leccionGratis(h).leccion.id).toBe('0-1');
    for (const k of ['esencial', 'profesional', 'certificacion']) expect(h.niveles[k].precio).toBe(c.niveles[k].precio);
    expect(h.niveles.certificacion.nota).toMatch(/no incluye el costo de la certificación/i);
  });
  it('la migración 0134 da de alta sus 6 productos y renombra los de Imagen Personal', () => {
    const sql = readFileSync(new URL('../migrations/0134_cursos_imagen_masculina.sql', import.meta.url), 'utf8');
    for (const k of ['esencial', 'profesional', 'certificacion']) {
      for (const m of [false, true]) {
        const id = productoId(h, k, m), precio = m ? precioMeses(h.niveles[k].precio) : h.niveles[k].precio;
        expect(sql).toMatch(new RegExp(`'${id}',\\s*'${productoSlug(h, k, m)}'[^\\n]*\\b${precio}\\b`));
        expect(sql).toContain(`WHERE id = '${productoId(c, k, m)}'`);
      }
    }
    expect(sql).toContain('"curso":"imagen-masculina"');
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
    expect(puedeVer(c, u(1), u(1).lecciones[0], i, HOY)).toMatchObject({ ok: false, motivo: 'nivel' });
  });
  it('una unidad sin grabar sale como próximamente aunque se haya pagado', () => {
    expect(estadoUnidad(c, u(5), insc('certificacion', 200), HOY).estado).toBe('proximamente');
  });
});

describe('rutas /learn/cursos: landing pública y app aparte, como el Club', () => {
  const pedir = (path, env = {}, init) => rutasCursos(new Request(`https://vorka.mx${path}`, init), env, new URL(`https://vorka.mx${path}`));
  it('la landing se indexa; la app no', async () => {
    for (const p of ['/learn/cursos/', '/learn/cursos/imagen/', '/learn/cursos/imagen-masculina/']) {
      const r = await pedir(p);
      expect(r.status, p).toBe(200);
      const h = await r.text();
      expect(h, p).not.toContain('noindex');
      expect(h, p).toContain('rel="canonical"');
    }
    for (const p of ['/learn/cursos/app/', '/learn/cursos/app/cursos/', '/learn/cursos/app/imagen/', '/learn/cursos/app/imagen-masculina/', '/learn/cursos/app/imagen/clase/0-1/', '/learn/cursos/app/imagen-masculina/clase/0-1/', '/learn/cursos/app/entrar/']) {
      const r = await pedir(p);
      expect(r.status, p).toBe(200);
      expect(await r.text(), p).toContain('noindex');
    }
  });
  it('el catálogo muestra los dos cursos: mujeres y hombres', async () => {
    const h = await (await pedir('/learn/cursos/')).text();
    for (const t of ['Imagen Personal', 'Imagen Masculina', 'Para mujeres', 'Para hombres', 'href="/learn/cursos/imagen/"', 'href="/learn/cursos/imagen-masculina/"']) expect(h).toContain(t);
  });
  it('la biblioteca es de Vorka: buscador, categorías, quién enseña y «Enseña en Vorka»', async () => {
    const h = await (await pedir('/learn/cursos/')).text();
    for (const t of ['data-bib', 'id="bq"', 'data-cat="imagen-y-estilo"', 'id="instructores"', 'id="ensena"', 'href="/learn/cursos/instructores/ana-laura-hernandez/"']) expect(h, t).toContain(t);
    expect(h).not.toContain('Aprende imagen');
  });
  it('la ficha de quien enseña muestra sus cursos; una que no existe da 404', async () => {
    const r = await pedir('/learn/cursos/instructores/ana-laura-hernandez/');
    expect(r.status).toBe(200);
    const h = await r.text();
    for (const t of ['Ana Laura Hernández', 'href="/learn/cursos/imagen/"', 'href="/learn/cursos/imagen-masculina/"', '/anaoleynick/']) expect(h, t).toContain(t);
    expect((await pedir('/learn/cursos/instructores/nadie/'))?.status ?? 404).toBe(404);
  });
  it('la landing de cada curso muestra los tres precios, la nota de Certificación y su diploma', async () => {
    for (const [slug, dip] of [['imagen', 'Asesora de Imagen Personal'], ['imagen-masculina', 'Asesor de Imagen Masculina']]) {
      const h = await (await pedir(`/learn/cursos/${slug}/`)).text();
      for (const t of ['$1,490', '$2,690', '$3,890', 'No incluye el costo de la certificación', 'a meses', '6 pagos de $494', dip, `/learn/cursos/app/${slug}/clase/0-1/`]) expect(h, `${slug}: ${t}`).toContain(t);
      expect(h).not.toContain('sin intereses');
    }
  });
  it('la landing no es la app: sin pestañas ni manifiesto, con botón a la app', async () => {
    const h = await (await pedir('/learn/cursos/imagen/')).text();
    expect(h).not.toContain('class="tabs"');
    expect(h).not.toContain('manifest.webmanifest');
    expect(h).toContain('href="/learn/cursos/app/');
  });
  it('sin barra diagonal redirige; un curso o clase que no existe sigue de largo', async () => {
    expect((await pedir('/learn/cursos/imagen')).status).toBe(301);
    expect((await pedir('/learn/cursos/app')).status).toBe(301);
    expect((await pedir('/learn/cursos/app/imagen/clase/0-1')).status).toBe(301);
    expect(await pedir('/learn/cursos/nada/')).toBeNull();
    expect(await pedir('/learn/cursos/app/nada/')).toBeNull();
    expect(await pedir('/learn/cursos/app/imagen/clase/9-9/')).toBeNull();
    expect(await pedir('/learn/club/')).toBeNull();
  });
  it('las rutas viejas de la app redirigen a su lugar en app/', async () => {
    const casos = { '/learn/cursos/entrar/': '/learn/cursos/app/entrar/', '/learn/cursos/mis-cursos/': '/learn/cursos/app/', '/learn/cursos/cuenta/': '/learn/cursos/app/perfil/',
      '/learn/cursos/imagen/clase/0-1/': '/learn/cursos/app/imagen/clase/0-1/', '/learn/cursos/imagen/pagar/?nivel=esencial': '/learn/cursos/app/imagen/pagar/?nivel=esencial' };
    for (const [de, a] of Object.entries(casos)) {
      const r = await pedir(de);
      expect(r.status, de).toBe(301);
      expect(r.headers.get('location'), de).toBe(`https://vorka.mx${a}`);
    }
    expect((await pedir('/learn/cursos/entrar/', {}, { method: 'POST' })).status).toBe(308);
  });
  it('la vista previa solo existe con CURSOS_VISTA=1', () => {
    const url = new URL('https://vorka.mx/learn/cursos/app/imagen/?vista=esencial&dia=20');
    expect(leerVista({}, url, HOY)).toBeNull();
    expect(leerVista({ CURSOS_VISTA: '1' }, url, HOY)).toEqual({ vista: 'esencial', dia: 20, todo: false, simula: true, inscripcion: { nivel: 'esencial', desde: sumarDias(HOY, -20) } });
    expect(leerVista({ CURSOS_VISTA: '1' }, new URL('https://vorka.mx/learn/cursos/'), HOY).simula).toBe(false);
  });
  it('«todo grabado» muestra la fecha de liberación en Esencial', async () => {
    const h = await (await pedir('/learn/cursos/app/imagen/clase/3-1/?vista=esencial&dia=20&todo=1', { CURSOS_VISTA: '1' })).text();
    expect(h).toMatch(/Se libera el/i);
  });
  it('la app es propia: sin menú ni pie de la tienda, con pestañas Inicio · Cursos · Perfil e instalable', async () => {
    const h = await (await pedir('/learn/cursos/app/imagen/')).text();
    expect(h).not.toContain('Vorka Tienda');
    expect(h).not.toContain('Club Negocio Lleno');
    expect(h).toContain('class="tabs"');
    for (const t of ['href="/learn/cursos/app/"', 'href="/learn/cursos/app/cursos/"', 'href="/learn/cursos/app/entrar/"']) expect(h).toContain(t);   // sin sesión, Perfil es «Entrar»
    const con = await (await pedir('/learn/cursos/app/imagen/?vista=esencial', { CURSOS_VISTA: '1' })).text();
    expect(con).toContain('href="/learn/cursos/app/perfil/"');
    expect(h).toContain('/learn/cursos/app/manifest.webmanifest');
    const m = await (await pedir('/learn/cursos/app/manifest.webmanifest')).json();
    expect(m.scope).toBe('/learn/cursos/app/');
    expect(m.start_url).toMatch(/^\/learn\/cursos\/app\//);
    expect((await pedir('/learn/cursos/app/sw.js')).headers.get('content-type')).toMatch(/javascript/);
  });
  it('dentro de la app no hay precios: solo cosas del curso', async () => {
    const h = await (await pedir('/learn/cursos/app/cursos/')).text();
    expect(h).not.toContain('$1,490');
    expect(h).toContain('Imagen Masculina');
  });
  it('deja claro que la clase 1 es gratis y sin tarjeta', async () => {
    for (const p of ['/learn/cursos/', '/learn/cursos/imagen/', '/learn/cursos/imagen-masculina/', '/learn/cursos/app/', '/learn/cursos/app/imagen/clase/0-1/', '/learn/cursos/app/entrar/']) {
      const h = await (await pedir(p)).text();
      expect(h, p).toMatch(/Sin tarjeta/i);
    }
    const clase = await (await pedir('/learn/cursos/app/imagen-masculina/clase/0-1/')).text();
    expect(clase).toContain('action="/learn/cursos/app/entrar/"');
    expect(clase).toContain('name="sigue" value="/learn/cursos/app/imagen-masculina/clase/0-1/"');
  });
  it('perfil pide entrar; salir borra la sesión y regresa a la landing', async () => {
    const r = await pedir('/learn/cursos/app/perfil/');
    expect(r.status).toBe(303);
    expect(r.headers.get('location')).toBe('/learn/cursos/app/entrar/?sigue=%2Flearn%2Fcursos%2Fapp%2Fperfil%2F');
    const s = await pedir('/learn/cursos/app/salir/');
    expect(s.headers.get('set-cookie')).toMatch(/vk_cursos=;.*Max-Age=0/);
    expect(s.headers.get('location')).toBe('/learn/cursos/');
  });
  it('solo regresa a rutas de cursos después de entrar', () => {
    expect(sigueSeguro('/learn/cursos/app/imagen/clase/0-1/')).toBe('/learn/cursos/app/imagen/clase/0-1/');
    for (const malo of ['https://otro.com/', '//otro.com/learn/cursos/', '/learn/cursos//otro.com', '/tienda/', '', null]) expect(sigueSeguro(malo)).toBe('/learn/cursos/app/');
  });
  it('POST solo en entrar y pagar; la landing y la app responden 405', async () => {
    expect((await pedir('/learn/cursos/imagen/', {}, { method: 'POST' })).status).toBe(405);
    expect((await pedir('/learn/cursos/app/imagen/', {}, { method: 'POST' })).status).toBe(405);
  });
  it('en producción la clase gratis pide cuenta aunque venga ?vista=', async () => {
    const h = await (await pedir('/learn/cursos/app/imagen/clase/0-1/?vista=certificacion')).text();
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
    expect(h).toContain('abre pronto');
    const r = await pedir('/learn/cursos/app/imagen/pagar/?nivel=profesional');
    expect(await r.text()).toContain('abre pronto');
  });
  it('con la venta abierta, cada nivel de la landing lleva a pagar dentro de la app', async () => {
    for (const slug of ['imagen', 'imagen-masculina']) {
      const h = await (await pedir(`/learn/cursos/${slug}/`, { CURSOS_VENTA: '1' })).text();
      for (const k of ['esencial', 'profesional', 'certificacion']) expect(h).toContain(`/learn/cursos/app/${slug}/pagar/?nivel=${k}`);
      expect(h).toContain('Inscribirme');
      expect(h).not.toContain('/tienda/');
    }
  });
  it('pagar sin sesión pide entrar y regresa a pagar', async () => {
    const r = await pedir('/learn/cursos/app/imagen/pagar/?nivel=esencial', { CURSOS_VENTA: '1' });
    expect(r.status).toBe(303);
    expect(r.headers.get('location')).toContain('/learn/cursos/app/entrar/?sigue=' + encodeURIComponent('/learn/cursos/app/imagen/pagar/?nivel=esencial'));
  });
  it('vista previa: la pantalla de pago muestra contado y a meses con el total', async () => {
    const h = await (await pedir('/learn/cursos/app/imagen-masculina/pagar/?nivel=certificacion&vista=cuenta', { CURSOS_VENTA: '1', CURSOS_VISTA: '1' })).text();
    for (const t of ['De contado · $3,890', '3 pagos de $1,428', '6 pagos de $714', 'Total $4,284', 'name="terminos"', 'Ir a pagar']) expect(h).toContain(t);
  });
  it('vista previa con Esencial: subir de nivel es por la diferencia; el mismo nivel ya está activo', async () => {
    const env = { CURSOS_VENTA: '1', CURSOS_VISTA: '1' };
    expect(await (await pedir('/learn/cursos/app/imagen/pagar/?nivel=profesional&vista=esencial', env)).text()).toContain('$1,200');
    expect(await (await pedir('/learn/cursos/app/imagen/pagar/?nivel=esencial&vista=esencial', env)).text()).toContain('Ya tienes');
    expect(await (await pedir('/learn/cursos/imagen/?vista=esencial', env)).text()).toContain('Subir a Profesional');
    expect(await (await pedir('/learn/cursos/app/imagen/?vista=esencial', env)).text()).toContain('Subir a Profesional');
  });
  it('POST solo en pagar; en otras rutas sigue siendo 405', async () => {
    expect((await pedir('/learn/cursos/app/imagen/clase/0-1/', {}, { method: 'POST' })).status).toBe(405);
    const r = await pedir('/learn/cursos/app/imagen/pagar/', { CURSOS_VENTA: '1' }, { method: 'POST', body: new URLSearchParams({ nivel: 'esencial' }) });
    expect(r.status).toBe(303);                                    // sin sesión: a entrar
    expect(r.headers.get('location')).toContain('/learn/cursos/app/entrar/');
  });
  it('listo sin sesión pide entrar', async () => {
    const r = await pedir('/learn/cursos/app/imagen/listo/?order=x');
    expect(r.status).toBe(303);
    expect(r.headers.get('location')).toContain('/learn/cursos/app/entrar/');
  });
  it('el correo de compra lleva a la app, no a un enlace de un solo uso', () => {
    const m = correoCursos({ SITE_URL: 'https://vorka.mx' }, { id: 'o1', nombre: 'Ana Pérez' }, { app: 'cursos', curso: 'imagen', nivel: 'esencial', ruta: '/learn/cursos/imagen/' });
    expect(m.html).toContain('https://vorka.mx/learn/cursos/app/imagen/');
    expect(m.texto).toContain('cada 15 días'.replace('cada', 'Cada'));
    expect(m.html).not.toContain('/entrar/');
  });
});
