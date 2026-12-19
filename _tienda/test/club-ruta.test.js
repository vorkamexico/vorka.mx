// Club Negocio Lleno: espacio de miembros (src/club/app.js, migración 0127). Entrar con correo + código, la ruta con
// misiones que abren cada lunes, marcar una misión con su prueba, puntos (100 + 50 a tiempo), racha y tabla de la semana.
import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest';
import { d1 } from './d1.js';
import worker from '../src/index.js';
import { MISIONES, ETAPAS, ABRE, abierta, aTiempo, nivelDe } from '../src/club/misiones.js';
import { rachaDe, lunesDe } from '../src/club/app.js';

let env, correos;
function r2() {
  const m = new Map();
  return { m, async put(k, v, o) { m.set(k, { buf: v, o }); }, async get(k) { const x = m.get(k); return x ? { body: new Blob([x.buf]).stream(), httpMetadata: x.o?.httpMetadata } : null; } };
}
const PNG = () => new File([new Uint8Array([137, 80, 78, 71, 1, 2, 3])], 'prueba.png', { type: 'image/png' });
const fd = (o, foto = true) => { const f = new FormData(); for (const [k, v] of Object.entries(o)) f.append(k, v); if (foto) f.append('foto', PNG()); return f; };
const pedir = (ruta, { metodo = 'GET', form, datos, cookie = '' } = {}) => worker.fetch(new Request(`https://vorka.mx${ruta}`, {
  method: metodo, redirect: 'manual',
  headers: { 'cf-connecting-ip': '2.2.2.2', ...(cookie ? { cookie } : {}), ...(form ? { 'content-type': 'application/x-www-form-urlencoded' } : {}) },
  body: datos || (form ? new URLSearchParams(form).toString() : undefined),
}), env);
const cookieDe = r => (r.headers.get('set-cookie') || '').split(';')[0];

async function entrar(email = 'ana@negocio.mx') {
  await pedir('/learn/club/entrar/', { metodo: 'POST', form: { email, accion: 'enviar' } });
  const cod = correos.at(-1).asunto.slice(0, 6);
  const r = await pedir('/learn/club/entrar/', { metodo: 'POST', form: { email, accion: 'codigo', codigo: cod } });
  expect(r.status).toBe(303);
  expect(r.headers.get('location')).toBe('/learn/club/hoy/');
  return cookieDe(r);
}

