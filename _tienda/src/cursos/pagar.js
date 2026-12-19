// Vorka Learn · Cursos: pagar un nivel sin salir de la app.
//   <slug>/pagar/?nivel=…   elegir de contado (tarjeta u OXXO) o a meses (tarjeta de crédito, 3 o 6), nombre y términos
//   POST <slug>/pagar/      crea la orden de la tienda (crearOrden) y manda a Stripe; Stripe regresa a la app
//   <slug>/listo/?order=…   confirmación dentro de la app (pagado · OXXO pendiente · confirmando)
// La venta se abre con CURSOS_VENTA=1 (abierta en producción desde dic-2026, como preventa). Sin ella, las pantallas dicen que la inscripción abre pronto.
import { esc } from '../paginas.js';
import { pesos, sha256, correoOculto } from '../util.js';
import { crearOrden, aplicarPago, guardarSesion, registrarAnalitica, dentroDelLimite } from '../modelo.js';
import { proveedor } from '../pagos/index.js';
import { precioMeses, productoSlug, ORDEN_NIVELES, MESES, leccionGratis } from './catalogo.js';
import { BASE, APP, I, documento } from './vista.js';
import { mismoOrigen, redirige } from './cuenta.js';
import { ordenDeCurso } from './inscripciones.js';
import { PREVENTA } from './landing.js';

export const ventaAbierta = env => env?.CURSOS_VENTA === '1';
const sinMXN = cent => pesos(cent).replace(' MXN', '');
const rutaCurso = c => `${APP}/${c.slug}/`;            // el curso dentro de la app
const rutaLanding = c => `${BASE}/${c.slug}/`;        // la landing pública (niveles y precios)
const WHATSAPP = 'https://wa.me/528117804869';

// Opciones de pago de un nivel (también las usa la ficha del curso)
export function opcionesPago(c, nivel) {
  const n = c.niveles[nivel], meses = precioMeses(n.precio);
  return {
    contado: { total: n.precio },
    meses: { total: meses, extra: meses - n.precio, pagos: MESES.map(m => ({ m, cada: meses / m })) },
  };
}

const pantalla = (c, titulo, cuerpo, { sesion, vista } = {}) => documento({ titulo, tab: 'inicio', sesion, vista,
  cuerpo: `<div class="solo entra" style="max-width:560px;text-align:left"><a class="volver" href="${rutaCurso(c)}">${I.atras} ${esc(c.titulo)}</a>${cuerpo}</div>` });

