// Entrar al simulador (dic 2026): el botón «Entrar» de cada simulador lleva a SU entrada con código (/<simulador>/entrar/),
// no a «Recupera tus archivos», que reenviaba TODAS las compras del correo (Cuentas, Clara…). Solo llega el correo del
// código de ese simulador; si el correo tiene otro simulador, un aviso con dónde entrar; si no tiene nada, ningún correo.
import { describe, it, expect, beforeEach } from 'vitest';
import { d1 } from './d1.js';
import worker from '../src/index.js';
import { crearOrden, aplicarPago } from '../src/modelo.js';
import { simuladores } from '../src/simulador/index.js';
import { entregar } from '../src/entrega.js';

let env, correos;
const IPHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1';
const pedir = (ruta, { form } = {}) => worker.fetch(new Request(`https://vorka.mx${ruta}`, {
  method: form ? 'POST' : 'GET', redirect: 'manual',
  headers: { 'user-agent': IPHONE, 'cf-connecting-ip': '10.9.0.1', ...(form ? { 'content-type': 'application/x-www-form-urlencoded' } : {}) },
  body: form ? new URLSearchParams(form).toString() : undefined,
}), env);
async function comprar(slug, email) {
  const o = await crearOrden(env, { items: [{ slug }], email, nombre: 'Ana López' });
  await aplicarPago(env, o.id, { resultado: 'aprobado', monto_centavos: o.monto_centavos, moneda: 'MXN', metodo_pago: 'card' });
  return o.id;
}
const deCompra = () => correos.splice(0);   // los correos de la compra no cuentan

beforeEach(() => {
  correos = [];
  env = { DB: d1(), SITE_URL: 'https://vorka.mx', DOWNLOAD_TOKEN_SECRET: 's'.repeat(64), PRODUCTOS: { head: async () => ({ size: 1 }) },
    CORREO: { enviar: async m => { correos.push(m); return { ok: true }; } } };
  env.DB.raw.exec('UPDATE products SET activo = 1');
});

describe('entrar al simulador', () => {
  it('el botón «Entrar» de cada simulador va a su propia entrada, no a «Recupera tus archivos»', async () => {
    for (const s of simuladores()) {
      const html = await (await pedir(`${s.RUTA}/`)).text();
      expect(html, s.APP).toContain(`href="${s.RUTA}/entrar/" aria-label="Entrar a`);
      expect(html, s.APP).not.toContain('descargas/reenviar');
    }
    // La liga vieja ya no reenvía las compras: lleva a la entrada del PAA
    const r = await pedir('/descargas/reenviar?para=simulador');
    expect(r.status).toBe(301);
    expect(r.headers.get('location')).toBe('/simulador-paa/entrar/');
  });

  it('con PAA, Cuentas y Clara en el mismo correo solo llega el código del PAA', async () => {
    const yo = 'ana@gmail.com';
    await comprar('simulador-paa-paquete', yo); await comprar('cuentas-anual', yo); await comprar('clara-anual', yo);
    deCompra();
    const html = await (await pedir('/simulador-paa/entrar/', { form: { accion: 'enviar', email: yo } })).text();
    expect(correos).toHaveLength(1);
    expect(correos[0].para).toBe(yo);
    expect(correos[0].asunto).toMatch(/^\d{6} es tu código para entrar al Simulador PAA$/);
    expect(correos[0].html).not.toMatch(/Cuentas|Clara/);
    // La pantalla del código: 6 cajas, autollenado del celular y botón para abrir Gmail
    expect(html).toContain('Revisa tu correo');
    expect(html).toContain('class="en-cod"');
    expect(html).toContain('autocomplete="one-time-code"');
    expect(html).toContain('>Abrir Gmail</a>');
    expect(html).toContain('data-espera="45"');
    expect(html).not.toContain('tel:');
    // Y con ese código entra
    const cod = correos[0].asunto.slice(0, 6);
    const ok = await pedir('/simulador-paa/entrar/', { form: { accion: 'codigo', email: yo, codigo: cod } });
    expect(ok.status).toBe(303);
    expect(ok.headers.get('location')).toBe('/simulador-paa/');
  });

  it('si el correo tiene otro simulador, le avisa dónde entrar; si no tiene ninguno, no manda nada; la página no lo revela', async () => {
    await comprar('simulador-unam-paquete', 'beto@mail.com'); await comprar('cuentas-anual', 'caro@mail.com');
    deCompra();
    const conOtro = await (await pedir('/simulador-paa/entrar/', { form: { accion: 'enviar', email: 'beto@mail.com' } })).text();
    expect(correos).toHaveLength(1);
    expect(correos[0].asunto).toBe('Tu correo tiene el Simulador UNAM, no el Simulador PAA');
    expect(correos[0].html).toContain('https://vorka.mx/simulador-unam/entrar/');
    expect(correos[0].html).not.toContain('es tu código');
    deCompra();
    const sinNada = await (await pedir('/simulador-paa/entrar/', { form: { accion: 'enviar', email: 'caro@mail.com' } })).text();
    expect(correos).toHaveLength(0);
    const limpio = h => h.replace(/[a-z]{1,2}\*{3}@[a-z.]+/g, '').replace(/nonce-[^'"]+|nonce="[^"]+"/g, '');
    expect(limpio(conOtro.replaceAll('beto@mail.com', 'X'))).toBe(limpio(sinNada.replaceAll('caro@mail.com', 'X')));
  });

  it('la pantalla del correo es la nueva: ícono del simulador, campo con su etiqueta y ayuda por WhatsApp', async () => {
    const html = await (await pedir('/simulador-unam/entrar/')).text();
    expect(html).toContain('Entra a tu Simulador UNAM');
    expect(html).toContain('<label class="en-lbl" for="email">Correo de tu compra</label>');
    expect(html).toContain('/assets/tienda/simulador-app/unam-icono-192.png');
    expect(html).toContain('https://wa.me/');
    expect(html).toContain('Enviarme mi código');
  });

  it('el correo de compra del simulador dice cómo volver a entrar con código, no con «Recupera tus archivos»', async () => {
    const id = await comprar('simulador-paa-paquete', 'dani@mail.com');
    await entregar(env, id);
    const c = correos.find(m => m.para === 'dani@mail.com');
    expect(c.html).toContain('https://vorka.mx/simulador-paa/entrar/');
    expect(c.html).not.toContain('descargas/reenviar');
  });
});
