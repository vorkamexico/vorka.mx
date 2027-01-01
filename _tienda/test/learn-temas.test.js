// Vorka Learn › secciones de tema hechas con src/learn/tema.js: «Negocio pequeño» (/learn/negocio/) y «Elegir tu camino»
// (/learn/camino/). Mismas verificaciones que Finanzas personales (test/learn-finanzas.test.js): SEO, JSON-LD, fuentes
// oficiales, «Actualizado», un solo llamado final al producto correcto, ejemplos marcados, compartir, «Sigue leyendo»,
// enlaces internos, índice, portada, sitemap y anuncios apagados.
import { describe, it, expect, beforeEach } from 'vitest';
import { d1 } from './d1.js';
import worker from '../src/index.js';
import { NEGOCIO, ARTICULOS_NEGOCIO, TEMA_NEGOCIO, AVISO_NEGOCIO } from '../src/learn-negocio.js';
import { CAMINO, ARTICULOS_CAMINO, TEMA_CAMINO } from '../src/learn-camino.js';
import { FIESTAS, ARTICULOS_FIESTAS, TEMA_FIESTAS, AVISO_FIESTAS } from '../src/learn-fiestas.js';
import { secciones } from '../src/learn/datos.js';
import { buscarGuias } from '../src/learn/extra.js';
import { existsSync } from 'node:fs';

const ESTATICAS = new Set(['/voluntariado/']);

let env;
const pedir = (ruta, metodo = 'GET', e = env) => worker.fetch(new Request(`https://vorka.mx${ruta}`, { method: metodo, redirect: 'manual' }), e);
beforeEach(() => { env = { DB: d1(), SITE_URL: 'https://vorka.mx', DOWNLOAD_TOKEN_SECRET: 's'.repeat(64) }; env.DB.raw.exec('UPDATE products SET activo = 1'); });

const desescapar = t => t.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>');
const meta = (html, re) => desescapar((html.match(re) || [])[1] || '');
const jsonLd = html => [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].flatMap(m => JSON.parse(m[1]));
const principal = html => html.split('<main')[1].split('</main>')[0];
const cabecera = html => html.split('<header')[1].split('</header>')[0];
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
const DOMINIOS_GOOGLE = /googlesyndication|doubleclick|adtrafficquality|adservice\.google|googletagservices|fundingchoices/;
const AD_ENV = { ADSENSE_CLIENT: 'ca-pub-1234567890123456', ADSENSE_SLOTS: 'intro:1111111111,mitad:2222222222,final:3333333333,indice:4444444444' };

const TEMAS = [
  { S: NEGOCIO, X: ARTICULOS_NEGOCIO, T: TEMA_NEGOCIO, n: 5,
    // Fuentes oficiales: INEGI, leyes en diputados.gob.mx, PROFECO y el SAT en gob.mx, el portal del SAT y el DOF
    oficiales: /^https:\/\/(www\.inegi\.org\.mx|www\.diputados\.gob\.mx|www\.gob\.mx\/(profeco|sat|cms\/uploads\/attachment\/file\/1046285)|www\.sat\.gob\.mx|wwwmat\.sat\.gob\.mx|dof\.gob\.mx)\//,
    llamado: { 'como-hacer-que-tus-clientes-regresen': '/tienda/vuelve/', 'como-dejar-de-perder-citas': '/tienda/agenda/',
      'como-vender-por-catalogo': '/tienda/vende/', 'como-organizar-un-evento-y-cobrar-entradas': '/tienda/brindi/#eventos-abiertos',
      'como-darse-de-alta-en-el-sat-por-primera-vez': '/tienda/clara/' },
    // Lo que cada llamado debe decir (y no prometer), leído de la ficha de cada app
    dice: { '/tienda/vuelve/': [/Apple Wallet/, /No manda WhatsApp/], '/tienda/agenda/': [/todavía no manda WhatsApp automáticos/, /lo mandas tú/],
      '/tienda/vende/': [/no mueve dinero, no presta y no cobra por ti/, /gratis con hasta 10 clientas/i], '/tienda/brindi/#eventos-abiertos': [/no cobra comisión/, /te paga directo a ti/, /gratis hasta 30 personas/i],
      '/tienda/clara/': [/no es un banco, no mueve dinero/, /no presenta declaraciones ni hace facturas/, /no da asesoría financiera ni fiscal/] },
    aviso: AVISO_NEGOCIO, sinPesos: true },
  { S: CAMINO, X: ARTICULOS_CAMINO, T: TEMA_CAMINO, n: 44,
    oficiales: /^https:\/\/(www\.gob\.mx\/(public\/tramites|becasbenitojuarez|sep|sat|imss|curp|stps|presidencia|profedet|consar|pensionissste|defensa|condusef|profeco|gncertmx|conasama|conasami|cms\/uploads\/attachment\/file\/(1047249|1041076|1119691|850665|1030919)|segob|segob%7Crenapo)|www\.sat\.gob\.mx|www\.consar\.gob\.mx|comparacarreras\.imco\.org\.mx|repositorio\.dgae\.unam\.mx|oferta\.unam\.mx|admision\.uam\.mx|uacm\.edu\.mx|www\.diputados\.gob\.mx|www\.empleo\.gob\.mx|ciesas\.edu\.mx|www\.fca\.unam\.mx|secihti\.mx|comexus\.org\.mx|www\.dof\.gob\.mx|dof\.gob\.mx|www\.gob\.mx\/sep|www\.programasparaelbienestar\.gob\.mx|revista\.condusef\.gob\.mx|ine\.mx|centralelectoral\.ine\.mx|repositoriodocumental\.ine\.mx|cilab\.centrolaboral\.gob\.mx|www\.sancristobal\.gob\.mx|playadelcarmen\.gob\.mx|registrocivil\.slp\.gob\.mx|www\.yucatan\.gob\.mx|www\.chihuahua\.gob\.mx|www\.imss\.gob\.mx|escolar\.ingenieria\.unam\.mx|bibliotecadelconsumidor\.profeco\.gob\.mx|www\.rae\.es|journals\.sagepub\.com|www\.aft\.org|www\.ninds\.nih\.gov|pubmed\.ncbi\.nlm\.nih\.gov|www\.nimh\.nih\.gov|www\.who\.int\/es|www\.paho\.org\/es|unamglobal\.unam\.mx|www\.inegi\.org\.mx|cancercontrol\.cancer\.gov|news\.utexas\.edu|www\.cdc\.gov|www\.nhlbi\.nih\.gov|medlineplus\.gov|www\.fda\.gov|educacionbasica\.sep\.gob\.mx|www\.niddk\.nih\.gov|www\.uv\.mx\/bolsadetrabajo|fad\.unam\.mx|qqp\.profeco\.gob\.mx|www\.nhs\.uk|www\.healthychildren\.org|www\.miregistrocivil\.gob\.mx|cevar\.registrocivil\.gob\.mx|concilianet\.profeco\.gob\.mx|serviciosdigitales\.imss\.gob\.mx)\//,
    // Sin Test vocacional en main todavía: «elegir carrera» apunta a Practica (TODO en src/learn-camino.js)
    llamado: { 'becas-para-prepa-y-universidad': '/tienda/simuladores/', 'como-elegir-carrera': '/test-vocacional/', 'que-hacer-si-no-te-quedaste-en-la-unam': '/simulador-unam/',
      'como-hacer-tu-cv-sin-experiencia': '/voluntariado/', 'como-hacer-una-carta-de-motivos-para-una-beca': 'https://os.vorka.mx/agendar/oleynickhdz?s=express&amp;o=learn-carta',
      'beca-rita-cetina': '/test-vocacional/', 'papeles-para-tu-primer-empleo': '/tienda/clara/',
      'jovenes-construyendo-el-futuro': '/voluntariado/', 'jornada-laboral-40-horas': '/tienda/clara/', 'vacaciones-cuantos-dias-te-tocan': '/tienda/clara/',
      'primera-credencial-ine': '/tienda/simuladores/', 'afore-como-saber-en-cual-estas': '/tienda/clara/',
      'llave-mx-como-crearla': '/learn/herramientas/reducir-peso/', 'cartilla-servicio-militar': '/tienda/simuladores/',
      'curp-biometrica': '/learn/herramientas/reducir-peso/',
      'seguro-imss-para-estudiantes': '/learn/herramientas/foto-tramites/', 'constancia-de-vigencia-de-derechos-imss': '/learn/herramientas/foto-tramites/', 'numero-de-seguro-social': '/tienda/clara/', 'renovar-ine-2026': '/tienda/clara/',
      'como-rentar-un-departamento': '/tienda/clara/', 'entrevista-de-trabajo-sin-experiencia': '/voluntariado/',
      'como-escribir-un-correo-formal': '/voluntariado/', 'como-estudiar-para-un-examen': '/tienda/simuladores/', 'como-hablar-en-publico-sin-nervios': '/voluntariado/',
      'como-pedir-aumento-de-sueldo': '/tienda/clara/', 'como-manejar-el-estres-academico': '/tienda/simuladores/',
      'como-organizar-mi-tiempo': '/tienda/simuladores/', 'como-dormir-mejor': '/learn/camino/como-organizar-mi-tiempo/', 'dias-festivos-oficiales': '/tienda/clara/', 'rutina-de-ejercicio-en-casa-para-principiantes': '/learn/camino/como-organizar-mi-tiempo/', 'cambio-de-domicilio-ine': '/voluntariado/', 'carta-de-renuncia-voluntaria': '/tienda/clara/', 'carta-poder-simple': '/learn/camino/llave-mx-como-crearla/', 'salario-minimo': '/tienda/clara/', 'como-dejar-de-vapear': '/learn/camino/rutina-de-ejercicio-en-casa-para-principiantes/', 'semanas-cotizadas-imss': '/learn/camino/afore-como-saber-en-cual-estas/', 'acta-de-nacimiento-en-linea': '/learn/herramientas/reducir-peso/', 'como-poner-una-queja-en-profeco': '/learn/herramientas/reducir-peso/', 'ine-robada-o-extraviada': '/learn/finanzas/como-saber-si-estoy-en-buro-de-credito/', 'retiro-por-desempleo-afore': '/tienda/clara/', 'menu-semanal-saludable-y-economico': '/tienda/clara/', 'constancia-de-situacion-fiscal': '/tienda/clara/', 'carta-de-presentacion-para-empleo': '/voluntariado/', 'como-empezar-a-correr-desde-cero': '/learn/camino/rutina-de-ejercicio-en-casa-para-principiantes/' },
    dice: { '/simulador-unam/': [/simulador de práctica/, /estimación/], '/voluntariado/': [/16 a 29 años/, /sin costo/], 'https://os.vorka.mx/agendar/oleynickhdz?s=express&amp;o=learn-carta': [/no asegura la beca/, /Asesoría Express/],
      '/tienda/clara/': [/no es un banco, no mueve dinero/, /no da asesoría financiera/],
      '/tienda/simuladores/': [/no son el examen oficial/, /no aseguran tu lugar/],
      '/learn/herramientas/reducir-peso/': [/no pide cuenta/, /no se sube a Vorka/, /no hace el registro por ti/],
      '/learn/herramientas/foto-tramites/': [/no pide cuenta/, /no se sube a Vorka/, /no está ligada al IMSS/, /no hace el trámite por ti/] }, aviso: null, sinPesos: false },
  { S: FIESTAS, X: ARTICULOS_FIESTAS, T: TEMA_FIESTAS, n: 2,
    // Fuentes oficiales: comunicados de PROFECO en gob.mx y su Registro Público de Contratos de Adhesión
    oficiales: /^https:\/\/(www\.gob\.mx\/profeco|rpca\.profeco\.gob\.mx)\//,
    llamado: { 'como-hacer-invitaciones-digitales': '/tienda/brindi/', 'invitacion-para-posada-navidena': '/tienda/brindi/posadas/' },
    // Lo que el llamado debe decir, leído de la ficha de Brindi (src/brindi.js)
    dice: { '/tienda/brindi/': [/pagas solo al publicarla/, /sin instalar nada/, /no manda mensajes por ti/], '/tienda/brindi/posadas/': [/Gratis hasta 30 personas/, /sin crear cuenta/, /no manda mensajes por ti/] },
    aviso: AVISO_FIESTAS, sinPesos: true, seccionRevisada: ['2026-11-06', 'noviembre de 2026'] },
];

