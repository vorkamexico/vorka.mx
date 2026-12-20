// Conversión de los simuladores (20-dic-2026):
// 1) El 15 % por terminar la prueba / simulacro gratis se aplica solo (24 h, un uso): los botones llevan ?cupon= y queda
//    guardado como vorka_cupon para el formulario de compra de cualquier página.
// 2) El 1.er recordatorio de compra sin terminar sale a los 45–60 min (cron extra cada 15 min que solo corre eso).
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import vm from 'node:vm';
import { readFileSync } from 'node:fs';
import { d1 } from './d1.js';
import worker, { CRON_HORA } from '../src/index.js';
import { MOTOR } from '../src/demos/simulador.js';
import { crearOrden } from '../src/modelo.js';
import { AUTO, recordatoriosAutomaticos } from '../src/recordatorio.js';

let env, correos, llamadas;
const MIN = 60e3;
const pedir = (ruta, { metodo = 'GET', body } = {}) => worker.fetch(new Request(`https://vorka.mx${ruta}`, {
  method: metodo, headers: { 'cf-connecting-ip': '1.2.3.4', ...(body ? { 'content-type': 'application/json' } : {}) }, body: body ? JSON.stringify(body) : undefined, redirect: 'manual',
}), env);

beforeEach(() => {
  env = { DB: d1(), SITE_URL: 'https://vorka.mx', DOWNLOAD_TOKEN_SECRET: 's'.repeat(64), RESEND_API_KEY: 're_x', STRIPE_SECRET_KEY: 'sk_test_x', PRODUCTOS: { head: async () => ({ size: 1 }) } };
  env.DB.raw.exec('UPDATE products SET activo = 1');
  correos = []; llamadas = [];
  vi.stubGlobal('fetch', vi.fn(async (url, init = {}) => {
    llamadas.push({ url: String(url), params: new URLSearchParams(init.body) });
    if (String(url).includes('api.resend.com')) { correos.push(JSON.parse(init.body)); return new Response('{"id":"em"}'); }
    if (String(url).endsWith('/customers')) return new Response(JSON.stringify({ id: 'cus_1' }));
    return new Response(JSON.stringify({ id: `cs_test_${llamadas.length}`, url: 'https://checkout.stripe.com/c/pay/x' }));
  }));
});
afterEach(() => vi.unstubAllGlobals());

describe('15 % de la prueba gratis aplicado solo', () => {
  it('el código dura 24 h, se aplica en la compra con ?cupon= y sirve una sola vez', async () => {
    const j = await (await pedir('/api/simulador/prueba/codigo', { metodo: 'POST', body: { app: 'simulador-paa' } })).json();
    expect(Math.abs(Date.parse(j.hasta) - Date.now() - 24 * 3600e3)).toBeLessThan(MIN);
    // Lo que ve el formulario de compra al llegar con ?cupon=
    const l = await (await pedir(`/api/puntos/liga?c=${j.codigo}&slug=simulador-paa-paquete`)).json();
    expect(l).toMatchObject({ valido: true, tipo: 'codigo', descuento: { pct: 15 } });
    // El checkout real (Stripe simulado) lleva el 15 %
    const r = await pedir('/api/checkout', { metodo: 'POST', body: { slug: 'simulador-paa-paquete', nombre: 'Ana', email: 'ana@mail.com', terminos: true, codigo: j.codigo } });
    expect(r.status).toBeLessThan(400);
    const o = env.DB.raw.prepare('SELECT * FROM orders ORDER BY created_at DESC').get();
    expect(o).toMatchObject({ descuento_codigo: j.codigo, descuento_pct: 15 });
    // Ya pagado (un uso), deja de servir
    env.DB.raw.prepare('UPDATE codigos_descuento SET usos = 1 WHERE codigo = ?').run(j.codigo);
    expect((await (await pedir(`/api/puntos/liga?c=${j.codigo}&slug=simulador-paa-paquete`)).json()).valido).toBe(false);
  });

  it('el resultado no pide copiar el código: dice «ya está aplicado», lo guarda en vorka_cupon y lo pone en los botones', () => {
    const js = MOTOR.JS;
    expect(js).toContain('ya está aplicado');
    expect(js).toContain("localStorage.setItem('vorka_cupon'");
    expect(js).not.toContain('Usar mi');
    // conCupon: agrega el código a las ligas de compra sin duplicarlo
    const src = js.match(/function conCupon\(h,c\)\{.*?\}/)[0];
    const ctx = {}; vm.runInNewContext(src, ctx);
    expect(ctx.conCupon('/simulador-paa/?plan=paquete#comprar', 'PR-ABC234')).toBe('/simulador-paa/?plan=paquete&cupon=PR-ABC234#comprar');
    expect(ctx.conCupon('/simulador-paa/?plan=paquete&ref=ANA#comprar', 'PR-ABC234')).toBe('/simulador-paa/?plan=paquete&cupon=PR-ABC234&ref=ANA#comprar');
    expect(ctx.conCupon('/x/?plan=paquete&cupon=OTRO#comprar', 'PR-ABC234')).toBe('/x/?plan=paquete&cupon=OTRO#comprar');
  });

  it('la página de compra lo dice claro: «Tu 15 % … ya está aplicado»', async () => {
    const html = await (await pedir('/simulador-paa/?plan=paquete&cupon=PR-ABC234')).text();
    expect(html).toContain('ya está aplicado');
  });
});

describe('1.er recordatorio de compra sin terminar a los 45–60 min', () => {
  const pendiente = async (minutos, email = 'luz@mail.com') => {
    const o = await crearOrden(env, { items: [{ slug: 'de-idea-a-proyecto' }], email, nombre: 'Luz Pérez' });
    env.DB.raw.prepare('UPDATE orders SET created_at = ? WHERE id = ?').run(new Date(Date.now() - minutos * MIN).toISOString(), o.id);
    return o;
  };
  it('no antes de 45 min; sí a los 45', async () => {
    expect(AUTO.primero).toBe(45 * MIN);
    await pendiente(40);
    const corre = t => recordatoriosAutomaticos(env, t, { desde: '2000-01-01T00:00:00.000Z' });
    expect((await corre(Date.now())).enviados).toBe(0);
    expect((await corre(Date.now() + 5 * MIN)).enviados).toBe(1);
    expect(correos).toHaveLength(1);
  });

  it('el cron de cada 15 min solo corre el recordatorio; el de cada hora corre todo', async () => {
    const cfg = readFileSync(new URL('../wrangler.jsonc', import.meta.url), 'utf8');
    const crons = JSON.parse(cfg.match(/"triggers": \{ "crons": (\[[^\]]*\]) \}/)[1]);
    expect(crons).toEqual([CRON_HORA, '2,32,47 * * * *']);
    const tareas = cron => { const p = []; worker.scheduled({ scheduledTime: Date.now(), cron }, env, { waitUntil: x => p.push(x) }); return p; };
    const corto = tareas('2,32,47 * * * *');
    expect(corto).toHaveLength(1);
    await Promise.all(corto);
    const todo = tareas(CRON_HORA);
    expect(todo.length).toBeGreaterThan(5);
    await Promise.allSettled(todo);
  });
});
