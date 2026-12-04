// Vorka Learn · Herramientas gratis de dinero: «Calculadora de fecha de corte y fecha límite de pago» y «Calculadora de gastos
// diarios». Temas elegidos por búsqueda comprobada (autocompletado de Google MX, 3-dic-2026): «fecha de corte y fecha limite de
// pago», «calculadora fecha de corte y pago», «fecha limite de pago tarjeta de credito», «calculadora de gastos diarios».
// Textos, preguntas y HTML aquí; el diseño de la página lo pone src/learn/herramientas.js. El código del navegador vive en
// assets/herramientas/{corte-pago,gastos-diarios,fechas-banco}.js. Las dos terminan con el llamado a Clara de Vorka (promo: 'clara').
import { FLECHA } from '../marco.generado.js';
import { V_HERRAMIENTAS } from './herramientas-nuevas.js';

const js = nombre => `/assets/herramientas/${nombre}.js?v=${V_HERRAMIENTAS}`;
const CANDADO = '<p class="di-privado"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>';

export const CSS_DINERO = `
.cp-panel{display:grid;gap:26px;grid-template-columns:minmax(0,1fr) minmax(0,1.1fr);align-items:start}
@media (max-width:820px){.cp-panel{grid-template-columns:1fr}}
.cp-res{display:grid;gap:14px}
.cp-vacio{margin:0;padding:28px 20px;border:1px dashed var(--line-2,var(--line));border-radius:16px;text-align:center;color:var(--fg-2);font-size:15px}
.cp-gran{padding:20px 22px;border-radius:16px;background:var(--sec-s)}
.cp-gran small{display:block;font-size:13.5px;font-weight:650;color:var(--fg-2)}
.cp-gran b{display:block;font-size:clamp(26px,4.4vw,36px);letter-spacing:-.03em;line-height:1.1;margin:4px 0 6px;color:var(--fg)}
.cp-gran p{margin:0;font-size:15px;color:var(--fg-2);line-height:1.45}
.cp-nota{margin:0;padding:12px 14px;border-radius:12px;border:1px solid var(--line);font-size:14.5px;line-height:1.45;color:var(--fg)}
.cp-tabla{width:100%;border-collapse:collapse;font-size:14.5px}
.cp-tabla caption{text-align:left;font-weight:700;font-size:15px;margin-bottom:8px;color:var(--fg)}
.cp-tabla th,.cp-tabla td{text-align:left;padding:9px 8px;border-bottom:1px solid var(--line);vertical-align:top}
.cp-tabla th{font-size:13px;color:var(--fg-2);font-weight:650}
.cp-tabla td small{display:block;color:var(--fg-2);font-size:12.5px}
.gd-pesos{position:relative}.gd-pesos span{position:absolute;left:12px;bottom:11px;color:var(--fg-2);font-weight:600;font-size:16px;pointer-events:none}
.gd-pesos input{padding-left:26px!important}
.gd-cobro{grid-template-columns:repeat(3,1fr)}
@media (max-width:420px){.gd-cobro{grid-template-columns:1fr}}
.gd-mal{background:#FDECEC}.gd-mal b{color:#A12A2A}
`;

// ---------- portadas (SVG propios, 480 × 300) ----------
const marco = (fondo, interior, etiqueta) => `<svg viewBox="0 0 480 300" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${etiqueta}" preserveAspectRatio="xMidYMid slice"><rect width="480" height="300" fill="${fondo}"/>${interior}</svg>`;

