// Vorka Learn › Negocio pequeño (vorka.mx/learn/negocio/…): guías prácticas para quien tiene un negocio chico (cafetería,
// estética, consultorio, venta por catálogo, eventos). Misma plantilla editorial que el resto de Learn (src/learn/tema.js →
// paginaArticulo). Rutas, sitemap y catálogo: src/simulador/guias.js (rutasLearn, urlsGuias) y src/learn/datos.js (TEMAS).
// Reglas (política de la organización: sin inventar datos):
//  - Todo dato concreto (cifras, reglas, obligaciones) sale de la fuente oficial que el artículo cita en «Fuentes»: INEGI,
//    la Ley Federal de Protección al Consumidor (PROFECO), la Ley Federal de Protección de Datos Personales en Posesión de
//    los Particulares y la Ley del ISR, en diputados.gob.mx; comunicados de PROFECO en gob.mx. Revisadas el 31 de octubre
//    de 2026. Donde no hay dato oficial, consejos prácticos sin cifras, dichos como consejo.
//    La de cómo darse de alta en el SAT por primera vez para facturar (Ley del ISR, artículos 113-A, 113-E a 113-J, texto
//    vigente con la reforma del DOF del 13-11-2026; el decreto de esa reforma en el DOF; Anexo 2 de la RMF 2026, fichas
//    1/CFF, 12/CFF, 14/CFF, 21/CFF, 28/CFF y 41/CFF; Código Fiscal de la Federación, artículo 17-D; Ley del IVA, artículo 1;
//    páginas del SAT de factura electrónica y su comunicado 3-2024 sobre el RESICO) se revisó el 17 de diciembre de 2026.
//    El mensaje para pedir datos fiscales, el calendario y la forma de apartar impuestos son consejo nuestro y se dicen así.
//  - Los números de los ejemplos son propios, inventados y marcados (la aritmética la revisa test/learn-temas.test.js).
//  - Un solo llamado final por artículo, a la app que corresponde, descrita con lo que hace hoy su ficha (src/vuelve.js,
//    src/agenda.js, src/vende.js, src/cupo.js), sin precios ni promesas. Lo que NO hace se dice.
//  - Aviso al final: información general; no es asesoría legal ni fiscal.
import { p, ul, ol, tabla, nota, caja, a, ext } from './learn/piezas.js';
import { crearTema } from './learn/tema.js';
import { llamadoProducto } from './learn/cta.js';
import { puenteServicios } from './learn/puente.js';

export const ACTUALIZADO_NEG = '2026-10-31';
const ACTUALIZADO_TXT = 'octubre de 2026';
export const AVISO_NEGOCIO = 'Información general con fines educativos; no es asesoría legal, fiscal ni contable.';

export const NEGOCIO = {
  clave: 'negocio', nombre: 'Negocio pequeño', corto: 'Negocio',
  indice: {
    titulo: 'Negocio pequeño: guías prácticas con fuentes',
    descripcion: 'Guías para tu negocio pequeño: clientes que regresan, citas que no se pierden, venta por catálogo con cuentas claras y eventos con cupo y lista.',
    h1: 'Guías para tu negocio pequeño',
    lead: 'Alta en el SAT y facturas, lealtad, citas, venta por catálogo y eventos, explicados con consejos que se pueden aplicar mañana y con lo que dicen el SAT, INEGI, PROFECO y las leyes que aplican.',
  },
};

// ---------- fuentes (todas revisadas el 31 de octubre de 2026) ----------
const F = {
  inegiCe: { nombre: 'INEGI: Comunicado de prensa 79/25, Censos Económicos 2024, resultados definitivos (24 de julio de 2025)', url: 'https://www.inegi.org.mx/contenidos/saladeprensa/boletines/2025/ce/CE2024_def.pdf' },
  lfpc: { nombre: 'Ley Federal de Protección al Consumidor (artículos 7, 7 Bis, 17, 18, 18 Bis, 46 a 50, 57, 92 Bis y 92 Ter; última reforma DOF 12-12-2025)', url: 'https://www.diputados.gob.mx/LeyesBiblio/pdf/LFPC.pdf' },
  datos: { nombre: 'Ley Federal de Protección de Datos Personales en Posesión de los Particulares (publicada en el DOF el 20 de marzo de 2025; artículos 14 y 15, aviso de privacidad)', url: 'https://www.diputados.gob.mx/LeyesBiblio/pdf/LFPDPPP.pdf' },
  lisr: { nombre: 'Ley del Impuesto sobre la Renta (artículo 113-E, Régimen Simplificado de Confianza, y disposiciones transitorias del decreto del 9 de diciembre de 2019)', url: 'https://www.diputados.gob.mx/LeyesBiblio/pdf/LISR.pdf' },
  // Alta en el SAT y primera factura (revisadas el 17 de diciembre de 2026)
  lisrResico: { nombre: 'Ley del Impuesto sobre la Renta, texto vigente (última reforma DOF 13-11-2026; artículos 113-A y 113-E a 113-J, Régimen Simplificado de Confianza), Cámara de Diputados', url: 'https://www.diputados.gob.mx/LeyesBiblio/pdf/LISR.pdf' },
  dofIsr2027: { nombre: 'DOF: Decreto por el que se reforman, adicionan y derogan diversas disposiciones de la Ley del Impuesto sobre la Renta (13 de noviembre de 2026; entra en vigor el 1 de enero de 2027)', url: 'https://dof.gob.mx/nota_detalle.php?codigo=5803758&fecha=13%2F11%2F2026' },
  anexo2: { nombre: 'SAT: Anexo 2 de la Resolución Miscelánea Fiscal para 2026, fichas 1/CFF (inscripción en el RFC), 12/CFF (Contraseña), 14/CFF (e.firma), 21/CFF (buzón tributario), 28/CFF (actualización de actividades) y 41/CFF (certificado de sello digital) (DOF 29-12-2025)', url: 'https://www.gob.mx/cms/uploads/attachment/file/1046285/Anexo_2_RMF_2026.pdf' },
  satFactura: { nombre: 'SAT: Genera facturas por tu actividad como persona física (aplicación gratuita del SAT)', url: 'https://wwwmat.sat.gob.mx/tramites/82914/genera-facturas-por-tu-actividad-como-persona-fisica' },
  satDatosFactura: { nombre: 'SAT: Factura electrónica, ¿qué necesito para facturar? (datos del receptor)', url: 'https://www.sat.gob.mx/minisitio/Factura/emite_quenecesitoparafacturar.htm' },
  satResico2024: { nombre: 'SAT: Comunicado 3-2024, Requisitos y obligaciones para personas físicas que busquen permanecer en el RESICO (8 de enero de 2024)', url: 'https://www.gob.mx/sat/prensa/requisitos-y-obligaciones-para-personas-fisicas-que-busquen-permanecer-en-el-resico-003-2024' },
  cff: { nombre: 'Código Fiscal de la Federación, texto vigente (última reforma DOF 09-04-2026; artículo 17-D, vigencia de la e.firma), Cámara de Diputados', url: 'https://www.diputados.gob.mx/LeyesBiblio/pdf/CFF.pdf' },
  liva: { nombre: 'Ley del Impuesto al Valor Agregado (artículo 1, tasa general), Cámara de Diputados', url: 'https://www.diputados.gob.mx/LeyesBiblio/pdf/LIVA.pdf' },
  profecoEventos: { nombre: 'PROFECO: Recuerda Profeco a qué tiene derecho la población consumidora en caso de cancelación de eventos (abril de 2025)', url: 'https://www.gob.mx/profeco/prensa/recuerda-profeco-a-que-tiene-derecho-la-poblacion-consumidora-en-caso-de-cancelacion-de-eventos' },
};

