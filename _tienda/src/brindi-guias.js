// Guía propia de cada tipo de evento en /tienda/brindi/<tipo>/: qué poner en la invitación, cuándo mandarla y dudas de ese evento.
// Hace que cada página sea distinta de verdad (si no, Google las ve como duplicadas y elige otra como canónica).
// Solo menciona funciones que la página de ese evento ya anuncia; los tiempos son sugerencias, no reglas.
export const GUIAS = {
  bodas: {
    titulo: 'Guía rápida para la invitación de su boda',
    intro: 'Lo que sus invitados necesitan saber, en el orden en que lo van a buscar, y cuándo conviene mandarla.',
    incluir: [
      ['Sus nombres y la fecha', 'Lo primero que se ve al abrir el sobre. Si la ceremonia y la recepción son en días distintos, pongan los dos.'],
      ['Padres y padrinos', 'Es costumbre nombrarlos; en Brindi tienen su propia sección para que no se amontone el texto.'],
      ['Itinerario', 'Ceremonia religiosa o civil, recepción y horarios. Con el mapa de cada lugar, nadie se pierde.'],
      ['Mesa de regalos', 'El enlace o el número de evento de su mesa, para que no tengan que preguntarles.'],
      ['Hospedaje', 'Si vienen invitados de otra ciudad, el hotel sugerido y cómo reservar.'],
      ['Lugares reservados', 'Cuántos lugares tiene cada familia. Cada invitado confirma solo los suyos y así nadie lleva acompañantes de más.'],
    ],
    tiempos: [
      ['4 a 6 meses antes', 'Un "Reserva la fecha" si hay invitados que tienen que viajar.'],
      ['6 a 8 semanas antes', 'La invitación completa, con una fecha límite para confirmar.'],
      ['2 semanas antes de la fecha límite', 'Un recordatorio solo a quienes no han respondido.'],
      ['La semana de la boda', 'Si cambia un horario o un lugar, lo corrigen y todos ven el dato nuevo en el mismo enlace.'],
    ],
    preguntas: [
      ['¿Podemos mandar una invitación distinta a cada familia?', 'Sí. Cada invitado tiene su enlace personal listo para WhatsApp, con su nombre y los lugares que le reservaron. También pueden usar un enlace general o un QR para todos.'],
      ['¿Cómo sabemos cuántos van a ir?', 'En su panel ven en tiempo real quién confirmó, cuántos lugares usó cada familia y quién falta por responder.'],
      ['¿Se ve bien en el celular de los abuelos?', 'Se abre como una página web en cualquier celular, sin instalar nada. Si alguien prefiere papel, pueden imprimir el QR en una tarjeta sencilla.'],
    ],
  },
  'xv-anos': {
    titulo: 'Guía rápida para la invitación de XV años',
    intro: 'Qué poner para que tus invitados lleguen a tiempo al vals y cuándo mandarla.',
    incluir: [
      ['Nombre de la quinceañera y fecha', 'Con una cuenta regresiva que se ve en cuanto abren la invitación.'],
      ['Papás y padrinos', 'Padrinos de velación, de anillo, de última muñeca o los que tengan: cada uno en su lugar.'],
      ['Misa y recepción', 'Horarios y mapa de cada lugar, para que nadie llegue cuando ya pasó el vals.'],
      ['Itinerario de la noche', 'Recepción, vals, cena y fiesta: ayuda a que la familia sepa a qué hora no se puede perder nada.'],
      ['Código de vestimenta', 'Si hay un color reservado para la quinceañera o las damas, dilo desde el principio.'],
      ['Galería', 'Fotos de la sesión previa para que tus invitados lleguen emocionados.'],
    ],
    tiempos: [
      ['2 a 3 meses antes', 'Avisa la fecha a padrinos y familia que viene de fuera.'],
      ['5 a 6 semanas antes', 'Manda la invitación completa con fecha límite para confirmar.'],
      ['1 semana antes de la fecha límite', 'Recuerda solo a quienes no han respondido.'],
      ['Después de la fiesta', 'Puedes dejarla en línea como recuerdo con la galería.'],
    ],
    preguntas: [
      ['¿Cada invitado puede confirmar cuántos van?', 'Sí. Confirma solo los lugares que le reservaste, así sabes cuántas mesas apartar.'],
      ['¿La puedo mandar por WhatsApp?', 'Sí. Cada invitado tiene su enlace personal listo para WhatsApp, o puedes usar un enlace general o un QR.'],
      ['¿Puedo cambiar algo después de mandarla?', 'Sí. Corriges el dato y todos lo ven al instante en el mismo enlace, sin volver a mandar nada.'],
    ],
  },
  bautizo: {
    titulo: 'Guía rápida para la invitación de bautizo',
    intro: 'Un bautizo suele ser más pequeño y con menos tiempo para organizar: esto es lo esencial.',
    incluir: [
      ['Nombre del bebé y fecha', 'Y, si quieren, una foto.'],
      ['Papás y padrinos', 'Con sus nombres completos, como se acostumbra.'],
      ['Ceremonia', 'Parroquia, hora y mapa para llegar.'],
      ['Comida o recepción', 'Lugar, hora y mapa, si es en otro sitio.'],
      ['Confirmación', 'Con fecha límite, para calcular la comida sin adivinar.'],
    ],
    tiempos: [
      ['3 a 4 semanas antes', 'Manda la invitación con fecha límite para confirmar.'],
      ['1 semana antes', 'Revisa quién falta y recuérdale solo a esas personas.'],
      ['El día anterior', 'Si cambia la hora de la misa, lo corriges y todos ven el dato nuevo.'],
    ],
    preguntas: [
      ['¿Vale la pena para pocos invitados?', 'El plan más pequeño es para hasta 150 invitados y es un solo pago. Si es una reunión muy pequeña o una posada, la página de evento con registro de Brindi es gratis hasta 30 personas.'],
      ['¿Mis invitados necesitan descargar algo?', 'No. La invitación se abre como una página web en cualquier celular.'],
      ['¿Puedo saber quién no ha confirmado?', 'Sí. En tu panel ves quién confirmó, cuántos van y quién falta por responder.'],
    ],
  },
  graduacion: {
    titulo: 'Guía rápida para la invitación de graduación',
    intro: 'Ceremonia, cena y brindis suelen ser en lugares y horarios distintos: así lo pones todo en un solo enlace.',
    incluir: [
      ['Nombre del graduado y generación', 'Escuela, carrera o nivel y la fecha.'],
      ['Ceremonia', 'Lugar, hora y si hay boletos o lugares limitados.'],
      ['Cena o fiesta', 'Lugar, hora y mapa, si es aparte.'],
      ['Programa', 'El orden de la noche: entrega de documentos, cena, brindis y fiesta.'],
      ['Confirmación', 'Para saber cuántos lugares apartar en la ceremonia y en la cena.'],
    ],
    tiempos: [
      ['En cuanto tengas fecha', 'Avisa a la familia que viene de fuera.'],
      ['4 a 6 semanas antes', 'Manda la invitación completa con fecha límite.'],
      ['1 semana antes de la fecha límite', 'Recuerda solo a quienes no han respondido.'],
    ],
    preguntas: [
      ['¿Sirve para la graduación de todo un grupo?', 'Sí. Puedes compartir un enlace general o un QR con todo el grupo y cada invitado confirma desde su celular.'],
      ['¿Puedo poner la ceremonia y la cena en la misma invitación?', 'Sí. Cada parte lleva su lugar, su hora y su mapa.'],
      ['¿Cómo la comparto?', 'Por WhatsApp con un enlace, o con un QR que puedes imprimir o poner en una presentación.'],
    ],
  },
  posadas: {
    titulo: 'Guía rápida para tu posada navideña',
    intro: 'Para saber cuántos van sin perseguir a nadie por WhatsApp, ya sea la posada de la familia, de los amigos o de la empresa.',
    incluir: [
      ['Qué se celebra, fecha y lugar', 'Con el mapa para llegar y, si lo hay, dónde estacionarse.'],
      ['Qué llevar', 'Si cada familia lleva un platillo, la colación o un regalo para el intercambio, dilo desde la invitación.'],
      ['Horario y programa', 'La letanía, la piñata, la cena o la rifa, para que nadie llegue cuando ya pasó lo bueno.'],
      ['Acompañantes', 'Si cada quien puede llevar a alguien, que lo diga al apartar su lugar; así sabes cuántos son en total.'],
      ['Cooperación o cover', 'Si se coopera para la comida, dilo desde la invitación. Puedes cobrarla en la puerta; con Brindi Pro, también por transferencia, directo a ti y sin comisión.'],
      ['Entrada con QR', 'Cada quien recibe su entrada al apartar su lugar y en la puerta la escaneas con tu celular.'],
    ],
    tiempos: [
      ['Posada en casa: 2 a 3 semanas antes', 'Diciembre se llena rápido: comparte la liga con una fecha límite para apartar lugar.'],
      ['Posada de empresa: 4 a 6 semanas antes', 'Para apartar lugar y comida con tiempo. Con Brindi Pro puedes pedir área o puesto al registrarse.'],
      ['1 semana antes', 'Revisa cuántos van y avisa a quien falta por apartar su lugar.'],
      ['El día de la posada', 'Escaneas las entradas en la puerta y sabes quién llegó, aunque no haya señal.'],
    ],
    preguntas: [
      ['¿Es gratis?', 'Sí, para posadas de hasta 30 personas, sin tarjeta. Para más, Brindi Pro es un solo pago por evento, según tu aforo, sin mensualidades.'],
      ['¿Mis invitados tienen que crear una cuenta?', 'No. Abren la liga desde WhatsApp, apartan su lugar con su nombre y reciben su entrada en el celular.'],
      ['¿Sirve para la posada de la empresa?', 'Sí. Escaneas las entradas en la puerta desde tu celular. Con Brindi Pro puedes pedir datos al registrarse (como área o puesto), descargar la lista en Excel y hacer check-in con tu equipo.'],
      ['¿Y si quiero una invitación con más diseño?', 'También puedes hacer una invitación con diseño y confirmación por invitado, como la de unos XV años o una boda. Elige «Otro» al crearla.'],
    ],
  },
  cumpleanos: {
    titulo: 'Guía rápida para la invitación de cumpleaños',
    intro: 'Lo que tus invitados necesitan saber para llegar, y cuándo mandarla para que no se te junten las respuestas el último día.',
    incluir: [
      ['Quién cumple y cuántos', 'El nombre y la edad, sobre todo si es una fiesta infantil: ayuda a los papás a elegir el regalo.'],
      ['Fecha, hora y lugar', 'Con mapa. Si es en un salón de fiestas, pon el nombre tal como aparece en el mapa.'],
      ['A qué hora termina', 'En las fiestas infantiles los papás lo agradecen para saber a qué hora recoger.'],
      ['Temática o vestimenta', 'Si es de un personaje o hay disfraz, dilo desde la invitación.'],
      ['Mesa de regalos o sugerencia', 'Si prefieres algo en particular, el enlace o una idea corta.'],
      ['Confirmación', 'Cuántos van, incluidos niños y adultos, para calcular comida, pastel y bolos.'],
    ],
    tiempos: [
      ['2 a 3 semanas antes', 'La invitación, con fecha límite para confirmar.'],
      ['1 semana antes', 'Un recordatorio solo a quien no ha respondido.'],
      ['2 días antes', 'Cierra el número para el pastel, la comida y los bolos.'],
    ],
    preguntas: [
      ['¿Sirve para una fiesta infantil?', 'Sí. Los papás la abren desde WhatsApp y confirman cuántos van, niños y adultos.'],
      ['¿Puedo poner fotos del festejado?', 'Sí. Cambias textos, fotos y colores del diseño que elijas.'],
      ['¿Es gratis?', 'Sí, para hasta 30 invitados. Para más, eliges un plan según cuántos invitados tienes, en un solo pago.'],
    ],
  },
  'baby-shower': {
    titulo: 'Guía rápida para la invitación de baby shower',
    intro: 'Qué poner para que nadie llegue con el regalo repetido y cuándo mandarla.',
    incluir: [
      ['Para quién es', 'El nombre de la mamá (o de los papás) y, si ya lo saben, el del bebé.'],
      ['Fecha, hora y lugar', 'Con mapa para llegar.'],
      ['Mesa de regalos', 'El enlace o el número de evento de la tienda, para que no tengan que preguntar.'],
      ['Revelación de género', 'Si es sorpresa, pide que vayan vestidos de un color o que voten al confirmar.'],
      ['Dinámicas', 'Si habrá juegos o pañalera, para que lleguen a tiempo.'],
      ['Confirmación', 'Cuántas personas van, para la comida y los recuerdos.'],
    ],
    tiempos: [
      ['4 a 6 semanas antes', 'La invitación, con fecha límite para confirmar.'],
      ['2 semanas antes', 'Un recordatorio solo a quien no ha respondido.'],
      ['La semana del evento', 'Si cambia algo, lo corriges y todos ven el dato nuevo en el mismo enlace.'],
    ],
    preguntas: [
      ['¿Sirve para una revelación de género?', 'Sí. Es la misma invitación: cambias los textos, los colores y las fotos.'],
      ['¿Puedo poner la mesa de regalos?', 'Sí, con el enlace a la tienda o el número de evento.'],
      ['¿Es gratis?', 'Sí, para hasta 30 invitados. Para más, eliges un plan según cuántos invitados tienes, en un solo pago.'],
    ],
  },
  'primera-comunion': {
    titulo: 'Guía rápida para la invitación de primera comunión',
    intro: 'Qué poner para que tus invitados lleguen a la misa y a la comida, y cuándo mandarla.',
    incluir: [
      ['Nombre y fecha', 'El nombre del niño o la niña y el día de su primera comunión.'],
      ['Papás y padrinos', 'Es costumbre nombrarlos; tienen su propia sección.'],
      ['Misa', 'La iglesia, la hora y el mapa para llegar.'],
      ['Comida o recepción', 'El lugar, la hora y el mapa, si es en otro sitio.'],
      ['Código de vestimenta', 'Si hay un color reservado para el festejado, dilo desde el principio.'],
      ['Confirmación', 'Cuántos lugares tiene cada familia, para la comida y los recuerdos.'],
    ],
    tiempos: [
      ['4 a 6 semanas antes', 'La invitación completa, con fecha límite para confirmar.'],
      ['2 semanas antes de la fecha límite', 'Un recordatorio solo a quien no ha respondido.'],
      ['La semana del evento', 'Si cambia la hora de la misa, lo corriges y todos ven el dato nuevo.'],
    ],
    preguntas: [
      ['¿Sirve para niño y para niña?', 'Sí. Eliges el diseño y cambias colores, textos y fotos.'],
      ['¿Puedo mandar una invitación distinta a cada familia?', 'Sí. Cada invitado tiene su enlace personal listo para WhatsApp, con su nombre y sus lugares.'],
      ['¿Es gratis?', 'Sí, para hasta 30 invitados. Para más, eliges un plan según cuántos invitados tienes, en un solo pago.'],
    ],
  },
  organizadores: {
    titulo: 'Cómo lo usan los organizadores',
    intro: 'Un flujo que puedes repetir con cada cliente.',
    incluir: [
      ['Armas la invitación', 'Desde tu cuenta, con los datos que te da tu cliente.'],
      ['Tu cliente la revisa', 'Le compartes la vista previa antes de publicarla.'],
      ['Se manda por WhatsApp', 'Con enlaces personales por invitado o un enlace general.'],
      ['Sigues las confirmaciones', 'Ves quién confirmó y cuántos son, sin perseguir a nadie.'],
    ],
    tiempos: [
      ['Al cerrar el contrato', 'Ofrece la invitación digital como parte de tu servicio.'],
      ['6 a 8 semanas antes del evento', 'Publica la invitación y fija la fecha límite.'],
      ['La semana del evento', 'Entrega a tu cliente la lista final de confirmados.'],
    ],
    preguntas: [
      ['¿Mis clientes ven mi marca?', 'Puedes pedir una plantilla con tu logo, tus colores y tu tipografía desde tu portal de organizador; te cotizamos sin compromiso.'],
      ['¿Cómo gano por recomendar?', 'Con tu liga de Puntos Vorka, cada cliente que contrata Brindi te da del 10 % al 30 % de lo que pagó en puntos, según tu nivel (1 punto = $1 en la tienda). Y tu cliente tiene 5 % de descuento en su primer pago por llegar con tu liga.'],
    ],
  },
};
