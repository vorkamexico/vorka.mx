// Club Negocio Lleno permanente: la misión de temporada cada lunes (src/club/temporada.js, solo las aprobadas),
// "Tus números" (migración 0128) con 20 puntos por semana anotada, niveles sin tope y tabla del mes.
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { d1 } from './d1.js';
import worker from '../src/index.js';
import { MISIONES, nivelDe } from '../src/club/misiones.js';
import { TEMPORADA, TEMPORADA_INICIO, APROBADAS, abreTemporada, cicloDe, temporadaAbiertas, siguienteTemporada } from '../src/club/temporada.js';
import { inicioMes, porMes } from '../src/club/app.js';

let env, correos;
function r2() {
  const m = new Map();
  return { m, async put(k, v, o) { m.set(k, { buf: v, o }); }, async get(k) { const x = m.get(k); return x ? { body: new Blob([x.buf]).stream(), httpMetadata: x.o?.httpMetadata } : null; } };
}
const PNG = () => new File([new Uint8Array([137, 80, 78, 71, 1, 2, 3])], 'prueba.png', { type: 'image/png' });
const fd = (o, foto = true) => { const f = new FormData(); for (const [k, v] of Object.entries(o)) f.append(k, v); if (foto) f.append('foto', PNG()); return f; };
const pedir = (ruta, { metodo = 'GET', form, datos, cookie = '' } = {}) => worker.fetch(new Request(`https://vorka.mx${ruta}`, {
  method: metodo, redirect: 'manual',
  headers: { 'cf-connecting-ip': '3.3.3.3', ...(cookie ? { cookie } : {}), ...(form ? { 'content-type': 'application/x-www-form-urlencoded' } : {}) },
  body: datos || (form ? new URLSearchParams(form).toString() : undefined),
}), env);
async function entrar(email = 'ana@negocio.mx') {
  await pedir('/learn/club/entrar/', { metodo: 'POST', form: { email, accion: 'enviar' } });
  const r = await pedir('/learn/club/entrar/', { metodo: 'POST', form: { email, accion: 'codigo', codigo: correos.at(-1).asunto.slice(0, 6) } });
  return (r.headers.get('set-cookie') || '').split(';')[0];
}
const dia = (ms, o = 0) => new Date(ms - 6 * 3600e3 + o).toISOString().slice(0, 10);

beforeEach(() => {
  correos = [];
  env = { DB: d1(), SITE_URL: 'https://vorka.mx', DOWNLOAD_TOKEN_SECRET: 'x'.repeat(64), PRODUCTOS: r2(), CORREO: { async enviar(c) { correos.push(c); return { id: 'em' }; } } };
  env.DB.raw.exec("INSERT INTO suscripciones (id, email, app, product_id, estado) VALUES ('sub_t1', 'ana@negocio.mx', 'club', 'prod_club_negocio_lleno', 'active')");
});
const aprobadasReales = [...APROBADAS];
afterEach(() => { vi.useRealTimers(); APROBADAS.clear(); aprobadasReales.forEach(x => APROBADAS.add(x)); });