// ---------- piezas ----------
const ejemplo = (titulo, html) => `<div class="gu-ej"><span class="gu-ej-t">Ejemplo propio de Vorka Learn, con cifras inventadas</span>
<p class="gu-ej-p">${titulo}</p>${html}</div>`;
const S = { vuelve: 'como-hacer-que-tus-clientes-regresen', agenda: 'como-dejar-de-perder-citas', vende: 'como-vender-por-catalogo', cupo: 'como-organizar-un-evento-y-cobrar-entradas', sat: 'como-darse-de-alta-en-el-sat-por-primera-vez' };

// Llamados finales: cada app descrita con lo que hace hoy su ficha en la tienda (y lo que no hace)
const LLAMADO = {
  vuelve: llamadoProducto({ etiqueta: 'Conoce Vuelve', producto: 'Vuelve', de: 'Tarjeta de lealtad digital · Vorka México', icono: 'estrella', chip: 'Prueba 14 días sin tarjeta',
    titulo: '¿Quieres tu tarjeta de sellos o puntos sin imprimir nada?',
    texto: 'Tus clientes escanean tu QR, dejan su nombre y su teléfono y guardan su tarjeta en el celular, sin descargar una app.',
    puntos: ['Se guarda en Apple Wallet, Google Wallet o en su navegador.', 'Tú eliges sellos o puntos y tus premios.', 'Felicitación de cumpleaños y «te extrañamos» en la tarjeta de su celular (y por correo, si te lo dieron).', 'Ves cuántos clientes regresaron.'],
    nota: 'No manda WhatsApp: los avisos llegan a la tarjeta del celular o por correo.',
    href: '/tienda/vuelve/', boton: 'Conoce Vuelve' }),
  agenda: llamadoProducto({ etiqueta: 'Conoce Agenda', producto: 'Agenda', de: 'Citas en línea · Vorka México', icono: 'calendario', chip: 'Prueba 30 días sin tarjeta',
    titulo: '¿Quieres que tus clientes agenden solos?',
    texto: 'Tu página de citas: tus clientes eligen servicio, con quién, día y hora, sin crear cuenta.',
    puntos: ['Confirmación y recordatorios por correo 24 y 2 horas antes.', 'Cada cita tiene un botón que abre el WhatsApp ya escrito y lo mandas tú desde tu número.', 'Ves tu día y tu semana desde el celular.'],
    nota: 'Agenda todavía no manda WhatsApp automáticos.',
    href: '/tienda/agenda/', boton: 'Conoce Agenda' }),
  vende: llamadoProducto({ etiqueta: 'Conoce Vende', producto: 'Vende', de: 'Ventas por catálogo · Vorka México', icono: 'bolsa', chip: 'Gratis con hasta 10 clientas',
    titulo: '¿Llevas tus pedidos y abonos en una libreta?',
    texto: 'Para quien vende por catálogo o por encargo: tus clientas, tus pedidos y sus abonos en un solo lugar.',
    puntos: ['Calcula la ganancia real de cada venta.', 'Cada mañana te dice a quién escribirle, con el WhatsApp ya redactado para que lo mandes tú.', 'Es gratis con hasta 10 clientas y 30 pedidos al mes.'],
    nota: 'Vende solo lleva el registro: no mueve dinero, no presta y no cobra por ti.',
    href: '/tienda/vende/', boton: 'Conoce Vende' }),
  cupo: llamadoProducto({ etiqueta: 'Conoce Brindi eventos', producto: 'Brindi eventos', de: 'Registro y entradas para eventos · Vorka México', icono: 'boleto', chip: 'Gratis hasta 30 personas',
    titulo: '¿Vas a organizar tu próximo evento?',
    texto: 'Brindi te arma la página de tu evento con registro sin cuentas y entrada con QR.',
    puntos: ['Check-in desde tu celular, también sin señal.', 'Es gratis hasta 30 personas.', 'Para más lugares, correos o cobro anticipado está Brindi Pro, que se paga por evento.'],
    nota: 'Brindi no cobra comisión por tus entradas: la gente te paga directo a ti.',
    href: '/tienda/brindi/#eventos-abiertos', boton: 'Conoce Brindi eventos' }),
};
// Después del llamado a la app: el puente a servicios («¿Lo hacemos por ti?»), con el formulario corto (origen 'learn')
const PUENTE = puenteServicios({ marcar: ['web', 'redes'],
  texto: 'Si prefieres que alguien arme la página web, las redes o un sistema a la medida para tu negocio, el equipo de Vorka México puede hacerlo contigo.' });
for (const k of Object.keys(LLAMADO)) LLAMADO[k] += PUENTE;
// Alta en el SAT: quien empieza a cobrar por su cuenta necesita ver qué le queda después de apartar impuestos. Va sin el
// puente a servicios (no es un negocio que pida página web), para que el llamado sea uno solo.
LLAMADO.claraSat = llamadoProducto({ etiqueta: 'Lleva tu dinero con Clara', producto: 'Clara', de: 'Finanzas para jóvenes · Vorka México', icono: 'cartera', chip: 'Gratis para empezar',
  titulo: '¿Empiezas a cobrar por tu cuenta y quieres saber cuánto te queda de verdad?',
  texto: 'Clara es una app de finanzas para jóvenes desde 15 años: anotas tus gastos y antes de comprar te dice «¿me alcanza?».',
  puntos: ['El resumen de tu mes, para ver a dónde se va lo que ganas.', 'Si tienes tarjeta de crédito, te recuerda el corte y el pago.', 'Con Clara Pro: metas de ahorro con fecha, por ejemplo para juntar lo de tu declaración anual, y presupuesto por categoría; pruébalo 7 días sin poner tarjeta.'],
  nota: 'Clara no es un banco, no mueve dinero, no se conecta a tus cuentas, no presenta declaraciones ni hace facturas, y no da asesoría financiera ni fiscal.',
  href: '/tienda/clara/', boton: 'Conoce Clara' });