beforeEach(() => {
  correos = [];
  env = { DB: d1(), SITE_URL: 'https://vorka.mx', DOWNLOAD_TOKEN_SECRET: 'x'.repeat(64), PRODUCTOS: r2(), CORREO: { async enviar(c) { correos.push(c); return { id: 'em' }; } } };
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
  it('abre una misión cada lunes: la 1 desde ya, la 2 el 4 de enero; la primera siempre; a tiempo hasta que abre la siguiente', () => {
    expect(new Date(ABRE).toISOString()).toBe('2026-12-28T06:00:00.000Z');
    expect(new Date(ABRE + 7 * 864e5).toISOString()).toBe('2027-01-04T06:00:00.000Z');   // la misión 2: primer lunes de enero
    const antes = Date.parse('2026-12-20T12:00:00Z');
    expect(abierta(0, antes)).toBe(true);
    expect(abierta(1, antes)).toBe(false);
    expect(abierta(1, ABRE + 7 * 864e5)).toBe(true);
    expect(aTiempo(0, antes)).toBe(true);
    expect(aTiempo(0, ABRE + 7 * 864e5)).toBe(false);
    expect(nivelDe(0).nombre).toBe('Arrancando');
    expect(nivelDe(350)).toMatchObject({ nombre: 'Ordenado', faltan: 350 });
    expect(nivelDe(1800)).toMatchObject({ nombre: 'Negocio Lleno', faltan: 700 });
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
    expect(h).toContain('Entra al <b>club</b>');
    expect(h).toContain('/learn/club/manifest.webmanifest');
    expect(h).toContain('noindex');
    const x = await (await pedir('/learn/club/entrar/', { metodo: 'POST', form: { email: 'nadie@x.mx', accion: 'enviar' } })).text();
    expect(x).toContain('Revisa tu <b>correo</b>');
    expect(correos).toHaveLength(0);
  });
  it('entra con el código, ve su ruta y un código equivocado no entra', async () => {
    await pedir('/learn/club/entrar/', { metodo: 'POST', form: { email: 'ana@negocio.mx', accion: 'enviar' } });
    expect(correos[0].asunto).toMatch(/^\d{6} es tu código para entrar al Club Negocio Lleno$/);
    const mal = await (await pedir('/learn/club/entrar/', { metodo: 'POST', form: { email: 'ana@negocio.mx', accion: 'codigo', codigo: '000000' === correos[0].asunto.slice(0, 6) ? '111111' : '000000' } })).text();
    expect(mal).toContain('no es correcto');
    const c = await entrar();
    const h = await (await pedir('/learn/club/hoy/', { cookie: c })).text();
    for (const x of ['Tu misión semanal', MISIONES[0].titulo, 'Tabla de la semana', 'Arrancando', 'Tus pendientes de esta semana', 'Llevas 0 de 3', 'Anota tus números de la semana', 'Completa tu perfil', 'Registra tu WhatsApp', 'aria-label="Secciones del club"']) expect(h).toContain(x);
    expect(h).not.toContain('Abrir el grupo');   // el grupo aparece cuando registra su WhatsApp
    expect(h.slice(h.indexOf('<main'), h.indexOf('</main>'))).not.toMatch(/«|»|tel:/);
    const ruta = await (await pedir('/learn/club/ruta/', { cookie: c })).text();
    for (const x of ['Tu <b>ruta</b>', 'Lo básico', 'Sin foto no hay puntos']) expect(ruta).toContain(x);
    expect((await pedir('/learn/club/entrar/', { cookie: c })).headers.get('location')).toBe('/learn/club/hoy/');
    const man = await (await pedir('/learn/club/manifest.webmanifest')).json();
    expect(man).toMatchObject({ scope: '/learn/club/', display: 'standalone' });
    expect(await (await pedir('/learn/club/sw.js')).text()).toContain("addEventListener('push'");
  });
  it('marca la misión 1 con su prueba: 150 puntos a tiempo, sale en la tabla con su nombre, y editar no duplica puntos', async () => {
    const c = await entrar();
    const m = MISIONES[0];
    const pag = await (await pedir(`/learn/club/mision/${m.id}/`, { cookie: c })).text();
    for (const x of [m.titulo, 'Plantilla para copiar', 'Pídeselo a la IA', 'Marcar como hecha', 'Sube tu foto', 'Cómo revisamos']) expect(pag).toContain(x);
    const url = `/learn/club/mision/${m.id}/`;
    expect((await pedir(url, { metodo: 'POST', cookie: c, datos: fd({ prueba: 'listo' }) })).headers.get('location')).toContain('error=texto');
    const texto = 'Mi perfil ya dice: Uñas de gel en Celaya, citas por aquí.';
    expect((await pedir(url, { metodo: 'POST', cookie: c, datos: fd({ prueba: texto }, false) })).headers.get('location')).toContain('error=foto');   // sin foto no se marca
    const r = await pedir(url, { metodo: 'POST', cookie: c, datos: fd({ prueba: texto }) });
    expect(r.headers.get('location')).toBe(`${url}?ok=nueva#prueba`);
    expect((await pedir(url, { metodo: 'POST', cookie: c, datos: fd({ prueba: 'Lo cambié: Uñas de gel y acrílico en Celaya.' }, false) })).headers.get('location')).toBe(`${url}?ok=1#prueba`);
    const fila = env.DB.raw.prepare('SELECT puntos, a_tiempo, prueba, foto FROM club_avance WHERE email = ?').all('ana@negocio.mx');
    expect(fila).toHaveLength(1);
    expect(fila[0]).toMatchObject({ puntos: 150, a_tiempo: 1, prueba: 'Lo cambié: Uñas de gel y acrílico en Celaya.' });
    expect(env.PRODUCTOS.m.has(fila[0].foto)).toBe(true);
    const foto = `/learn/club/foto/?k=${encodeURIComponent(fila[0].foto)}`;
    expect((await pedir(foto, { cookie: c })).status).toBe(200);
    env.DB.raw.exec("INSERT INTO suscripciones (id, email, app, product_id, estado) VALUES ('sub_c2', 'beto@x.mx', 'club', 'prod_club_negocio_lleno', 'active')");
    expect((await pedir(foto, { cookie: await entrar('beto@x.mx') })).status).toBe(404);   // la foto de otro no se ve
    // perfil: el WhatsApp es obligatorio y abre el acceso al grupo
    expect((await pedir('/learn/club/perfil/', { metodo: 'POST', cookie: c, form: { nombre: 'Ana', negocio: 'Uñas Ana', giro: 'Uñas', en_tabla: '1', telefono: '123' } })).headers.get('location')).toContain('error=tel');
    expect((await pedir('/learn/club/perfil/', { metodo: 'POST', cookie: c, form: { nombre: 'Ana', negocio: 'Uñas Ana', giro: 'Uñas', en_tabla: '1', telefono: '+52 461 123 4567' } })).headers.get('location')).toBe('/learn/club/perfil/?ok=grupo#entra-grupo');
    expect(env.DB.raw.prepare('SELECT telefono FROM club_perfiles WHERE email = ?').get('ana@negocio.mx').telefono).toBe('4611234567');
    expect(await (await pedir('/learn/club/perfil/', { cookie: c })).text()).toContain('Abrir el grupo');
    const h = await (await pedir('/learn/club/hoy/', { cookie: c })).text();
    expect(h).toContain('Hola, <b>Ana</b>');
    expect(h).toContain('Uñas Ana');
    expect(h).toMatch(/<b>150<\/b>/);
    await pedir('/learn/club/perfil/', { metodo: 'POST', cookie: c, form: { nombre: 'Ana', negocio: 'Uñas Ana', telefono: '4611234567' } });
    const t = await (await pedir('/learn/club/tabla/', { cookie: c })).text();
    expect(t).not.toContain('<small>Uñas Ana</small>');
    expect(t).toContain('Elegiste no salir en la tabla');
  });
  it('una misión que no ha abierto no se puede marcar; si la suscripción se cancela, ya no entra', async () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(Date.parse('2026-12-20T12:00:00Z'));
    const c = await entrar();
    const m = MISIONES[5];
    expect(await (await pedir(`/learn/club/mision/${m.id}/`, { cookie: c })).text()).toContain('Todavía no abre');
    await pedir(`/learn/club/mision/${m.id}/`, { metodo: 'POST', cookie: c, datos: fd({ prueba: 'Intento marcarla antes de tiempo.' }) });
    expect(env.DB.raw.prepare('SELECT COUNT(*) n FROM club_avance').get().n).toBe(0);
    env.DB.raw.exec("UPDATE suscripciones SET estado = 'canceled' WHERE id = 'sub_c1'");
    const h = await (await pedir('/learn/club/ruta/', { cookie: c })).text();
    expect(h).toContain('Tu suscripción no está activa');
  });
});

