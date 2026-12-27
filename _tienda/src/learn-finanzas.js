// Vorka Learn › Finanzas personales (vorka.mx/learn/finanzas/…): guías de dinero para el día a día, con la misma plantilla
// editorial que las guías de exámenes (paginaArticulo en src/learn.js). Las rutas, la portada y el sitemap las conecta
// src/simulador/guias.js (rutasLearn, paginaLearnPortada, urlsGuias).
// Reglas (tema de dinero, política de la organización: sin inventar datos):
//  - Todo dato concreto (definiciones, reglas, plazos, derechos) sale de la fuente oficial que el artículo cita en «Fuentes»
//    (Banxico, CONDUSEF, INEGI, leyes en diputados.gob.mx, DOF), revisadas el 31 de octubre de 2026 (la guía de ahorro,
//    el 6 de noviembre de 2026, con su propio actualizado / actualizadoTxt). Lo que es consejo nuestro se
//    presenta como tal.
//  - Sin tasas «actuales» ni nombres de bancos, tarjetas o productos de terceros. Los números son ejemplos propios, marcados,
//    con cifras inventadas y la operación a la vista (la aritmética la revisa test/learn-finanzas.test.js).
//  - Un solo llamado final por artículo. Clara (/tienda/clara/) en la guía de ahorro, descrita con lo que hace su ficha
//    (src/clara.js) y lo que no (no es banco, no mueve dinero, no se conecta a cuentas). Cuentas (/tienda/cuentas/) solo donde encaja de verdad: lleva el registro de lo que
//    PRESTAS a familiares y amigos; no presta, no mueve dinero, no negocia deudas y no organiza tandas (ver src/cuentas.js).
//  - Aviso al final de cada artículo: información general con fines educativos; no es asesoría financiera personalizada.
import { esc } from './paginas.js';
import { FLECHA } from './marco.generado.js';
import { llamadoProducto, llamadoGuia } from './learn/cta.js';
import { paginaArticulo, SITIO, RUTA_LEARN, p, ul, ol, tabla, nota, caja, a, conMarca, textoPlano } from './learn.js';
import { ext } from './learn/piezas.js';

export const ACTUALIZADO_FIN = '2026-10-31';
const ACTUALIZADO_TXT = 'octubre de 2026';
export const OG_FINANZAS = `${SITIO}/img/ciudades/cdmx-reforma-1600.webp`;
export const AVISO_FINANZAS = 'Información general con fines educativos; no es asesoría financiera personalizada.';

export const FINANZAS = {
  clave: 'finanzas', nombre: 'Finanzas personales', corto: 'Finanzas',
  indice: {
    titulo: 'Finanzas personales: guías claras con fuentes',
    descripcion: 'Guías de finanzas personales: cómo funciona tu tarjeta de crédito, cómo prestar sin pleitos, cómo organizar una tanda y cómo salir de deudas.',
    h1: 'Guías de finanzas personales',
    lead: 'Tarjetas, préstamos entre conocidos, tandas y deudas, explicados sin tecnicismos y con lo que publican Banxico, CONDUSEF y las leyes que aplican.',
  },
};
export const RUTA_FINANZAS = '/learn/finanzas/';

// ---------- fuentes (todas revisadas el 31 de octubre de 2026) ----------
const F = {
  banxicoTerminos: { nombre: 'Banco de México, Comparador Crediticio: términos financieros de las tarjetas de crédito', url: 'https://comparador.banxico.org.mx/ComparadorCrediticio/terminos-tarjeta-de-credito.jsp' },
  banxicoReglas: { nombre: 'Banco de México: Circular 34/2010, Reglas de tarjetas de crédito (texto compilado; regla 4.1, pago mínimo, y 3.4, cargos no reconocidos)', url: 'https://www.banxico.org.mx/marco-normativo/normativa-emitida-por-el-banco-de-mexico/circular-34-2010/%7B0C55B906-6DB4-6B88-FED0-67987E9FB3CC%7D.pdf' },
  ltosf: { nombre: 'Ley para la Transparencia y Ordenamiento de los Servicios Financieros (artículo 3, definición de CAT)', url: 'https://www.diputados.gob.mx/LeyesBiblio/pdf/LTOSF.pdf' },
  condusefEdoCta: { nombre: 'CONDUSEF, revista Proteja su Dinero: El nuevo estado de cuenta universal de tarjeta de crédito (abril de 2024)', url: 'https://revista.condusef.gob.mx/credito/2024/04/el-nuevo-estado-de-cuenta-universal-de-tarjeta-de-credito/' },
  condusefNo: { nombre: 'CONDUSEF, revista Proteja su Dinero: Cómo decir «no» cuando te piden prestado, sin romper la relación (febrero de 2026)', url: 'https://revista.condusef.gob.mx/usuario-inteligente/economia-joven/2026/02/limitesfinancieros/' },
  condusefRedFlags: { nombre: 'CONDUSEF, revista Proteja su Dinero: Red flags (alertas financieras) (febrero de 2026)', url: 'https://revista.condusef.gob.mx/destacados/2026/02/red-flags-alertas-financieras' },
  condusefAmistad: { nombre: 'CONDUSEF, revista Proteja su Dinero: Amor, amistad y dinero (febrero de 2026)', url: 'https://revista.condusef.gob.mx/usuario-inteligente/tu-bolsillo/2026/02/amor-amistad-y-dinero/' },
  ccf: { nombre: 'Código Civil Federal (artículos 2384, el mutuo, y 2395, el interés)', url: 'https://www.diputados.gob.mx/LeyesBiblio/pdf/CCF.pdf' },
  lgtoc: { nombre: 'Ley General de Títulos y Operaciones de Crédito (artículo 170, requisitos del pagaré)', url: 'https://www.diputados.gob.mx/LeyesBiblio/pdf/LGTOC.pdf' },
  condusefTanda: { nombre: 'CONDUSEF, revista Proteja su Dinero, núm. 290: ¿Y mi tanda? ¡Evita que te den baje! (2024)', url: 'https://revista.condusef.gob.mx/wp-content/uploads/2024/05/tanda_290.pdf' },
  condusefAhorro: { nombre: 'CONDUSEF, revista Proteja su Dinero: Ahorro (octubre de 2025)', url: 'https://revista.condusef.gob.mx/ahorro-general/2025/10/ahorro-2/' },
  condusefUrge: { nombre: 'CONDUSEF, revista Proteja su Dinero: Te urge liquidar tus deudas (enero de 2023)', url: 'https://revista.condusef.gob.mx/usuario-inteligente/buro-de-entidades-financieras/2023/01/te-urge-liquidar-tus-deudas/' },
  condusefLiberate: { nombre: 'CONDUSEF, revista Proteja su Dinero: Libérate del peso financiero (marzo de 2025)', url: 'https://revista.condusef.gob.mx/usuario-inteligente/primer-plano/2025/03/pp-marzo/' },
  condusefSalirGob: { nombre: 'CONDUSEF: ¿Cómo salir de deudas? (enero de 2017)', url: 'https://www.gob.mx/condusef/articulos/como-salir-de-deudas?idiom=es' },
  condusefSalir: { nombre: 'CONDUSEF, revista Proteja su Dinero: Cómo salir de deudas sin morir en el intento (octubre de 2016)', url: 'https://revista.condusef.gob.mx/credito/deudas/2016/10/como-salir-de-deudas-sin-morir-en-el-intento/' },
  condusefQuitas: { nombre: 'CONDUSEF, revista Proteja su Dinero: Opciones para liquidar tu deuda: consolidaciones, reestructuraciones y quitas (2017)', url: 'https://revista.condusef.gob.mx/wp-content/uploads/2017/05/PDF-s_2017_207_deuda.pdf' },
  condusefBuro: { nombre: 'CONDUSEF: Alerta por páginas que ofrecen borrarte del Buró de Crédito (julio de 2017)', url: 'https://www.gob.mx/condusef/prensa/alerta-condusef-por-paginas-que-ofrecen-borrarte-del-buro-de-credito' },
  lrsic: { nombre: 'Ley para Regular las Sociedades de Información Crediticia (artículos 23, 41 y 42)', url: 'https://www.diputados.gob.mx/LeyesBiblio/pdf/LRSIC.pdf' },
  condusefEmergencia: { nombre: 'CONDUSEF, revista Proteja su Dinero: Fondo de emergencia (septiembre de 2024)', url: 'https://revista.condusef.gob.mx/ahorro-general/2024/09/fondo-de-emergencia/' },
  enif: { nombre: 'INEGI: Comunicado de prensa 49/25, Encuesta Nacional de Inclusión Financiera (ENIF) 2024 (13 de marzo de 2025)', url: 'https://www.inegi.org.mx/contenidos/saladeprensa/boletines/2025/enif/ENIF2024_CP.pdf' },
  banxicoGat: { nombre: 'Banco de México: Ganancia Anual Total (GAT), nominal y real', url: 'https://www.banxico.org.mx/waGAT/' },
  lpab: { nombre: 'Ley de Protección al Ahorro Bancario (artículo 11, obligaciones garantizadas; última reforma DOF 11-05-2022)', url: 'https://www.diputados.gob.mx/LeyesBiblio/pdf/LPAB.pdf' },
  inpc: { nombre: 'INEGI: Comunicado de prensa 619/26, Índice Nacional de Precios al Consumidor, septiembre de 2026 (8 de octubre de 2026)', url: 'https://www.inegi.org.mx/contenidos/saladeprensa/boletines/2026/inpc/inpc_2q2026_10.pdf' },
  lft: { nombre: 'Ley Federal del Trabajo, texto vigente (última reforma DOF 14-05-2026; artículos 87, 291-F, 334 Bis, 516 y 1002)', url: 'https://www.diputados.gob.mx/LeyesBiblio/pdf/LFT.pdf' },
  lisr: { nombre: 'Ley del Impuesto sobre la Renta (artículo 93, fracción XIV, gratificaciones anuales; última reforma DOF 01-04-2024)', url: 'https://www.diputados.gob.mx/LeyesBiblio/pdf/LISR.pdf' },
  cpeum: { nombre: 'Constitución Política de los Estados Unidos Mexicanos (decreto de desindexación del salario mínimo, DOF 27-01-2016, artículo transitorio tercero)', url: 'https://www.diputados.gob.mx/LeyesBiblio/pdf/CPEUM.pdf' },
  uma: { nombre: 'INEGI: Comunicado de prensa 1/26, Unidad de Medida y Actualización 2026 (8 de enero de 2026)', url: 'https://www.inegi.org.mx/contenidos/saladeprensa/boletines/2026/uma/uma2026.pdf' },
  conasami: { nombre: 'CONASAMI: Tabla de salarios mínimos generales y profesionales 2026 (vigentes desde el 1 de enero de 2026)', url: 'https://www.gob.mx/cms/uploads/attachment/file/1041076/Tabla_de_Salarios_M_nimos_2026.pdf' },
  profedet: { nombre: 'PROFEDET: ¿Aún no recibes tu aguinaldo? Acércate a la PROFEDET (22 de enero de 2024)', url: 'https://www.gob.mx/profedet/articulos/aun-no-recibes-tu-aguinaldo-acercate-a-la-profedet?idiom=es' },
  gacetaAguinaldo: { nombre: 'Gaceta Parlamentaria de la Cámara de Diputados: iniciativa para reformar el artículo 87 de la Ley Federal del Trabajo (25 de marzo de 2026)', url: 'https://gaceta.diputados.gob.mx/PDF/66/2026/mar/20260325-II-6-1.pdf' },
  dofCobranza: { nombre: 'Diario Oficial de la Federación: Disposiciones de carácter general aplicables a las entidades financieras en materia de despachos de cobranza (CONDUSEF, 2014)', url: 'https://dof.gob.mx/nota_detalle_popup.php?codigo=5362845' },
  // Buen Fin 2026 (revisadas el 8 de noviembre de 2026)
  profecoAcciones: { nombre: 'PROFECO: Profeco presenta acciones para proteger y defender a las personas consumidoras en El Buen Fin 2026 (29 de octubre de 2026)', url: 'https://www.gob.mx/profeco/prensa/profeco-presenta-acciones-para-proteger-y-defender-a-las-personas-consumidoras-en-el-buen-fin-2026?idiom=es' },
  profecoPresupuesto: { nombre: 'PROFECO: El presupuesto, una medida contra las compras impulsivas en El Buen Fin (22 de octubre de 2026)', url: 'https://www.gob.mx/profeco/prensa/el-presupuesto-una-medida-contra-las-compras-impulsivas-en-el-buen-fin-profeco?idiom=es' },
  profecoComparar: { nombre: 'PROFECO: ¿Ofertas simuladas? Previo a El Buen Fin, Profeco llama a comparar precios (15 de octubre de 2026)', url: 'https://www.gob.mx/profeco/prensa/ofertas-simuladas-previo-a-el-buen-fin-profeco-llama-a-comparar-precios?idiom=es' },
  profecoMicrositio: { nombre: 'PROFECO: Profeco presenta micrositio de apoyo para las personas ante el próximo Buen Fin (26 de octubre de 2026)', url: 'https://www.gob.mx/profeco/prensa/profeco-presenta-micrositio-de-apoyo-para-las-personas-ante-el-proximo-buen-fin?idiom=es' },
  profecoLinea: { nombre: 'PROFECO: Profeco orienta a las y los internautas que recurrirán al comercio electrónico en El Buen Fin 2026 (7 de noviembre de 2026)', url: 'https://www.gob.mx/profeco/prensa/profeco-orienta-a-las-y-los-internautas-que-recurriran-al-comercio-electronico-en-el-buen-fin-2026?idiom=es' },
  profecoBuro: { nombre: 'PROFECO: Profeco sugiere consultar el Buró Comercial antes de realizar una compra en El Buen Fin (5 de noviembre de 2026)', url: 'https://www.gob.mx/profeco/prensa/profeco-sugiere-consultar-el-buro-comercial-antes-de-realizar-una-compra-en-el-buen-fin?idiom=es' },
  profecoGarantia: { nombre: 'PROFECO: La garantía es un derecho, la Profeco explica cómo hacerla válida (8 de noviembre de 2026)', url: 'https://www.gob.mx/profeco/prensa/la-garantia-es-un-derecho-la-profeco-explica-como-hacerla-valida?idiom=es' },
  lfpc: { nombre: 'Ley Federal de Protección al Consumidor, texto vigente (última reforma DOF 12-12-2025; artículos 7, 7 Bis, 42, 43, 76 Bis, 77, 78, 92, 92 Ter y 93)', url: 'https://www.diputados.gob.mx/LeyesBiblio/pdf/LFPC.pdf' },
  condusefMsi: { nombre: 'CONDUSEF, revista Proteja su Dinero: Sácale provecho a los meses sin intereses (julio de 2012)', url: 'https://revista.condusef.gob.mx/credito/tarjeta/2012/07/sacale-provecho-a-los-meses-sin-intereses/' },
  condusefHiper: { nombre: 'CONDUSEF, revista Proteja su Dinero: ¿Consumes sin pensarlo? (diciembre de 2025)', url: 'https://revista.condusef.gob.mx/presupuesto/2025/12/consumes-sin-pensarlo/' },
  // Presupuesto personal (revisadas el 5 de diciembre de 2026)
  condusefGuiaPresupuesto: { nombre: 'CONDUSEF, Conduguía: Cómo hacer un presupuesto (gob.mx)', url: 'https://www.gob.mx/cms/uploads/attachment/file/475636/como_hacer_un_presupuesto.pdf' },
  condusefRumbo: { nombre: 'CONDUSEF, revista Proteja su Dinero: Bolsillo con rumbo, cómo administrar tu dinero a distancia (agosto de 2026)', url: 'https://revista.condusef.gob.mx/presupuesto/2026/08/bolsillo-con-rumbo/' },
  condusefApriete: { nombre: 'CONDUSEF, revista Proteja su Dinero: Antes de que la deuda apriete (noviembre de 2026)', url: 'https://revista.condusef.gob.mx/presupuesto/2026/11/antes-de-que-la-deuda-apriete/' },
  condusefOrganiza: { nombre: 'CONDUSEF, revista Proteja su Dinero: Organiza y ahorra (marzo de 2026)', url: 'https://revista.condusef.gob.mx/presupuesto/presupuestos/2026/03/organiza-y-ahorra/' },
  // Fraude por WhatsApp (revisadas el 8 de diciembre de 2026). Además de CONDUSEF, se citan las páginas de ayuda de la
  // propia plataforma (WhatsApp y Meta), que son la fuente reconocida para recuperar una cuenta, y el DOF (089).
  condusefAlerta138: { nombre: 'CONDUSEF: Alerta, actualización sobre el modus operandi de los suplantadores de instituciones financieras (noviembre de 2026)', url: 'https://www.condusef.gob.mx/documentos/prensa/ALERTA%20Modus%20operandi%20138.pdf' },
  condusefCom90: { nombre: 'CONDUSEF: Comunicado 090, CONDUSEF y SEPROBAN unen esfuerzos para fortalecer el combate al fraude financiero (18 de junio de 2026)', url: 'https://www.condusef.gob.mx/documentos/prensa/Comunicado%2090.pdf' },
  condusefPortal: { nombre: 'CONDUSEF: Portal de Fraudes Financieros (gob.mx)', url: 'https://www.gob.mx/condusef/acciones-y-programas/portal-de-fraudes-financieros' },
  waSospechosos: { nombre: 'Servicio de ayuda de WhatsApp: Información acerca de mensajes sospechosos y fraudes', url: 'https://faq.whatsapp.com/2286952358121083/?locale=es_LA' },
  waRecuperar: { nombre: 'Servicio de ayuda de WhatsApp: Cómo recuperar una cuenta comprometida', url: 'https://faq.whatsapp.com/1131652977717250/?locale=es_LA' },
  waDosPasos: { nombre: 'Servicio de ayuda de WhatsApp: Cómo administrar los ajustes de la verificación en dos pasos', url: 'https://faq.whatsapp.com/1920866721452534/?locale=es_LA' },
  metaEstafas: { nombre: 'Meta: Nuevas herramientas de WhatsApp y consejos para evitar estafas por mensajes (5 de agosto de 2025)', url: 'https://about.fb.com/ltam/news/2025/08/nuevas-herramientas-de-whatsapp-y-consejos-para-evitar-estafas-por-mensajes/' },
  dofExtorsion: { nombre: 'Diario Oficial de la Federación: Acuerdo por el que se establecen la organización, integración y el funcionamiento del Centro de Atención a Denuncias por el Delito de Extorsión (2026; número 089)', url: 'https://sidof.segob.gob.mx/notas/docFuente/5802180' },
  sspcCiberguia: { nombre: 'Secretaría de Seguridad y Protección Ciudadana: Ciberguía 2.0 (reportes al 088)', url: 'https://www.gob.mx/cms/uploads/attachment/file/805352/ciberguia-2-12-22_.pdf' },
  // Buró de crédito (revisadas el 12 de diciembre de 2026): la ley (texto vigente, última reforma DOF 24-01-2024), el texto
  // compilado de la Circular 27/2008 de Banxico (reglas cuarta, quinta, décima y decimosegunda) y CONDUSEF.
  lrsicBuro: { nombre: 'Ley para Regular las Sociedades de Información Crediticia (artículos 23, 24, 39 a 45 y 48; última reforma DOF 24-01-2024)', url: 'https://www.diputados.gob.mx/LeyesBiblio/pdf/LRSIC.pdf' },
  banxico27: { nombre: 'Banco de México: Circular 27/2008, texto compilado (reglas cuarta y quinta, Reporte de Crédito Especial; décima, reclamaciones; decimosegunda, eliminación de créditos menores a mil UDIS)', url: 'https://www.banxico.org.mx/marco-normativo/normativa-emitida-por-el-banco-de-mexico/circular-27-2008/%7BBC4333FE-070F-E727-199E-CA6BCF2CBA66%7D.pdf' },
  condusefTemida: { nombre: 'CONDUSEF, revista Proteja su Dinero: El Buró, la lista más temida (enero de 2023)', url: 'https://revista.condusef.gob.mx/usuario-inteligente/en-voz-de/2023/01/el-buro-la-lista-mas-temida/' },
  // Recibo de nómina y descuentos de ISR e IMSS (revisadas el 15 de diciembre de 2026): tarifa mensual del artículo 96
  // (Anexo 8 de la RMF 2026, DOF 28-12-2025), decreto del subsidio para el empleo 2026 (DOF 31-12-2025), LISR, LSS, LFT,
  // UMA 2026 (INEGI, ya en F.uma) y salario mínimo 2027 (CONASAMI, 7 de diciembre de 2026).
  satAnexo8: { nombre: 'SAT: Anexo 8 de la Resolución Miscelánea Fiscal para 2026, tarifas del ISR (DOF 28-12-2025; tarifa mensual del artículo 96, apartado V)', url: 'https://www.sat.gob.mx/minisitio/NormatividadRMFyRGCE/documentos2026/rmf/anexos/Anexo-8-RMF-2026_DOF-28122025.pdf' },
  dofSubsidio2026: { nombre: 'Diario Oficial de la Federación: Decreto por el que se modifica el diverso que otorga el subsidio para el empleo (31-12-2025; 15.02 % de la UMA mensual, tope de 11,492.66 pesos)', url: 'https://sidof.segob.gob.mx/notas/docFuente/5777649' },
  lisrNomina: { nombre: 'Ley del Impuesto sobre la Renta (artículos 93, fracción XIV; 96, retención y salario mínimo; 97, cálculo anual; 150, declaración anual; 99, fracción III, comprobante de nómina; última reforma DOF 13-11-2026)', url: 'https://www.diputados.gob.mx/LeyesBiblio/pdf/LISR.pdf' },
  lssCuotas: { nombre: 'Ley del Seguro Social (artículos 25, 27, 36, 38, 106, 107, 147 y 168; última reforma DOF 15-01-2026)', url: 'https://www.diputados.gob.mx/LeyesBiblio/pdf/LSS.pdf' },
  lftDescuentos: { nombre: 'Ley Federal del Trabajo (artículos 76, 80, 87 y 110, descuentos permitidos; última reforma DOF 14-05-2026)', url: 'https://www.diputados.gob.mx/LeyesBiblio/pdf/LFT.pdf' },
  conasami2027: { nombre: 'CONASAMI: Salario mínimo aumenta 10.5 % en 2027 y alcanza 10,588 pesos mensuales (7 de diciembre de 2026)', url: 'https://www.gob.mx/conasami/prensa/salario-minimo-aumenta-10-5-en-2027-y-alcanza-10-588-pesos-mensuales-avanza-la-recuperacion-del-poder-adquisitivo-442558' },
  // Fondo de emergencia (revisadas el 18 de diciembre de 2026): CONDUSEF (ya en F.condusefEmergencia), LPAB art. 11 (ya en
  // F.lpab), Ley de Ahorro y Crédito Popular art. 105 (Sofipos), valor de la UDI publicado en el DOF y la guía oficial de cetesdirecto.
  lacp: { nombre: 'Ley de Ahorro y Crédito Popular (artículo 105, Fondo de Protección de las Sociedades Financieras Populares; última reforma DOF 14-11-2025)', url: 'https://www.diputados.gob.mx/LeyesBiblio/pdf/LACP.pdf' },
  dofUdi: { nombre: 'Diario Oficial de la Federación: indicadores, valor de la UDI al 18 de diciembre de 2026 (8.985071 pesos)', url: 'https://dof.gob.mx/indicadores.php' },
  cetesAprende: { nombre: 'Gobierno de México (SHCP y Nacional Financiera): Aprende a invertir en cetesdirecto', url: 'https://www.gob.mx/cms/uploads/attachment/file/755268/Aprende_a_Invertir_cetesdirecto.pdf' },
  // Cetes Directo (revisadas el 22 de diciembre de 2026): FAQ oficial de cetesdirecto (Nafin), LIF 2027, LISR y Banxico
  cetesFaq: { nombre: 'cetesdirecto (Nacional Financiera): Preguntas frecuentes (requisitos, Contrato Exprés, horarios, retiros, reinversión y beneficiarios)', url: 'https://www.cetesdirecto.com/sites/portal/preguntasFrecuentes.cetesdirecto' },
  lif2027: { nombre: 'Ley de Ingresos de la Federación para el Ejercicio Fiscal de 2027 (artículo 24, tasa de retención anual de 0.68 %; DOF 13-11-2026)', url: 'https://www.diputados.gob.mx/LeyesBiblio/pdf/LIF_2027.pdf' },
  lisrIntereses: { nombre: 'Ley del Impuesto sobre la Renta (artículos 54 y 135, retención sobre el capital que genera intereses y pago definitivo hasta 100 mil pesos)', url: 'https://www.diputados.gob.mx/LeyesBiblio/pdf/LISR.pdf' },
  // Reto de ahorro de 52 semanas (revisadas el 23 de diciembre de 2026): CONDUSEF, revista Proteja su Dinero (retos de ahorro,
  // septiembre de 2019: 52 semanas de 10 en 10 = 13,780 pesos, iniciarlo a principios de año, reto de 30 días = 465 pesos,
  // cuenta de depósito básica sin comisiones) y «Reta a tu ahorro» (mayo de 2026: meta con casillas que vas tachando).
  condusefRetos: { nombre: 'CONDUSEF, revista Proteja su Dinero: ¡Ahorrar nunca fue tan fácil! Conoce los retos más populares de ahorro (septiembre de 2019)', url: 'https://revista.condusef.gob.mx/ahorro-general/ahorro-formal/2019/09/ahorrar-nunca-fue-tan-facil/' },
  condusefReta: { nombre: 'CONDUSEF, revista Proteja su Dinero: Reta a tu ahorro (mayo de 2026)', url: 'https://revista.condusef.gob.mx/ahorro-general/2026/05/reta-a-tu-ahorro/' },
  banxicoSubastas: { nombre: 'Banco de México: Valores gubernamentales, resultados de las subastas primarias (tasas de los Cetes de cada semana)', url: 'https://www.banxico.org.mx/mercados/valores-gubernamentales-secto.html' },
};

// ---------- piezas ----------
// Ejemplo numérico: siempre propio, con cifras inventadas y marcado como tal
const ejemplo = (titulo, html) => `<div class="gu-ej"><span class="gu-ej-t">Ejemplo propio de Vorka Learn, con cifras inventadas</span>
<p class="gu-ej-p">${titulo}</p>${html}</div>`;
const r = slug => `${RUTA_FINANZAS}${slug}/`;
const S = { tarjeta: 'como-funciona-una-tarjeta-de-credito', prestar: 'como-prestar-dinero-a-un-familiar-o-amigo', tanda: 'como-organizar-una-tanda', deudas: 'como-salir-de-deudas', ahorro: 'como-ahorrar-si-eres-joven', aguinaldo: 'aguinaldo-cuanto-te-toca', buenfin: 'buen-fin-como-comprar-sin-endeudarte', presupuesto: 'como-hacer-un-presupuesto-personal', fraude: 'fraude-por-whatsapp', buro: 'como-saber-si-estoy-en-buro-de-credito', nomina: 'cuanto-me-descuentan-de-isr', fondo: 'fondo-de-emergencia', cetes: 'como-invertir-en-cetes', reto: 'reto-de-ahorro-52-semanas' };

// Llamados finales (uno por artículo). Cuentas se describe con lo que de verdad hace (src/cuentas.js y /legal/cuentas/).
const final = (etiqueta, t, d, href, boton) => `<aside class="lr-final" aria-label="${esc(etiqueta)}"><p><b class="lr-final-t">${t}</b>${d}</p>
  <a class="btn tinta" href="${href}">${boton} ${FLECHA}</a></aside>`;
