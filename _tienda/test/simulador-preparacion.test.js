// Tu preparación para el examen (dic 2026): empieza en 0 y solo sube con aciertos a la primera, ponderados por
// dificultad y tiempo, con olvido y con el peso de cada sección/materia en el examen. La lógica vive en simulador/logica.js.
import { describe, it, expect } from 'vitest';
import vm from 'node:vm';
import { LOGICA_JS } from '../src/simulador/cliente.generado.js';

const ctx = {}; vm.createContext(ctx); vm.runInContext(LOGICA_JS, ctx);
const L = ctx.SIM_LOGICA;
const reactivos = [];
for (const [sec, temas] of [['mat', ['a', 'b']], ['esp', ['c']]]) for (const t of temas) for (let i = 0; i < 10; i++) reactivos.push({ tema: t, seccion: sec });
const examen = [{ id: 'mat', reactivos: 60, minutos: 60 }, { id: 'esp', reactivos: 60, minutos: 60 }];
const ahora = Date.parse('2026-12-12T18:00:00Z'), hoy = new Date(ahora).toISOString();
const P = historial => L.preparacion({ historial, reactivos, examen, ahora });
const todo = (ok, total, extra = {}) => ({ a: { ok, total, ...extra }, b: { ok, total, ...extra }, c: { ok, total, ...extra } });

describe('preparación para el examen', () => {
  it('empieza en 0 y sin practicar no sube', () => {
    const p = P([]);
    expect(p.pct).toBe(0); expect(p.nivel).toBe('Sin empezar'); expect(p.respuestas).toBe(0);
  });
  it('pocas respuestas no alcanzan para salir alto, aunque todas estén bien', () => {
    expect(P([{ fecha: hoy, temas: { a: { ok: 10, total: 10 } } }]).pct).toBeLessThan(20);
  });
  it('dominar todo a tiempo y con práctica sostenida sí llega alto', () => {
    const p = P([{ fecha: hoy, temas: todo(30, 30, { seg: 1500 }) }]);
    expect(p.pct).toBeGreaterThanOrEqual(80); expect(p.ritmo).toBeLessThanOrEqual(1);
  });
  it('acertar tardando más que el ritmo del examen vale menos', () => {
    const rapido = P([{ fecha: hoy, temas: todo(30, 30, { seg: 1500 }) }]).pct, lento = P([{ fecha: hoy, temas: todo(30, 30, { seg: 3600 }) }]).pct;
    expect(lento).toBeLessThan(rapido - 15);
  });
  it('las difíciles acertadas pesan más que las fáciles', () => {
    const faciles = P([{ fecha: hoy, temas: todo(20, 30, { d: 30 + 20, dok: 20 }) }]).pct;     // acertó las 20 fáciles (1) y falló las 10 difíciles (3)
    const dificiles = P([{ fecha: hoy, temas: todo(20, 30, { d: 50, dok: 20 * 2.5 }) }]).pct;
    expect(dificiles).toBeGreaterThan(faciles);
  });
  it('lo que no se practica en semanas se va olvidando', () => {
    const viejo = P([{ fecha: new Date(ahora - 60 * 864e5).toISOString(), temas: todo(30, 30) }]).pct;
    expect(viejo).toBeLessThan(P([{ fecha: hoy, temas: todo(30, 30) }]).pct - 15);
  });
  it('una materia sin practicar cuenta como 0 y sale primero en lo que más te sube', () => {
    const p = P([{ fecha: hoy, temas: { a: { ok: 30, total: 30 }, b: { ok: 30, total: 30 } } }]);
    expect(p.secciones.find(s => s.id === 'esp').pct).toBe(0);
    expect(p.pct).toBeLessThan(50);
    expect(p.prioridad[0].id).toBe('c');
  });
});

describe('botón «±» de las respuestas con número', () => {
  it('pone y quita el menos; lo que arma se califica bien', () => {
    expect(['', '2', '-2', '−2', ' 3/4 ', '-'].map(L.cambiarSigno)).toEqual(['-', '-2', '2', '2', '-3/4', '']);
    const r = { tipo: 'abierta', respuestas: ['-2'] };
    expect([L.calificar(r, L.cambiarSigno('2')), L.calificar(r, L.cambiarSigno('') + '2'), L.calificar(r, '2')]).toEqual([1, 1, 0]);
  });
});
