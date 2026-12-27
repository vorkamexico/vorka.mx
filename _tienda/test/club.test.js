// Club Negocio Lleno (vorka.mx/learn/club/): suscripción de $99 al mes con Stripe; al pagar, correo con la liga del grupo y la misión 1 (migración 0126).
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { d1 } from './d1.js';
import worker from '../src/index.js';
import { correoClub, grupoClub } from '../src/club.js';
import { MISIONES } from '../src/club/misiones.js';
import { esc } from '../src/paginas.js';

let env, llamadas;
const pedir = (ruta, { metodo = 'GET', body, ip = '1.1.1.1' } = {}) => worker.fetch(new Request(`https://vorka.mx${ruta}`, {
  method: metodo, headers: { 'cf-connecting-ip': ip, ...(body ? { 'content-type': 'application/json' } : {}) }, body: body ? JSON.stringify(body) : undefined, redirect: 'manual',
}), env);

beforeEach(() => {
  env = { DB: d1(), SITE_URL: 'https://vorka.mx', STRIPE_SECRET_KEY: 'sk_test_x', DOWNLOAD_TOKEN_SECRET: 'x'.repeat(64), CORREO: { async enviar() { return { id: 'em' }; } } };
  llamadas = [];
  vi.stubGlobal('fetch', vi.fn(async (url, init = {}) => {
    llamadas.push({ url, params: new URLSearchParams(init.body) });
    const ok = b => new Response(JSON.stringify(b));
    if (url.endsWith('/customers')) return ok({ id: 'cus_1' });
    if (url.endsWith('/checkout/sessions')) return ok({ id: 'cs_1', url: 'https://checkout.stripe.com/c/pay/cs_1' });
    return new Response('{}', { status: 404 });
  }));
});
afterEach(() => vi.unstubAllGlobals());

describe('Club Negocio Lleno', () => {
  it('la página vende el club a $99 al mes con el formulario arriba, sin "agencia" ni llamadas; oculto del catálogo y en el sitemap de Learn', async () => {
    const h = await (await pedir('/learn/club/')).text();
    for (const x of ['Club Negocio Lleno', '$99', 'Precio de fundador', 'id="form-club"', 'Ordena', 'Atrae', 'Vende', 'Que regresen', 'Apple Pay']) expect(h).toContain(x);
    expect(h.indexOf('id="form-club"')).toBeLessThan(h.indexOf('id="como-funciona"'));
    for (const m of MISIONES) expect(h).toContain(esc(m.titulo));   // las 12 misiones a la vista (y para Google)
    for (const x of ['"@type":"Course"', '"@type":"FAQPage"', '"@type":"BreadcrumbList"', 'Así es</span> <b>una misión por dentro', '/learn/club/entrar/', '/learn/negocio/']) expect(h).toContain(x);
    // sin numerar las misiones: "misión semanal" y para qué sirven los puntos
    for (const x of ['Tu misión semanal', '¿Para qué sirve', 'Negocio del mes', 'id="puntos"', '¿Para qué sirven los puntos?']) expect(h).toContain(x);
    const propio = h.slice(h.indexOf('<main'), h.indexOf('<footer'));
    expect(propio).not.toMatch(/Misión 1|misión 1|de 12|12 fundamentos|12 misiones|52 misiones/);
    // datos oficiales con su fuente y capturas reales de la app
    for (const x of ['104.9', '84.6 %', '95.4 %', '1,444,950', '41.1 %', '20.2 %', 'ENDUTIH_25.pdf', 'CE2024_def.pdf', 'datos de ejemplo']) expect(h).toContain(x);
    for (const f of ['pendientes', 'ruta', 'numeros', 'tabla']) expect(h).toContain(`/assets/learn/club/${f}.webp`);
    for (const x of ['Entrar al club', 'Por ser', '50 % en Vende Pro', 'Tu negocio en la revista']) expect(h).toContain(x);
    expect(h).not.toMatch(/data-contar=|en la comunidad<|están en la comunidad/);   // con pocos miembros no se muestra el contador
    const cuerpo = h.slice(h.indexOf('<section class="cl-hero"'), h.indexOf('<footer'));   // lo propio del club, sin el marco del sitio
    expect(cuerpo).not.toMatch(/tel:|Llamar|agencia|consultora|«|»/i);
    expect((await pedir('/learn/club')).status).toBe(301);
    expect(await (await pedir('/tienda/')).text()).not.toContain('club-negocio-lleno');   // fuera del catálogo (el pie sí lo enlaza)
    expect(await (await pedir('/learn/sitemap.xml')).text()).toContain('/learn/club/');
  });
  it('se enlaza desde la portada de Learn, la sección de negocio y el pie del sitio', async () => {
    for (const r of ['/learn/', '/learn/negocio/']) {
      const h = await (await pedir(r)).text();
      expect(h, r).toContain('class="lr-club"');
      expect(h, r).toContain('href="/learn/club/"');
    }
    expect(await (await pedir('/learn/finanzas/')).text()).not.toContain('class="lr-club"');
    expect(await (await pedir('/tienda/')).text()).toContain('<a href="/learn/club/">Club Negocio Lleno</a>');
  });
  it('abre Stripe en suscripción mensual de $99', async () => {
    const r = await pedir('/api/checkout', { metodo: 'POST', body: { nombre: 'Laura Pérez', email: 'laura@correo.mx', terminos: true, slug: 'club-negocio-lleno' } });
    expect(r.status, await r.clone().text()).toBe(200);
    const s = llamadas.find(l => l.url.endsWith('/checkout/sessions')).params;
    expect(s.get('mode')).toBe('subscription');
    expect([...s.values()]).toContain('9900');
  });
  it('el correo lleva la liga del grupo y la misión 1; sin liga configurada, pide la liga por WhatsApp', () => {
    const orden = { id: 'ord_1', nombre: 'Laura Pérez', email: 'laura@correo.mx' };
    const c = correoClub({ SITE_URL: 'https://vorka.mx', CLUB_GRUPO_WA: 'https://chat.whatsapp.com/AbC123' }, orden);
    expect(c.html).toContain('https://chat.whatsapp.com/AbC123');
    expect(c.texto).toContain('Tu primera misión semanal');
    expect(c.html).toContain('Hola, Laura');
    expect(grupoClub({})).toMatch(/^https:\/\/wa\.me\/528117804869\?text=/);
    expect(grupoClub({ CLUB_GRUPO_WA: 'https://malo.com/x' })).toMatch(/^https:\/\/wa\.me\//);
  });
});

describe('Club: cuántos somos', () => {
  it('cuenta a los miembros vigentes (pagando o con cortesía) y lo da en /api/club/miembros', async () => {
    const { miembrosClub } = await import('../src/club.js');
    expect(typeof await miembrosClub(env)).toBe('number');
    const r = await pedir('/api/club/miembros');
    expect(r.status).toBe(200);
    const j = await r.json();
    expect(j.miembros).toBe(await miembrosClub(env));
  });
});
