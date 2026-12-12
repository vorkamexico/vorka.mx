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
            ('¿En qué campus estudian los becarios Gallagher de México?', ['Monterrey o Ciudad de México', 'En el campus que elijas', 'Campus Monterrey'], 2,
             '<b>Campus Monterrey.</b> En México todos los becarios Gallagher estudian ahí.'),
            ('¿En qué idioma contestas la solicitud de México?', ['Solo en inglés', 'En español', 'En inglés y en español'], 1,
             '<b>En español.</b> La solicitud del programa de México está en español y puedes contestarla en español.'),
            ('¿Puedes tener la Beca Gallagher y otra beca?', ['No, salvo premios por mérito', 'Sí, cualquier otra', 'Solo otra beca del Tec'], 0,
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
            ('¿Qué promedio de prepa necesitas?', ['90 o más', '85 o más', '95 o más'], 0,
             '<b>Promedio acumulado de 90/100 o más</b> en preparatoria.'),
            ('¿Cuándo cierra el registro para la mayoría de los programas?', ['12 de febrero de 2027', '26 de febrero de 2027', '28 de mayo de 2027'], 1,
             '<b>26 de febrero de 2027.</b> Ciencias de la Salud cierra antes, el 12 de febrero, y los resultados salen el 28 de mayo.'),
            ('¿Cuánto cuesta postularte?', ['$1,400', 'Depende del campus', 'Nada'], 2,
             '<b>Nada.</b> El Tec de Monterrey indica que el proceso de selección es sin costo.'),
            ('¿Qué te piden para comprobar tu liderazgo social?', ['Diplomas de cursos', 'Evidencia de proyectos de impacto comunitario', 'Tu promedio de secundaria'], 1,
             '<b>Evidencia comprobable:</b> fotos, reportes, testimonios o cifras de tu participación en proyectos de impacto comunitario.'),
        ],
    },
    'zaber': {
        'archivo': 'oleynickhdz/becas/fundacion-zaber/index.html',
        'css': '../ruta/ruta.css', 'js': '../ruta/ruta.js',
        'url': 'https://vorka.mx/oleynickhdz/zaber',
        'beca': 'la Beca ZABER',
        'grupo': False,
        'cierre': '2027-02-28T23:59:00-06:00', 'cierre_txt': 'para el cierre: 28 de febrero de 2027, 23:59 h (hora de Monterrey)',
        'etapas': [
            ('perfil', 'Revisa que cumples el perfil', 'Hoy', 'Mexicano, soltero, 21 años o menos, promedio de 90 o más y necesidad económica comprobable.',
             '<p>Marca la lista de requisitos de esta página y revisa la lista de carreras no elegibles en las bases. En el Tec incluye, entre otras, Médico Cirujano, Nutrición, Arte Digital, Diseño y Comunicación.</p>'),
            ('paa', 'Saca 1,360 en el Tec o 1,300 en la UDEM', 'Antes de tu admisión', 'La PAA es el examen de admisión de las dos universidades.',
             '<p>Practica por sección y con tiempo real hasta que tus simulacros pasen la meta con margen. <a href="https://vorka.mx/simulador-paa/tec-de-monterrey/">Practica la PAA</a>.</p>'),
            ('admision', 'Queda admitido en el Tec (Campus Monterrey) o en la UDEM', 'Antes de postularte', 'Con ZABER eliges una sola universidad.',
             '<p>Solo puedes enviar una solicitud: decide desde ahora a cuál vas y sigue su proceso de admisión.</p>'),
            ('apoyo', 'Pide apoyo financiero en tu universidad', 'Recomendado antes del 15 de enero', 'Solicitud de beca o Ayuda Financiera en la universidad que elegiste, con su estudio socioeconómico.',
             '<p>Tip del Tec: en su página de becas externas pide además haber hecho tu solicitud de Líderes del Mañana en Campus Monterrey, así que puedes aprovechar el mismo proceso. <a href="/oleynickhdz/ldm">Ver la guía de Líderes del Mañana</a>.</p>'),
            ('documentos', 'Junta tus documentos', 'Con semanas de anticipación', 'Kárdex, identificación, comprobantes, foto reciente y dos cartas de recomendación.',
             '<p>Te piden: formulario de solicitud, comprobante de admisión, comprobante de solicitud de beca, kárdex de prepa, identificación oficial, comprobante de domicilio, dos cartas de recomendación (un profesor y tus actividades), carta de autorización de datos, recibo de nómina o carta de ingresos y foto reciente.</p>'),
            ('video', 'Graba tu video', 'Antes de postularte', 'De máximo 3 minutos.',
             '<p>Cuenta quién eres, qué has hecho y qué cambiaría con la beca. Grábalo con buena luz y buen audio, y pide que alguien lo vea antes de subirlo.</p>'),
            ('enviar', 'Postúlate en línea', 'Antes del 28 de febrero, 23:59 h', 'Formulario y documentos en el sitio de la fundación, en hora de Monterrey.',
             '<p><a href="https://fundacionzaber.org/postulate/" target="_blank" rel="noopener">Ir a la postulación oficial</a>. Revisa todo antes de enviar.</p>'),
        ],
        'meta': ('La meta', '17 de mayo de 2027', 'Entre marzo y mayo hay validación, revisión de perfil, entrevista individual y panel. Los resultados salen el 17 de mayo.'),
        'reto': [
            ('¿Cuántos puntos de PAA pide ZABER para el Tec?', ['1,300', '1,360', '1,400'], 1,
             '<b>1,360 en el Tec</b> y 1,300 en la UDEM.'),
            ('¿Puedes postularte al Tec y a la UDEM al mismo tiempo?', ['No, eliges una', 'Sí, a las dos', 'Solo si vives en Monterrey'], 0,
             '<b>No.</b> Con ZABER solo envías una solicitud y eliges una universidad.'),
            ('¿La beca cubre hospedaje y comida en Monterrey?', ['Sí, todo', 'Solo el primer año', 'No'], 2,
             '<b>No.</b> Cubre colegiatura, seguros, computadora, formación y parte de la titulación, pero no comida, hospedaje ni gastos personales.'),
            ('¿Cuánto puede durar tu video?', ['Máximo 1 minuto', 'Máximo 3 minutos', 'Máximo 10 minutos'], 1,
             '<b>Máximo 3 minutos.</b>'),
            ('¿Cuándo cierra la convocatoria?', ['28 de febrero de 2027', '15 de enero de 2027', '17 de mayo de 2027'], 0,
             '<b>28 de febrero de 2027, 23:59 h.</b> El 15 de enero es la fecha recomendada para terminar tu solicitud de apoyo y el 17 de mayo salen los resultados.'),
        ],
        'mentoria': {
            'trabajo': ['Tus cartas de recomendación', 'Tu video de 3 minutos', 'Tu plan para la PAA', 'Tu entrevista y el panel'],
            'consultoria': ('$600 · 40 min', 'consultoria_ldm', '$1,400'), 'origen': 'zaber',
        },
    },
    'tecmilenio': {
        'archivo': 'oleynickhdz/becas/tecmilenio-becas-con-proposito/index.html',
        'css': '../ruta/ruta.css', 'js': '../ruta/ruta.js',
        'url': 'https://vorka.mx/oleynickhdz/tecmilenio',
        'beca': 'Becas con Propósito de Tecmilenio',
        'grupo': False,
        'cierre': '2027-04-20T23:59:00-06:00', 'cierre_txt': 'para el cierre del registro: 20 de abril de 2027',
        'etapas': [
            ('perfil', 'Revisa que cumples el perfil', 'Hoy', 'Mexicano y viviendo en México, promedio de 87 o más y necesitar la beca del 100%.',
             '<p>Marca la lista de requisitos de esta página. Si ya eres alumno de Tecmilenio en profesional no puedes aplicar; si terminas la prepa en Tecmilenio, sí.</p>'),
            ('proyecto', 'Ten listo tu proyecto de impacto', 'Antes de registrarte', 'Un proyecto o idea de impacto positivo en tu comunidad que lo compruebe.',
             '<p>Si todavía no lo tienes, empieza con la <a href="/oleynickhdz/proyecto-social/#guia">guía para hacer un proyecto social</a> o encuentra una idea con <a href="https://vorka.mx/que-proyecto-social/">¿Qué proyecto social hago?</a>.</p>'),
            ('formulario', 'Llena el formulario una sola vez', 'Antes del 20 de abril', 'No se puede reenviar.',
             '<p>Revisa cada dato antes de enviar. En máximo 7 días hábiles te contactan (lada 81) para validar tu información. <a href="https://bcp.tecmilenio.mx/" target="_blank" rel="noopener">Ir al registro oficial</a>.</p>'),
            ('examen', 'Presenta el examen de postulación', 'Después del formulario', 'Razonamiento verbal y matemático.',
             '<p>Entrena con el simulador de la sección de <a href="#recursos">recursos</a>: practica por tema y con tiempo real.</p>'),
            ('videos', 'Entrega videos, recomendación y documentos', 'Después del examen', 'Y haz el estudio socioeconómico.',
             '<p>Pide tu recomendación con tiempo. En tus videos cuenta tu proyecto y por qué necesitas la beca.</p>'),
            ('entrevista', 'Examen de inglés y entrevista final', 'Última etapa', 'El examen de inglés es de ubicación.',
             '<p>El proceso es personal: si recibes ayuda de personal de Tecmilenio te descartan. Ensaya tu entrevista con alguien de confianza.</p>'),
        ],
        'meta': ('La meta', '15 de junio de 2027', 'Ese día se publican los resultados.'),
        'reto': [
            ('¿Qué promedio mínimo pide Becas con Propósito?', ['80', '87', '90'], 1,
             '<b>87 de 100</b> en bachillerato, y el mismo 87 para mantener la beca.'),
            ('¿Puedes estudiar en línea con la beca?', ['No, solo presencial', 'Solo la prepa', 'Sí'], 2,
             '<b>Sí.</b> La modalidad Profesional Ejecutivo es en línea o híbrida y también está cubierta al 100%.'),
            ('¿Puede ayudarte alguien de Tecmilenio con tu postulación?', ['No, te descartan', 'Sí, en el formulario', 'Sí, con los videos'], 0,
             '<b>No.</b> El proceso es personal y si recibes ayuda de personal de Tecmilenio te descartan.'),
            ('¿Cuántas veces puedes enviar el formulario?', ['Dos', 'Una', 'Las que quieras'], 1,
             '<b>Una.</b> Llénalo una sola vez y con cuidado: no se puede reenviar.'),
            ('¿Qué te comprometes a hacer a cambio de la beca?', ['Trabajar en Tecmilenio', 'Nada', 'Desarrollar tu proyecto de impacto y apoyar después a otros'], 2,
             '<b>Desarrollar tu proyecto de impacto</b> y apoyar después a personas en tu misma situación.'),
        ],
        'mentoria': {
            'trabajo': ['Tu proyecto de impacto', 'Tus videos de postulación', 'Razonamiento para el examen', 'Tu entrevista final'],
            'consultoria': ('$600 · 40 min', 'consultoria_ldm', '$1,400'), 'origen': 'tecmilenio',
        },
    },
}
GUIAS['gallagher']['mentoria'] = {
    'trabajo': ['Tus cuatro ensayos cortos', 'Quién te escribe la carta de referencia', 'Tu plan rumbo a los 1,400 puntos', 'Tu calendario con el Tec y la fundación'],
    'consultoria': ('$600 · 40 min', 'consultoria_ldm', '$1,400'), 'origen': 'gallagher',
}
PREMIO = {'codigo': 'RETOBECA10', 'liga': 'https://vorka.mx/tienda/?cupon=RETOBECA10#examenes', 'texto': '10 % en el simulador PAA'}
AGENDA = 'https://os.vorka.mx/agendar/oleynickhdz'
ICO_MT = ['<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',
          '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/>',
          '<path d="M3 3v18h18"/><path d="M7 15l4-4 3 3 5-6"/>',
          '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>']