function portadaCorte(pagoDia = 28, titulo = 'Corte el 8 · pago el 28') {
  const sombra = '<filter id="pc-s" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="10" stdDeviation="10" flood-color="#12305E" flood-opacity=".2"/></filter>';
  let dias = '';
  for (let i = 0; i < 35; i++) {
    const c = i % 7, r = Math.floor(i / 7), x = 110 + c * 38, y = 104 + r * 30, n = i - 1;
    if (n < 1 || n > 31) continue;
    const corte = n === 8, pago = n === pagoDia, finde = c === 0 || c === 6;
    const fondo = corte ? '#1F5FD6' : pago ? '#1F9D72' : 'none';
    dias += `${fondo !== 'none' ? `<circle cx="${x}" cy="${y - 5}" r="13" fill="${fondo}"/>` : ''}<text x="${x}" y="${y}" font-family="Inter,Arial,sans-serif" font-size="13" font-weight="${corte || pago ? 800 : 500}" fill="${corte || pago ? '#fff' : finde ? '#9AA3B2' : '#2B3140'}" text-anchor="middle">${n}</text>`;
  }
  return marco('#E4ECFA', `<defs>${sombra}</defs><circle cx="430" cy="40" r="80" fill="#D3E0F7"/><circle cx="40" cy="270" r="70" fill="#D3E0F7"/>
  <g filter="url(#pc-s)"><rect x="80" y="40" width="320" height="236" rx="16" fill="#fff"/></g>
  <rect x="80" y="40" width="320" height="40" rx="16" fill="#1F5FD6"/><rect x="80" y="64" width="320" height="16" fill="#1F5FD6"/>
  <text x="240" y="66" font-family="Inter,Arial,sans-serif" font-size="15" font-weight="800" fill="#fff" text-anchor="middle">${titulo}</text>
  ${dias}`, 'Un calendario con el día de corte y la fecha límite de pago marcados');
}

function portadaGastos() {
  const sombra = '<filter id="pg-s" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="10" stdDeviation="10" flood-color="#3C2A0E" flood-opacity=".2"/></filter>';
  const barras = [62, 48, 70, 40, 55, 66, 50].map((h, i) => `<rect x="${118 + i * 36}" y="${226 - h}" width="22" height="${h}" rx="6" fill="${h > 60 ? '#E08A2E' : '#F2C27B'}"/>`).join('');
  return marco('#F7EEDD', `<defs>${sombra}</defs><circle cx="60" cy="40" r="80" fill="#EFDFC0"/><circle cx="430" cy="270" r="80" fill="#EFDFC0"/>
  <g filter="url(#pg-s)"><rect x="90" y="40" width="300" height="220" rx="16" fill="#fff"/></g>
  <text x="114" y="76" font-family="Inter,Arial,sans-serif" font-size="14" font-weight="650" fill="#7A6A52">Hoy te alcanza</text>
  <text x="114" y="112" font-family="Inter,Arial,sans-serif" font-size="28" font-weight="800" fill="#2B2416">cada día</text>
  <line x1="110" y1="${226 - 56}" x2="370" y2="${226 - 56}" stroke="#2B2416" stroke-width="2" stroke-dasharray="5 5"/>
  ${barras}`, 'Una gráfica de gastos de la semana con una línea de lo que alcanza al día');
}

// ---------- «Calculadora de fecha de corte y fecha límite de pago» ----------
// o: { dias (prellenado), info (texto de ayuda), alPie (HTML después de la herramienta) }
const panelCorte = (llamado, o = {}) => `<div class="di" id="cp">
  <div class="cp-panel">
    <div class="di-opc">
      <label class="di-campo">¿Qué día es tu fecha de corte?<input id="cp-corte" type="number" inputmode="numeric" min="1" max="31" placeholder="Por ejemplo, 8"></label>
      <fieldset>
        <legend>¿Cómo te da tu banco el plazo para pagar?</legend>
        <div class="di-seg"><label><input type="radio" name="cp-tipo" value="despues" checked>Días después del corte</label><label><input type="radio" name="cp-tipo" value="dia">Un día fijo del mes</label></div>
      </fieldset>
      <label class="di-campo" id="cp-g-despues">Días que tienes para pagar después del corte<input id="cp-dias" type="number" inputmode="numeric" min="1" max="60" value="${o.dias || 20}"></label>
      <label class="di-campo" id="cp-g-dia" hidden>Día del mes en que pagas<input id="cp-dia" type="number" inputmode="numeric" min="1" max="31" placeholder="Por ejemplo, 28"></label>
      <p class="di-info">${o.info || 'Los dos datos vienen en la primera página de tu estado de cuenta y en la app de tu banco. Si no sabes cuántos días te dan, compara la fecha de corte con la fecha límite de pago de tu último estado de cuenta.'}</p>
    </div>
    <div class="cp-res" id="cp-res" aria-live="polite"><p class="cp-vacio">Escribe tu día de corte y aquí aparece tu fecha límite de pago.</p></div>
  </div>
  ${llamado}
  <noscript><p class="di-aviso">Para calcular tus fechas necesitas activar JavaScript en tu navegador.</p></noscript>
  ${CANDADO}Las cuentas se hacen en tu navegador. No pedimos el número de tu tarjeta ni guardamos lo que escribes.</p>
</div>`;

