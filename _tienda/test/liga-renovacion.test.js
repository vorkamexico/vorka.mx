// Liga sola para renovar (migración 0110, motor.js ligaConAcceso/accesoLigaDe): cuando vence el simulador, quien ya lo
// tuvo renueva SOLO la Liga semanal por 6 meses. No abre los simulacros; suma desde que termina lo anterior.
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { d1 } from './d1.js';
import worker from '../src/index.js';
import { simuladores, simuladorDe, cookieAcceso } from '../src/simulador/index.js';
import { crearOrden, aplicarPago } from '../src/modelo.js';
import { enCarrito } from '../src/carrito.js';
import { appDe } from '../src/resenas.js';
import { venceDe } from '../src/simulador/motor.js';

describe('Liga sola para renovar', () => {
  let env, ahora;
  const pedir = (ruta, body, cookie = '', tipo = 'application/json') => worker.fetch(new Request(`https://vorka.mx${ruta}`, {
    method: body ? 'POST' : 'GET', redirect: 'manual',
    headers: { 'content-type': tipo, 'cf-connecting-ip': '10.3.0.1', ...(cookie ? { cookie } : {}) },
    body: body ? (typeof body === 'string' ? body : JSON.stringify(body)) : undefined,
  }), env);
  const avanzar = dias => { ahora += dias * 864e5; vi.setSystemTime(ahora); };
  const prod = slug => env.DB.raw.prepare('SELECT * FROM products WHERE slug = ?').get(slug);
  async function pagar(slug, email = 'rosa@mail.com') {
    const o = await crearOrden(env, { items: [{ slug }], email, nombre: 'Rosa Paz' });
    await aplicarPago(env, o.id, { resultado: 'aprobado', monto_centavos: o.monto_centavos ?? 9900, moneda: 'MXN', metodo_pago: 'card' });
    return o;
  }
  const PAA = () => simuladorDe('simulador-paa');

  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] });
    ahora = Date.parse('2026-12-08T18:00:00Z');
    vi.setSystemTime(ahora);
    env = { DB: d1(), SITE_URL: 'https://vorka.mx', DOWNLOAD_TOKEN_SECRET: 's'.repeat(64), PRODUCTOS: { head: async () => ({ size: 1 }) } };
    env.DB.raw.exec('UPDATE products SET activo = 1');
  });
  afterEach(() => vi.useRealTimers());

  it('hay un producto Liga oculto por simulador, a $99, que no entra al carrito ni pide reseña', () => {
    for (const s of simuladores()) {
      const p = prod(s.slugLiga);
      expect(p, s.APP).toBeTruthy();
      const c = JSON.parse(p.contenido);
      expect(c).toMatchObject({ oculto: true, acceso: { app: s.APP, tipo: 'liga', ruta: `${s.RUTA}/liga/` } });
      expect(p.precio_centavos).toBe(9900);
      expect(enCarrito({ ...p, contenido: c }), s.APP).toBe(false);
      expect(appDe({ contenido: p.contenido }), s.APP).toBeNull();
    }
  });

  it('solo la compra quien ya tuvo ese simulador con el mismo correo', async () => {
    const r = await pedir('/api/checkout', { items: [{ slug: 'simulador-paa-liga', cantidad: 1 }], nombre: 'Rosa Paz', email: 'nueva@mail.com', terminos: true });
    expect(r.status).toBe(403);
    expect((await r.json()).error).toMatch(/para renovar/);
    await pagar('simulador-paa', 'vieja@mail.com');
    avanzar(200);   // ya venció: igual puede renovar
    const ok = await pedir('/api/checkout', { items: [{ slug: 'simulador-paa-liga', cantidad: 1 }], nombre: 'Rosa Paz', email: 'vieja@mail.com', terminos: true });
    expect(ok.status).not.toBe(403);
    // El simulador de otro examen no cuenta
    const otro = await pedir('/api/checkout', { items: [{ slug: 'simulador-unam-liga', cantidad: 1 }], nombre: 'Rosa Paz', email: 'vieja@mail.com', terminos: true });
    expect(otro.status).toBe(403);
  });

  it('con la Liga sola juega la liga, pero no abre los simulacros; su app abre la liga', async () => {
    await pagar('simulador-paa');
    avanzar(200);
    const l = await pagar('simulador-paa-liga');
    expect(await PAA().ordenConAcceso(env, l.id)).toBeNull();          // el simulador sigue vencido
    const a = await PAA().ligaConAcceso(env, l.id);
    expect(a).toMatchObject({ soloLiga: true });
    expect(a.vence).toBe(venceDe(ahora));
    const cookie = (await cookieAcceso(env, l.id, a.vence)).split(';')[0];
    const e = await (await pedir('/api/liga/estado', { app: 'simulador-paa' }, cookie)).json();
    expect(e.vence).toBe(a.vence);
    expect((await pedir('/api/liga/ronda', { app: 'simulador-paa' }, cookie)).status).toBe(200);
    expect((await pedir('/api/simulador-paa/yo', null, cookie)).status).toBe(401);
    const casa = await pedir('/simulador-paa/', null, cookie);
    expect(casa.status).toBe(303);
    expect(casa.headers.get('location')).toBe('/simulador-paa/liga/');
    expect((await pedir('/simulador-paa/?plan=paquete', null, cookie)).status).toBe(200);   // puede volver a comprarlo
    const html = await (await pedir('/simulador-paa/liga/', null, cookie)).text();
    expect(html).toContain('"soloLiga":true');
    expect(html).toContain('Volver a comprar el simulador completo');
    // En otro simulador no cuenta
    expect(await simuladorDe('simulador-unam').ligaConAcceso(env, l.id)).toBeNull();
  });

  it('renovar antes de que venza no pierde días: suma desde que termina lo anterior', async () => {
    const b = await pagar('simulador-paa');
    const venceBase = venceDe(ahora);
    avanzar(170);   // faltan unos 10 días
    const l1 = await pagar('simulador-paa-liga');
    const a = await PAA().ligaConAcceso(env, l1.id);
    expect(a.soloLiga).toBeUndefined();                     // el simulador sigue vigente
    expect(a.vence).toBe(venceDe(venceBase));
    const l2 = await pagar('simulador-paa-liga');            // una segunda renovación se encadena
    expect((await PAA().ligaConAcceso(env, l2.id)).vence).toBe(venceDe(venceDe(venceBase)));
    avanzar(30);   // ya venció el simulador
    expect(await PAA().ordenConAcceso(env, b.id)).toBeNull();
    expect(await PAA().ligaConAcceso(env, b.id)).toMatchObject({ soloLiga: true, vence: venceDe(venceDe(venceBase)) });
  });

  it('entrar con el correo: quien solo tiene la Liga llega directo a la liga', async () => {
    await pagar('simulador-paa');
    avanzar(200);
    await pagar('simulador-paa-liga');
    const form = 'application/x-www-form-urlencoded';
    const r = await (await pedir('/simulador-paa/entrar/', 'accion=enviar&email=rosa%40mail.com', '', form)).text();
    const cod = r.match(/tu código es <b>(\d{6})<\/b>/)[1];
    const ok = await pedir('/simulador-paa/entrar/', `accion=codigo&email=rosa%40mail.com&codigo=${cod}`, '', form);
    expect(ok.status).toBe(303);
    expect(ok.headers.get('location')).toBe('/simulador-paa/liga/');
    expect(ok.headers.get('set-cookie')).toMatch(/^vk_/);
  });

  it('sin acceso: la página de la liga ofrece renovar solo la Liga; al vencer también', async () => {
    const html = await (await pedir('/simulador-paa/liga/')).text();
    expect(html).toContain('id="renovar" data-slug="simulador-paa-liga"');
    expect(html).toContain('Renovar mi Liga · $99');
    const b = await pagar('simulador-paa');
    avanzar(200);
    const cookie = (await cookieAcceso(env, b.id, ahora + 864e5)).split(';')[0];
    expect(await (await pedir('/simulador-paa/liga/', null, cookie)).text()).toContain('id="renovar"');
    // Sin el producto activo, solo se ofrece volver a comprar el simulador
    env.DB.raw.exec("UPDATE products SET activo = 0 WHERE slug = 'simulador-paa-liga'");
    const sin = await (await pedir('/simulador-paa/liga/')).text();
    expect(sin).not.toContain('id="renovar"');
    expect(sin).toContain('Renuévalo con el mismo correo');
  });

  it('con el simulador vigente, la liga trae la oferta para el aviso de 14 días', async () => {
    const b = await pagar('simulador-paa');
    const cookie = (await cookieAcceso(env, b.id, venceDe(ahora))).split(';')[0];
    const html = await (await pedir('/simulador-paa/liga/', null, cookie)).text();
    expect(html).toContain('"liga":{"slug":"simulador-paa-liga","precio":"$99"}');
    expect(html).toContain('"soloLiga":false');
    expect(html).toContain('<a href="/simulador-paa/">');   // Estudiar, abierto, en la barra de la app
  });
});
