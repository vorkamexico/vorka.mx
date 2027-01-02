// Tienda Vorka México · punto de entrada del Worker
// Rutas (se irán llenando por bloques): /tienda*, /api/*, /descargas*
import { enviarDifusion } from './difusion.js';
import { itemsCatalogo, mensajeCatalogo, ligaCatalogo, PORTADA_CATALOGO } from './catalogo-compartir.js';
import { WorkerEntrypoint } from 'cloudflare:workers';
import { json, fail } from './util.js';
import { listarProductos, dentroDelLimite, purgarEventos } from './modelo.js';
import { checkout } from './checkout.js';
import { configMeta, eventoNavegador } from './meta.js';
import { webhook } from './webhook.js';
import { conciliarPendientes } from './conciliar.js';
import { ultimasPagadas, dineroStripe, completarComisionesStripe } from './finanzas.js';
import { sincronizarRenovaciones } from './cobros-suscripcion.js';
import { paginaDescargas, bajarArchivo } from './descargas.js';
import { paginaGracias, apiOrden } from './gracias.js';
import { paginaReenviar, postReenviar } from './reenviar.js';
import { paginaCatalogo, paginaProducto, sitemapTienda, refDeVisita, catalogoCompartir } from './tienda.js';
import * as admin from './admin.js';
import { portafolio } from './portafolio.js';
import { ESTILOS } from './paginas.js';
import { procesarTransferencias, refrescarCreador, repartosPendientes, facturasPorCalcular } from './marketplace.js';
import { rutasCreadores } from './creadores.js';
import { procesarAvisos, rutasPortalComprador } from './creadores-saas.js';
import { all } from './util.js';
import { recordarOrden, retomarPago, recordatoriosAutomaticos } from './recordatorio.js';
import { recordatoriosOxxo } from './recordatorio-oxxo.js';
import { apiCarrito, paginaCarrito } from './carrito.js';
import { rutasSimulador, simuladores } from './simulador/index.js';
import { crearReto, jugarReto, miReto, correoReto, paginaReto, paginaRetoInicio, premiosRetos } from './simulador/reto.js';
import { recordatoriosEstudio } from './simulador/estudio.js';
import { avisosRacha, avisosComunidad, bajaAvisos } from './simulador/avisos.js';
import { avisosArranque } from './simulador/arranque.js';
import { estadoLiga, lugarLiga, rondaLiga, responderLiga, nombreJugadorLiga, salirLiga, terminarRonda, tituloLiga, comunidadLiga, salaLiga, reaccionLiga, retarLiga, retoLiga, cerrarLigas, ligasPanel, ocultarJugadorLiga } from './simulador/liga.js';
import { rutasLearn } from './simulador/guias.js';
import { rutasLearnExtra } from './learn/extra.js';
import { anotarPaso, ventasPorGuia } from './learn/origen.js';
import { rutasHerramientas } from './learn/herramientas.js';
import { rutasCursos } from './cursos/index.js';
import { adsTxt } from './anuncios.js';
import { paginaBrindi, validarAcceso, comprasApp, resumenApp, productosApp, VARIANTES } from './brindi.js';
import { paginaVuelve, paginaVuelveEmpezar } from './vuelve.js';
import { paginaAgenda } from './agenda.js';
import { paginaBrillo } from './brillo.js';
import { paginaCuentas } from './cuentas.js';
import { paginaPaginaWeb } from './paginaweb.js';
import { paginaAppMedida } from './appmedida.js';
import { paginaDisenoPymes } from './disenopymes.js';
import { paginaClub, apiMiembrosClub } from './club.js';
import { rutasClubApp, avisosClub } from './club/app.js';
import { quitarDescuentosClub } from './club/vende.js';
import { paginaNegocioCompleto } from './negociocompleto.js';
import { paginaMiraTuNegocio, prospectoMira } from './miratunegocio.js';
import { paginaVende } from './vende.js';
import { paginaAcademias } from './academias.js';
import { paginaMostrador } from './mostrador.js';
import { paginaPortales } from './portales.js';
import { paginaClara } from './clara.js';
import { paginaRuta } from './ruta.js';
import { paginaLiderazgo } from './liderazgo.js';
import { paginaSimuladores, PAQUETES as PAQUETES_SIMULADORES } from './simuladores-tienda.js';
import { cargarTemporada } from './temporadas.js';
import { suscripcionApp, portalApp, reintentarPagoApp, cobroPendienteApp, resumenSuscripciones, lugaresApp, creditoApp, cancelarApp } from './suscripciones.js';
import { panelSuscripciones, crearTransferencia, prenderTransferencia, pagoTransferencia, editarTransferencia, revisarTransferencias } from './transferencias.js';
import { rutasPuntos, codigoDe, saldoDe, nivelActual, marcarEquipo, modoSuscripcion } from './puntos.js';
import { cambiarCodigo, ventasVendedor, ventasEquipo, ventasPorVendedor, DIAS_CAMBIO } from './codigo-publico.js';
import { rutasEquipo, guardarPerfil, borrarPerfil, perfilEquipo } from './equipo-pagina.js';
import { NIVELES, PCT_EXTRA, PCT_TOPE, FACTOR_EQUIPO } from './puntos-reglas.js';
import * as retiros from './puntos-retiros.js';
import { resumenEmbajadores, embajador, cambiarPatrocinador } from './embajadores.js';
import { cuponesRegalo, crearCuponesRegalo, revocarCuponesRegalo, enviarCuponRegalo, anonimizarCuponesViejos, borrarDatosCupon, buscarDatosCuponCorreo, borrarDatosCuponCorreo } from './cupones-regalo.js';
import { registrarPaso } from './simulador/embudo.js';
import { seguimientoDiagnosticos, pedirPuntajes, bajaSeguimiento, paginaPuntajeRuta, puntajesPanel, registrarPrueba, codigoPrueba } from './simulador/seguimiento.js';
import { pedirResenas, paginaResenaGet, paginaResenaPost, bajaResenas, resenasPanel, decidirResena, resenasPorAprobar, pedirResenaPublica } from './resenas.js';
import { rutasTests, metricasTests, mandarRecordatorios, borrarDatosTests, limpiarTests } from './tests/index.js';
import { panelTests, gruposTests, ligaPanelTests, reenviarPanelTests, buscarDatosTestsCorreo, borrarDatosTestsCorreo, bitacoraTests } from './tests/panel.js';
import { paginaDemo } from './demos/marco.js';
import { demoDe } from './demos/index.js';
import { revisarCobros, cobrosPorAtender, cerrarCobroAlerta } from './cobros-alerta.js';
import { paginaRegalo, canjearRegalo, cortesias, crearCortesias, revocarCortesias, apagarLiga, prenderLiga, ligasDe, borrarCortesia, revocarRegalos } from './regalos.js';

