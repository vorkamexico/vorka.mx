# Banco del Simulador PIENSE II · cómo se escribe

Contenido **100 % original de Vorka México**. Se usa para practicar la Prueba PIENSE II del College Board, que piden
PrepaTec (Tec de Monterrey) y otras preparatorias para entrar al bachillerato. Según la guía de estudio oficial del
College Board (2014), la prueba tiene 154 ejercicios de opción múltiple en 2 h 35 min:

| Sección | Ejercicios en la prueba | Opciones | Archivo y abreviatura | Reactivos en el banco |
|---|---|---|---|---|
| `habilidad_cognoscitiva` | 42 (35 min) | **4** | `habilidad_cognoscitiva.js` y `habilidad_cognoscitiva_b.js`, `hc` | 120 |
| `espanol` | 37 (35 min) | **5** | `espanol.js`, `esp` | 95 |
| `matematicas` | 35 (45 min) | **5** | `matematicas.js`, `mat` | 90 |
| `ingles` | 40 (40 min) | **4** | `ingles.js`, `ing` | 100 |

Los tiempos por sección son nuestros (la guía solo fija 2 h 35 min en total). El nivel es **fin de secundaria** (14–15
años, plan de estudios de la SEP). **No se copia ni se parafrasea ningún ejercicio, texto o ejemplo** de la guía del
College Board, de PrepaTec, de libros, simuladores ni exámenes de nadie: inventa situaciones, datos y textos nuevos.
Puedes imitar el TIPO de ejercicio (que se describe abajo), nunca su contenido.

## Archivo

Un módulo ES por archivo en `_tienda/src/simulador/piense-ii/<archivo>.js` que exporta:

```js
// Banco PIENSE II · <Sección> (contenido 100 % original de Vorka México).
export const TEMAS_<SECCION> = {
  <tema_id>: { seccion: '<seccion>', nombre: 'Nombre visible del tema', consejo: 'Qué repasar y cómo, en 1–2 oraciones concretas.' },
};
export const TEXTOS_<SECCION> = { … };   // solo espanol e ingles
export const REACTIVOS_<SECCION> = [ … ];
```

(`habilidad_cognoscitiva_b.js` exporta `TEMAS_HABILIDAD_COGNOSCITIVA_B` y `REACTIVOS_HABILIDAD_COGNOSCITIVA_B`.)

Reactivo:

```js
{ id: 'P2-<abreviatura>-<n>', seccion: '<seccion>', tema: '<tema_id>', dificultad: 1|2|3,
  texto?: '<id de TEXTOS>',            // solo si la pregunta es sobre una lectura
  enunciado: '…',
  tabla?: [['Encabezado 1', 'Encabezado 2'], ['dato', 'dato'], …],   // opcional: la 1.ª fila son los encabezados
  figura?: '<svg viewBox="…" …>…</svg>',   // opcional: SVG en línea sencillo, trazos con currentColor, texto legible, sin fondo
  opciones: [ … 4 o 5 según la sección … ], correcta: <índice>,
  pista: '…',      // tras el 1.er error: orienta el MÉTODO sin dar la respuesta ni descartar opciones por letra
  pasos: ['…', '…'],   // solución paso a paso (2–5 pasos), termina mostrando por qué la correcta es correcta
  regla: '…' }     // el concepto o regla general detrás, y el error típico que lleva a los distractores
```

Lectura (TEXTOS): `{ <id>: { seccion: '<seccion>', tipo: 'literario'|'no_literario', titulo: '…', genero: '…', autor?: '…', parrafos: ['…', …] } }`.
Lecturas **originales** (preferible) o de **dominio público** (autor fallecido hace más de 100 años, con `autor` y el
texto respetado). Nunca fragmentos de autores con derechos vigentes.

## Temas por sección (usa exactamente estos ids)

**habilidad_cognoscitiva** (`hc`, 4 opciones, 120 en dos archivos). No mide conocimientos de materias: solo razonamiento.
Archivo A `habilidad_cognoscitiva.js` (ids `P2-hc-1` … `P2-hc-60`):
- `hc_transformaciones` (15) — Transformaciones lógicas: aplicar una regla de reordenamiento a un conjunto de letras, números
  o ambos (p. ej. «si 4271 se convierte en 1724, ¿en qué se convierte 5839?»).
- `hc_metaforas` (15) — Metáforas: elegir el significado de una frase figurada o un refrán inventado/conocido de uso común.
- `hc_analogias` (15) — Analogías: «A es a B como C es a …», con relaciones de parte-todo, causa-efecto, función, grado, etc.
- `hc_secuencias` (15) — Secuencias complejas: patrón lineal de números, letras o ambos (saltos alternos, dos series
  intercaladas, letras por posición en el alfabeto de 26 letras sin ñ — dilo en el enunciado si lo usas).
Archivo B `habilidad_cognoscitiva_b.js` (ids `P2-hc-61` … `P2-hc-120`):
- `hc_matrices` (15) — Matrices: cuadro de 3×3 (usa `tabla`) de números o letras con un patrón por filas y columnas; falta
  una casilla («?»).
- `hc_diagramas` (15) — Diagramas: tres círculos que se cruzan (Venn) o conjuntos; identificar el sector que corresponde a una
  descripción. Usa `figura` SVG con regiones numeradas, o describe los conjuntos con claridad en el enunciado.
