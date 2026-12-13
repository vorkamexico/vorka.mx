import { describe, it, expect, beforeEach } from 'vitest';
import { d1 } from './d1.js';
import { enviarDifusion, CAMPANAS } from '../src/difusion.js';

let env, correos, caido;
beforeEach(() => {
  correos = []; caido = false;
  env = { DB: d1(), SITE_URL: 'https://vorka.mx', DOWNLOAD_TOKEN_SECRET: 'x'.repeat(64),
    CORREO: { async enviar(c) { if (caido) throw new Error('resend caído'); correos.push(c); return { id: 'em' }; } } };
  const ins = env.DB.raw.prepare("INSERT INTO correos_difusion (campana, email, nombre) VALUES ('paa-novedades-2026-12', ?, ?)");
  ins.run('Ana@mail.com', 'Ana López'); ins.run('beto@mail.com', null); ins.run('baja@mail.com', 'Caro');
  env.DB.raw.prepare("INSERT INTO simulador_avisos (email, correo_baja) VALUES ('baja@mail.com', 1)").run();
});

describe('correos a un grupo', () => {
  it('manda una vez a cada quien, con su nombre y su liga de baja, y salta a quien se dio de baja', async () => {
    expect(await enviarDifusion(env)).toEqual({ enviados: 2, omitidos: 1, errores: 0 });
    expect(correos.map(c => c.para).sort()).toEqual(['ana@mail.com', 'beto@mail.com']);
    const ana = correos.find(c => c.para === 'ana@mail.com');
    expect(ana.html).toContain('Hola, Ana:');
    expect(ana.html).toContain('/tienda/simulador-avisos?e=');
    expect(ana.idempotencia).toBe('difusion-paa-novedades-2026-12-ana@mail.com');
    expect(correos.find(c => c.para === 'beto@mail.com').texto.startsWith('Hola:')).toBe(true);
    expect(await enviarDifusion(env)).toEqual({ enviados: 0, omitidos: 0, errores: 0 });
  });

  it('si el correo falla, lo reintenta en la siguiente corrida (hasta 3 veces)', async () => {
    caido = true;
    expect((await enviarDifusion(env)).errores).toBe(2);
    caido = false;
    expect((await enviarDifusion(env)).enviados).toBe(2);
  });

  it('ningún texto queda con huecos', () => {
    for (const c of Object.values(CAMPANAS)) {
      const { html, texto } = c.correo('Ana', 'https://x');
      expect(html + texto + c.asunto).not.toMatch(/undefined|null|\$\{/);
    }
  });
});
