// Dos campos al comprar: «Código de descuento» y «Código de referido» (14-dic-2026). Quien recomendó guarda su bonificación
// aunque el cliente use un descuento grande de Vorka, y la gana sobre el precio sin ese descuento (decisión del dueño).
// No se acumulan los descuentos (gana el mayor), nadie se refiere a sí mismo y lo gratis no da bonificación.
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { d1 } from './d1.js';
import worker from '../src/index.js';
import { aplicarPago } from '../src/modelo.js';
import { puntosAlPagar, puntosFactura, datosApp } from '../src/puntos.js';
import { resolverDescuento, descuentoProtegido } from '../src/descuentos.js';
import { reporteAfiliados } from '../src/admin.js';

const SITIO = 'https://vorka.mx';
let env, ip = 0, n = 0;
beforeEach(() => {
  vi.stubGlobal('fetch', vi.fn(async url => {
    if (url.endsWith('/customers')) return new Response(JSON.stringify({ id: 'cus_1' }));
    if (url.includes('/coupons')) return new Response(JSON.stringify({ id: `cupon_${++n}` }));
    return new Response(JSON.stringify({ id: `cs_${++n}`, url: 'https://checkout.stripe.com/c/pay/x' }));
  }));
  env = { DB: d1(), SITE_URL: SITIO, STRIPE_SECRET_KEY: 'sk_test_x', DOWNLOAD_TOKEN_SECRET: 's'.repeat(64) };
  env.DB.raw.exec(`UPDATE products SET activo = 1;
    INSERT INTO affiliates (code, nombre, email, comision_pct, tipo) VALUES ('ANA', 'Ana López', 'ana@vorka.mx', 0, 'puntos'), ('BETO', 'Beto Ruiz', 'beto@vorka.mx', 0, 'puntos');
    INSERT INTO codigos_descuento (codigo, pct, nombre) VALUES ('GRANDE40', 40, 'Prueba grande'), ('ENORME60', 60, 'Cortesía');`);
});
afterEach(() => vi.unstubAllGlobals());

const pedir = (ruta, { method = 'GET', body, cookie } = {}) => worker.fetch(new Request(SITIO + ruta, {
  method, redirect: 'manual', headers: { 'content-type': 'application/json', 'cf-connecting-ip': `10.1.0.${++ip}`, ...(cookie ? { cookie } : {}) },
  body: body ? JSON.stringify(body) : undefined }), env);
const comprar = (extra = {}, cookie) => pedir('/api/checkout', { method: 'POST', cookie,
  body: { nombre: 'Laura Pérez', email: `cliente${++n}@cafe.mx`, terminos: true, slug: 'de-idea-a-proyecto', ...extra } });
const ultima = () => env.DB.raw.prepare('SELECT * FROM orders ORDER BY rowid DESC LIMIT 1').get();
const precio = slug => env.DB.raw.prepare('SELECT precio_centavos FROM products WHERE slug = ?').get(slug).precio_centavos;
const ganado = id => env.DB.raw.prepare("SELECT * FROM puntos_movimientos WHERE order_id = ? AND tipo = 'ganado'").get(id);
async function pagar(o) {
  await aplicarPago(env, o.id, { resultado: 'aprobado', monto_centavos: o.monto_centavos, moneda: 'MXN', provider_payment_id: `pi_${o.id}` });
  await puntosAlPagar(env, o.id);
  return ganado(o.id);
}

