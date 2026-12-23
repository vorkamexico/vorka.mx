import { describe, it, expect, beforeEach } from 'vitest';
import { d1 } from './d1.js';
import worker from '../src/index.js';
import { ARTICULOS_FINANZAS, FINANZAS, RUTA_FINANZAS, AVISO_FINANZAS, rutaArticuloFinanzas, tituloArticuloFinanzas, tituloIndiceFinanzas, llamadoDe, textoDeArticulo } from '../src/learn-finanzas.js';
import { GUIAS, rutaGuia } from '../src/simulador/guias.js';
import { articulos } from '../src/learn/datos.js';

let env;
const pedir = (ruta, metodo = 'GET', e = env) => worker.fetch(new Request(`https://vorka.mx${ruta}`, { method: metodo, redirect: 'manual' }), e);
beforeEach(() => { env = { DB: d1(), SITE_URL: 'https://vorka.mx', DOWNLOAD_TOKEN_SECRET: 's'.repeat(64) }; env.DB.raw.exec('UPDATE products SET activo = 1'); });

const desescapar = t => t.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>');
const meta = (html, re) => desescapar((html.match(re) || [])[1] || '');
const jsonLd = html => [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].flatMap(m => JSON.parse(m[1]));
const principal = html => html.split('<main')[1].split('</main>')[0];
const cabecera = html => html.split('<header')[1].split('</header>')[0];
// Quita los bloques de ejemplo (<div class="gu-ej">…</div>, que pueden traer divs dentro)
function quitarEjemplos(html) {
  let s = html, i;
  while ((i = s.indexOf('<div class="gu-ej">')) >= 0) {
    let n = 0, j = i;
    const re = /<\/?div\b[^>]*>/g;
    re.lastIndex = i;
    for (let m; (m = re.exec(s));) { n += m[0][1] === '/' ? -1 : 1; if (!n) { j = re.lastIndex; break; } }
    s = s.slice(0, i) + s.slice(j);
  }
  return s;
}
const RUTAS = ARTICULOS_FINANZAS.map(rutaArticuloFinanzas);
const TODAS = [RUTA_FINANZAS, ...RUTAS];
const DOMINIOS_GOOGLE = /googlesyndication|doubleclick|adtrafficquality|adservice\.google|googletagservices|fundingchoices/;
const AD_ENV = { ADSENSE_CLIENT: 'ca-pub-1234567890123456', ADSENSE_SLOTS: 'intro:1111111111,mitad:2222222222,final:3333333333,indice:4444444444' };
// Fuentes oficiales permitidas en esta sección (tema de dinero: solo autoridades y leyes; en la guía de fraude por WhatsApp,
// también las páginas de ayuda de la propia plataforma, que son la fuente reconocida para recuperar una cuenta; en la de Cetes,
// las preguntas frecuentes del portal oficial de cetesdirecto, que opera Nacional Financiera)
const OFICIALES = /^https:\/\/(comparador\.banxico\.org\.mx|www\.banxico\.org\.mx|www\.diputados\.gob\.mx|revista\.condusef\.gob\.mx|www\.condusef\.gob\.mx\/documentos|www\.gob\.mx\/(condusef|profedet|profeco|cms|conasami)|dof\.gob\.mx|www\.sat\.gob\.mx\/minisitio|sidof\.segob\.gob\.mx|www\.cetesdirecto\.com\/sites\/portal|www\.inegi\.org\.mx|gaceta\.diputados\.gob\.mx|faq\.whatsapp\.com|about\.fb\.com\/ltam\/news)\//;

