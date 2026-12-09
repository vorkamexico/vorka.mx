# Banco del Simulador de Inglés · cómo se escribe

Contenido **100 % original de Vorka México** para el Simulador de Inglés (vorka.mx/simulador-ingles): práctica de
**puro inglés con tutor** para jóvenes y adultos de México que quieren subir su nivel (de A2 a B2 del Marco Común
Europeo). No prepara un examen oficial: entrena el inglés que se usa en la escuela, el trabajo, los viajes y la vida diaria.

El simulador también **reutiliza** los reactivos de inglés de los otros simuladores (PAA, EXANI-II, prepa UG y PIENSE II)
para Lectura y Redacción. Los archivos de esta carpeta suman lo que faltaba: **Vocabulario, Gramática y Conversación**,
con preguntas **cortas** que además alimentan el modo juego de la Liga.

**No se copia ni se parafrasea ningún ejercicio** de libros, exámenes (TOEFL, Cambridge, TOEIC, etc.), apps ni sitios:
inventa oraciones, situaciones y diálogos nuevos.

## Archivo

Un módulo ES por archivo en `_tienda/src/simulador/ingles/<archivo>.js`:

```js
// Banco Simulador de Inglés · <Sección> (contenido 100 % original de Vorka México).
export const TEMAS_<SECCION> = {
  <tema_id>: { seccion: '<seccion>', nombre: 'Nombre visible del tema (en español)', consejo: 'Qué repasar y cómo, en 1–2 oraciones concretas, en español.' },
};
export const REACTIVOS_<SECCION> = [ … ];
```

Reactivo (sin `texto`: aquí no hay lecturas):

```js
{ id: 'EN-<abreviatura>-<n>', seccion: '<seccion>', tema: '<tema_id>', dificultad: 1|2|3,
  enunciado: '…',                 // en inglés, CORTO: máximo 160 caracteres
  opciones: ['…', '…', '…', '…'],  // SIEMPRE 4, en inglés, cada una de máximo 80 caracteres
  correcta: <índice 0–3>,
  pista: '…',      // en español: tras el 1.er error orienta el MÉTODO sin dar la respuesta ni descartar opciones por letra
  pasos: ['…', '…'],   // en español, 2–4 pasos; terminan mostrando por qué la correcta es correcta
  regla: '…' }     // en español: la regla o el uso general y el error típico de quien habla español
```

Dificultad = nivel: **1 = A2**, **2 = B1**, **3 = B2**. Reparto ~30 % / 45 % / 25 %.

## Secciones y temas (usa exactamente estos ids)

**vocabulario** (`voc`, archivo `vocabulario.js`, exporta `TEMAS_VOCABULARIO` y `REACTIVOS_VOCABULARIO`, ids `EN-voc-1` … `EN-voc-120`):
- `voc_falsos` (20) — Falsos amigos del español: actually/actualmente, embarrassed/embarazada, library/librería,
  assist/asistir, carpet/carpeta, realize/realizar, sensible/sensible, exit/éxito, lecture/lectura, etc. Oración en
  inglés con hueco o «What does X mean in this sentence?».
- `voc_phrasal` (25) — Phrasal verbs de uso diario: look for, give up, run out of, figure out, turn down, put off,
  get along with, come up with, take after, etc.
- `voc_colocaciones` (20) — Colocaciones: make vs do, take vs have, say vs tell, heavy rain, strong coffee, pay attention,
  make a decision, do homework, catch a cold…
- `voc_preposiciones` (20) — Preposiciones de tiempo, lugar y las que van fijas con verbos y adjetivos
  (in/on/at, depend on, interested in, good at, afraid of, arrive at/in…).
- `voc_formacion` (15) — Formación de palabras: sufijos y prefijos (-tion, -ment, -ful, -less, un-, dis-, -ly),
  la forma correcta en la oración.
- `voc_tematico` (20) — Vocabulario por situación: trabajo y entrevistas, viajes y aeropuerto, salud, dinero y compras,
  tecnología, escuela. Sinónimos y la palabra exacta en contexto.

