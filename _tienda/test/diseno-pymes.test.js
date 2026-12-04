// Diseño para PyMEs en la tienda: /tienda/diseno-para-pymes/, se anuncia a $1,000 a la quincena + IVA (transferencia) y con tarjeta
// es una suscripción de $2,446 al mes que ya trae la comisión de Stripe; correo y gracias llevan a WhatsApp (migración 0105).
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { d1 } from './d1.js';
import worker, { Admin } from '../src/index.js';
import { enc, hex } from '../src/util.js';

const SECRETO = 'whsec_prueba';
let env, llamadas, stripe, correos;

async function firmar(cuerpo, t = Math.floor(Date.now() / 1000)) {
  const llave = await crypto.subtle.importKey('raw', enc.encode(SECRETO), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return `t=${t},v1=${hex(await crypto.subtle.sign('HMAC', llave, enc.encode(`${t}.${cuerpo}`)))}`;
}
async function evento(tipo, objeto) {
  // Cuerpo "mentiroso" a propósito: el webhook debe consultar a Stripe, no creerle al cuerpo
  const cuerpo = JSON.stringify({ id: `evt_${Math.random().toString(36).slice(2)}`, type: tipo, data: { object: { id: objeto, status: 'active', payment_status: 'paid' } } });
  return worker.fetch(new Request('https://vorka.mx/api/webhooks/stripe', { method: 'POST', headers: { 'stripe-signature': await firmar(cuerpo) }, body: cuerpo }), env);
}
const pedir = (ruta, { metodo = 'GET', body, ip = '1.1.1.1' } = {}) => worker.fetch(new Request(`https://vorka.mx${ruta}`, {
  method: metodo, headers: { 'cf-connecting-ip': ip, ...(body ? { 'content-type': 'application/json' } : {}) }, body: body ? JSON.stringify(body) : undefined, redirect: 'manual',
}), env);
const comprar = (extra = {}) => pedir('/api/checkout', { metodo: 'POST', body: { nombre: 'Laura Pérez', email: 'laura@correo.mx', terminos: true, slug: 'diseno-pymes-mensual', ...extra } });
const llamada = ruta => llamadas.filter(l => l.url.startsWith(`https://api.stripe.com/v1${ruta}`));
const fila = sql => env.DB.raw.prepare(sql).get();

const sub = (o = {}) => ({
  id: 'sub_c1', status: 'active', customer: 'cus_1', cancel_at_period_end: false, metadata: { order_id: stripe.orden, app: 'diseno-pymes', email: 'laura@correo.mx', product_id: 'prod_diseno_pymes_mensual' },
  items: { data: [{ id: 'si_plan', quantity: 1, current_period_end: 1893456000, price: { unit_amount: 244600, recurring: { interval: 'month' }, product: { metadata: { product_id: 'prod_diseno_pymes_mensual' } } } }] }, ...o,
});

beforeEach(() => {
  env = { DB: d1(), SITE_URL: 'https://vorka.mx', STRIPE_SECRET_KEY: 'sk_test_x', STRIPE_WEBHOOK_SECRET: SECRETO, DOWNLOAD_TOKEN_SECRET: 'x'.repeat(64),
    CORREO: { async enviar(c) { correos.push(c); return { id: 'em' }; } } };
  env.DB.raw.exec('UPDATE products SET activo = 1');
  llamadas = []; correos = []; stripe = { orden: null, sub: null, factura: null };
  vi.stubGlobal('fetch', vi.fn(async (url, init = {}) => {
    llamadas.push({ url, init, params: new URLSearchParams(init.body) });
    const ok = b => new Response(JSON.stringify(b));
    if (url.endsWith('/customers')) return ok({ id: 'cus_1' });
    if (url.endsWith('/checkout/sessions')) { const id = `cs_${llamada('/checkout/sessions').length}`; return ok({ id, url: `https://checkout.stripe.com/c/pay/${id}` }); }
    if (url.includes('/checkout/sessions/')) return ok({ id: 'cs_1', mode: 'subscription', metadata: { order_id: stripe.orden }, client_reference_id: stripe.orden,
      amount_total: 244600, currency: 'mxn', status: 'complete', payment_status: 'paid', payment_intent: null, subscription: 'sub_c1' });
    if (url.includes('/subscriptions/')) return ok(stripe.sub);
    if (url.includes('/invoices/')) return ok(stripe.factura);
    if (url.endsWith('/billing_portal/sessions')) return ok({ url: 'https://billing.stripe.com/p/session/x' });
    if (url.endsWith('/products')) return ok({ id: 'prod_stripe_suc' });
    if (url.includes('/subscription_items')) return ok({ id: 'si_nuevo' });
    if (url.includes('/balance_transactions')) return ok({ id: 'cbtxn_1' });
    return new Response('{}', { status: 404 });
  }));
});
afterEach(() => vi.unstubAllGlobals());



describe('Diseño para PyMEs', () => {
  it('la página muestra los 3 planes a la quincena con Crece destacado; ?pagar=1 cobra con tarjeta; catálogo y sitemap', async () => {
    const sin = await (await pedir('/tienda/diseno-para-pymes/')).text();
    expect(sin).toContain('Escríbenos por WhatsApp');
    for (const x of ['Esencial', 'Crece', 'Imparable', '$1,000', '$2,000', '$4,000', 'Recomendado', 'Todo incluido', 'Por $1,000 más que Esencial', 'planes personalizados', 'hasta 3 negocios o proyectos', 'Por $2,000 más que Crece', '16 diseños', 'hasta 4 videos', '$2,446', '$4,888', '$9,771']) expect(sin).toContain(x);
    expect(sin).not.toContain('id="form-diseno-pymes"');
    expect(sin).not.toMatch(/tel:|Llamar|agencia/i);
    expect(sin).not.toMatch(/<h3>Total<\/h3>/);
    const h = await (await pedir('/tienda/diseno-para-pymes/?pagar=1&plan=total')).text();   // liga vieja → Imparable
    expect(h).toContain('id="form-diseno-pymes"');
    expect(h).toMatch(/value="diseno-total-mensual" checked/);
    expect(h).toMatch(/comisión del pago con tarjeta/);
    expect(h).toMatch(/no se acumulan/);
    expect((await pedir('/tienda/diseno-para-pymes')).status).toBe(301);
    const cat = await (await pedir('/tienda/')).text();
    expect(cat).toContain('/tienda/diseno-para-pymes/');
    expect(cat).toContain('Desde $1,000 a la quincena + IVA');
    expect(cat).not.toContain('Diseño para PyMEs · Crece');
    expect(await (await pedir('/tienda/sitemap.xml')).text()).toContain('/tienda/diseno-para-pymes/');
  });
  it('abre Stripe en suscripción mensual con el precio de cada plan, sin pago único', async () => {
    for (const [slug, monto] of [['diseno-pymes-mensual', '244600'], ['diseno-crece-mensual', '488800'], ['diseno-total-mensual', '977100']]) {
      const r = await comprar({ slug, email: `x${Math.random()}@correo.mx` });
      expect(r.status, await r.clone().text()).toBe(200);
      const p = llamada('/checkout/sessions').at(-1).params;
      expect(p.get('mode')).toBe('subscription');
      expect(p.get('line_items[0][price_data][unit_amount]')).toBe(monto);
      expect(p.get('line_items[0][price_data][recurring][interval]')).toBe('month');
      expect(p.get('line_items[1][price_data][unit_amount]')).toBeNull();
      expect(p.get('subscription_data[metadata][app]')).toBe('diseno-pymes');
    }
  });
  it('con tarjeta, la comisión de Stripe deja íntegro lo de transferencia con IVA (y un peso menos ya no alcanza)', () => {
    const neto = G => G - (G * 0.043 + 3) * 1.16;
    for (const [G, q] of [[2446, 1000], [4888, 2000], [9771, 4000]]) {
      expect(neto(G)).toBeGreaterThanOrEqual(q * 2 * 1.16);
      expect(neto(G - 1)).toBeLessThan(q * 2 * 1.16);
    }
  });
  it('al pagar: correo y gracias con WhatsApp para mandar fotos, y la suscripción queda vigente', async () => {
    const { order } = await (await comprar()).json();
    stripe.orden = order; stripe.sub = sub();
    expect((await evento('checkout.session.completed', 'cs_1')).status).toBe(200);
    expect(fila('SELECT estado FROM orders').estado).toBe('paid');
    expect(correos).toHaveLength(1);
    expect(correos[0].asunto).toMatch(/plan de diseño/);
    expect(correos[0].html).toContain('wa.me/528117804869');
    expect(correos[0].texto).toMatch(/diseños listos para publicar/);
    const g = await (await pedir(`/tienda/gracias/?order=${order}`)).text();
    expect(g).toContain('Empecemos tu mes');
    expect(g).toContain('wa.me/528117804869');
    const A = new Admin({}, env);
    expect(await A.suscripcionApp('laura@correo.mx', 'diseno-pymes')).toMatchObject({ estado: 'active', vigente: true, intervalo: 'month' });
  });
});
