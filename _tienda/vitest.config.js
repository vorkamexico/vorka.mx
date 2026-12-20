import { defineConfig } from 'vitest/config';
import { fileURLToPath } from 'node:url';

export default defineConfig({
  resolve: { alias: { 'cloudflare:workers': fileURLToPath(new URL('./test/stubs/cloudflare-workers.js', import.meta.url)) } },
  // agrega a src/learn/fechas.generado.js las URL nuevas de Learn (fechas reales del sitemap)
  test: { globalSetup: ['./test/fechas-learn.setup.js'] },
});