e = html.escape


def mentoria(g):
    m = g['mentoria']; o = m['origen']
    trabajo = ''.join(f'<li><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">{ICO_MT[i]}</svg>{e(t)}</li>' for i, t in enumerate(m['trabajo']))
    pc, sc, normal = m['consultoria']
    ses = [('mentoria', 'Mentoría mensual', '$900/mes · 45 min', 'Te acompaño en cada etapa de tu postulación.', True),
           ('express', 'Asesoría Express', '$300 · 20 min', 'Para resolver una duda puntual.', False),
           (sc, 'Consultoría', pc, 'Revisión a fondo de tu postulación en una sola sesión. Precio especial por ir por una beca.', False)]
    tarjetas = ''.join(f'''
          <a class="mc-ses{' r' if rec else ''}" href="{AGENDA}?s={s}&amp;o={o}" target="_blank" rel="noopener">{'<span class="mc-rec">La que recomiendo</span>' if rec else ''}<b>{n}</b><em>{'<s>' + e(normal) + '</s> ' if s == sc and normal else ''}{e(p)}</em><span>{e(d)}</span><i aria-hidden="true">→</i></a>''' for s, n, p, d, rec in ses)
    return f'''<!-- ruta:mentoria -->
    <div class="mc">
      <div class="mc-izq">
        <span class="ldm-sello">★ Súper recomendado</span>
        <h2 id="h-ment">Prepárate <span>conmigo.</span></h2>
        <p>Tu promedio abre la puerta; tu historia te distingue. En la mentoría preparamos juntos:</p>
        <ul class="mc-trabajo">{trabajo}</ul>
      </div>
      <div class="mc-der">
        <p class="mc-eti">Elige tu sesión</p>{tarjetas}
        <div class="mc-como"><span>Eliges día y hora</span><span>Pagas por transferencia</span><span>Subes tu comprobante</span><span>Te llega tu liga de Meet</span></div>
        <p class="mc-nota">De lunes a viernes, con al menos 48 horas de anticipación.</p>
      </div>
    </div>
    <!-- /ruta:mentoria -->'''


