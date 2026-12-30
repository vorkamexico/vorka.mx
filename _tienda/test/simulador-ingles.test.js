// Simulador de Inglés: puro inglés con tutor, 5 secciones, examen de 100 en 1 h 45 min y Liga con las preguntas cortas.
import { describe, it, expect, beforeEach } from 'vitest';
import { d1 } from './d1.js';
import worker from '../src/index.js';
import { crearOrden, aplicarPago } from '../src/modelo.js';
import { crearToken } from '../src/entrega.js';
import { sitemapTienda } from '../src/tienda.js';
import { simuladorDe } from '../src/simulador/index.js';
import { materiasLiga, armarEscalera } from '../src/simulador/liga.js';
import { salaDe } from '../src/simulador/liga-reglas.js';
import vm from 'node:vm';
import { LOGICA_JS, APP_CSS, APP_JS } from '../src/simulador/cliente.generado.js';

let env;
const pedir = (ruta, { metodo = 'GET', cookie, body } = {}) => worker.fetch(new Request(`https://vorka.mx${ruta}`, {
  method: metodo, headers: { ...(cookie ? { cookie } : {}), ...(body ? { 'content-type': 'application/json' } : {}) }, body, redirect: 'manual',
}), env);
async function entrar(slug, email) {
  const o = await crearOrden(env, { items: [{ slug }], email, nombre: 'Ana López' });
  await aplicarPago(env, o.id, { resultado: 'aprobado', monto_centavos: o.monto_centavos, moneda: 'MXN', metodo_pago: 'card' });
  const { token } = await crearToken(env, o.id);
  const r = await pedir(`/simulador-ingles/entrar/${token}`);
  expect(r.status).toBe(303);
  return r.headers.get('set-cookie').split(';')[0];
}
const EXAMEN = { en_gramatica: 25, en_vocabulario: 20, en_conversacion: 15, en_lectura: 25, en_redaccion: 15 };

beforeEach(() => {
  env = { DB: d1(), SITE_URL: 'https://vorka.mx', DOWNLOAD_TOKEN_SECRET: 's'.repeat(64), PRODUCTOS: { head: async () => ({ size: 1 }) } };
  env.DB.raw.exec('UPDATE products SET activo = 1');
});

