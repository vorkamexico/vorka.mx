// Bloquea archivos internos del repo (generadores, la tienda, bancos de reactivos, scripts).
// _redirects no basta: Cloudflare Pages sirve /%5Ftienda/... (el guion bajo codificado) aunque /_tienda/* esté redirigido.
// Aquí se revisa la ruta YA decodificada, así que no importa cómo venga escrita.
const EXT_INTERNAS = /\.(py|sql|sh|command|jsonc|toml|md|mjs|yml|yaml|lock|env)$/i;

function rutaInterna(pathname) {
  let ruta = pathname;
  // Decodifica varias veces (%255F → %5F → _) hasta que ya no cambie
  for (let i = 0; i < 3; i++) {
    let sig;
    try { sig = decodeURIComponent(ruta); } catch { return true; }
    if (sig === ruta) break;
    ruta = sig;
  }
  ruta = ruta.replace(/\\/g, '/');
  const partes = ruta.split('/').filter(Boolean);
  for (const p of partes) {
    if (p.startsWith('_')) return true;
    if (p.startsWith('.') && p !== '.well-known') return true;
  }
  return EXT_INTERNAS.test(ruta);
}

export async function onRequest(ctx) {
  const { pathname } = new URL(ctx.request.url);
  if (rutaInterna(pathname)) {
    return new Response('No encontrado', { status: 404, headers: { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'no-store' } });
  }
  return ctx.next();
}
