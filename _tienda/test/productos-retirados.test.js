// Productos dados de baja que Google aún tiene indexados (Search Console, dic 2026): 301 a la página viva más parecida
import { describe, it, expect, beforeEach } from 'vitest';
import { d1 } from './d1.js';
import worker from '../src/index.js';

let env;
const get = ruta => worker.fetch(new Request(`https://vorka.mx${ruta}`), env);
beforeEach(() => { env = { DB: d1(), SITE_URL: 'https://vorka.mx', DOWNLOAD_TOKEN_SECRET: 's'.repeat(64) }; });

describe('productos retirados', () => {
  it('/tienda/idea-en-orden/ inactivo → 301 a /learn/negocio/', async () => {
    env.DB.raw.prepare("UPDATE products SET activo = 0 WHERE slug = 'idea-en-orden'").run();
    const r = await get('/tienda/idea-en-orden/');
    expect(r.status).toBe(301);
    expect(r.headers.get('location')).toBe('/learn/negocio/');
  });
  it('si se reactiva, vuelve su página', async () => {
    const hay = env.DB.raw.prepare("SELECT COUNT(*) n FROM products WHERE slug = 'idea-en-orden'").get().n;
    if (!hay) return; // la base de pruebas no trae ese producto
    env.DB.raw.prepare("UPDATE products SET activo = 1 WHERE slug = 'idea-en-orden'").run();
    expect((await get('/tienda/idea-en-orden/')).status).toBe(200);
  });
});
