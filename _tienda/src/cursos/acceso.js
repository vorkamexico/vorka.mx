// Vorka Learn · Cursos: qué puede ver cada alumna. Funciones puras (sin base de datos) para poder probarlas.
//
// inscripcion: null (visita sin cuenta) | { nivel: null (cuenta sin compra) | 'esencial' | 'profesional' | 'certificacion', desde: 'AAAA-MM-DD' }
// hoy: 'AAAA-MM-DD'
//
// Estados de una unidad:
//   abierta      se puede ver
//   gratis       solo su lección gratis (cuenta sin compra o visita)
//   por-liberar  Esencial: se abre en `libera` (fecha)
//   nivel        su nivel de compra no la incluye (o no ha comprado)
//   proximamente aún no está grabada
import { DIAS_ENTRE_UNIDADES } from './catalogo.js';

const DIA = 86400000;
const fecha = s => Date.UTC(+s.slice(0, 4), +s.slice(5, 7) - 1, +s.slice(8, 10));
const iso = ms => new Date(ms).toISOString().slice(0, 10);
export const diasEntre = (a, b) => Math.floor((fecha(b) - fecha(a)) / DIA);
export const sumarDias = (s, n) => iso(fecha(s) + n * DIA);

// Día (desde la inscripción) en que Esencial abre la unidad n: la 0 y la 1 el día 0; la 2 el 15; la 3 el 30…
export const diaDeUnidad = n => Math.max(0, n - 1) * DIAS_ENTRE_UNIDADES;

export function estadoUnidad(curso, unidad, inscripcion, hoy) {
  const nivel = inscripcion?.nivel ? curso.niveles[inscripcion.nivel] : null;
  const tieneGratis = unidad.lecciones.some(l => l.gratis);
  if (unidad.avanzada && !nivel?.avanzadas) return { estado: 'nivel', requiere: 'certificacion' };
  if (!unidad.grabada) return { estado: 'proximamente' };
  if (!nivel) return tieneGratis ? { estado: 'gratis' } : { estado: 'nivel', requiere: 'esencial' };
  if (nivel.goteo) {
    const dia = diaDeUnidad(unidad.n);
    const libera = sumarDias(inscripcion.desde, dia);
    if (diasEntre(inscripcion.desde, hoy) < dia) return { estado: 'por-liberar', libera, gratis: tieneGratis };
  }
  return { estado: 'abierta' };
}

// ¿Puede ver esta lección? visita: nunca (la gratis pide cuenta); cuenta sin compra: solo la gratis.
export function puedeVer(curso, unidad, leccion, inscripcion, hoy) {
  if (!inscripcion) return { ok: false, motivo: leccion.gratis ? 'cuenta' : 'nivel' };
  const e = estadoUnidad(curso, unidad, inscripcion, hoy);
  if (e.estado === 'abierta') return { ok: true };
  if (leccion.gratis && (e.estado === 'gratis' || e.estado === 'por-liberar')) return { ok: true };
  return { ok: false, motivo: e.estado, libera: e.libera, requiere: e.requiere };
}

// Mapa completo del curso para pintar el temario y el reproductor
export function mapaCurso(curso, inscripcion, hoy) {
  const unidades = curso.unidades.map(u => ({
    ...u, ...estadoUnidad(curso, u, inscripcion, hoy),
    lecciones: u.lecciones.map(l => ({ ...l, ...puedeVer(curso, u, l, inscripcion, hoy) })),
  }));
  const abiertas = unidades.filter(u => u.estado === 'abierta').length;
  const siguiente = unidades.find(u => u.estado === 'por-liberar');
  return { unidades, abiertas, siguiente: siguiente ? { n: siguiente.n, titulo: siguiente.titulo, libera: siguiente.libera } : null };
}

// Unidades que cuenta cada nivel (para textos): base 8 (de la 0 a la 7), Certificación 16
export const unidadesDeNivel = (curso, clave) => curso.unidades.filter(u => !u.avanzada || curso.niveles[clave]?.avanzadas).length;