describe('Club: temporada', () => {
  it('son 52 misiones completas, sin repetir ids ni chocar con los fundamentos, sin comillas angulares ni corazones', () => {
    expect(TEMPORADA).toHaveLength(52);
    const ids = new Set(TEMPORADA.map(m => m.id));
    expect(ids.size).toBe(52);
    for (const m of MISIONES) expect(ids.has(m.id)).toBe(false);
    for (const m of TEMPORADA) {
      expect(m.pasos.length).toBeGreaterThanOrEqual(3);
      for (const k of ['titulo', 'ganas', 'plantilla', 'ia', 'prueba']) expect(m[k].length, `${m.id}.${k}`).toBeGreaterThan(10);
      expect(JSON.stringify(m)).not.toMatch(/[«»❤♥💕💖💗💜]|agencia|consultora/i);
    }
  });
  it('abre un lunes cada semana, de abril a marzo, y cada año cae en la misma época', () => {
    expect(TEMPORADA_INICIO).toBe(abreTemporada(TEMPORADA[0], 2027));
    for (const c of [2027, 2028, 2031]) {
      const a = TEMPORADA.map(m => abreTemporada(m, c));
      for (const x of a) expect(new Date(x - 6 * 3600e3).getUTCDay()).toBe(1);
      for (let i = 1; i < a.length; i++) expect(a[i] - a[i - 1]).toBe(7 * 864e5);
      expect(cicloDe(a[0])).toBe(c);
      expect(cicloDe(a[0] - 1)).toBe(c - 1);
    }
    const diez = TEMPORADA.find(m => m.id === 'diez-de-mayo-vende');
    for (const c of [2027, 2028, 2029, 2030, 2033]) { const d = dia(abreTemporada(diez, c)); expect(d >= `${c}-04-27` && d <= `${c}-05-10`, d).toBe(true); }
    for (let c = 2027; c < 2045; c++) { const g = abreTemporada(TEMPORADA[0], c + 1) - abreTemporada(TEMPORADA[51], c); expect([7, 14]).toContain(g / 864e5); }
  });
  it('se abre un mes a la vez: hoy solo abril está aprobado', () => {
    expect([...APROBADAS]).toEqual(['tu-trimestre', 'fotos-de-producto', 'dia-del-nino', 'diez-de-mayo-prepara']);
    for (const id of APROBADAS) expect(dia(abreTemporada(TEMPORADA.find(m => m.id === id), 2027)).slice(5, 7)).toBe('04');
  });
  it('solo abre las aprobadas, y nunca antes del 5 de abril de 2027', () => {
    const lunes = abreTemporada(TEMPORADA[2], 2027) + 3600e3;
    expect(temporadaAbiertas(lunes, new Set())).toEqual([]);
    const ap = new Set([TEMPORADA[0].id, TEMPORADA[2].id, TEMPORADA[3].id]);
    expect(temporadaAbiertas(lunes, ap).map(m => m.clave)).toEqual([`${TEMPORADA[2].id}@2027`, `${TEMPORADA[0].id}@2027`]);
    expect(temporadaAbiertas(TEMPORADA_INICIO - 1)).toEqual([]);
    expect(siguienteTemporada(Date.parse('2026-12-17T12:00:00Z')).id).toBe(TEMPORADA[0].id);
  });
  it('niveles sin tope', () => {
    expect(nivelDe(1500)).toMatchObject({ nombre: 'Negocio Lleno', faltan: 1000 });
    expect(nivelDe(4000)).toMatchObject({ nombre: 'Leyenda del barrio', faltan: 2000 });
    expect(nivelDe(8500)).toMatchObject({ nombre: 'Leyenda del barrio 3', faltan: 1500, min: 8000 });
  });
});

describe('Club: misión de temporada en la app', () => {
  it('sin aprobar no abre; aprobada se marca con 150 en su semana, sale como "Tu misión semanal" y cuenta por año', async () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    const m = TEMPORADA[5];
    vi.setSystemTime(abreTemporada(m, 2027) + 864e5);
    const c = await entrar();
    expect(await (await pedir(`/learn/club/mision/${m.id}/`, { cookie: c })).text()).toContain('Todavía no abre');
    APROBADAS.add(m.id);
    for (const x of MISIONES) env.DB.raw.prepare("INSERT INTO club_avance (email, mision, prueba, puntos, a_tiempo, hecho_at) VALUES ('ana@negocio.mx', ?, 'hecha antes', 100, 0, '2027-03-01T00:00:00Z')").run(x.id);
    const ruta = await (await pedir('/learn/club/ruta/', { cookie: c })).text();
    for (const x of ['Esta semana', m.titulo, 'De la temporada', 'Lo básico', '<b>12</b><span>misiones hechas']) expect(ruta).toContain(x);
    const hoy = await (await pedir('/learn/club/hoy/', { cookie: c })).text();
    for (const x of ['Tu misión semanal', m.titulo, '¿Para qué sirven tus puntos?', 'Negocio del mes']) expect(hoy).toContain(x);
    expect(ruta + hoy).not.toMatch(/de 12|Misión \d/);
    const pag = await (await pedir(`/learn/club/mision/${m.id}/`, { cookie: c })).text();
    expect(pag).toContain('De la temporada · semana del');
    await pedir(`/learn/club/mision/${m.id}/`, { metodo: 'POST', cookie: c, datos: fd({ prueba: 'Cambié 12 fotos del catálogo, quedó mejor el pastel.' }) });
    expect(env.DB.raw.prepare('SELECT mision, puntos, a_tiempo FROM club_avance WHERE mision LIKE ?').get(`${m.id}@%`)).toEqual({ mision: `${m.id}@2027`, puntos: 150, a_tiempo: 1 });
    vi.setSystemTime(abreTemporada(m, 2028) + 864e5);
    const c2 = await entrar();   // la sesión dura 30 días
    expect(await (await pedir(`/learn/club/mision/${m.id}/`, { cookie: c2 })).text()).toContain('Marcar como hecha');
  });
});

