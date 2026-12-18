// /tienda/gracias?order=<uuid> · estado de la orden; se actualiza solo cada 5 s durante 2 minutos.
// GET /api/ordenes/<uuid> · estado mínimo para ese sondeo (sin datos personales).
import { one, all, run, json, fail, correoOculto } from './util.js';
import { pagina, aviso, esc } from './paginas.js';
import { eventoPagina } from './meta.js';
import { FLECHA, CHECK } from './marco.generado.js';
import { PCT_REFERIDO } from './descuentos.js';
import { SOPORTE } from './correo.js';
import { WA_PAGINA_WEB } from './paginaweb.js';
import { WA_APP_MEDIDA } from './appmedida.js';
import { WA_DISENO_PYMES } from './disenopymes.js';
import { siguienteDe, bloqueGracias, CSS_GRACIAS } from './siguiente.js';

// Si no llegó nada (p. ej. el correo se escribió mal al pagar), que sepan a dónde escribir
const SIN_CORREO = ` Si aun así no te llega nada, escríbenos a <a href="mailto:${SOPORTE.correo}">${SOPORTE.correo}</a> o por <a href="${SOPORTE.whatsapp}?text=${encodeURIComponent('Hola Vorka, hice una compra en la tienda y no me llegó el correo.')}" target="_blank" rel="noopener">WhatsApp</a> y lo resolvemos.`;

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const ESPERA_EFECTIVO = ['oxxo', 'customer_balance'];

async function leer(env, id) {
  if (!UUID.test(id || '')) return null;
  return one(env, `SELECT o.id, o.estado, o.metodo_pago, o.email, o.correo_enviado_at, o.monto_centavos, o.moneda, o.proveedor,
      (SELECT p.slug FROM order_items i JOIN products p ON p.id = i.product_id WHERE i.order_id = o.id ORDER BY i.id LIMIT 1) slug,
      (SELECT p.contenido FROM order_items i JOIN products p ON p.id = i.product_id WHERE i.order_id = o.id ORDER BY i.id LIMIT 1) contenido,
      o.regalo, (SELECT SUM(i.cantidad) FROM order_items i WHERE i.order_id = o.id) unidades
    FROM orders o WHERE o.id = ?`, id);
}
// Producto de acceso (p. ej. Simulador PAA o sus simulacros adicionales): { app, ruta, tipo, … } o null
const accesoDe = o => { try { return JSON.parse(o.contenido || '{}').acceso || null; } catch { return null; } };

// Qué ve el comprador en cada caso. 'cancelado' = volvió de Stripe sin pagar.
export function vista(o, { cancelado = false } = {}) {
  if (o.estado === 'paid') return 'pagado';
  if (o.estado === 'refunded') return 'reembolsado';
  if (o.estado === 'failed') return 'rechazado';
  if (ESPERA_EFECTIVO.includes(o.metodo_pago)) return 'pendiente_efectivo';
  if (cancelado) return 'rechazado';
  return 'confirmando';
}

export async function apiOrden(env, id) {
  const o = await leer(env, id);
  if (!o) return fail('No encontrada', 404);
  return json({ estado: o.estado, vista: vista(o) });
}

const ICONOS = {
  ok: CHECK,
  reloj: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
  x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M7 7l10 10M17 7 7 17"/></svg>',
  carga: '<span class="t-girando" aria-hidden="true"></span>',
};