describe('checkout con dos campos', () => {
  it('descuento grande de Vorka + código de referido: el cliente paga con el 40 % y el embajador gana sobre el precio completo', async () => {
    const r = await (await comprar({ codigo: 'GRANDE40', referido: 'ana' })).json();
    expect(r.referido).toBe(true);
    const o = ultima();
    expect(o).toMatchObject({ descuento_codigo: 'GRANDE40', ref_code: 'ANA' });
    expect(o.monto_centavos).toBe(precio('de-idea-a-proyecto') * 0.6);
    const g = await pagar(o);
    expect(g.email).toBe('ana@vorka.mx');
    expect(g.base_centavos).toBe(precio('de-idea-a-proyecto'));
    expect(r.aviso).toBeNull();   // nada que avisar: los dos códigos se aplicaron
  });

  it('el referido escrito gana sobre la liga de otra persona; sin escribirlo, cuenta la liga (cookie)', async () => {
    await comprar({ codigo: 'GRANDE40', referido: 'BETO' }, 'vorka_ref=ANA');
    expect(ultima().ref_code).toBe('BETO');
    await comprar({ codigo: 'GRANDE40' }, 'vorka_ref=ANA');
    expect(ultima()).toMatchObject({ ref_code: 'ANA', descuento_codigo: 'GRANDE40' });
  });

  it('los descuentos no se suman: con solo el referido el cliente tiene el 5 %; con un código mayor, gana el código', async () => {
    await comprar({ referido: 'ANA' });
    expect(ultima()).toMatchObject({ descuento_codigo: 'REFERIDO', descuento_pct: 5, ref_code: 'ANA' });
    await comprar({ codigo: 'GRANDE40', referido: 'ANA' });
    expect(ultima()).toMatchObject({ descuento_codigo: 'GRANDE40', descuento_pct: 40 });
  });

  it('nadie se refiere a sí mismo: sin 5 %, sin bonificación y con aviso', async () => {
    const r = await (await pedir('/api/checkout', { method: 'POST', body: { nombre: 'Ana', email: 'Ana@Vorka.mx', terminos: true, slug: 'de-idea-a-proyecto', referido: 'ANA' } })).json();
    expect(ultima()).toMatchObject({ ref_code: null, descuento_codigo: null });
    expect(r.avisos.join(' ')).toMatch(/tu propio código de referido/);
    // por la liga tampoco
    await pedir('/api/checkout', { method: 'POST', cookie: 'vorka_ref=ANA', body: { nombre: 'Ana', email: 'ana@vorka.mx', terminos: true, slug: 'de-idea-a-proyecto' } });
    expect(ultima().ref_code).toBeNull();
  });

  it('códigos en el campo equivocado se acomodan solos; uno que no existe avisa y la compra sigue', async () => {
    await comprar({ codigo: 'ANA' });                       // embajador en «descuento» → referido
    expect(ultima()).toMatchObject({ ref_code: 'ANA', descuento_codigo: 'REFERIDO' });
    await comprar({ referido: 'GRANDE40' });                // cupón en «referido» con «descuento» vacío → descuento
    expect(ultima()).toMatchObject({ ref_code: null, descuento_codigo: 'GRANDE40' });
    const r = await (await comprar({ codigo: 'GRANDE40', referido: 'NADIE99' })).json();
    expect(ultima()).toMatchObject({ ref_code: null, descuento_codigo: 'GRANDE40' });
    expect(r.avisos.join(' ')).toMatch(/No encontramos el código de referido NADIE99/);
  });

  it('código de grupo del Reto (lo gratis): no se combina con un referido', async () => {
    env.DB.raw.exec("INSERT INTO codigos_descuento (codigo, pct, activo, max_usos, nombre, sus_apps) VALUES ('GRUPO-ABC123', 20, 1, 30, 'Reto paa', '')");
    const r = await (await comprar({ codigo: 'GRUPO-ABC123', referido: 'ANA' })).json();
    expect(ultima()).toMatchObject({ descuento_codigo: 'GRUPO-ABC123', ref_code: null });
    expect(r.avisos.join(' ')).toMatch(/Reto no se combinan/);
  });
});

describe('base de la bonificación', () => {
  it('descuentos de más del 50 % (cortesías) y lo pagado con puntos no se protegen', async () => {
    await comprar({ codigo: 'ENORME60', referido: 'ANA' });
    const o = ultima();
    expect(descuentoProtegido(o)).toBe(false);
    expect((await pagar(o)).base_centavos).toBe(o.monto_centavos);
  });

  it('cupón de regalo: la bonificación va sobre lo cobrado', async () => {
    env.DB.raw.exec("INSERT INTO cupones_regalo (codigo, lote, tipo, pct, alcance, max_usos, hasta) VALUES ('REGALO-AAAA-BBBB', 'l1', 'pct', 20, 'tienda', 5, '2099-12-31')");
    await comprar({ codigo: 'REGALO-AAAA-BBBB', referido: 'ANA' });
    const o = ultima();
    expect(o).toMatchObject({ descuento_codigo: 'REGALO-AAAA-BBBB', ref_code: 'ANA' });
    expect((await pagar(o)).base_centavos).toBe(o.monto_centavos);
  });

  it('renovación con un descuento de Vorka que sigue: la base es el subtotal de la factura', async () => {
    env.DB.raw.exec("INSERT INTO codigos_descuento (codigo, pct, meses, nombre) VALUES ('MES30', 30, 3, 'Tres meses')");
    // Ana es del equipo (5 % recurrente en cada renovación)
    env.DB.raw.exec("INSERT INTO puntos_cuentas (email, equipo) VALUES ('ana@vorka.mx', 1) ON CONFLICT(email) DO UPDATE SET equipo = 1");
    await comprar({ slug: 'vuelve-mensual', codigo: 'MES30', referido: 'ANA' });
    const o = ultima();
    await pagar(o);
    const f = { id: 'in_2', status: 'paid', billing_reason: 'subscription_cycle', amount_paid: 27930, subtotal: 39900, status_transitions: { paid_at: Date.now() / 1000 } };
    await puntosFactura(env, f, { id: 'sub_1', metadata: { order_id: o.id } });
    const m = env.DB.raw.prepare("SELECT base_centavos FROM puntos_movimientos WHERE clave = 'factura:in_2'").get();
    expect(m.base_centavos).toBe(39900);
  });

  it('reporte de afiliados de comisión en dinero: sobre el precio sin el descuento de Vorka', async () => {
    env.DB.raw.exec("INSERT INTO affiliates (code, nombre, email, comision_pct, tipo) VALUES ('DINERO', 'Socia', 'socia@mail.com', 10, 'dinero')");
    await comprar({ codigo: 'GRANDE40', referido: 'DINERO' });
    const o = ultima();
    await aplicarPago(env, o.id, { resultado: 'aprobado', monto_centavos: o.monto_centavos, moneda: 'MXN' });
    const paid = env.DB.raw.prepare('SELECT paid_at FROM orders WHERE id = ?').get(o.id).paid_at;
    const mes = new Date(Date.parse(paid) - 6 * 3600e3).toISOString().slice(0, 7);
    const r = await reporteAfiliados(env, { mes });
    expect(r.afiliados.find(a => a.code === 'DINERO').comision_centavos).toBe(Math.round(precio('de-idea-a-proyecto') * 0.1));
  });
});