const textoCorte = `<h2>Fecha de corte y fecha límite de pago: no es lo mismo</h2>
  <p>La <b>fecha de corte</b> es el día en que tu banco cierra el periodo y suma todo lo que compraste desde el corte anterior. Con eso arma tu estado de cuenta.</p>
  <p>La <b>fecha límite de pago</b> llega unos días después. Es el último día para pagar lo de ese corte sin intereses y sin comisión por pago tardío. Lo que compres después del corte ya cuenta para el siguiente periodo.</p>
  <h2>Cómo usar la calculadora</h2>
  <p>Escribe el día de tu corte y elige cómo te da tu banco el plazo para pagar: algunos te dan un número de días después del corte y otros un día fijo de cada mes. La calculadora te dice tu próxima fecha límite, cuántos días te quedan, el mejor día para comprar y tus siguientes tres cortes.</p>
  <p>Funciona con cualquier tarjeta de crédito, sea de Nu, BBVA, Mercado Pago, Banorte, Coppel, Liverpool o cualquier otro banco o tienda, porque usa tus propios datos.</p>
  <h2>Fecha de corte y pago por banco</h2>
  <p>Cada banco da un plazo distinto. En <a href="/learn/herramientas/fecha-de-corte-y-pago/nu/">Nu son 10 días después del corte</a> y en <a href="/learn/herramientas/fecha-de-corte-y-pago/bbva/">BBVA son 20 días naturales</a>; en esas páginas la calculadora ya trae los días de cada banco y te explicamos cómo ver y cambiar tus fechas.</p>
  <h2>Si tu fecha límite cae en fin de semana o día festivo</h2>
  <p>Puedes pagar el siguiente día hábil sin que te cobren de más. Lo dice la Ley para la Transparencia y Ordenamiento de los Servicios Financieros en su artículo 18 Bis 4. La calculadora ya recorre la fecha con los días inhábiles bancarios que publica la CNBV. Aun así, si pagas por transferencia, hazlo con un día de margen: algunos pagos tardan en reflejarse.</p>
  <h2>El mejor día para comprar con tarjeta</h2>
  <p>El día después de tu corte. Lo que compres ese día entra al periodo siguiente, así que tienes casi un mes más los días para pagar antes de tu fecha límite. Si compras justo el día del corte, lo pagas en unos pocos días.</p>`;

const FAQ_CORTE = [
  ['¿La fecha de corte y la fecha límite de pago son lo mismo?', 'No. La fecha de corte es cuando el banco cierra tu periodo y suma lo que gastaste. La fecha límite de pago es el último día para pagar lo de ese corte sin intereses. Entre una y otra suele haber alrededor de 20 días, pero cada tarjeta es distinta: revisa la tuya.'],
  ['¿Qué pasa si mi fecha límite de pago cae en domingo o en día festivo?', 'Puedes pagar el siguiente día hábil sin recargo, según el artículo 18 Bis 4 de la Ley para la Transparencia y Ordenamiento de los Servicios Financieros. La calculadora te dice cuál es ese día.'],
  ['¿Dónde veo mi fecha de corte de Nu, BBVA, Mercado Pago o Coppel?', 'En la primera página de tu estado de cuenta, junto a la fecha límite de pago, y en la app de tu banco o tienda, en el detalle de tu tarjeta. Si no la encuentras, pregúntale a tu banco por su chat oficial.'],
  ['¿Cuánto tengo que pagar para no generar intereses?', 'El «pago para no generar intereses» que dice tu estado de cuenta, antes de la fecha límite. Si solo das el pago mínimo, lo demás genera intereses y la deuda crece.'],
  ['¿Cuál es el mejor día para usar mi tarjeta?', 'El día después de tu fecha de corte. Esa compra entra al siguiente periodo y tienes más tiempo para pagarla sin intereses.'],
  ['¿Mi fecha de corte cambia cada mes?', 'Normalmente es el mismo día cada mes. Si tu día de corte no existe en un mes corto, como el 31 en febrero, el banco usa el último día de ese mes. Algunos bancos lo ajustan de otra forma: compara con tu estado de cuenta.'],
  ['¿Guardan mis datos?', 'No. La calculadora funciona en tu navegador y no pide el número de tu tarjeta, tu nombre ni tu banco.'],
];

