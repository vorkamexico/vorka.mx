import { describe, it, expect, beforeEach } from 'vitest';
import { d1 } from './d1.js';
import worker from '../src/index.js';

let env;
const pedir = (ruta, headers = {}) => worker.fetch(new Request(`https://vorka.mx${ruta}`, { headers }), env);
const eventos = tipo => env.DB.raw.prepare('SELECT * FROM events WHERE tipo = ?').all(tipo);

beforeEach(() => {
  env = { DB: d1(), SITE_URL: 'https://vorka.mx' };
  env.DB.raw.exec("UPDATE products SET activo = 1; INSERT INTO affiliates (code, nombre, comision_pct, activo) VALUES ('ANA', 'Ana', 20, 1), ('OFF', 'Off', 10, 0);");
});

describe('/tienda (catálogo)', () => {
  it('lista los productos activos desde D1 con su precio', async () => {
    const r = await pedir('/tienda/');
    expect(r.status).toBe(200);
    const html = await r.text();
    expect(html).toContain('href="/tienda/de-idea-a-proyecto/"');
    expect(html).toContain('$279 MXN');
    expect(html).toContain('"@type":"ItemList"');
    expect(html).toContain('<link rel="canonical" href="https://vorka.mx/tienda/">');
  });

  it('la vitrina: blanca y centrada (sin foto), 2 botones, líneas con su número, confianza, un solo catálogo con buscador y filtros, máximo 3 por fila', async () => {
    const html = await (await pedir('/tienda/')).text();
    expect(html).toMatch(/class="t-hero v-hero( v-temp)?( v-navidad)?"/);
    expect(html).not.toContain('t-hero-foto');                        // sin la foto oscura de la ciudad
    expect(html).toContain('Ver el catálogo');
    expect(html).toContain('Pregúntanos por WhatsApp');
    expect(html).toContain('class="v-h1"');
    // ¿Qué necesitas? es el título del catálogo, con sus filtros (ya no se repiten arriba en la portada)
    expect(html).not.toContain('class="v-lineas"');
    expect(html).toContain('<h2 class="h2">¿Qué necesitas?</h2>');
    expect(html).toContain('<a href="#conocerte" data-f="conocerte">Conócete</a>');
    // «Para tu examen»: cada simulador con su tarjeta, que el filtro y el buscador también encuentran
    expect(html).toMatch(/class="ts-sim" data-linea="examenes" data-l="examenes" data-buscar="simulador paa /);
    expect(html).toContain('class="v-conf-g"');
    expect(html).toContain('class="v-pagos"');                         // formas de pago a la vista en el hero
    // productos reales en el hero; en Navidad, Vorka Wolf con su arbolito, nieve y el fondo que se difumina abajo
    if (html.includes('v-navidad"')) { expect(html).toContain('navidad-vorka-wolf-base.webp'); expect(html).toContain('class="v-mano"'); expect(html).toContain('class="v-nieve"');
      // el regalo: globito (oculto sin JS), las 4 preguntas y NAVIDAD15
      expect(html).toContain('id="v-globo" hidden'); expect(html).toContain('<dialog class="v-regalo"'); expect(html).toContain('<code>NAVIDAD15</code>');
      expect(html.match(/data-perfil="/g).length).toBe(4); }
    else expect(html).toMatch(/class="v-arte"><a href="#examenes"/);
    for (const t of ['Entrega inmediata', 'Pago protegido', 'Tarjeta u OXXO', 'Personas reales']) expect(html).toContain(`<b>${t}</b>`);
    expect(html).toContain('grid-template-columns:repeat(4,minmax(0,1fr))');   // compacto: 4 por fila en compu
    expect(html).toContain('grid-template-columns:116px minmax(0,1fr)');        // y en celular, foto chica al lado del texto
    expect(html).not.toContain('class="t-card-mas"');   // tarjeta limpia: precio y «Agregar al carrito»
    // buscador del catálogo (oculto sin JavaScript), con el texto de cada tarjeta sin acentos y mensaje si no hay resultados
    expect(html).toContain('<label class="t-buscar" hidden>');
    expect(html).toMatch(/class="t-card" data-linea="conocerte" data-l="examenes" data-buscar="[^"]*educacion/);
    expect(html).toContain('id="sin-resultados" hidden');
    // menú claro (ya no va sobre una foto), con lupa y cuenta; WhatsApp flotante
    expect(html).not.toContain('<header class="nav t-navs oscuro">');
    expect(html).toContain('href="/tienda/#buscar" aria-label="Buscar en la tienda"');
    expect(html).toContain('class="t-wa" href="https://wa.me/528117804869?text=');
    // categorías y catálogo eran lo mismo: queda un solo catálogo (las líneas se eligen arriba o en los filtros)
    expect(html).not.toContain('id="categorias"');
    expect(html).not.toContain('t-bento');
    expect(html).toContain('class="t-puntos-banda" href="/tienda/puntos/"');
    // menú propio de la tienda con la pastilla destacada
    for (const l of ['Inicio', 'Catálogo', 'Puntos', 'Contacto']) expect(html).toContain(`>${l}</a>`);
    expect(html).toContain('class="btn acento t-pastilla" href="/tienda/puntos/"');
    // las portadas se declaran con su proporción real (4:3)
    expect(html).toContain('width="1600" height="1200"');
    expect(html).toContain('<a class="ts-sim-a" href="/simulador-paa/">');
    expect(html).toContain('class="t-filtros"');
    expect(html).toContain('"@type":"FAQPage"');
    // Cada producto aparece una sola vez como tarjeta
    expect(html.match(/<a class="ts-sim-a" href="\/simulador-paa\/">/g)).toHaveLength(1);
    expect(html).toContain('id="productos"');
  });

  it('"Todo" va separado por línea: cada grupo con su título, sus tarjetas y su ancla para los filtros', async () => {
    const html = await (await pedir('/tienda/')).text();
    const grupos = [...html.matchAll(/<section class="t-grupo" data-linea="([^"]+)" id="([^"]+)"/g)];
    expect(grupos.length).toBeGreaterThan(1);
    for (const [, linea, id] of grupos) expect(linea).toBe(id);
    // Por necesidad: los simuladores para tu examen; tests, liderazgo y Ruta de Impacto para conocerte (con su línea en data-l)
    expect(html).toContain('<h3 class="t-grupo-h" id="g-examenes">Para tu examen de admisión</h3>');
    expect(html).toContain('<h3 class="t-grupo-h" id="g-conocerte">Para conocerte y decidir</h3>');
    expect(html).toMatch(/class="t-card" data-linea="conocerte" data-l="examenes"[^>]*>\s*<a class="t-card-img" href="\/tienda\/ruta-de-impacto\/"/);
    // Negocio Completo sale una sola vez en «Para tu negocio»
    const neg = html.match(/<section class="t-grupo" data-linea="negocios"[\s\S]*?<\/section>/)[0];
    // Vuelve va primero con su cinta «Recomendado»; Negocio Completo justo después
    expect([...neg.matchAll(/class="t-card-img" href="([^"]+)"/g)].map(m => m[1]).slice(0, 2)).toEqual(['/tienda/vuelve/', '/tienda/negocio-completo/']);
    expect(neg).toContain('<span class="t-card-cinta">Recomendado</span>');
    expect(html.match(/class="t-card-img" href="\/tienda\/negocio-completo\/"/g)).toHaveLength(1);
    // un cupón por línea (#examenes) filtra también por la línea original de cada tarjeta
    expect(html).toContain('c.dataset.l===linea');
    // cada tarjeta queda dentro del grupo de su línea, y el filtro oculta los grupos vacíos
    for (const [bloque, linea] of html.matchAll(/<section class="t-grupo" data-linea="([^"]+)"[\s\S]*?<\/section>/g))
      for (const [, l] of bloque.matchAll(/class="t-card" data-linea="([^"]+)"/g)) expect(l).toBe(linea);
    expect(html).toContain("querySelectorAll('.t-grupo')");
  });

  it('sin productos activos muestra un estado vacío', async () => {
    env.DB.raw.exec('UPDATE products SET activo = 0');
    const html = await (await pedir('/tienda')).text();
    expect(html).toContain('Muy pronto');
    expect(html).not.toContain('de-idea-a-proyecto');
  });

  it('el precio sale de la base: cambiarlo cambia la página', async () => {
    env.DB.raw.exec('UPDATE products SET precio_centavos = 34900');
    expect(await (await pedir('/tienda/')).text()).toContain('$349 MXN');
  });
});

describe('/tienda/<slug> (página de venta)', () => {
  it('muestra titular, qué incluye, para quién, FAQ, precio y formulario', async () => {
    const r = await pedir('/tienda/de-idea-a-proyecto/');
    expect(r.status).toBe(200);
    const html = await r.text();
    expect(html).toContain('De la idea al proyecto, paso a paso');
    expect(html).toContain('Qué incluye');
    expect(html).toContain('Te sirve si…');
    expect(html).toContain('Preguntas frecuentes');
    // pestañas solo con lo que existe y el pago protegido junto al botón
    expect(html).toContain('role="tablist"');
    expect(html).toContain('id="tab-descripcion"');
    expect(html).toContain('id="tab-preguntas"');
    expect(html).toContain('Pago 100% protegido');
    expect(html).toContain('<button class="btn acento" type="submit" id="btn-compra">');
    expect(html).toContain('id="form-compra" method="post" action="/api/checkout"');
    expect(html).toContain('name="terminos"');
    expect(html).toContain('id="barra-compra"');
    expect(html).toContain('<meta property="og:title"');
  });

  it('JSON-LD Product / Offer con precio y moneda', async () => {
    const html = await (await pedir('/tienda/de-idea-a-proyecto')).text();
    const lds = JSON.parse(html.match(/<script type="application\/ld\+json">(.*?)<\/script>/)[1]);
    const ld = lds.find(x => x['@type'] === 'Product');
    expect(ld.offers).toMatchObject({ '@type': 'Offer', price: '279.00', priceCurrency: 'MXN', availability: 'https://schema.org/InStock',
      url: 'https://vorka.mx/tienda/de-idea-a-proyecto/', seller: { '@type': 'Organization', name: 'Vorka México', url: 'https://vorka.mx' } });
    expect(ld.offers.hasMerchantReturnPolicy).toBeUndefined();   // la política es condicional: no se publica (ver src/seo.js)
    expect(ld.aggregateRating).toBeUndefined();                    // sin reseñas aprobadas, nada de calificación
    const migas = lds.find(x => x['@type'] === 'BreadcrumbList');
    expect(migas.itemListElement.map(x => [x.position, x.name, x.item])).toEqual([[1, 'Inicio', 'https://vorka.mx/'], [2, 'Tienda', 'https://vorka.mx/tienda/'],
      [3, ld.name, 'https://vorka.mx/tienda/de-idea-a-proyecto/']]);
  });

  it('producto inactivo o inexistente → 404', async () => {
    expect((await pedir('/tienda/no-existe/')).status).toBe(404);
    env.DB.raw.exec('UPDATE products SET activo = 0');
    expect((await pedir('/tienda/de-idea-a-proyecto/')).status).toBe(404);
  });

  it('muestra el error que regresa el checkout sin JavaScript', async () => {
    const html = await (await pedir('/tienda/de-idea-a-proyecto?error=Escribe%20tu%20nombre.')).text();
    expect(html).toMatch(/<p class="t-error" id="error-compra" role="alert">Escribe tu nombre\.<\/p>/);
  });

  it('registra view_product, pero no para bots', async () => {
    await pedir('/tienda/de-idea-a-proyecto/', { 'user-agent': 'Mozilla/5.0 (iPhone)' });
    await pedir('/tienda/de-idea-a-proyecto/', { 'user-agent': 'Googlebot/2.1' });
    expect(eventos('view_product')).toHaveLength(1);
  });

  it('el script inline lleva el nonce de la CSP', async () => {
    const r = await pedir('/tienda/de-idea-a-proyecto/');
    const nonce = r.headers.get('content-security-policy').match(/'nonce-([^']+)'/)[1];
    expect(await r.text()).toContain(`<script nonce="${nonce}">(function(){`);
  });
});

describe('afiliados (?ref=)', () => {
  it('código activo → cookie vorka_ref de 30 días y queda en el formulario', async () => {
    const r = await pedir('/tienda/de-idea-a-proyecto/?ref=ana');
    const c = r.headers.get('set-cookie');
    expect(c).toContain('vorka_ref=ANA');
    expect(c).toContain(`Max-Age=${30 * 86400}`);
    expect(c).toMatch(/HttpOnly/);
    expect(await r.text()).toContain('name="ref" value="ANA"');
    expect(eventos('view_product')[0].ref_code).toBe('ANA');
  });

  it('también desde el catálogo', async () => {
    expect((await pedir('/tienda/?ref=ANA')).headers.get('set-cookie')).toContain('vorka_ref=ANA');
  });

  it('código inactivo o inexistente → sin cookie', async () => {
    expect((await pedir('/tienda/?ref=OFF')).headers.get('set-cookie')).toBeNull();
    expect((await pedir('/tienda/?ref=NADA')).headers.get('set-cookie')).toBeNull();
    expect((await pedir('/tienda/?ref=<script>')).headers.get('set-cookie')).toBeNull();
  });
});

describe('sitemap de la tienda', () => {
  it('incluye catálogo y productos activos', async () => {
    const xml = await (await pedir('/tienda/sitemap.xml')).text();
    expect(xml).toContain('<loc>https://vorka.mx/tienda/</loc>');
    expect(xml).toContain('<loc>https://vorka.mx/tienda/de-idea-a-proyecto/</loc>');
  });
});

describe('rutas que no deben chocar', () => {
  it('/tienda/gracias no se trata como producto', async () => {
    expect(await (await pedir('/tienda/gracias?order=nada')).text()).toContain('No encontramos esa orden');
  });
});

describe('estilos de la tienda', () => {
  it('el Worker sirve tienda.css y las páginas lo enlazan con versión', async () => {
    const r = await pedir('/tienda/estilos.css');
    expect(r.headers.get('content-type')).toContain('text/css');
    expect(await r.text()).toContain('.t-prod');
    expect(await (await pedir('/tienda/')).text()).toMatch(/href="\/tienda\/estilos\.css\?v=[a-z0-9]+"/);
  });
});

describe('Comunidad Vorka', () => {
  it('las páginas públicas invitan al canal de WhatsApp y a Instagram; el carrito no', async () => {
    for (const r of ['/tienda/', '/simulador-paa/tec-de-monterrey/', '/simulador-unam/aciertos/medico-cirujano/']) {
      const h = await (await pedir(r)).text();
      expect(h, r).toContain('class="t-comunidad"');
      expect(h, r).toContain('https://whatsapp.com/channel/0029VbCGm5h3gvWWoDrohp1p');
      expect(h, r).toContain('https://www.instagram.com/vorka.mx/');
    }
    expect(await (await pedir('/tienda/carrito/')).text()).not.toContain('class="t-comunidad"');
  });
});

describe('testimonios', () => {
  it('salen en la tienda y en el simulador PAA con las estrellas que dieron, sin meterlos al JSON-LD', async () => {
    env.DB.raw.exec("UPDATE products SET activo = 1");
    expect(await (await pedir('/tienda/')).text()).toContain('class="ts-fr"');   // en la portada, franja compacta
    for (const r of ['/simulador-paa/tec-de-monterrey/']) {
      const h = await (await pedir(r)).text();
      expect(h, r).toContain('class="ts-tes"');
      expect(h, r).toContain('<b>Edwin</b>Compró el Simulador PAA');
      expect(h, r).toContain('aria-label="5 de 5 estrellas"');
    }
    // en la página del simulador, Edwin sale en «Reseñas» (compra verificada) y no se repite como testimonio
    expect(await (await pedir('/simulador-paa/')).text()).not.toContain('<b>Edwin</b>Compró el Simulador PAA');
    const paa = await (await pedir('/simulador-paa/')).text();
    expect(paa).not.toContain('"aggregateRating"');   // los testimonios solos no generan calificación (en pruebas no hay reseñas aprobadas)
  });
});