describe('Vorka Learn › Finanzas personales', () => {
  it('catorce artículos con URL única en /learn/finanzas/', () => {
    expect(ARTICULOS_FINANZAS).toHaveLength(14);
    expect(new Set(RUTAS).size).toBe(14);
    for (const r of RUTAS) expect(r).toMatch(/^\/learn\/finanzas\/[a-z0-9-]+\/$/);
    for (const k of ['titulo', 'descripcion', 'h1', 'lead']) expect(new Set(ARTICULOS_FINANZAS.map(x => x[k])).size).toBe(14);
  });

  it('cada artículo responde 200 con title ≤ 60, description ≤ 155, canonical, OG de artículo y un solo H1', async () => {
    for (const x of ARTICULOS_FINANZAS) {
      const ruta = rutaArticuloFinanzas(x);
      const r = await pedir(ruta);
      expect(r.status, ruta).toBe(200);
      const html = await r.text();
      const titulo = meta(html, /<title>([^<]*)<\/title>/), desc = meta(html, /<meta name="description" content="([^"]*)">/);
      expect(titulo).toBe(tituloArticuloFinanzas(x));
      expect(titulo.length, titulo).toBeLessThanOrEqual(60);
      expect(desc).toBe(x.descripcion);
      expect(desc.length, ruta).toBeLessThanOrEqual(155);
      expect(desc.length, ruta).toBeGreaterThan(70);
      expect(html).toContain(`<link rel="canonical" href="https://vorka.mx${ruta}">`);
      expect(html).toContain('<meta property="og:type" content="article">');
      expect(html).not.toContain('noindex');
      expect(html.match(/<h1[\s>]/g) || []).toHaveLength(1);
      expect(html).toContain(`<h1 class="lr-h1">${x.h1}</h1>`);
      expect(cabecera(html)).toContain('href="/learn/finanzas/" aria-current="page"><span class="lr-m-ico">');
      expect((await pedir(ruta, 'HEAD')).status).toBe(200);
    }
  });

  it('JSON-LD: Article de Vorka Learn, BreadcrumbList Learn › Finanzas personales › artículo y FAQPage solo con preguntas visibles', async () => {
    for (const x of ARTICULOS_FINANZAS) {
      const ruta = rutaArticuloFinanzas(x), html = await (await pedir(ruta)).text(), ld = jsonLd(html);
      expect(ld.map(d => d['@type'])).toEqual(['Article', 'BreadcrumbList', 'FAQPage']);
      const art = ld[0];
      expect(art.headline).toBe(x.h1);
      expect(art.author).toMatchObject({ name: 'Vorka Learn', parentOrganization: { name: 'Vorka México' } });
      expect(art.mainEntityOfPage['@id']).toBe(`https://vorka.mx${ruta}`);
      expect(art.citation).toEqual(x.fuentes.map(f => f.url));
      expect(ld[1].itemListElement.map(m => m.item)).toEqual(['https://vorka.mx/learn/', `https://vorka.mx${RUTA_FINANZAS}`, `https://vorka.mx${ruta}`]);
      expect(ld[2].mainEntity).toHaveLength(x.faq.length);
      for (const f of x.faq) expect(desescapar(html)).toContain(`<summary>${f.p}</summary><div>${f.r}</div>`);
      const migas = html.match(/<nav class="lr-migas"[\s\S]*?<\/nav>/)[0];
      expect(migas).toContain(`<a href="${RUTA_FINANZAS}">${FINANZAS.nombre}</a>`);
    }
  });

  it('fuentes oficiales con enlace, «Actualizado» y el aviso de que no es asesoría financiera', async () => {
    for (const x of ARTICULOS_FINANZAS) {
      const html = desescapar(await (await pedir(rutaArticuloFinanzas(x))).text());
      expect(x.fuentes.length).toBeGreaterThanOrEqual(3);
      expect(html).toContain('id="fuentes">Fuentes</h2>');
      for (const f of x.fuentes) { expect(f.url, f.nombre).toMatch(OFICIALES); expect(html).toContain(`href="${f.url}"`); }
      const txt = x.actualizadoTxt || 'octubre de 2026';
      expect(html).toMatch(new RegExp(`Actualizado: <time datetime="\\d{4}-\\d{2}-\\d{2}">${txt}</time>`));
      expect(html).toContain(`Actualizado: ${txt}.`);
      const art = principal(html).split('<article')[1].split('</article>')[0];
      expect(art).toContain(AVISO_FINANZAS);
      expect(AVISO_FINANZAS).toBe('Información general con fines educativos; no es asesoría financiera personalizada.');
      expect(art.indexOf(AVISO_FINANZAS)).toBeGreaterThan(art.indexOf('id="fuentes"'));
    }
  });

  it('un solo llamado final, después de las fuentes; Cuentas solo donde encaja y descrito con lo que hace', async () => {
    const esperado = { 'como-funciona-una-tarjeta-de-credito': '/learn/finanzas/como-salir-de-deudas/', 'como-prestar-dinero-a-un-familiar-o-amigo': '/tienda/cuentas/',
      'como-organizar-una-tanda': '/learn/finanzas/como-prestar-dinero-a-un-familiar-o-amigo/', 'como-salir-de-deudas': '/tienda/cuentas/',
      'como-ahorrar-si-eres-joven': '/tienda/clara/', 'aguinaldo-cuanto-te-toca': '/tienda/clara/',
      'buen-fin-como-comprar-sin-endeudarte': '/tienda/clara/', 'como-hacer-un-presupuesto-personal': '/tienda/clara/',
      'fraude-por-whatsapp': '/learn/finanzas/como-funciona-una-tarjeta-de-credito/', 'como-saber-si-estoy-en-buro-de-credito': '/tienda/clara/',
      'cuanto-me-descuentan-de-isr': '/tienda/clara/', 'fondo-de-emergencia': '/tienda/clara/', 'como-invertir-en-cetes': '/tienda/clara/', 'reto-de-ahorro-52-semanas': '/tienda/clara/' };
    for (const x of ARTICULOS_FINANZAS) {
      const main = principal(await (await pedir(rutaArticuloFinanzas(x))).text());
      const finales = main.match(/<aside class="lr-final"[\s\S]*?<\/aside>/g) || [];
      expect(finales, x.slug).toHaveLength(1);
      expect(finales[0]).toContain(`href="${esperado[x.slug]}"`);
      expect(main.indexOf('class="lr-final"')).toBeGreaterThan(main.indexOf('id="fuentes"'));
      // Nada de tienda dentro del artículo: el único enlace a /tienda/ es el del llamado
      const art = main.split('<article')[1].split('<aside class="lr-final"')[0];
      expect(art, x.slug).not.toMatch(/\/tienda\/|carrito|MXN|t-precio|Gana puntos/i);
      expect(main.replace(finales[0], ''), x.slug).not.toContain('/tienda/');
      if (esperado[x.slug] === '/tienda/cuentas/') {
        // Lo que dice de Cuentas: registro, sin mover dinero ni prestar (src/cuentas.js)
        expect(finales[0]).toMatch(/no presta/i);
        expect(finales[0]).not.toMatch(/\$\s?\d|garantiza|cobra por ti|recupera/i);
      }
    }
    expect((await pedir('/tienda/cuentas/')).status).toBe(200);
    expect(llamadoDe(ARTICULOS_FINANZAS[0])).toContain('lr-final');
  });

  it('sin nombres de bancos ni tarjetas de terceros, y sin «agencia»', () => {
    const BANCOS = /\b(BBVA|Banorte|Santander|Banamex|Citibanamex|HSBC|Scotiabank|Inbursa|Banco Azteca|Banjercito|Nu\b|Nubank|Stori|Hey Banco|Mercado Pago|Klar|Didi|Rappi|Invex|Afirme|BanCoppel|Coppel|Liverpool)\b/;
    for (const x of ARTICULOS_FINANZAS) {
      const t = textoDeArticulo(x) + x.secciones.map(y => y.h2).join(' ') + x.h1 + x.descripcion;
      expect(t, x.slug).not.toMatch(BANCOS);
      expect(t, x.slug).not.toMatch(/agencia/i);
    }
  });

  it('los ejemplos numéricos están marcados como propios y las cifras en pesos solo aparecen dentro de ellos', () => {
    for (const x of ARTICULOS_FINANZAS) for (const y of x.secciones) {
      const ej = (y.html.match(/class="gu-ej"/g) || []).length;
      expect((y.html.match(/Ejemplo propio de Vorka Learn, con cifras inventadas/g) || []).length, y.h2).toBe(ej);
      const fuera = quitarEjemplos(y.html);
      expect(fuera.length).toBeLessThan(y.html.length + (ej ? 0 : 1));
      expect(fuera, `${x.slug} › ${y.h2}`).not.toMatch(/\$\s?\d/);
    }
  });

  it('la aritmética de los ejemplos cuadra', () => {
    const t = ARTICULOS_FINANZAS.map(x => x.secciones.map(y => y.html).join(' ')).join(' ');
    // Pago mínimo (regla 4.1 de Banxico): mayor entre 1.5 % del saldo + intereses + IVA y 1.25 % del límite
    const interes = 10000 * 0.60 / 360 * 30, iva = interes * 0.16;
    expect(Math.round(interes)).toBe(500); expect(Math.round(iva)).toBe(80);
    expect(Math.max(0.015 * 10000 + interes + iva, 0.0125 * 20000)).toBeCloseTo(730);
    expect(t).toContain('= <b>$730</b>'); expect(t).toContain('= <b>$250</b>'); expect(t).toContain('los otros $580 son intereses e IVA');
    // 50 días: del 11 de marzo al 30 de abril
    expect((Date.UTC(2026, 3, 30) - Date.UTC(2026, 2, 11)) / 864e5).toBe(50);
    expect((Date.UTC(2026, 2, 30) - Date.UTC(2026, 2, 9)) / 864e5).toBe(21);
    // Préstamo de $12,000: seis abonos de $2,000; interés simple 12 % anual a 6 meses = $720
    expect(12000 / 6).toBe(2000); expect(12000 * 0.12 * 6 / 12).toBeCloseTo(720);
    expect(t).toContain('<b>$12,720</b>');
    // Tanda: 10 × $500 = $5,000; quien cobra en la semana 2 y deja de pagar deja un hueco de 8 × $500
    expect(10 * 500).toBe(5000); expect((10 - 2) * 500).toBe(4000);
    // Inventario de deudas: intereses de un mes = saldo × tasa ÷ 12
    const meses = [[8000, 0.70, '$466.67'], [3000, 0.45, '$112.50'], [15000, 0.35, '$437.50']];
    for (const [s, r, txt] of meses) { expect((s * r / 12).toFixed(2)).toBe(txt.slice(1).replace(',', '')); expect(t).toContain(txt); }
    expect(meses.reduce((a, [s, r]) => a + Math.round(s * r / 12 * 100) / 100, 0).toFixed(2)).toBe('1016.67');
    expect(t).toContain('$1,016.67');
    // Ahorro: 10 % de $4,000 = $400; 6 × $400 = $2,400; $3,000 ÷ 5 = $600; fondo 3 y 6 meses de $3,000
    expect(4000 * 0.10).toBe(400); expect(6 * 400).toBe(2400); expect(3000 / 5).toBe(600); expect(3 * 3000).toBe(9000); expect(6 * 3000).toBe(18000);
    // Aguinaldo: 15 × $400 = $6,000; $9,000 ÷ 30 = $300; 15 × $300 = $4,500; $6,000 ÷ 365 × 182 = $2,991.78; 30 × $117.31 = $3,519.30; $6,000 − $3,519.30 = $2,480.70
    expect(15 * 400).toBe(6000); expect(9000 / 30).toBe(300); expect(15 * 300).toBe(4500);
    expect((6000 / 365 * 182).toFixed(2)).toBe('2991.78'); expect((30 * 117.31).toFixed(2)).toBe('3519.30'); expect((6000 - 3519.30).toFixed(2)).toBe('2480.70');
    for (const txt of ['= <b>$6,000</b>', '= <b>$300</b>', '= <b>$4,500</b>', '= <b>$2,991.78</b>', '= <b>$3,519.30</b>', '= <b>$2,480.70</b>']) expect(t).toContain(txt);
    // Buen Fin: $6,000 ÷ 12 = $500; $700 + $500 = $1,200; $2,000 − $1,200 = $800; $5,500 − $5,200 = $300; 12 × $500 = $6,000;
    // $6,000 − $5,400 = $600; 12 × $575 = $6,900; $6,900 − $6,000 = $900
    expect(6000 / 12).toBe(500); expect(700 + 500).toBe(1200); expect(2000 - 1200).toBe(800); expect(5500 - 5200).toBe(300);
    expect(12 * 500).toBe(6000); expect(6000 - 5400).toBe(600); expect(12 * 575).toBe(6900); expect(6900 - 6000).toBe(900);
    for (const txt of ['= <b>$500</b>', '= <b>$1,200</b>', '= <b>$800</b>', '= <b>$300</b>', '12 × $500 = <b>$6,000</b>', '= <b>$600</b>', '= <b>$6,900</b>', '= <b>$900</b>']) expect(t).toContain(txt);
    // Presupuesto: 2 × $4,800 = $9,600; las nueve categorías suman $9,600 y cada quincena $4,800; 12 × $960 = $11,520;
    // 50 % de $9,600 = $4,800; necesidades $7,080; $7,080 − $4,800 = $2,280
    expect(2 * 4800).toBe(9600); expect(3000 + 2400 + 1200 + 960 + 600 + 300 + 180 + 700 + 260).toBe(9600);
    expect(1500 + 1200 + 600 + 480 + 600 + 350 + 70).toBe(4800); expect(1500 + 1200 + 600 + 480 + 300 + 180 + 350 + 190).toBe(4800);
    expect(360 / 2).toBe(180); expect(960 / 9600).toBe(0.1); expect(12 * 960).toBe(11520);
    expect(9600 * 0.5).toBe(4800); expect(3000 + 2400 + 1200 + 300 + 180).toBe(7080); expect(7080 - 4800).toBe(2280);
    for (const txt of ['2 × $4,800 = <b>$9,600</b>', '$260 = <b>$9,600</b>', '$9,600 − $9,600 = <b>$0</b>', '12 × $960 = <b>$11,520</b>', '50 % de $9,600 = <b>$4,800</b>', '$180 = <b>$7,080</b>', '$7,080 − $4,800 = <b>$2,280</b>']) expect(t).toContain(txt);
    // Fraude por WhatsApp: anticipo del 10 % de $20,000 = $2,000; más un «seguro» de $1,500 = $3,500
    expect(20000 * 0.10).toBe(2000); expect(2000 + 1500).toBe(3500);
    for (const txt of ['10 % de $20,000 = <b>$2,000</b>', '$2,000 + $1,500 = <b>$3,500</b>']) expect(t).toContain(txt);
    // Buró de crédito: 400 UDIS cae en el tramo de 24 meses (marzo 2025 → marzo 2027); 1,200 UDIS, en 72 (→ marzo 2031)
    expect(400 > 25 && 400 <= 500).toBe(true); expect(2025 + 24 / 12).toBe(2027); expect(1200 > 1000).toBe(true); expect(2025 + 72 / 12).toBe(2031);
    for (const txt of ['Marzo de 2025 + 24 meses = <b>marzo de 2027</b>', 'marzo de 2025 + 72 meses = <b>marzo de 2031</b>']) expect(t).toContain(txt);
    // ISR 2026 (tarifa mensual del art. 96, Anexo 8 RMF 2026) y subsidio para el empleo (15.02 % × UMA mensual 3,566.22 = 535.65)
    const TARIFA = [[0.01, 0, 1.92], [844.60, 16.22, 6.40], [7168.52, 420.95, 10.88], [12598.03, 1011.68, 16.00], [14644.65, 1339.14, 17.92], [17533.65, 1856.84, 21.36], [35362.84, 5665.16, 23.52]];
    const isr = x => { const [li, c, tasa] = TARIFA.filter(f => x >= f[0]).pop(); return Math.round((c + (x - li) * tasa / 100) * 100) / 100; };
    const sub = Math.round(3566.22 * 0.1502 * 100) / 100;
    expect(sub).toBe(535.65);
    expect(isr(10000)).toBe(729.02); expect((isr(10000) - sub).toFixed(2)).toBe('193.37');
    for (const [x, v] of [[12000, '946.62'], [15000, '1402.82'], [18000, '1956.45'], [20000, '2383.65'], [25000, '3451.65']]) { expect(isr(x).toFixed(2)).toBe(v); expect(x).toBeGreaterThan(11492.66); }
    for (const txt of ['<b>$193.37</b>', '<b>$946.62</b>', '<b>$1,402.82</b>', '<b>$1,956.45</b>', '<b>$2,383.65</b>', '<b>$3,451.65</b>']) expect(t).toContain(txt);
    // Neto de Mariana: $10,000 ÷ 30.4 = $328.95; × 1.0493 = $345.17; × 2.375 % = $8.20; × 30 = $246.00; neto $9,560.63
    expect((10000 / 30.4).toFixed(2)).toBe('328.95'); expect((328.95 * 1.0493).toFixed(2)).toBe('345.17'); expect(345.17).toBeLessThan(3 * 117.31);
    expect((345.17 * 0.02375).toFixed(2)).toBe('8.20'); expect((30 * 8.20).toFixed(2)).toBe('246.00'); expect((10000 - 193.37 - 246).toFixed(2)).toBe('9560.63');
    expect((0.25 + 0.375 + 0.625 + 1.125).toFixed(3)).toBe('2.375'); expect((383 / 365).toFixed(4)).toBe('1.0493');
    for (const txt of ['= <b>$328.95</b>', '= <b>$729.02</b>', '= <b>$535.65</b>', '= <b>$345.17</b>', '30 × $8.20 = <b>$246.00</b>', '= <b>$9,560.63</b>']) expect(t).toContain(txt);
    // Tope del subsidio: $11,400 → ISR $881.34 − $535.65 = $345.69, quedan $11,054.31; $11,600 → $903.10, quedan $10,696.90; diferencia $357.41
    expect(isr(11400)).toBe(881.34); expect((881.34 - sub).toFixed(2)).toBe('345.69'); expect((11400 - 345.69).toFixed(2)).toBe('11054.31');
    expect(isr(11600)).toBe(903.10); expect((11600 - 903.10).toFixed(2)).toBe('10696.90'); expect((11054.31 - 10696.90).toFixed(2)).toBe('357.41');
    expect((12000 - 946.62).toFixed(2)).toBe('11053.38');
    for (const txt of ['= <b>$345.69</b>', '= <b>$11,054.31</b>', '= <b>$903.10</b>', '= <b>$10,696.90</b>', '<b>$357.41 menos</b>', '= <b>$11,053.38</b>']) expect(t).toContain(txt);
    // Fondo de emergencia (Dani): gastos 2,400 + 2,000 + 900 + 400 + 300 = 6,000; 3 y 6 meses; aguinaldo 9,000 ÷ 30 × 15 = 4,500;
    // 2 × 750 = 1,500 al mes; (6,000 − 3,000) ÷ 1,500 = 2 meses; (18,000 − 3,000) ÷ 1,500 = 10; reparto 3,000 / 15,000; 2,400 ÷ 1,500 = 1.6
    expect(2400 + 2000 + 900 + 400 + 300).toBe(6000); expect(3 * 6000).toBe(18000); expect(6 * 6000).toBe(36000);
    expect(9000 / 30 * 15).toBe(4500); expect(4500 - 3000).toBe(1500); expect(2 * 750).toBe(1500);
    expect((6000 - 3000) / 1500).toBe(2); expect((18000 - 3000) / 1500).toBe(10); expect(6000 / 2).toBe(3000); expect(18000 - 3000).toBe(15000); expect(2400 / 1500).toBe(1.6);
    // Protección en pesos con la UDI del DOF al 18-12-2026 (8.985071): 25 mil UDIS ≈ 224 mil; 400 mil UDIS ≈ 3.59 millones
    expect(Math.floor(25000 * 8.985071 / 1000)).toBe(224); expect((400000 * 8.985071 / 1e6).toFixed(2)).toBe('3.59');
    for (const txt of ['$300 = <b>$6,000</b>', '3 × $6,000 = <b>$18,000</b>', '6 × $6,000 = <b>$36,000</b>', '$9,000 ÷ 30 × 15 = <b>$4,500</b>', '2 × $750 = <b>$1,500</b>',
      '($6,000 − $3,000) ÷ $1,500 = <b>2 meses</b>', '($18,000 − $3,000) ÷ $1,500 = <b>10 meses</b>', '$6,000 ÷ 2 = <b>$3,000</b>', '$18,000 − $3,000 = <b>$15,000</b>', '$2,400 ÷ $1,500 = <b>1.6 meses</b>',
      'unos 224 mil pesos', 'unos 3.59 millones de pesos']) expect(t).toContain(txt);
    // Cetes (Sofía): $5,000 a 6 % por 28 días ÷ 360 = 23.33; ISR 0.68 % × 28 ÷ 365 = 2.61; neto 20.72; un año a 6.5 %: 328.61 − 33.91 = 294.70
    const g = (c, t, d) => Math.round(c * t * d / 360 * 100) / 100, isrC = (c, d) => Math.round(c * 0.0068 * d / 365 * 100) / 100;
    expect(g(5000, 0.06, 28)).toBe(23.33); expect(isrC(5000, 28)).toBe(2.61); expect((23.33 - 2.61).toFixed(2)).toBe('20.72');
    expect(g(5000, 0.065, 364)).toBe(328.61); expect(isrC(5000, 364)).toBe(33.91); expect((328.61 - 33.91).toFixed(2)).toBe('294.70');
    for (const txt of ['28 ÷ 360 = <b>$23.33</b>', '28 ÷ 365 = <b>$2.61</b>', '$23.33 − $2.61 = <b>$20.72</b>', '364 ÷ 360 = <b>$328.61</b>', '364 ÷ 365 = <b>$33.91</b>', '$328.61 − $33.91 = <b>$294.70</b>']) expect(t).toContain(txt);
    // Tabla de Cetes a 6 %: ganancia, ISR y neto en 28 días; neto en 364 días
    for (const [c, ga, is, ne, an] of [[1000, '4.67', '0.52', '4.15', '53.89'], [10000, '46.67', '5.22', '41.45', '538.86'], [100000, '466.67', '52.16', '414.51', '5388.53']]) {
      expect(g(c, 0.06, 28).toFixed(2)).toBe(ga); expect(isrC(c, 28).toFixed(2)).toBe(is); expect((g(c, 0.06, 28) - isrC(c, 28)).toFixed(2)).toBe(ne);
      expect((g(c, 0.06, 364) - isrC(c, 364)).toFixed(2)).toBe(an);
      const fmt = v => '$' + Number(v).toLocaleString('en-US', { minimumFractionDigits: 2 });
      for (const v of [ga, is, ne, an]) expect(t).toContain(fmt(v));
    }
    // Límite exprés: 3,000 UDIS × 8.985071 ≈ 26,955 pesos («casi 27 mil»)
    expect(Math.round(3000 * 8.985071)).toBe(26955); expect(t).toContain('casi 27 mil pesos');
    // Reto de 52 semanas: total = base × 1,378; primera mitad = base × 351; semanas 49 a 52 = base × 202 (CONDUSEF: 13,780 con base 10)
    const sum = (a, b) => { let s = 0; for (let n = a; n <= b; n++) s += n; return s; };
    expect(sum(1, 52)).toBe(1378); expect(sum(1, 26)).toBe(351); expect(sum(27, 52)).toBe(1027); expect(sum(49, 52)).toBe(202); expect(sum(1, 30)).toBe(465);
    expect(10 * 1378).toBe(13780); expect(Math.round(13780 / 52)).toBe(265); expect(1027 / 1378).toBeGreaterThan(0.74);
    for (const txt of ['8 × 1,378 = <b>$11,024</b>', '8 × 351 = <b>$2,808</b>', '8 × 1,027 = <b>$8,216</b>', '8 × 202 = <b>$1,616</b>', '8 × 52 = <b>$416</b>',
      '$10,000 ÷ 52 = 192.31', '52 × $193 = <b>$10,036</b>']) expect(t).toContain(txt);
    expect(Math.ceil(10000 / 1378)).toBe(8); expect(52 * 193).toBe(10036); expect((10000 / 52).toFixed(2)).toBe('192.31');
    const reto = ARTICULOS_FINANZAS.find(x => x.slug === 'reto-de-ahorro-52-semanas').secciones.map(y => y.html).join(' ');
    for (const txt of ['<td>520</td><td>13,780</td>', '<td>260</td><td>3,510</td>', '<b>68,900</b>', '<b>137,800</b>', '<td>416</td><td><b>11,024</b></td>', '<td>1,924</td><td><b>50,986</b></td>']) expect(reto).toContain(txt);
    // Fechas: el lunes 4 de enero de 2027 + 51 semanas = 27 de diciembre de 2027 (la semana 52 termina el domingo 2 de enero de 2028); la 49 empieza el 6 de diciembre
    const lunes = new Date(Date.UTC(2027, 0, 4)); expect(lunes.getUTCDay()).toBe(1);
    const sem = n => new Date(lunes.getTime() + (n - 1) * 7 * 864e5).toISOString().slice(0, 10);
    expect(sem(49)).toBe('2027-12-06'); expect(new Date(Date.UTC(2027, 0, 4 + 52 * 7 - 1)).toISOString().slice(0, 10)).toBe('2028-01-02');
    for (const txt of ['= <b>$400</b>', '= <b>$2,400</b>', '= <b>$600</b>', '= <b>$9,000</b>', '= <b>$18,000</b>']) expect(t).toContain(txt);
  });

  it('se enlazan entre sí («Sigue leyendo» con tres de las otras) y se pueden compartir por WhatsApp y Facebook', async () => {
    for (const x of ARTICULOS_FINANZAS) {
      const ruta = rutaArticuloFinanzas(x), html = await (await pedir(ruta)).text();
      const sigue = html.split('class="lr-sigue"')[1].split('</section>')[0];
      const enlazadas = RUTAS.filter(r => r !== ruta && sigue.includes(`href="${r}"`));
      expect(enlazadas.length, ruta).toBe(Math.min(3, RUTAS.length - 1));
      expect(html).toContain(encodeURIComponent(`https://vorka.mx${ruta}?utm_source=whatsapp&utm_medium=compartir&utm_campaign=learn`));
      expect(html).toContain(`facebook.com/sharer/sharer.php?u=${encodeURIComponent(`https://vorka.mx${ruta}?utm_source=facebook`)}`);
    }
  });

  it('todos los enlaces internos existen (sin redirecciones) y las anclas apuntan a algo', async () => {
    const vistos = new Map();
    for (const ruta of TODAS) {
      const html = await (await pedir(ruta)).text();
      for (const [, l] of html.matchAll(/href="(\/(?:learn|tienda|simulador-)[^"#?]*)(?:[#?][^"]*)?"/g)) {
        if (/^\/tienda\/estilos\.css/.test(l)) continue;
        if (!vistos.has(l)) vistos.set(l, (await pedir(l)).status);
        expect(vistos.get(l), `${ruta} → ${l}`).toBe(200);
      }
      for (const [, id] of principal(html).matchAll(/href="#([a-z0-9-]+)"/g)) expect(html, `${ruta} #${id}`).toContain(`id="${id}"`);
    }
  });

  it('índice /learn/finanzas/, portada /learn/ y menú de Learn incluyen la sección', async () => {
    const r = await pedir(RUTA_FINANZAS);
    expect(r.status).toBe(200);
    const ind = await r.text();
    expect(ind).toContain(`<link rel="canonical" href="https://vorka.mx${RUTA_FINANZAS}">`);
    expect(meta(ind, /<title>([^<]*)<\/title>/)).toBe(tituloIndiceFinanzas());
    expect(tituloIndiceFinanzas().length).toBeLessThanOrEqual(60);
    expect(FINANZAS.indice.descripcion.length).toBeLessThanOrEqual(155);
    expect(ind.match(/<h1[\s>]/g) || []).toHaveLength(1);
    expect(jsonLd(ind).map(d => d['@type'])).toEqual(['CollectionPage', 'BreadcrumbList']);
    for (const x of RUTAS) expect(ind).toContain(`href="${x}"`);
    expect(principal(ind)).not.toMatch(/\$\s?\d|\/tienda\//);
    const portada = await (await pedir('/learn/')).text();
    expect(portada).toContain(`class="lr-mos-t"><b>${FINANZAS.nombre}</b>`);
    expect(portada).toContain(`href="${RUTA_FINANZAS}"`);
    for (const x of RUTAS) expect(portada).toContain(`href="${x}"`);
    const lista = jsonLd(portada)[0].mainEntity.itemListElement.map(i => i.url);
    expect(lista).toHaveLength(articulos().length);
    expect(lista.length).toBeGreaterThanOrEqual(GUIAS.length + 4);
    for (const x of RUTAS) expect(lista).toContain(`https://vorka.mx${x}`);
    // El menú de Learn liga a Finanzas en todas las páginas de Learn, también en las guías de exámenes
    expect(cabecera(await (await pedir(rutaGuia(GUIAS[0]))).text())).toContain('href="/learn/finanzas/"><span class="lr-m-ico">');
  });

  it('están en el sitemap de Learn (y no en el de la tienda)', async () => {
    const mapa = await (await pedir('/learn/sitemap.xml')).text();
    for (const x of TODAS) expect(mapa).toContain(`<loc>https://vorka.mx${x}</loc>`);
    expect(await (await pedir('/tienda/sitemap.xml')).text()).not.toContain('/learn/finanzas/');
  });

  it('sin barra final redirige; un artículo que no existe no se inventa; solo GET y HEAD', async () => {
    const r = await pedir(RUTAS[0].slice(0, -1));
    expect(r.status).toBe(301);
    expect(r.headers.get('location')).toBe(`https://vorka.mx${RUTAS[0]}`);
    expect((await pedir('/learn/finanzas')).headers.get('location')).toBe('https://vorka.mx/learn/finanzas/');
    expect((await pedir('/learn/finanzas/no-existe/')).status).not.toBe(200);
    expect((await pedir('/learn/paa/como-salir-de-deudas/')).status).not.toBe(200);
    expect((await pedir(RUTAS[0], 'POST')).status).not.toBe(200);
  });
});

describe('Vorka Learn › Finanzas personales: anuncios', () => {
  it('apagados por defecto: sin script, espacios ni dominios de Google en el HTML ni en la CSP', async () => {
    for (const ruta of TODAS) {
      const r = await pedir(ruta);
      const html = await r.text();
      expect(html, ruta).not.toMatch(/adsbygoogle|lr-anuncio"|data-ad-slot|Publicidad/);
      expect(html, ruta).not.toMatch(DOMINIOS_GOOGLE);
      expect(r.headers.get('content-security-policy'), ruta).not.toMatch(DOMINIOS_GOOGLE);
    }
  });

  it('encendidos: los mismos espacios que las guías (intro, mitad y final antes del llamado; uno en el índice)', async () => {
    const e = { ...env, ...AD_ENV };
    for (const ruta of RUTAS) {
      const html = await (await pedir(ruta, 'GET', e)).text();
      for (const lugar of ['intro', 'mitad', 'final']) expect(html, `${ruta} ${lugar}`).toContain(`data-lugar="${lugar}"`);
      expect(html.match(/<ins class="lr-ins"/g), ruta).toHaveLength(3);
      expect(html.indexOf('data-lugar="final"')).toBeLessThan(html.indexOf('class="lr-final"'));
    }
    const ind = await (await pedir(RUTA_FINANZAS, 'GET', e)).text();
    expect(ind.match(/<ins class="lr-ins"/g)).toHaveLength(1);
  });
});
