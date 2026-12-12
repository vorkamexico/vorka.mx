# Tu ruta a la beca · mete en las guías de becas (Líderes del Mañana y Fundación Gallagher) el HTML fijo de:
#   reloj en vivo (fechas) · panel de avance + camino de etapas (cómo aplicar) · reto de 5 preguntas + «Pásasela» (antes de dudas)
# La vida (avance, puntos, logros) la pone oleynickhdz/becas/ruta/ruta.js; el contenido queda en el HTML para buscadores.
# Uso: python3 _sitio/ruta_becas.py   (desde la raíz del repo; se puede correr varias veces)
# Los datos salen de cada guía (convocatoria oficial). Si cambia una fecha o requisito, cámbialo aquí y en la guía.
import os, re, html, urllib.parse

RAIZ = os.path.join(os.path.dirname(__file__), '..')
CHECK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12l5 5L20 7"/></svg>'
FLECHA = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M7 17L17 7M9 7h8v8"/></svg>'
LOGROS = [
    ('primer', 'Primer paso', 'Palomeaste tu primera etapa'),
    ('perfil', 'Cumples el perfil', 'Marcaste todos los requisitos'),
    ('mitad', 'Mitad del camino', 'Llevas la mitad de tu ruta'),
    ('sabe', 'Te la sabes', 'Sacaste todo bien en el reto'),
    ('grupo', 'En el grupo', 'Pediste entrar al grupo'),
    ('compa', 'Buen compa', 'Le pasaste la guía a alguien'),
]
ICONOS = {
    'primer': '<path d="M4 21V4m0 0h11l-2 4 2 4H4"/>',
    'perfil': '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M16 11l2 2 4-4"/>',
    'mitad': '<path d="M3 17l6-6 4 4 8-8"/><path d="M14 7h7v7"/>',
    'sabe': '<path d="M12 2l3 7h7l-5.5 4.5 2 7.5L12 16.5 5.5 21l2-7.5L2 9h7z"/>',
    'grupo': '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
    'compa': '<path d="M22 2L11 13"/><path d="M22 2l-7 20-4-9-9-4z"/>',
}

