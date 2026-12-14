// Simulador que responde al instante en el celular (dic 2026): la foto del inicio y de la Liga ya no se traga los toques,
// el inicio y la Liga se pintan con los datos de la última visita mientras llega lo fresco, al contestar solo se repintan
// las opciones, el tutor y el botón, las pestañas se precargan al poner el dedo y el ranking de la semana se ve en el inicio.
import { describe, it, expect } from 'vitest';
import { d1 } from './d1.js';
import worker from '../src/index.js';
import { cookieAcceso } from '../src/simulador/index.js';
import { crearOrden, aplicarPago } from '../src/modelo.js';
import { APP_JS, APP_CSS } from '../src/simulador/cliente.generado.js';
import { archivoLiga } from '../src/simulador/liga.js';

describe('simulador: toques al instante y ranking a la vista', () => {
  it('la foto del inicio recibe toques y los repite; no se espera a la red si ya hay datos de la visita', () => {
    expect(APP_JS).not.toContain('app.inert = true');
    expect(APP_JS).toContain('repetirToque()');
    expect(APP_JS).toContain("sessionStorage.getItem(K_YO_SES)");
    expect(APP_CSS).not.toMatch(/\.sim-previa, \.lg-previa \{ pointer-events: none/);
  });

  it('al contestar solo se repintan opciones, tutor, botón y huellas', () => {
    expect(APP_JS).toContain('id="q-cuerpo"');
    expect(APP_JS).toContain('PARCIAL = true; pregunta(); PARCIAL = false;');
    expect(APP_JS).toMatch(/hv\.outerHTML = huellasAvance\(s, s\.idx\)/);
  });

  it('el inicio trae la tarjeta «Liga de la semana» con lugar apartado y la Liga se pinta con los datos de la visita', async () => {
    expect(APP_JS).toContain('Liga de la semana');
    expect(APP_JS).toContain('id="liga-caja"');
    expect(APP_CSS).toContain('.sim-liga-espera');
    const js = await archivoLiga('js').text();
    expect(js).toContain("lg_datos_");
    expect(js).toContain('conPrevios(pintaCom)');
  });

  it('Estudiar, Jugar y Comunidad se precargan al tocar (speculation rules con nonce)', async () => {
    const env = { DB: d1(), SITE_URL: 'https://vorka.mx', DOWNLOAD_TOKEN_SECRET: 's'.repeat(64), PRODUCTOS: { head: async () => ({ size: 1 }) } };
    env.DB.raw.exec('UPDATE products SET activo = 1');
    const o = await crearOrden(env, { items: [{ slug: 'simulador-paa' }], email: 'toque@mail.com', nombre: 'Toño Pérez' });
    await aplicarPago(env, o.id, { resultado: 'aprobado', monto_centavos: o.monto_centavos ?? 24900, moneda: 'MXN', metodo_pago: 'card' });
    const cookie = (await cookieAcceso(env, o.id, Date.now() + 30 * 864e5, 'simulador-paa')).split(';')[0];
    for (const ruta of ['/simulador-paa/', '/simulador-paa/liga/', '/simulador-paa/liga/comunidad/']) {
      const r = await worker.fetch(new Request(`https://vorka.mx${ruta}`, { headers: { cookie, 'cf-connecting-ip': '10.7.0.1' } }), env);
      const html = await r.text();
      const m = html.match(/<script type="speculationrules" nonce="([^"]+)">([^<]+)<\/script>/);
      expect(m, ruta).toBeTruthy();
      expect(JSON.parse(m[2]).prerender[0]).toMatchObject({ eagerness: 'conservative' });
      expect(r.headers.get('content-security-policy')).toContain(`'nonce-${m[1]}'`);
    }
  });
});
