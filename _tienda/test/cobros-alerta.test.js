// Avisos de cobro a Vorka OS (src/cobros-alerta.js): tarjeta rechazada (una vez por factura y etapa, no por cada reintento),
// último intento, pausa, pagado; transferencias vencidas; red de seguridad del cron y tarjetas por vencer. Stripe simulado.
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { d1 } from './d1.js';
import worker, { Admin } from '../src/index.js';
import { enc, hex } from '../src/util.js';
import { revisarCobros, revisarTarjetas, tarjetaVence, mensajeWhatsApp, HORA_TARJETA_UTC, HORA_RECORDAR_UTC, MAX_RECORDATORIOS, correoCliente } from '../src/cobros-alerta.js';

const SECRETO = 'whsec_prueba';
const SITIO = 'https://vorka.mx';
const DIA = 864e5;
let env, avisos, correos, stripe, A, osCaido, correoCaido;

const sub = (o = {}) => ({ id: 'sub_p1', status: 'past_due', customer: 'cus_1', cancel_at_period_end: false,
  metadata: { app: 'portales', email: 'cliente@inmo.mx', product_id: 'prod_portales_basico_mensual' },
  items: { data: [{ id: 'si_1', quantity: 1, current_period_end: Math.floor(Date.now() / 1000) + 25 * 86400, price: { unit_amount: 39900, recurring: { interval: 'month' }, product: { metadata: { product_id: 'prod_portales_basico_mensual' } } } }] }, ...o });
const factura = (o = {}) => ({ id: 'in_1', status: 'open', amount_due: 39900, attempt_count: 1, next_payment_attempt: Math.floor(Date.now() / 1000) + 2 * 86400,
  hosted_invoice_url: 'https://invoice.stripe.com/i/acct_x/test_1', customer_name: 'Ana Pérez', period_end: Math.floor(Date.now() / 1000),
  parent: { subscription_details: { subscription: 'sub_p1' } }, payments: { data: [] }, ...o });

beforeEach(() => {
  avisos = []; correos = []; osCaido = false; correoCaido = false;
  env = { DB: d1(), SITE_URL: SITIO, STRIPE_SECRET_KEY: 'sk_test_x', STRIPE_WEBHOOK_SECRET: SECRETO, DOWNLOAD_TOKEN_SECRET: 'x'.repeat(64),
    CORREO: { async enviar(c) { if (correoCaido) throw new Error('resend caído'); correos.push(c); return { id: 'em' }; }, async avisarCobro(a) { if (osCaido) throw new Error('os caído'); avisos.push(a); return { ok: true }; } } };
  stripe = { sub: sub(), facturas: { in_1: factura() } };
  vi.stubGlobal('fetch', vi.fn(async url => {
    const ok = b => new Response(JSON.stringify(b));
    if (url.includes('/v1/subscriptions/')) return ok(stripe.sub);
    if (url.includes('/v1/invoices/')) return ok(stripe.facturas[url.split('/v1/invoices/')[1].split('?')[0]]);
    return new Response('{}', { status: 404 });
  }));
  A = new Admin({}, env);
});
afterEach(() => vi.unstubAllGlobals());

