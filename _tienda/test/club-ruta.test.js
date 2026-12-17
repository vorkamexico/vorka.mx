// Club Negocio Lleno: espacio de miembros (src/club/app.js, migración 0127). Entrar con correo + código, la ruta con
// misiones que abren cada lunes, marcar una misión con su prueba, puntos (100 + 50 a tiempo), racha y tabla de la semana.
import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest';
import { d1 } from './d1.js';
import worker from '../src/index.js';
import { MISIONES, ETAPAS, ABRE, abierta, aTiempo, nivelDe } from '../src/club/misiones.js';
import { rachaDe, lunesDe } from '../src/club/app.js';

let env, correos;
const pedir = (ruta, { metodo = 'GET', form, cookie = '' } = {}) => worker.fetch(new Request(`https://vorka.mx${ruta}`, {
  method: metodo, redirect: 'manual',
  headers: { 'cf-connecting-ip': '2.2.2.2', ...(cookie ? { cookie } : {}), ...(form ? { 'content-type': 'application/x-www-form-urlencoded' } : {}) },
  body: form ? new URLSearchParams(form).toString() : undefined,
}), env);
const cookieDe = r => (r.headers.get('set-cookie') || '').split(';')[0];

async function entrar(email = 'ana@negocio.mx') {
  await pedir('/learn/club/entrar/', { metodo: 'POST', form: { email, accion: 'enviar' } });
  const cod = correos.at(-1).asunto.slice(0, 6);
  const r = await pedir('/learn/club/entrar/', { metodo: 'POST', form: { email, accion: 'codigo', codigo: cod } });
  expect(r.status).toBe(303);
  expect(r.headers.get('location')).toBe('/learn/club/ruta/');
  return cookieDe(r);
}

beforeEach(() => {
  correos = [];
  env = { DB: d1(), SITE_URL: 'https://vorka.mx', DOWNLOAD_TOKEN_SECRET: 'x'.repeat(64), CORREO: { async enviar(c) { correos.push(c); return { id: 'em' }; } } };
  env.DB.raw.exec("INSERT INTO suscripciones (id, email, app, product_id, estado) VALUES ('sub_c1', 'ana@negocio.mx', 'club', 'prod_club_negocio_lleno', 'active')");
});
afterEach(() => vi.useRealTimers());

describe('Club: la ruta', () => {
  it('tiene 12 misiones en 4 etapas, cada una completa, sin comillas angulares ni corazones', () => {
    expect(MISIONES).toHaveLength(12);
    expect(new Set(MISIONES.map(m => m.id)).size).toBe(12);
    for (const e of ETAPAS) expect(MISIONES.filter(m => m.etapa === e.id)).toHaveLength(3);
    for (const m of MISIONES) {
      expect(m.pasos.length).toBeGreaterThanOrEqual(3);
      for (const k of ['titulo', 'ganas', 'plantilla', 'ia', 'prueba']) expect(m[k].length, `${m.id}.${k}`).toBeGreaterThan(10);
      expect(JSON.stringify(m)).not.toMatch(/[«»❤♥💕💖💗💜]|agencia|consultora/i);
    }
  });
  it('abre una misión cada lunes desde el 11 de enero; la primera siempre; a tiempo hasta que abre la siguiente', () => {
    expect(new Date(ABRE).toISOString()).toBe('2027-01-11T06:00:00.000Z');
    const antes = Date.parse('2026-12-20T12:00:00Z');
    expect(abierta(0, antes)).toBe(true);
    expect(abierta(1, antes)).toBe(false);
    expect(abierta(1, ABRE + 7 * 864e5)).toBe(true);
    expect(aTiempo(0, antes)).toBe(true);
    expect(aTiempo(0, ABRE + 7 * 864e5)).toBe(false);
    expect(nivelDe(0).nombre).toBe('Arrancando');
    expect(nivelDe(350)).toMatchObject({ nombre: 'Ordenado', faltan: 350 });
    expect(nivelDe(1800)).toMatchObject({ nombre: 'Negocio Lleno', siguiente: null });
  });
  it('racha: semanas seguidas con una misión, contando desde esta o la anterior', () => {
    const lun = Date.parse('2027-01-18T06:00:00Z');
    expect(lunesDe(Date.parse('2027-01-20T18:00:00Z'))).toBe(lun);
    expect(lunesDe(Date.parse('2027-01-18T05:00:00Z'))).toBe(lun - 7 * 864e5);   // domingo 11 p. m. en CDMX
    const f = d => new Date(d).toISOString();
    expect(rachaDe([f(lun + 864e5), f(lun - 6 * 864e5)], lun + 2 * 864e5)).toBe(2);
    expect(rachaDe([f(lun - 6 * 864e5)], lun + 2 * 864e5)).toBe(1);
    expect(rachaDe([f(lun - 13 * 864e5)], lun + 2 * 864e5)).toBe(0);
  });
});