describe('Club: tus números y tabla del mes', () => {
  it('anota la semana, suma 20 puntos solo una vez y muestra la gráfica por mes', async () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(Date.parse('2027-02-17T18:00:00Z'));
    const c = await entrar();
    const vacia = await (await pedir('/learn/club/numeros/', { cookie: c })).text();
    for (const x of ['Tus <b>números</b>', 'Mensajes nuevos', 'Esta semana', 'La pasada', 'Foto de prueba', 'noindex']) expect(vacia).toContain(x);
    const r = await pedir('/learn/club/numeros/', { metodo: 'POST', cookie: c, datos: fd({ semana: '2027-02-15', mensajes: '40', ventas: '12', regresaron: '5', resenas: '2' }) });
    expect(r.headers.get('location')).toBe('/learn/club/numeros/?semana=2027-02-15&ok=puntos');
    const r2 = await pedir('/learn/club/numeros/', { metodo: 'POST', cookie: c, datos: fd({ semana: '2027-02-15', mensajes: '45', ventas: '-3', regresaron: 'x' }, false) });
    expect(r2.headers.get('location')).toBe('/learn/club/numeros/?semana=2027-02-15&ok=guardado');
    await pedir('/learn/club/numeros/', { metodo: 'POST', cookie: c, datos: fd({ semana: '2026-01-05', mensajes: '9' }, false) });   // semana no permitida → esta semana
    expect(env.DB.raw.prepare('SELECT semana, mensajes, ventas, regresaron FROM club_numeros ORDER BY semana').all()).toEqual([
      { semana: '2027-02-15', mensajes: 9, ventas: 0, regresaron: 0 }]);
    expect(env.DB.raw.prepare("SELECT SUM(puntos) p FROM club_avance WHERE mision LIKE 'numeros@%'").get().p).toBe(20);
    env.DB.raw.exec("INSERT INTO club_numeros (email, semana, mensajes, ventas, regresaron, resenas, actualizado_at) VALUES ('ana@negocio.mx', '2027-01-11', 30, 6, 2, 1, 'x')");
    const h = await (await pedir('/learn/club/numeros/', { cookie: c })).text();
    expect(h).toContain('febrero');
    expect(h).toContain('−70 % por semana contra el mes pasado');
    expect(await (await pedir('/learn/club/hoy/', { cookie: c })).text()).toContain('Ver mis números');
    expect(await (await pedir('/learn/club/tabla/?ver=mes', { cookie: c })).text()).toContain('>Febrero<');
  });
  it('agrupa por mes y la tabla del mes muestra a los ganadores del mes pasado', async () => {
    const ahora = Date.parse('2027-03-10T18:00:00Z');
    expect(new Date(inicioMes(ahora)).toISOString()).toBe('2027-03-01T06:00:00.000Z');
    expect(new Date(inicioMes(ahora, -1)).toISOString()).toBe('2027-02-01T06:00:00.000Z');
    const t = porMes([{ semana: '2027-03-01', mensajes: 5 }, { semana: '2027-03-08', mensajes: 7 }, { semana: '2027-02-22', mensajes: 4 }], ahora, 3);
    expect(t.map(x => x.mensajes)).toEqual([0, 4, 12]);
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(ahora);
    const c = await entrar();
    env.DB.raw.exec(`INSERT INTO club_perfiles (email, nombre, negocio, giro, en_tabla) VALUES ('mar@x.mx', 'Mariana', 'Florería Lirio', 'Flores', 1);
      INSERT INTO club_avance (email, mision, prueba, puntos, a_tiempo, hecho_at) VALUES ('mar@x.mx', 'catalogo', 'ok', 150, 1, '2027-02-10T18:00:00Z')`);
    const h = await (await pedir('/learn/club/tabla/?ver=mes', { cookie: c })).text();
    expect(h).toContain('Ganaron febrero');
    expect(h).toContain('<b>Mariana</b><small>Florería Lirio</small>');
    expect(h).toContain('Todavía nadie suma puntos');
  });
});