GUIAS = {
    'gallagher': {
        'archivo': 'oleynickhdz/becas/fundacion-gallagher/index.html',
        'css': '../ruta/ruta.css', 'js': '../ruta/ruta.js',
        'url': 'https://vorka.mx/oleynickhdz/gallagher',
        'beca': 'la Beca Gallagher',
        'cierre': '2027-02-22T10:00:00-06:00', 'cierre_txt': 'para el cierre: 22 de febrero de 2027, 10:00 a. m.',
        'etapas': [
            ('perfil', 'Revisa que cumples el perfil', 'Hoy', 'Mexicano, de 17 a 20 años, promedio de prepa de 95 o más y liderazgo que se pueda demostrar.',
             '<p>Marca la lista de requisitos de esta página. Si te falta uno, revisa las <a href="#otras-becas">otras becas del 100%</a> antes de invertir meses en esta.</p>'),
            ('paa', 'Saca 1,400 puntos o más en la PAA', 'Antes de tu admisión', 'La PAA es el examen de admisión del Tec. Gallagher pide 40 puntos más que Líderes del Mañana.',
             '<p>Practica por sección y con tiempo real hasta que tus simulacros pasen de 1,400 con margen. <a href="https://vorka.mx/simulador-paa/tec-de-monterrey/">Practica la PAA para el Tec</a>.</p>'),
            ('admision', 'Queda admitido en el Tec, Campus Monterrey', 'Antes de enviar', 'Para entrar a primer semestre en una carrera de máximo 8 semestres.',
             '<p>La beca Gallagher solo aplica en Campus Monterrey: en tu proceso de admisión elige ese campus.</p>'),
            ('apoyo', 'Califica al 100% de apoyo del Tec', 'Antes de enviar', 'El Tec revisa el ingreso de tu familia con su proceso socioeconómico.',
             '<p>Completa la solicitud de apoyos y el estudio socioeconómico del Tec. Si tienes dudas del proceso, la página de becas externas del Tec indica escribir a <b>axelmarquez@tec.mx</b> para decir que quieres aplicar a este fondo.</p>'),
            ('ensayos', 'Escribe tus cuatro ensayos cortos', 'Del 1 de diciembre al 22 de febrero', 'Son cuatro preguntas cortas y puedes contestarlas en español.',
             '<p>Escribe un borrador por pregunta con ejemplos concretos de lo que hiciste tú: proyectos, premios, servicio. Pide que alguien los lea antes de enviarlos.</p>'),
            ('carta', 'Consigue tu carta de referencia', 'Con semanas de anticipación', 'De alguien que conozca tu trabajo y tu liderazgo.',
             '<p>Pídela con tiempo y dale a quien la escribe un resumen de tus proyectos, logros y por qué quieres la beca.</p>'),
            ('enviar', 'Envía tu solicitud Gallagher', 'Antes del 22 de febrero, 10:00 a. m.', 'Ensayos, carta de referencia y calificaciones de prepa, en el sitio oficial.',
             '<p><a href="https://gallagherfoundation.org/become-a-scholar/apply-to-our-program-in-mexico" target="_blank" rel="noopener">Ir a la solicitud oficial</a>. Revisa todo antes de enviar: después del cierre ya no hay cambios.</p>'),
        ],
        'meta': ('La meta', '19 de marzo y 10 de mayo de 2027', 'El 19 de marzo te avisan si pasas a la siguiente fase y el 10 de mayo anuncian la selección final.'),
        'reto': [
            ('¿Cuántos puntos de PAA pide la Beca Gallagher?', ['1,360', '1,400', '1,500'], 1,
             '<b>1,400 puntos.</b> Son 40 más que los 1,360 de Líderes del Mañana.'),
            ('¿En qué campus estudian los becarios Gallagher de México?', ['En el campus que elijas', 'Campus Monterrey', 'Monterrey o Ciudad de México'], 1,
             '<b>Campus Monterrey.</b> En México todos los becarios Gallagher estudian ahí.'),
            ('¿En qué idioma contestas la solicitud de México?', ['Solo en inglés', 'En español', 'En inglés y en español'], 1,
             '<b>En español.</b> La solicitud del programa de México está en español y puedes contestarla en español.'),
            ('¿Puedes tener la Beca Gallagher y otra beca?', ['Sí, cualquier otra', 'No, salvo premios por mérito', 'Solo otra beca del Tec'], 1,
             '<b>No.</b> Los becarios Gallagher no pueden recibir becas adicionales, salvo premios por mérito.'),
            ('¿Qué promedio necesitas cada año para mantenerla?', ['80', '88', '95'], 1,
             '<b>88 cada año</b>, además de terminar en cuatro años y asistir a los eventos de becarios.'),
        ],
    },
    'ldm': {
        'archivo': 'oleynickhdz/lideres-del-manana/index.html',
        'css': '../becas/ruta/ruta.css', 'js': '../becas/ruta/ruta.js',
        'url': 'https://vorka.mx/oleynickhdz/ldm',
        'beca': 'Líderes del Mañana',
        'cierre': '2027-02-26T23:59:00-06:00', 'cierre_txt': 'para el cierre general: 26 de febrero de 2027 (Ciencias de la Salud cierra el 12 de febrero)',
        'etapas': [
            ('perfil', 'Revisa que cumples el perfil', 'Hoy', 'Mexicano, máximo 22 años, promedio de 90 o más y proyectos sociales con evidencia.',
             '<p>Marca la lista de requisitos de esta página. Si te falta el proyecto social, empieza por ahí: es lo que más pesa.</p>'),
            ('registro', 'Regístrate en línea', 'Antes del 26 de febrero (Salud: 12 de febrero)', 'Crea tu cuenta, captura tus datos y completa las pruebas de preselección.',
             '<p><a href="https://preseleccionldm.tec.mx/formulario-pre-registro" target="_blank" rel="noopener">Ir al registro oficial</a>. Hazlo con tiempo: la admisión y la PAA también toman semanas.</p>'),
            ('paa', 'Saca 1,360 puntos o más en la PAA', 'Antes de tu admisión', 'La PAA es el examen de admisión del Tec.',
             '<p>Practica por sección y con tiempo real hasta que tus simulacros pasen de 1,360 con margen. <a href="#simulador">Practica con el simulador</a>.</p>'),
            ('admision', 'Queda admitido en tu carrera', 'Antes del cierre', 'Entrega tu constancia con promedio de 90 o más.',
             '<p>Sigue el proceso de admisión del Tec para la carrera y el campus que quieres.</p>'),
            ('solicitud', 'Completa tu solicitud de beca', 'Antes del cierre', 'Solicitud de apoyos educativos y estudio socioeconómico del Tec, con el que se acredita que requieres el 100%.',
             '<p>Ten a la mano los documentos de ingresos de tu familia: el estudio socioeconómico los pide.</p>'),
            ('proyecto', 'Arma tu proyecto social con evidencia', 'Lo que más pesa', 'Una necesidad real, lo que hiciste tú, resultados que se cuentan y evidencia que se comprueba.',
             '<p>Si todavía no tienes proyecto, <a href="#proyecto">aquí ves por dónde empezar</a>: la guía gratis, el test de ideas o sumarte a IMPACTO.</p>'),
            ('evidencias', 'Entrega tus evidencias de liderazgo social', 'Paso 4 de la convocatoria', 'Fotos, reportes, testimonios o cifras comprobables de tu participación.',
             '<p>Junta fotos con fecha, reportes, testimonios y constancias. Ordénalos para que se entienda qué hiciste y qué cambió.</p>'),
        ],
        'meta': ('La meta', '28 de mayo de 2027', 'Ese día se publican los resultados de la Convocatoria Nacional 2027.'),
        'reto': [
            ('¿Cuántos puntos de PAA pide la Convocatoria 2027?', ['1,200', '1,360', '1,400'], 1,
             '<b>Al menos 1,360 puntos.</b> La Beca Gallagher pide 1,400.'),
            ('¿Qué promedio de prepa necesitas?', ['85 o más', '90 o más', '95 o más'], 1,
             '<b>Promedio acumulado de 90/100 o más</b> en preparatoria.'),
            ('¿Cuándo cierra el registro para la mayoría de los programas?', ['12 de febrero de 2027', '26 de febrero de 2027', '28 de mayo de 2027'], 1,
             '<b>26 de febrero de 2027.</b> Ciencias de la Salud cierra antes, el 12 de febrero, y los resultados salen el 28 de mayo.'),
            ('¿Cuánto cuesta postularte?', ['$1,400', 'Nada', 'Depende del campus'], 1,
             '<b>Nada.</b> El Tec de Monterrey indica que el proceso de selección es sin costo.'),
            ('¿Qué te piden para comprobar tu liderazgo social?', ['Diplomas de cursos', 'Evidencia de proyectos de impacto comunitario', 'Tu promedio de secundaria'], 1,
             '<b>Evidencia comprobable:</b> fotos, reportes, testimonios o cifras de tu participación en proyectos de impacto comunitario.'),
        ],
    },
}

