import { describe, it, expect, beforeEach } from 'vitest';
import { d1 } from './d1.js';
import { rutasCursos, hoyMX } from '../src/cursos/index.js';
import { hashToken } from '../src/entrega.js';
import { CONTENIDO, PASA } from '../src/cursos/contenido.js';
import { leerRango } from '../src/cursos/medios.js';
import { hashPase } from '../src/cursos/avance.js';
import { sumarDias } from '../src/cursos/acceso.js';

const O = 'https://vorka.mx', A = '/learn/cursos/app', ANA = 'ana@ejemplo.mx', CUR = ['imagen', 'imagen-masculina'];
const PASE = 'abcdefghij0123456789abcdefgh';
const bytes = Uint8Array.from({ length: 1000 }, (_, i) => i % 251);
const r2 = { head: async k => (/\/(sesion-1|presentacion)\.mp4$/.test(k) ? { size: 1000, httpEtag: '"v1"' } : null),
  get: async (k, o) => (k.endsWith('.vtt') ? { body: 'WEBVTT' } : { body: o?.range ? bytes.slice(o.range.offset, o.range.offset + o.range.length) : bytes }) };
let env;
const cookie = async email => { const exp = Date.now() + 1e7; return `vk_cursos=${btoa(email).replace(/=+$/, '')}.${exp}.${await hashToken(env, `cursos:${email}:${exp}`)}`; };
const pedir = async (path, { como, ...init } = {}) => rutasCursos(new Request(O + path, { ...init, headers: { ...(init.headers || {}), ...(como ? { cookie: await cookie(como) } : {}) } }), env, new URL(O + path));
const form = o => ({ method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded', origin: O }, body: new URLSearchParams(o).toString() });
const pase = async (usos = 1, vence = '2099-01-01') => env.DB.prepare('INSERT INTO cursos_pases (codigo_hash, nota, nivel, dias, usos_max, vence_at) VALUES (?,?,?,?,?,?)').bind(await hashPase(env, PASE), 'prueba', 'esencial', 60, usos, vence).run();
const invitar = async email => { await pase(3); await pedir(`${A}/pase/${PASE}/`, { como: email, ...form({}) }); };
const buenas = (cur, fallas = 0) => Object.fromEntries(CONTENIDO[cur][1].examen.preguntas.map((p, i) => [`p${i}`, i < fallas ? (p.r + 1) % 4 : p.r]));
beforeEach(() => { env = { DB: d1(), PRODUCTOS: r2, SITE_URL: O, CURSOS_VENTA: '1', DOWNLOAD_TOKEN_SECRET: 'x'.repeat(40) }; });

describe('contenido de la bienvenida y la unidad 1', () => {
  it('los dos cursos tienen lectura, ejercicio y un examen de 10 con 4 opciones distintas', () => {
    for (const cur of CUR) {
      for (const n of [0, 1]) { const k = CONTENIDO[cur][n]; expect(k.lectura.secciones.length).toBeGreaterThan(4); expect(new Set(k.ejercicio.campos.map(x => x.id)).size).toBe(k.ejercicio.campos.length); }
      const ps = CONTENIDO[cur][1].examen.preguntas;
      expect(ps).toHaveLength(10);
      for (const p of ps) { expect(new Set(p.o).size).toBe(4); expect(p.r >= 0 && p.r < 4).toBe(true); expect(p.x).toBeTruthy(); }
      expect(new Set(ps.map(p => p.r)).size).toBe(4);            // la correcta no cae siempre en el mismo lugar
      expect(JSON.stringify(CONTENIDO[cur])).not.toMatch(/undefined|[«»]|' \+/);
    }
    expect(JSON.stringify(CONTENIDO['imagen-masculina'])).not.toMatch(/clienta|asesora /);
    expect(JSON.stringify(CONTENIDO.imagen)).not.toMatch(/el cliente|un asesor/);
  });
});

describe('video de la clase gratis', () => {
  it('leerRango', () => {
    expect(leerRango('bytes=0-1', 1000)).toEqual({ inicio: 0, fin: 1 });
    expect(leerRango('bytes=900-', 1000)).toEqual({ inicio: 900, fin: 999 });
    expect(leerRango('bytes=-100', 1000)).toEqual({ inicio: 900, fin: 999 });
    expect(leerRango('bytes=5-99999', 1000)).toEqual({ inicio: 5, fin: 999 });
    expect(leerRango('bytes=1000-', 1000)).toBe(false);
    for (const x of [null, 'bytes=-', 'bytes=0-1,5-6']) expect(leerRango(x, 1000)).toBe(null);
  });
  it('sin cuenta no hay video ni subtítulos; con cuenta gratis sí, por partes', async () => {
    for (const cur of CUR) {
      const v = `${A}/${cur}/clase/0-1/video`;
      expect((await pedir(v)).status).toBe(403);
      expect((await pedir(`${A}/${cur}/clase/0-1/subtitulos.vtt`)).status).toBe(403);
      const r = await pedir(v, { como: ANA, headers: { range: 'bytes=10-19' } });
      expect(r.status).toBe(206);
      expect(r.headers.get('content-range')).toBe('bytes 10-19/1000');
      expect([...new Uint8Array(await r.arrayBuffer())]).toEqual([...bytes.slice(10, 20)]);
      expect((await pedir(v, { como: ANA, headers: { range: 'bytes=5000-' } })).status).toBe(416);
      expect((await pedir(v, { como: ANA, headers: { range: 'bytes=10-19', 'if-range': '"viejo"' } })).status).toBe(200);
      const h = await (await pedir(`${A}/${cur}/clase/0-1/`, { como: ANA })).text();
      expect(h).toContain('<video'); expect(h).toContain('data-seg="666"'); expect(h).not.toContain('Video en grabación');
    }
  });
  it('guarda dónde se quedó y que lo terminó; no acepta otro origen ni datos raros', async () => {
    const u = `${A}/imagen/clase/0-1/avance`, post = (b, origin = O) => pedir(u, { como: ANA, method: 'POST', headers: { origin }, body: JSON.stringify(b) });
    expect((await post({ seg: 300 }, 'https://otro.com')).status).toBe(403);
    expect((await post({ seg: -4 })).status).toBe(400);
    expect((await post({ seg: 300 })).status).toBe(204);
    expect(await (await pedir(`${A}/imagen/clase/0-1/`, { como: ANA })).text()).toContain('data-desde="300"');
    await post({ seg: 920, visto: true }); await post({ seg: 5 });
    expect(env.DB.raw.prepare('SELECT video_visto_at v FROM cursos_avance').get().v).toBeTruthy();
  });
  it('la presentación es pública y está en las dos landings', async () => {
    expect((await pedir('/learn/cursos/video/presentacion.mp4', { headers: { range: 'bytes=0-1' } })).status).toBe(206);
    for (const cur of CUR) expect(await (await pedir(`/learn/cursos/${cur}/`)).text()).toContain('/learn/cursos/video/presentacion.mp4');
  });
});

describe('unidad 1: permiso, ejercicio y examen', () => {
  it('con cuenta gratis la unidad 1 sigue cerrada', async () => {
    for (const parte of ['lectura', 'ejercicio', 'examen']) {
      const r = await pedir(`${A}/imagen/${parte}/1/`, { como: ANA });
      expect(r.status).toBe(303); expect(r.headers.get('location')).toBe(`${A}/imagen/clase/1-1/`);
    }
    expect((await pedir(`${A}/imagen/examen/1/`, { como: ANA, ...form(buenas('imagen')) })).status).toBe(303);
    expect(env.DB.raw.prepare('SELECT COUNT(*) n FROM cursos_avance').get().n).toBe(0);
  });
  it('con cuenta gratis sí hace la lectura y el ejercicio de la bienvenida', async () => {
    expect((await pedir(`${A}/imagen/lectura/0/`, { como: ANA })).status).toBe(200);
    expect((await pedir(`${A}/imagen/lectura/0/`, { como: ANA, ...form({}) })).headers.get('location')).toBe(`${A}/imagen/ejercicio/0/`);
    const h = await (await pedir(`${A}/imagen/ejercicio/0/`, { como: ANA, ...form({ tres: '<b>hola</b>' }) })).text();
    expect(h).toContain('Guardamos lo que llevas'); expect(h).toContain('&lt;b&gt;hola'); expect(h).not.toContain('<b>hola</b>');
    expect(await (await pedir(`${A}/imagen/clase/0-1/`, { como: ANA })).text()).toContain('A medias');
  });
  it('el examen no manda las respuestas, pide todas, reprueba con 7 y aprueba con 8', async () => {
    await invitar(ANA);
    for (const cur of CUR) {
      const u = `${A}/${cur}/examen/1/`, ps = CONTENIDO[cur][1].examen.preguntas;
      const h = await (await pedir(u, { como: ANA })).text();
      expect(h.match(/<fieldset/g)).toHaveLength(10);
      for (const p of ps) expect(h).not.toContain(p.x);
      const b = buenas(cur); delete b.p3;
      expect(await (await pedir(u, { como: ANA, ...form(b) })).text()).toContain('faltó 1 pregunta');
      const mal = await (await pedir(u, { como: ANA, ...form(buenas(cur, 3)) })).text();
      expect(mal).toContain('Aún no <b>apruebas'); expect(mal).not.toContain('Respuesta correcta');
      const bien = await (await pedir(u, { como: ANA, ...form(buenas(cur, 10 - PASA)) })).text();
      expect(bien).toContain('Aprobaste'); expect(bien).toContain('Respuesta correcta');
      await pedir(u, { como: ANA, ...form(buenas(cur, 9)) });
      const f = env.DB.raw.prepare('SELECT examen_mejor m, examen_intentos i, examen_at a FROM cursos_avance WHERE curso = ?').get(cur);
      expect(f.m).toBe(8); expect(f.i).toBe(3); expect(f.a).toBeTruthy();
      expect(await (await pedir(`${A}/${cur}/clase/1-1/`, { como: ANA })).text()).toContain('Aprobado, 8 de 10');
    }
  });
});

describe('pase de invitada', () => {
  const p = `${A}/pase/${PASE}/`;
  it('pide entrar, se activa una vez y abre la unidad 1 de los dos cursos sin contar como compra', async () => {
    await pase(1);
    expect((await pedir(p)).headers.get('location')).toContain('/entrar/?sigue=');
    expect(await (await pedir(p, { como: ANA })).text()).toContain('acceso de invitada');
    expect((await pedir(p, { como: ANA, ...form({}) })).status).toBe(303);
    for (const cur of CUR) expect((await pedir(`${A}/${cur}/examen/1/`, { como: ANA })).status).toBe(200);
    expect((await pedir(p, { como: 'otra@ejemplo.mx', ...form({}) })).status).toBe(404);
    expect((await pedir(`${A}/imagen/examen/1/`, { como: 'otra@ejemplo.mx' })).status).toBe(303);
    expect(await (await pedir('/learn/cursos/imagen/', { como: ANA })).text()).toContain('Inscribirme');
  });
  it('vencido, inventado o con el acceso terminado no abre nada', async () => {
    await pase(1, '2020-01-01');
    expect((await pedir(p, { como: ANA, ...form({}) })).status).toBe(404);
    expect((await pedir(`${A}/pase/${'z'.repeat(28)}/`, { como: ANA })).status).toBe(404);
    env.DB.raw.prepare('INSERT INTO cursos_invitadas VALUES (?,?,?,?,?)').run(ANA, await hashPase(env, PASE), 'esencial', '2026-01-01', hoyMX());
    expect((await pedir(`${A}/imagen/examen/1/`, { como: ANA })).status).toBe(303);
    env.DB.raw.prepare('UPDATE cursos_invitadas SET hasta = ?').run(sumarDias(hoyMX(), 1));
    expect((await pedir(`${A}/imagen/examen/1/`, { como: ANA })).status).toBe(200);
  });
});