describe('Club: cada quien lleva su ruta', () => {
  it('quien entra en junio empieza desde lo básico, una por semana desde su lunes, sin las misiones de temporada de antes', async () => {
    const { inicioRuta, abierta, ABRE } = await import('../src/club/misiones.js');
    expect(inicioRuta(Date.parse('2026-12-17T18:00:00Z'))).toBe(ABRE);                     // preventa: arranca con la misión 2 el 4 de enero
    expect(new Date(inicioRuta(Date.parse('2027-06-09T18:00:00Z'))).toISOString()).toBe('2027-06-07T06:00:00.000Z');
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(Date.parse('2027-06-09T18:00:00Z'));
    APROBADAS.add('cuanto-ganas');   // temporada aprobada (para la prueba): abre el 7 de junio de 2027
    const c = await entrar();
    const ruta = await (await pedir('/learn/club/ruta/', { cookie: c })).text();
    expect(ruta).toContain(`/learn/club/mision/${MISIONES[0].id}/`);
    expect(ruta).toContain('Abre el lunes, 14 de junio');                                           // su segunda misión
    expect(ruta).not.toContain('/learn/club/mision/dia-del-nino/');                          // abril ya no le toca
    expect(ruta).toContain('/learn/club/mision/cuanto-ganas/');                             // la de esta semana sí
    expect(await (await pedir(`/learn/club/mision/${MISIONES[1].id}/`, { cookie: c })).text()).toContain('Todavía no abre');
    vi.setSystemTime(Date.parse('2027-06-14T12:00:00Z'));
    expect(await (await pedir(`/learn/club/mision/${MISIONES[1].id}/`, { cookie: c })).text()).toContain('Marcar como hecha');
    expect(abierta(1, Date.parse('2027-06-14T12:00:00Z'))).toBe(true);                        // en la ruta general ya estaba abierta desde enero
  });
  it('el negocio del mes elige su premio, con un mes gratis de Vuelve', async () => {
    const h = await (await pedir('/learn/club/')).text();
    expect(h).toContain('elige su premio');
    expect(h).toContain('un mes gratis de Vuelve');
    expect(h).toContain('¿Y si entro a mitad de año?');
  });
});