export function paginaPagar(env, c, url, { sesion, nivelActual, vista, error = '', datos = {} }) {
  const nivel = c.niveles[url.searchParams.get('nivel')] ? url.searchParams.get('nivel') : datos.nivel;
  if (!c.niveles[nivel]) return redirige(`${rutaLanding(c)}#niveles`);
  const n = c.niveles[nivel];
  if (!ventaAbierta(env)) return pantalla(c, 'Inscripción', `<p class="et">Inscripción</p><h1 class="pag-t">La inscripción <b>abre pronto</b></h1>
    <p class="pag-s">Te avisamos a tu correo en cuanto abra. Mientras, la clase 1 ya es tuya gratis.</p>
    <a class="btn mo" href="${APP}/${c.slug}/clase/${leccionGratis(c).leccion.id}/">Ver la clase 1 gratis ${I.flecha}</a>`, { sesion, vista });
  if (!sesion) return redirige(`${APP}/entrar/?sigue=${encodeURIComponent(`${url.pathname}${url.search}`)}`);
  const ya = ORDEN_NIVELES.indexOf(nivelActual), quiere = ORDEN_NIVELES.indexOf(nivel);
  if (nivelActual && ya >= quiere) return pantalla(c, 'Ya tienes este nivel', `<h1 class="pag-t">Ya tienes <b>${esc(c.niveles[nivelActual].nombre)}</b></h1>
    <p class="pag-s">${ya > quiere ? `Tu nivel ya incluye todo lo de ${esc(n.nombre)}.` : 'Tu acceso ya está activo con este correo.'}</p><a class="btn mo" href="${rutaCurso(c)}">Ir a mi curso ${I.flecha}</a>`, { sesion, vista });
  if (nivelActual) return pantalla(c, 'Subir de nivel', `<h1 class="pag-t">Sube a <b>${esc(n.nombre)}</b></h1>
    <p class="pag-s">Ya tienes ${esc(c.niveles[nivelActual].nombre)}. Para subir pagas solo la diferencia (${sinMXN(n.precio - c.niveles[nivelActual].precio)}) y conservas tu avance. Escríbenos y te mandamos tu liga de pago.</p>
    <a class="btn mo" href="${WHATSAPP}?text=${encodeURIComponent(`Hola, quiero subir a ${n.nombre} en el curso de ${c.titulo}. Mi correo: ${sesion}`)}">Escribir por WhatsApp ${I.flecha}</a>`, { sesion, vista });

  const op = opcionesPago(c, nivel);
  const forma = datos.forma === 'meses' ? 'meses' : 'contado';
  const cancelado = url.searchParams.get('cancelado') === '1';
  return pantalla(c, `Inscribirme a ${n.nombre}`, `
  <p class="et">Inscripción · ${esc(c.titulo)}</p>
  <h1 class="pag-t">Nivel <b>${esc(n.nombre)}</b></h1>
  <p class="pag-s">${unidadesTexto(c, nivel)}. ${c.acceso_meses} meses de acceso desde hoy.${n.nota ? ` <b>${esc(n.nota)}.</b>` : ''}</p>
  <p class="nota" style="border-left:3px solid var(--mo,#9C3656);padding-left:12px">${esc(PREVENTA(c))}</p>
  ${cancelado ? '<p class="err" role="status" style="background:var(--oro-s);color:var(--oro-t)">No se hizo ningún cargo. Puedes intentarlo de nuevo cuando quieras.</p>' : ''}
  ${error ? `<p class="err" role="alert">${esc(error)}</p>` : ''}
  <form method="post" class="card solo-f" style="gap:16px">
    <input type="hidden" name="nivel" value="${esc(nivel)}">
    <fieldset class="formas"><legend class="sr">Cómo quieres pagar</legend>
      <label class="forma"><input type="radio" name="forma" value="contado"${forma === 'contado' ? ' checked' : ''}>
        <span><b>De contado · ${sinMXN(op.contado.total)}</b><small>Tarjeta de crédito o débito, u OXXO.</small></span></label>
      <label class="forma"><input type="radio" name="forma" value="meses"${forma === 'meses' ? ' checked' : ''}>
        <span><b>A meses · ${op.meses.pagos.map(p => `${p.m} pagos de ${sinMXN(p.cada)}`).join(' o ')}</b>
        <small>Total ${sinMXN(op.meses.total)}: incluye ${sinMXN(op.meses.extra)} del costo que cobra el banco por pagar a meses. Solo tarjeta de crédito; eliges 3 o 6 meses al pagar.</small></span></label>
    </fieldset>
    <div class="campo"><label for="nombre">Tu nombre completo</label><input class="in" id="nombre" name="nombre" autocomplete="name" required minlength="2" maxlength="120" value="${esc(datos.nombre || '')}" placeholder="Como quieres que salga en tu constancia"></div>
    <p class="nota">Tu inscripción queda ligada a <b>${esc(correoOculto(sesion))}</b>, el correo con el que entraste.</p>
    <label class="acepto"><input type="checkbox" name="terminos" value="1" required> <span>Acepto los <a class="liga" href="/legal/terminos/" target="_blank" rel="noopener">términos</a> y el <a class="liga" href="/privacidad/" target="_blank" rel="noopener">aviso de privacidad</a>.</span></label>
    <button class="btn mo ancho" type="submit">Ir a pagar ${I.flecha}</button>
    <p class="nota" style="text-align:center">Pago seguro con Stripe. Al terminar regresas aquí y tu nivel queda activo en tu cuenta.</p>
  </form>`, { sesion, vista });
}

const unidadesTexto = (c, nivel) => `${c.unidades.filter(u => !u.avanzada || c.niveles[nivel].avanzadas).length} unidades${c.niveles[nivel].goteo ? ', una nueva cada 15 días' : ', abiertas desde el primer día'}`;