// Panel de la tienda en Vorka OS (service binding RPC). No tiene ruta pública: solo Workers con el binding pueden llamarlo.
export class Admin extends WorkerEntrypoint {
  // Cobros de suscripciones por atender (tarjeta rechazada, transferencia vencida, tarjeta por vencer) para «Te toca»
  cobrosPorAtender() { return cobrosPorAtender(this.env); }
  cerrarCobroAlerta(id) { return cerrarCobroAlerta(this.env, id); }
  resumen(f) { return admin.resumen(this.env, f); }
  tablero(f) { return admin.tablero(this.env, f); }
  // Dinero real: compras por fecha de pago, lo que Stripe ya depositó y lo que tiene, y completar comisiones de Stripe
  ultimasPagadas(f) { return ultimasPagadas(this.env, f); }
  dineroStripe() { return dineroStripe(this.env); }
  completarComisionesStripe(f) { return completarComisionesStripe(this.env, f); }
  // Catálogo para compartir (os › Ventas): la liga con su código y el mensaje listo para WhatsApp
  async catalogoCompartir(code, nombre) { const sec = await itemsCatalogo(this.env); return { liga: ligaCatalogo(code), portada: PORTADA_CATALOGO, mensaje: mensajeCatalogo(sec, { code, nombre }) }; }
  portafolio(f) { return portafolio(this.env, f); }
  guiasQueVenden(f) { return ventasPorGuia(this.env, f); }
  ordenes(f) { return admin.ordenes(this.env, f); }
  orden(id) { return admin.orden(this.env, id); }
  reenviar(id) { return admin.reenviar(this.env, id); }
  revocar(id) { return admin.revocar(this.env, id); }
  recordar(id) { return recordarOrden(this.env, id); }
  exportarCSV(f) { return admin.exportarCSV(this.env, f); }
  diagnosticos(f) { return admin.diagnosticos(this.env, f); }
  porEscribir() { return admin.porEscribir(this.env); }
  crearCodigoRegalo(d) { return admin.crearCodigoRegalo(this.env, d); }
  marcarDiagnostico(id, contactado) { return admin.marcarDiagnostico(this.env, id, contactado); }
  productos() { return admin.productos(this.env); }
  async producto(id) {
    const p = await admin.productoPorId(this.env, id);
    if (p) p.contenido.faq = (p.contenido.faq || []).map(f => ({ p: f.p, r: admin.faqComoTexto(f.r) }));
    return p;
  }
  guardarProducto(d) { return admin.guardarProducto(this.env, d); }
  borrarProducto(id) { return admin.borrarProducto(this.env, id); }
  subirArchivo(id, a) { return admin.subirArchivo(this.env, id, a); }
  quitarArchivo(id, key) { return admin.quitarArchivo(this.env, id, key); }
  subirPortada(id, a) { return admin.subirPortada(this.env, id, a); }
  quitarPortada(id) { return admin.quitarPortada(this.env, id); }
  afiliados() { return admin.afiliados(this.env); }
  guardarAfiliado(d) { return admin.guardarAfiliado(this.env, d); }
  reporteAfiliados(f) { return admin.reporteAfiliados(this.env, f); }
  resumenPuntos() { return admin.resumenPuntos(this.env); }
  // Tema de temporada de la tienda (automático, apagado o uno fijo)
  temporada() { return admin.temporada(this.env); }
  guardarTemporada(d) { return admin.guardarTemporada(this.env, d); }
  // Puntos Vorka: sugerencias de productos (aceptar con el producto → puntos dobles para quien la sugirió) y promociones 2×
  sugerenciasPuntos() { return admin.sugerenciasPuntos(this.env); }
  decidirSugerencia(id, d) { return admin.decidirSugerencia(this.env, id, d); }
  promosPuntos() { return admin.promosPuntos(this.env); }
  guardarPromo(d) { return admin.guardarPromo(this.env, d); }
  borrarPromo(id) { return admin.borrarPromo(this.env, id); }
  // Marketplace de creadores
  pendientesMarketplace() { return admin.pendientesMarketplace(this.env); }
  creadores() { return admin.creadores(this.env); }
  decidirCreador(id, d) { return admin.decidirCreador(this.env, id, d); }
  comisionCreador(id, pct) { return admin.comisionCreador(this.env, id, pct); }
  revisarStripeCreador(id) { return admin.revisarStripeCreador(this.env, id); }
  revision() { return admin.revision(this.env); }
  decidirProducto(id, d) { return admin.decidirProducto(this.env, id, d); }
  transferencias(f) { return admin.transferencias(this.env, f); }
  archivoRevision(id, key) { return admin.archivoRevision(this.env, id, key); }
  // Cortesías: accesos gratis con ligas de un solo uso (Simulador PAA y demás productos regalables)
  cortesias() { return cortesias(this.env); }
  crearCortesias(d) { return crearCortesias(this.env, d); }
  revocarCortesias(id) { return revocarCortesias(this.env, id); }
  borrarCortesia(id) { return borrarCortesia(this.env, id); }
  // Cupones de regalo (transferibles): crear (con envío opcional por correo, uno por persona), lista con usos y órdenes,
  // revocar uno o lo vigente de una tanda, y mandar / reenviar uno por correo
  cuponesRegalo() { return cuponesRegalo(this.env); }
  crearCuponesRegalo(d) { return crearCuponesRegalo(this.env, d); }
  revocarCuponesRegalo(d) { return revocarCuponesRegalo(this.env, d || {}); }
  enviarCuponRegalo(codigo, persona) { return enviarCuponRegalo(this.env, codigo, persona || null); }
  // Datos de quien recibe un cupón (aviso de privacidad): borrar los de un cupón, o buscar y borrar los de un correo (ARCO).
  // `por` = correo de quien del equipo lo hace (bitácora cupones_regalo_borrados; nunca guarda el dato borrado)
  borrarDatosCupon(d) { return borrarDatosCupon(this.env, d || {}); }
  buscarDatosCuponCorreo(email) { return buscarDatosCuponCorreo(this.env, email); }
  borrarDatosCuponCorreo(d) { return borrarDatosCuponCorreo(this.env, d || {}); }
  // Reseñas de compradores verificados: lista por estado (pendiente, aprobada, oculta), aprobar u ocultar, y cuántas esperan.
  // `por` = correo de quien del equipo decide. Solo las aprobadas se publican (página del producto y JSON-LD).
  resenas(f) { return resenasPanel(this.env, f || {}); }
  decidirResena(id, d) { return decidirResena(this.env, id, d || {}); }
  resenasPorAprobar() { return resenasPorAprobar(this.env); }
  puntajes() { return puntajesPanel(this.env); }
  // Liga Vorka (simulador/liga.js): resumen de la semana y ocultar el nombre de un jugador de todas las tablas
  ligaVorka(f) { return ligasPanel(this.env, f || {}); }
  ocultarJugadorLigaVorka(id, d) { return ocultarJugadorLiga(this.env, String(id || ''), d || {}); }
  // Tests (vocacional y proyecto social): embudo por producto (inició, mitad, terminó, dejó correo, vio candado, abrió el
  // pago, compró, con cupón, recuperadas por el correo) y borrar las respuestas de un correo (ARCO)
  metricasTests(f) { return metricasTests(this.env, f || {}); }
  borrarDatosTests(email) { return borrarDatosTests(this.env, email); }
  // Vorka OS › Tienda › Tests (src/tests/panel.js): embudo y ventas por rango ('hoy' | '7d' | '30d'), licencias para grupo
  // (liga del grupo, liga nueva del panel y reenviar su correo) y ARCO por correo. `por` = correo de quien del equipo lo hace
  // (bitácora tests_bitacora, que nunca guarda el dato borrado). En las listas el correo va oculto.
  panelTests(f) { return panelTests(this.env, f || {}); }
  gruposTests(f) { return gruposTests(this.env, f || {}); }
  ligaPanelTests(d) { return ligaPanelTests(this.env, d || {}); }
  reenviarPanelTests(d) { return reenviarPanelTests(this.env, d || {}); }
  buscarDatosTestsCorreo(email) { return buscarDatosTestsCorreo(this.env, email); }
  borrarDatosTestsCorreo(d) { return borrarDatosTestsCorreo(this.env, d || {}); }
  bitacoraTests(f) { return bitacoraTests(this.env, f || {}); }
  // Ligas de regalo (compras para regalar y cortesías): ver, apagar y volver a prender una por una
  ligas(orderId) { return ligasDe(this.env, orderId); }
  apagarLiga(id) { return apagarLiga(this.env, id); }
  prenderLiga(id) { return prenderLiga(this.env, id); }
  async apagarLigasOrden(orderId) { await revocarRegalos(this.env, String(orderId)); return { ok: true }; }
  // Órdenes sin pagar: archivarlas (dejan de verse; si se pagan después, vuelven solas)
  archivarOrden(id) { return admin.archivarOrden(this.env, id); }
  archivarSinPagar(f) { return admin.archivarSinPagar(this.env, f); }
  // Apps de Diversificación en Vorka OS (Brindi): entrada con el correo de compra, créditos, ventas y productos
  validarAcceso(token, app) { return validarAcceso(this.env, token, app); }
  comprasApp(email, app) { return comprasApp(this.env, email, app); }
  resumenApp(app, f) { return resumenApp(this.env, app, f); }
  productosApp(app) { return productosApp(this.env, app); }
  // Liga de Puntos Vorka del anfitrión de una invitación (se crea la primera vez): si un invitado contrata desde el pie, gana puntos
  async codigoPuntos(email, nombre) {
    const e = String(email || '').trim().toLowerCase();
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e)) return null;
    const code = await codigoDe(this.env, e, nombre ? String(nombre).slice(0, 80) : null);
    await this.env.DB.prepare('INSERT OR IGNORE INTO puntos_cuentas (email) VALUES (?)').bind(e).run();
    // el que se comparte: si la persona cambió su código (alias), ese; el original sigue funcionando
    const a = await this.env.DB.prepare('SELECT publico FROM affiliates WHERE code = ?').bind(code).first();
    return a?.publico || code;
  }
  // Embajadores de venta (Vorka OS › Ventas): cambiar el código que comparten (alias; el anterior sigue sirviendo)
  // y sus ventas con puntos, sin datos de quien compró
  async cambiarCodigo(email, nuevo) {
    try { return await cambiarCodigo(this.env, email, nuevo); } catch (e) { return { ok: false, error: e.message }; }
  }
  async infoCodigo(email) {
    const a = await this.env.DB.prepare("SELECT code, publico, publico_cambiado_at FROM affiliates WHERE email = ? AND tipo = 'puntos'").bind(String(email || '').trim().toLowerCase()).first();
    if (!a) return null;
    const prox = a.publico_cambiado_at ? new Date(Date.parse(a.publico_cambiado_at) + DIAS_CAMBIO * 864e5).toISOString() : null;
    return { code: a.publico || a.code, original: a.code, cambiado_at: a.publico_cambiado_at, puede_cambiar_desde: prox && prox > new Date().toISOString() ? prox : null };
  }
  ventasVendedor(email, limite) { return ventasVendedor(this.env, email, limite); }
  // Ventas con código del equipo: avisos al momento y tablero del mes en Vorka OS (sin datos de quien compró)
  ventasEquipo(f) { return ventasEquipo(this.env, f); }
  // «Ventas del equipo» en Vorka OS: todas las ventas con código del periodo ({ desde, hasta } ISO o { mes }; sin fechas = todo),
  // cada una con su vendedor (correo, nombre real de su cuenta o null, código), productos, monto, puntos, reembolso y red;
  // más el resumen por vendedor. Sin datos de quien compró.
  ventasPorVendedor(f) { return ventasPorVendedor(this.env, f || {}); }
  // Equipo: puntos en suscripciones, % de su nivel una vez o 5 % recurrente (nuevo = 'unico' | 'recurrente' para cambiarla)
  modoSuscripcion(email, nuevo) { return modoSuscripcion(this.env, email, nuevo ?? null); }
  // Página pública vorka.mx/equipo/<código> (opcional, la prende cada persona en Vorka OS › Ventas › Mi tarjeta)
  async guardarPerfil(email, datos) {
    try { return await guardarPerfil(this.env, email, datos); } catch (e) { return { ok: false, error: e.message }; }
  }
  borrarPerfil(email) { return borrarPerfil(this.env, email); }
  perfilEquipo(email) { return perfilEquipo(this.env, email); }
  // Resumen de Puntos para el portal de organizadores de Brindi: liga, saldo y nivel (crea la cuenta la primera vez)
  async puntosApp(email, nombre) {
    const code = await this.codigoPuntos(email, nombre);
    if (!code) return null;
    const e = String(email).trim().toLowerCase();
    const [s, n] = await Promise.all([saldoDe(this.env, e), nivelActual(this.env, e)]);
    // equipo / pct_efectivo / factor: cuentas del equipo de Vorka (×FACTOR_EQUIPO con tope). pct sigue siendo el del nivel.
    return { code, liga: `${this.env.SITE_URL || 'https://vorka.mx'}/tienda/brindi/?ref=${code}`, disponibles: s.disponibles, ventas: n.ventas, pct: n.pct,
      nivel: n.nivel.actual.nombre, siguiente: n.nivel.siguiente ? { nombre: n.nivel.siguiente.nombre, pct: n.nivel.siguiente.pct, faltan: n.nivel.faltan } : null,
      equipo: n.equipo, factor: n.equipo ? FACTOR_EQUIPO : 1, pct_efectivo: n.pct_efectivo };
  }
  // Equipo de Vorka México (Vorka OS manda los correos de sus personas activas): marca exactamente esas cuentas y desmarca al resto
  equipoPuntos(emails) { return marcarEquipo(this.env, emails); }
  // Comparte y gana (Vorka OS): productos activos de Vorka para recomendar, por línea, con su página pública y la liga con
  // ?ref=code (si se manda un código). Sin productos de creadores ni ocultos. Trae las reglas del programa para explicarlo
  // sin inventar porcentajes: % por nivel del semestre, puntos extra y tope. 1 punto = $1 MXN.
  async catalogoPuntos(code) {
    const c = await catalogoCompartir(this.env, code ? String(code).slice(0, 40) : null);
    return { ...c, reglas: { niveles: NIVELES.map(n => ({ nombre: n.nombre, min: n.min, pct: n.pct })), extra: PCT_EXTRA, tope: PCT_TOPE, punto_mxn: 1, factor_equipo: FACTOR_EQUIPO } };
  }
  // Apps por suscripción (Vuelve, Agenda y su paquete): estado de la suscripción de un correo, portal de Stripe y resumen para Diversificación
  suscripcionApp(email, app) { return suscripcionApp(this.env, email, app); }
  portalApp(email, app, volver) { return portalApp(this.env, email, app, volver); }
  reintentarPagoApp(email, app) { return reintentarPagoApp(this.env, email, app); }
  cobroPendienteApp(email, app) { return cobroPendienteApp(this.env, email, app); }
  // Cuentas: mes gratis por invitar → saldo a favor en el siguiente cobro
  creditoApp(email, app, centavos, motivo, clave) { return creditoApp(this.env, email, app, centavos, motivo, clave); }
  cancelarApp(email, app) { return cancelarApp(this.env, email, app); }
  // Complementos de la suscripción: lugares de Vuelve (tipo 'sucursal', el de siempre) o profesionales de Agenda ('profesional')
  lugaresApp(email, app, extras, tipo) { return lugaresApp(this.env, email, app, extras, tipo); }
  resumenSuscripciones(app) { return resumenSuscripciones(this.env, app); }
  // Suscripciones por transferencia (sin Stripe): las maneja Vorka OS › Tienda › Suscripciones y Cobranza (src/transferencias.js)
  panelSuscripciones() { return panelSuscripciones(this.env); }
  crearSuscripcionTransferencia(d) { return crearTransferencia(this.env, d); }
  prenderSuscripcion(id, prendida) { return prenderTransferencia(this.env, id, !!prendida); }
  pagoSuscripcion(id, d) { return pagoTransferencia(this.env, id, d || {}); }
  editarSuscripcion(id, d) { return editarTransferencia(this.env, id, d || {}); }
  // Embajadores Vorka (src/embajadores.js, migración 0066): resumen del mes (registrados, activos, nuevos, rangos, ventas y
  // puntos pagados separados en propias / red nivel 1 / red nivel 2 / bono, % que viene de ventas propias con meta ≥ 80 %, top
  // vendedores y top líderes), detalle de una cuenta y cambio de patrocinador (con validación de ciclos y bitácora).
  resumenEmbajadores(f) { return resumenEmbajadores(this.env, f || {}); }
  embajador(email, f) { return embajador(this.env, email, f || {}); }
  cambiarPatrocinador(email, nuevoEmail, motivo, por) { return cambiarPatrocinador(this.env, email, nuevoEmail ?? null, motivo, por ?? null); }
  // Puntos Vorka (Socios Vorka quedó integrado aquí): cuentas, nivel y %, transferencia a cuenta (privada) y CSV
  cuentasPuntos(f) { return retiros.cuentasPuntos(this.env, f); }
  cuentaPuntos(email) { return retiros.cuentaPuntos(this.env, email); }
  habilitarRetiro(email, d) { return retiros.habilitarRetiro(this.env, email, d); }
  retirosPuntos() { return retiros.retirosPuntos(this.env); }
  resumenRetiros() { return retiros.resumenRetiros(this.env); }
  marcarRetiro(id, d) { return retiros.marcarRetiro(this.env, id, d); }
  cancelarRetiro(id, nota) { return retiros.cancelarRetiro(this.env, id, String(nota || '').slice(0, 280) || 'Cancelada desde el panel.'); }
  exportarRetirosCSV(f) { return retiros.exportarRetirosCSV(this.env, f); }
}