def reloj(g):
    return f'''<!-- ruta:reloj -->
    <div class="ruta-reloj" data-cierre="{g['cierre']}">
      <ol aria-label="Tiempo para el cierre"><li><b data-u="d">–</b><small>días</small></li><li><b data-u="h">–</b><small>horas</small></li><li><b data-u="m">–</b><small>min</small></li><li><b data-u="s">–</b><small>seg</small></li></ol>
      <span>{e(g['cierre_txt'])}</span>
    </div>
    <!-- /ruta:reloj -->'''


def camino(g):
    lista = [(k, 'En el canal', 'Te uniste al canal de avisos') if k == 'grupo' and not g.get('grupo', True) else (k, n, d) for k, n, d in LOGROS]
    logros = ''.join(f'<li data-logro="{k}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">{ICONOS[k]}</svg><b>{e(n)}</b><span>{e(d)}</span></li>' for k, n, d in lista)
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
      <p class="section-lede">Cinco preguntas rápidas. Cada respuesta te explica el porqué. Si contestas las cinco bien, te ganas {PREMIO['texto']}.</p>
    </div>
    <div class="reto-grid">
      <div class="reto" data-premio="{PREMIO['codigo']}" data-premio-liga="{PREMIO['liga']}">
        <div class="reto-barra" aria-hidden="true"></div>{pregs}
        <div class="reto-nav"><button type="button" class="reto-btn reto-sig">Siguiente pregunta</button></div>
        <div class="reto-fin" aria-live="polite">
          <p class="reto-score">0<span> de {len(g['reto'])}</span></p>
          <h3>¡Listo!</h3><p class="reto-msj"></p>
          <div class="reto-premio" hidden><b>Te ganaste {PREMIO['texto']}</b><span>Usa este código al pagar:</span><code></code><a class="reto-btn" href="{PREMIO['liga']}">Usar mi descuento</a></div>
          <div class="acciones"><a class="reto-btn wa" data-comparte="wa" href="{wa}" target="_blank" rel="noopener">Retar a un amigo</a><button type="button" class="reto-btn suave reto-otra">Intentar otra vez</button></div>
        </div>
      </div>
      <aside class="pasala" aria-labelledby="h-pasala">
        <div>
          <h3 id="h-pasala">Pásasela a quien va contigo.</h3>
          <p>Prepararse en equipo es más fácil. Mándale la guía a tu amigo, a tu grupo o a tu maestro.</p>
          <ul><li>Su propia ruta, paso a paso</li><li>Requisitos y fechas en un solo lugar</li><li>El reto para ver quién sabe más</li></ul>
          <p class="pasala-premio"><b>Contesta las 5 bien y te ganas {PREMIO['texto']}.</b> Y tu amigo también, si las saca.</p>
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
    V = 4
    s = re.sub(r'<link rel="stylesheet" href="[./a-z]*ruta/ruta\.css\?v=\d+">\n', '', s)
    s = re.sub(r'<script src="[./a-z]*ruta/ruta\.js\?v=\d+" defer></script>\n', '', s)
    s = s.replace('</head>', f'<link rel="stylesheet" href="{g["css"]}?v={V}">\n</head>', 1)
    s = s.replace('</body>', f'<script src="{g["js"]}?v={V}" defer></script>\n</body>', 1)
    # Mentoría más ligera: sesiones para elegir y cómo agendar en una línea
    if g.get('mentoria'):
        if '<!-- ruta:mentoria -->' in s:
            s = poner(s, 'mentoria', mentoria(g))
        else:
            s = poner(s, 'mentoria', mentoria(g), reemplaza=r'<div class="ldm-mentor">.*?</ol>\s*</div>(?=\s*</section>)')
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