- `hc_condicional` (15) — Razonamiento condicional: a partir de premisas («Todos los…», «Si…, entonces…», «Ningún…»), elegir
  la conclusión que se sigue necesariamente. Cuidado con falacias: la correcta debe ser lógicamente válida.
- `hc_practico` (15) — Razonamiento práctico: situaciones de la vida diaria (horarios, turnos, acomodos, quién es quién,
  planear con restricciones) con una sola solución.

**espanol** (`esp`, 5 opciones, 95):
- `esp_lengua` (35) — Mayúsculas y minúsculas; acentuación regular y diacrítica; palabras juntas o separadas (porque/por qué/
  porqué, sino/si no, también/tan bien, a ver/haber); prefijos y sufijos; homófonos, homónimos y parónimos; verbos
  irregulares, participio y gerundio; complementos del verbo; concordancia sujeto-verbo; orden de la oración; preposiciones.
- `esp_lectura` (35, **todas ligadas a una lectura**, 5 a 7 preguntas por lectura, 6 lecturas de 200–400 palabras: 3 literarias
  —cuento, poema, fragmento de teatro— y 3 no literarias —divulgación, opinión, crónica—): significado en contexto, idea central
  y secundarias, información explícita e implícita, título adecuado, estructura y elementos del texto literario, tipo de texto
  y género, recursos literarios (metáfora, símil, personificación, imagen sensorial, hipérbole, paradoja), conclusiones.
- `esp_redaccion` (25) — Oración para iniciar o concluir un texto, oración que no guarda relación, orden lógico de oraciones,
  conectores, signos de puntuación, léxico apropiado, sustituir por una palabra más exacta, eliminar redundancias, unir oraciones.

**matematicas** (`mat`, 5 opciones, 90). Todo resoluble sin calculadora, con números amables:
- `mat_numeros` (22) — Números reales, fracciones, decimales, porcentajes, potencias y leyes de exponentes, raíz cuadrada,
  jerarquía de operaciones.
- `mat_algebra` (30) — Expresiones algebraicas, ecuaciones e inecuaciones de una variable, polinomios y factorización,
  fracciones algebraicas, ecuaciones cuadráticas, plano cartesiano, funciones y sus gráficas, sistemas 2×2.
- `mat_geometria` (24) — Ángulos y triángulos, paralelas cortadas por una secante, congruencia y semejanza, Pitágoras y
  triángulos especiales, círculos, sólidos, perímetro, área y volumen.
- `mat_estadistica` (14) — Tablas y gráficas, media, mediana y moda, probabilidad de un evento, espacio muestral.

**ingles** (`ing`, 4 opciones, 100). Enunciados y opciones en inglés; `pista`, `pasos` y `regla` en **español**. Nivel A2–B1.
- `ing_uso` (35) — Uso del lenguaje: orden de la oración (afirmativas, negativas, preguntas), verbos y tiempos, voz pasiva,
  comparativos y superlativos, preposiciones, pronombres, determinantes y conectores.
- `ing_lectura` (40, **todas con `texto`**, 4 a 5 preguntas por lectura, 9 lecturas de 150–280 palabras: narrativa,
  descriptiva, informativa y argumentativa): detalles, causa y efecto, conclusiones, inferencias, orden cronológico, personajes,
  propósito, tono, conflicto, lenguaje figurado, tipo de texto.
- `ing_redaccion` (25) — Oración para iniciar o concluir un párrafo, secuencia lógica, transiciones (however, therefore,
  first, finally…), oración que no pertenece, puntuación, palabra más adecuada, combinar oraciones.

## Reglas de calidad (obligatorias)

1. **Exactitud absoluta.** Resuelve cada problema tú mismo y comprueba el resultado. Si dudas de un dato, no lo uses.
2. **Una sola respuesta correcta**, sin ambigüedad. Distractores plausibles que salen de errores típicos reales, nunca
   absurdos ni «todas/ninguna de las anteriores». En Habilidad cognoscitiva, verifica que solo UNA opción cumpla la regla.
3. **Número exacto de opciones** (4 en `habilidad_cognoscitiva` e `ingles`, 5 en `espanol` y `matematicas`), distintas y de
   longitud parecida. Reparte la posición de la correcta de forma pareja entre todos los índices.
4. **El cliente baraja las opciones.** En pista, pasos y regla nunca escribas «la opción A» ni «el inciso C»: usa `{A}`…`{E}`
   (= posición en este archivo; el cliente la cambia por la letra que ve el estudiante) o nómbrala por su contenido.
5. **Dificultad:** ~30 % nivel 1, ~45 % nivel 2, ~25 % nivel 3. Enunciados breves; vocabulario de fin de secundaria.
6. **Español de México**, correcto: acentos, ¿¡, decimales con punto, miles con coma. Fórmulas en texto plano (x², √, π, ≤); sin LaTeX.
7. Contextos variados y cercanos a estudiantes de México, sin estereotipos, sin marcas comerciales y sin nombrar al Tec,
   PrepaTec ni al College Board.
8. **Pistas que enseñan:** la pista orienta el razonamiento, no da el resultado. Los pasos se siguen sin libro. La regla
   resume el concepto y el error típico.
9. Al terminar, valida desde la raíz del repo:
   `node _tienda/scripts/validar-banco.mjs --opciones <4|5> _tienda/src/simulador/piense-ii/<archivo>.js` debe decir ✓.
