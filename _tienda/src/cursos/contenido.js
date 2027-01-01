// Vorka Learn · Cursos: lectura de apoyo, ejercicio y examen de cada unidad. Aquí solo hay texto y datos; las pantallas están
// en materiales.js. Borrador de Vorka sobre el temario y la sesión 1 de Ana Laura Hernández; ella da el visto bueno.
//
// CONTENIDO[curso][n] = {
//   lectura:   { minutos, intro, secciones: [{ t, p: [párrafos], l: [puntos] }], cierre }
//   ejercicio: { intro, minutos, campos: [{ id, t, ayuda, largo }] }
//   examen:    { preguntas: [{ q, o: [4 opciones], r: índice de la correcta, x: explicación }] }   (sin examen en la bienvenida)
// }
// Las respuestas (r y x) nunca se mandan a la página antes de calificar: el examen se califica en el servidor (materiales.js).
export const PASA = 8;          // aciertos de 10 para aprobar

// ---------- Bienvenida ----------
const bienvenida = h => ({
  lectura: {
    minutos: 5,
    intro: 'Esta lectura acompaña la sesión 1. Repasa lo más importante y te explica cómo avanzar en el curso.',
    secciones: [
      { t: 'Tu imagen habla antes que tú', p: [
        'Muchas personas te ven antes de escucharte. En unos segundos se hacen una idea de quién eres, y esa primera impresión cuesta trabajo cambiarla.',
        'Cuidar tu imagen no es aparentar. Es lograr que lo que se ve coincida con lo que eres, en el trabajo, en tu casa y con la gente que quieres.',
      ] },
      { t: 'La imagen no es moda', p: ['No depende de marcas, de precios ni de tener mucha ropa. Una imagen funciona cuando es clara y tiene un objetivo.'], l: [
        h ? 'Traer corbata no es bueno ni malo. Manda un mensaje, y conviene saber cuál.' : 'Traer minifalda no es bueno ni malo. Manda un mensaje, y conviene saber cuál.',
        'Una misma camisa blanca no le queda igual a todas las personas.',
        'Casi siempre puedes empezar con lo que ya tienes en el clóset.',
      ] },
      { t: 'Estilo y personalidad', p: ['Tu estilo es la manera en que te presentas. Tu personalidad es lo que sostiene esa presentación cuando hablas y actúas. Si no coinciden, la gente lo nota y deja de creer el mensaje.'] },
      { t: 'Las herramientas que vas a conocer', l: [
        'Colorimetría, para encontrar los colores que le dan armonía a tu piel, cabello y ojos.',
        h ? 'Visajismo, para decidir corte, barba, bigote y lentes según tu rostro.' : 'Visajismo, para decidir corte, ceja y lentes según tu rostro.',
        'Morfología, para conocer las medidas de tu cuerpo y elegir las prendas que te convienen.',
      ] },
      { t: 'Cómo funciona el curso', p: ['Cada unidad tiene cuatro partes y puedes hacerlas a tu ritmo.'], l: [
        'El video con Ana Laura.',
        'La lectura de apoyo, para repasar.',
        'El ejercicio práctico, que se guarda en tu cuenta.',
        'El examen de la unidad, con 10 preguntas. Apruebas con 8 aciertos y puedes repetirlo.',
      ] },
      { t: 'Constancia, diploma y certificación', p: [
        'La constancia es por terminar todas las unidades de tu nivel y aprobar sus exámenes. El diploma de Oleynick Center se entrega cuando se aprueba tu proyecto final, y está incluido desde el nivel Profesional.',
        'La certificación SDES 479 es distinta. La otorga una entidad externa después de evaluarte y su costo se paga aparte. El nivel Certificación te prepara para presentarla.',
      ] },
    ],
    cierre: 'Antes de seguir, haz el ejercicio. Te va a servir como punto de partida para comparar al final del curso.',
  },
  ejercicio: {
    minutos: 15,
    intro: 'Haz una foto de cómo está tu imagen hoy. No hay respuestas correctas, solo sé honest' + (h ? 'o' : 'a') + ' contigo.',
    campos: [
      { id: 'tres', t: 'Tres palabras que describen cómo quieres que te perciban', ayuda: 'Por ejemplo, profesional, cercan' + (h ? 'o' : 'a') + ' y segur' + (h ? 'o' : 'a') + '.' },
      { id: 'otros', t: 'Pregunta a dos personas qué imagen das cuando alguien te conoce. ¿Qué te dijeron?', ayuda: 'Pide la verdad y anota sus palabras, no tu interpretación.', largo: true },
      { id: 'brecha', t: '¿En qué coinciden y en qué no con tus tres palabras?', largo: true },
      { id: 'prendas', t: 'Elige tres prendas que usas mucho. ¿Qué mensaje manda cada una?', largo: true },
      { id: 'objetivo', t: '¿Para qué quieres trabajar tu imagen en los próximos tres meses?', ayuda: 'Un objetivo concreto, como una entrevista, un ascenso o sentirte mejor.', largo: true },
    ],
  },
});

