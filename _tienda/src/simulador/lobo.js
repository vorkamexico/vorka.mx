// La manada de Vorka: Vorka Wolf (mentor, la mascota oficial) y el lobito que cada estudiante arma en el simulador (pelaje,
// playera y nombre). Ilustraciones (dic 2026) hechas a partir de la foto de la botarga, con 7 ánimos cada una; la playera
// del lobito lleva el isotipo oficial de Vorka (puesto desde el archivo de la marca, no dibujado). Viven en
// /assets/simulador/manada/ (fuente y script en PROPUESTAS/manada-simulador). Este archivo lo usan el servidor (páginas de
// venta) y la app: construir.py lo copia al cliente quitando los «export».
// loboSVG({ pelaje, playera, animo, mentor, titulo, + prendas }) → '<img class="lobo" …>' si va sin prendas; vestido, un
// <svg class="lobo"> con la misma ilustración y las prendas dibujadas encima (o detrás) según la pose.
// VESTIDOR (dic 2026): cada prenda se dibuja una vez y POSES dice dónde quedan la cabeza, los ojos y el cuello en cada ánimo.
// Lo del cuello pasa por debajo del hocico y las manos: CONTORNO recorta la ilustración y la vuelve a poner encima. Para sumar
// una prenda basta agregarla a PRENDAS y dibujarla en DIBUJO. Pelajes y contornos: PROPUESTAS/manada-simulador/vestidor.

export const PELAJES = {
  nieve: { nombre: 'Nieve', base: '#F1F3F5' },
  gris: { nombre: 'Gris', base: '#9AA3AD' },
  canela: { nombre: 'Canela', base: '#C07B45' },
  carbon: { nombre: 'Carbón', base: '#454C55' },
  rosa: { nombre: 'Rosa', base: '#EE9DBB' },
  lila: { nombre: 'Lila', base: '#B49AE0' },
  cielo: { nombre: 'Cielo', base: '#7FB2E5' },
  menta: { nombre: 'Menta', base: '#7FCBB0' },
};
// Los accesorios de la primera versión; se conserva la llave para leer lobitos que ya la tenían guardada
export const ACCESORIOS = { ninguno: 'Nada' };
export const PLAYERAS = { morado: ['Morado', '#6B2A85'], azul: ['Azul', '#1E5BB8'], petroleo: ['Petróleo', '#1B3A4B'], rojo: ['Rojo', '#B02A30'], oro: ['Oro', '#D99B26'], verde: ['Verde', '#2F7D5B'],
  rosa: ['Rosa', '#E0568F'], turquesa: ['Turquesa', '#1FA5A0'], negro: ['Negro', '#2B2B33'] };
export const ANIMOS = ['tranquilo', 'feliz', 'festejo', 'sorprendido', 'pensando', 'uy', 'cansado'];
export const RUTA_MANADA = '/assets/simulador/manada/';
// [nombre, color de fábrica]; sin color = la prenda tiene los suyos y no se pinta
export const PRENDAS = {
  cabeza: { gorro: ['Gorro tejido', 'rojo'], gorra: ['Gorra', 'azul'], boina: ['Boina', 'negro'], mono: ['Moño', 'rosa'], flor: ['Flor', 'naranja'], corona: ['Corona'], birrete: ['Birrete', 'negro'],
    mago: ['Gorro de mago', 'morado'], charro: ['Sombrero charro', 'negro'], fiesta: ['Gorrito de fiesta', 'turquesa'], navidad: ['Gorro navideño'] },
  lentes: { redondos: ['Redondos', 'negro'], cuadrados: ['Cuadrados', 'negro'], sol: ['De sol', 'negro'], corazon: ['De corazón', 'rosa'], estrella: ['De estrella', 'oro'], antifaz: ['Antifaz', 'rojo'] },
  cuello: { bufanda: ['Bufanda', 'rojo'], paliacate: ['Paliacate', 'rojo'], monito: ['Corbatín', 'negro'], corbata: ['Corbata', 'azul'], audifonos: ['Audífonos', 'blanco'], cadena: ['Placa de huella'], medalla: ['Medalla', 'azul'] },
  espalda: { capa: ['Capa', 'rojo'], alas: ['Alas', 'blanco'], globos: ['Globos'] },
};
export const COLORES = { rojo: ['Rojo', '#D8383F'], naranja: ['Naranja', '#F08A24'], oro: ['Oro', '#EDB52E'], verde: ['Verde', '#3C9A63'], turquesa: ['Turquesa', '#25AFA8'], azul: ['Azul', '#2F6FD6'],
  morado: ['Morado', '#7B3FA6'], rosa: ['Rosa', '#EE6FA3'], negro: ['Negro', '#34353F'], blanco: ['Blanco', '#F6F4EF'] };

