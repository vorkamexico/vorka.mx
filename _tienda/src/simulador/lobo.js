// La manada de Vorka: Vorka Wolf (mentor, la mascota oficial: lobo blanco, azul petróleo, oro y rojo) y el lobito que cada
// estudiante arma en el simulador (pelaje, accesorio, playera y nombre). Ilustración 2D plana en SVG, sin imágenes externas.
// Este archivo lo usan el servidor (páginas de venta) y la app: construir.py lo copia al cliente quitando los «export».
// loboSVG({ pelaje, accesorio, playera, animo, mentor, titulo }) → '<svg …>'.

export const PELAJES = {
  nieve: { nombre: 'Nieve', base: '#F4F5F7', claro: '#FFFFFF', sombra: '#DCE1E6' },
  gris: { nombre: 'Gris', base: '#A7B2BC', claro: '#EEF1F4', sombra: '#8D99A4' },
  canela: { nombre: 'Canela', base: '#C98E5A', claro: '#F6E7D6', sombra: '#AF7646' },
  carbon: { nombre: 'Carbón', base: '#454C55', claro: '#DADEE3', sombra: '#353B43' },
};
export const ACCESORIOS = { ninguno: 'Nada', lentes: 'Lentes', gorra: 'Gorra', audifonos: 'Audífonos', paliacate: 'Paliacate' };
export const PLAYERAS = { morado: ['Morado', '#6B2A85'], azul: ['Azul', '#1E5BB8'], petroleo: ['Petróleo', '#1B3A4B'], rojo: ['Rojo', '#B02A30'], oro: ['Oro', '#D99B26'], verde: ['Verde', '#2F7D5B'] };
export const ANIMOS = ['tranquilo', 'feliz', 'festejo', 'sorprendido', 'pensando', 'uy', 'cansado'];

const TINTA = '#1B3A4B', ORO = '#D99B26', ROJO = '#B02A30', MEJILLA = '#F2A7A0', OREJA = '#F3C6C0';

