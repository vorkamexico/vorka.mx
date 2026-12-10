// Simulador más ágil y con menos publicidad en el inicio (dic 2026): «¿No es tu nombre?» (POST /api/<app>/nombre,
// migración 0112), consultas en paralelo y «Invita y gana» fuera del inicio.
import { describe, it, expect, beforeEach } from 'vitest';
import { d1 } from './d1.js';
import worker from '../src/index.js';
import { cookieAcceso } from '../src/simulador/index.js';
import { crearOrden, aplicarPago } from '../src/modelo.js';
import { APP_JS, APP_CSS } from '../src/simulador/cliente.generado.js';
import { suscripcionApp } from '../src/suscripciones.js';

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
    for (const x of ['pf-nombre', 'pf-lobo', 'pf-salir', 'recoHTML(PUNTOS)', 'claraHTML()', 'brindiHTML()', '/test-vocacional/', 'liderazgo.vorka.mx']) expect(pf, x).toContain(x);
    expect(pf).not.toContain('tel:');
    expect(inicio).not.toContain('b-nombre');
    expect(APP_JS).toContain('invitaReporteHTML() +');
    expect(APP_JS).toContain('https://clara.vorka.mx/entrar');
    expect(APP_JS).toContain('/tienda/brindi/');
    // Sin emojis: íconos de trazo y la V de Vorka
    expect(APP_JS).not.toMatch(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{26FF}\u{2728}\u{2764}]/u);   // la ✕ de cerrar sí se queda
  });

  it('regala 3 meses de Clara Pro una sola vez y Clara lo reconoce', async () => {
    const yo = await comprar('Dani Paz', 'dani@mail.com');
    expect((await pedir('/api/simulador-paa/clara')).status).toBe(401);
    expect(await (await pedir('/api/simulador-paa/clara', null, yo)).json()).toMatchObject({ estado: 'disponible', meses: 3 });
    expect(await suscripcionApp(env, 'dani@mail.com', 'clara')).toBeFalsy();
    const r = await (await pedir('/api/simulador-paa/clara', {}, yo)).json();
    expect(r).toMatchObject({ estado: 'activo', nuevo: true, url: 'https://clara.vorka.mx/entrar' });
    const dias = (Date.parse(r.hasta) - Date.now()) / 864e5;
    expect(dias).toBeGreaterThan(85);
    expect(dias).toBeLessThan(95);
    const sus = await suscripcionApp(env, 'dani@mail.com', 'clara');
    expect(sus).toBeTruthy();
    // Otra vez: no duplica
    expect((await (await pedir('/api/simulador-paa/clara', {}, yo)).json()).estado).toBe('activo');
    expect(env.DB.raw.prepare("SELECT COUNT(*) n FROM orders WHERE proveedor = 'cortesia' AND email = 'dani@mail.com'").get().n).toBe(1);
    expect(env.DB.raw.prepare("SELECT monto_centavos m FROM orders WHERE proveedor = 'cortesia'").get().m).toBe(0);
  });

  it('modo oscuro: tema.js en el <head>, selector en Mi perfil y colores en tokens', async () => {
    const yo = await comprar('Eli Mar');
    const html = await (await pedir('/simulador-paa/', null, yo)).text();
    expect(html).toContain('<html lang="es-MX" data-sim>');
    expect(html).toContain('vorka-tema');
    expect(html).toContain('data-oscuro="#141216"');
    const liga = await (await pedir('/simulador-paa/liga/', null, yo)).text();
    expect(liga).toContain('vorka-tema');
    expect(liga).toContain('--pm0:');
    const pf = APP_JS.slice(APP_JS.indexOf('function perfil('), APP_JS.indexOf('function editarNombre('));
    expect(pf).toContain('temaHTML()');
    for (const v of ['auto', 'claro', 'oscuro']) expect(APP_JS).toContain(`'${v}', '`);
    expect(APP_CSS).toContain(':root[data-sim][data-tema="oscuro"] {');
    expect(APP_CSS).not.toMatch(/prefers-color-scheme: dark\) \{ \.sim-beca/);
  });

  it('Mi perfil en compu: dos columnas y cerrar sesión en cada una', () => {
    const pf = APP_JS.slice(APP_JS.indexOf('function perfil('), APP_JS.indexOf('function editarNombre('));
    for (const x of ['sim-pf-grid', 'sim-pf-lado', 'sim-pf-cont', "salirHTML('sim-pf-salir-compu')", "salirHTML('sim-pf-salir-cel')", 'sim-pf-lista dos']) expect(pf, x).toContain(x);
    expect(APP_CSS).toContain('@media (min-width: 1000px)');
    expect(APP_CSS).toMatch(/\.sim-pf-grid \{ display: grid; grid-template-columns: 360px/);
  });
  it('logo y pestaña activa regresan al inicio del simulador', () => {
    expect(APP_JS).toContain('function irAlInicio()');
    expect(APP_JS).toContain('if (irAlInicio()) return;');
    expect(APP_JS).toContain(".sim-tabs a[aria-current=\"page\"]");
  });

  it('recorrido guiado: una vez por cuenta y se puede volver a ver', () => {
    expect(APP_JS).toContain('function recorrido(');
    expect(APP_JS).toContain("'_recorrido'");
    expect(APP_JS).toContain('guardar(K_TOUR, 1)');
    expect(APP_JS).toContain("id: 'pf-tour'");
    for (const x of ['.sim-stats', '.sim-ruta-hero', '#acc-meta summary', 'b-hoy-leccion', '#b-perfil', 'Empezar a practicar']) expect(APP_JS, x).toContain(x);
    expect(APP_CSS).toContain('.sim-tour-luz');
  });

  it('herramientas en una sola fila pareja y meta con menos texto', () => {
    expect(APP_CSS).toMatch(/\.sim-est-links \{[^}]*grid-auto-flow: column/);
    expect(APP_JS).toContain('Fuente oficial');
    expect(APP_JS).toContain('para postularte');
  });
});
