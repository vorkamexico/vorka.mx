// Avisa a Bing y a los buscadores de IndexNow (Yandex, Seznam, Naver…) que hay páginas nuevas o cambiadas.
// Bing alimenta la búsqueda de ChatGPT y de Copilot, así que esto acelera que aparezcan ahí.
// Uso: node _tienda/scripts/indexnow.mjs [url ...]   (sin urls: manda todo lo de los sitemaps de simuladores y tienda)
const KEY = 'c9c5faf4cdec898d9e5f6324cec66a06';   // la llave pública vive en https://vorka.mx/<KEY>.txt
const HOST = 'vorka.mx';
const SITEMAPS = ['https://vorka.mx/tienda/sitemap.xml', 'https://vorka.mx/sitemap.xml', 'https://vorka.mx/learn/sitemap.xml'];

let urls = process.argv.slice(2);
if (!urls.length) {
  for (const s of SITEMAPS) {
    const xml = await (await fetch(s)).text();
    urls.push(...[...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1].trim()));
  }
}
urls = [...new Set(urls)].filter(u => new URL(u).host === HOST).slice(0, 10000);
const r = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'content-type': 'application/json; charset=utf-8' },
  body: JSON.stringify({ host: HOST, key: KEY, keyLocation: `https://${HOST}/${KEY}.txt`, urlList: urls }),
});
console.log(`IndexNow: ${urls.length} URL → ${r.status} ${r.statusText}`);