export async function pagar(req, env, c, url, { sesion, nivelActual, vista }) {
  if (!sesion || sesion === 'vista-previa') return redirige(`${APP}/entrar/?sigue=${encodeURIComponent(rutaCurso(c))}`);
  if (!ventaAbierta(env) || !mismoOrigen(req, env)) return paginaPagar(env, c, url, { sesion, nivelActual, vista });
  const f = await req.formData().catch(() => null);
  const datos = { nivel: String(f?.get('nivel') || ''), forma: String(f?.get('forma') || ''), nombre: String(f?.get('nombre') || '').replace(/\s+/g, ' ').trim().slice(0, 120) };
  const otraVez = error => paginaPagar(env, c, url, { sesion, nivelActual, vista, error, datos });
  if (!c.niveles[datos.nivel]) return redirige(`${rutaLanding(c)}#niveles`);
  if (nivelActual) return paginaPagar(env, c, new URL(`${url.pathname}?nivel=${datos.nivel}`, url), { sesion, nivelActual, vista });
  if (!['contado', 'meses'].includes(datos.forma)) return otraVez('Elige cómo quieres pagar.');
  if (datos.nombre.length < 2) return otraVez('Escribe tu nombre completo.');
  if (f.get('terminos') !== '1') return otraVez('Para seguir, acepta los términos y el aviso de privacidad.');
  if (!(await dentroDelLimite(env, `cursos-pagar:${await sha256(sesion)}`, 6, 600))) return otraVez('Demasiados intentos. Espera unos minutos.');

  let orden;
  try {
    orden = await crearOrden(env, { items: [{ slug: productoSlug(c, datos.nivel, datos.forma === 'meses'), cantidad: 1 }], email: sesion, nombre: datos.nombre });
  } catch (e) {
    console.error('cursos: orden', e?.message);
    return otraVez('Este nivel todavía no está disponible para pagar. Escríbenos a hola@vorka.mx.');
  }
  const exito = `${env.SITE_URL}${rutaCurso(c)}listo/?order=${orden.id}`;
  const cancelar = `${env.SITE_URL}${rutaCurso(c)}pagar/?nivel=${datos.nivel}&cancelado=1`;
  let cobro;
  try {
    cobro = await proveedor(orden.proveedor).crearCobro(env, orden, { exito, cancelar });
  } catch (e) {
    console.error('cursos: pasarela', orden.id, e?.message);
    await aplicarPago(env, orden.id, { resultado: 'rechazado' });
    return otraVez('No pudimos abrir el pago. Intenta de nuevo en un momento.');
  }
  await guardarSesion(env, orden.id, cobro.sessionId);
  for (const it of orden.items) await registrarAnalitica(env, 'begin_checkout', { product_id: it.product_id, order_id: orden.id }).catch(() => {});
  return redirige(cobro.url);
}

export async function paginaListo(env, c, url, { sesion, vista }) {
  if (!sesion) return redirige(`${APP}/entrar/?sigue=${encodeURIComponent(`${rutaCurso(c)}listo/${url.search}`)}`);
  const o = await ordenDeCurso(env, url.searchParams.get('order'), sesion);
  if (!o) return redirige(rutaCurso(c));
  const n = c.niveles[o.acceso.nivel] || { nombre: '' };
  if (o.estado === 'paid') return pantalla(c, 'Inscripción confirmada', `<span class="chip ok">${I.check} Pago confirmado</span>
    <h1 class="pag-t">¡Listo! Tu nivel <b>${esc(n.nombre)}</b> está activo</h1>
    <p class="pag-s">Te mandamos el comprobante a tu correo. Entra cuando quieras desde esta app con el mismo correo.</p>
    <a class="btn mo" href="${rutaCurso(c)}">Empezar mi curso ${I.flecha}</a>`, { sesion, vista });
  if (o.estado === 'pending' && o.metodo_pago === 'oxxo') return pantalla(c, 'Paga en OXXO', `<span class="chip oro">${I.reloj} Falta pagar en OXXO</span>
    <h1 class="pag-t">Tu lugar está <b>apartado</b></h1>
    <p class="pag-s">Paga con la ficha que te dio Stripe (también te llegó a tu correo) en los próximos 3 días. Stripe nos confirma hasta 1 día hábil después y tu curso se abre solo.</p>
    <a class="btn2" href="${rutaCurso(c)}">Volver al curso</a>`, { sesion, vista });
  if (o.estado === 'pending') return pantalla(c, 'Confirmando tu pago', `<span class="chip gris">${I.reloj} Confirmando</span>
    <h1 class="pag-t">Estamos confirmando <b>tu pago</b></h1>
    <p class="pag-s">Tarda unos segundos. Esta pantalla se actualiza sola.</p>
    <meta http-equiv="refresh" content="4">
    <a class="btn2" href="${rutaCurso(c)}">Volver al curso</a>`, { sesion, vista });
  if (o.estado === 'refunded') return pantalla(c, 'Pago reembolsado', `<span class="chip gris">Reembolsado</span>
    <h1 class="pag-t">Este pago se <b>reembolsó</b></h1>
    <p class="pag-s">El nivel de esta compra ya no está activo. Si crees que es un error, escríbenos a hola@vorka.mx.</p>
    <a class="btn2" href="${rutaCurso(c)}">Volver al curso</a>`, { sesion, vista });
  return pantalla(c, 'No se completó el pago', `<h1 class="pag-t">No se completó <b>el pago</b></h1>
    <p class="pag-s">No se hizo ningún cargo. Puedes intentarlo de nuevo, o escríbenos a hola@vorka.mx si necesitas ayuda.</p>
    <a class="btn mo" href="${rutaCurso(c)}pagar/?nivel=${esc(o.acceso.nivel || '')}">Intentar de nuevo ${I.flecha}</a>`, { sesion, vista });
}
