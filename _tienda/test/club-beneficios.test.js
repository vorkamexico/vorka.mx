// Club Negocio Lleno › descuentos de miembro (migración 0135, src/club/beneficios.js): CLUB20 (20 % en simuladores de examen),
// CLUBVUELVE (50 % el primer mes de Vuelve) y 15 % en página web, diseño o app por WhatsApp. Como CLUB50, los códigos solo
// valen con el correo de un miembro vigente.
import { describe, it, expect, beforeEach } from 'vitest';
import { d1 } from './d1.js';
import worker from '../src/index.js';
import { evaluarCodigo, resolverDescuento, centavosDe, duracionDe, textoCodigo, lineaCompra } from '../src/descuentos.js';
import { DESCUENTOS_CLUB, waClub } from '../src/club/beneficios.js';

let env, correos;
const pedir = (ruta, { metodo = 'GET', form, json, cookie = '' } = {}) => worker.fetch(new Request(`https://vorka.mx${ruta}`, {
  method: metodo, redirect: 'manual',
  headers: { 'cf-connecting-ip': '4.4.4.4', ...(cookie ? { cookie } : {}), ...(form ? { 'content-type': 'application/x-www-form-urlencoded' } : {}), ...(json ? { 'content-type': 'application/json' } : {}) },
  body: json ? JSON.stringify(json) : form ? new URLSearchParams(form).toString() : undefined,
}), env);
async function entrar(email = 'ana@negocio.mx') {
  await pedir('/learn/club/entrar/', { metodo: 'POST', form: { email, accion: 'enviar' } });
  const r = await pedir('/learn/club/entrar/', { metodo: 'POST', form: { email, accion: 'codigo', codigo: correos.at(-1).asunto.slice(0, 6) } });
  return (r.headers.get('set-cookie') || '').split(';')[0];
}
const linea = (slug, precio, extra = {}) => ({ id: `prod_${slug}`, slug, nombre: slug, precio_centavos: precio, cantidad: 1, creador_id: null, linea: 'examenes', complemento: false, unico: false, ...extra });

beforeEach(() => {
  correos = [];
  env = { DB: d1(), SITE_URL: 'https://vorka.mx', DOWNLOAD_TOKEN_SECRET: 'x'.repeat(64), CORREO: { async enviar(c) { correos.push(c); return { id: 'em' }; } } };
  env.DB.raw.exec("INSERT INTO suscripciones (id, email, app, product_id, estado) VALUES ('sub_t1', 'ana@negocio.mx', 'club', 'prod_club_negocio_lleno', 'active')");
});

describe('Club: CLUB20 en simuladores de examen', () => {
  const sim = linea('simulador-paa-completo', 24900);
  it('solo con el correo de un miembro vigente, solo en simuladores y solo en pagos únicos', async () => {
    const d = await evaluarCodigo(env, 'club20', { email: 'ana@negocio.mx', lineas: [sim] });
    expect(d).toMatchObject({ valido: true, pct: 20, club: true, alcance: 'prefijo', prefijo: 'simulador' });
    expect(d.texto).toBe('CLUB20: 20 % en los simuladores de examen (miembros del Club Negocio Lleno)');
    const no = await evaluarCodigo(env, 'CLUB20', { email: 'otra@x.mx', lineas: [sim] });
    expect(no).toMatchObject({ valido: false, no_miembro: true });
    expect(no.mensaje).toContain('solo para miembros del Club Negocio Lleno');
    expect((await evaluarCodigo(env, 'CLUB20', { email: 'ana@negocio.mx', lineas: [linea('test-vocacional', 7900)] })).mensaje).toBe('CLUB20 es solo para los simuladores de examen.');
    expect((await evaluarCodigo(env, 'CLUB20', { email: 'ana@negocio.mx', lineas: [linea('curso-imagen-esencial', 149000)] })).valido).toBe(false);
    expect((await evaluarCodigo(env, 'CLUB20', { email: 'ana@negocio.mx', sus: { intervalo: 'month', app: 'vuelve' } })).valido).toBe(false);
  });
  it('en una compra con otras cosas solo descuenta los simuladores (paquetes y adicionales incluidos)', async () => {
    const lineas = [sim, linea('simuladores-paa-unam', 54900), linea('simulador-unam-intento', 4900), linea('evaluacion-liderazgo', 14900)];
    const r = await resolverDescuento(env, { escrito: 'CLUB20', email: 'ana@negocio.mx', lineas });
    expect(r.descuento.codigo).toBe('CLUB20');
    expect(centavosDe(r.descuento, lineas)).toBe(Math.round((24900 + 54900 + 4900) * 0.2));
  });
  it('quien no es miembro no llega a pagar creyendo que lleva el descuento: el checkout le dice que use su correo del club', async () => {
    const r = await pedir('/api/checkout', { metodo: 'POST', json: { nombre: 'Otra', email: 'otra@x.mx', terminos: true, slug: 'simulador-paa-completo', codigo: 'CLUB20' } });
    expect(r.status).toBe(400);
    expect((await r.json()).error).toContain('solo para miembros del Club Negocio Lleno');
  });
  it('la vista previa del formulario dice que es de miembros y a qué productos aplica', async () => {
    const r = await (await pedir('/api/puntos/liga?c=CLUB20&slug=simulador-paa-completo')).json();
    expect(r.valido).toBe(true);
    expect(r.texto).toContain('miembros del Club Negocio Lleno');
    expect(r.descuento.slugs).toContain('simulador-paa-completo');
    expect(r.descuento.slugs.every(s => s.startsWith('simulador'))).toBe(true);
  });
});