e = html.escape


def reloj(g):
    return f'''<!-- ruta:reloj -->
    <div class="ruta-reloj" data-cierre="{g['cierre']}">
      <ol aria-label="Tiempo para el cierre"><li><b data-u="d">–</b><small>días</small></li><li><b data-u="h">–</b><small>horas</small></li><li><b data-u="m">–</b><small>min</small></li><li><b data-u="s">–</b><small>seg</small></li></ol>
      <span>{e(g['cierre_txt'])}</span>
    </div>
    <!-- /ruta:reloj -->'''


def camino(g):
    logros = ''.join(f'<li data-logro="{k}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">{ICONOS[k]}</svg><b>{e(n)}</b><span>{e(d)}</span></li>' for k, n, d in LOGROS)
    etapas = ''
    for k, t, cuando, desc, como in g['etapas']:
        etapas += f'''
      <li class="ruta-etapa" data-id="{k}">
        <button type="button" class="ruta-ok" aria-pressed="false" aria-label="Ya lo hice: {e(t)}">{CHECK}</button>
        <div><p class="ruta-cuando">{e(cuando)}</p><h3>{e(t)}</h3><p>{e(desc)}</p>
          <details><summary>Cómo se hace</summary><div class="ruta-como">{como}</div></details></div>
        <span class="ruta-gana">+10</span>
      </li>'''
    t, cuando, desc = g['meta']
    etapas += f'''
      <li class="ruta-etapa meta"><span class="ruta-ok" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2l3 7h7l-5.5 4.5 2 7.5L12 16.5 5.5 21l2-7.5L2 9h7z"/></svg></span>
        <div><p class="ruta-cuando">{e(cuando)}</p><h3>{e(t)}</h3><p>{e(desc)}</p></div></li>'''
    return f'''<!-- ruta:camino -->
    <div class="ruta-panel">
      <div class="ruta-marcador">
        <div class="ruta-anillo"><svg viewBox="0 0 120 120" aria-hidden="true"><circle class="fondo" cx="60" cy="60" r="52"/><circle class="lleno" cx="60" cy="60" r="52"/></svg><b>0 %</b></div>
        <div class="ruta-nivel"><small>Tu nivel</small><strong>Curioso</strong><p>Palomea tu primera etapa para arrancar.</p><span class="ruta-pts"><b>0</b> puntos</span></div>
      </div>
      <div class="ruta-logros"><h3>Tus logros</h3><ul>{logros}</ul></div>
    </div>
    <ol class="ruta-camino">{etapas}
    </ol>
    <p class="ruta-nota">Toca el círculo de cada etapa cuando la termines. Tu avance se guarda en este celular o computadora.</p>
    <!-- /ruta:camino -->'''


