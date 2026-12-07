import { describe, it, expect, beforeEach } from 'vitest';
import { d1 } from './d1.js';
import worker, { Admin } from '../src/index.js';
import { crearOrden, aplicarPago } from '../src/modelo.js';
import { correoEntrega } from '../src/entrega.js';

let env, A;
const pedir = ruta => worker.fetch(new Request(`https://vorka.mx${ruta}`, { redirect: 'manual', headers: { 'user-agent': 'Mozilla/5.0 (iPhone)' } }), env);
async function comprar(slug, email = 'org@mail.com') {
  const o = await crearOrden(env, { items: [{ slug }], email, nombre: 'Org Eventos' });
  await aplicarPago(env, o.id, { resultado: 'aprobado', monto_centavos: o.monto_centavos, moneda: 'MXN', metodo_pago: 'card' });
  return o;
}
beforeEach(() => {
  env = { DB: d1(), SITE_URL: 'https://vorka.mx', DOWNLOAD_TOKEN_SECRET: 's'.repeat(64) };
  A = new Admin({}, env);
});

describe('Cupo en la tienda', () => {
  it('Cupo Pro y el paquete están a la venta, en su propia línea del catálogo', async () => {
    const ps = await A.productosApp('cupo');
    expect(ps.map(p => p.slug).sort()).toEqual(['cupo-album', 'cupo-paquete-5', 'cupo-paquete-5-100', 'cupo-paquete-5-1000', 'cupo-pro', 'cupo-pro-100', 'cupo-pro-1000', 'cupo-pro-3000']);
    const html = await (await pedir('/tienda/')).text();
    expect(html).toContain('data-linea="eventos"');   // su línea en el catálogo
    expect(html).toContain('Brindi · Invitaciones y eventos');   // una sola tarjeta para invitaciones y eventos
    expect(html).not.toContain('Brindi · Posadas');
    expect(html).not.toContain('/tienda/cupo-pro-1000/');   // una sola tarjeta de Cupo
    // Una sola página con las invitaciones (/tienda/brindi/): plan gratis, los 4 niveles, los 3 paquetes y la misma compra
    const ficha = await (await pedir('/tienda/brindi/')).text();
    for (const t of ['Gratis hasta 30 personas', 'Arma tu evento gratis', '$99 MXN', '$199 MXN', '$299 MXN', '$599 MXN', '$399 MXN', '$1,199 MXN', 'id="form-brindi"', 'value="cupo-pro-3000"'])
      expect(ficha, t).toContain(t);
    // Lo que el plan gratis sí trae (cover en la puerta, WhatsApp) y nada de "sin cover"
    for (const t of ['Cover en la puerta, si quieres cobrarlo', 'por WhatsApp', '¿Brindi cobra comisión por el cover de mi evento?']) expect(ficha, t).toContain(t);
    expect(ficha).not.toContain('Sin correos, cover ni RPs');
    // Las fichas viejas (y /tienda/cupo/) llevan a la página única con el plan elegido
    const r = await pedir('/tienda/cupo-pro-1000/?ref=ABC');
    expect(r.status).toBe(301);
    expect(r.headers.get('location')).toBe('/tienda/brindi/?ref=ABC&plan=cupo-pro-1000#comprar');
    expect(await (await pedir('/tienda/brindi/?plan=cupo-paquete-5-100')).text()).toContain('value="cupo-paquete-5-100" data-precio="39900" selected');
  });

  it('la compra lleva a os.vorka.mx/cupo y Vorka OS ve el paquete con sus 5 unidades', async () => {
    const o = await comprar('cupo-paquete-5');
    const items = await env.DB.prepare('SELECT i.*, p.contenido FROM order_items i JOIN products p ON p.id = i.product_id WHERE i.order_id = ?').bind(o.id).all();
    const c = correoEntrega(env, { ...o, regalo_de: null }, items.results, 'a'.repeat(64));
    expect(c.html).toContain('href="https://os.vorka.mx/cupo/"');
    expect(c.texto).toMatch(/Entrar a Cupo|os\.vorka\.mx\/cupo/);
    const compras = await A.comprasApp('org@mail.com', 'cupo');
    expect(compras[0].items[0].acceso).toMatchObject({ app: 'cupo', tipo: 'paquete', unidades: 5, meses: 12, personas: 300 });
    const mil = await A.productosApp('cupo');
    expect(mil.find(p => p.slug === 'cupo-pro-3000')).toMatchObject({ precio_centavos: 59900 });
  });

  it('el álbum de fotos se vende a $199 en la ficha de eventos y llega a Vorka OS como tipo álbum', async () => {
    const ficha = await (await pedir('/tienda/brindi/?plan=cupo-album')).text();
    expect(ficha).toContain('Álbum de fotos con QR');
    expect(ficha).toMatch(/value="cupo-album" data-precio="19900" selected/);
    expect(ficha).toContain('durante 6 meses');
    const o = await comprar('cupo-album');
    const compras = await A.comprasApp('org@mail.com', 'cupo');
    const it = compras.find(c => c.order_id === o.id).items[0];
    expect(it.acceso).toMatchObject({ app: 'cupo', tipo: 'album' });
    expect((await A.productosApp('cupo')).find(p => p.slug === 'cupo-album')).toMatchObject({ precio_centavos: 19900 });
    const b = await (await pedir('/tienda/brindi/')).text();
    expect(b).toContain('value="brindi-album" data-precio="19900"');
  });
});

describe('Brindi: invitación o evento con registro', () => {
  it('una sola página explica las dos (invitación o evento con registro) y vende ambas', async () => {
    env.DB.raw.exec("UPDATE products SET activo = 1 WHERE id LIKE 'prod_brindi_%'");
    const b = await (await pedir('/tienda/brindi/')).text();
    expect(b).toContain('Dos formas de invitar, una sola Brindi');
    expect(b).toContain('data-modo-sel="reg"');   // la calculadora pregunta primero cómo vas a invitar
    expect(b).toContain('brindi/eventos?tema=posada');
    expect(b).toContain('id="precios-eventos"');   // ligas viejas siguen llegando a los precios
    expect(b).toMatch(/<optgroup label="Invitación con lista \(un evento\)"><option value="brindi-/);
    expect(b).toContain('<optgroup label="Registro abierto (un evento)">');
    expect(b).toContain('id="br-elegido"');   // la compra muestra lo elegido, no la lista larga
  });
});

describe('Ligas cortas', () => {
  it('vorka.mx/cupo/<liga> y vorka.mx/brindi/<liga> llevan al evento conservando la liga del RP', async () => {
    let r = await pedir('/cupo/noche-de-brujas?rp=juan-ab12');
    expect(r.status).toBe(302);
    expect(r.headers.get('location')).toBe('https://os.vorka.mx/e/noche-de-brujas?rp=juan-ab12');
    r = await pedir('/brindi/boda-ana-y-luis/abcdefghjkmnpqrstuvw');
    expect(r.headers.get('location')).toBe('https://os.vorka.mx/i/boda-ana-y-luis/abcdefghjkmnpqrstuvw');
    expect((await pedir('/cupo/')).headers.get('location')).toBe('https://os.vorka.mx/cupo/');
    expect((await pedir('/brindi')).headers.get('location')).toBe('/tienda/brindi/');
    expect((await pedir('/cupo/<script>')).headers.get('location')).toBe('https://os.vorka.mx/cupo/');
  });
});
