// Entrega: token de descarga + correo. Se llama desde el webhook (y luego desde "reenviar" y el panel).
import { siguienteDe, bloqueCorreo } from './siguiente.js';
import { one, all, run, aleatorio, hex, enc, ahoraISO, correoOculto } from './util.js';
import { marco, boton, lista, enviar, esc, P, SOPORTE } from './correo.js';
import { mandarRegalos } from './regalos.js';
import { accesoRuta, esItemRuta } from './ruta-entrega.js';
import { finCortesia } from './suscripciones.js';
import { correoClub } from './club.js';
import { correoCursos } from './cursos/correo.js';

export const VIGENCIA_DIAS = 7;
export const MAX_DESCARGAS = 10; // por archivo
const RESERVA_MS = 2 * 60e3;

// El token en claro (32 bytes aleatorios) solo viaja en el correo; en D1 queda su HMAC-SHA256 con DOWNLOAD_TOKEN_SECRET
export async function hashToken(env, token) {
  if (!env.DOWNLOAD_TOKEN_SECRET) throw new Error('Falta DOWNLOAD_TOKEN_SECRET');
  const llave = await crypto.subtle.importKey('raw', enc.encode(env.DOWNLOAD_TOKEN_SECRET), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return hex(await crypto.subtle.sign('HMAC', llave, enc.encode(token)));
}

export async function crearToken(env, orderId, ahora = Date.now()) {
  const token = aleatorio(32);
  const hash = await hashToken(env, token);
  const expires_at = new Date(ahora + VIGENCIA_DIAS * 864e5).toISOString();
  await run(env, 'INSERT INTO download_tokens (order_id, token_hash, expires_at) VALUES (?,?,?)', orderId, hash, expires_at);
  return { token, hash, expires_at };
}

// Productos de acceso (contenido.acceso, p. ej. Simulador PAA): abren una app en lugar de entregar archivos
const accesoDe = i => { try { return JSON.parse(i.contenido || '{}').acceso || null; } catch { return null; } };
const contenidoDe = i => { try { return JSON.parse(i.contenido || '{}'); } catch { return {}; } };

// extra.ruta: { enlace, hasta } que dio Vorka OS para Ruta de Impacto (su botón no usa el token de la tienda)
export function correoEntrega(env, orden, items, token, extra = {}) {
  const accesos = items.map(accesoDe);
  // Suscripción con sus complementos (profesionales de Agenda, sucursales de Vuelve): el botón es el del plan, aunque el
  // complemento sea de otra app del paquete (la sucursal de Vuelve en Agenda + Vuelve)
  const plan = items.map(contenidoDe).find(c => c.suscripcion && !c.complemento && c.acceso);
  // El pago único del plan (diseño de Tu página web, Arranque de Negocio Completo: contenido.instalacion_de) no abre app
  // y no debe mandar la compra al correo de descargas
  if (plan && items.every((i, n) => accesos[n] || contenidoDe(i).instalacion_de)) {
    // Cortesía de un plan de suscripción: no se cobra ni se renueva; dura cantidad × el intervalo del plan (ver cortesiaApp).
    const deRegalo = !!orden.regalo_de || orden.proveedor === 'cortesia';
    const it = items.find(i => { const c = contenidoDe(i); return c.suscripcion && !c.complemento; });
    const cortesiaHasta = deRegalo ? finCortesia(orden.paid_at || orden.created_at || Date.now(), plan.suscripcion.intervalo === 'year' ? 'year' : 'month', it?.cantidad) : null;
    // Cortesía de Vende con vendedoras incluidas (renglón de la silla): se dice en el correo
    const sillas = deRegalo && plan.acceso.app === 'vende' ? items.filter(i => contenidoDe(i).complemento).reduce((n, i) => n + (i.cantidad || 0), 0) : 0;
    return correoAcceso(env, orden, items, token, plan.acceso, true, { cortesiaHasta, sillas });
  }
  if (items.length && accesos.every(Boolean)) return correoAcceso(env, orden, items, token, accesos[0], accesos.every(x => x.app === accesos[0].app && x.url === accesos[0].url), extra);
  return correoDescargas(env, orden, items, token);
}

// De dónde viene una orden de $0: 'cortesia' (la regala Vorka) o 'regalo' (la regaló alguien con una liga). null = compra normal.
const origenDe = o => o.proveedor === 'cortesia' ? 'cortesia' : o.regalo_de ? 'regalo' : null;

function correoDescargas(env, orden, items, token) {
  // Archivos: el botón lleva a la página de descargas
  const url = `${env.SITE_URL}/descargas/${token}`;
  const nombre = orden.nombre.split(' ')[0];
  const productos = items.map(i => i.nombre);
  const origen = origenDe(orden), regalo = origen === 'cortesia' || origen === 'regalo';
  const asunto = regalo ? `Te regalaron: ${items[0].nombre}` : items.length === 1 ? `Tu descarga: ${items[0].nombre}` : 'Tus descargas de Vorka México';
  const linea1 = regalo ? `¡Te ${orden.proveedor === 'cortesia' ? 'regalamos' : 'regalaron'} ${items.length === 1 ? 'este material' : 'estos materiales'} de Vorka México! Tus archivos ya están listos y quedan a tu nombre.`
    : '¡Gracias por tu compra! Tu pago quedó confirmado y tus archivos ya están listos.';
  const html = marco(asunto, `
<p style="${P}">Hola, ${esc(nombre)}:</p>
<p style="${P}">${esc(linea1)}</p>${orden.regalo_mensaje && regalo ? `\n<p style="${P};padding:12px 16px;border-left:3px solid #6b2a85;background:#f7f4f8">${esc(orden.regalo_mensaje)}</p>` : ''}
${lista(productos.map(esc))}
${boton(url, 'Descargar mis archivos')}
<p style="${P}">El enlace funciona durante ${VIGENCIA_DIAS} días y puedes descargar cada archivo hasta ${MAX_DESCARGAS} veces. Te recomendamos guardarlos en tu computadora o en tu nube en cuanto los descargues.</p>
<p style="${P}">Si el enlace vence, pide uno nuevo en <a href="${env.SITE_URL}/descargas/reenviar" style="color:#6b2a85;text-decoration:underline">vorka.mx/descargas/reenviar</a> con este mismo correo.</p>
<p style="${P}">¿Algún problema con tus archivos? Escríbenos a <a href="mailto:${SOPORTE.correo}" style="color:#6b2a85;text-decoration:underline">${SOPORTE.correo}</a> o por <a href="${SOPORTE.whatsapp}" style="color:#6b2a85;text-decoration:underline">WhatsApp</a> y lo resolvemos.</p>
<p style="${P};color:#8b8790;font-size:13px">Orden ${esc(orden.id)}</p>`);
  const texto = `Hola, ${nombre}:

${linea1}${orden.regalo_mensaje && regalo ? `\n\n${orden.regalo_mensaje}` : ''}

${productos.map(p => `- ${p}`).join('\n')}

Descarga tus archivos aquí:
${url}

El enlace funciona durante ${VIGENCIA_DIAS} días y puedes descargar cada archivo hasta ${MAX_DESCARGAS} veces.
Si el enlace vence, pide uno nuevo en ${env.SITE_URL}/descargas/reenviar con este mismo correo.

¿Algún problema? Escríbenos a ${SOPORTE.correo} o por WhatsApp: ${SOPORTE.whatsapp}

Orden ${orden.id}
Vorka México · Guanajuato, México`;
  return { asunto, html, texto };
}

// Enlace de entrada de una app: en vorka.mx/<app>/entrar/ o, si la app vive en otro dominio (Brindi en os.vorka.mx), en acceso.url.
// SaaS de un creador (acceso.tipo 'saas'): su propia app, tal cual (sin el token de la tienda: su app revisa el correo con la API)
// Paquete de simuladores (acceso.apps): a la página de su compra, con un botón por simulador
export const urlEntrar = (env, acceso, token) => acceso.app === 'simuladores' ? `${env.SITE_URL}/descargas/${token}` : acceso.tipo === 'saas' && /^https:\/\//.test(acceso.url || '') ? acceso.url
  : acceso.url && /^https:\/\/[a-z0-9.-]+\.vorka\.mx\//.test(acceso.url) ? `${acceso.url}${token}` : `${env.SITE_URL}/${acceso.app}/entrar/${token}`;

// Correo de compra de un SaaS de creador: el botón abre su app; quién da soporte de la app y dónde se administra el cobro
export function correoSaas(env, orden, items, acceso) {
  const nombre = orden.nombre.split(' ')[0], app = items[0].nombre, creador = acceso.creador || 'su creador';
  const asunto = `Tu suscripción: ${app}`;
  const portal = `${env.SITE_URL}/tienda/suscripcion`;
  const soporte = acceso.soporte ? `<a href="mailto:${esc(acceso.soporte)}" style="color:#6b2a85;text-decoration:underline">${esc(acceso.soporte)}</a>` : '';
  const html = marco(asunto, `
<p style="${P}">Hola, ${esc(nombre)}:</p>
<p style="${P}">¡Gracias por tu compra! Tu pago quedó confirmado y tu suscripción a <b>${esc(app)}</b>, de ${esc(creador)}, ya está activa.</p>
${lista([esc(app)])}
${boton(acceso.url, acceso.boton || `Entrar a ${app}`)}
<p style="${P}">Entra con este mismo correo (<b>${esc(orden.email)}</b>): así ${esc(app)} reconoce tu suscripción. Se renueva sola y la puedes cancelar cuando quieras.</p>
<p style="${P}"><b>Soporte de la app:</b> lo da ${esc(creador)}${soporte ? ` en ${soporte}` : ''}.<br><b>Cobro, tarjeta, facturas y cancelación:</b> Vorka México, en <a href="${portal}" style="color:#6b2a85;text-decoration:underline">vorka.mx/tienda/suscripcion</a> con este mismo correo, o escríbenos a <a href="mailto:${SOPORTE.correo}" style="color:#6b2a85;text-decoration:underline">${SOPORTE.correo}</a>.</p>
<p style="${P};color:#8b8790;font-size:13px">Orden ${esc(orden.id)}</p>`);
  const texto = `Hola, ${nombre}:

¡Gracias por tu compra! Tu pago quedó confirmado y tu suscripción a ${app}, de ${creador}, ya está activa.

${acceso.boton || `Entrar a ${app}`}:
${acceso.url}

Entra con este mismo correo (${orden.email}): así ${app} reconoce tu suscripción. Se renueva sola y la puedes cancelar cuando quieras.

Soporte de la app: lo da ${creador}${acceso.soporte ? ` en ${acceso.soporte}` : ''}.
Cobro, tarjeta, facturas y cancelación: Vorka México, en ${portal} con este mismo correo, o escríbenos a ${SOPORTE.correo}.

Orden ${orden.id}
Vorka México · Guanajuato, México`;
  return { asunto, html, texto };
}

// Tu página web (servicio por suscripción): no hay app que abrir; el botón lleva a WhatsApp para empezar y pagar el dominio
function correoPaginaWeb(env, orden, items) {
  const nombre = orden.nombre.split(' ')[0];
  const wa = `${SOPORTE.whatsapp}?text=${encodeURIComponent(`Hola Vorka, soy ${orden.nombre}. Ya pagué mi suscripción de Tu página web (orden ${orden.id}). ¿Qué necesitan para empezar?`)}`;
  const asunto = 'Tu página web: ¡empezamos!';
  const pasos = ['Escríbenos por WhatsApp con el botón de abajo.', 'Te pedimos tu logo, fotos y textos (si no los tienes listos, te ayudamos).', 'Te decimos el costo exacto de tu dominio y te pasamos los datos para transferirlo (se paga una vez al año).', 'Diseñamos tu página y te la mostramos antes de publicarla.'];
  const html = marco(asunto, `
<p style="${P}">Hola, ${esc(nombre)}:</p>
<p style="${P}">¡Gracias por suscribirte! Tu pago quedó confirmado y tu suscripción de <b>Tu página web</b> ya está activa: se cobra cada mes en tu tarjeta, con el plan de 12 meses.</p>
${lista(pasos.map(esc))}
${boton(wa, 'Escribir por WhatsApp')}
<p style="${P}">Para cambiar tu tarjeta o ver tu suscripción, entra a <a href="${env.SITE_URL}/tienda/suscripcion" style="color:#6b2a85;text-decoration:underline">vorka.mx/tienda/suscripcion</a> con este mismo correo.</p>
<p style="${P};color:#8b8790;font-size:13px">Orden ${esc(orden.id)}</p>`, { etiqueta: 'Tu página web' });
  const texto = `Hola, ${nombre}:\n\n¡Gracias por suscribirte! Tu suscripción de Tu página web ya está activa (se cobra cada mes, plan de 12 meses).\n\n${pasos.map((x, i) => `${i + 1}. ${x}`).join('\n')}\n\nEscríbenos por WhatsApp: ${wa}\n\nOrden ${orden.id}\nVorka México`;
  return { asunto, html, texto };
}

// App a la medida (migración 0099): no hay app que abrir todavía; se empieza por WhatsApp, como Tu página web
function correoAppMedida(env, orden) {
  const nombre = orden.nombre.split(' ')[0];
  const wa = `${SOPORTE.whatsapp}?text=${encodeURIComponent(`Hola Vorka, soy ${orden.nombre}. Ya pagué mi App a la medida (orden ${orden.id}). ¿Cuándo empezamos?`)}`;
  const asunto = 'Tu app: ¡empezamos!';
  const pasos = ['Escríbenos por WhatsApp con el botón de abajo.', 'Platicamos qué quieres que haga tu app y te pedimos tu logo, tus colores y tus fotos.', 'Durante tu mes de preparación la diseñamos y desarrollamos, y te la mostramos antes de publicarla.', 'La mandamos a revisión de App Store y Google Play; en cuanto la aprueban, tus clientes ya la pueden descargar.'];
  const html = marco(asunto, `
<p style="${P}">Hola, ${esc(nombre)}:</p>
<p style="${P}">¡Gracias! Tu pago quedó confirmado y tu <b>mes de preparación</b> ya empezó. Después se cobran $999 cada mes en tu tarjeta, con el plan de 12 meses.</p>
${lista(pasos.map(esc))}
${boton(wa, 'Escribir por WhatsApp')}
<p style="${P}">Para cambiar tu tarjeta o ver tu suscripción, entra a <a href="${env.SITE_URL}/tienda/suscripcion" style="color:#6b2a85;text-decoration:underline">vorka.mx/tienda/suscripcion</a> con este mismo correo.</p>
<p style="${P};color:#8b8790;font-size:13px">Orden ${esc(orden.id)}</p>`, { etiqueta: 'App a la medida' });
  const texto = `Hola, ${nombre}:\n\n¡Gracias! Tu pago quedó confirmado y tu mes de preparación ya empezó. Después se cobran $999 cada mes (plan de 12 meses).\n\n${pasos.map((x, i) => `${i + 1}. ${x}`).join('\n')}\n\nEscríbenos por WhatsApp: ${wa}\n\nOrden ${orden.id}\nVorka México`;
  return { asunto, html, texto };
}

// Diseño para PyMEs (migración 0105): no hay app que abrir; se empieza mandando fotos por WhatsApp
function correoDisenoPymes(env, orden) {
  const nombre = orden.nombre.split(' ')[0];
  const wa = `${SOPORTE.whatsapp}?text=${encodeURIComponent(`Hola Vorka, soy ${orden.nombre}. Ya pagué mi plan de Diseño para PyMEs (orden ${orden.id}). Les mando mis fotos y lo que quiero vender este mes.`)}`;
  const asunto = 'Tu plan de diseño: ¡empezamos!';
  const pasos = ['Escríbenos por WhatsApp con el botón de abajo.', 'Mándanos tus fotos, lo que quieres vender, tus precios y lo que viene en el mes (eventos, promociones, fechas).', 'En 5 días te entregamos tus diseños del mes, cada uno con su texto, y tu calendario.', 'Revisas y nos pides los cambios que necesites.'];
  const html = marco(asunto, `
<p style="${P}">Hola, ${esc(nombre)}:</p>
<p style="${P}">¡Gracias! Tu plan de <b>Diseño para PyMEs</b> ya está activo. Cada mes recibes tus diseños listos para publicar; se cobra solo cada mes y cancelas cuando quieras.</p>
${lista(pasos.map(esc))}
${boton(wa, 'Escribir por WhatsApp')}
<p style="${P}">Para cambiar tu tarjeta o ver tu suscripción, entra a <a href="${env.SITE_URL}/tienda/suscripcion" style="color:#6b2a85;text-decoration:underline">vorka.mx/tienda/suscripcion</a> con este mismo correo.</p>
<p style="${P};color:#8b8790;font-size:13px">Orden ${esc(orden.id)}</p>`, { etiqueta: 'Diseño para PyMEs' });
  const texto = `Hola, ${nombre}:\n\n¡Gracias! Tu plan de Diseño para PyMEs ya está activo. Cada mes recibes tus diseños listos para publicar.\n\n${pasos.map((x, i) => `${i + 1}. ${x}`).join('\n')}\n\nEscríbenos por WhatsApp: ${wa}\n\nOrden ${orden.id}\nVorka México`;
  return { asunto, html, texto };
}

// Todo de la misma app (p. ej. un plan de Brindi con complementos): el botón entra directo; si son apps distintas, a la página con un botón por cada una
// Apps de Vorka OS que se entran con correo + código de 6 dígitos (dic-2026): el correo de compra ya no lleva un enlace de
// entrada sino la dirección de la app; la compra se liga sola al entrar con el mismo correo (comprasApp / suscripcionApp).
// Fuera quedan Ruta y Liderazgo (su enlace es la cuenta) y los regalos o cortesías (la compra puede ser de otro correo).
const CON_CODIGO = new Set(['brindi', 'cupo', 'agenda', 'agenda-vuelve', 'brillo', 'brillo-paquete', 'vuelve', 'mostrador', 'mostrador-vuelve', 'academias-vuelve', 'academias-chica']);
const sinToken = u => String(u || '').replace(/entrar\/?$/, '');

function correoAcceso(env, orden, items, token, acceso, mismaApp = items.length === 1, extra = {}) {
  if (acceso.app === 'pagina-web') return correoPaginaWeb(env, orden, items);
  if (acceso.app === 'app-medida') return correoAppMedida(env, orden);
  if (acceso.app === 'diseno-pymes') return correoDisenoPymes(env, orden);
  if (acceso.app === 'club') return correoClub(env, orden);
  if (acceso.app === 'cursos') return correoCursos(env, orden, acceso);
  if (acceso.tipo === 'saas' && /^https:\/\//.test(acceso.url || '')) return correoSaas(env, orden, items, acceso);
  // Ruta de Impacto y Evaluación de liderazgo: el botón lleva el enlace que dio Vorka OS (ruta.vorka.mx: un solo uso, 7 días;
  // liderazgo.vorka.mx: la liga personal con sus 2 aplicaciones)
  const ruta = (acceso.app === 'ruta' || acceso.app === 'liderazgo') && extra.ruta?.enlace ? extra.ruta : null;
  const origen0 = origenDe(orden);
  const codigo = CON_CODIGO.has(acceso.app) && (items.length === 1 || mismaApp) && origen0 !== 'cortesia' && origen0 !== 'regalo' && !extra.cortesiaHasta && /^https:\/\/[a-z0-9.-]+\.vorka\.mx\/.*entrar\/?$/.test(acceso.url || '');
  const url = ruta ? ruta.enlace : codigo ? sinToken(acceso.url) : items.length === 1 || mismaApp ? urlEntrar(env, acceso, token) : `${env.SITE_URL}/descargas/${token}`;
  const boton_ = acceso.boton || 'Entrar';
  const comoEntrar = codigo ? `Al abrir, escribe este mismo correo (${orden.email}): te mandamos un código de 6 dígitos y entras. Tu compra ya está ligada a este correo.` : '';
  // Paquete: un botón más por cada app que también abre (el mismo token sirve para las dos; ver validarAcceso)
  const tambien = (items.length === 1 || mismaApp ? acceso.tambien || [] : []).filter(t => /^https:\/\/[a-z0-9.-]+\.vorka\.mx\//.test(t.url || '')).map(t => ({ url: codigo ? sinToken(t.url) : `${t.url}${token}`, boton: t.boton || 'Entrar' }));
  const nombre = orden.nombre.split(' ')[0];
  const origen = origenDe(orden);
  const intento = acceso.tipo === 'intento', liga = acceso.tipo === 'liga', regalo = origen === 'cortesia' || origen === 'regalo';
  const asunto = intento ? 'Tus simulacros adicionales ya están listos' : liga ? 'Tu Liga semanal sigue: 6 meses más' : regalo ? `Tu regalo está activo: ${items[0].nombre}` : `Tu acceso: ${items[0].nombre}`;
  const linea1 = intento ? '¡Gracias por tu compra! Tus simulacros completos adicionales ya están disponibles en tu cuenta.'
    : liga ? '¡Gracias por renovar! Tu Liga semanal sigue activa 6 meses más, con tu racha, tu nivel y tus logros.'
    : regalo ? `¡Te ${orden.proveedor === 'cortesia' ? 'regalamos' : 'regalaron'} ${items[0].nombre}! Tu acceso ya está activo y queda a tu nombre.`
    : '¡Gracias por tu compra! Tu pago quedó confirmado y tu acceso ya está activo.';
  const linea2 = intento ? 'Entra al simulador con el mismo correo y los verás en el contador de simulacros completos.'
    : liga ? 'Con este botón entras a tu liga. La renovación es solo de la Liga (modo juego, misiones y ranking); los simulacros y el tutor vienen con el simulador completo. Para volver a entrar después, usa este mismo correo en la página de la liga.'
    : acceso.app === 'simuladores' ? `Con este botón ves tus simuladores (${(acceso.nombres || []).join(', ')}) y entras a cada uno. Tienes el plan Completo de cada uno durante 6 meses. Para volver a entrar después, usa este mismo correo en la página de cada simulador.`
    : acceso.app === 'cupo' ? 'Con este botón entras a Brindi eventos. Tus eventos Pro quedan guardados en tu cuenta y se aplican al publicar cada evento. Para volver a entrar después, usa este mismo correo en os.vorka.mx/cupo.'
    : acceso.app === 'agenda' ? 'Con este botón entras a Agenda. Tu suscripción ya está activa y tu página de citas sigue tal cual: se renueva sola y la puedes cancelar cuando quieras desde Agenda › Cuenta. Para volver a entrar después, usa este mismo correo en agenda.vorka.mx.'
    : acceso.app === 'agenda-vuelve' ? 'Con este botón entras a Agenda. Tu paquete ya está activo y abre Agenda y Vuelve con este mismo correo: se renueva solo y lo puedes cancelar cuando quieras desde la app, en Cuenta. Para volver a entrar después, usa este mismo correo en agenda.vorka.mx y en os.vorka.mx/vuelve.' + (acceso.pagina ? ' Tu página web la empezamos por WhatsApp: escríbenos al 81 1780 4869 con tu logo, tus servicios y tus horarios.' : '')
    : acceso.app === 'brillo' ? 'Con este botón entras a Brillo. Tu suscripción ya está activa y tu salón sigue tal cual: se renueva sola y la puedes cancelar cuando quieras desde Brillo › Cuenta. Para volver a entrar después, usa este mismo correo en brillo.vorka.mx.'
    : acceso.app === 'brillo-paquete' ? 'Con este botón entras a Brillo. Tu paquete ya está activo y abre Brillo (con su agenda de citas) y Vuelve con este mismo correo: se renueva solo y lo puedes cancelar cuando quieras desde la app, en Cuenta. Para volver a entrar después, usa este mismo correo en brillo.vorka.mx y os.vorka.mx/vuelve.'
    : acceso.app === 'vuelve' ? 'Con este botón entras a Vuelve. Tu suscripción ya está activa: se renueva sola y la puedes cancelar cuando quieras desde Vuelve › Cuenta. Para volver a entrar después, usa este mismo correo en os.vorka.mx/vuelve.'
    : acceso.app === 'cuentas' ? 'Con este botón entras a Cuentas. Tu suscripción ya está activa y tus registros siguen tal cual: se renueva cada mes y la puedes cancelar cuando quieras desde Cuentas › Ajustes. Para volver a entrar después, usa este mismo correo en cuentas.vorka.mx.'
    : acceso.app === 'portales' ? 'Con este botón entras a tu portal inmobiliario. Tu suscripción ya está activa: llena tu nombre comercial, tu WhatsApp y tu logo, y sube tus propiedades. Se renueva cada mes y la puedes cancelar cuando quieras desde tu panel › Ajustes. Para volver a entrar después, usa este mismo correo en inmuebles.vorka.mx/panel.'
    : acceso.app === 'mostrador' ? 'Con este botón entras a Mi mostrador (en la app de Vuelve): vender, inventario y corte del día. Tu plan ya está activo: se renueva solo y lo puedes cancelar cuando quieras desde Cuenta y pagos. Si después quieres tu tarjeta de lealtad, escríbenos por WhatsApp y te pasamos a Mostrador + Vuelve sin cobrarte doble. Para volver a entrar, usa este mismo correo en os.vorka.mx/vuelve.'
    : acceso.app === 'mostrador-vuelve' ? 'Con este botón entras a Vuelve. Tu plan Mostrador + Vuelve ya está activo: en el menú encuentras Mi mostrador (vender, inventario y corte del día) y tu tarjeta de lealtad. Se renueva solo y lo puedes cancelar cuando quieras desde Vuelve › Cuenta y pagos. Para volver a entrar después, usa este mismo correo en os.vorka.mx/vuelve.'
    : acceso.app === 'academias-vuelve' ? 'Con este botón entras a Vuelve. Tu plan Academias + Vuelve ya está activo: en el menú encuentras Mi academia (grupos, alumnos, pase de lista y mensualidades) y tu tarjeta de lealtad. Se renueva solo y lo puedes cancelar cuando quieras desde Vuelve › Cuenta y pagos. Para volver a entrar después, usa este mismo correo en os.vorka.mx/vuelve.'
    : acceso.app === 'academias-chica' ? 'Con este botón entras a Vuelve. Tu plan Academias ya está activo, para hasta 25 alumnos: en el menú encuentras Mi academia (grupos, alumnos, pase de lista y mensualidades). Si tu academia crece, escríbenos por WhatsApp y te pasamos al plan de hasta 800 alumnos. Se renueva solo y lo puedes cancelar cuando quieras desde Vuelve › Cuenta y pagos. Para volver a entrar después, usa este mismo correo en os.vorka.mx/vuelve.'
    : acceso.app === 'vende-vuelve' ? 'Con este botón entras a Vende. Tu paquete ya está activo y abre Vende Pro y Vuelve con este mismo correo: se renueva solo y lo puedes cancelar cuando quieras desde Vende › Ajustes. Sube tu logo una vez en Vuelve › Mi tarjeta y tu tienda de Vende lo toma sola. Para volver a entrar después, usa este mismo correo en vende.vorka.mx y en os.vorka.mx/vuelve.'
    : acceso.app === 'vende' ? 'Con este botón entras a Vende. Tu suscripción a Vende Pro ya está activa y tus clientas, pedidos y cobros siguen tal cual: se renueva sola y la puedes cancelar cuando quieras desde Vende › Ajustes. Para volver a entrar después, usa este mismo correo en vende.vorka.mx.'
    : acceso.app === 'clara' ? 'Con este botón entras a Clara. Tu suscripción a Clara Pro ya está activa y tus tarjetas y movimientos siguen tal cual: se renueva sola y la puedes cancelar cuando quieras desde Clara › Ajustes › Suscripción. Para volver a entrar después, usa este mismo correo en clara.vorka.mx.'
    : acceso.app === 'ruta' ? `Con este botón empiezas tu Ruta de Impacto${ruta?.hasta ? `; tu acceso es válido hasta el ${fechaLarga(ruta.hasta)}` : ' y tu acceso dura un año'}. El botón funciona una sola vez durante 7 días; después entra en ruta.vorka.mx con este mismo correo y crea tu contraseña. Lo recibido va para IMPACTO (soyimpacto.org).`
    : acceso.app === 'liderazgo' ? 'Con este botón empiezas tu Evaluación de liderazgo Vorka: 80 preguntas, unos 25 minutos. La liga es personal e incluye 2 aplicaciones: la de hoy y una de seguimiento a partir de 90 días para ver tu avance. Si quien contesta tiene menos de 18 años, tenga a la mano el nombre y el correo de su mamá, papá o tutor.'
    : acceso.app === 'test-vocacional' && acceso.tipo === 'grupo' ? 'Con este botón abres tu panel de grupo: ahí está la liga para que tus alumnas y alumnos contesten el test y reciban su reporte completo, cuántos lugares quedan y los resultados de quienes acepten compartirlos contigo. Guarda este correo: la liga de tu panel no vence.'
    : acceso.app === 'test-vocacional' ? 'Con este botón abres tu reporte completo del Test vocacional Vorka: tus 20 carreras afines, el examen que te toca con su simulador y guías, y tu plan de 30 días. Si todavía no contestas el test, lo contestas ahí mismo (unos 10 minutos). Guarda este correo: la liga no vence.'
    : acceso.app === 'que-proyecto-social' ? 'Con este botón abres tu reporte completo de ¿Qué proyecto social hago?: tus proyectos a detalle, con primeros pasos, indicadores, ODS y cómo comunicarlos. Si todavía no contestas el cuestionario, lo contestas ahí mismo (unos 5 minutos). Guarda este correo: la liga no vence.'
    : acceso.app === 'brindi' ? 'Con este botón entras a Brindi para crear tu invitación. Tu compra queda guardada en tu cuenta; para volver a entrar después, usa este mismo correo en os.vorka.mx/brindi.'
    : 'Tu acceso dura 6 meses a partir de hoy. Usa este botón en cada celular o computadora donde quieras practicar; tu historial se guarda en tu cuenta.';
  const linea2Final = extra.cortesiaHasta && origen !== 'cortesia'
    ? `Es un regalo: tu acceso está activo hasta el ${fechaLarga(extra.cortesiaHasta)}${Date.parse(orden.paid_at || 0) > Date.now() + 864e5 ? ` (empieza el ${fechaLarga(orden.paid_at)}, cuando termina lo que ya tenías)` : ''}. No se renueva solo y no se te cobra nada. Entra siempre con este mismo correo (${orden.email}) para que la app lo reconozca.`
    : extra.cortesiaHasta
    ? `Es una cortesía de Vorka México: tu acceso está activo hasta el ${fechaLarga(extra.cortesiaHasta)}. No se renueva y no se te cobra nada.${extra.sillas ? ` Incluye ${extra.sillas === 1 ? '1 vendedora' : `${extra.sillas} vendedoras`} en tu red (Vende › Más › Mi red), también sin costo hasta esa fecha.` : ''} Entra siempre con este mismo correo (${orden.email}) para que la app lo reconozca.`
    : linea2;
  const sig = intento ? { html: '', texto: '' } : bloqueCorreo(extra.siguiente, env.SITE_URL, { P, boton });
  const html = marco(asunto, `
<p style="${P}">Hola, ${esc(nombre)}:</p>
<p style="${P}">${linea1}</p>
${lista(items.map(i => esc(i.nombre) + (i.cantidad > 1 ? ` × ${i.cantidad}` : '')))}
${boton(url, boton_)}
${comoEntrar ? `<p style="${P}">${esc(comoEntrar)}</p>\n` : ''}<p style="${P}">${extra.cortesiaHasta ? esc(linea2Final) : linea2}</p>${tambien.map(t => `\n${boton(t.url, t.boton)}`).join('')}
${sig.html}
<p style="${P}">${/^simulador-/.test(acceso.app) ? `Si cambias de celular o computadora, entra en <a href="${env.SITE_URL}/${acceso.app}/entrar/" style="color:#6b2a85;text-decoration:underline">vorka.mx/${acceso.app}/entrar</a> con este mismo correo: te mandamos un código de 6 dígitos.` : codigo ? 'Desde cualquier celular o computadora entras igual: tu correo y un código nuevo cada vez, o tu contraseña si la creas.' : `Si el botón deja de funcionar o cambias de dispositivo, pide un enlace nuevo en <a href="${env.SITE_URL}/descargas/reenviar" style="color:#6b2a85;text-decoration:underline">vorka.mx/descargas/reenviar</a> con este mismo correo.`}</p>
<p style="${P}">¿Algún problema? Escríbenos a <a href="mailto:${SOPORTE.correo}" style="color:#6b2a85;text-decoration:underline">${SOPORTE.correo}</a> o por <a href="${SOPORTE.whatsapp}" style="color:#6b2a85;text-decoration:underline">WhatsApp</a> y lo resolvemos.</p>
<p style="${P};color:#8b8790;font-size:13px">Orden ${esc(orden.id)}</p>`);
  const texto = `Hola, ${nombre}:

${linea1}

${items.map(i => `- ${i.nombre}${i.cantidad > 1 ? ` × ${i.cantidad}` : ''}`).join('\n')}

${boton_}:
${url}
${comoEntrar ? `\n${comoEntrar}\n` : ''}
${linea2Final}${tambien.map(t => `\n\n${t.boton}:\n${t.url}`).join('')}${sig.texto ? `\n\n${sig.texto}\n` : ''}
${/^simulador-/.test(acceso.app) ? `Si cambias de celular o computadora, entra en ${env.SITE_URL}/${acceso.app}/entrar/ con este mismo correo: te mandamos un código de 6 dígitos.` : codigo ? 'Desde cualquier celular o computadora entras igual: tu correo y un código nuevo cada vez, o tu contraseña si la creas.' : `Si deja de funcionar, pide uno nuevo en ${env.SITE_URL}/descargas/reenviar con este mismo correo.`}

¿Algún problema? Escríbenos a ${SOPORTE.correo} o por WhatsApp: ${SOPORTE.whatsapp}

Orden ${orden.id}
Vorka México · Guanajuato, México`;
  return { asunto, html, texto };
}

const fechaLarga = iso => new Date(iso).toLocaleDateString('es-MX', { timeZone: 'America/Mexico_City', day: 'numeric', month: 'long', year: 'numeric' });

// Token nuevo + correo. Si el correo falla, el token se borra (no quedan enlaces que nadie recibió).
export async function mandarEnlace(env, orderId, ahora = Date.now(), { publico = false } = {}) {
  const orden = await one(env, 'SELECT * FROM orders WHERE id = ?', orderId);
  // Compra para regalar: quien paga recibe las ligas de un solo uso, no el acceso
  // Cortesías del panel con ligas: sus ligas solo se ven al crearlas; reenviar las apagaría aunque ya se hayan compartido.
  // Las cortesías enviadas directo a un correo (regalo = 0) se entregan como cualquier compra.
  if (orden.proveedor === 'cortesia' && orden.regalo) return;
  if (orden.regalo) return mandarRegalos(env, orden, { publico });
  const items = await all(env, 'SELECT i.product_id, i.nombre, i.cantidad, p.contenido, p.slug FROM order_items i LEFT JOIN products p ON p.id = i.product_id WHERE i.order_id = ?', orderId);
  // Ruta de Impacto: primero el acceso en Vorka OS (idempotente por orden). Si os falla, no se crea token ni se manda
  // correo: el error sube, la orden queda marcada para revisar y el webhook reintenta.
  const extra = items.some(esItemRuta) ? { ruta: await accesoRuta(env, orden, items) } : {};
  // «Lo que sigue»: sugerencias y cupón para el segundo producto (nunca rompe la entrega)
  extra.siguiente = await siguienteDe(env, orden, items);
  const { token, hash } = await crearToken(env, orderId, ahora);
  try {
    await enviar(env, { para: orden.email, ...correoEntrega(env, orden, items, token, extra), idempotencia: `entrega-${hash.slice(0, 32)}` });
  } catch (e) {
    await run(env, 'DELETE FROM download_tokens WHERE token_hash = ?', hash);
    console.error('entrega: correo falló', orderId, correoOculto(orden.email), e.message);
    throw e;
  }
}

/**
 * Reenvío (formulario /descargas/reenviar y botón del panel): token nuevo y correo otra vez.
 * Solo para órdenes pagadas; los tokens anteriores siguen hasta que venzan.
 * publico = true desde el formulario: en compras para regalar no cambia las ligas ya enviadas (ver mandarRegalos).
 */
export async function reenviarEnlace(env, orderId, { publico = false } = {}) {
  const o = await one(env, "SELECT id FROM orders WHERE id = ? AND estado = 'paid'", orderId);
  if (!o) return false;
  await mandarEnlace(env, orderId, Date.now(), { publico });
  await run(env, 'UPDATE orders SET correo_enviado_at = COALESCE(correo_enviado_at, ?), updated_at = ? WHERE id = ?', ahoraISO(), ahoraISO(), orderId);
  return true;
}

/**
 * Manda el correo de entrega de una orden pagada, una sola vez aunque lleguen varios webhooks a la vez.
 * Reserva el envío con un UPDATE condicional; si el correo falla, borra el token y libera la reserva
 * (el webhook responde 500 y la pasarela reintenta). Devuelve true si este llamado envió el correo.
 */
export async function entregar(env, orderId) {
  const ahora = Date.now();
  const r = await run(env,
    `UPDATE orders SET correo_intento_at = ? WHERE id = ? AND estado = 'paid' AND correo_enviado_at IS NULL
       AND (correo_intento_at IS NULL OR correo_intento_at < ?)`,
    new Date(ahora).toISOString(), orderId, new Date(ahora - RESERVA_MS).toISOString());
  if (!r.meta.changes) return false;

  try {
    await mandarEnlace(env, orderId, ahora);
  } catch (e) {
    await run(env, 'UPDATE orders SET correo_intento_at = NULL WHERE id = ?', orderId);
    throw e;
  }
  await run(env, 'UPDATE orders SET correo_enviado_at = ?, updated_at = ? WHERE id = ?', ahoraISO(), ahoraISO(), orderId);
  return true;
}

// Personalización por comprador (marca de agua con su correo, etc.). Fuera de alcance por ahora:
// devuelve el archivo tal cual. Punto de extensión para /descargas.
export async function personalizeFile(orden, archivo) {
  return archivo;
}