// ---------- los artículos ----------
export const ARTICULOS_NEGOCIO = [
  // =============== 1. Lealtad (Vuelve) ===============
  {
    slug: S.vuelve, llamado: 'vuelve',
    titulo: 'Cómo hacer que tus clientes regresen',
    descripcion: 'Tarjeta de sellos o de puntos, premios que sí convienen, recordatorios que no molestan y lo que dice la ley de tus promociones, para un negocio pequeño.',
    h1: 'Cómo hacer que tus clientes regresen: sellos, puntos y recordatorios',
    lead: 'Conseguir un cliente nuevo cuesta trabajo; que el que ya te conoce vuelva es más sencillo si se lo pides bien. Aquí está cómo armar un programa de lealtad que te convenga, cómo recordarle a tu gente que existes sin volverte spam y qué dice la ley de tus promociones.',
    secciones: [
      { h2: 'Por qué vale la pena cuidar a quien ya te compró', html: p('En México casi todos los negocios son chicos. Según los Censos Económicos 2024 del INEGI, en 2023 las microempresas (10 personas o menos) eran el <b>95.4 %</b> de las unidades económicas del sector privado y paraestatal, y daban trabajo al <b>41.4 %</b> del personal ocupado.')
        + p('Un negocio chico rara vez tiene presupuesto para anuncios todo el año. Lo que sí tiene es trato directo: sabe cómo se llama su clienta y qué pide. Un programa de lealtad convierte ese trato en una razón concreta para regresar (esto ya es consejo nuestro).') },
      { h2: 'Sellos, puntos o niveles: cuál te conviene', html: tabla(['Tipo', 'Cómo funciona', 'Le queda a…'], [
          ['Sellos', 'Un sello por visita o por compra; al juntar cierto número, un premio.', 'Negocios con compras parecidas entre sí: café, corte de cabello, lavado de auto, tortas.'],
          ['Puntos', 'Puntos según lo que gasta cada quien; los cambia por premios.', 'Negocios con tickets muy distintos: papelería, ferretería, restaurante.'],
          ['Niveles', 'Quien viene más sube de nivel y recibe un trato mejor.', 'Como complemento, cuando ya tienes clientes muy frecuentes.'],
        ], 'Tabla de consejo nuestro: no hay una regla oficial sobre cuál usar.')
        + p('Si dudas, empieza con sellos: son los más fáciles de explicar en una frase («a la décima, va por nuestra cuenta»).') },
      { h2: 'Cómo diseñar el premio sin regalar tu ganancia', html: ol([
          ['Que se alcance', 'Si tu clienta viene cada semana, un premio a las 8 o 10 visitas se siente cerca. Uno a las 30 visitas se olvida.'],
          ['Que te cueste poco y valga mucho', 'Lo que importa es tu costo, no el precio de lista: un café o un lavado extra te cuesta menos de lo que cobras por él.'],
          ['Que sea claro', 'Qué cuenta como visita, qué premio, hasta cuándo y si hay excepciones. Escríbelo en la tarjeta o en el cartel.'],
          ['Que no se pueda abusar', 'Un sello por visita y por día, y que solo sellen las personas de tu equipo.'],
        ])
        + ejemplo('Una cafetería vende el café en $40 y le cuesta $12 prepararlo. Su tarjeta da el décimo café gratis. ¿Cuánto le cuesta el premio?', ul([
          'La clienta paga 9 cafés: 9 × $40 = <b>$360</b>.',
          'El décimo, gratis, le cuesta a la cafetería <b>$12</b> (su costo, no su precio).',
          'El premio es $12 ÷ $360 = <b>3.3 %</b> de lo que la clienta pagó en ese ciclo.',
        ]) + nota('Si el premio fuera un descuento de $40 en efectivo, costaría más del triple. Por eso conviene premiar con producto o servicio.')) },
      { h2: 'Lo que dice la ley de tus promociones', html: p('La Ley Federal de Protección al Consumidor llama <b>promoción</b>, entre otras, a ofrecer un producto o servicio con el incentivo de darte otro gratis o a precio reducido (artículo 46). Una tarjeta de «el décimo gratis» entra ahí. Lo que pide la ley:')
        + ul([
          '<b>No necesitas autorización ni avisar</b> para hacer una promoción, salvo que una norma oficial mexicana lo pida (artículo 47).',
          '<b>Anuncia las condiciones y el plazo</b> (o cuántas piezas hay). Si no pones plazo ni volumen, se presume que la promoción sigue hasta que avises que se acabó, de modo suficiente y por los mismos medios en que la anunciaste (artículo 48).',
          '<b>Quien cumpla los requisitos tiene derecho al premio</b> mientras dure el plazo o haya existencias (artículo 48).',
          '<b>Si no cumples</b>, la persona puede exigir que cumplas, aceptar algo equivalente o cancelar, y en todo caso cobrarte la diferencia de precio (artículo 50).',
        ])
        + caja('En la práctica', p('Pon en la tarjeta o en tu cartel qué se premia, cómo y hasta cuándo. Si un día cambias el programa, avísalo por los mismos medios y respeta las tarjetas que ya estaban a punto de completarse (esto último es consejo nuestro).')) },
      { h2: 'Recordatorios que no molestan', html: p('Recordarle a tu clienta que le falta un sello o que es su cumpleaños funciona mejor que un anuncio. Pero hay reglas cuando el mensaje es publicidad:')
        + ul([
          'La publicidad que mandas debe decir el <b>nombre, domicilio y teléfono</b> (o, si no, la dirección electrónica) de tu negocio y de la Procuraduría Federal del Consumidor (artículo 17 de la ley del consumidor).',
          'Tu cliente puede pedirte <b>que no le mandes publicidad</b>, y desde ese momento ya no puedes mandarle. Tampoco a quien se inscribió en el registro de PROFECO de personas que no quieren publicidad (artículos 17, 18 y 18 Bis).',
          'Si guardas nombres y teléfonos, la ley de datos personales te pide un <b>aviso de privacidad</b> que diga, al menos, quién eres y tu domicilio, qué datos guardas, para qué los usas, cómo limitar su uso y cómo ejercer los derechos de acceso, rectificación, cancelación y oposición (artículos 14 y 15).',
        ])
        + p('Como consejo nuestro: pide permiso al registrar a la persona, manda pocos mensajes y que cada uno le sirva (su premio está cerca, su cumpleaños, una novedad real). Si alguien te pide que pares, para.') },
      { h2: 'Cómo saber si funciona', html: p('Esto es consejo nuestro. Antes de empezar, anota tres números de un mes normal; un mes después de lanzar el programa, compáralos:')
        + ul(['Cuántos clientes distintos te visitaron.', 'Cuántos de ellos vinieron más de una vez.', 'Cada cuánto regresa, en promedio, una clienta frecuente.'])
        + p('Si los clientes que repiten no suben en dos o tres meses, cambia el premio o lo cerca que está, no el programa entero.') },
    ],
    faq: [
      { p: '¿Necesito permiso de PROFECO para dar una tarjeta de sellos?', r: 'No. Según el artículo 47 de la Ley Federal de Protección al Consumidor, las promociones no necesitan autorización ni aviso, salvo que una norma oficial mexicana lo pida. Sí debes anunciar sus condiciones y su plazo (artículo 48).' },
      { p: '¿Qué pasa si no pongo fecha de vencimiento a mi promoción?', r: 'El artículo 48 de la ley del consumidor dice que, si no fijas plazo ni volumen, se presume que la promoción sigue vigente hasta que avises públicamente que se terminó, por los mismos medios en que la anunciaste.' },
      { p: '¿Puedo mandar promociones por mensaje a mis clientes?', r: 'Sí, con reglas: la publicidad debe identificar a tu negocio y a PROFECO, no puedes mandarla a quien te pidió no recibirla ni a quien está en el registro de PROFECO, y si guardas sus datos necesitas un aviso de privacidad.' },
      { p: '¿Me conviene más sellos o puntos?', r: 'Como consejo nuestro: sellos si tus clientes compran más o menos lo mismo cada vez (café, corte, lavado); puntos si sus compras varían mucho de precio.' },
    ],
    fuentes: [F.inegiCe, F.lfpc, F.datos],
    relacionadas: [S.agenda, S.vende, S.cupo],
  },

  // =============== 2. Citas (Agenda) ===============
  {
    slug: S.agenda, llamado: 'agenda',
    titulo: 'Cómo dejar de perder citas en tu negocio',
    descripcion: 'Agenda en línea, confirmaciones y recordatorios por WhatsApp, y una política de cancelación clara para que tus clientes no te dejen esperando.',
    h1: 'Cómo dejar de perder citas: agenda en línea, confirmaciones y recordatorios',
    lead: 'Cada cita a la que nadie llega es una hora que ya no recuperas. La mayoría de las faltas no son mala fe: la gente se olvida o no encontró cómo avisar. Esto es lo que puedes hacer para que pase menos, desde que agendan hasta el día de la cita.',
    secciones: [
      { h2: 'Cuánto te cuesta una cita perdida', html: p('No hay una cifra oficial de faltas por giro en México, así que haz la cuenta con tus propios números. Basta una semana de anotar quién no llegó:')
        + ejemplo('Una estética cobra $250 por servicio y en una semana normal le fallan 3 citas. ¿Cuánto deja de cobrar?', ul([
          'Por semana: 3 × $250 = <b>$750</b>.',
          'En un mes de 4 semanas: 4 × $750 = <b>$3,000</b>.',
        ]) + nota('Y eso sin contar el tiempo que pagaste a tu equipo esperando. Con tus números, la cuenta te dice cuánto vale la pena invertir en evitarlo.')) },
      { h2: 'Paso 1: que agenden solos, a cualquier hora', html: p('Esto es consejo nuestro. Muchas citas se pierden antes de existir: la persona escribe a las 11 de la noche, nadie contesta y agenda en otro lado. Una agenda en línea resuelve tres cosas:')
        + ul([
          '<b>Ven tus horarios libres reales</b>, sin ir y venir de mensajes.',
          '<b>Queda por escrito</b> qué servicio, con quién, qué día y a qué hora.',
          '<b>Te dejan su contacto</b> para confirmar y recordar.',
        ])
        + p('Los Censos Económicos 2024 del INEGI preguntaron por primera vez si los negocios usaban internet: <b>1,444,950 unidades económicas</b> lo usaron para sus actividades en 2023. Tus clientes ya agendan otras cosas por internet; tu negocio también puede.') },
      { h2: 'Paso 2: confirma y recuerda', html: p('Como consejo nuestro, dos recordatorios funcionan bien: uno <b>el día anterior</b>, que le da tiempo de avisar si no puede, y otro <b>unas horas antes</b>. Que cada mensaje traiga lo necesario:')
        + ol([
          ['Qué y cuándo', 'Servicio, día, hora y con quién.'],
          ['Dónde', 'La dirección o la liga de la videollamada.'],
          ['Cómo cambiarla', 'Una liga o un número para mover o cancelar. Si avisar es fácil, avisan.'],
        ])
        + caja('Por WhatsApp, con cuidado', p('Usa el número de tu negocio y escribe como persona, no como robot: «Hola, Laura, te esperamos mañana a las 5 para tu corte. Si no puedes venir, avísanos aquí y te damos otra hora». Si además quieres mandarle promociones, eso ya es publicidad: la ley del consumidor le permite pedirte que no le mandes más, y debes respetarlo (artículos 17 y 18 Bis).'))
        + p('Si guardas nombres, teléfonos o notas de tus clientes, la ley de datos personales te pide un <b>aviso de privacidad</b> con quién eres, qué datos guardas y para qué, y cómo pueden ejercer sus derechos sobre ellos (artículos 14 y 15).') },
      { h2: 'Paso 3: una política de cancelación clara', html: p('La ley del consumidor obliga a todo proveedor a informar y respetar sus precios, plazos, fechas, reservaciones y demás condiciones (artículo 7), y a los establecimientos de servicios a tener a la vista la tarifa de sus principales servicios (artículo 57). Lo mismo vale para tus reglas de citas: lo que no avisaste antes, no lo puedes cobrar después.')
        + p('Esto es consejo nuestro para armarla:')
        + ul([
          '<b>Con cuánto tiempo se cancela sin problema</b> (por ejemplo, hasta el día anterior).',
          '<b>Qué pasa si no llega y no avisa</b>: una advertencia la primera vez; anticipo para la siguiente cita si se repite.',
          '<b>Cuánta tolerancia hay</b> si llega tarde, para no recorrer a todos los que siguen.',
        ])
        + p('Ponla donde se vea: al agendar, en el recordatorio y en tu mostrador.') },
      { h2: 'Paso 4: qué hacer con los huecos', html: ul([
          '<b>Lista de espera.</b> Anota a quien quería una hora que estaba llena; si alguien cancela, escríbele primero.',
          '<b>Historial de faltas.</b> Si una persona falla seguido, pídele anticipo o confirmación expresa antes de apartarle lugar.',
          '<b>Revisa tus horarios.</b> Si siempre fallan las citas de cierta hora, quizá ese horario no le acomoda a tu clientela.',
        ]) + nota('Consejos nuestros, sin cifras oficiales detrás: pruébalos un mes y compara cuántas faltas tuviste.') },
    ],
    faq: [
      { p: '¿Puedo cobrar si un cliente no llega a su cita?', r: 'Solo lo que hayas informado antes. La Ley Federal de Protección al Consumidor obliga a informar y respetar las condiciones, plazos y reservaciones (artículo 7). Si tu política de cancelación y su costo estaban claros al agendar, es más fácil aplicarla.' },
      { p: '¿Cuándo conviene mandar el recordatorio?', r: 'Como consejo nuestro, el día anterior, para que tenga tiempo de avisar si no puede, y otra vez unas horas antes de la cita.' },
      { p: '¿Necesito aviso de privacidad si guardo teléfonos de mis clientes?', r: 'Sí. La Ley Federal de Protección de Datos Personales en Posesión de los Particulares de 2025 pide informar con un aviso de privacidad quién guarda los datos, cuáles, para qué y cómo ejercer los derechos sobre ellos (artículos 14 y 15).' },
    ],
    fuentes: [F.inegiCe, F.lfpc, F.datos],
    relacionadas: [S.vuelve, S.cupo, S.vende],
  },

  // =============== 3. Venta por catálogo (Vende) ===============
  {
    slug: S.vende, llamado: 'vende',
    titulo: 'Cómo vender por catálogo sin perder dinero',
    descripcion: 'Ganancia real, comisiones claras con tus vendedoras, control de pedidos y abonos, y lo básico de impuestos si vendes por catálogo o por encargo.',
    h1: 'Cómo vender por catálogo: ganancia real, comisiones claras y pedidos en orden',
    lead: 'Vender por catálogo parece fácil: enseñas la revista, anotas el pedido y cobras. Donde se pierde el dinero es en lo que no se anota: el envío, el regalito, el abono que nadie registró. Aquí está cómo llevar las cuentas, cómo acordar comisiones claras si trabajas con otras vendedoras y lo básico de impuestos.',
    secciones: [
      { h2: 'Lo que vendiste no es lo que ganaste', html: p('Tu ganancia es lo que te queda después de pagar el producto y todo lo que pusiste de tu bolsa para venderlo. Esto es consejo nuestro: resta cada pedido completo, no solo el descuento de la marca.')
        + ejemplo('Vendes tres productos a precio de catálogo por $1,200. La marca te los da con 30 % de descuento, tú pagas $60 de envío y regalas una muestra que te costó $30. ¿Cuánto ganaste?', ul([
          'Lo que pagas a la marca: $1,200 × 70 % = <b>$840</b>.',
          'Ganancia «de catálogo»: $1,200 − $840 = $360.',
          'Ganancia real: $360 − $60 − $30 = <b>$270</b>.',
        ]) + nota('Y si la clienta te lo paga en abonos, esos $270 todavía no están en tu bolsa: es ganancia vendida, no cobrada.')) },
      { h2: 'Si trabajas con otras vendedoras: comisiones claras', html: p('Si diriges a un grupo de vendedoras, la mayoría de los pleitos salen de una comisión que cada quien entendió distinto. Como consejo nuestro, pónganse de acuerdo por escrito en cinco cosas:')
        + ol([
          ['El porcentaje', 'Y si cambia según cuánto vende cada una.'],
          ['Sobre qué se calcula', 'Precio de catálogo o con descuento; con o sin envío.'],
          ['Sobre lo vendido o sobre lo cobrado', 'Es la diferencia más importante (ver el ejemplo).'],
          ['Cuándo se paga', 'Cada semana, cada campaña o al cierre del mes.'],
          ['Qué pasa con devoluciones y clientas que no pagan', 'Quién absorbe la pérdida.'],
        ])
        + ejemplo('Una vendedora de tu equipo vendió $5,000 en la campaña y ya cobró $4,000. Su comisión es de 20 %. ¿Cuánto le toca?', ul([
          'Si es sobre lo vendido: 20 % de $5,000 = <b>$1,000</b>.',
          'Si es sobre lo cobrado: 20 % de $4,000 = <b>$800</b>, y los otros $200 cuando cobre lo que falta.',
        ]) + nota('Las dos formas son válidas; lo que no funciona es no haberlo dicho antes.')) },
      { h2: 'Pedidos y abonos en orden', html: p('Esto es consejo nuestro. Para cada pedido anota, el mismo día:')
        + ul([
          '<b>Quién, qué y cuánto</b>: clienta, productos, precio y descuento si lo diste.',
          '<b>Cómo te va a pagar</b>: de contado o en abonos, y cada cuándo.',
          '<b>Cada abono</b> con su fecha, en cuanto lo recibas.',
          '<b>Cuándo entregas</b> y si ya entregaste.',
        ])
        + p('Con eso puedes darle a cada clienta su estado de cuenta (lo que pidió, lo que abonó y lo que falta) y cobrar sin pena, porque las cuentas están a la vista. Si una clienta te debe de varias campañas, no le vendas más a crédito hasta que se ponga al corriente.') },
      { h2: 'Lo básico de impuestos', html: p('Vender por catálogo es una actividad empresarial y lo que ganas es un ingreso. Dos datos de la Ley del Impuesto sobre la Renta que te sirven para preguntar bien:')
        + ul([
          'Existe el <b>Régimen Simplificado de Confianza</b> para personas físicas con actividad empresarial, profesional o de arrendamiento, si sus ingresos del año anterior no pasaron de <b>3.5 millones de pesos</b> (artículo 113-E). Ahí se paga cada mes un porcentaje de lo cobrado con factura, de <b>1 % a 2.5 %</b> según el monto.',
          'La ley permite que Hacienda fije, con reglas generales, un esquema para facilitar el cumplimiento a los <b>vendedores independientes de productos al menudeo por catálogo</b> (disposiciones transitorias del decreto publicado en el Diario Oficial el 9 de diciembre de 2019).',
        ])
        + caja('Pregunta antes de decidir', p('Qué régimen te toca y si te aplica una facilidad depende de tu caso: cuánto vendes, si tienes otro empleo, si la marca te retiene impuestos. Confírmalo con el SAT o con una persona contadora antes de inscribirte.')) },
    ],
    faq: [
      { p: '¿Cómo calculo mi ganancia en una venta por catálogo?', r: 'Al precio de venta réstale lo que pagaste a la marca y todo lo que pusiste de tu bolsa: envío, regalos, empaque. Y separa lo vendido de lo cobrado: si te pagan en abonos, la ganancia llega poco a poco.' },
      { p: '¿La comisión de mis vendedoras se paga sobre lo vendido o lo cobrado?', r: 'Las dos formas existen. Como consejo nuestro, acuérdenlo por escrito antes de empezar, junto con el porcentaje, cuándo se paga y qué pasa con devoluciones y clientas que no pagan.' },
      { p: '¿Tengo que pagar impuestos si vendo por catálogo?', r: 'Lo que ganas vendiendo es un ingreso de una actividad empresarial. La Ley del ISR prevé el Régimen Simplificado de Confianza para personas físicas con ingresos de hasta 3.5 millones de pesos al año; confirma con el SAT o con una persona contadora qué te aplica.' },
    ],
    fuentes: [F.lisr, F.lfpc, F.inegiCe],
    relacionadas: [S.vuelve, S.agenda, S.cupo],
  },

  // =============== 4. Eventos (Cupo) ===============
  {
    slug: S.cupo, llamado: 'cupo',
    titulo: 'Cómo organizar un evento y cobrar entradas',
    descripcion: 'Brindi eventos, registro, cobro de entradas, reembolsos y lista de asistencia: cómo organizar un taller, una fiesta o un evento de tu negocio sin enredos.',
    h1: 'Cómo organizar un evento y cobrar entradas sin enredos',
    lead: 'Un taller, una noche de karaoke, una posada o la presentación de tu producto: el reto no es la idea, es saber cuánta gente viene, quién ya pagó y quién está en la puerta. Esto es lo que conviene decidir antes, durante y después.',
    secciones: [
      { h2: 'Antes de abrir el registro: el cupo y los números', html: p('Esto es consejo nuestro. Define tres cosas antes de anunciar nada:')
        + ol([
          ['Cuántas personas caben', 'Pregunta al lugar cuál es su aforo permitido y quédate debajo. Cuenta a tu equipo y a los invitados de cortesía.'],
          ['Cuánto te cuesta el evento', 'Lugar, comida, materiales, sonido, publicidad.'],
          ['Cuántas entradas necesitas vender para no perder', 'Así sabes si el precio y el cupo tienen sentido.'],
        ])
        + ejemplo('Organizas un taller para 40 personas. Te cuesta $3,600 en total (lugar, materiales y café) y cobras $150 por entrada. ¿Con cuántas entradas recuperas lo invertido y cuánto ganas si se llena?', ul([
          'Para no perder: $3,600 ÷ $150 = <b>24 entradas</b>.',
          'Si se llena: 40 × $150 = $6,000; ganancia: $6,000 − $3,600 = <b>$2,400</b>.',
        ]) + nota('Si a las dos semanas llevas menos de 24, todavía tienes tiempo de mover el precio, la fecha o la difusión.')) },
      { h2: 'El registro: pide solo lo necesario', html: p('Con nombre y un contacto (teléfono o correo) basta para la mayoría de los eventos. Cada dato extra es un dato más que cuidar.')
        + p('Si guardas datos de quienes se registran, la Ley Federal de Protección de Datos Personales en Posesión de los Particulares pide un <b>aviso de privacidad</b> que diga, al menos, quién eres y tu domicilio, qué datos tratas, para qué, cómo pueden limitar su uso y cómo ejercer sus derechos (artículos 14 y 15).')
        + p('Como consejo nuestro, abre lista de espera cuando se llene: siempre hay quien cancela.') },
      { h2: 'Cobrar las entradas', html: p('La ley del consumidor pide dos cosas que aplican directo a tus entradas:')
        + ul([
          '<b>El precio total, visible.</b> Debes informar de forma notoria el monto total a pagar, incluidas comisiones y cualquier cargo adicional (artículo 7 Bis). Si anuncias un precio «más cargo por servicio», di también cuánto es el total.',
          '<b>Respetar lo que ofreciste.</b> Precio, fecha, lugar, lo que incluye la entrada y demás condiciones (artículo 7).',
        ])
        + p('Esto es consejo nuestro para no perder la cuenta:')
        + ul([
          'Si cobras por transferencia, pide que pongan su nombre en el concepto y márcalo como pagado en tu lista el mismo día.',
          'Decide si apartas el lugar al registrarse o hasta que paguen, y dilo.',
          'Si cobras en la puerta, ten a la mano quién ya pagó para no cobrar dos veces.',
        ]) },
      { h2: 'Si cambias la fecha o cancelas', html: p('Publica tu política de reembolso antes de vender la primera entrada. Si el evento se cancela o no se presta por causas que te tocan, la ley del consumidor da derecho a una bonificación o compensación (artículo 92 Bis), que no puede ser menor al <b>20 % del precio pagado</b> (artículo 92 Ter).')
        + p('PROFECO ha recordado, en sus comunicados sobre cancelaciones de eventos, que quien compra puede pedir el reembolso de lo que no se le dio y presentar una queja si no se lo dan.')
        + caja('Consejo nuestro', p('Si tienes que mover la fecha, avisa a todos por el mismo medio en que se registraron y ofrece dos opciones: usar su entrada en la nueva fecha o recibir su dinero de vuelta.')) },
      { h2: 'El día del evento: la lista en la puerta', html: ul([
          '<b>Una sola lista</b>, compartida con quien recibe, para que nadie entre dos veces con la misma entrada.',
          '<b>Entrada con código o QR</b>, si puedes: se revisa más rápido que buscar nombres en una hoja.',
          '<b>Un respaldo sin internet</b>: la lista descargada o impresa por si falla la señal.',
          '<b>Marca la llegada</b> de cada persona. Al final sabrás cuántos vinieron de los que se registraron, y eso te sirve para el próximo cupo.',
        ]) + nota('Consejos nuestros.') },
      { h2: 'Después del evento', html: p('Agradece y, si quieres avisar del próximo, recuerda que eso ya es publicidad: la ley del consumidor permite que la persona te pida no recibirla, y debes respetarlo (artículos 17 y 18 Bis). Compara cuántos se registraron, cuántos pagaron y cuántos llegaron: con esos tres números ajustas el cupo y el precio del siguiente.') },
    ],
    faq: [
      { p: '¿Tengo que mostrar el precio final de la entrada?', r: 'Sí. El artículo 7 Bis de la Ley Federal de Protección al Consumidor pide informar de forma notoria el monto total a pagar, incluidas comisiones y cualquier cargo adicional.' },
      { p: '¿Qué pasa si cancelo mi evento?', r: 'Si el servicio no se presta por causas que te tocan, la ley del consumidor da derecho a una bonificación o compensación no menor al 20 % del precio pagado (artículos 92 Bis y 92 Ter). PROFECO recomienda reclamar el reembolso y, si no se da, presentar una queja.' },
      { p: '¿Cómo calculo cuántas entradas necesito vender?', r: 'Divide lo que te cuesta el evento entre el precio de la entrada. El resultado es cuántas necesitas para no perder; lo que vendas arriba de eso es tu ganancia.' },
    ],
    fuentes: [F.lfpc, F.profecoEventos, F.datos],
    relacionadas: [S.vuelve, S.agenda, S.vende],
  },
  // =============== 5. Alta en el SAT y primera factura (Clara) ===============
  // Revisada el 17 de diciembre de 2026. Ley del ISR vigente (DOF 13-11-2026): 113-E (pueden optar quienes solo tienen
  // actividades empresariales, profesionales o de arrendamiento, también con sueldo, si sus ingresos del año anterior no
  // pasaron del límite; quien inicia estima sus ingresos; pago mensual a más tardar el día 17; tabla mensual 1 % a 2.5 %;
  // no pueden: socios o accionistas de personas morales, entre otros; límite de 5 millones de pesos desde el 1 de enero
  // de 2027, por el decreto del DOF del 13-11-2026; hasta el 31 de diciembre de 2026 rige el de 3.5 millones que cita el
  // comunicado 3-2024 del SAT); 113-F (anual en abril; cancelar facturas actualiza el supuesto del artículo 109, fracción I
  // del CFF); 113-G (RFC, e.firma y buzón activo, facturar todo lo cobrado, factura global al público en general; si el
  // SAT detecta ingresos sin factura, sales del régimen); 113-I (omitir tres o más pagos mensuales en un año te saca);
  // 113-J (las personas morales retienen 1.25 %); 113-A (régimen de plataformas tecnológicas, con retención de la
  // plataforma). Anexo 2 RMF 2026: 1/CFF (inscripción en oficina con cita, comprobante de domicilio e identificación en
  // original, CURP; recibes acuse y constancia de situación fiscal; dentro del mes siguiente a que inicies; menores con
  // padre, madre o tutor; si quieres la e.firma en la misma visita, USB y requisitos de la 14/CFF), 12/CFF (Contraseña con
  // e.firma en el portal o por SAT ID), 14/CFF (e.firma con cita, USB, correo al que tengas acceso), 21/CFF (buzón dentro de
  // los dos meses siguientes al aviso de RESICO), 28/CFF (actualización de actividades en línea con Contraseña o e.firma),
  // 41/CFF (CSD con e.firma y buzón); todos gratuitos; MarcaSAT 55 627 22 728, opción 5. CFF 17-D: e.firma con vigencia
  // máxima de cuatro años. SAT: la aplicación gratuita factura con e.firma o CSD; datos del receptor (RFC, nombre, código
  // postal, régimen y uso). Ley del IVA, artículo 1: tasa de 16 %. Ximena es inventada.
  {
    slug: S.sat, llamado: 'claraSat', actualizado: '2026-12-17', actualizadoTxt: 'diciembre de 2026',
    titulo: 'Cómo darse de alta en el SAT por primera vez para facturar',
    descripcion: 'Date de alta en el SAT para cobrar por tu cuenta: qué llevar a tu cita, cómo elegir RESICO, tu primera factura gratis y las fechas que no puedes olvidar.',
    h1: 'Cómo darse de alta en el SAT por primera vez para facturar: RESICO, e.firma y tu primera factura',
    lead: 'Si cobras por tu cuenta (diseño, clases, fotos, uñas, reparaciones) y alguien te pidió factura, necesitas tres cosas del SAT: <b>tu RFC con tu actividad, tu e.firma y una forma de facturar</b>. Si ganas menos de 3.5 millones de pesos al año, puedes elegir el <b>Régimen Simplificado de Confianza (RESICO)</b>, donde pagas de 1 % a 2.5 % de ISR sobre lo que cobras. Aquí está la ruta completa, de la cita a tu primera factura, sin pagarle a nadie.',
    secciones: [
      { h2: '¿Cómo darse de alta en el SAT por primera vez?', html: caja('Lo esencial', ul([
          '<b>Saca cita</b> en citas.sat.gob.mx y lleva tu identificación oficial y un comprobante de domicilio en original, y una USB para tu e.firma. <b>Todo es gratis.</b>',
          'En la cita pide tu <b>inscripción con tu actividad</b> y tu <b>e.firma</b> en la misma visita. Si quieres RESICO, dilo ahí.',
          'Con tu e.firma haces tu factura en la <b>aplicación gratuita del SAT</b>; no necesitas pagar un sistema para empezar.',
          'Cada mes, <b>a más tardar el día 17</b>, presentas tu declaración del mes anterior. Y en <b>abril</b>, la anual.',
        ]))
        + p('Darte de alta es obligatorio cuando empiezas a cobrar por tu cuenta: el SAT pide inscribirte <b>dentro del mes siguiente</b> a que inicies operaciones. Si ya tienes RFC por un trabajo con sueldo, no te inscribes de nuevo: solo agregas tu actividad (más abajo te decimos cómo).')
        + p(`Si tu duda es por un empleo con nómina, esta no es tu guía: lee ${a('/learn/camino/papeles-para-tu-primer-empleo/', 'los papeles para tu primer empleo')}.`) },

      { h2: '¿Qué régimen fiscal me conviene si trabajo por mi cuenta?', html: p('Para quien empieza, casi siempre la decisión es entre estas opciones:')
        + tabla(['Tu situación', 'Régimen', 'Lo que tienes que saber'], [
          ['Cobras por servicios o vendes por tu cuenta y en el año no pasarás de 3.5 millones de pesos (5 millones desde 2027).', 'RESICO', 'Pagas de 1 % a 2.5 % de ISR sobre lo que cobras, sin deducir gastos. Necesitas e.firma y buzón tributario activos.'],
          ['Además tienes un trabajo con sueldo.', 'RESICO también puede ser', 'La ley lo permite si la suma de tus ingresos no pasa del límite.'],
          ['Vendes o das servicio a través de apps como las de transporte, comida o tiendas en línea.', 'Plataformas tecnológicas', 'La plataforma te retiene el impuesto. Es un régimen distinto, que esta guía no cubre.'],
          ['Eres socio o accionista de una empresa.', 'No puedes estar en RESICO', 'Ve con una persona contadora para elegir otro régimen.'],
        ], 'Fuente: Ley del ISR, artículos 113-A y 113-E. El RESICO es opcional: si no te conviene, hay otros regímenes.')
        + p('El RESICO es atractivo por lo simple: no llevas cuentas de gastos para tu ISR y la tasa es baja. A cambio, <b>tienes que facturar todo lo que cobras</b> y no puedes dejar de declarar.') },

      { h2: '¿Qué necesito para darme de alta en el SAT?', html: p('Esta es la lista para tu cita, según las fichas oficiales del SAT. Revísala la noche anterior:')
        + ul([
          '<b>Cita</b> registrada en citas.sat.gob.mx. Elige el servicio de inscripción y, si puedes, también el de e.firma.',
          '<b>Identificación oficial vigente</b>, en original (tu INE sirve).',
          '<b>Comprobante de domicilio</b> en original. Para la e.firma, el SAT acepta tu INE si tu domicilio se ve en ella.',
          '<b>Tu CURP</b>: el SAT la valida con el Registro Nacional de Población.',
          '<b>Una USB</b>, de preferencia nueva, para guardar los archivos de tu e.firma.',
          '<b>Un correo al que tengas acceso</b>: ahí te llegan avisos y tu e.firma queda ligada a él.',
          'Si tienes <b>menos de 18 años</b>, el trámite lo hace tu mamá, tu papá o tu tutor como representante, con tu acta de nacimiento y su identificación.',
        ])
        + caja('Ahórrate tiempo', p('Antes de ir, puedes generar tus archivos de e.firma (los que terminan en .req y .key) con el programa Certifica del SAT. Y anota en un papel qué haces exactamente y qué cobras: te lo van a preguntar para registrar tu actividad (consejo nuestro).')) },

      { h2: 'Paso a paso: del alta en el SAT a tu primera factura', html: ol([
          ['Ve a tu cita', 'Pide tu inscripción en el RFC con tu actividad y tu régimen (RESICO, si es tu caso). Al terminar te dan tu acuse de inscripción y tu Constancia de Situación Fiscal.'],
          ['Tramita tu e.firma en la misma visita', 'Te la graban en tu USB: un archivo .cer, uno .key y la contraseña que tú eliges. Guarda copia en otro lugar seguro y no se la des a nadie.'],
          ['Genera tu Contraseña del SAT', 'Con tu e.firma, en el portal del SAT, o con la app SAT ID. Son 8 caracteres, solo letras y números.'],
          ['Habilita tu buzón tributario', 'En el portal del SAT, en la «B» del menú. Si elegiste RESICO, tienes <b>dos meses</b> desde tu aviso para hacerlo.'],
          ['Configura tus datos en la aplicación gratuita de factura del SAT', 'Entras con tu Contraseña o e.firma y registras tus datos como emisor una sola vez.'],
          ['Haz tu primera factura', 'Capturas los datos de tu cliente y lo que cobraste, la sellas con tu e.firma y descargas el XML y el PDF. Mándale los dos.'],
          ['Declara el mes', 'A más tardar el día 17 del mes siguiente, en la sección de declaraciones del portal del SAT.'],
        ])
        + p('<b>Si ya tienes RFC</b> (por ejemplo, de un empleo), el paso 1 cambia: agregas tu actividad en línea con el «Aviso de actualización de actividades económicas y obligaciones», en el portal del SAT, con tu Contraseña o e.firma. Pero para el RESICO sigues necesitando e.firma, así que si no la tienes, saca cita solo para ella.')
        + p('Con tu e.firma también puedes pedir en línea un <b>certificado de sello digital</b>. No lo necesitas para la aplicación del SAT, pero sí si un día usas un sistema de facturación de otra empresa.') },

      { h2: '¿Qué datos le pido a mi cliente para facturar?', html: p('El SAT pide cinco datos de quien recibe la factura: <b>RFC, nombre completo o razón social, código postal de su domicilio fiscal, régimen fiscal y uso que le dará a la factura</b>. Todos vienen en su Constancia de Situación Fiscal, salvo el uso. Este mensaje lo puedes copiar (consejo nuestro):')
        + caja('Mensaje para pedir los datos de facturación', p('Hola, [nombre]. Para mandarte tu factura necesito estos datos, tal como vienen en tu Constancia de Situación Fiscal:')
          + ul(['RFC.', 'Nombre o razón social completo.', 'Código postal de tu domicilio fiscal.', 'Régimen fiscal.', 'Uso que le darás a la factura (si no lo sabes, pregúntale a quien lleva tus cuentas).'])
          + p('Si me mandas el PDF de tu constancia y el correo donde quieres recibirla, con eso basta. Gracias.'))
        + p('¿Y si tu cliente no quiere factura? En RESICO igual tienes que facturar todo lo que cobras: a quien no te la pide le facturas en una <b>factura global al público en general</b>, que juntas por periodo según las reglas del SAT.') },

      { h2: '¿Cuánto se paga en RESICO?', html: p('El ISR se calcula cada mes sobre lo que <b>cobraste de verdad</b> y facturaste, sin IVA y sin restar gastos. La tasa depende de cuánto cobraste ese mes:')
        + tabla(['Lo que cobraste en el mes (sin IVA)', 'Tasa de ISR'], [
          ['Hasta 25,000 pesos', '1.00 %'],
          ['Hasta 50,000 pesos', '1.10 %'],
          ['Hasta 83,333.33 pesos', '1.50 %'],
          ['Hasta 208,333.33 pesos', '2.00 %'],
          ['Más, hasta el límite del régimen', '2.50 %'],
        ], 'Fuente: Ley del ISR, artículo 113-E (tabla mensual). La tasa se aplica a todo lo cobrado en el mes.')
        + p('Si le facturas a una empresa (persona moral), ella te <b>retiene 1.25 %</b> de ISR y te lo resta de tu pago; tú lo descuentas en tu declaración. Aparte del ISR, el <b>IVA</b> se cobra encima de tu precio: la tasa general es de <b>16 %</b>, y algunas actividades están exentas o tienen tasa de 0 %.')
        + ejemplo('Ximena tiene 22 años y es diseñadora por su cuenta en Puebla. En marzo cobró, sin IVA, $9,000 a una empresa por un logo y $3,000 a dos personas por invitaciones. ¿Cuánto ISR paga?', ul([
          'Cobró en total $9,000 + $3,000 = <b>$12,000</b>. Está en el primer renglón: tasa de 1 %.',
          'ISR del mes: $12,000 × 1 % = <b>$120</b>.',
          'La empresa ya le retuvo $9,000 × 1.25 % = <b>$112.50</b>.',
          'Ximena paga al SAT de ISR: $120 − $112.50 = <b>$7.50</b>, a más tardar el 17 de abril.',
        ]) + nota('El IVA que Ximena cobró va aparte, en la misma declaración. Como consejo nuestro, el día que te pagan separa en otra cuenta el IVA que cobraste más el ISR de tu tasa: ese dinero no es tuyo.')) },

      { h2: 'Tu calendario fiscal: las fechas que no se te pueden pasar', html: tabla(['Cuándo', 'Qué haces'], [
          ['Dentro del mes siguiente a que empiezas a cobrar', 'Inscribirte en el RFC o agregar tu actividad.'],
          ['Dentro de los dos meses siguientes a tu aviso de RESICO', 'Habilitar tu buzón tributario.'],
          ['Cada vez que cobras', 'Hacer la factura y guardar el XML.'],
          ['Cada mes, a más tardar el día 17', 'Presentar la declaración del mes anterior y pagar, si toca.'],
          ['Cada abril', 'Presentar la declaración anual del año anterior.'],
          ['Cada cuatro años, como máximo', 'Renovar tu e.firma antes de que venza.'],
        ], 'Fuentes: Ley del ISR (artículos 113-E, 113-F y 113-G), Código Fiscal de la Federación (artículo 17-D) y Anexo 2 de la RMF 2026.')
        + p('Pon una alarma el día 10 de cada mes para revisar tus facturas y otra el 15 para declarar. Así el 17 no te agarra con el portal saturado (consejo nuestro).') },

      { h2: 'Errores comunes que te sacan del RESICO o te cuestan dinero', html: tabla(['Error', 'Qué pasa', 'Qué hacer'], [
          ['Pagarle a un «gestor» por el alta o la e.firma.', 'Pierdes dinero: los trámites del SAT son gratuitos.', 'Haz la cita tú en citas.sat.gob.mx.'],
          ['Cobrar sin facturar.', 'Si el SAT detecta ingresos sin factura, te saca del RESICO y pagas en otro régimen.', 'Factura cada cobro o inclúyelo en tu factura global.'],
          ['Dejar de declarar porque «no cobraste».', 'Omitir tres o más pagos mensuales en un año, seguidos o no, te saca del RESICO.', 'Presenta tu declaración cada mes, aunque sea sin ingresos (consejo nuestro).'],
          ['Cancelar facturas a la ligera.', 'La ley considera que cancelar facturas en RESICO, aunque tu cliente ya las haya usado, puede encuadrar en un supuesto de defraudación fiscal.', 'Revisa los datos antes de sellar. Si hay que corregir, pregunta al SAT cómo hacerlo.'],
          ['Dejar que venza tu e.firma o no abrir tu buzón.', 'Son obligaciones del RESICO y sin e.firma no puedes facturar en la aplicación del SAT.', 'Anota la fecha de vencimiento de tu e.firma y renuévala antes.'],
        ], 'Fuente: Ley del ISR, artículos 113-F, 113-G y 113-I, y Anexo 2 de la RMF 2026, salvo lo marcado como consejo.')
        + p('<b>Si algo sale mal</b> (no hay citas, la aplicación no te deja facturar o no sabes qué régimen elegir), el SAT orienta gratis por MarcaSAT, <b>55 627 22 728, opción 5</b>, de lunes a viernes de 9:00 a 18:00, y por su chat en chat.sat.gob.mx. Si tus ingresos crecen o tu caso se complica, vale la pena una persona contadora.') },

      { h2: '¿Qué cambia en el RESICO en 2027?', html: p('Una reforma a la Ley del ISR publicada en el Diario Oficial el <b>13 de noviembre de 2026</b> sube el límite del RESICO para personas físicas de <b>3.5 a 5 millones de pesos</b> al año, a partir del <b>1 de enero de 2027</b>. Las tasas de 1 % a 2.5 % se mantienen.')
        + p('La reforma también dice que quien dejó el RESICO puede regresar en un año posterior si sus ingresos del año anterior no pasaron de 5 millones de pesos y está al corriente con sus obligaciones.')
        + p(`Si además tienes un sueldo, en nuestra guía de ${a('/learn/finanzas/cuanto-me-descuentan-de-isr/', 'cuánto te descuentan de ISR')} ves cómo se calcula esa parte.`) },
    ],
    faq: [
      { p: '¿Cómo darse de alta en el SAT por primera vez?', r: 'Saca cita en citas.sat.gob.mx y lleva tu identificación oficial y un comprobante de domicilio en original y una USB. Ahí te inscriben en el RFC con tu actividad y te dan tu e.firma. Después generas tu Contraseña y habilitas tu buzón tributario en el portal del SAT. Es gratis.' },
      { p: '¿Cómo darse de alta en el SAT como RESICO?', r: 'Si es tu primera vez, pide el RESICO en tu cita de inscripción. Si ya tienes RFC, presenta el aviso de actualización de actividades económicas y obligaciones en el portal del SAT. En los dos casos necesitas e.firma y buzón tributario activos.' },
      { p: '¿Cuánto se paga en RESICO?', r: 'De 1 % a 2.5 % de ISR sobre lo que cobraste en el mes, sin IVA y sin restar gastos: 1 % si cobraste hasta 25,000 pesos en el mes. Si le facturas a una empresa, te retiene 1.25 %. El IVA va aparte.' },
      { p: '¿Puedo darme de alta en el SAT en línea?', r: 'Si ya tienes RFC, puedes agregar tu actividad en línea con tu Contraseña o tu e.firma. La inscripción con actividad y la e.firma por primera vez se hacen en una oficina del SAT con cita, según el Anexo 2 de la Resolución Miscelánea Fiscal 2026.' },
      { p: '¿Cómo hacer una factura en el SAT por primera vez?', r: 'Entra a la aplicación gratuita de factura del SAT con tu Contraseña o e.firma, registra tus datos como emisor, captura el RFC, nombre, código postal, régimen y uso de tu cliente y lo que cobraste, séllala con tu e.firma y descarga el XML y el PDF.' },
    ],
    fuentes: [F.lisrResico, F.dofIsr2027, F.anexo2, F.satFactura, F.satDatosFactura, F.satResico2024, F.cff, F.liva],
    relacionadas: [S.vende, S.agenda, S.cupo],
  },
];