async function evento(tipo, objeto) {
  const cuerpo = JSON.stringify({ id: `evt_${Math.random().toString(36).slice(2)}`, type: tipo, data: { object: { id: objeto } } });
  const t = Math.floor(Date.now() / 1000);
  const llave = await crypto.subtle.importKey('raw', enc.encode(SECRETO), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const firma = `t=${t},v1=${hex(await crypto.subtle.sign('HMAC', llave, enc.encode(`${t}.${cuerpo}`)))}`;
  const r = await worker.fetch(new Request(`${SITIO}/api/webhooks/stripe`, { method: 'POST', headers: { 'stripe-signature': firma }, body: cuerpo }), env);
  expect(r.status).toBe(200);
}
const fila = (sql, ...a) => env.DB.raw.prepare(sql).get(...a);

describe('tarjeta rechazada', () => {
  it('avisa en el primer fallo con liga de pago y mensaje de WhatsApp, y no en cada reintento', async () => {
    await evento('invoice.payment_failed', 'in_1');
    expect(avisos).toHaveLength(1);
    expect(avisos[0]).toMatchObject({ id: 'in_1', tipo: 'tarjeta_rechazada', urgente: true });
    expect(avisos[0].titulo).toBe('No se pudo cobrar a Ana Pérez');
    expect(avisos[0].cuerpo).toContain('$399');
    expect(avisos[0].cuerpo).toContain('intento 1');
    const [x] = await A.cobrosPorAtender();
    expect(x).toMatchObject({ email: 'cliente@inmo.mx', app: 'portales', liga_pago: 'https://invoice.stripe.com/i/acct_x/test_1', intento: 1 });
    expect(x.producto).toBe('Portal inmobiliario · Básico');
    expect(x.mensaje).toContain('Hola, Ana.');
    expect(x.mensaje).toContain('https://invoice.stripe.com/i/acct_x/test_1');
    expect(x.mensaje).not.toMatch(/agencia|llam/i);
    // 2.º intento (con más reintentos por delante): sin aviso nuevo, pero el renglón se pone al día
    stripe.facturas.in_1 = factura({ attempt_count: 2 });
    await evento('invoice.payment_failed', 'in_1');
    expect(avisos).toHaveLength(1);
    expect((await A.cobrosPorAtender())[0].intento).toBe(2);
  });

  it('avisa otra vez en el último intento y cuando la suscripción se pausa; al pagar, avisa y se cierra', async () => {
    await evento('invoice.payment_failed', 'in_1');
    stripe.facturas.in_1 = factura({ attempt_count: 4, next_payment_attempt: null });
    await evento('invoice.payment_failed', 'in_1');
    expect(avisos.map(a => a.titulo)).toEqual(['No se pudo cobrar a Ana Pérez', 'Último intento fallido: Ana Pérez']);
    stripe.sub = sub({ status: 'unpaid' });
    await evento('customer.subscription.updated', 'sub_p1');
    expect(avisos[2].titulo).toBe('Se pausó la suscripción de Ana Pérez');
    await evento('customer.subscription.updated', 'sub_p1');
    expect(avisos).toHaveLength(3);
    stripe.sub = sub({ status: 'active' });
    stripe.facturas.in_1 = factura({ status: 'paid', amount_paid: 39900 });
    await evento('invoice.paid', 'in_1');
    expect(avisos[3]).toMatchObject({ tipo: 'pagado', urgente: false, titulo: 'Ana Pérez ya pagó' });
    expect(await A.cobrosPorAtender()).toEqual([]);
  });

  it('una cancelación normal (no por falta de pago) no avisa', async () => {
    await evento('invoice.payment_failed', 'in_1');
    stripe.sub = sub({ status: 'canceled', cancellation_details: { reason: 'cancellation_requested' } });
    await evento('customer.subscription.deleted', 'sub_p1');
    expect(avisos).toHaveLength(1);
  });

  it('las suscripciones de creadores no le avisan a Vorka (tienen sus propios avisos)', async () => {
    env.DB.raw.exec(`INSERT INTO creadores (id, nombre, email, estado, comision_pct) VALUES ('cre_a', 'Ana Dev', 'ana@dev.mx', 'aprobado', 20);
      UPDATE products SET creador_id = 'cre_a' WHERE id = 'prod_portales_basico_mensual';`);
    await evento('invoice.payment_failed', 'in_1').catch(() => {});
    expect(avisos).toHaveLength(0);
  });

  it('si Vorka OS no contesta, el webhook sigue bien y el cron lo reintenta', async () => {
    osCaido = true;
    await evento('invoice.payment_failed', 'in_1');
    expect(avisos).toHaveLength(0);
    expect(fila('SELECT avisado FROM cobros_alerta WHERE id = ?', 'in_1').avisado).toBe('');
    osCaido = false;
    const r = await revisarCobros(env, Date.UTC(2026, 11, 9, 3));
    expect(r.reintentos).toBe(1);
    expect(avisos).toHaveLength(1);
    expect((await revisarCobros(env, Date.UTC(2026, 11, 9, 4))).reintentos).toBe(0);
  });

  it('red de seguridad: una suscripción atrasada sin aviso (webhook perdido) se avisa en el cron', async () => {
    env.DB.raw.prepare(`INSERT INTO suscripciones (id, email, app, product_id, estado, intervalo, periodo_fin, monto_centavos) VALUES ('sub_p1', 'cliente@inmo.mx', 'portales', 'prod_portales_basico_mensual', 'past_due', 'month', ?, 39900)`)
      .run(new Date(Date.now() + 20 * DIA).toISOString());
    stripe.sub = sub({ latest_invoice: factura({ attempt_count: 3 }) });
    const r = await revisarCobros(env, Date.UTC(2026, 11, 9, 3));
    expect(r.red).toBe(1);
    expect(avisos[0].titulo).toBe('No se pudo cobrar a Ana Pérez');
    expect((await revisarCobros(env, Date.UTC(2026, 11, 9, 4))).red).toBe(0);
  });

  it('«Quitar» desde Te toca la cierra y ya no se avisa', async () => {
    await evento('invoice.payment_failed', 'in_1');
    expect((await A.cerrarCobroAlerta('in_1')).ok).toBe(true);
    stripe.facturas.in_1 = factura({ attempt_count: 4, next_payment_attempt: null });
    await evento('invoice.payment_failed', 'in_1');
    expect(avisos).toHaveLength(1);
    expect(await A.cobrosPorAtender()).toEqual([]);
  });
});

describe('correo al cliente', () => {
  it('le llega la liga segura para pagar con otra tarjeta: una vez por etapa, no en cada reintento', async () => {
    await evento('invoice.payment_failed', 'in_1');
    expect(correos).toHaveLength(1);
    expect(correos[0]).toMatchObject({ para: 'cliente@inmo.mx', idempotencia: 'cobro-cliente-in_1-primero' });
    expect(correos[0].asunto).toBe('No pudimos cobrar tu Portal inmobiliario: págalo aquí en un minuto');
    expect(correos[0].html).toContain('https://invoice.stripe.com/i/acct_x/test_1');
    expect(correos[0].html).toContain('Pagar $399');
    expect(correos[0].html).toContain('inmuebles.vorka.mx/panel#/ajustes');
    expect(correos[0].html + correos[0].texto).not.toMatch(/agencia|llam/i);
    stripe.facturas.in_1 = factura({ attempt_count: 2 });
    await evento('invoice.payment_failed', 'in_1');
    expect(correos).toHaveLength(1);
    stripe.facturas.in_1 = factura({ attempt_count: 4, next_payment_attempt: null });
    await evento('invoice.payment_failed', 'in_1');
    expect(correos[1].html).toContain('último intento');
    stripe.sub = sub({ status: 'unpaid' });
    await evento('customer.subscription.updated', 'sub_p1');
    expect(correos[2].asunto).toContain('está en pausa');
    expect(correos).toHaveLength(3);
  });

  it('si el correo falla, el cron lo vuelve a mandar', async () => {
    correoCaido = true;
    await evento('invoice.payment_failed', 'in_1');
    expect(correos).toHaveLength(0);
    expect(avisos).toHaveLength(1);
    correoCaido = false;
    await revisarCobros(env, Date.UTC(2026, 11, 9, 3));
    expect(correos).toHaveLength(1);
    await revisarCobros(env, Date.UTC(2026, 11, 9, 4));
    expect(correos).toHaveLength(1);
  });

  it('dice lo que se pierde: en Vuelve, los clientes registrados', () => {
    const c = correoCliente({ tipo: 'tarjeta_rechazada', app: 'vuelve', producto: 'Vuelve · plan mensual', monto_centavos: 39900, etapas: 'primero', liga_pago: 'https://invoice.stripe.com/x' });
    expect(c.html).toContain('se borran todos tus clientes registrados');
    expect(c.texto).toContain('90 días en pausa');
  });

  // La tarjeta se rechaza a las 14:30 del centro de México (después del mediodía): antes, el primer recordatorio se iba
  // al tercer día y esta prueba fallaba o pasaba según la hora en que se corría. Ahora la hora es fija.
  it('recuerda cada 2 días a media mañana mientras no paga, hasta el tope, y deja de hacerlo al pagar', async () => {
    const t0 = Date.UTC(2026, 11, 9, 20, 30);
    vi.useFakeTimers({ toFake: ['Date'] }); vi.setSystemTime(t0);
    await evento('invoice.payment_failed', 'in_1');
    vi.useRealTimers();
    expect(correos).toHaveLength(1);
    const dia = (d, h = HORA_RECORDAR_UTC) => Date.UTC(2026, 11, 9 + d, h, 17);
    await revisarCobros(env, dia(1));
    expect(correos).toHaveLength(1);                          // al día siguiente todavía no
    await revisarCobros(env, dia(2, HORA_RECORDAR_UTC + 1));
    expect(correos).toHaveLength(1);                          // fuera de la hora, no
    await revisarCobros(env, dia(2));
    expect(correos).toHaveLength(2);
    expect(correos[1].asunto).toBe('Recordatorio: tu pago de Portal inmobiliario ($399) sigue pendiente');
    expect(correos[1].idempotencia).toBe('cobro-cliente-in_1-rec1');
    await revisarCobros(env, dia(3));
    expect(correos).toHaveLength(2);
    for (let d = 4; d <= 30; d += 2) await revisarCobros(env, dia(d));
    expect(correos).toHaveLength(1 + MAX_RECORDATORIOS);
    // pagado: ya no
    env.DB.raw.prepare("UPDATE cobros_alerta SET estado = 'resuelta', cliente_recordatorios = 0").run();
    await revisarCobros(env, dia(40));
    expect(correos).toHaveLength(1 + MAX_RECORDATORIOS);
  });

  it('si la tarjeta se rechaza de madrugada, el primer recordatorio sale dos días de calendario después', async () => {
    vi.useFakeTimers({ toFake: ['Date'] }); vi.setSystemTime(Date.UTC(2026, 11, 9, 7));   // 1:00 del 9-dic en el centro
    await evento('invoice.payment_failed', 'in_1');
    vi.useRealTimers();
    await revisarCobros(env, Date.UTC(2026, 11, 10, HORA_RECORDAR_UTC, 17));
    expect(correos).toHaveLength(1);
    await revisarCobros(env, Date.UTC(2026, 11, 11, HORA_RECORDAR_UTC, 17));
    expect(correos).toHaveLength(2);
  });

  it('la app sabe que hay un cobro pendiente y con qué liga pagarlo', async () => {
    env.DB.raw.prepare(`INSERT INTO suscripciones (id, email, app, product_id, estado, intervalo, periodo_fin, monto_centavos) VALUES ('sub_p1', 'cliente@inmo.mx', 'portales', 'prod_portales_basico_mensual', 'past_due', 'month', ?, 39900)`)
      .run(new Date(Date.now() + 20 * DIA).toISOString());
    await evento('invoice.payment_failed', 'in_1');
    expect(await A.cobroPendienteApp('Cliente@inmo.mx', 'portales')).toMatchObject({ monto_centavos: 39900, liga: 'https://invoice.stripe.com/i/acct_x/test_1', ultimo: false });
    expect(await A.cobroPendienteApp('otro@inmo.mx', 'portales')).toBeNull();
  });
});

describe('transferencias vencidas', () => {
  it('avisa al vencer y al pausarse; se cierra al registrar el pago', async () => {
    const s = await A.crearSuscripcionTransferencia({ email: 'cliente@vuelve.mx', nombre: 'Lupita Ruiz', product_id: 'prod_vuelve_mensual', monto_centavos: 39900 });
    env.DB.raw.prepare('UPDATE suscripciones SET periodo_fin = ? WHERE id = ?').run(new Date(Date.now() - 2 * DIA).toISOString(), s.id);
    const { revisarTransferencias } = await import('../src/transferencias.js');
    await revisarTransferencias(env);
    await revisarCobros(env, Date.UTC(2026, 11, 9, 3));
    expect(avisos).toHaveLength(1);
    expect(avisos[0].titulo).toBe('Venció la transferencia de Lupita Ruiz');
    let [x] = await A.cobrosPorAtender();
    expect(x.tipo).toBe('transferencia_vencida');
    expect(x.mensaje).toContain('Hola, Lupita.');
    expect(x.mensaje).toContain('comprobante');
    // cada hora no repite
    await revisarCobros(env, Date.UTC(2026, 11, 9, 4));
    expect(avisos).toHaveLength(1);
    // pasa la gracia: se pausa → otro aviso
    env.DB.raw.prepare('UPDATE suscripciones SET periodo_fin = ? WHERE id = ?').run(new Date(Date.now() - 20 * DIA).toISOString(), s.id);
    await revisarTransferencias(env);
    await revisarCobros(env, Date.UTC(2026, 11, 9, 5));
    expect(avisos).toHaveLength(2);
    expect(avisos[1].titulo).toMatch(/^Se pausó Vuelve de Lupita Ruiz/);
    await A.pagoSuscripcion(s.id, { clave: 'pago-1' });
    await revisarCobros(env, Date.UTC(2026, 11, 9, 6));
    expect(await A.cobrosPorAtender()).toEqual([]);
  });
});

describe('tarjeta por vencer', () => {
  it('sabe cuándo una tarjeta ya no sirve el día del cobro', () => {
    expect(tarjetaVence({ card: { brand: 'visa', last4: '4242', exp_month: 12, exp_year: 2026 } }, '2026-12-31T10:00:00Z')).toBeNull();
    expect(tarjetaVence({ card: { brand: 'visa', last4: '4242', exp_month: 12, exp_year: 2026 } }, '2027-01-01T10:00:00Z')).toBe('Visa •••• 4242, vence 12/2026');
    expect(tarjetaVence(null, '2027-01-01T10:00:00Z')).toBe('sin tarjeta guardada');
  });

  it('avisa una vez, 3 días antes, a la hora del día', async () => {
    env.DB.raw.prepare(`INSERT INTO suscripciones (id, email, app, product_id, estado, intervalo, periodo_fin, monto_centavos) VALUES ('sub_v1', 'cliente@vuelve.mx', 'vuelve', 'prod_vuelve_mensual', 'active', 'month', ?, 39900)`)
      .run(new Date(Date.now() + 2 * DIA).toISOString());
    const vencida = new Date(Date.now() - 40 * DIA);
    stripe.sub = { id: 'sub_v1', customer: { name: 'Beto Gómez', invoice_settings: { default_payment_method: null } },
      default_payment_method: { card: { brand: 'mastercard', last4: '4444', exp_month: vencida.getUTCMonth() + 1, exp_year: vencida.getUTCFullYear() } } };
    // fuera de la hora del día: no revisa
    const hora = h => { const d = new Date(); d.setUTCHours(h, 17, 0, 0); return d.getTime(); };
    expect((await revisarCobros(env, hora(HORA_TARJETA_UTC + 1))).tarjetas).toBe(0);
    expect((await revisarCobros(env, hora(HORA_TARJETA_UTC))).tarjetas).toBe(1);
    expect(avisos[0]).toMatchObject({ tipo: 'tarjeta_por_vencer', urgente: false, titulo: 'La tarjeta de Beto Gómez vence antes de su cobro' });
    expect(avisos[0].cuerpo).toContain('Mastercard •••• 4444');
    expect(await revisarTarjetas(env, hora(HORA_TARJETA_UTC))).toBe(0);
    expect((await A.cobrosPorAtender())[0].mensaje).toContain('vence antes de tu próximo cobro');
    expect(correos).toHaveLength(1);
    expect(correos[0]).toMatchObject({ para: 'cliente@vuelve.mx' });
    expect(correos[0].html).toContain('os.vorka.mx/vuelve/#/cuenta');
    expect(correos[0].html).toContain('Mastercard •••• 4444');
  });
});

describe('mensaje de WhatsApp', () => {
  it('sin nombre ni liga sigue siendo amable', () => {
    const m = mensajeWhatsApp({ tipo: 'tarjeta_rechazada', producto: 'Vuelve · plan mensual', monto_centavos: 39900, etapas: 'primero' });
    expect(m).toMatch(/^Hola\. ¿Cómo estás\?/);
    expect(m).toContain('dime y te mando la liga');
  });
});
