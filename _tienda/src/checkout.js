// POST /api/checkout · crea la orden (pending) y manda al comprador a pagar a la pasarela.
// Acepta JSON (fetch desde la página del producto → { url }) o formulario normal (→ 303 a la pasarela),
// para que la compra funcione aunque el JavaScript no cargue.
import { anotarOrden } from './learn/origen.js';
import { z } from 'zod';
import { json, fail, sha256, correoOculto, one } from './util.js';
import { crearOrden, aplicarPago, guardarSesion, registrarAnalitica, dentroDelLimite } from './modelo.js';
import { proveedor } from './pagos/index.js';
import { puedeComprarIntento, simuladorDe } from './simulador/index.js';
import { productosPorSlugs, precioIntervalo } from './modelo.js';
import { resolverDescuento, duracionDe, lineaCompra, centavosDe, NOMBRE_APP } from './descuentos.js';
import { alCrearOrden, paqueteCheckout } from './tests/index.js';
import { cuentaActual, saldoDe } from './puntos.js';
import { suscripcionDe, itemsSuscripcion, vigente, extrasDe, PAQUETES, sinInstalacion } from './suscripciones.js';
import { guardarNavegador, inicioPagoMeta } from './meta.js';
import { enCarrito, grupoCarrito, descuentoCarrito } from './carrito.js';

const casilla = z.preprocess(v => v === true || v === 'on' || v === 'true' || v === '1', z.literal(true, { error: 'Debes aceptar los términos y el aviso de privacidad.' }));
const slug = z.string().trim().toLowerCase().regex(/^[a-z0-9-]{1,80}$/);

export const EsquemaCheckout = z.object({
  nombre: z.string().trim().min(2, 'Escribe tu nombre.').max(120),
  email: z.string().trim().toLowerCase().pipe(z.email('Escribe un correo válido.').max(254)),
  terminos: casilla,
  // Un producto (formulario de la página de venta) o varios (carrito, más adelante)
  slug: slug.optional(),
  items: z.array(z.object({ slug, cantidad: z.number().int().min(1).max(10).default(1) })).min(1).max(20).optional(),
  ref: z.string().trim().regex(/^[A-Za-z0-9_-]{1,40}$/).optional().or(z.literal('')),
  // Dos campos: «Código de descuento» (FUNDADOR30, NAVIDAD15, cupones) y «Código de referido» (quien te recomendó: gana
  // sobre la liga y guarda su bonificación aunque haya descuento). Si no existe, está inactivo o no aplica a esta compra,
  // se ignora y la compra sigue sin él
  codigo: z.string().trim().max(40).optional().or(z.literal('')),
  referido: z.string().trim().max(40).optional().or(z.literal('')),
  // Comprar para regalar (solo productos con contenido.regalable): una liga de un solo uso por unidad
  para_quien: z.enum(['yo', 'regalo']).optional(),   // formulario sin JavaScript
  regalo: z.preprocess(v => v === true || v === 'on' || v === 'true' || v === '1', z.boolean()).optional(),
  cantidad: z.coerce.number().int().min(1, 'Elige cuántos regalos.').max(10, 'Puedes regalar hasta 10 por compra.').optional(),
  regalo_para: z.string().trim().max(80).optional().or(z.literal('')),
  regalo_mensaje: z.string().trim().max(280, 'El mensaje puede tener hasta 280 caracteres.').optional().or(z.literal('')),
  // Canjear puntos Vorka (requiere la sesión de la cuenta de puntos y comprar con su mismo correo)
  usar_puntos: z.preprocess(v => v === true || v === 'on' || v === 'true' || v === '1', z.boolean()).optional(),
  // Suscripciones (Vuelve): sucursales adicionales a la incluida en el plan
  sucursales: z.coerce.number().int().min(0).max(50, 'Hasta 50 sucursales adicionales; para más, escríbenos.').optional(),
  // Agenda: cuántos profesionales atienden en total (1 viene incluido; los demás se cobran como profesional adicional)
  profesionales: z.coerce.number().int().min(1, 'Elige al menos un profesional.').max(50, 'Hasta 50 profesionales; para más, escríbenos.').optional(),
  // Negocio Completo: agregar la instalación y personalización (pago único con el primer mes)
  instalacion: z.preprocess(v => v === true || v === 'on' || v === 'true' || v === '1', z.boolean()).optional(),
  // SaaS de creadores: mensual o anual (el precio de cada uno sale de la base)
  intervalo: z.enum(['month', 'year']).optional().or(z.literal('').transform(() => undefined)),
  // Tests (src/tests/): el resultado al que se liga la compra y, en el test vocacional, el simulador del paquete
  resultado: z.string().regex(/^[a-f0-9]{32}$/).optional().or(z.literal('')),
  paquete: z.string().trim().regex(/^[a-z0-9-]{1,80}$/).optional().or(z.literal('')),
  // Compra desde el carrito (/tienda/carrito/): solo productos de enCarrito, uno por producto, con el descuento automático
  carrito: z.preprocess(v => v === true || v === 'true' || v === '1', z.boolean()).optional(),
}).refine(d => d.slug || d.items, { message: 'Falta el producto.', path: ['slug'] });

