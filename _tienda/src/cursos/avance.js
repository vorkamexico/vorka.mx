// Vorka Learn · Cursos: lo que cada alumna lleva hecho (cursos_avance) y los pases de invitada (cursos_pases, cursos_invitadas).
import { all, one, run, sha256 } from '../util.js';
import { dentroDelLimite } from '../modelo.js';
import { listaCursos, ORDEN_NIVELES } from './catalogo.js';
import { contenidoDe } from './contenido.js';
import { sumarDias } from './acceso.js';

// { [unidad]: fila }
export async function avanceDe(env, email, curso) {
  if (!email) return {};
  try { return Object.fromEntries((await all(env, 'SELECT * FROM cursos_avance WHERE email = ? AND curso = ?', email, curso.slug)).map(f => [f.unidad, f])); }
  catch (e) { console.error('cursos: avance', e?.message); return {}; }
}

// Partes de una unidad con su estado: { clave, listo, hay }
export function partesDe(curso, unidad, fila) {
  const k = contenidoDe(curso, unidad.n), video = unidad.lecciones[0]?.video;
  return [
    { clave: 'video', hay: !!video, listo: !!fila?.video_visto_at },
    { clave: 'lectura', hay: !!k?.lectura, listo: !!fila?.lectura_at },
    { clave: 'ejercicio', hay: !!k?.ejercicio, listo: !!fila?.ejercicio_at },
    ...(unidad.n === 0 ? [] : [{ clave: 'examen', hay: !!k?.examen, listo: !!fila?.examen_at }]),
  ];
}
// Terminada: todas sus partes existen y están hechas (sin video publicado no se da por terminada)
export const unidadHecha = (curso, unidad, fila) => unidad.lecciones.length > 0 && partesDe(curso, unidad, fila).every(p => p.hay && p.listo);

const ahora = () => new Date().toISOString();
const base = (env, email, curso, n) => run(env, 'INSERT INTO cursos_avance (email, curso, unidad) VALUES (?,?,?) ON CONFLICT DO NOTHING', email, curso.slug, n);

export async function guardarVideo(env, email, curso, n, seg, visto) {
  await base(env, email, curso, n);
  await run(env, 'UPDATE cursos_avance SET video_seg = ?, video_visto_at = COALESCE(video_visto_at, ?), actualizado_at = ? WHERE email = ? AND curso = ? AND unidad = ?',
    seg, visto ? ahora() : null, ahora(), email, curso.slug, n);
}
export async function guardarLectura(env, email, curso, n) {
  await base(env, email, curso, n);
  await run(env, 'UPDATE cursos_avance SET lectura_at = COALESCE(lectura_at, ?), actualizado_at = ? WHERE email = ? AND curso = ? AND unidad = ?', ahora(), ahora(), email, curso.slug, n);
}
export async function guardarEjercicio(env, email, curso, n, respuestas, completo) {
  await base(env, email, curso, n);
  await run(env, 'UPDATE cursos_avance SET ejercicio = ?, ejercicio_at = CASE WHEN ? THEN COALESCE(ejercicio_at, ?) ELSE NULL END, actualizado_at = ? WHERE email = ? AND curso = ? AND unidad = ?',
    JSON.stringify(respuestas), completo ? 1 : 0, ahora(), ahora(), email, curso.slug, n);
}
export async function guardarExamen(env, email, curso, n, aciertos, aprobado) {
  await base(env, email, curso, n);
  await run(env, 'UPDATE cursos_avance SET examen_mejor = MAX(COALESCE(examen_mejor, 0), ?), examen_intentos = examen_intentos + 1, examen_at = COALESCE(examen_at, ?), actualizado_at = ? WHERE email = ? AND curso = ? AND unidad = ?',
    aciertos, aprobado ? ahora() : null, ahora(), email, curso.slug, n);
}

// ---------- invitadas ----------
// El código es largo y aleatorio: basta su SHA-256 (así se da de alta con scripts o SQL, sin la llave del Worker)
export const hashPase = (env, codigo) => sha256(`cursos:pase:${codigo}`);
export const codigoValido = c => /^[a-z0-9]{24,64}$/.test(c);

// { nivel, desde, hasta, invitada: true } del mejor pase vigente, o null. Vale para todos los cursos.
export async function invitacionDe(env, email, hoy) {
  if (!email) return null;
  try {
    const f = (await all(env, 'SELECT nivel, desde, hasta FROM cursos_invitadas WHERE email = ? AND hasta > ?', email, hoy)).filter(x => ORDEN_NIVELES.includes(x.nivel))
      .sort((a, b) => ORDEN_NIVELES.indexOf(b.nivel) - ORDEN_NIVELES.indexOf(a.nivel))[0];
    return f ? { ...f, invitada: true } : null;
  } catch (e) { console.error('cursos: invitación', e?.message); return null; }
}

// Estado de un pase para este correo: 'activo' (ya lo usó) | 'libre' | 'no'
export async function verPase(env, codigo, email, hoy) {
  if (!codigoValido(codigo)) return { estado: 'no' };
  const h = await hashPase(env, codigo);
  const p = await one(env, 'SELECT * FROM cursos_pases WHERE codigo_hash = ?', h);
  if (!p || !listaCursos()[0].niveles[p.nivel]) return { estado: 'no' };
  if (email && await one(env, 'SELECT 1 AS x FROM cursos_invitadas WHERE codigo_hash = ? AND email = ?', h, email)) return { estado: 'activo', pase: p };
  const { n } = await one(env, 'SELECT COUNT(*) AS n FROM cursos_invitadas WHERE codigo_hash = ?', h);
  return p.vence_at < hoy || n >= p.usos_max ? { estado: 'no' } : { estado: 'libre', pase: p };
}
export async function activarPase(env, codigo, email, hoy) {
  if (!(await dentroDelLimite(env, `cursos-pase:${email}`, 20, 600))) return false;
  const v = await verPase(env, codigo, email, hoy);
  if (v.estado === 'activo') return true;
  if (v.estado !== 'libre') return false;
  // El conteo va dentro del INSERT: dos activaciones a la vez no rebasan el máximo
  await run(env, `INSERT INTO cursos_invitadas (email, codigo_hash, nivel, desde, hasta)
    SELECT ?, codigo_hash, nivel, ?, ? FROM cursos_pases p WHERE codigo_hash = ? AND (SELECT COUNT(*) FROM cursos_invitadas i WHERE i.codigo_hash = p.codigo_hash) < p.usos_max
    ON CONFLICT DO NOTHING`, email, hoy, sumarDias(hoy, v.pase.dias), v.pase.codigo_hash);
  return (await verPase(env, codigo, email, hoy)).estado === 'activo';
}
