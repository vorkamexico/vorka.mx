import { describe, it, expect } from 'vitest';
import { d1 } from './d1.js';
import { registrarPaso, PASOS } from '../src/simulador/embudo.js';
import MOTOR_DEMOS from '../src/demos/simulador.js';

const sims = [{ APP: 'simulador-paa' }];
const pedir = (body, ip = '1.1.1.1') => new Request('https://vorka.mx/api/simulador/paso', { method: 'POST', headers: { 'content-type': 'application/json', 'cf-connecting-ip': ip }, body: JSON.stringify(body) });

describe('embudo de lo gratis', () => {
  it('cuenta por día, simulador y paso sin guardar nada de la persona', async () => {
    const env = { DB: d1() };
    await registrarPaso(pedir({ app: 'simulador-paa', paso: 'prueba_fin' }), env, sims);
    await registrarPaso(pedir({ app: 'simulador-paa', paso: 'prueba_fin' }), env, sims);
    const f = env.DB.raw.prepare('SELECT * FROM simulador_embudo').all();
    expect(f).toHaveLength(1);
    expect(f[0]).toMatchObject({ app: 'simulador-paa', paso: 'prueba_fin', n: 2 });
    expect(Object.keys(f[0]).sort()).toEqual(['app', 'dia', 'n', 'paso']);
  });
  it('ignora pasos o simuladores que no existen', async () => {
    const env = { DB: d1() };
    expect((await registrarPaso(pedir({ app: 'simulador-paa', paso: 'hackeo' }), env, sims)).status).toBe(204);
    await registrarPaso(pedir({ app: 'otro', paso: 'prueba_fin' }), env, sims);
    expect(env.DB.raw.prepare('SELECT COUNT(*) n FROM simulador_embudo').get().n).toBe(0);
  });
  it('respeta el límite por IP', async () => {
    const env = { DB: d1() };
    await registrarPaso(pedir({ app: 'simulador-paa', paso: 'gratis_fin' }), env, sims, async () => false);
    expect(env.DB.raw.prepare('SELECT COUNT(*) n FROM simulador_embudo').get().n).toBe(0);
  });
  it('la prueba de 5 ofrece el reto y manda los pasos que el servidor acepta', () => {
    const js = MOTOR_DEMOS.paa.js;
    expect(js).toContain('"retoPct":20');
    expect(js).toContain('Hacer mis 10 y retar');
    for (const p of js.match(/paso\('([a-z_]+)'\)/g).map(x => x.slice(6, -2))) expect(PASOS).toContain(p);
  });
});