// Límites: por IP 10 intentos / 10 min, por correo 5 / 10 min
const LIMITES = [['ip', 10], ['email', 5]];
const VENTANA = 600;

export const cookie = (req, nombre) =>
  (req.headers.get('cookie') || '').split(';').map(s => s.trim().split('=')).find(([k]) => k === nombre)?.[1];

async function leerCuerpo(req) {
  const tipo = req.headers.get('content-type') || '';
  if (tipo.includes('application/json')) return { datos: await req.json().catch(() => ({})), esJson: true };
  const f = await req.formData();
  return { datos: Object.fromEntries(f), esJson: false };
}

export async function checkout(req, env, ctx) {
  const { datos, esJson } = await leerCuerpo(req);
  const volver = d => `/tienda/${encodeURIComponent(d?.slug || '')}`;
  const error = (msg, status = 400) => esJson ? fail(msg, status) : Response.redirect(new URL(`${volver(datos)}?error=${encodeURIComponent(msg)}#comprar`, env.SITE_URL).toString(), 303);

  const v = EsquemaCheckout.safeParse(datos);
  if (!v.success) return error(v.error.issues[0].message);
  const d = v.data;
  if (d.para_quien === 'regalo') d.regalo = true;

  const ip = req.headers.get('cf-connecting-ip') || 'local';
  for (const [tipo, max] of LIMITES) {
    const valor = tipo === 'ip' ? ip : d.email.toLowerCase();
    if (!(await dentroDelLimite(env, `checkout:${tipo}:${await sha256(valor)}`, max, VENTANA)))
      return error('Demasiados intentos. Espera unos minutos y vuelve a intentarlo.', 429);
  }

  // Productos de la compra: se cargan con una sola consulta (IN) cada vez que entran slugs nuevos y se reutilizan
  const catalogo = new Map();
  const cargar = async lista => {
    const faltan = [...new Set(lista.map(it => it.slug))].filter(s => !catalogo.has(s));
    if (!faltan.length) return;
    const m = await productosPorSlugs(env, faltan);
    for (const s of faltan) catalogo.set(s, m.get(s) || null);
  };
  const prod = s => catalogo.get(s) ?? null;
  // Varias unidades del mismo producto solo tienen sentido al regalar (o en el carrito con items)
  let items = d.items || [{ slug: d.slug, cantidad: d.regalo ? (d.cantidad || 1) : 1 }];
  // Paquete test vocacional + simulador de su examen (descuento fijo; no se acumula con otro: gana el mayor)
  let paquete = null;
  if (d.paquete) {
    if (d.regalo || d.items) return error('El paquete no se puede regalar; compra el reporte solo para regalar.');
    try { paquete = await paqueteCheckout(env, d.slug, d.paquete); } catch { return error('Ese paquete no está disponible.'); }
    items = paquete.items;
  }
  // Carrito: 2 productos → 15 %, 3 o más → 25 % (carrito.js); sin regalos (cada regalo se compra desde su página)
  let carrito = null;
  if (d.carrito) {
    if (!d.items || d.paquete) return error('Tu carrito está vacío.');
    if (d.regalo) return error('El carrito es para comprar para ti. Para regalar, compra desde la página de cada producto.');
    const prods = [];
    await cargar(items);
    for (const it of items) {
      const p = prod(it.slug);
      if (!enCarrito(p)) return error(`${p?.nombre || 'Un producto de tu carrito'} ya no se puede comprar en el carrito. Quítalo e intenta de nuevo.`);
      prods.push(p);
    }
    if (new Set(prods.map(grupoCarrito)).size !== prods.length) return error('Tienes dos planes del mismo producto en el carrito. Deja solo uno.');
    items = prods.map(p => ({ slug: p.slug, cantidad: 1 }));
    carrito = descuentoCarrito(prods);
  }
  // Suscripción: un solo plan por compra (+ sus complementos del mismo intervalo: sucursales o profesionales); sin regalos ni puntos
  const subs = [];
  let sus = null;   // { intervalo, app } del plan, para saber si aplica un código de descuento
  await cargar(items);
  for (const it of items) { const p = prod(it.slug); if (suscripcionDe(p)) subs.push(p); }
  if (subs.length) {
    const plan = subs[0];
    if (items.length > 1 || plan.contenido.complemento) return error('Elige un solo plan; las sucursales adicionales se agregan junto con él.');
    sus = { intervalo: suscripcionDe(plan).intervalo === 'year' ? 'year' : 'month', app: plan.contenido.acceso?.app || null };
    if (d.regalo) return error('Las suscripciones no se pueden regalar.');
    if (d.usar_puntos) return error('Los puntos no se pueden usar en suscripciones.');
    // SaaS de un creador: un plan, mensual o anual según los precios que puso (solo se vende si está aprobado y el creador
    // puede recibir pagos: productoPorSlug ya lo filtra con VENDIBLE)
    if (plan.creador_id) {
      const intervalo = d.intervalo || suscripcionDe(plan).intervalo;
      if (!precioIntervalo(plan, intervalo)) return error(intervalo === 'year' ? 'Este plan no se vende por año.' : 'Este plan no se vende por mes.');
      if (d.sucursales || (d.profesionales || 1) > 1) return error('Este plan no lleva complementos.');
      if (await vigente(env, d.email, plan.contenido.acceso?.app)) return error(`Ya tienes una suscripción activa a ${plan.nombre} con este correo. Para cambiar tu tarjeta o cancelar, entra a vorka.mx/tienda/suscripcion.`, 409);
      sus = { ...sus, intervalo };
      items = [{ slug: plan.slug, cantidad: 1, intervalo }];
    }
    // Un paquete (Agenda + Vuelve) choca con la suscripción suelta de cualquiera de sus apps, y al revés
    const acceso = plan.contenido.acceso || {};
    for (const app of plan.creador_id ? [] : acceso.apps || [acceso.app]) {
      const ya = await vigente(env, d.email, app);
      if (!ya) continue;
      if (ya.app !== acceso.app) return error(`Con este correo ya pagas ${PAQUETES[ya.app] ? `el paquete ${NOMBRE_APP[ya.app] || ya.app}` : NOMBRE_APP[ya.app] || ya.app}. Para cambiar de plan escríbenos a hola@vorka.mx y lo hacemos sin cobrarte doble.`, 409);
      return error('Ya tienes una suscripción activa con este correo. Adminístrala desde la app, en Cuenta.', 409);
    }
    if (!plan.creador_id) try { items = await itemsSuscripcion(env, plan, { profesional: Math.max(0, (d.profesionales || 1) - 1), sucursal: d.sucursales || 0 }); }
    catch (e) {
      const tiene = !!extrasDe(suscripcionDe(plan))[e.message];
      if (e.message === 'profesional') return error(tiene ? 'Los profesionales adicionales no están disponibles por ahora.' : 'Este plan no lleva profesionales adicionales.');
      return error(tiene ? 'Las sucursales adicionales no están disponibles por ahora.' : 'Este plan no lleva sucursales adicionales; déjalas en 0.');
    }
    // instalacion_obligatoria (Tu página web: diseño de $499): se cobra siempre con el primer periodo, la marque o no,
    // salvo con un código de sin_instalacion_con (SOCIAL: proyectos sociales, migración 0092)
    const sinInst = sinInstalacion(plan, d.codigo);
    if (!sinInst && (d.instalacion || suscripcionDe(plan).instalacion_obligatoria)) {
      const inst = suscripcionDe(plan).instalacion && await one(env, 'SELECT slug FROM products WHERE id = ? AND activo = 1', suscripcionDe(plan).instalacion);
      if (!inst) return error(suscripcionDe(plan).instalacion_obligatoria ? 'Este plan no está disponible por ahora.' : 'Este plan no lleva instalación.');
      items.push({ slug: inst.slug, cantidad: 1 });
    }
  }
  await cargar(items);   // itemsSuscripcion o la instalación pudieron agregar renglones
  for (const it of items) {
    const p = prod(it.slug);
    // Los simulacros y exámenes adicionales de un simulador solo los compra quien ya tiene ese simulador
    const appSim = p?.contenido?.acceso?.app;
    if (['intento', 'examen'].includes(p?.contenido?.acceso?.tipo) && !(await puedeComprarIntento(env, d.email, appSim)))
      return error(`Para comprar simulacros adicionales primero necesitas el ${simuladorDe(appSim)?.titulo || 'simulador'}, con el mismo correo de tu compra.`, 403);
    // La Liga sola es para renovar: solo la compra quien ya tuvo ese simulador (aunque ya le haya vencido)
    if (p?.contenido?.acceso?.tipo === 'liga' && !(await puedeComprarIntento(env, d.email, appSim)))
      return error(`La Liga sola es para renovar: primero necesitas haber comprado el ${simuladorDe(appSim)?.titulo || 'simulador'} con este mismo correo.`, 403);
    if (d.regalo && p && !p.contenido?.regalable) return error('Este producto no se puede regalar.');
    // La instalación solo se contrata junto con su plan (casilla instalacion), nunca sola
    if (p?.contenido?.instalacion_de && !sus) return error('La instalación se contrata junto con su plan mensual.');
  }
  // Brindi: el plan Premium ya incluye los diseños premium (Gala); no se cobra dos veces
  const slugs = items.map(it => it.slug);
  if (slugs.includes('brindi-premium') && slugs.includes('brindi-plantilla-premium'))
    return error('El plan Premium ya incluye el diseño Gala. Quítalo de tu compra.');
  if (slugs.includes('brindi-premium') && slugs.includes('brindi-musica'))
    return error('El plan Premium ya incluye la música y el mensaje de voz. Quítalo de tu compra.');
  if (slugs.includes('brindi-premium') && slugs.includes('brindi-album'))
    return error('El plan Premium ya incluye el álbum de invitados. Quítalo de tu compra.');

  // Puntos: descuento hasta el saldo disponible, dejando siempre el cobro mínimo de la pasarela (se calcula en crearOrden)
  let puntos = null;
  if (d.usar_puntos) {
    const cta = await cuentaActual(req, env);
    if (!cta) return error('Entra a tu cuenta de puntos para usarlos (vorka.mx/tienda/puntos).', 401);
    if (cta.email !== d.email) return error(`Para usar tus puntos, compra con el correo de tu cuenta (${cta.email}).`);
    for (const it of items) { const p = prod(it.slug); if (p?.creador_id) return error('Los puntos se canjean en productos de Vorka México, no en los de creadores.'); }
    puntos = { email: cta.email, disponibles: (await saldoDe(env, cta.email)).disponibles };
  }
  // Quién recomendó (el código de referido escrito gana sobre la liga: ?ref= en el formulario o la cookie de 30 días) y el
  // descuento: un código de descuento o el 5 % por recomendación, el mayor (no se acumulan); quien recomendó guarda su
  // bonificación aunque gane el código. Los puntos se suman en pagos únicos.
  // Los renglones de la compra: un cupón de regalo revisa su alcance (línea o producto) y el mayor se decide en pesos
  const lineas = [];
  for (const it of items) { const p = prod(it.slug); if (p) lineas.push(lineaCompra(p, it.cantidad || 1)); }
  const desc = await resolverDescuento(env, { escrito: d.codigo, referido: d.referido, liga: d.ref || cookie(req, 'vorka_ref'), email: d.email, sus, lineas });
  if (desc.noMiembro) return error(`${desc.noMiembro} Si no eres miembro, borra el código para pagar sin descuento.`);
  let descuento = desc.descuento ? { ...desc.descuento, duracion: sus ? duracionDe(desc.descuento) : null } : null;
  if (paquete && centavosDe(paquete.descuento, lineas) >= centavosDe(descuento, lineas)) descuento = { ...paquete.descuento, duracion: null };
  // El descuento del carrito tampoco se suma con un código: gana el mayor en pesos
  if (carrito && centavosDe(carrito, lineas) >= centavosDe(descuento, lineas)) descuento = { ...carrito, duracion: null };

  let orden;
  try {
    orden = await crearOrden(env, { puntos, descuento, sus, productos: catalogo,
      items,
      email: d.email, nombre: d.nombre,
      regalo: d.regalo ? { para: d.regalo_para || null, mensaje: d.regalo_mensaje || null } : null,
      ref: desc.ref,
    });
  } catch (e) {
    if (e.message === 'producto') return error('Este producto no está disponible.', 404);
    if (e.message === 'puntos') return error('Tus puntos cambiaron mientras comprabas (¿tienes otra compra abierta?). Revisa tu saldo e intenta de nuevo.', 409);
    throw e;
  }

  // Tests: la compra queda ligada a las respuestas del resultado desde donde se pagó
  if (d.resultado) await alCrearOrden(env, { resultado: d.resultado, orden, slug: d.slug, regalo: d.regalo }).catch(e => console.error('checkout: resultado', e.message));

  const pasarela = proveedor(orden.proveedor);
  const gracias = new URL('/tienda/gracias', env.SITE_URL);
  gracias.searchParams.set('order', orden.id);
  const cancelar = new URL(gracias); cancelar.searchParams.set('cancelado', '1');
  let cobro;
  try {
    cobro = await pasarela.crearCobro(env, orden, { exito: gracias.toString(), cancelar: cancelar.toString() });
  } catch (e) {
    console.error('checkout: pasarela', orden.id, correoOculto(orden.email), e.message);
    await aplicarPago(env, orden.id, { resultado: 'rechazado' }); // la orden huérfana no queda colgada en pending (y suelta los puntos)
    // El cupón del descuento no se pudo crear (p. ej. la llave de Stripe sin permiso de Coupons): mensaje claro y alerta
    if (e.cupon) {
      console.error('ALERTA checkout: Stripe no dejó crear el cupón de descuento', e.status, e.message, 'revisa el permiso Coupons (Write) de la llave restringida');
      const sinPuntos = orden.puntos_usados > 0 && !orden.descuento_codigo_centavos;
      const msg = sinPuntos
        ? 'No pudimos aplicar tus puntos en este momento. Puedes pagar sin puntos (quita la casilla "Usar mis puntos") o intentar más tarde: tus puntos siguen en tu cuenta.'
        : `No pudimos aplicar el descuento${orden.puntos_usados > 0 ? ' (ni tus puntos)' : ''} en este momento. Intenta de nuevo en unos minutos o escríbenos a hola@vorka.mx.`;
      return esJson ? json({ error: msg, sin_puntos: sinPuntos, sin_descuento: !sinPuntos }, 503) : error(msg, 503);
    }
    return error('No pudimos abrir el pago. Intenta de nuevo en un momento.', 502);
  }
  await guardarSesion(env, orden.id, cobro.sessionId);
  // Qué guía de Learn trajo la compra (learn/origen.js); si falla, la compra sigue
  await anotarOrden(env, req, orden.id).catch(e => console.error('checkout: guía', e?.message));
  for (const it of orden.items) await registrarAnalitica(env, 'begin_checkout', { product_id: it.product_id, order_id: orden.id, ref_code: orden.ref_code });
  // Meta: con qué navegador se compró (para atribuir la compra aunque se pague días después) e InitiateCheckout.
  // Nunca detiene la compra: si Meta falla, solo queda en el log.
  const paginaCompra = (req.headers.get('referer') || '').startsWith(env.SITE_URL) ? req.headers.get('referer') : new URL(volver(datos), env.SITE_URL).toString();
  try { await guardarNavegador(env, orden.id, req, paginaCompra); } catch (e) { console.error('checkout: meta', e.message); }
  { const aviso = inicioPagoMeta(env, orden, req, paginaCompra)?.catch?.(e => console.error('checkout: meta', e.message));
    if (aviso) { if (ctx?.waitUntil) ctx.waitUntil(aviso); else await aviso; } }

  // descuento: qué se aplicó y por qué; aviso: por qué un código escrito no se aplicó (la compra sigue sin él)
  return esJson ? json({ url: cobro.url, order: orden.id, descuento: orden.descuento_codigo_centavos > 0 ? descuento.texto : null, aviso: desc.avisos[0] || null, avisos: desc.avisos, referido: !!orden.ref_code })
    : Response.redirect(cobro.url, 303);
}
