// Vorka Learn · Herramientas de dinero (fecha de corte y pago, gastos diarios), índice por temas, herramientas dentro de las guías
// y en la portada de Learn, y las cuentas del navegador (assets/herramientas/fechas-banco.js).
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { d1 } from './d1.js';
import worker from '../src/index.js';
import * as F from '../../assets/herramientas/fechas-banco.js';

let env;
const pedir = (ruta, e = env) => worker.fetch(new Request(`https://vorka.mx${ruta}`, { redirect: 'manual' }), e);
beforeEach(() => {
  env = { DB: d1(), SITE_URL: 'https://vorka.mx', DOWNLOAD_TOKEN_SECRET: 's'.repeat(64) };
  env.DB.raw.exec('UPDATE products SET activo = 1');
  vi.stubGlobal('fetch', vi.fn(async () => new Response('no', { status: 404 })));
});
afterEach(() => vi.unstubAllGlobals());

describe('Herramientas de dinero', () => {
  it('fecha de corte y pago: título con la búsqueda, herramienta, Clara y sin la tira de estudiantes', async () => {
    const r = await pedir('/learn/herramientas/fecha-de-corte-y-pago/');
    expect(r.status).toBe(200);
    const html = await r.text();
    expect(html).toContain('<title>Calculadora de fecha de corte y fecha límite de pago | Vorka Learn</title>');
    expect(html).toContain('<h1 class="lr-h1">Calculadora de fecha de corte y fecha límite de pago</h1>');
    for (const id of ['cp-corte', 'cp-dias', 'cp-dia', 'cp-res']) expect(html).toContain(`id="${id}"`);
    expect(html).toMatch(/<script src="\/assets\/herramientas\/corte-pago\.js\?v=\w+" type="module"><\/script>/);
    expect(html).toContain('"applicationCategory":"FinanceApplication"');
    expect(html).toContain('href="/tienda/clara/">Conoce Clara');
    expect(html).toContain('18 Bis 4');
    expect(html.split('id="cp"')[0]).not.toContain('class="di-arriba"');
    // «Más herramientas» empieza con la otra de dinero
    const otras = html.split('Más herramientas gratis')[1];
    expect(otras.indexOf('/learn/herramientas/gastos-diarios/')).toBeLessThan(otras.indexOf('/learn/herramientas/reducir-peso/'));
  });

  it('gastos diarios: herramienta y Clara', async () => {
    const html = await (await pedir('/learn/herramientas/gastos-diarios/')).text();
    expect(html).toContain('<h1 class="lr-h1">Calculadora de gastos diarios</h1>');
    for (const id of ['gd-tengo', 'gd-pagos', 'gd-guardar', 'gd-dia', 'gd-fecha', 'gd-res']) expect(html).toContain(`id="${id}"`);
    expect(html).toContain('/assets/herramientas/gastos-diarios.js?v=');
    expect(html).toContain('Conoce Clara');
  });

  it('direcciones parecidas mandan a la buena (sin #unir) y unir PDF sigue igual', async () => {
    let r = await pedir('/learn/herramientas/fecha-limite-de-pago/');
    expect(r.status).toBe(301);
    expect(r.headers.get('location')).toBe('https://vorka.mx/learn/herramientas/fecha-de-corte-y-pago/');
    r = await pedir('/learn/herramientas/cuanto-puedo-gastar-al-dia/');
    expect(r.headers.get('location')).toBe('https://vorka.mx/learn/herramientas/gastos-diarios/');
    r = await pedir('/learn/herramientas/unir-pdf/');
    expect(r.headers.get('location')).toBe('https://vorka.mx/learn/herramientas/dividir-pdf/#unir');
  });

  it('el índice va por temas, con las de dinero primero, y el sitemap las tiene', async () => {
    const html = await (await pedir('/learn/herramientas/')).text();
    const i = ['id="dinero"', 'id="documentos"', 'id="imagenes"'].map(x => html.indexOf(x));
    expect(i.every(x => x > 0)).toBe(true);
    expect(i[0]).toBeLessThan(i[1]);
    expect(i[1]).toBeLessThan(i[2]);
    const dinero = html.slice(i[0], i[1]);
    expect(dinero).toContain('/learn/herramientas/fecha-de-corte-y-pago/');
    expect(dinero).toContain('/learn/herramientas/gastos-diarios/');
    expect(html.slice(i[1], i[2])).toContain('/learn/herramientas/foto-tramites/');
    expect(html.slice(i[2])).toContain('/learn/herramientas/codigo-qr/');
  });

  it('las guías llevan las herramientas de su tema', async () => {
    let html = await (await pedir('/learn/finanzas/como-funciona-una-tarjeta-de-credito/')).text();
    let caja = html.split('class="lr-herr-caja"')[1]?.split('</aside>')[0] || '';
    expect(caja).toContain('/learn/herramientas/fecha-de-corte-y-pago/');
    expect(caja).not.toContain('reducir-peso');
    html = await (await pedir('/learn/')).text();
    // En la portada, las herramientas van antes del índice de guías
    expect(html.indexOf('id="herramientas"')).toBeGreaterThan(0);
    expect(html.indexOf('id="herramientas"')).toBeLessThan(html.indexOf('id="indice"'));
    expect(html).toContain('Herramientas gratis</a></li>');
  });

  it('páginas por banco: Nu 10 días y BBVA 20, con fuentes, aviso y ligas desde la general y el índice', async () => {
    for (const [id, nombre, dias, fuente] of [['nu', 'Nu', 10, 'blog.nu.com.mx'], ['bbva', 'BBVA', 20, 'TDC_Azul.pdf']]) {
      const r = await pedir(`/learn/herramientas/fecha-de-corte-y-pago/${id}/`);
      expect(r.status).toBe(200);
      const html = await r.text();
      expect(html).toContain(`<title>Fecha de corte y fecha límite de pago ${nombre}: calculadora | Vorka Learn</title>`);
      expect(html).toContain(`<h1 class="lr-h1">Fecha de corte y fecha límite de pago de ${nombre}</h1>`);
      expect(html).toContain(`id="cp-dias" type="number" inputmode="numeric" min="1" max="60" value="${dias}"`);
      expect(html).toContain(`Vorka México no es parte de ${nombre}`);
      expect(html).toContain(fuente);
      expect(html).toContain('href="/learn/herramientas/fecha-de-corte-y-pago/">Fecha de corte y pago</a>');
      expect(html).toContain('/assets/herramientas/corte-pago.js?v=');
      expect(html.split('<main')[1]).not.toMatch(/\$\s?\d/);
      expect((await pedir(`/learn/herramientas/fecha-de-corte-y-pago/${id}`)).status).toBe(301);
    }
    const general = await (await pedir('/learn/herramientas/fecha-de-corte-y-pago/')).text();
    expect(general).toContain('href="/learn/herramientas/fecha-de-corte-y-pago/nu/"');
    expect(general).toContain('href="/learn/herramientas/fecha-de-corte-y-pago/bbva/"');
    const indice = await (await pedir('/learn/herramientas/')).text();
    expect(indice).toContain('class="he-bancos"');
    expect((indice.match(/class="he-card"/g) || []).length).toBe(7);
    const sm = await (await pedir('/learn/sitemap.xml')).text();
    expect(sm).toContain('https://vorka.mx/learn/herramientas/fecha-de-corte-y-pago/nu/');
    expect(sm).toContain('https://vorka.mx/learn/herramientas/fecha-de-corte-y-pago/bbva/');
  });

  it('Coppel (día fijo 20/16), Liverpool (20 días, sin recorrer) y Mercado Pago (días en blanco, revisa tu estado de cuenta)', async () => {
    const pag = async id => (await (await pedir(`/learn/herramientas/fecha-de-corte-y-pago/${id}/`)).text());
    let html = await pag('coppel');
    expect(html).toContain('id="cp-corte" type="number" inputmode="numeric" min="1" max="31" placeholder="Por ejemplo, 8" value="20"');
    expect(html).toContain('<input type="radio" name="cp-tipo" value="dia" checked>');
    expect(html).toContain('placeholder="Por ejemplo, 28" value="16"');
    expect(html).toContain('bancoppel.com');
    expect(html).toContain('Vorka México no es parte de Coppel ni de BanCoppel ni trabaja con ellos');
    expect(html).not.toContain('data-recorrer');
    html = await pag('liverpool');
    expect(html).toContain('<div class="di" id="cp" data-recorrer="no">');
    expect(html).toContain('value="20"');
    expect(html).toContain('contratoLPC.pdf');
    html = await pag('mercado-pago');
    expect(html).toContain('<div class="di" id="cp" data-recorrer="no">');
    expect(html).toContain('min="1" max="60" value=""');
    expect(html).toContain('<b>Revisa tu estado de cuenta</b>');
    expect(html.split('<main')[1]).not.toMatch(/\$\s?\d/);
    const general = await (await pedir('/learn/herramientas/fecha-de-corte-y-pago/')).text();
    for (const id of ['coppel', 'liverpool', 'mercado-pago']) expect(general).toContain(`href="/learn/herramientas/fecha-de-corte-y-pago/${id}/"`);
    const sm = await (await pedir('/learn/sitemap.xml')).text();
    expect(sm).toContain('<loc>https://vorka.mx/learn/herramientas/fecha-de-corte-y-pago/mercado-pago/</loc><lastmod>2026-');
    expect(new Set([...sm.matchAll(/<lastmod>([^<]+)/g)].map(m => m[1])).size).toBeGreaterThan(5);
  });

  it('la ficha de Clara liga a las calculadoras', async () => {
    const html = await (await pedir('/tienda/clara/')).text();
    expect(html).toContain('href="/learn/herramientas/fecha-de-corte-y-pago/"');
    expect(html).toContain('href="/learn/herramientas/gastos-diarios/"');
  });
});