describe('Club: revisión de pruebas y números con foto', () => {
  it('sin foto los números no suman; una semana en ceros tampoco; Vorka puede quitar los puntos de una prueba', async () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(Date.parse('2027-02-17T18:00:00Z'));
    env.CLUB_ADMINS = 'vorka@x.mx';
    env.DB.raw.exec("INSERT INTO suscripciones (id, email, app, product_id, estado) VALUES ('sub_v', 'vorka@x.mx', 'club', 'prod_club_negocio_lleno', 'active')");
    const c = await entrar();
    const n = (o, foto) => pedir('/learn/club/numeros/', { metodo: 'POST', cookie: c, datos: fd({ semana: '2027-02-15', ...o }, foto) });
    expect((await n({ mensajes: 0, ventas: 0 }, false)).headers.get('location')).toContain('ok=ceros');
    expect((await n({ mensajes: 12, ventas: 3 }, false)).headers.get('location')).toContain('ok=sinfoto');
    expect(env.DB.raw.prepare('SELECT COUNT(*) n FROM club_avance').get().n).toBe(0);
    expect((await n({ mensajes: 12, ventas: 3 }, true)).headers.get('location')).toContain('ok=puntos');
    expect((await n({ mensajes: 14, ventas: 3 }, false)).headers.get('location')).toContain('ok=guardado');
    expect(env.DB.raw.prepare("SELECT puntos, revision FROM club_avance WHERE mision = 'numeros@2027-02-15'").get()).toEqual({ puntos: 20, revision: 0 });
    expect((await pedir('/learn/club/revisar/', { cookie: c })).status).not.toBe(200);   // solo Vorka
    const v = await entrar('vorka@x.mx');
    const rev = await (await pedir('/learn/club/revisar/', { cookie: v })).text();
    expect(rev).toContain('Números de la semana del 15 de febrero');
    expect(rev).toContain('1 por revisar');
    await pedir('/learn/club/revisar/', { metodo: 'POST', cookie: v, form: { email: 'ana@negocio.mx', mision: 'numeros@2027-02-15', accion: 'no' } });
    expect(env.DB.raw.prepare("SELECT puntos, revision FROM club_avance WHERE mision = 'numeros@2027-02-15'").get()).toEqual({ puntos: 0, revision: -1 });
    expect(await (await pedir('/learn/club/numeros/', { cookie: c })).text()).toContain('No corresponde');
    await pedir('/learn/club/revisar/', { metodo: 'POST', cookie: v, form: { email: 'ana@negocio.mx', mision: 'numeros@2027-02-15', accion: 'bien' } });
    expect(env.DB.raw.prepare("SELECT puntos, revision FROM club_avance WHERE mision = 'numeros@2027-02-15'").get()).toEqual({ puntos: 20, revision: 1 });
    // miembros: quien registró su WhatsApp aparece para agregarlo al grupo
    await pedir('/learn/club/perfil/', { metodo: 'POST', cookie: c, form: { nombre: 'Ana', telefono: '4611234567' } });
    const mi = await (await pedir('/learn/club/revisar/?ver=miembros', { cookie: v })).text();
    expect(mi).toContain('https://wa.me/524611234567');
    expect(mi).toContain('1 por agregar al grupo');
    await pedir('/learn/club/revisar/', { metodo: 'POST', cookie: v, form: { email: 'ana@negocio.mx', accion: 'grupo' } });
    expect(await (await pedir('/learn/club/perfil/', { cookie: c })).text()).toContain('Ya estás en el grupo');
  });
});