// cab: centro de la frente entre las orejas [x, y, giro, escala] · ojos: cerca y lejos [x, y, rx, ry] · pata: a dónde va la
// varilla de los lentes · cue: la curva del cuello [x0, y0, cx, cy, x1, y1] · pecho: de dónde cuelga lo del cuello
const LADO = { cab: [127, 72, 3, .98], ojos: [[125, 121, 22, 21], [181, 118, 11, 19]], pata: [70, 112], cue: [84, 183, 128, 212, 182, 184], pecho: [137, 199] };
const POSES = {
  tranquilo: LADO, feliz: LADO,
  festejo: { cab: [128, 77, 0, .96], ojos: [[98.5, 127, 21, 19], [157, 127, 21, 19]], pata: null, cue: [82, 174, 128, 220, 174, 174], pecho: [128, 200] },
  sorprendido: { cab: [128, 68, 0, 1], ojos: [[100, 119, 21, 20], [156, 119, 21, 20]], pata: null, cue: [86, 177, 128, 210, 170, 177], pecho: [128, 194] },
  pensando: { cab: [117, 72, -7, .95], ojos: [[116, 119, 21, 21], [166, 105, 12, 18]], pata: [64, 116], cue: [82, 176, 122, 214, 178, 180], pecho: [116, 198] },
  uy: { cab: [128, 68, 0, 1], ojos: [[99, 120, 21, 20], [157, 120, 21, 20]], pata: null, cue: [90, 180, 128, 214, 166, 180], pecho: [128, 197] },
  cansado: { cab: [119, 60, 1, .94], ojos: [[82, 108, 17, 18], [142, 107, 22, 19]], pata: [196, 98], cue: [72, 176, 112, 210, 182, 170], pecho: [100, 196] },
};
// Cabeza y manos de cada ilustración, para ponerlas encima de lo que va en el cuello
const CONTORNO = {
  tranquilo: 'M167 26L171 26L176 31L181 43L180 44L183 51L185 62L184 88L190 98L194 112L197 116L202 118L206 122L206 125L204 128L210 133L206 141L208 146L208 154L205 163L198 171L196 176L189 183L180 187L177 185L170 184L164 184L161 186L142 183L105 184L103 182L101 184L97 184L89 178L85 182L77 179L71 178L59 173L55 169L58 162L54 160L44 149L47 145L51 143L46 137L46 135L63 118L63 114L58 101L58 90L57 89L58 67L63 46L69 33L73 29L76 28L87 34L99 47L108 60L110 65L112 66L129 57L133 62L138 61L154 37L163 28L166 27Z',
  feliz: 'M166 26L171 26L176 32L183 52L183 58L185 64L184 88L190 99L187 102L190 107L188 110L191 113L190 115L192 117L194 116L197 119L200 117L204 121L200 125L201 127L198 131L200 133L202 132L204 134L207 131L210 134L206 141L207 144L206 161L193 179L188 174L186 176L191 181L188 185L186 185L183 182L179 186L171 185L160 186L142 183L122 183L121 184L100 184L99 183L97 184L94 181L95 180L92 178L91 179L89 178L85 182L83 182L78 179L70 178L61 174L55 169L58 162L54 160L44 149L47 145L51 143L47 139L46 135L59 123L63 117L58 101L57 80L58 79L58 66L61 57L60 56L67 36L74 28L81 30L96 44L110 65L113 66L129 57L133 62L137 61L153 38L165 27Z',
  festejo: 'M75 38L83 41L88 45L100 57L111 73L115 73L120 67L130 69L133 66L140 72L144 73L155 56L173 40L179 38L185 43L191 57L195 75L195 101L190 118L197 127L199 127L206 121L211 121L217 126L224 127L228 131L229 136L234 141L235 146L233 151L229 155L226 156L224 160L213 169L213 171L203 187L194 196L191 194L189 196L183 190L182 187L184 185L179 180L178 177L177 172L171 169L165 174L164 173L160 176L150 187L146 186L144 188L124 188L121 185L123 183L121 181L117 185L115 183L113 185L112 184L110 185L106 181L101 184L82 168L78 171L77 177L74 182L75 183L71 191L67 195L65 194L62 197L51 186L41 168L35 164L31 160L30 157L21 150L20 143L26 136L27 131L32 126L38 126L44 121L49 121L56 128L61 124L64 119L60 103L59 93L59 84L61 74L60 72L67 47L70 42L74 39Z',
  sorprendido: 'M72 25L75 25L85 31L100 46L111 62L116 61L117 60L116 58L119 55L123 55L129 58L133 54L145 62L155 46L171 30L180 25L185 26L188 29L195 45L199 67L199 88L194 110L204 121L207 122L211 126L210 129L206 133L213 138L211 144L203 152L206 155L205 159L197 165L189 168L169 179L167 177L156 180L153 178L145 185L139 184L138 185L135 182L132 185L121 185L119 183L117 185L114 185L105 178L102 181L98 178L97 179L83 178L69 169L53 162L50 159L49 156L53 152L44 144L42 138L49 133L45 129L44 126L56 117L61 111L56 87L56 67L58 60L57 58L62 39L67 29L71 26ZM49 166L53 167L60 176L66 173L72 178L72 184L70 189L72 193L70 195L74 200L71 203L73 205L76 202L84 213L80 218L84 222L82 224L83 226L78 231L71 231L67 231L64 228L67 224L65 222L64 223L55 217L53 219L49 215L48 213L49 211L47 209L46 210L41 207L26 194L26 189L31 184L31 178L37 173L42 173L48 167ZM204 166L209 167L214 173L219 173L224 178L224 183L229 188L229 194L225 199L222 200L208 212L204 210L202 212L205 215L205 217L197 225L192 221L190 223L193 226L191 229L188 231L185 229L183 231L180 231L171 223L173 220L170 217L175 211L174 209L180 201L183 198L185 200L188 196L185 191L185 187L187 185L183 181L184 177L189 173L196 175L203 167Z',
  pensando: 'M152 25L154 25L162 33L168 46L173 62L175 82L172 85L170 83L168 85L171 88L170 91L173 95L175 97L176 96L180 100L179 101L180 104L174 111L180 115L178 118L182 122L177 127L179 129L182 128L188 132L190 130L194 133L197 136L194 140L198 144L190 152L187 149L185 151L189 155L185 160L187 163L186 169L182 173L184 177L185 190L174 198L171 195L167 201L162 203L161 202L157 208L158 210L155 213L155 215L151 219L149 218L147 220L149 222L142 229L140 227L138 229L139 230L134 235L132 234L127 239L115 239L109 234L110 232L104 227L105 222L109 218L108 217L117 208L119 209L121 207L123 208L133 200L137 195L138 191L142 184L139 175L130 175L112 178L107 178L104 175L100 179L95 174L90 180L89 179L77 179L73 178L70 175L73 172L72 171L73 169L71 167L69 168L67 166L61 165L52 158L51 155L56 150L51 145L51 143L58 136L62 128L65 125L59 115L63 111L55 104L54 101L51 84L51 69L55 49L61 43L65 43L77 49L94 63L101 71L107 68L117 59L121 64L126 62L129 59L137 41L142 34L151 26Z',
  uy: 'M71 25L74 25L80 28L89 35L104 52L110 62L115 61L116 60L115 58L118 55L129 58L133 54L144 62L156 45L170 31L180 25L185 26L189 30L193 38L198 56L198 64L200 72L198 97L194 110L203 120L212 126L211 129L207 133L214 138L214 141L203 152L207 156L207 158L199 165L196 166L193 172L183 181L192 194L196 190L199 193L202 200L199 203L194 197L192 199L198 207L200 206L204 210L205 214L202 224L196 230L188 233L180 233L176 229L177 228L175 226L174 227L169 222L164 216L162 211L165 208L160 203L158 184L156 182L150 182L146 185L144 183L140 187L112 187L108 183L104 183L102 181L98 184L95 190L95 200L93 208L91 210L91 214L78 232L74 233L62 232L53 224L50 217L50 207L53 198L56 195L60 199L62 197L64 198L66 196L64 193L70 189L68 186L73 181L71 179L69 181L62 173L60 168L48 158L48 155L51 152L44 146L41 141L41 138L47 134L43 126L50 121L61 109L57 100L55 89L55 64L60 42L65 30L70 26Z',
  cansado: 'M121 36L152 49L156 49L162 46L166 46L179 42L199 40L220 41L228 43L232 47L233 53L230 62L222 77L214 88L200 101L211 112L216 114L220 118L220 120L214 126L223 132L219 139L208 147L212 151L213 154L208 159L200 164L197 164L188 168L183 167L172 172L170 170L165 175L164 174L162 176L160 175L157 178L152 178L149 181L146 178L144 180L149 186L150 185L154 188L164 198L174 211L176 218L170 225L172 228L169 231L164 233L154 233L148 229L153 224L151 222L145 226L138 219L133 218L131 222L124 228L127 231L124 234L122 233L114 237L105 237L101 233L99 235L95 233L81 232L66 227L57 218L56 215L55 208L58 203L56 200L59 194L63 190L66 192L78 192L83 195L86 195L89 198L94 197L100 203L101 202L104 205L113 204L120 206L123 206L126 203L124 199L125 197L121 193L122 192L120 190L116 194L112 190L113 188L111 186L110 187L105 180L100 185L99 184L96 185L93 182L95 179L93 177L91 179L90 178L88 179L79 174L74 177L59 165L50 161L43 154L42 152L46 148L40 143L37 135L44 129L39 124L39 122L52 111L55 106L56 101L41 95L31 88L24 81L22 77L22 73L30 66L43 61L45 59L55 56L80 51L100 50L101 49L99 46L102 43L117 42L120 37Z',
};

