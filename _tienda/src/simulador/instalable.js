// Los simuladores como app instalable (PWA): manifiesto, service worker (recordatorios y página sin conexión) y el ícono
// de cada uno. El ícono es un librito (no el logo de Vorka), con un color por simulador; los PNG los genera
// _tienda/simulador/icono/iconos.mjs en assets/tienda/simulador-app/ (los sirve Cloudflare Pages).
export const COLORES_APP = {
  paa: ['#4A1561', '#8E3FB0'],
  unam: ['#12306B', '#2F6FD6'],
  ecoems: ['#11593A', '#2E9E68'],
  'piense-ii': ['#7A4B00', '#D18E12'],
  ingles: ['#7A1414', '#E03131'],
  'prepa-ug': ['#9A3412', '#EA7A2E'],
  ipn: ['#5A1230', '#A3305C'],
  'exani-ii': ['#2E2A7A', '#5B54D6'],
  excoba: ['#0B4F5C', '#1A8FA3'],
};
const ICONOS = '/assets/tienda/simulador-app';
export const idIcono = app => app.replace(/^simulador-/, '');
export const iconoDe = (app, nombre = 'icono-192') => `${ICONOS}/${idIcono(app)}-${nombre}.png`;
export const colorDe = app => (COLORES_APP[idIcono(app)] || COLORES_APP.paa)[0];

// start_url lleva ?app=1: si la app instalada abre sin sesión (en iPhone la app de la pantalla de inicio no siempre
// comparte cookies con Safari), va directo a «Entrar con mi correo» y no a la página de venta
export function manifiesto({ app, ruta, nombre, titulo }) {
  return {
    id: `${ruta}/`,
    name: titulo,
    short_name: `Simulador ${nombre}`.length <= 15 ? `Simulador ${nombre}` : nombre,
    description: `Tu ${titulo}: simulacros, plan de estudio, recordatorios y apuntes.`,
    lang: 'es-MX',
    start_url: `${ruta}/?app=1`,
    scope: `${ruta}/`,
    display: 'standalone',
    orientation: 'portrait',
    background_color: '#FBFAF8',
    theme_color: colorDe(app),
    categories: ['education'],
    icons: [
      { src: iconoDe(app, 'icono-192'), sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: iconoDe(app, 'icono-512'), sizes: '512x512', type: 'image/png', purpose: 'any' },
      { src: iconoDe(app, 'maskable-192'), sizes: '192x192', type: 'image/png', purpose: 'maskable' },
      { src: iconoDe(app, 'maskable-512'), sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  };
}

// Service worker: muestra los recordatorios, abre la app al tocarlos y, sin internet, una página amable en vez del
// dinosaurio. No guarda la app en caché: cada pantalla trae el acceso vigente del servidor.
export function serviceWorker({ ruta, app, titulo }) {
  const offline = `<!doctype html><html lang="es-MX"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Sin conexión</title></head>
<body style="margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;background:#FBFAF8;color:#141114;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;text-align:center;padding:24px">
<div><img src="${iconoDe(app, 'icono-192')}" alt="" width="72" height="72" style="border-radius:18px"><h1 style="font-size:24px;letter-spacing:-.02em;margin:18px 0 8px">Sin conexión</h1>
<p style="color:#6D696E;max-width:320px;margin:0 auto 20px">Tu ${titulo} necesita internet. Tu avance está guardado: cuando vuelva la señal, sigue donde te quedaste.</p>
<button onclick="location.reload()" style="font:inherit;font-weight:700;border:0;border-radius:999px;background:#141114;color:#fff;padding:12px 22px">Reintentar</button>
<p style="font-size:12px;color:#A8A4A9;margin-top:28px">Powered by vorka.mx</p></div></body></html>`;
  return `// Service worker de ${titulo} (generado por src/simulador/instalable.js)
const RUTA = ${JSON.stringify(ruta)}, ICONO = ${JSON.stringify(iconoDe(app, 'icono-192'))}, OFFLINE = ${JSON.stringify(offline)};
// Estudiar, Jugar y Comunidad se abren desde la copia guardada (al instante, sin esperar al servidor) y la copia se actualiza
// por detrás. Solo se guardan las páginas de la app de verdad (cabecera x-sim-app); si el servidor manda otra cosa (venta,
// sesión cerrada, otra cuenta) la copia se borra. ?fresco=… siempre va al servidor (la app lo usa al cerrar sesión o al
// detectar versión nueva), así que nunca se queda atorada en una copia vieja.
const CACHE = 'sim-paginas-v1', PAGINAS = [RUTA + '/', RUTA + '/liga/', RUTA + '/liga/comunidad/'];
const sinRed = () => new Response(OFFLINE, { headers: { 'content-type': 'text/html; charset=utf-8' } });
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(Promise.all([self.clients.claim(),
  self.registration.navigationPreload ? self.registration.navigationPreload.enable().catch(() => {}) : null,
  caches.keys().then(l => Promise.all(l.filter(k => k.startsWith('sim-paginas-') && k !== CACHE).map(k => caches.delete(k))))])));
// 'precargar' (lo manda la app ya abierta): guarda las pestañas que aún no tiene, para que la primera visita también sea al instante
const guardar = (c, ruta, r) => r.ok && !r.redirected && r.headers.get('x-sim-app') === '1' ? c.put(ruta, r) : c.delete(ruta);
self.addEventListener('message', e => {
  if (e.data === 'olvidar') e.waitUntil(caches.delete(CACHE));
  if (e.data === 'precargar') e.waitUntil(caches.open(CACHE).then(c => Promise.all(PAGINAS.map(ruta => c.match(ruta).then(h => h ||
    fetch(ruta, { credentials: 'same-origin' }).then(r => guardar(c, ruta, r)).catch(() => {}))))));
});
self.addEventListener('fetch', e => {
  if (e.request.mode !== 'navigate') return;
  const u = new URL(e.request.url), red = () => Promise.resolve(e.preloadResponse).then(p => p || fetch(e.request));
  if (u.search || !PAGINAS.includes(u.pathname)) return e.respondWith(red().catch(sinRed));
  const caja = caches.open(CACHE);
  const nueva = red().then(r => {
    const copia = r.clone();
    return caja.then(c => guardar(c, u.pathname, copia)).catch(() => {}).then(() => r);
  });
  e.waitUntil(nueva.catch(() => {}));
  e.respondWith(caja.then(c => c.match(u.pathname)).then(copia => copia || nueva.catch(sinRed), () => nueva.catch(sinRed)));
});
self.addEventListener('push', e => {
  let d = {}; try { d = e.data ? e.data.json() : {}; } catch (x) { d = { cuerpo: e.data ? e.data.text() : '' }; }
  e.waitUntil(self.registration.showNotification(d.titulo || 'Hora de estudiar', {
    body: d.cuerpo || '', icon: d.icono || ICONO, badge: ICONO, tag: d.tag || 'estudio', renotify: true, data: { url: d.url || RUTA + '/?app=1' },
  }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const url = new URL((e.notification.data && e.notification.data.url) || RUTA + '/?app=1', self.location.origin).href;
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(lista => {
    for (const c of lista) if (c.url.startsWith(self.registration.scope) && 'focus' in c) return (c.navigate ? c.navigate(url) : Promise.resolve()).then(() => c.focus());
    return self.clients.openWindow(url);
  }));
});
`;
}
