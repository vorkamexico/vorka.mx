// Club Negocio Lleno · la guía del club (/learn/club/guia/): cómo se usa el club de principio a fin, para quien no se lleva
// con la tecnología. Se enlaza desde Hoy, Perfil y cada misión (#ia, #captura).
import { BASE, I } from './vista.js';
import { PUNTOS_MISION, PUNTOS_A_TIEMPO } from './misiones.js';

const SECCIONES = [
  ['semana', 'Tu semana en el club'],
  ['mision', 'Cómo hacer una misión'],
  ['captura', 'Cómo tomar una captura'],
  ['ia', 'Cómo usar la IA'],
  ['copiar', 'Copiar y pegar plantillas'],
  ['numeros', 'Tus números'],
  ['puntos', 'Puntos y premios'],
  ['dudas', 'Si te atoras'],
];

export function paginaGuia() {
  return `<div class="entra">
  <a class="atras" href="${BASE}/hoy/">${I.atras}Pendientes</a>
  <div><span class="chip">${I.guia}Guía del club</span><h1 class="pag-t" style="margin-top:12px">Cómo sacarle <b>todo al club</b></h1>
  <p class="pag-s">Todo lo que necesitas saber, paso a paso. Si es tu primera semana, léela completa una vez: son 5 minutos.</p>
  <nav class="guia-ix" aria-label="Temas de la guía">${SECCIONES.map(([id, t]) => `<a href="#${id}">${t}</a>`).join('')}</nav></div>

  <section class="card guia-s" id="semana" style="margin-top:18px"><h2>Tu semana en el club</h2>
    <p class="nota">El club funciona con una misión por semana. Cada una te toma de 1 a 3 horas en total, repartidas como quieras.</p>
    <ol>
      <li><b>Lunes:</b> se abre tu misión. Te llega un aviso al celular si los activaste (en Pendientes, «Avisos en tu celular»).</li>
      <li><b>De lunes a sábado:</b> haz los pasos. No tiene que ser de un jalón: un paso hoy, otro mañana.</li>
      <li><b>Cuando termines:</b> sube tu foto o captura y cuenta cómo te fue. Ahí sumas tus puntos.</li>
      <li><b>Domingo o lunes temprano:</b> anota tus números de la semana (mensajes, ventas, clientes que regresaron, reseñas).</li>
    </ol>
    <p class="nota" style="margin-top:10px">¿Se te pasó una semana? No pasa nada: las misiones anteriores siguen abiertas y las puedes hacer cuando quieras. Solo el extra de ${PUNTOS_A_TIEMPO} puntos es por hacerla en su semana.</p>
  </section>

  <section class="card guia-s" id="mision"><h2>Cómo hacer una misión</h2>
    <p class="nota">Cada misión tiene las mismas partes, en este orden:</p>
    <ol>
      <li><b>Antes de empezar:</b> cuánto tiempo te toma y qué tener a la mano. Apártalo en tu agenda.</li>
      <li><b>Paso a paso:</b> palomea cada paso al terminarlo. Toca «Cómo se hace» para ver exactamente dónde tocar y qué escribir.</li>
      <li><b>Plantilla para copiar:</b> el mensaje ya escrito. Cambias lo que está entre [corchetes] por lo de tu negocio.</li>
      <li><b>Así queda en un negocio real:</b> un ejemplo ya llenado, para que veas cómo se ve.</li>
      <li><b>Pídeselo a la IA:</b> si quieres opciones hechas a tu medida.</li>
      <li><b>Errores que más vemos</b> y <b>Ya quedó si…</b>: revísalos antes de subir tu prueba.</li>
      <li><b>Tu prueba:</b> una foto o captura de lo que hiciste y unas líneas de cómo te fue.</li>
    </ol>
  </section>

  <section class="card guia-s" id="captura"><h2>Cómo tomar una captura de pantalla</h2>
    <p class="nota">Una captura es una foto de lo que se ve en tu pantalla. Es la forma más fácil de mostrar lo que hiciste: tu perfil, tu catálogo, un mensaje.</p>
    <h3>En Android (Samsung, Motorola, Xiaomi…)</h3>
    <ul><li>Aprieta al mismo tiempo el botón de <b>encender</b> y el de <b>bajar volumen</b>, un segundo. La pantalla parpadea y la captura queda en tu galería.</li></ul>
    <h3>En iPhone</h3>
    <ul><li>Con botón de inicio (el redondo de abajo): aprieta <b>inicio</b> y <b>encender</b> al mismo tiempo.</li><li>Sin botón de inicio: aprieta el botón del <b>lado derecho</b> y el de <b>subir volumen</b> al mismo tiempo.</li></ul>
    <h3>Para subirla</h3>
    <ul><li>En la misión, toca «Sube tu foto o captura» y elige la captura de tu galería. Si tiene datos de clientes (nombres, teléfonos), tápalos antes con el lápiz de edición de tu galería.</li></ul>
  </section>

  <section class="card guia-s" id="ia"><h2>Cómo usar la IA (ChatGPT, Gemini o Claude)</h2>
    <p class="nota">La IA es un asistente que escribe por ti. Tú le das los datos de tu negocio y te da textos, ideas o respuestas. Es gratis para lo que vas a hacer en el club.</p>
    <ol>
      <li><b>Abre una:</b> descarga la app de ChatGPT, Gemini o Claude, o entra desde el navegador a chatgpt.com, gemini.google.com o claude.ai. Entra con tu cuenta de Google.</li>
      <li><b>Copia la instrucción</b> de la misión con el botón «Copiar».</li>
      <li><b>Pégala</b> en el cuadro de abajo (mantén el dedo apretado y toca «Pegar»).</li>
      <li><b>Cambia los [corchetes]</b> por lo de tu negocio antes de mandarla. Entre más datos reales le des (qué vendes, a cuánto, en qué ciudad, quiénes son tus clientes), mejor sale.</li>
      <li><b>Mándala y lee lo que te da.</b> Si no te gusta, pídele cambios como se lo pedirías a una persona: «más corto», «más cercano», «sin emojis», «dame otras 3 opciones».</li>
      <li><b>Revísalo antes de usarlo:</b> que los precios, horarios y datos sean los tuyos. La IA a veces inventa cosas; tú tienes la última palabra.</li>
    </ol>
    <p class="nota" style="margin-top:10px">No le compartas contraseñas, datos de tarjetas ni datos personales de tus clientes.</p>
  </section>

  <section class="card guia-s" id="copiar"><h2>Copiar y pegar plantillas</h2>
    <ol>
      <li>Toca «Copiar» debajo de la plantilla.</li>
      <li>Abre WhatsApp (o donde la vayas a usar), mantén el dedo apretado en el cuadro de texto y toca «Pegar».</li>
      <li>Borra cada [corchete] y escribe lo tuyo. Ejemplo: «[nombre de tu negocio]» se vuelve «Pasteles Lupita».</li>
      <li>Léela en voz alta: si no suena a ti, cámbiale palabras. Tus clientes notan cuando es un copiado.</li>
    </ol>
  </section>

  <section class="card guia-s" id="numeros"><h2>Tus números</h2>
    <p class="nota">Cada semana anotas 4 números. Así ves, con datos, si lo que haces está funcionando.</p>
    <ul>
      <li><b>Mensajes nuevos:</b> personas que te escribieron por primera vez (WhatsApp, Instagram, Facebook).</li>
      <li><b>Ventas:</b> cada pedido o cliente que te pagó cuenta como una.</li>
      <li><b>Regresaron:</b> clientes que ya te habían comprado antes.</li>
      <li><b>Reseñas:</b> reseñas nuevas en tu perfil de Google.</li>
    </ul>
    <p class="nota" style="margin-top:10px"><b>Truco:</b> ten una libreta junto a la caja o una nota en el celular y haz una rayita cada vez. El domingo solo cuentas. La foto de prueba puede ser la de tu libreta.</p>
    <a class="btn2" style="margin-top:12px" href="${BASE}/numeros/">Anotar mis números ${I.flecha}</a>
  </section>

  <section class="card guia-s" id="puntos"><h2>Puntos y premios</h2>
    <ul>
      <li><b>${PUNTOS_MISION} puntos</b> por cada misión con su prueba, y <b>+${PUNTOS_A_TIEMPO}</b> si la terminas en su semana.</li>
      <li>Anotar tus números de la semana con foto también suma.</li>
      <li>Con los puntos subes de nivel y apareces en la tabla. Quien sume más puntos en el mes es el <b>negocio del mes</b> y elige su premio (lo ves en Pendientes, «¿Para qué sirven tus puntos?»).</li>
      <li>Sin foto no hay puntos, y Vorka revisa las pruebas: si una no corresponde a la misión, se queda en cero. Así la tabla es justa para todos.</li>
    </ul>
    <a class="btn2" style="margin-top:12px" href="${BASE}/tabla/">Ver la tabla ${I.flecha}</a>
  </section>

  <section class="card guia-s" id="dudas"><h2>Si te atoras</h2>
    <ul>
      <li><b>Pregunta en el grupo del club:</b> alguien ya pasó por lo mismo. Manda una captura de dónde te atoraste; así te ayudan más rápido.</li>
      <li><b>No sé qué poner en los [corchetes]:</b> escribe lo más sencillo y real. Una plantilla imperfecta que usas vale más que una perfecta que nunca mandas.</li>
      <li><b>No tengo local / vendo desde casa:</b> todas las misiones funcionan igual. Donde dice dirección, pon tu zona de entrega.</li>
      <li><b>No me alcanza el tiempo esta semana:</b> haz solo el primer paso. La misión sigue abierta.</li>
      <li><b>Algo de la app no funciona:</b> escríbenos a hola@vorka.mx con una captura.</li>
    </ul>
  </section>
</div>`;
}