const LLAMADO = {
  // Encaja directo: el artículo es sobre prestar y Cuentas lleva el registro de lo que prestas
  cuentas: llamadoProducto({ etiqueta: 'Lleva la cuenta de lo que prestas', producto: 'Cuentas', de: 'Préstamos entre conocidos · Vorka México', icono: 'libreta', chip: 'Gratis con un préstamo activo',
    titulo: '¿Ya prestaste? Lleva la cuenta en orden',
    texto: 'Una app para registrar el dinero que prestas a familiares y amigos, sin pleitos por «¿cuánto te falta?».',
    puntos: ['Cada abono y cuánto falta, siempre al día.', 'Si pactaron interés, cuánto fue a interés y cuánto a capital.', 'Un enlace de solo lectura para que la otra persona vea su saldo.'],
    nota: 'Cuentas no presta ni mueve dinero y no sustituye un contrato.',
    href: '/tienda/cuentas/', boton: 'Conoce Cuentas' }),
  // Encaja solo en una parte: deudas con familiares o amigos. Se dice qué NO hace.
  cuentasDeudor: llamadoProducto({ etiqueta: 'Si le debes a alguien cercano', producto: 'Cuentas', de: 'Préstamos entre conocidos · Vorka México', icono: 'libreta',
    titulo: '¿Parte de tu deuda es con alguien de tu familia?',
    texto: 'Cuando la cuenta es clara para los dos, es más fácil cumplir sin pleitos.',
    puntos: ['Quien te prestó registra cada abono.', 'Te comparte un enlace de solo lectura con tu saldo al día.', 'Los dos ven lo mismo: sin malentendidos.'],
    nota: 'Cuentas no negocia con bancos, no presta dinero y no borra deudas.',
    href: '/tienda/cuentas/', boton: 'Conoce Cuentas' }),
  // Clara (/tienda/clara/): lo que dice su ficha (src/clara.js): gratis con 1 tarjeta; metas y presupuesto son de Pro; no es banco
  clara: llamadoProducto({ etiqueta: 'Conoce Clara', producto: 'Clara', de: 'Finanzas para jóvenes · Vorka México', icono: 'cartera', chip: 'Gratis para empezar',
    titulo: '¿Quieres llevar tus gastos y tu ahorro en el celular?',
    texto: 'Una app de finanzas para jóvenes desde 15 años: anotas tus gastos y antes de comprar te dice «¿me alcanza?».',
    puntos: ['El resumen de tu mes, para ver a dónde se va tu dinero.', 'Si tienes tarjeta de crédito, te recuerda el corte y el pago.', 'Con Clara Pro: metas de ahorro con fecha y presupuesto por categoría; pruébalo 7 días sin poner tarjeta.'],
    nota: 'Clara no es un banco, no mueve dinero, no se conecta a tus cuentas y no da asesoría financiera.',
    href: '/tienda/clara/', boton: 'Conoce Clara' }),
  // Clara para planear el aguinaldo (mismos datos de la ficha que el llamado «clara»)
  claraAguinaldo: llamadoProducto({ etiqueta: 'Planea tu aguinaldo con Clara', producto: 'Clara', de: 'Finanzas para jóvenes · Vorka México', icono: 'cartera', chip: 'Gratis para empezar',
    titulo: '¿Quieres que tu aguinaldo no se te vaya en una semana?',
    texto: 'Clara es una app de finanzas para jóvenes desde 15 años: anotas tus gastos y antes de comprar te dice «¿me alcanza?».',
    puntos: ['El resumen de tu mes, para ver a dónde se va tu dinero en diciembre.', 'Si tienes tarjeta de crédito, te recuerda el corte y el pago para no generar intereses.', 'Con Clara Pro: metas de ahorro con fecha y presupuesto por categoría; pruébalo 7 días sin poner tarjeta.'],
    nota: 'Clara no es un banco, no mueve dinero, no se conecta a tus cuentas y no da asesoría financiera.',
    href: '/tienda/clara/', boton: 'Conoce Clara' }),
  // Clara para el Buen Fin: el «¿me alcanza?» antes de comprar es justo lo que pide la guía (mismos datos de la ficha que «clara»)
  claraBuenFin: llamadoProducto({ etiqueta: 'Revisa si te alcanza con Clara', producto: 'Clara', de: 'Finanzas para jóvenes · Vorka México', icono: 'cartera', chip: 'Gratis para empezar',
    titulo: '¿Quieres saber si te alcanza antes de comprar?',
    texto: 'Clara es una app de finanzas para jóvenes desde 15 años: anotas tus gastos y antes de comprar te dice «¿me alcanza?».',
    puntos: ['El resumen de tu mes, para ver cuánto te queda libre después del Buen Fin.', 'Si tienes tarjeta de crédito, te recuerda el corte y el pago para no generar intereses.', 'Con Clara Pro: metas de ahorro con fecha y presupuesto por categoría; pruébalo 7 días sin poner tarjeta.'],
    nota: 'Clara no es un banco, no mueve dinero, no se conecta a tus cuentas y no da asesoría financiera.',
    href: '/tienda/clara/', boton: 'Conoce Clara' }),
  // Clara para llevar el presupuesto: el «¿me alcanza?» y el resumen del mes son el seguimiento semanal que pide la guía
  claraPresupuesto: llamadoProducto({ etiqueta: 'Lleva tu presupuesto con Clara', producto: 'Clara', de: 'Finanzas para jóvenes · Vorka México', icono: 'cartera', chip: 'Gratis para empezar',
    titulo: '¿Quieres llevar tu presupuesto en el celular?',
    texto: 'Clara es una app de finanzas para jóvenes desde 15 años: anotas tus gastos y antes de comprar te dice «¿me alcanza?».',
    puntos: ['El resumen de tu mes, para comparar lo que planeaste con lo que de verdad gastaste.', 'Si tienes tarjeta de crédito, te recuerda el corte y el pago para no generar intereses.', 'Con Clara Pro: metas de ahorro con fecha y presupuesto por categoría; pruébalo 7 días sin poner tarjeta.'],
    nota: 'Clara no es un banco, no mueve dinero, no se conecta a tus cuentas y no da asesoría financiera.',
    href: '/tienda/clara/', boton: 'Conoce Clara' }),
  // Clara para cuidar el historial: lo que más pesa es pagar a tiempo, y Clara recuerda el corte y el pago de la tarjeta
  // (mismos datos de la ficha que «clara»; no consulta ni modifica el Buró)
  claraBuro: llamadoProducto({ etiqueta: 'Paga a tiempo con Clara', producto: 'Clara', de: 'Finanzas para jóvenes · Vorka México', icono: 'cartera', chip: 'Gratis para empezar',
    titulo: '¿Quieres que no se te vuelva a pasar una fecha de pago?',
    texto: 'Clara es una app de finanzas para jóvenes desde 15 años: anotas tus gastos y antes de comprar te dice «¿me alcanza?».',
    puntos: ['Si tienes tarjeta de crédito, te recuerda el corte y el pago para no atrasarte.', 'El resumen de tu mes, para ver si te alcanza para pagar lo que debes.', 'Con Clara Pro: metas de ahorro con fecha y presupuesto por categoría; pruébalo 7 días sin poner tarjeta.'],
    nota: 'Clara no es un banco, no consulta ni cambia tu Buró de Crédito, no mueve dinero, no se conecta a tus cuentas y no da asesoría financiera.',
    href: '/tienda/clara/', boton: 'Conoce Clara' }),
  // Clara para llevar el sueldo neto: ya que sabes cuánto te llega de verdad, el presupuesto se arma con ese número
  // (mismos datos de la ficha que «clara»; no calcula impuestos ni revisa recibos de nómina)
  claraNomina: llamadoProducto({ etiqueta: 'Organiza tu sueldo neto con Clara', producto: 'Clara', de: 'Finanzas para jóvenes · Vorka México', icono: 'cartera', chip: 'Gratis para empezar',
    titulo: '¿Ya sabes cuánto te llega? Ahora haz que te alcance',
    texto: 'Clara es una app de finanzas para jóvenes desde 15 años: anotas tus gastos y antes de comprar te dice «¿me alcanza?».',
    puntos: ['El resumen de tu mes, para ver a dónde se va tu sueldo neto.', 'Si tienes tarjeta de crédito, te recuerda el corte y el pago para no generar intereses.', 'Con Clara Pro: metas de ahorro con fecha y presupuesto por categoría; pruébalo 7 días sin poner tarjeta.'],
    nota: 'Clara no es un banco, no calcula impuestos ni revisa tu recibo de nómina, no mueve dinero, no se conecta a tus cuentas y no da asesoría financiera.',
    href: '/tienda/clara/', boton: 'Conoce Clara' }),
  // Clara para juntar el fondo: las metas de ahorro con fecha (Clara Pro) son el plan por escalones que pide la guía
  // (mismos datos de la ficha que «clara»; Clara no guarda ni mueve el dinero del fondo)
  claraFondo: llamadoProducto({ etiqueta: 'Junta tu fondo con Clara', producto: 'Clara', de: 'Finanzas para jóvenes · Vorka México', icono: 'cartera', chip: 'Gratis para empezar',
    titulo: '¿Quieres ver cuánto te falta para tu fondo de emergencia?',
    texto: 'Clara es una app de finanzas para jóvenes desde 15 años: anotas tus gastos y antes de comprar te dice «¿me alcanza?».',
    puntos: ['El resumen de tu mes, para saber cuánto gastas de verdad y calcular tu fondo con ese número.', 'Con Clara Pro: metas de ahorro con fecha, para seguir cada escalón de tu fondo; pruébalo 7 días sin poner tarjeta.', 'Si tienes tarjeta de crédito, te recuerda el corte y el pago para no generar intereses.'],
    nota: 'Clara no es un banco, no guarda ni mueve tu dinero, no se conecta a tus cuentas y no da asesoría financiera.',
    href: '/tienda/clara/', boton: 'Conoce Clara' }),
  // Clara para apartar lo que vas a invertir: el resumen del mes y las metas con fecha (Clara Pro) dicen cuánto puedes mandar
  // a Cetes cada quincena (mismos datos de la ficha que «clara»; Clara no invierte, no compra Cetes ni mueve dinero)
  claraCetes: llamadoProducto({ etiqueta: 'Aparta lo que vas a invertir con Clara', producto: 'Clara', de: 'Finanzas para jóvenes · Vorka México', icono: 'cartera', chip: 'Gratis para empezar',
    titulo: '¿Quieres saber cuánto puedes mandar a Cetes cada quincena?',
    texto: 'Clara es una app de finanzas para jóvenes desde 15 años: anotas tus gastos y antes de comprar te dice «¿me alcanza?».',
    puntos: ['El resumen de tu mes, para ver cuánto te sobra de verdad y cuánto puedes invertir.', 'Con Clara Pro: metas de ahorro con fecha, para seguir lo que vas juntando; pruébalo 7 días sin poner tarjeta.', 'Si tienes tarjeta de crédito, te recuerda el corte y el pago para no generar intereses.'],
    nota: 'Clara no es un banco, no invierte por ti, no compra Cetes, no mueve dinero, no se conecta a tus cuentas y no da asesoría financiera.',
    href: '/tienda/clara/', boton: 'Conoce Clara' }),
  // Clara para seguir el reto: las metas de ahorro con fecha (Clara Pro) llevan cuánto vas y cuánto falta; el resumen del mes
  // dice si la semana que toca te alcanza (mismos datos de la ficha que «clara»; Clara no guarda ni mueve el dinero del reto)
  claraReto: llamadoProducto({ etiqueta: 'Sigue tu reto con Clara', producto: 'Clara', de: 'Finanzas para jóvenes · Vorka México', icono: 'cartera', chip: 'Gratis para empezar',
    titulo: '¿Quieres ver cuánto llevas y cuánto te falta para tu meta?',
    texto: 'Clara es una app de finanzas para jóvenes desde 15 años: anotas tus gastos y antes de comprar te dice «¿me alcanza?».',
    puntos: ['El resumen de tu mes, para saber si la semana que toca te alcanza sin quedarte corto.', 'Con Clara Pro: metas de ahorro con fecha, para seguir tu reto semana a semana; pruébalo 7 días sin poner tarjeta.', 'Si tienes tarjeta de crédito, te recuerda el corte y el pago para no generar intereses.'],
    nota: 'Clara no es un banco, no guarda ni mueve tu dinero, no se conecta a tus cuentas y no da asesoría financiera.',
    href: '/tienda/clara/', boton: 'Conoce Clara' }),
  // Tarjeta de crédito: Clara es justo para eso (gratis con 1 tarjeta, avisa corte y pago; ver src/clara.js)
  claraTarjeta: llamadoProducto({ etiqueta: 'Lleva tu tarjeta con Clara', producto: 'Clara', de: 'Finanzas para jóvenes · Vorka México', icono: 'cartera', chip: 'Gratis para empezar',
    titulo: '¿Quieres que te avisen antes de tu fecha de corte y de pago?',
    texto: 'Clara es una app de finanzas para jóvenes desde 15 años: anotas tus gastos y antes de comprar te dice «¿me alcanza?».',
    puntos: ['Con 1 tarjeta de crédito es gratis para siempre, con sus recordatorios de corte y de pago.', 'El resumen de tu mes, para ver a dónde se va tu dinero.', 'Con Clara Pro: tarjetas ilimitadas y con cuál te conviene pagar hoy; pruébalo 7 días sin poner tarjeta.'],
    nota: 'Clara no es un banco, no mueve dinero, no se conecta a tus cuentas y no da asesoría financiera.',
    href: '/tienda/clara/', boton: 'Conoce Clara' }),
  // Tanda: Clara no la organiza ni guarda el dinero; ayuda a apartar tu aportación (metas con fecha, Clara Pro)
  claraTanda: llamadoProducto({ etiqueta: 'Aparta lo de tu tanda con Clara', producto: 'Clara', de: 'Finanzas para jóvenes · Vorka México', icono: 'cartera', chip: 'Gratis para empezar',
    titulo: '¿Quieres llegar siempre con lo de tu tanda?',
    texto: 'Clara es una app de finanzas para jóvenes desde 15 años: anotas tus gastos y antes de comprar te dice «¿me alcanza?».',
    puntos: ['El resumen de tu mes, para saber si la aportación te alcanza antes de comprometerte.', 'Anotas cada aportación y el día que te toca cobrar.', 'Con Clara Pro: metas de ahorro con fecha y presupuesto por categoría; pruébalo 7 días sin poner tarjeta.'],
    nota: 'Clara no organiza tandas, no es un banco, no guarda ni mueve tu dinero, no se conecta a tus cuentas y no da asesoría financiera.',
    href: '/tienda/clara/', boton: 'Conoce Clara' }),
  // Ningún producto de Vorka protege contra fraudes: el siguiente paso útil es revisar el estado de cuenta (cargos no reconocidos)
  tarjeta: llamadoGuia({ titulo: '¿Tienes tarjeta de crédito?',
    texto: 'Revisar tu estado de cuenta cada mes es la forma más rápida de detectar un cargo que no hiciste. Te explicamos qué dice cada dato y cómo reclamar a tiempo.',
    href: r(S.tarjeta), boton: 'Lee: cómo funciona una tarjeta de crédito' }),
};

