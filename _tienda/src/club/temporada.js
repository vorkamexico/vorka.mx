// Club Negocio Lleno: la misión de la semana, para siempre. Después de los 12 fundamentos (src/club/misiones.js), cada lunes
// se abre una misión amarrada al calendario comercial de México. Son 52 y se repiten cada año: el ciclo va de abril a marzo.
// Cada misión trae su fecha ancla (mes-día del lunes en el ciclo 2027–2028); en otros años se recorre a lo más 6 días, así
// que cae en la misma época (10 de mayo, Buen Fin, Navidad…).
// En el avance se guardan como `${id}@${año del ciclo}`: cada año se pueden volver a hacer y vuelven a sumar.
// APROBACIÓN: una misión solo se abre si su id está en APROBADAS (Brandon revisa el calendario en
// PROPUESTAS/club-negocio-lleno/CALENDARIO-TEMPORADA.md, que arma scripts/club-calendario.mjs).

export const TEMPORADA_INICIO = Date.parse('2027-04-05T06:00:00Z');   // lunes 5 de abril de 2027, 00:00 CDMX

// [mes-día ancla, id, título, qué ganas, pasos, plantilla, instrucción para la IA, prueba]
const T = [
  // ---------- abril ----------
  ['04-05', 'tu-trimestre', 'Tus números del trimestre', 'Saber qué funcionó en los fundamentos y en qué te vas a enfocar los próximos tres meses.',
    ['Abre "Tus números" y mira cuánto cambiaron tus mensajes, ventas y clientes que regresaron desde enero.', 'Escoge la misión de los fundamentos que más te dejó y repítela esta semana.', 'Escribe una meta para junio con un número: "quiero 20 clientes que regresen al mes".'],
    'Mi meta para junio: [número] [qué]. Lo voy a lograr con: [la misión que más me funcionó].', 'Estos son mis números de los últimos 3 meses: [números]. Dime qué mejoró, qué no y qué meta realista me pongo para los próximos 3 meses.', 'Escribe tu meta para junio y la misión que vas a repetir.'],
  ['04-12', 'fotos-de-producto', 'Fotos de producto con tu celular', 'Fotos que dan antojo y venden solas en tu catálogo, tus estados y Google Maps.',
    ['Busca una ventana con luz de día y un fondo liso (una cartulina blanca sirve).', 'Toma cada producto de frente, de lado y de cerca, sin flash.', 'Cambia las fotos viejas de tu catálogo por las nuevas.'],
    'Nuevo en [negocio]: [producto]. [Lo que lo hace especial]. Pídelo por aquí.', 'Vendo [producto]. Dame 5 ideas de cómo fotografiarlo con mi celular en casa para que se vea antojable, con qué fondo y desde qué ángulo.', 'Escribe cuántas fotos cambiaste y cuál quedó mejor.'],
  ['04-19', 'dia-del-nino', 'Día del Niño: la promoción de la semana', 'Ventas extra el 30 de abril con algo pensado para niñas, niños y sus papás.',
    ['Arma un paquete o detalle para el Día del Niño (un combo, un regalito, un servicio para peques).', 'Ponle fecha límite: hasta el 30 de abril.', 'Anúncialo en estados y mándalo a clientes con hijos.'],
    'Para el Día del Niño: [paquete] a $[precio]. Solo hasta el 30 de abril. ¿Te lo aparto?', 'Tengo un negocio de [giro]. Dame 3 ideas de promoción para el Día del Niño que no me cuesten más de $[monto] por cliente.', 'Pega tu promoción del Día del Niño y cuántos la pidieron.'],
  ['04-26', 'diez-de-mayo-prepara', '10 de mayo: prepárate con tiempo', 'Llegar a la fecha que más vende del año con todo listo y sin correr.',
    ['Decide qué vas a vender para el 10 de mayo y cuántos puedes hacer o atender.', 'Abre la preventa o las citas desde hoy, con anticipo.', 'Haz una lista de clientes que te compraron el año pasado y escríbeles primero.'],
    'Ya abrimos pedidos para el 10 de mayo: [lo que ofreces] desde $[precio]. Apartas con $[anticipo]. Cupo limitado.', 'Ayúdame a planear el 10 de mayo para mi negocio de [giro]: qué ofrecer, cuántos pedidos puedo tomar si [capacidad] y un calendario día por día hasta el 10.', 'Escribe qué vas a vender, tu cupo y cuántos pedidos llevas.'],
  // ---------- mayo ----------
  ['05-03', 'diez-de-mayo-vende', '10 de mayo: la semana fuerte', 'Que ningún pedido se te caiga y que cada mamá termine contenta.',
    ['Confirma cada pedido por WhatsApp con día, hora y lo que falta pagar.', 'Sube un estado diario con lo que vas preparando.', 'Ten lista una opción de última hora para quien llegue tarde.'],
    'Te confirmo tu pedido: [producto], para el [día] a las [hora]. Falta $[saldo]. ¿Todo bien?', 'Escríbeme un mensaje amable para confirmar pedidos del 10 de mayo y otro para avisar que ya no tengo cupo, sin sonar grosero.', 'Escribe cuántos pedidos tuviste y qué harías distinto el próximo año.'],
  ['05-10', 'dia-del-maestro', 'Día del Maestro y regalos de grupo', 'Pedidos grandes de una sola vez: grupos, escuelas y oficinas.',
    ['Arma un paquete para regalar en grupo (10, 20 o 30 piezas).', 'Escríbele a mamás de grupo, escuelas y oficinas que ya conoces.', 'Ofrece entrega en la escuela o la oficina.'],
    'Para el Día del Maestro (15 de mayo) tenemos paquetes para regalar en grupo: [paquete] desde $[precio] por persona. Entregamos en la escuela.', 'Dame 3 ideas de regalo para el Día del Maestro que pueda vender en grupo desde mi negocio de [giro], con precio por persona.', 'Escribe a cuántos grupos les ofreciste y cuántos te compraron.'],
  ['05-17', 'video-corto', 'Tu primer video corto', 'Un video de 15 segundos que muestra lo que haces y que puedes usar en estados, Instagram, Facebook y TikTok.',
    ['Graba el antes y después de un trabajo, o tus manos haciendo el producto.', 'Pon un texto corto arriba que diga qué es y cuánto cuesta.', 'Súbelo a estados y a tus redes el mismo día.'],
    '[Producto o servicio] en [tiempo]. Desde $[precio]. Pídelo por WhatsApp.', 'Dame 5 ideas de videos de 15 segundos para mi negocio de [giro] que pueda grabar con mi celular sin salir yo hablando.', 'Pega la liga de tu video o escribe cuántas vistas tuvo.'],
  ['05-24', 'hot-sale', 'Temporada de ofertas en línea', 'Aprovechar que la gente anda buscando ofertas a fin de mayo, sin regalar tu trabajo.',
    ['Escoge un producto con buen margen para la oferta.', 'Dale un límite claro: 3 días o las primeras 20 personas.', 'Mándala a tu lista de clientes y súbela a estados.'],
    'Solo [días]: [producto] de $[precio normal] a $[precio oferta]. Contesta OFERTA y te lo aparto.', 'Vendo [producto] a $[precio] y me cuesta $[costo]. ¿Qué descuento puedo dar en una oferta de 3 días sin perder dinero? Explícame la cuenta.', 'Escribe tu oferta y cuánto vendiste en esos días.'],
  ['05-31', 'lista-de-difusion', 'Tu lista de difusión', 'Mandar tus novedades a todos tus clientes con un solo mensaje, sin grupos.',
    ['En WhatsApp Business crea una lista de difusión con tus clientes (te tienen que tener guardado para recibirla).', 'Pídele a tus clientes que te guarden con un mensaje amable.', 'Manda tu primera novedad a la lista.'],
    '¿Me guardas en tus contactos como [negocio]? Así te llegan mis novedades y promociones primero.', 'Escríbeme 3 mensajes para mi lista de difusión de [giro] que den una novedad sin sonar a spam.', 'Escribe cuántas personas tiene tu lista.'],
  // ---------- junio ----------
  ['06-07', 'cuanto-ganas', 'Cuánto ganas de verdad en cada venta', 'Saber qué productos te dejan dinero y cuáles solo te dan trabajo.',
    ['Escoge tus 5 productos o servicios que más vendes.', 'Anota lo que te cuesta cada uno: material, envío, tu tiempo.', 'Resta al precio y mira cuál te deja más.'],
    '[Producto]: precio $[precio] − costo $[costo] = me deja $[ganancia].', 'Vendo [producto] a $[precio]. Me cuesta [material] $[x], [empaque] $[y] y me toma [tiempo]. ¿Cuánto gano de verdad y qué precio me conviene?', 'Escribe cuál producto te deja más y cuál menos.'],
  ['06-14', 'dia-del-padre', 'Día del Padre', 'Una fecha que casi nadie aprovecha bien: llega antes que tu competencia.',
    ['Arma algo para regalar a papá desde tu giro (un combo, un servicio, una tarjeta de regalo).', 'Anúncialo desde el lunes con fecha límite el sábado.', 'Ofrece envolver o entregar.'],
    'Para el Día del Padre: [regalo] a $[precio]. Lo envolvemos y lo entregamos. Pedidos hasta el sábado.', 'Mi negocio es de [giro]. Dame 3 ideas de regalo para el Día del Padre que pueda vender esta semana.', 'Pega tu promoción y cuántos la pidieron.'],
  ['06-21', 'graduaciones', 'Graduaciones y fin de cursos', 'Pedidos de fiestas, regalos y arreglos en la temporada de graduaciones.',
    ['Haz una lista de escuelas cerca de ti y sus fechas de graduación.', 'Arma un paquete de graduación (regalo, arreglo, servicio de peinado, pastel).', 'Escríbele a mamás y papás de tu lista con anticipación.'],
    '¿Ya tienes lo de la graduación? Tenemos [paquete] desde $[precio]. Apartamos con anticipo.', 'Dame ideas de productos o servicios de graduación para un negocio de [giro] y un mensaje para ofrecerlos.', 'Escribe cuántos pedidos de graduación tuviste.'],
  ['06-28', 'resenas-dificiles', 'Cómo contestar una mala reseña', 'Que una reseña negativa se convierta en prueba de que atiendes bien.',
    ['Busca tus reseñas en Google y contesta todas las que no tengan respuesta.', 'Para las malas: agradece, reconoce, explica en una línea y ofrece arreglarlo por mensaje.', 'Pide 3 reseñas nuevas a clientes contentos.'],
    'Gracias por decírnoslo, [nombre]. Lamentamos que [problema]. Ya [lo que cambiaste]. Escríbenos al [número] y lo arreglamos.', 'Me dejaron esta reseña: "[reseña]". Escríbeme una respuesta amable, corta y profesional, sin pelear ni dar excusas.', 'Escribe cuántas reseñas contestaste y cuántas nuevas llegaron.'],
  // ---------- julio ----------
  ['07-05', 'mitad-de-ano', 'Revisión de medio año', 'Ver tu primer semestre en números y ajustar el segundo.',
    ['Abre "Tus números" y compara enero–marzo contra abril–junio.', 'Anota tus 3 mejores semanas y qué hiciste en ellas.', 'Escribe tu meta para diciembre.'],
    'Mis 3 mejores semanas fueron [semanas] porque [razón]. Mi meta para diciembre: [meta].', 'Estos son mis números del semestre: [números]. ¿Qué patrón ves y qué me recomiendas para el segundo semestre?', 'Escribe tu meta para diciembre.'],
  ['07-12', 'vacaciones', 'Vacaciones: no te quedes sin ventas', 'Mantener las ventas cuando tus clientes se van de vacaciones o tienen a los hijos en casa.',
    ['Piensa qué necesita tu cliente en vacaciones (algo para los niños, algo para el viaje, un antojo).', 'Arma una oferta de verano con fecha límite.', 'Si tú te vas, deja el mensaje de ausencia y una forma de pedir.'],
    'Este verano: [oferta]. Hasta el [fecha].', 'Mi negocio de [giro] baja en vacaciones. Dame 3 ideas para vender en julio.', 'Escribe tu oferta de verano y cómo te fue.'],
  ['07-19', 'clientes-dormidos', 'Despierta a tus clientes dormidos', 'Volver a vender a quien ya te compró y no ha regresado en meses.',
    ['Busca en tu WhatsApp clientes que no te escriben desde hace más de 3 meses.', 'Mándales un mensaje personal con su nombre, sin promoción.', 'Anota quién contesta.'],
    'Hola, [nombre]. Hace mucho que no te veía por aquí. ¿Cómo te fue con [lo que compró]? Ya tenemos [novedad], por si se te antoja.', 'Escríbeme 3 versiones de un mensaje para un cliente que no me compra desde hace meses, cálido y sin presionar.', 'Escribe a cuántos les escribiste y cuántos contestaron.'],
  ['07-26', 'combos', 'Combos y paquetes', 'Que cada cliente gaste un poco más y se lleve más.',
    ['Junta 2 o 3 productos que se compran juntos.', 'Ponle un precio de paquete un poco menor que por separado.', 'Ofrécelo cada vez que alguien pida uno de ellos.'],
    'Si te llevas [producto 1] con [producto 2], queda en $[precio paquete] en lugar de $[precio separado].', 'Estos son mis productos y precios: [lista]. Arma 3 combos que convengan al cliente y a mí, con su precio.', 'Escribe tu combo y cuántos vendiste.'],
  // ---------- agosto ----------
  ['08-02', 'regreso-a-clases-prepara', 'Regreso a clases: prepárate', 'Aprovechar la temporada en que las familias gastan más del año.',
    ['Piensa qué necesitan las familias al regresar a clases desde tu giro (corte de cabello, lunch, uniformes, útiles, uñas para mamá).', 'Arma un paquete de regreso a clases.', 'Ábrelo con preventa o citas.'],
    'Regreso a clases: [paquete] a $[precio]. Agenda o aparta desde hoy.', 'Dame 3 ideas de regreso a clases para mi negocio de [giro] y cómo anunciarlas.', 'Escribe tu paquete y cuántos apartaron.'],
  ['08-09', 'alianza-vecina', 'Una alianza con un negocio vecino', 'Clientes nuevos que te llegan recomendados por otro negocio.',
    ['Escoge un negocio cercano que no sea tu competencia y tenga clientes como los tuyos.', 'Propónle recomendarse mutuamente con un beneficio para sus clientes.', 'Prepara una tarjeta o mensaje para compartir.'],
    'Hola, soy [nombre] de [negocio]. Nuestros clientes se parecen. ¿Te late que nos recomendemos? A tus clientes les doy [beneficio] y tú a los míos [beneficio].', 'Tengo un negocio de [giro] en [zona]. ¿Con qué tipo de negocios me conviene aliarme y qué les propongo?', 'Escribe con qué negocio hablaste y qué acordaron.'],
  ['08-16', 'regreso-a-clases-vende', 'Regreso a clases: la semana fuerte', 'Atender a todas y todos sin que se te junte el trabajo.',
    ['Organiza tus citas o pedidos por día.', 'Confirma cada uno un día antes.', 'Ofrece algo pequeño a quien venga en día flojo.'],
    'Te confirmo para mañana [hora]: [servicio]. Si no puedes, avísame para darle el lugar a alguien más.', 'Escríbeme un mensaje para llenar los días flojos de esta semana con una promoción pequeña.', 'Escribe cuántos clientes atendiste esta semana.'],
  ['08-23', 'pago-facil', 'Cobra fácil', 'Que nadie se vaya sin comprar porque no traía efectivo.',
    ['Revisa qué formas de pago aceptas: transferencia, tarjeta, pago con liga.', 'Pon tus datos de pago en una respuesta rápida (/pago).', 'Escribe en tu perfil y tu catálogo cómo se puede pagar.'],
    '/pago\nPuedes pagar con transferencia a [banco, CLABE], con tarjeta en el local o con esta liga: [liga]. Mándame tu comprobante y listo.', '¿Qué opciones tengo en México para cobrar con tarjeta o con liga en un negocio pequeño? Compárame costos.', 'Escribe qué formas de pago aceptas ahora.'],
  ['08-30', 'ventas-flojas', 'Qué hacer en la semana más floja', 'Tener un plan para los días en que no entra nadie.',
    ['Mira en "Tus números" cuál fue tu semana más floja del año.', 'Prepara una promoción solo para esos días ("martes de...").', 'Escríbele a 10 clientes frecuentes para invitarlos.'],
    'Los [día] son de [promoción]. Solo ese día. ¿Te aparto lugar?', 'Mis días más flojos son [días]. Dame ideas para llenarlos sin bajar mucho mis precios.', 'Escribe tu promoción de día flojo.'],
  // ---------- septiembre ----------
  ['09-06', 'fiestas-patrias', 'Fiestas patrias', 'Ventas extra con lo mexicano: antojos, decoración, uñas, ropa, reuniones.',
    ['Arma algo de temporada patria desde tu giro.', 'Sube estados con colores de temporada desde hoy.', 'Ponle fecha límite al 15 de septiembre.'],
    'Para el 15: [producto patrio] a $[precio]. Pedidos hasta el [fecha].', 'Dame 3 ideas de productos o servicios de fiestas patrias para un negocio de [giro].', 'Pega tu promoción patria y cómo te fue.'],
  ['09-13', 'noche-mexicana', 'Pedidos para la noche del 15', 'Que las reuniones del 15 de septiembre compren contigo.',
    ['Ofrece pedidos para reuniones (por persona o por grupo).', 'Confirma pedidos con anticipo.', 'Ten una opción para pedidos de último momento.'],
    '¿Haces reunión el 15? Tenemos [paquete] para [número] personas a $[precio]. Apartas con $[anticipo].', 'Ayúdame a calcular un paquete para reuniones de [número] personas desde mi negocio de [giro], con precio por persona.', 'Escribe cuántos pedidos para el 15 tuviste.'],
  ['09-20', 'cliente-frecuente', 'Tu programa de cliente frecuente', 'Que tus clientes tengan una razón para regresar contigo y no con otro.',
    ['Decide el premio: cada cuántas visitas o compras.', 'Elige cómo llevarlo: tarjeta de sellos, una lista o una tarjeta digital.', 'Cuéntaselo a cada cliente al cobrar.'],
    'Por cada [número] visitas te regalamos [premio]. Hoy llevas [número].', 'Tengo un negocio de [giro] y mis clientes vienen cada [tiempo]. Diseña un programa de cliente frecuente que me convenga.', 'Escribe tu premio y cuántos clientes ya lo tienen.'],
  ['09-27', 'google-publicaciones', 'Publica en tu perfil de Google', 'Que tu perfil de Google Maps se vea vivo y aparezcas más.',
    ['Entra a tu perfil de Google y haz una publicación con foto (novedad u oferta).', 'Sube 5 fotos nuevas.', 'Revisa que tu horario esté bien para los próximos días festivos.'],
    '[Novedad u oferta] en [negocio]. [Detalle]. Pídelo por WhatsApp al [número].', 'Escríbeme 4 publicaciones cortas para mi perfil de Google de un negocio de [giro], una por semana de octubre.', 'Escribe qué publicaste y cuántas fotos subiste.'],
  // ---------- octubre ----------
  ['10-04', 'tu-trimestre-3', 'Tus números del tercer trimestre', 'Ver si vas camino a tu meta de diciembre y ajustar.',
    ['Abre "Tus números" y compara julio–septiembre con abril–junio.', 'Escoge la misión del año que más te funcionó y repítela.', 'Ajusta tu meta de diciembre si hace falta.'],
    'Voy [arriba/abajo] de mi meta. Para diciembre voy a [acción].', 'Estos son mis números del trimestre: [números]. ¿Voy bien para mi meta de [meta]? ¿Qué ajusto?', 'Escribe cómo vas contra tu meta.'],
  ['10-11', 'temporada-alta-prepara', 'Prepárate para la temporada alta', 'Llegar a noviembre y diciembre con inventario, cupo y precios listos.',
    ['Calcula cuántos pedidos o citas puedes atender por semana en noviembre y diciembre.', 'Compra con tiempo lo que más se va a vender.', 'Revisa tus precios: ¿subieron tus costos este año?'],
    'Ya abrimos [citas/pedidos] para noviembre y diciembre. Las fechas se llenan rápido.', 'Ayúdame a calcular cuánto material necesito para noviembre y diciembre si vendí [cantidad] el año pasado.', 'Escribe tu cupo por semana y qué compraste.'],
  ['10-18', 'dia-de-muertos', 'Día de Muertos', 'Ventas de temporada con algo bonito y muy nuestro.',
    ['Arma algo de Día de Muertos desde tu giro (pan, flores, maquillaje, decoración, ofrenda).', 'Toma fotos con la temática y súbelas a estados.', 'Ponle fecha límite al 1 de noviembre.'],
    'Para Día de Muertos: [producto] a $[precio]. Pedidos hasta el [fecha].', 'Dame 3 ideas de Día de Muertos para un negocio de [giro].', 'Pega tu promoción y cómo te fue.'],
  ['10-25', 'buen-fin-plan', 'El Buen Fin: tu plan', 'Entrar al Buen Fin con una oferta clara que sí te deje dinero.',
    ['Escoge 1 o 2 productos para la oferta y calcula cuánto puedes bajar sin perder.', 'Decide si darás descuento, regalo o meses sin intereses.', 'Prepara las fotos y el mensaje desde ya.'],
    'En el Buen Fin: [oferta]. Del [fecha] al [fecha]. Apártalo desde hoy.', 'Vendo [producto] a $[precio] y me cuesta $[costo]. Dame 3 ofertas para el Buen Fin que no me hagan perder.', 'Escribe tu oferta del Buen Fin.'],
  // ---------- noviembre ----------
  ['11-01', 'tarjeta-de-regalo', 'Tarjetas de regalo', 'Vender hoy algo que tu cliente regala en Navidad y que trae clientes nuevos.',
    ['Diseña una tarjeta de regalo sencilla (impresa o en imagen) con montos fijos.', 'Lleva un control con número de folio.', 'Ofrécela a tus clientes frecuentes para regalar.'],
    '¿No sabes qué regalar? Tarjeta de regalo de [negocio] por $[monto]. Se la mandamos a quien tú quieras.', 'Ayúdame a diseñar mi tarjeta de regalo para [giro]: montos, vigencia y cómo llevar el control.', 'Escribe cuántas tarjetas vendiste.'],
  ['11-08', 'buen-fin-vende', 'El Buen Fin: la semana fuerte', 'Vender lo más que puedas en el fin de semana del Buen Fin.',
    ['Recuerda la oferta a tu lista de difusión un día antes.', 'Sube estados cada día del Buen Fin.', 'Contesta rápido: ten listas tus respuestas rápidas.'],
    'Mañana empieza el Buen Fin en [negocio]: [oferta]. Te lo aparto desde hoy.', 'Escríbeme 4 estados de WhatsApp para los días del Buen Fin, uno por día.', 'Escribe cuánto vendiste en el Buen Fin.'],
  ['11-15', 'posadas', 'Posadas y reuniones de fin de año', 'Pedidos grandes de empresas, escuelas y familias para sus posadas.',
    ['Arma paquetes para posadas por número de personas.', 'Escríbele a empresas, escuelas y grupos que conoces.', 'Pide anticipo para apartar fecha.'],
    '¿Ya tienes lo de tu posada? Tenemos [paquete] para [número] personas desde $[precio]. Apartamos fecha con anticipo.', 'Ayúdame a armar paquetes de posada para 20, 40 y 80 personas desde mi negocio de [giro].', 'Escribe cuántas posadas apartaron.'],
  ['11-22', 'intercambios', 'Regalos de intercambio', 'Ser la opción fácil para los intercambios de diciembre.',
    ['Arma 3 opciones de regalo por monto: $200, $300 y $500.', 'Ofrece envolverlo y entregarlo.', 'Súbelas a estados y a tu catálogo.'],
    'Para tu intercambio: regalos de $200, $300 y $500, envueltos y listos. Pídelos por aquí.', 'Dame ideas de regalos de intercambio de $200, $300 y $500 desde mi negocio de [giro].', 'Escribe cuántos regalos de intercambio vendiste.'],
  ['11-29', 'diciembre-agenda', 'Agenda de diciembre', 'Llenar diciembre sin saturarte y sin perder clientes por no contestar.',
    ['Abre tus fechas de diciembre y avisa que se llenan rápido.', 'Pide anticipo para apartar.', 'Ten lista tu respuesta para cuando ya no tengas cupo.'],
    'Diciembre ya está abierto. Quedan lugares para [fechas]. Apartas con $[anticipo].', 'Escríbeme un mensaje amable para decir que ya no tengo lugar en diciembre y ofrecer otra fecha.', 'Escribe qué porcentaje de diciembre ya tienes apartado.'],
  // ---------- diciembre ----------
  ['12-06', 'navidad-ventas', 'Navidad: lo más vendido', 'Vender más de lo que ya sabes que la gente quiere en Navidad.',
    ['Mira qué fue lo que más vendiste en diciembre pasado.', 'Ponlo hasta arriba de tu catálogo y en tus estados.', 'Ofrécelo a tu lista con fecha límite.'],
    'Lo más pedido en Navidad: [producto]. Últimos pedidos el [fecha].', 'Estas fueron mis ventas de diciembre pasado: [lista]. ¿Qué debería empujar este año y cómo?', 'Escribe tu producto estrella de Navidad.'],
  ['12-13', 'ultimo-momento', 'Regalos de último momento', 'Vender a quien se acordó tarde, que paga por la prisa.',
    ['Arma una opción lista para llevar o entregar el mismo día.', 'Anúnciala como "de último momento".', 'Ten tus horarios de diciembre en tu perfil y en Google.'],
    '¿Se te pasó el regalo? Tenemos [producto] listo para hoy. Escríbenos.', 'Dame ideas de regalos de último momento desde mi negocio de [giro] que pueda tener listos.', 'Escribe cuántos regalos de último momento vendiste.'],
  ['12-20', 'gracias-del-ano', 'El mensaje de gracias del año', 'Cerrar el año cerca de tus clientes y que te tengan presente en enero.',
    ['Escribe un mensaje de gracias por el año, personal y corto.', 'Mándalo a tu lista y a tus clientes frecuentes.', 'Sube un estado con tu equipo o tu espacio.'],
    'Gracias por este año, [nombre]. Que tu Navidad esté llena de cosas bonitas. Nos vemos en enero en [negocio].', 'Escríbeme un mensaje de gracias de fin de año para mis clientes de [giro], cálido y corto.', 'Escribe a cuántas personas les mandaste tu mensaje.'],
  ['12-27', 'reyes', 'Día de Reyes', 'La última fecha fuerte de la temporada: roscas, juguetes, regalos y reuniones.',
    ['Arma algo para el 6 de enero desde tu giro.', 'Abre pedidos con anticipo.', 'Anúncialo antes de Año Nuevo.'],
    'Para el Día de Reyes: [producto] a $[precio]. Pedidos hasta el [fecha].', 'Dame 3 ideas para el Día de Reyes en un negocio de [giro].', 'Pega tu promoción de Reyes y cómo te fue.'],
  // ---------- enero ----------
  ['01-03', 'tu-ano-en-numeros', 'Tu año en números', 'Ver todo lo que creció tu negocio este año y ponerte la meta del siguiente.',
    ['Abre "Tus números" y mira tu año completo.', 'Anota tu mejor mes, tu peor mes y por qué.', 'Escribe tu meta para el año con un número.'],
    'Mi mejor mes fue [mes] porque [razón]. Mi meta para este año: [meta].', 'Estos son mis números del año: [números]. Ayúdame a ponerme 3 metas realistas para este año.', 'Escribe tu meta del año.'],
  ['01-10', 'cuesta-de-enero', 'La cuesta de enero', 'Vender en el mes más difícil con opciones que cuidan el bolsillo de tus clientes.',
    ['Arma una opción más económica o en pagos.', 'Ofrece algo para quien quiere empezar el año bien (cuidado, organización, salud).', 'Escríbele a tus clientes frecuentes primero.'],
    'Para empezar el año: [opción económica] a $[precio]. O en [número] pagos.', 'Mi negocio de [giro] baja en enero. Dame 3 ideas para vender sin regalar mi trabajo.', 'Escribe tu opción de enero y cómo te fue.'],
  ['01-17', 'precios-nuevo-ano', 'Tus precios del año', 'Subir tus precios cuando hace falta, sin perder clientes.',
    ['Revisa cuánto subieron tus costos este año.', 'Decide qué precios cambian y desde cuándo.', 'Avísale a tus clientes con anticipación y con una razón.'],
    'A partir del [fecha] nuestros precios cambian. Hasta esa fecha respetamos los de siempre. Gracias por seguir con nosotros.', 'Mis costos subieron [porcentaje]. ¿Cuánto debo subir mis precios y cómo se lo digo a mis clientes?', 'Escribe qué precios cambiaste.'],
  ['01-24', 'candelaria', 'Día de la Candelaria', 'Pedidos del 2 de febrero: tamales, atole, reuniones y regalos.',
    ['Si tu giro tiene que ver con comida o reuniones, arma paquetes para el 2 de febrero.', 'Si no, aprovecha para ofrecer algo a quien organiza la reunión.', 'Abre pedidos con anticipo.'],
    'Para el 2 de febrero: [paquete] para [número] personas a $[precio]. Pedidos hasta el [fecha].', 'Dame ideas para aprovechar el Día de la Candelaria desde un negocio de [giro].', 'Escribe tu promoción de la Candelaria.'],
  ['01-31', 'catalogo-al-dia', 'Tu catálogo al día', 'Un catálogo que refleja lo que vendes hoy, con precios correctos.',
    ['Quita lo que ya no vendes.', 'Actualiza precios y fotos.', 'Agrega tus 3 novedades del año.'],
    '[Nombre del producto]\n[Qué incluye]\nPrecio: $[precio]', 'Revisa la descripción de mi catálogo: "[descripción]". Mejórala para que conteste lo que siempre me preguntan.', 'Escribe cuántos productos actualizaste.'],
  // ---------- febrero ----------
  ['02-07', 'catorce-de-febrero', '14 de febrero', 'Ventas de San Valentín para parejas y amigos.',
    ['Arma 2 o 3 opciones de regalo o experiencia para el 14.', 'Abre pedidos con anticipo y fecha límite.', 'Sube estados cada día de la semana.'],
    'Para el 14: [opción] a $[precio]. Últimos pedidos el [fecha].', 'Dame 3 ideas para el 14 de febrero desde un negocio de [giro], para parejas y para amigos.', 'Escribe cuántos pedidos del 14 tuviste.'],
  ['02-14', 'clientes-nuevos-recomendados', 'Pide recomendaciones', 'Que tus clientes contentos te traigan a alguien más.',
    ['Escoge a 10 clientes contentos.', 'Pídeles que te recomienden con alguien que necesite lo que vendes.', 'Agradece a quien te recomiende con un detalle.'],
    '¿Conoces a alguien que necesite [lo que vendes]? Si te recomienda, a los dos les doy [detalle].', 'Escríbeme una forma amable de pedir recomendaciones a mis clientes sin que se sienta incómodo.', 'Escribe cuántos clientes nuevos llegaron recomendados.'],
  ['02-21', 'encuesta', 'Pregúntale a tus clientes', 'Saber qué quieren tus clientes antes de gastar en algo nuevo.',
    ['Escribe 3 preguntas cortas (qué les gusta, qué cambiarían, qué más te comprarían).', 'Mándalas a 15 clientes.', 'Anota las respuestas que se repiten.'],
    '¿Me ayudas con 3 preguntas rápidas? 1. ¿Qué es lo que más te gusta de [negocio]? 2. ¿Qué mejorarías? 3. ¿Qué más te gustaría que vendiera?', 'Estas son las respuestas de mis clientes: [respuestas]. ¿Qué patrones ves y qué debería hacer?', 'Escribe lo que más se repitió.'],
  ['02-28', 'contenido-del-mes', 'Tu contenido de un mes en una tarde', 'Tener listos tus estados y publicaciones de todo el mes.',
    ['Escribe 12 ideas de publicaciones con la IA.', 'Toma las fotos o videos de todas en una tarde.', 'Programa o anota qué día sale cada una.'],
    'Semana 1: [ideas] · Semana 2: [ideas] · Semana 3: [ideas] · Semana 4: [ideas]', 'Dame 12 ideas de publicaciones para un mes de mi negocio de [giro]: 4 de producto, 4 de clientes contentos y 4 ofertas.', 'Escribe cuántas publicaciones dejaste listas.'],
  // ---------- marzo ----------
  ['03-06', 'dia-de-la-mujer', 'Mujeres que emprenden', 'Contar tu historia y la de tu negocio para que tus clientes te conozcan.',
    ['Escribe en 5 líneas cómo empezó tu negocio.', 'Súbelo con una foto tuya o de tu espacio.', 'Recomienda a otro negocio de una mujer que admires.'],
    'Así empezó [negocio]: [historia corta]. Gracias por hacerlo crecer.', 'Ayúdame a contar la historia de mi negocio en 5 líneas, con [datos], sin exagerar.', 'Pega tu historia.'],
  ['03-13', 'servicio-al-cliente', 'Respuestas en menos de 5 minutos', 'Contestar rápido, que es lo que más hace que te compren a ti.',
    ['Mide cuánto tardas en contestar hoy.', 'Usa tus respuestas rápidas y tu mensaje de bienvenida.', 'Fija dos horarios al día para revisar mensajes si no puedes estar todo el tiempo.'],
    'Gracias por escribir. Te contesto en un momento. Mientras, aquí está nuestro catálogo: [liga].', 'Revisa mis respuestas rápidas: [respuestas]. ¿Cuáles me faltan para contestar más rápido?', 'Escribe cuánto tardabas antes y cuánto ahora.'],
  ['03-20', 'vacaciones-primavera', 'Vacaciones de primavera', 'Vender en las vacaciones de Semana Santa y primavera.',
    ['Revisa si tus clientes se van o se quedan en vacaciones.', 'Arma una oferta para quien se queda o para el viaje.', 'Avisa tus horarios de vacaciones.'],
    'En vacaciones: [oferta]. Nuestro horario: [horario].', 'Dame ideas para vender en Semana Santa desde un negocio de [giro].', 'Escribe tu oferta de primavera.'],
  ['03-27', 'tu-ano-en-el-club', 'Tu año en el club', 'Ver todo lo que cambió tu negocio desde que entraste y escoger tus misiones del próximo ciclo.',
    ['Abre "Tus números" y compara tu primer mes con el último.', 'Escoge las 3 misiones que más te funcionaron.', 'Compártelo en el grupo del club.'],
    'Desde que entré al club: [cambio en números]. Lo que más me funcionó: [misiones].', 'Estos son mis números de este año en el club: [números]. Ayúdame a escribir en 5 líneas qué cambió en mi negocio.', 'Escribe qué cambió en tu negocio este año.'],
];

