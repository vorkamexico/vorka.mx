// Reto Vorka (src/simulador/reto.js): crear un reto desde el simulacro gratis, jugarlo con las MISMAS preguntas, tabla,
// código de grupo en codigos_descuento y premio por correo a la 3.ª compra pagada con el código.
import { describe, it, expect, beforeEach } from 'vitest';
import vm from 'node:vm';
import { d1 } from './d1.js';
import worker, { Admin } from '../src/index.js';
import { simuladores, simuladorDe } from '../src/simulador/index.js';
import { GRATIS, armarGratis, azarDe } from '../src/simulador/gratis.js';
import { RETO, nombreTabla, premiosRetos, preguntasReto } from '../src/simulador/reto.js';
import { sitemapTienda } from '../src/tienda.js';
import { evaluarCodigo } from '../src/descuentos.js';

let env, ip = 1;
const pedir = (ruta, { metodo = 'GET', body, desde } = {}) => worker.fetch(new Request(`https://vorka.mx${ruta}`, {
  method: metodo, headers: body ? { 'content-type': 'application/json', 'cf-connecting-ip': desde || `10.0.0.${ip}` } : {}, body: body ? JSON.stringify(body) : undefined, redirect: 'manual',
}), env);
const datosDe = html => { const m = html.match(/window\.SD=(\{.*?\});\(\(\)=>/s) || html.match(/window\.SD=(\{.*?\});/s); const ctx = {}; vm.runInNewContext(`SD=${m[1]}`, ctx); return ctx.SD; };
const crear = (extra = {}) => pedir('/api/reto', { metodo: 'POST', body: { app: 'simulador-paa', semilla: 12345, nombre: 'ana laura', aciertos: 7, a2: 1, segundos: 600, ...extra } });

beforeEach(() => {
  ip++;
  env = { DB: d1(), SITE_URL: 'https://vorka.mx', DOWNLOAD_TOKEN_SECRET: 's'.repeat(64), PRODUCTOS: { head: async () => ({ size: 1 }) } };
  env.DB.raw.exec('UPDATE products SET activo = 1');
});

describe('Reto Vorka', () => {
  it('la misma semilla arma las mismas 10 preguntas en los 8 simuladores', () => {
    for (const app of Object.keys(GRATIS)) {
      const sim = simuladorDe(app);
      const a = armarGratis(sim, GRATIS[app], azarDe(987654)), b = preguntasReto(sim, 987654);
      expect(b.r.map(x => x.e + x.o.join('|')), app).toEqual(a.r.map(x => x.e + x.o.join('|')));
      expect(preguntasReto(sim, 987655).r.map(x => x.e), app).not.toEqual(a.r.map(x => x.e));
    }
  });

  it('el simulacro gratis manda su semilla y las reglas del reto', async () => {
    const r = await pedir('/simulador-paa/gratis/');
    const sd = datosDe(await r.text());
    expect(sd.semilla).toBeGreaterThan(0);
    expect(sd.retoPct).toBe(RETO.pct);
    expect(sd.r.map(x => x.e)).toEqual(preguntasReto(simuladorDe('simulador-paa'), sd.semilla).r.map(x => x.e));
  });

  it('crea el reto con su código de grupo y la tabla con quien lo creó', async () => {
    const r = await crear();
    expect(r.status).toBe(200);
    const j = await r.json();
    expect(j.id).toMatch(/^[A-Z2-9]{8}$/);
    expect(j.liga).toBe(`https://vorka.mx/reto/${j.id}/`);
    expect(j.codigo).toMatch(/^GRUPO-[A-Z2-9]{6}$/);
    const c = env.DB.raw.prepare('SELECT * FROM codigos_descuento WHERE codigo = ?').get(j.codigo);
    expect(c.pct).toBe(RETO.pct);
    expect(c.max_usos).toBe(RETO.usos);
    const t = env.DB.raw.prepare('SELECT * FROM reto_jugadas WHERE reto_id = ?').all(j.id);
    expect(t).toHaveLength(1);
    expect(t[0]).toMatchObject({ nombre: 'Ana', aciertos: 7, creador: 1 });
    // El checkout lo acepta en pago único y lo rechaza en planes mensuales
    const ok = await evaluarCodigo(env, j.codigo.toLowerCase());
    expect(ok.valido).not.toBe(false);
    expect(ok.pct).toBe(RETO.pct);
    expect((await evaluarCodigo(env, j.codigo, { sus: { intervalo: 'month', app: 'vuelve' } })).valido).toBe(false);
  });

  it('rechaza datos malos: nombre, resultado imposible, correo sin aviso, simulador inexistente', async () => {
    expect((await crear({ nombre: '' })).status).toBe(400);
    expect((await crear({ aciertos: 11 })).status).toBe(400);
    expect((await crear({ aciertos: 8, a2: 3 })).status).toBe(400);
    expect((await crear({ email: 'ana@correo.mx' })).status).toBe(400);
    expect((await crear({ email: 'no-es-correo', acepto: true })).status).toBe(400);
    expect((await crear({ app: 'simulador-falso' })).status).toBe(404);
    expect((await crear({ email: 'ana@correo.mx', acepto: true })).status).toBe(200);
  });

  it('la página del reto trae las mismas preguntas, la tabla, el código y es noindex', async () => {
    const j = await (await crear()).json();
    const r = await pedir(`/reto/${j.id}/`);
    expect(r.status).toBe(200);
    const html = await r.text();
    expect(html).toContain('Ana sacó');
    expect(html).toContain(j.codigo);
    expect(html).toMatch(/noindex/);
    expect(html).toContain('simulador-paa-og.jpg');
    const sd = datosDe(html);
    expect(sd.reto.id).toBe(j.id);
    expect(sd.r.map(x => x.e)).toEqual(preguntasReto(simuladorDe('simulador-paa'), 12345).r.map(x => x.e));
    // minúsculas y sin diagonal → a la liga canónica
    const m = await pedir(`/reto/${j.id.toLowerCase()}`);
    expect(m.status).toBe(301);
    expect(m.headers.get('location')).toBe(`https://vorka.mx/reto/${j.id}/`);
    expect((await pedir('/reto/ZZZZZZZZ/')).status).toBe(404);
  });

  it('jugar el reto acomoda la tabla y devuelve el lugar', async () => {
    const j = await (await crear()).json();
    const jugar = (nombre, aciertos, a2 = 0) => pedir(`/api/reto/${j.id}/jugar`, { metodo: 'POST', body: { nombre, aciertos, a2, segundos: 500 } }).then(r => r.json());
    const b = await jugar('Beto', 9);
    expect(b).toMatchObject({ lugar: 1, total: 2, codigo: j.codigo, pct: RETO.pct });
    const c = await jugar('carla <script>', 3);
    expect(c.lugar).toBe(3);
    expect(c.tabla.map(x => x.n)).toEqual(['Beto', 'Ana', 'Carla']);
    expect(c.tabla.find(x => x.yo).n).toBe('Carla');
    const html = await (await pedir(`/reto/${j.id}/`)).text();
    expect(html).not.toContain('<script>alert');
    expect(html.indexOf('Beto')).toBeLessThan(html.indexOf('Carla'));
  });

  it('nombres limpios para la tabla', () => {
    expect(nombreTabla('  maría josé  ')).toBe('María');
    expect(nombreTabla('<b>x')).toBe('Bx');
    expect(nombreTabla('1234')).toBe('');
  });

  it('premio: a la 3.ª compra pagada con el código, una liga de regalo al correo de quien creó el reto (una sola vez)', async () => {
    const j = await (await crear({ email: 'ana@correo.mx', acepto: true })).json();
    const sims = simuladores();
    env.DB.raw.prepare('UPDATE codigos_descuento SET usos = 2 WHERE codigo = ?').run(j.codigo);
    expect((await premiosRetos(env, sims)).enviados).toBe(0);
    env.DB.raw.prepare('UPDATE codigos_descuento SET usos = 3 WHERE codigo = ?').run(j.codigo);
    expect((await premiosRetos(env, sims)).enviados).toBe(1);
    const reto = env.DB.raw.prepare('SELECT * FROM retos WHERE id = ?').get(j.id);
    expect(reto.premio_at).toBeTruthy();
    const o = env.DB.raw.prepare('SELECT * FROM orders WHERE id = ?').get(reto.premio_order_id);
    expect(o).toMatchObject({ proveedor: 'cortesia', monto_centavos: 0, regalo: 1 });
    expect(env.DB.raw.prepare('SELECT COUNT(*) n FROM regalos WHERE order_id = ?').get(o.id).n).toBe(1);
    expect((await premiosRetos(env, sims)).enviados).toBe(0);
  });

  it('sin correo no hay premio, y /reto/ lista los simuladores a la venta y está en el sitemap', async () => {
    const j = await (await crear()).json();
    env.DB.raw.prepare('UPDATE codigos_descuento SET usos = 5 WHERE codigo = ?').run(j.codigo);
    expect((await premiosRetos(env, simuladores())).revisados).toBe(0);
    const r = await pedir('/reto/');
    expect(r.status).toBe(200);
    const html = await r.text();
    expect(html).toContain('/simulador-paa/gratis/');
    expect(html).toContain(`${RETO.pct} %`);
    expect(await (await sitemapTienda(env)).text()).toContain('https://vorka.mx/reto/');
  });

  it('panel de Vorka OS: resumen, tabla, quitar nombres y borrar el reto (y su código)', async () => {
    const j = await (await crear({ email: 'ana@correo.mx', acepto: true })).json();
    await pedir(`/api/reto/${j.id}/jugar`, { metodo: 'POST', body: { nombre: 'Grosero', aciertos: 4 } });
    const A = new Admin({}, env);
    let p = await A.retos();
    expect(p.resumen).toMatchObject({ retos: 1, retos7: 1, amigos: 1, amigos_por_reto: 1, compras: 0 });
    expect(p.retos[0]).toMatchObject({ id: j.id, nombre: 'Ana', jugadas: 2, con_correo: true, vigente: true });
    expect(JSON.stringify(p)).not.toContain('ana@correo.mx');
    const amigo = p.retos[0].tabla.find(x => !x.creador), creador = p.retos[0].tabla.find(x => x.creador);
    expect((await A.borrarJugadaReto(amigo.id, { por: 'x' })).anonimo).toBe(false);
    expect((await A.borrarJugadaReto(creador.id, { por: 'x' })).anonimo).toBe(true);
    p = await A.retos();
    expect(p.retos[0].nombre).toBe('Anónimo');
    expect(p.retos[0].tabla.map(x => x.nombre)).toEqual(['Anónimo']);
    expect(await (await pedir(`/reto/${j.id}/`)).text()).toContain('Anónimo sacó');
    await A.borrarReto(j.id, { por: 'x' });
    expect((await pedir(`/reto/${j.id}/`)).status).toBe(404);
    expect((await evaluarCodigo(env, j.codigo)).valido).toBe(false);
    await expect(A.borrarReto(j.id)).rejects.toThrow();
    await expect(A.borrarJugadaReto(999999)).rejects.toThrow();
  });
});
