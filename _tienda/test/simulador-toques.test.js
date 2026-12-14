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
import { serviceWorker } from '../src/simulador/instalable.js';
import { xpRespuesta, LIGA, JUEGO } from '../src/simulador/liga-reglas.js';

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

  it('el inicio trae la tarjeta «Ranking de la semana» con lugar apartado y la Liga se pinta con los datos de la visita', async () => {
    expect(APP_JS).toContain('Ranking de la semana');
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
      expect(html, ruta).toContain('apretado');   // el botón se hunde al poner el dedo
      expect(r.headers.get('x-sim-app'), ruta).toBe('1');
    }
    expect(APP_CSS).not.toContain('@view-transition { navigation: auto; }');
  });

  it('quien contesta rápido sí gana XP; solo picar sin leer (menos de 1.2 s) no suma', () => {
    expect(LIGA.segundosMin).toBeLessThanOrEqual(1.5);
    expect(xpRespuesta({ correcta: true, dif: 2, segundos: 1.6 }).xp).toBeGreaterThan(0);
    expect(xpRespuesta({ correcta: true, dif: 2, segundos: 0.6 })).toEqual({ xp: 0, motivo: 'rapido' });
    expect(xpRespuesta({ correcta: true, dif: 2, segundos: 1, minSeg: JUEGO.relampago.segundosMin }).xp).toBeGreaterThan(0);
  });

  it('textos: «Volver a Jugar» y «Compartir», sin «mi liga» ni «presumir»', async () => {
    const js = await archivoLiga('js').text();
    expect(js).toContain('Volver a Jugar');
    expect(js).toContain('Compartir mi ronda');
    expect(js).not.toMatch(/'Volver a mi liga'|'Presumir|'Presume tu/);
  });

  it('el service worker abre las 3 pestañas desde su copia, la renueva por detrás y ?fresco= va al servidor', () => {
    const sw = serviceWorker({ ruta: '/simulador-paa', app: 'simulador-paa', titulo: 'Simulador PAA' });
    expect(sw).toContain("PAGINAS = [RUTA + '/', RUTA + '/liga/', RUTA + '/liga/comunidad/']");
    expect(sw).toContain("r.headers.get('x-sim-app') === '1'");
    expect(sw).toContain('if (u.search || !PAGINAS.includes(u.pathname))');
    expect(() => new Function(sw)).not.toThrow();
    expect(APP_JS).toContain("location.replace(location.pathname + '?fresco='");
  });
});
