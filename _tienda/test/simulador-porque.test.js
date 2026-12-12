import { describe, it, expect } from 'vitest';
import { REACTIVOS } from '../src/simulador/banco.js';
import { readdirSync } from 'node:fs';

const UNAM = (await Promise.all(readdirSync(new URL('../src/simulador/unam/', import.meta.url)).filter(f => f.endsWith('.js')).map(f => import(`../src/simulador/unam/${f}`))))
  .flatMap(m => Object.values(m).filter(v => Array.isArray(v) && v[0]?.enunciado).flat());

// Cada pregunta de opción múltiple de la PAA explica por qué cada opción equivocada está mal (r.porque),
// para que el tutor responda al error concreto del alumno y no siempre diga lo mismo.
for (const [nombre, BANCO] of [['PAA', REACTIVOS], ['UNAM', UNAM]]) describe(`Simulador ${nombre} · porque por opción`, () => {
  const opcion = BANCO.filter(r => Array.isArray(r.opciones) && typeof r.correcta === 'number');
  it('todas las de opción múltiple lo traen, alineado con sus opciones y con null en la correcta', () => {
    const malas = opcion.filter(r => !Array.isArray(r.porque) || r.porque.length !== r.opciones.length || r.porque[r.correcta] !== null
      || r.porque.some((t, i) => i !== r.correcta && (typeof t !== 'string' || t.trim().length < 25 || t.length > 260)));
    expect(malas.map(r => r.id)).toEqual([]);
  });
  it('no menciona letras de opción y no repite textos', () => {
    const textos = opcion.flatMap(r => r.porque.filter(Boolean));
    expect(textos.filter(t => /\{[A-F]\}/.test(t))).toEqual([]);
    expect(new Set(textos).size).toBe(textos.length);
  });
});