// ---------- «Calculadora de gastos diarios» ----------
const campoPesos = (id, etiqueta, ejemplo, ayuda = '') => `<label class="di-campo">${etiqueta}<span class="gd-pesos"><span aria-hidden="true">$</span><input id="${id}" type="text" inputmode="decimal" autocomplete="off" placeholder="${ejemplo}"></span>${ayuda ? `<small style="font-weight:400">${ayuda}</small>` : ''}</label>`;
const panelGastos = llamado => `<div class="di" id="gd">
  <div class="cp-panel">
    <div class="di-opc">
      ${campoPesos('gd-tengo', '¿Cuánto dinero tienes hoy?', 'Efectivo y lo que tienes en tu cuenta')}
      ${campoPesos('gd-pagos', '¿Cuánto tienes que pagar antes de que te vuelvan a pagar?', 'Renta, tarjeta, servicios, deudas', 'Suma lo que ya sabes que vas a pagar. Si no tienes, déjalo vacío.')}
      ${campoPesos('gd-guardar', '¿Cuánto quieres guardar?', 'Opcional')}
      <fieldset>
        <legend>¿Cuándo te vuelven a pagar?</legend>
        <div class="di-seg gd-cobro"><label><input type="radio" name="gd-cada" value="quincena" checked>Cada quincena</label><label><input type="radio" name="gd-cada" value="semana">Cada semana</label><label><input type="radio" name="gd-cada" value="fecha">Otra fecha</label></div>
      </fieldset>
      <label class="di-campo" id="gd-g-semana" hidden>Día en que te pagan<select id="gd-dia"><option value="1">Lunes</option><option value="2">Martes</option><option value="3">Miércoles</option><option value="4">Jueves</option><option value="5" selected>Viernes</option><option value="6">Sábado</option><option value="0">Domingo</option></select></label>
      <label class="di-campo" id="gd-g-fecha" hidden>Fecha de tu siguiente pago<input id="gd-fecha" type="date"></label>
    </div>
    <div class="cp-res" id="gd-res" aria-live="polite"><p class="cp-vacio">Escribe cuánto tienes y aquí aparece cuánto puedes gastar al día.</p></div>
  </div>
  ${llamado}
  <noscript><p class="di-aviso">Para hacer la cuenta necesitas activar JavaScript en tu navegador.</p></noscript>
  ${CANDADO}La cuenta se hace en tu navegador. No guardamos lo que escribes.</p>
</div>`;

const textoGastos = `<h2>Cómo saber cuánto puedes gastar al día</h2>
  <p>A lo que tienes hoy réstale lo que ya sabes que vas a pagar antes de tu siguiente ingreso y lo que quieres guardar. Lo que queda divídelo entre los días que faltan para que te vuelvan a pagar. Ese número es lo que puedes gastar cada día sin llegar en ceros a la quincena.</p>
  <p>Por ejemplo, si hoy tienes 3,000 pesos, debes pagar 1,200 de tu tarjeta y faltan 9 días para la quincena, te quedan 1,800 pesos: 200 pesos al día.</p>
  <h2>Cómo usarlo cada día</h2>
  <ul><li>Haz la cuenta en la mañana. Si ayer gastaste menos, hoy te alcanza un poco más; si gastaste de más, el número baja.</li><li>Cuenta como gasto lo que pagas con tarjeta de crédito: es dinero que vas a tener que pagar.</li><li>Si te sale muy poco al día, revisa primero los pagos que puedes mover o recortar antes de pedir prestado.</li></ul>
  <h2>Si te pagan antes por ser fin de semana</h2>
  <p>Muchas empresas pagan el viernes cuando la quincena cae en sábado o domingo. Si ya sabes la fecha exacta, elige «Otra fecha» para que la cuenta salga justa.</p>`;