def reto(g):
    pregs = ''
    for i, (p, ops, ok, porque) in enumerate(g['reto']):
        botones = ''.join(f'<button type="button" data-op="{j}">{e(o)}</button>' for j, o in enumerate(ops))
        pregs += f'''
        <fieldset class="reto-preg" data-ok="{ok}"><legend><small>Pregunta {i + 1} de {len(g['reto'])}</small>{e(p)}</legend>
          <div class="reto-ops">{botones}</div>
          <p class="reto-porque">{porque}</p></fieldset>'''
    wa = 'https://wa.me/?text=' + urllib.parse.quote(f"Voy por {g['beca']}. Esta guía trae requisitos, fechas, tu ruta paso a paso y un reto de 5 preguntas: {g['url']}")
    return f'''<!-- ruta:reto -->
  <section class="section" id="reto" aria-labelledby="h-reto">
    <div class="section-head">
      <div class="section-eyebrow">Reto</div>
      <h2 class="section-title" id="h-reto">¿Qué tanto sabes <em>de la beca?</em></h2>
      <p class="section-lede">Cinco preguntas rápidas. Cada respuesta te explica el porqué y, al final, puedes retar a quien va contigo.</p>
    </div>
    <div class="reto-grid">
      <div class="reto">
        <div class="reto-barra" aria-hidden="true"></div>{pregs}
        <div class="reto-nav"><button type="button" class="reto-btn reto-sig">Siguiente pregunta</button></div>
        <div class="reto-fin" aria-live="polite">
          <p class="reto-score">0<span> de {len(g['reto'])}</span></p>
          <h3>¡Listo!</h3><p class="reto-msj"></p>
          <div class="acciones"><a class="reto-btn wa" data-comparte="wa" href="{wa}" target="_blank" rel="noopener">Retar a un amigo</a><button type="button" class="reto-btn suave reto-otra">Intentar otra vez</button></div>
        </div>
      </div>
      <aside class="pasala" aria-labelledby="h-pasala">
        <div>
          <h3 id="h-pasala">Pásasela a quien va contigo.</h3>
          <p>Prepararse en equipo es más fácil. Mándale la guía a tu amigo, a tu grupo o a tu maestro.</p>
          <ul><li>Su propia ruta, paso a paso</li><li>Requisitos y fechas en un solo lugar</li><li>El reto para ver quién sabe más</li></ul>
        </div>
        <div class="acciones">
          <a class="reto-btn wa" data-comparte="wa" href="{wa}" target="_blank" rel="noopener">Mandar por WhatsApp</a>
          <button type="button" class="reto-btn" data-comparte="nativo">Compartir</button>
          <button type="button" class="reto-btn suave" data-comparte="copiar">Copiar liga</button>
        </div>
      </aside>
    </div>
  </section>
  <!-- /ruta:reto -->
'''


