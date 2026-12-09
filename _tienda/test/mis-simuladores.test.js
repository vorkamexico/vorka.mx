// Varios simuladores con el mismo correo: «Tus simuladores» los junta y /<simulador>/abrir/ entra sin pedir código.
import { describe, it, expect, beforeEach } from 'vitest';
import { d1 } from './d1.js';
import worker from '../src/index.js';
import { crearOrden, aplicarPago } from '../src/modelo.js';
import { crearToken } from '../src/entrega.js';

let env;
const pedir = (ruta, { cookie } = {}) => worker.fetch(new Request(`https://vorka.mx${ruta}`, { headers: cookie ? { cookie } : {}, redirect: 'manual' }), env);
async function comprar(slug, email) {
  const o = await crearOrden(env, { items: [{ slug }], email, nombre: 'Ana López' });
  await aplicarPago(env, o.id, { resultado: 'aprobado', monto_centavos: o.monto_centavos, moneda: 'MXN', metodo_pago: 'card' });
  return (await crearToken(env, o.id)).token;
}
async function entrar(app, token) {
  const r = await pedir(`/${app}/entrar/${token}`);
  expect(r.status).toBe(303);
  return r.headers.get('set-cookie').split(';')[0];
}

beforeEach(() => {
  env = { DB: d1(), SITE_URL: 'https://vorka.mx', DOWNLOAD_TOKEN_SECRET: 's'.repeat(64), PRODUCTOS: { head: async () => ({ size: 1 }) } };
  env.DB.raw.exec('UPDATE products SET activo = 1');
});

describe('tus simuladores', () => {
  it('lista los del mismo correo y abre el otro sin código; uno que no tiene lleva a su página', async () => {
    const paa = await entrar('simulador-paa', await comprar('simulador-paa', 'ana@x.mx'));
    await comprar('simulador-ingles-paquete', 'ana@x.mx');
    await comprar('simulador-unam-paquete', 'otra@x.mx');

    const l = (await (await pedir('/api/mis-simuladores', { cookie: paa })).json()).simuladores;
    expect(l.map(x => x.app).sort()).toEqual(['simulador-ingles', 'simulador-paa']);
    expect(l.find(x => x.app === 'simulador-ingles')).toMatchObject({ ruta: '/simulador-ingles/', nombre: 'Simulador de Inglés', soloLiga: false });

    const r = await pedir('/simulador-ingles/abrir/', { cookie: paa });
    expect(r.status).toBe(303);
    expect(r.headers.get('location')).toBe('/simulador-ingles/');
    const ing = r.headers.get('set-cookie').split(';')[0];
    expect(ing).toMatch(/^vk_ingles=/);
    expect((await (await pedir('/api/simulador-ingles/banco', { cookie: ing })).status)).toBe(200);

    const no = await pedir('/simulador-unam/abrir/', { cookie: paa });
    expect(no.headers.get('location')).toBe('/simulador-unam/');
    expect(no.headers.get('set-cookie')).toBeNull();
  });

  it('sin sesión no lista nada y abrir pide entrar con el correo', async () => {
    expect((await (await pedir('/api/mis-simuladores')).json()).simuladores).toEqual([]);
    expect((await pedir('/simulador-ingles/abrir/')).headers.get('location')).toBe('/simulador-ingles/entrar/');
  });

  it('las páginas de los simuladores con Inglés lo dicen y llevan al Simulador de Inglés', async () => {
    for (const [ruta, n] of [['simulador-paa', 155], ['simulador-prepa-ug', 75], ['simulador-piense-ii', 100]]) {
      const html = await (await pedir(`/${ruta}/`)).text();
      expect(html).toContain('También practicas inglés');
      expect(html).toContain(`${n} ejercicios`);
      expect(html).toContain('href="/simulador-ingles/"');
    }
    expect(await (await pedir('/simulador-unam/')).text()).not.toContain('También practicas inglés');
    expect(await (await pedir('/simulador-ingles/')).text()).not.toContain('También practicas inglés');
    expect(await (await pedir('/tienda/simuladores/')).text()).toContain('Si compro uno y después otro');
  });
});