export const TEMPORADA = T.map(([md, id, titulo, ganas, pasos, plantilla, ia, prueba]) => ({ md, id, titulo, ganas, pasos, plantilla, ia, prueba }));

// Ids aprobados por Brandon (vacío hasta que revise el calendario). Solo estas se abren.
// Decisión de Brandon (17-dic-2026): se aprueba el calendario completo, pero se pule y se abre UN MES A LA VEZ, aplicando
// lo aprendido del mes anterior. Antes de que empiece cada mes: revisar sus misiones, ajustarlas y agregar aquí sus ids.
export const APROBADAS = new Set([
  // abril de 2027
  'tu-trimestre', 'fotos-de-producto', 'dia-del-nino', 'diez-de-mayo-prepara',
]);

// Lunes en o antes de la fecha (año, mes, día), a las 00:00 de la Ciudad de México (UTC−6)
function lunesEnOAntes(anio, mes, dia) {
  const d = new Date(Date.UTC(anio, mes - 1, dia));
  d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7));
  return d.getTime() + 6 * 3600e3;
}
// Cuándo abre la misión m en el ciclo que empieza en abril de `ciclo`: el ciclo arranca el lunes en o antes del 5 de abril y
// cada misión abre 7 días después de la anterior (así nunca caen dos el mismo lunes). Se recorre a lo más 6 días contra su
// fecha ancla; si el ciclo siguiente empieza 53 semanas después, esa última semana no trae misión nueva.
export function abreTemporada(m, ciclo) {
  return lunesEnOAntes(ciclo, 4, 5) + TEMPORADA.indexOf(m.id ? temporadaPorId(m.id) : m) * 7 * 864e5;
}
// Ciclo (año de abril) al que pertenece un momento
export function cicloDe(ahora = Date.now()) {
  const y = new Date(ahora - 6 * 3600e3).getUTCFullYear();
  return ahora >= abreTemporada(TEMPORADA[0], y) ? y : y - 1;
}
export const claveTemporada = (m, ciclo) => `${m.id}@${ciclo}`;
export const temporadaPorId = id => TEMPORADA.find(m => m.id === id) || null;

