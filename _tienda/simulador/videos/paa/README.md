# Videos explicativos · Simulador PAA (piloto)

**Los 28 guiones están completos** en el documento de revisión «Guiones de videos · Simulador PAA» (claude.ai/artifact/DeL6LfyjYz8rNP5V7jJBet). Mientras el profe revisa, **ese documento es la versión vigente**: ahí se comentan y aprueban. Los archivos de esta carpeta son la primera tanda (6) y se reemplazan por la versión aprobada antes de generar los videos.

Videos cortos tipo pizarrón animado: aparecen junto a la pregunta cuando el estudiante falla y en la práctica de cada tema. Se generan por código (animación con la marca del simulador) con voz en español de México y subtítulos siempre visibles. **Ningún video se publica sin la aprobación del profe.**

## Formato de cada guion

- **Duración:** de 2:30 a 3:30: entre 250 y 350 palabras de voz, más las pausas para que se vea cada paso de la animación y los 5 s de «Tu turno». Los tiempos de cada escena son una guía y se ajustan al generar la voz.
- **Videos por pregunta** (`p-<reactivo>.json`, se generan con `simulador/videos/preguntas.py`): 25 a 35 s, resuelven una sola pregunta y cada uno arranca distinto. Solo salen en la solución de esa pregunta, nunca en la pista ni en la lista.
- **Estructura fija de los videos de tema**, para que el estudiante sepa siempre dónde está:
  1. **Gancho** (10 s): una pregunta tipo examen en pantalla.
  2. **La idea clave**: la regla en una frase.
  3. **El método**: de 3 a 4 pasos, aplicados al ejemplo y animados uno por uno.
  4. **La trampa**: el error que más se comete y cómo evitarlo.
  5. **Tu turno**: un segundo ejemplo con pausa de 5 s para que lo intente antes de ver la solución.
  6. **Regla de oro + siguiente paso**: lo que debe recordar y la invitación a practicar el tema.
- **Ejemplos originales.** No se usan reactivos del banco, para que el video enseñe el método y no regale respuestas, ni material del College Board.
- **Columnas del guion:** `PANTALLA` (lo que se anima) y `VOZ` (lo que se narra, palabra por palabra; también es el subtítulo). Lo que va entre [corchetes] es una indicación de animación.
- **Voz:** de tú, frases cortas, tono de tutor que acompaña (no de profesor que regaña). Sin muletillas ni chistes que envejezcan.

## Cómo revisa el profe

En cada guion marca:
- ☐ **El contenido es correcto** (cuentas, reglas, ejemplos).
- ☐ **Se entiende sin haber leído el tema antes.**
- ☐ **La trampa es la que más ven en sus alumnos** (si no, ¿cuál es?).
- ☐ **Aprobado para generar la voz.**

Los comentarios se anotan al final de cada guion, en «Notas del profe».

## Índice del piloto (23 temas → 28 videos)

Los temas amplios (los 4 de Matemáticas y Grammar de Inglés) se parten en dos videos para no pasar de 3:30.

| # | Sección | Tema del banco | Video | Guion |
|---|---|---|---|---|
| 1 | Matemáticas | Aritmética | Porcentajes, descuentos y aumentos | En el documento |
| 2 | Matemáticas | Aritmética | Potencias, fracciones y decimales sin calculadora | En el documento |
| 3 | Matemáticas | Álgebra | Ecuaciones lineales en 4 pasos | En el documento |
| 4 | Matemáticas | Álgebra | Factorizar y simplificar; parábolas | En el documento |
| 5 | Matemáticas | Geometría | Áreas, perímetros y volúmenes | En el documento |
| 6 | Matemáticas | Geometría | Ángulos, triángulos y Pitágoras | En el documento |
| 7 | Matemáticas | Análisis de datos y probabilidad | Media, mediana, moda y gráficas | En el documento |
| 8 | Matemáticas | Análisis de datos y probabilidad | Probabilidad paso a paso | En el documento |
| 9 | Lectura | Vocabulario en contexto | Vocabulario en contexto | En el documento |
| 10 | Lectura | Idea central y tema | Idea central y tema | En el documento |
| 11 | Lectura | Inferencias | Inferencias: leer lo que el texto no dice | En el documento |
| 12 | Lectura | Evidencia textual | Evidencia textual | En el documento |
| 13 | Lectura | Análisis literario | Análisis literario | En el documento |
| 14 | Lectura | Propósito, tono y estructura | Propósito, tono y estructura | En el documento |
| 15 | Redacción | Concordancia | Concordancia: ¿quién hace la acción? | En el documento |
| 16 | Redacción | Puntuación | Puntuación | En el documento |
| 17 | Redacción | Ortografía y acentuación | Ortografía y acentuación | En el documento |
| 18 | Redacción | Conectores y transiciones | Conectores: la relación entre las ideas | En el documento |
| 19 | Redacción | Orden lógico | Orden lógico | En el documento |
| 20 | Redacción | Coherencia y unidad | Coherencia y unidad | En el documento |
| 21 | Redacción | Combinación de oraciones | Combinación de oraciones | En el documento |
| 22 | Redacción | Título y cierre | Título y cierre | En el documento |
| 23 | Inglés | Vocabulary & phrasal verbs | Vocabulary & phrasal verbs | En el documento |
| 24 | Inglés | Grammar (tenses & conditionals) | Conditionals: los 4 «if» | En el documento |
| 24b | Inglés | Grammar (tenses & conditionals) | Tenses: qué tiempo usar (present perfect, for/since, continuous) | En el documento |
| 25 | Inglés | Sentence structure | Sentence structure | En el documento |
| 26 | Inglés | Reading comprehension | Reading comprehension | En el documento |
| 27 | Inglés | Indirect writing | Indirect writing | En el documento |