const TINTA = '#22333F';
var lbN = 0;   // cada dibujo lleva su propio id de recorte (dos lobitos iguales en la página no se estorban)
function tono(hex, k) {   // k < 0 oscurece, k > 0 aclara
  return '#' + [1, 3, 5].map(function (i) { var v = parseInt(hex.slice(i, i + 2), 16); v = Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k); return ('0' + v.toString(16)).slice(-2); }).join('');
}
function tr(d, relleno, extra) { return '<path d="' + d + '" fill="' + relleno + '"' + (extra || '') + '/>'; }
function lin(d, color, g) { return '<path d="' + d + '" fill="none" stroke="' + color + '" stroke-width="' + g + '"/>'; }
function bola(x, y, r, relleno, extra) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + relleno + '"' + (extra || '') + '/>'; }
const SIN = ' stroke="none"';
function destello(x, y, r, c) { var q = r * .28; return tr('M' + x + ' ' + (y - r) + 'L' + (x + q) + ' ' + (y - q) + 'L' + (x + r) + ' ' + y + 'L' + (x + q) + ' ' + (y + q) + 'L' + x + ' ' + (y + r) + 'L' + (x - q) + ' ' + (y + q) + 'L' + (x - r) + ' ' + y + 'L' + (x - q) + ' ' + (y - q) + 'Z', c, SIN); }
function huella(x, y, k, c) { return '<g transform="translate(' + x + ' ' + y + ') scale(' + k + ')" fill="' + c + '" stroke="none"><ellipse cy="2.6" rx="4.4" ry="3.6"/><circle cx="-5" cy="-1.8" r="1.8"/><circle cx="-1.9" cy="-4.4" r="1.9"/><circle cx="1.9" cy="-4.4" r="1.9"/><circle cx="5" cy="-1.8" r="1.8"/></g>'; }

