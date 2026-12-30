// ¿Qué guía de Learn vende? (src/learn/origen.js, migración 0137)
import { describe, it, expect, beforeEach } from 'vitest';
import { d1 } from './d1.js';
import worker from '../src/index.js';
import { anotarOrden, ventasPorGuia } from '../src/learn/origen.js';

const GUIA = '/learn/camino/como-estudiar-para-un-examen/';
let env;
beforeEach(() => { env = { DB: d1(), SITE_URL: 'https://vorka.mx', STRIPE_SECRET_KEY: 'x', DOWNLOAD_TOKEN_SECRET: 's'.repeat(64) }; env.DB.raw.exec('UPDATE products SET activo = 1'); });
const ver = (ruta, h = {}) => worker.fetch(new Request(`https://vorka.mx${ruta}`, { headers: { 'user-agent': 'Mozilla/5.0', ...h } }), env, { waitUntil() {} });
const pasos = () => env.DB.raw.prepare('SELECT guia, destino, pasos FROM learn_pasos').all().map(x => ({ ...x }));

describe('de la guía a la tienda', () => {
  it('cuenta el paso y deja la cookie; con la cookie no lo vuelve a contar', async () => {
    const r = await ver('/simulador-unam/', { referer: `https://vorka.mx${GUIA}` });
    expect(r.status).toBe(200);
    expect(r.headers.get('set-cookie')).toContain(`vorka_guia=${GUIA}; Max-Age=2592000`);
    expect(pasos()).toEqual([{ guia: GUIA, destino: '/simulador-unam/', pasos: 1 }]);
    await ver('/simulador-unam/', { referer: `https://vorka.mx${GUIA}`, cookie: `vorka_guia=${GUIA}` });
    expect(pasos()[0].pasos).toBe(1);
    await ver('/simulador-unam/', { referer: `https://vorka.mx${GUIA}` });
    expect(pasos()[0].pasos).toBe(2);
  });
  it('no cuenta robots, otros sitios, guías que no existen ni pasos entre guías', async () => {
    for (const [ruta, h] of [
      ['/simulador-unam/', { referer: `https://vorka.mx${GUIA}`, 'user-agent': 'Googlebot/2.1' }],
      ['/simulador-unam/', { referer: `https://otro.mx${GUIA}` }],
      ['/simulador-unam/', { referer: 'https://vorka.mx/learn/camino/no-existe/' }],
      ['/simulador-unam/', {}],
      ['/learn/', { referer: `https://vorka.mx${GUIA}` }],
    ]) expect((await ver(ruta, h)).headers.get('set-cookie') || '').not.toContain('vorka_guia');
    expect(pasos()).toEqual([]);
  });
  it('si la base falla, la página sale igual', async () => {
    env.DB.raw.exec('DROP TABLE learn_pasos');
    expect((await ver('/simulador-unam/', { referer: `https://vorka.mx${GUIA}` })).status).toBe(200);
  });
  it('liga la compra a la guía y la suma solo si se pagó', async () => {
    const orden = (id, estado) => env.DB.raw.exec(`INSERT INTO orders (id, email, nombre, monto_centavos, estado) VALUES ('${id}', 'a@mail.com', 'A', 19900, '${estado}')`);
    orden('o1', 'paid'); orden('o2', 'pending'); orden('o3', 'paid');
    const req = c => new Request('https://vorka.mx/api/checkout', { method: 'POST', headers: { cookie: c } });
    expect(await anotarOrden(env, req(`x=1; vorka_guia=${GUIA}`), 'o1')).toBe(GUIA);
    await anotarOrden(env, req(`vorka_guia=${GUIA}`), 'o2');
    expect(await anotarOrden(env, req('vorka_guia=/lo/que/sea/'), 'o3')).toBeNull();
    await ver('/simulador-unam/', { referer: `https://vorka.mx${GUIA}` });
    // compra de prueba (correo interno) y cortesía: no cuentan
    env.DB.raw.exec(`INSERT INTO orders (id, email, nombre, monto_centavos, estado, proveedor) VALUES ('o4', 'yo@vorka.mx', 'Y', 19900, 'paid', 'stripe'), ('o5', 'mio@mail.com', 'M', 19900, 'paid', 'stripe'), ('o6', 'b@mail.com', 'B', 0, 'paid', 'cortesia');
      INSERT INTO learn_ordenes (order_id, guia) VALUES ('o4', '${GUIA}'), ('o5', '${GUIA}'), ('o6', '${GUIA}');
      INSERT INTO learn_pasos (dia, guia, destino, pasos) VALUES ('2026-01-01', '${GUIA}', '/tienda/clara/', 50)`);
    const v = await ventasPorGuia(env, { dias: 30, internos: ['Mio@mail.com'] });
    expect(v.guias).toEqual([{ guia: GUIA, titulo: expect.stringContaining('estudiar'), pasos: 1, destinos: [{ destino: '/simulador-unam/', pasos: 1 }], pagos_abiertos: 2, compras: 1, monto_centavos: 19900 }]);
    expect(v.total).toEqual({ guias: 1, pasos: 1, pagos_abiertos: 2, compras: 1, monto_centavos: 19900 });
  });
  it('sin datos responde vacío', async () => {
    expect(await ventasPorGuia(env)).toMatchObject({ dias: 30, guias: [], total: { pasos: 0, compras: 0 } });
  });
});