const NOTA_PIE = `Vorka Learn es la sección de guías de Vorka México. ${AVISO_NEGOCIO} No estamos afiliados al INEGI, a PROFECO ni al SAT. Vuelve, Agenda, Vende y Brindi son apps de Vorka México.`;

export const TEMA_NEGOCIO = crearTema({
  seccion: NEGOCIO, articulos: ARTICULOS_NEGOCIO, llamados: LLAMADO, actualizado: ACTUALIZADO_NEG, actualizadoTxt: ACTUALIZADO_TXT,
  notaFuentes: `<p class="gu-nota">Actualizado: ${ACTUALIZADO_TXT}. Revisamos cada dato en estas fuentes; las leyes y sus reglas pueden cambiar, así que confirma lo que aplica a tu caso.</p>
    <p class="gu-nota lr-aviso-fin"><b>${AVISO_NEGOCIO}</b></p>`,
  notaPie: NOTA_PIE, compartirTexto: 'Compártela con alguien que tenga un negocio.', relTitulo: 'Más guías para tu negocio',
});
export const RUTA_NEGOCIO = TEMA_NEGOCIO.ruta;
export const rutaArticuloNegocio = TEMA_NEGOCIO.rutaDe;
export const paginaArticuloNegocio = TEMA_NEGOCIO.pagina;
export const urlsNegocio = TEMA_NEGOCIO.urls;
