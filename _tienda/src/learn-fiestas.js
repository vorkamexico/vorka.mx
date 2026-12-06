// Vorka Learn › Fiestas y eventos (vorka.mx/learn/fiestas/…): guías para organizar una celebración (XV años, boda,
// bautizo, graduación): la invitación, la confirmación de asistencia y qué revisar antes de contratar proveedores.
// Misma plantilla editorial que el resto de Learn (src/learn/tema.js → paginaArticulo). Catálogo y rutas: src/learn/datos.js
// (TEMAS) y src/simulador/guias.js (TEMAS_T).
// Reglas (política de la organización: sin inventar datos):
//  - Todo dato concreto sale de la fuente oficial que el artículo cita en «Fuentes»: comunicados de PROFECO en gob.mx
//    (salones de fiestas, 4 de julio de 2025; paquetes de graduación, 17 de julio de 2026) y el Registro Público de Contratos
//    de Adhesión de PROFECO. Revisadas el 6 de noviembre de 2026. Lo demás (qué poner y cuándo mandar la invitación) se dice
//    como consejo nuestro, alineado con la guía rápida de cada evento de Brindi (src/brindi-guias.js).
//  - No afirmamos obligaciones legales del anfitrión sobre los datos de sus invitados (la ley de datos personales exceptúa
//    el uso exclusivamente personal); solo consejo de pedir lo mínimo.
//  - Un solo llamado final: Brindi (/tienda/brindi/), descrito con lo que hace su ficha (src/brindi.js) y lo que NO hace
//    (no manda mensajes por ti), sin precios.
import { p, ul, ol, tabla, nota, caja } from './learn/piezas.js';
import { crearTema } from './learn/tema.js';
import { llamadoProducto } from './learn/cta.js';
import { ARTICULOS_NEGOCIO, TEMA_NEGOCIO } from './learn-negocio.js';

// «Sigue leyendo» mientras la sección tiene una sola guía: la de eventos con cupo y entradas de Negocio pequeño
const deNegocio = slug => { const y = ARTICULOS_NEGOCIO.find(z => z.slug === slug); return y ? [{ href: TEMA_NEGOCIO.rutaDe(y), h1: y.h1, descripcion: y.descripcion }] : []; };

export const ACTUALIZADO_FIE = '2026-11-06';
const ACTUALIZADO_TXT = 'noviembre de 2026';
export const AVISO_FIESTAS = 'Información general con fines educativos; no es asesoría legal.';

export const FIESTAS = {
  clave: 'fiestas', nombre: 'Fiestas y eventos', corto: 'Fiestas',
  indice: {
    titulo: 'Fiestas y eventos: guías para organizar tu celebración',
    descripcion: 'Guías para tus XV años, boda, cumpleaños o posada: la invitación digital, la confirmación de asistencia y qué revisar antes de contratar el salón.',
    h1: 'Guías para organizar tu fiesta',
    lead: 'La invitación, las confirmaciones y los proveedores de tu celebración, con consejos prácticos y lo que recomienda PROFECO antes de firmar un contrato.',
  },
};

// ---------- fuentes (todas revisadas el 6 de noviembre de 2026) ----------
const F = {
  profecoSalones: { nombre: 'PROFECO: orienta a las y los consumidores sobre la contratación de salones de fiestas infantiles (4 de julio de 2025)', url: 'https://www.gob.mx/profeco/prensa/profeco-orienta-a-las-y-los-consumidores-sobre-contratacion-de-salones-de-fiestas-infantiles?idiom=es' },
  profecoGraduaciones: { nombre: 'PROFECO: cómo contratar paquetes para graduaciones de forma segura (17 de julio de 2026)', url: 'https://www.gob.mx/profeco/prensa/profeco-como-contratar-paquetes-para-graduaciones-de-forma-segura?idiom=es' },
  rpca: { nombre: 'PROFECO: Registro Público de Contratos de Adhesión (consulta de contratos registrados)', url: 'https://rpca.profeco.gob.mx/' },
};

const S = { invitacion: 'como-hacer-invitaciones-digitales', posada: 'invitacion-para-posada-navidena' };

