// Carrito: a quien lleva un simulador sin Inglés (UNAM, ECOEMS, EXCOBA) se le sugiere el Simulador de Inglés.
import { describe, it, expect, beforeEach } from 'vitest';
import { d1 } from './d1.js';
import { apiCarrito } from '../src/carrito.js';

let env;
const carrito = async s => (await apiCarrito(env, new URL(`https://vorka.mx/api/carrito?s=${s}`))).json();
beforeEach(() => { env = { DB: d1(), SITE_URL: 'https://vorka.mx' }; env.DB.raw.exec('UPDATE products SET activo = 1'); });

describe('carrito: sugerencia de Inglés', () => {
  it('sale con UNAM, ECOEMS o EXCOBA; no con PAA (ya trae inglés) ni si ya lo lleva; dice el descuento', async () => {
    const d = await carrito('simulador-unam-paquete');
    expect(d.ingles).toMatchObject({ slug: 'simulador-ingles-paquete', app: 'simulador-ingles' });
    expect(d.ingles.porque).toContain('15 % menos');
    expect(d.sugerencias.some(x => x.app === 'simulador-ingles')).toBe(false);
    expect((await carrito('simulador-ecoems-paquete')).ingles).toBeTruthy();
    expect((await carrito('simulador-paa')).ingles).toBeNull();
    expect((await carrito('simulador-unam-paquete,simulador-ingles-paquete')).ingles).toBeNull();
  });
  it('no sale si el Simulador de Inglés no está a la venta', async () => {
    env.DB.raw.exec("UPDATE products SET activo = 0 WHERE slug LIKE 'simulador-ingles-%'");
    expect((await carrito('simulador-unam-paquete')).ingles).toBeNull();
  });
});