// Misiones de temporada abiertas ahora (las del ciclo actual que ya abrieron y están aprobadas), de la más nueva a la más vieja
export function temporadaAbiertas(ahora = Date.now(), aprobadas = APROBADAS) {
  if (ahora < TEMPORADA_INICIO) return [];
  const c = cicloDe(ahora);
  return TEMPORADA.map(m => ({ ...m, ciclo: c, abre: abreTemporada(m, c), clave: claveTemporada(m, c) }))
    .filter(m => m.abre <= ahora && aprobadas.has(m.id)).sort((a, b) => b.abre - a.abre);
}
// La siguiente que abre (aprobada o no: para avisar la fecha)
export function siguienteTemporada(ahora = Date.now()) {
  const base = Math.max(ahora, TEMPORADA_INICIO - 1), c = cicloDe(base);
  const todas = [c, c + 1].flatMap(y => TEMPORADA.map(m => ({ ...m, ciclo: y, abre: abreTemporada(m, y) })));
  return todas.filter(m => m.abre > ahora && m.abre >= TEMPORADA_INICIO).sort((a, b) => a.abre - b.abre)[0] || null;
}
// A tiempo: hecha antes de que abra la siguiente semana
export const temporadaATiempo = (m, ahora = Date.now()) => ahora < m.abre + 7 * 864e5;