describe('simulador de inglés', () => {
  it('entra inactivo: sin activarlo, la página dice "muy pronto", no vende y no sale en el sitemap ni en la tienda', async () => {
    env = { ...env, DB: d1() };
    const html = await (await pedir('/simulador-ingles/')).text();
    expect(html).toContain('Muy pronto');
    expect(html).not.toContain('name="slug" value="simulador-ingles-');
    expect(await (await sitemapTienda(env)).text()).not.toContain('/simulador-ingles/');
    expect(await (await pedir('/tienda/simuladores/')).text()).not.toContain('Para practicar inglés');
  });

  it('página pública con $149, $199 y $299, tutor en español y aviso de que no es certificación', async () => {
    const r = await pedir('/simulador-ingles/');
    expect(r.status).toBe(200);
    const html = await r.text();
    expect(html).toContain('<title>Simulador de Inglés en línea con tutor');
    expect(html).toContain('rel="canonical" href="https://vorka.mx/simulador-ingles/"');
    for (const p of ['$149', '$199', '$299']) expect(html).toContain(p);
    expect(html).toContain('name="slug" value="simulador-ingles-paquete"');
    expect(html).toContain('"@type":"FAQPage"');
    expect(html).toContain('No es un examen de certificación');
    for (const d of ['Gramática', 'Vocabulario', 'Conversación', 'Lectura', 'Redacción', '1 hora y 45 minutos']) expect(html).toContain(d);
    expect(await (await pedir('/tienda/simuladores/')).text()).toContain('Para practicar inglés');
  });

  it('el banco junta lo nuevo y el inglés de los otros simuladores, sin repetir, en 5 secciones', async () => {
    const cookie = await entrar('simulador-ingles-paquete', 'i@mail.com');
    const b = await (await pedir('/api/simulador-ingles/banco', { cookie })).json();
    expect(b.config).toMatchObject({ examen: 'inglés', escala: 'aciertos', examenReactivos: 100 });
    expect(Object.fromEntries(b.examen.map(s => [s.id, s.reactivos]))).toEqual(EXAMEN);
    expect(b.examen.reduce((t, s) => t + s.minutos, 0)).toBe(105);
    expect(b.reactivos.length).toBeGreaterThanOrEqual(700);
    expect(new Set(b.reactivos.map(x => x.id)).size).toBe(b.reactivos.length);
    for (const x of b.reactivos) {
      expect(Object.keys(EXAMEN), x.id).toContain(x.seccion);
      if (x.tipo === 'abierta') expect(x.palabras && x.respuestas.length > 0, x.id).toBe(true);
      else expect(x.opciones.length, x.id).toBeGreaterThanOrEqual(3);
      expect(b.temas?.[x.tema] ?? true, x.id).toBeTruthy();
    }
    for (const [s, n] of Object.entries(EXAMEN)) expect(b.reactivos.filter(x => x.seccion === s).length, s).toBeGreaterThanOrEqual(2 * n);
    // Todo lo ligado a una lectura va en Lectura
    expect(b.reactivos.filter(x => x.texto).every(x => x.seccion === 'en_lectura')).toBe(true);
    // la cookie del Simulador de Inglés no abre otros simuladores
    expect((await pedir('/api/simulador-paa/banco', { cookie })).status).toBe(401);
  });

  it('por niveles: de principiante (A1) a B2, B1 como meta, y la ruta abre un nivel a la vez con un tramo por sección', async () => {
    const cookie = await entrar('simulador-ingles-paquete', 'n@mail.com');
    const b = await (await pedir('/api/simulador-ingles/banco', { cookie })).json();
    expect(b.config.niveles.map(n => n.corto)).toEqual(['A1', 'A2', 'B1', 'B2']);
    expect(b.config.niveles.find(n => n.meta).corto).toBe('B1');
    expect(b.config.animo.consejos.some(c => /series|pelis/i.test(c[0]))).toBe(true);
    for (const x of b.reactivos) {
      expect([1, 2, 3, 4], x.id).toContain(x.nivel);
      expect(b.temas[x.tema].nivel, x.id).toBe(x.nivel);
    }
    const a1 = b.reactivos.filter(x => x.nivel === 1);
    expect(a1.length).toBeGreaterThanOrEqual(80);
    expect(a1.every(x => /^EN-(pri|esc)-/.test(x.id))).toBe(true);
    const ctx = {}; vm.createContext(ctx); vm.runInContext(LOGICA_JS, ctx);
    const L = ctx.SIM_LOGICA;
    const g = L.temasPorNivel(b, {});
    expect(g.map(x => x.id)).toEqual(['n1', 'n2', 'n3', 'n4']);
    const c = L.caminoSeccion(g[0], {}, 4);
    expect(c.siguiente).toBe(g[0].temas[0].id);
    expect(c.partes.map(p => p.sec)).toEqual([...new Set(g[0].temas.map(t => t.sec))]);
    expect(g[0].temas[0].nombre).not.toContain('·');   // en la ruta, sin el «· A1»
    // «completa escribiendo»: en todos los niveles, se califica sin importar mayúsculas ni apóstrofo curvo, y no entra a la Liga
    const esc = b.reactivos.filter(x => x.tipo === 'abierta');
    expect(new Set(esc.map(x => x.nivel))).toEqual(new Set([1, 2, 3, 4]));
    const r = { tipo: 'abierta', palabras: true, respuestas: ["isn't", 'is not'] };
    expect(L.calificar(r, ' Isn’t. ')).toBe(1);
    expect(L.calificar(r, 'is  not')).toBe(1);
    expect(L.calificar(r, 'isnt')).toBe(0);
    expect(L.calificar(r, '')).toBe(0);
    const ronda = materiasLiga(simuladorDe('simulador-ingles'));
    expect(ronda.length).toBeGreaterThan(0);
    // sin niveles (los demás simuladores) la ruta sigue por sección
    expect(L.temasPorNivel({ ...b, config: { ...b.config, niveles: undefined } }, {})).toBeNull();
    // «Practica por sección»: cada sección da solo sus temas del nivel elegido; con 0 van todos los niveles
    for (const sec of Object.keys(EXAMEN)) {
      const todos = L.temasLibres(b, sec, 0);
      expect(todos.length).toBeGreaterThan(0);
      expect(todos.every(k => b.temas[k].seccion === sec)).toBe(true);
      expect([1, 2, 3, 4].flatMap(n => L.temasLibres(b, sec, n)).sort()).toEqual([...todos].sort());
    }
    expect(L.temasLibres(b, 'en_gramatica', 1).every(k => b.temas[k].nivel === 1)).toBe(true);
  });

  it('modo juego: 4 materias con preguntas cortas, todas en la sala Inglés, y la Escalera sube de nivel', () => {
    const sim = simuladorDe('simulador-ingles');
    const m = materiasLiga(sim);
    expect(m.map(x => x.id)).toEqual(['en_gramatica', 'en_vocabulario', 'en_conversacion', 'en_redaccion']);
    expect(m.reduce((t, x) => t + x.preguntas, 0)).toBeGreaterThanOrEqual(500);
    for (const s of Object.keys(EXAMEN)) expect(salaDe(s)).toBe('ingles');
    expect(armarEscalera(sim).clave.map(q => q.dif)).toEqual([1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3]);
  });

  it('arma un examen completo de 100 sin repetir', async () => {
    const cookie = await entrar('simulador-ingles-completo', 'c@mail.com');
    const r = await pedir('/api/simulador-ingles/iniciar', { metodo: 'POST', cookie, body: JSON.stringify({ tipo: 'examen' }) });
    expect(r.status).toBe(200);
    const s = await r.json();
    const ids = s.items.flat();
    expect(s.items.map(x => x.length)).toEqual(Object.values(EXAMEN));
    expect(new Set(ids).size).toBe(100);
  });

  it('las pestañas de materias no comparten clase con la barra de abajo (que se esconde al elegir temas)', () => {
    expect(APP_JS).toContain('class="sim-tmats" role="tablist"');
    expect(APP_CSS).toContain('.sim-tmats { display: flex');
  });
});