function bloques(o, v) {
  const acc = accesoDe(o);
  const reintentar = acc?.tipo === 'intento' || acc?.tipo === 'liga'
    ? `<div class="botones t-centro"><a class="btn tinta" href="${esc(acc.ruta)}">${acc.tipo === 'liga' ? 'Volver a mi liga' : 'Volver al simulador'} ${FLECHA}</a></div>`
    : `<div class="botones t-centro"><a class="btn tinta" href="/tienda/${esc(o.slug || '')}#comprar">Intentar de nuevo ${FLECHA}</a><a class="btn blanco" href="/tienda/">Volver a la tienda</a></div>`;
  const pagado = o.regalo
    ? { clase: 'exito', icono: ICONOS.ok, titulo: o.unidades > 1 ? '¡Listo! Tus regalos van en camino' : '¡Listo! Tu regalo va en camino',
      texto: `Enviamos ${o.unidades > 1 ? `tus ${o.unidades} ligas de regalo` : 'tu liga de regalo'} a <b>${esc(correoOculto(o.email))}</b>. Mándale cada liga a una persona: funciona una sola vez y el acceso queda a su nombre.`,
      // Ruta de Impacto: sus ligas no cambian al reenviarlas (las da ruta.vorka.mx)
      extra: `<p class="t-nota">¿No te llegó? <a href="/descargas/reenviar">Pide que te lo reenviemos</a>${acc?.app === 'ruta' || acc?.app === 'liderazgo' ? ' (te mandamos las mismas ligas).' : ' (las ligas nuevas reemplazan a las que no se han usado).'}${SIN_CORREO}</p>` }
    : acc?.tipo === 'liga'
    ? { clase: 'exito', icono: ICONOS.ok, titulo: '¡Listo! Tu liga sigue 6 meses más',
      texto: `Tu racha, tu nivel y tus logros siguen contigo. Te mandamos la liga de entrada a <b>${esc(correoOculto(o.email))}</b>; también puedes entrar con tu correo:`,
      extra: `<div class="botones t-centro"><a class="btn tinta" href="${esc(acc.ruta.replace(/liga\/$/, ''))}entrar/">Entrar a mi liga ${FLECHA}</a></div>` }
    : acc?.tipo === 'intento'
    ? { clase: 'exito', icono: ICONOS.ok, titulo: '¡Listo! Ya tienes más simulacros',
      texto: 'Tus simulacros completos adicionales ya están disponibles en tu cuenta.',
      extra: `<div class="botones t-centro"><a class="btn tinta" href="${esc(acc.ruta)}">Volver al simulador ${FLECHA}</a></div>` }
    // Tests (src/tests/): en el navegador donde se contestó, el reporte se abre al momento (la ruta /ver/ revisa la cookie)
    : acc && ['test-vocacional', 'que-proyecto-social'].includes(acc.app) && acc.tipo !== 'grupo' ? { clase: 'exito', icono: ICONOS.ok, titulo: '¡Listo! Tu reporte está desbloqueado',
      texto: `También te mandamos la liga a <b>${esc(correoOculto(o.email))}</b> (no vence). Si contestaste en este navegador, ábrelo ya:`,
      extra: `<div class="botones t-centro"><a class="btn tinta" href="/${esc(acc.app)}/ver/${esc(o.id)}">Ver mi reporte ${FLECHA}</a></div><p class="t-nota">¿No te llegó el correo? <a href="/descargas/reenviar">Pide que te lo reenviemos</a>.${SIN_CORREO}</p>` }
    : acc?.app === 'pagina-web' ? { clase: 'exito', icono: ICONOS.ok, titulo: '¡Listo! Empecemos tu página',
      texto: `Tu suscripción ya está activa. Escríbenos por WhatsApp para empezar: te pedimos tu logo, fotos y textos, y te pasamos el costo de tu dominio para transferirlo. También te lo mandamos a <b>${esc(correoOculto(o.email))}</b>.`,
      extra: `<div class="botones t-centro"><a class="btn tinta" href="${WA_PAGINA_WEB}" target="_blank" rel="noopener">Escribir por WhatsApp ${FLECHA}</a></div>` }
    : acc?.app === 'app-medida' ? { clase: 'exito', icono: ICONOS.ok, titulo: '¡Listo! Empecemos tu app',
      texto: `Tu mes de preparación ya está pagado. Escríbenos por WhatsApp para platicar qué quieres que haga tu app y pedirte tu logo y tus colores. También te lo mandamos a <b>${esc(correoOculto(o.email))}</b>.`,
      extra: `<div class="botones t-centro"><a class="btn tinta" href="${WA_APP_MEDIDA}" target="_blank" rel="noopener">Escribir por WhatsApp ${FLECHA}</a></div>` }
    : acc?.app === 'diseno-pymes' ? { clase: 'exito', icono: ICONOS.ok, titulo: '¡Listo! Empecemos tu mes',
      texto: `Tu plan de Diseño para PyMEs ya está activo. Escríbenos por WhatsApp y mándanos tus fotos, lo que quieres vender y lo que viene en el mes: en 5 días tienes tus primeros diseños. También te lo mandamos a <b>${esc(correoOculto(o.email))}</b>.`,
      extra: `<div class="botones t-centro"><a class="btn tinta" href="${WA_DISENO_PYMES}" target="_blank" rel="noopener">Escribir por WhatsApp ${FLECHA}</a></div>` }
    : acc?.app === 'club' ? { clase: 'exito', icono: ICONOS.ok, titulo: '¡Ya estás en el club!',
      texto: `Te mandamos la liga del grupo y tu primera misión a <b>${esc(correoOculto(o.email))}</b>. Ábrelo y entra al grupo, y luego a tu ruta con ese mismo correo: tu primera misión ya está abierta. Si no lo ves en unos minutos, revisa spam o promociones.`,
      extra: `<p><a class="btn acento" href="/learn/club/entrar/">Entrar a mi ruta</a></p><p class="t-nota">¿No te llegó? <a href="/descargas/reenviar">Pide que te lo reenviemos</a>.${SIN_CORREO}</p>` }
    : acc ? { clase: 'exito', icono: ICONOS.ok, titulo: '¡Listo! Revisa tu correo',
      texto: `Enviamos tu acceso a <b>${esc(correoOculto(o.email))}</b>. Ábrelo y toca <b>${esc(acc.boton || 'Entrar')}</b>. Si no lo ves en unos minutos, revisa la carpeta de spam o promociones.`,
      extra: `<p class="t-nota">¿No te llegó? <a href="/descargas/reenviar">Pide que te lo reenviemos</a>.${SIN_CORREO}</p>` }
    : { clase: 'exito', icono: ICONOS.ok, titulo: '¡Listo! Revisa tu correo',
      texto: `Enviamos tus archivos a <b>${esc(correoOculto(o.email))}</b>. Si no lo ves en unos minutos, revisa la carpeta de spam o promociones.`,
      extra: `<p class="t-nota">¿No te llegó? <a href="/descargas/reenviar">Pide que te lo reenviemos</a>.${SIN_CORREO}</p>` };
  return {
    pagado,
    pendiente_efectivo: { clase: 'espera', icono: ICONOS.reloj, titulo: 'Tu pedido está apartado',
      texto: 'Tu pago se confirma al realizarlo; te llegará el correo automáticamente. Si pagas en OXXO, tienes 3 días con la referencia que te dio Stripe; OXXO confirma el pago hasta 1 día hábil después de que pagas, así que el correo puede tardar ese tiempo. Si elegiste transferencia, usa la CLABE que te mostró.' },
    confirmando: { clase: 'espera', icono: ICONOS.carga, titulo: 'Estamos confirmando tu pago',
      texto: 'Esto suele tardar unos segundos. No cierres esta página.' },
    rechazado: { clase: 'alerta', icono: ICONOS.x, titulo: 'No se completó el pago',
      texto: 'No se hizo ningún cargo. Puedes intentarlo otra vez con otra tarjeta o en OXXO.', extra: reintentar },
    reembolsado: { clase: 'alerta', icono: ICONOS.x, titulo: 'Esta compra fue reembolsada',
      texto: 'Si tienes dudas, escríbenos a <a href="mailto:hola@vorka.mx">hola@vorka.mx</a>.' },
  }[v];
}