// Vuelve: las páginas de los clientes de cada negocio se ven bajo vorka.mx/vuelve, no en os.vorka.mx. La tienda las trae de
// Vorka OS por el enlace directo (service binding OS) y OS arma sus ligas con esta forma (le avisa x-vuelve-base):
//   /vuelve/<negocio> → /v/<negocio> (registro: la liga del cartel con QR) · /vuelve/c/… → /c/… (la tarjeta, su Wallet y avisos)
//   /vuelve/api/… → /api/vuelve/publico/… · /vuelve/negocios(/<negocio>) → /negocios(/<negocio>) · logos, fotos, catálogo y tema: la misma ruta
const RECURSOS_VUELVE = /^\/vuelve\/(logo|foto|producto|catalogo|tira)\/[a-z0-9./-]+$|^\/vuelve\/(tema\.js|icono\.png|pase\/vorka\.png|impacto-sello\.png|impacto-sello-grande\.jpg)$/;
export function rutaVuelve(p) {
  let m;
  if (/^\/vuelve\/negocios\/?$/i.test(p)) return '/negocios';
  if ((m = p.match(/^\/vuelve\/negocios\/([a-z0-9-]{1,60})\/?$/))) return `/negocios/${m[1]}`;   // la ficha de cada negocio
  if ((m = p.match(/^\/vuelve\/c\/([a-z0-9./-]+)$/))) return `/c/${m[1]}`;
  if ((m = p.match(/^\/vuelve\/api\/([a-z0-9/-]+)$/))) return `/api/vuelve/publico/${m[1]}`;
  if (RECURSOS_VUELVE.test(p)) return p;
  if ((m = p.match(/^\/vuelve\/([a-z0-9-]{3,60})\/?$/i))) return `/v/${m[1].toLowerCase()}`;
  return null;
}
// Sin cookies de vorka.mx: solo lo que la página necesita (y la IP, para los límites de registro)
const PASAN = ['content-type', 'user-agent', 'accept', 'accept-language', 'cf-connecting-ip', 'if-none-match'];
// Trae de Vorka OS (enlace directo OS) la página o la API de los clientes de un negocio. aviso: el encabezado con el que OS
// arma sus ligas en la forma de vorka.mx; titulo: el de la página de error si OS no responde.
async function deOS(request, env, url, destino, { aviso, titulo }) {
  const h = new Headers({ [aviso]: '1' });
  for (const k of PASAN) { const v = request.headers.get(k); if (v) h.set(k, v); }
  const conCuerpo = !['GET', 'HEAD'].includes(request.method);
  const pedido = new Request(`${APPS}${destino}${url.search}`, { method: request.method, headers: h, body: conCuerpo ? await request.arrayBuffer() : undefined, redirect: 'manual' });
  try {
    const r = await (env.OS ? env.OS.fetch(pedido) : fetch(pedido));
    return new Response(r.body, r);
  } catch (e) {
    console.error(`${titulo.toLowerCase()} publico`, e?.message);
    return new Response(`<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${titulo}</title><p style="font:17px system-ui;padding:40px;text-align:center">No pudimos abrir esta página. Intenta de nuevo en un momento.</p>`,
      { status: 503, headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store', 'retry-after': '30' } });
  }
}
export async function vuelvePublico(request, env, url) {
  const destino = rutaVuelve(url.pathname);
  if (!destino) return new Response(null, { status: 301, headers: { location: `/tienda/vuelve/${url.search}`, 'cache-control': 'no-store' } });
  return deOS(request, env, url, destino, { aviso: 'x-vuelve-base', titulo: 'Vuelve' });
}

// Agenda: lo que ven los clientes de cada negocio vive en vorka.mx/citas (nunca en os.vorka.mx). La tienda lo trae de Vorka
// OS por el enlace directo y OS arma sus ligas con esta forma (le avisa x-citas-base). Ver vorka-os/PLAN-AGENDA.md › 5.
//   /citas/<negocio> → /con/<negocio> (la página de reservas; también las ligas viejas, que OS redirige con 301)
//   /citas/cita/<token>[/calendario.ics] → /cita/… · /citas/api/… → /api/citas/publico/… · /citas/logo/<id> → la misma ruta
// El dueño usa la app en agenda.vorka.mx: vorka.mx/citas/ sin negocio lleva ahí. No confundir con vorka.mx/agenda/
// («Agenda tu diagnóstico», página del sitio que no pasa por este Worker).
const APP_AGENDA = 'https://agenda.vorka.mx';
export function rutaCitas(p) {
  let m;
  if ((m = p.match(/^\/citas\/cita\/([a-z0-9]{20})(\/calendario\.ics)?\/?$/))) return `/cita/${m[1]}${m[2] || ''}`;
  if ((m = p.match(/^\/citas\/api\/([a-z0-9/-]+)$/))) return `/api/citas/publico/${m[1]}`;
  if ((m = p.match(/^\/citas\/logo\/(\d{1,12})$/))) return `/citas/logo/${m[1]}`;
  if ((m = p.match(/^\/citas\/([a-z0-9-]{3,60})\/?$/i))) return `/con/${m[1].toLowerCase()}`;
  return null;
}
export async function citasPublico(request, env, url) {
  const p = url.pathname, ir = (destino, codigo = 302) => new Response(null, { status: codigo, headers: { location: destino, 'cache-control': 'no-store' } });
  // Lo que es de la app del dueño (su enlace del correo, el aviso de privacidad para clientes) está en agenda.vorka.mx
  const m = p.match(/^\/citas\/entrar\/([a-f0-9]{64})\/?$/);
  if (m) return ir(`${APP_AGENDA}/entrar/${m[1]}`);
  if (/^\/citas\/privacidad-clientes\/?$/.test(p)) return ir(`${APP_AGENDA}/citas/privacidad-clientes`, 301);
  const destino = rutaCitas(p);
  if (!destino) return ir(`${APP_AGENDA}/`, p === '/citas' || p === '/citas/' ? 301 : 302);
  return deOS(request, env, url, destino, { aviso: 'x-citas-base', titulo: 'Agenda' });
}

// Ligas cortas de las apps de eventos: vorka.mx/cupo/<liga> y vorka.mx/brindi/<liga>[/<invitado>] llevan al evento en os.vorka.mx
const APPS = 'https://os.vorka.mx';
export function ligaCorta(url) {
  const p = url.pathname;
  if (!/^\/(cupo|brindi)(\/|$)/.test(p)) return null;
  // Vuelve no redirige: sus páginas de clientes se sirven aquí mismo (ver vuelvePublico)
  const ir = (destino, codigo = 302) => new Response(null, { status: codigo, headers: { location: destino, 'cache-control': 'no-store' } });
  if (p === '/cupo' || p === '/cupo/') return ir(`${APPS}/cupo/${url.search}`, 301);
  if (p === '/brindi' || p === '/brindi/') return ir(`/tienda/brindi/${url.search}`, 301);
  let m = p.match(/^\/cupo\/([a-z0-9-]{3,60})\/?$/i);
  if (m) return ir(`${APPS}/e/${m[1].toLowerCase()}${url.search}`);
  m = p.match(/^\/brindi\/([a-z0-9-]{3,60})(?:\/([a-z0-9]{6,40}))?\/?$/i);
  if (m) return ir(`${APPS}/i/${m[1].toLowerCase()}${m[2] ? `/${m[2]}` : ''}${url.search}`);
  return ir(p.startsWith('/cupo') ? `${APPS}/cupo/` : '/tienda/brindi/');
}

const appWorker = {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (request.method === 'GET' && !url.pathname.startsWith('/api/')) await cargarTemporada(env);   // el tema de temporada (en memoria un minuto)
    // Si viene de una guía de Learn, cuenta el paso y deja la cookie vorka_guia (learn/origen.js)
    const res = await anotarPaso(env, request, url, await atender(request, env, ctx, url));
    // Ligas anteriores de Socios Vorka (?socio=CODIGO o ?codigo=CODIGO): ahora son ligas de Puntos Vorka. Dejan la cookie
    // de atribución (30 días) si el código es de una cuenta activa, igual que ?ref=
    if (request.method === 'GET' && !url.pathname.startsWith('/api/') && !url.searchParams.has('ref') && (url.searchParams.has('socio') || url.searchParams.has('codigo'))) {
      const u = new URL(url); u.searchParams.set('ref', url.searchParams.get('socio') || url.searchParams.get('codigo'));
      const { cookie } = await refDeVisita(env, request, u).catch(e => { console.error('liga anterior', e?.message); return {}; });
      if (cookie) { const r = new Response(res.body, res); r.headers.append('set-cookie', cookie); return r; }
    }
    // Liga de embajador (?ref=CÓDIGO) en cualquier página que no deja la cookie por su cuenta (la demo /tienda/demo/<clave>/,
    // las páginas por universidad, la calculadora PAA, aciertos UNAM…): la deja aquí y cuenta la visita, para que el código
    // llegue a la compra aunque la persona siga por cualquier botón.
    if (request.method === 'GET' && !url.pathname.startsWith('/api/') && url.searchParams.has('ref') && res.status === 200
      && /text\/html/.test(res.headers.get('content-type') || '') && !/vorka_ref=/.test(res.headers.get('set-cookie') || '')) {
      const { cookie } = await refDeVisita(env, request, url).catch(e => { console.error('ref', e?.message); return {}; });
      if (cookie) {
        const r = new Response(res.body, res);
        r.headers.append('set-cookie', cookie);
        r.headers.set('cache-control', 'private, no-store');
        return r;
      }
    }
    return res;
  },

  // Cada hora: transferencias a creadores que ya pasaron su plazo, y estado de cuentas de Stripe en revisión.
  async scheduled(event, env, ctx) {
    // Cron de cada 15 min (wrangler.jsonc): solo el recordatorio de compra sin terminar (1.º a los 45–60 min); lo demás va a las :17
    if (event?.cron && event.cron !== CRON_HORA) {
      ctx.waitUntil(recordatoriosAutomaticos(env, event?.scheduledTime ?? Date.now()).then(r => { if (r.revisadas) console.log('recordatorios', JSON.stringify(r)); }).catch(e => console.error('recordatorios', e?.message)));
      return;
    }
    // Pagos que siguen pendientes (OXXO, SPEI): se confirman con Stripe aunque su webhook no haya llegado
    ctx.waitUntil(conciliarPendientes(env).then(c => console.log('conciliar', JSON.stringify(c))).catch(e => console.error('conciliar', e?.message)));
    // Comisión real de Stripe en las órdenes que aún no la tienen (para el neto del panel)
    ctx.waitUntil(completarComisionesStripe(env).then(c => { if (c.guardadas) console.log('comisiones stripe', JSON.stringify(c)); }).catch(e => console.error('comisiones stripe', e?.message)));
    // Renovaciones de suscripciones que falten en el panel (webhook perdido o anteriores a la tabla) y su comisión de Stripe
    ctx.waitUntil(sincronizarRenovaciones(env).then(r => { if (r.nuevas || r.comisiones) console.log('renovaciones', JSON.stringify(r)); }).catch(e => console.error('renovaciones', e?.message)));
    // Suscripciones por transferencia: las que vencieron sin pago pasan a "vencida" (con su gracia) y luego se pausan
    // Después: avisos de cobro a Vorka OS (transferencias vencidas, red de seguridad de tarjetas rechazadas, tarjetas por vencer
    // una vez al día y avisos que no se pudieron mandar; src/cobros-alerta.js)
    ctx.waitUntil(revisarTransferencias(env).then(c => { if (c.length) console.log('transferencias', JSON.stringify(c)); }).catch(e => console.error('transferencias', e?.message))
      .then(() => revisarCobros(env, event?.scheduledTime ?? Date.now())).then(r => { if (Object.values(r).some(Boolean)) console.log('cobros', JSON.stringify(r)); }).catch(e => console.error('cobros', e?.message)));
    // Una vez al día (la corrida de las 09:17 UTC, 03:17 en el centro de México): anonimiza los datos de quien recibió un
    // cupón de regalo 12 meses después de que venció, se terminó de usar o se revocó (aviso de privacidad). Va en el mismo
    // cron de cada hora para no gastar otro (el plan gratis de Cloudflare permite 5 en toda la cuenta).
    // Reseñas: el correo que la pide a quien compró (7 días después en descargables, 14 en accesos y suscripciones; una sola
    // vez por orden). Cada hora, pocas órdenes por corrida (src/resenas.js)
    // Compras sin terminar: 1.º recordatorio a los 45–60 min (también en el cron de cada 15 min), 2.º a las 48 h y 3.º con 10 % tres días después (src/recordatorio.js › AUTO)
    // Ficha OXXO sin pagar: un correo con el botón a su ficha antes de que venza (recordatorio-oxxo.js)
    ctx.waitUntil(recordatoriosOxxo(env, event?.scheduledTime ?? Date.now()).then(r => { if (r.revisadas) console.log('oxxo: recordatorios', JSON.stringify(r)); }).catch(e => console.error('oxxo: recordatorios', e?.message)));
    ctx.waitUntil(recordatoriosAutomaticos(env, event?.scheduledTime ?? Date.now()).then(r => { if (r.revisadas) console.log('recordatorios', JSON.stringify(r)); }).catch(e => console.error('recordatorios', e?.message)));
    // Correos a un grupo cargados a mano en correos_difusion (src/difusion.js)
    ctx.waitUntil(enviarDifusion(env).then(r => { if (r.enviados || r.omitidos || r.errores) console.log('difusion', JSON.stringify(r)); }).catch(e => console.error('difusion', e?.message)));
    // Simuladores: recordatorio de estudio al celular a la hora que eligió cada quien (src/simulador/estudio.js)
    ctx.waitUntil(recordatoriosEstudio(env, new Date(event?.scheduledTime ?? Date.now()), simuladores()).then(r => { if (r.revisados) console.log('simulador: recordatorios', JSON.stringify(r)); }).catch(e => console.error('simulador: recordatorios', e?.message)));
    // Simuladores: seguimiento del diagnóstico gratis (retomar, tema débil, 10 % personal) y, después de la reseña, el puntaje real
    ctx.waitUntil(avisosRacha(env, new Date(event?.scheduledTime ?? Date.now()), simuladores()).then(r => { if (r.revisados) console.log('simulador: avisos de racha', JSON.stringify(r)); }).catch(e => console.error('simulador: avisos de racha', e?.message)));
    ctx.waitUntil(avisosComunidad(env, new Date(event?.scheduledTime ?? Date.now()), simuladores()).then(r => { if (r.revisados) console.log('simulador: avisos de comunidad', JSON.stringify(r)); }).catch(e => console.error('simulador: avisos de comunidad', e?.message)));
    // Compró y no ha entrado: un solo correo por compra (src/simulador/arranque.js)
    ctx.waitUntil(avisosArranque(env, new Date(event?.scheduledTime ?? Date.now()), simuladores()).then(r => { if (r.revisados) console.log('simulador: arranque', JSON.stringify(r)); }).catch(e => console.error('simulador: arranque', e?.message)));
    ctx.waitUntil(seguimientoDiagnosticos(env, new Date(event?.scheduledTime ?? Date.now()), simuladores()).then(r => { if (r.revisados) console.log('simulador: seguimiento', JSON.stringify(r)); }).catch(e => console.error('simulador: seguimiento', e?.message)));
    ctx.waitUntil(pedirPuntajes(env, new Date(event?.scheduledTime ?? Date.now()), simuladores()).then(r => { if (r.revisadas) console.log('simulador: puntajes', JSON.stringify(r)); }).catch(e => console.error('simulador: puntajes', e?.message)));
    // Club Negocio Lleno: avisos al celular (abrió tu misión, te quedan 2 días, anota tus números) — src/club/app.js
    // Una vez al día (9:17 de la Ciudad de México): basta para quitar el 50 % de Vende a quien dejó el club
    if (new Date((event?.scheduledTime ?? Date.now()) - 6 * 3600e3).getUTCHours() === 9) ctx.waitUntil(quitarDescuentosClub(env).then(r => { if (r.quitados) console.log('club: descuentos de Vende quitados', JSON.stringify(r)); }).catch(e => console.error('club: descuentos de Vende', e?.message)));
    ctx.waitUntil(avisosClub(env, event?.scheduledTime ?? Date.now()).then(r => { if (r.revisados) console.log('club: avisos', JSON.stringify(r)); }).catch(e => console.error('club: avisos', e?.message)));
    // Liga Vorka: los lunes a las 0:00 (centro de México) cierra la semana de cada grupo (suben y bajan de división)
    ctx.waitUntil(cerrarLigas(env, event?.scheduledTime ?? Date.now()).then(r => { if (r.cerrados) console.log('liga: cierre', JSON.stringify(r)); }).catch(e => console.error('liga: cierre', e?.message)));
    ctx.waitUntil(premiosRetos(env, simuladores()).then(r => { if (r.enviados) console.log('reto: premios', JSON.stringify(r)); }).catch(e => console.error('reto: premios', e?.message)));
    ctx.waitUntil(pedirResenas(env, new Date(event?.scheduledTime ?? Date.now())).then(r => { if (r.revisadas) console.log('resenas', JSON.stringify(r)); }).catch(e => console.error('resenas', e?.message)));
    // Tests: el único recordatorio «tu resultado te espera» (al día siguiente, con consentimiento) y, una vez al día, borrar
    // respuestas viejas (12 meses sin compra, 24 con compra)
    ctx.waitUntil(mandarRecordatorios(env, new Date(event?.scheduledTime ?? Date.now())).then(r => { if (r.revisados) console.log('tests: recordatorios', JSON.stringify(r)); }).catch(e => console.error('tests: recordatorios', e?.message)));
    if (esHoraDeLimpiar(event)) ctx.waitUntil(limpiarTests(env).then(r => console.log('tests: limpieza', JSON.stringify(r))).catch(e => console.error('tests: limpieza', e?.message)));
    // Límites de peticiones y de visitas contadas (ventanas fijas): lo de hace más de 2 días ya no sirve
    if (esHoraDeLimpiar(event)) ctx.waitUntil(env.DB.prepare('DELETE FROM rate_limits WHERE ventana < ?').bind(Math.floor(Date.now() / 1000) - 2 * 86400).run().catch(e => console.error('rate_limits: limpieza', e?.message)));
    // Eventos de webhook de más de 90 días (traen datos personales en el payload)
    if (esHoraDeLimpiar(event)) ctx.waitUntil(purgarEventos(env, event?.scheduledTime ?? Date.now()).then(n => console.log('webhook_events: purgados', n)).catch(e => console.error('webhook_events: purga', e?.message)));
    if (esHoraDeLimpiar(event)) ctx.waitUntil(anonimizarCuponesViejos(env).then(r => console.log('cupones regalo: anonimizados', JSON.stringify(r))).catch(e => console.error('cupones regalo: anonimizar', e?.message)));
    ctx.waitUntil((async () => {
      try {
        if (!env.STRIPE_SECRET_KEY) return;
        const pendientes = await all(env, "SELECT id, stripe_account_id FROM creadores WHERE estado = 'aprobado' AND stripe_account_id IS NOT NULL AND stripe_listo = 0 LIMIT 25");
        for (const c of pendientes) await refrescarCreador(env, c).catch(e => console.error('creador', c.id, e.message));
        const programadas = await repartosPendientes(env);
        // Suscripciones de creadores: facturas cuya comisión de Stripe aún no se conocía
        const facturas = await facturasPorCalcular(env);
        console.log('transferencias', JSON.stringify({ programadas, facturas, ...(await procesarTransferencias(env)) }));
      } catch (e) { console.error('cron', e?.message); }
    })());
    // Avisos firmados a las apps de los creadores que no se pudieron entregar a la primera
    ctx.waitUntil(procesarAvisos(env).then(r => { if (r.enviados || r.fallidos) console.log('avisos creadores', JSON.stringify(r)); }).catch(e => console.error('avisos creadores', e?.message)));
  },
};

// El cron de cada hora (el otro, cada 15 min, solo manda recordatorios de compra)
export const CRON_HORA = '17 * * * *';
// La corrida diaria de limpieza: la de las 09 UTC del cron de cada hora
const HORA_LIMPIEZA_UTC = 9;
export function esHoraDeLimpiar(event) { return new Date(event?.scheduledTime ?? Date.now()).getUTCHours() === HORA_LIMPIEZA_UTC; }

async function atender(request, env, ctx, url) {
  try {
    if (url.pathname === '/api/tienda/salud') return json({ ok: true });
    if (/^\/vuelve(\/|$)/.test(url.pathname)) return await vuelvePublico(request, env, url);
    if (/^\/citas(\/|$)/.test(url.pathname)) return await citasPublico(request, env, url);
    if (/^\/equipo(\/|$)/.test(url.pathname)) return await rutasEquipo(request, env, url);
    const corta = ligaCorta(url);
    if (corta) return corta;
    // El portal de Socios Vorka ya no existe: todo vive en Puntos Vorka
    if (/^\/tienda\/socios(\/|$)/.test(url.pathname)) return new Response(null, { status: 301, headers: { location: '/tienda/puntos/' } });
    if (url.pathname === '/api/socios/codigo') return fail('Usa /api/puntos/liga', 410);
    if (/^\/(tienda\/(puntos|cuenta|catalogo)|api\/puntos)(\/|$)/.test(url.pathname)) { const r = await rutasPuntos(request, env, url); if (r) return r; }
    // Vorka Learn (/learn/…) y las URL viejas de las guías (/<simulador>/guias/… → 301 a /learn/…)
    // Herramientas gratis de Learn (/learn/herramientas/…): van antes que las guías
    // Club Negocio Lleno (src/club.js): va antes que las guías de Learn
    if (url.pathname === '/api/club/miembros' && request.method === 'GET') return apiMiembrosClub(env);
    if ((url.pathname === '/learn/club' || url.pathname === '/learn/club/') && (request.method === 'GET' || request.method === 'HEAD'))
      return url.pathname.endsWith('/') ? await paginaClub(env, request, url) : Response.redirect(`${url.origin}/learn/club/${url.search}`, 301);
    if (url.pathname.startsWith('/learn/club/')) { const r = await rutasClubApp(request, env, url); if (r) return r; }
    // Vorka Learn · Cursos en video (/learn/cursos/…, src/cursos/): va antes que las herramientas y las guías
    if (url.pathname.startsWith('/learn/cursos')) { const r = await rutasCursos(request, env, url); if (r) return r; }
    const her = rutasHerramientas(request, env, url);
    if (her) return await her;
    const lr = rutasLearnExtra(request, env, url) || rutasLearn(request, env, url);   // búsqueda, acerca, RSS y dibujos; luego guías
    if (lr) return lr;
    // ads.txt de la raíz: solo existe con AdSense encendido (ADSENSE_CLIENT); si no, 404
    if (url.pathname === '/ads.txt' && (request.method === 'GET' || request.method === 'HEAD')) return adsTxt(env);
    // Test vocacional y ¿Qué proyecto social hago? (src/tests/)
    const tst = await rutasTests(request, env, url);
    if (tst) return tst;
    const sim = await rutasSimulador(request, env, url);
    if (sim) return sim;
    const cr = await rutasCreadores(request, env, ctx, url);
    if (cr) return cr;
    // Toolkit Vorka (retirado sin llegar a venderse): sus direcciones viejas (ficha, fichas de los planes, Mi Toolkit y canje
    // de códigos) mandan a la tienda conservando la query (utm, ref…)
    if (/^\/tienda\/(toolkit(-pro)?(-mensual)?|mi-toolkit|canjear)(\/|$)/.test(url.pathname) && (request.method === 'GET' || request.method === 'HEAD'))
      return new Response(null, { status: 301, headers: { location: `/tienda/${url.search}`, 'cache-control': 'public, max-age=3600' } });
    if (url.pathname === '/api/tienda/productos' && request.method === 'GET')
      return json((await listarProductos(env)).map(({ id, slug, nombre, descripcion_corta, precio_centavos, moneda, imagen, categoria }) =>
        ({ id, slug, nombre, descripcion_corta, precio_centavos, moneda, imagen, categoria })));
    if (url.pathname === '/api/checkout' && request.method === 'POST') return await checkout(request, env, ctx);
    // Carrito (carrito.js): sus productos con el descuento automático, y su página
    if (url.pathname === '/api/carrito' && request.method === 'GET') return await apiCarrito(env, url, request);
    if (url.pathname === '/api/simulador/prueba' && request.method === 'POST') return await registrarPrueba(request, env, simuladores());
    if (url.pathname === '/api/simulador/paso' && request.method === 'POST') return await registrarPaso(request, env, simuladores(), dentroDelLimite);
    if (url.pathname === '/api/simulador/prueba/codigo' && request.method === 'POST') return await codigoPrueba(request, env, simuladores(), dentroDelLimite);
    // Reto Vorka (simulador/reto.js): retar a los amigos con el simulacro gratis, tabla y código de grupo
    if (url.pathname === '/api/reto' && request.method === 'POST') return await crearReto(request, env, simuladores(), dentroDelLimite);
    const rj = url.pathname.match(/^\/api\/reto\/([A-Z2-9]{8})\/jugar$/);
    if (rj && request.method === 'POST') return await jugarReto(request, env, rj[1], dentroDelLimite);
    const rm = url.pathname.match(/^\/api\/reto\/([A-Z2-9]{8})\/(mio|correo)$/);
    if (rm && rm[2] === 'mio' && request.method === 'GET') return await miReto(env, rm[1], url.searchParams.get('llave'));
    if (rm && rm[2] === 'correo' && request.method === 'POST') return await correoReto(request, env, rm[1], dentroDelLimite);
    if ((url.pathname === '/reto/' || url.pathname === '/reto') && (request.method === 'GET' || request.method === 'HEAD'))
      return url.pathname === '/reto' ? Response.redirect(`${url.origin}/reto/${url.search}`, 301) : await paginaRetoInicio(env, simuladores());
    const rp = url.pathname.match(/^\/reto\/([A-Za-z0-9]{8})(\/?)$/);
    if (rp && (request.method === 'GET' || request.method === 'HEAD')) {
      const id = rp[1].toUpperCase();
      if (!rp[2] || id !== rp[1]) return Response.redirect(`${url.origin}/reto/${id}/`, 301);
      return await paginaReto(env, id, simuladores());
    }
    // Liga Vorka (simulador/liga.js): ranking semanal y modo juego solo con el simulador comprado. La XP sale solo de rondas calificadas aquí.
    if (request.method === 'POST' && url.pathname.startsWith('/api/liga/')) {
      const a = url.pathname.slice('/api/liga/'.length);
      if (a === 'estado') return await estadoLiga(request, env, simuladores());
      if (a === 'lugar') return await lugarLiga(request, env, simuladores());
      if (a === 'ronda') return await rondaLiga(request, env, simuladores(), dentroDelLimite);
      if (a === 'responder') return await responderLiga(request, env, simuladores());
      if (a === 'nombre') return await nombreJugadorLiga(request, env, simuladores());
      if (a === 'salir') return await salirLiga(request, env, simuladores());
      if (a === 'terminar') return await terminarRonda(request, env, simuladores(), Date.now(), ctx);
      if (a === 'titulo') return await tituloLiga(request, env, simuladores());
      if (a === 'comunidad') return await comunidadLiga(request, env, simuladores());
      if (a === 'sala') return await salaLiga(request, env, simuladores());
      if (a === 'reaccion') return await reaccionLiga(request, env, simuladores(), dentroDelLimite, Date.now(), ctx);
      if (a === 'retar') return await retarLiga(request, env, simuladores(), dentroDelLimite);
      if (a === 'reto') return await retoLiga(request, env, simuladores(), dentroDelLimite);
    }
    if (url.pathname === '/tienda/carrito/' && (request.method === 'GET' || request.method === 'HEAD')) return await paginaCarrito(env);
    if (url.pathname === '/tienda/carrito') return Response.redirect(`${url.origin}/tienda/carrito/`, 301);
    // Píxel de Meta + API de conversiones (src/meta.js): apagados mientras falten META_PIXEL_ID y META_CAPI_TOKEN
    if (url.pathname === '/api/meta/config' && request.method === 'GET') return configMeta(env);
    if (url.pathname === '/api/mira-tu-negocio' && request.method === 'POST') return await prospectoMira(request, env);
    if (url.pathname === '/api/meta/evento' && request.method === 'POST') return await eventoNavegador(request, env, ctx);
    const ord = url.pathname.match(/^\/api\/ordenes\/([0-9a-f-]{36})$/);
    if (ord && request.method === 'GET') return await apiOrden(env, ord[1]);
    if (url.pathname === '/tienda/gracias' || url.pathname === '/tienda/gracias/') return await paginaGracias(env, url);
    // El comprador administra sus suscripciones (tarjeta, recibos, cancelar) con un enlace a su correo
    if (/^\/tienda\/suscripcion(\/|$)/.test(url.pathname)) { const r = await rutasPortalComprador(request, env, ctx, url); if (r) return r; }
    const reg = url.pathname.match(/^\/tienda\/regalo\/([^/]{1,100})\/?$/);
    if (reg && (request.method === 'GET' || request.method === 'HEAD')) return await paginaRegalo(env, reg[1]);
    if (url.pathname === '/api/regalo/canjear' && request.method === 'POST') return await canjearRegalo(request, env);
    // Liga pública para pedir tu reseña al momento (escribe su correo de compra y le llega su liga)
    if ((url.pathname === '/tienda/resena' || url.pathname === '/tienda/resena/') && ['GET', 'HEAD', 'POST'].includes(request.method))
      return url.pathname === '/tienda/resena' ? Response.redirect(`${url.origin}/tienda/resena/`, 301) : await pedirResenaPublica(request, env);
    // Reseña de un comprador (liga única del correo): ver / mandar el formulario y darse de baja de estos correos
    const rsn = url.pathname.match(/^\/tienda\/resena\/([^/]{1,100})(\/baja)?\/?$/);
    if (rsn && ['GET', 'HEAD', 'POST'].includes(request.method))
      return await (rsn[2] ? bajaResenas(request, env, rsn[1]) : request.method === 'POST' ? paginaResenaPost(request, env, rsn[1]) : paginaResenaGet(env, rsn[1], url));
    // Simuladores: baja de los correos del diagnóstico y «¿cuánto sacaste?» (src/simulador/seguimiento.js)
    if (url.pathname === '/tienda/simulador-avisos' && ['GET', 'HEAD', 'POST'].includes(request.method)) return await bajaAvisos(request, env, url);
    if (url.pathname === '/tienda/simulador-baja' && ['GET', 'HEAD', 'POST'].includes(request.method)) return await bajaSeguimiento(request, env, url);
    const pjt = url.pathname.match(/^\/tienda\/puntaje\/([^/]{1,100})\/?$/);
    if (pjt && ['GET', 'HEAD', 'POST'].includes(request.method)) return await paginaPuntajeRuta(request, env, pjt[1], url, simuladores());
    const ret = url.pathname.match(/^\/tienda\/retomar\/([0-9a-f-]{36})\/?$/);
    if (ret && request.method === 'GET') return await retomarPago(env, ret[1], url);
    if (url.pathname === '/descargas/reenviar' || url.pathname === '/descargas/reenviar/') {
      if (request.method === 'POST') return await postReenviar(request, env, ctx);
      if (request.method === 'GET') return paginaReenviar(url);
    }
    const desc = url.pathname.match(/^\/descargas\/([^/]{1,100})\/?(?:(\d{1,3})\/?)?$/);
    if (desc && desc[1] !== 'reenviar' && ['GET', 'HEAD'].includes(request.method))
      return await (desc[2] === undefined ? paginaDescargas(env, desc[1]) : bajarArchivo(env, desc[1], desc[2], request.method));
    if (request.method === 'GET' || request.method === 'HEAD') {
      if (url.pathname === '/tienda' || url.pathname === '/tienda/') return await paginaCatalogo(env, request, url);
      if (url.pathname === '/tienda/sitemap.xml') return await sitemapTienda(env);
      // Brindi eventos ya no tiene página propia: se vende en /tienda/brindi/ (con ?plan= va directo a la compra)
      if (url.pathname === '/tienda/cupo' || url.pathname === '/tienda/cupo/') return new Response(null, { status: 301, headers: { location: `/tienda/brindi/${url.search}${url.searchParams.get('plan') ? '#comprar' : '#eventos-abiertos'}`, 'cache-control': 'public, max-age=3600' } });
      if (url.pathname === '/tienda/cuentas' || url.pathname === '/tienda/cuentas/') return url.pathname.endsWith('/') ? await paginaCuentas(env, request, url) : Response.redirect(`${url.origin}/tienda/cuentas/${url.search}`, 301);
      if (url.pathname === '/tienda/mira-tu-negocio' || url.pathname === '/tienda/mira-tu-negocio/') return url.pathname.endsWith('/') ? await paginaMiraTuNegocio(env, request, url) : Response.redirect(`${url.origin}/tienda/mira-tu-negocio/${url.search}`, 301);
      if (url.pathname === '/tienda/negocio-completo' || url.pathname === '/tienda/negocio-completo/') return url.pathname.endsWith('/') ? await paginaNegocioCompleto(env, request, url) : Response.redirect(`${url.origin}/tienda/negocio-completo/${url.search}`, 301);
      if (url.pathname === '/tienda/app-a-la-medida' || url.pathname === '/tienda/app-a-la-medida/') return url.pathname.endsWith('/') ? await paginaAppMedida(env, request, url) : Response.redirect(`${url.origin}/tienda/app-a-la-medida/${url.search}`, 301);
      if (url.pathname === '/tienda/diseno-para-pymes' || url.pathname === '/tienda/diseno-para-pymes/') return url.pathname.endsWith('/') ? await paginaDisenoPymes(env, request, url) : Response.redirect(`${url.origin}/tienda/diseno-para-pymes/${url.search}`, 301);
      if (url.pathname === '/tienda/pagina-web' || url.pathname === '/tienda/pagina-web/') return url.pathname.endsWith('/') ? await paginaPaginaWeb(env, request, url) : Response.redirect(`${url.origin}/tienda/pagina-web/${url.search}`, 301);
      if (url.pathname === '/tienda/portales' || url.pathname === '/tienda/portales/') return url.pathname.endsWith('/') ? await paginaPortales(env, request, url) : Response.redirect(`${url.origin}/tienda/portales/${url.search}`, 301);
      if (url.pathname === '/tienda/mostrador' || url.pathname === '/tienda/mostrador/') return url.pathname.endsWith('/') ? await paginaMostrador(env, request, url) : Response.redirect(`${url.origin}/tienda/mostrador/${url.search}`, 301);
      if (url.pathname === '/tienda/academias' || url.pathname === '/tienda/academias/') return url.pathname.endsWith('/') ? await paginaAcademias(env, request, url) : Response.redirect(`${url.origin}/tienda/academias/${url.search}`, 301);
      if (url.pathname === '/tienda/vende' || url.pathname === '/tienda/vende/') return url.pathname.endsWith('/') ? await paginaVende(env, request, url) : Response.redirect(`${url.origin}/tienda/vende/${url.search}`, 301);
      if (url.pathname === '/tienda/clara' || url.pathname === '/tienda/clara/') return url.pathname.endsWith('/') ? await paginaClara(env, request, url) : Response.redirect(`${url.origin}/tienda/clara/${url.search}`, 301);
      // Ruta de Impacto: su ficha propia (el producto es de pago único, pero la página no es la genérica)
      if (url.pathname === '/tienda/ruta-de-impacto' || url.pathname === '/tienda/ruta-de-impacto/') return url.pathname.endsWith('/') ? await paginaRuta(env, request, url) : Response.redirect(`${url.origin}/tienda/ruta-de-impacto/${url.search}`, 301);
      // Evaluación de liderazgo Vorka: su ficha propia (la app vive en liderazgo.vorka.mx)
      if (url.pathname === '/tienda/evaluacion-liderazgo' || url.pathname === '/tienda/evaluacion-liderazgo/') return url.pathname.endsWith('/') ? await paginaLiderazgo(env, request, url) : Response.redirect(`${url.origin}/tienda/evaluacion-liderazgo/${url.search}`, 301);
      // Demos en vivo de cada producto (src/demos): /tienda/demo/<clave>/ · en pantalla completa o dentro del celular de su página
      { const m = url.pathname.match(/^\/tienda\/demo\/([a-z0-9-]+)\/?$/); const d = m && demoDe(m[1]);
        if (d && !d.url) return url.pathname.endsWith('/') ? paginaDemo(m[1], d, url) : Response.redirect(`${url.origin}${url.pathname}/${url.search}`, 301);
        if (d?.url) return Response.redirect(d.url.startsWith('http') ? d.url : `${url.origin}${d.url}`, 302); }
      // Simuladores de examen: una sola página en la tienda con los 5 simuladores y los paquetes. La ficha suelta de un
      // paquete (/tienda/simuladores-unam-ipn/) lleva ahí, con ese paquete elegido.
      if (url.pathname === '/tienda/simuladores' || url.pathname === '/tienda/simuladores/') return url.pathname.endsWith('/') ? await paginaSimuladores(env, request, url) : Response.redirect(`${url.origin}/tienda/simuladores/${url.search}`, 301);
      { const m = url.pathname.match(/^\/tienda\/(simuladores-[a-z-]+)\/?$/);
        if (m && PAQUETES_SIMULADORES.includes(m[1])) { const q = new URLSearchParams(url.search); q.set('paquete', m[1]); return Response.redirect(`${url.origin}/tienda/simuladores/?${q}#comprar`, 301); } }
      if (url.pathname === '/tienda/brillo' || url.pathname === '/tienda/brillo/') return url.pathname.endsWith('/') ? await paginaBrillo(env, request, url) : Response.redirect(`${url.origin}/tienda/brillo/${url.search}`, 301);
      if (url.pathname === '/tienda/agenda' || url.pathname === '/tienda/agenda/') return url.pathname.endsWith('/') ? await paginaAgenda(env, request, url) : Response.redirect(`${url.origin}/tienda/agenda/${url.search}`, 301);
      if (url.pathname === '/tienda/vuelve/empezar' || url.pathname === '/tienda/vuelve/empezar/') return url.pathname.endsWith('/') ? await paginaVuelveEmpezar(env, request, url) : Response.redirect(`${url.origin}/tienda/vuelve/empezar/${url.search}`, 301);
      if (url.pathname === '/tienda/vuelve' || url.pathname === '/tienda/vuelve/') return url.pathname.endsWith('/') ? await paginaVuelve(env, request, url) : Response.redirect(`${url.origin}/tienda/vuelve/${url.search}`, 301);
      if (url.pathname === '/tienda/brindi' || url.pathname === '/tienda/brindi/') return url.pathname.endsWith('/') ? await paginaBrindi(env, request, url) : Response.redirect(`${url.origin}/tienda/brindi/${url.search}`, 301);
      const brv = url.pathname.match(/^\/tienda\/brindi\/([a-z-]{3,20})(\/?)$/);
      if (brv && Object.hasOwn(VARIANTES, brv[1]) && brv[1]) return brv[2] ? await paginaBrindi(env, request, url, brv[1]) : Response.redirect(`${url.origin}/tienda/brindi/${brv[1]}/${url.search}`, 301);
      if (url.pathname === '/tienda/estilos.css') return new Response(ESTILOS, { headers: { 'content-type': 'text/css; charset=utf-8', 'cache-control': 'public, max-age=31536000, immutable' } });
      // Portadas (públicas). Solo el prefijo portadas/: los archivos de venta nunca salen por aquí.
      const img = url.pathname.match(/^\/tienda\/img\/(portadas\/[a-z0-9-]+\.(?:jpg|png|webp))$/);
      if (img) {
        const o = await env.PRODUCTOS.get(img[1]);
        if (!o) return fail('No encontrado', 404);
        return new Response(o.body, { headers: { 'content-type': o.httpMetadata?.contentType || 'image/jpeg', 'cache-control': 'public, max-age=31536000, immutable', 'x-content-type-options': 'nosniff' } });
      }
      const prod = url.pathname.match(/^\/tienda\/([a-z0-9-]{1,80})\/?$/);
      if (prod) return await paginaProducto(env, request, url, prod[1]);
    }
    const wh = url.pathname.match(/^\/api\/webhooks\/([a-z]+)$/);
    if (wh && request.method === 'POST') return await webhook(request, env, wh[1]);
    // Solo en desarrollo (.dev.vars): CSS, imágenes y demás páginas del sitio salen del servidor estático local
    if (env.ESTATICO_DEV) return fetch(env.ESTATICO_DEV + url.pathname + url.search);
    return fail('No encontrado', 404);
  } catch (err) {
    console.error('tienda', url.pathname, err?.message);
    return fail('Error interno', 500);
  }
}

// En iPhone, Safari hace zoom al tocar un campo con letra menor a 16 px y la pantalla queda desacomodada (14-dic-2026).
// Con maximum-scale=1 solo en iOS se quita ese zoom automático; iOS sigue dejando hacer zoom con los dedos.
function sinZoomIOS(req, res) {
  if (typeof HTMLRewriter === 'undefined' || !/iPhone|iPad|iPod/.test(req.headers.get('user-agent') || '') || !(res.headers.get('content-type') || '').includes('text/html')) return res;
  return new HTMLRewriter().on('meta[name="viewport"]', { element(e) { const c = e.getAttribute('content') || ''; if (!/maximum-scale/.test(c)) e.setAttribute('content', c + ', maximum-scale=1'); } }).transform(res);
}
export default { ...appWorker, fetch: async (request, env, ctx) => sinZoomIOS(request, await appWorker.fetch(request, env, ctx)) };