describe('Club: CLUBVUELVE, el primer mes de Vuelve a mitad de precio', () => {
  const sus = { intervalo: 'month', app: 'vuelve' };
  it('50 % solo el primer mes de Vuelve mensual, con correo de miembro', async () => {
    const d = await evaluarCodigo(env, 'CLUBVUELVE', { sus, email: 'ana@negocio.mx' });
    expect(d).toMatchObject({ valido: true, pct: 50, meses: 1, club: true });
    expect(duracionDe(d)).toBe('repeating');
    expect(textoCodigo(d, sus)).toBe('CLUBVUELVE: 50 % en tu primer mes (miembros del Club Negocio Lleno)');
    expect((await evaluarCodigo(env, 'CLUBVUELVE', { sus, email: 'otra@x.mx' })).no_miembro).toBe(true);
    expect((await evaluarCodigo(env, 'CLUBVUELVE', { sus: { intervalo: 'year', app: 'vuelve' }, email: 'ana@negocio.mx' })).valido).toBe(false);
    expect((await evaluarCodigo(env, 'CLUBVUELVE', { sus: { intervalo: 'month', app: 'vende' }, email: 'ana@negocio.mx' })).valido).toBe(false);
    expect((await evaluarCodigo(env, 'CLUBVUELVE', { email: 'ana@negocio.mx', lineas: [linea('simulador-paa-completo', 24900)] })).valido).toBe(false);
  });
  it('CLUB50 sigue siendo para siempre mientras siga en el club', async () => {
    const d = await evaluarCodigo(env, 'CLUB50', { sus: { intervalo: 'month', app: 'vende' }, email: 'ana@negocio.mx' });
    expect(duracionDe(d)).toBe('forever');
  });
});

describe('Club: los descuentos se ven en la página y en la app', () => {
  it('la landing muestra los 4 descuentos, en la FAQ y en sus datos estructurados', async () => {
    const h = await (await pedir('/learn/club/')).text();
    for (const x of ['Tus descuentos de miembro', 'Vende Pro', 'Simuladores de examen', 'Tu primer mes de Vuelve', 'Página web, diseño o app', '¿Qué descuentos tengo por ser del club?'])
      expect(h).toContain(x);
    const ld = [...h.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)].map(m => m[1]).join('');
    expect(ld).toContain('20 % en simuladores de examen');
    expect(ld).toContain('tu primer mes de Vuelve a mitad de precio');
  });
  it('Perfil trae cada descuento con su código ya puesto y WhatsApp para el 15 %', async () => {
    const c = await entrar();
    const h = await (await pedir('/learn/club/perfil/', { cookie: c })).text();
    for (const x of ['Tus descuentos de miembro', '/tienda/vende/?plan=vende-mensual&amp;cupon=CLUB50#comprar', '/tienda/simuladores/?cupon=CLUB20',
      '/tienda/vuelve/?plan=vuelve-mensual&amp;cupon=CLUBVUELVE#comprar', 'https://wa.me/528117804869?text='])
      expect(h).toContain(x);
    expect(decodeURIComponent(waClub('ana@negocio.mx').split('text=')[1])).toContain('soy miembro del Club Negocio Lleno y quiero mi 15 %');
    expect(DESCUENTOS_CLUB.map(d => d.codigo)).toEqual(['CLUB50', 'CLUB20', 'CLUBVUELVE', null]);
  });
});
