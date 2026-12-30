// Embudo de lo gratis de los simuladores (dic 2026): cuántos empiezan y terminan la prueba de 5, el simulacro de 10 y el
// reto de un amigo, y cuántos pasan de la prueba al reto. Conteo anónimo por día (centro de México), simulador y paso.
// Se lee en D1: SELECT paso, SUM(n) FROM simulador_embudo WHERE dia >= ? GROUP BY paso
export const PASOS = ['prueba_ini', 'prueba_fin', 'prueba_a_reto', 'gratis_ini', 'gratis_fin', 'reto_ini', 'reto_fin', 'nivel_ini', 'nivel_fin'];
const diaMX = (ahora = Date.now()) => new Date(ahora - 6 * 36e5).toISOString().slice(0, 10);

// POST /api/simulador/paso { app, paso } → 204. Máx. 60 por IP por hora para que nadie infle los números.
export async function registrarPaso(request, env, sims, dentroDelLimite) {
  let d = null;
  try { d = await request.json(); } catch {}
  const app = String(d?.app || ''), paso = String(d?.paso || '');
  if (!PASOS.includes(paso) || !sims.some(s => s.APP === app)) return new Response(null, { status: 204 });
  const ip = request.headers.get('cf-connecting-ip') || 'x';
  if (dentroDelLimite && !(await dentroDelLimite(env, `paso:${ip}`, 60, 3600))) return new Response(null, { status: 204 });
  await env.DB.prepare(`INSERT INTO simulador_embudo (dia, app, paso, n) VALUES (?,?,?,1)
    ON CONFLICT (dia, app, paso) DO UPDATE SET n = n + 1`).bind(diaMX(), app, paso).run();
  return new Response(null, { status: 204 });
}