// Sondeo: cada 5 s, máximo 2 min, solo mientras no haya un estado final. Respeta pestañas ocultas.
const SONDEO = `(function(){
  var caja=document.getElementById('estado'); if(!caja) return;
  var id=caja.getAttribute('data-order'), v=caja.getAttribute('data-vista'), fin=Date.now()+120000;
  if(v!=='confirmando'&&v!=='pendiente_efectivo') return;
  function paso(){
    if(Date.now()>fin){ var n=document.getElementById('estado-nota'); if(n) n.hidden=false; return; }
    if(document.hidden){ setTimeout(paso,5000); return; }
    fetch('/api/ordenes/'+id,{cache:'no-store'}).then(function(r){return r.json()}).then(function(d){
      if(d.vista&&d.vista!==v){ location.reload(); return; }
      setTimeout(paso,5000);
    }).catch(function(){ setTimeout(paso,5000); });
  }
  setTimeout(paso,5000);
})();`;

// Bienvenida al pagar (no en regalos): el nombre de lo que compró, su liga de Puntos (gana al recomendar) y a quién apoya Vorka.
// Los puntos se ganan recomendando, no comprando: por eso no se llama "cashback".
const PRODUCTOS_APP = { 'pagina-web': 'Tu página web', 'app-medida': 'tu App a la medida', 'diseno-pymes': 'tu plan de Diseño para PyMEs', club: 'el Club Negocio Lleno', brindi: 'Brindi', cupo: 'Brindi eventos', vuelve: 'Vuelve', agenda: 'Agenda', 'agenda-vuelve': 'Agenda + Vuelve', brillo: 'Brillo', 'brillo-paquete': 'Brillo, Vuelve y Agenda', 'vende-vuelve': 'Vende y Vuelve', 'academias-vuelve': 'Mi academia y Vuelve', 'academias-chica': 'Mi academia y Vuelve', 'mostrador-vuelve': 'Mi mostrador y Vuelve', mostrador: 'Mi mostrador', cuentas: 'Cuentas', vende: 'Vende', clara: 'Clara', 'simulador-paa': 'el Simulador PAA', 'simulador-unam': 'el Simulador UNAM', 'simulador-ecoems': 'el Simulador ECOEMS', 'simulador-prepa-ug': 'el Simulador prepa UG', 'simulador-ipn': 'el Simulador IPN', 'simulador-exani-ii': 'el Simulador EXANI-II', 'simulador-excoba': 'el Simulador EXCOBA', 'simulador-piense-ii': 'el Simulador PIENSE II', 'simulador-ingles': 'el Simulador de Inglés', simuladores: 'tus simuladores', ruta: 'Ruta de Impacto', liderazgo: 'la Evaluación de liderazgo Vorka' };
export const IMPACTO = 'Vorka México apoya a <a href="https://soyimpacto.org/" target="_blank" rel="noopener">IMPACTO · Juventudes Impactando México A.C.</a>, la red de jóvenes que transforma sus comunidades en 121 municipios del país.';
const bienvenida = o => {
  const acc = accesoDe(o), nombre = PRODUCTOS_APP[acc?.app] || null;
  return `<div class="t-bienvenida"><b>${nombre ? `¡Te damos la bienvenida a ${esc(nombre)}!` : '¡Gracias por comprar en la tienda!'}</b><small>by vorka.mx</small>
    <p>Recomienda${nombre ? ` ${esc(nombre)}` : ' la tienda'} con tu liga de <a href="/tienda/puntos/">Puntos Vorka</a> y gana del 10% al 30% de cada compra en puntos: cada punto vale $1 en la tienda. Por ser parte del ecosistema Vorka, quien compre con tu liga tiene ${PCT_REFERIDO} % de descuento en su primer pago.</p>
    <p class="t-impacto">${acc?.app === 'ruta' ? 'Lo recibido va para <a href="https://soyimpacto.org/" target="_blank" rel="noopener">IMPACTO</a>.' : IMPACTO}</p></div>`;
};