const FAQ_GASTOS = [
  ['¿Cómo calculo cuánto puedo gastar al día?', 'Resta a tu dinero de hoy lo que tienes que pagar y lo que quieres ahorrar, y divide lo que queda entre los días que faltan para tu siguiente pago. La calculadora lo hace por ti y cuenta el día de hoy.'],
  ['¿Cuenta el día de hoy?', 'Sí. Cuenta desde hoy hasta un día antes de que te vuelvan a pagar, porque ese día ya tienes dinero nuevo.'],
  ['¿Cuándo cae la siguiente quincena?', 'La calculadora usa el día 15 y el último día del mes. Si tu trabajo paga otros días o se adelanta en fin de semana, elige «Otra fecha».'],
  ['¿Qué hago si me sale en ceros o negativo?', 'Quiere decir que lo que debes pagar es más de lo que tienes. Revisa qué pagos puedes mover, pide a tu banco opciones antes de tu fecha límite y evita cubrirlo con otra tarjeta, porque la deuda crece con los intereses.'],
  ['¿Guardan lo que escribo?', 'No. La cuenta se hace en tu navegador y no se envía a ningún lado.'],
];

export const LLAMADO_CLARA = `<div class="di-res-promo"><p><b>Que te lo diga cada mañana.</b> Clara de Vorka te dice cuánto puedes gastar hoy y te avisa antes de tu fecha límite de pago. Es gratis y no te pide las claves de tu banco.</p><a class="btn tinta" href="/tienda/clara/">Conoce Clara ${FLECHA}</a></div>`;

// Las dos, en el formato que usa src/learn/herramientas.js
export const DINERO = [
  { ruta: '/learn/herramientas/fecha-de-corte-y-pago/', nombre: 'Calculadora de fecha de corte y fecha límite de pago', corto: 'Fecha de corte y pago', grupo: 'dinero',
    alias: ['/learn/herramientas/fecha-limite-de-pago/', '/learn/herramientas/calculadora-fecha-de-corte/'],
    descripcion: 'Escribe tu día de corte y te dice tu fecha límite de pago, cuántos días te quedan y el mejor día para comprar. Con días inhábiles.',
    usos: ['Cualquier banco', 'Días festivos', 'Mejor día para comprar'], portada: portadaCorte,
    titulo: 'Calculadora de fecha de corte y fecha límite de pago | Vorka Learn',
    meta: 'Calcula gratis la fecha límite de pago de tu tarjeta de crédito a partir de tu fecha de corte, con fines de semana y días festivos, el mejor día para comprar y tus próximos cortes. Sirve para Nu, BBVA, Mercado Pago y cualquier banco.',
    h1: 'Calculadora de fecha de corte y fecha límite de pago',
    lead: 'Escribe el día de corte de tu tarjeta de crédito y te decimos hasta cuándo puedes pagar sin intereses, cuántos días te quedan y el mejor día para comprar. Ya toma en cuenta fines de semana y días festivos bancarios.',
    panel: panelCorte, texto: textoCorte, faq: FAQ_CORTE, script: js('corte-pago'), modulo: true, promo: 'clara', anuncios: ['clara', 'vuelve'], categoria: 'FinanceApplication' },
  { ruta: '/learn/herramientas/gastos-diarios/', nombre: 'Calculadora de gastos diarios', corto: 'Gastos diarios', grupo: 'dinero',
    alias: ['/learn/herramientas/cuanto-puedo-gastar-al-dia/'],
    descripcion: 'Pon lo que tienes, lo que debes pagar y cuándo te vuelven a pagar, y te dice cuánto puedes gastar al día hasta tu quincena.',
    usos: ['Hasta tu quincena', 'Semanal o quincenal', 'Con lo que quieres ahorrar'], portada: portadaGastos,
    titulo: 'Calculadora de gastos diarios: cuánto gastar al día | Vorka Learn',
    meta: 'Calcula gratis cuánto puedes gastar al día hasta tu siguiente quincena: resta lo que debes pagar y lo que quieres ahorrar y divide entre los días que faltan. Sin cuenta y sin guardar tus datos.',
    h1: 'Calculadora de gastos diarios',
    lead: 'Pon cuánto tienes hoy, lo que te falta pagar y cuándo te vuelven a pagar. Te decimos cuánto puedes gastar cada día para llegar a tu quincena sin quedarte en ceros.',
    panel: panelGastos, texto: textoGastos, faq: FAQ_GASTOS, script: js('gastos-diarios'), modulo: true, promo: 'clara', anuncios: ['clara', 'vuelve'], categoria: 'FinanceApplication' },
];