for (const { S, X, T, n, oficiales, llamado, dice, aviso, sinPesos, seccionRevisada } of TEMAS) {
  const RUTAS = X.map(T.rutaDe), TODAS = [T.ruta, ...RUTAS];

  describe(`Vorka Learn › ${S.nombre}`, () => {
    it(`${n} artículos con URL única en /learn/${S.clave}/ y la sección en el catálogo como «tema»`, () => {
      expect(X).toHaveLength(n);
      expect(T.ruta).toBe(`/learn/${S.clave}/`);
      expect(new Set(RUTAS).size).toBe(n);
      for (const r of RUTAS) expect(r).toMatch(new RegExp(`^/learn/${S.clave}/[a-z0-9-]+/$`));
      for (const k of ['titulo', 'descripcion', 'h1', 'lead']) expect(new Set(X.map(x => x[k])).size).toBe(n);
      const s = secciones().find(y => y.clave === S.clave);
      expect(s.grupo).toBe('tema');
      expect(s.n).toBe(n);
    });

    it('cada artículo: 200, title ≤ 60, description 70–155, canonical, OG de artículo, un solo H1 y menú marcado', async () => {
      for (const x of X) {
        const ruta = T.rutaDe(x), r = await pedir(ruta);
        expect(r.status, ruta).toBe(200);
        const html = await r.text();
        const titulo = meta(html, /<title>([^<]*)<\/title>/), desc = meta(html, /<meta name="description" content="([^"]*)">/);
        expect(titulo).toBe(T.titulo(x));
        expect(titulo.length, titulo).toBeLessThanOrEqual(60);
        expect(desc).toBe(x.descripcion);
        expect(desc.length, ruta).toBeLessThanOrEqual(155);
        expect(desc.length, ruta).toBeGreaterThan(70);
        expect(html).toContain(`<link rel="canonical" href="https://vorka.mx${ruta}">`);
        expect(html).toContain('<meta property="og:type" content="article">');
        expect(html).not.toContain('noindex');
        expect(html.match(/<h1[\s>]/g) || []).toHaveLength(1);
        expect(html).toContain(`<body class="lr-s-${S.clave}">`);
        expect(cabecera(html)).toContain(`href="${T.ruta}" aria-current="page"><span class="lr-m-ico">`);
        expect((await pedir(ruta, 'HEAD')).status).toBe(200);
      }
    });

    it('JSON-LD: Article, BreadcrumbList Learn › sección › artículo y FAQPage con las preguntas visibles', async () => {
      for (const x of X) {
        const ruta = T.rutaDe(x), html = await (await pedir(ruta)).text(), ld = jsonLd(html);
        expect(ld.map(d => d['@type'])).toEqual(['Article', 'BreadcrumbList', 'FAQPage']);
        expect(ld[0].headline).toBe(x.h1);
        expect(ld[0].author).toMatchObject({ name: 'Vorka Learn', parentOrganization: { name: 'Vorka México' } });
        expect(ld[0].citation).toEqual(x.fuentes.map(f => f.url));
        expect(ld[0].articleSection).toBe(S.nombre);
        expect(ld[1].itemListElement.map(m => m.item)).toEqual(['https://vorka.mx/learn/', `https://vorka.mx${T.ruta}`, `https://vorka.mx${ruta}`]);
        expect(ld[2].mainEntity).toHaveLength(x.faq.length);
        for (const f of x.faq) expect(desescapar(html)).toContain(`<summary>${f.p}</summary><div>${f.r}</div>`);
      }
    });

    it('fuentes oficiales con enlace (al menos 3), «Actualizado: octubre de 2026» y, si aplica, el aviso de no asesoría', async () => {
      for (const x of X) {
        const html = desescapar(await (await pedir(T.rutaDe(x))).text());
        expect(x.fuentes.length, x.slug).toBeGreaterThanOrEqual(3);
        expect(html).toContain('id="fuentes">Fuentes</h2>');
        for (const f of x.fuentes) { expect(f.url, f.nombre).toMatch(oficiales); expect(html).toContain(`href="${f.url}"`); }
        // La sección se revisó en octubre; un artículo revisado después trae su propia fecha (actualizado / actualizadoTxt)
        const [fecha, txt] = x.actualizado ? [x.actualizado, x.actualizadoTxt] : (seccionRevisada || ['2026-10-31', 'octubre de 2026']);
        expect(html).toContain(`Actualizado: <time datetime="${fecha}">${txt}</time>`);
        expect(html).toContain(`Actualizado: ${txt}.`);
        if (aviso) {
          const art = principal(html).split('<article')[1].split('</article>')[0];
          expect(art.indexOf(aviso)).toBeGreaterThan(art.indexOf('id="fuentes"'));
        }
      }
    });

    it('un solo llamado final, después de las fuentes, al producto correcto y descrito con lo que hace', async () => {
      for (const x of X) {
        const main = principal(await (await pedir(T.rutaDe(x))).text());
        const finales = main.match(/<aside class="lr-final"[\s\S]*?<\/aside>/g) || [];
        expect(finales, x.slug).toHaveLength(1);
        expect(finales[0], x.slug).toContain(`href="${llamado[x.slug]}"`);
        expect(main.indexOf('class="lr-final"')).toBeGreaterThan(main.indexOf('id="fuentes"'));
        // Nada de tienda dentro del artículo: el único enlace a /tienda/ es el del llamado
        const art = main.split('<article')[1].split('<aside class="lr-final"')[0];
        expect(art, x.slug).not.toMatch(/\/tienda\/|carrito|MXN|t-precio|Gana puntos/i);
        expect(main.replace(finales[0], ''), x.slug).not.toContain('/tienda/');
        for (const re of dice[llamado[x.slug]] || []) expect(finales[0], `${x.slug} ${re}`).toMatch(re);
        expect(finales[0], x.slug).not.toMatch(/\$\s?\d|garantiza|oficial de la UNAM/i);
      }
      // /voluntariado/ (Tú en Vorka) es del sitio estático de vorka.mx, no del Worker: basta con que exista su página
      for (const href of new Set(Object.values(llamado))) {
        if (/^https?:\/\//.test(href)) continue;   // agenda en os.vorka.mx: fuera del Worker de la tienda
        if (ESTATICAS.has(href)) expect(existsSync(new URL(`../..${href}index.html`, import.meta.url)), href).toBe(true);
        else expect((await pedir(href.split('#')[0])).status, href).toBe(200);
      }
    });

    it('sin «agencia», ejemplos marcados como propios y, en Negocio, cifras en pesos solo dentro de los ejemplos', () => {
      for (const x of X) {
        const t = T.textoDe(x) + x.secciones.map(y => y.h2).join(' ') + x.h1 + x.descripcion + x.titulo;
        expect(t, x.slug).not.toMatch(/agencia/i);
        for (const y of x.secciones) {
          const ej = (y.html.match(/class="gu-ej"/g) || []).length;
          expect((y.html.match(/Ejemplo propio de Vorka Learn, con cifras inventadas/g) || []).length, y.h2).toBe(ej);
          if (sinPesos) expect(quitarEjemplos(y.html), `${x.slug} › ${y.h2}`).not.toMatch(/\$\s?\d/);
        }
      }
    });

    it('«Sigue leyendo» con las otras guías de la sección y botones para compartir', async () => {
      for (const x of X) {
        const ruta = T.rutaDe(x), html = await (await pedir(ruta)).text();
        const sigue = html.split('class="lr-sigue"')[1].split('</section>')[0];
        // «Sigue leyendo» muestra tres: todas las demás si la sección tiene hasta cuatro guías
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

    it('índice, portada, menú, búsqueda, RSS y sitemap incluyen la sección', async () => {
      const r = await pedir(T.ruta);
      expect(r.status).toBe(200);
      const ind = await r.text();
      expect(ind).toContain(`<link rel="canonical" href="https://vorka.mx${T.ruta}">`);
      expect(meta(ind, /<title>([^<]*)<\/title>/)).toBe(T.tituloIndice());
      expect(T.tituloIndice().length).toBeLessThanOrEqual(60);
      expect(S.indice.descripcion.length).toBeLessThanOrEqual(155);
      expect(ind.match(/<h1[\s>]/g) || []).toHaveLength(1);
      expect(jsonLd(ind).map(d => d['@type'])).toEqual(['CollectionPage', 'BreadcrumbList']);
      expect(ind).toContain(`<meta property="og:image" content="https://vorka.mx/assets/learn/og/${S.clave}.png">`);
      for (const x of RUTAS) expect(ind).toContain(`href="${x}"`);
      expect(principal(ind)).not.toMatch(/\/tienda\//);
      const portada = await (await pedir('/learn/')).text();
      expect(portada).toContain(`class="lr-mos-t"><b>${S.nombre}</b>`);
      for (const x of RUTAS) expect(portada).toContain(`href="${x}"`);
      expect(cabecera(portada)).toContain(`href="${T.ruta}"><span class="lr-m-ico">`);
      expect(await (await pedir('/learn/acerca/')).text()).toContain(S.nombre);
      for (const x of X) expect(buscarGuias(x.h1).map(a => a.ruta), x.slug).toContain(T.rutaDe(x));
      const rss = await (await pedir('/learn/feed.xml')).text();
      for (const x of RUTAS) expect(rss).toContain(`<guid isPermaLink="true">https://vorka.mx${x}</guid>`);
      const mapa = await (await pedir('/learn/sitemap.xml')).text();
      for (const x of TODAS) expect(mapa).toContain(`<loc>https://vorka.mx${x}</loc>`);
      expect(await (await pedir(`/learn/arte/${S.clave}/${X[0].slug}.svg`)).text()).toContain('<svg');
    });

    it('sin barra final redirige; lo que no existe no se inventa; solo GET y HEAD', async () => {
      const r = await pedir(RUTAS[0].slice(0, -1));
      expect(r.status).toBe(301);
      expect(r.headers.get('location')).toBe(`https://vorka.mx${RUTAS[0]}`);
      expect((await pedir(T.ruta.slice(0, -1))).headers.get('location')).toBe(`https://vorka.mx${T.ruta}`);
      expect((await pedir(`${T.ruta}no-existe/`)).status).not.toBe(200);
      expect((await pedir(`/learn/paa/${X[0].slug}/`)).status).not.toBe(200);
      expect((await pedir(RUTAS[0], 'POST')).status).not.toBe(200);
    });

    it('anuncios apagados por defecto; encendidos, los mismos espacios que las guías', async () => {
      for (const ruta of TODAS) {
        const r = await pedir(ruta), html = await r.text();
        expect(html, ruta).not.toMatch(/adsbygoogle|lr-anuncio"|data-ad-slot|Publicidad/);
        expect(html, ruta).not.toMatch(DOMINIOS_GOOGLE);
        expect(r.headers.get('content-security-policy'), ruta).not.toMatch(DOMINIOS_GOOGLE);
      }
      const e = { ...env, ...AD_ENV };
      for (const ruta of RUTAS) {
        const html = await (await pedir(ruta, 'GET', e)).text();
        for (const lugar of ['intro', 'mitad', 'final']) expect(html, `${ruta} ${lugar}`).toContain(`data-lugar="${lugar}"`);
        expect(html.indexOf('data-lugar="final"')).toBeLessThan(html.indexOf('class="lr-final"'));
      }
    });
  });
}

describe('Vorka Learn › Negocio pequeño: la aritmética de los ejemplos cuadra', () => {
  it('sellos, citas perdidas, ganancia real, comisiones y punto de equilibrio', () => {
    const t = ARTICULOS_NEGOCIO.map(x => x.secciones.map(y => y.html).join(' ')).join(' ');
    // Tarjeta de sellos: 9 × $40 = $360; el premio cuesta $12 → 3.3 %
    expect(9 * 40).toBe(360); expect((12 / 360 * 100).toFixed(1)).toBe('3.3');
    expect(t).toContain('9 × $40 = <b>$360</b>'); expect(t).toContain('<b>3.3 %</b>');
    // Citas: 3 × $250 = $750 por semana; 4 semanas = $3,000
    expect(3 * 250).toBe(750); expect(4 * 750).toBe(3000);
    expect(t).toContain('3 × $250 = <b>$750</b>'); expect(t).toContain('4 × $750 = <b>$3,000</b>');
    // Catálogo: $1,200 con 30 % de descuento = $840; 360 − 60 − 30 = 270
    expect(1200 * 0.7).toBeCloseTo(840); expect(1200 - 840 - 60 - 30).toBe(270);
    expect(t).toContain('$1,200 × 70 % = <b>$840</b>'); expect(t).toContain('$360 − $60 − $30 = <b>$270</b>');
    // Comisión 20 %: sobre $5,000 = $1,000; sobre $4,000 = $800
    expect(5000 * 0.2).toBe(1000); expect(4000 * 0.2).toBe(800);
    expect(t).toContain('20 % de $5,000 = <b>$1,000</b>'); expect(t).toContain('20 % de $4,000 = <b>$800</b>');
    // Evento: $3,600 ÷ $150 = 24 entradas; 40 × $150 = $6,000; ganancia $2,400
    expect(3600 / 150).toBe(24); expect(40 * 150).toBe(6000); expect(6000 - 3600).toBe(2400);
    expect(t).toContain('$3,600 ÷ $150 = <b>24 entradas</b>'); expect(t).toContain('$6,000 − $3,600 = <b>$2,400</b>');
    // RESICO (Ximena): $9,000 + $3,000 = $12,000; 1 % = $120; retención 1.25 % de $9,000 = $112.50; paga $7.50
    expect(9000 + 3000).toBe(12000); expect(12000 * 0.01).toBe(120); expect(9000 * 0.0125).toBe(112.5); expect(120 - 112.5).toBe(7.5);
    expect(12000).toBeLessThanOrEqual(25000);
    expect(t).toContain('$9,000 + $3,000 = <b>$12,000</b>'); expect(t).toContain('$12,000 × 1 % = <b>$120</b>');
    expect(t).toContain('$9,000 × 1.25 % = <b>$112.50</b>'); expect(t).toContain('$120 − $112.50 = <b>$7.50</b>');
  });
});

describe('Vorka Learn › Elegir tu camino: la aritmética de la guía de renta cuadra', () => {
  it('tope de renta, dinero para entrar y total con mudanza', () => {
    const t = ARTICULOS_CAMINO.find(x => x.slug === 'como-rentar-un-departamento').secciones.map(y => y.html).join(' ');
    // $12,000 ÷ 4 = $3,000; $3,000 + $3,000 = $6,000; con dos meses de depósito $12,000; con mudanza $8,000
    expect(12000 / 4).toBe(3000); expect(3000 + 3000).toBe(6000); expect(3000 + 3000 + 3000 + 3000).toBe(12000); expect(6000 + 2000).toBe(8000);
    for (const txt of ['$12,000 ÷ 4 = <b>$3,000</b>', '$3,000 del primer mes = <b>$6,000</b>', '$6,000 + $3,000 + $3,000 = <b>$12,000</b>', '$6,000 + $2,000 = <b>$8,000</b>']) expect(t).toContain(txt);
  });
});

describe('Vorka Learn › Elegir tu camino: la aritmética de la guía de entrevista cuadra', () => {
  it('suma, promedio y rango de sueldo del ejemplo', () => {
    const t = ARTICULOS_CAMINO.find(x => x.slug === 'entrevista-de-trabajo-sin-experiencia').secciones.map(y => y.html).join(' ');
    const sueldos = [11500, 12000, 12000, 12500, 13000], suma = sueldos.reduce((a, b) => a + b, 0);
    expect(suma).toBe(61000); expect(suma / 5).toBe(12200);
    // El rango pedido rodea el promedio
    expect(12000).toBeLessThanOrEqual(12200); expect(12500).toBeGreaterThanOrEqual(12200);
    for (const txt of ['$11,500 + $12,000 + $12,000 + $12,500 + $13,000 = <b>$61,000</b>', '$61,000 ÷ 5 = <b>$12,200</b>', '<b>de $12,000 a $12,500</b>']) expect(t).toContain(txt);
  });
});

describe('Vorka Learn › Elegir tu camino: las plantillas del correo formal', () => {
  const x = ARTICULOS_CAMINO.find(y => y.slug === 'como-escribir-un-correo-formal');
  const t = x.secciones.map(y => y.html).join(' ');
  it('cada plantilla trae asunto, saludo con dos puntos (nunca coma) y firma', () => {
    const cajas = t.split('<div class="gu-caja">').slice(1).filter(c => c.includes('<b>Asunto:</b>'));
    expect(cajas.length).toBeGreaterThanOrEqual(6);
    for (const c of cajas) {
      const saludo = c.match(/<p>(Estimad[oa][^<]*)<\/p>/);
      expect(saludo, c.slice(0, 80)).not.toBeNull();
      expect(saludo[1].endsWith(':'), saludo[1]).toBe(true);
      expect(c).toContain('[Nombre completo]');
    }
    expect(t).not.toMatch(/«Estimad[oa][^»]*,»/);
  });
  it('cita los artículos de la Ley Federal del Trabajo que usa', () => {
    for (const art of ['artículo 47, fracción X', 'artículo 42, fracción II', 'artículo 76', 'artículo 78', 'artículo 81']) expect(t).toContain(art);
    expect(x.fuentes.map(f => f.url)).toContain('https://www.diputados.gob.mx/LeyesBiblio/pdf/LFT.pdf');
  });
});

describe('Vorka Learn › Elegir tu camino: la guía de cómo estudiar para un examen', () => {
  const x = ARTICULOS_CAMINO.find(y => y.slug === 'como-estudiar-para-un-examen');
  const t = x.secciones.map(y => y.html).join(' ');
  it('las horas del ejemplo de Valeria suman lo que dice (5 días × 2 bloques de 40 min, el viernes es una vuelta corta)', () => {
    // Lunes a jueves: 4 días × 80 min = 320 min ≈ 5 h 20 min; con el repaso del viernes, «cerca de 5 horas y media»
    expect(4 * 2 * 40).toBe(320);
    expect(t).toContain('cerca de 5 horas y media');
    expect(t).toContain('Ejemplo propio de Vorka Learn, con cifras inventadas');
  });
  it('dice las horas de sueño del IMSS y la Línea de la Vida tal como las publican', () => {
    expect(t).toContain('<b>de 7 a 9 horas de sueño para personas adultas</b>');
    expect(t).toContain('<b>10 horas para adolescentes</b>');
    expect(t).toContain('800 911 2000');
    expect(x.fuentes.map(f => f.url)).toEqual(expect.arrayContaining(['https://www.imss.gob.mx/sites/all/statics/salud/infografiasl/Higiene-sueno.pdf', 'https://www.gob.mx/conasama/articulos/linea-de-la-vida-800-911-2000']));
  });
  it('lo que es consejo nuestro se dice como consejo', () => {
    expect((t.match(/[Cc]onsejo nuestro/g) || []).length).toBeGreaterThanOrEqual(4);
  });
});

describe('Vorka Learn › Elegir tu camino: la guía de cómo hablar en público sin nervios', () => {
  const x = ARTICULOS_CAMINO.find(y => y.slug === 'como-hablar-en-publico-sin-nervios');
  const t = x.secciones.map(y => y.html).join(' ');
  it('los tiempos del guion suman 5 minutos (30 s + 3 min 30 s + 1 min) y el ejemplo de Diego está marcado', () => {
    expect(30 + 210 + 60).toBe(5 * 60);
    expect(t).toContain('Apertura (30 segundos)');
    expect(t).toContain('Desarrollo (3 minutos y medio)');
    expect(t).toContain('Cierre (1 minuto)');
    expect(t).toContain('Ejemplo propio de Vorka Learn, con cifras inventadas');
  });
  it('cita el estudio de Brooks, el NIMH, el IMSS y la Línea de la Vida tal como lo publican', () => {
    expect(t).toContain('<b>«estoy emocionado»</b>');
    expect(t).toContain('<b>al menos seis meses</b>');
    expect(t).toContain('<b>de 5 a 10 minutos al día</b>');
    expect(t).toContain('800 911 2000');
    expect(x.fuentes.map(f => f.url)).toEqual(expect.arrayContaining(['https://pubmed.ncbi.nlm.nih.gov/24364682/', 'https://www.gob.mx/conasama/articulos/linea-de-la-vida-800-911-2000']));
  });
  it('no da diagnósticos y lo que es consejo nuestro se dice como consejo', () => {
    expect(t).toContain('Esta guía no da diagnósticos');
    expect((t.match(/[Cc]onsejo nuestro/g) || []).length).toBeGreaterThanOrEqual(5);
  });
});

describe('Vorka Learn › Elegir tu camino: la guía de cómo pedir aumento de sueldo', () => {
  const x = ARTICULOS_CAMINO.find(y => y.slug === 'como-pedir-aumento-de-sueldo');
  const t = x.secciones.map(y => y.html).join(' ');
  it('las cuentas del ejemplo de Mariana cuadran', () => {
    expect(Math.round(12500 * 1.0388)).toBe(12985);
    expect(13500 + 14000 + 14000 + 14500 + 15000).toBe(71000);
    expect(71000 / 5).toBe(14200);
    expect(((14200 - 12500) / 12500 * 100).toFixed(1)).toBe('13.6');
    expect((13500 - 12500) / 12500 * 100).toBe(8);
    for (const c of ['$12,985', '$71,000', '$14,200', '13.6 %', '$13,500']) expect(t).toContain(c);
    expect(t).toContain('Ejemplo propio de Vorka Learn, con cifras inventadas');
  });
  it('da el salario mínimo 2027 y la inflación tal como los publican la CONASAMI y el INEGI, y avisa del DOF', () => {
    expect(t).toContain('<b>$348.12 diarios</b> (10.5 % más)');
    expect(t).toContain('<b>$462.91</b> (5 % más)');
    expect(t).toContain('<b>inflación anual fue de 3.88 %</b>');
    expect(t).toContain('aún no aparecía en el Diario Oficial');
    expect(x.fuentes.map(f => f.url)).toEqual(expect.arrayContaining([
      'https://www.gob.mx/conasami/prensa/salario-minimo-aumenta-10-5-en-2027-y-alcanza-10-588-pesos-mensuales-avanza-la-recuperacion-del-poder-adquisitivo-442558',
      'https://www.inegi.org.mx/contenidos/saladeprensa/boletines/2026/inpc/inpc_2q2026_12.pdf',
      'https://www.diputados.gob.mx/LeyesBiblio/pdf/LFT.pdf']));
  });
  it('el título cabe en 60 caracteres y la descripción en 155', () => {
    expect(x.titulo.length).toBeLessThanOrEqual(60);
    expect(x.descripcion.length).toBeLessThanOrEqual(155);
  });
  it('lo que es consejo nuestro se dice como consejo', () => {
    expect((t.match(/[Cc]onsejo nuestro/g) || []).length).toBeGreaterThanOrEqual(5);
  });
});

describe('Vorka Learn › Elegir tu camino: la guía de cómo manejar el estrés académico', () => {
  const x = ARTICULOS_CAMINO.find(y => y.slug === 'como-manejar-el-estres-academico');
  const t = x.secciones.map(y => y.html).join(' ');
  it('trae inventario con las cuatro decisiones, el ejemplo marcado de Mariana y el correo de prórroga', () => {
    for (const d of ['Hacerlo completo', 'Versión mínima', 'Pedir más tiempo', 'Soltarlo']) expect(t).toContain(d);
    expect(t).toContain('Ejemplo propio de Vorka Learn, con cifras inventadas');
    expect(t).toContain('<b>Asunto:</b> Solicitud de prórroga');
  });
  it('cita la OMS, la OPS, el IMSS y la Línea de la Vida tal como lo publican', () => {
    expect(t).toContain('un estado de preocupación o tensión mental generado por una situación difícil');
    expect(t).toContain('<b>te mantiene a salvo hasta que pase la tormenta</b>');
    expect(t).toContain('<b>800 2222 668, opción 4</b>');
    expect(t).toContain('800 911 2000');
    expect(x.fuentes.map(f => f.url)).toEqual(expect.arrayContaining(['https://www.who.int/es/news-room/questions-and-answers/item/stress', 'https://www.gob.mx/conasama/articulos/linea-de-la-vida-800-911-2000']));
  });
  it('no da diagnósticos y lo que es consejo nuestro se dice como consejo', () => {
    expect(t).toContain('Esta guía no da diagnósticos');
    expect((t.match(/[Cc]onsejo nuestro/g) || []).length).toBeGreaterThanOrEqual(5);
  });
});

describe('Vorka Learn › Elegir tu camino: la guía de cómo organizar mi tiempo', () => {
  const x = ARTICULOS_CAMINO.find(y => y.slug === 'como-organizar-mi-tiempo');
  const t = x.secciones.map(y => y.html).join(' ');
  it('trae la cuenta de 168 horas con el ejemplo marcado de Dani, el horario semanal y los planes para copiar', () => {
    expect(t).toContain('<b>168 horas</b>');
    expect(t).toContain('Ejemplo propio de Vorka Learn, con cifras inventadas');
    expect(t).toContain('<b>136</b>');
    expect(t).toContain('<b>32</b>');
    for (const d of ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo']) expect(t).toContain(`<th scope="row">${d}</th>`);
    expect(t).toContain('Planes para copiar');
  });
  it('cita al INEGI, la LFT, el IMSS y los estudios tal como lo publican', () => {
    expect(t).toContain('<b>más de 28 horas a la semana a ir a clases</b>');
    expect(t).toContain('<b>7.4 horas en redes sociales</b>');
    expect(t).toContain('<b>no puede pasar de 6 horas diarias</b>');
    expect(t).toContain('<b>94 estudios</b>');
    expect(t).toContain('<b>No importó si estaba apagado o boca abajo</b>');
    expect(x.fuentes.map(f => f.url)).toEqual(expect.arrayContaining(['https://www.inegi.org.mx/contenidos/saladeprensa/boletines/2025/enut/enut2024_RR.pdf', 'https://www.diputados.gob.mx/LeyesBiblio/pdf/LFT.pdf']));
  });
  it('lo que es consejo nuestro se dice como consejo', () => {
    expect((t.match(/[Cc]onsejo nuestro/g) || []).length).toBeGreaterThanOrEqual(5);
  });
});

describe('Vorka Learn › Elegir tu camino: la guía de cómo dormir mejor', () => {
  const x = ARTICULOS_CAMINO.find(y => y.slug === 'como-dormir-mejor');
  const t = x.secciones.map(y => y.html).join(' ');
  it('trae la cuenta de la hora de dormir, el plan por días marcado de Fer y la lista para escribir', () => {
    expect(x.titulo.length).toBeLessThanOrEqual(60);
    expect(x.descripcion.length).toBeLessThanOrEqual(155);
    expect(t).toContain('Ejemplo propio de Vorka Learn, con cifras inventadas');
    for (const d of ['Día 1', 'Día 10']) expect(t).toContain(`<th scope="row">${d}</th>`);
    expect(t).toContain('Lista para escribir antes de dormir');
    expect(t).toContain('Rutina de 30 minutos antes de dormir');
  });
  it('cita a los CDC, el NHLBI, MedlinePlus, la FDA, el IMSS y los estudios tal como lo publican', () => {
    expect(t).toContain('<b>8 a 10 horas</b>');
    expect(t).toContain('<b>7 horas o más</b>');
    expect(t).toContain('<b>una hora de diferencia</b>');
    expect(t).toContain('<b>puede durar hasta 8 horas</b>');
    expect(t).toContain('<b>6 horas antes de dormir</b>');
    expect(t).toContain('<b>113 a 247 mg</b>');
    expect(t).toContain('<b>57 personas de 18 a 30 años</b>');
    expect(t).toContain('<b>3 o más noches a la semana</b>');
    expect(t).toContain('<b>79 mil 322 consultas</b>');
    expect(t).toContain('800 911 2000');
    expect(x.fuentes.map(f => f.url)).toEqual(expect.arrayContaining(['https://www.cdc.gov/sleep/about/index.html', 'https://www.nhlbi.nih.gov/health/insomnia', 'https://pubmed.ncbi.nlm.nih.gov/24235903/']));
  });
  it('no da diagnósticos ni receta medicamentos, y lo que es consejo nuestro se dice como consejo', () => {
    expect(t).toContain('No te automediques');
    expect((t.match(/[Cc]onsejo nuestro/g) || []).length).toBeGreaterThanOrEqual(5);
  });
});

describe('Vorka Learn › Elegir tu camino: la guía de los días festivos 2027', () => {
  const x = ARTICULOS_CAMINO.find(y => y.slug === 'dias-festivos-oficiales');
  const t = x.secciones.map(y => y.html).join(' ');
  it('trae el calendario de 2027 con su día de la semana, los puentes y el ejemplo marcado de Dani', () => {
    expect(x.titulo.length).toBeLessThanOrEqual(60);
    expect(x.descripcion.length).toBeLessThanOrEqual(155);
    for (const d of ['1 de enero', '1 de febrero', '15 de marzo', '1 de mayo', '6 de junio', '16 de septiembre', '15 de noviembre', '25 de diciembre']) expect(t).toContain(`<th scope="row">${d}</th>`);
    expect(t).toContain('<th scope="row">13 al 15 de noviembre</th>');
    expect(t).toContain('Ejemplo propio de Vorka Learn, con cifras inventadas');
    expect(t).toContain('$350 + $700 = <b>$1,050</b>');
    expect(t).toContain('Mensaje para pedir el pago, listo para copiar');
  });
  it('los días de la semana de 2027 son los del calendario', () => {
    const dia = f => ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'][new Date(`${f}T12:00:00Z`).getUTCDay()];
    expect([dia('2027-01-01'), dia('2027-02-01'), dia('2027-03-15'), dia('2027-05-01'), dia('2027-06-06'), dia('2027-09-16'), dia('2027-11-15'), dia('2027-12-25')])
      .toEqual(['Viernes', 'Lunes', 'Lunes', 'Sábado', 'Domingo', 'Jueves', 'Lunes', 'Sábado']);
    expect([dia('2027-03-25'), dia('2027-11-02'), dia('2027-12-12'), dia('2027-05-05'), dia('2027-01-29')]).toEqual(['Jueves', 'Martes', 'Domingo', 'Miércoles', 'Viernes']);
  });
  it('cita la LFT, el INE, la CNBV en el DOF y la SEP tal como lo publican', () => {
    expect(t).toContain('<b>además, un salario doble</b>');
    expect(t).toContain('<b>el primer domingo de junio</b>');
    expect(t).toContain('<b>6 de junio de 2027</b>');
    expect(t).toContain('<b>los que señale el calendario oficial</b>');
    expect(t).toContain('25 y 26 de marzo');
    expect(x.fuentes.map(f => f.url)).toEqual(expect.arrayContaining(['https://www.diputados.gob.mx/LeyesBiblio/pdf/LFT.pdf', 'https://ine.mx/voto-y-elecciones/elecciones-2027/', 'https://dof.gob.mx/nota_detalle.php?codigo=5805364&fecha=26/11/2026']));
    expect((t.match(/[Cc]onsejo nuestro/g) || []).length).toBeGreaterThanOrEqual(3);
  });
});

describe('Vorka Learn › Elegir tu camino: la rutina de ejercicio en casa para principiantes', () => {
  const x = ARTICULOS_CAMINO.find(y => y.slug === 'rutina-de-ejercicio-en-casa-para-principiantes');
  const t = x.secciones.map(y => y.html).join(' ');
  it('trae la rutina con versión fácil, el plan de 4 semanas, los niveles, el registro y el ejemplo marcado de Ana', () => {
    expect(x.titulo.length).toBeLessThanOrEqual(60);
    expect(x.descripcion.length).toBeLessThanOrEqual(155);
    for (const e of ['1. Sentadilla a la silla', '2. Lagartija en la pared', '3. Puente de glúteo', '4. Remo con mochila', '5. Plancha con rodillas', '6. Zancada hacia atrás']) expect(t).toContain(`<th scope="row">${e}</th>`);
    for (const s of ['Semana 1', 'Semana 4']) expect(t).toContain(`<th scope="row">${s}</th>`);
    expect(t).toContain('Ejemplo propio de Vorka Learn, con cifras inventadas');
    expect(t).toContain('Registro semanal, listo para copiar');
    expect(x.secciones.map(y => y.h2)).toContain('¿Cuándo subir de nivel?');
  });
  it('cita a la OMS, los CDC, el INEGI, el NIDDK, el NHLBI y MedlinePlus tal como lo publican', () => {
    expect(t).toContain('<b>150 a 300 minutos a la semana</b>');
    expect(t).toContain('<b>60 minutos al día</b>');
    expect(t).toContain('<b>Al menos 2 días</b>');
    expect(t).toContain('<b>no cantar</b>');
    expect(t).toContain('<b>41.7 %</b>');
    expect(t).toContain('(32.2 %)</b>');
    expect(t).toContain('<b>5 minutos varias veces al día</b>');
    expect(t).toContain('<b>Dolor, opresión o presión en el pecho</b>');
    expect(t).toContain('<b>2 horas antes de acostarte</b>');
    expect(x.fuentes.map(f => f.url)).toEqual(expect.arrayContaining(['https://www.who.int/es/news/item/25-11-2020-every-move-counts-towards-better-health-says-who', 'https://www.cdc.gov/physical-activity-basics/guidelines/adults.html', 'https://www.inegi.org.mx/contenidos/saladeprensa/boletines/2026/mopradef/mopradef2025_RR.pdf']));
  });
  it('no da diagnósticos ni promete kilos, y lo que es consejo nuestro se dice como consejo', () => {
    expect(t).toContain('no promete kilos');
    expect((t.match(/[Cc]onsejo nuestro/g) || []).length).toBeGreaterThanOrEqual(5);
  });
});

describe('Vorka Learn › Elegir tu camino: la guía del cambio de domicilio en la INE', () => {
  const x = ARTICULOS_CAMINO.find(y => y.slug === 'cambio-de-domicilio-ine');
  const t = x.secciones.map(y => y.html).join(' ');
  it('trae el calendario del INE, los requisitos, el paso a paso, la lista y el ejemplo marcado de Valeria', () => {
    expect(x.titulo.length).toBeLessThanOrEqual(60);
    expect(x.descripcion.length).toBeLessThanOrEqual(155);
    expect(t).toContain('<th scope="row">Actualización de datos personales o de domicilio</th><td><b>25 de enero de 2027</b></td><td>15 de marzo de 2027</td>');
    expect(t).toContain('<th scope="row">Reposición (sin cambiar datos)</th><td>8 de febrero de 2027</td>');
    expect(t).toContain('Ejemplo propio de Vorka Learn, con cifras inventadas');
    expect(t).toContain('Antes de salir de casa');
    expect(x.faq.map(f => f.p)).toContain('¿El cambio de domicilio del INE se puede hacer por internet?');
  });
  it('el ejemplo usa días de la semana reales de enero de 2027', () => {
    const dia = f => ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'][new Date(`${f}T12:00:00Z`).getUTCDay()];
    expect([dia('2027-01-11'), dia('2027-01-15'), dia('2027-01-18')]).toEqual(['lunes', 'viernes', 'lunes']);
    expect(t).toContain('<b>lunes 11 de enero</b>');
    expect(t).toContain('viernes 15 de enero');
  });
  it('cita la LGIPE y las páginas del INE tal como lo dicen, sin inventar plazos de entrega', () => {
    expect(t).toContain('<b>dentro de los 30 días siguientes</b>');
    expect(t).toContain('<b>exhibir y entregar</b>');
    expect(t).toContain('<b>siempre que recojas la credencial en ese mismo módulo</b>');
    expect(t).toContain('no publica en sus páginas de trámites cuánto tarda');
    expect(x.fuentes.map(f => f.url)).toEqual(expect.arrayContaining(['https://ine.mx/avisos-credencial-para-votar/', 'https://www.diputados.gob.mx/LeyesBiblio/pdf/LGIPE.pdf', 'https://ine.mx/credencial/documentos-necesarios/']));
    expect((t.match(/[Cc]onsejo nuestro/g) || []).length).toBeGreaterThanOrEqual(3);
  });
});

describe('Vorka Learn › Elegir tu camino: la guía de la carta poder simple', () => {
  const x = ARTICULOS_CAMINO.find(y => y.slug === 'carta-poder-simple');
  const t = x.secciones.map(y => y.html).join(' ');
  it('trae el formato para copiar, la tabla de llenado, el ejemplo marcado de Diego, la lista y los errores', () => {
    expect(x.titulo.length).toBeLessThanOrEqual(60);
    expect(x.descripcion.length).toBeLessThanOrEqual(155);
    expect(t).toContain('Carta poder simple, lista para copiar');
    for (const c of ['Lugar y fecha', 'El trámite', 'Vigencia', 'Firmas']) expect(t).toContain(`<th scope="row">${c}</th>`);
    expect(t).toContain('Ejemplo propio de Vorka Learn, con cifras inventadas');
    expect(t).toContain('Revisa esto antes de que salga de tu casa');
    expect(x.faq.map(f => f.p)).toContain('¿La carta poder simple necesita testigos?');
  });
  it('el ejemplo usa días reales: el 11 de enero de 2027 es lunes y vence el 30 de enero', () => {
    expect(new Date('2027-01-11T12:00:00Z').getUTCDay()).toBe(1);
    expect(t).toContain('a 11 de enero de 2027.');
    expect(t).toContain('hasta el 30 de enero de 2027.');
  });
  it('cita el Código Civil Federal, la LFPA, el CFF, el IMSS y la UMA del INEGI tal como lo dicen', () => {
    expect(t).toContain('<b>dos testigos</b>');
    expect(t).toContain('<b>mil veces el salario mínimo</b>');
    expect(t).toContain('<b>117.31 pesos diarios</b>');
    expect(117.31 * 1000).toBeCloseTo(117310, 6);
    expect(t).toContain('<b>117,310 pesos</b>');
    expect(t).toContain('<b>firmas ratificadas</b>');
    expect(t).toContain('<b>copia de la identificación</b>');
    expect(t).toContain('<b>no sirve después del fallecimiento</b>');
    expect(t).toContain('<b>5 días</b>');
    expect(x.fuentes.map(f => f.url)).toEqual(expect.arrayContaining(['https://www.diputados.gob.mx/LeyesBiblio/pdf/CCF.pdf', 'https://www.diputados.gob.mx/LeyesBiblio/pdf/LFPA.pdf', 'https://www.diputados.gob.mx/LeyesBiblio/pdf/CFF.pdf', 'https://www.inegi.org.mx/contenidos/saladeprensa/boletines/2026/uma/uma2026.pdf']));
    expect((t.match(/[Cc]onsejo nuestro/g) || []).length).toBeGreaterThanOrEqual(4);
  });
});

describe('Vorka Learn › Elegir tu camino: la carta de renuncia voluntaria', () => {
  const x = ARTICULOS_CAMINO.find(y => y.slug === 'carta-de-renuncia-voluntaria');
  const t = x.secciones.map(y => y.html).join(' ');
  it('trae la carta formal, la sencilla, el correo, la tabla de cuánto avisar y la lista de revisión', () => {
    expect(x.titulo.length).toBeLessThanOrEqual(60);
    expect(x.descripcion.length).toBeLessThanOrEqual(155);
    for (const c of ['Carta de renuncia voluntaria (formal)', 'Carta de renuncia sencilla y corta', 'Correo para entregar tu carta de renuncia', 'Antes de tu último día, pide y revisa']) expect(t).toContain(`<b>${c}</b>`);
    expect(t).toContain('<th scope="row">Puesto de tiempo completo con pendientes que entregar</th>');
    expect(x.secciones.map(y => y.h2)).toContain('¿Con cuántos días de anticipación se entrega la carta de renuncia?');
  });
  it('cita la LFT, la LSS y la PROFEDET tal como lo dicen', () => {
    expect(t).toContain('<b>no fija un plazo de aviso</b>');
    expect(t).toContain('<b>8 días de anticipación</b> (artículo 342)');
    expect(t).toContain('<b>72 horas</b>');
    expect(t).toContain('<b>nunca se puede hacer coacción sobre su persona</b> (artículo 32)');
    expect(t).toContain('<b>15 años de servicios</b>');
    expect(t).toContain('<b>cinco días hábiles</b>');
    expect(t).toContain('<b>8 semanas seguidas</b>');
    expect(t).toContain('<b>3 días</b>');
    expect(t).toContain('<b>un año</b>');
    expect(t).toContain('no firmes hojas en blanco');
    expect(x.fuentes.map(f => f.url)).toEqual(expect.arrayContaining(['https://www.diputados.gob.mx/LeyesBiblio/pdf/LFT.pdf', 'https://www.diputados.gob.mx/LeyesBiblio/pdf/LSS.pdf', 'https://www.gob.mx/profedet/articulos/que-hacer-si-te-despiden-profedet-defiende-tus-derechos-laborales?idiom=es']));
  });
  it('no calcula el finiquito, advierte de la frase «no se me adeuda» y lo que es consejo se dice como consejo', () => {
    expect(t).toContain('Esta guía no hace la cuenta de tu caso');
    expect(t).toContain('no se me adeuda cantidad alguna');
    expect((t.match(/[Cc]onsejo nuestro/g) || []).length).toBeGreaterThanOrEqual(6);
  });
});

describe('Vorka Learn › Elegir tu camino: el salario mínimo', () => {
  const x = ARTICULOS_CAMINO.find(y => y.slug === 'salario-minimo');
  const t = x.secciones.map(y => y.html).join(' ');
  it('trae la tabla por forma de pago, la frontera, los oficios, el ejemplo, los pasos y el mensaje', () => {
    expect(x.titulo.length).toBeLessThanOrEqual(60);
    expect(x.descripcion.length).toBeLessThanOrEqual(155);
    for (const c of ['Lo esencial', 'Mensaje para pedir el ajuste (cópialo y cambia lo que está entre corchetes)']) expect(t).toContain(`<b>${c}</b>`);
    expect(t).toContain('<th scope="row">Por semana (7 días)</th><td><b>$2,436.84</b></td><td><b>$3,240.37</b></td>');
    expect(t).toContain('<th scope="row">Empleado(a) de góndola, anaquel o sección en tienda de autoservicio</th><td>$353.95</td><td>$2,477.65</td>');
    expect(t).toContain('Ejemplo propio de Vorka Learn, con cifras inventadas');
    expect(x.secciones.map(y => y.h2)).toContain('¿Cuánto es el salario mínimo por hora?');
  });
  it('usa las cifras y reglas oficiales de la CONASAMI y de la ley', () => {
    expect(x.lead).toContain('<b>$348.12 por día</b>');
    expect(x.lead).toContain('<b>$462.91</b>');
    expect(t).toContain('<b>$10,588.65</b>');
    expect(t).toContain('<b>$14,080.18</b>');
    expect(t).toContain('<b>21 de diciembre de 2026</b>');
    expect(t).toContain('<b>no puede ser fraccionado por hora</b>');
    expect(t).toContain('(artículo 83)');
    expect(t).toContain('(Ley del ISR, artículo 96)');
    expect(t).toContain('(Ley del Seguro Social, artículo 36)');
    expect(t).toContain('(artículo 97)');
    expect(t).toContain('<b>un año</b> para reclamar');
    expect(x.fuentes.map(f => f.url)).toEqual(expect.arrayContaining(['https://www.gob.mx/cms/uploads/attachment/file/1119691/Tabla_de_Salarios_Mi_nimos_2027.pdf', 'https://www.diputados.gob.mx/LeyesBiblio/pdf/LFT.pdf', 'https://www.diputados.gob.mx/LeyesBiblio/pdf/LISR.pdf', 'https://www.diputados.gob.mx/LeyesBiblio/pdf/LSS.pdf']));
  });
  it('dice qué es cálculo nuestro y qué es consejo', () => {
    expect((t.match(/[Cc]álculo nuestro/g) || []).length).toBeGreaterThanOrEqual(3);
    expect((t.match(/[Cc]onsejo nuestro/g) || []).length).toBeGreaterThanOrEqual(3);
  });
});

describe('Vorka Learn › Elegir tu camino: cómo dejar de vapear', () => {
  const x = ARTICULOS_CAMINO.find(y => y.slug === 'como-dejar-de-vapear');
  const t = x.secciones.map(y => y.html).join(' ');
  it('trae el plan de 14 días, la tarjeta, el mensaje, la tabla de síntomas y el ejemplo marcado de Diego', () => {
    expect(x.titulo.length).toBeLessThanOrEqual(60);
    expect(x.descripcion.length).toBeLessThanOrEqual(155);
    for (const c of ['Lo esencial', 'Tu tarjeta para dejar el vape, lista para copiar', 'Mensaje para tu equipo de apoyo (cópialo y cambia lo que está entre corchetes)']) expect(t).toContain(`<b>${c}</b>`);
    for (const d of ['Día 1', 'Un día antes', 'Día D']) expect(t).toContain(`<th scope="row">${d}</th>`);
    for (const s of ['Ganas o antojo de vapear', 'Más hambre o subir de peso', 'Ansiedad o tristeza']) expect(t).toContain(`<th scope="row">${s}</th>`);
    expect(t).toContain('Ejemplo propio de Vorka Learn, con cifras inventadas');
    expect(x.secciones.map(y => y.h2)).toContain('¿Es mejor dejar de vapear de golpe o poco a poco?');
  });
  it('cita a la OMS, los CDC, la CONASAMA, el IMSS y la Ley General de Salud tal como lo publican', () => {
    expect(x.lead).toContain('<b>un día para dejarlo por completo, hoy o en las próximas dos semanas</b>');
    expect(t).toContain('<b>primera semana</b>');
    expect(t).toContain('<b>Línea de la Vida, 800 911 2000</b>');
    expect(t).toContain('<b>Gratuita, 24 horas, 365 días.</b>');
    expect(t).toContain('<b>hasta los 20 a 25 años</b>');
    expect(t).toContain('<b>0 % de nicotina que sí la tienen</b>');
    expect(t).toContain('<b>15 de enero de 2026</b>');
    expect(t).toContain('<b>exceptúa el consumo y la posesión</b>');
    expect(t).toContain('(artículo 282 Quater)');
    expect(x.fuentes.map(f => f.url)).toEqual(expect.arrayContaining(['https://www.who.int/es/campaigns/world-no-tobacco-day/2026/quit-today', 'https://www.cdc.gov/tobacco/campaign/tips/spanish/dejar-fumar/medicamentos/7-sintomas-comunes-de-abstinencia/index.html', 'https://www.gob.mx/conasama/articulos/linea-de-la-vida-800-911-2000', 'https://www.imss.gob.mx/node/112661', 'https://www.diputados.gob.mx/LeyesBiblio/pdf/LGS.pdf']));
  });
  it('no receta medicamentos y lo que es consejo nuestro se dice como consejo', () => {
    expect(t).toContain('No te automediques');
    expect((t.match(/[Cc]onsejo nuestro/g) || []).length).toBeGreaterThanOrEqual(4);
  });
});

describe('Vorka Learn › Elegir tu camino: semanas cotizadas del IMSS', () => {
  const x = ARTICULOS_CAMINO.find(y => y.slug === 'semanas-cotizadas-imss');
  const t = x.secciones.map(y => y.html).join(' ');
  it('trae los pasos, la lista de revisión, el mensaje para RH, las tablas y el ejemplo marcado de Mariana', () => {
    expect(x.titulo.length).toBeLessThanOrEqual(60);
    expect(x.descripcion.length).toBeLessThanOrEqual(155);
    for (const c of ['Lo esencial', 'Lista para revisarla en 5 minutos', 'Mensaje para Recursos Humanos (cópialo y cambia lo que está entre corchetes)']) expect(t).toContain(`<b>${c}</b>`);
    for (const f of ['Entra a imss.gob.mx', 'Captura tus datos', 'Pide la aclaración de semanas']) expect(t).toContain(`<li><b>${f}</b>`);
    for (const a of ['2027', '2031 en adelante', 'Hasta 3 años', 'Más de 6 años']) expect(t).toContain(`<th scope="row">${a}</th>`);
    expect(t).toContain('Ejemplo propio de Vorka Learn, con cifras inventadas');
    expect(t).toContain('<b>230 semanas</b>');
    expect(x.secciones.map(y => y.h2)).toEqual(expect.arrayContaining(['¿Cómo saco mis semanas cotizadas sin correo?', '¿Cuántas semanas cotizadas necesito?', '¿Qué hago si no aparecen mis semanas cotizadas?']));
  });
  it('cita al IMSS y la Ley del Seguro Social tal como lo publican', () => {
    expect(x.lead).toContain('<b>tu CURP, tu número de seguridad social (NSS) y un correo</b>');
    expect(t).toContain('<b>900 semanas en 2027</b>');
    expect(t).toContain('<b>25 cada año</b>');
    expect(t).toContain('<b>30 días hábiles</b>');
    expect(t).toContain('<b>800 623 2323, opción 1</b>');
    expect(t).toContain('<b>disminuye tus semanas cotizadas</b>');
    expect(t).toContain('Artículo 191, fracción II');
    expect(x.fuentes.map(f => f.url)).toEqual(expect.arrayContaining(['https://www.gob.mx/imss/articulos/homoclave-imss-02-025-a', 'https://www.imss.gob.mx/node/1476', 'https://www.diputados.gob.mx/LeyesBiblio/pdf/LSS.pdf']));
  });
  it('lo que es consejo nuestro se dice como consejo', () => {
    expect((t.match(/[Cc]onsejo nuestro/g) || []).length).toBeGreaterThanOrEqual(5);
  });
});

describe('Vorka Learn › Elegir tu camino: constancia de situación fiscal', () => {
  const x = ARTICULOS_CAMINO.find(y => y.slug === 'constancia-de-situacion-fiscal');
  const t = x.secciones.map(y => y.html).join(' ');
  it('trae la tabla de las siete vías, los pasos de SAT ID, la tabla para decidir, los errores, la lista y el ejemplo marcado de Luis', () => {
    expect(x.titulo.length).toBeLessThanOrEqual(60);
    expect(x.descripcion.length).toBeLessThanOrEqual(155);
    for (const c of ['Lo esencial', 'Antes de empezar, revisa esto', 'Lista para revisarla en 2 minutos', 'Mensaje para Recursos Humanos si tu régimen no es el que piden (cópialo y cambia lo que está entre corchetes)']) expect(t).toContain(`<b>${c}</b>`);
    for (const f of ['Entra a SAT ID', 'Toma la foto de tu INE', 'Graba el video', 'Firma la solicitud', 'En SAT Móvil']) expect(t).toContain(`<li><b>${f}</b>`);
    for (const v of ['Portal del SAT', 'Mi espacio SAT', 'App SAT Móvil', 'SAT ID', 'Oficina Virtual', 'Oficina del SAT', 'Oficina Móvil']) expect(t).toContain(`<th scope="row">${v}</th>`);
    expect(t).toContain('Ejemplo propio de Vorka Learn, con cifras inventadas');
    expect(x.secciones.map(y => y.h2)).toEqual(expect.arrayContaining(['¿Cómo sacar la constancia de situación fiscal sin contraseña ni e.firma?', '¿Cómo sacar la constancia de situación fiscal por primera vez?', '¿Por qué rechazan la constancia de situación fiscal en SAT ID?']));
  });
  it('cita al SAT tal como lo publica y no inventa una vigencia', () => {
    expect(x.lead).toContain('<b>máximo cinco días hábiles</b>');
    expect(x.lead).toContain('<b>sin cita</b>');
    expect(t).toContain('<b>RFC a 13 posiciones</b>');
    expect(t).toContain('<b>personas mayores de edad y de nacionalidad mexicana</b>');
    expect(t).toContain('<b>161 oficinas</b>');
    expect(t).toContain('<b>no es obligatorio entregar la constancia</b>');
    expect(t).toContain('no aparece una fecha de vencimiento');
    expect(t).not.toMatch(/vigencia de (3|tres) meses|30 días de vigencia/);
    expect(x.fuentes.map(f => f.url)).toEqual(expect.arrayContaining(['https://www.gob.mx/sat/articulos/obten-tu-constancia-de-situacion-fiscal-en-linea-o-presencial?idiom=es', 'https://www.gob.mx/public/tramites/detalleTramite.xhtml?homoclave=SAT-2025-271-051-A']));
  });
});

describe('Vorka Learn › Elegir tu camino: carta de presentación para empleo', () => {
  const x = ARTICULOS_CAMINO.find(y => y.slug === 'carta-de-presentacion-para-empleo');
  const t = x.secciones.map(y => y.html).join(' ');
  it('trae la plantilla, la versión para correo y WhatsApp, la tabla requisito → prueba, el ejemplo marcado y la lista', () => {
    expect(x.titulo.length).toBeLessThanOrEqual(60);
    expect(x.descripcion.length).toBeLessThanOrEqual(155);
    for (const c of ['Lo esencial', 'Carta de presentación para empleo (sin experiencia laboral)', 'Correo para mandar tu carta y tu CV', 'Mensaje de WhatsApp (corto)', 'Mensaje para pedir los datos a la empresa', 'Ojo con las vacantes falsas']) expect(t).toContain(`<b>${c}</b>`);
    for (const f of ['Copia los requisitos del anuncio', 'Busca a quién va dirigida', 'Guárdala en PDF con tu nombre']) expect(t).toContain(`<li><b>${f}</b>`);
    for (const a of ['Atención a clientes', 'Trabajo en equipo', 'Ganas de aprender']) expect(t).toContain(`<th scope="row">${a}</th>`);
    expect(t).toContain('Ejemplo propio de Vorka Learn, con cifras inventadas');
    expect(x.secciones.map(y => y.h2)).toEqual(expect.arrayContaining(['¿Cómo hacer una carta de presentación para un empleo?', '¿Qué poner en una carta de presentación si no tengo experiencia?', '¿La carta de presentación para prácticas profesionales o servicio social la hago yo?']));
  });
  it('cita a la Universidad Veracruzana, a la FAD UNAM y a la Ley Federal del Trabajo tal como lo dicen', () => {
    expect(t).toContain('<b>una cuartilla</b>');
    expect(t).toContain('<b>un ejemplo de tu experiencia por cada requisito</b>');
    expect(t).toContain('<b>nombre completo y cargo</b>');
    expect(t).toContain('artículo 133, fracción I)');
    expect(t).toContain('artículo 133, fracción III');
    expect(x.fuentes.map(f => f.url)).toEqual(expect.arrayContaining(['https://www.uv.mx/bolsadetrabajo/files/2012/12/Como-escribir-carta-presentacion.pdf', 'https://fad.unam.mx/wp-content/uploads/2021/02/carta-presentacion-pp.pdf', 'https://www.diputados.gob.mx/LeyesBiblio/pdf/LFT.pdf']));
  });
  it('lo que es consejo nuestro se dice como consejo', () => {
    expect((t.match(/[Cc]onsejo nuestro/g) || []).length).toBeGreaterThanOrEqual(6);
  });
});

describe('Vorka Learn › Elegir tu camino: cómo empezar a correr desde cero', () => {
  const x = ARTICULOS_CAMINO.find(y => y.slug === 'como-empezar-a-correr-desde-cero');
  const t = x.secciones.map(y => y.html).join(' ');
  it('trae lo esencial, los pasos de la primera salida, el plan de 9 semanas, la tabla de tenis, los errores, el registro y el ejemplo marcado de Diego', () => {
    expect(x.titulo.length).toBeLessThanOrEqual(60);
    expect(x.descripcion.length).toBeLessThanOrEqual(155);
    for (const c of ['Lo esencial', 'Registro de mi plan, listo para copiar']) expect(t).toContain(`<b>${c}</b>`);
    for (const f of ['Elige tus 3 días y tu hora', 'Camina 5 minutos', 'Anota']) expect(t).toContain(`<li><b>${f}</b>`);
    expect(t).toContain('Ejemplo propio de Vorka Learn, con cifras inventadas');
    expect(x.secciones.map(y => y.h2)).toEqual(expect.arrayContaining(['¿Cómo empezar a correr desde cero?', '¿Cómo empezar a correr y no cansarse tan rápido?', '¿Cuánto correr si soy principiante?', '¿Qué tenis usar para empezar a correr?']));
  });
  it('cita el plan del NHS tal como lo publica y no promete kilos ni distancia', () => {
    expect(x.lead).toContain('<b>alternando 1 minuto de trote con 1 minuto y medio de caminata</b>');
    expect(x.lead).toContain('<b>30 minutos seguidos</b>');
    expect(t).toContain('Trota 1 min y camina 1 min 30 s, <b>7 veces</b>');
    expect(t).toContain('<b>trota 20 minutos seguidos</b>');
    expect(t).toContain('<b>tiempo, no distancia</b>');
    expect(t).toContain('<b>no más del 10 % por semana</b>');
    expect(t).toContain('<b>cada 6 meses o cada 300 a 500 millas</b>');
    expect(t).toContain('esta guía no promete kilos');
    expect(t).not.toMatch(/bajar[aá]s \d+ ?(kg|kilos)|quema \d+ calor/i);
    expect(x.fuentes.map(f => f.url)).toEqual(expect.arrayContaining(['https://www.nhs.uk/better-health/get-active/get-running-with-couch-to-5k/couch-to-5k-running-plan/', 'https://www.healthychildren.org/Spanish/healthy-living/sports/Paginas/Running.aspx']));
  });
});

describe('Vorka Learn › Elegir tu camino: acta de nacimiento en línea', () => {
  const x = ARTICULOS_CAMINO.find(y => y.slug === 'acta-de-nacimiento-en-linea');
  const t = x.secciones.map(y => y.html).join(' ');
  it('trae lo esencial, los pasos, la lista antes de pagar, el mensaje, qué hacer si no aparece, la tabla de errores y el ejemplo marcado de Fernanda', () => {
    expect(x.titulo.length).toBeLessThanOrEqual(60);
    expect(x.descripcion.length).toBeLessThanOrEqual(155);
    for (const c of ['Lo esencial', 'Antes de pagar, revisa esto', 'Mensaje si te rechazan el acta impresa (cópialo y cambia lo que está entre corchetes)', 'Lista para revisar tu acta en 2 minutos']) expect(t).toContain(`<b>${c}</b>`);
    for (const f of ['Crea tu Llave MX o inicia sesión', 'Revisa los datos antes de pagar', 'Descarga el PDF y guárdalo en dos lugares', 'Busca de las dos formas', 'Pide la «Captura de registro de acta»']) expect(t).toContain(`<li><b>${f}</b>`);
    for (const e of ['Identificador electrónico', 'Código de verificación', 'Código QR']) expect(t).toContain(`<th scope="row">${e}</th>`);
    expect(t).toContain('Ejemplo propio de Vorka Learn, con cifras inventadas');
    expect(x.secciones.map(y => y.h2)).toEqual(expect.arrayContaining(['¿Cómo sacar el acta de nacimiento en línea?', '¿Cuánto cuesta el acta de nacimiento en línea?', '¿Qué hago si no aparece mi acta de nacimiento en línea?', '¿Qué hago si mi acta de nacimiento tiene errores?']));
  });
  it('cita a la plataforma y a SEGOB tal como lo dicen y no inventa costos', () => {
    expect(x.lead).toContain('<b>Llave MX</b>');
    expect(x.lead).toContain('<b>al momento</b>');
    expect(t).toContain('<b>diferente por entidad federativa</b>');
    expect(t).toContain('<b>sin vigencia</b>');
    expect(t).toContain('<b>plenamente válidas para realizar cualquier trámite</b>');
    expect(t).toContain('<b>20 dígitos</b>');
    expect(t).toContain('<b>PDF, JPG o PNG</b>');
    expect(t).not.toMatch(/\$\s?\d/);
    expect(x.fuentes.map(f => f.url)).toEqual(expect.arrayContaining(['https://www.miregistrocivil.gob.mx/public/actas/commons/RequisitosTramites.xhtml?idTramite=1', 'https://www.diputados.gob.mx/documentos/N_Acta_Nacimiento.pdf']));
  });
  it('lo que es consejo nuestro se dice como consejo', () => {
    expect((t.match(/[Cc]onsejo nuestro/g) || []).length).toBeGreaterThanOrEqual(5);
  });
});

describe('Vorka Learn › Elegir tu camino: cómo poner una queja en Profeco', () => {
  const x = ARTICULOS_CAMINO.find(y => y.slug === 'como-poner-una-queja-en-profeco');
  const t = x.secciones.map(y => y.html).join(' ');
  it('trae lo esencial, los pasos, la tabla de vías, la lista, las dos plantillas, el ejemplo marcado y la tabla de errores', () => {
    expect(x.titulo.length).toBeLessThanOrEqual(60);
    expect(x.descripcion.length).toBeLessThanOrEqual(155);
    for (const c of ['Lo esencial', 'Lista antes de presentar tu queja', '1. Reclamo a la empresa (cópialo y cambia lo que está entre corchetes)', '2. Relato de hechos para Profeco (cópialo y cambia lo que está entre corchetes)']) expect(t).toContain(`<b>${c}</b>`);
    for (const f of ['Reclámale primero a la empresa, por escrito', 'Junta tus pruebas en el celular', 'Busca a la empresa en las listas', 'Conéctate o acude a la audiencia']) expect(t).toContain(`<li><b>${f}</b>`);
    for (const v of ['Concilianet', 'Conciliaexprés', 'Teléfono del Consumidor', 'Oficina de Defensa del Consumidor (ODECO)', 'Faltar a la audiencia']) expect(t).toContain(`<th scope="row">${v}</th>`);
    expect(t).toContain('Ejemplo propio de Vorka Learn, con cifras inventadas');
    expect(x.secciones.map(y => y.h2)).toEqual(expect.arrayContaining(['¿Cómo poner una queja en Profeco?', '¿Se puede poner una queja en Profeco en línea?', '¿Qué necesito para poner una queja en Profeco?', '¿Cuánto tarda una queja en Profeco?']));
  });
  it('cita a la ley y a Profeco tal como lo dicen', () => {
    expect(x.lead).toContain('<b>un año</b>');
    expect(x.lead).toContain('55 5568 8722');
    expect(t).toContain('<b>no puede ser menor a 90 días</b>');
    expect(t).toContain('<b>al menos cuatro días después</b>');
    expect(t).toContain('<b>10 días naturales</b>');
    expect(t).toContain('<b>doc, jpg, jpeg, gif, pdf o tiff</b>');
    expect(t).toContain('<b>a partir del 11 de enero de 2027</b>');
    expect(t).toContain('CONDUSEF');
    expect(x.fuentes.map(f => f.url)).toEqual(expect.arrayContaining(['https://www.diputados.gob.mx/LeyesBiblio/pdf/LFPC.pdf', 'https://www.gob.mx/profeco/prensa/284069', 'https://concilianet.profeco.gob.mx/Concilianet/faq.jsp']));
  });
  it('lo que es consejo nuestro se dice como consejo', () => {
    expect((t.match(/[Cc]onsejo nuestro|[Tt]abla propia|[Ll]ista propia/g) || []).length).toBeGreaterThanOrEqual(6);
  });
});

describe('Vorka Learn › Elegir tu camino: INE robada o extraviada', () => {
  const x = ARTICULOS_CAMINO.find(y => y.slug === 'ine-robada-o-extraviada');
  const t = x.secciones.map(y => y.html).join(' ');
  it('trae lo esencial, los pasos, el guion, la tabla de documentos, el calendario, la lista, el ejemplo marcado y la tabla de errores', () => {
    expect(x.titulo.length).toBeLessThanOrEqual(60);
    expect(x.descripcion.length).toBeLessThanOrEqual(155);
    for (const c of ['Lo esencial', 'Guion para tu llamada a INETEL (guárdalo en tus notas)', 'Es gratis', 'Las primeras 24 horas: lista para palomear']) expect(t).toContain(`<b>${c}</b>`);
    for (const f of ['Repórtala a INETEL', 'Revisa que el reporte quedó', 'Saca tu cita', 'Ve al módulo dentro de los 30 días', 'Recoge tu credencial']) expect(t).toContain(`<li><b>${f}</b>`);
    for (const v of ['Acta de nacimiento', 'Identificación con fotografía', 'Comprobante de domicilio', 'Reposición (sin cambiar datos)', 'Reimpresión por robo o extravío', 'Pasaron los 30 días y no fui al módulo']) expect(t).toContain(`<th scope="row">${v}</th>`);
    expect(t).toContain('Ejemplo propio de Vorka Learn, con cifras inventadas');
    expect(x.secciones.map(y => y.h2)).toEqual(expect.arrayContaining(['¿Qué hacer si te robaron o perdiste tu INE?', '¿Cómo reportar la INE robada o extraviada?', '¿Qué requisitos piden para la reposición de la INE?', '¿Hasta cuándo puedo reponer mi INE en 2027?']));
  });
  it('cita al INE y a la CONDUSEF tal como lo dicen', () => {
    expect(x.lead).toContain('800 433 2000');
    expect(x.lead).toContain('<b>30 días</b>');
    expect(x.lead).toContain('<b>hasta el 8 de febrero de 2027</b>');
    expect(t).toContain('<b>8 de febrero de 2027</b>');
    expect(t).toContain('<b>21 de mayo de 2027</b>');
    expect(t).toContain('<b>25 de enero de 2027</b>');
    expect(t).toContain('<b>no más de 3 meses</b>');
    expect(t).toContain('<b>todos los trámites de la credencial son gratuitos</b>');
    expect(t).toContain('<b>gratis cada 12 meses</b>');
    expect(x.fuentes.map(f => f.url)).toEqual(expect.arrayContaining(['https://ine.mx/reporte-por-robo-extravio-credencial/', 'https://ine.mx/avisos-credencial-para-votar/', 'https://www.gob.mx/condusef/es/articulos/como-minimizar-el-riesgo-de-un-posible-robo-de-identidad?idiom=es']));
  });
  it('lo que es consejo nuestro se dice como consejo', () => {
    expect((t.match(/[Cc]onsejo nuestro|[Tt]abla propia|[Ll]ista propia|[Gg]uion propio/g) || []).length).toBeGreaterThanOrEqual(6);
  });
});

describe('Vorka Learn › Elegir tu camino: menú semanal saludable y económico', () => {
  const x = ARTICULOS_CAMINO.find(y => y.slug === 'menu-semanal-saludable-y-economico');
  const t = x.secciones.map(y => y.html).join(' ');
  it('trae lo esencial, los pasos, el menú de 7 días, la lista para copiar, la tabla de porciones y el ejemplo marcado de Fernanda', () => {
    expect(x.titulo.length).toBeLessThanOrEqual(60);
    expect(x.descripcion.length).toBeLessThanOrEqual(155);
    for (const c of ['Lo esencial', 'Lista del súper, lista para copiar']) expect(t).toContain(`<b>${c}</b>`);
    for (const f of ['Revisa qué ya tienes', 'Elige 2 bases para la semana', 'Haz la lista y come antes de salir']) expect(t).toContain(`<li><b>${f}</b>`);
    for (const d of ['Lunes (sin carne)', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo']) expect(t).toContain(`<th scope="row">${d}</th>`);
    expect(t).toContain('Ejemplo propio de Vorka Learn, con cifras inventadas');
    expect(t).toContain('<b>$763</b>');
    expect(x.secciones.map(y => y.h2)).toEqual(expect.arrayContaining(['¿Cómo comer saludable con poco dinero?', '¿Cómo hacer un menú semanal saludable y económico?', 'Lista del súper saludable y básica para una semana', '¿Cuánto cuesta comer saludable a la semana?']));
  });
  it('cita las Guías Alimentarias tal como las publica la Secretaría de Salud y no promete kilos', () => {
    expect(t).toContain('<b>la mitad del plato con verduras y frutas</b>');
    expect(t).toContain('<b>½ a 1 taza</b>');
    expect(t).toContain('<b>2 veces por semana o menos</b>');
    expect(t).toContain('<b>27.6 a 45 g de azúcar</b>');
    expect(t).toContain('<th scope="row">Agua natural</th><td>9 vasos</td><td>13 vasos</td>');
    expect(x.faq.map(f => f.r).join(' ')).toContain('no te prometemos kilos');
    expect(t).not.toMatch(/bajar[aá]s \d+ ?(kg|kilos)|quema \d+ calor/i);
    expect(x.fuentes.map(f => f.url)).toEqual(expect.arrayContaining(['https://www.gob.mx/cms/uploads/attachment/file/1030919/GUIASALIMENTARIAS2025C.pdf', 'https://qqp.profeco.gob.mx/']));
  });
});

describe('Vorka Learn › Elegir tu camino: constancia de vigencia de derechos del IMSS', () => {
  const x = ARTICULOS_CAMINO.find(y => y.slug === 'constancia-de-vigencia-de-derechos-imss');
  const t = x.secciones.map(y => y.html).join(' ');
  it('trae lo esencial, los pasos, las tablas, la lista, el ejemplo marcado y la tabla de errores', () => {
    expect(x.titulo.length).toBeLessThanOrEqual(60);
    expect(x.descripcion.length).toBeLessThanOrEqual(155);
    for (const c of ['Lo esencial', 'Dura un solo día']) expect(t).toContain(`<b>${c}</b>`);
    for (const f of ['Entra al trámite oficial', 'Escribe tu CURP y tu NSS', 'Pon tu correo dos veces', 'Acepta el aviso y resuelve el captcha', 'Revisa tu correo']) expect(t).toContain(`<li><b>${f}</b>`);
    for (const v of ['Página del IMSS', 'App IMSS Digital', 'Tu UMF (ventanilla)', 'No tengo correo', 'Uso Gmail con «+» o «-»', 'Hijos (modalidad J)', 'Dejaste tu trabajo', 'Eres estudiante', 'No sé mi NSS']) expect(t).toContain(`<th scope="row">${v}</th>`);
    expect(t).toContain('Ejemplo propio de Vorka Learn, con cifras inventadas');
    expect(x.secciones.map(y => y.h2)).toEqual(expect.arrayContaining(['¿Cómo sacar la constancia de vigencia de derechos del IMSS?', '¿Cómo sacar la vigencia de derechos del IMSS sin correo?', '¿Cómo sacar la vigencia de derechos del IMSS de mi hijo o un beneficiario?', '¿Qué significa si me sale que no estoy vigente?']));
  });
  it('cita al IMSS y a la Ley del Seguro Social tal como lo dicen', () => {
    expect(x.lead).toContain('<b>solo vale el día en que la emites</b>');
    expect(x.lead).toContain('<b>gratis</b>');
    expect(t).toContain('«La vigencia de la constancia será válida por el día de su emisión»');
    expect(t).toContain('<b>8:00 a 14:00</b>');
    expect(t).toContain('<b>8:00 a 19:30</b>');
    expect(t).toContain('<b>8 semanas seguidas</b>');
    expect(t).toContain('<b>5 días hábiles</b>');
    expect(t).toContain('<b>hasta los 25</b>');
    expect(t).toContain('<b>25 de enero de 2027</b>');
    expect(t).toContain('800 623 2323');
    expect(x.fuentes.map(f => f.url)).toEqual(expect.arrayContaining(['https://www.imss.gob.mx/tramites/imss02020b', 'https://www.imss.gob.mx/prensa/archivo/202507/347', 'https://serviciosdigitales.imss.gob.mx/gestionAsegurados-web-externo/vigencia', 'https://www.imss.gob.mx/tramites/registro-umf']));
  });
  it('lo que es consejo nuestro se dice como consejo', () => {
    expect((t.match(/[Cc]onsejo nuestro|[Tt]abla propia|[Ll]ista propia/g) || []).length).toBeGreaterThanOrEqual(6);
  });
});

describe('Vorka Learn › Elegir tu camino: retiro por desempleo de la Afore', () => {
  const x = ARTICULOS_CAMINO.find(y => y.slug === 'retiro-por-desempleo-afore');
  const t = x.secciones.map(y => y.html).join(' ');
  it('trae lo esencial, la tabla de requisitos, la calculadora, el ejemplo marcado, los pasos, la lista y la tabla de errores', () => {
    expect(x.titulo.length).toBeLessThanOrEqual(60);
    expect(x.descripcion.length).toBeLessThanOrEqual(155);
    for (const c of ['Lo esencial', 'Lo que tienes que tener a la mano', 'Calculadora en 3 cuentas (llénala con tus datos)', 'No le pagues a nadie', 'Antes de pedirlo, palomea']) expect(t).toContain(`<b>${c}</b>`);
    for (const f of ['Entra al menú Servicios', 'Tómate una foto', 'Elige tu modalidad', 'Lee las implicaciones', 'Firma con tu contraseña']) expect(t).toContain(`<li><b>${f}</b>`);
    for (const v of ['Días sin trabajo', 'Antigüedad de tu cuenta en la Afore', 'Retiros anteriores', 'Cotizabas en el ISSSTE.']) expect(t).toContain(`<th scope="row">${v}</th>`);
    expect(t).toContain('Ejemplo propio de Vorka Learn, con cifras inventadas');
    expect(x.secciones.map(y => y.h2)).toEqual(expect.arrayContaining(['Retiro por desempleo Afore: requisitos', '¿Cuánto puedo retirar de mi Afore por desempleo?', '¿Cómo retirar mi Afore por desempleo en línea?', '¿Cuánto tarda el retiro por desempleo de la Afore?']));
  });
  it('cita la Ley del Seguro Social, a la CONSAR y al INEGI tal como lo dicen', () => {
    expect(x.lead).toContain('<b>día 46 sin empleo</b>');
    expect(x.lead).toContain('<b>$35,662.20</b>');
    expect(t).toContain('<b>12 bimestres</b>');
    expect(t).toContain('<b>11.5 %</b>');
    expect(t).toContain('Máximo <b>15 días hábiles</b>');
    expect(t).toContain('<b>30 días naturales</b>');
    expect(t).toContain('<b>8 semanas seguidas</b>');
    // el ejemplo cuadra con la fórmula del artículo 198: 95,000 ÷ 410 = 231.71
    expect(t).toContain('$13,500 ÷ $231.71 = <b>58 semanas</b>');
    expect(t).toContain('$10,925 ÷ $231.71 = <b>47 semanas</b>');
    expect(x.fuentes.map(f => f.url)).toEqual(expect.arrayContaining(['https://www.diputados.gob.mx/LeyesBiblio/pdf/LSS.pdf', 'https://www.consar.gob.mx/gobmx/aplicativo/catsar/Principal/TramiteExt.aspx?idTramite=13', 'https://www.inegi.org.mx/contenidos/saladeprensa/boletines/2026/uma/uma2026.pdf']));
  });
  it('lo que es consejo nuestro se dice como consejo', () => {
    expect((t.match(/[Cc]onsejo nuestro|[Cc]alculadora propia|[Ll]ista propia/g) || []).length).toBeGreaterThanOrEqual(5);
  });
});

describe('Vorka Learn › Elegir tu camino: número de seguro social por primera vez', () => {
  const x = ARTICULOS_CAMINO.find(y => y.slug === 'numero-de-seguro-social');
  const t = x.secciones.map(y => y.html).join(' ');
  it('trae lo esencial, los pasos, las tablas, el mensaje para copiar, el ejemplo marcado y la tabla de errores', () => {
    expect(x.titulo.length).toBeLessThanOrEqual(60);
    expect(x.descripcion.length).toBeLessThanOrEqual(155);
    for (const c of ['Lo esencial', 'Cuidado con tener dos', 'Mensaje para copiar']) expect(t).toContain(`<b>${c}</b>`);
    for (const f of ['Entra al trámite oficial', 'Escribe tu CURP y tu correo dos veces', 'Resuelve el captcha', 'Captura tu domicilio', 'Finaliza y revisa tu correo', 'Entrégalo']) expect(t).toContain(`<li><b>${f}</b>`);
    for (const v of ['Página del IMSS', 'App IMSS Digital', 'Subdelegación (ventanilla)', 'Vas a trabajar', 'Estudias en escuela pública', 'Me dice que mi CURP no es válida', 'Me salieron dos números', 'Una página me cobra']) expect(t).toContain(`<th scope="row">${v}</th>`);
    expect(t).toContain('Ejemplo propio de Vorka Learn, con cifras inventadas');
    expect(x.secciones.map(y => y.h2)).toEqual(expect.arrayContaining(['¿Cómo sacar mi número de seguro social por primera vez?', '¿Qué requisitos me piden para el número de seguro social?', '¿Cómo saber mi número de seguro social si ya tengo uno o lo olvidé?', '¿Cuánto tarda en activarse el número de seguro social?']));
  });
  it('cita al IMSS y a la Ley del Seguro Social tal como lo dicen', () => {
    expect(x.lead).toContain('<b>gratis</b>');
    expect(x.lead).toContain('<b>de inmediato</b>');
    expect(t).toContain('<b>8:00 a 15:30</b>');
    expect(t).toContain('<b>una hora</b>');
    expect(t).toContain('<b>no genera derechos</b>');
    expect(t).toContain('<b>5 días hábiles</b>');
    expect(t).toContain('<b>número de incorporación a la SEP</b>');
    expect(t).toContain('IMSS-02-012');
    expect(t).toContain('800 623 2323');
    expect(x.fuentes.map(f => f.url)).toEqual(expect.arrayContaining(['https://www.imss.gob.mx/tramites/imss02008', 'https://www.gob.mx/imss/articulos/homoclave-imss-02-008', 'https://serviciosdigitales.imss.gob.mx/gestionAsegurados-web-externo/asignacionNSS', 'https://www.imss.gob.mx/tramites/imss02012']));
  });
  it('lo que es consejo nuestro se dice como consejo', () => {
    expect((t.match(/[Cc]onsejo nuestro|[Tt]abla propia|[Ll]ista propia/g) || []).length).toBeGreaterThanOrEqual(6);
  });
});
