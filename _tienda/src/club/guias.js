// Club Negocio Lleno: la guía a fondo de cada misión de la ruta (las 12 de src/club/misiones.js).
// Lo de misiones.js es el resumen (qué ganas, pasos para palomear, plantilla, IA, prueba). Aquí va el «cómo se hace» de verdad:
//   tiempo     cuánto te toma, para apartarlo en tu agenda
//   necesitas  lo que hay que tener a la mano antes de empezar
//   como       el detalle de cada paso, en el mismo orden que `pasos` (dónde tocar, qué escribir, qué evitar)
//   ejemplo    la plantilla ya llenada por un negocio de verdad, para ver cómo queda
//   errores    lo que más sale mal y cómo evitarlo
//   listo      cómo saber que ya quedó (antes de subir tu prueba)
// Los menús de WhatsApp y Google cambian de nombre con las versiones: por eso se describe qué buscar, no solo dónde está.

export const GUIAS = {
  'whatsapp-business': {
    tiempo: '1 a 2 horas',
    necesitas: ['Tu celular con el número que ya usas para el negocio', 'Tu logo o una foto bonita del negocio', 'Tu horario, dirección o zona de entrega y un correo'],
    como: [
      'Antes de cambiarte, respalda tus chats: en WhatsApp ve a Ajustes, Chats, Copia de seguridad, y toca Guardar. Luego descarga «WhatsApp Business» (el ícono tiene una B) de Play Store o App Store. Al abrirla te pregunta si quieres usar tu número actual: di que sí y pasa tus chats. Si usabas WhatsApp normal en ese número, deja de usarlo ahí: un número solo vive en una app.',
      'Busca el Perfil de empresa: en Android, toca los tres puntitos de arriba, Herramientas para la empresa, Perfil de empresa. En iPhone, Configuración, Herramientas para la empresa. Toca la foto y sube tu logo. Si no tienes logo, una foto de tu producto estrella o de tu fachada, bien iluminada y de cerca. Revisa que se vea bien en chiquito, en un círculo.',
      'En el mismo Perfil de empresa llena: categoría (la más parecida a tu giro), descripción, dirección (o «Solo a domicilio» con tu zona), horario y correo. La descripción es una línea que diga qué vendes, dónde y cómo pedir. Ejemplo: «Uñas acrílicas y gel en Celaya. Citas por aquí, de martes a sábado».',
      'En Herramientas para la empresa entra a «Mensaje de bienvenida», actívalo y pega tu mensaje (usa la plantilla de abajo). Luego «Mensaje de ausencia»: actívalo y elige «Fuera del horario comercial», para que conteste solo cuando estás cerrado. Si todavía no tienes catálogo, quita esa parte de la plantilla y agrégala la próxima semana.',
    ],
    ejemplo: { giro: 'Pastelería en casa', texto: 'Hola, gracias por escribir a Pasteles Lupita. Soy Lupita. En un momento te contesto. Mientras, aquí puedes ver los pasteles y precios: wa.me/c/52461XXXXXXX' },
    errores: [
      'Usar una foto de perfil con mucho texto: en el círculo chiquito no se lee. Mejor el logo solo o una foto.',
      'Poner un horario que no cumples. Si dice «abierto» y no contestas en horas, el cliente se va con otro.',
      'Activar el mensaje de ausencia «siempre»: así le contesta a todos, aunque estés en el negocio y puedas contestar.',
    ],
    listo: ['Desde otro celular, escríbete: te llega tu mensaje de bienvenida.', 'Al tocar tu nombre se ve el logo, la descripción, el horario y la dirección o zona.', 'Tus chats de antes siguen ahí.'],
  },

  catalogo: {
    tiempo: '2 a 3 horas (la mayor parte son las fotos)',
    necesitas: ['Tus 5 productos o servicios que más vendes (o fotos de trabajos que ya hiciste)', 'Una ventana con luz de día y un fondo liso: una cartulina blanca o una mesa limpia', 'Tu lista de precios'],
    como: [
      'Toma las fotos entre 10 de la mañana y 4 de la tarde, junto a la ventana, sin flash. Limpia la cámara con un trapito antes (parece obvio y cambia todo). Pon el producto en el centro, con espacio alrededor, y toma 3: de frente, de lado y de cerca. Si vendes servicios (uñas, cortes, maquillaje), usa fotos de trabajos que ya hiciste, con permiso del cliente.',
      'En Herramientas para la empresa entra a «Catálogo» y toca «Agregar nuevo artículo». Empieza solo con tus 5 más vendidos: un catálogo corto y bien hecho vende más que uno de 50 productos a medias. Sube la mejor foto primero, porque es la que se ve en chiquito.',
      'El nombre dice exactamente qué es, como lo buscaría el cliente: «Pastel de chocolate para 20 personas», no «Delicia especial». Pon el precio. Si varía (por tamaño o diseño), escribe en la descripción «desde $___» y deja el precio del más chico.',
      'En la descripción contesta lo que siempre te preguntan, para no tener que escribirlo cada vez: qué incluye, tamaño o duración, con cuánta anticipación se pide y si hay entrega. Para mandarlo en un chat: toca el clip, Catálogo, y elige el artículo o comparte la liga del catálogo completo (en el catálogo, el botón de compartir te da la liga wa.me/c/...).',
    ],
    ejemplo: { giro: 'Florería', texto: 'Ramo de 12 rosas rojas\nIncluye papel coreano, moño y tarjeta con tu mensaje.\nTiempo: pídelo con 1 día de anticipación (mismo día si hay flor).\nEntrega: a domicilio en Celaya, $50; gratis recogiendo en el local.' },
    errores: [
      'Fotos de noche con luz amarilla: el producto se ve viejo o sucio. La luz de ventana lo arregla gratis.',
      'Nombres creativos que no dicen qué es. El cliente no sabe qué es «Combo Felicidad» y no pregunta.',
      'No poner precio por miedo a espantar. Sin precio, mucha gente ni pregunta y se va.',
    ],
    listo: ['Tienes al menos 5 artículos con foto, nombre claro, precio y descripción.', 'Abriste la liga del catálogo desde otro celular y se abre bien.', 'Guardaste esa liga: la vas a usar en tu mensaje de bienvenida y en tus respuestas rápidas.'],
  },

  'respuestas-rapidas': {
    tiempo: '1 hora',
    necesitas: ['Tus chats de las últimas 2 semanas (de ahí salen las preguntas)', 'Tu liga del catálogo y tu dirección o ubicación de Maps'],
    como: [
      'Abre tus chats de las últimas 2 semanas y anota en un papel qué te preguntan una y otra vez. Casi siempre son: precio, horario, dónde están, cómo se paga, si hay entregas y cuánto tardan. Quédate con las 5 que más se repiten.',
      'Cada respuesta lleva tres partes: primero lo que incluye o el dato, luego el precio o la información, y al final una pregunta que mueva la plática hacia la venta («¿para qué día lo necesitas?»). Máximo 3 renglones: en el celular, un párrafo largo no se lee.',
      'En Herramientas para la empresa entra a «Respuestas rápidas» y toca el +. En «Mensaje» pega tu respuesta y en «Atajo» escribe una palabra corta sin espacios: precio, pago, horario, ubicacion, entrega. Para usarla, en cualquier chat escribe «/» y elige la que quieras; puedes cambiarle algo antes de mandarla.',
      'Pídele a alguien de confianza que te escriba como si fuera cliente y contesta solo con tus respuestas rápidas. Si algo suena raro o le falta un dato, corrígelo ahí mismo.',
    ],
    ejemplo: { giro: 'Salón de uñas', texto: '/precio\nLas uñas acrílicas incluyen limado, diseño sencillo y 15 días de garantía por despegue. Quedan en $350. ¿Qué día te acomoda?\n\n/ubicacion\nEstamos en Av. Tecnológico 123, local 4, junto a la farmacia. Aquí la ubicación: [liga de Maps]. ¿Te aparto lugar?' },
    errores: [
      'Respuestas que terminan en punto final: el cliente lee y ya no contesta. Termina siempre con una pregunta.',
      'Copiar textos largos de internet que no suenan a ti. Escribe como hablas con tus clientes.',
      'Olvidarse de actualizarlas cuando cambian precios. Revisa tus respuestas cada que subas precios.',
    ],
    listo: ['Tienes 5 respuestas guardadas con su atajo.', 'Al escribir «/» en un chat te aparecen.', 'Cada una termina con una pregunta.'],
  },

  'google-maps': {
    tiempo: '1 hora para crearlo, más la verificación (puede tardar días)',
    necesitas: ['Una cuenta de Google (la del correo de Gmail sirve)', 'Tu dirección exacta, o tu zona si no tienes local', '10 fotos: fachada, por dentro, tus productos o trabajos y tú atendiendo'],
    como: [
      'En el navegador entra a business.google.com con tu cuenta de Google y escribe el nombre de tu negocio. Si aparece, tócalo y reclámalo. Si no aparece, toca «Agregar tu empresa». Google te va a pedir verificar que es tuyo: puede ser con un video corto de tu local y tu letrero, una llamada o un mensaje. Sigue lo que te pida y no crees otro perfil mientras esperas, porque se duplica.',
      'En categoría escribe lo más exacto posible: «Salón de manicura y pedicura», «Pastelería», «Taller mecánico». Esa categoría decide en qué búsquedas sales. Puedes agregar categorías extra para otros servicios que das.',
      'Pon tu horario real, incluidos días festivos cuando se acerquen. En contacto pon tu WhatsApp. Si no tienes local, elige que vas a domicilio u ofreces entregas y marca tu zona; así no se publica tu casa.',
      'Sube las fotos desde tu celular: fachada (para que te ubiquen al llegar), por dentro, tus mejores trabajos y tú atendiendo. Los negocios con fotos reciben más visitas que los que no tienen. Sube 2 o 3 fotos nuevas cada mes: Google lo nota.',
    ],
    ejemplo: { giro: 'Taller mecánico', texto: 'Taller Hermanos Ruiz: mecánica general, frenos y afinaciones en la colonia Las Insurgentes, Celaya. Te decimos el costo antes de empezar y te mandamos fotos de la pieza que cambiamos. Citas por WhatsApp al 461 XXX XXXX.' },
    errores: [
      'Poner en el nombre palabras extra («Pastelería Lupita Mejores Pasteles Celaya»). Google lo puede suspender: usa el nombre real.',
      'Crear un perfil nuevo porque el primero no se ha verificado. Se duplica y es difícil arreglarlo.',
      'Dejar el horario genérico. Si alguien llega y está cerrado, te deja una mala reseña.',
    ],
    listo: ['Buscas en Google el nombre de tu negocio y aparece tu ficha con fotos, horario y teléfono.', 'Tienes la liga del perfil (botón Compartir) guardada.', 'Si aún está en verificación, ya pediste el código o mandaste el video.'],
  },

  resenas: {
    tiempo: '30 minutos para dejarlo listo, y luego 1 minuto con cada cliente',
    necesitas: ['Tu perfil de Google ya creado (la misión anterior)', 'La lista de tus clientes contentos del último mes'],
    como: [
      'En tu perfil de Google (búscalo en Google con el nombre de tu negocio estando en tu cuenta, o en business.google.com) busca el botón «Pedir reseñas» o «Obtener más reseñas». Copia la liga que te da: al abrirla, el cliente cae directo en las estrellitas.',
      'Guarda la liga como respuesta rápida con el atajo «resena», junto con la plantilla de abajo. Así pedirla te toma 5 segundos.',
      'El mejor momento es cuando el cliente está contento: te dice «me encantó», te manda la foto o te agradece. Ahí mismo manda tu /resena. Esta semana pídesela también a 10 clientes del último mes que sabes que quedaron contentos. Pídela de uno por uno y con su nombre; no la mandes a un grupo.',
      'Contesta cada reseña en los primeros días, con tu nombre. A una buena, agradece y menciona lo que compró. A una mala, agradece, ofrece arreglarlo por WhatsApp y no discutas: quien lee se fija más en cómo contestas que en la queja.',
    ],
    ejemplo: { giro: 'Barbería', texto: '¡Qué bueno que te gustó el corte, Daniel! ¿Me ayudas con una reseña? A una barbería pequeña como la nuestra le ayuda muchísimo a que más gente la encuentre: [liga de reseñas]. ¡Gracias!' },
    errores: [
      'Ofrecer descuento a cambio de reseñas: Google no lo permite y puede quitar las reseñas.',
      'Pedirle reseña a familiares que nunca te han comprado. Se nota y Google las filtra.',
      'Contestar una mala reseña enojada. Respira, agradece y llévalo a WhatsApp.',
    ],
    listo: ['Tienes la respuesta rápida /resena.', 'Le pediste reseña a por lo menos 10 clientes.', 'Contestaste todas las reseñas que ya tenías.'],
  },

  estados: {
    tiempo: '10 minutos al día, 6 días',
    necesitas: ['Fotos o videos cortos de tu trabajo (los vas tomando en el día)', 'Una oferta sencilla para la tarde'],
    como: [
      'En la mañana, mientras trabajas, toma una foto o un video de 10 segundos de lo que estás haciendo: la masa, el diseño a medio pintar, el motor abierto. A la gente le gusta ver el proceso. En WhatsApp, pestaña Novedades (o Estados), toca la cámara y súbelo con un texto corto.',
      'A mediodía, un cliente contento: la foto del trabajo terminado, o una captura de un mensaje bonito que te mandaron (tapa su nombre y su foto con el lápiz de WhatsApp). Pide permiso si sale la cara del cliente.',
      'En la tarde, una sola oferta, clara y con hora límite: «Hoy hasta las 8: 2 conchas rellenas por $40. Contesta CONCHA y te las aparto». Una sola cosa, un precio y qué tiene que contestar.',
      'Hazlo 6 días seguidos. Cuando alguien te escriba contestando un estado, anótalo: la respuesta llega pegada al estado, así sabes cuál funcionó. Al final de la semana tendrás claro qué tipo de estado te trae más mensajes.',
    ],
    ejemplo: { giro: 'Panadería', texto: 'Mañana: video del horno abriéndose («Salen las conchas de las 7»).\nMediodía: foto de un pastel entregado («Así quedó el pastel de Sofi para su primera comunión»).\nTarde: «Hoy hasta las 8: 6 conchas por $50. Contesta PAN y te las aparto».' },
    errores: [
      'Subir 15 estados seguidos en un rato: la gente los pasa sin ver. Mejor 3 al día, repartidos.',
      'Solo subir ofertas. Si todo es «compra», la gente deja de verte. Mezcla proceso, clientes y una oferta.',
      'Que tus clientes no tengan guardado tu número: no ven tus estados. Pídeles que te guarden (en la misión de lista de difusión lo vemos).',
    ],
    listo: ['Subiste estados 6 días, mañana, mediodía y tarde.', 'Anotaste cuántas personas te escribieron por un estado y cuál fue.'],
  },

  'primer-mensaje': {
    tiempo: '30 minutos para prepararlo, luego en cada mensaje nuevo',
    necesitas: ['3 fotos de tus mejores trabajos, a la mano en tu galería', 'Tus horarios o fechas disponibles de la semana'],
    como: [
      'Cuando alguien escriba «hola, información» o «precio», no le mandes la lista completa de golpe. Saluda con tu nombre y hazle una pregunta para entender qué busca: ocasión, fecha, tamaño o para quién es. Una pregunta, no un cuestionario.',
      'Con lo que te contestó, recomienda una sola opción («para eso te recomiendo…») y di en una línea por qué le conviene. Manda una foto de un trabajo parecido que ya hiciste. Si das 5 opciones, el cliente se va a «pensarlo».',
      'Cierra proponiendo el siguiente paso con dos opciones: «¿Te queda mejor el jueves a las 5 o el sábado a las 11?». Es más fácil escoger entre dos que contestar «¿cuándo puedes?».',
      'Úsalo con todos los mensajes nuevos de la semana y anota en una libreta: cuántos te escribieron, cuántos contestaron tu pregunta y cuántos terminaron en venta o cita. Guarda la primera parte como respuesta rápida (/hola).',
    ],
    ejemplo: { giro: 'Maquillista', texto: 'Hola, soy Karla, de Karla Makeup. ¿Lo buscas para una boda, una graduación o una sesión de fotos?\n\n(Contesta: graduación)\nPara graduación te recomiendo el maquillaje de larga duración: aguanta toda la noche y sale muy bien en fotos. Así quedó uno que hice el mes pasado: [foto]\n\n¿Te queda mejor que vaya a tu casa a las 4 o vienes al estudio a las 3?' },
    errores: [
      'Contestar «hola, información» con el precio solo. Sin contexto, el precio siempre parece caro.',
      'Mandar audios largos: muchos no los escuchan. Texto corto y una foto.',
      'Dejar el mensaje sin contestar horas. Contesta rápido aunque sea con tu /hola y sigue después.',
    ],
    listo: ['Tienes tu /hola guardado.', 'Lo usaste con todos los mensajes nuevos de la semana.', 'Anotaste cuántos terminaron en venta o cita.'],
  },

  precio: {
    tiempo: '30 minutos',
    necesitas: ['Tu respuesta rápida /precio de la semana 3', 'La lista de lo que incluye cada producto o servicio'],
    como: [
      'Antes del número, di lo que incluye en una línea: materiales, tamaño, garantía, entrega. El cliente compara precios porque no sabe qué recibe. Tú se lo dices primero.',
      'Luego el precio, claro y sin disculparte. Nada de «solo», «nada más» o «sé que está un poco caro»: eso le dice al cliente que regatee. Escribe «Queda en $350».',
      'Cierra con una pregunta fácil de contestar que lo lleve a comprar: «¿Para qué fecha lo necesitas?», «¿Lo quieres en rosa o en blanco?». Si pide descuento, en vez de bajar el precio ofrece algo distinto: un tamaño más chico o un pago en dos partes.',
      'Abre Respuestas rápidas, toca /precio y cámbiala con esta forma. Haz una por cada producto que más te preguntan (/precio-pastel, /precio-cupcakes).',
    ],
    ejemplo: { giro: 'Fotógrafa de eventos', texto: 'La sesión de XV años incluye 2 horas de fotos, 80 fotos editadas en alta resolución y una galería en línea para compartir con la familia. Queda en $3,500, y apartas con $1,000. ¿Para qué fecha es la fiesta?' },
    errores: [
      'Bajar el precio a la primera. Si lo haces, el cliente aprende que siempre se puede regatear contigo.',
      'Decir el precio y no agregar nada más. Sin pregunta al final, la plática se muere ahí.',
    ],
    listo: ['Tu /precio dice primero lo que incluye, luego el precio sin disculpas, y termina con pregunta.', 'Lo usaste con por lo menos 3 clientes esta semana.'],
  },

  promocion: {
    tiempo: '1 hora para armarla, luego anunciarla 3 días',
    necesitas: ['Saber cuál es tu día más flojo de la semana', 'Lo que te cuesta tu producto más vendido (para no perder dinero)', 'La lista de clientes que te compraron en los últimos 3 meses'],
    como: [
      'Toda promoción necesita una razón: una fecha («Día del amor»), una ocasión («regreso a clases») o tu día flojo («Martes de dos por uno»). Sin razón, parece que tienes que rematar.',
      'Ponle un límite claro: una fecha, una hora o una cantidad («solo las primeras 15»). Antes de decidir el descuento haz la cuenta: si tu producto cuesta $100 y te cuesta hacerlo $60, con 30 % de descuento te quedan $10. Mejor regala algo que te cueste poco (un extra, la entrega) que bajar mucho el precio.',
      'Que pedirla sea facilísimo: «contesta con la palabra PROMO». Nada de «llena este formulario» o «llámame».',
      'Anúnciala en tus estados 3 días y mándasela de uno por uno, o por lista de difusión, a tus clientes de los últimos 3 meses. Anota cuántos la pidieron: así sabes si repetirla.',
    ],
    ejemplo: { giro: 'Lavado de autos', texto: 'Martes de lavado completo: lavado por dentro y por fuera + aromatizante gratis. Solo los primeros 10 autos de este martes. Contesta este mensaje con la palabra LAVADO y te aparto tu hora.' },
    errores: [
      'Promociones complicadas («20 % en la segunda pieza de la línea X los días hábiles»). Si no se entiende en 3 segundos, no funciona.',
      'Hacer promoción todas las semanas: la gente se acostumbra y deja de comprar a precio normal.',
      'No poner límite: sin urgencia, la gente lo deja para después y se le olvida.',
    ],
    listo: ['Tu promoción tiene razón, límite y una palabra para pedirla.', 'Hiciste la cuenta y no pierdes dinero.', 'La anunciaste en estados y se la mandaste a tus clientes de los últimos 3 meses.'],
  },

  'que-regresen': {
    tiempo: '1 a 2 horas la primera vez, luego 15 minutos por semana',
    necesitas: ['Tus chats o tu libreta de ventas del último mes', 'Un cuaderno o una hoja de cálculo (Excel o Google Sheets) para tu lista'],
    como: [
      'Haz una lista con 4 columnas: nombre, WhatsApp, qué compró y la fecha. Saca los datos de tus chats del último mes. En WhatsApp Business puedes ponerles la etiqueta «Cliente» (mantén apretado el chat, toca la etiqueta) para encontrarlos rápido después.',
      'Decide cada cuánto le toca regresar a cada tipo de cliente. Uñas o corte: 3 a 4 semanas. Afinación del carro: 6 meses. Pastel de cumpleaños: un año (anota el cumpleaños). Escribe al lado de cada cliente la fecha en que le toca.',
      'Unos días antes de esa fecha, mándale un mensaje personal, con su nombre y lo que compró. Sin promoción: solo recuérdale y ofrécele dos horarios. Mándalo de uno por uno, nunca en grupo.',
      'Anota quién contestó y quién regresó. Repítelo cada semana: es tu fuente de ventas más barata, porque ese cliente ya te conoce.',
    ],
    ejemplo: { giro: 'Estética', texto: 'Hola, Mariana. Ya van 4 semanas desde tu corte y tinte, así que ya te toca retocar la raíz. ¿Te aparto el jueves a las 5 o el sábado a las 10?' },
    errores: [
      'Mandar el mismo mensaje a todos en un grupo: se siente masivo y algunos se salen. Uno por uno y con su nombre.',
      'Escribir solo para vender. A veces manda algo útil («¿cómo te ha ido con el tinte?»).',
      'Hacer la lista y no volver a verla. Ponte un día fijo a la semana (lo vemos en «Tu sistema»).',
    ],
    listo: ['Tienes tu lista con la fecha en que le toca regresar a cada cliente.', 'Les escribiste a los que les toca esta semana.', 'Anotaste quién contestó y quién regresó.'],
  },

  recomienden: {
    tiempo: '1 hora para prepararlo, luego en cada venta',
    necesitas: ['Un detalle que puedas regalar sin perder dinero (una muestra, un extra, un descuento chico)', 'Tu libreta o lista de clientes'],
    como: [
      'Escoge un detalle que ganen ambas personas: quien recomienda y quien llega. Por ejemplo, un decorado gratis para cada quien, $50 de descuento para cada persona, o una muestra. Haz la cuenta: debe costarte menos de lo que ganas con un cliente nuevo.',
      'Al terminar una venta con un cliente contento, díselo en persona y luego mándale el mensaje por WhatsApp listo para reenviar (la plantilla de abajo). Así no tiene que explicar nada: solo lo reenvía.',
      'A cada cliente nuevo pregúntale «¿cómo supiste de nosotros?» y anótalo. Así sabes quién te está recomendando y si el detalle funciona.',
      'Cuando alguien te recomiende, dale las gracias con un mensaje personal y entrega el detalle prometido. Si cumples, te vuelve a recomendar.',
    ],
    ejemplo: { giro: 'Taller de costura', texto: 'Si traes a alguien, a cada quien le hago el ajuste de bastilla gratis en su siguiente prenda. Reenvíale este mensaje y que me escriba con la palabra AMISTAD. ¡Gracias por recomendarnos!' },
    errores: [
      'Un premio solo para quien recomienda: parece que se gana una comisión. Que ganen ambas personas.',
      'Prometer el detalle y que se te olvide darlo. Anótalo en tu lista en cuanto llegue el cliente nuevo.',
    ],
    listo: ['Tienes tu mensaje para reenviar guardado como respuesta rápida.', 'Se lo diste a tus clientes de esta semana.', 'Anotaste cómo llegó cada cliente nuevo.'],
  },

  'tu-sistema': {
    tiempo: '1 hora a la semana, siempre el mismo día',
    necesitas: ['Tu agenda o la alarma del celular', 'Tu lista de clientes, tus respuestas rápidas y tus números de esta app'],
    como: [
      'Escoge un día y una hora fijos a la semana para trabajar en tu negocio y no en tu negocio: sin atender clientes. Por ejemplo, lunes a las 8 de la mañana. Ponle una alarma que se repita cada semana con el nombre «Mi hora de negocio».',
      'Ese día revisa en este orden: 1) Google: contesta reseñas nuevas y pídele reseña a 3 clientes. 2) Tu lista: escríbeles a los clientes que les toca regresar esta semana. 3) Decide tu promoción o tu estado fuerte de la semana.',
      'Prepara la semana: toma o elige las fotos para tus estados, cambia en el catálogo lo que se acabó o cambió de precio y revisa que tus respuestas rápidas tengan los precios correctos.',
      'Anota tus números en la pestaña Números de esta app: mensajes nuevos, ventas, clientes que regresaron y reseñas. Mira si subieron o bajaron contra la semana pasada y escoge una sola cosa para mejorar.',
    ],
    ejemplo: { giro: 'Venta de comida por pedido', texto: 'Mi hora de negocio: lunes a las 8:00\n1. Reseñas: contesté 2, pedí 3\n2. Clientes a los que les toca: Ana, Luis, Paty (pedido de cada 2 semanas)\n3. Promoción de la semana: miércoles de chilaquiles + agua por $85\n4. Mis números: mensajes 34, ventas 21, regresaron 9' },
    errores: [
      'Dejarlo para «cuando tenga tiempo»: nunca llega. Una hora fija y con alarma.',
      'Querer cambiar todo cada semana. Escoge una sola cosa para mejorar.',
    ],
    listo: ['Tienes una alarma semanal con tu hora de negocio.', 'Hiciste tu primera revisión completa.', 'Anotaste tus números de la semana en la app.'],
  },
};

export const guiaDe = id => GUIAS[id] || null;
