// Vorka Learn · «Calculadora de fecha de corte y fecha límite de pago». Todo en el navegador; no guarda nada.
import { $ } from './comun.js';
import { hoyMX, diasEntre, sumarDias, fechaTexto, pagoQueViene, siguientesCortes, festivoPorConfirmar, esFinDeSemana, MESES } from './fechas-banco.js';

const raiz = $('cp');
if (raiz) {
  const corte = $('cp-corte'), dias = $('cp-dias'), dia = $('cp-dia'), res = $('cp-res');
  // data-recorrer="no": el emisor no publica que se pueda pagar el siguiente día hábil → se muestra la fecha tal cual
  const recorre = raiz.dataset.recorrer !== 'no';
  const ajustar = x => recorre || !x ? x : { ...x, limite: x.pago, inhabil: '' };
  const tipo = () => raiz.querySelector('input[name="cp-tipo"]:checked')?.value || 'despues';
  const num = (el, min, max) => { const n = parseInt(el.value, 10); return n >= min && n <= max ? n : null; };
  const faltan = n => n === 0 ? 'Es hoy' : n === 1 ? 'Es mañana' : `Faltan ${n} días`;
  const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  // «28 de febrero es domingo» / «16 de noviembre es día festivo para los bancos»
  const porque = f => `el ${+f.slice(8)} de ${MESES[+f.slice(5, 7) - 1]} ${esFinDeSemana(f) ? 'es ' + fechaTexto(f).split(' ')[0] : 'es día festivo para los bancos'}`;
  const vacio = t => { res.innerHTML = `<p class="cp-vacio">${esc(t)}</p>`; };

  function calcular() {
    $('cp-g-despues').hidden = tipo() !== 'despues';
    $('cp-g-dia').hidden = tipo() !== 'dia';
    const c = num(corte, 1, 31);
    if (!c) return vacio(corte.value ? 'El día de corte va del 1 al 31.' : 'Escribe tu día de corte y aquí aparece tu fecha límite de pago.');
    const v = tipo() === 'despues' ? num(dias, 1, 60) : num(dia, 1, 31);
    if (!v) return vacio(tipo() === 'despues' ? 'Escribe cuántos días hay entre tu corte y tu fecha límite de pago (del 1 al 60). Vienen en tu estado de cuenta.' : 'Escribe el día del mes en que pagas (del 1 al 31).');
    if (tipo() === 'dia' && v === c) return vacio('El día de pago no puede ser el mismo que el de corte.');
    const t = { corte_dia: c, pago_tipo: tipo(), pago_valor: v }, hoy = hoyMX();
    const lista = siguientesCortes(t, hoy, 3).map(ajustar);
    let p = ajustar(pagoQueViene(t, hoy));
    if (!p || p.limite < hoy) p = lista[0];
    const prox = lista[0], compra = sumarDias(prox.corte, 1), conCompra = ajustar(siguientesCortes(t, compra, 1)[0]);
    const diasCompra = diasEntre(compra, conCompra.limite);
    let html = '';
    {
      html += `<div class="cp-gran"><small>Tu próxima fecha límite de pago</small><b>${esc(fechaTexto(p.limite, hoy))}</b><p>${faltan(diasEntre(hoy, p.limite))}. ${p.corte > hoy ? 'Es por lo que compres hasta tu corte del' : 'Es por lo que compraste hasta tu corte del'} ${esc(fechaTexto(p.corte, hoy))}.</p></div>`;
      if (p.inhabil) html += `<p class="cp-nota">Tu estado de cuenta puede decir ${esc(fechaTexto(p.pago, hoy))}. Como ${esFinDeSemana(p.pago) ? 'es fin de semana' : 'es día festivo para los bancos'}, por ley puedes pagar hasta el ${esc(fechaTexto(p.limite, hoy))} sin recargo.</p>`;
    }
    html += `<p class="cp-nota"><b>Mejor día para comprar:</b> el ${esc(fechaTexto(compra, hoy))}, un día después de tu corte. Lo que compres ese día lo pagas hasta el ${esc(fechaTexto(conCompra.limite, hoy))}: ${diasCompra} días.</p>`;
    html += `<table class="cp-tabla"><caption>Tus próximos cortes</caption><thead><tr><th scope="col">Corte</th><th scope="col">Pagas hasta</th></tr></thead><tbody>${lista.map(x =>
      `<tr><td>${esc(fechaTexto(x.corte, hoy))}</td><td>${esc(fechaTexto(x.limite, hoy))}${x.inhabil ? `<small>Se recorre porque ${esc(porque(x.pago))}</small>` : ''}</td></tr>`).join('')}</tbody></table>`;
    if (recorre && [p, ...lista].some(x => x && festivoPorConfirmar(x.limite))) html += '<p class="di-info">Los días festivos bancarios del próximo año se confirman cuando la CNBV publica su calendario en diciembre.</p>';
    if (!recorre) html += '<p class="cp-nota">Si tu fecha cae en fin de semana o día festivo, paga antes: tu banco o tienda no publica que puedas pagar el siguiente día hábil.</p>';
    html += '<p class="di-info">Confirma siempre la fecha en tu estado de cuenta: algunos bancos manejan el corte de forma distinta en meses cortos.</p>';
    res.innerHTML = html;
  }
  raiz.addEventListener('input', calcular);
  raiz.addEventListener('change', calcular);
  calcular();
}