// ---------- los artículos ----------
export const ARTICULOS_FINANZAS = [
  // =============== 14. Reto de ahorro de 52 semanas (guía; Clara) ===============
  // Revisada el 23 de diciembre de 2026: CONDUSEF, Proteja su Dinero (sep 2019: 52 semanas de 10 en 10 = 13,780 pesos,
  // conviene iniciarlo a principios de año, reto de 30 días = 465 pesos, cuenta de depósito básica sin comisiones; may 2026:
  // meta con casillas que vas tachando), LPAB art. 11 (IPAB, 400 mil UDIS por persona por banco), LFT art. 87 (aguinaldo
  // antes del 20 de diciembre) y la FAQ de cetesdirecto (Ahorro Recurrente desde 300 pesos). La aritmética (total = base ×
  // 1,378; primera mitad = base × 351; semanas 49 a 52 = base × 202) es nuestra y la revisa la prueba. Las versiones
  // (al revés, fija, quincenal, por casillas), qué hacer si te saltas una semana y los errores son consejo nuestro y se dicen así.
  {
    slug: S.reto, llamado: 'claraReto', actualizado: '2026-12-23', actualizadoTxt: 'diciembre de 2026',
    titulo: 'Reto de ahorro 52 semanas: tabla y cómo sí terminarlo',
    descripcion: 'Saca la tabla del reto de 52 semanas para tu meta (5, 10 o 50 mil pesos), elige la versión que aguanta tu bolsillo y empieza el primer lunes de enero.',
    h1: 'Reto de ahorro de 52 semanas: tabla, cuánto juntas según tu meta y cómo llegar a la semana 52',
    lead: 'El reto de 52 semanas consiste en ahorrar <b>10 pesos la primera semana, 20 la segunda, 30 la tercera</b> y así hasta 520 en la última. Si no te saltas ninguna, al final del año tienes <b>13,780 pesos</b>, según CONDUSEF. Aquí tienes la tabla completa, cuánto te toca apartar para tu propia meta y la trampa del final del año, que es donde casi todos lo dejan.',
    secciones: [
      { h2: '¿Cómo funciona el reto de ahorro de 52 semanas?', html: caja('Lo esencial', ul([
          'Cada semana apartas la base multiplicada por el número de semana: con base de 10, la semana 7 son 70 pesos.',
          'La cuenta para cualquier base: <b>total = base × 1,378</b>. Con 10 juntas 13,780; con 20, 27,560.',
          'Casi <b>tres cuartas partes</b> del dinero se juntan en la segunda mitad del año, y las cuatro semanas más caras caen en diciembre.',
          'Guarda el dinero en una cuenta regulada y aparte, no en la cartera.',
        ]))
        + p('CONDUSEF lo recopiló en su revista Proteja su Dinero como uno de los retos de ahorro más populares, y recomienda <b>iniciarlo a principios de año</b>. Si empiezas el lunes 4 de enero de 2027, la semana 52 termina el domingo 2 de enero de 2028.')
        + p('Funciona porque al principio casi no se siente: 10, 20, 30 pesos. Para cuando los montos suben, ya tienes la costumbre y un ahorro que no quieres perder.') },

      { h2: 'Tabla del reto de 52 semanas de 10 pesos', html: p('Cópiala, imprímela o tómale captura. Cada semana tacha la fila y anota la fecha.')
        + tabla(['Semana', 'Ahorras', 'Llevas', 'Semana', 'Ahorras', 'Llevas'],
          Array.from({ length: 26 }, (_, i) => {
            const fila = n => [String(n), (n * 10).toLocaleString('en-US'), (5 * n * (n + 1)).toLocaleString('en-US')];
            return [...fila(i + 1), ...fila(i + 27)];
          }), 'Cifras en pesos, con base de 10: la semana n son n × 10 y lo acumulado es 10 × n × (n + 1) ÷ 2.')
        + p('Si prefieres llevarlo en una hoja de cálculo: en la columna A escribe del 1 al 52; en B2 pon <b>=A2*10</b> (cambia el 10 por tu base) y arrástrala hacia abajo; en C2 pon <b>=B2</b> y en C3, <b>=C2+B3</b>, y arrástrala. La columna C te dice cuánto llevas.') },

      { h2: '¿Cuánto se junta con el reto de 52 semanas de 20, 50 o 100 pesos?', html: p('Multiplica tu base por 1,378. Esta tabla te dice también cuánto pesa el final del año:')
        + tabla(['Base', 'Total en 52 semanas', 'Semana 52', 'Primeras 26 semanas', 'Semanas 49 a 52 (diciembre)'], [5, 10, 20, 50, 100].map(b =>
          [String(b), `<b>${(b * 1378).toLocaleString('en-US')}</b>`, (b * 52).toLocaleString('en-US'), (b * 351).toLocaleString('en-US'), (b * 202).toLocaleString('en-US')]),
          'Cifras en pesos. Diciembre, si empiezas el lunes 4 de enero de 2027.')
        + p('¿Tienes una meta concreta? Divide la meta entre 1,378 y redondea hacia arriba. Esa es tu base:')
        + tabla(['Tu meta', 'Base', 'Semana 1', 'Semana 52', 'Juntas'], [5000, 10000, 20000, 30000, 50000].map(m => {
          const b = Math.ceil(m / 1378);
          return [`${(m / 1000).toLocaleString('en-US')} mil`, String(b), String(b), (b * 52).toLocaleString('en-US'), `<b>${(b * 1378).toLocaleString('en-US')}</b>`];
        }), 'Cifras en pesos. El reto de 10 mil pesos, por ejemplo, empieza con 8 y termina con 416.')
        + p('Revisa la columna de la semana 52 antes de elegir. Si ese monto no te cabe en una semana normal, baja la base o usa una de las versiones de abajo.') },

      { h2: '¿Por qué la mayoría abandona el reto (y cómo evitarlo)?', html: p('Por la forma de la escalera. Con cualquier base, las primeras 26 semanas suman base × 351 y las últimas 26, base × 1,027: <b>casi el 75 % del dinero</b> se aparta de julio en adelante. Y las semanas 49 a 52 caen justo en diciembre, el mes de las posadas y los regalos.')
        + ejemplo('Diego tiene 19 años, trabaja los fines de semana y quiere juntar 10 mil pesos en 2027. Su base es 8.', ul([
          'Total: 8 × 1,378 = <b>$11,024</b>.',
          'De enero a junio (semanas 1 a 26): 8 × 351 = <b>$2,808</b>.',
          'De julio a diciembre (semanas 27 a 52): 8 × 1,027 = <b>$8,216</b>.',
          'Solo las semanas 49 a 52, en diciembre: 8 × 202 = <b>$1,616</b>. La semana 52 sola son 8 × 52 = <b>$416</b>.',
          'Si mejor aparta lo mismo cada semana: $10,000 ÷ 52 = 192.31, redondeado a <b>$193</b>; 52 × $193 = <b>$10,036</b>.',
        ]))
        + p('Tres formas de que no te pase, como consejo nuestro:')
        + ol([
          ['Aparta diciembre con tu aguinaldo', 'La ley obliga a pagarlo antes del 20 de diciembre (Ley Federal del Trabajo, artículo 87). El día que te llegue, deposita de golpe las semanas 49 a 52.'],
          ['Adelanta semanas cuando te sobre', 'Si un mes te va bien, paga ya una de las semanas caras (por ejemplo, la 50) y táchala. En la recta final solo te quedan las baratas.'],
          ['Si tu ingreso cambia mucho, cambia de versión', 'La versión fija o la de casillas, en la siguiente tabla, aguantan mejor una semana floja.'],
        ]) },

      { h2: '¿Qué versión del reto de ahorro te conviene?', html: tabla(['Versión', 'Cómo es', 'Para quién'], [
          ['Creciente (la clásica)', 'De 10 en 10, de 10 a 520. Total de 13,780.', 'Quien tiene sueldo fijo y aguinaldo para cubrir diciembre.'],
          ['Al revés', 'Empiezas con 520 y bajas 10 cada semana. Mismo total.', 'Quien arranca con dinero extra. Ojo: en enero también hay gastos fuertes.'],
          ['Fija', 'La misma cantidad cada semana: tu meta ÷ 52. Con 13,780 de meta, son 265 por semana.', 'Quien quiere saber siempre cuánto toca.'],
          ['Quincenal', 'Tu meta ÷ 26, el día que te pagan.', 'Quien cobra por quincena: no te obliga a guardar billetes de un viernes al otro.'],
          ['Por casillas', 'Escribes las 52 cantidades en una hoja y cada semana tachas la que puedas pagar, en cualquier orden.', 'Ingreso variable: semana floja, casilla chica; semana buena, casilla grande.'],
          ['30 días', 'Un peso el día 1, dos el día 2, hasta 30. Total de 465, según CONDUSEF.', 'Para probar si el hábito te funciona antes de comprometerte un año.'],
        ], 'Las versiones son consejo nuestro, salvo la clásica y la de 30 días, que describe CONDUSEF. La de casillas se parece al reto con casillas que CONDUSEF propone para metas en su número de mayo de 2026.')
        + p(`Si todavía no sabes cuánto te sobra a la semana, ${a(r(S.presupuesto), 'haz tu presupuesto')} primero: la base correcta sale de ahí, no de lo que hace un video.`) },

      { h2: '¿Dónde guardar el dinero del reto de 52 semanas?', html: p('En una alcancía es fácil sacar «prestado» y no hay protección si se pierde. CONDUSEF sugiere guardar el ahorro en una <b>cuenta de depósito básica</b>, que no cobra comisiones, para poder retirarlo cuando lo necesites.')
        + ul([
          '<b>Una cuenta o un apartado en la app de tu banco</b>, separado de tu dinero diario. Los depósitos bancarios los protege el IPAB hasta 400 mil UDIS por persona en cada banco (Ley de Protección al Ahorro Bancario, artículo 11).',
          '<b>Programa el depósito</b> el mismo día que cobras, si tu banco lo permite. Lo que no ves, no lo gastas.',
          `<b>Cuando ya lleves una buena cantidad</b>, por ejemplo a la mitad del año, puedes mandar una parte a Cetes para que gane intereses. Su Ahorro Recurrente pide al menos 300 pesos por cargo; te explicamos cómo en ${a(r(S.cetes), 'cómo invertir en Cetes Directo')}.`,
        ])
        + p(`Si todavía no tienes un colchón para imprevistos, usa el reto para empezarlo. En ${a(r(S.fondo), 'fondo de emergencia')} calculas cuánto necesitas.`) },

      { h2: 'Cómo empezar el reto de 52 semanas el 4 de enero', html: ol([
          ['Elige tu meta y tu base', 'Divide la meta entre 1,378 y redondea hacia arriba. Revisa que la semana 52 te quepa en el bolsillo.'],
          ['Escoge la versión', 'Clásica si tienes sueldo fijo, quincenal si cobras cada 15 días, por casillas si tu ingreso cambia.'],
          ['Abre el lugar donde lo vas a guardar', 'Una cuenta o un apartado sin comisiones, a tu nombre, que no uses para pagar.'],
          ['Pega la tabla donde la veas', 'En el refri, en tu cuaderno o como fondo de pantalla. Tacha cada semana con la fecha.'],
          ['Pon una alarma', 'El día que cobras, con el texto «Semana __ del reto: __ pesos».'],
          ['Revisa cada mes', 'Suma lo que llevas contra la columna «Llevas». Si vas atrás, decide cómo te pones al corriente antes de que se acumule.'],
        ])
        + p('<b>Si te saltas una semana</b>, no vuelvas a empezar. Consejo nuestro: paga esa semana junto con la siguiente; si son dos o más, cámbiate a la versión de casillas y sigue desde donde vas. Un reto de 40 semanas cumplidas vale más que uno de 52 que dejaste en marzo.') },

      { h2: 'Errores comunes en el reto de ahorro', html: tabla(['Error', 'Qué hacer en su lugar'], [
          ['Elegir una base por lo que se ve bonito en redes', 'Calcúlala con tu meta y revisa la semana 52 antes de empezar.'],
          ['Usar el dinero del reto «solo por esta vez»', 'Si es una emergencia de verdad, úsalo, y después retoma la tabla donde ibas. Si es un antojo, no.'],
          ['Pagar tarjeta con intereses mientras ahorras', 'Consejo nuestro: una tarjeta cobra mucho más de lo que gana tu ahorro. Haz el reto con una base chica y manda el resto a liquidar la deuda.'],
          ['Dejar diciembre para diciembre', 'Aparta las semanas 49 a 52 con el aguinaldo o adelántalas a lo largo del año.'],
          ['Guardarlo en la cartera o en un cajón', 'En una cuenta regulada, aparte y sin comisiones.'],
        ])
        + p(`Esta semana elige tu base, abre tu apartado y deja lista la alarma para el lunes 4 de enero. Si traes deudas, empieza por ${a(r(S.deudas), 'nuestra guía para salir de deudas')}. Y si alguien en tu casa también quiere ahorrar en 2027, mándale la tabla y háganlo juntos.`) },
    ],
    faq: [
      { p: '¿Cuánto se ahorra en el reto de 52 semanas?', r: 'Con la versión clásica de CONDUSEF, empezando con 10 pesos y subiendo 10 cada semana, juntas 13,780 pesos. Con cualquier otra base, multiplica la base por 1,378: con 20 pesos son 27,560 y con 50, 68,900.' },
      { p: '¿Cuánto se junta en el reto de 52 semanas de 50 pesos?', r: '68,900 pesos. La primera semana apartas 50 y la última, 2,600. Revisa que esa última semana te quepa antes de empezar.' },
      { p: '¿Cómo hacer un reto de ahorro de 10 mil pesos?', r: 'Divide 10 mil entre 1,378 y redondea hacia arriba: tu base es 8. Empiezas con 8 pesos, subes 8 cada semana, terminas con 416 y juntas 11,024. Si lo prefieres fijo, son 193 pesos por semana.' },
      { p: '¿Cuándo empezar el reto de 52 semanas?', r: 'CONDUSEF recomienda iniciarlo a principios de año. Si empiezas el lunes 4 de enero de 2027, terminas el domingo 2 de enero de 2028. También puedes empezar cualquier semana: lo que importa es no saltarte ninguna.' },
      { p: '¿Qué pasa si no completo una semana del reto?', r: 'No empieces de cero. Paga esa semana junto con la siguiente o cámbiate a la versión por casillas, donde tachas las cantidades en el orden que puedas.' },
      { p: '¿Cómo hacer el reto de ahorro en pareja?', r: 'Consejo nuestro: cada quien con su propia tabla y su propia base, en cuentas a su nombre, y una revisión juntos cada mes. Si comparten una meta, pueden turnarse las semanas: uno las nones y otro las pares.' },
    ],
    fuentes: [F.condusefRetos, F.condusefReta, F.lpab, F.lft, F.cetesFaq],
    relacionadas: [S.fondo, S.cetes, S.presupuesto],
  },

  // =============== 13. Cómo invertir en Cetes Directo paso a paso (guía; Clara) ===============
  // Revisada el 22 de diciembre de 2026: preguntas frecuentes de cetesdirecto (requisitos: mayor de 18, INE, CURP, RFC y
  // CLABE de una cuenta a tu nombre; horario de apertura 9 a 18 h; Contrato Exprés de 3,000 UDIS al mes y migración con
  // e.firma o en Banco del Bienestar; sin comisiones, aunque tu banco puede cobrar el SPEI; SPEI y retiros antes de las 13 h
  // se aplican el mismo día hábil; reinversión automática a Cetes de 28 días; beneficiarios en el Anexo A; Ahorro Recurrente
  // con mínimo de 300 pesos y plazo de 90 días; cuentas para menores en modalidad exprés; teléfono (55) 5000-7999), guía
  // oficial «Aprende a invertir en cetesdirecto» (SHCP y Nafin: desde 100 pesos, valor nominal de 10 pesos por Cete, plazos
  // de 28 días a 30 años, venta anticipada a precio de mercado), LIF 2027 art. 24 (retención anual de 0.68 % sobre el
  // capital), LISR arts. 54 y 135 (retención como pago provisional; definitiva si solo tienes intereses y no pasan de
  // 100 mil pesos), valor de la UDI del DOF al 18-12-2026 y la página de Banxico con los resultados de las subastas.
  // Sin tasas «actuales»: el ejemplo usa una tasa inventada y dice dónde ver la de la semana. La fórmula del rendimiento
  // (días ÷ 360) y la de la retención (días ÷ 365) se presentan como aproximación. La tabla de plazos según la meta, el
  // orden frente a las deudas y la lista de errores son consejo nuestro y se dicen así.
  {
    slug: S.cetes, llamado: 'claraCetes', actualizado: '2026-12-22', actualizadoTxt: 'diciembre de 2026',
    titulo: 'Cómo invertir en Cetes Directo paso a paso desde 100 pesos',
    descripcion: 'Abre tu cuenta en Cetes Directo, calcula cuánto ganas con tu dinero, elige el plazo correcto y aprende a retirarlo sin perder intereses.',
    h1: 'Cómo invertir en Cetes Directo paso a paso: requisitos, cuánto ganas y cómo retirar tu dinero',
    lead: 'Para invertir en Cetes abres gratis una cuenta en cetesdirecto, el programa del Gobierno de México, con tu INE, CURP, RFC y una cuenta bancaria a tu nombre. Puedes empezar con <b>100 pesos</b>, no te cobran comisiones y tu dinero regresa a tu cuenta con intereses cuando vence el plazo. Aquí lo abres paso a paso, calculas cuánto ganas con tus números y eliges el plazo según para qué es ese dinero.',
    secciones: [
      { h2: '¿Qué son los Cetes y es seguro invertir en Cetes Directo?', html: caja('Lo esencial', ul([
          'Los Cetes son <b>deuda del Gobierno Federal</b>: le prestas tu dinero por 28 días, 91 días, seis meses o un año y al final te lo regresa con intereses.',
          'En cetesdirecto inviertes <b>desde 100 pesos</b>, sin comisiones por abrir la cuenta, invertir ni retirar.',
          'Si esperas a que venza, recibes tu dinero completo más la ganancia. <b>Venderlo antes</b> puede salir en menos de lo que pagaste.',
          'Solo abre tu cuenta en <b>cetesdirecto.com</b> o en su app oficial. Nadie necesita «invertir por ti».',
        ]))
        + p('Cetes quiere decir Certificados de la Tesorería de la Federación. La guía oficial de Hacienda y Nacional Financiera explica que se compran <b>a descuento</b>: cada Cete vale 10 pesos al vencer y tú lo compras un poco más barato. Esa diferencia es tu ganancia.')
        + p('Cetesdirecto existe desde 2010 para que cualquier persona compre deuda del gobierno sin pasar por un banco o casa de bolsa. Lo opera Nacional Financiera, lo supervisa la CNBV y los títulos quedan en una cuenta a tu nombre. Su riesgo de que no te paguen es muy bajo, porque el emisor es el propio gobierno.')
        + p(`Lo que sí cambia es la <b>tasa</b>: Banco de México la fija en una subasta cada semana. Si alguien te promete un rendimiento fijo y alto «en Cetes» por WhatsApp o redes, desconfía y lee ${a(r(S.fraude), 'cómo detectar un fraude por WhatsApp')}.`) },

      { h2: '¿Qué requisitos piden para abrir una cuenta en Cetes Directo?', html: p('Según las preguntas frecuentes de cetesdirecto, ten esto a la mano antes de empezar:')
        + ul([
          'Ser de nacionalidad mexicana y <b>mayor de 18 años</b>. Si eres extranjero, necesitas residencia en México y tu documento migratorio.',
          'Tu <b>INE</b> vigente.',
          'Tu <b>CURP</b>.',
          'Tu <b>RFC</b>.',
          'La <b>CLABE de una cuenta bancaria a tu nombre</b> en México (18 dígitos). Ahí te depositan cuando retiras.',
          'Un correo y un celular que sí revises.',
        ])
        + p(`La cuenta se abre en línea de <b>9:00 a 18:00 horas</b>. Si no tienes RFC, lo sacas gratis con tu CURP en el SAT; te explicamos cómo en ${a('/learn/negocio/como-darse-de-alta-en-el-sat-por-primera-vez/', 'darte de alta en el SAT por primera vez')}. Si tu INE ya venció, renuévala antes, porque la plataforma te la pide.`) },

      { h2: 'Cómo invertir en Cetes Directo paso a paso', html: ol([
          ['Abre tu cuenta', 'Entra a cetesdirecto.com o a la app oficial y toca «Abre tu cuenta». Crea tu usuario y contraseña con tu nombre completo, correo y teléfono.'],
          ['Completa tus datos y firma', 'Captura tu domicilio y la CLABE de tu cuenta bancaria. Al firmar el contrato quedas en el <b>Contrato Exprés</b>, que te deja invertir hasta 3,000 UDIS al mes.'],
          ['Pon a tus beneficiarios', 'Se registran en el Anexo A del contrato, con el porcentaje de cada uno. Si te pasa algo, tu inversión pasa a sus cuentas. Cambiarlos después es un trámite presencial, así que hazlo bien desde el inicio.'],
          ['Manda tu dinero', 'Transfiere por SPEI desde tu banco a la cuenta de depósito que te indica la plataforma. Si llega antes de las 13:00 de un día hábil, se refleja ese mismo día como inversión líquida.'],
          ['Compra tus Cetes', 'Elige el instrumento (por ejemplo, Cetes a 28 días) y el monto. Como cada Cete vale 10 pesos, lo que no completa un título se queda como inversión líquida.'],
          ['Decide qué pasa al vencer', 'Puedes activar la <b>reinversión automática</b>, que pasa tu dinero a Cetes de 28 días, o pedir que se quede en BONDDIA o que se retire a tu cuenta.'],
        ])
        + p('Si quieres invertir cada quincena sin acordarte, cetesdirecto tiene <b>Ahorro Recurrente</b>: un cargo automático a tu cuenta bancaria. Según sus preguntas frecuentes, desde 2024 el cargo mínimo es de 300 pesos y el plazo mínimo, de 90 días.') },

      { h2: '¿Cuánto se gana en Cetes? Calcula con tus números', html: p('La tasa de los Cetes es <b>anual</b>, aunque inviertas solo 28 días. Por eso la ganancia de un mes se ve chiquita. La cuenta aproximada es esta:')
        + ul([
          '<b>Ganancia antes de impuestos</b> = lo que inviertes × tasa anual × días ÷ 360.',
          '<b>ISR que te retienen</b> = lo que inviertes × 0.68 % × días ÷ 365. En 2027 se cobra sobre lo que inviertes, no sobre lo que ganas.',
          '<b>Lo que te queda</b> = ganancia − ISR.',
        ])
        + p('La tasa de cada semana la publica Banco de México con los resultados de la subasta, y cetesdirecto la muestra antes de que compres. Usa esa, no la que viste en un video de hace meses.')
        + ejemplo('Sofía tiene 20 años y quiere poner a trabajar $5,000 de su aguinaldo. Supongamos una tasa de 6 % anual en Cetes a 28 días.', ul([
          'Ganancia en 28 días: $5,000 × 6 % × 28 ÷ 360 = <b>$23.33</b>.',
          'ISR retenido: $5,000 × 0.68 % × 28 ÷ 365 = <b>$2.61</b>.',
          'Le quedan: $23.33 − $2.61 = <b>$20.72</b>. Al vencer recibe unos $5,020.72.',
          'Si mejor los deja un año en Cetes a 1 año, a una tasa de 6.5 %: $5,000 × 6.5 % × 364 ÷ 360 = <b>$328.61</b>, menos ISR de $5,000 × 0.68 % × 364 ÷ 365 = <b>$33.91</b>, le quedan $328.61 − $33.91 = <b>$294.70</b>.',
        ]) + tabla(['Si inviertes', 'Ganancia en 28 días', 'ISR', 'Te queda en 28 días', 'Te queda en un año (364 días)'], [
          ['$1,000', '$4.67', '$0.52', '<b>$4.15</b>', '<b>$53.89</b>'],
          ['$10,000', '$46.67', '$5.22', '<b>$41.45</b>', '<b>$538.86</b>'],
          ['$100,000', '$466.67', '$52.16', '<b>$414.51</b>', '<b>$5,388.53</b>'],
        ], 'Con una tasa inventada de 6 % anual para todos los plazos. En la realidad la tasa cambia cada semana y casi siempre es distinta en cada plazo; además, como cada Cete vale 10 pesos, la cifra real puede variar por centavos.'))
        + p(`Haz la cuenta con tu monto y la tasa de hoy. Si todavía no sabes cuánto puedes apartar, empieza por ${a(r(S.presupuesto), 'hacer tu presupuesto')}.`) },

      { h2: '¿Cetes a 28 días, a un año o BONDDIA? Cuál te conviene', html: p('La regla que más dinero te ahorra: elige un plazo que <b>venza antes</b> de la fecha en que vas a necesitar ese dinero. Esta tabla es consejo nuestro, con los instrumentos que describe la guía oficial:')
        + tabla(['Para qué es el dinero', 'Qué elegir', 'Por qué'], [
          ['Emergencias: lo podrías necesitar cualquier día', '<b>BONDDIA</b>', 'Es un fondo con disponibilidad diaria. Su tasa cambia todos los días.'],
          ['Un gasto en uno a tres meses: inscripción, un pago fijo', '<b>Cetes a 28 o 91 días</b>', 'Vencen antes del gasto y no tienes que vender antes.'],
          ['Una meta en seis meses a un año: laptop, viaje, enganche', '<b>Cetes a seis meses o un año</b>', 'Normalmente pagan algo más que los de 28 días, y sabes desde el inicio qué tasa te toca.'],
          ['Algo para dentro de varios años', 'Bonos de más plazo (Bondes, Udibonos, BPAS)', 'La guía oficial los recomienda para metas largas. Léela antes, porque su precio sube y baja si vendes antes.'],
        ])
        + p(`Si apenas vas a juntar tu colchón para imprevistos, primero lee ${a(r(S.fondo), 'cuánto debe ser tu fondo de emergencia y dónde guardarlo')}: no conviene tenerlo todo en Cetes a un año.`) },

      { h2: '¿Cómo retirar mi dinero de Cetes Directo y cuánto tarda?', html: ol([
          ['Espera a que venza o vende', 'Al vencer, tu dinero queda disponible (o se reinvierte, si lo activaste). También puedes vender antes, sin comisión, pero al precio del mercado de ese día.'],
          ['Pide el retiro antes de las 13:00', 'Las instrucciones de retiro se dan de 9:00 a 13:00 en día hábil. Si lo pides a tiempo, el dinero llega <b>ese mismo día</b> a la cuenta bancaria que registraste.'],
          ['Si pasa de la 1 de la tarde', 'Solo puedes programarlo para el siguiente día hábil bancario. Fines de semana y días festivos no cuentan.'],
        ])
        + p('Si la plataforma no te deja retirar, revisa tres cosas: que sea día hábil y antes de las 13:00, que el dinero esté como inversión líquida o en BONDDIA (no en un Cete que todavía no vence) y que tu cuenta bancaria registrada siga activa. Si nada de eso es, llama al Centro de Atención de cetesdirecto al <b>(55) 5000-7999</b>.') },

      { h2: '¿Cuánto puedo invertir en Cetes Directo?', html: p('El mínimo es de <b>100 pesos</b>. El máximo depende de tu contrato:')
        + tabla(['Contrato', 'Cuánto puedes depositar', 'Cómo lo obtienes'], [
          ['Exprés', 'Hasta <b>3,000 UDIS al mes</b>, casi 27 mil pesos con el valor de la UDI del 18 de diciembre de 2026.', 'Es el que te dan al abrir la cuenta en línea, sin papeles.'],
          ['Completo', 'Hasta <b>10 millones de pesos</b>.', 'Lo amplías en línea con tu e.firma o en una sucursal del Banco del Bienestar.'],
        ], 'La UDI la publica Banco de México en el DOF y sube con la inflación (8.985071 pesos el 18 de diciembre de 2026), así que el límite en pesos también sube.')
        + p('Para casi cualquier persona que empieza, el Contrato Exprés alcanza. Si un mes quieres meter más, por ejemplo todo tu aguinaldo junto, saca tu e.firma antes.') },

      { h2: '¿Cuánto ISR se paga en Cetes en 2027?', html: p('La Ley de Ingresos de la Federación para 2027 fija la retención anual en <b>0.68 %</b> (artículo 24). Según la Ley del ISR, se calcula sobre el <b>capital</b> que inviertes, no sobre lo que ganas, y cetesdirecto te la descuenta solo y te da un comprobante.')
        + p('Esa retención es un <b>pago provisional</b>. Si tus únicos ingresos del año son intereses y no pasan de 100 mil pesos, la ley te deja tomarla como pago definitivo y ya no haces nada más (artículo 135). Si además tienes sueldo u otros ingresos y presentas declaración anual, ahí se resta lo que ya te retuvieron.')
        + p(`Para entender qué más te descuentan si trabajas, revisa ${a(r(S.nomina), 'cuánto te descuentan de ISR en tu recibo de nómina')}.`) },

      { h2: 'Errores comunes al invertir en Cetes', html: tabla(['Error', 'Qué hacer en su lugar'], [
          ['Meter el dinero de la renta o de la colegiatura en Cetes a un año', 'Un plazo que venza antes de la fecha del pago, o BONDDIA.'],
          ['Vender antes de tiempo por nervios', 'Si no lo necesitas, espera el vencimiento: ahí recibes los 10 pesos por Cete completos.'],
          ['Pensar que «solo te dio 20 pesos» y salirte', 'La tasa es anual. Compara lo que te quedaría en un año contra dejarlo en tu cuenta sin rendimiento.'],
          ['Invertir mientras pagas intereses de tarjeta', 'Consejo nuestro: una tarjeta cobra mucho más de lo que pagan los Cetes. Primero junta un colchón chico y liquida la deuda cara.'],
          ['Mandar el SPEI en la tarde o en fin de semana y esperar verlo al momento', 'Se aplica el siguiente día hábil. Si quieres que entre hoy, transfiere antes de las 13:00.'],
          ['Darle tus contraseñas a un «asesor» de redes', 'Cetesdirecto no necesita intermediarios. Abre y maneja tu cuenta tú.'],
          ['No poner beneficiarios', 'Regístralos al abrir la cuenta. Cambiarlos después es presencial.'],
        ])
        + p(`Si traes deudas de tarjeta, empieza por ${a(r(S.deudas), 'nuestra guía para salir de deudas')}. Si no, esta semana junta tus documentos, abre tu cuenta y haz tu primera compra con lo que te sobre del aguinaldo, aunque sean 100 pesos. Y si tienes un amigo que acaba de cobrar el suyo, mándale esta guía.`) },
    ],
    faq: [
      { p: '¿Cuánto se gana en Cetes con 10 mil pesos?', r: 'Depende de la tasa de la semana. Con una tasa de ejemplo de 6 % anual, 10 mil pesos en Cetes a 28 días ganan unos 46 pesos antes de impuestos y unos 41 después de la retención de ISR de 2027. En un año, a esa misma tasa, serían unos 538 pesos después de la retención.' },
      { p: '¿Cuál es el monto mínimo para invertir en Cetes?', r: 'En cetesdirecto puedes invertir desde 100 pesos, según la guía oficial de Hacienda y Nacional Financiera. El Ahorro Recurrente (cargo automático) pide un mínimo de 300 pesos por cargo.' },
      { p: '¿Cetes Directo es seguro?', r: 'Es un programa del Gobierno de México que opera Nacional Financiera y supervisa la CNBV. Los Cetes los emite el propio gobierno, así que el riesgo de que no te paguen es muy bajo. El riesgo que sí existe es vender antes del vencimiento a un precio menor al que pagaste.' },
      { p: '¿Puedo retirar mi dinero de Cetes Directo cuando quiera?', r: 'Lo que tienes en BONDDIA o como inversión líquida se puede retirar cualquier día hábil: si das la instrucción antes de las 13:00, llega ese mismo día a tu cuenta. Un Cete que no ha vencido lo tienes que vender, sin comisión pero al precio del mercado.' },
      { p: '¿Se puede invertir en Cetes sin RFC?', r: 'Cetesdirecto pide tener a la mano tu INE, tu CURP y tu RFC para abrir la cuenta. Si no tienes RFC, lo puedes sacar gratis con tu CURP en el SAT.' },
      { p: '¿Un menor de edad puede invertir en Cetes Directo?', r: 'Existen cuentas para menores (cetesdirecto niños) en modalidad exprés, con el mismo límite de 3,000 UDIS al mes, y no se pueden ampliar. Para abrir una cuenta normal hay que ser mayor de 18 años.' },
    ],
    fuentes: [F.cetesFaq, F.cetesAprende, F.lif2027, F.lisrIntereses, F.banxicoSubastas, F.dofUdi],
    relacionadas: [S.fondo, S.presupuesto, S.deudas],
  },

  // =============== 12. Fondo de emergencia: cuánto debe ser y dónde guardarlo (guía; Clara) ===============
  // Revisada el 18 de diciembre de 2026: CONDUSEF (Proteja su Dinero, fondo de emergencia, sep 2024: 3 a 6 meses de gastos,
  // más si hay dependientes o ingreso variable; qué sí y qué no; cuenta separada, de fácil acceso, baja volatilidad y bajas
  // comisiones; depósitos automáticos; retomar la meta si lo usas), LPAB art. 11 (IPAB, 400 mil UDIS por persona por banco),
  // Ley de Ahorro y Crédito Popular art. 105 (Sofipos, 25 mil UDIS por persona por sociedad), valor de la UDI del DOF al
  // 18-12-2026 (8.985071) y la guía oficial de cetesdirecto (desde 100 pesos, sin comisiones, cuenta bancaria propia,
  // BONDDIA con disponibilidad diaria y tasa variable). Sin tasas actuales ni nombres de bancos o Sofipos. No encontramos en
  // fuente oficial en cuánto tiempo llega un retiro de BONDDIA: se dice así. Los escalones, la tabla de meses según tu
  // situación, el reparto entre dos lugares y el orden frente a las deudas son consejo nuestro y se presentan como tal.
  {
    slug: S.fondo, llamado: 'claraFondo', actualizado: '2026-12-18', actualizadoTxt: 'diciembre de 2026',
    titulo: 'Fondo de emergencia: cuánto debe ser y dónde guardarlo',
    descripcion: 'Calcula de cuánto debe ser tu fondo de emergencia, elige dónde guardarlo con protección oficial y arma un plan para juntarlo aunque ganes poco.',
    h1: 'Fondo de emergencia: de cuánto debe ser, dónde guardarlo y cómo juntarlo aunque ganes poco',
    lead: 'Tu fondo de emergencia debe cubrir de tres a seis meses de tus gastos básicos, según CONDUSEF, y tiene que estar en un lugar regulado, aparte de tu dinero diario y del que puedas sacarlo rápido. Si hoy no tienes nada, empieza con la meta de un mes. Aquí lo calculas con tus números, comparas dónde guardarlo y armas el plan, con tu aguinaldo como primer depósito.',
    secciones: [
      { h2: '¿Qué es un fondo de emergencia y para qué sirve?', html: caja('Lo esencial', ul([
          'Es dinero apartado <b>solo para imprevistos necesarios</b>: perder el trabajo, una consulta o medicina urgente, una reparación que no puede esperar.',
          'CONDUSEF recomienda que equivalga a <b>tres a seis meses de tus gastos mensuales</b>, y más si alguien depende de ti o tu ingreso cambia cada mes.',
          'Guárdalo en una <b>institución regulada</b>, en una cuenta aparte, sin comisiones altas y de la que puedas sacarlo pronto.',
          'Si lo usas, <b>vuelve a llenarlo</b> antes de ahorrar para otra cosa.',
        ]))
        + p('CONDUSEF lo define como un ahorro específico para cubrir gastos imprevistos, y explica para qué existe: para que una emergencia no te obligue a usar tu ahorro de largo plazo, endeudarte con la tarjeta o pedir prestado. Su encuesta ENSAFI 2023 encontró que el <b>34.6 %</b> de las personas se sentía poco o nada preparado para un gasto imprevisto.')
        + p('Consejo nuestro para saber si algo es emergencia: tiene que ser <b>inesperado, necesario y urgente</b> a la vez. Si le falta una de las tres, se paga con otro ahorro.')
        + tabla(['Sí es emergencia', 'No es emergencia'], [
          ['Te quedas sin trabajo o te bajan las horas.', 'Una oferta que «solo dura hoy».'],
          ['Consulta, estudios o medicinas que no puedes posponer.', 'Regalos, posadas o el viaje de fin de año: tienen fecha y se planean.'],
          ['Se descompone lo que usas para trabajar o estudiar: el celular, la bici, la laptop.', 'Cambiar de celular porque salió uno nuevo.'],
          ['Una fuga o una reparación urgente donde vives.', 'Ropa, una consola o un concierto (CONDUSEF los pone como ejemplo de lo que no va).'],
          ['Un viaje urgente por un familiar enfermo.', 'Prestarle a alguien o entrar a una tanda.'],
        ]) },

      { h2: '¿De cuánto debe ser un fondo de emergencia?', html: p('Se calcula con tus <b>gastos básicos</b> del mes, no con lo que ganas. Suma solo lo que tendrías que seguir pagando aunque mañana te quedaras sin ingreso: renta o lo que aportas en casa, comida, transporte, servicios, celular y el pago mínimo de tus deudas. Deja fuera salidas, suscripciones y antojos.')
        + p('CONDUSEF recomienda de tres a seis meses de esos gastos y aclara que no es una regla fija. Esta tabla es consejo nuestro para elegir tu meta:')
        + tabla(['Tu situación', 'Meta de tu fondo'], [
          ['Vives con tu familia, estudias y casi no tienes gastos fijos', '<b>Un mes</b> de tus gastos propios, para empezar.'],
          ['Tienes sueldo fijo y nadie depende de ti', '<b>Tres meses</b>.'],
          ['Rentas sola o solo, o pagas la mayor parte de la casa', '<b>De tres a seis meses</b>.'],
          ['Trabajas por tu cuenta, por comisión o tu ingreso cambia cada mes', '<b>Seis meses o más</b>; CONDUSEF pone de ejemplo a quien trabaja como freelance.'],
          ['Alguien depende de ti (hijos, papás)', '<b>Seis meses o más</b>, con los gastos de toda la casa.'],
        ])
        + ejemplo('Dani tiene 21 años, renta un cuarto y gana $9,000 al mes. ¿De cuánto debe ser su fondo?', ul([
          'Gastos básicos: renta $2,400 + comida $2,000 + transporte $900 + servicios $400 + celular $300 = <b>$6,000</b> al mes.',
          'Primer escalón, un mes: <b>$6,000</b>.',
          'Meta completa, tres meses: 3 × $6,000 = <b>$18,000</b>.',
          'Si algún día trabaja por su cuenta, seis meses: 6 × $6,000 = <b>$36,000</b>.',
        ])) },

      { h2: '¿Cómo ahorrar para un fondo de emergencia si gano poco?', html: p('La meta completa asusta, así que pártela en escalones. Este plan sigue los pasos que propone CONDUSEF (monto, plazo, depósitos automáticos y revisión); los escalones son consejo nuestro:')
        + ol([
          ['Abre un lugar solo para el fondo', 'Una cuenta o subcuenta aparte, sin tarjeta en tu cartera si se puede. Lo que no ves, no se gasta.'],
          ['Haz el primer depósito con un ingreso extra', 'Aguinaldo, prima vacacional, un bono, lo que te regalan en diciembre. Es el empujón que más se nota.'],
          ['Programa un depósito fijo el día de pago', 'Una transferencia automática cada quincena, aunque sea poco. CONDUSEF recomienda depósitos automáticos o recordatorios.'],
          ['Primer escalón: un mes de gastos', 'Cuando lo tengas, ya puedes con la mayoría de los imprevistos chicos sin tarjeta.'],
          ['Segundo escalón: tres meses', 'Sigue con el mismo depósito. Si te suben el sueldo, sube el depósito antes de subir tus gastos.'],
          ['Revisa cada seis meses', 'Si tus gastos cambiaron (te mudaste, ahora pagas más), recalcula la meta.'],
        ])
        + ejemplo('Dani recibe en diciembre su aguinaldo de 15 días. ¿Cuánto tarda en juntar su fondo?', ul([
          'Aguinaldo: $9,000 ÷ 30 × 15 = <b>$4,500</b>. Pone $3,000 en el fondo y deja $1,500 para regalos y enero.',
          'Desde enero aparta $750 cada quincena: 2 × $750 = <b>$1,500</b> al mes.',
          'Primer escalón: ($6,000 − $3,000) ÷ $1,500 = <b>2 meses</b>. Lo completa a fines de febrero.',
          'Meta de tres meses: ($18,000 − $3,000) ÷ $1,500 = <b>10 meses</b>. La completa a fines de octubre.',
        ]))
        + p(`Si no sabes de dónde sacar el depósito de cada quincena, empieza por ${a(r(S.presupuesto), 'hacer tu presupuesto')}: ahí aparece el dinero que se va en gastos hormiga. Y si apenas vas a cobrar el aguinaldo, revisa ${a(r(S.aguinaldo), 'cuánto te toca')} antes de repartirlo.`) },

      { h2: '¿Dónde guardar mi fondo de emergencia?', html: p('CONDUSEF pide cuatro cosas: que esté en una <b>institución financiera</b>, que sea de <b>fácil acceso</b>, que esté <b>separado</b> de tus cuentas de diario y que tenga <b>baja volatilidad</b> (nada de acciones ni instrumentos que suben y bajan) con <b>pocas o ninguna comisión</b>. Así se comparan las opciones:')
        + tabla(['Dónde', 'Protección oficial', 'Qué tan rápido lo sacas', '¿Sirve para el fondo?'], [
          ['Cuenta de ahorro o de débito en un banco', 'El IPAB garantiza hasta <b>400 mil UDIS</b> por persona en cada banco (Ley de Protección al Ahorro Bancario, artículo 11), unos 3.59 millones de pesos.', 'Al momento, con tarjeta o transferencia.', 'Sí. Revisa que no cobre comisión por saldo mínimo.'],
          ['Cuenta de ahorro en una Sofipo autorizada', 'Su Fondo de Protección cubre hasta <b>25 mil UDIS</b> por persona en cada sociedad (Ley de Ahorro y Crédito Popular, artículo 105), unos 224 mil pesos.', 'Depende de la cuenta: unas son a la vista y otras a plazo.', 'Sí, si es a la vista y tu saldo no pasa esa protección.'],
          ['BONDDIA en cetesdirecto', 'Es un fondo de inversión en instrumentos del gobierno, del programa de Hacienda y Nacional Financiera. No es un depósito bancario, así que el IPAB no aplica.', 'Disponibilidad diaria; el dinero regresa a tu cuenta bancaria.', 'Sí, para la parte que no necesitas al instante.'],
          ['Efectivo en casa', 'Ninguna.', 'Al momento.', 'Solo un poco. Se pierde, se roba y se gasta sin darte cuenta.'],
          ['Inversión a plazo fijo', 'Depende de dónde.', 'Hasta que vence.', 'No, si no la puedes sacar antes.'],
          ['Tanda, Afore, criptomonedas o acciones', 'Ninguna pensada para emergencias.', 'La tanda, hasta tu turno; la Afore es para tu retiro; cripto y acciones suben y bajan de precio.', 'No.'],
        ], 'Pesos calculados con el valor de la UDI del 18 de diciembre de 2026 (8.985071 pesos, publicado en el DOF). La UDI sube con la inflación, así que la protección en pesos también.')
        + p(`De cetesdirecto, la guía oficial del programa dice que puedes invertir <b>desde 100 pesos</b>, que no cobra comisiones por abrir la cuenta, invertir ni retirar, y que necesitas una <b>cuenta bancaria a tu nombre</b> (CLABE o débito), que es a donde regresa tu dinero. El rendimiento de BONDDIA cambia, no es fijo. No encontramos en fuente oficial en cuántas horas llega un retiro, así que revísalo en cetesdirecto antes de meter ahí todo tu fondo. Para abrir tu cuenta, sigue ${a(r(S.cetes), 'cómo invertir en Cetes Directo paso a paso')}.`)
        + p('Consejo nuestro: reparte el fondo en <b>dos lugares</b>. Una parte, la que cubriría las primeras dos semanas, en una cuenta de débito aparte que puedas usar de inmediato. El resto, donde te dé un rendimiento sin perder liquidez. Compara siempre la <b>GAT Real</b>, que según Banco de México es el rendimiento descontando la inflación: si es negativa, tu fondo pierde valor.')
        + ejemplo('Dani ya juntó sus $18,000. ¿Cómo los reparte?', ul([
          'En una cuenta de débito aparte, medio mes de gastos: $6,000 ÷ 2 = <b>$3,000</b>.',
          'En la opción con rendimiento: $18,000 − $3,000 = <b>$15,000</b>.',
          'Los dos montos quedan muy por debajo de la protección de un banco o de una Sofipo autorizada.',
        ])) },

      { h2: '¿Cómo saber si una Sofipo o una app es segura para mi fondo?', html: p('Antes de depositar, revisa esto (la lista es consejo nuestro, con lo que dicen las leyes citadas):')
        + ol([
          ['Que exista y esté autorizada', 'Búscala por su nombre legal en el Registro de Prestadores de Servicios Financieros (SIPRES) de CONDUSEF. Una app bonita no es una institución: fíjate quién está detrás.'],
          ['Qué tipo de institución es', 'Si es banco, la protege el IPAB; si es Sociedad Financiera Popular autorizada por la CNBV, su Fondo de Protección. Si no es ninguna de las dos, tu dinero no tiene esa protección.'],
          ['Que la cuenta sea a la vista', 'Que puedas retirar cuando quieras, sin esperar un plazo ni pagar penalización.'],
          ['Que no prometa de más', `Un rendimiento muy alto «garantizado» es una alerta. Si te contactan por redes o WhatsApp para invertir, lee ${a(r(S.fraude), 'cómo detectar un fraude por WhatsApp')} antes de mandar un peso.`],
        ]) },

      { h2: '¿Cuándo usar el fondo de emergencia y cómo volver a llenarlo?', html: p('Úsalo sin culpa cuando la emergencia pasa la prueba de inesperado, necesario y urgente: para eso lo juntaste. Pagar una emergencia con tarjeta y dejar el fondo intacto sale más caro, porque la tarjeta cobra intereses y tu fondo casi no rinde.')
        + p('Después, CONDUSEF recomienda <b>retomar la meta</b> en cuanto puedas. Consejo nuestro: pausa los otros ahorros (el viaje, el celular nuevo) y manda ese dinero al fondo hasta que regrese a donde estaba.')
        + ejemplo('A Dani se le rompe el celular que usa para trabajar y la reparación cuesta $2,400. ¿En cuánto recupera el fondo?', ul([
          'Saca $2,400 de los $3,000 de su cuenta de débito y repone esa cuenta desde la parte con rendimiento.',
          'Con su depósito de $1,500 al mes: $2,400 ÷ $1,500 = <b>1.6 meses</b>. En dos meses su fondo vuelve a estar completo.',
        ])) },

      { h2: '¿Primero el fondo de emergencia o pagar mis deudas?', html: p('Consejo nuestro: las dos cosas, en este orden. Sin un colchón, cualquier imprevisto termina otra vez en la tarjeta y la deuda no baja nunca.')
        + ol([
          ['Junta un fondo inicial', 'Un mes de gastos básicos, o lo que puedas en dos o tres meses. Mientras, paga al menos el mínimo de todo para no caer en atraso.'],
          ['Ataca la deuda más cara', 'Todo lo extra va a la deuda con la tasa más alta, casi siempre la tarjeta de crédito.'],
          ['Termina tu fondo', 'Cuando la deuda cara esté pagada, manda ese mismo monto al fondo hasta llegar a tres meses.'],
        ])
        + p(`Si ya no alcanzas ni el mínimo, empieza por ${a(r(S.deudas), 'nuestra guía para salir de deudas')}.`) },

      { h2: 'Errores comunes con el fondo de emergencia', html: tabla(['Error', 'Qué hacer en su lugar'], [
          ['Guardarlo en la misma cuenta donde te pagan', 'Una cuenta aparte. Si está a la mano, se va en antojos.'],
          ['Esperar a «tener de dónde» para empezar', 'Empieza con un depósito chico fijo cada quincena. Lo que importa al principio es el hábito.'],
          ['Invertirlo en algo que sube y baja', 'El fondo es para tenerlo completo el día que lo necesites. Lo que busca rendimiento alto va en otro ahorro.'],
          ['Usarlo para algo planeado', 'Regalos, inscripciones o vacaciones tienen fecha: ahórralos aparte, con su propia meta.'],
          ['Prestarlo', 'Si alguien de tu familia tiene una emergencia, decide cuánto podrías perder sin quedarte tú sin colchón.'],
          ['No recalcular', 'Si te mudas o cambian tus gastos, tu meta cambia. Revísala cada seis meses.'],
        ])
        + p('Haz tu cuenta hoy: suma tus gastos básicos, multiplica por tres y decide cuánto apartas esta quincena. Si tienes un amigo que acaba de cobrar su aguinaldo, mándale esta guía.') },
    ],
    faq: [
      { p: '¿De cuánto debe ser un fondo de emergencia?', r: 'CONDUSEF recomienda que equivalga a tres a seis meses de tus gastos mensuales, y más si alguien depende de ti o tu ingreso es variable. Si hoy no tienes nada, empieza con la meta de un mes.' },
      { p: '¿Cuántos meses debe tener un fondo de emergencia?', r: 'Entre tres y seis meses de tus gastos básicos, según CONDUSEF. Tres suelen bastar si tienes sueldo fijo y nadie depende de ti; seis o más si trabajas por tu cuenta o mantienes a alguien.' },
      { p: '¿Dónde guardar mi fondo de emergencia?', r: 'En una institución regulada, en una cuenta aparte, de fácil acceso y sin comisiones altas. Los depósitos en bancos los protege el IPAB hasta 400 mil UDIS por persona; en una Sofipo autorizada, su Fondo de Protección cubre hasta 25 mil UDIS.' },
      { p: '¿Conviene tener el fondo de emergencia en Cetes?', r: 'BONDDIA, el fondo con disponibilidad diaria de cetesdirecto, puede servir para la parte que no necesitas al instante, porque se puede retirar y su rendimiento es variable. En los Cetes a plazo recibes tu dinero completo con intereses al vencimiento, así que no conviene tener ahí todo el fondo.' },
      { p: '¿Qué es un fondo de emergencia familiar?', r: 'Es el mismo fondo, pero calculado con los gastos básicos de toda la casa. CONDUSEF señala que si hay dependientes económicos conviene juntar más de tres a seis meses de gastos.' },
    ],
    fuentes: [F.condusefEmergencia, F.lpab, F.lacp, F.dofUdi, F.cetesAprende, F.banxicoGat],
    relacionadas: [S.ahorro, S.aguinaldo, S.deudas],
  },

  // =============== 11. Cuánto me descuentan de ISR e IMSS: recibo de nómina (guía; Clara) ===============
  // Revisada el 15 de diciembre de 2026: tarifa mensual del artículo 96 (Anexo 8 RMF 2026, apartado V), decreto del
  // subsidio para el empleo 2026 (DOF 31-12-2025: 15.02 % de la UMA mensual, tope de 11,492.66 pesos, ÷ 30.4 para
  // periodos menores a un mes), UMA 2026 (INEGI: 117.31 diarios, 3,566.22 mensuales), LISR (arts. 93-XIV, 96, 97 y 99-III),
  // LSS (cuotas del trabajador: 0.375 % art. 25, 0.25 % art. 107, 0.625 % art. 147 y 1.125 % art. 168; art. 36, salario
  // mínimo; art. 27, salario base de cotización), LFT (arts. 76, 80, 87 y 110) y CONASAMI (salario mínimo 2027).
  // La cuota obrera del excedente de 3 UMA (art. 106 y transitorios) no se cuantifica: la página del IMSS estaba en
  // mantenimiento y no la pudimos confirmar; los ejemplos de IMSS quedan por debajo de 3 UMA. El factor de integración
  // 1.0493 se presenta como aproximación para prestaciones mínimas del primer año. Sin cifras de 2027 que no estén publicadas.
  {
    slug: S.nomina, llamado: 'claraNomina', actualizado: '2026-12-15', actualizadoTxt: 'diciembre de 2026',
    titulo: 'Cuánto me descuentan de ISR e IMSS: lee tu recibo de nómina',
    descripcion: 'Calcula cuánto te descuentan de ISR e IMSS, lee cada renglón de tu recibo de nómina y reclama un descuento que no te corresponde.',
    h1: 'Cuánto me descuentan de ISR e IMSS: cómo leer tu recibo de nómina y calcular tu sueldo neto',
    lead: 'Si ganas el salario mínimo, no te deben descontar ISR ni IMSS. Si ganas más, el ISR sale de una tabla oficial del SAT, se le resta el subsidio para el empleo si ganas poco, y el IMSS se lleva alrededor del 2.4 % de tu salario. Aquí tienes cuánto te retienen si ganas de 10 a 25 mil al mes, cómo leer tu recibo y qué hacer si algo no cuadra.',
    secciones: [
      { h2: '¿Cuánto me descuentan de ISR si gano 10, 15 o 20 mil?', html: caja('Lo esencial', ul([
          'Tu recibo tiene dos columnas: <b>percepciones</b> (lo que ganas) y <b>deducciones</b> (lo que te quitan). La resta es tu <b>neto</b>, lo que te llega.',
          'Si en el mes solo ganas el salario mínimo, la ley dice que <b>no te retienen ISR</b> y que tu patrón paga tu parte del IMSS.',
          'Si ganas hasta 11,492.66 pesos al mes, el <b>subsidio para el empleo</b> baja tu ISR. Si pasas ese tope por poco, lo pierdes completo.',
          'Solo te pueden descontar lo que permite el artículo 110 de la Ley Federal del Trabajo. Un descuento que no reconoces se reclama por escrito.',
        ]))
        + p('El ISR de tu sueldo se calcula con la <b>tarifa del artículo 96</b> de la Ley del ISR, que el SAT publica en el Anexo 8 de la Resolución Miscelánea. Funciona por escalones: a tu ingreso del mes le restas el límite inferior de tu escalón, al resultado le aplicas el porcentaje y le sumas una cuota fija.')
        + tabla(['Si ganas al mes (bruto, sin deducciones)', 'Cuota fija', 'Porcentaje sobre lo que pase del límite inferior'], [
          ['De 844.60 a 7,168.51 pesos', '16.22', '6.40 %'],
          ['De 7,168.52 a 12,598.02 pesos', '420.95', '10.88 %'],
          ['De 12,598.03 a 14,644.64 pesos', '1,011.68', '16.00 %'],
          ['De 14,644.65 a 17,533.64 pesos', '1,339.14', '17.92 %'],
          ['De 17,533.65 a 35,362.83 pesos', '1,856.84', '21.36 %'],
          ['De 35,362.84 a 55,736.68 pesos', '5,665.16', '23.52 %'],
        ], 'Renglones de la tarifa mensual 2026 que más aplican a sueldos de jóvenes. La tabla completa tiene 11 renglones y llega hasta 35 %. Si te pagan por quincena o por semana, tu empresa usa la tarifa de ese periodo, que viene en el mismo Anexo 8.')
        + ejemplo('¿Cuánto ISR te retienen al mes con la tarifa 2026, según tu sueldo bruto?', tabla(['Sueldo bruto al mes', 'Cuenta', 'ISR retenido al mes'], [
          ['$10,000', '$420.95 + ($10,000 − $7,168.52) × 10.88 % = $729.02, menos subsidio de $535.65', '<b>$193.37</b>'],
          ['$12,000', '$420.95 + ($12,000 − $7,168.52) × 10.88 %', '<b>$946.62</b>'],
          ['$15,000', '$1,339.14 + ($15,000 − $14,644.65) × 17.92 %', '<b>$1,402.82</b>'],
          ['$18,000', '$1,856.84 + ($18,000 − $17,533.65) × 21.36 %', '<b>$1,956.45</b>'],
          ['$20,000', '$1,856.84 + ($20,000 − $17,533.65) × 21.36 %', '<b>$2,383.65</b>'],
          ['$25,000', '$1,856.84 + ($25,000 − $17,533.65) × 21.36 %', '<b>$3,451.65</b>'],
        ], 'Solo sueldo fijo, sin bonos, horas extra ni aguinaldo en ese mes. Tu recibo puede variar unos pesos por redondeos o por cómo cuenta los días tu empresa.')) },

      { h2: '¿Cómo leer mi recibo de nómina?', html: p('Tu recibo de nómina es una factura electrónica (CFDI) que tu patrón está obligado a darte cada vez que te paga (artículo 99, fracción III, de la Ley del ISR). También sirve como prueba de pago ante la ley laboral, así que guárdalos todos. Estos son los renglones que importan:')
        + tabla(['Lo que dice', 'Qué significa', 'Qué revisar'], [
          ['Sueldo o salario', 'Lo que ganas por los días pagados, antes de descuentos.', 'Que los días pagados sean los que trabajaste (15 en una quincena, 7 en una semana).'],
          ['Otras percepciones', 'Horas extra, bonos, prima vacacional, aguinaldo, premios de puntualidad o asistencia.', 'Que aparezcan las que te prometieron. Cada una suma para el ISR, salvo las partes exentas.'],
          ['ISR', 'El impuesto que tu patrón te retiene y paga al SAT por ti.', 'Que cuadre con la tabla de arriba, más o menos.'],
          ['Subsidio para el empleo', 'Lo que se resta de tu ISR si ganas poco. A veces aparece como renglón aparte.', 'Si ganas menos de 11,492.66 pesos al mes y no aparece, pregunta.'],
          ['IMSS o cuota obrera', 'Tu parte de las cuotas del Seguro Social.', 'Que exista: si te descuentan IMSS, deberías estar dado de alta. Si no aparece nada y ganas más del mínimo, pregunta si estás asegurado.'],
          ['SBC o SDI', 'Salario base de cotización: tu salario diario más la parte proporcional de aguinaldo, prima vacacional y otras prestaciones.', 'Que sea un poco mayor que tu salario diario. Con él se calcula tu IMSS y, después, tu pensión.'],
          ['Folio fiscal (UUID)', 'El número único del recibo ante el SAT.', 'Con él puedes verificar que el recibo es real y se registró.'],
          ['RFC, CURP y NSS', 'Tus datos fiscales y tu número de seguridad social.', 'Que estén bien escritos. Un error aquí puede hacer que tus semanas cotizadas no se registren a tu nombre.'],
        ], 'Los nombres exactos cambian según el sistema de nómina de tu empresa.')
        + p(`Consejo nuestro: descarga tus recibos del SAT cada mes o, al menos, cada que cambies de trabajo. En ${ext('https://verificacfdi.facturaelectronica.sat.gob.mx/', 'el verificador de facturas del SAT')} puedes comprobar con el folio fiscal que tu recibo existe.`) },

      { h2: '¿Cómo calcular mi sueldo neto mensual?', html: p('Sigue estos pasos con tu sueldo bruto mensual. Si te pagan por quincena, haz la cuenta del mes y divide el resultado entre dos para tener una idea; tu recibo real usará la tarifa quincenal.')
        + ol([
          ['Ubica tu escalón', 'Busca en la tabla en qué renglón cae tu sueldo bruto mensual.'],
          ['Calcula el ISR', 'Resta el límite inferior, multiplica por el porcentaje y suma la cuota fija.'],
          ['Resta el subsidio, si te toca', 'Si tu ingreso del mes es de hasta 11,492.66 pesos, el subsidio de 2026 es el 15.02 % de la UMA mensual (la UMA mensual vale 3,566.22 pesos). Se resta del ISR y, si el subsidio es mayor, tu ISR queda en cero.'],
          ['Calcula tu IMSS', 'Saca tu salario base de cotización y multiplícalo por 2.375 %, que es la suma de las cuotas del trabajador en la Ley del Seguro Social (0.25 % + 0.375 % + 0.625 % + 1.125 %). Si tu salario base pasa de 3 UMA diarias, hay una cuota extra pequeña sobre lo que pase de ese tope.'],
          ['Resta todo de tu bruto', 'Bruto menos ISR menos IMSS menos otros descuentos (crédito INFONAVIT, FONACOT, pensión alimenticia) es tu neto.'],
        ])
        + ejemplo('Mariana tiene 22 años, es su primer año en una empresa con prestaciones de ley y gana $10,000 al mes. ¿Cuánto le llega?', ul([
          'Salario diario: $10,000 ÷ 30.4 = <b>$328.95</b>.',
          'ISR antes del subsidio: $420.95 + ($10,000 − $7,168.52) × 10.88 % = <b>$729.02</b>.',
          'Subsidio para el empleo 2026: $3,566.22 × 15.02 % = <b>$535.65</b>.',
          'ISR que le retienen: $729.02 − $535.65 = <b>$193.37</b>.',
          'Salario base de cotización aproximado: $328.95 × 1.0493 = <b>$345.17</b> al día (el 1.0493 suma 15 días de aguinaldo y la prima vacacional de 25 % sobre 12 días de vacaciones, repartidos en el año).',
          'IMSS: $345.17 × 2.375 % = $8.20 al día; en un mes de 30 días, 30 × $8.20 = <b>$246.00</b>.',
          'Neto: $10,000 − $193.37 − $246.00 = <b>$9,560.63</b>.',
        ]))
        + p('El 1.0493 es una aproximación nuestra con las prestaciones mínimas del primer año (artículos 76, 80 y 87 de la Ley Federal del Trabajo). Si tu empresa te da más, tu IMSS será un poco mayor.') },

      { h2: '¿Qué es el subsidio al empleo y cuándo lo pierdes?', html: p('Es un apoyo del gobierno que se resta de tu ISR. Es una cantidad fija al mes: para 2026 el decreto publicado en el DOF el 31 de diciembre de 2025 la fijó en el <b>15.02 % del valor mensual de la UMA</b>, para quien gana <b>hasta 11,492.66 pesos al mes</b>. Si te pagan por quincena o semana, se divide entre 30.4 y se multiplica por los días pagados.')
        + p('El detalle que casi nadie te explica: el subsidio no baja poco a poco. Si tu ingreso del mes pasa el tope aunque sea por un peso, <b>lo pierdes completo</b>. Por eso un aumento pequeño puede dejarte con menos dinero.')
        + ejemplo('Luis gana $11,400 al mes y le ofrecen subir a $11,600. ¿Le conviene? (Solo ISR, sin contar el IMSS.)', ul([
          'Con $11,400: ISR de $420.95 + ($11,400 − $7,168.52) × 10.88 % = $881.34, menos subsidio de $535.65 = <b>$345.69</b>. Le quedan $11,400 − $345.69 = <b>$11,054.31</b>.',
          'Con $11,600: ISR de $420.95 + ($11,600 − $7,168.52) × 10.88 % = <b>$903.10</b>, ya sin subsidio. Le quedan $11,600 − $903.10 = <b>$10,696.90</b>.',
          'Con el «aumento» recibe $11,054.31 − $10,696.90 = <b>$357.41 menos</b> al mes.',
          'Para quedar igual que antes necesitaría unos $12,000: $12,000 − $946.62 = <b>$11,053.38</b>.',
        ]))
        + p(`Consejo nuestro: si te ofrecen un aumento y hoy ganas cerca del tope, haz esta cuenta antes de aceptar y negocia que el nuevo sueldo lo pase con holgura. Lo explicamos con más calma en ${a(r(S.presupuesto), 'cómo hacer un presupuesto personal')}, porque tu presupuesto se arma con el neto, no con el bruto.`) },

      { h2: '¿Por qué me descuentan tanto de ISR?', html: p('Si un recibo trae mucho más ISR que otros, casi siempre es por una de estas razones:')
        + ul([
          '<b>Ese periodo cobraste algo extra.</b> Horas extra, bonos, comisiones o la parte gravada del aguinaldo se suman a tu sueldo y pueden subirte de escalón. El aguinaldo está exento solo hasta 30 UMA (artículo 93 de la Ley del ISR); lo que pase de ahí paga impuesto. Lo explicamos en la guía del aguinaldo.',
          '<b>Pasaste el tope del subsidio.</b> Con un aumento, un bono o un mes con más días pagados, tu ingreso pudo rebasar los 11,492.66 pesos y perdiste el subsidio completo.',
          '<b>Te pagaron días de más o de menos.</b> Revisa los días pagados y las faltas: un error ahí cambia todo el cálculo.',
        ])
        + p('La buena noticia: al cerrar el año, tu patrón hace tu <b>cálculo anual</b> (artículo 97 de la Ley del ISR). Si te retuvieron de más, la diferencia se te compensa en la retención de diciembre y las siguientes. Ojo: si entraste a trabajar después del 1 de enero, saliste antes del 1 de diciembre o ganaste más de 400 mil pesos en el año, tu patrón no hace ese cálculo y, si quieres recuperar un saldo a favor, te toca presentar tu declaración anual ante el SAT en abril.') },

      { h2: '¿Qué descuentos me pueden hacer en la nómina?', html: p('La Ley Federal del Trabajo dice que <b>los descuentos al salario están prohibidos</b>, salvo los que enlista el artículo 110. Además del ISR y del IMSS, que mandan otras leyes, estos son los únicos permitidos:')
        + tabla(['Descuento', 'Límite que pone la ley'], [
          ['Deudas con tu patrón: anticipos de sueldo, pagos que te dieron de más, errores, pérdidas o compras de productos de la empresa', 'Lo que acuerden, sin pasar del 30 % de lo que ganas arriba del salario mínimo. La deuda no puede ser mayor a un mes de salario y <b>no puede cobrarte intereses</b> (artículo 111).'],
          ['Renta de una vivienda que te da la empresa', 'Hasta 15 % del salario.'],
          ['Crédito INFONAVIT', 'Lo que te toque pagar, aceptado por ti.'],
          ['Caja de ahorro o cooperativa', 'Solo si aceptaste por escrito, y sin pasar del 30 % de lo que ganas arriba del mínimo.'],
          ['Pensión alimenticia', 'Solo si la ordenó un juez.'],
          ['Cuota sindical', 'Si estás en un sindicato. Puedes pedir por escrito que no te la descuenten.'],
          ['Crédito FONACOT', 'Aceptado por ti, hasta 20 % del salario.'],
        ])
        + p('Las «multas» internas, por ejemplo, no están en la lista, y aun los descuentos permitidos tienen tope. Si te descuentan algo que no reconoces, haz esto:')
        + ol([
          ['Junta tus recibos', 'El del descuento y uno anterior para comparar.'],
          ['Pide la explicación por escrito', 'Un correo o mensaje a recursos humanos, con fecha. Así queda constancia.'],
          ['Si no te resuelven, acude a PROFEDET', 'La Procuraduría Federal de la Defensa del Trabajo orienta y representa gratis: 800 911 7877 o 800 717 2942.'],
        ])
        + caja('Mensaje para recursos humanos, para copiar', p('«Hola, [nombre]. En mi recibo de nómina del [periodo], con folio fiscal [primeros 8 caracteres del UUID], aparece un descuento de [concepto] por [monto] que no reconozco. ¿Me pueden explicar a qué corresponde y en qué documento lo autoricé? Si fue un error, les pido que se corrija en el siguiente pago. Gracias, [tu nombre, puesto y número de empleado].»')) },

      { h2: '¿Qué cambia en 2027?', html: p('La CONASAMI aprobó que el salario mínimo general suba de 315.04 a <b>348.12 pesos diarios</b> desde el 1 de enero de 2027 (en la Zona Libre de la Frontera Norte, a 462.91). Si ganas el mínimo, sigues sin retención de ISR y tu patrón sigue pagando tu IMSS.')
        + p('La UMA de 2027 y el subsidio para el empleo de 2027 todavía no se publicaban al revisar esta guía (el de 2026 salió el 31 de diciembre de 2025). Cuando salgan, actualizamos las cifras; mientras, compara tu primer recibo de enero con el último de diciembre.')
        + p('Guarda esta guía y revisa tu próximo recibo con la tabla de arriba. Si tienes un amigo que acaba de entrar a su primer trabajo, mándasela: entender el recibo desde el primer mes evita sorpresas.') },
    ],
    faq: [
      { p: '¿Cuánto me descuentan de ISR si gano el mínimo?', r: 'Nada. La Ley del ISR dice que no se retiene ISR a quien en el mes solo gana un salario mínimo, y la Ley del Seguro Social dice que en ese caso el patrón paga la cuota del trabajador.' },
      { p: '¿Cuánto me descuentan de ISR si gano 15000?', r: 'Con la tarifa mensual 2026, si ganas 15 mil pesos brutos al mes de sueldo fijo, te retienen alrededor de 1,402.82 pesos de ISR. Ya no te toca subsidio para el empleo porque pasas el tope de 11,492.66 pesos.' },
      { p: '¿Qué es el subsidio al empleo?', r: 'Un apoyo que se resta de tu ISR si ganas hasta 11,492.66 pesos al mes. En 2026 equivale al 15.02 % de la UMA mensual. Si tu ingreso pasa el tope, lo pierdes completo.' },
      { p: '¿Cuánto es el descuento del IMSS en la nómina?', r: 'Si tu salario base de cotización no pasa de 3 UMA diarias, es el 2.375 % de ese salario, que es la suma de las cuotas del trabajador en la Ley del Seguro Social. Si ganas el mínimo, lo paga tu patrón.' },
      { p: '¿Por qué me descuentan tanto de ISR?', r: 'Casi siempre porque ese periodo cobraste algo extra (bono, horas extra, aguinaldo), porque perdiste el subsidio al pasar el tope o por un error en los días pagados. Si te retuvieron de más, se corrige en el cálculo anual o en tu declaración anual.' },
    ],
    fuentes: [F.satAnexo8, F.dofSubsidio2026, F.uma, F.lisrNomina, F.lssCuotas, F.lftDescuentos, F.profedet, F.conasami2027],
    relacionadas: [S.presupuesto, S.aguinaldo, S.ahorro],
  },

  // =============== 10. Cómo saber si estoy en buró de crédito (guía; Clara) ===============
  // Revisada el 12 de diciembre de 2026: Ley para Regular las Sociedades de Información Crediticia (texto vigente, última
  // reforma DOF 24-01-2024; artículos 23, 24, 39 a 45 y 48), texto compilado de la Circular 27/2008 de Banxico (reglas
  // cuarta, quinta, décima y decimosegunda) y CONDUSEF (revista, enero de 2023; alerta de 2017 sobre páginas que ofrecen
  // borrarte). Sin montos en pesos fuera de ejemplos: los plazos de borrado y las tarifas van en UDIS, como en la norma.
  // El texto de reclamación para copiar, la lista para leer el reporte y los consejos para mejorar el historial son
  // consejo nuestro y se dice así. No se afirma nada sobre cómo se calcula ningún score (no hay fuente oficial).
  {
    slug: S.buro, llamado: 'claraBuro', actualizado: '2026-12-12', actualizadoTxt: 'diciembre de 2026',
    titulo: 'Cómo saber si estoy en buró de crédito y consultarlo gratis',
    descripcion: 'Pide tu reporte de buró de crédito gratis, revisa si tiene errores, reclámalos con un texto listo y sabe cuánto tarda en borrarse un atraso.',
    h1: 'Cómo saber si estoy en buró de crédito, consultarlo gratis y corregir errores',
    lead: 'Si alguna vez tuviste una tarjeta, un préstamo, un celular a plazos o una compra a crédito en una tienda, ya estás en el buró de crédito, y eso no es malo por sí solo. Para saber qué dice de ti, pide tu Reporte de Crédito Especial: es gratis una vez cada 12 meses por internet y te lo deben entregar en máximo 5 días hábiles. Aquí tienes los pasos, cómo leerlo, cómo reclamar un error y cuánto tarda en borrarse un atraso.',
    secciones: [
      { h2: '¿Cómo saber si estoy en buró de crédito?', html: caja('Lo esencial', ul([
          'Estar en el buró solo significa que tienes historial. Lo que importa es si dice que pagas a tiempo o con atraso.',
          'Pide tu reporte gratis en Buró de Crédito y en Círculo de Crédito: cada una guarda lo que le reportan, así que conviene revisar las dos.',
          'Si ves un crédito que no es tuyo o un dato mal, reclámalo: tienes dos reclamaciones gratis al año en cada sociedad.',
          'Nadie puede «borrarte del buró» a cambio de dinero. Quien te lo ofrezca te quiere estafar.',
        ]))
        + p('En México hay sociedades de información crediticia que guardan tu historial de pagos: las más conocidas son <b>Buró de Crédito</b> y <b>Círculo de Crédito</b>. Bancos, financieras, apps de préstamos y tiendas que venden a crédito les reportan cada mes cómo vas pagando.')
        + p('CONDUSEF lo aclara: <b>no es una lista negra</b>, y estas sociedades <b>no aprueban ni rechazan créditos</b>. Eso lo decide quien te presta, revisando tu historial.')
        + p('Si nunca has tenido ningún crédito, lo más probable es que no aparezcas. CONDUSEF explica que el historial se forma desde que solicitas un crédito.') },

      { h2: '¿Cómo consultar mi buró de crédito gratis?', html: p('La ley te da derecho a un <b>Reporte de Crédito Especial gratis cada 12 meses</b>, si lo pides por la página de internet de la sociedad, por correo electrónico o en su oficina de atención (artículo 41 y regla cuarta de Banxico). Te lo deben entregar en <b>máximo 5 días hábiles</b> (artículo 40).')
        + ol([
          ['Escribe tú la dirección oficial', `Entra a ${ext('https://www.burodecredito.com.mx/', 'burodecredito.com.mx')} y a ${ext('https://www.circulodecredito.com.mx/', 'circulodecredito.com.mx')} escribiendo la dirección, no desde un anuncio ni una liga que te mandaron por chat.`],
          ['Busca el Reporte de Crédito Especial', 'Es el reporte para personas. Si en la página ves otros productos con costo, no los necesitas para ver tu historial.'],
          ['Llena tus datos', 'Nombre completo, domicilio con código postal y tu CURP, tu RFC o tu fecha de nacimiento (regla quinta de Banxico).'],
          ['Contesta las preguntas de identidad', 'Si tienes tarjeta de crédito, te piden datos de una: el número de la cuenta, quién te la dio y tu límite de crédito. También si tienes crédito hipotecario o de auto. Si no tienes, contesta que no.'],
          ['Recibe y guarda tu reporte', 'Descárgalo o recíbelo por correo y guárdalo. Te va a servir para comparar el próximo año y como prueba si reclamas.'],
        ])
        + caja('Antes de empezar, ten a la mano', ul([
          'Tu CURP o tu RFC (con uno basta; también sirve tu fecha de nacimiento).',
          'Tu domicilio tal como lo diste al pedir tus créditos.',
          'Tu tarjeta de crédito y un estado de cuenta, si tienes: ahí vienen el número y el límite.',
          'Un correo al que sí entres.',
        ]))
        + p('Si ya pediste tu reporte gratis en los últimos 12 meses, el siguiente tiene costo. Por internet, la tarifa máxima es de <b>3 UDIS</b> (regla cuarta de Banxico); la UDI es una unidad que Banxico publica a diario, así que el monto en pesos cambia un poco.')
        + nota('¿No tienes tarjeta de crédito ni RFC? Igual puedes pedirlo: la regla de Banxico acepta la CURP o la fecha de nacimiento, y en las preguntas de tarjeta, hipoteca o auto contestas que no tienes.') },

      { h2: '¿Cómo leer tu reporte de buró de crédito?', html: p('La ley obliga a las sociedades a explicar su reporte y a publicar el significado de las claves que usan (artículo 40). Consejo nuestro: revísalo con esta lista, renglón por renglón.')
        + tabla(['Qué revisar', 'Qué buscar', 'Si algo está mal'], [
          ['Tus datos personales', 'Nombre, CURP o RFC, domicilios y fecha de nacimiento.', 'Un dato que no es tuyo puede indicar que te confunden con otra persona.'],
          ['Cada crédito', 'Quién te lo dio, tipo de crédito, fecha de apertura, límite y saldo.', 'Un crédito que nunca pediste puede ser un error o un robo de identidad. Reclama.'],
          ['Tu forma de pago', 'Si cada mes aparece al corriente o con atraso.', 'Un atraso que no tuviste: junta tus comprobantes y reclama.'],
          ['Créditos que ya pagaste', 'Que aparezcan liquidados o cerrados, con saldo en cero.', 'Si ya pagaste y sigue con saldo, reclama con tu carta de liquidación.'],
          ['Claves de observación', 'Abreviaturas junto a un crédito, por ejemplo cuando se pagó con descuento.', 'Busca su significado en la página de la sociedad. Si no corresponde, reclama.'],
        ], 'Las columnas y nombres exactos cambian según la sociedad; usa el instructivo que viene con tu reporte.')
        + p('Si te negaron un crédito por lo que dice tu reporte, quien te lo negó <b>está obligado a decírtelo y darte los datos de la sociedad</b> que emitió el reporte (artículo 39). Pídeselo y consulta ese reporte primero.') },

      { h2: '¿Qué hago si hay un error en mi buró de crédito?', html: p('Presenta una reclamación ante la sociedad que tiene el error. Se puede hacer por escrito, correo, internet, teléfono o correo electrónico (artículo 42), y <b>las dos primeras de cada año son gratis</b> (regla décima de Banxico).')
        + ol([
          ['Identifica el registro', 'Anota qué crédito está mal y qué está mal: que no es tuyo, el saldo, un atraso o que ya lo pagaste.'],
          ['Junta tus pruebas', 'Comprobantes de pago, carta de liquidación o estados de cuenta. Si no tienes, la ley te pide explicar por qué.'],
          ['Presenta la reclamación', 'En la página de la sociedad, en la sección de reclamaciones. Puedes objetar varios registros en la misma.'],
          ['Guarda tu número de control', 'La sociedad te lo tiene que dar para darle seguimiento (artículo 42).'],
          ['Espera la respuesta', 'La sociedad manda tu reclamación a quien te dio el crédito en 5 días hábiles y marca el registro como «registro impugnado». Quien te dio el crédito tiene 15 días naturales para responder. <b>Si no responde, la sociedad debe corregir el registro como lo pediste</b> (artículos 43 y 44).'],
        ])
        + caja('Texto de reclamación, para copiar', p('«Reclamo el registro del crédito otorgado por [nombre de la institución o tienda], número de cuenta terminación [últimos 4 dígitos], que aparece en mi Reporte de Crédito Especial del [fecha]. La información es incorrecta porque [no contraté ese crédito / lo liquidé el (fecha) / no tuve atraso en (mes)]. Adjunto [comprobante de pago / carta de liquidación / estado de cuenta]. Solicito que se [elimine el registro / se actualice el saldo a cero / se corrija el atraso].»'))
        + p('Si quien te dio el crédito dice que la información está bien, te tiene que mandar sus pruebas. Si no estás de acuerdo, puedes pedir que tu reporte incluya un texto tuyo de <b>hasta 200 palabras</b> con tu versión (artículo 45). También puedes reclamar a la institución ante CONDUSEF o, si es una tienda, ante PROFECO (artículo 48).') },

      { h2: '¿Cuánto tiempo dura el buró de crédito?', html: p('Tu historial no se borra completo: los pagos puntuales también se guardan, y eso te ayuda. Lo que se borra son los atrasos, según cuánto debías. Para atrasos ininterrumpidos, la ley cuenta <b>72 meses (6 años)</b> desde que se reportó el primer atraso (artículo 23). Los créditos chicos se borran antes, según las reglas de Banxico:')
        + tabla(['Saldo del crédito (sin intereses ni comisiones)', 'Se borra después de'], [
          ['Hasta 25 UDIS', '<b>12 meses</b>'],
          ['Más de 25 y hasta 500 UDIS', '<b>24 meses</b>'],
          ['Más de 500 y hasta 1,000 UDIS', '<b>48 meses</b>'],
          ['Más de 1,000 UDIS', '<b>72 meses</b>, desde el primer atraso'],
        ], 'Para créditos de hasta 1,000 UDIS, el plazo corre desde que se reportó como vencido o desde la última vez que se actualizó, lo que pase primero (regla decimosegunda de Banxico). Para pasarlo a pesos, multiplica por el valor de la UDI que publica Banxico.')
        + ejemplo('Andrea tiene 21 años. En marzo de 2025 dejó de pagar un préstamo de una app; el saldo, sin intereses, equivale a 400 UDIS. ¿Cuándo se borra el atraso?', ul([
            '400 UDIS está entre 25 y 500 UDIS: le toca el plazo de <b>24 meses</b>.',
            'Marzo de 2025 + 24 meses = <b>marzo de 2027</b>.',
            'Si en vez de 400 debiera 1,200 UDIS, el plazo sería de 72 meses: marzo de 2025 + 72 meses = <b>marzo de 2031</b>.',
          ]))
        + p('Hay excepciones: no se borra en el plazo normal si la deuda está en juicio, si el crédito es de <b>400 mil UDIS o más</b>, o si hay una sentencia por un delito patrimonial relacionado con el crédito (artículos 23 y 24).') },

      { h2: '¿Cómo salir del buró de crédito si ya pagué?', html: p('Pagar no te saca del buró, pero sí cambia lo que dice: CONDUSEF explica que tu historial <b>se actualiza por lo menos una vez al mes</b>, así que tu crédito debe aparecer liquidado. El atraso que tuviste se queda registrado hasta que se cumpla su plazo.')
        + ol([
          ['Pide tu comprobante', 'Al liquidar, pide una carta o constancia de que la deuda quedó pagada y guárdala.'],
          ['Revisa tu reporte uno o dos meses después', 'Consejo nuestro: dale tiempo a la actualización mensual y luego confirma que el saldo esté en cero.'],
          ['Si no se actualizó, reclama', 'Con tu carta de liquidación como prueba, como en la sección anterior.'],
        ])
        + p('Si pagaste con descuento (una quita o un convenio de finiquito), la ley dice que el crédito se marca como pagado con una <b>clave de observación</b> y se borra en el mismo plazo que el atraso (artículo 23). Lo explicamos en la guía de cómo salir de deudas.')
        + caja('Cuidado con quien promete borrarte', ul([
          '<b>Nadie puede borrarte del buró a cambio de dinero.</b> CONDUSEF lo ha alertado varias veces.',
          'El Buró de Crédito <b>no atiende por chat</b> y <b>no cobra deudas</b>, según CONDUSEF.',
          'No des tus datos en páginas que se parecen a las oficiales: escribe tú la dirección.',
        ])) },

      { h2: '¿Cómo mejorar mi historial crediticio?', html: p('Las sociedades no te califican como «bueno» o «malo»: cada institución lee tu historial con sus propios criterios. Lo que sí está en tus manos es lo que se reporta cada mes. Consejos nuestros:')
        + ul([
          '<b>Paga antes de la fecha límite, siempre.</b> Pon una alarma o activa el pago automático del mínimo como red de seguridad, y paga más que el mínimo cuando puedas.',
          '<b>Si ya vas atrasado, ponte al corriente o negocia antes de que pasen más meses.</b> Cada mes que sigues atrasado se reporta.',
          '<b>No pidas varios créditos al mismo tiempo</b> para ver cuál te aprueban. Mejor compara primero.',
          '<b>Si no tienes historial, empieza chico:</b> un crédito que puedas pagar completo cada mes, y úsalo poco.',
          '<b>Revisa tu reporte cada año</b> en las dos sociedades. Es gratis y así detectas un robo de identidad a tiempo.',
        ])
        + p('Pon hoy en tu calendario la fecha para pedir tu reporte gratis el próximo año. Y si conoces a alguien que tiene miedo de revisar su buró, mándale esta guía: saber qué dice es el primer paso para arreglarlo.') },
    ],
    faq: [
      { p: '¿Qué es el buró de crédito?', r: 'Es una sociedad de información crediticia: guarda tu historial de pagos de tarjetas, préstamos y compras a crédito. No es una lista negra ni aprueba créditos; quien te presta revisa tu historial y decide. En México también existe Círculo de Crédito.' },
      { p: '¿Cómo saber si estoy en buró de crédito gratis?', r: 'Pide tu Reporte de Crédito Especial en la página oficial de Buró de Crédito y de Círculo de Crédito. Es gratis una vez cada 12 meses por internet o correo electrónico, y te lo deben entregar en máximo 5 días hábiles.' },
      { p: '¿Cómo consultar mi buró de crédito si no tengo tarjeta de crédito?', r: 'Igual puedes pedirlo. Te piden nombre, domicilio y tu CURP, RFC o fecha de nacimiento; en las preguntas sobre tarjeta, hipoteca o auto contestas que no tienes.' },
      { p: '¿Cuánto tiempo dura el buró de crédito?', r: 'Los atrasos se borran según el saldo: hasta 25 UDIS, en 12 meses; hasta 500, en 24; hasta 1,000, en 48; y arriba de 1,000 UDIS, 72 meses después del primer atraso. Hay excepciones, como una deuda en juicio.' },
      { p: '¿Cómo salir del buró de crédito si ya pagué?', r: 'Pagar no borra el historial, pero tu crédito debe aparecer liquidado en la siguiente actualización mensual. El atraso se queda hasta que se cumple su plazo. Si no se actualizó, reclama con tu comprobante de pago.' },
    ],
    fuentes: [F.lrsicBuro, F.banxico27, F.condusefTemida, F.condusefBuro],
    relacionadas: [S.deudas, S.tarjeta, S.fraude],
  },

  // =============== 9. Fraude por WhatsApp (guía; sin producto) ===============
  // Revisada el 8 de diciembre de 2026: alerta de CONDUSEF sobre el modus operandi de los suplantadores (noviembre de 2026),
  // comunicado 090 de CONDUSEF (junio de 2026, herramienta «Consulta y Reporta» y alza de reclamaciones entre jóvenes de
  // 18 a 29 años), Portal de Fraudes Financieros, páginas de ayuda de WhatsApp (mensajes sospechosos, cuenta comprometida,
  // verificación en dos pasos), consejos de Meta (agosto de 2025), regla 3.4 de Banxico (cargos no reconocidos en tarjeta
  // de crédito), Ciberguía de la SSPC (088) y el acuerdo del DOF del Centro de Atención a Denuncias por Extorsión (089).
  // La palabra clave familiar, los guiones para copiar y el orden de los pasos son consejo nuestro y se dice así.
  {
    slug: S.fraude, llamado: 'tarjeta', actualizado: '2026-12-08', actualizadoTxt: 'diciembre de 2026',
    titulo: 'Fraude por WhatsApp: cómo saber si es estafa y qué hacer',
    descripcion: 'Aprende a detectar un fraude por WhatsApp en segundos, recupera tu cuenta si te la robaron y sabe a quién llamar si ya pagaste.',
    h1: 'Fraude por WhatsApp: cómo saber si es una estafa y qué hacer si ya caíste',
    lead: 'Casi todas las estafas por WhatsApp te piden una de tres cosas: dinero, un código o tus datos, y siempre con prisa. Si un mensaje junta prisa con cualquiera de esas tres, detente y verifica por otro canal antes de contestar. Aquí tienes las señales, las estafas más comunes en México, mensajes listos para copiar y qué hacer paso a paso si ya te robaron la cuenta o ya transferiste.',
    secciones: [
      { h2: '¿Cómo saber si es una estafa por WhatsApp?', html: caja('Lo esencial', ul([
          'Nunca compartas el código de 6 dígitos que te llega por SMS: con él se roban tu cuenta.',
          'Si alguien conocido te pide dinero desde un número nuevo, llámale al número de siempre antes de pagar.',
          'Ningún crédito legítimo te pide un depósito antes de prestarte.',
          'Si ya transferiste o diste datos, llama a tu banco ya, al número de tu tarjeta o de su app.',
        ]))
        + p('CONDUSEF lo resume así: <b>nada es tan urgente que debas resolverlo en menos de dos segundos</b>. La prisa es la herramienta principal del estafador, porque no te deja pensar ni verificar.')
        + p('Y no es cosa solo de adultos mayores. Entre enero y mayo de 2026, las reclamaciones por posible fraude ante CONDUSEF crecieron cerca de <b>20 % entre jóvenes de 18 a 29 años</b>.')
        + tabla(['Señal', 'Cómo se ve en el chat'], [
          ['Te apuran', '«Es urgente», «en 5 minutos se bloquea tu cuenta», «solo hoy».'],
          ['Te piden un código, NIP o contraseña', '«Te llegó un código por error, ¿me lo pasas?».'],
          ['Te piden dinero por adelantado', 'Para liberar un préstamo, un premio, un envío o un pago de trabajo.'],
          ['Número desconocido que dice ser alguien que conoces', '«Hola, soy yo, cambié de número».'],
          ['Te mandan una liga o una app', '«Entra aquí para aclarar el cargo» o «descarga esta app para cobrar».'],
          ['La oferta es demasiado buena', 'Mucho dinero por pocas horas de trabajo, premios de concursos en los que no participaste.'],
        ], 'Señales tomadas de CONDUSEF y del Servicio de ayuda de WhatsApp. Basta una para detenerte y verificar.') },

      { h2: '¿Cuáles son las estafas por WhatsApp más comunes?', html: tabla(['Estafa', 'Cómo funciona', 'Qué hacer'], [
          ['«Cambié de número»', 'Alguien se hace pasar por tu mamá, un amigo o tu jefe y te pide dinero por una emergencia.', 'Llama o haz videollamada al número que ya tenías guardado.'],
          ['El código de verificación', 'Te dicen que te mandaron un código por error y te lo piden. Con él abren tu WhatsApp en otro celular.', 'No lo compartas con nadie, ni con «soporte».'],
          ['Falso banco', 'Te avisan de un cargo que no reconoces y te piden datos o que entres a una liga para «cancelarlo».', 'Cuelga o no contestes; llama tú al número de tu tarjeta.'],
          ['Préstamo con anticipo', 'Usan el nombre y un logo parecido al de una financiera real y piden un depósito para «liberar» el crédito.', 'No deposites. Revisa la institución en el SIPRES de CONDUSEF.'],
          ['Trabajo fácil', 'Te pagan por dar likes o reseñas y luego piden un depósito para seguir o para cobrar.', 'Si para cobrar tienes que pagar, es estafa.'],
          ['Premio o depósito sorpresa', 'Ganaste algo o te depositaron por error y tienes que entrar a una liga o devolver dinero.', 'Si no participaste, no ganaste. No abras la liga.'],
          ['Grupo desconocido', 'Te agregan a un grupo de inversiones o de «ganancias» con gente que no conoces.', 'Sal del grupo y repórtalo.'],
        ])
        + ejemplo('Diego tiene 22 años y necesita $20,000 para arreglar su moto. Por WhatsApp le ofrecen un préstamo «aprobado sin buró» con el logo de una financiera conocida, pero antes le piden un depósito de apertura. ¿Cuánto pierde si paga?', ul([
            'Lo que le piden: 10 % de $20,000 = <b>$2,000</b>, a una cuenta a nombre de una persona.',
            'Lo que recibe: <b>$0</b>. CONDUSEF explica que en esta estafa suelen pedir alrededor del 10 % del crédito y luego desaparecen.',
            'Si después le inventan un «seguro» de $1,500 para liberar el dinero, la pérdida sube a $2,000 + $1,500 = <b>$3,500</b>.',
          ]))
        + p('CONDUSEF lo dice sin rodeos: <b>ninguna institución financiera te pide dinero para otorgarte un crédito</b>. Las comisiones de apertura se incluyen en los pagos y no se cobran antes de que recibas el préstamo.') },

      { h2: '¿Qué hago si un familiar me pide dinero desde un número nuevo?', html: p('Meta, la empresa dueña de WhatsApp, recomienda tres pasos: pausa, duda y verifica. Antes de transferir, llama o haz videollamada al número que esa persona usa de siempre. Si no contesta, pregúntale a alguien que esté con ella.')
        + p('Mientras tanto, puedes contestar algo así (guion nuestro, cópialo):')
        + caja('Para copiar', p('«Claro que te ayudo. Antes márcame tantito desde tu número de siempre o mándame una videollamada, que andan muchas estafas.»'))
        + p('Una persona real entiende y te marca. Un estafador pone pretextos: que no tiene saldo, que no puede hablar, que no hay tiempo. Consejo nuestro: acuerden en familia una palabra clave que solo ustedes sepan y pídanla siempre que alguien pida dinero por chat.') },

      { h2: '¿Por qué nunca debes compartir el código de verificación de WhatsApp?', html: p('El código de 6 dígitos que llega por SMS o llamada sirve para abrir tu cuenta en un celular nuevo. Quien lo tenga puede entrar a tu WhatsApp, escribirle a tus contactos como si fueras tú y pedirles dinero. CONDUSEF recomienda no compartir códigos de seguridad, contraseñas, NIP ni claves temporales, <b>aunque la solicitud parezca venir de personal autorizado</b>.')
        + p('Para que un código robado no baste, activa la verificación en dos pasos. Te toma dos minutos. Esta es la ruta que da la ayuda de WhatsApp para Android; en iPhone, Ajustes está en la barra de abajo:')
        + ol([
          ['Abre Ajustes', 'En los tres puntos de arriba, entra a Ajustes, luego a Cuenta y después a Verificación en dos pasos.'],
          ['Actívala', 'Toca la opción para activarla.'],
          ['Crea tu contraseña o PIN', 'Usa uno que no sea tu fecha de nacimiento ni el mismo de tu banco.'],
          ['Agrega un correo', 'Registra un correo al que sí tengas acceso, para recuperar la verificación si la olvidas.'],
        ]) },

      { h2: 'Me hackearon WhatsApp y piden dinero: ¿qué hago?', html: p('Estos son los pasos del Servicio de ayuda de WhatsApp para recuperar una cuenta comprometida, en el orden en que conviene hacerlos:')
        + ol([
          ['Vuelve a iniciar sesión con tu número', 'Abre WhatsApp en tu celular, ingresa tu número y escribe el código de 6 dígitos que te llegue. En cuanto lo haces, se cierra la sesión de la otra persona.'],
          ['Si te pide un PIN que no conoces', 'Significa que quien te robó la cuenta activó la verificación en dos pasos. WhatsApp indica que esperes 7 días y vuelvas a intentarlo.'],
          ['Si ya no tienes tu chip', 'Pide a tu compañía telefónica un chip de reposición con el mismo número.'],
          ['Avisa a tus contactos', 'WhatsApp recomienda avisar a familia y amigos, porque esa persona puede hacerse pasar por ti en chats y grupos. Hazlo por otra red, por SMS o desde el celular de alguien más.'],
          ['Activa la verificación en dos pasos', 'En cuanto recuperes la cuenta, para que no vuelva a pasar.'],
        ])
        + nota('WhatsApp advierte que reportar tu cuenta comprometida antes de intentar recuperarla puede hacer que la bloqueen. Primero intenta recuperarla.')
        + caja('Mensaje para tus contactos, para copiar', p('«Me robaron mi WhatsApp. Si les llega un mensaje mío pidiendo dinero o un código, no soy yo: no depositen ni contesten. Ya estoy recuperando la cuenta y les aviso cuando quede.»')) },

      { h2: 'Ya transferí o di mis datos: ¿cómo recuperar mi dinero de una estafa?', html: p('Actúa en minutos, no en días. Consejo nuestro sobre el orden:')
        + ol([
          ['Llama a tu banco', 'Al número de tu tarjeta, de su app o de su sitio oficial, nunca al que te dieron en el chat. Pide bloquear la tarjeta o la cuenta y reporta la operación.'],
          ['Pide un folio', 'Anota el folio, la fecha, la hora y el nombre de quien te atendió.'],
          ['Cambia tus claves', 'La de tu banca en línea y la de tu correo, sobre todo si las escribiste en una liga.'],
          ['Guarda la evidencia', 'Capturas del chat, número que te escribió, liga, comprobante de la transferencia con su clave de rastreo y cuenta destino.'],
          ['Si el banco no resuelve', 'Presenta tu queja ante CONDUSEF con el folio del banco y tu evidencia.'],
          ['Denuncia', 'Ante la fiscalía de tu estado. Para orientación sobre delitos en internet, la SSPC indica reportar al 088.'],
        ])
        + p('Hay una diferencia importante. Si ves un <b>cargo que no hiciste</b> en tu tarjeta de crédito, la regla 3.4 de Banxico dice que, si lo reportas dentro de los <b>90 días naturales</b>, el banco debe abonarte el monto a más tardar el segundo día hábil, salvo que compruebe que la operación fue correcta.')
        + p('Si <b>tú hiciste la transferencia</b> porque te engañaron, recuperarla es más difícil, porque la operación la autorizaste tú. Aun así, repórtala de inmediato: entre más rápido avises, más opciones tiene tu banco de actuar. Desconfía de quien te ofrezca «recuperar tu dinero» a cambio de un pago; es la misma estafa por segunda vez.') },

      { h2: '¿Dónde reportar un fraude por WhatsApp?', html: tabla(['Qué pasó', 'Dónde reportarlo'], [
          ['Te llegó un mensaje sospechoso', 'En el chat: reporta, bloquea y borra, como indica WhatsApp.'],
          ['Te escribieron o llamaron de un número que se hizo pasar por un banco', 'En la herramienta «Consulta y Reporta» del portal de CONDUSEF. También sirve para revisar si un número ya tiene reportes.'],
          ['Una liga, página o perfil falso', `En el ${ext('https://phpapps.condusef.gob.mx/fraudes_financieros/index.php', 'Portal de Fraudes Financieros')} de CONDUSEF.`],
          ['Te ofrecieron un crédito', `Revisa si la institución existe en el ${ext('https://webapps.condusef.gob.mx/SIPRES/jsp/pub/index.jsp', 'SIPRES')} de CONDUSEF antes de dar datos.`],
          ['Perdiste dinero', 'Primero tu banco; si no resuelve, CONDUSEF; y denuncia ante la fiscalía de tu estado.'],
          ['Te amenazan o te piden dinero a cambio de no hacerte daño', 'Al 089, la línea nacional para denunciar extorsión. Si hay riesgo inmediato, al 911.'],
        ], 'Que un número no tenga reportes en la herramienta de CONDUSEF no prueba que sea seguro: solo aparecen los números que alguien ya reportó.') },

      { h2: 'Lista para blindar tu WhatsApp hoy', html: ul([
          'Verificación en dos pasos activada, con un correo de recuperación.',
          'Una palabra clave acordada con tu familia para pedir o mandar dinero.',
          'El número de tu banco guardado en tus contactos, sacado de tu tarjeta o de su app.',
          'Notificaciones de movimientos activadas en la app de tu banco.',
          'Ningún código, NIP ni contraseña compartido por chat, con nadie.',
          'Tus padres o abuelos ya leyeron esta lista: mándasela.',
        ]) },
    ],
    faq: [
      { p: '¿Cómo saber si es una estafa por WhatsApp?', r: 'Sospecha si te apuran, si te piden un código, NIP, contraseña o dinero por adelantado, si un conocido te escribe desde un número nuevo o si te mandan una liga para cobrar o aclarar algo. Verifica siempre por otro canal antes de contestar o pagar.' },
      { p: 'Me hackearon WhatsApp y piden dinero, ¿qué hago?', r: 'Vuelve a iniciar sesión con tu número y el código de 6 dígitos para cerrar la sesión del intruso. Si te pide un PIN que no conoces, WhatsApp indica esperar 7 días. Mientras, avisa a tus contactos por otro medio que no depositen.' },
      { p: '¿Para qué sirve el código de verificación de WhatsApp?', r: 'Para abrir tu cuenta en un celular nuevo. Por eso nadie debe pedírtelo: quien lo tenga puede tomar tu WhatsApp. Activa la verificación en dos pasos para que el código solo no baste.' },
      { p: '¿Cómo recuperar mi dinero de una estafa?', r: 'Llama a tu banco de inmediato al número oficial, pide bloquear y reportar la operación, guarda el folio y la evidencia, y si no resuelve presenta tu queja ante CONDUSEF. No hay garantía de recuperarlo, sobre todo si tú autorizaste la transferencia, pero avisar rápido aumenta las opciones.' },
      { p: '¿Dónde denunciar un fraude por WhatsApp?', r: 'Reporta el número en la herramienta de CONDUSEF y denuncia ante la fiscalía de tu estado. La SSPC orienta sobre delitos en internet en el 088, y las amenazas o extorsiones se denuncian en el 089.' },
    ],
    fuentes: [F.condusefAlerta138, F.condusefCom90, F.condusefPortal, F.waSospechosos, F.waRecuperar, F.waDosPasos, F.metaEstafas, F.banxicoReglas, F.sspcCiberguia, F.dofExtorsion],
    relacionadas: [S.tarjeta, S.deudas, S.prestar],
  },

  // =============== 1. Tarjeta de crédito ===============
  {
    slug: S.tarjeta, llamado: 'claraTarjeta',
    titulo: 'Cómo funciona una tarjeta de crédito',
    descripcion: 'Fecha de corte, fecha límite, pago mínimo, pago para no generar intereses, CAT y anualidad, explicados con lo que publican Banxico y CONDUSEF.',
    h1: 'Cómo funciona una tarjeta de crédito: fechas, pagos e intereses',
    lead: 'Una tarjeta de crédito es un préstamo que puedes usar una y otra vez hasta un límite. Si entiendes dos fechas y dos montos de tu estado de cuenta, puedes usarla sin pagar intereses; si no, te puede salir cara. Aquí está cómo funciona, con lo que publican Banxico y CONDUSEF.',
    secciones: [
      { h2: 'Lo básico: tu línea de crédito', html: p('Cuando te dan una tarjeta, el banco te fija una <b>línea de crédito</b> (o límite de crédito): lo máximo que te presta. Banxico lo explica así: lo que ya usaste se resta de ese límite, y a la diferencia se le llama <b>crédito disponible</b>. Cuando pagas, el disponible vuelve a crecer.')
        + p('No es dinero extra: es dinero prestado que tienes que devolver. Lo que cambia todo es <b>cuándo</b> y <b>cuánto</b> pagas.') },
      { h2: 'Fecha de corte y fecha límite de pago', html: tabla(['Fecha', 'Qué es'], [
          ['Fecha de corte', 'Según Banxico, es el día de cada mes en que termina la contabilización de los cargos del periodo. Lo que compraste hasta ese día entra en el estado de cuenta.'],
          ['Fecha límite de pago', 'El último día para pagar lo de ese periodo. Banxico explica que normalmente cae dentro de los 20 días naturales posteriores al corte; la fecha exacta viene en tu estado de cuenta.'],
        ])
        + p('Por eso una compra hecha justo después del corte tarda más en cobrarse que una hecha justo antes: entra hasta el siguiente estado de cuenta.')
        + ejemplo('Si tu corte es el 10 de cada mes y tu fecha límite el 30, ¿cuánto tiempo tienes para pagar cada compra sin intereses?', ul([
          'Compra del <b>9 de marzo</b>: entra en el corte del 10 de marzo y la pagas a más tardar el 30 de marzo, <b>21 días</b> después.',
          'Compra del <b>11 de marzo</b>: entra hasta el corte del 10 de abril y la pagas a más tardar el 30 de abril, <b>50 días</b> después (20 días que quedan de marzo + 30 de abril).',
        ]) + nota('Funciona así solo si liquidas el total cada mes. Si arrastras saldo, empiezas a pagar intereses.')) },
      { h2: 'Pago mínimo y pago para no generar intereses', html: p('Tu estado de cuenta trae dos montos que conviene no confundir:')
        + ul([
          '<b>Pago para no generar intereses.</b> Es lo que tienes que pagar antes de la fecha límite para no pagar intereses en ese periodo. Banxico llama «totalero» a quien paga el saldo total del periodo antes de la fecha límite: no paga ningún interés.',
          '<b>Pago mínimo.</b> Banxico lo define como la cantidad mínima a pagar cada periodo para que se considere que estás al corriente. No liquida tu deuda: sobre lo que dejas sin pagar se siguen cobrando intereses.',
        ])
        + caja('Cómo se calcula el pago mínimo en México', p('Las reglas de tarjetas de crédito de Banxico (regla 4.1) dicen que el pago mínimo es el <b>mayor</b> de estos dos montos:')
          + ul(['El 1.5 % del saldo de tu tarjeta al corte (sin intereses ni IVA), <b>más</b> los intereses del periodo y su IVA.', 'El 1.25 % de tu límite de crédito.'])
          + p('Si eso es más que lo que debes, te cobran solo lo que debes. Y cada banco puede pedir un pago mínimo más alto que ese (regla 4.2).'))
        + ejemplo('Tienes un límite de crédito de $20,000 y debes $10,000. Supón que el banco te cobró $500 de intereses del periodo (con una tasa anual de 60 % inventada para el ejemplo) y $80 de IVA de esos intereses (16 %). ¿Cuál es el pago mínimo según la regla de Banxico?', ul([
          'Opción a: 1.5 % de $10,000 = $150, más $500 de intereses y $80 de IVA = <b>$730</b>.',
          'Opción b: 1.25 % de $20,000 = <b>$250</b>.',
          'Se toma la mayor: el pago mínimo es de <b>$730</b>. De esos $730, solo $150 bajan tu deuda; los otros $580 son intereses e IVA.',
        ]) + nota('Por eso pagar solo el mínimo alarga la deuda: la mayor parte del pago se va en intereses.')) },
      { h2: 'Cómo se calculan los intereses', html: p('Banxico explica que los intereses del periodo se calculan aplicando la tasa de interés al <b>saldo promedio diario</b> de tu deuda en ese periodo. Para sacar la tasa diaria, divide la tasa anual ordinaria entre 360.')
        + ejemplo('Debes en promedio $10,000 durante un periodo de 30 días y tu tasa anual es de 60 % (inventada). ¿Cuánto pagas de intereses?', ul([
          'Tasa diaria: 60 % ÷ 360 = 0.1667 % al día.',
          'Intereses: $10,000 × 60 % ÷ 360 × 30 días = <b>$500</b>, más el IVA de los intereses.',
        ]) + nota('Es el mismo dato del ejemplo del pago mínimo. Tu tasa real viene en tu estado de cuenta y en tu contrato.'))
        + p('Si pagas tarde, además puede haber una <b>comisión por pago tardío</b>: Banxico la describe como la que se cobra por pagar después de la fecha límite.') },
      { h2: 'El CAT y la anualidad', html: p('El <b>CAT</b> (Costo Anual Total) es, según la Ley para la Transparencia y Ordenamiento de los Servicios Financieros, el costo anual total del financiamiento expresado en porcentaje que, <b>para fines informativos y de comparación</b>, incluye todos los costos y gastos del crédito. Sirve para comparar una tarjeta contra otra: a igualdad de lo demás, un CAT más bajo significa un crédito más barato.')
        + p('Banxico aclara que el CAT de la publicidad es un promedio que asume que no te atrasas en tus pagos, así que no necesariamente es lo que tú vas a pagar.')
        + p('La <b>anualidad</b> es, según Banxico, la comisión que se cobra cada año por tener la tarjeta titular. Hay tarjetas sin anualidad. Si siempre pagas el total, la tasa de interés casi no te afecta y la anualidad pesa más; si arrastras saldo, pesa más la tasa (esto ya es consejo nuestro).') },
      { h2: 'Cómo leer tu estado de cuenta', html: p('CONDUSEF explicó en 2024 el formato de estado de cuenta estandarizado para las tarjetas de crédito de personas físicas. Estos son los datos que te conviene buscar:')
        + tabla(['Dato', 'Para qué te sirve'], [
          ['Pago para no generar intereses', 'Lo que necesitas pagar antes de la fecha límite para no pagar intereses.'],
          ['Pago mínimo', 'Lo mínimo para estar al corriente. No es la meta.'],
          ['Fecha de corte y fecha límite de pago', 'Para planear tus compras y no pagar tarde.'],
          ['CAT y tasa de interés anual', 'Cuánto te cuesta el crédito si no pagas el total.'],
          ['Saldo, límite y crédito disponible', 'Cuánto debes y cuánto te queda.'],
          ['Compras a meses', 'Cuánto falta de cada compra diferida y cuántos pagos te quedan.'],
          ['Intereses y comisiones', 'Lo que te cobraron en el periodo y en lo que va del año, incluida la anualidad.'],
          ['Simulación del pago mínimo', 'Cuánto tardarías y cuánto pagarías de intereses si solo pagas el mínimo (o dos a cinco veces el mínimo).'],
          ['Cargos no reconocidos', 'El folio y el estado de tus aclaraciones.'],
        ])
        + p('Revisa también cada movimiento. Si ves un cargo que no hiciste, repórtalo a tu banco cuanto antes. Según las reglas de Banxico (regla 3.4), si avisas dentro de los <b>90 días naturales</b> siguientes al cargo, el banco debe abonarte ese monto a más tardar el segundo día hábil, salvo que te entregue un dictamen que compruebe que la operación se hizo correctamente.') },
      { h2: 'Errores comunes', html: ol([
        ['Pagar siempre solo el mínimo', 'Te mantiene al corriente, pero la deuda baja muy despacio y pagas muchos intereses.'],
        ['Confundir la fecha de corte con la fecha límite', 'El corte cierra el periodo; la fecha límite es para pagar. Anota las dos.'],
        ['Sacar efectivo con la tarjeta', 'CONDUSEF recomienda evitarlo por su costo, porque cobra comisiones.'],
        ['Comprar a meses sin hacer cuentas', 'CONDUSEF lo resume así: lo que compres debe durar más que el tiempo que tardas en pagarlo. Además, las mensualidades se suman a tu pago de cada mes.'],
        ['Tratar el límite como si fuera tu dinero', 'CONDUSEF lo recuerda: la tarjeta no es dinero extra de tus ingresos.'],
      ]) },
    ],
    faq: [
      { p: '¿Qué pasa si solo pago el mínimo de mi tarjeta?', r: 'Sigues al corriente, pero lo que no pagas genera intereses. Con la regla de Banxico, el pago mínimo incluye los intereses del periodo y su IVA, así que solo una parte pequeña baja tu deuda.' },
      { p: '¿Cuál es la diferencia entre la fecha de corte y la fecha límite de pago?', r: 'La fecha de corte es el día en que se cierra el periodo y se suman tus compras. La fecha límite es el último día para pagar lo de ese periodo; según Banxico, normalmente cae dentro de los 20 días naturales siguientes al corte.' },
      { p: '¿Cómo se calcula el pago mínimo en México?', r: 'Según la regla 4.1 de Banxico, es el mayor entre el 1.5 % del saldo al corte más los intereses y su IVA, y el 1.25 % de tu límite de crédito. Cada banco puede pedir un mínimo más alto.' },
      { p: '¿Qué es el CAT?', r: 'Es el Costo Anual Total: el costo del crédito en porcentaje anual, con todos sus costos y gastos, para fines informativos y de comparación. Sirve para comparar tarjetas; el de la publicidad asume que no te atrasas.' },
    ],
    fuentes: [F.banxicoTerminos, F.banxicoReglas, F.ltosf, F.condusefEdoCta],
    relacionadas: [S.deudas, S.prestar, S.tanda],
  },

  // =============== 2. Prestar a un familiar o amigo ===============
  {
    slug: S.prestar, llamado: 'cuentas',
    titulo: 'Cómo prestar dinero a un familiar sin perder la relación',
    descripcion: 'Qué preguntarte antes de prestar, cómo dejar el acuerdo por escrito, poner plazos, llevar la cuenta y qué hacer si no te pagan, con consejos de CONDUSEF.',
    h1: 'Cómo prestarle dinero a un familiar o amigo sin perder la relación',
    lead: 'Prestar a alguien cercano es fácil; lo difícil es cobrar sin que se rompa la relación. Lo que más ayuda es decidir con calma, dejar todo por escrito y llevar la cuenta clara. Aquí te decimos cómo, con lo que recomienda CONDUSEF.',
    secciones: [
      { h2: 'Antes de prestar: hazte estas preguntas', html: p('CONDUSEF sugiere pensarlo antes de decir que sí. Estas preguntas salen de sus recomendaciones:')
        + ul([
          '¿Puedo prestar sin poner en riesgo mi propia estabilidad?',
          '¿Tiene un plan realista para pagarme?',
          '¿El motivo es claro, o la historia cambia cada vez que la cuenta?',
          '¿Es la primera vez que me pide, o ya es costumbre?',
          '¿Podemos hablar claro de dinero, plazos y compromisos?',
        ])
        + p('Según CONDUSEF, si varias de estas preguntas te generan dudas, probablemente lo más sano sea decir que no. Y si no es posible hablar de dinero con esa persona, no conviene prestarle.') },
      { h2: 'Presta solo lo que podrías perder', html: p('Es la regla que CONDUSEF repite: nunca prestes más dinero del que estés dispuesto a perder. También recuerda que el dinero que prestas sale de tu ahorro, así que mientras está prestado deja de generarte rendimientos.')
        + p('Una forma práctica de verlo (consejo nuestro): si esa persona no te pagara nunca, ¿podrías seguir con tus gastos y seguir queriéndola igual? Si la respuesta es no, presta menos o no prestes.') },
      { h2: 'Deja el acuerdo por escrito', html: p('CONDUSEF recomienda un contrato por escrito, porque ayuda a evitar malentendidos y protege a las dos partes: ahí deben quedar los montos, las condiciones y los plazos, y se puede complementar con pagarés. Si eso se siente demasiado formal, por lo menos deja el compromiso en algo sencillo, como un mensaje de texto.')
        + p('Lo que conviene anotar (lista nuestra):')
        + ul(['Quién presta y quién recibe, con nombre completo.', 'Cuánto se prestó y en qué fecha se entregó.', 'Cómo se va a pagar: en una sola vez o en abonos, de cuánto y en qué fechas.', 'Si hay interés o no, y de cuánto.', 'Qué pasa si un pago se atrasa.', 'Cómo se va a pagar (transferencia, depósito o efectivo con recibo).'])
        + caja('Lo que dice la ley, en general', p('El Código Civil Federal llama <b>mutuo</b> al contrato en el que alguien transfiere una suma de dinero a otra persona, que se obliga a devolver otro tanto (artículo 2384). Cada estado tiene su propio código civil.')
          + p('El <b>pagaré</b> es un documento distinto. Según la Ley General de Títulos y Operaciones de Crédito (artículo 170), debe decir que es un pagaré, tener la promesa incondicional de pagar una suma determinada, el nombre de a quién se paga, la época y el lugar del pago, la fecha y el lugar en que se firma, y la firma de quien se obliga.')
          + p('Esto es información general, no asesoría legal. Para montos importantes, consulta a un abogado de tu estado.')) },
      { h2: '¿Con intereses o sin intereses?', html: p('Entre conocidos, muchos préstamos son sin interés, y está bien. Si deciden cobrar interés, déjenlo por escrito y con números que los dos entiendan. Como referencia, el Código Civil Federal dice que el interés legal es del 9 % anual, que las partes pueden pactar otro, y que si el interés es tan desproporcionado que parece abuso, un juez puede reducirlo (artículo 2395).')
        + ejemplo('Prestas $12,000 a seis meses. ¿Cómo quedan los pagos sin interés y con un interés simple de 12 % anual?', ul([
          '<b>Sin interés, en seis abonos:</b> $12,000 ÷ 6 = <b>$2,000 al mes</b>.',
          '<b>Con 12 % anual simple, en un solo pago al sexto mes:</b> interés = $12,000 × 12 % × 6 ÷ 12 = $720. Te devuelven <b>$12,720</b>.',
        ]) + nota('Las cifras son inventadas y no son una recomendación de tasa.')) },
      { h2: 'Lleva la cuenta de cada abono', html: p('La mayoría de los pleitos no son por el préstamo, sino por los números: «yo ya te había pagado eso». Lo que ayuda (consejo nuestro):')
        + ol([
          ['Anota cada abono el mismo día', 'Fecha, monto y forma de pago. Guarda el comprobante de cada transferencia.'],
          ['Que los dos vean la misma cuenta', 'Compartan el saldo de vez en cuando, sin reclamos: «llevamos tanto, faltan tanto».'],
          ['Si cambian el plan, actualícenlo por escrito', 'Un nuevo plazo o un abono menor también se anota.'],
        ]) },
      { h2: 'Qué hacer si no te pagan', html: ol([
        ['Habla pronto y en privado', 'Pregunta qué pasó antes de reclamar. A veces hay una razón y se puede reacomodar.'],
        ['Propón un plan nuevo y déjalo por escrito', 'Más tiempo o abonos más chicos es mejor que nada. Anota el acuerdo nuevo.'],
        ['No exhibas a la persona', 'Publicar la deuda o presionar con terceros rompe la relación y casi nunca acelera el pago.'],
        ['Si el monto es importante, busca asesoría', 'Un abogado de tu estado puede decirte qué opciones tienes con lo que firmaron.'],
      ]) + p('Estos pasos son consejo nuestro; no son asesoría legal.') },
      { h2: 'Está bien decir que no', html: p('CONDUSEF lo dice tal cual: está bien decir «no». Si te inclinas por no prestar, recomienda decirlo con respeto y claridad, y ofrecer otro tipo de apoyo. Su ejemplo: «Ojalá pudiera ayudarte, pero ahora no tengo disponibilidad».')
        + p('Decir que no a tiempo suele cuidar más la relación que prestar algo que después no te pueden pagar.') },
    ],
    faq: [
      { p: '¿Cómo le presto dinero a un familiar sin que se arruine la relación?', r: 'Presta solo lo que podrías perder, deja por escrito el monto, los plazos y si hay interés, y lleven la cuenta de cada abono con sus comprobantes. CONDUSEF recomienda un contrato por escrito, que se puede complementar con pagarés.' },
      { p: '¿Sirve un mensaje de WhatsApp como acuerdo?', r: 'CONDUSEF sugiere dejar los acuerdos por escrito siempre y menciona que puede bastar una vía sencilla, como un mensaje de texto con el compromiso. Para montos importantes recomienda un contrato, que puede complementarse con pagarés.' },
      { p: '¿Qué debe decir un pagaré?', r: 'Según el artículo 170 de la Ley General de Títulos y Operaciones de Crédito: que es un pagaré, la promesa incondicional de pagar una suma determinada, a quién se paga, cuándo y dónde, la fecha y el lugar en que se firma, y la firma de quien se obliga.' },
      { p: '¿Qué hago si no me pagan?', r: 'Habla pronto y en privado, propón un plan nuevo y déjalo por escrito, y no exhibas a la persona. Si el monto es importante, consulta a un abogado de tu estado.' },
    ],
    fuentes: [F.condusefNo, F.condusefRedFlags, F.ccf, F.lgtoc],
    relacionadas: [S.tanda, S.deudas, S.tarjeta],
  },

  // =============== 3. Tanda ===============
  {
    slug: S.tanda, llamado: 'claraTanda',
    titulo: 'Cómo hacer una tanda de dinero: reglas y cómo funciona',
    descripcion: 'Cómo funciona una tanda de dinero, qué reglas poner por escrito, cómo repartir los números y qué hacer si alguien deja de pagar. Con un ejemplo completo.',
    h1: 'Cómo hacer una tanda de dinero: reglas, riesgos y registro de pagos',
    lead: 'La tanda es de las formas de ahorro más comunes en México, y también de las que más pleitos causan. Aquí te explicamos cómo funciona, por qué nadie te protege si algo sale mal y cómo organizarla con reglas claras.',
    secciones: [
      { h2: 'Qué es una tanda', html: p('CONDUSEF la describe así: alguien organiza, todos aportan y cada quien recibe su dinero cuando le toca. Es un ahorro <b>informal</b>: CONDUSEF la cuenta junto con guardar dinero en casa y las cajas de ahorro, a diferencia del ahorro en cuentas bancarias o de nómina.')
        + ejemplo('Diez personas aportan $500 cada semana durante diez semanas. ¿Cuánto recibe cada una?', ul([
          'Cada semana se juntan 10 × $500 = <b>$5,000</b>, y se le entregan a quien le toca el turno.',
          'Al final, cada persona aportó 10 × $500 = $5,000 y recibió $5,000 una sola vez.',
          'Nadie gana nada extra: quien cobra primero recibe un adelanto del grupo, y quien cobra al último solo recupera lo que fue poniendo.',
        ])) },
      { h2: 'La tanda no está regulada', html: p('Esto es lo más importante. CONDUSEF lo explica así: las tandas carecen de regulación, por lo que, en caso de fraude, CONDUSEF está impedida de realizar cualquier acción legal. En otro artículo lo resume: si alguien deja de pagar, no hay a quién reclamar, y no hay contrato ni respaldo legal que te proteja.')
        + p('CONDUSEF también aclara que no pagar el dinero de una tanda puede tener consecuencias legales. Pero llegar a eso es lento y no garantiza que recuperes tu dinero: en el caso real que cuenta su revista, el dinero no se pudo recuperar.') },
      { h2: 'Los riesgos', html: ul([
        '<b>Alguien cobra y deja de pagar.</b> Si le tocó un turno temprano, el hueco lo pagan quienes todavía no cobran.',
        '<b>La persona que organiza desaparece</b> o deja de entregar el dinero.',
        '<b>Si te toca primero, dependes de todos</b>, como advierte CONDUSEF.',
        '<b>Tu dinero no genera rendimientos</b>, también según CONDUSEF.',
        '<b>Puede provocar conflictos y amistades rotas.</b>',
      ]) + caja('Ojo con las «tandas» que prometen ganancias', p('CONDUSEF advierte que algunos «grupos de ahorro entre amigos» en realidad funcionan como esquemas piramidales: prometen ganancias rápidas, para ganar necesitas invitar a más personas y el dinero de los nuevos paga a los primeros. Su resumen: si depende de traer más gente, no es ahorro, es un riesgo.')) },
      { h2: 'Reglas claras antes de empezar', html: p('CONDUSEF sugiere preguntarse, antes de entrar, si hay reglas claras y por escrito y qué pasa si alguien no paga. Si tú organizas, estas son las reglas que recomendamos acordar y mandar por escrito a todo el grupo (lista nuestra):')
        + ol([
          ['Monto, frecuencia y número de personas', 'Cuánto aporta cada quien, cada cuándo y cuántos son. El número no cambia a medio camino.'],
          ['Fecha y forma de pago', 'Qué día se paga, a quién y cómo (de preferencia por transferencia, para que quede comprobante).'],
          ['El orden de los turnos', 'Cómo se decide (por ejemplo, un sorteo frente a todos) y que quede anotado desde el día uno.'],
          ['Qué pasa si alguien se atrasa', 'Cuántos días de gracia hay y qué se hace después. Mejor acordarlo antes que improvisarlo.'],
          ['Solo gente que se conoce y puede pagar', 'Que nadie entre por presión. CONDUSEF pregunta: ¿estás participando por presión emocional?'],
        ]) },
      { h2: 'Lleva un registro de pagos', html: p('Un registro que todos puedan ver evita la mitad de los problemas. Basta una tabla con quién pagó, cuándo y a quién le tocó cobrar:')
        + ejemplo('Registro de las primeras tres semanas de la tanda de diez personas', tabla(['Semana', 'Le toca cobrar', 'Pagos recibidos', 'Entregado'], [
          ['1', 'Ana', '10 de 10', '$5,000 el lunes'],
          ['2', 'Luis', '10 de 10', '$5,000 el lunes'],
          ['3', 'Carmen', '9 de 10 (falta Jorge)', 'Pendiente hasta completar'],
        ]))
        + p('Guarda los comprobantes de cada pago y de cada entrega, y comparte la tabla con el grupo cada semana (consejo nuestro).') },
      { h2: 'Si alguien deja de pagar', html: ejemplo('En la tanda de diez personas, Luis cobró sus $5,000 en la semana 2 y dejó de pagar. ¿De cuánto es el hueco?', ul([
          'Faltan sus aportaciones de la semana 3 a la 10: son 8 semanas × $500 = <b>$4,000</b>.',
          'Ese dinero les falta a quienes todavía no cobran.',
        ]))
        + ol([
          ['Habla con la persona cuanto antes', 'Pregunta qué pasó y propón un plan para ponerse al corriente, por escrito.'],
          ['Avisa al grupo con datos', 'Con el registro en la mano, sin exhibir ni insultar a nadie.'],
          ['Decidan juntos qué hacer', 'Por ejemplo, recorrer los turnos o repartir el faltante, según lo que hayan acordado al inicio.'],
        ]) + p('Estos pasos son consejo nuestro. Recuerda que no hay una autoridad financiera que intervenga.') },
      { h2: 'Si lo que quieres es ahorrar', html: p('CONDUSEF recomienda considerar opciones más seguras para ahorrar. Si eliges una institución, verifica antes que esté autorizada: CONDUSEF sugiere revisar su registro en el SIPRES (Sistema de Registro de Prestadores de Servicios Financieros).') },
    ],
    faq: [
      { p: '¿Las tandas son legales en México?', r: 'Las tandas no están reguladas. CONDUSEF explica que, en caso de fraude, está impedida de realizar cualquier acción legal; también aclara que no pagar el dinero de una tanda puede tener consecuencias legales.' },
      { p: '¿Qué pasa si alguien no paga la tanda?', r: 'El hueco lo cubren quienes todavía no cobran, y no hay una autoridad financiera a quién reclamar. Por eso conviene acordar desde el inicio, por escrito, qué se hace si alguien se atrasa.' },
      { p: '¿Se gana dinero en una tanda?', r: 'No. Cada persona recibe lo mismo que aporta. CONDUSEF advierte que el dinero de una tanda no genera rendimientos, y que si te prometen ganancias por invitar a más gente puede ser un esquema piramidal.' },
      { p: '¿Cómo organizo una tanda sin problemas?', r: 'Acuerden por escrito el monto, la frecuencia, el número de personas, el orden de los turnos y qué pasa si alguien se atrasa, y lleven un registro de pagos que todos puedan ver, con comprobantes.' },
    ],
    fuentes: [F.condusefTanda, F.condusefAmistad, F.condusefAhorro, F.condusefUrge],
    relacionadas: [S.prestar, S.deudas, S.tarjeta],
  },

  // =============== 4. Salir de deudas ===============
  {
    slug: S.deudas, llamado: 'cuentasDeudor',
    titulo: 'Cómo salir de deudas paso a paso',
    descripcion: 'Haz el inventario de tus deudas, elige un orden de pago, negocia con tu banco, revisa tu Buró de Crédito y evita fraudes, con fuentes de CONDUSEF.',
    h1: 'Cómo salir de deudas paso a paso, sin caer en fraudes',
    lead: 'Salir de deudas no se logra de un día para otro, pero sí con un plan. Estos son los pasos que recomienda CONDUSEF, los dos métodos más conocidos para ordenar tus pagos y lo que tienes que saber de tu Buró de Crédito y de los despachos de cobranza.',
    secciones: [
      { h2: 'Paso 1: haz el inventario de tus deudas', html: p('CONDUSEF recomienda empezar por enlistar todas tus deudas. Para cada una anota cuánto debes, la tasa de interés, el pago mínimo o la mensualidad y la fecha de pago. Todo eso viene en tu estado de cuenta o en tu contrato.')
        + ejemplo('Así se vería el inventario de una persona con tres deudas (tasas inventadas)', tabla(['Deuda', 'Saldo', 'Tasa anual', 'Intereses de un mes (aprox.)'], [
          ['Tarjeta A', '$8,000', '70 %', '$466.67'],
          ['Tarjeta B', '$3,000', '45 %', '$112.50'],
          ['Préstamo personal', '$15,000', '35 %', '$437.50'],
        ], 'Intereses de un mes, simplificados: saldo × tasa anual ÷ 12, sin IVA. Por ejemplo, $8,000 × 70 % ÷ 12 = $466.67. En total, unos $1,016.67 al mes solo de intereses.'))
        },
      { h2: 'Paso 2: haz tu presupuesto', html: p('CONDUSEF sugiere hacer un presupuesto con todos tus ingresos y gastos para saber cuánto puedes destinar a tus deudas y qué gastos puedes recortar. Como referencia, en su revista menciona que el pago de tus deudas no debería ser mayor al 30 % de tus ingresos netos.')
        + p('Lo que salga de ese presupuesto es tu «monto para deudas»: con él pagas el mínimo de todas y lo que sobre lo pones en una sola deuda a la vez.') },
      { h2: 'Paso 3: elige un orden: avalancha o bola de nieve', html: p('Hay dos formas conocidas de decidir a qué deuda le metes el dinero extra. En las dos sigues pagando el mínimo de todas:')
        + tabla(['Método', 'Qué pagas primero', 'Ventaja'], [
          ['Avalancha', 'La deuda con la tasa de interés más alta.', 'Es la que más intereses te ahorra. Es el orden que recomendó CONDUSEF en 2016: primero la de mayor tasa.'],
          ['Bola de nieve', 'La deuda que puedes liquidar más rápido (la más chica).', 'Ves resultados pronto y eso ayuda a no soltar el plan. Se parece al «acelerador de pagos» de CONDUSEF (2025).'],
        ])
        + p('En el «acelerador de pagos», CONDUSEF propone ordenar tus deudas de la que se liquida más rápido a la más lenta, pagar el mínimo de todas, poner un extra en la primera y, cuando la termines, sumar ese pago a la siguiente. También recomienda definir durante cuánto tiempo aplicarás la estrategia y no cambiar el plan.')
        + ejemplo('Con el inventario del paso 1, ¿en qué orden pagarías?', ul([
          '<b>Avalancha:</b> Tarjeta A (70 %), luego Tarjeta B (45 %) y al final el préstamo (35 %).',
          '<b>Bola de nieve:</b> Tarjeta B ($3,000), luego Tarjeta A ($8,000) y al final el préstamo ($15,000).',
        ]) + nota('Las dos funcionan si las sostienes. Lo peor es no elegir ninguna.')) },
      { h2: 'Paso 4: deja de sumar deuda', html: p('CONDUSEF lo dice claro: no incrementes tu deuda. Mientras sales, no uses las tarjetas para comprar cosas innecesarias y paga más del mínimo para que la deuda no crezca.') },
      { h2: 'Paso 5: negocia con la institución', html: p('Si ya no alcanzas a pagar, habla directamente con tu banco o financiera, en su Unidad Especializada de atención a usuarios (UNE). CONDUSEF describe tres opciones que puedes pedir:')
        + tabla(['Opción', 'Qué es'], [
          ['Consolidación', 'Juntar varias deudas en una sola, idealmente con menor CAT y menor tasa. No todas las instituciones la ofrecen.'],
          ['Reestructura', 'Un acuerdo para ampliar el plazo, bajar la tasa o pagar cantidades fijas.'],
          ['Quita', 'Liquidar la deuda con un descuento. CONDUSEF advierte que, si pagas con quita, quedarás reportado en el Buró de Crédito con una mala nota.'],
        ])
        + caja('Pide todo por escrito', p('Según CONDUSEF, cuando acuerdas una quita la institución debe entregarte una <b>carta convenio</b> con lo pactado: fechas, montos a pagar y que la deuda queda liquidada. Si no te la entregan, no hagas ningún pago, porque significa que no existe ese acuerdo. Pregunta también cómo se va a reportar el acuerdo en tu historial.')) },
      { h2: 'Tu historial en el Buró de Crédito', html: p('El Buró de Crédito y Círculo de Crédito son sociedades de información crediticia: guardan tu historial de pagos. Lo que dice la ley que las regula:')
        + ul([
          '<b>Puedes pedir tu reporte gratis cada 12 meses</b> (Reporte de Crédito Especial), si lo pides por correo electrónico o lo recoges en la sociedad (artículo 41).',
          '<b>Los atrasos se borran después de 72 meses</b> de haberse registrado por primera vez (artículo 23). Los créditos chicos, menores a mil UDIS, se eliminan en los plazos que fija Banxico; hay excepciones, por ejemplo si el adeudo está en juicio.',
          '<b>Si hay un error, puedes reclamar</b> ante la sociedad, por escrito, correo, internet o teléfono, y te deben dar un número de control para darle seguimiento (artículo 42).',
        ])
        + p('CONDUSEF advierte que es falso que alguien pueda borrar tu historial en unas horas, aunque ya hayas pagado: solo las sociedades de información crediticia modifican los registros, por instrucción de quien te dio el crédito o en los casos que marca la ley.') },
      { h2: 'Despachos de cobranza: lo que no pueden hacer', html: p('Si un despacho te cobra a nombre de un banco o financiera, las disposiciones de CONDUSEF para despachos de cobranza (publicadas en el Diario Oficial en 2014) establecen, entre otras cosas, que:')
        + ul([
          'Solo pueden comunicarse o presentarse <b>de 7:00 a 22:00 horas</b>.',
          'Deben identificarse con el nombre del despacho y documentar por escrito cualquier acuerdo de pago, negociación o reestructura.',
          'No pueden amenazar, ofender ni intimidar a ti, a tu familia o a tus compañeros de trabajo.',
          'No pueden cobrarle a terceros (salvo avales u obligados solidarios) ni hacerse pasar por autoridad o por un juzgado.',
          'No pueden llamarte desde números ocultos o privados, ni publicar listas o cartelones de deudores.',
          '<b>No pueden recibir directamente el pago de la deuda.</b>',
        ])
        + p('Las mismas disposiciones prevén el Registro de Despachos de Cobranza (REDECO), que administra CONDUSEF. Si un despacho no respeta estas reglas, puedes acudir a CONDUSEF.') },
      { h2: 'Cuidado con los fraudes', html: ul([
        '<b>Nadie puede «borrarte del Buró».</b> CONDUSEF ha alertado sobre páginas que cobran por hacerlo; es falso.',
        '<b>Las «reparadoras de crédito» no tienen figura legal en México.</b> CONDUSEF explica que no están contempladas por la ley ni supervisadas por el gobierno, así que no hay a dónde reclamar si incumplen.',
        '<b>Paga solo a la institución.</b> Si un despacho te pide depositar a otra cuenta, desconfía: por las disposiciones de cobranza, ellos no pueden recibir el pago.',
        '<b>Desconfía de créditos «exprés» o «milagro».</b> CONDUSEF advierte que pueden ser fraude y recomienda verificar a la institución en el SIPRES.',
      ]) },
    ],
    faq: [
      { p: '¿Qué deuda pago primero?', r: 'Paga el mínimo de todas y pon el dinero extra en una sola: la de tasa más alta (método avalancha, el que más intereses ahorra) o la que puedes liquidar más rápido (bola de nieve, parecido al acelerador de pagos de CONDUSEF).' },
      { p: '¿Cuánto tiempo dura una deuda en el Buró de Crédito?', r: 'Según el artículo 23 de la ley de sociedades de información crediticia, los atrasos se borran 72 meses después de haberse registrado por primera vez; los créditos menores a mil UDIS, en los plazos que fija Banxico. Hay excepciones, como un juicio.' },
      { p: '¿Puedo ver mi Buró de Crédito gratis?', r: 'Sí. La ley te da derecho a un Reporte de Crédito Especial gratis cada 12 meses, si lo pides por correo electrónico o lo recoges en la sociedad de información crediticia.' },
      { p: '¿En qué horario me pueden cobrar los despachos de cobranza?', r: 'Según las disposiciones de CONDUSEF publicadas en el Diario Oficial en 2014, solo de 7:00 a 22:00 horas, y no pueden amenazar, cobrar a terceros ni recibir directamente el pago de la deuda.' },
    ],
    fuentes: [F.condusefLiberate, F.condusefSalirGob, F.condusefSalir, F.condusefUrge, F.condusefQuitas, F.lrsic, F.condusefBuro, F.dofCobranza],
    relacionadas: [S.tarjeta, S.prestar, S.tanda],
  },

  // =============== 5. Ahorrar si eres joven (Clara) ===============
  // Revisada el 6 de noviembre de 2026. Fuentes: CONDUSEF (ahorro, oct 2025; fondo de emergencia, sep 2024), INEGI (ENIF 2024,
  // comunicado 49/25; INPC septiembre 2026), Banxico (GAT) y la Ley de Protección al Ahorro Bancario (art. 11). La regla
  // 50/30/20 no está publicada por CONDUSEF: si se menciona, como método popular, no como regla oficial.
  {
    slug: S.ahorro, llamado: 'clara', actualizado: '2026-11-06', actualizadoTxt: 'noviembre de 2026',
    titulo: 'Cómo ahorrar si eres joven (aunque ganes poco)',
    descripcion: 'Cómo empezar a ahorrar con poco dinero: ahorrar primero, una meta con fecha, tu fondo de emergencia y dónde guardarlo, con datos de CONDUSEF y Banxico.',
    h1: 'Cómo ahorrar si eres joven, aunque ganes poco',
    lead: 'Ahorrar no es guardar lo que sobra: casi nunca sobra. Es apartar primero una parte, aunque sea pequeña, con un propósito claro. Aquí está cómo empezar con tu domingo, tu beca o tu primer sueldo, cuánto juntar para emergencias y dónde guardarlo, con lo que dicen CONDUSEF, Banxico y el INEGI.',
    secciones: [
      { h2: 'Primero ahorra, luego gasta', html: p('CONDUSEF lo resume así: ahorrar no significa «guardar lo que sobra», y su consejo es <b>primero ahorrar y luego gastar</b>. Es decir: el día que recibes dinero, apartas tu ahorro antes de gastar en lo demás.')
        + p('No eres el único que batalla. Según la Encuesta Nacional de Inclusión Financiera (ENIF) 2024 del INEGI, el <b>63.0 %</b> de las personas de 18 a 70 años tenía al menos una cuenta de ahorro formal; el resto, no.')
        + ejemplo('Recibes $4,000 al mes entre beca y trabajo de fin de semana, y decides apartar el 10 % el mismo día que te llega. ¿Cuánto juntas en seis meses?', ul([
          'Cada mes apartas 10 % de $4,000 = <b>$400</b>.',
          'En seis meses: 6 × $400 = <b>$2,400</b>, sin contar rendimientos.',
        ])) },
      { h2: 'Ponle nombre y fecha a tu ahorro', html: p('Esto es consejo nuestro. «Ahorrar» a secas cansa; «juntar para mi laptop en junio» motiva. Escribe:')
        + ol([
          ['Para qué', 'Una cosa concreta: la inscripción, un curso, un viaje, tu fondo de emergencia.'],
          ['Cuánto', 'El precio real, con impuestos y envío si aplica.'],
          ['Para cuándo', 'Una fecha. Divide el monto entre los meses que faltan y sabrás cuánto apartar cada mes.'],
        ])
        + ejemplo('Quieres juntar $3,000 para un curso que empieza en 5 meses. ¿Cuánto apartas cada mes?', ul([
          '$3,000 ÷ 5 meses = <b>$600</b> al mes.',
          'Si no te alcanza, mueve la fecha o busca una versión más barata del curso, pero no dejes de apartar.',
        ])) },
      { h2: 'Tu fondo de emergencia', html: p('CONDUSEF recomienda tener un fondo de emergencia equivalente a <b>tres a seis meses de tus gastos mensuales</b>, y aclara que el monto depende de cada persona. Sirve para lo que no se planea: una consulta médica, un celular roto, una semana sin trabajo.')
        + ejemplo('Tus gastos fijos son de $3,000 al mes. ¿Cuánto sería tu fondo de emergencia?', ul([
          'Con tres meses: 3 × $3,000 = <b>$9,000</b>.',
          'Con seis meses: 6 × $3,000 = <b>$18,000</b>.',
          'Si hoy te parece mucho, empieza con la meta de un mes ($3,000) y súbela poco a poco.',
        ]))
        + nota(`Consejo nuestro: guarda el fondo de emergencia aparte de tu dinero de todos los días, para que no se te vaya en antojos. En ${a(r(S.fondo), 'fondo de emergencia: cuánto debe ser y dónde guardarlo')} lo calculas paso a paso y comparas dónde ponerlo.`) },
      { h2: 'Que no se te vaya en gastos hormiga', html: p('Esto es consejo nuestro. Durante dos semanas, anota <b>todo</b> lo que gastas, hasta los dulces y las recargas. Al final, separa en tres:')
        + tabla(['Tipo de gasto', 'Ejemplos', 'Qué hacer'], [
          ['Necesario', 'Transporte, comida, escuela', 'Mantenlo, pero busca opciones más baratas.'],
          ['Gusto que sí vale la pena', 'Salir con tus amigos una vez a la semana', 'Déjale un monto fijo al mes.'],
          ['Gasto hormiga', 'Antojos diarios, suscripciones que no usas, envíos', 'Recórtalo y manda esa diferencia a tu ahorro.'],
        ])
        + p('Hay un método popular que reparte el ingreso en 50 % necesidades, 30 % gustos y 20 % ahorro. No es una regla oficial: úsalo como punto de partida y ajústalo a lo que ganas.') },
      { h2: 'Dónde guardar tu ahorro', html: ul([
          '<b>En una institución regulada.</b> Según la Ley de Protección al Ahorro Bancario (artículo 11), el IPAB garantiza los depósitos bancarios hasta por el equivalente a <b>400 mil UDIS por persona</b> en cada banco. Las UDIS cambian de valor con la inflación, así que el monto en pesos se actualiza.',
          '<b>Compara el rendimiento real.</b> Banco de México explica que la <b>GAT Real</b> es el rendimiento total de tu dinero <b>descontando la inflación</b>, y que puede ser negativa: si tu ahorro rinde menos que la inflación, pierde poder de compra. Como referencia, según el INEGI, la inflación anual fue de 3.45 % en septiembre de 2026.',
          '<b>Cuidado con lo que promete mucho.</b> Consejo nuestro: si alguien te promete rendimientos muy altos y seguros, desconfía y revisa en CONDUSEF que la institución exista y esté autorizada.',
        ]) },
    ],
    faq: [
      { p: '¿Cuánto debería ahorrar si gano poco?', r: 'No hay una cifra oficial. CONDUSEF recomienda ahorrar primero y luego gastar; como consejo nuestro, empieza con un porcentaje que sí puedas sostener, aunque sea pequeño, y súbelo cuando ganes más.' },
      { p: '¿De cuánto debe ser mi fondo de emergencia?', r: 'CONDUSEF recomienda que equivalga a tres a seis meses de tus gastos mensuales, y aclara que depende de cada persona. Si es mucho para empezar, ponte la meta de un mes y súbela poco a poco.' },
      { p: '¿Mi dinero está protegido en el banco?', r: 'Según la Ley de Protección al Ahorro Bancario, el IPAB garantiza los depósitos bancarios hasta por el equivalente a 400 mil UDIS por persona en cada banco.' },
      { p: '¿Qué es la GAT Real?', r: 'Según Banco de México, es el rendimiento total de tu dinero descontando la inflación. Si es negativa, tu ahorro pierde poder de compra.' },
    ],
    fuentes: [F.condusefAhorro, F.condusefEmergencia, F.enif, F.banxicoGat, F.lpab, F.inpc],
    relacionadas: [S.tarjeta, S.deudas, S.prestar],
  },

  // =============== 6. Aguinaldo (Clara) ===============
  // Revisada el 7 de noviembre de 2026: LFT (texto vigente, reforma DOF 14-05-2026: arts. 87, 334 Bis, 516 y 1002), LISR
  // (art. 93-XIV) con el transitorio tercero de la desindexación (DOF 27-01-2016, en la CPEUM), UMA 2026 (INEGI), salarios
  // mínimos 2026 (CONASAMI), PROFEDET y la iniciativa de 30 días (Gaceta Parlamentaria, 25-03-2026; no aprobada).
  // No afirmamos qué salario exacto (cuota diaria o integrado) se usa: la ley no lo dice; se recomienda revisar el recibo.
  {
    slug: S.aguinaldo, llamado: 'claraAguinaldo', actualizado: '2026-11-07', actualizadoTxt: 'noviembre de 2026',
    titulo: 'Aguinaldo 2026: cuánto te toca y cómo calcularlo',
    descripcion: 'Cuánto aguinaldo te toca en 2026, cómo calcularlo (también si no trabajaste el año completo), cuánto está exento de ISR y qué hacer si no te lo pagan.',
    h1: 'Aguinaldo 2026: cuánto te toca, cómo calcularlo y qué hacer si no te lo pagan',
    lead: 'Por ley te toca, como mínimo, el equivalente a 15 días de salario, pagado antes del 20 de diciembre. Aquí está cómo calcular el tuyo, también si entraste a medio año, cuánto queda libre de impuestos y a dónde acudir si no te lo pagan, con lo que dicen la Ley Federal del Trabajo, la Ley del ISR y PROFEDET.',
    secciones: [
      { h2: 'Lo que dice la ley', html: p('La Ley Federal del Trabajo (artículo 87) dice que tienes derecho a un aguinaldo anual que debe pagarse <b>antes del 20 de diciembre</b>, equivalente a <b>15 días de salario, por lo menos</b>. Tu contrato o tu empresa pueden darte más, pero no menos.')
        + ul([
          'Si no trabajaste el año completo, te toca <b>la parte proporcional</b> al tiempo que trabajaste, sigas o no en ese empleo en diciembre.',
          'También tienen derecho las <b>trabajadoras y trabajadores del hogar</b> (artículo 334 Bis).',
          'Si trabajas en plataformas digitales, la ley dice que el pago por cada tarea ya incluye la parte proporcional del aguinaldo (artículo 291-F).',
          'El aguinaldo es para quien tiene una relación de trabajo subordinada. Si cobras por honorarios o como independiente, la ley laboral no te da aguinaldo.',
        ])
        + caja('¿Ya son 30 días?', p('No. En marzo de 2026 se presentó en la Cámara de Diputados una iniciativa para subir el aguinaldo a 30 días, pero no se ha aprobado. Hoy la ley sigue diciendo 15 días como mínimo.')) },
      { h2: 'Cómo calcular tu aguinaldo', html: p('Si trabajaste todo el año, multiplica tu salario diario por 15 (o por los días que te dé tu empresa, si son más). Si te pagan por mes, una forma común de sacar tu salario diario es dividir tu sueldo mensual entre 30.')
        + ejemplo('Ganas $400 al día y trabajaste todo 2026. ¿Cuánto es tu aguinaldo mínimo?', ul([
          '15 días × $400 = <b>$6,000</b>.',
        ]))
        + ejemplo('Ganas $9,000 al mes. ¿Cuál es tu aguinaldo mínimo si trabajaste todo el año?', ul([
          'Salario diario: $9,000 ÷ 30 = <b>$300</b>.',
          'Aguinaldo: 15 × $300 = <b>$4,500</b>.',
        ]))
        + p('La ley no dice si se calcula con tu salario base o con el integrado (que suma otras prestaciones). Revisa tu contrato y tu recibo; si tu empresa te da más de 15 días, también viene ahí.') },
      { h2: 'Si no trabajaste el año completo', html: p('Te toca la parte proporcional. La forma de calcularla: divide tu aguinaldo de año completo entre 365 y multiplícalo por los días que trabajaste.')
        + ejemplo('Ganas $400 al día y entraste a trabajar a mediados de año: llevas 182 días. ¿Cuánto te toca?', ul([
          'Aguinaldo de año completo: 15 × $400 = $6,000.',
          'Proporcional: $6,000 ÷ 365 × 182 = <b>$2,991.78</b>.',
        ])) },
      { h2: 'Cuánto queda libre de impuestos', html: p('La Ley del ISR (artículo 93, fracción XIV) exenta las gratificaciones anuales, como el aguinaldo, hasta el equivalente de <b>30 días de salario mínimo</b>. Por la reforma constitucional de desindexación de 2016, las referencias al salario mínimo como unidad de medida se entienden hechas a la <b>UMA</b>, que en 2026 vale 117.31 pesos diarios (INEGI, vigente desde el 1 de febrero de 2026).')
        + ejemplo('Tu aguinaldo es de $6,000. ¿Cuánto paga ISR?', ul([
          'Parte exenta: 30 × $117.31 = <b>$3,519.30</b>.',
          'Parte que sí paga ISR: $6,000 − $3,519.30 = <b>$2,480.70</b>, que se suma a tu sueldo para calcular la retención.',
        ]))
        + nota('Como referencia, el salario mínimo general de 2026 es de 315.04 pesos diarios y el de la Zona Libre de la Frontera Norte, de 440.87 pesos (CONASAMI). Tu retención exacta depende de tu sueldo: revisa tu recibo de nómina.') },
      { h2: 'Si no te lo pagan', html: ol([
          ['Pídelo por escrito', 'Un correo o un mensaje a recursos humanos, con fecha. Guarda tus recibos de nómina.'],
          ['Acude a PROFEDET', 'La Procuraduría Federal de la Defensa del Trabajo da orientación y representación gratuitas. En su nota sobre el aguinaldo publica los teléfonos 800 911 7877 y 800 717 2942 y el correo orientacionprofedet@stps.gob.mx.'],
          ['No dejes pasar el plazo', 'Según la ley (artículo 516), tienes un año para reclamar, contado a partir del día siguiente a que debió pagarse.'],
        ])
        + p('No pagar el aguinaldo puede costarle al patrón una multa de 50 a 5,000 veces la UMA (artículo 1002 de la Ley Federal del Trabajo).') },
      { h2: 'Qué hacer con tu aguinaldo', html: p('Esto es consejo nuestro: antes de que llegue, decide en qué se va. Una forma sencilla:')
        + ol([
          ['Primero, lo que debes', 'Si tienes una tarjeta con saldo, pagarla te ahorra intereses. Lo explicamos en cómo salir de deudas.'],
          ['Luego, tu colchón', 'Una parte a tu fondo de emergencia.'],
          ['Después, enero', 'Aparta para los gastos de inicio de año: inscripciones, predial, seguros.'],
          ['Y el gusto, con monto fijo', 'Date un gusto, pero con un tope decidido desde antes.'],
        ])
        + p(`Si quieres empezar a ahorrar con lo que te sobre, revisa ${a(r(S.ahorro), 'cómo ahorrar si eres joven')}.`) },
    ],
    faq: [
      { p: '¿Cuántos días de aguinaldo me tocan en 2026?', r: 'Por lo menos 15 días de salario, según el artículo 87 de la Ley Federal del Trabajo. La iniciativa para subirlo a 30 días no se ha aprobado. Tu empresa puede darte más, pero no menos.' },
      { p: '¿Cuándo es la fecha límite para pagar el aguinaldo?', r: 'Antes del 20 de diciembre, según la Ley Federal del Trabajo.' },
      { p: '¿Me toca aguinaldo si no trabajé todo el año?', r: 'Sí, la parte proporcional al tiempo que trabajaste, aunque ya no estés en ese empleo en diciembre. Divide tu aguinaldo de año completo entre 365 y multiplícalo por los días trabajados.' },
      { p: '¿El aguinaldo paga impuestos?', r: 'Solo la parte que pase de 30 días de salario mínimo, que por la desindexación de 2016 se calcula con la UMA: en 2026, 30 × 117.31 pesos. Lo demás se suma a tu sueldo para calcular la retención.' },
      { p: '¿Qué hago si no me pagan el aguinaldo?', r: 'Pídelo por escrito y, si no te lo pagan, acude a PROFEDET, que orienta y representa gratis. Tienes un año para reclamar.' },
    ],
    fuentes: [F.lft, F.lisr, F.cpeum, F.uma, F.conasami, F.profedet, F.gacetaAguinaldo],
    relacionadas: [S.ahorro, S.deudas, S.tarjeta],
  },

  // =============== 7. Buen Fin 2026 (Clara) ===============
  // Revisada el 8 de noviembre de 2026: comunicados de PROFECO del 15, 22, 26 y 29 de octubre y del 5, 7 y 8 de noviembre
  // de 2026 (gob.mx/profeco), LFPC (texto vigente, reforma DOF 12-12-2025) y dos artículos de la revista Proteja su Dinero
  // de CONDUSEF. No hay boletín de CONDUSEF sobre el Buen Fin 2026: la regla «que dure más que el plazo» se da como consejo
  // nuestro. No se afirma derecho de devolución en compras en línea (el artículo 56 de la LFPC es de ventas a domicilio).
  {
    slug: S.buenfin, llamado: 'claraBuenFin', actualizado: '2026-11-08', actualizadoTxt: 'noviembre de 2026',
    titulo: 'Buen Fin 2026: cómo comprar sin endeudarte',
    descripcion: 'Cómo aprovechar el Buen Fin 2026 sin endeudarte: presupuesto, cómo saber si un descuento es real, meses sin intereses, compras en línea y tus derechos.',
    h1: 'Buen Fin 2026: cómo comprar sin endeudarte y saber si la oferta es real',
    lead: 'El Buen Fin 2026 va del 13 al 17 de noviembre. Puede servirte para comprar algo que de verdad necesitas a mejor precio, o para empezar diciembre con mensualidades que no te dejan respirar. Aquí está cómo hacer tu presupuesto, comprobar si un descuento es real, decidir si te conviene pagar a meses y qué hacer si algo sale mal, con lo que publican PROFECO, CONDUSEF y la Ley Federal de Protección al Consumidor.',
    secciones: [
      { h2: 'Lo básico del Buen Fin 2026', html: p('Según PROFECO, la edición 16 de El Buen Fin se realiza <b>del 13 al 17 de noviembre de 2026</b>. Durante esos días, la Procuraduría informó que tendrá más de mil servidoras y servidores públicos en 350 brigadas por todo el país y 169 módulos de atención en zonas de mucha afluencia, para orientar, recibir quejas y buscar soluciones en el momento.')
        + p('Si tienes un problema, el Teléfono del Consumidor es el <b>55 5568 8722</b> y el <b>800 468 8722</b>. También recibe denuncias en denunciasprofeco@profeco.gob.mx y asesoría en asesoria@profeco.gob.mx.') },
      { h2: 'Antes de comprar: dos listas y un tope', html: p('PROFECO recomienda definir tus necesidades con dos listas: una con lo <b>indispensable</b> y otra con lo que quieres pero no es esencial. Así puedes ver qué alcanzas a comprar sin sobreendeudarte. También sugiere poner un límite a cada compra y un presupuesto general que <b>no rebase tu capacidad de pago mensual</b>.')
        + p('La misma Procuraduría recuerda que, antes de sumar deudas nuevas, una decisión responsable puede ser adelantar pagos como el predial, liquidar lo que debes o ahorrar. CONDUSEF da un consejo parecido para cualquier compra impulsiva: date 24 horas antes de decidir.')
        + p('Esto es consejo nuestro: haz la cuenta con lo que te queda libre cada mes, no con tu sueldo completo, y escribe el tope antes del viernes 13. Con la oferta enfrente es más difícil decidir con calma.')
        + ejemplo('Después de tus gastos fijos te quedan $2,000 libres al mes y ya pagas $700 al mes de otra compra a meses. ¿Cuánto te quedaría si compras algo de $6,000 a 12 meses sin intereses?', ul([
          'Nueva mensualidad: $6,000 ÷ 12 = <b>$500</b>.',
          'Total a meses cada mes: $700 + $500 = <b>$1,200</b>.',
          'Lo que te queda libre: $2,000 − $1,200 = <b>$800</b> al mes, durante un año.',
        ]) + nota('Si con eso no cubres imprevistos ni ahorro, la compra no cabe, aunque la mensualidad «se vea chiquita».')) },
      { h2: 'Cómo saber si un descuento es real', html: p(`PROFECO tiene el sitio ${ext('https://elbuenfin.profeco.gob.mx/', 'Quién es Quién en los Precios en El Buen Fin')}. Según la Procuraduría, junto con la Secretaría de Economía monitorea desde el 17 de septiembre más de 490 productos (electrodomésticos, línea blanca, electrónica y otros de los más comprados en la campaña) en 30 ciudades.`)
        + ol([
          ['Filtra', 'Elige la ciudad desde donde vas a comprar, la categoría y el producto con su marca y modelo.'],
          ['Revisa el historial', 'Verás el precio mínimo, máximo y promedio que registró PROFECO en cada cadena, cómo ha cambiado y la dirección de la tienda.'],
          ['Compara con la oferta', 'Si el precio «rebajado» es igual o más alto que el que ya tenía antes, no es un descuento.'],
        ])
        + ejemplo('Una tienda anuncia una pantalla «antes $7,000, ahora $5,500». En el historial de PROFECO ves que en octubre esa misma pantalla, en esa cadena, costaba $5,200. ¿Es buena oferta?', ul([
          'Diferencia contra el precio de octubre: $5,500 − $5,200 = <b>$300</b> más caro.',
          'El «antes» del anuncio no coincide con el historial: no hay ahorro real.',
        ]))
        + p(`Antes de comprarle a una tienda que no conoces, PROFECO sugiere revisar su ${ext('https://burocomercial.profeco.gob.mx/', 'Buró Comercial')}: ahí aparece si el proveedor tiene quejas, en qué estado van y los motivos principales. Se busca por nombre o razón social, sin acentos ni comas, y por giro.`) },
      { h2: 'Meses sin intereses: cuándo te conviene', html: p('CONDUSEF lo dice claro: los meses sin intereses <b>no significan gratis</b>. Antes de aceptar una promoción, suma todas tus mensualidades y verifica que puedes pagarlas. Además, conviene no confundir dos cosas:')
        + tabla(['Esquema', 'Qué pagas'], [
          ['Meses sin intereses', 'El precio de contado dividido en las mensualidades pactadas. No pagas intereses si cumples cada pago.'],
          ['Pagos fijos', 'Sí pagas intereses, junto con el precio, en pagos semanales, quincenales o mensuales.'],
        ])
        + p('CONDUSEF explica que la mayoría de los contratos permiten al banco cancelar la promoción si dejas de pagar una mensualidad, y que cualquier incumplimiento genera intereses. También dice que la mayoría de los bancos permiten adelantar pagos, pero tienes que pedir que el abono se aplique a esa promoción; si no, se va a tu saldo normal.')
        + p('PROFECO añade dos cosas: revisa si el precio a meses es realmente una promoción que te beneficie a largo plazo, y usa su simulador de pagos a meses con el Costo Anual Total (CAT) de tu tarjeta para ver cuánto pagarías en total en cada plazo. Por ley, la tienda debe mostrarte de forma visible el monto total a pagar, con impuestos, comisiones, intereses y cualquier otro cargo, sea de contado o a crédito (artículo 7 Bis de la Ley Federal de Protección al Consumidor).')
        + ejemplo('Una consola cuesta $6,000 a 12 meses sin intereses. La misma tienda la da en $5,400 si pagas de contado, o en 12 pagos fijos de $575. ¿Qué cuesta cada opción?', ul([
          'Meses sin intereses: 12 × $500 = <b>$6,000</b>.',
          'De contado: <b>$5,400</b>; te ahorras $6,000 − $5,400 = <b>$600</b> si tienes el dinero sin tocar tu colchón.',
          'Pagos fijos: 12 × $575 = <b>$6,900</b>, es decir, $6,900 − $6,000 = <b>$900</b> de más.',
        ]))
        + p(`Esto es consejo nuestro: compra a meses solo lo que te va a durar más que el plazo de pago, y no lo uses para cosas que se acaban pronto. Si ya traes saldo en tu tarjeta, revisa primero ${a(r(S.deudas), 'cómo salir de deudas')}; y si quieres entender corte, pago mínimo y CAT, está en ${a(r(S.tarjeta), 'cómo funciona una tarjeta de crédito')}.`) },
      { h2: 'Si compras en línea', html: p('PROFECO recomienda, para comprar por internet en el Buen Fin:')
        + ul([
          'Usar una conexión segura y entrar solo a sitios conocidos y con buena reputación.',
          'Verificar que la página tenga «https», el candado y un certificado vigente, sobre todo donde capturas los datos de tu tarjeta.',
          'Leer términos y condiciones, costos de envío y cargos adicionales, formas de pago, garantía y políticas de cambio o devolución.',
          'Revisar que la descripción del producto sea clara y en español, y que te digan la disponibilidad y el tiempo de entrega.',
          'Guardar el número de pedido, el nombre del vendedor y los correos que intercambien: te sirven si tienes que reclamar.',
        ])
        + p('La ley también pone obligaciones a la tienda: antes de la compra debe darte su domicilio físico, teléfonos y otros medios para reclamar, y decirte los términos, costos, cargos adicionales y formas de pago (artículo 76 Bis). PROFECO añade que el domicilio publicado debe estar en México y que el monto total debe aparecer en moneda nacional.') },
      { h2: 'Tus derechos si algo sale mal', html: ul([
          '<b>Te tienen que respetar lo anunciado.</b> La tienda está obligada a respetar los precios, garantías, plazos y demás condiciones que ofreció (artículo 7), y a entregarte el producto según lo que prometió su publicidad (artículo 42).',
          '<b>No te pueden negar lo que anuncian como disponible.</b> Tampoco condicionar la venta a que compres otra cosa (artículo 43).',
          '<b>La garantía no puede ser menor a 90 días</b> desde que recibes el producto (artículo 77), y la póliza debe dártela por escrito al entregártelo (artículo 78).',
          '<b>Si el producto no corresponde a lo que te ofrecieron</b>, puedes pedir que te lo cambien o que te devuelvan tu dinero, más una bonificación de al menos el 20 % de lo que pagaste (artículos 92 y 92 Ter). Tienes dos meses desde que lo recibiste para reclamar, y la tienda debe resolver en máximo 15 días (artículo 93).',
        ])
        + p('Si tu producto falla, PROFECO recomienda acudir de inmediato con el proveedor y no llevarlo con terceros: si alguien ajeno lo abre o intenta repararlo, la garantía se invalida. Conserva tus comprobantes y, si la tienda se niega, presenta tu queja con PROFECO.')
        + caja('Guarda todo', p('Ticket o factura, póliza de garantía, capturas de la oferta con su precio y condiciones, y los correos o mensajes con la tienda. Sin pruebas es más difícil reclamar.')) },
    ],
    faq: [
      { p: '¿Cuándo es el Buen Fin 2026?', r: 'Del viernes 13 al martes 17 de noviembre de 2026, según PROFECO.' },
      { p: '¿Cómo sé si un descuento del Buen Fin es real?', r: 'Busca el producto, con su marca y modelo, en Quién es Quién en los Precios en El Buen Fin de PROFECO (elbuenfin.profeco.gob.mx). Ahí ves el precio mínimo, máximo, promedio y su historial por tienda desde septiembre.' },
      { p: '¿Me conviene comprar a meses sin intereses en el Buen Fin?', r: 'Solo si sumas todas tus mensualidades y te caben en lo que te queda libre cada mes. CONDUSEF recuerda que no significa gratis y que dejar de pagar una mensualidad genera intereses. Compara también contra el precio de contado.' },
      { p: '¿Qué hago si una tienda no respeta el precio o la promoción?', r: 'La ley la obliga a respetar lo que anunció. Guarda la captura o el folleto y repórtalo a PROFECO al 55 5568 8722 o al 800 468 8722, o en uno de sus módulos del Buen Fin.' },
      { p: '¿Cuánto dura la garantía de lo que compre?', r: 'La que diga la póliza, pero nunca menos de 90 días desde que recibes el producto, según el artículo 77 de la Ley Federal de Protección al Consumidor.' },
    ],
    fuentes: [F.profecoAcciones, F.profecoPresupuesto, F.profecoComparar, F.profecoMicrositio, F.profecoLinea, F.profecoBuro, F.profecoGarantia, F.lfpc, F.condusefMsi, F.condusefHiper],
    relacionadas: [S.tarjeta, S.deudas, S.aguinaldo],
  },
  // =============== 8. Presupuesto personal (Clara) ===============
  // Revisada el 5 de diciembre de 2026: Conduguía «Cómo hacer un presupuesto» de CONDUSEF (gob.mx), tres artículos de la
  // revista Proteja su Dinero (marzo, agosto y noviembre de 2026), ENIF 2024 del INEGI, fondo de emergencia de CONDUSEF y
  // la LFT (art. 87, aguinaldo). La regla 50/30/20 se presenta como método popular, no oficial. El reparto quincenal, la
  // columna «real» de la plantilla y usar el mes más bajo con ingresos variables son consejo nuestro y se dice así.
  {
    slug: S.presupuesto, llamado: 'claraPresupuesto', actualizado: '2026-12-05', actualizadoTxt: 'diciembre de 2026',
    titulo: 'Cómo hacer un presupuesto personal, con ejemplo y plantilla',
    descripcion: 'Haz hoy tu presupuesto personal mensual o quincenal: pasos, ejemplo con números, plantilla para copiar y qué hacer si no te alcanza.',
    h1: 'Cómo hacer un presupuesto personal que sí se cumpla (mensual o quincenal)',
    lead: 'Un presupuesto personal es decidir por escrito, antes de que llegue tu quincena, a dónde va cada peso. Se arma en una sola sentada con una libreta, una hoja de cálculo o las notas del celular, y se sostiene con diez minutos de revisión a la semana. Aquí tienes los pasos, un ejemplo con números de una quincena real, una plantilla para copiar y qué hacer cuando no te alcanza.',
    secciones: [
      { h2: '¿Qué es un presupuesto personal y para qué sirve?', html: caja('Lo esencial', ul([
          'Escríbelo: en papel, hoja de cálculo o app, pero no de memoria.',
          'Planea con el dinero que de verdad te llega; si cambia cada mes, con el mes más bajo.',
          'El ahorro y el pago de deudas van como gastos fijos, no con «lo que sobre».',
          'Revísalo diez minutos cada semana y ajusta antes de que se acabe la quincena.',
        ]))
        + p('CONDUSEF lo define como un <b>registro de tus ingresos y gastos que se lleva por escrito, no mentalmente</b>. Con él sabes en qué y cuánto gastas, cuánto puedes ahorrar y cuánto puedes pagar sin ahogarte.')
        + p('Casi todos llevan alguna cuenta, pero pocos hacen un plan. Según la ENIF 2024 del INEGI, el <b>65.3 %</b> de las personas de 18 a 70 años llevó algún registro de sus gastos; de ese grupo, solo el <b>23.9 %</b> llevó un presupuesto o un registro de sus ingresos y gastos.') },

      { h2: '¿Cómo hacer un presupuesto personal paso a paso?', html: p('Estos son los pasos de la guía de CONDUSEF, con lo que nosotros agregamos para que funcione con un sueldo chico. Ten a la mano tus últimos recibos, tu estado de cuenta y tu app del banco.')
        + ol([
          ['Anota todo lo que te entra', 'Sueldo, beca, ventas, propinas, lo que te dan en casa. CONDUSEF los separa en fijos (llegan igual cada mes, como un sueldo) y variables (cambian, como propinas, comisiones o bonos). Consejo nuestro: si tu ingreso cambia, revisa tus últimos meses y planea con el más bajo; lo que llegue de más va directo a ahorro o deudas.'],
          ['Anota en qué se te va', 'Durante dos a cuatro semanas apunta cada gasto, hasta el más pequeño: un café, una recarga, un envío. CONDUSEF sugiere hacerlo en una libreta conforme gastas. Suma también los pagos que no son mensuales: la luz y el agua muchas veces llegan cada dos meses, así que divide el recibo entre dos y apártalo cada mes.'],
          ['Agrúpalo en categorías', 'Vivienda, comida, transporte, escuela, salud, diversión. Separa los gastos fijos (los pagas cada mes sí o sí) de los variables (cambian según tus gustos y planes). CONDUSEF recomienda poner el ahorro y el pago de deudas como dos categorías fijas.'],
          ['Saca tu balance', 'Ingresos menos gastos. Si sale positivo, ese excedente va a tus metas. Si sale en cero, cualquier imprevisto te desbalancea. Si sale negativo, estás pidiendo prestado para vivir y toca recortar antes de cualquier otra cosa.'],
          ['Dale un destino a cada peso antes de gastarlo', 'Consejo nuestro: reparte el ingreso completo entre tus categorías hasta que el balance quede en cero, contando el ahorro como un gasto más. Así nada queda «suelto» para irse en antojos.'],
          ['Revisa cada semana', 'CONDUSEF recomienda dedicar unos minutos cada semana a ver cuánto llevas gastado y cuánto te queda: es más fácil corregir a tiempo que cuando el dinero ya se acabó.'],
        ])
        + nota('CONDUSEF aclara que al principio es normal que tus gastos reales no coincidan con lo que planeaste. El objetivo del primer mes es empezar a poner orden, no ser exacto.') },

      { h2: '¿Cómo hacer un presupuesto personal quincenal?', html: p('CONDUSEF recomienda hacerlo cada mes, porque la mayoría de los servicios (renta, teléfono, tarjeta) se pagan por mes. Si cobras cada quincena, consejo nuestro: haz el plan del mes completo y luego decide qué sale de cada quincena, según la fecha en que vence cada pago.')
        + ejemplo('Sofía tiene 21 años, comparte depa y gana $4,800 por quincena. Su luz llega cada dos meses por $360 y paga $600 al mes de una compra a meses. ¿Cómo queda su presupuesto?', tabla(['Categoría', 'Al mes', 'Quincena del 15', 'Quincena del 30'], [
            ['Renta (su parte)', '$3,000', '$1,500', '$1,500'],
            ['Comida', '$2,400', '$1,200', '$1,200'],
            ['Transporte', '$1,200', '$600', '$600'],
            ['Ahorro (fondo de emergencia)', '$960', '$480', '$480'],
            ['Pago de su compra a meses', '$600', '$600', '—'],
            ['Celular e internet', '$300', '—', '$300'],
            ['Luz ($360 ÷ 2 meses)', '$180', '—', '$180'],
            ['Salidas y gustos', '$700', '$350', '$350'],
            ['Imprevistos y varios', '$260', '$70', '$190'],
            ['<b>Total</b>', '<b>$9,600</b>', '<b>$4,800</b>', '<b>$4,800</b>'],
          ])
          + ul([
            'Ingreso del mes: 2 × $4,800 = <b>$9,600</b>.',
            'Lo que planeó gastar y apartar: $3,000 + $2,400 + $1,200 + $960 + $600 + $300 + $180 + $700 + $260 = <b>$9,600</b>.',
            'Balance: $9,600 − $9,600 = <b>$0</b>: cada peso tiene destino, y aun así está ahorrando el 10 %.',
            'Su ahorro al año, si lo sostiene: 12 × $960 = <b>$11,520</b>.',
          ]))
        + p('Fíjate en dos cosas del ejemplo: el ahorro sale primero, el mismo día de pago, y los gastos grandes que vencen una sola vez al mes se reparten para que ninguna quincena quede vacía.') },

      { h2: 'Plantilla de presupuesto personal para copiar', html: p('Cópiala en una libreta, en una hoja de cálculo o en las notas de tu celular. La columna «Real» es consejo nuestro: la llenas en tu revisión de cada semana y te dice dónde se te está yendo el dinero.')
        + tabla(['Concepto', 'Planeado', 'Real', 'Diferencia'], [
            ['Ingresos fijos (sueldo, beca)', '', '', ''],
            ['Ingresos variables (propinas, ventas, bonos)', '', '', ''],
            ['<b>Total de ingresos</b>', '', '', ''],
            ['Ahorro (va primero)', '', '', ''],
            ['Pago de deudas', '', '', ''],
            ['Vivienda y servicios', '', '', ''],
            ['Comida', '', '', ''],
            ['Transporte', '', '', ''],
            ['Escuela', '', '', ''],
            ['Salud', '', '', ''],
            ['Salidas y gustos', '', '', ''],
            ['Imprevistos y varios', '', '', ''],
            ['<b>Total de gastos</b>', '', '', ''],
            ['<b>Balance (ingresos − gastos)</b>', '', '', ''],
          ], 'Diferencia = planeado − real. Si sale negativa en una categoría, ese mes cubre el faltante quitándolo de otra categoría, no de tu tarjeta.')
        + p(`Si prefieres no hacer cuentas a mano, nuestra ${a('/learn/herramientas/gastos-diarios/', 'calculadora de gastos diarios')} te dice cuánto puedes gastar al día con lo que te queda hasta tu siguiente pago.`) },

      { h2: '¿Qué es la regla 50 30 20 y sí funciona con un sueldo chico?', html: p('Es un método popular que reparte el ingreso en <b>50 % necesidades, 30 % gustos y 20 % ahorro o deudas</b>. No es una regla oficial de CONDUSEF ni de Banxico: sirve como referencia, pero con un ingreso bajo casi nunca cuadra, porque la renta, la comida y el transporte se llevan más de la mitad.')
        + ejemplo('Con los mismos $9,600 al mes de Sofía, ¿cómo quedaría la regla 50 30 20 contra sus necesidades reales?', ul([
            'Necesidades según la regla: 50 % de $9,600 = <b>$4,800</b>.',
            'Sus necesidades reales (renta, comida, transporte, celular y luz): $3,000 + $2,400 + $1,200 + $300 + $180 = <b>$7,080</b>.',
            'Le faltarían $7,080 − $4,800 = <b>$2,280</b> para cumplir la regla tal cual.',
          ]))
        + p('Consejo nuestro: no abandones el presupuesto porque la regla no te sale. Primero cubre tus necesidades reales, luego aparta un ahorro que sí puedas sostener (aunque sea el 5 o el 10 %) y deja para gustos lo que quede. Cuando ganes más, sube el ahorro antes que los gustos.')
        + p(`Con las deudas, CONDUSEF advierte que no hay un límite igual para todos y que «poder pagar la mensualidad» no significa que tus finanzas estén bien. Antes de sumar otra, pregúntate cuánto de tu ingreso ya va a deudas, si podrías seguir pagando con un imprevisto y si la nueva mensualidad te obliga a dejar de ahorrar o de cubrir algo necesario. Si ya traes varias, empieza por ${a(r(S.deudas), 'cómo salir de deudas')}.`) },

      { h2: '¿Por qué no se cumple mi presupuesto? Errores comunes', html: tabla(['Error', 'Qué hacer'], [
          ['Llevarlo de memoria', 'CONDUSEF lo dice directo: pasar de la cuenta mental a una libreta, hoja de cálculo o app es lo que deja ver las fugas.'],
          ['Olvidar lo que no es mensual', 'Luz y agua bimestrales, inscripciones, cumpleaños, regalos, el pago anual de algo. Divide cada uno entre los meses que faltan y apártalo.'],
          ['No dejar categoría de imprevistos', 'Siempre pasa algo. Deja un monto pequeño para «varios» y, aparte, construye tu fondo de emergencia.'],
          ['Planear con tu mejor mes', 'Si tu ingreso cambia, planea con el más bajo. Lo que llegue de más es ganancia, no permiso para gastar.'],
          ['Metas imposibles', 'CONDUSEF pide metas realistas, de acuerdo con tus posibilidades. Un ahorro chico que cumples vale más que uno grande que abandonas en dos semanas.'],
          ['Revisar solo a fin de mes', 'Para entonces ya no hay nada que corregir. Revisa cada semana.'],
          ['Tapar el faltante con la tarjeta', 'Si te pasaste en una categoría, recorta otra ese mismo mes. Usar un crédito para pagar otro o pedir prestado por un imprevisto pequeño están entre las señales de alerta que menciona CONDUSEF.'],
        ])
        + p('Si un mes de plano no te alcanza, CONDUSEF sugiere eliminar los gastos innecesarios y recortar los que se pueda. Empieza por los variables (comidas fuera, envíos, suscripciones que no usas) antes de tocar tu ahorro.') },

      { h2: 'Tu presupuesto de enero: aguinaldo y cuesta de enero', html: p('La Ley Federal del Trabajo obliga a pagar el aguinaldo <b>antes del 20 de diciembre</b>, y es de al menos <b>15 días de salario</b> (artículo 87). Es buen momento para hacer tu primer presupuesto, porque enero suele traer gastos que no llegan otros meses: inscripciones, útiles, regalos de Reyes y lo que cargaste a la tarjeta en diciembre.')
        + ol([
          ['Antes de gastar el aguinaldo', 'Haz el presupuesto de enero con tu ingreso normal y anota los gastos extra que ya sabes que vienen.'],
          ['Cubre primero lo que ya debes', 'Si traes saldo en la tarjeta o compras a meses, aparta lo de enero y febrero.'],
          ['Arranca tu fondo de emergencia', 'CONDUSEF recomienda que equivalga a tres a seis meses de tus gastos. Si es mucho, empieza con la meta de un mes.'],
          ['Lo que quede, para disfrutarlo', 'Con lo demás cubierto, gastarte una parte en algo que quieras también cabe en el plan.'],
        ])
        + p(`Si todavía no sabes cuánto te toca, calcúlalo con nuestra guía de ${a(r(S.aguinaldo), 'aguinaldo')}.`) },
    ],
    faq: [
      { p: '¿Cómo hacer un presupuesto personal mensual?', r: 'Anota todo lo que te entra en el mes, registra durante dos a cuatro semanas en qué se te va, agrúpalo en categorías (con el ahorro y las deudas como gastos fijos), resta gastos a ingresos y revisa cada semana cómo vas. CONDUSEF recomienda hacerlo por escrito y cada mes.' },
      { p: '¿Cómo hacer un presupuesto personal quincenal?', r: 'Haz el plan del mes completo y después reparte cada gasto en la quincena en que vence. El ahorro se aparta el mismo día de pago en las dos quincenas, y los gastos grandes se dividen para que ninguna quincena quede vacía.' },
      { p: '¿Qué es la regla 50 30 20?', r: 'Un método popular que reparte el ingreso en 50 % necesidades, 30 % gustos y 20 % ahorro o deudas. No es una regla oficial; con un ingreso bajo, lo normal es que las necesidades pasen del 50 %, así que úsala solo como referencia.' },
      { p: '¿Cómo hago un presupuesto si mis ingresos cambian cada mes?', r: 'Revisa lo que ganaste en tus últimos meses y planea con el más bajo. Cubre tus necesidades básicas con lo que sí es seguro, como recomienda CONDUSEF, y manda lo que llegue de más a ahorro o a deudas.' },
      { p: '¿Es mejor hacer mi presupuesto en Excel, en una libreta o en una app?', r: 'El que sí vayas a usar cada semana. CONDUSEF solo pide que sea por escrito: libreta, hoja de cálculo o app funcionan igual si revisas lo planeado contra lo real.' },
    ],
    fuentes: [F.condusefGuiaPresupuesto, F.condusefRumbo, F.condusefOrganiza, F.condusefApriete, F.condusefEmergencia, F.enif, F.lft],
    relacionadas: [S.ahorro, S.deudas, S.aguinaldo],
  },
];

