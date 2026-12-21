// Ninguna página de Learn enseña etiquetas HTML como texto («<b>…</b>» a la vista): pasó con las entradas de 12 guías (dic 2026).
import { it, expect } from 'vitest';
import { d1 } from './d1.js';
import worker from '../src/index.js';
import { urlsGuias } from '../src/simulador/guias.js';
import { entrada } from '../src/learn/piezas.js';

it('la entrada solo deja pasar <b>; lo demás sigue escapado', () => {
  expect(entrada('Es <b>gratis</b> <script>x</script> <b onclick="x">')).toBe('Es <b>gratis</b> &lt;script&gt;x&lt;/script&gt; &lt;b onclick=&quot;x&quot;&gt;');
});

it('ninguna URL de Learn muestra etiquetas de formato como texto', async () => {
  const env = { DB: d1(), SITE_URL: 'https://vorka.mx', DOWNLOAD_TOKEN_SECRET: 'x'.repeat(64) };
  env.DB.raw.exec('UPDATE products SET activo = 1');
  const malas = [];
  for (const ruta of urlsGuias()) {
    const h = await (await worker.fetch(new Request('https://vorka.mx' + ruta), env)).text();
    const visible = h.replace(/<(pre|code|script)\b[\s\S]*?<\/\1>/g, '');
    if (/&lt;\/(b|i|a|strong|em)&gt;/.test(visible)) malas.push(ruta);
  }
  expect(malas).toEqual([]);
}, 60000);