describe('Club: beneficios y premios', () => {
  it('CLUB50 en Vende solo vale con el correo de un miembro vigente, mientras siga en el club', async () => {
    const { evaluarCodigo } = await import('../src/descuentos.js');
    const sus = { intervalo: 'month', app: 'vende' };
    expect(await evaluarCodigo(env, 'club50', { sus, email: 'ana@negocio.mx' })).toMatchObject({ valido: true, pct: 50, meses: null, club: true });
    const { duracionDe, textoCodigo } = await import('../src/descuentos.js');
    const d = await evaluarCodigo(env, 'CLUB50', { sus, email: 'ana@negocio.mx' });
    expect(duracionDe(d)).toBe('forever');
    expect(textoCodigo(d, sus)).toContain('mientras sigas en el Club Negocio Lleno');
    expect((await evaluarCodigo(env, 'CLUB50', { sus, email: 'otra@x.mx' })).mensaje).toContain('solo para miembros del Club Negocio Lleno');
    expect((await evaluarCodigo(env, 'CLUB50', { sus: { intervalo: 'month', app: 'vuelve' }, email: 'ana@negocio.mx' })).valido).toBe(false);
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(Date.parse('2027-03-01T18:00:00Z'));   // la misión del catálogo ya abrió
    const c = await entrar();
    await pedir('/learn/club/hoy/', { cookie: c });   // su primera visita fija el inicio de su ruta
    vi.setSystemTime(Date.parse('2027-03-09T18:00:00Z'));   // su ruta: la segunda misión (catálogo) abre una semana después de entrar
    const m = await (await pedir('/learn/club/mision/catalogo/', { cookie: c })).text();
    for (const x of ['¿No tienes catálogo? Usa Vende', '/tienda/vende/?plan=vende-mensual&amp;cupon=CLUB50#comprar', 'Se valida con tu cuenta']) expect(m).toContain(x);
  });
  it('el premio ya no dice "con Brandon" y tres meses en primer lugar dan nota en la revista', async () => {
    const { PREMIOS } = await import('../src/club.js');
    expect(JSON.stringify(PREMIOS)).not.toContain('con Brandon');
    expect(PREMIOS[0][1]).toContain('revista');
    const { primerosLugares } = await import('../src/club/app.js');
    env.DB.raw.exec(`INSERT INTO club_perfiles (email, nombre, en_tabla) VALUES ('ana@negocio.mx', 'Ana', 1), ('mar@x.mx', 'Mariana', 1);
      INSERT INTO club_avance (email, mision, prueba, puntos, a_tiempo, hecho_at) VALUES
      ('ana@negocio.mx', 'a1', 'x', 150, 1, '2027-01-12T18:00:00Z'), ('mar@x.mx', 'b1', 'x', 100, 0, '2027-01-12T18:00:00Z'),
      ('ana@negocio.mx', 'a2', 'x', 150, 1, '2027-02-12T18:00:00Z'), ('ana@negocio.mx', 'a3', 'x', 150, 1, '2027-04-12T18:00:00Z'),
      ('mar@x.mx', 'b2', 'x', 300, 0, '2027-03-12T18:00:00Z'), ('ana@negocio.mx', 'a4', 'x', 500, 0, '2027-05-12T18:00:00Z')`);
    const g = await primerosLugares(env, Date.parse('2027-05-20T18:00:00Z'));   // mayo aún no cierra
    expect(g.get('ana@negocio.mx')).toBe(3);
    expect(g.get('mar@x.mx')).toBe(1);
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(Date.parse('2027-05-20T18:00:00Z'));
    const t = await (await pedir('/learn/club/tabla/', { cookie: await entrar() })).text();
    expect(t).toContain('¡Ya ganaste tu nota!');
  });
});

describe('Club: el 50 % de Vende se quita al salir del club', () => {
  it('quita el descuento en Stripe solo a quien ya no tiene el club, una vez, y le avisa', async () => {
    const { quitarDescuentosClub } = await import('../src/club/vende.js');
    env.STRIPE_SECRET_KEY = 'sk_test_x';
    env.DB.raw.exec(`INSERT INTO orders (id, email, nombre, estado, proveedor, monto_centavos, descuento_codigo) VALUES ('o_a', 'ana@negocio.mx', 'Ana', 'paid', 'stripe', 4950, 'CLUB50'), ('o_b', 'beto@x.mx', 'Beto', 'paid', 'stripe', 4950, 'CLUB50');
      INSERT INTO suscripciones (id, email, app, product_id, order_id, estado) VALUES ('sub_va', 'ana@negocio.mx', 'vende', 'prod_vende_mensual', 'o_a', 'active'), ('sub_vb', 'beto@x.mx', 'vende', 'prod_vende_mensual', 'o_b', 'active')`);
    const llamadas = [];
    const f0 = globalThis.fetch;
    globalThis.fetch = async (u, o) => { llamadas.push([o?.method, String(u)]); return new Response('{"deleted":true}', { status: 200 }); };
    try {
      expect(await quitarDescuentosClub(env)).toEqual({ revisadas: 2, quitados: 1 });   // Ana sigue en el club; Beto no
      expect(llamadas).toEqual([['DELETE', 'https://api.stripe.com/v1/subscriptions/sub_vb/discount']]);
      expect(correos.at(-1).asunto).toBe('Tu 50 % en Vende Pro terminó');
      expect(await quitarDescuentosClub(env)).toEqual({ revisadas: 1, quitados: 0 });   // a Beto ya no se le vuelve a quitar
    } finally { globalThis.fetch = f0; }
  });
});

