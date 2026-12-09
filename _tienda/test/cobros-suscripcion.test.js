// Renovaciones de suscripciones en el panel de la tienda: el webhook guarda cada factura pagada que no es la primera, la
// sincronización trae de Stripe las que falten, y el tablero, la ganancia neta y «Últimas compras pagadas» las cuentan.
import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest';
import { d1 } from './d1.js';
import { registrarRenovacion, sincronizarRenovaciones, esRenovacion } from '../src/cobros-suscripcion.js';
import { tablero } from '../src/admin.js';
import { netoDelMes, ultimasPagadas } from '../src/finanzas.js';
import { crearTransferencia, pagoTransferencia } from '../src/transferencias.js';

let env;
const ahora = Date.now();
const segs = ms => Math.floor(ms / 1000);
const factura = (id, o = {}) => ({ id, status: 'paid', amount_paid: 34900, billing_reason: 'subscription_cycle', customer_email: 'Negocio@Mail.com', customer_name: 'Negocio Uno',
  parent: { subscription_details: { subscription: 'sub_1', metadata: { app: 'vuelve' } } }, status_transitions: { paid_at: segs(ahora - 3600e3) },
  payments: { data: [] }, created: segs(ahora - 3600e3), ...o });

beforeEach(() => {
  env = { DB: d1() };
  env.DB.raw.exec("INSERT OR IGNORE INTO suscripciones (id, email, app, product_id, order_id, estado, intervalo, monto_centavos) VALUES ('sub_1', 'negocio@mail.com', 'vuelve', 'prod_vuelve_mensual', NULL, 'active', 'month', 34900)");
});
afterEach(() => vi.unstubAllGlobals());

describe('renovaciones de suscripciones', () => {
  it('solo las facturas pagadas que no son la primera (la primera ya es una orden)', () => {
    expect(esRenovacion(factura('in_a'))).toBe(true);
    expect(esRenovacion(factura('in_b', { billing_reason: 'subscription_create' }))).toBe(false);
    expect(esRenovacion(factura('in_c', { status: 'open' }))).toBe(false);
    expect(esRenovacion(factura('in_d', { amount_paid: 0 }))).toBe(false);
    expect(esRenovacion(factura('in_e', { parent: null, subscription: 'sub_x' }))).toBe(true);   // API anterior
  });

  it('el webhook la guarda una sola vez, con la app y el correo de su suscripción', async () => {
    expect(await registrarRenovacion(env, factura('in_1'), null, { pago_id: 'pi_1', fee: 1530 })).toBe(true);
    expect(await registrarRenovacion(env, factura('in_1'), null, { pago_id: 'pi_1', fee: 1530 })).toBe(false);
    expect(await registrarRenovacion(env, factura('in_0', { billing_reason: 'subscription_create' }))).toBe(false);
    const f = env.DB.raw.prepare('SELECT * FROM cobros_suscripcion').all();
    expect(f).toHaveLength(1);
    expect(f[0]).toMatchObject({ factura_id: 'in_1', suscripcion_id: 'sub_1', app: 'vuelve', product_id: 'prod_vuelve_mensual', email: 'negocio@mail.com', monto_centavos: 34900, stripe_fee_centavos: 1530 });
  });

  it('el tablero, la ganancia neta y las últimas compras cuentan las renovaciones', async () => {
    await registrarRenovacion(env, factura('in_1'), null, { pago_id: 'pi_1', fee: 1530 });
    env.DB.raw.exec(`INSERT INTO sync_marcas (clave, at) VALUES ('renovaciones', '${new Date().toISOString()}')`);   // sin llamar a Stripe
    const t = await tablero(env, {});
    expect(t.actual).toMatchObject({ ventas: 1, monto_centavos: 34900, compras: 0, renovaciones: 1, renovaciones_centavos: 34900 });
    expect(t.dias.reduce((s, d) => s + d.monto_centavos, 0)).toBe(34900);
    expect(t.productos.find(p => p.id === 'prod_vuelve_mensual')).toMatchObject({ ventas: 1, monto_centavos: 34900 });
    expect(t.neto).toMatchObject({ bruto_centavos: 34900, renovaciones: 1, stripe_centavos: 1530, neto_centavos: 34900 - 1530 });
    const u = await ultimasPagadas(env, { n: 5 });
    expect(u[0]).toMatchObject({ renovacion: 1, suscripcion: 1, monto_centavos: 34900, nombre: 'Negocio Uno' });
    expect(u[0].productos).toMatch(/renovación/);
  });

  it('la sincronización trae de Stripe las que faltan (con su comisión) y deja la marca', async () => {
    env.STRIPE_SECRET_KEY = 'sk_test_x';
    const llamadas = [];
    vi.stubGlobal('fetch', async (url) => {
      llamadas.push(String(url));
      if (String(url).includes('/v1/invoices?')) return Response.json({ data: [factura('in_9', { payments: { data: [{ status: 'paid', payment: { payment_intent: 'pi_9' } }] } }), factura('in_8', { billing_reason: 'subscription_create' })], has_more: false });
      if (String(url).includes('/v1/payment_intents/pi_9')) return Response.json({ id: 'pi_9', latest_charge: { id: 'ch_9', balance_transaction: { fee: 1600 } } });
      return Response.json({});
    });
    const r = await sincronizarRenovaciones(env, { ahora });
    expect(r.nuevas).toBe(1);
    expect(env.DB.raw.prepare('SELECT factura_id, stripe_fee_centavos FROM cobros_suscripcion').all()).toEqual([{ factura_id: 'in_9', stripe_fee_centavos: 1600 }]);
    expect(env.DB.raw.prepare("SELECT at FROM sync_marcas WHERE clave = 'renovaciones'").get()?.at).toBeTruthy();
    expect((await sincronizarRenovaciones(env, { ahora })).nuevas).toBe(0);
  });

  it('los pagos de suscripciones por transferencia también cuentan (alta ya pagada y cada pago registrado)', async () => {
    const plan = env.DB.raw.prepare("SELECT id, precio_centavos FROM products WHERE json_extract(contenido, '$.suscripcion') IS NOT NULL AND COALESCE(json_extract(contenido, '$.complemento'), 0) = 0 AND creador_id IS NULL LIMIT 1").get();
    const t = await crearTransferencia(env, { email: 'tienda@mail.com', product_id: plan.id, monto_centavos: 39900, nombre: 'Tienda Uno' });
    await pagoTransferencia(env, t.id, { fecha: new Date(ahora - 600e3).toISOString(), clave: 'pago-1' });
    await pagoTransferencia(env, t.id, { fecha: new Date(ahora - 600e3).toISOString(), clave: 'pago-1' });   // repetido: no cuenta dos veces
    const f = env.DB.raw.prepare("SELECT motivo, monto_centavos, stripe_fee_centavos FROM cobros_suscripcion WHERE suscripcion_id = ?").all(t.id);
    expect(f).toEqual([{ motivo: 'transferencia', monto_centavos: 39900, stripe_fee_centavos: 0 }, { motivo: 'transferencia', monto_centavos: 39900, stripe_fee_centavos: 0 }]);
    const u = await ultimasPagadas(env, { n: 5 });
    expect(u.find(x => x.nombre === 'Tienda Uno').productos).toMatch(/transferencia/);
  });
});
