// Vorka Learn · tarjeta «¿Tu examen es de admisión?» con la prueba gratis de cada simulador, para guías de estudio que sirven
// a cualquier examen (hoy «Cómo estudiar para un examen»). Va dentro del primer apartado y no al terminarlo: ahí queda el
// primer anuncio y AdSense no permite botones pegados a un anuncio. Sin precio: la compra se ofrece en cada simulador y en
// el llamado final. Sin imports a propósito (ver el ciclo en learn/datos.js); test/learn-enlaces.test.js la compara con GRATIS.
export const PRUEBAS_GRATIS = [
  ['Para la universidad', [['simulador-paa', 'PAA'], ['simulador-unam', 'UNAM'], ['simulador-ipn', 'IPN'], ['simulador-exani-ii', 'EXANI-II'], ['simulador-excoba', 'EXCOBA']]],
  ['Para la prepa', [['simulador-ecoems', 'ECOEMS'], ['simulador-prepa-ug', 'Prepa UG'], ['simulador-piense-ii', 'PIENSE II']]],
];

export const tarjetaPruebasGratis = () => `<aside class="lr-pg" aria-label="Pruebas gratis de examen de admisión">
  <p class="lr-pg-t">¿Tu examen es de admisión? Ponte a prueba gratis</p>
  <p class="lr-pg-s">Elige tu examen y contesta 10 preguntas. Al terminar ves en qué te fue bien y qué te falta estudiar. No necesitas cuenta ni tarjeta.</p>
  ${PRUEBAS_GRATIS.map(([t, l]) => `<div class="lr-pg-g"><b>${t}</b><div class="lr-pg-l">${l.map(([app, n]) => `<a href="/${app}/gratis/">${n}</a>`).join('')}</div></div>`).join('\n  ')}
  <p class="lr-pg-n">Son preguntas de práctica de Vorka México, no el examen oficial.</p>
</aside>`;

// Estilos (los incluye src/learn/estilos.js)
export const CSS_PRUEBAS = `
.lr-pg{margin:26px 0 30px;padding:clamp(18px,3vw,26px);border-radius:22px;background:var(--sec-s);border:1.5px solid var(--sec-t)}
.lr-art .lr-pg p{margin:0}
.lr-art .lr-pg .lr-pg-t{font-size:clamp(20px,2.4vw,23px);line-height:1.22;font-weight:800;letter-spacing:-.02em;color:var(--fg)}
.lr-art .lr-pg .lr-pg-s{margin-top:8px;font-size:16px;line-height:1.5;color:var(--fg-2)}
.lr-pg-g{margin-top:16px}.lr-pg-g b{display:block;margin-bottom:8px;font-size:14.5px;font-weight:700;color:var(--fg)}
.lr-pg-l{display:flex;flex-wrap:wrap;gap:8px}
.lr-art .lr-pg-l a{display:inline-flex;align-items:center;justify-content:center;min-height:46px;padding:0 18px;border-radius:999px;background:var(--fg);color:var(--bg);font-size:15.5px;font-weight:700;text-decoration:none}
.lr-art .lr-pg-l a:hover{opacity:.86}
.lr-art .lr-pg .lr-pg-n{margin-top:14px;font-size:13.5px;line-height:1.45;color:var(--fg-2)}
`;
