// Club Negocio Lleno: la ruta. 4 etapas y 12 misiones, una por semana. Cada misión abre un lunes (ABRE + 7 días × (n − 1));
// quien entra después encuentra abiertas todas las que ya pasaron y avanza a su ritmo. La misión 1 siempre está abierta.
// Cada misión: qué ganas, pasos, una plantilla para copiar (los [corchetes] los cambia el miembro), una instrucción para la IA
// y qué entregar como prueba para marcarla como hecha.

// Lunes 28 de diciembre de 2026, 00:00 en la Ciudad de México (UTC−6). La misión 1 está abierta desde ya (siempre);
// con este arranque la misión 2 abre el lunes 4 de enero de 2027 y de ahí una cada lunes.
export const ABRE = Date.parse('2026-12-28T06:00:00Z');
const SEMANA = 7 * 864e5;

export const ETAPAS = [
  { id: 'ordena', nombre: 'Ordena', frase: 'Tu WhatsApp listo para vender' },
  { id: 'atrae', nombre: 'Atrae', frase: 'Que te encuentren y te escriban' },
  { id: 'vende', nombre: 'Vende', frase: 'Que te digan que sí' },
  { id: 'regresen', nombre: 'Que regresen', frase: 'Que vuelvan y te recomienden' },
];