const LLAMADO = {
  brindi: llamadoProducto({ etiqueta: 'Conoce Brindi', producto: 'Brindi', de: 'Invitaciones digitales · Vorka México', icono: 'sobre', chip: 'Créala gratis',
    titulo: '¿Quieres tu invitación digital lista hoy?',
    texto: 'Para XV años, bodas, cumpleaños, baby shower, bautizos y posadas. La creas gratis y pagas solo al publicarla, un pago único por evento.',
    puntos: ['Tus invitados la abren en cualquier celular, <b>sin instalar nada</b>.', 'Mapa, itinerario, vestimenta y mesa de regalos en un solo enlace.', 'Confirman cuántos van y tú ves en tiempo real quién viene.', 'Según el plan, enlace personal por invitado o pase con QR para la entrada.'],
    nota: 'Brindi no manda mensajes por ti: tú compartes la invitación desde tu propio WhatsApp.',
    href: '/tienda/brindi/', boton: 'Crear mi invitación', href2: '/tienda/brindi/xv-anos/', boton2: 'Ver la de XV años' }),
  posada: llamadoProducto({ etiqueta: 'Conoce Brindi', producto: 'Brindi', de: 'Posadas y eventos · Vorka México', icono: 'sobre', chip: 'Gratis hasta 30',
    titulo: '¿Quieres la liga de tu posada lista hoy?',
    texto: 'Armas la página de tu posada en un minuto, la compartes por WhatsApp y cada quien aparta su lugar. Gratis hasta 30 personas.',
    puntos: ['Apartan su lugar (y el de sus acompañantes) <b>sin crear cuenta</b>.', 'Fecha, lugar con mapa y qué llevar en una sola liga.', 'Ves en tiempo real cuántos van.', 'Cada quien recibe su entrada con QR y la escaneas en la puerta.'],
    nota: 'Brindi no manda mensajes por ti: tú compartes la liga desde tu propio WhatsApp.',
    href: '/tienda/brindi/posadas/', boton: 'Armar mi posada', href2: '/tienda/brindi/', boton2: 'Ver todo Brindi' }),
};