describe('vista previa (/api/puntos/liga) y carrito', () => {
  const liga = (q, cookie) => pedir(`/api/puntos/liga?${q}`, { cookie }).then(r => r.json());
  it('con la liga, el campo de referido sale prellenado con el código público; nunca dice quién es', async () => {
    env.DB.raw.exec("UPDATE affiliates SET publico = 'ANITA' WHERE code = 'ANA'; INSERT INTO affiliate_alias (alias, code) VALUES ('ANITA', 'ANA')");
    const d = await liga('slug=de-idea-a-proyecto', 'vorka_ref=ANA');
    expect(d.referido).toMatchObject({ codigo: 'ANITA', valido: true, de: 'liga' });
    expect(JSON.stringify(d)).not.toMatch(/Ana López|ana@vorka/);
    const x = await liga('c=GRANDE40&r=ANITA&slug=de-idea-a-proyecto');
    expect(x).toMatchObject({ valido: true, tipo: 'codigo', referido: { valido: true, de: 'escrito' } });
    expect(x.texto).toMatch(/GRANDE40: 40 %.*no se acumula/);
    expect((await liga('r=NADIE99&slug=de-idea-a-proyecto')).referido).toMatchObject({ valido: false, aviso: expect.stringMatching(/No encontramos/) });
  });

  it('el carrito acepta ?r= y la liga, y avisa si el código de descuento no existe', async () => {
    const d = await (await pedir('/api/carrito?s=simulador-paa-paquete&c=GRANDE40&r=ANA')).json();
    expect(d.cupon).toMatchObject({ codigo: 'GRANDE40', gana: true });
    expect(d.referido).toMatchObject({ valido: true, de: 'escrito' });
    const l = await (await pedir('/api/carrito?s=simulador-paa-paquete', { cookie: 'vorka_ref=ANA' })).json();
    expect(l.referido).toMatchObject({ codigo: 'ANA', de: 'liga' });
    expect(l.cupon).toMatchObject({ referido: true, gana: true });   // 1 producto: el 5 % por recomendación
    const m = await (await pedir('/api/carrito?s=simulador-paa-paquete&c=ANA')).json();
    expect(m.referido).toMatchObject({ movido: true });
    const page = await (await pedir('/tienda/carrito/')).text();
    expect(page).toContain('Código de referido');
  });
});

describe('cambiar mi código desde la app de Puntos', () => {
  async function entrar(email, nombre) {
    const r = await (await pedir('/api/puntos/entrar', { method: 'POST', body: { email, nombre, terminos: true } })).json();
    const a = await pedir(r.enlace);
    return a.headers.get('set-cookie').split(';')[0];
  }
  it('se cambia una vez cada 30 días; el anterior sigue sirviendo y la app dice cuándo se puede otra vez', async () => {
    const cookie = await entrar('rosa@mail.com', 'Rosa');
    const antes = (await datosApp(env, 'rosa@mail.com')).code;
    let x = await pedir('/api/puntos/mi-codigo', { method: 'POST', cookie, body: { codigo: 'rosa' } });
    expect(x.status).toBe(200);
    expect(await x.json()).toMatchObject({ ok: true, code: 'ROSA' });
    const d = await datosApp(env, 'rosa@mail.com');
    expect(d.code).toBe('ROSA');
    expect(d.codigo_cambio.desde).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    x = await pedir('/api/puntos/mi-codigo', { method: 'POST', cookie, body: { codigo: 'ROSITA' } });
    expect(x.status).toBe(400);
    expect((await x.json()).error).toMatch(/una vez cada 30 días/);
    // el código viejo y el nuevo llevan a la misma persona
    expect((await resolverDescuento(env, { referido: antes, email: 'c@mail.com' })).ref).toBe((await resolverDescuento(env, { referido: 'ROSA', email: 'c@mail.com' })).ref);
    // ocupado o no válido
    const otra = await entrar('luis@mail.com', 'Luis');
    expect((await (await pedir('/api/puntos/mi-codigo', { method: 'POST', cookie: otra, body: { codigo: 'ROSA' } })).json()).error).toMatch(/ya lo tiene alguien/);
    expect((await pedir('/api/puntos/mi-codigo', { method: 'POST', body: { codigo: 'XYZ1' } })).status).toBe(401);
    const app = await (await pedir('/tienda/cuenta/', { cookie })).text();
    expect(app).toContain('Cambiar mi código');
  });
});
