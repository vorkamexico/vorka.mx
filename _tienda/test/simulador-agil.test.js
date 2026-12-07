// Simulador más ágil y con menos publicidad en el inicio (dic 2026): «¿No es tu nombre?» (POST /api/<app>/nombre,
// migración 0112), consultas en paralelo y «Invita y gana» fuera del inicio.
import { describe, it, expect, beforeEach } from 'vitest';
import { d1 } from './d1.js';
import worker from '../src/index.js';
import { cookieAcceso } from '../src/simulador/index.js';
import { crearOrden, aplicarPago } from '../src/modelo.js';
import { APP_JS } from '../src/simulador/cliente.generado.js';

describe('simulador ágil', () => {
  let env, n = 0;
  const pedir = (ruta, body, cookie = '') => worker.fetch(new Request(`https://vorka.mx${ruta}`, {
    method: body ? 'POST' : 'GET', redirect: 'manual',
    headers: { 'content-type': 'application/json', 'cf-connecting-ip': '10.6.0.1', ...(cookie ? { cookie } : {}) }, body: body ? JSON.stringify(body) : undefined,
  }), env);
  async function comprar(nombre, email = `a${++n}@mail.com`) {
    const o = await crearOrden(env, { items: [{ slug: 'simulador-paa' }], email, nombre });
    await aplicarPago(env, o.id, { resultado: 'aprobado', monto_centavos: o.monto_centavos ?? 24900, moneda: 'MXN', metodo_pago: 'card' });
    return (await cookieAcceso(env, o.id, Date.now() + 30 * 864e5, 'simulador-paa')).split(';')[0];
  }
  beforeEach(() => {
    env = { DB: d1(), SITE_URL: 'https://vorka.mx', DOWNLOAD_TOKEN_SECRET: 's'.repeat(64), PRODUCTOS: { head: async () => ({ size: 1 }) } };
    env.DB.raw.exec('UPDATE products SET activo = 1');
  });

  it('cambia su nombre: lo saluda así, lo usa la Liga y la compra no se toca', async () => {
    const yo = await comprar('Mamá de Ana');   // regalo a nombre de quien pagó
    await pedir('/api/liga/estado', { app: 'simulador-paa' }, yo);   // crea su jugador con el nombre de la compra
    const r = await pedir('/api/simulador-paa/nombre', { nombre: '  ANA   lópez ' }, yo);
    expect(r.status).toBe(200);
    expect(await r.json()).toMatchObject({ ok: true, nombre: 'Ana López', corto: 'Ana' });
    expect((await (await pedir('/api/simulador-paa/yo', null, yo)).json()).nombre).toBe('Ana López');
    expect(await (await pedir('/simulador-paa/', null, yo)).text()).toContain('"nombre":"Ana"');
    expect(env.DB.raw.prepare('SELECT nombre, inicial FROM liga_jugadores').get()).toEqual({ nombre: 'Ana', inicial: 'L' });
    expect(env.DB.raw.prepare('SELECT nombre FROM orders').get().nombre).toBe('Mamá de Ana');
    // Vacío: regresa al nombre de la compra
    expect((await (await pedir('/api/simulador-paa/nombre', { nombre: '' }, yo)).json()).nombre).toBe('Mamá de Ana');
    expect((await (await pedir('/api/simulador-paa/yo', null, yo)).json()).nombre).toBe('Mamá de Ana');
  });

  it('rechaza nombres con números, muy largos o groseros, y pide sesión', async () => {
    const yo = await comprar('Beto Ruiz');
    for (const nombre of ['B3to', 'x', 'a'.repeat(41), 'Pendejo Ruiz', '<b>Beto</b>']) {
      const r = await pedir('/api/simulador-paa/nombre', { nombre }, yo);
      expect(r.status, nombre).toBe(400);
    }
    expect((await pedir('/api/simulador-paa/nombre', { nombre: 'Beto' })).status).toBe(401);
    expect(env.DB.raw.prepare('SELECT COUNT(*) n FROM simulador_nombres').get().n).toBe(0);
  });

  it('el nombre vale por correo en todos sus simuladores', async () => {
    const paa = await comprar('Caro Díaz', 'caro@mail.com');
    const o = await crearOrden(env, { items: [{ slug: 'simulador-unam-paquete' }], email: 'caro@mail.com', nombre: 'Caro Díaz' });
    await aplicarPago(env, o.id, { resultado: 'aprobado', monto_centavos: o.monto_centavos ?? 24900, moneda: 'MXN', metodo_pago: 'card' });
    const unam = (await cookieAcceso(env, o.id, Date.now() + 30 * 864e5, 'simulador-unam')).split(';')[0];
    await pedir('/api/simulador-paa/nombre', { nombre: 'Carolina Díaz' }, paa);
    expect((await (await pedir('/api/simulador-unam/yo', null, unam)).json()).nombre).toBe('Carolina Díaz');
  });

  it('el inicio ya no trae Recomienda, Regalar ni Sparks: viven en «Invita y gana» y en el reporte', () => {
    const inicio = APP_JS.slice(APP_JS.indexOf('function inicio()'), APP_JS.indexOf('function repintar('));
    expect(inicio).not.toContain('recoHTML(');
    expect(inicio).not.toContain('regaloHTML(');
    expect(inicio).not.toContain("sparks('inicio')");
    expect(inicio).not.toContain('ilimitados con tu Práctica');
    expect(APP_JS).toContain('id="b-invita"');
    // Mi perfil: avatar en la barra, nombre editable, ecosistema Vorka y cerrar sesión
    expect(APP_JS).toContain('id="b-perfil"');
    const pf = APP_JS.slice(APP_JS.indexOf('function perfil('), APP_JS.indexOf('function editarNombre('));
    for (const x of ['pf-nombre', 'pf-lobo', 'pf-salir', 'recoHTML(PUNTOS)', 'clara.vorka.mx', '/test-vocacional/', 'liderazgo.vorka.mx']) expect(pf, x).toContain(x);
    expect(pf).not.toContain('tel:');
    expect(inicio).not.toContain('b-nombre');
    expect(APP_JS).toContain('invitaReporteHTML() +');
  });
});