**gramatica** (`gra`, archivo `gramatica.js`, exporta `TEMAS_GRAMATICA` y `REACTIVOS_GRAMATICA`, ids `EN-gra-1` … `EN-gra-120`):
- `gra_tiempos` (25) — Present simple vs continuous, past simple vs continuous, present perfect vs past simple
  (for/since/already/yet/ever), past perfect, futuros (will / going to / present continuous).
- `gra_condicionales` (15) — Zero, first, second, third conditional, unless, wish / if only.
- `gra_modales` (15) — can/could/must/have to/should/might/may, mustn't vs don't have to, modales de deducción.
- `gra_pasiva` (15) — Voz pasiva en varios tiempos, reported speech (cambios de tiempo y pronombres), preguntas indirectas.
- `gra_estructura` (25) — Comparativos y superlativos, artículos (a/an/the/sin artículo), cuantificadores (much/many/
  a few/a little), gerundio vs infinitivo, relative clauses (who/which/that/whose/where), question tags, orden del adjetivo.
- `gra_errores` (25) — «Find the mistake» / «Which sentence is correct?»: los errores típicos de hispanohablantes
  (he have, I am agree, people is, more better, I have 20 years, explain me, the life is, double negation, make vs do…).

**conversacion** (`con`, archivo `conversacion.js`, exporta `TEMAS_CONVERSACION` y `REACTIVOS_CONVERSACION`, ids `EN-con-1` … `EN-con-100`):
Diálogos cortos. Enunciado con el formato `A: … / B: ___` (una o dos líneas) o «What would you say?» + situación breve.
- `con_diario` (20) — Saludos, presentarse, pedir y dar información, small talk, despedirse, agradecer y disculparse.
- `con_servicio` (20) — Restaurante, tienda, hotel, aeropuerto, transporte, pedir direcciones, quejarse con amabilidad.
- `con_trabajo` (20) — Entrevista de trabajo, juntas, correos y llamadas, pedir algo a un jefe o compañero, cortesía formal.
- `con_opiniones` (20) — Dar opinión, estar de acuerdo o no, sugerir, invitar, aceptar y rechazar, pedir permiso y favores.
- `con_modismos` (20) — Expresiones y modismos comunes en contexto (break the ice, piece of cake, on the same page,
  under the weather, call it a day…) y su respuesta natural.

## Reglas de calidad (obligatorias)

1. **Exactitud absoluta.** Una sola respuesta correcta, sin ambigüedad: un hablante nativo elegiría esa y solo esa. Si dos
   opciones podrían valer (inglés británico vs americano, registro), cambia el reactivo. Usa inglés americano estándar.
2. **Distractores plausibles** que salen de errores típicos reales de hispanohablantes, nunca absurdos ni «all of the above».
3. **4 opciones** distintas y de longitud parecida: la correcta NO puede ser seguido la más larga. Reparte la posición de
   la correcta de forma pareja entre 0, 1, 2 y 3 (aprox. 25 % cada una).
4. **El cliente baraja las opciones.** En pista, pasos y regla nunca escribas «la opción A» ni «el inciso C»: usa `{A}`…`{D}`
   (= posición en este archivo; el cliente la cambia por la letra que ve el estudiante) o nómbrala por su contenido.
5. **Corto:** enunciado ≤ 160 caracteres y cada opción ≤ 80. Así sirven también en el modo juego.
6. Pista, pasos, regla, nombres de tema y consejos en **español de México** correcto (acentos, ¿¡). Enunciados y opciones en inglés.
7. Contextos variados y cercanos a México (escuela, trabajo, familia, viajes, negocios pequeños), con nombres variados, sin
   estereotipos, sin marcas comerciales, sin política ni religión.
8. **Pistas que enseñan:** la pista orienta, no da la respuesta. La regla nombra el error típico del hispanohablante cuando aplique
   (por ejemplo, «en español decimos "tengo 20 años", en inglés es "I am 20"»).
9. Sin repetir el mismo punto con la misma oración: cada reactivo enseña algo distinto o lo pone en otro contexto.
10. Al terminar, valida desde la raíz del repo (debe decir ✓ y no marcar sesgo):
    `node _tienda/scripts/validar-banco.mjs _tienda/src/simulador/ingles/<archivo>.js`
    `node _tienda/scripts/sesgo-banco.mjs src/simulador/ingles/<archivo>.js` (desde `_tienda/`)