// ---------- consultas ----------
export const articuloFinanzas = slug => ARTICULOS_FINANZAS.find(x => x.slug === slug) || null;
export const rutaArticuloFinanzas = x => r(x.slug);
export const tituloArticuloFinanzas = x => conMarca(x.titulo);
export const tituloIndiceFinanzas = () => conMarca(FINANZAS.indice.titulo);
export const llamadoDe = x => LLAMADO[x.llamado];
export const urlsFinanzas = () => [RUTA_FINANZAS, ...ARTICULOS_FINANZAS.map(rutaArticuloFinanzas)];
export const textoDeArticulo = x => [x.lead, ...x.secciones.map(y => textoPlano(y.html)), ...(x.faq || []).map(f => f.r)].join(' ');

const NOTA_PIE = `Vorka Learn es la sección de guías de Vorka México. ${AVISO_FINANZAS} No estamos afiliados a CONDUSEF, al Banco de México ni a ninguna institución financiera, y no recomendamos bancos, tarjetas ni productos de terceros.`;

// Página de un artículo de finanzas, o null si no existe. anuncios: configAnuncios(env) o null (apagados).
export function paginaArticuloFinanzas(slug, anuncios = null) {
  const x = articuloFinanzas(slug);
  if (!x) return null;
  const ruta = rutaArticuloFinanzas(x);
  const rel = x.relacionadas.map(articuloFinanzas).filter(Boolean).slice(0, 3).map(y => ({ href: rutaArticuloFinanzas(y), h1: y.h1, descripcion: y.descripcion }));
  return paginaArticulo(x, {
    ruta, titulo: tituloArticuloFinanzas(x), lugares: [['Vorka Learn', RUTA_LEARN], [FINANZAS.nombre, RUTA_FINANZAS], [x.h1, ruta]],
    kicker: `Guía · ${FINANZAS.nombre}`, imagen: OG_FINANZAS, actual: FINANZAS.clave, anuncios, actualizado: x.actualizado || ACTUALIZADO_FIN, actualizadoTxt: x.actualizadoTxt || ACTUALIZADO_TXT,
    notaFuentes: `<p class="gu-nota">Actualizado: ${x.actualizadoTxt || ACTUALIZADO_TXT}. Revisamos cada dato en estas fuentes; las reglas y las condiciones de cada institución pueden cambiar, así que confírmalas en tu contrato o con la institución.</p>
    <p class="gu-nota lr-aviso-fin"><b>${AVISO_FINANZAS}</b></p>`,
    llamado: LLAMADO[x.llamado], compartirTexto: 'Compártela con quien le pueda ayudar a cuidar su dinero.',
    rel, relTitulo: 'Más guías de finanzas personales', notaPie: NOTA_PIE,
  });
}

// El índice de la sección (/learn/finanzas/) lo arma src/learn/paginas.js › paginaIndiceSeccion('finanzas'), igual que el
// de cada examen; la sección está registrada en el catálogo de Learn (src/learn/datos.js).