// ---------- los artículos ----------
export const ARTICULOS_FIESTAS = [
  {
    slug: S.invitacion, llamado: 'brindi',
    titulo: 'Cómo hacer una invitación digital con confirmación',
    descripcion: 'Cómo hacer tu invitación digital de XV años, boda o cumpleaños con ubicación y confirmación de asistencia: qué poner y cuándo mandarla.',
    h1: 'Cómo hacer una invitación digital con ubicación y confirmación de asistencia',
    actualizado: '2026-12-06', actualizadoTxt: 'diciembre de 2026',
    lead: 'Una invitación digital llega en segundos, se corrige sin reimprimir y te dice quién va. Para que funcione hay que cuidar tres cosas: lo que pones, cuándo la mandas y cómo pides que confirmen. Aquí está cada una, y lo que recomienda PROFECO antes de contratar el salón.',
    secciones: [
      { h2: 'Qué poner en la invitación', html: p('Esto es consejo nuestro. Ordénala como la van a leer tus invitados: primero qué se celebra y cuándo, luego dónde, y al final los detalles.')
        + tabla(['Qué', 'Para qué sirve'], [
          ['Quién celebra, qué y la fecha', 'Lo primero que se ve. Si la ceremonia y la recepción son en días distintos, pon las dos.'],
          ['Papás y padrinos', 'Es costumbre nombrarlos en XV años, bodas y bautizos.'],
          ['Lugar, hora y mapa', 'De cada sitio (misa, ceremonia civil, recepción). Con el mapa nadie se pierde.'],
          ['Itinerario', 'A qué hora es cada momento (vals, cena, fiesta), para que nadie llegue cuando ya pasó lo importante.'],
          ['Código de vestimenta', 'Si hay un color reservado para la quinceañera, la novia o las damas, dilo desde el principio.'],
          ['Mesa de regalos', 'El enlace o el número de evento, para que no tengan que preguntarte.'],
          ['Confirmación con fecha límite', 'Lo que te dice cuántas mesas y platillos apartar.'],
          ['Hospedaje y transporte', 'Si vienen invitados de otra ciudad.'],
        ])
        + caja('Lugares por invitado', p('Si la invitación es para una familia, di cuántos lugares tiene reservados. Así cada quien confirma solo los suyos y nadie llega con acompañantes de más.')) },
      { h2: 'Cuándo mandarla', html: p('Esto es consejo nuestro; no hay una regla oficial, y depende de cuánta gente viaja:')
        + tabla(['Momento', 'Qué mandar'], [
          ['De 2 a 6 meses antes', 'Un aviso de «reserva la fecha» a padrinos y a quien tiene que viajar.'],
          ['De 5 a 8 semanas antes', 'La invitación completa, con fecha límite para confirmar.'],
          ['1 o 2 semanas antes de la fecha límite', 'Un recordatorio solo a quien no ha respondido.'],
          ['La semana del evento', 'Si cambia un horario o un lugar, corrígelo en la invitación y avisa del cambio.'],
        ]) },
      { h2: 'Cómo pedir que confirmen (y que sí lo hagan)', html: p('Esto es consejo nuestro:') + ol([
          ['Pon una fecha límite clara', 'Por ejemplo, tres semanas antes del evento. Sin fecha, nadie se siente obligado a responder.'],
          ['Pide solo lo necesario', 'Si asiste, cuántas personas y, si vas a dar cena, si alguien tiene una necesidad de alimentación. No pidas datos que no vas a usar.'],
          ['Hazlo fácil', 'Que puedan confirmar con un toque desde el celular, sin crear cuentas ni descargar nada.'],
          ['Recuerda solo a quien falta', 'Un mensaje corto y amable a quien no ha respondido, no a todos.'],
        ]) },
      { h2: 'Cómo mandarla por WhatsApp', html: ul([
          '<b>Un mensaje corto y personal</b>: «¡Hola, tía Lupita! Te comparto la invitación a los XV de Sofía. Nos encantaría que nos acompañes; confírmanos aquí antes del 15 de marzo».',
          '<b>Un enlace por familia</b>, si puedes: así cada quien ve su nombre y sus lugares, y sabes exactamente quién confirmó.',
          '<b>Para quien no usa WhatsApp</b>: imprime un código QR de la invitación en una tarjeta sencilla.',
        ]) + nota('Consejo nuestro: manda los mensajes tú, desde tu número. La gente abre más lo que le llega de alguien que conoce.') },
      { h2: 'Antes de contratar el salón y los proveedores', html: p('PROFECO recomienda, al contratar un salón de fiestas:')
        + ul([
          '<b>Cotizar con al menos tres proveedores</b> antes de contratar.',
          '<b>Revisar que el contrato esté registrado</b> en el Registro Público de Contratos de Adhesión de PROFECO (rpca.profeco.gob.mx).',
          'Preguntar si cobran de más por servicios externos, como meseros, música o comida que tú lleves.',
          'Tomar en cuenta que suelen pedir un anticipo, frecuentemente del 50 %.',
        ])
        + p('Y para paquetes de eventos (por ejemplo, de graduación), PROFECO pide que el contrato especifique los servicios, las fechas de entrega, los costos, las formas de pago y las penalizaciones por cancelación, y que pidas factura, recibo o comprobante de lo que pagas.')
        + nota('Fuentes: comunicados de PROFECO sobre salones de fiestas (4 de julio de 2025) y paquetes de graduación (17 de julio de 2026).') },
      { h2: 'Antes de mandarla, revisa', html: ul([
          '¿El nombre, la fecha y las horas están bien escritos?',
          '¿El mapa abre en el lugar correcto?',
          '¿Dice cuántos lugares tiene cada invitado?',
          '¿Tiene fecha límite para confirmar?',
          '¿La abriste en tu celular y en el de alguien mayor de la familia?',
        ]) },
    ],
    faq: [
      { p: '¿Con cuánto tiempo se manda una invitación de XV años o de boda?', r: 'No hay una regla oficial. Como consejo nuestro, la invitación completa se manda de 5 a 8 semanas antes, con fecha límite para confirmar, y un aviso de «reserva la fecha» antes a quien tiene que viajar.' },
      { p: '¿Qué datos debe llevar una invitación digital?', r: 'Quién celebra y qué, la fecha, el lugar y la hora con mapa, el itinerario, el código de vestimenta si lo hay, la mesa de regalos, cuántos lugares tiene cada invitado y una fecha límite para confirmar.' },
      { p: '¿Qué revisar antes de contratar un salón de fiestas?', r: 'PROFECO recomienda cotizar con al menos tres proveedores, revisar que el contrato esté registrado en su Registro Público de Contratos de Adhesión, preguntar por cobros extra por servicios externos y pedir comprobante de lo que pagas.' },
    ],
    fuentes: [F.profecoSalones, F.profecoGraduaciones, F.rpca],
    relacionadas: [S.posada], relExtra: deNegocio('como-organizar-un-evento-y-cobrar-entradas'),
  },
  {
    slug: S.posada, llamado: 'posada', actualizado: '2026-12-06', actualizadoTxt: 'diciembre de 2026',
    titulo: 'Invitación para posada navideña 2026: qué poner y textos',
    descripcion: 'Cómo hacer la invitación de tu posada navideña 2026, de la familia o la empresa: qué poner, textos para WhatsApp y cómo saber cuántos van.',
    h1: 'Invitación para posada navideña 2026: qué poner, textos y cómo confirmar',
    lead: 'La posada se organiza en pocas semanas y todos tienen otras tres en el calendario. Una invitación clara, mandada a tiempo y con una forma fácil de confirmar te dice cuántos van antes de comprar la comida. Aquí está qué poner, textos para copiar y qué revisar si rentas un salón.',
    secciones: [
      { h2: 'Qué poner en la invitación de tu posada', html: caja('Lo esencial', ul([
          '<b>Qué, cuándo y dónde</b>: «Posada de la familia Ramírez», la fecha, la hora y el lugar con mapa.',
          '<b>Qué llevar</b>: el platillo, la colación o el regalo para el intercambio, con su monto si lo hay.',
          '<b>Cuántos lugares</b> y si pueden llevar acompañantes.',
          '<b>Una fecha límite para confirmar</b>, para saber cuánta comida comprar.',
        ]))
        + p('Esto es consejo nuestro. Si es de la empresa, agrega si se pide algo al llegar (gafete o registro) y si hay transporte o estacionamiento.') },
      { h2: 'Textos para la invitación de posada', html: p('Puedes copiarlos y cambiar los datos:')
        + tabla(['Para', 'Texto'], [
          ['La familia', '«¡Ya llegó la posada! Te esperamos el sábado 19 de diciembre a las 7:00 p.m. en casa de la abuela. Trae un platillo para compartir y un regalo de 200 pesos para el intercambio. Aparta tu lugar aquí antes del 15».'],
          ['Los amigos', '«Posada con piñata, ponche y karaoke el viernes 18 a las 8:00 p.m. Dinos si vas y con cuántos antes del miércoles para calcular la comida».'],
          ['La empresa', '«Te invitamos a la posada del equipo el jueves 17 de diciembre a las 7:00 p.m. en Terraza Los Pinos. Registra tu asistencia aquí antes del 10 de diciembre; en la entrada te pediremos tu QR».'],
        ]) },
      { h2: 'Cuándo mandarla', html: p('Esto es consejo nuestro; diciembre se llena rápido:')
        + tabla(['Posada', 'Cuándo'], [
          ['En casa, con familia o amigos', 'De 2 a 3 semanas antes, con fecha límite de confirmación.'],
          ['De la empresa', 'De 4 a 6 semanas antes, para apartar lugar y comida con tiempo.'],
          ['Recordatorio', 'Una semana antes, solo a quien no ha respondido.'],
        ]) },
      { h2: 'Cómo saber cuántos van', html: ol([
          ['Usa una liga para confirmar', 'Que cada quien aparte su lugar desde el celular, sin crear cuentas. Así no tienes que contar respuestas en el grupo.'],
          ['Pregunta por acompañantes', 'Que cada quien diga con cuántos va; el total es lo que importa para la comida.'],
          ['Pon fecha límite', 'Sin fecha, nadie siente que tiene que responder.'],
          ['Ten la lista a la mano el día de la posada', 'Si entregas algo en la puerta (regalo, boleto de rifa), sabrás quién falta.'],
        ]) + nota('Consejo nuestro: manda la liga tú, desde tu WhatsApp. La gente abre más lo que le llega de alguien que conoce.') },
      { h2: 'Si rentas un salón para la posada', html: p('PROFECO recomienda, al contratar un salón de fiestas:')
        + ul([
          '<b>Cotizar con al menos tres proveedores</b> antes de contratar.',
          '<b>Revisar que el contrato esté registrado</b> en el Registro Público de Contratos de Adhesión de PROFECO (rpca.profeco.gob.mx).',
          'Preguntar si cobran de más por servicios externos, como meseros, música o comida que tú lleves.',
          'Tomar en cuenta que suelen pedir un anticipo, frecuentemente del 50 %.',
        ]) + p('Y si contratas un paquete (salón con banquete, por ejemplo), PROFECO pide que el contrato especifique los servicios, las fechas, los costos, las formas de pago y las penalizaciones por cancelación, y que pidas factura, recibo o comprobante de lo que pagas.')
        + nota('Fuentes: comunicados de PROFECO sobre salones de fiestas (4 de julio de 2025) y paquetes de graduación (17 de julio de 2026).') },
      { h2: 'Antes de mandarla, revisa', html: ul([
          '¿La fecha y la hora están bien escritas?',
          '¿El mapa abre en el lugar correcto?',
          '¿Dice qué llevar y el monto del intercambio?',
          '¿Tiene fecha límite para confirmar?',
        ]) },
    ],
    faq: [
      { p: '¿Qué debe decir una invitación para posada?', r: 'Qué se celebra, la fecha, la hora, el lugar con mapa, qué llevar (platillo o regalo para el intercambio), si pueden llevar acompañantes y una fecha límite para confirmar.' },
      { p: '¿Con cuánto tiempo se manda la invitación de una posada?', r: 'Como consejo nuestro, de 2 a 3 semanas antes si es en casa y de 4 a 6 semanas si es de la empresa, con un recordatorio una semana antes a quien no ha respondido.' },
      { p: '¿Cómo hago una invitación de posada gratis?', r: 'Puedes armar la página de tu posada con Brindi, gratis hasta 30 personas: la compartes por WhatsApp, cada quien aparta su lugar y recibe su entrada con QR.' },
    ],
    fuentes: [F.profecoSalones, F.profecoGraduaciones, F.rpca],
    relacionadas: [S.invitacion], relExtra: deNegocio('como-organizar-un-evento-y-cobrar-entradas'),
  },
];

const NOTA_PIE = `Vorka Learn es la sección de guías de Vorka México. ${AVISO_FIESTAS} No estamos afiliados a PROFECO. Brindi es una app de Vorka México.`;

export const TEMA_FIESTAS = crearTema({
  seccion: FIESTAS, articulos: ARTICULOS_FIESTAS, llamados: LLAMADO, actualizado: ACTUALIZADO_FIE, actualizadoTxt: ACTUALIZADO_TXT,
  notaFuentes: `<p class="gu-nota">Actualizado: ${ACTUALIZADO_TXT}. Revisamos cada dato en estas fuentes; las recomendaciones de PROFECO pueden cambiar, así que confírmalas antes de contratar.</p>
    <p class="gu-nota lr-aviso-fin"><b>${AVISO_FIESTAS}</b></p>`,
  notaPie: NOTA_PIE, compartirTexto: 'Compártela con quien está organizando una fiesta.', relTitulo: 'Más guías de Vorka Learn',
});
export const RUTA_FIESTAS = TEMA_FIESTAS.ruta;