export function loboSVG(o) {
  o = o || {};
  var mentor = !!o.mentor;
  var p = mentor ? PELAJES.nieve : (PELAJES[o.pelaje] || PELAJES.gris);   // Vorka Wolf siempre es blanco
  var acc = mentor ? 'ninguno' : (ACCESORIOS[o.accesorio] ? o.accesorio : 'ninguno');
  var camisa = mentor ? TINTA : ((PLAYERAS[o.playera] || PLAYERAS.morado)[1]);
  var animo = ANIMOS.indexOf(o.animo) >= 0 ? o.animo : 'tranquilo';
  var L = 'stroke="' + TINTA + '" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"';
  var s = [];
  var pata = function (x, y) {
    return '<g><circle cx="' + x + '" cy="' + y + '" r="13" fill="' + p.base + '" ' + L + '/>' +
      '<path d="M' + (x - 5) + ' ' + (y - 9) + 'v5M' + x + ' ' + (y - 11) + 'v5M' + (x + 5) + ' ' + (y - 9) + 'v5" ' + L + ' fill="none" stroke-width="2"/></g>';
  };
  // Cuerpo: playera con la V de Vorka al pecho y el pecho de pelo claro
  s.push('<path d="M36 200C38 166 62 150 100 150s62 16 64 50Z" fill="' + camisa + '" ' + L + '/>');
  s.push('<path d="M82 150l18 22 18-22Z" fill="' + p.claro + '" ' + L + '/>');
  s.push('<path d="M124 176l5 9 5-9" fill="none" stroke="' + (mentor ? ORO : '#fff') + '" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>');
  if (mentor) s.push('<path d="M44 196l8-8 8 8M140 196l8-8 8 8" fill="none" stroke="' + ORO + '" stroke-width="2.5" stroke-linejoin="round"/>');
  if (acc === 'paliacate') s.push('<path d="M66 148q34 16 68 0l-34 38Z" fill="' + ROJO + '" ' + L + '/><circle cx="86" cy="158" r="2.4" fill="#fff"/><circle cx="100" cy="170" r="2.4" fill="#fff"/><circle cx="114" cy="158" r="2.4" fill="#fff"/><circle cx="100" cy="158" r="2.4" fill="#fff"/>');
  // Orejas
  s.push('<path d="M46 86L48 12l42 36Z" fill="' + p.base + '" ' + L + '/><path d="M57 70l0-40 23 21Z" fill="' + OREJA + '"/>');
  s.push('<path d="M154 86l-2-74-42 36Z" fill="' + p.base + '" ' + L + '/><path d="M143 70l0-40-23 21Z" fill="' + OREJA + '"/>');
  // Cabeza con mechones a los lados y antifaz claro
  s.push('<path d="M100 38c40 0 58 24 58 54l14 12-12 4 8 14-14 2c-8 22-28 34-54 34s-46-12-54-34l-14-2 8-14-12-4 14-12c0-30 18-54 58-54Z" fill="' + p.base + '" ' + L + '/>');
  s.push('<path d="M100 98c15 0 27 9 29 22 2 20-13 34-29 34s-31-14-29-34c2-13 14-22 29-22Z" fill="' + p.claro + '"/><ellipse cx="76" cy="86" rx="9" ry="4" fill="' + p.claro + '"/><ellipse cx="124" cy="86" rx="9" ry="4" fill="' + p.claro + '"/>');
  s.push('<path d="M100 44c-6 10-8 22-4 34h8c4-12 2-24-4-34Z" fill="' + p.sombra + '" opacity=".55"/>');
  if (mentor) s.push('<path d="M88 52l6 7 6-7 6 7 6-7" fill="none" stroke="' + ORO + '" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/><path d="M96 64l4 5 4-5" fill="none" stroke="' + ROJO + '" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>');
  // Mejillas
  if (animo !== 'cansado') s.push('<ellipse cx="62" cy="124" rx="8" ry="4.5" fill="' + MEJILLA + '" opacity=".7"/><ellipse cx="138" cy="124" rx="8" ry="4.5" fill="' + MEJILLA + '" opacity=".7"/>');
  // Ojos y cejas según el ánimo
  var ojo = function (x) {
    if (animo === 'feliz' || animo === 'festejo') return '<path d="M' + (x - 9) + ' 103q9-11 18 0" fill="none" ' + L + ' stroke-width="4"/>';
    if (animo === 'cansado') return '<path d="M' + (x - 8) + ' 102q8 6 16 0" fill="none" ' + L + ' stroke-width="3.5"/>';
    if (animo === 'sorprendido') return '<circle cx="' + x + '" cy="100" r="10.5" fill="#fff" ' + L + '/><circle cx="' + x + '" cy="101" r="5.5" fill="' + TINTA + '"/>';
    var dx = animo === 'pensando' ? 3 : 0, dy = animo === 'pensando' ? -3 : 0;
    return '<circle cx="' + x + '" cy="101" r="9" fill="' + TINTA + '"/><circle cx="' + (x + 3 + dx) + '" cy="' + (97 + dy) + '" r="3.2" fill="#fff"/>';
  };
  s.push(ojo(78) + ojo(122));
  var ceja = {
    tranquilo: ['M70 84q8-4 16 0', 'M114 84q8-4 16 0'],
    feliz: ['M70 84q8-5 16 0', 'M114 84q8-5 16 0'],
    festejo: ['M70 80q8-6 16 0', 'M114 80q8-6 16 0'],
    sorprendido: ['M70 80q8-7 16 0', 'M114 80q8-7 16 0'],
    pensando: ['M70 86q8-2 16-2', 'M114 80q8-6 16-1'],
    uy: ['M70 88q8-2 16-8', 'M130 88q-8-2-16-8'],
    cansado: ['M70 90q8 2 16 0', 'M114 90q8 2 16 0'],
  }[animo];
  s.push('<path d="' + ceja[0] + 'M' + ceja[1].slice(1) + '" fill="none" ' + L + ' stroke-width="' + (mentor ? 4.5 : 3.5) + '"/>');
  // Nariz y boca
  s.push('<path d="M88 112q12-7 24 0-2 10-12 13-10-3-12-13Z" fill="' + TINTA + '"/>');
  var boca = {
    tranquilo: '<path d="M100 124v5M91 131q9 7 18 0" fill="none" ' + L + '/>',
    feliz: '<path d="M100 124v4M88 130q12 16 24 0Z" fill="' + TINTA + '" ' + L + '/><path d="M94 136q6 5 12 0" fill="#E57B7B"/>',
    festejo: '<path d="M100 124v3M85 129q15 22 30 0Z" fill="' + TINTA + '" ' + L + '/><path d="M92 139q8 7 16 0" fill="#E57B7B"/>',
    sorprendido: '<path d="M100 124v4" ' + L + '/><ellipse cx="100" cy="137" rx="5.5" ry="7" fill="' + TINTA + '"/>',
    pensando: '<path d="M100 124v5M93 133q8 2 15-3" fill="none" ' + L + '/>',
    uy: '<path d="M100 124v5M90 136q5-5 10-1 5-4 10 1" fill="none" ' + L + '/>',
    cansado: '<path d="M100 124v5M93 133h14" fill="none" ' + L + '/>',
  }[animo];
  s.push(boca);
  // Accesorios
  if (acc === 'lentes') s.push('<g fill="none" ' + L + ' stroke-width="3.5"><rect x="62" y="88" width="32" height="26" rx="11"/><rect x="106" y="88" width="32" height="26" rx="11"/><path d="M94 99q6-4 12 0M62 98l-12-4M138 98l12-4"/></g>');
  if (acc === 'gorra') s.push('<path d="M58 68c0-34 84-34 84 0Z" fill="' + camisa + '" ' + L + '/><path d="M110 62q34-8 62 4-6 10-62 6Z" fill="' + camisa + '" ' + L + '/><path d="M100 36v30" stroke="' + TINTA + '" stroke-width="2" opacity=".35"/><circle cx="100" cy="36" r="3.5" fill="' + TINTA + '"/>');
  if (acc === 'audifonos') s.push('<path d="M46 94C44 30 156 30 154 94" fill="none" stroke="' + TINTA + '" stroke-width="7" stroke-linecap="round"/><rect x="34" y="84" width="16" height="30" rx="7" fill="' + camisa + '" ' + L + '/><rect x="150" y="84" width="16" height="30" rx="7" fill="' + camisa + '" ' + L + '/>');
  // Gestos con las patas y detalles del ánimo
  if (animo === 'festejo') {
    s.push('<path d="M52 166C40 150 34 134 30 118M148 166c12-16 18-32 22-48" fill="none" stroke="' + camisa + '" stroke-width="14" stroke-linecap="round"/>');
    s.push(pata(30, 112) + pata(170, 112));
    var chispa = function (x, y, r, c) { return '<path d="M' + x + ' ' + (y - r) + 'q2 ' + (r - 2) + ' ' + r + ' ' + r + 'q-' + (r - 2) + ' 2-' + r + ' ' + r + 'q-2-' + (r - 2) + '-' + r + '-' + r + 'q' + (r - 2) + '-2 ' + r + '-' + r + 'Z" fill="' + c + '"/>'; };
    s.push(chispa(28, 74, 8, ORO) + chispa(176, 70, 7, ORO) + chispa(164, 38, 5, mentor ? ROJO : camisa) + chispa(38, 40, 5, mentor ? ROJO : camisa));
  }
  if (animo === 'pensando') s.push('<path d="M140 196c4-20 2-34-8-44" fill="none" stroke="' + camisa + '" stroke-width="14" stroke-linecap="round"/>' + pata(126, 146));
  if (animo === 'uy') s.push('<path d="M156 76q6 8 0 12-6-4 0-12Z" fill="#8EC5E8" ' + L + ' stroke-width="2"/>');
  if (animo === 'cansado') s.push('<text x="150" y="52" font-family="Inter,system-ui,sans-serif" font-weight="800" font-size="18" fill="' + TINTA + '">z</text><text x="164" y="36" font-family="Inter,system-ui,sans-serif" font-weight="800" font-size="13" fill="' + TINTA + '">z</text>');
  var t = o.titulo || (mentor ? 'Vorka Wolf' : 'Tu lobito');
  return '<svg class="lobo" viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="' + String(t).replace(/[<>&"]/g, '') + '">' + s.join('') + '</svg>';
}

// Lobito que llega del navegador: solo opciones que existen y un nombre corto sin etiquetas. null si no sirve.
export function loboValido(x) {
  if (!x || typeof x !== 'object' || !PELAJES[x.pelaje]) return null;
  return { pelaje: x.pelaje, accesorio: ACCESORIOS[x.accesorio] ? x.accesorio : 'ninguno', playera: PLAYERAS[x.playera] ? x.playera : 'morado',
    nombre: String(x.nombre || '').replace(/[<>&"]/g, '').trim().slice(0, 20) };
}
