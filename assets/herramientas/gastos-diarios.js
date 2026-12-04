// Vorka Learn · «Calculadora de gastos diarios: ¿cuánto puedo gastar al día?». Todo en el navegador; no guarda nada.
import { $ } from './comun.js';
import { hoyMX, fechaTexto, siguienteQuincena, siguienteDiaSemana, gastoDiario } from './fechas-banco.js';

const raiz = $('gd');
if (raiz) {
  const res = $('gd-res'), fecha = $('gd-fecha'), hoy = hoyMX();
  fecha.min = hoy;
  // «3,500.50» → 350050 centavos; vacío → 0; algo raro → null
  const centavos = el => { const t = el.value.replace(/[\s$,]/g, ''); if (!t) return 0; return /^\d+(\.\d{0,2})?$/.test(t) ? Math.round(parseFloat(t) * 100) : null; };
  const pesos = c => '$' + Math.floor(c / 100).toLocaleString('es-MX');
  const cada = () => raiz.querySelector('input[name="gd-cada"]:checked')?.value || 'quincena';
  const vacio = t => { res.innerHTML = `<p class="cp-vacio">${t}</p>`; };

  function calcular() {
    $('gd-g-semana').hidden = cada() !== 'semana';
    $('gd-g-fecha').hidden = cada() !== 'fecha';
    const tengo = centavos($('gd-tengo')), pagos = centavos($('gd-pagos')), guardar = centavos($('gd-guardar'));
    if ([tengo, pagos, guardar].includes(null)) return vacio('Escribe solo números, por ejemplo 3500 o 3,500.');
    if (!tengo) return vacio('Escribe cuánto tienes y aquí aparece cuánto puedes gastar al día.');
    let cobro = cada() === 'quincena' ? siguienteQuincena(hoy) : cada() === 'semana' ? siguienteDiaSemana(hoy, +$('gd-dia').value) : fecha.value;
    if (!cobro) return vacio('Elige la fecha de tu siguiente pago.');
    if (cobro <= hoy) return vacio('La fecha de tu siguiente pago tiene que ser después de hoy.');
    const r = gastoDiario({ tengo, pagos, guardar, hoy, cobro });
    const hasta = `${r.dias === 1 ? 'Hoy es tu último día' : `Son ${r.dias} días, contando hoy,`} antes de que te paguen el ${fechaTexto(cobro, hoy)}.`;
    if (r.libre <= 0) {
      res.innerHTML = `<div class="cp-gran gd-mal"><small>Puedes gastar al día</small><b>${pesos(0)}</b><p>Lo que tienes que pagar${guardar ? ' y lo que quieres guardar' : ''} suma ${pesos(pagos + guardar - tengo)} más de lo que tienes. ${hasta}</p></div>
        <p class="cp-nota">Revisa qué pagos puedes mover o recortar${guardar ? ', o guarda menos esta vez' : ''}. Si es una tarjeta, habla con tu banco antes de la fecha límite.</p>`;
      return;
    }
    res.innerHTML = `<div class="cp-gran"><small>Puedes gastar al día</small><b>${pesos(r.diario)}</b><p>${hasta}</p></div>
      ${r.dias >= 7 ? `<p class="cp-nota">Son unos <b>${pesos(r.semanal)} por semana</b>.</p>` : ''}
      <p class="cp-nota">Te quedan ${pesos(r.libre)} para gastar después de pagar ${pesos(pagos)}${guardar ? ` y guardar ${pesos(guardar)}` : ''}.</p>`;
  }
  raiz.addEventListener('input', calcular);
  raiz.addEventListener('change', calcular);
  calcular();
}