// ---------- Páginas por banco (solo bancos con búsqueda comprobada y datos con fuente oficial) ----------
// Viven bajo la calculadora general y usan la misma herramienta con los días del banco ya puestos. No van en el índice
// ni en «Más herramientas» como tarjetas: se ligan desde la calculadora general y desde el índice (ver herramientas.js).
// Vorka no es parte de ningún banco: sin logos ni colores de su marca, y se dice en la página.
const fuentes = l => `<h2>Fuentes</h2><ol class="he-fuentes">${l.map(([t, u]) => `<li><a href="${u}" rel="noopener">${t}</a></li>`).join('')}</ol>`;
const AVISO_BANCO = b => `<p class="di-info">Vorka México no es parte de ${b} ni trabaja con ${b}. Esta calculadora usa las reglas que ${b} publica; la fecha que vale es la de tu estado de cuenta.</p>`;

const textoNu = `<h2>¿Cuántos días tengo para pagar mi tarjeta Nu después del corte?</h2>
  <p>10 días naturales. En la tarjeta de crédito Nu, tu fecha límite de pago llega 10 días después de tu fecha de corte. Por ejemplo, si tu corte es el día 8, pagas a más tardar el día 18. Es menos tiempo que en otros bancos, donde suelen ser alrededor de 20 días, así que conviene tener el dinero listo desde el corte.</p>
  <h2>Cómo saber tu fecha de corte de Nu</h2>
  <p>Abre la app de Nu y entra a «Tarjeta de crédito». La fecha de corte aparece debajo de tu saldo actual. También viene en tu estado de cuenta, que Nu te avisa por correo cuando está listo y que puedes abrir en la misma sección, en «Estados de cuenta».</p>
  <h2>En Nu eliges tu fecha de pago, no tu fecha de corte</h2>
  <p>Nu te deja escoger tu fecha límite de pago y acomoda el corte solo, 10 días antes. Según Nu, el cambio se hace en la app: toca tu foto de perfil, entra a «Tarjeta de crédito», luego a «Fecha límite de pago», elige la nueva fecha y confírmala. Aplica desde el siguiente estado de cuenta, no en el que ya está corriendo.</p>
  <p>Tiene condiciones: solo se puede una vez cada 90 días y hasta 3 veces al año, no se puede deshacer y no está disponible si tienes un plan de pagos fijos, una compra diferida o meses sin intereses activos. Revisa lo que te diga tu app antes de cambiarla.</p>
  <h2>Si tu fecha límite cae en fin de semana o día festivo</h2>
  <p>Se recorre al siguiente día hábil y no caes en atraso. La calculadora ya hace ese ajuste con el calendario bancario de la CNBV.</p>
  ${fuentes([['Nu México: ¿Cuántos días tengo para pagar después de mi fecha de corte? (actualizado el 7 sep 2026)', 'https://blog.nu.com.mx/productos-nu/dudas-sobre-productos-nu/cuantos-dias-tengo-para-pagar-despues-de-mi-fecha-de-corte/'],
    ['Nu México: qué sí puedes ajustar en tu tarjeta de crédito Nu (7 sep 2026)', 'https://blog.nu.com.mx/productos-nu/tarjeta-de-credito/cambiar-escoger-fecha-limite-de-pago/'],
    ['Nu México: ¿Cómo saber la fecha de corte de mi tarjeta de crédito Nu? (actualizado el 7 sep 2026)', 'https://blog.nu.com.mx/productos-nu/dudas-sobre-productos-nu/como-saber-fecha-de-corte-tarjeta-de-credito-nu/'],
    ['Ley para la Transparencia y Ordenamiento de los Servicios Financieros, art. 18 Bis 4', 'https://www.diputados.gob.mx/LeyesBiblio/pdf/LTOSF.pdf']])}`;