export const MISIONES = [
  { id: 'whatsapp-business', etapa: 'ordena', titulo: 'Tu WhatsApp Business en una tarde',
    ganas: 'Un perfil que se ve de negocio serio y responde lo básico por ti: horario, dirección y qué vendes.',
    pasos: [
      'Descarga WhatsApp Business (es gratis) y pásale tu número de siempre. Tus chats se quedan.',
      'Pon tu logo o una foto clara de tu negocio como foto de perfil.',
      'Llena horario, dirección o zona de entrega, correo y la descripción de una línea.',
      'Activa el mensaje de bienvenida y el de ausencia (Herramientas para la empresa).',
    ],
    plantilla: 'Hola, gracias por escribir a [nombre de tu negocio]. Soy [tu nombre]. En un momento te contesto. Mientras, aquí está nuestro catálogo: [liga del catálogo]',
    ia: 'Tengo un negocio de [giro] en [ciudad]. Vendo [lo que vendes] y mis clientes son [quiénes]. Escríbeme 3 opciones de descripción para mi perfil de WhatsApp Business de máximo 130 caracteres, en tono cercano y sin palabras rebuscadas.',
    prueba: 'Escribe tu descripción de perfil y tu mensaje de bienvenida tal como quedaron.' },
  { id: 'catalogo', etapa: 'ordena', titulo: 'Un catálogo que vende solo',
    ganas: 'Cuando te pregunten "¿qué tienes?", mandas el catálogo con un toque y el cliente escoge solo.',
    pasos: [
      'Toma fotos de día, junto a una ventana, con fondo limpio. Una por producto.',
      'Sube primero tus 5 productos o servicios que más vendes.',
      'Ponle a cada uno un nombre que diga qué es ("Ramo de 12 rosas rojas") y su precio. Si cambia, pon "desde".',
      'En la descripción contesta lo que siempre te preguntan: tamaño, cuánto tarda, si hay entrega.',
    ],
    plantilla: '[Nombre claro del producto]\n[Qué incluye en una línea]\nTiempo: [cuánto tarda o con cuánta anticipación]\nEntrega: [a domicilio / en el local / zona]',
    ia: 'Vendo [producto] a [precio]. Mis clientes siempre preguntan [preguntas]. Escríbeme una descripción de máximo 3 renglones para mi catálogo de WhatsApp que conteste esas preguntas, sin exagerar.',
    prueba: 'Escribe cuántos productos subiste y pega la descripción del que más vendes.' },
  { id: 'respuestas-rapidas', etapa: 'ordena', titulo: 'Respuestas rápidas para lo que siempre te preguntan',
    ganas: 'Contestas en segundos y siempre igual de bien, aunque estés atendiendo.',
    pasos: [
      'Anota las 5 preguntas que más te hacen (precio, horario, ubicación, formas de pago, entregas).',
      'Escribe la respuesta de cada una con esta forma: lo que incluye, el dato y una pregunta para seguir la plática.',
      'Guárdalas en Herramientas para la empresa, Respuestas rápidas, con un atajo corto (/precio, /pago).',
      'Pruébalas mandándote mensajes desde otro celular.',
    ],
    plantilla: '/precio\nEl [producto] incluye [lo que incluye]. Queda en $[precio]. ¿Para qué fecha lo necesitas?\n\n/pago\nPuedes pagar con transferencia, tarjeta o en efectivo al recoger. ¿Cuál te acomoda?',
    ia: 'Estas son las 5 preguntas que más me hacen en mi negocio de [giro]: [preguntas]. Escribe una respuesta corta para cada una que diga el dato y termine con una pregunta para seguir la plática. Tono cercano, máximo 3 renglones cada una.',
    prueba: 'Pega tus respuestas rápidas con su atajo.' },

  { id: 'google-maps', etapa: 'atrae', titulo: 'Sal en Google Maps',
    ganas: 'Que te encuentren quienes buscan lo que vendes cerca de ellos.',
    pasos: [
      'Entra a business.google.com y busca tu negocio. Si no existe, créalo; si ya existe, reclámalo.',
      'Elige la categoría exacta ("Salón de uñas", "Pastelería"), no una general.',
      'Pon tu horario real, tu WhatsApp como forma de contacto y tu zona de entrega si no tienes local.',
      'Sube al menos 10 fotos: fachada, por dentro, tus trabajos y tú atendiendo.',
    ],
    plantilla: '[Nombre del negocio]: [qué vendes] en [colonia o ciudad]. [Lo que te hace distinto en una frase]. Pedidos por WhatsApp al [número].',
    ia: 'Escribe la descripción de mi perfil de Google para un negocio de [giro] en [ciudad] que se distingue por [lo que te hace distinto]. Máximo 600 caracteres, que mencione de forma natural lo que la gente busca, sin repetir palabras.',
    prueba: 'Pega la liga de tu perfil de Google (Compartir perfil).' },
  { id: 'resenas', etapa: 'atrae', titulo: 'Reseñas sin pena',
    ganas: 'Reseñas recientes que convencen a quien te está comparando con otro negocio.',
    pasos: [
      'En tu perfil de Google toca "Pedir reseñas" y copia tu liga.',
      'Guárdala como respuesta rápida (/resena).',
      'Pídela en el momento bonito: cuando el cliente te dice "me encantó" o te manda la foto.',
      'Contesta cada reseña con tu nombre, sea buena o mala.',
    ],
    plantilla: '¡Qué gusto que te haya gustado! ¿Me ayudas con una reseña? A un negocio pequeño como el mío le ayuda muchísimo a que más gente lo encuentre: [liga de reseñas]',
    ia: 'Me dejaron esta reseña: "[reseña]". Escríbeme una respuesta corta, agradecida y personal, firmada por [tu nombre], sin sonar a plantilla.',
    prueba: 'Escribe a cuántos clientes les pediste reseña esta semana y cuántas llegaron.' },
  { id: 'estados', etapa: 'atrae', titulo: 'Tus estados de WhatsApp como vitrina',
    ganas: 'Que quienes ya te tienen guardado te vean todos los días y se les antoje.',
    pasos: [
      'En la mañana sube algo que estás haciendo: el proceso, el antes y después.',
      'A mediodía, un cliente contento (con su permiso) o un mensaje bonito que te mandaron.',
      'En la tarde, una sola oferta clara con hora límite.',
      'Hazlo 6 días seguidos y anota cuántos te escribieron por un estado.',
    ],
    plantilla: 'Hoy hasta las [hora]: [oferta concreta]. Contesta este estado con [palabra] y te lo aparto.',
    ia: 'Dame 6 ideas de estados de WhatsApp para un negocio de [giro], una por día de lunes a sábado: dos de proceso, dos de clientes contentos y dos ofertas con hora límite.',
    prueba: 'Escribe cuántos días subiste estados y cuántas personas te escribieron por uno.' },

  { id: 'primer-mensaje', etapa: 'vende', titulo: 'El primer mensaje que sí vende',
    ganas: 'Que "hola, información" se convierta en una cita o un pedido con fecha.',
    pasos: [
      'Saluda con tu nombre y haz una pregunta sobre lo que necesita.',
      'Recomienda una sola opción según lo que te contestó, con una foto de un trabajo tuyo.',
      'Propón el siguiente paso con dos fechas u horarios para elegir.',
      'Úsalo con todos los mensajes nuevos de la semana.',
    ],
    plantilla: 'Hola, soy [tu nombre], de [negocio]. ¿Lo buscas para [ocasión A] o para [ocasión B]?\n\n(Cuando conteste)\nPara eso te recomiendo [opción]: [por qué en una línea]. Así quedó uno que hice: [foto]\n\nTengo [día y hora 1] o [día y hora 2], ¿cuál te queda?',
    ia: 'Un cliente me escribió "hola, información" sobre [producto]. Escribe una conversación de 3 mensajes para mi negocio de [giro]: saludo con pregunta, recomendación de una opción y cierre con dos horarios. Cercano y corto.',
    prueba: 'Escribe cuántos mensajes nuevos contestaste así y cuántos terminaron en venta o cita.' },
  { id: 'precio', etapa: 'vende', titulo: 'Contestar "¿precio?" sin perder al cliente',
    ganas: 'Que el precio llegue con su valor y el cliente siga en la plática.',
    pasos: [
      'Primero di lo que incluye, en una línea.',
      'Luego el precio, sin disculparte.',
      'Cierra con una pregunta fácil (fecha, tamaño, color).',
      'Actualiza tu respuesta rápida /precio con esta forma.',
    ],
    plantilla: 'El [producto] lleva [lo que incluye] y [un detalle que lo hace especial]. Queda en $[precio]. ¿Para cuándo lo necesitas?',
    ia: 'Me preguntan el precio de [producto] que cuesta $[precio] e incluye [lo que incluye]. Escríbeme 3 formas de contestar en máximo 3 renglones que digan primero el valor, luego el precio y terminen con una pregunta.',
    prueba: 'Pega tu nueva respuesta al "¿precio?".' },
  { id: 'promocion', etapa: 'vende', titulo: 'Una promoción que sí funciona',
    ganas: 'Ventas en días flojos con una promoción que la gente entiende y aprovecha.',
    pasos: [
      'Dale una razón: una fecha, una ocasión o un día flojo ("martes de...").',
      'Ponle un límite claro: fecha u hora, o una cantidad ("las primeras 15").',
      'Haz que el paso sea fácil: contestar con una palabra.',
      'Anúnciala en estados y mándala a tus clientes de los últimos 3 meses.',
    ],
    plantilla: '[Razón]: [lo que ofreces]. Solo [límite]. Contesta este mensaje con la palabra [PALABRA] y te lo aparto.',
    ia: 'Ayúdame a armar una promoción para un día flojo de mi negocio de [giro]. Mi producto más vendido es [producto] a $[precio] y no quiero bajar más de [porcentaje] %. Dame 3 opciones con razón, límite y un paso fácil.',
    prueba: 'Pega tu promoción y escribe cuántas personas la pidieron.' },

  { id: 'que-regresen', etapa: 'regresen', titulo: 'El mensaje para que regresen',
    ganas: 'Clientes que vuelven sin que tengas que gastar en conseguir nuevos.',
    pasos: [
      'Haz una lista con tus clientes del último mes y la fecha de su compra.',
      'Decide cada cuánto le toca regresar a cada tipo de cliente (uñas: 3 semanas; pastel: un año).',
      'Mándales un mensaje personal unos días antes de que les toque.',
      'Anota quién contestó y quién regresó.',
    ],
    plantilla: 'Hola, [nombre]. Ya van [tiempo] desde tu [servicio o producto]. ¿Te aparto lugar el [día] a las [hora]?',
    ia: 'Tengo un negocio de [giro]. Mis clientes suelen volver cada [tiempo]. Escríbeme un mensaje corto y personal para recordarles que les toca, sin promoción y sin sonar insistente.',
    prueba: 'Escribe a cuántos clientes les escribiste y cuántos regresaron o apartaron.' },
  { id: 'recomienden', etapa: 'regresen', titulo: 'Que te recomienden',
    ganas: 'Clientes nuevos que llegan ya convencidos porque alguien de confianza te recomendó.',
    pasos: [
      'Elige una razón para traer a alguien: algo para las dos personas.',
      'Díselo en persona al terminar y mándalo por WhatsApp para que lo reenvíe.',
      'Pregunta a cada cliente nuevo cómo te conoció y anótalo.',
      'Agradécele a quien te recomendó con un mensaje y un detalle.',
    ],
    plantilla: 'Si vienes con alguien, a las dos les doy [detalle]. Reenvíale este mensaje y que me escriba con la palabra [PALABRA].',
    ia: 'Dame 3 ideas de incentivo para que mis clientes de [giro] me recomienden, que no me cuesten más de $[monto] y que beneficien a las dos personas.',
    prueba: 'Escribe cuántos clientes nuevos llegaron recomendados esta semana.' },
  { id: 'tu-sistema', etapa: 'regresen', titulo: 'Tu sistema de cada semana',
    ganas: 'Que todo lo que hiciste se quede como hábito y no dependa de que te acuerdes.',
    pasos: [
      'Elige un día y una hora fija a la semana para tu negocio, no en tu negocio.',
      'Ese día revisa: reseñas nuevas, clientes a los que les toca regresar y la promoción de la semana.',
      'Programa tus estados de la semana y actualiza tu catálogo.',
      'Anota tus números: mensajes nuevos, ventas, clientes que regresaron.',
    ],
    plantilla: 'Mi hora de negocio: [día] a las [hora]\n1. Reseñas: contestar y pedir 3\n2. Clientes a los que les toca: [nombres]\n3. Promoción de la semana: [cuál]\n4. Mis números: mensajes [ ], ventas [ ], regresaron [ ]',
    ia: 'Con estos números de mi semana: [números], dime en qué me conviene enfocarme la siguiente semana y por qué, en 5 renglones.',
    prueba: 'Pega tu hora de negocio y tus números de esta semana.' },
];