def poner(s, nombre, nuevo, antes_de=None, reemplaza=None):
    marca = re.compile(r'[ \t]*<!-- ruta:%s -->.*?<!-- /ruta:%s -->\n?' % (nombre, nombre), re.S)
    if marca.search(s):
        return marca.sub(lambda m: '    ' + nuevo.lstrip() + '\n', s, count=1)
    if reemplaza:
        m = re.search(reemplaza, s, re.S); assert m, nombre
        return s[:m.start()] + nuevo + s[m.end():]
    i = s.index(antes_de)
    return s[:i] + nuevo + s[i:]


for clave, g in GUIAS.items():
    ruta = os.path.join(RAIZ, g['archivo'])
    s = open(ruta, encoding='utf-8').read()
    # Estilos y script
    if 'ruta/ruta.css' not in s:
        s = s.replace('</head>', f'<link rel="stylesheet" href="{g["css"]}?v=1">\n</head>', 1)
    if 'ruta/ruta.js' not in s:
        s = s.replace('</body>', f'<script src="{g["js"]}?v=1" defer></script>\n</body>', 1)
    # Reloj debajo del texto de días que faltan
    if '<!-- ruta:reloj -->' in s:
        s = poner(s, 'reloj', reloj(g))
    else:
        i = s.index('</p>', s.index('<p class="ldm-cuenta" id="ldmCuenta">')) + 4
        s = s[:i] + '\n    ' + reloj(g) + s[i:]
    # Sección de pasos → tu ruta
    s = re.sub(r'<section class="section" id="pasos" aria-labelledby="h-pasos"[^>]*>',
               f'<section class="section" id="pasos" aria-labelledby="h-pasos" data-ruta="{clave}" data-beca="{e(g["beca"])}" data-url="{g["url"]}">', s, count=1)
    s = re.sub(r'(<h2 class="section-title" id="h-pasos">)[^\n]*?</h2>',
               r'\1Tu ruta, <em>paso a paso.</em></h2>\n      <p class="section-lede">Estas son las etapas en orden. Palomea las que ya hiciste, abre «Cómo se hace» en las que te faltan y gana puntos y logros.</p>', s, count=1)
    s = re.sub(r'(<h2 class="section-title" id="h-pasos">Tu ruta, <em>paso a paso\.</em></h2>\n      <p class="section-lede">[^<]*</p>)(\n      <p class="section-lede">[^<]*</p>)+', r'\1', s)
    if '<!-- ruta:camino -->' in s:
        s = poner(s, 'camino', camino(g))
    else:
        s = poner(s, 'camino', camino(g), reemplaza=r'<ol class="ldm-pasos">.*?</ol>')
    # Reto antes de «¿Te quedó una duda?»
    if '<!-- ruta:reto -->' in s:
        s = poner(s, 'reto', reto(g).strip())
    else:
        s = poner(s, 'reto', reto(g), antes_de='<section class="section" id="dudas"')
    open(ruta, 'w', encoding='utf-8').write(s)
    print('listo', g['archivo'])