describe('Cuentas del navegador', () => {
  const t = { corte_dia: 8, pago_tipo: 'despues', pago_valor: 20 };
  it('fecha límite: recorre fines de semana y festivos', () => {
    const l = F.siguientesCortes(t, '2026-12-03', 3);
    expect(l.map(x => x.limite)).toEqual(['2026-12-28', '2027-01-28', '2027-03-01']);
    expect(l[2].inhabil).toBe('cae en domingo');
    // 2 de noviembre de 2026 es inhábil bancario
    expect(F.diaHabilSiguiente('2026-11-02')).toBe('2026-11-03');
  });
  it('pago pendiente y día fijo', () => {
    expect(F.pagoQueViene(t, '2026-12-03')).toBe(null);
    expect(F.pagoQueViene(t, '2026-11-20').limite).toBe('2026-11-30');
    expect(F.pagoQueViene({ corte_dia: 25, pago_tipo: 'dia', pago_valor: 15 }, '2026-12-03').limite).toBe('2026-12-15');
    expect(F.pagoDeCorte({ corte_dia: 31, pago_tipo: 'dia', pago_valor: 30 }, '2027-01-31')).toBe('2027-02-28');
  });
  it('quincena, semana y gasto al día', () => {
    expect(F.siguienteQuincena('2026-12-03')).toBe('2026-12-15');
    expect(F.siguienteQuincena('2026-12-15')).toBe('2026-12-31');
    expect(F.siguienteQuincena('2026-12-31')).toBe('2027-01-15');
    expect(F.siguienteDiaSemana('2026-12-04', 5)).toBe('2026-12-11');
    expect(F.gastoDiario({ tengo: 300000, pagos: 120000, hoy: '2026-12-03', cobro: '2026-12-12' })).toEqual({ dias: 9, libre: 180000, diario: 20000, semanal: 140000 });
    expect(F.gastoDiario({ tengo: 100000, pagos: 150000, hoy: '2026-12-03', cobro: '2026-12-04' }).diario).toBe(0);
  });
  it('los festivos son los mismos que en Clara', async () => {
    const { readFileSync, existsSync } = await import('node:fs');
    const ruta = new URL('../../../clara/public/shared/calculos.js', import.meta.url);
    if (!existsSync(ruta)) return;   // en la nube no está el repo de Clara
    const txt = readFileSync(ruta, 'utf8');
    for (const f of Object.values(F.FESTIVOS_BANCARIOS).flat()) expect(txt).toContain(`'${f}'`);
  });
});