export const misionPorId = id => MISIONES.find(m => m.id === id) || null;
export const indiceDe = id => MISIONES.findIndex(m => m.id === id);
// Cada quien lleva su ruta: empieza el lunes de la semana en que entró al club (nunca antes del 28 de diciembre de 2026, así
// quien entró en la preventa arranca ese día). `inicio` sale de inicioRuta(fecha en que entró).
export function inicioRuta(entro) {
  const mx = new Date(entro - 6 * 3600e3);
  const lunes = Date.UTC(mx.getUTCFullYear(), mx.getUTCMonth(), mx.getUTCDate() - (mx.getUTCDay() + 6) % 7) + 6 * 3600e3;
  return Math.max(lunes, ABRE);
}
// Cuándo abre la misión i (0 = la primera, siempre abierta) en la ruta de quien empezó en `inicio`
export const abreEn = (i, inicio = ABRE) => inicio + i * SEMANA;
export const abierta = (i, ahora = Date.now(), inicio = ABRE) => i === 0 || ahora >= abreEn(i, inicio);

// Puntos: 100 por misión; +50 si la hace en su semana (antes de que abra la siguiente)
export const PUNTOS_MISION = 100, PUNTOS_A_TIEMPO = 50;
export const aTiempo = (i, ahora = Date.now(), inicio = ABRE) => ahora < abreEn(i + 1, inicio);

