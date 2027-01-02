// Compra visible en las páginas de investigación de los simuladores (nov 2026): universidades del PAA, EXANI-II y EXCOBA,
// calculadora PAA y aciertos UNAM. Antes solo había «Practicar con el simulador» al final y nadie llegaba.
//   tarjeta: va arriba, justo después de la herramienta o del texto de inicio: qué es, precio real de D1 y «Comprar».
//   barra:   la misma barra fija del celular que tiene la página de venta (t-barra), con «Comprar».
// Los dos botones llevan directo al formulario de compra del simulador con el plan Completo elegido (?plan=paquete#comprar).
import { esc } from '../paginas.js';
import { productoPorSlug } from '../modelo.js';
import { FLECHA } from '../marco.generado.js';
import { loboSVG } from './lobo.js';

const pesos = c => `$${(c / 100).toLocaleString('es-MX')}`;

// app: 'simulador-paa'… · nombre: 'Simulador PAA' · para: frase corta de para quién es («para la UNAM»)
// uni: clave de la universidad (PAA): la compra lleva ?uni= y la app la deja elegida al entrar; nota: lo que eso hace
// gratis: es la página del simulacro gratis (no se enlaza a sí misma)
export async function compraSimulador(env, { app, nombre, para = '', puntos = [], uni = '', nota = '', gratis = false }) {
  const ruta = `/${app}`;
  const [paquete, practica] = await Promise.all([productoPorSlug(env, `${app}-paquete`), productoPorSlug(env, `${app}-practica`)]).catch(() => [null, null]);
  const comprar = `${ruta}/?plan=paquete${uni ? `&uni=${encodeURIComponent(uni)}` : ''}#comprar`;
  if (!paquete) return { tarjeta: '', barra: '' };
  const desde = practica && practica.precio_centavos < paquete.precio_centavos ? practica.precio_centavos : null;
  // PAA: «como el real» no, mientras su Redacción no traiga las cinco operaciones del College Board (ene 2027)
  const lista = (puntos.length ? puntos : [app === 'simulador-paa' ? 'Exámenes de 175 preguntas, con cronómetro' : 'Exámenes como el real, con cronómetro', 'Tutor con pistas cuando fallas', 'Tu resultado estimado y qué reforzar']);
  const tarjeta = `<aside class="ca-caja" aria-label="Comprar el ${esc(nombre)}">
  <div class="ca-txt">
    <div class="ca-cab"><div class="ca-lobo">${loboSVG({ mentor: true, animo: 'feliz', titulo: 'Vorka Wolf' })}</div>
    <b class="ca-t">${esc(nombre)}${para ? ` <span>${esc(para)}</span>` : ''}</b></div>
    <ul>${lista.map(x => `<li>${esc(x)}</li>`).join('')}</ul>${nota ? `<p class="ca-nota">${esc(nota)}</p>` : ''}
  </div>
  <div class="ca-precio">
    <p><b class="num">${pesos(paquete.precio_centavos)}</b> <small>MXN · plan Completo${desde ? `, o desde ${pesos(desde)}` : ''}</small></p>
    <a class="btn acento" href="${comprar}">Comprar el simulador ${FLECHA}</a>
    ${gratis ? '' : `<a class="btn ca-gratis" href="${ruta}/gratis/">Probar 10 preguntas gratis</a>`}
  </div>
</aside>`;
  const barra = `<div class="t-barra" id="barra-compra"><div><b class="num">${pesos(paquete.precio_centavos)}</b><small>${esc(nombre)}</small></div><div class="sv-barra-b"><a class="btn acento chico" href="${comprar}">Comprar</a></div></div>`;
  return { tarjeta, barra };
}

export const CSS_COMPRA = `<style>
.ca-caja{display:grid;gap:16px;grid-template-columns:1fr;margin-top:24px;padding:20px;border-radius:var(--r);background:var(--card);border:1.5px solid var(--morado);box-shadow:var(--sombra);max-width:820px}
@media(min-width:760px){.ca-caja{grid-template-columns:1.3fr 1fr;align-items:center;padding:22px 24px}}
.ca-cab{display:flex;gap:12px;align-items:center}.ca-lobo{flex:none;width:58px}.ca-lobo svg,.ca-lobo img{display:block;width:100%;height:auto}
.ca-nota{margin:10px 0 0;font-size:14px;color:var(--morado);font-weight:600}
.ca-t{display:block;font-size:19px;letter-spacing:-.02em}.ca-t span{font-weight:600;color:var(--fg-2);font-size:15.5px}
.ca-txt ul{margin:10px 0 0;padding-left:18px;color:var(--fg-2);font-size:15px;display:grid;gap:4px}
.ca-precio p{margin:0 0 10px}.ca-precio b{font-size:28px;font-weight:800;letter-spacing:-.03em}.ca-precio small{color:var(--fg-2);font-size:14px}
.ca-precio .btn{width:100%;justify-content:center}
.ca-precio .ca-gratis{margin-top:10px;background:transparent;color:var(--morado);border:1.5px solid var(--morado);box-shadow:none}
.sv-barra-b{display:flex;gap:6px}.t-barra b,.t-barra small{white-space:nowrap}.t-barra .sv-barra-b .btn{padding-inline:12px;font-size:14px}@media(max-width:370px){.t-barra small{display:none}}
</style>`;
