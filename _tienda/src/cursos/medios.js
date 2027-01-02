// Vorka Learn · Cursos: los videos. Viven en R2 (privado) y salen por aquí, por partes (Range): Safari y el iPhone no
// reproducen un video sin respuesta 206. Quien llama ya revisó el permiso; este archivo no decide quién puede ver.
export const VIDEOS = {
  // Sesión 1 de Ana Laura: la clase gratis de los dos cursos. Capítulos en segundos.
  'sesion-1': { dur: 925, poster: '/assets/learn/cursos/videos/sesion-1.jpg', vtt: true, capitulos: [
    [0, 'La imagen no es moda'], [11, 'La imagen personal comunica antes que tú'], [138, 'Coherencia entre lo que eres y lo que se ve'], [217, 'Tu mejor versión se construye'],
    [358, 'El mensaje que das'], [431, 'Encuentra tu estilo'], [572, 'Disciplina, no un clóset nuevo'], [666, 'Colorimetría'], [758, 'Visajismo'], [825, 'Morfología'], [872, 'Lo que sigue'],
  ] },
  presentacion: { dur: 178, poster: '/assets/learn/cursos/videos/presentacion.jpg' },
};
const llave = (clave, ext) => `cursos/videos/${clave}.${ext}`;

// 'bytes=a-b' → { inicio, fin } | null (sin rango o varios: se manda completo) | false (fuera del archivo)
export function leerRango(h, tam) {
  const m = /^bytes=(\d*)-(\d*)$/.exec(String(h || '').trim());
  if (!m || (!m[1] && !m[2])) return null;
  let inicio, fin;
  if (!m[1]) { const n = Number(m[2]); if (!n) return false; inicio = Math.max(0, tam - n); fin = tam - 1; }
  else { inicio = Number(m[1]); fin = m[2] ? Math.min(Number(m[2]), tam - 1) : tam - 1; }
  return inicio >= tam || fin < inicio ? false : { inicio, fin };
}

export async function servirVideo(request, env, clave, { publico = false } = {}) {
  const key = llave(clave, 'mp4');
  const info = VIDEOS[clave] && await env.PRODUCTOS.head(key);
  if (!info) { console.error('cursos: falta el video', key); return new Response('El video no está disponible por ahora.', { status: 404, headers: { 'cache-control': 'no-store' } }); }
  const h = { 'content-type': 'video/mp4', 'accept-ranges': 'bytes', etag: info.httpEtag, 'cache-control': publico ? 'public, max-age=86400' : 'private, max-age=3600', 'x-content-type-options': 'nosniff', 'content-disposition': 'inline' };
  // If-Range: si el archivo cambió, se manda completo desde el principio
  const ifRange = request.headers.get('if-range');
  const rango = ifRange && ifRange !== info.httpEtag ? null : leerRango(request.headers.get('range'), info.size);
  if (rango === false) return new Response(null, { status: 416, headers: { 'content-range': `bytes */${info.size}` } });
  const largo = rango ? rango.fin - rango.inicio + 1 : info.size;
  const head = { ...h, 'content-length': String(largo), ...(rango ? { 'content-range': `bytes ${rango.inicio}-${rango.fin}/${info.size}` } : {}) };
  const status = rango ? 206 : 200;
  if (request.method === 'HEAD') return new Response(null, { status, headers: head });
  const obj = await env.PRODUCTOS.get(key, rango ? { range: { offset: rango.inicio, length: largo } } : undefined);
  if (!obj) return new Response('El video no está disponible por ahora.', { status: 404 });
  return new Response(obj.body, { status, headers: head });
}

export async function servirSubtitulos(env, clave) {
  const obj = VIDEOS[clave]?.vtt && await env.PRODUCTOS.get(llave(clave, 'vtt'));
  return obj ? new Response(obj.body, { headers: { 'content-type': 'text/vtt; charset=utf-8', 'cache-control': 'private, max-age=3600' } }) : new Response('Sin subtítulos', { status: 404 });
}