// Prendas de la cabeza: el 0,0 es el centro de la frente y lo de arriba es negativo
const GORROS = {
  gorro: function (c) {
    return bola(0, -49, 9.5, tono(c, .72)) + tr('M-35 0C-37-32-20-47 0-47S37-32 35 0Z', c) + tr('M14-45C30-40 37-26 35 0H22C25-20 23-34 14-45Z', tono(c, -.18), SIN) +
      lin('M-20-7C-22-24-16-36-9-43M0-8V-44M20-7C22-24 16-36 9-43', tono(c, -.26), 2) + '<rect x="-40" y="-11" width="80" height="19" rx="9.5" fill="' + tono(c, .72) + '"/>' +
      lin('M-26-7V4M-13-7V4M0-7V4M13-7V4M26-7V4', tono(c, .4), 2.4);
  },
  gorra: function (c) {
    return tr('M-35 1C-37-31-19-43 0-43S37-31 35 1Z', c) + tr('M15-41C31-35 37-22 35 1H23C25-18 24-31 15-41Z', tono(c, -.2), SIN) + lin('M-13-1C-14-20-9-34 0-42C9-34 14-20 13-1', tono(c, -.28), 1.8) + bola(0, -43, 3.6, tono(c, -.2)) +
      huella(0, -19, 1.25, '#fff') + tr('M-37 0C-22-12 22-12 37 0C41 10 24 14 0 14S-41 10-37 0Z', tono(c, -.14)) + lin('M-28 4C-14-3 14-3 28 4', tono(c, .25), 1.8);
  },
  boina: function (c) {
    return lin('M4-33C5-39 8-42 12-43', TINTA, 6) + lin('M4-33C5-39 8-42 12-43', c, 2.6) + tr('M-44-9C-48-28-20-37 4-34C32-33 47-18 40-5C32 4-34 4-44-9Z', c) + tr('M-34 1C-20 5 18 6 33 0C41-4 44-10 42-15C30-3-16-2-44-9C-42-4-38 0-34 1Z', tono(c, -.24), SIN) + lin('M-30-22C-22-28-12-30-2-30', tono(c, .35), 2.6);
  },
  mono: function (c) {
    return '<g transform="translate(-27 -1) rotate(-20)">' + tr('M-3 0C-14-17-30-17-30-4C-31 13-15 15-3 3Z', c) + tr('M3 0C14-17 30-17 30-4C31 13 15 15 3 3Z', c) + tr('M-24-3C-16-6-10-2-5 1C-12 6-22 8-25 4Z', tono(c, -.2), SIN) + tr('M24-3C16-6 10-2 5 1C12 6 22 8 25 4Z', tono(c, -.2), SIN) +
      '<rect x="-7" y="-8" width="14" height="18" rx="6" fill="' + tono(c, .22) + '"/></g>';
  },
  flor: function (c) {
    var p = '', k; for (k = 0; k < 6; k++) p += '<ellipse cx="0" cy="-12" rx="7.6" ry="9.6" transform="rotate(' + k * 60 + ')" fill="' + (k % 2 ? tono(c, .16) : c) + '"/>';
    return '<g transform="translate(-28 0)">' + tr('M8 10C18 6 28 10 31 18C21 22 11 19 8 10Z', '#4CA36B') + tr('M-8 10C-18 7-27 12-29 20C-19 23-11 19-8 10Z', '#3C8D5A') + p + bola(0, 0, 7, '#F7D65A') + '</g>';
  },
  corona: function () {
    return tr('M-34 2L-39-31L-21-17L-13-40L0-20L13-40L21-17L39-31L34 2C18 8-18 8-34 2Z', '#F2BE3A') + tr('M34 2L39-31L25-20L22 5.4C27 4.6 31 3.4 34 2Z', '#D79A1E', SIN) + lin('M-32-6C-16 0 16 0 32-6', '#C98A16', 2.4) +
      bola(-39, -32, 4.4, '#E9525C') + bola(-13, -41, 4.4, '#3E8BE0') + bola(13, -41, 4.4, '#3E8BE0') + bola(39, -32, 4.4, '#E9525C') + tr('M0-15L6-8L0-1L-6-8Z', '#8B45E8') + lin('M-28-20L-25-9', '#FBE08C', 2.6);
  },
  birrete: function (c) {
    return tr('M-29-14V1C-16 9 16 9 29 1V-14Z', tono(c, -.16)) + tr('M0-41L52-22L0-3L-52-22Z', c) + tr('M0-41L52-22L43-19L0-34L-43-19L-52-22Z', tono(c, .18), SIN) + lin('M0-22L38-14V4', TINTA, 5) + lin('M0-22L38-14V4', '#EDB52E', 2.6) + bola(0, -22, 3.4, '#EDB52E') + tr('M34 3H42L44 18H32Z', '#EDB52E');
  },
  mago: function (c) {
    return tr('M-31-3C-22-24-14-44 8-62C11-54 19-52 27-50C20-46 18-42 20-34C24-22 28-12 31-3Z', c) + tr('M8-62C11-54 19-52 27-50C20-46 18-42 20-34C24-22 28-12 31-3H17C15-24 10-40 8-62Z', tono(c, -.2), SIN) + destello(-10, -18, 7, '#FFD75E') + destello(9, -32, 5.5, '#FFD75E') + destello(12, -13, 4, '#FFD75E') +
      '<ellipse cx="0" cy="0" rx="50" ry="10.5" fill="' + tono(c, -.08) + '"/>' + lin('M-29-4C-12 2 12 2 29-4', '#EDB52E', 4.4);
  },
  charro: function (c) {
    return '<ellipse cx="0" cy="0" rx="64" ry="14" fill="' + tono(c, -.12) + '"/>' + tr('M-62-3C-66-15-54-17-46-9C-30-3 30-3 46-9C54-17 66-15 62-3C48 9-48 9-62-3Z', c) + lin('M-55-4C-36 6 36 6 55-4', '#EDB52E', 2.6) +
      tr('M-25-7C-24-30-17-47 0-47S24-30 25-7C12-1-12-1-25-7Z', c) + tr('M8-46C20-40 24-26 25-7C21-5 17-4 13-3.6C16-20 15-34 8-46Z', tono(c, -.22), SIN) + lin('M-24-13C-12-7 12-7 24-13', '#EDB52E', 4) + destello(0, -28, 8, '#F7D65A') + lin('M-13-20C-11-14 11-14 13-20', '#F7D65A', 1.8);
  },
  fiesta: function (c) {
    return tr('M-25 2L0-52L25 2C12 9-12 9-25 2Z', c) + tr('M-19-11L-11-28C-2-24 7-24 15.500-19L20-9C8-3-8-4-19-11Z', '#FFD75E', SIN) + tr('M-7-37L0-52L8-35C3-34-2-35-7-37Z', '#FF7AA8', SIN) + bola(-10, -2, 3, '#fff', SIN) + bola(7, 0, 3, '#fff', SIN) + bola(-1, -30, 2.6, '#fff', SIN) + tr('M-25 2L0-52L25 2C12 9-12 9-25 2Z', 'none') + bola(0, -53, 7.5, '#FF7AA8');
  },
  navidad: function () {
    return tr('M-34-4C-32-34-12-54 14-50C38-48 50-32 51-15C44-24 36-27 28-26C33-18 35-10 34-4Z', '#D8383F') + tr('M28-26C24-34 16-38 8-38C22-46 42-38 51-15C44-24 36-27 28-26Z', '#B3262E', SIN) + bola(51, -12, 9, '#fff') + '<rect x="-40" y="-11" width="80" height="19" rx="9.5" fill="#fff"/>' + lin('M-28 1C-20 5-14 5-8 1M6 1C14 5 20 5 28 1', '#D5DCE3', 2.2);
  },
};
// Lentes: la forma de cada mica a partir de su centro y su tamaño
const MICAS = {
  redondos: function (x, y, a, b) { return 'M' + (x - a) + ' ' + y + 'A' + a + ' ' + b + ' 0 1 1 ' + (x + a) + ' ' + y + 'A' + a + ' ' + b + ' 0 1 1 ' + (x - a) + ' ' + y + 'Z'; },
  cuadrados: function (x, y, a, b) { b *= .86; var r = Math.min(a, b) * .38; return 'M' + (x - a + r) + ' ' + (y - b) + 'H' + (x + a - r) + 'Q' + (x + a) + ' ' + (y - b) + ' ' + (x + a) + ' ' + (y - b + r) + 'V' + (y + b - r) + 'Q' + (x + a) + ' ' + (y + b) + ' ' + (x + a - r) + ' ' + (y + b) + 'H' + (x - a + r) + 'Q' + (x - a) + ' ' + (y + b) + ' ' + (x - a) + ' ' + (y + b - r) + 'V' + (y - b + r) + 'Q' + (x - a) + ' ' + (y - b) + ' ' + (x - a + r) + ' ' + (y - b) + 'Z'; },
  sol: function (x, y, a, b) { a *= 1.1; return 'M' + (x - a) + ' ' + (y - b * .72) + 'Q' + x + ' ' + (y - b) + ' ' + (x + a) + ' ' + (y - b * .72) + 'C' + (x + a * 1.04) + ' ' + (y + b * .5) + ' ' + (x + a * .5) + ' ' + (y + b) + ' ' + x + ' ' + (y + b) + 'S' + (x - a * 1.04) + ' ' + (y + b * .5) + ' ' + (x - a) + ' ' + (y - b * .72) + 'Z'; },
  corazon: function (x, y, a, b) { a *= 1.16; b *= 1.12; return 'M' + x + ' ' + (y + b) + 'C' + (x - a * 1.5) + ' ' + (y - b * .1) + ' ' + (x - a * .75) + ' ' + (y - b * 1.35) + ' ' + x + ' ' + (y - b * .45) + 'C' + (x + a * .75) + ' ' + (y - b * 1.35) + ' ' + (x + a * 1.5) + ' ' + (y - b * .1) + ' ' + x + ' ' + (y + b) + 'Z'; },
  estrella: function (x, y, a, b) { var p = [], k, g, r; for (k = 0; k < 10; k++) { g = Math.PI * (k / 5 - .5); r = k % 2 ? .62 : 1.24; p.push((x + a * r * Math.cos(g)).toFixed(1) + ' ' + (y + 1 + b * r * Math.sin(g)).toFixed(1)); } return 'M' + p.join('L') + 'Z'; },
};
function lentesDe(id, c, P) {
  var A = P.ojos[0], B = P.ojos[1], s = '';
  if (id === 'antifaz') {
    var m = function (e, k) { return MICAS.redondos(e[0], e[1] + 1, e[2] * k, e[3] * k); }, x0 = A[0] - A[2] * 1.5, x1 = B[0] + B[2] * 1.45, xm = (A[0] + A[2] + B[0] - B[2]) / 2, ym = (A[1] + B[1]) / 2;
    s = 'M' + x0 + ' ' + (A[1] - 14) + 'Q' + A[0] + ' ' + (A[1] - 33) + ' ' + xm + ' ' + (ym - 19) + 'Q' + B[0] + ' ' + (B[1] - 33) + ' ' + x1 + ' ' + (B[1] - 14) + 'Q' + (x1 + 2) + ' ' + (B[1] + 22) + ' ' + B[0] + ' ' + (B[1] + 26) + 'Q' + (xm + 5) + ' ' + (B[1] + 22) + ' ' + xm + ' ' + (ym + 9) + 'Q' + (xm - 5) + ' ' + (A[1] + 22) + ' ' + A[0] + ' ' + (A[1] + 26) + 'Q' + (x0 - 2) + ' ' + (A[1] + 22) + ' ' + x0 + ' ' + (A[1] - 14) + 'Z';
    return tr(s + m(A, .88) + m(B, .88), c, ' fill-rule="evenodd"');
  }
  var f = MICAS[id], oscuro = id !== 'redondos' && id !== 'cuadrados', marco = id === 'sol' ? tono(c, -.1) : c, g = oscuro ? 3.6 : 4.4;
  var union = 'M' + (A[0] + A[2] * .95) + ' ' + (A[1] - 4) + 'Q' + ((A[0] + A[2] + B[0] - B[2]) / 2) + ' ' + ((A[1] + B[1]) / 2 - 11) + ' ' + (B[0] - B[2] * .95) + ' ' + (B[1] - 4);
  if (P.pata) { var e = P.pata[0] < A[0] ? A : B, l = P.pata[0] < A[0] ? -1 : 1; union += 'M' + (e[0] + l * e[2] * .95) + ' ' + (e[1] - 4) + 'L' + P.pata[0] + ' ' + P.pata[1]; }
  s = lin(union, TINTA, 7.4) + lin(union, marco, 3.6);
  [A, B].forEach(function (o) {
    var d = f(o[0], o[1], o[2], o[3]);
    s += oscuro ? tr(d, id === 'sol' ? '#2B3140' : c, ' fill-opacity=".9" stroke="' + TINTA + '" stroke-width="' + (g + 1.6) + '"') + (id === 'sol' ? lin(d, marco, 2.4) : lin(d, tono(c, .4), 1.8)) + lin('M' + (o[0] - o[2] * .5) + ' ' + (o[1] + o[3] * .12) + 'L' + (o[0] - o[2] * .02) + ' ' + (o[1] - o[3] * .42), '#fff', 3)
      : tr(d, '#CFE8F7', ' fill-opacity=".28" stroke="' + TINTA + '" stroke-width="' + (g + 3) + '"') + lin(d, marco, g - .6) + lin('M' + (o[0] - o[2] * .55) + ' ' + (o[1] - o[3] * .1) + 'L' + (o[0] - o[2] * .2) + ' ' + (o[1] - o[3] * .52), '#fff', 2.4);
  });
  return s;
}
// Cuello: una curva (P.cue) y un punto del pecho del que cuelga lo demás
const CUELLOS = {
  bufanda: function (c, P) {
    var q = P.cue, d = 'M' + q[0] + ' ' + q[1] + 'Q' + q[2] + ' ' + q[3] + ' ' + q[4] + ' ' + q[5], x = q[0] + (q[4] - q[0]) * .27, y = (q[1] + q[3]) / 2 + 1, cl = tono(c, .72);
    return '<g transform="translate(' + x + ' ' + y + ') rotate(7)">' + tr('M-10-2H11L13 33H-12Z', c) + tr('M-11.200 17H12L12.400 24H-11.600Z', cl, SIN) + lin('M-9 34V39M-3 34V39M3 34V39M9 34V39', TINTA, 3.4) + tr('M-10-2H11L13 33H-12Z', 'none') + '</g>' +
      lin(d, TINTA, 25) + lin(d, c, 19) + '<path d="' + d + '" fill="none" stroke="' + cl + '" stroke-width="19" stroke-linecap="butt" stroke-dasharray="7 15"/>' + '<g transform="translate(' + x + ' ' + (y - 1) + ') rotate(9)"><rect x="-13" y="-11" width="27" height="22" rx="8" fill="' + tono(c, -.12) + '"/></g>';
  },
  paliacate: function (c, P) {
    var q = P.cue, x = P.pecho[0], y = P.pecho[1], d = 'M' + (q[0] + 4) + ' ' + q[1] + 'Q' + q[2] + ' ' + q[3] + ' ' + (q[4] - 4) + ' ' + q[5];
    return tr(d + 'Q' + (x + 26) + ' ' + (y + 20) + ' ' + x + ' ' + (y + 34) + 'Q' + (x - 28) + ' ' + (y + 20) + ' ' + (q[0] + 4) + ' ' + q[1] + 'Z', c) + lin('M' + (x - 24) + ' ' + (y + 9) + 'Q' + (x - 14) + ' ' + (y + 21) + ' ' + x + ' ' + (y + 27) + 'Q' + (x + 14) + ' ' + (y + 21) + ' ' + (x + 24) + ' ' + (y + 9), '#fff', 2.2) +
      bola(x - 13, y + 8, 2.4, '#fff', SIN) + bola(x + 13, y + 8, 2.4, '#fff', SIN) + bola(x, y + 18, 2.4, '#fff', SIN) + bola(x, y + 6, 2.4, '#fff', SIN) + lin(d, TINTA, 11) + lin(d, tono(c, -.16), 6);
  },
  monito: function (c, P) {
    return '<g transform="translate(' + P.pecho[0] + ' ' + (P.pecho[1] + 3) + ')">' + tr('M-3-4C-12-13-24-14-26-9C-28-3-28 5-26 11C-23 15-12 13-3 5Z', c) + tr('M3-4C12-13 24-14 26-9C28-3 28 5 26 11C23 15 12 13 3 5Z', c) + lin('M-20-3L-9 0M20-3L9 0M-20 6L-9 3M20 6L9 3', tono(c, -.3), 2) + '<rect x="-7" y="-7" width="14" height="15" rx="5" fill="' + tono(c, .18) + '"/></g>';
  },
  corbata: function (c, P) {
    var x = P.pecho[0], y = P.pecho[1];
    return tr('M' + (x - 6) + ' ' + (y + 5) + 'L' + (x + 6) + ' ' + (y + 5) + 'L' + (x + 12) + ' ' + (y + 30) + 'L' + x + ' ' + (y + 40) + 'L' + (x - 12) + ' ' + (y + 30) + 'Z', c) + tr('M' + (x - 8.500) + ' ' + (y + 17) + 'L' + (x + 8) + ' ' + (y + 11) + 'L' + (x + 9) + ' ' + (y + 16) + 'L' + (x - 9.500) + ' ' + (y + 23) + 'Z', tono(c, .55), SIN) + tr('M' + (x - 11) + ' ' + (y + 29) + 'L' + (x + 10.500) + ' ' + (y + 22) + 'L' + (x + 11.500) + ' ' + (y + 27) + 'L' + (x - 7) + ' ' + (y + 34) + 'Z', tono(c, .55), SIN) +
      tr('M' + (x - 10) + ' ' + (y - 6) + 'H' + (x + 10) + 'L' + (x + 6) + ' ' + (y + 7) + 'H' + (x - 6) + 'Z', tono(c, -.16));
  },
  audifonos: function (c, P) {
    var q = P.cue, d = 'M' + q[0] + ' ' + q[1] + 'Q' + q[2] + ' ' + q[3] + ' ' + q[4] + ' ' + q[5], copa = function (x, y, g) { return '<g transform="translate(' + x + ' ' + y + ') rotate(' + g + ')"><rect x="-14" y="-13" width="28" height="33" rx="11" fill="#3A3F4D"/><rect x="-10" y="-13" width="20" height="33" rx="9" fill="' + c + '"/><circle cy="3.500" r="4.600" fill="' + tono(c, -.2) + '" stroke="none"/></g>'; };
    return lin(d, TINTA, 12) + lin(d, c, 6.6) + copa(q[0] + 13, q[1] + 23, 12) + copa(q[4] - 13, q[5] + 23, -12);
  },
  cadena: function (c, P) {
    var q = P.cue, x = P.pecho[0], y = P.pecho[1] + 13, d = 'M' + (q[0] + 6) + ' ' + q[1] + 'Q' + (x - 24) + ' ' + (y - 3) + ' ' + x + ' ' + (y - 3) + 'T' + (q[4] - 6) + ' ' + q[5];
    d = 'M' + (q[0] + 6) + ' ' + q[1] + 'Q' + (x - 26) + ' ' + (y - 6) + ' ' + x + ' ' + (y - 5) + 'Q' + (x + 26) + ' ' + (y - 6) + ' ' + (q[4] - 6) + ' ' + q[5];
    return lin(d, TINTA, 7) + lin(d, '#F2BE3A', 3.6) + bola(x, y + 6, 12.5, '#F2BE3A') + bola(x, y + 6, 8.8, '#FBDD84', SIN) + huella(x, y + 6.6, 1.05, '#8A5B0B');
  },
  medalla: function (c, P) {
    var q = P.cue, x = P.pecho[0], y = P.pecho[1] + 19, a = 'M' + (q[0] + 10) + ' ' + q[1] + 'L' + (x - 3) + ' ' + (y - 8) + 'L' + (q[4] - 10) + ' ' + q[5];
    return lin(a, TINTA, 15) + lin(a, c, 9) + lin(a, '#fff', 2.6) + bola(x, y + 3, 14, '#F2BE3A') + bola(x, y + 3, 9.8, '#FBDD84', ' stroke="#C98A16" stroke-width="1.800"') + '<text x="' + x + '" y="' + (y + 8.500) + '" text-anchor="middle" font-family="Inter,system-ui,sans-serif" font-weight="800" font-size="15" fill="#8A5B0B" stroke="none">1</text>';
  },
};
const ESPALDAS = {
  capa: function (c) { return tr('M86 172C52 182 30 206 16 238C36 232 48 240 64 238C96 246 160 246 192 238C208 240 220 232 240 238C226 206 204 182 170 172Z', c) + lin('M52 200C44 212 38 222 34 233M204 200C212 212 218 222 222 233', tono(c, -.3), 3) + tr('M86 172C52 182 30 206 16 238C24 235.500 30 235.500 36 236C46 212 62 192 90 182ZM170 172C204 182 226 206 240 238C232 235.500 226 235.500 220 236C210 212 194 192 166 182Z', tono(c, .22), SIN); },
  alas: function (c) {
    var a = tr('M92 206C60 214 36 206 26 192C32 193 37 192 40 190C22 184 10 168 9 150C16 156 23 157 29 156C15 144 9 124 14 104C36 116 76 140 96 176Z', c) + lin('M40 190C52 191 62 189 70 184M29 156C44 162 56 164 66 161', tono(c, -.18), 3);
    return a + '<g transform="matrix(-1 0 0 1 256 0)">' + a + '</g>';
  },
  globos: function () { return lin('M224 74C222 130 206 170 178 206M204 46C206 110 200 160 178 206M238 118C234 150 210 182 178 206', TINTA, 1.8) + [[204, 28, '#EE6FA3'], [238, 98, '#2F6FD6'], [228, 58, '#EDB52E']].map(function (g) { return '<ellipse cx="' + g[0] + '" cy="' + g[1] + '" rx="17" ry="20.500" fill="' + g[2] + '"/>' + tr('M' + (g[0] - 4) + ' ' + (g[1] + 25) + 'L' + g[0] + ' ' + (g[1] + 20) + 'L' + (g[0] + 4) + ' ' + (g[1] + 25) + 'Z', g[2]) + '<ellipse cx="' + (g[0] - 6) + '" cy="' + (g[1] - 8) + '" rx="3.600" ry="5.600" transform="rotate(24 ' + (g[0] - 6) + ' ' + (g[1] - 8) + ')" fill="#fff" fill-opacity=".7" stroke="none"/>'; }).join(''); },
};
function colorPrenda(o, k) { var p = PRENDAS[k][o[k]], c = p[1] && COLORES[o[k + 'C']] ? o[k + 'C'] : p[1]; return c ? COLORES[c][1] : ''; }
function dibuja(o, k, P) {
  if (!o[k] || !Object.prototype.hasOwnProperty.call(PRENDAS[k], o[k])) return '';
  var c = colorPrenda(o, k), h = P.cab;
  var s = k === 'cabeza' ? '<g transform="translate(' + h[0] + ' ' + h[1] + ') rotate(' + h[2] + ') scale(' + h[3] + ')">' + GORROS[o[k]](c) + '</g>'
    : k === 'lentes' ? lentesDe(o[k], c, P) : k === 'cuello' ? CUELLOS[o[k]](c, P) : ESPALDAS[o[k]](c);
  return '<g stroke="' + TINTA + '" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">' + s + '</g>';
}
export function vestido(o) { return !!o && !o.mentor && Object.keys(PRENDAS).some(function (k) { return !!o[k] && Object.prototype.hasOwnProperty.call(PRENDAS[k], o[k]); }); }
// Una prenda sola, para el botón del vestidor
export function prendaSVG(k, id, color) {
  var o = {}; o[k] = id; o[k + 'C'] = color; var P = POSES.sorprendido;
  var caja = { mono: '64 40 74 54', flor: '62 40 76 56', capa: '6 150 244 110', alas: '0 90 256 126', globos: '168 0 94 128' }[id] || { cabeza: '58 -2 140 94', lentes: '66 86 124 68', cuello: '74 166 108 74' }[k];
  return '<svg viewBox="' + caja + '" aria-hidden="true">' + dibuja(o, k, P) + '</svg>';
}