describe('Club: entrar y avanzar', () => {
  it('sin sesión manda a entrar; con correo sin club responde igual y no manda código', async () => {
    const r = await pedir('/learn/club/ruta/');
    expect(r.status).toBe(303);
    expect(r.headers.get('location')).toBe('/learn/club/entrar/');
    const h = await (await pedir('/learn/club/entrar/')).text();
    expect(h).toContain('Entra al club');
    expect(h).toContain('noindex');
    const x = await (await pedir('/learn/club/entrar/', { metodo: 'POST', form: { email: 'nadie@x.mx', accion: 'enviar' } })).text();
    expect(x).toContain('Revisa tu correo');
    expect(correos).toHaveLength(0);
  });
  it('entra con el código, ve su ruta y un código equivocado no entra', async () => {
    await pedir('/learn/club/entrar/', { metodo: 'POST', form: { email: 'ana@negocio.mx', accion: 'enviar' } });
    expect(correos[0].asunto).toMatch(/^\d{6} es tu código para entrar al Club Negocio Lleno$/);
    const mal = await (await pedir('/learn/club/entrar/', { metodo: 'POST', form: { email: 'ana@negocio.mx', accion: 'codigo', codigo: '000000' === correos[0].asunto.slice(0, 6) ? '111111' : '000000' } })).text();
    expect(mal).toContain('no es correcto');
    const c = await entrar();
    const h = await (await pedir('/learn/club/ruta/', { cookie: c })).text();
    for (const x of ['Tu ruta', 'Tu siguiente misión', MISIONES[0].titulo, 'Tabla de la semana', 'Abrir el grupo', 'Arrancando']) expect(h).toContain(x);
    expect(h.slice(h.indexOf('<section class="cb-ruta"'), h.indexOf('<footer'))).not.toMatch(/«|»|tel:/);   // lo propio del club
    expect((await pedir('/learn/club/entrar/', { cookie: c })).headers.get('location')).toBe('/learn/club/ruta/');
  });
  it('marca la misión 1 con su prueba: 150 puntos a tiempo, sale en la tabla con su nombre, y editar no duplica puntos', async () => {
    const c = await entrar();
    const m = MISIONES[0];
    const pag = await (await pedir(`/learn/club/mision/${m.id}/`, { cookie: c })).text();
    for (const x of [m.titulo, 'Plantilla para copiar', 'Pídeselo a la IA', 'Marcar como hecha']) expect(pag).toContain(x);
    const corta = await pedir(`/learn/club/mision/${m.id}/`, { metodo: 'POST', cookie: c, form: { prueba: 'listo' } });
    expect(corta.headers.get('location')).toContain('error=');
    const r = await pedir(`/learn/club/mision/${m.id}/`, { metodo: 'POST', cookie: c, form: { prueba: 'Mi perfil ya dice: Uñas de gel en Celaya, citas por aquí.' } });
    expect(r.headers.get('location')).toBe(`/learn/club/mision/${m.id}/?hecha=1#prueba`);
    await pedir(`/learn/club/mision/${m.id}/`, { metodo: 'POST', cookie: c, form: { prueba: 'Lo cambié: Uñas de gel y acrílico en Celaya.' } });
    const fila = env.DB.raw.prepare('SELECT puntos, a_tiempo, prueba FROM club_avance WHERE email = ?').all('ana@negocio.mx');
    expect(fila).toHaveLength(1);
    expect(fila[0]).toMatchObject({ puntos: 150, a_tiempo: 1, prueba: 'Lo cambié: Uñas de gel y acrílico en Celaya.' });
    await pedir('/learn/club/perfil/', { metodo: 'POST', cookie: c, form: { nombre: 'Ana', negocio: 'Uñas Ana', giro: 'Uñas', en_tabla: '1' } });
    const h = await (await pedir('/learn/club/ruta/', { cookie: c })).text();
    expect(h).toContain('Hola, Ana');
    expect(h).toContain('Uñas Ana');
    expect(h).toMatch(/<b>150<\/b>/);
    await pedir('/learn/club/perfil/', { metodo: 'POST', cookie: c, form: { nombre: 'Ana', negocio: 'Uñas Ana' } });
    expect(await (await pedir('/learn/club/ruta/', { cookie: c })).text()).not.toContain('<em>Uñas Ana</em>');
  });
  it('una misión que no ha abierto no se puede marcar; si la suscripción se cancela, ya no entra', async () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(Date.parse('2026-12-20T12:00:00Z'));
    const c = await entrar();
    const m = MISIONES[5];
    expect(await (await pedir(`/learn/club/mision/${m.id}/`, { cookie: c })).text()).toContain('Esta misión abre el');
    await pedir(`/learn/club/mision/${m.id}/`, { metodo: 'POST', cookie: c, form: { prueba: 'Intento marcarla antes de tiempo.' } });
    expect(env.DB.raw.prepare('SELECT COUNT(*) n FROM club_avance').get().n).toBe(0);
    env.DB.raw.exec("UPDATE suscripciones SET estado = 'canceled' WHERE id = 'sub_c1'");
    const h = await (await pedir('/learn/club/ruta/', { cookie: c })).text();
    expect(h).toContain('Tu suscripción no está activa');
  });
});