export const NIVELES = [
  { min: 0, nombre: 'Arrancando' },
  { min: 300, nombre: 'Ordenado' },
  { min: 700, nombre: 'Te encuentran' },
  { min: 1100, nombre: 'Vendes más' },
  { min: 1500, nombre: 'Negocio Lleno' },
  { min: 2500, nombre: 'Referente' },
  { min: 4000, nombre: 'Leyenda del barrio' },
];
// Sin tope: después del último nivel, uno nuevo cada PASO_EXTRA puntos (Leyenda del barrio 2, 3…)
export const PASO_EXTRA = 2000;
export function nivelDe(puntos) {
  const ult = NIVELES[NIVELES.length - 1];
  if (puntos >= ult.min) {
    const k = Math.floor((puntos - ult.min) / PASO_EXTRA), min = ult.min + k * PASO_EXTRA;
    const sig = { min: min + PASO_EXTRA, nombre: `${ult.nombre} ${k + 2}` };
    return { i: NIVELES.length - 1 + k, nombre: k ? `${ult.nombre} ${k + 1}` : ult.nombre, min, siguiente: sig, faltan: sig.min - puntos };
  }
  let i = 0;
  NIVELES.forEach((n, k) => { if (puntos >= n.min) i = k; });
  const sig = NIVELES[i + 1];
  return { i, nombre: NIVELES[i].nombre, min: NIVELES[i].min, siguiente: sig, faltan: sig.min - puntos };
}