import { GUIAS } from '../src/club/guias.js';
import { paginaGuia } from '../src/club/guia.js';
import { MISIONES as RUTA12 } from '../src/club/misiones.js';
describe('guías a fondo de la ruta', () => {
  it('cada una de las 12 misiones tiene su guía completa, con un «cómo» por paso', () => {
    for (const m of RUTA12) {
      const g = GUIAS[m.id];
      expect(g, m.id).toBeTruthy();
      expect(g.tiempo, m.id).toBeTruthy();
      expect(g.necesitas.length, m.id).toBeGreaterThan(0);
      expect(g.como.length, m.id).toBe(m.pasos.length);
      expect(g.ejemplo?.texto, m.id).toBeTruthy();
      expect(g.errores.length, m.id).toBeGreaterThan(0);
      expect(g.listo.length, m.id).toBeGreaterThan(0);
    }
    expect(Object.keys(GUIAS).sort()).toEqual(RUTA12.map(m => m.id).sort());
  });
  it('la guía del club tiene las secciones que enlazan las misiones', () => {
    const h = paginaGuia();
    for (const id of ['semana', 'captura', 'ia', 'numeros', 'puntos', 'dudas']) expect(h).toContain(`id="${id}"`);
  });
});

import { telefonoDe, telIntl } from '../src/club/app.js';
describe('WhatsApp del perfil: México y otros países', () => {
  it('México se guarda a 10 dígitos, como siempre', () => {
    expect(telefonoDe('52', '461 123 4567')).toBe('4611234567');
    expect(telefonoDe('52', '+52 1 461 123 4567')).toBe('4611234567');
    expect(telIntl('4611234567')).toBe('524611234567');
  });
  it('Estados Unidos y Canadá: 10 dígitos, con o sin el 1', () => {
    expect(telefonoDe('1', '(214) 555-1234')).toBe('+12145551234');
    expect(telefonoDe('1', '+1 214 555 1234')).toBe('+12145551234');
    expect(telefonoDe('1', '555 1234')).toBeNull();
    expect(telIntl('+12145551234')).toBe('12145551234');
  });
  it('otros países y «otro» con la clave', () => {
    expect(telefonoDe('502', '5555 1234')).toBe('+50255551234');
    expect(telefonoDe('otro', '+44 7700 900123')).toBe('+447700900123');
    expect(telefonoDe('xx', '123456789')).toBeNull();
  });
});