// ---------- Unidad 1 ----------
// h = curso de hombres. Cambian los ejemplos y a quién se asesora; el método de la entrevista es el mismo.
const unidad1 = h => {
  const cl = h ? 'el cliente' : 'la clienta', Cl = h ? 'El cliente' : 'La clienta', un = h ? 'un cliente' : 'una clienta', al = h ? 'al cliente' : 'a la clienta', del = h ? 'del cliente' : 'de la clienta';
  const as = h ? 'asesor' : 'asesora', unAs = h ? 'un asesor' : 'una asesora', o = h ? 'o' : 'a';
  return {
    lectura: {
      minutos: 9,
      intro: `En esta unidad aprendes a definir qué quieres comunicar con tu imagen y a entrevistar a ${un} antes de recomendarle cualquier cosa.`,
      secciones: [
        { t: 'Identidad, mensaje y propósito', p: ['Toda imagen responde a tres preguntas. Si falta una, lo que te pones se vuelve adivinanza.'], l: [
          'Identidad. ¿Quién soy? Tus valores, tu historia, tu manera de ser y tu etapa de vida.',
          'Mensaje. ¿Qué quiero que se entienda al verme? Elige dos o tres ideas, no diez.',
          'Propósito. ¿Para qué lo quiero comunicar y ante quién? Una entrevista, un equipo, tu familia o un público nuevo.',
        ] },
        { t: 'Un ejemplo', p: [h
          ? 'Luis acaba de pasar de técnico a supervisor. Es ordenado y cercano con su equipo, pero sigue vistiendo igual que antes y en las juntas lo confunden con el auxiliar. Su identidad no cambió. Lo que falta es que su mensaje diga que ahora él coordina. Empezar con camisas de su talla, calzado limpio y un corte cuidado puede bastar. Un traje que nadie usa en su planta mandaría el mensaje equivocado.'
          : 'Laura acaba de pasar de auxiliar a coordinadora. Es ordenada y cercana con su equipo, pero sigue vistiendo igual que antes y en las juntas le piden el café. Su identidad no cambió. Lo que falta es que su mensaje diga que ahora ella coordina. Empezar con prendas de su talla, un saco ligero y un peinado cuidado puede bastar. Un traje rígido que nadie usa en su oficina mandaría el mensaje equivocado.'] },
        { t: `Qué hace ${unAs} de imagen`, p: [`${h ? 'Un asesor' : 'Una asesora'} ayuda a que otra persona comunique mejor quién es. Escucha, diagnostica, propone y acompaña. No disfraza a nadie ni impone sus gustos.`], l: [
          'Sí le toca entrevistar, observar, tomar medidas, analizar color y estilo, y armar un plan.',
          'No le toca dar diagnósticos médicos, indicar dietas ni tratar temas emocionales. En esos casos sugiere acudir con un profesional de la salud.',
          'No promete resultados que no dependen de la imagen, como conseguir un empleo o una pareja.',
        ] },
        { t: 'La entrevista de asesoría', p: [`La entrevista va antes de abrir el clóset. Aparta entre 45 y 60 minutos, en un lugar tranquilo y sin interrupciones. Puedes seguir este orden.`], l: [
          'Abre con confianza. Explica qué van a hacer, cuánto dura y que puede no contestar lo que no quiera.',
          'Pregunta por su vida diaria. A qué se dedica, con quién convive y cómo es una semana normal.',
          'Pregunta por su objetivo. Qué quiere que cambie y cómo sabrá que funcionó.',
          'Pregunta por su relación con su imagen. Qué le gusta de sí, qué evita y qué prendas repite.',
          'Pregunta por sus límites. Presupuesto, tiempo para arreglarse, reglas de su trabajo, creencias y comodidad.',
          'Cierra con un resumen. Repite con tus palabras lo que entendiste y pide que te corrija.',
        ] },
        { t: 'Preguntas que abren la conversación', p: ['Las preguntas abiertas dan información. Las que se contestan con sí o no la cierran.'], l: [
          'En lugar de "¿te gusta tu ropa?", pregunta "¿qué te pones cuando quieres sentirte segur' + o + '?".',
          'En lugar de "¿quieres verte más formal?", pregunta "¿cómo te gustaría que te describieran en tu trabajo?".',
          'En lugar de "¿por qué usas eso?", que suena a regaño, pregunta "¿qué te gusta de esa prenda?".',
        ] },
        { t: `Cómo leer ${al}`, p: [`Además de escuchar, observa. ${Cl} te da información con su postura, su ropa, su tono y lo que evita decir.`], l: [
          'Observa sin concluir. Brazos cruzados puede ser incomodidad, o puede ser frío.',
          'Busca señales que se repiten, no una sola.',
          'Compara lo que dice con lo que usa. Si dice que quiere verse cercan' + o + ' y todo su clóset es rígido, ahí hay un tema para platicar.',
          'Confirma con una pregunta. "Noté que te acomodas mucho ' + (h ? 'el cuello de la camisa' : 'la blusa') + ', ¿te incomoda?".',
        ] },
        { t: 'Confidencialidad y ética', p: [`${Cl} te va a contar cosas personales y te va a dejar ver su cuerpo, su clóset y sus inseguridades. Cuidar eso es parte del trabajo.`], l: [
          'Lo que te cuenta se queda contigo. No lo comentes ni como anécdota sin nombre si alguien podría reconocerle.',
          'Pide permiso por escrito antes de tomar fotos, y aparte para publicarlas. Puede retirarlo cuando quiera.',
          'Pide solo los datos que necesitas, guárdalos en un lugar seguro y explica para qué los usas.',
          'Pide permiso antes de tocar para tomar medidas.',
          'Habla de las prendas y de las proporciones, nunca de defectos del cuerpo.',
          'Si ganas comisión por recomendar una tienda, dilo.',
        ] },
      ],
      cierre: `Con una buena entrevista ya sabes para quién trabajas y para qué. Practícala en el ejercicio antes de presentar el examen.`,
    },
    ejercicio: {
      minutos: 60,
      intro: `Haz tu primera entrevista de asesoría con una persona de confianza. Pídele permiso para tomar notas y no escribas aquí su nombre completo ni datos que no quiera compartir.`,
      campos: [
        { id: 'mio', t: 'Primero contigo. Escribe tu identidad, tu mensaje y tu propósito', ayuda: 'Una o dos frases para cada uno.', largo: true },
        { id: 'persona', t: '¿A quién entrevistaste y a qué se dedica?', ayuda: 'Basta con su nombre de pila o una inicial.' },
        { id: 'objetivo', t: '¿Qué quiere lograr con su imagen? Escríbelo con sus palabras', largo: true },
        { id: 'limites', t: '¿Qué límites tiene de presupuesto, tiempo, trabajo o comodidad?', largo: true },
        { id: 'senales', t: 'Anota dos señales que observaste y la pregunta con la que las confirmaste', ayuda: 'Describe lo que viste, no lo que supusiste.', largo: true },
        { id: 'resumen', t: 'Escribe el resumen que le leíste al final y qué te corrigió', largo: true },
      ],
    },
    examen: { preguntas: [
      { q: '¿Cuáles son las tres preguntas que responde una imagen bien trabajada?', o: ['Qué está de moda, cuánto cuesta y dónde se compra', 'Quién soy, qué quiero que se entienda y para qué', 'Qué talla soy, qué color me gusta y qué marca uso', 'Qué usan los demás, qué me falta y qué me sobra'], r: 1, x: 'Son identidad, mensaje y propósito.' },
      { q: h ? 'Luis ya es supervisor, pero en las juntas lo confunden con el auxiliar. ¿Qué conviene ajustar primero?' : 'Laura ya es coordinadora, pero en las juntas la confunden con la auxiliar. ¿Qué conviene ajustar primero?', o: ['Su identidad, para que sea otra persona en el trabajo', 'Su presupuesto, para comprar ropa de marca', 'El mensaje de su imagen, para que corresponda a su nuevo puesto', 'Nada, porque la imagen no influye en el trabajo'], r: 2, x: 'Su identidad sigue siendo la misma. Lo que no corresponde es el mensaje que da.' },
      { q: `¿Cuál de estas tareas sí le toca ${h ? 'al asesor' : 'a la asesora'} de imagen?`, o: ['Indicar una dieta para bajar de peso', 'Diagnosticar un problema de la piel', 'Prometer que conseguirá el empleo', 'Entrevistar, observar y proponer un plan de imagen'], r: 3, x: 'Lo médico y lo emocional le corresponde a un profesional de la salud, y no se prometen resultados que dependen de otros.' },
      { q: '¿En qué momento va la entrevista de asesoría?', o: ['Antes de revisar el clóset o recomendar algo', 'Después de ir de compras', 'Solo si sobra tiempo al final', `Cuando ${cl} no quedó conforme`], r: 0, x: 'Sin entrevista no sabes para quién ni para qué estás recomendando.' },
      { q: '¿Cuál de estas preguntas da más información?', o: ['¿Te gusta tu ropa?', '¿Quieres verte formal?', `¿Qué te pones cuando quieres sentirte segur${o}?`, '¿Por qué te pusiste eso?'], r: 2, x: 'Es abierta y no juzga. Las de sí o no cierran la conversación y el "por qué" puede sonar a regaño.' },
      { q: `${Cl} cruza los brazos mientras platican. ¿Qué haces?`, o: ['Concluyes que no confía en ti', 'Buscas otras señales y lo confirmas con una pregunta', 'Terminas la entrevista', 'Le pides que no cruce los brazos'], r: 1, x: 'Una sola señal no alcanza para concluir. También podría tener frío.' },
      { q: 'Dice que quiere verse cercan' + o + ', pero todas sus prendas son rígidas y muy formales. ¿Qué tienes enfrente?', o: ['Una diferencia entre lo que dice y lo que usa, que conviene platicar', 'Una mentira que debes señalarle', 'Una prueba de que no tiene estilo', 'Un motivo para tirar toda su ropa'], r: 0, x: 'Comparar lo que dice con lo que usa te muestra en qué trabajar, sin juzgar.' },
      { q: 'Quieres publicar las fotos del antes y después. ¿Qué necesitas?', o: ['Nada, si las tomaste tú', 'Avisarle cuando ya estén publicadas', 'Taparle los ojos en la foto', 'Su permiso por escrito para publicarlas'], r: 3, x: 'El permiso para tomar la foto y el permiso para publicarla son distintos, y puede retirarlos.' },
      { q: `¿Cuál es la mejor manera de hablar del cuerpo ${del}?`, o: ['Señalar sus defectos con cariño para que mejore', 'Compararle con alguien famoso', 'Hablar de proporciones y de cómo funciona cada prenda', 'Evitar el tema y no tomar medidas'], r: 2, x: 'Se trabaja con proporciones y prendas. El cuerpo no tiene nada que corregir.' },
      { q: '¿Cómo conviene cerrar la entrevista?', o: ['Con una lista de compras', 'Repitiendo lo que entendiste y pidiendo que te corrija', 'Con tu opinión sobre su ropa', 'Pidiéndole que te recomiende con sus amistades'], r: 1, x: `El resumen confirma que entendiste bien y le da a ${cl} la última palabra.` },
    ] },
  };
};

export const CONTENIDO = {
  imagen: { 0: bienvenida(false), 1: unidad1(false) },
  'imagen-masculina': { 0: bienvenida(true), 1: unidad1(true) },
};
export const contenidoDe = (curso, n) => CONTENIDO[curso.slug]?.[n] || null;