const FAQ_NU = [
  ['¿Cuántos días después del corte se paga la tarjeta Nu?', '10 días naturales. Si tu corte es el día 8, tu fecha límite es el día 18. La fecha exacta viene en la app de Nu y en tu estado de cuenta.'],
  ['¿Puedo cambiar mi fecha de corte en Nu?', 'No directamente. Nu te deja elegir tu fecha límite de pago y el corte se mueve solo para quedar 10 días antes. El cambio se hace en la app y aplica desde el siguiente estado de cuenta.'],
  ['¿Dónde veo mi fecha de corte de Nu?', 'En la app de Nu, en «Tarjeta de crédito», debajo de tu saldo actual. También en tu estado de cuenta.'],
  ['¿Qué pasa si mi fecha de pago de Nu cae en domingo o día festivo?', 'Puedes pagar el siguiente día hábil sin caer en atraso. La calculadora te dice qué día es.'],
  ['¿Cuál es el mejor día para comprar con mi tarjeta Nu?', 'El día después de tu fecha de corte. Esa compra entra al siguiente periodo y la pagas hasta unos 40 días después.'],
];

const textoBbva = `<h2>¿Cuántos días tengo para pagar mi tarjeta BBVA después del corte?</h2>
  <p>20 días naturales. El contrato de la tarjeta de crédito Azul BBVA dice que tu fecha límite de pago es dentro de los 20 días naturales siguientes a tu fecha de corte. Por ejemplo, si tu corte es el día 6, pagas a más tardar el día 26. Son días naturales, contando fines de semana; en una página de educación financiera BBVA habla de días hábiles, pero el contrato dice naturales, así que guíate por la fecha de tu estado de cuenta.</p>
  <h2>Cómo saber tu fecha de corte de BBVA</h2>
  <p>Viene en la carátula de tu contrato y en cada estado de cuenta, junto a tu fecha límite de pago. BBVA dice que las dos fechas también se pueden consultar en la app BBVA, en el detalle de tu tarjeta.</p>
  <h2>¿Se puede cambiar la fecha de corte en BBVA?</h2>
  <p>BBVA explica que la fecha de corte ya viene definida desde que solicitas tu tarjeta y que la fecha límite se puede elegir al solicitarla. Su contrato agrega que, cuando BBVA te habilite la opción por sus medios electrónicos, puedes cambiar tu fecha límite de pago y con ella se mueve tu fecha de corte. Si no te aparece la opción, pregúntale a BBVA por sus canales oficiales.</p>
  <h2>Si tu fecha límite cae en fin de semana o día festivo</h2>
  <p>El contrato dice que cuando la fecha de pago es día inhábil bancario puedes pagar el siguiente día hábil, sin comisiones. La calculadora ya hace ese ajuste con el calendario bancario de la CNBV.</p>
  ${fuentes([['BBVA México: contrato y carátula de la tarjeta Azul BBVA, cláusula de pagos (RECA 0305-999-042935/03-01122-0526)', 'https://www.bbva.mx/content/dam/public-web/mexico/documents/personas/tarjetas/TDC_Azul.pdf'],
    ['BBVA México: Mi Primera Tarjeta BBVA, folleto (ejemplo de corte el 6 y pago el 26)', 'https://www.bbva.mx/content/dam/public-web/mexico/documents/personas/tarjetas/TCR_21.5x28_TDC_Mi_Primera_Tarjeta_V24.pdf'],
    ['BBVA México: Fecha de corte en mi tarjeta de crédito', 'https://www.bbva.mx/educacion-financiera/creditos/tarjeta-de-credito/que-es-la-fecha-de-corte-en-tu-tarjeta-de-credito.html'],
    ['BBVA México: Tarjeta de crédito Azul', 'https://www.bbva.mx/personas/productos/tarjetas-de-credito/tarjeta-de-credito-azul.html']])}`;