// Las capas por separado, para pintarlo en un <canvas> (la imagen para compartir de la Liga)
export function capasLobo(o) {
  var P = POSES[o.animo], s = function (h) { return h ? 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" width="768" height="768">' + h + '</svg>') : ''; };
  return { atras: s(dibuja(o, 'espalda', P)), cuello: s(dibuja(o, 'cuello', P)), contorno: CONTORNO[o.animo], frente: s(dibuja(o, 'lentes', P) + dibuja(o, 'cabeza', P)) };
}

export function loboSVG(o) {
  o = o || {};
  var animo = ANIMOS.indexOf(o.animo) >= 0 ? o.animo : 'tranquilo';
  var archivo = o.mentor ? 'vorka-wolf-' + animo
    : 'lobito-' + (PELAJES[o.pelaje] ? o.pelaje : 'gris') + '-' + (PLAYERAS[o.playera] ? o.playera : 'morado') + '-' + animo;
  var t = String(o.titulo || (o.mentor ? 'Vorka Wolf' : 'Tu lobito')).replace(/[<>&"]/g, '');
  var src = (o.base || '') + RUTA_MANADA + archivo + '.webp';
  if (!vestido(o)) return '<img class="lobo" src="' + src + '" width="256" height="256" alt="' + t + '" decoding="async"' + (o.ansioso ? '' : ' loading="lazy"') + '>';
  var P = POSES[animo], foto = '<image href="' + src + '" width="256" height="256"', cue = dibuja(o, 'cuello', P), id = 'lbc' + (++lbN);
  return '<svg class="lobo" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" width="256" height="256" role="img" aria-label="' + t + '">' + dibuja(o, 'espalda', P) + foto + '/>' +
    (cue ? '<clipPath id="' + id + '"><path d="' + CONTORNO[animo] + '"/></clipPath>' + cue + foto + ' clip-path="url(#' + id + ')"/>' : '') + dibuja(o, 'lentes', P) + dibuja(o, 'cabeza', P) + '</svg>';
}

// Lobito que llega del navegador: solo opciones que existen y un nombre corto sin etiquetas. null si no sirve.
// Las prendas solo se guardan si trae alguna: { cabeza: 'gorro', cabezaC: 'rojo', lentes, lentesC, cuello, cuelloC, espalda, espaldaC }
export function loboValido(x) {
  var es = function (ops, id) { return typeof id === 'string' && Object.prototype.hasOwnProperty.call(ops, id); };
  if (!x || typeof x !== 'object' || !es(PELAJES, x.pelaje)) return null;
  var r = { pelaje: x.pelaje, accesorio: 'ninguno', playera: es(PLAYERAS, x.playera) ? x.playera : 'morado',
    nombre: String(x.nombre || '').replace(/[<>&"]/g, '').trim().slice(0, 20) };
  Object.keys(PRENDAS).forEach(function (k) {
    if (!es(PRENDAS[k], x[k])) return;
    r[k] = x[k]; if (PRENDAS[k][x[k]][1] && es(COLORES, x[k + 'C'])) r[k + 'C'] = x[k + 'C'];
  });
  return r;
}
