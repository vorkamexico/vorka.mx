// Vorka Learn · guías que cambian solas al pasar una fecha límite (p. ej. el 25 de enero de 2027 en las guías de la INE).
//   conPlazo(guia, { desde: '2027-01-26', titulo?, descripcion?, h1?, lead?, actualizado?, cambios: [[texto de antes, texto de después], …] })
// Devuelve la misma guía con sus textos en getters: hasta el día anterior sale tal cual, y desde las 0:00 de `desde` (hora del
// centro de México) sale con los datos nuevos. `cambios` se aplica a los apartados y a las preguntas frecuentes; una prueba
// (test/learn-plazo.test.js) falla si un texto de antes ya no existe en la guía. Este archivo no importa nada a propósito
// (ciclo de módulos, ver learn/datos.js) y no lee la hora al cargar: en Cloudflare, fuera de una visita, el reloj marca 1970.
const DE_TEXTO = ['titulo', 'descripcion', 'h1', 'lead', 'actualizado', 'actualizadoTxt'];
export const PLAZOS = [];

export function conPlazo(guia, plazo) {
  const inicio = Date.parse(`${plazo.desde}T06:00:00Z`);   // 0:00 en el centro de México (UTC−6 todo el año)
  const ya = () => Date.now() >= inicio;
  const cambia = t => (plazo.cambios || []).reduce((s, [antes, despues]) => s.split(antes).join(despues), t);
  let despues = null;
  const nueva = () => despues ??= {
    secciones: guia.secciones.map(s => ({ ...s, h2: cambia(s.h2), html: cambia(s.html) })),
    faq: (guia.faq || []).map(f => ({ ...f, p: cambia(f.p), r: cambia(f.r) })),
  };
  const x = { ...guia };
  for (const k of DE_TEXTO) if (plazo[k] !== undefined) Object.defineProperty(x, k, { enumerable: true, get: () => (ya() ? plazo[k] : guia[k]) });
  for (const k of ['secciones', 'faq']) Object.defineProperty(x, k, { enumerable: true, get: () => (ya() ? nueva()[k] : guia[k]) });
  PLAZOS.push({ guia, plazo });
  return x;
}