const FAQ_BBVA = [
  ['¿Cuántos días después del corte se paga la tarjeta BBVA?', '20 días naturales, según el contrato de la tarjeta Azul BBVA. Si tu corte es el día 6, tu fecha límite es el día 26. La fecha exacta viene en tu estado de cuenta.'],
  ['¿Son 20 días hábiles o naturales?', 'Naturales, según el contrato: cuentan sábados y domingos. Si el día 20 cae en día inhábil, puedes pagar el siguiente día hábil sin comisiones.'],
  ['¿Dónde veo mi fecha de corte de BBVA?', 'En tu estado de cuenta, en la carátula de tu contrato y en la app BBVA, en el detalle de tu tarjeta.'],
  ['¿Puedo cambiar mi fecha de corte en BBVA?', 'Viene definida desde que solicitas la tarjeta. El contrato permite cambiar la fecha límite de pago, y con ella el corte, cuando BBVA habilita esa opción en sus medios electrónicos.'],
  ['¿Cuál es el mejor día para comprar con mi tarjeta BBVA?', 'El día después de tu fecha de corte. Esa compra entra al siguiente periodo y la pagas hasta unos 50 días después.'],
];

const banco = (id, nombre, dias, texto, faq, extra) => ({
  ruta: `/learn/herramientas/fecha-de-corte-y-pago/${id}/`, nombre: `Fecha de corte y fecha límite de pago ${nombre}`, corto: nombre, grupo: 'banco', banco: nombre, padre: ['Fecha de corte y pago', '/learn/herramientas/fecha-de-corte-y-pago/'],
  descripcion: `Calcula la fecha límite de pago de tu tarjeta de crédito ${nombre}: ${dias} días después del corte, con días inhábiles.`,
  usos: [`${dias} días después del corte`], portada: () => portadaCorte(8 + dias, `${nombre} · corte el 8, pago el ${8 + dias}`),
  panel: l => panelCorte(l, { dias, info: `En ${nombre} son ${dias} días naturales después del corte: ya los pusimos. Tu fecha de corte viene en la app de ${nombre} y en tu estado de cuenta.` }) + AVISO_BANCO(nombre),
  texto, faq, script: js('corte-pago'), modulo: true, promo: 'clara', anuncios: ['clara', 'vuelve'], categoria: 'FinanceApplication', ...extra,
});
export const BANCOS_CORTE = [
  banco('nu', 'Nu', 10, textoNu, FAQ_NU, {
    titulo: 'Fecha de corte y fecha límite de pago Nu: calculadora | Vorka Learn',
    meta: 'En la tarjeta de crédito Nu pagas 10 días después de tu fecha de corte. Calcula tu fecha límite gratis, con días festivos, y aprende a ver y cambiar tu fecha en la app de Nu.',
    h1: 'Fecha de corte y fecha límite de pago de Nu',
    lead: 'En la tarjeta de crédito Nu tienes 10 días después de tu corte para pagar sin intereses. Escribe tu día de corte y te decimos tu fecha límite, cuántos días te quedan y el mejor día para comprar.' }),
  banco('bbva', 'BBVA', 20, textoBbva, FAQ_BBVA, {
    titulo: 'Fecha de corte y fecha límite de pago BBVA: calculadora | Vorka Learn',
    meta: 'En las tarjetas de crédito BBVA pagas dentro de los 20 días naturales después de tu fecha de corte. Calcula tu fecha límite gratis, con días festivos, y aprende dónde ver tu fecha de corte.',
    h1: 'Fecha de corte y fecha límite de pago de BBVA',
    lead: 'En la tarjeta de crédito BBVA tienes 20 días naturales después de tu corte para pagar sin intereses. Escribe tu día de corte y te decimos tu fecha límite, cuántos días te quedan y el mejor día para comprar.' }),
];
// Ligas a las páginas por banco (en la calculadora general y en el índice)
export const ligasBancos = () => `<p class="he-bancos"><b>Por banco:</b> ${BANCOS_CORTE.map(b => `<a href="${b.ruta}">${b.banco}</a>`).join(' · ')}</p>`;