export async function paginaGracias(env, url) {
  const o = await leer(env, url.searchParams.get('order'));
  if (!o) return pagina({
    titulo: 'Orden no encontrada · Vorka México', ruta: '/tienda/gracias', noindex: true, status: 404,
    cuerpo: aviso({ icono: ICONOS.x, clase: 'alerta', titulo: 'No encontramos esa orden', texto: 'Revisa el enlace o escríbenos a <a href="mailto:hola@vorka.mx">hola@vorka.mx</a>.',
      extra: `<div class="botones t-centro"><a class="btn tinta" href="/tienda/">Ir a la tienda ${FLECHA}</a></div>` }),
  });
  const cancelado = url.searchParams.get('cancelado') === '1';
  const v = vista(o, { cancelado });
  // Medición: volvió de la pasarela sin pagar (una vez por orden)
  if (cancelado && o.estado === 'pending') await run(env, 'INSERT OR IGNORE INTO pago_regresos (order_id) VALUES (?)', o.id).catch(e => console.error('gracias: evento', e.message));
  const b = bloques(o, v);
  // «Lo que sigue» (solo pagadas con dinero): sugerencias y cupón para el segundo producto
  const sig = v === 'pagado' && !o.regalo ? await siguienteDe(env, o, await all(env, 'SELECT p.slug, p.contenido FROM order_items i JOIN products p ON p.id = i.product_id WHERE i.order_id = ? ORDER BY i.id', o.id)) : null;
  const nota = `<p class="t-nota" id="estado-nota" hidden>Seguimos esperando la confirmación. No te preocupes: en cuanto llegue te mandamos el correo automáticamente.</p>`;
  return pagina({
    titulo: `${b.titulo} · Vorka México`, ruta: '/tienda/gracias', noindex: true, comunidad: true,
    cuerpo: `<div id="estado" data-order="${esc(o.id)}" data-vista="${v}" role="status" aria-live="polite">${aviso({ ...b, extra: (b.extra || '') + nota + (v === 'pagado' && !o.regalo ? bloqueGracias(sig) + bienvenida(o) : '') })}</div>`,
    head: '<style>.t-bienvenida{margin:22px auto 0;max-width:34em;text-align:center;border-top:1px solid var(--line);padding-top:18px;display:grid;gap:6px}.t-bienvenida>b{font-size:19px}.t-bienvenida>small{color:var(--fg-2);letter-spacing:.04em}.t-bienvenida p{margin:4px 0 0;color:var(--fg-2)}.t-impacto{font-size:14px}' + CSS_GRACIAS + '</style>',
    // Solo compras pagadas con dinero (los regalos y cortesías de $0 no son ventas para Meta)
    script: SONDEO + (v === 'pagado' && o.monto_centavos > 0 && !['regalo', 'cortesia'].includes(o.proveedor) ? eventoPagina('Purchase', { value: o.monto_centavos / 100, currency: o.moneda || 'MXN' }, `compra_${o.id}`) : ''),
  });
}
