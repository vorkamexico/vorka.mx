// La manada de Vorka: Vorka Wolf (mentor, la mascota oficial) y el lobito que cada estudiante arma en el simulador (pelaje,
// playera y nombre). Ilustraciones (dic 2026) hechas a partir de la foto de la botarga, con 7 ánimos cada una; la playera
// del lobito lleva el isotipo oficial de Vorka (puesto desde el archivo de la marca, no dibujado). Viven en
// /assets/simulador/manada/ (fuente y script en PROPUESTAS/manada-simulador). Este archivo lo usan el servidor (páginas de
// venta) y la app: construir.py lo copia al cliente quitando los «export».
// loboSVG({ pelaje, playera, animo, mentor, titulo }) → '<img class="lobo" …>' (el nombre se quedó del primer dibujo en SVG).

export const PELAJES = {
  nieve: { nombre: 'Nieve', base: '#F1F3F5' },
  gris: { nombre: 'Gris', base: '#9AA3AD' },
  canela: { nombre: 'Canela', base: '#C07B45' },
  carbon: { nombre: 'Carbón', base: '#454C55' },
};
// Los accesorios se quedaron fuera de las ilustraciones; se conservan para leer lobitos que ya los tenían guardados
export const ACCESORIOS = { ninguno: 'Nada' };
export const PLAYERAS = { morado: ['Morado', '#6B2A85'], azul: ['Azul', '#1E5BB8'], petroleo: ['Petróleo', '#1B3A4B'], rojo: ['Rojo', '#B02A30'], oro: ['Oro', '#D99B26'], verde: ['Verde', '#2F7D5B'] };
export const ANIMOS = ['tranquilo', 'feliz', 'festejo', 'sorprendido', 'pensando', 'uy', 'cansado'];
export const RUTA_MANADA = '/assets/simulador/manada/';

export function loboSVG(o) {
  o = o || {};
  var animo = ANIMOS.indexOf(o.animo) >= 0 ? o.animo : 'tranquilo';
  var archivo = o.mentor ? 'vorka-wolf-' + animo
    : 'lobito-' + (PELAJES[o.pelaje] ? o.pelaje : 'gris') + '-' + (PLAYERAS[o.playera] ? o.playera : 'morado') + '-' + animo;
  var t = String(o.titulo || (o.mentor ? 'Vorka Wolf' : 'Tu lobito')).replace(/[<>&"]/g, '');
  return '<img class="lobo" src="' + RUTA_MANADA + archivo + '.webp" width="256" height="256" alt="' + t + '" decoding="async"' + (o.ansioso ? '' : ' loading="lazy"') + '>';
}

// Lobito que llega del navegador: solo opciones que existen y un nombre corto sin etiquetas. null si no sirve.
export function loboValido(x) {
  if (!x || typeof x !== 'object' || !PELAJES[x.pelaje]) return null;
  return { pelaje: x.pelaje, accesorio: 'ninguno', playera: PLAYERAS[x.playera] ? x.playera : 'morado',
    nombre: String(x.nombre || '').replace(/[<>&"]/g, '').trim().slice(0, 20) };
}
