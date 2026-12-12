/* Fundación Reyes Baylón · piezas de marca compartidas por las propuestas */
(() => {
const NS = 'http://www.w3.org/2000/svg';
const VALORES = ['Dignidad humana', 'Solidaridad', 'Igualdad de oportunidades', 'Desarrollo integral',
  'Confianza en el potencial humano', 'Disciplina y perseverancia', 'Integridad y transparencia',
  'Compromiso con las futuras generaciones'];
const BASE = '/reyesbaylon/';

/* Corazón de valores: renglones de texto que llenan exactamente la silueta de un corazón */
function corazon(svg) {
  const W = 1000, H = 900;
  const fuente = svg.dataset.fuente || 'sans-serif';
  const peso = svg.dataset.peso || '700';
  const c1 = svg.dataset.c1 || '#1a002d', c2 = svg.dataset.c2 || '#1804bd';
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const g = cv.getContext('2d');
  const forma = new Path2D();
  for (let i = 0; i <= 400; i++) {
    const t = i / 400 * Math.PI * 2;
    const x = 16 * Math.sin(t) ** 3;
    const y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
    const px = W / 2 + x * 29.5, py = 372 - y * 29.5;
    i ? forma.lineTo(px, py) : forma.moveTo(px, py);
  }
  forma.closePath();
  const dentro = (x, y) => g.isPointInPath(forma, x, y);
  const ancho = (txt, fs, p = peso) => { g.font = `${p} ${fs}px ${fuente}`; return g.measureText(txt).width; };

  svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
  svg.innerHTML = `<defs><linearGradient id="gradCorazon" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="${c1}"/><stop offset=".55" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient></defs>`;
  const alturas = [];
  let y = 14, k = 0;
  while (y < H - 20) {
    const centro = y > 250 && y < 620;
    const h = centro && k % 4 === 1 ? 56 : 23;
    alturas.push([y, h, h > 40]); y += h + 4; k++;
  }
  let cursor = 0, n = 0;
  const poner = (txt, x, y0, h, w, fs, grande) => {
    const t = document.createElementNS(NS, 'text');
    t.setAttribute('x', x); t.setAttribute('y', y0 + h * .5 + fs * .35);
    t.setAttribute('textLength', w); t.setAttribute('lengthAdjust', 'spacing');
    t.setAttribute('fill', 'url(#gradCorazon)');
    t.setAttribute('opacity', grande ? 1 : (n++ % 2 ? .62 : .9));
    t.style.font = `${grande ? peso : 500} ${fs.toFixed(1)}px ${fuente}`;
    t.textContent = txt;
    svg.appendChild(t);
  };
  let grandes = 0;
  for (const [y0, h, grande] of alturas) {
    const ys = [y0 + 2, y0 + h / 2, y0 + h - 2];
    let ini = null;
    const tramos = [];
    for (let x = 0; x <= W; x += 2) {
      const ok = x < W && ys.every(yy => dentro(x, yy));
      if (ok && ini === null) ini = x;
      if (!ok && ini !== null) { tramos.push([ini, x]); ini = null; }
    }
    for (const [a, b] of tramos) {
      const w = b - a - 6;
      if (w < 40) continue;
      if (grande) {
        // un valor protagonista que llena todo el renglón
        let mejor = null, d = 1e9;
        for (let q = 0; q < VALORES.length; q++) {
          const v = VALORES[(grandes + q) % VALORES.length];
          const fs = w / ancho(v, 1, peso);
          const dd = Math.abs(fs - h * .95) + q * 6;
          if (fs <= h * 1.15 && dd < d) { d = dd; mejor = [v, fs]; }
        }
        if (mejor) { grandes++; poner(mejor[0], a + 3, y0, h, w, Math.min(mejor[1], h), true); continue; }
      }
      // renglón tejido con varios valores seguidos, con la letra que mejor llene el renglón
      let mejor = null;
      for (let fs = Math.round(h * 1.02); fs >= 10; fs--) {
        let txt = '', c = cursor;
        for (let q = 0; q < 14; q++) {
          const v = VALORES[c % VALORES.length];
          const prueba = txt ? txt + '  ' + v : v;
          if (ancho(prueba, fs, 500) > w * 1.04) break;
          txt = prueba; c++;
        }
        if (!txt) continue;
        const r = ancho(txt, fs, 500) / w;
        const p = Math.abs(1 - r) + (fs < h * .6 ? .15 : 0);
        if (!mejor || p < mejor[0]) mejor = [p, txt, fs, c];
        if (p < .02) break;
      }
      if (mejor) { cursor = mejor[3]; poner(mejor[1], a + 3, y0, h, w, mejor[2], false); }
    }
  }
  svg.setAttribute('role', 'img');
  svg.setAttribute('aria-label', 'Corazón formado por nuestros valores: ' + VALORES.join(', '));
}

/* Foto recortada con la forma del isotipo RB */
async function isotipoFoto(el) {
  const s = await (await fetch(BASE + 'img/isotipo.svg')).text();
  const d = s.match(/ d="([^"]+)"/)[1];
  const vb = s.match(/viewBox="([^"]+)"/)[1];
  const [x, y, w, h] = vb.split(' ').map(Number);
  const id = 'rb' + Math.random().toString(36).slice(2, 7);
  el.innerHTML = `<svg viewBox="${vb}" role="img" aria-label="${el.dataset.alt || ''}"><defs><clipPath id="${id}"><path d="${d}"/></clipPath></defs>
    <rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${el.dataset.fondo || 'transparent'}" clip-path="url(#${id})"/>
    <image href="${el.dataset.foto}" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid slice" clip-path="url(#${id})"/></svg>`;
}

/* Logos en línea, para que tomen el color del texto */
async function logos() {
  const cache = {};
  for (const el of document.querySelectorAll('[data-logo]')) {
    const n = el.dataset.logo;
    cache[n] = cache[n] || (await fetch(BASE + 'img/' + n + '.svg')).text();
    el.innerHTML = await cache[n];
    el.querySelector('svg').setAttribute('aria-hidden', 'true');
  }
}

/* WhatsApp: número pendiente de confirmar con la fundación */
const WHATSAPP = '';
function whatsapp() {
  document.querySelectorAll('[data-wa]').forEach(a => {
    a.href = WHATSAPP ? `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(a.dataset.wa)}` : '#sumate';
    if (WHATSAPP) { a.target = '_blank'; a.rel = 'noopener'; }
  });
}

window.RB = { VALORES };
logos();
whatsapp();
document.querySelectorAll('[data-isotipo-foto]').forEach(isotipoFoto);
document.fonts.ready.then(() => document.querySelectorAll('svg.corazon').forEach(corazon));
})();
