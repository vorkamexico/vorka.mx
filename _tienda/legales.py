# Vorka México · páginas legales de la tienda (y de Cupo: /legal/cupo/, /legal/cupo/privacidad/, /legal/cupo/privacidad-asistentes/): /legal/terminos/, /legal/reembolsos/, /legal/creadores/ y Brindi:
# /legal/brindi/ (condiciones), /legal/brindi/privacidad/ (clientes) y /legal/brindi/privacidad-invitados/ (invitados)
# Cuentas: /legal/cuentas/ (condiciones) y /legal/cuentas/privacidad/
# Clara: /legal/clara/ (condiciones) y /legal/clara/privacidad/
# Vuelve: /legal/vuelve/ (condiciones), /legal/vuelve/privacidad/ (negocios) y /legal/vuelve/privacidad-clientes/ (clientes de cada negocio)
# Agenda: /legal/agenda/ (condiciones) y /legal/agenda/privacidad/ (negocios). El aviso para los clientes de cada negocio vive
# en la app (agenda.vorka.mx/citas/privacidad-clientes, repo vorka-os) porque se enlaza desde cada reserva.
# Uso: python3 _tienda/legales.py   (desde la raíz del repo). Mismo diseño que /privacidad.
import os, re, sys
RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
sys.path.insert(0, os.path.join(RAIZ, '_sitio'))
from partes import cabeza, nav, pie, v_metal

ACTUALIZADO = '15 de octubre de 2026'
ACTUALIZADO_BRINDI = '24 de octubre de 2026'
ACTUALIZADO_CUPO = '6 de diciembre de 2026'
ACTUALIZADO_VUELVE = '20 de octubre de 2026'
ACTUALIZADO_CUENTAS = '22 de octubre de 2026'
ACTUALIZADO_VENDE = '24 de octubre de 2026'
ACTUALIZADO_AGENDA = '26 de octubre de 2026'
ACTUALIZADO_BRILLO = '16 de noviembre de 2026'
ACTUALIZADO_CLARA = '17 de diciembre de 2026'
RESPONSABLE = 'Brandon Oleynick Hernández, persona física que opera bajo el nombre comercial Vorka México'
DOMICILIO = 'Nuevo León #305, Col. Alameda, C.P. 38050, Celaya, Guanajuato, México'

# Reutiliza los estilos del aviso de privacidad (índice lateral, apartados numerados)
privacidad = open(os.path.join(RAIZ, 'privacidad', 'index.html'), encoding='utf-8').read()
ESTILO = re.search(r'<style>.*?</style>', privacidad, re.S).group(0)


def pagina(ruta, titulo, titulo_html, lead, etiqueta, apartados, aplica='Aplica a vorka.mx/tienda', migas=None, actualizado=ACTUALIZADO):
    indice = ''.join(f'<li><a href="#{a}"><span>{i:02d}</span>{t}</a></li>' for i, (a, t, _) in enumerate(apartados, 1))
    cuerpo = ''.join(f'<section class="apartado" id="{a}"><h2><span class="n">{i:02d}</span>{t}</h2>{html}</section>' for i, (a, t, html) in enumerate(apartados, 1))
    return (cabeza(f'{titulo} · Vorka México', lead, ruta, extra=ESTILO) + nav() + f'''<main id="contenido">
<section class="cabecera">
  {v_metal('v-fondo', 'gl', oscuro=False)}
  <div class="marco">
    <div class="migas"><a href="/">Inicio</a><span>/</span>{migas or '<a href="/tienda/">Tienda</a>'}<span>/</span><span>{titulo}</span></div>
    <span class="etiqueta">{etiqueta}</span>
    <h1 class="h1" style="margin-top:18px">{titulo_html}</h1>
    <p class="lead">{lead}</p>
    <div class="vigencia"><span>Última actualización: {actualizado}</span><span>{aplica}</span></div>
  </div>
</section>
<section class="sec pegada">
  <div class="marco priv">
    <nav aria-label="Contenido"><b>Contenido</b><ol>{indice}</ol></nav>
    <div class="texto-aviso">{cuerpo}</div>
  </div>
</section>
</main>
''' + pie() + '</body>\n</html>\n')

def li(*xs):
    return '<ul>' + ''.join(f'<li><span>{x}</span></li>' for x in xs) + '</ul>'

TERMINOS = [
    ('quien', 'Quién vende', f'<p>Los productos de la tienda en vorka.mx/tienda los vende {RESPONSABLE} (en adelante, “Vorka”), con domicilio en {DOMICILIO}. Contacto: <a href="mailto:hola@vorka.mx">hola@vorka.mx</a> y WhatsApp +52 81 1780 4869.</p><p>Al comprar aceptas estos términos, la <a href="/legal/reembolsos/">política de reembolsos</a> y el <a href="/privacidad/">aviso de privacidad</a>.</p>'),
    ('productos', 'Qué vendemos', '<p>Productos digitales descargables (guías, cuadernos de trabajo, plantillas, calculadoras y materiales similares). En la página de cada producto se describe qué incluye, en qué formato viene cada archivo y qué programas necesitas para abrirlo.</p><p>No se envía nada físico.</p>'),
    ('precios', 'Precios y pago', li(
        'Los precios están en pesos mexicanos (MXN) e incluyen los impuestos aplicables. El precio que pagas es el que aparece al momento de comprar.',
        'Puedes pagar con tarjeta de crédito o débito, o en efectivo en OXXO. Los pagos los procesa Stripe; Vorka no recibe ni guarda los datos de tu tarjeta.',
        'Si pagas en OXXO, tu compra se confirma cuando el pago se refleja. La referencia de OXXO vence a los 3 días; si no se paga, la orden se cancela sin cargo.',
        'Podemos corregir errores evidentes de precio. Si ya pagaste un precio equivocado a tu favor, respetamos tu compra.')),
    ('entrega', 'Entrega', li(
        'Al confirmarse el pago te enviamos un correo con un enlace para descargar tus archivos. Revisa también spam o promociones.',
        'El enlace funciona durante 7 días y permite descargar cada archivo hasta 10 veces. Si vence, pide uno nuevo en <a href="/descargas/reenviar">vorka.mx/descargas/reenviar</a> con el correo de tu compra.',
        'Es tu responsabilidad escribir bien tu correo al comprar. Si te equivocaste, escríbenos con tu número de orden y lo corregimos.')),
    ('puntos', 'Programa de puntos Vorka', li(
        'Cualquier persona mayor de edad puede crear gratis una cuenta de puntos con su correo en <a href="/tienda/puntos/">vorka.mx/tienda/puntos</a> y recibir una liga personal para recomendar productos de la tienda. Tu cuenta se usa desde la app “Puntos Vorka” (<a href="/tienda/cuenta/">vorka.mx/tienda/cuenta</a>), que puedes agregar a la pantalla de inicio de tu celular. Para entrar usas tu correo y la contraseña que creas; si la olvidas, te enviamos a tu correo un código de 6 dígitos para crear otra (vence en 15 minutos y sirve una sola vez).',
        'Quien compra con tu liga o escribe tu código al pagar recibe el descuento por recomendación del apartado <a href="#descuentos">Descuentos</a>. Tus puntos se calculan con el porcentaje de tu nivel sobre lo que efectivamente se pagó, ya con ese descuento.',
        'Por cada compra pagada que entre con tu liga ganas en puntos un porcentaje de lo que se pagó por productos de Vorka México (después de descuentos y con IVA incluido; los productos de creadores no dan puntos). No cuentan las compras hechas con tu mismo correo. La persona que llega con tu liga tiene 30 días para comprar.',
        '<b>Niveles.</b> El porcentaje depende de tu nivel, que se calcula con tus compras con tu liga del semestre (enero a junio y julio a diciembre, en hora del centro de México) que no se reembolsaron: Inicial 10% (de 0 a 2 compras), Bronce 15% (desde 3), Plata 20% (desde 10), Oro 25% (desde 25) y Diamante 30% (desde 50). Cada compra usa el porcentaje del nivel que tenías antes de ella. Al empezar cada semestre todas las cuentas vuelven a Inicial; los puntos que ya ganaste no cambian.',
        '<b>Puntos extra.</b> Una compra con tu liga suma 10 puntos porcentuales más a tu nivel (con un máximo de 40% en total) si incluye: (a) un producto con una promoción de puntos extra vigente el día del pago (las anunciamos en la app con sus fechas, en hora del centro de México, y aplican para todos), o (b) un producto que tú nos sugeriste desde la app y que Vorka aceptó y ligó a esa sugerencia, en compras pagadas después de aceptarla. Se cuentan una vez por compra y no se acumulan entre sí. Enviar una sugerencia no obliga a Vorka a crear el producto ni le da derechos sobre él a quien la envía; Vorka decide qué sugerencias acepta.',
        '<b>Suscripciones.</b> Si alguien contrata con tu liga una suscripción (por ejemplo, Vuelve), ganas puntos con el porcentaje de tu nivel sobre el primer pago, como en cualquier compra; las renovaciones no dan puntos. Las suscripciones contratadas con tu liga antes del 1 de noviembre de 2026 conservan la regla anterior: puntos en sus renovaciones pagadas hasta completar 12 pagos, con el porcentaje de tu nivel en ese momento, sin subir tu nivel.',
        'Cada punto equivale a $1 MXN de descuento en productos de Vorka México (no en productos de creadores). Se usan al pagar, con el mismo correo de tu cuenta; siempre se cobra al menos $10 MXN por compra.',
        'Si una compra hecha con tu liga se reembolsa o se desconoce el cargo, se descuentan exactamente los puntos que te dio. Si se reembolsa una compra en la que usaste puntos, te los regresamos.',
        '<b>Metas y logros.</b> Las metas y los logros son reconocimiento dentro de la app: no dan puntos ni descuentos adicionales.',
        '<b>Top del mes (opcional).</b> Solo apareces si lo activas en la app. Se muestra tu nombre y la inicial de tu apellido (por ejemplo, “Ana L.”) y tu número de compras del mes a las demás cuentas del programa; puedes desactivarlo cuando quieras.',
        '<b>Avisos.</b> Las notificaciones en tu celular son opcionales: las activas y desactivas en la app o en tu navegador. Además te avisamos en la app, y por correo cuando ganas puntos o aceptamos tu sugerencia.',
        '<b>Visitas a tu liga.</b> Para mostrarte cuántas personas abrieron tu liga contamos una visita por persona al día. No guardamos la dirección IP: solo una huella cifrada que cambia cada día y no permite identificar ni seguir a nadie.',
        'Podemos cancelar puntos obtenidos con engaños (compras falsas, spam o suplantación). Si cambiamos o terminamos el programa, te avisaremos con al menos 30 días para que uses tus puntos.',
        'Vorka puede acordar por escrito condiciones adicionales con participantes específicos del programa; esas condiciones solo aplican a quienes las firman.')),
    ('descuentos', 'Descuentos: 5 % por recomendación, códigos y cupones de regalo', li(
        '<b>Un solo campo de código.</b> Al comprar puedes escribir un código de descuento o el código de la persona que te recomendó. Antes de pagar te mostramos qué descuento se aplica y por qué. Si el código no existe, no está vigente o no aplica a tu compra, puedes comprar sin él.',
        '<b>5&nbsp;% por recomendación.</b> Por ser parte del ecosistema Vorka, si compras con la liga de una persona del programa de puntos, o escribes su código, tienes 5&nbsp;% de descuento en tu primer pago de productos de Vorka México. En suscripciones (Vuelve, Agenda, Agenda + Vuelve, Vende Pro y Cuentas) aplica solo al primer cobro; las renovaciones se cobran a precio normal. En productos de pago único aplica a la compra hecha con esa liga o ese código. No aplica a productos de creadores ni cuando el correo de la compra es el mismo de la cuenta dueña del código.',
        '<b>FUNDADOR30.</b> 30&nbsp;% de descuento en los cobros de los primeros 3 meses de un plan mensual de Vuelve, Agenda, Agenda + Vuelve, Vende Pro o Cuentas. No aplica en planes anuales ni en pagos únicos. Es solo para los primeros 10 negocios de cada app que paguen con él; el paquete Agenda + Vuelve cuenta dentro de los 10 lugares de Agenda. El lugar se ocupa cuando se confirma el pago y no se libera si después cancelas o pides un reembolso. Desde el cuarto mes se cobra el precio vigente del plan. Vorka puede terminar este código en cualquier momento; las suscripciones que ya lo tienen conservan su descuento por los 3 meses.',
        '<b>Cupones de regalo.</b> Vorka México puede regalar cupones con un código del tipo REGALO-XXXX-XXXX, ya sea entregados en persona, por mensaje o por correo. Los cupones de regalo son transferibles: no están ligados a una persona ni a un correo, y cualquiera que tenga el código lo puede usar. Cada cupón indica su descuento (un porcentaje o un monto en pesos), en qué productos aplica (toda la tienda, una línea o un producto, siempre de Vorka México y nunca de creadores), su vigencia y cuántas veces se puede usar; el uso cuenta cuando se confirma el pago. En suscripciones aplica solo al primer cobro. Los cupones de regalo no tienen valor en efectivo, no se cambian por dinero ni por otro producto y no generan saldo: si el descuento de un cupón por monto es mayor que lo que pagas, lo que sobra se pierde, y antes de pagar te mostramos cuánto se aplica. Tampoco se acumulan con otros códigos ni con el 5&nbsp;% por recomendación. Si un cupón se usó, venció o fue cancelado por Vorka, ya no aplica; guárdalo como guardarías un billete: quien tenga el código lo puede usar.',
        '<b>No se acumulan.</b> El 5&nbsp;% por recomendación y los códigos de descuento no se suman entre sí: se aplica el mayor. Si llegaste con la liga de alguien, esa persona conserva los puntos de tu compra aunque se aplique otro código. En productos de pago único sí puedes usar tus propios puntos Vorka además del descuento. Siempre se cobra al menos $10 MXN por compra.',
        'Los descuentos se calculan sobre el precio con IVA incluido y se redondean al centavo. No se cambian por dinero ni se aplican a compras ya pagadas. Si se reembolsa una compra con descuento, se devuelve lo que efectivamente pagaste.')),
    ('licencia', 'Uso de los materiales', li(
        'Al comprar recibes una licencia personal, no exclusiva e intransferible para usar los materiales en tus propios proyectos, negocios u organizaciones.',
        'No puedes revender, compartir públicamente, subir a sitios de descarga ni distribuir los archivos, completos o en partes, ni presentarlos como propios.',
        'Si quieres usar los materiales con un grupo (por ejemplo, en un taller, una escuela o una empresa), escríbenos para una licencia de grupo.',
        'Los derechos de autor de los materiales son de Vorka o de sus autores.')),
    ('factura', 'Facturación', '<p>Si necesitas factura (CFDI), escríbenos a <a href="mailto:hola@vorka.mx">hola@vorka.mx</a> con tu número de orden y tus datos fiscales (RFC, nombre o razón social, régimen fiscal, código postal y uso del CFDI) dentro del mismo mes de tu compra. Las compras que no se facturan de forma individual se incluyen en la factura global.</p>'),
    ('garantia', 'Garantía y reembolsos', '<p>Si un archivo llega dañado o no abre, te lo reponemos. Las condiciones de reembolso están en la <a href="/legal/reembolsos/">política de reembolsos</a>.</p>'),
    ('responsabilidad', 'Alcance de los materiales', '<p>Los materiales son herramientas de orientación y aprendizaje. Los resultados dependen de cómo los apliques y de tu contexto; no constituyen asesoría legal, fiscal ni financiera personalizada.</p>'),
    ('cambios', 'Cambios y ley aplicable', '<p>Podemos actualizar estos términos; la versión vigente es la que aparece en esta página al momento de tu compra. Estos términos se rigen por las leyes de México, incluida la Ley Federal de Protección al Consumidor. Para cualquier queja puedes acudir a la Procuraduría Federal del Consumidor (Profeco).</p>'),
]

REEMBOLSOS = [
    ('regla', 'La regla general', '<p>Por tratarse de productos digitales que se entregan al momento, <b>no hay reembolso una vez que descargaste algún archivo</b> de tu compra.</p>'),
    ('sin-descargar', 'Si aún no descargaste nada', '<p>Si no has descargado ningún archivo, puedes pedir el reembolso dentro de los 5 días hábiles siguientes a tu compra. Escríbenos a <a href="mailto:hola@vorka.mx">hola@vorka.mx</a> con tu número de orden. Al reembolsarse, tu enlace de descarga se desactiva.</p>'),
    ('acceso', 'Simulador PAA y productos de acceso', li(
        'En los productos que se usan en línea en lugar de descargarse (como el <a href="/simulador-paa/">Simulador PAA</a>), usarlos cuenta igual que descargar: <b>no hay reembolso una vez que empezaste un simulacro, un examen o una práctica</b>, aunque no lo termines.',
        'Si aún no lo has usado, puedes pedir el reembolso dentro de los 5 días hábiles siguientes a tu compra, como en el punto anterior. Al reembolsarse, el acceso se cierra.',
        'Si algo del simulador falla y no te deja usarlo, escríbenos: lo resolvemos o te devolvemos tu dinero.')),
    ('reposicion', 'Garantía de reposición', li(
        'Si un archivo llega dañado, incompleto o no abre en los programas indicados en la página del producto, te lo reponemos sin costo.',
        'Escríbenos con tu número de orden y una captura del error. Si no podemos resolverlo, te devolvemos tu dinero.')),
    ('cargos', 'Cobros duplicados o no reconocidos', '<p>Si ves un cobro duplicado o que no reconoces, escríbenos antes de levantar una aclaración con tu banco: lo revisamos y, si procede, lo devolvemos de inmediato. Si se inicia un contracargo, el acceso a la compra se suspende mientras se resuelve.</p>'),
    # BORRADOR (nov 2026): suscripciones a apps de creadores. Brandon debe revisarlo antes de publicar.
    ('suscripciones', 'Suscripciones a apps de creadores', li(
        'Algunas apps de la tienda las crea y las opera un creador y se venden por suscripción mensual o anual. Vorka México cobra la suscripción; el creador da el servicio y su soporte.',
        'Cancelas cuando quieras en <a href="/tienda/suscripcion">vorka.mx/tienda/suscripcion</a> con el correo de tu compra. Tu acceso sigue hasta el final del periodo que ya pagaste y no se hacen cobros nuevos.',
        'Si pagaste un plan anual y cancelas dentro de los 10 días naturales siguientes al primer cobro, te devolvemos tu dinero completo si lo pides a <a href="mailto:hola@vorka.mx">hola@vorka.mx</a>.',
        'No hay reembolsos proporcionales por cancelar a mitad de un periodo, salvo que la app no funcione por causas del creador o de Vorka y no se resuelva en un plazo razonable; en ese caso te devolvemos la parte proporcional.')),
    ('como', 'Cómo se hace el reembolso', '<p>El reembolso se hace al mismo medio de pago. En tarjeta puede tardar de 5 a 10 días hábiles en reflejarse, según tu banco. En OXXO o SPEI te pediremos una cuenta (CLABE) a tu nombre para transferirte.</p>'),
]

CREADORES = [
    ('partes', 'Quiénes participan', f'<p>Estos términos regulan la relación entre {RESPONSABLE} (“Vorka”) y las personas o empresas (“creadores”) que venden productos digitales propios en vorka.mx/tienda. Al enviar tu solicitud y al publicar productos aceptas estos términos.</p>'),
    ('aprobacion', 'Solicitud y aprobación', li(
        'Vorka revisa cada solicitud y puede aprobarla o rechazarla a su criterio.',
        'Cada producto se revisa antes de publicarse. Vorka puede pedir cambios, no publicarlo o retirarlo si no cumple estos términos o la calidad de la tienda.',
        'Para recibir pagos debes completar tu registro con Stripe, el procesador de pagos de Vorka, y mantener tus datos al día.')),
    ('contenido', 'Tu contenido', li(
        'Declaras que eres autor o titular de los derechos de lo que vendes y que no infringe derechos de terceros.',
        'Conservas la propiedad de tus productos. Nos das permiso no exclusivo para mostrarlos, promocionarlos, venderlos y entregarlos a los compradores mientras estén publicados.',
        'No se permiten contenidos ilegales, engañosos, ofensivos, que promuevan odio o violencia, ni datos personales de terceros.',
        'Si recibimos un reclamo sobre tu producto podemos pausarlo mientras se aclara.')),
    ('venta', 'Precio, venta y entrega', li(
        'Tú fijas el precio (mínimo $20 MXN). Vorka cobra al comprador, entrega los archivos y atiende el soporte de la compra.',
        'Vorka aparece como vendedor ante el comprador y en su estado de cuenta.')),
    ('pagos', 'Comisiones y pagos', li(
        'Por cada venta recibes: precio − comisión de Vorka (20 % salvo acuerdo distinto) − comisión del procesador de pagos de esa venta. En tu portal ves el desglose de cada venta.',
        'Los pagos se transfieren automáticamente a tu cuenta de Stripe 7 días después de cada venta, al terminar el plazo de reembolso, y de ahí a tu cuenta bancaria.',
        'Si un comprador obtiene un reembolso o desconoce el cargo, se cancela o se revierte el pago correspondiente; si ya no tienes saldo, se descuenta de tus siguientes ventas.',
        'Vorka puede cambiar la comisión para ventas futuras avisándote con 30 días de anticipación.')),
    # BORRADOR (nov 2026): apps y SaaS por suscripción. Brandon debe revisarlo (y de preferencia un abogado) antes de publicar.
    ('suscripciones', 'Apps y SaaS por suscripción', li(
        'Puedes vender el acceso a tu propia app o servicio en línea por suscripción mensual o anual. Vorka cobra cada periodo al comprador con Stripe, aparece como vendedor y en su estado de cuenta, y renueva la suscripción hasta que se cancele.',
        '<b>Comisión mínima.</b> En suscripciones, la comisión de Vorka es de <b>20 % como mínimo sobre cada cobro</b>: el primero y <b>cada renovación</b>. Si tienes un acuerdo con una comisión menor para tus productos descargables, en suscripciones aplica el 20 %. De cada cobro recibes: cobro − comisión de Vorka − comisión de Stripe de ese cobro; en tu portal ves el desglose de cada uno.',
        '<b>Cuándo te pagamos.</b> Cada cobro pagado se transfiere a tu cuenta de Stripe 7 días después en planes mensuales y 11 días después en planes anuales (al terminar el plazo de reembolso), y de ahí a tu cuenta bancaria. Si tu cuenta de Stripe no está lista, la transferencia espera y sale cuando se active.',
        '<b>Reembolsos y cancelaciones.</b> El comprador cancela cuando quiere y conserva el acceso hasta el fin del periodo pagado. Aplica la <a href="/legal/reembolsos/#suscripciones">política de reembolsos</a> de la tienda (plan anual: reembolso completo si cancela dentro de 10 días naturales del primer cobro). Si un cobro se reembolsa completo o el comprador lo desconoce con su banco, la transferencia de ese cobro se cancela o se revierte; si ya no tienes saldo, se descuenta de tus siguientes cobros. Los reembolsos parciales se acuerdan contigo caso por caso.',
        '<b>Tú das el servicio.</b> Eres responsable de que tu app funcione como la describes, de su disponibilidad, de su soporte técnico (el correo de soporte que pones aparece en la tienda y en el correo de compra) y de cumplir las leyes que le apliquen. Si tu app deja de funcionar y no se resuelve en un plazo razonable, Vorka puede pausar la venta, cancelar las suscripciones y reembolsar a los compradores; esos reembolsos se descuentan de tus transferencias.',
        '<b>Precio.</b> Tú fijas el precio mensual y/o anual (mínimo $20 MXN cada uno). Un cambio de precio aplica a las suscripciones nuevas; para cambiar el de suscripciones vigentes hay que avisar a los compradores con anticipación y Vorka lo coordina contigo.',
        '<b>Datos entre Vorka y tú.</b> Para que tu app reconozca a quien pagó, Vorka te comparte, por la API y por los avisos firmados, el correo del comprador y el estado de su suscripción (plan, vigencia, renovaciones, pagos fallidos y cancelación). No te compartimos datos de pago. Tú tratas los datos que tu app recaba como responsable, con tu propio aviso de privacidad, y solo usas los que te compartimos para dar el servicio. Debes proteger tu llave de API y el secreto de firma.',
        'Si dejas de vender tu app o te das de baja, las suscripciones vigentes se cancelan al final de su periodo pagado y ya no se renuevan, salvo que acordemos otra cosa por escrito.')),
    ('impuestos', 'Impuestos', '<p>Eres responsable de tus obligaciones fiscales. Cuando la ley obligue a Vorka a retener impuestos o a reportar información sobre tus ingresos, lo hará y se reflejará en tu desglose.</p>'),
    ('baja', 'Pausa y baja', li(
        'Puedes retirar tus productos o darte de baja cuando quieras; los compradores conservan acceso a lo que ya compraron.',
        'Vorka puede pausar o cerrar tu cuenta si incumples estos términos. Los pagos de ventas válidas ya realizadas se te transfieren en su plazo.')),
    ('datos', 'Datos personales', '<p>Tratamos tus datos conforme al <a href="/privacidad/">aviso de privacidad</a>. Tus datos fiscales, de identidad y bancarios los recaba y resguarda Stripe para procesar tus pagos.</p>'),
]

# Brindi (invitaciones digitales). Redactado con base en la LFPDPPP (DOF 20-03-2025) y la LFPC (arts. 56 y 76 Bis).
# Debe revisarlo un abogado con cédula antes del lanzamiento (ver vorka-os/PLAN-BRINDI.md).
MIGAS_BRINDI = '<a href="/tienda/">Tienda</a><span>/</span><a href="/tienda/brindi/">Brindi</a>'
ARCO = li(
    'Tu nombre completo y el medio (correo) por el que quieres recibir la respuesta.',
    'Una copia de tu identificación oficial o, si actúas por otra persona o por una persona menor de edad, el documento que acredite la representación y la identificación de ambas.',
    'Qué derecho quieres ejercer (acceso, rectificación, cancelación u oposición) y sobre qué datos, con cualquier dato que nos ayude a localizarlos (por ejemplo, el enlace de la invitación).',
    'Si pides rectificar, la corrección que solicitas y, si aplica, el documento que la respalde.')
ARCO_PLAZOS = '<p>Te respondemos en un máximo de <b>20 días hábiles</b> desde que recibimos tu solicitud completa y, si procede, la hacemos efectiva dentro de los <b>15 días hábiles</b> siguientes. Estos plazos pueden ampliarse una sola vez por un periodo igual cuando el caso lo justifique, y te avisaremos. El trámite es gratuito. Si no estás de acuerdo con la respuesta, puedes acudir a la Secretaría Anticorrupción y Buen Gobierno, autoridad encargada de la protección de datos personales en el sector privado.</p>'

BRINDI = [
    ('quien', 'Quién presta el servicio', f'<p>Brindi es un servicio de invitaciones digitales con confirmación de asistencia y pases con código QR, desarrollado y prestado por {RESPONSABLE} (en adelante, “Vorka”), con domicilio en {DOMICILIO}. Contacto: <a href="mailto:hola@vorka.mx">hola@vorka.mx</a> y WhatsApp +52 81 1780 4869, de lunes a viernes de 9:00 a 18:00 h (hora del centro de México).</p><p>Estas condiciones son el contrato entre Vorka y la persona que compra o usa Brindi para organizar un evento (“tú” o “anfitrión”). Al comprar o al crear tu cuenta las aceptas, junto con los <a href="/legal/terminos/">términos de la tienda</a> y el <a href="/legal/brindi/privacidad/">aviso de privacidad de Brindi</a>. Puedes consultarlas, imprimirlas o guardarlas antes de comprar.</p>'),
    ('planes', 'Planes, precio y forma de pago', li(
        'Cada plan es un <b>pago único por un evento</b>. No hay mensualidades, renovaciones ni cargos automáticos.',
        'Los precios están en pesos mexicanos e incluyen IVA. El precio que pagas es el que ves en <a href="/tienda/brindi/">vorka.mx/tienda/brindi</a> al confirmar tu compra; no se agregan cargos ocultos.',
        'Pagas con tarjeta u OXXO a través de Stripe, nuestro procesador de pagos. Vorka nunca recibe ni guarda los datos de tu tarjeta.',
        'Lo que incluye cada plan y cada complemento (límite de invitados, número de fotos, funciones) se describe en la página de compra. Esos límites se respetan durante toda la vigencia de tu evento.',
        'Puedes crear y previsualizar tu invitación sin pagar. Para publicarla necesitas un plan.',
        'Cada plan comprado queda disponible en tu cuenta y se liga al evento al publicarlo; a partir de ese momento no se transfiere a otro evento.',
        'Si necesitas factura (CFDI), sigue lo indicado en los <a href="/legal/terminos/#factura">términos de la tienda</a>.')),
    ('entrega', 'Cómo se entrega el servicio', li(
        'Al confirmarse tu pago recibes un correo con un enlace para entrar a tu panel. Entras sin contraseña, con enlaces temporales que llegan a tu correo.',
        'Desde tu panel diseñas la invitación, registras invitados, compartes los enlaces y consultas las confirmaciones.',
        'Brindi no envía mensajes por WhatsApp ni por correo a tus invitados en tu nombre: tú decides cómo y a quién compartir cada enlace.',
        'Hacemos lo razonable para que el servicio funcione sin interrupciones, con copias de seguridad y monitoreo de errores. Puede haber mantenimientos breves o fallas de terceros (internet, nube o pagos). Te recomendamos tener una lista de respaldo el día del evento; puedes descargarla desde tu panel.')),
    ('vigencia', 'Vigencia de tu invitación', li(
        'Tu invitación queda en línea hasta 30 días después de la fecha de tu evento. Después muestra un mensaje de agradecimiento y deja de recibir confirmaciones.',
        'Conservamos la información del evento (invitados, confirmaciones, registro de entradas y fotos) 90 días más para que puedas descargarla. Después se borra de forma definitiva.',
        'Con el complemento de extensión se suman 90 días a ambos plazos.',
        'Puedes despublicar o borrar un evento, o tu cuenta completa, en cualquier momento desde tu panel.')),
    ('reembolsos', 'Cancelación y reembolsos', li(
        'Si no has publicado ninguna invitación con tu plan, puedes cancelar tu compra y recibir el <b>reembolso completo dentro de los 10 días naturales siguientes</b> al pago. Basta con escribir a <a href="mailto:hola@vorka.mx">hola@vorka.mx</a> con tu número de orden; no tienes que explicar el motivo.',
        'Al publicar una invitación, el servicio se presta de inmediato (la invitación queda en línea y empieza a recibir visitas y confirmaciones). Desde ese momento no hay reembolso por cambio de opinión.',
        'Siempre tienes derecho al reembolso, total o proporcional, si una falla atribuible a Brindi impide usar lo que compraste y no la resolvemos en un plazo razonable, en especial si afecta el día de tu evento.',
        'Los servicios de configuración asistida y diseño profesional se reembolsan completos si cancelas antes de que empecemos a trabajar.',
        'El reembolso se hace al mismo medio de pago, como se explica en la <a href="/legal/reembolsos/#como">política de reembolsos</a>. Al reembolsarse una compra se retira el plan o complemento y la invitación puede dejar de estar en línea.')),
    ('contenido', 'Tu contenido y uso aceptable', li(
        'Eres responsable de los textos, nombres, fotos y datos que publicas. Debes tener derecho a usarlos y el consentimiento de las personas que aparecen.',
        '<b>Personas menores de edad:</b> solo publica fotos o datos de niñas, niños o adolescentes si eres su madre, padre o tutor, o cuentas con su autorización. Para invitaciones de XV años, bautizos o cumpleaños infantiles, la cuenta debe abrirla una persona adulta.',
        'No se permite usar Brindi para engaños, fraudes, spam, suplantar a otras personas, contenido ilegal, sexual, violento o que promueva odio, ni para recabar datos de personas sin su conocimiento.',
        '<b>Música y mensaje de voz:</b> la música de nuestra biblioteca tiene licencia para usarse en tu invitación y su crédito se muestra al pie, como lo pide esa licencia. Si subes tu propio audio, debe ser tuyo (por ejemplo, un mensaje de voz) o debes tener permiso de sus autores: no subas canciones comerciales. Podemos quitar un audio si recibimos un reclamo fundado de derechos de autor.',
        '<b>Álbum de invitados:</b> si tu evento lo tiene, tus invitados pueden subir fotos desde la invitación. Ninguna se muestra hasta que tú la apruebas; eres responsable de las que apruebes y debes ocultar o borrar las que alguien te pida quitar. Puedes descargarlas para el recuerdo de tu evento, no para usos comerciales sin el permiso de quien aparece.',
        'Los invitados pueden reportar una invitación. Podemos ocultar contenido o suspender eventos o cuentas que incumplan estas reglas; te avisaremos el motivo y podrás responder. Si la suspensión no se debe a un incumplimiento tuyo, te reembolsamos.',
        'Conservas los derechos sobre tu contenido. Nos das permiso, no exclusivo y gratuito, de alojarlo y mostrarlo solo para prestarte el servicio, y lo retiramos cuando borras el evento. No usamos tu invitación como ejemplo ni en publicidad sin tu autorización por escrito.',
        'Los diseños, plantillas, ilustraciones y el software de Brindi son de Vorka; puedes usarlos para tu evento, pero no copiarlos ni revenderlos.')),
    ('invitados', 'Datos de tus invitados', '<p>Cuando registras invitados y recibes sus confirmaciones, tú decides para qué se usan esos datos (organizar tu evento) y Vorka los trata solo por tu cuenta y conforme a tus instrucciones para prestarte el servicio. Al usar Brindi te comprometes a:</p>' + li(
        'Pedir solo los datos que necesitas: nombre, número de lugares y, si quieres, celular, mesa y preferencia de alimentación.',
        'No capturar datos sensibles (por ejemplo, de salud, religión u orientación sexual) en los campos de invitados ni en las notas.',
        'Usar los datos solo para tu evento: no para enviar publicidad ni para entregarlos a terceros ajenos a la organización.',
        'Atender las peticiones de tus invitados para corregir o borrar sus datos. Si nos las envían a nosotros, te las haremos llegar y te ayudaremos a cumplirlas.') +
        '<p>Por nuestra parte, nos comprometemos a tratar esos datos con confidencialidad, a no venderlos ni usarlos para publicidad, a protegerlos con medidas de seguridad y a borrarlos al terminar los plazos de la sección anterior. Los invitados encuentran lo que deben saber en el <a href="/legal/brindi/privacidad-invitados/">aviso de privacidad para invitados</a>, que se enlaza en cada formulario de confirmación.</p>'),
    ('responsabilidad', 'Alcance de nuestra responsabilidad', '<p>Respondemos por prestar el servicio tal como se ofrece en la página de compra. No somos responsables de la organización, cancelación o cambios de tu evento, de lo que publiques en tu invitación ni de las decisiones que tomes con las confirmaciones. Nada en estas condiciones limita los derechos que te da la Ley Federal de Protección al Consumidor.</p>'),
    ('cambios', 'Cambios, quejas y ley aplicable', '<p>Si cambiamos estas condiciones, la versión nueva aplica a compras posteriores y la publicamos en esta página con su fecha. Lo que ya compraste conserva las condiciones del momento de la compra.</p><p>Si tienes una queja, escríbenos a <a href="mailto:hola@vorka.mx">hola@vorka.mx</a>; te respondemos en un máximo de 5 días hábiles. También puedes acudir a la Procuraduría Federal del Consumidor (Profeco), incluso por medio de Concilianet. Estas condiciones se rigen por las leyes federales de México.</p>'),
]

BRINDI_PRIVACIDAD = [
    ('responsable', 'Quién es el responsable', f'<p>{RESPONSABLE} (“Vorka”), con domicilio en {DOMICILIO}, es responsable del tratamiento de los datos personales de las personas que compran o usan Brindi para organizar un evento (“anfitriones”). Contacto para temas de privacidad: <a href="mailto:hola@vorka.mx">hola@vorka.mx</a>.</p><p>Este aviso cubre a los anfitriones. Si recibiste una invitación, consulta el <a href="/legal/brindi/privacidad-invitados/">aviso de privacidad para invitados</a>. Lo relativo a tus compras en la tienda también se rige por el <a href="/privacidad/">aviso de privacidad general de Vorka</a>.</p>'),
    ('datos', 'Qué datos tratamos', li(
        '<b>Cuenta:</b> correo electrónico, nombre (si lo das) y la fecha de alta.',
        '<b>Compras:</b> productos comprados, monto, método de pago (tarjeta u OXXO), fecha, número de orden y, si llegaste por una recomendación, el código de quien te recomendó. No recibimos ni guardamos los datos de tu tarjeta: el pago lo procesa Stripe.',
        '<b>Tu evento:</b> los textos, fechas, lugares, nombres y fotos que capturas en la invitación, y la lista de invitados que registras.',
        '<b>Uso y seguridad:</b> los cambios que haces en tu cuenta (bitácora), los mensajes que nos envías a soporte y una huella cifrada e irreversible de tu dirección IP para limitar intentos repetidos.',
        '<b>Datos fiscales,</b> solo si pides factura.') + '<p><b>No pedimos datos personales sensibles</b> ni datos financieros. No necesitas darnos tu consentimiento expreso para los datos de este aviso; si no estás de acuerdo con él, no uses Brindi.</p>'),
    ('finalidades', 'Para qué los usamos', '<p><b>Finalidades necesarias</b> para prestarte el servicio:</p>' + li(
        'Crear y mantener tu cuenta y permitirte entrar con enlaces temporales enviados a tu correo.',
        'Procesar tus compras, aplicar tus planes y complementos, emitir facturas, atender reembolsos y prevenir fraudes.',
        'Guardar, mostrar y publicar tu invitación, recibir las confirmaciones de tus invitados y generar los pases y el registro de entradas.',
        'Enviarte correos sobre tu cuenta y tu evento (acceso, confirmación de compra, avisos de vencimiento).',
        'Darte soporte, atender reportes de invitaciones y cumplir obligaciones legales y fiscales.',
        'Mantener la seguridad del servicio y obtener estadísticas agregadas que no te identifican (por ejemplo, cuántas invitaciones se publican por plantilla).') +
        '<p><b>Finalidad adicional</b> (puedes negarte): enviarte, como máximo una vez al mes, novedades y promociones de Brindi y de Vorka. Para negarte escribe a <a href="mailto:hola@vorka.mx">hola@vorka.mx</a> con el asunto “Finalidades adicionales” o usa el enlace de baja de cada correo. Negarte no afecta tu servicio.</p>'),
    ('compartir', 'Con quién los compartimos', '<p><b>No vendemos ni rentamos tus datos</b> y no los compartimos con terceros para su publicidad. Para prestar el servicio usamos proveedores que los tratan solo por nuestra cuenta y bajo nuestras instrucciones (encargados), algunos con servidores fuera de México:</p>' + li(
        '<b>Cloudflare</b>: alojamiento de la aplicación, base de datos y almacenamiento de fotos.',
        '<b>Stripe</b>: procesamiento de pagos.',
        '<b>Amazon Web Services</b> (Amazon SES), <b>Resend</b> y <b>Brevo</b>: envío de correos (uno principal y los demás de respaldo).') +
        '<p>Solo entregaremos datos a una autoridad cuando una ley o una orden fundada y motivada lo exija. Si en el futuro necesitamos transferir tus datos para un fin distinto, te pediremos tu consentimiento cuando la ley lo requiera.</p>'),
    ('menores', 'Personas menores de edad', '<p>La cuenta de Brindi debe abrirla una persona mayor de edad. Si tu invitación incluye fotos o datos de niñas, niños o adolescentes (por ejemplo, en XV años, bautizos o cumpleaños), declaras ser su madre, padre o tutor o contar con su autorización. Si detectamos datos de menores publicados sin esa autorización, los retiraremos.</p>'),
    ('arco', 'Tus derechos ARCO y cómo revocar tu consentimiento', '<p>Puedes acceder a tus datos, rectificarlos, cancelarlos u oponerte a su uso (derechos ARCO), y revocar el consentimiento que nos diste. Gran parte puedes hacerlo tú mismo desde tu panel: editar tu evento, descargar tu lista de invitados y borrar eventos o tu cuenta. Para lo demás, escribe a <a href="mailto:hola@vorka.mx">hola@vorka.mx</a> con:</p>' + ARCO + ARCO_PLAZOS +
        '<p>Revocar el consentimiento o cancelar tus datos puede impedir que sigamos prestándote el servicio, y no aplica a los datos que debemos conservar por obligaciones fiscales.</p>'),
    ('conservacion', 'Cuánto tiempo los conservamos', li(
        'Datos del evento (invitación, invitados, confirmaciones, entradas y fotos): hasta 120 días después de la fecha del evento (210 con el complemento de extensión), o antes si los borras.',
        'Cuenta: mientras la uses o hasta que la borres desde tu panel.',
        'Datos de compras y facturación: durante los plazos que exigen las leyes fiscales (al menos 5 años).',
        'Huellas de IP para seguridad: se borran a más tardar 2 días después.') + '<p>Al terminar esos plazos eliminamos los datos o los convertimos en cifras que ya no identifican a nadie.</p>'),
    ('seguridad', 'Cómo los protegemos', '<p>Usamos conexiones cifradas; enlaces de acceso con vencimiento; códigos aleatorios para las invitaciones personales y los pases, que no revelan nombres; aislamiento de la información de cada cuenta; acceso interno solo para las personas que lo necesitan según su función, y bitácora de las acciones administrativas. Las invitaciones no aparecen en buscadores salvo que tú lo actives. Si ocurriera una vulneración de seguridad que afecte de forma significativa tus derechos, te lo informaremos de inmediato para que puedas protegerte.</p>'),
    ('cookies', 'Cookies', '<p>El panel de Brindi usa una sola cookie necesaria (<code>vbr</code>) para mantener tu sesión iniciada; no usamos cookies de publicidad ni herramientas de rastreo de terceros. Tu navegador también guarda los textos de tus mensajes para compartir invitaciones, para que no tengas que reescribirlos; puedes borrarlos desde la configuración de tu navegador.</p>'),
    ('cambios', 'Cambios a este aviso', '<p>Si cambiamos este aviso, publicaremos la versión nueva en esta página con su fecha de actualización y, si el cambio es relevante (por ejemplo, una nueva finalidad), te avisaremos por correo antes de que aplique.</p>'),
]

BRINDI_INVITADOS = [
    ('resumen', 'En pocas palabras', li(
        'Tus datos los usa <b>quien te invitó</b> para organizar su evento: saber si vas, con cuántas personas y, si lo indicas, tu preferencia de alimentación.',
        'Vorka México presta la plataforma Brindi y trata tus datos solo para eso. <b>No los vendemos ni los usamos para publicidad.</b>',
        'Si el evento tiene álbum y subes fotos, el anfitrión decide cuáles se muestran en la invitación y puede descargarlas.',
        'Se borran a más tardar 120 días después del evento.',
        'Puedes pedir verlos, corregirlos o borrarlos escribiendo a <a href="mailto:hola@vorka.mx">hola@vorka.mx</a>.')),
    ('quien', 'Quién trata tus datos', f'<p>La persona que organiza el evento (“anfitrión”) decide qué datos te pide y para qué los usa. Su nombre aparece en la invitación y puedes contactarle directamente.</p><p>{RESPONSABLE} (“Vorka”), con domicilio en {DOMICILIO}, presta la plataforma Brindi: guarda y procesa tus datos <b>por cuenta del anfitrión</b> para que pueda organizar su evento, y es responsable directa solo de los datos que usa para mantener la seguridad del servicio (descritos abajo). Contacto: <a href="mailto:hola@vorka.mx">hola@vorka.mx</a>.</p>'),
    ('datos', 'Qué datos se tratan', li(
        'Los que el anfitrión registró para invitarte: tu nombre o el de tu familia, el número de lugares y, si lo capturó, tu celular y tu mesa.',
        'Los que tú das al confirmar: si asistirás, cuántas personas, tu preferencia de alimentación (opcional) y el mensaje que quieras dejar (opcional).',
        'El registro de tu entrada al evento si el anfitrión usa los pases con código QR (hora y número de personas).',
        'Si el evento tiene álbum de invitados y decides subir fotos: las fotos y, si lo escribes, tu nombre (opcional). La invitación reduce cada foto antes de subirla y, al hacerlo, se quitan la ubicación y otros datos internos del archivo original.',
        'Para seguridad y conteo: si abriste tu invitación, el número de visitas, y una huella cifrada e irreversible de tu dirección IP para limitar intentos repetidos. No usamos cookies en la invitación.') +
        '<p><b>No pedimos datos sensibles.</b> La preferencia de alimentación es opcional y se usa solo para planear el menú; si tienes una necesidad de salud, como una alergia, coméntala directamente con el anfitrión y no la escribas en el mensaje.</p>'),
    ('finalidades', 'Para qué se usan', '<p>Solo para lo necesario para el evento: mostrarte la invitación, registrar tu respuesta, informar al anfitrión quién asistirá y cuántas personas, generar tu pase de acceso y verificarlo en la entrada y, si subes fotos al álbum, mostrárselas al anfitrión para que decida cuáles se ven en la invitación y pueda descargarlas. Vorka además usa la huella de IP y el conteo de visitas para proteger el servicio contra abusos y para estadísticas que no te identifican. <b>No hay finalidades adicionales</b>: no recibirás publicidad de Vorka por haber respondido una invitación.</p>'),
    ('compartir', 'Con quién se comparten', '<p>Tus datos solo los ve el anfitrión (y las personas a quienes dé acceso para la recepción del evento). Las fotos del álbum que el anfitrión apruebe las ve cualquier persona que tenga el enlace de la invitación. Vorka no los vende, no los renta y no los comparte con terceros para su publicidad. Para operar la plataforma, Vorka usa a Cloudflare como proveedor de alojamiento y base de datos, que trata la información solo por cuenta de Vorka. Solo se entregarían datos a una autoridad si una ley o una orden fundada y motivada lo exige.</p>'),
    ('arco', 'Tus derechos', '<p>Puedes acceder a tus datos, rectificarlos, cancelarlos u oponerte a su uso (derechos ARCO), y revocar tu consentimiento. Lo más rápido es pedírselo al anfitrión, que puede corregir o borrar tu registro desde su panel. También puedes escribir a <a href="mailto:hola@vorka.mx">hola@vorka.mx</a> indicando el enlace de la invitación y lo que necesitas; se lo haremos llegar al anfitrión, le ayudaremos a atenderlo y, si se trata de los datos que Vorka trata como responsable, lo atenderemos directamente. Para identificarte podemos pedirte:</p>' + ARCO + ARCO_PLAZOS),
    ('menores', 'Personas menores de edad', '<p>Si eres menor de edad, pide a tu madre, padre o tutor que confirme tu asistencia o que te acompañe al hacerlo. No subas al álbum fotos de otras niñas, niños o adolescentes sin permiso de sus papás o tutores. Si una invitación o su álbum incluye datos o fotos de menores sin autorización, puedes reportarla con el enlace “Reportar esta invitación” que aparece al final de cada invitación.</p>'),
    ('conservacion', 'Cuánto tiempo se conservan', '<p>La invitación deja de recibir respuestas 30 días después del evento y todos los datos del evento se borran de forma definitiva a más tardar 90 días después de eso (180 si el anfitrión contrató una extensión). El anfitrión puede borrarlos antes. Las huellas de IP se borran a más tardar 2 días después.</p>'),
    ('seguridad', 'Cómo se protegen', '<p>La invitación no aparece en buscadores salvo que el anfitrión lo active. Tu enlace personal y tu pase usan códigos aleatorios que no revelan tu nombre; si alguien no tiene el enlace, no puede ver tus datos. Las conexiones van cifradas y cada cuenta de anfitrión está aislada de las demás.</p>'),
    ('cambios', 'Cambios a este aviso', '<p>Si cambiamos este aviso, la versión nueva se publicará en esta misma dirección con su fecha. Siempre puedes consultarlo desde el enlace “Aviso de privacidad” del formulario de confirmación.</p>'),
]

# Brindi eventos (eventos con registro, cover y QR). Redactado con base en la LFPDPPP (DOF 20-03-2025) y la LFPC (art. 76 Bis).
# Debe revisarlo un abogado con cédula (ver vorka-os/PLAN-CUPO.md).
MIGAS_CUPO = '<a href="/tienda/">Tienda</a><span>/</span><a href="/tienda/brindi/">Brindi</a><span>/</span><a href="/tienda/brindi/#eventos-abiertos">Eventos</a>'
CUPO = [
    ('quien', 'Quién presta el servicio', f'<p>Brindi eventos (antes llamado Cupo) es la parte de Brindi para crear la página de un evento, recibir registros, administrar asistentes y hacer check-in con código QR, desarrollada y prestada por {RESPONSABLE} (en adelante, “Vorka”), con domicilio en {DOMICILIO}. Contacto: <a href="mailto:hola@vorka.mx">hola@vorka.mx</a>.</p><p>Estas condiciones son el contrato entre Vorka y la persona que usa Brindi eventos para organizar un evento (“tú” u “organizador”). Al crear tu cuenta o comprar Brindi Pro las aceptas, junto con los <a href="/legal/terminos/">términos de la tienda</a> y el <a href="/legal/cupo/privacidad/">aviso de privacidad de Brindi eventos</a>.</p>'),
    ('planes', 'Planes y precio', li(
        '<b>Gratis</b>: eventos sin correos a los asistentes y, si cobras cover, solo para cobrarlo en la puerta, con los límites que se indican en <a href="https://os.vorka.mx/cupo/">os.vorka.mx/cupo</a>. Puedes armar y previsualizar tu evento sin pagar; solo pagas si activas Pro al publicarlo.',
        '<b>Brindi Pro</b> (por aforo: hasta 100, 300, 1,000 o 3,000 personas por evento) y los <b>paquetes de 5 eventos</b> son pagos únicos, en pesos mexicanos con IVA incluido, a través de Stripe. No hay mensualidades ni cargos automáticos. Vorka nunca recibe los datos de tu tarjeta.',
        'Cada evento Pro comprado queda en tu cuenta y se aplica al publicar un evento; desde ese momento queda ligado a ese evento. Los del paquete deben usarse dentro de los 12 meses siguientes a la compra.',
        'Lo que incluye cada plan se describe en la página de compra al momento de pagar.')),
    ('cover', 'El cover de tu evento: el dinero es tuyo y lo cobras tú', '<p>Brindi eventos te permite mostrar a tus asistentes cómo pagarte (tu CLABE, tu propia liga de pago o el pago en la puerta) y marcar quién ya pagó. <b>Vorka no recibe, no retiene y no transfiere ese dinero</b>, no actúa como intermediario de pagos ni como agente de cobro, y no cobra comisión por él.</p>' + li(
        'Tú eres el único responsable de cobrar el cover, de confirmar los pagos, de emitir los comprobantes o facturas que correspondan y de cumplir tus obligaciones fiscales.',
        'Tú defines y comunicas a tus asistentes tu política de cancelación y reembolso, y la cumples. Si cancelas tu evento, Brindi eventos avisa a las personas registradas, pero los reembolsos del cover los haces tú.',
        'Frente a tus asistentes, eres tú quien ofrece el evento. Vorka solo presta la herramienta.')),
    ('reembolsos', 'Cancelación y reembolso de Brindi Pro', li(
        'Si no has aplicado tu evento Pro a ningún evento publicado, puedes pedir el reembolso completo dentro de los 10 días naturales siguientes al pago escribiendo a <a href="mailto:hola@vorka.mx">hola@vorka.mx</a> con tu número de orden.',
        'En el paquete de 5 eventos, dentro del mismo plazo se reembolsan completos si no has usado ninguno; si ya usaste alguno, te devolvemos la parte proporcional de los que no has usado.',
        'Una vez aplicado a un evento publicado, el servicio se presta de inmediato y no hay reembolso por cambio de opinión; sí lo hay, total o proporcional, si una falla atribuible a Brindi eventos impide usarlo y no la resolvemos en un plazo razonable.',
        'Si se reembolsa una compra, el evento vuelve al plan gratis y se desactivan las funciones Pro.')),
    ('uso', 'Uso aceptable', li(
        'Solo puedes publicar eventos lícitos y reales. No se permite usar Brindi eventos para fraudes, para cobrar por eventos que no existen, para spam, para suplantar a otras personas ni para recabar datos de personas sin su conocimiento.',
        'Si tu evento tiene restricciones (por ejemplo, venta de alcohol solo a mayores de edad), es tu responsabilidad informarlo y verificarlo en la entrada.',
        'Cualquier persona puede reportar un evento. Podemos ocultar o suspender eventos o cuentas que incumplan estas reglas; te avisaremos el motivo. Si suspendemos un evento por un error nuestro, te reembolsamos.')),
    ('asistentes', 'Datos de tus asistentes', '<p>Tú decides para qué se usan los datos de las personas que se registran en tu evento; Vorka los trata solo por tu cuenta para prestarte el servicio (enviar entradas, recordatorios y tus avisos, y hacer el check-in). Si usas ligas para RPs, cada RP ve en su panel solo el nombre (con la inicial del apellido), el estado y la llegada de las personas que se registraron con su liga; tú eres responsable de a quién le das esa liga y de las comisiones o acuerdos que tengas con tus RPs. Si permites acompañantes, quien se registra da solo el nombre de cada uno para que reciba su propia entrada. <b>Preguntas adicionales:</b> si pides datos extra al registrarse (por ejemplo matrícula, grupo o escuela en un evento escolar, o empresa en uno de negocios), tú decides qué pides y para qué, eres el responsable de esos datos frente a tus asistentes y debes decirles para qué los usarás. No pidas datos sensibles (salud, origen étnico, religión, opiniones políticas, vida sexual, datos biométricos), datos bancarios, contraseñas ni identificaciones oficiales. Vorka solo guarda esas respuestas por tu cuenta, no las usa para nada más y las borra junto con el evento. Te comprometes a usarlos solo para tu evento, a no enviarles publicidad que no hayan aceptado y a atender sus peticiones de corregir o borrar sus datos. Las personas encuentran lo que deben saber en el <a href="/legal/cupo/privacidad-asistentes/">aviso de privacidad para asistentes</a>, que se enlaza en cada formulario de registro.</p>'),
    ('servicio', 'Correos y disponibilidad', '<p>En los eventos con Brindi Pro (y con los correos encendidos), Brindi eventos envía por correo las entradas, los recordatorios y tus avisos. En el plan gratis no se envían correos a tus asistentes: cada persona ve su entrada al registrarse y la conserva en su liga propia. Hacemos lo razonable para que lleguen, pero dependen de terceros (proveedores de correo y de internet) y pueden llegar a spam; por eso cada persona tiene además su entrada en una liga propia. Para proteger el servicio puede haber límites diarios de envío: las entradas y confirmaciones de pago tienen prioridad sobre los recordatorios. Te recomendamos descargar tu lista antes del evento.</p>'),
    ('conservacion', 'Cuánto se conserva', '<p>Los registros de cada evento se borran de forma definitiva 90 días después de la fecha del evento. Puedes borrar un evento o pedir que borremos tu cuenta en cualquier momento.</p>'),
    ('cambios', 'Cambios, quejas y ley aplicable', '<p>Si cambiamos estas condiciones, la versión nueva aplica a compras posteriores y la publicamos aquí con su fecha. Si tienes una queja, escríbenos a <a href="mailto:hola@vorka.mx">hola@vorka.mx</a>; te respondemos en un máximo de 5 días hábiles. También puedes acudir a la Procuraduría Federal del Consumidor (Profeco). Estas condiciones se rigen por las leyes federales de México.</p>'),
]

CUPO_PRIVACIDAD = [
    ('responsable', 'Quién es el responsable', f'<p>{RESPONSABLE} (“Vorka”), con domicilio en {DOMICILIO}, es responsable del tratamiento de los datos de las personas que crean eventos en Brindi eventos (“organizadores”). Contacto: <a href="mailto:hola@vorka.mx">hola@vorka.mx</a>. Si te registraste a un evento, consulta el <a href="/legal/cupo/privacidad-asistentes/">aviso para asistentes</a>.</p>'),
    ('datos', 'Qué datos tratamos', li(
        '<b>Cuenta:</b> correo electrónico y, si lo das, tu nombre.',
        '<b>Tus eventos:</b> lo que capturas (título, fecha, lugar, descripción, portada, nombre del organizador) y, si cobras cover, los datos de pago que decides mostrar a tus asistentes (CLABE, banco, titular o liga de pago).',
        '<b>Compras de Brindi Pro:</b> productos, monto, fecha y número de orden. Los datos de tu tarjeta los procesa Stripe; Vorka no los recibe.',
        '<b>Uso y seguridad:</b> los avisos que envías, una bitácora de acciones y una huella cifrada e irreversible de tu dirección IP para limitar intentos repetidos.') + '<p>No pedimos datos personales sensibles.</p>'),
    ('finalidades', 'Para qué los usamos', '<p><b>Finalidades necesarias:</b> crear y mantener tu cuenta; publicar tus eventos y mostrar a tus asistentes la información que capturas; procesar tus compras y reembolsos; enviarte correos de tu cuenta y tus eventos; darte soporte, atender reportes y cumplir obligaciones legales; mantener la seguridad y obtener estadísticas agregadas que no te identifican.</p><p><b>Finalidad adicional</b> (puedes negarte): enviarte, como máximo una vez al mes, novedades de Brindi eventos y de Vorka. Escribe a <a href="mailto:hola@vorka.mx">hola@vorka.mx</a> con el asunto “Finalidades adicionales” o usa el enlace de baja del correo.</p>'),
    ('compartir', 'Con quién los compartimos', '<p>No vendemos ni rentamos tus datos. Usamos proveedores que los tratan solo por nuestra cuenta: <b>Cloudflare</b> (alojamiento, base de datos y fotos), <b>Stripe</b> (pagos de Brindi Pro) y <b>Amazon Web Services</b> (Amazon SES), <b>Resend</b> y <b>Brevo</b> (correos), algunos con servidores fuera de México. Los datos de pago que tú publicas en tu evento los ven las personas que se registran, porque así lo decides. Solo entregaríamos datos a una autoridad si una ley o una orden fundada y motivada lo exige.</p>'),
    ('arco', 'Tus derechos ARCO', '<p>Puedes acceder, rectificar, cancelar u oponerte al uso de tus datos, y revocar tu consentimiento. Mucho lo haces desde tu cuenta (editar o borrar eventos). Para lo demás, escribe a <a href="mailto:hola@vorka.mx">hola@vorka.mx</a> con:</p>' + ARCO + ARCO_PLAZOS),
    ('conservacion', 'Cuánto tiempo los conservamos', li('Eventos y sus registros: hasta 90 días después de la fecha del evento, o antes si los borras.', 'Cuenta: mientras la uses o hasta que pidas borrarla.', 'Compras y facturación: durante los plazos fiscales (al menos 5 años).', 'Huellas de IP: se borran a más tardar 2 días después.')),
    ('cookies', 'Cookies', '<p>La app usa una sola cookie necesaria (<code>vcu</code>) para mantener tu sesión. La página pública de un evento no usa cookies; solo cuenta visitas sin identificar a nadie.</p>'),
    ('cambios', 'Cambios a este aviso', '<p>Publicaremos cualquier cambio en esta página con su fecha y, si es relevante, te avisaremos por correo antes de que aplique.</p>'),
]

CUPO_ASISTENTES = [
    ('resumen', 'En pocas palabras', li(
        'Tus datos los usa <b>quien organiza el evento</b> para saber quién va, confirmar tu lugar y tu pago, y dejarte entrar.',
        'Vorka México presta la plataforma Brindi eventos y trata tus datos solo para eso. <b>No los vendemos ni los usamos para publicidad.</b>',
        'Se borran a más tardar 90 días después del evento.',
        'Puedes pedir verlos, corregirlos o borrarlos escribiendo a <a href="mailto:hola@vorka.mx">hola@vorka.mx</a> o a quien organiza.')),
    ('quien', 'Quién trata tus datos', f'<p>La persona o empresa que organiza el evento (su nombre aparece en la página) decide qué datos te pide y para qué los usa. {RESPONSABLE} (“Vorka”), con domicilio en {DOMICILIO}, presta la plataforma y trata tus datos <b>por cuenta del organizador</b>; es responsable directa solo de los datos que usa para la seguridad del servicio. Contacto: <a href="mailto:hola@vorka.mx">hola@vorka.mx</a>.</p>'),
    ('datos', 'Qué datos se tratan', li(
        'Los que das al registrarte: nombre, correo, WhatsApp (opcional) y tus respuestas a las preguntas del organizador, si las hay.',
        'El estado de tu lugar (confirmado, por pagar, en lista de espera…), si avisaste que ya pagaste y la referencia que escribiste, y la hora en que entraste al evento.',
        'Si el evento no manda correos, el NIP de 4 números que eliges para recuperar tu entrada. Se guarda cifrado de forma irreversible: nadie, ni el organizador ni Vorka, puede leerlo.',
        'Si te registraste con la liga de un RP (relaciones públicas) del organizador, a qué RP corresponde tu registro.',
        'Si el evento lo permite y registras acompañantes, solo el nombre de cada uno, para que tenga su propia entrada. Regístralos solo si están de acuerdo; su entrada queda ligada a tu registro y a tu correo.',
        'Para seguridad: una huella cifrada e irreversible de tu dirección IP. La página del evento no usa cookies.') + '<p><b>Preguntas adicionales del organizador.</b> Algunos eventos piden datos extra, como matrícula, grupo o escuela en eventos escolares, o empresa en eventos de negocios. Esas preguntas las define el organizador, que decide para qué usa tus respuestas y es responsable de ellas; Vorka solo las guarda por su cuenta y las borra junto con el evento. Vorka no pide datos sensibles y no permite pedirlos; responde solo lo que quieras compartir y, si tienes dudas sobre para qué se usarán, pregúntale al organizador.</p>'),
    ('finalidades', 'Para qué se usan', '<p>Registrarte, darte tu entrada con QR, mostrarte cómo pagar si el evento tiene cover, avisarte si se libera un lugar o si cambia o se cancela el evento, y verificar tu entrada en la puerta. Si el organizador tiene activados los correos, también enviarte por correo tu entrada, recordatorios automáticos (un día y dos horas antes) y sus avisos sobre el evento. <b>No hay finalidades adicionales</b>: no recibirás publicidad de Vorka por registrarte. Tu entrada y esos correos llevan al pie una mención discreta de Brindi eventos (por ejemplo, “Crea tu evento gratis en Brindi”), pero nunca te mandamos correos solo para anunciarnos.</p>'),
    ('pagos', 'Pagos del cover', '<p>Si el evento cobra cover, le pagas directo al organizador. Vorka no recibe ese dinero ni ve tus datos bancarios: solo registra si el organizador confirmó tu pago. Los reembolsos los gestiona el organizador.</p>'),
    ('compartir', 'Con quién se comparten', '<p>Tus datos los ve el organizador y, para el check-in, las personas de su equipo a quienes él dé acceso. Si te registraste con la liga de un RP, ese RP ve solo tu nombre con la inicial de tu apellido, el estado de tu lugar y si llegaste; no ve tu correo, tu WhatsApp ni tus respuestas. Vorka usa a Cloudflare (alojamiento) y a Amazon Web Services (Amazon SES), Resend y Brevo (envío de correos) como proveedores que tratan la información solo por su cuenta. No se venden ni se rentan.</p>'),
    ('arco', 'Tus derechos', '<p>Puedes acceder, rectificar, cancelar u oponerte al uso de tus datos y revocar tu consentimiento. Puedes liberar tu lugar desde tu entrada. Para lo demás, escribe al organizador o a <a href="mailto:hola@vorka.mx">hola@vorka.mx</a> con el enlace del evento; se lo haremos llegar y le ayudaremos a atenderlo. Podemos pedirte:</p>' + ARCO + ARCO_PLAZOS),
    ('menores', 'Personas menores de edad', '<p>Si eres menor de edad, regístrate con el conocimiento de tu madre, padre o tutor. Si un evento no es apto para menores, el organizador debe indicarlo y verificarlo.</p>'),
    ('conservacion', 'Cuánto tiempo se conservan', '<p>Los registros del evento se borran de forma definitiva 90 días después de la fecha del evento. El organizador puede borrarlos antes. Las huellas de IP se borran a más tardar 2 días después.</p>'),
    ('cambios', 'Cambios a este aviso', '<p>La versión vigente siempre está en esta dirección, enlazada desde cada formulario de registro.</p>'),
]

# Vuelve (tarjetas de lealtad por suscripción). Mismas bases que Cupo (LFPDPPP 2025, LFPC art. 76 Bis); aquí además hay
# renovación automática (LFPC: informar antes de contratar y permitir cancelar por el mismo medio). Debe revisarlo un abogado.
MIGAS_VUELVE = '<a href="/tienda/">Tienda</a><span>/</span><a href="/tienda/vuelve/">Vuelve</a>'
VUELVE = [
    ('quien', 'Quién presta el servicio', f'<p>Vuelve es una plataforma de tarjetas de lealtad digitales (sellos o puntos, recompensas, avisos a clientes y métricas) para negocios, desarrollada y prestada por {RESPONSABLE} (en adelante, “Vorka”), con domicilio en {DOMICILIO}. Contacto: <a href="mailto:hola@vorka.mx">hola@vorka.mx</a>.</p><p>Estas condiciones son el contrato entre Vorka y el negocio que usa Vuelve (“tú”). Al crear tu cuenta o suscribirte las aceptas, junto con los <a href="/legal/terminos/">términos de la tienda</a> y el <a href="/legal/vuelve/privacidad/">aviso de privacidad de Vuelve</a>.</p>'),
    ('prueba', 'Prueba gratis', li(
        'Al crear tu cuenta tienes 14 días naturales con todas las funciones, sin dar una tarjeta. No se te cobra nada al terminar.',
        'Si al terminar la prueba no te suscribes, tu programa queda en pausa: tus clientes conservan su tarjeta y su saldo, pero no se pueden sumar sellos ni salen avisos. Te suscribes cuando quieras y todo sigue donde lo dejaste.')),
    ('suscripcion', 'Suscripción, precio y renovación automática', li(
        'El plan es <b>mensual o anual</b>, en pesos mexicanos con IVA incluido, e incluye una sucursal. Cada sucursal adicional se suma a tu plan con el mismo periodo. El precio vigente se muestra en <a href="/tienda/vuelve/">vorka.mx/tienda/vuelve</a> antes de pagar.',
        '<b>La suscripción se renueva sola</b> al final de cada periodo y se cobra a la tarjeta que registraste, a través de Stripe. Vorka nunca recibe los datos de tu tarjeta.',
        'Si un cobro falla, Stripe lo reintenta durante algunos días y te avisamos; mientras tanto tu programa sigue funcionando. Si no se logra cobrar, la suscripción se cancela y tu programa queda en pausa.',
        'Si cambiamos el precio, te avisamos por correo al menos 30 días antes y el nuevo precio aplica hasta tu siguiente renovación después de ese aviso.',
        'Si necesitas factura (CFDI), pídela a <a href="mailto:hola@vorka.mx">hola@vorka.mx</a> con tus datos fiscales dentro del mismo mes del cobro.')),
    ('cancelar', 'Cancelación y reembolsos', li(
        'Cancelas cuando quieras desde Vuelve › Cuenta › Suscripción, sin llamadas ni trámites. Tu programa sigue activo hasta el final del periodo que ya pagaste; no se hacen cobros nuevos.',
        'Antes y después de cancelar puedes descargar a tus clientes en Excel.',
        'Por ser un servicio que se presta de inmediato, no hay reembolsos proporcionales por cancelar a la mitad de un periodo, salvo que una falla atribuible a Vuelve te impida usarlo y no la resolvamos en un plazo razonable; en ese caso te devolvemos la parte proporcional.',
        'Si pagaste un plan anual y cancelas dentro de los 10 días naturales siguientes al primer cobro, te devolvemos tu dinero completo si lo pides a <a href="mailto:hola@vorka.mx">hola@vorka.mx</a>.')),
    ('programa', 'Tu programa y tus promesas a tus clientes', li(
        'Tú defines los sellos, los puntos, las recompensas, los niveles, los premios de referidos y los mensajes. <b>Frente a tus clientes, las recompensas las ofreces y las cumples tú.</b> Vorka solo presta la herramienta.',
        'Si cambias o terminas tu programa, avísalo a tus clientes y respeta las recompensas que ya ganaron.',
        'Tú eres responsable de lo que hace tu equipo con el escáner. Vuelve te da PIN por persona, topes y una bitácora para ayudarte a controlarlo.')),
    ('clientes', 'Datos de tus clientes', '<p>Tú eres el <b>responsable</b> de los datos de las personas que se registran en tu programa y decides para qué los usas; Vorka los trata <b>solo por tu cuenta</b> (como encargado) para prestarte el servicio: mostrar su tarjeta, sumar sellos, enviar los avisos que configures y darte tus métricas. Vuelve pone en tu página de registro un <a href="/legal/vuelve/privacidad-clientes/">aviso de privacidad para clientes</a> con tus datos de contacto, pide su aceptación y separa el permiso para recibir promociones. Te comprometes a usar esos datos solo para tu programa, a no enviar promociones a quien no las aceptó, a no venderlos y a atender sus peticiones de corregir o borrar sus datos. Vorka no usa los datos de tus clientes para nada más ni los comparte con otros negocios.</p>'),
    ('avisos', 'Avisos, tarjetas en el celular y disponibilidad', '<p>Los avisos llegan a la tarjeta del cliente (Apple Wallet, Google Wallet o tarjeta web con notificaciones) y, si dejó su correo, por correo. Su entrega depende de terceros (Apple, Google, proveedores de correo y los ajustes del celular de cada persona), así que no garantizamos que cada aviso se vea. En iPhone, el aviso por cercanía muestra la tarjeta en la pantalla de bloqueo cuando la persona pasa cerca de tu sucursal y tiene activada la ubicación; no es una notificación con sonido. Hacemos lo razonable para que Vuelve esté disponible siempre, pero puede haber interrupciones por mantenimiento o fallas de terceros.</p>'),
    ('uso', 'Uso aceptable', li(
        'Solo para negocios reales y lícitos. No se permite usar Vuelve para spam, para ofrecer recompensas que no piensas cumplir, para suplantar a otro negocio ni para recabar datos de personas sin su conocimiento.',
        'Podemos suspender una cuenta que incumpla estas reglas; te avisaremos el motivo. Si la suspensión fue por un error nuestro, te reembolsamos el periodo afectado.')),
    ('conservacion', 'Qué pasa con tus datos si te vas', '<p>Si cancelas o tu prueba termina sin suscripción, conservamos tu programa y tus clientes 90 días después del fin de tu último periodo, por si vuelves. Después se borran de forma definitiva, salvo lo que la ley nos obligue a conservar (por ejemplo, tus facturas). Puedes pedir que lo borremos antes.</p>'),
    ('cambios', 'Cambios, quejas y ley aplicable', '<p>Si cambiamos estas condiciones, te avisamos por correo y publicamos la versión nueva aquí con su fecha. Si tienes una queja, escríbenos a <a href="mailto:hola@vorka.mx">hola@vorka.mx</a>; te respondemos en un máximo de 5 días hábiles. También puedes acudir a la Procuraduría Federal del Consumidor (Profeco). Estas condiciones se rigen por las leyes de México.</p>'),
]

VUELVE_PRIVACIDAD = [
    ('responsable', 'Quién es el responsable', f'<p>{RESPONSABLE} (“Vorka”), con domicilio en {DOMICILIO}, es responsable del tratamiento de los datos de los negocios y de las personas que los administran en Vuelve. Contacto: <a href="mailto:hola@vorka.mx">hola@vorka.mx</a>. Si eres cliente de un negocio que usa Vuelve, consulta el <a href="/legal/vuelve/privacidad-clientes/">aviso para clientes</a>.</p>'),
    ('datos', 'Qué datos tratamos', li(
        '<b>Cuenta:</b> correo electrónico y, si lo das, tu nombre.',
        '<b>Tu negocio:</b> nombre, giro, logo, colores, sucursales (dirección y ubicación) y los nombres de tu equipo (su PIN se guarda cifrado de forma irreversible).',
        '<b>Suscripción:</b> plan, monto, fechas y estado de tus pagos. Los datos de tu tarjeta los procesa Stripe; Vorka no los recibe.',
        '<b>Uso y seguridad:</b> bitácora de acciones y una huella cifrada e irreversible de tu dirección IP para limitar intentos repetidos.') + '<p>No pedimos datos personales sensibles.</p>'),
    ('finalidades', 'Para qué los usamos', '<p><b>Finalidades necesarias:</b> crear y mantener tu cuenta; prestar el servicio; cobrar tu suscripción y emitir facturas; enviarte correos de tu cuenta (accesos, avisos de cobro, reportes de tu programa); darte soporte y cumplir obligaciones legales; mantener la seguridad y obtener estadísticas agregadas que no te identifican. <b>Finalidad opcional:</b> enviarte novedades de Vorka México. Puedes negarte escribiendo a <a href="mailto:hola@vorka.mx">hola@vorka.mx</a> sin que eso afecte tu servicio.</p>'),
    ('compartir', 'Con quién los compartimos', '<p>No vendemos ni rentamos tus datos. Usamos proveedores que los tratan solo por nuestra cuenta: <b>Cloudflare</b> (alojamiento, base de datos e imágenes), <b>Stripe</b> (cobro de la suscripción), <b>Amazon Web Services</b> (Amazon SES), <b>Resend</b> y <b>Brevo</b> (correos), y <b>Apple</b> y <b>Google</b> (tarjetas en Wallet), algunos con servidores fuera de México. Tu nombre comercial, logo y la información de tu programa se muestran a tus clientes en sus tarjetas.</p>'),
    ('arco', 'Tus derechos ARCO', '<p>Puedes acceder, rectificar, cancelar u oponerte al uso de tus datos, y revocar tu consentimiento. Mucho lo haces desde tu cuenta. Para lo demás, escribe a <a href="mailto:hola@vorka.mx">hola@vorka.mx</a> con:</p>' + ARCO + ARCO_PLAZOS),
    ('conservacion', 'Cuánto tiempo los conservamos', li('Cuenta y programa: mientras uses Vuelve y hasta 90 días después del fin de tu último periodo.', 'Suscripción y facturación: durante los plazos fiscales (al menos 5 años).', 'Huellas de IP: se borran a más tardar 2 días después.')),
    ('cookies', 'Cookies', '<p>La app usa una sola cookie necesaria (<code>vvu</code>) para mantener tu sesión. Las páginas de registro y las tarjetas de tus clientes no usan cookies de rastreo.</p>'),
    ('cambios', 'Cambios a este aviso', '<p>Publicaremos cualquier cambio en esta página con su fecha y, si es relevante, te avisaremos por correo antes de que aplique.</p>'),
]

# Agenda (citas en línea por suscripción; la app en agenda.vorka.mx y las páginas de reservas en vorka.mx/citas). Mismas bases
# que Vuelve (LFPDPPP 2025, LFPC: renovación automática informada y cancelación por el mismo medio). Debe revisarlo un abogado.
MIGAS_AGENDA = '<a href="/tienda/">Tienda</a><span>/</span><a href="/tienda/agenda/">Agenda</a>'
PRIVACIDAD_CLIENTES_AGENDA = 'https://agenda.vorka.mx/citas/privacidad-clientes'
AGENDA = [
    ('quien', 'Quién presta el servicio', f'<p>Agenda es una plataforma de citas en línea (página de reservas, horarios de tu equipo, recordatorios y registro de tus clientes) para consultorios y negocios de servicios, desarrollada y prestada por {RESPONSABLE} (en adelante, “Vorka”), con domicilio en {DOMICILIO}. Contacto: <a href="mailto:hola@vorka.mx">hola@vorka.mx</a>.</p><p>Estas condiciones son el contrato entre Vorka y el negocio que usa Agenda (“tú”). Al crear tu cuenta o suscribirte las aceptas, junto con los <a href="/legal/terminos/">términos de la tienda</a> y el <a href="/legal/agenda/privacidad/">aviso de privacidad de Agenda</a>.</p>'),
    ('prueba', 'Prueba gratis', li(
        'Al crear tu agenda tienes 30 días naturales con todas las funciones, sin dar una tarjeta. No se te cobra nada al terminar.',
        'Si al terminar la prueba no te suscribes, tu agenda queda en pausa: tu página dice que no recibe citas en línea, pero tus citas, tus clientes y tu configuración se quedan guardados. Te suscribes cuando quieras y todo sigue donde lo dejaste.')),
    ('suscripcion', 'Suscripción, precio y renovación automática', li(
        'El plan es <b>mensual o anual</b>, en pesos mexicanos con IVA incluido, e incluye un profesional (la persona que atiende las citas). Cada profesional adicional se suma a tu plan con el mismo periodo. El precio vigente se muestra en <a href="/tienda/agenda/">vorka.mx/tienda/agenda</a> antes de pagar.',
        'El <b>paquete Agenda + Vuelve</b> es una sola suscripción que abre las dos apps con el mismo correo. Incluye un profesional de Agenda y una sucursal de Vuelve; lo adicional se suma con el precio de cada app. Para Vuelve aplican además las <a href="/legal/vuelve/">condiciones de Vuelve</a>.',
        '<b>La suscripción se renueva sola</b> al final de cada periodo y se cobra a la tarjeta que registraste, a través de Stripe. Vorka nunca recibe los datos de tu tarjeta.',
        'Si agregas o quitas profesionales a mitad de un periodo, Stripe calcula la parte proporcional y la suma o la descuenta en tu siguiente cobro.',
        'Si un cobro falla, Stripe lo reintenta durante algunos días y te avisamos; mientras tanto tu agenda sigue funcionando. Si no se logra cobrar, la suscripción se cancela y tu agenda queda en pausa.',
        'Si cambiamos el precio, te avisamos por correo al menos 30 días antes y el nuevo precio aplica hasta tu siguiente renovación después de ese aviso.',
        'Si necesitas factura (CFDI), pídela a <a href="mailto:hola@vorka.mx">hola@vorka.mx</a> con tus datos fiscales dentro del mismo mes del cobro.')),
    ('cancelar', 'Cancelación y reembolsos', li(
        'Cancelas cuando quieras desde Agenda › Cuenta › Administrar mi suscripción, sin llamadas ni trámites. Tu agenda sigue activa hasta el final del periodo que ya pagaste; no se hacen cobros nuevos.',
        'Por ser un servicio que se presta de inmediato, no hay reembolsos proporcionales por cancelar a la mitad de un periodo, salvo que una falla atribuible a Agenda te impida usarla y no la resolvamos en un plazo razonable; en ese caso te devolvemos la parte proporcional.',
        'Si pagaste un plan anual y cancelas dentro de los 10 días naturales siguientes al primer cobro, te devolvemos tu dinero completo si lo pides a <a href="mailto:hola@vorka.mx">hola@vorka.mx</a>.')),
    ('citas', 'Tus citas y tus compromisos con tus clientes', li(
        'Tú defines tus servicios, horarios, precios informativos y reglas para cambiar o cancelar. <b>Frente a tus clientes, la cita y el servicio los das tú.</b> Vorka solo presta la herramienta y no cobra las citas: tus clientes te pagan directo.',
        'Revisa que tu horario y tus días bloqueados estén al día: Agenda ofrece las horas libres según lo que configuraste.',
        'Si cancelas o cambias una cita, avísale a tu cliente; Agenda le manda un correo si dejó el suyo.')),
    ('clientes', 'Datos de tus clientes', f'<p>Tú eres el <b>responsable</b> de los datos de las personas que agendan contigo (nombre, WhatsApp, correo opcional, sus citas y tus notas) y decides para qué los usas; Vorka los trata <b>solo por tu cuenta</b> (como encargado) para prestarte el servicio: mostrar tu página, apartar sus citas, mandarles su confirmación y sus recordatorios, y darte su historial. En cada reserva Agenda muestra un <a href="{PRIVACIDAD_CLIENTES_AGENDA}">aviso de privacidad para clientes</a> y pide su aceptación. Te comprometes a usar esos datos solo para atender sus citas, a no venderlos, a no usarlos para publicidad que no aceptaron y a atender sus peticiones de corregir o borrar sus datos. Vorka no usa los datos de tus clientes para nada más ni los comparte con otros negocios.</p>'),
    ('avisos', 'Correos, recordatorios y disponibilidad', '<p>Los recordatorios por correo (24 y 2 horas antes) llegan solo a quien dejó su correo, y su entrega depende de proveedores de correo y de la bandeja de cada persona, así que no garantizamos que cada correo se vea. El botón «Recordar por WhatsApp» abre WhatsApp en tu celular con el mensaje listo: lo mandas tú desde tu número. Hacemos lo razonable para que Agenda esté disponible siempre, pero puede haber interrupciones por mantenimiento o fallas de terceros.</p>'),
    ('uso', 'Uso aceptable', li(
        'Solo para negocios reales y lícitos. No se permite usar Agenda para spam, para ofrecer servicios que no prestas, para suplantar a otro negocio ni para recabar datos de personas sin su conocimiento.',
        'Podemos suspender una cuenta que incumpla estas reglas; te avisaremos el motivo. Si la suspensión fue por un error nuestro, te reembolsamos el periodo afectado.')),
    ('conservacion', 'Qué pasa con tus datos si te vas', '<p>Si cancelas o tu prueba termina sin suscripción, conservamos tu agenda, tus citas y tus clientes 90 días después del fin de tu último periodo, por si vuelves. Después se borran de forma definitiva, salvo lo que la ley nos obligue a conservar (por ejemplo, tus facturas). Puedes pedir que lo borremos antes.</p>'),
    ('cambios', 'Cambios, quejas y ley aplicable', '<p>Si cambiamos estas condiciones, te avisamos por correo y publicamos la versión nueva aquí con su fecha. Si tienes una queja, escríbenos a <a href="mailto:hola@vorka.mx">hola@vorka.mx</a>; te respondemos en un máximo de 5 días hábiles. También puedes acudir a la Procuraduría Federal del Consumidor (Profeco). Estas condiciones se rigen por las leyes de México.</p>'),
]

# Brillo (control diario para estéticas y salones por suscripción; la app en brillo.vorka.mx). Mismas bases que Agenda y Vuelve
# (LFPDPPP 2025, LFPC: renovación automática informada y cancelación por el mismo medio). Aquí además: datos del equipo del salón
# (sueldos, comisiones, evaluaciones) y la conexión opcional con Google Calendar. Debe revisarlo un abogado.
MIGAS_BRILLO = '<a href="/tienda/">Tienda</a><span>/</span><a href="/tienda/brillo/">Brillo</a>'
BRILLO = [
    ('quien', 'Quién presta el servicio', f'<p>Brillo es una herramienta para administrar el día a día de estéticas, salones, barberías, estudios de uñas y spas (registro de servicios, lista de precios, agenda, corte de caja, incidencias, inventario, gastos y evaluación del equipo), desarrollada y prestada por {RESPONSABLE} (en adelante, “Vorka”), con domicilio en {DOMICILIO}. Contacto: <a href="mailto:hola@vorka.mx">hola@vorka.mx</a>.</p><p>Estas condiciones son el contrato entre Vorka y el negocio que usa Brillo (“tú”). Al crear tu cuenta o suscribirte las aceptas, junto con los <a href="/legal/terminos/">términos de la tienda</a> y el <a href="/legal/brillo/privacidad/">aviso de privacidad de Brillo</a>.</p>'),
    ('prueba', 'Prueba gratis', li(
        'Al dar de alta tu salón tienes 7 días naturales con todas las funciones, sin dar una tarjeta. No se te cobra nada al terminar.',
        'Si al terminar la prueba no te suscribes, Brillo queda en pausa: puedes consultar todo, pero no registrar ni cambiar nada. Tu información se queda guardada y, si te suscribes, todo sigue donde lo dejaste.')),
    ('suscripcion', 'Planes, precio y renovación automática', li(
        'Los planes son <b>mensuales o anuales</b>, en pesos mexicanos con IVA incluido: <b>Básico</b> (una sucursal y hasta 3 personas del equipo además de la dueña) y <b>Profesional</b> (hasta 8 personas por sucursal). Cada sucursal adicional se suma a tu plan con el mismo periodo y trae su propio equipo de hasta 8 personas. En Profesional, cada persona adicional por encima de ese tope se suma a tu plan con el mismo periodo. El precio vigente se muestra en <a href="/tienda/brillo/">vorka.mx/tienda/brillo</a> antes de pagar.',
        'El <b>paquete Brillo + Vuelve</b> es una sola suscripción, por sucursal, que abre Brillo Profesional (con su agenda de citas y hasta 8 personas por sucursal) y Vuelve con el mismo correo. Para Vuelve aplican además sus propias <a href="/legal/vuelve/">condiciones de Vuelve</a>.',
        '<b>La suscripción se renueva sola</b> al final de cada periodo y se cobra a la tarjeta que registraste, a través de Stripe. Vorka nunca recibe los datos de tu tarjeta.',
        'Si agregas o quitas sucursales o personas a mitad de un periodo, Stripe calcula la parte proporcional y la suma o la descuenta en tu siguiente cobro.',
        'Si un cobro falla, Stripe lo reintenta durante algunos días y te avisamos; mientras tanto Brillo sigue funcionando. Si no se logra cobrar, la suscripción se cancela y Brillo queda en pausa.',
        'Si cambiamos el precio, te avisamos por correo al menos 30 días antes y el nuevo precio aplica hasta tu siguiente renovación después de ese aviso.',
        'Si necesitas factura (CFDI), pídela a <a href="mailto:hola@vorka.mx">hola@vorka.mx</a> con tus datos fiscales dentro del mismo mes del cobro.')),
    ('cancelar', 'Cancelación y reembolsos', li(
        'Cancelas cuando quieras desde Brillo › Cuenta › Administrar mi suscripción, sin llamadas ni trámites. Brillo sigue activo hasta el final del periodo que ya pagaste; no se hacen cobros nuevos.',
        'Por ser un servicio que se presta de inmediato, no hay reembolsos proporcionales por cancelar a la mitad de un periodo, salvo que una falla atribuible a Brillo te impida usarlo y no la resolvamos en un plazo razonable; en ese caso te devolvemos la parte proporcional.',
        'Si pagaste un plan anual y cancelas dentro de los 10 días naturales siguientes al primer cobro, te devolvemos tu dinero completo si lo pides a <a href="mailto:hola@vorka.mx">hola@vorka.mx</a>.')),
    ('negocio', 'Tu negocio, tu dinero y tus decisiones', li(
        'Brillo <b>registra y calcula</b>: no cobra a tus clientas, no recibe ni guarda dinero y no paga sueldos. Los cortes, comisiones, utilidad y reportes salen de lo que tu equipo registra; revísalos antes de tomar decisiones o de pagar.',
        'Tú defines tus precios, comisiones, sueldos, reglas y protocolos. Frente a tus clientas, el servicio lo das tú.',
        'Las evaluaciones del equipo son una herramienta de gestión. Las decisiones laborales que tomes con ellas son tuyas y deben apegarse a la legislación laboral aplicable.')),
    ('datos', 'Datos de tus clientas y de tu equipo', f'<p>Tú eres el <b>responsable</b> de los datos de las personas que atiende tu salón (nombre, WhatsApp, sus servicios, anticipos, citas y notas) y de los de tu equipo (nombre, puesto, sueldo, comisiones, asistencia, tareas, registros y evaluaciones). Vorka los trata <b>solo por tu cuenta</b> (como encargado) para prestarte el servicio. Te comprometes a informar a tus clientas y a tu equipo cómo usas sus datos, a usarlos solo para la operación del salón, a no venderlos y a atender sus peticiones de corregir o borrar sus datos.</p><p>Brillo <b>no guarda las fotos de los trabajos</b>: solo recuerda mandarlas al grupo de WhatsApp del salón y anota si la clienta lo autorizó. Las fotos de incidencias y garantías sí se guardan, como evidencia, y solo las ve la administración del salón. Súbelas solo con autorización de la clienta.</p>'),
    ('google', 'Google Calendar', '<p>Si conectas el Google Calendar del salón, Brillo crea, mueve y cancela ahí las citas que agendes y muestra en tu agenda los eventos de ese calendario. Solo pide permiso para ver y editar eventos y para ver la lista de tus calendarios, y usa esos datos solo para esto, conforme a la Política de Datos del Usuario de los Servicios de las APIs de Google. Puedes desconectarlo cuando quieras desde Brillo o desde tu cuenta de Google.</p>'),
    ('uso', 'Uso aceptable', li(
        'Solo para negocios reales y lícitos. No se permite usar Brillo para registrar datos de personas sin su conocimiento ni para fines distintos a la operación del salón.',
        'Podemos suspender una cuenta que incumpla estas reglas; te avisaremos el motivo. Si la suspensión fue por un error nuestro, te reembolsamos el periodo afectado.')),
    ('disponibilidad', 'Disponibilidad', '<p>Hacemos lo razonable para que Brillo esté disponible siempre, pero puede haber interrupciones por mantenimiento o fallas de terceros (internet, Google, proveedores de correo).</p>'),
    ('conservacion', 'Qué pasa con tus datos si te vas', '<p>Si cancelas o tu prueba termina sin suscripción, conservamos la información de tu salón 90 días después del fin de tu último periodo, por si vuelves. Después se borra de forma definitiva, salvo lo que la ley nos obligue a conservar (por ejemplo, tus facturas). Puedes pedir que la borremos antes o descargar tus registros en CSV.</p>'),
    ('cambios', 'Cambios, quejas y ley aplicable', '<p>Si cambiamos estas condiciones, te avisamos por correo y publicamos la versión nueva aquí con su fecha. Si tienes una queja, escríbenos a <a href="mailto:hola@vorka.mx">hola@vorka.mx</a>; te respondemos en un máximo de 5 días hábiles. También puedes acudir a la Procuraduría Federal del Consumidor (Profeco). Estas condiciones se rigen por las leyes de México.</p>'),
]
BRILLO_PRIVACIDAD = [
    ('responsable', 'Quién es el responsable', f'<p>{RESPONSABLE} (“Vorka”), con domicilio en {DOMICILIO}, es responsable del tratamiento de los datos de los negocios y de las personas que los administran en Brillo (dueña, administración y finanzas). Contacto: <a href="mailto:hola@vorka.mx">hola@vorka.mx</a>. Los datos de las clientas y del equipo de cada salón los trata Vorka por cuenta del salón, que es su responsable.</p>'),
    ('datos', 'Qué datos tratamos', li(
        '<b>Cuenta:</b> correo electrónico y, si la creas, tu contraseña (guardada cifrada de forma irreversible). El equipo que entra con PIN: su nombre y su PIN (guardado cifrado).',
        '<b>Tu salón:</b> nombre, logo, color, sucursales, lista de precios, protocolos, equipo, sueldos y comisiones, registros de servicios, cortes, incidencias, inventario, gastos y evaluaciones.',
        '<b>Google Calendar (opcional):</b> si lo conectas, el correo de la cuenta de Google y los eventos del calendario que elijas.',
        '<b>Suscripción:</b> plan, sucursales, monto, fechas y estado de tus pagos. Los datos de tu tarjeta los procesa Stripe; Vorka no los recibe.',
        '<b>Uso y seguridad:</b> bitácora de acciones y una huella cifrada e irreversible de la dirección IP para limitar intentos repetidos.') + '<p>No pedimos datos personales sensibles. Te pedimos no capturar datos de salud en las notas.</p>'),
    ('finalidades', 'Para qué los usamos', '<p><b>Finalidades necesarias:</b> crear y mantener tu cuenta; prestar el servicio; cobrar tu suscripción y emitir facturas; enviarte correos de tu cuenta (accesos y avisos de cobro); darte soporte y cumplir obligaciones legales; mantener la seguridad y obtener estadísticas agregadas que no te identifican. <b>Finalidad opcional:</b> enviarte novedades de Vorka México. Puedes negarte escribiendo a <a href="mailto:hola@vorka.mx">hola@vorka.mx</a> sin que eso afecte tu servicio.</p>'),
    ('compartir', 'Con quién los compartimos', '<p>No vendemos ni rentamos tus datos. Usamos proveedores que los tratan solo por nuestra cuenta: <b>Cloudflare</b> (alojamiento, base de datos e imágenes), <b>Stripe</b> (cobro de la suscripción), <b>Google</b> (solo si conectas tu calendario) y <b>Amazon Web Services</b> (Amazon SES), <b>Resend</b> y <b>Brevo</b> (correos), algunos con servidores fuera de México.</p>'),
    ('arco', 'Tus derechos ARCO', '<p>Puedes acceder, rectificar, cancelar u oponerte al uso de tus datos, y revocar tu consentimiento. Mucho lo haces desde tu cuenta. Para lo demás, escribe a <a href="mailto:hola@vorka.mx">hola@vorka.mx</a> con:</p>' + ARCO + ARCO_PLAZOS),
    ('conservacion', 'Cuánto tiempo los conservamos', li('Cuenta y salón: mientras uses Brillo y hasta 90 días después del fin de tu último periodo.', 'Suscripción y facturación: durante los plazos fiscales (al menos 5 años).', 'Huellas de IP: se borran a más tardar 2 días después.')),
    ('cookies', 'Cookies', '<p>La app usa dos cookies necesarias: <code>vbl</code> para la sesión de la dueña, la administración y finanzas, y <code>vble</code> para el turno de cada técnica (12 horas). No usa cookies de rastreo.</p>'),
    ('cambios', 'Cambios a este aviso', '<p>Publicaremos cualquier cambio en esta página con su fecha y, si es relevante, te avisaremos por correo antes de que aplique.</p>'),
]

AGENDA_PRIVACIDAD = [
    ('responsable', 'Quién es el responsable', f'<p>{RESPONSABLE} (“Vorka”), con domicilio en {DOMICILIO}, es responsable del tratamiento de los datos de los negocios y de las personas que los administran en Agenda. Contacto: <a href="mailto:hola@vorka.mx">hola@vorka.mx</a>. Si agendaste una cita con un negocio que usa Agenda, consulta el <a href="{PRIVACIDAD_CLIENTES_AGENDA}">aviso para clientes</a>.</p>'),
    ('datos', 'Qué datos tratamos', li(
        '<b>Cuenta:</b> correo electrónico y, si la creas, tu contraseña (guardada cifrada de forma irreversible).',
        '<b>Tu negocio:</b> nombre, giro, logo, color, dirección o si atiendes en línea, WhatsApp, tus servicios, horarios y los nombres de los profesionales de tu equipo.',
        '<b>Suscripción:</b> plan, número de profesionales, monto, fechas y estado de tus pagos. Los datos de tu tarjeta los procesa Stripe; Vorka no los recibe.',
        '<b>Uso y seguridad:</b> bitácora de acciones y una huella cifrada e irreversible de tu dirección IP para limitar intentos repetidos.') + '<p>No pedimos datos personales sensibles.</p>'),
    ('finalidades', 'Para qué los usamos', '<p><b>Finalidades necesarias:</b> crear y mantener tu cuenta; prestar el servicio; cobrar tu suscripción y emitir facturas; enviarte correos de tu cuenta (accesos, citas nuevas, canceladas o cambiadas, avisos de cobro); darte soporte y cumplir obligaciones legales; mantener la seguridad y obtener estadísticas agregadas que no te identifican. <b>Finalidad opcional:</b> enviarte novedades de Vorka México. Puedes negarte escribiendo a <a href="mailto:hola@vorka.mx">hola@vorka.mx</a> sin que eso afecte tu servicio.</p>'),
    ('compartir', 'Con quién los compartimos', '<p>No vendemos ni rentamos tus datos. Usamos proveedores que los tratan solo por nuestra cuenta: <b>Cloudflare</b> (alojamiento, base de datos e imágenes), <b>Stripe</b> (cobro de la suscripción), y <b>Amazon Web Services</b> (Amazon SES), <b>Resend</b> y <b>Brevo</b> (correos), algunos con servidores fuera de México. Tu nombre comercial, logo, dirección, WhatsApp, servicios y horarios se muestran a tus clientes en tu página de citas.</p>'),
    ('arco', 'Tus derechos ARCO', '<p>Puedes acceder, rectificar, cancelar u oponerte al uso de tus datos, y revocar tu consentimiento. Mucho lo haces desde tu cuenta. Para lo demás, escribe a <a href="mailto:hola@vorka.mx">hola@vorka.mx</a> con:</p>' + ARCO + ARCO_PLAZOS),
    ('conservacion', 'Cuánto tiempo los conservamos', li('Cuenta y agenda: mientras uses Agenda y hasta 90 días después del fin de tu último periodo.', 'Suscripción y facturación: durante los plazos fiscales (al menos 5 años).', 'Huellas de IP: se borran a más tardar 2 días después.')),
    ('cookies', 'Cookies', '<p>La app usa una sola cookie necesaria (<code>vag</code>) para mantener tu sesión. Las páginas de reservas de tus clientes no usan cookies de rastreo.</p>'),
    ('cambios', 'Cambios a este aviso', '<p>Publicaremos cualquier cambio en esta página con su fecha y, si es relevante, te avisaremos por correo antes de que aplique.</p>'),
]

# Cuentas (registro de préstamos personales por suscripción, en cuentas.vorka.mx). Mismas bases que Vuelve (LFPDPPP 2025,
# LFPC: renovación automática informada y cancelación por el mismo medio). Aquí además: no es entidad financiera. Debe revisarlo un abogado.
MIGAS_CUENTAS = '<a href="/tienda/">Tienda</a><span>/</span><a href="/tienda/cuentas/">Cuentas</a>'
CUENTAS = [
    ('quien', 'Quién presta el servicio', f'<p>Cuentas es una herramienta de software para llevar el registro de préstamos personales entre familiares, amigos y personas de confianza (lo que se entregó, los abonos, los intereses pactados y el saldo), desarrollada y prestada por {RESPONSABLE} (en adelante, “Vorka”), con domicilio en {DOMICILIO}. Contacto: <a href="mailto:hola@vorka.mx">hola@vorka.mx</a>.</p><p>Estas condiciones son el contrato entre Vorka y la persona que usa Cuentas (“tú”). Al crear tu cuenta o suscribirte las aceptas, junto con los <a href="/legal/terminos/">términos de la tienda</a> y el <a href="/legal/cuentas/privacidad/">aviso de privacidad de Cuentas</a>.</p>'),
    ('no-es', 'Qué es y qué no es Cuentas', li(
        'Cuentas <b>solo registra y calcula</b>. No es un banco, una institución financiera ni una plataforma de financiamiento colectivo: no capta ni custodia dinero, no hace transferencias, no otorga créditos, no conecta a quien presta con quien pide prestado y no reporta a burós de crédito.',
        'El dinero se entrega y se paga directamente entre las personas, por sus propios medios. Los movimientos se capturan a mano y su estado (confirmado o por confirmar) es solo para tu control: no es una verificación bancaria.',
        '<b>Cuentas no sustituye un contrato ni asesoría jurídica, fiscal o financiera.</b> Los préstamos, sus intereses y sus obligaciones fiscales son responsabilidad de las partes. Para montos importantes te recomendamos un contrato o pagaré por escrito y consultar a un profesional.')),
    ('prueba', 'Plan gratis y prueba', li(
        'Cuentas es <b>gratis para siempre con 1 préstamo activo</b> (sin archivar, sin eliminar y sin liquidar), con todas sus funciones. No pedimos tarjeta.',
        'Al crear tu cuenta tienes además 7 días naturales para llevar todos los préstamos que quieras. No se te cobra nada al terminar.',
        'Si sin suscripción tienes más de 1 préstamo activo, tu cuenta queda en <b>modo consulta</b>: puedes ver, descargar e imprimir todos tus registros, pero no agregar ni cambiar movimientos. Archiva los que ya terminaron o suscríbete y todo sigue donde lo dejaste.')),
    ('referidos', 'Invita y gana', li(
        'Desde Cuentas › Ajustes tienes un enlace para invitar. Por cada persona que se registre con él y se suscriba por primera vez, te regalamos <b>un mes</b>: si tienes suscripción, como saldo a favor en tu siguiente cobro; si no, como 30 días de acceso completo.',
        'El premio es uno por cada cuenta invitada, no se cambia por dinero y no aplica a cuentas propias ni duplicadas. Podemos retirarlo si detectamos abuso.')),
    ('suscripcion', 'Suscripción, precio y renovación automática', li(
        'El plan es <b>mensual o anual</b>, en pesos mexicanos con IVA incluido. El precio vigente se muestra en <a href="/tienda/cuentas/">vorka.mx/tienda/cuentas</a> antes de pagar.',
        '<b>La suscripción se renueva sola</b> al final de cada periodo (cada mes o cada año, según tu plan) y se cobra a la tarjeta que registraste, a través de Stripe. Vorka nunca recibe los datos de tu tarjeta.',
        'Si un cobro falla, Stripe lo reintenta durante algunos días y te avisamos; mientras tanto tu cuenta sigue funcionando. Si no se logra cobrar, la suscripción se cancela y vuelves al plan gratis.',
        'Si cambiamos el precio, te avisamos por correo al menos 30 días antes y el nuevo precio aplica hasta tu siguiente renovación después de ese aviso.',
        'Si necesitas factura (CFDI), pídela a <a href="mailto:hola@vorka.mx">hola@vorka.mx</a> con tus datos fiscales dentro del mismo mes del cobro.')),
    ('cancelar', 'Cancelación y reembolsos', li(
        'Cancelas cuando quieras desde Cuentas › Ajustes › Suscripción, sin llamadas ni trámites. Tu cuenta sigue completa hasta el final del periodo que ya pagaste; no se hacen cobros nuevos.',
        'Antes y después de cancelar puedes descargar tus estados de cuenta en PDF y Excel.',
        'Por ser un servicio que se presta de inmediato, no hay reembolsos proporcionales por cancelar a la mitad de un periodo, salvo que una falla atribuible a Cuentas te impida usarlo y no la resolvamos en un plazo razonable; en ese caso te devolvemos la parte proporcional.',
        'Si pagaste un plan anual y cancelas dentro de los 10 días naturales siguientes al cobro, te devolvemos tu dinero completo si lo pides a <a href="mailto:hola@vorka.mx">hola@vorka.mx</a>.')),
    ('calculos', 'Cálculos y tu información', li(
        'Cuentas calcula con las condiciones que tú capturas: interés simple sobre el saldo pendiente, sin sumar intereses al capital y sin cargos por atraso salvo que los registres como pactados. Cada cálculo se puede revisar en el estado de cuenta.',
        'Revisamos los cálculos con pruebas automáticas, pero los resultados dependen de que los datos capturados sean correctos. Revisa tus registros antes de usarlos para cualquier trámite.',
        'Los intereses y condiciones deben acordarse de forma clara entre las partes y ser razonables. En México, un juez puede reducir intereses que considere excesivos.')),
    ('terceros', 'Datos de las personas que registras', '<p>Al registrar a otra persona (a quien le prestas), declaras que tienes una relación con ella y que usarás sus datos solo para llevar el registro del préstamo. Te pedimos registrar lo mínimo (su nombre y, si quieres, cómo contactarla) y nunca datos bancarios ni sensibles. Cuentas no contacta a esas personas. Si compartes un enlace de solo lectura, quien lo tenga podrá ver ese estado de cuenta hasta que lo desactives.</p>'),
    ('uso', 'Uso aceptable', li(
        'Solo para llevar registros de préstamos lícitos entre personas. No se permite usar Cuentas para cobranza abusiva, amenazas, exhibición pública de deudas, presión a familiares o conocidos, préstamos usurarios ni actividades ilícitas, ni como si fuera una entidad financiera.',
        'Podemos suspender una cuenta que incumpla estas reglas; te avisaremos el motivo. Si la suspensión fue por un error nuestro, te reembolsamos el periodo afectado.')),
    ('disponibilidad', 'Disponibilidad', '<p>Hacemos lo razonable para que Cuentas esté disponible siempre y para proteger tu información, pero puede haber interrupciones por mantenimiento o fallas de terceros. Te recomendamos descargar tus estados de cuenta de vez en cuando.</p>'),
    ('conservacion', 'Qué pasa con tus datos si te vas', '<p>Si cancelas o tu prueba termina sin suscripción, tus registros siguen disponibles en modo consulta durante 12 meses después del fin de tu último periodo, para que puedas descargarlos. Después se borran de forma definitiva, salvo lo que la ley nos obligue a conservar (por ejemplo, tus facturas). Puedes pedir que los borremos antes.</p>'),
    ('cambios', 'Cambios, quejas y ley aplicable', '<p>Si cambiamos estas condiciones, te avisamos por correo y publicamos la versión nueva aquí con su fecha. Si tienes una queja, escríbenos a <a href="mailto:hola@vorka.mx">hola@vorka.mx</a>; te respondemos en un máximo de 5 días hábiles. También puedes acudir a la Procuraduría Federal del Consumidor (Profeco). Estas condiciones se rigen por las leyes de México.</p>'),
]

CUENTAS_PRIVACIDAD = [
    ('responsable', 'Quién es el responsable', f'<p>{RESPONSABLE} (“Vorka”), con domicilio en {DOMICILIO}, es responsable del tratamiento de los datos de las personas que usan Cuentas. Contacto: <a href="mailto:hola@vorka.mx">hola@vorka.mx</a>.</p>'),
    ('datos', 'Qué datos tratamos', li(
        '<b>Tu cuenta:</b> correo electrónico y nombre; y de quienes invites a tu cuenta, su correo y nombre.',
        '<b>Tus registros:</b> las personas que registras (nombre y, si los capturas, relación, teléfono, correo y notas), tus préstamos, sus condiciones, movimientos, referencias, comprobantes y contratos que subas, y tus recordatorios.',
        '<b>Suscripción:</b> plan, monto, fechas y estado de tus pagos. Los datos de tu tarjeta los procesa Stripe; Vorka no los recibe.',
        '<b>Uso y seguridad:</b> historial de cambios de tus registros y la dirección IP para limitar intentos repetidos de acceso.') + '<p>No pedimos datos bancarios, contraseñas bancarias ni datos personales sensibles. Te pedimos no capturarlos en notas ni comprobantes.</p>'),
    ('finalidades', 'Para qué los usamos', '<p><b>Finalidades necesarias:</b> crear y mantener tu cuenta; guardar tus registros, calcular saldos y generar estados de cuenta; enviarte códigos de acceso y, si lo activas, recordatorios; cobrar tu suscripción y emitir facturas; darte soporte y cumplir obligaciones legales; mantener la seguridad. <b>Finalidad opcional:</b> enviarte novedades de Vorka México. Puedes negarte escribiendo a <a href="mailto:hola@vorka.mx">hola@vorka.mx</a> sin que eso afecte tu servicio.</p><p>Los datos de las personas que registras se tratan <b>solo por tu cuenta</b>, para llevar tu registro: no las contactamos, no los usamos para nada más y no los compartimos.</p>'),
    ('compartir', 'Con quién los compartimos', '<p>No vendemos ni rentamos datos. Usamos proveedores que los tratan solo por nuestra cuenta: <b>Cloudflare</b> (alojamiento, base de datos y archivos), <b>Stripe</b> (cobro de la suscripción) y <b>Resend</b> (correos), algunos con servidores fuera de México. Si compartes un enlace de solo lectura, quien lo tenga verá ese estado de cuenta.</p>'),
    ('arco', 'Tus derechos ARCO', '<p>Puedes acceder, rectificar, cancelar u oponerte al uso de tus datos, y revocar tu consentimiento. Mucho lo haces desde tu cuenta. Para lo demás, escribe a <a href="mailto:hola@vorka.mx">hola@vorka.mx</a> con:</p>' + ARCO + ARCO_PLAZOS),
    ('conservacion', 'Cuánto tiempo los conservamos', li('Cuenta y registros: mientras uses Cuentas y hasta 12 meses después del fin de tu último periodo.', 'Suscripción y facturación: durante los plazos fiscales (al menos 5 años).', 'Códigos de acceso: se borran a más tardar un día después de vencer.')),
    ('cookies', 'Cookies', '<p>Cuentas usa una sola cookie necesaria (<code>cs</code>) para mantener tu sesión. No usa cookies de rastreo ni publicidad.</p>'),
    ('cambios', 'Cambios a este aviso', '<p>Publicaremos cualquier cambio en esta página con su fecha y, si es relevante, te avisaremos por correo antes de que aplique.</p>'),
]

# Vende (registro de clientas, pedidos y cobros para vendedoras independientes, en vende.vorka.mx). Mismas bases que Cuentas y Vuelve
# (LFPDPPP 2025, LFPC: renovación automática informada y cancelación por el mismo medio). Aquí además: programas patrocinados y datos
# de las clientas que registra la vendedora. BORRADOR: debe revisarlo un abogado antes de activar la venta.
MIGAS_VENDE = '<a href="/tienda/">Tienda</a><span>/</span><a href="/tienda/vende/">Vende</a>'
VENDE = [
    ('quien', 'Quién presta el servicio', f'<p>Vende es una herramienta de software para que vendedoras independientes (venta por catálogo, venta directa y comida por encargo) lleven el registro de sus clientas, productos, pedidos, cobros y ganancia, desarrollada y prestada por {RESPONSABLE} (en adelante, “Vorka”), con domicilio en {DOMICILIO}. Contacto: <a href="mailto:hola@vorka.mx">hola@vorka.mx</a>.</p><p>Estas condiciones son el contrato entre Vorka y la persona que usa Vende (“tú”). Al crear tu cuenta o suscribirte las aceptas, junto con los <a href="/legal/terminos/">términos de la tienda</a> y el <a href="/legal/vende/privacidad/">aviso de privacidad de Vende</a>.</p>'),
    ('no-es', 'Qué es y qué no es Vende', li(
        'Vende <b>solo registra y calcula</b>. No es un banco ni una institución financiera: no capta ni custodia dinero, no hace transferencias, no otorga créditos y no cobra a nombre de nadie.',
        'Tus clientas te pagan directamente a ti, por sus propios medios (efectivo o transferencia). Los pedidos y abonos se capturan a mano: no son una verificación bancaria.',
        'Vende <b>nunca escribe ni cobra a tus clientas por su cuenta</b>. Los mensajes de WhatsApp los envías tú, desde tu teléfono, cuando tú decides.',
        'Vende no está afiliada a las marcas cuyos productos vendes. Las marcas se capturan solo como texto para organizar tu catálogo.')),
    ('planes', 'Plan gratis, prueba y Vende Pro', li(
        'Vende es <b>gratis para siempre</b> con límites de uso que se muestran en <a href="/tienda/vende/">vorka.mx/tienda/vende</a> y en la app (clientas, pedidos al mes y productos). No pedimos tarjeta.',
        'Al crear tu cuenta tienes 7 días naturales sin límites. No se te cobra nada al terminar.',
        'Si llegas a un límite del plan gratis, puedes seguir viendo, descargando y exportando todo; solo no podrás agregar más hasta el siguiente mes o hasta suscribirte a Vende Pro.')),
    ('programas', 'Programas patrocinados', li(
        'Una marca, un distribuidor o una líder pueden patrocinar un programa para que sus vendedoras usen Vende Pro sin pagar. En ese caso el patrocinador paga a Vorka por separado; tú no pagas nada.',
        'El patrocinador y tu líder solo ven <b>indicadores agregados</b> de tu actividad (por ejemplo, pedidos del mes o días sin actividad). <b>Nunca ven los datos personales de tus clientas.</b>',
        'Puedes salir de un programa cuando quieras. Tus clientas, pedidos y cuentas siguen siendo tuyos y te los llevas.')),
    ('suscripcion', 'Suscripción, precio y renovación automática', li(
        'Vende Pro es <b>mensual o anual</b>, en pesos mexicanos con IVA incluido. El precio vigente se muestra en <a href="/tienda/vende/">vorka.mx/tienda/vende</a> antes de pagar.',
        '<b>La suscripción se renueva sola</b> al final de cada periodo y se cobra a la tarjeta que registraste, a través de Stripe. Vorka nunca recibe los datos de tu tarjeta.',
        'Si un cobro falla, Stripe lo reintenta durante algunos días; mientras tanto tu cuenta sigue funcionando. Si no se logra cobrar, vuelves al plan gratis.',
        'Si cambiamos el precio, te avisamos por correo al menos 30 días antes y el nuevo precio aplica hasta tu siguiente renovación después de ese aviso.',
        'Si necesitas factura (CFDI), pídela a <a href="mailto:hola@vorka.mx">hola@vorka.mx</a> con tus datos fiscales dentro del mismo mes del cobro.')),
    ('cancelar', 'Cancelación y reembolsos', li(
        'Cancelas cuando quieras desde Vende › Ajustes › Administrar suscripción, sin llamadas ni trámites. Sigues con Vende Pro hasta el final del periodo pagado.',
        'Por ser un servicio que se presta de inmediato, no hay reembolsos proporcionales por cancelar a la mitad de un periodo, salvo una falla atribuible a Vende que no resolvamos en un plazo razonable.',
        'Si pagaste un plan anual y cancelas dentro de los 10 días naturales siguientes al cobro, te devolvemos tu dinero completo si lo pides a <a href="mailto:hola@vorka.mx">hola@vorka.mx</a>.')),
    ('clientas', 'Datos de tus clientas', '<p>Al registrar a tus clientas declaras que tienes una relación comercial con ellas y que usarás sus datos solo para atenderlas. Tú eres responsable de esos datos; Vorka los trata por tu cuenta. Registra solo lo necesario y marca en la app si te dieron permiso de enviarles promociones. Si una clienta pide no recibir promociones (también puede hacerlo desde su enlace de estado de cuenta), Vende deja de sugerirte esos mensajes.</p>'),
    ('uso', 'Uso aceptable', li(
        'No se permite usar Vende para cobranza abusiva, amenazas, exhibición de deudas, mensajes masivos no solicitados, promesas de ingresos ni actividades ilícitas.',
        'Podemos suspender una cuenta que incumpla estas reglas; te avisaremos el motivo.')),
    ('conservacion', 'Tus datos son tuyos', '<p>Puedes exportar tus clientas, pedidos, cuentas y abonos en cualquier momento. Si cancelas, tus registros siguen disponibles 12 meses para descargarlos; después se borran de forma definitiva, salvo lo que la ley nos obligue a conservar. Puedes pedir que los borremos antes.</p>'),
    ('cambios', 'Cambios, quejas y ley aplicable', '<p>Si cambiamos estas condiciones, te avisamos por correo y publicamos la versión nueva aquí con su fecha. Si tienes una queja, escríbenos a <a href="mailto:hola@vorka.mx">hola@vorka.mx</a>; te respondemos en un máximo de 5 días hábiles. También puedes acudir a la Profeco. Estas condiciones se rigen por las leyes de México.</p>'),
]

VENDE_PRIVACIDAD = [
    ('responsable', 'Quién es el responsable', f'<p>{RESPONSABLE} (“Vorka”), con domicilio en {DOMICILIO}, es responsable del tratamiento de los datos de las personas que usan Vende. De los datos de las clientas que cada vendedora registra, la responsable es la vendedora y Vorka los trata por su cuenta (ver <a href="/legal/vende/privacidad-clientas/">aviso para clientas</a>). Contacto: <a href="mailto:hola@vorka.mx">hola@vorka.mx</a>.</p>'),
    ('datos', 'Qué datos tratamos', li(
        '<b>Tu cuenta:</b> correo, nombre, WhatsApp, zona, qué vendes y tus preferencias.',
        '<b>Tu negocio:</b> clientas, productos, recetas, pedidos, cuentas por cobrar, abonos, metas y la actividad dentro de la app.',
        '<b>Programas:</b> si participas en uno, tu membresía, equipo, fuente de registro, fotos de tickets de compras comprobadas y negocios (B2B) que registres.',
        '<b>Suscripción:</b> plan, monto, fechas y estado de tus pagos. Los datos de tu tarjeta los procesa Stripe; Vorka no los recibe.',
        '<b>Seguridad:</b> historial de cambios y la dirección IP para limitar intentos repetidos de acceso.')),
    ('finalidades', 'Para qué los usamos', '<p><b>Necesarias:</b> darte el servicio, calcular saldos y ganancia, generar estados de cuenta, enviarte tu resumen diario y códigos de acceso, cobrar tu suscripción, darte soporte y cumplir obligaciones legales. Si participas en un programa, generar indicadores agregados para tu patrocinador y tu líder, <b>sin datos personales de tus clientas</b>. <b>Opcional:</b> novedades de Vorka México; puedes negarte escribiendo a <a href="mailto:hola@vorka.mx">hola@vorka.mx</a>.</p>'),
    ('compartir', 'Con quién los compartimos', '<p>No vendemos ni rentamos datos. Proveedores que los tratan por nuestra cuenta: <b>Cloudflare</b> (alojamiento, base de datos y archivos), <b>Stripe</b> (cobro) y nuestros proveedores de correo, algunos con servidores fuera de México. Con el patrocinador de tu programa y tu líder solo compartimos indicadores de actividad y, en compras comprobadas, la foto del ticket que tú subes.</p>'),
    ('arco', 'Tus derechos ARCO', '<p>Puedes acceder, rectificar, cancelar u oponerte al uso de tus datos, y revocar tu consentimiento. Mucho lo haces desde la app (incluida la exportación completa). Para lo demás, escribe a <a href="mailto:hola@vorka.mx">hola@vorka.mx</a> con:</p>' + ARCO + ARCO_PLAZOS),
    ('cookies', 'Cookies y almacenamiento', '<p>Vende usa una sola cookie necesaria (<code>vs</code>) para tu sesión y guarda en tu teléfono una copia de tus datos para funcionar sin internet. No usa cookies de rastreo ni publicidad.</p>'),
    ('cambios', 'Cambios a este aviso', '<p>Publicaremos cualquier cambio en esta página con su fecha y, si es relevante, te avisaremos por correo antes de que aplique.</p>'),
]

VENDE_CLIENTAS = [
    ('resumen', 'En pocas palabras', li(
        'Tus datos los usa <b>la vendedora</b> que te atiende para registrar tus pedidos, tus pagos y, si lo aceptaste, avisarte de productos o promociones.',
        'Vorka México presta la herramienta Vende y trata tus datos solo por cuenta de tu vendedora. <b>No los vendemos, no los compartimos con marcas ni con otras vendedoras y no te escribimos.</b>',
        'Si tu vendedora te compartió un enlace de estado de cuenta, desde ahí puedes pedir no recibir promociones.')),
    ('quien', 'Quién trata tus datos', f'<p>La vendedora es la <b>responsable</b> de tus datos. {RESPONSABLE} (“Vorka”), con domicilio en {DOMICILIO}, presta la herramienta y los trata por su cuenta. Contacto: <a href="mailto:hola@vorka.mx">hola@vorka.mx</a>.</p>'),
    ('datos', 'Qué datos se tratan', li('Los que le das a tu vendedora: nombre, WhatsApp y, si quieres, cumpleaños (día y mes), dirección de entrega y preferencias (talla, tono de piel, alergias, gustos).', 'Tus pedidos, lo que debes y tus pagos.') + '<p>No se piden datos bancarios ni datos personales sensibles.</p>'),
    ('arco', 'Tus derechos', '<p>Pídele a tu vendedora que corrija o borre tus datos, o escríbenos a <a href="mailto:hola@vorka.mx">hola@vorka.mx</a> y lo atendemos con ella.</p>' + ARCO_PLAZOS),
]

VUELVE_CLIENTES = [
    ('resumen', 'En pocas palabras', li(
        'Tus datos los usa <b>el negocio</b> donde te registraste para darte tu tarjeta, sumar tus sellos o puntos y darte tus recompensas.',
        'Vorka México presta la plataforma Vuelve y trata tus datos solo para eso. <b>No los vendemos, no los compartimos con otros negocios y no los usamos para publicidad.</b>',
        'Solo recibes promociones si lo aceptaste; puedes dejar de recibirlas cuando quieras desde tu tarjeta.',
        'Puedes borrar tu tarjeta y tus datos desde la propia tarjeta, en cualquier momento.')),
    ('quien', 'Quién trata tus datos', f'<p>El negocio cuyo nombre aparece en tu tarjeta es el <b>responsable</b> de tus datos y decide para qué los usa dentro de su programa de lealtad. {RESPONSABLE} (“Vorka”), con domicilio en {DOMICILIO}, presta la plataforma y trata tus datos <b>por cuenta del negocio</b>; es responsable directa solo de los datos que usa para la seguridad del servicio. Contacto: <a href="mailto:hola@vorka.mx">hola@vorka.mx</a>.</p>'),
    ('datos', 'Qué datos se tratan', li(
        'Los que das al registrarte: nombre, teléfono y, si quieres, tu correo y el día y mes de tu cumpleaños (sin el año).',
        'Tu actividad en el programa: visitas, sellos o puntos, recompensas canjeadas, nivel y, si el negocio lo registra, el monto de tus compras.',
        'Si invitaste a alguien o alguien te invitó con su liga, esa relación (para darles a los dos su premio).',
        'Si agregas tu tarjeta a Apple Wallet o Google Wallet, o activas las notificaciones de tu tarjeta web, los identificadores técnicos que esos servicios generan para enviarte avisos.',
        'Para seguridad: una huella cifrada e irreversible de tu dirección IP.') + '<p>No se piden datos personales sensibles ni datos bancarios.</p>'),
    ('finalidades', 'Para qué se usan', '<p><b>Necesarias:</b> darte tu tarjeta, sumar y canjear tus sellos o puntos, avisarte de tus recompensas, felicitarte en tu cumpleaños con el regalo del negocio, darte el premio de referidos y evitar abusos. <b>Opcionales (solo si las aceptaste):</b> recibir promociones del negocio, avisos de “te extrañamos” y avisos cuando pasas cerca de una sucursal. Puedes revocar este permiso desde tu tarjeta sin perder tus sellos.</p>'),
    ('compartir', 'Con quién se comparten', '<p>Tus datos los ve el negocio y su equipo (al sellar ven tu nombre, nivel y saldo). Vorka usa a Cloudflare (alojamiento), a Amazon Web Services (Amazon SES), Resend y Brevo (correos), y a Apple y Google si agregas tu tarjeta a su Wallet; algunos tienen servidores fuera de México. No se comparten con otros negocios ni con terceros para publicidad.</p>'),
    ('arco', 'Tus derechos', '<p>Puedes acceder, rectificar, cancelar u oponerte al uso de tus datos y revocar tu consentimiento. Desde tu tarjeta puedes dejar de recibir promociones o borrar tu tarjeta y tus datos. Para lo demás, escribe al negocio o a <a href="mailto:hola@vorka.mx">hola@vorka.mx</a> con el nombre del negocio; se lo haremos llegar y le ayudaremos a atenderlo. Podemos pedirte:</p>' + ARCO + ARCO_PLAZOS),
    ('menores', 'Personas menores de edad', '<p>Si eres menor de edad, regístrate con el conocimiento de tu madre, padre o tutor.</p>'),
    ('conservacion', 'Cuánto tiempo se conservan', '<p>Mientras tengas tu tarjeta y el negocio use Vuelve. Si borras tu tarjeta, tus datos se borran de inmediato (el negocio conserva solo totales sin tu nombre). Si el negocio deja Vuelve, se borran 90 días después. Las huellas de IP se borran a más tardar 2 días después.</p>'),
    ('cambios', 'Cambios a este aviso', '<p>La versión vigente siempre está en esta dirección, enlazada desde cada página de registro y desde tu tarjeta.</p>'),
]

# Clara (finanzas personales para jóvenes desde 15 años y para quien no entiende de tarjetas; app propia en clara.vorka.mx, Worker `clara`).
# Mismas bases que Cuentas y Vende (LFPDPPP 2025, LFPC: renovación automática informada y cancelación por el mismo medio). Aquí además:
# - datos patrimoniales/financieros que la persona captura → consentimiento EXPRESO al registrarse (casilla «acepto» en la app);
# - personas de 15 a 17 años con autorización de madre, padre o tutor, sin marketing a menores;
# - no es asesoría financiera ni recomendación de productos; la regla de día inhábil (LTOSF art. 18 Bis 4) va solo como información.
# BORRADOR (nov 2026): REQUIERE REVISIÓN DE UN ABOGADO CON CÉDULA antes de activar la venta (productos prod_clara_* entran con activo = 0).
MIGAS_CLARA = '<a href="/tienda/">Tienda</a><span>/</span><a href="/tienda/clara/">Clara</a>'
CLARA = [
    ('quien', 'Quién presta el servicio', f'<p>Clara es una herramienta de software para organizar tus finanzas personales (tus tarjetas de crédito, sus fechas de corte y de pago, tus gastos, ingresos, presupuesto y metas de ahorro) y aprender a usarlas, desarrollada y prestada por {RESPONSABLE} (en adelante, “Vorka”), con domicilio en {DOMICILIO}. Contacto: <a href="mailto:hola@vorka.mx">hola@vorka.mx</a>.</p><p>Estas condiciones son el contrato entre Vorka y la persona que usa Clara (“tú”). Al crear tu cuenta o suscribirte las aceptas, junto con los <a href="/legal/terminos/">términos de la tienda</a> y el <a href="/legal/clara/privacidad/">aviso de privacidad de Clara</a>.</p>'),
    ('no-es', 'Qué es y qué no es Clara', li(
        'Clara es una herramienta de <b>organización y educación financiera</b>. <b>No es asesoría financiera</b> ni recomendación de productos financieros, y no sustituye la opinión de un profesional.',
        'Clara <b>no es un banco</b> ni una institución financiera: no capta ni custodia dinero, no hace pagos ni transferencias, no otorga créditos y no reporta a burós de crédito.',
        'Clara <b>no se conecta a tus cuentas bancarias</b>. Tus tarjetas y movimientos los capturas tú a mano o, con Pro, con una foto del ticket, subiendo el PDF de tu estado de cuenta o importando un archivo CSV que descargas de tu banco.',
        'Clara <b>nunca te pide</b> el número completo de tu tarjeta, el código de seguridad (CVV), la fecha de vencimiento ni contraseñas o claves de tu banco. No los captures en ningún campo ni nota.')),
    ('edad', 'Edad mínima y personas menores de edad', li(
        'Clara se puede usar <b>desde los 15 años</b>.',
        'Si tienes entre 15 y 17 años, tu madre, padre o tutor debe leer el aviso de privacidad y <b>autorizar</b> que uses Clara al registrarte. Guardamos la fecha en que se marcó esa autorización.',
        'Si alguien paga Clara Pro por una persona menor de edad, debe usar en la compra el mismo correo con el que esa persona entra a Clara.')),
    ('planes', 'Plan gratis, prueba y Clara Pro', li(
        'Clara es <b>gratis para siempre</b> con 1 tarjeta de crédito y sus recordatorios, el registro de gastos e ingresos, «¿Me alcanza?» y el resumen del mes. No pedimos tarjeta.',
        'Al crear tu cuenta tienes <b>7 días naturales de Clara Pro</b> para probarla, sin tarjeta. No se te cobra nada al terminar.',
        'Clara Pro agrega tarjetas ilimitadas, «¿Con cuál tarjeta pago hoy?», presupuesto por categoría, metas de ahorro con fecha, meses anteriores, exportación a Excel, importación de CSV y la lectura con inteligencia artificial de la foto del ticket y del estado de cuenta en PDF.',
        'Si sin Pro tienes más de 1 tarjeta, tu cuenta queda en <b>modo consulta</b>: puedes ver y borrar tus registros, pero no agregar nuevos. Archiva las tarjetas que sobran o suscríbete y todo sigue donde lo dejaste.',
        '<b>Recomienda Clara:</b> desde Tu cuenta puedes compartir tu liga personal. Por cada persona que <b>cree una cuenta nueva</b> con tu liga y anote algo en Clara en <b>3 días distintos</b>, te regalamos <b>1 mes de Clara Pro</b>, hasta 12 meses por año. El regalo no se cobra, no se renueva solo, no se cambia por dinero ni se transfiere. No cuentan las cuentas que sean tuyas (por ejemplo, otro correo tuyo o una cuenta creada desde tu mismo navegador). Si detectamos abuso, podemos quitar el regalo.')),
    ('suscripcion', 'Suscripción, precio y renovación automática', li(
        'Clara Pro es <b>mensual o anual</b>, en pesos mexicanos con IVA incluido. El precio vigente se muestra en <a href="/tienda/clara/">vorka.mx/tienda/clara</a> antes de pagar.',
        '<b>La suscripción se renueva sola</b> al final de cada periodo (cada mes o cada año, según tu plan) y se cobra a la tarjeta que registraste, a través de Stripe, desde la tienda de Vorka. Vorka nunca recibe los datos de tu tarjeta.',
        'Si un cobro falla, Stripe lo reintenta durante algunos días; mientras tanto sigues con Pro. Si no se logra cobrar, vuelves al plan gratis.',
        'Si cambiamos el precio, te avisamos por correo al menos 30 días antes y el nuevo precio aplica hasta tu siguiente renovación después de ese aviso.',
        'Si necesitas factura (CFDI), pídela a <a href="mailto:hola@vorka.mx">hola@vorka.mx</a> con tus datos fiscales dentro del mismo mes del cobro.')),
    ('cancelar', 'Cancelación y reembolsos', li(
        'Cancelas cuando quieras desde Clara › Ajustes › Suscripción, en el portal de pagos de Stripe, sin llamadas ni trámites. Sigues con Pro hasta el final del periodo que ya pagaste; no se hacen cobros nuevos.',
        'Si borras tu cuenta en Clara, cancelamos tu suscripción en ese momento: ya no se te vuelve a cobrar y no hay reembolso proporcional del periodo en curso (aplica lo de abajo). Si por algo no se pudo cancelar, la app te lo dice y te lleva al portal de pagos, o escríbenos.',
        'Aplica la <a href="/legal/reembolsos/">política de reembolsos</a> de la tienda. Por ser un servicio que se presta de inmediato, no hay reembolsos proporcionales por cancelar a la mitad de un periodo, salvo que una falla atribuible a Clara te impida usarla y no la resolvamos en un plazo razonable; en ese caso te devolvemos la parte proporcional.',
        'Si pagaste un plan anual y cancelas dentro de los 10 días naturales siguientes al cobro, te devolvemos tu dinero completo si lo pides a <a href="mailto:hola@vorka.mx">hola@vorka.mx</a>.')),
    ('calculos', 'Cálculos, avisos y tu estado de cuenta', li(
        'Clara calcula con los datos que tú capturas (por ejemplo, saldos, fechas, tasa y montos de tu estado de cuenta). Los cálculos que dependen de supuestos, como los intereses si solo pagas el mínimo, son <b>estimados y se marcan como tal</b>; el banco puede calcular distinto.',
        'La foto del ticket y el estado de cuenta en PDF los lee un modelo de <b>inteligencia artificial que puede equivocarse</b> (por ejemplo, en un monto, una fecha o una categoría). Clara te muestra lo que encontró para que lo revises y <b>solo guarda lo que tú confirmas</b>.',
        '<b>Revisa siempre tu estado de cuenta</b> y la información de tu banco: lo que diga tu banco es lo que cuenta. Si un dato capturado es incorrecto, el resultado también lo será.',
        'Cuando una fecha límite de pago cae en día inhábil, Clara te muestra el siguiente día hábil conforme al artículo 18 Bis 4 de la Ley para la Transparencia y Ordenamiento de los Servicios Financieros, <b>solo como información</b>. Los días inhábiles bancarios pueden cambiar; confírmalo con tu banco y, si puedes, no dejes el pago para el final.',
        'Los recordatorios (día del corte, 5 días antes del pago, 1 día antes y el día de pago) llegan como notificación del navegador si las activas (en iPhone, solo si instalas Clara en tu pantalla de inicio, con iOS 16.4 o más reciente) y por correo de respaldo. Pueden retrasarse o no llegar por causas del teléfono, del navegador o del correo; no dependas solo de ellos.')),
    ('uso', 'Uso aceptable', li(
        'Clara es para organizar tus propias finanzas. No captures datos de otras personas ni datos que Clara no pide (como números completos de tarjeta o contraseñas).',
        'Podemos suspender una cuenta que abuse del servicio o lo use para actividades ilícitas; te avisaremos el motivo. Si la suspensión fue por un error nuestro, te reembolsamos el periodo afectado.')),
    ('disponibilidad', 'Disponibilidad', '<p>Hacemos lo razonable para que Clara esté disponible siempre y para proteger tu información, pero puede haber interrupciones por mantenimiento o fallas de terceros.</p>'),
    ('conservacion', 'Tus datos y cómo borrar tu cuenta', '<p>Tus datos son tuyos. Puedes descargarlos en JSON gratis cuando quieras y, con Pro, exportar tus movimientos a Excel. Desde Clara › Ajustes › Borrar mi cuenta borras tu cuenta y <b>todos</b> tus registros de inmediato y sin vuelta atrás. Mientras tu cuenta exista, tus datos se conservan aunque no tengas Pro.</p>'),
    ('cambios', 'Cambios, quejas y ley aplicable', '<p>Si cambiamos estas condiciones, te avisamos por correo y publicamos la versión nueva aquí con su fecha. Si tienes una queja, escríbenos a <a href="mailto:hola@vorka.mx">hola@vorka.mx</a>; te respondemos en un máximo de 5 días hábiles. También puedes acudir a la Procuraduría Federal del Consumidor (Profeco). Estas condiciones se rigen por las leyes de México.</p>'),
]

CLARA_PRIVACIDAD = [
    ('responsable', 'Quién es el responsable', f'<p>{RESPONSABLE} (“Vorka”), con domicilio en {DOMICILIO}, es responsable del tratamiento de los datos de las personas que usan Clara. Contacto: <a href="mailto:hola@vorka.mx">hola@vorka.mx</a>.</p>'),
    ('datos', 'Qué datos tratamos', li(
        '<b>Tu cuenta:</b> correo electrónico, nombre y fecha de nacimiento (para confirmar que tienes 15 años o más). Si eres menor de edad, la fecha en que se marcó la autorización de tu madre, padre o tutor.',
        '<b>Datos financieros que tú capturas:</b> de tus tarjetas, el nombre con que las reconoces, el banco (en texto), los últimos 4 dígitos (opcional), el límite, el saldo, los días de corte y de pago, la tasa y los montos de tu estado de cuenta; además tus movimientos (gastos, ingresos, ahorro y pagos), categorías, metas y presupuesto.',
        '<b>Foto del ticket y estado de cuenta en PDF (Pro, opcional):</b> si los usas, la imagen o el archivo que subes. Los leemos en el momento para sacar el total, el comercio, la fecha y la categoría de tus movimientos, y <b>no los guardamos</b>: solo quedan los movimientos que tú revisas y confirmas. Antes de que la inteligencia artificial lea el texto de tu PDF, borramos los números largos (como los de tarjeta o de cuenta). Un estado de cuenta puede traer tu nombre y tu domicilio; no los usamos para nada.',
        '<b>Suscripción:</b> si compras Clara Pro, plan, monto, fechas y estado de tus pagos, que lleva la tienda de Vorka. Los datos de tu tarjeta los procesa Stripe; Vorka no los recibe.',
        '<b>Avisos:</b> si activas las notificaciones, la suscripción técnica que genera tu navegador para poder enviártelas.',
        '<b>«Sobre ti» (opcional):</b> si decides contestarlo, a qué te dedicas (por ejemplo, si estudias, trabajas o emprendes), qué quieres lograr con tu dinero y tu estado y municipio. Si eres mayor de edad, también tu número de WhatsApp, <b>solo si lo escribes y marcas la casilla</b> para que Vorka te escriba por ahí, y la fecha en que lo aceptaste. Puedes dejarlo en blanco, cambiarlo o borrarlo cuando quieras en Clara › Tu cuenta › Sobre ti.',
        '<b>Recomienda Clara:</b> si creaste tu cuenta con la liga de alguien, quién te invitó (esa persona solo ve cuántas personas se unieron, no tus datos), y un número al azar que guarda tu navegador para que nadie se recomiende a sí mismo desde el mismo celular. Ese número no te identifica.',
        '<b>Seguridad:</b> la dirección IP y tu correo para limitar intentos repetidos de acceso, por periodos cortos.') +
        '<p><b>Nunca pedimos</b> el número completo de tu tarjeta, el CVV, la fecha de vencimiento ni contraseñas o claves bancarias, y Clara no se conecta a tus cuentas. No tratamos datos personales sensibles.</p>'),
    ('consentimiento', 'Datos patrimoniales y tu consentimiento expreso', '<p>Los datos financieros que capturas en Clara son <b>datos patrimoniales o financieros</b>. Por eso te pedimos tu <b>consentimiento expreso</b> al registrarte, marcando la casilla de aceptación del aviso de privacidad. Si eres menor de edad, ese consentimiento lo da tu madre, padre o tutor. Puedes revocarlo cuando quieras borrando tu cuenta o escribiéndonos; sin él no podemos darte el servicio.</p>'),
    ('finalidades', 'Para qué los usamos', '<p><b>Finalidades necesarias:</b> crear y mantener tu cuenta; guardar tus registros y hacer los cálculos de la app; enviarte códigos de acceso y los recordatorios de tus tarjetas por notificación y por correo; darte soporte; cobrar Clara Pro a través de la tienda de Vorka (con Stripe) y emitir facturas; mantener la seguridad y cumplir obligaciones legales.</p><p>Lo que contestes en <b>«Sobre ti»</b> lo usamos para darte tips y contenido que te sirvan dentro de Clara.</p><p><b>Finalidad secundaria:</b> enviarte promociones y novedades de Vorka México, <b>solo si eres mayor de edad y lo pides</b> marcándolo en la app. Si lo pides y contestaste «Sobre ti», usamos esas respuestas para elegir qué ofrecerte (por ejemplo, simuladores de examen si estudias o mentoría si emprendes) y para contar cuántas personas hay en cada grupo. Si nos dejaste tu WhatsApp con permiso, podemos escribirte por ahí con tips, novedades y promociones de Clara y de Vorka; para que dejemos de hacerlo, bórralo en Tu cuenta › Sobre ti o respóndenos que ya no quieres mensajes. Puedes dejar de recibirlas cuando quieras sin que afecte tu servicio. <b>A personas menores de edad no les enviamos promociones ni marketing.</b></p><p>No usamos tus datos financieros (tus tarjetas, saldos y movimientos) para publicidad ni para elegir qué ofrecerte, ni para ofrecerte productos financieros de terceros.</p>'),
    ('compartir', 'Con quién los compartimos', '<p>No vendemos ni rentamos datos. Usamos encargados que los tratan solo por nuestra cuenta: <b>Cloudflare</b> (alojamiento, base de datos y la lectura con inteligencia artificial de la foto del ticket y del estado de cuenta en PDF, con Workers AI), <b>Resend</b> (correos), <b>Stripe</b> (cobro de Clara Pro) y los servicios de notificaciones de tu navegador (<b>Apple, Google o Mozilla</b>), que reciben los avisos cifrados para entregarlos a tu dispositivo. Algunos tienen servidores fuera de México.</p>'),
    ('menores', 'Personas de 15 a 17 años', '<p>Si tienes entre 15 y 17 años, solo puedes usar Clara con el consentimiento de tu madre, padre o tutor, que debe leer este aviso y autorizarlo al registrarte. Ellos pueden ejercer los derechos ARCO en tu nombre. No usamos los datos de menores de edad para marketing.</p>'),
    ('arco', 'Tus derechos ARCO', '<p>Puedes acceder, rectificar, cancelar u oponerte al uso de tus datos, y revocar tu consentimiento. Mucho lo haces desde la app: corriges tus registros, <b>descargas tus datos en JSON gratis</b> y borras tu cuenta. Para lo demás, escribe a <a href="mailto:hola@vorka.mx">hola@vorka.mx</a> con:</p>' + ARCO + ARCO_PLAZOS),
    ('conservacion', 'Cuánto tiempo los conservamos', li(
        'Cuenta y registros: mientras tu cuenta exista. Con el botón <b>Borrar mi cuenta</b> (en Ajustes) se borran tu cuenta y todos tus registros <b>de inmediato</b>.',
        'Suscripción y facturación de Clara Pro: los conserva la tienda durante los plazos fiscales (al menos 5 años).',
        'Foto del ticket y PDF del estado de cuenta: no se guardan; se leen en el momento y se descartan.',
        'Códigos de acceso y registros de intentos: se borran al vencer.')),
    ('cookies', 'Cookies', '<p>Clara usa una sola cookie necesaria (<code>cl</code>) para mantener tu sesión. En tu navegador también guarda tu tema, una huella de tu PIN (no el PIN), una copia de tus datos para abrir Clara sin internet y el número al azar de «Recomienda Clara». Al cerrar sesión se borran la copia y la huella. No usa cookies de rastreo ni publicidad.</p>'),
    ('cambios', 'Cambios a este aviso', '<p>Publicaremos cualquier cambio en esta página con su fecha y, si es relevante, te avisaremos por correo antes de que aplique.</p>'),
]

def escribir(ruta, html):
    p = os.path.join(RAIZ, ruta.strip('/'), 'index.html')
    os.makedirs(os.path.dirname(p), exist_ok=True)
    with open(p, 'w', encoding='utf-8') as f:
        f.write(html)
    print('·', os.path.relpath(p, RAIZ), f'{len(html) // 1024} KB')

escribir('/legal/terminos/', pagina('/legal/terminos/', 'Términos y condiciones', 'Términos y <span class="metal">condiciones.</span>',
    'Las reglas de compra en la tienda de Vorka México: qué recibes, cómo pagas, cómo se entrega y cómo puedes usar los materiales.', 'Tienda', TERMINOS, actualizado='2 de noviembre de 2026'))
escribir('/legal/reembolsos/', pagina('/legal/reembolsos/', 'Política de reembolsos', 'Política de <span class="metal">reembolsos.</span>',
    'Qué pasa si tu archivo llega dañado, si cambiaste de opinión o si ves un cobro que no reconoces.', 'Tienda', REEMBOLSOS, actualizado='1 de noviembre de 2026'))
escribir('/legal/creadores/', pagina('/legal/creadores/', 'Términos para creadores', 'Términos para <span class="metal">creadores.</span>',
    'Cómo funciona vender tus productos digitales y tu app por suscripción en la tienda de Vorka México: aprobación, contenido, comisiones, pagos e impuestos.', 'Creadores', CREADORES,
    actualizado='1 de noviembre de 2026'))
escribir('/legal/brindi/', pagina('/legal/brindi/', 'Condiciones de Brindi', 'Condiciones de <span class="metal">Brindi.</span>',
    'El contrato entre Vorka México y quien usa Brindi: qué incluye cada plan, cómo se entrega, cuánto tiempo está en línea tu invitación y cuándo hay reembolso.', 'Brindi', BRINDI,
    aplica='Aplica a Brindi (invitaciones digitales)', migas=MIGAS_BRINDI, actualizado=ACTUALIZADO_BRINDI))
escribir('/legal/brindi/privacidad/', pagina('/legal/brindi/privacidad/', 'Aviso de privacidad de Brindi', 'Aviso de privacidad de <span class="metal">Brindi.</span>',
    'Qué datos tratamos de las personas que crean invitaciones con Brindi, para qué los usamos y cómo ejercer tus derechos.', 'Brindi · Anfitriones', BRINDI_PRIVACIDAD,
    aplica='Aplica a quien compra o usa Brindi', migas=MIGAS_BRINDI, actualizado=ACTUALIZADO_BRINDI))
escribir('/legal/brindi/privacidad-invitados/', pagina('/legal/brindi/privacidad-invitados/', 'Aviso de privacidad para invitados', 'Aviso de privacidad para <span class="metal">invitados.</span>',
    'Recibiste una invitación hecha con Brindi. Esto es lo que pasa con los datos que das al confirmar tu asistencia.', 'Brindi · Invitados', BRINDI_INVITADOS,
    aplica='Aplica a quien recibe una invitación de Brindi', migas=MIGAS_BRINDI, actualizado=ACTUALIZADO_BRINDI))
escribir('/legal/cupo/', pagina('/legal/cupo/', 'Condiciones de Brindi eventos', 'Condiciones de <span class="metal">Brindi eventos.</span>',
    'El contrato entre Vorka México y quien organiza eventos con Brindi eventos: planes, el cover de tu evento, reembolsos, uso aceptable y datos de tus asistentes.', 'Brindi eventos', CUPO,
    aplica='Aplica a quien organiza eventos con Brindi eventos', migas=MIGAS_CUPO, actualizado=ACTUALIZADO_CUPO))
escribir('/legal/cupo/privacidad/', pagina('/legal/cupo/privacidad/', 'Aviso de privacidad de Brindi eventos', 'Aviso de privacidad de <span class="metal">Brindi eventos.</span>',
    'Qué datos tratamos de las personas que organizan eventos con Brindi eventos, para qué y cómo ejercer tus derechos.', 'Brindi eventos · Organizadores', CUPO_PRIVACIDAD,
    aplica='Aplica a quien organiza eventos con Brindi eventos', migas=MIGAS_CUPO, actualizado=ACTUALIZADO_CUPO))
escribir('/legal/cupo/privacidad-asistentes/', pagina('/legal/cupo/privacidad-asistentes/', 'Aviso de privacidad para asistentes', 'Aviso de privacidad para <span class="metal">asistentes.</span>',
    'Te registraste a un evento en Brindi eventos. Esto es lo que pasa con tus datos.', 'Brindi eventos · Asistentes', CUPO_ASISTENTES,
    aplica='Aplica a quien se registra a un evento de Brindi eventos', migas=MIGAS_CUPO, actualizado=ACTUALIZADO_CUPO))
escribir('/legal/vuelve/', pagina('/legal/vuelve/', 'Condiciones de Vuelve', 'Condiciones de <span class="metal">Vuelve.</span>',
    'El contrato entre Vorka México y el negocio que usa Vuelve: prueba gratis, suscripción con renovación automática, cancelación, tu programa y los datos de tus clientes.', 'Vuelve', VUELVE,
    aplica='Aplica a los negocios que usan Vuelve', migas=MIGAS_VUELVE, actualizado=ACTUALIZADO_VUELVE))
escribir('/legal/vuelve/privacidad/', pagina('/legal/vuelve/privacidad/', 'Aviso de privacidad de Vuelve', 'Aviso de privacidad de <span class="metal">Vuelve.</span>',
    'Qué datos tratamos de los negocios que usan Vuelve, para qué y cómo ejercer tus derechos.', 'Vuelve · Negocios', VUELVE_PRIVACIDAD,
    aplica='Aplica a los negocios que usan Vuelve', migas=MIGAS_VUELVE, actualizado=ACTUALIZADO_VUELVE))
escribir('/legal/vuelve/privacidad-clientes/', pagina('/legal/vuelve/privacidad-clientes/', 'Aviso de privacidad para clientes', 'Aviso de privacidad para <span class="metal">clientes.</span>',
    'Te registraste en el programa de lealtad de un negocio que usa Vuelve. Esto es lo que pasa con tus datos.', 'Vuelve · Clientes', VUELVE_CLIENTES,
    aplica='Aplica a quien tiene una tarjeta de Vuelve', migas=MIGAS_VUELVE, actualizado=ACTUALIZADO_VUELVE))
escribir('/legal/cuentas/', pagina('/legal/cuentas/', 'Condiciones de Cuentas', 'Condiciones de <span class="metal">Cuentas.</span>',
    'El contrato entre Vorka México y quien usa Cuentas para llevar sus préstamos personales: qué es y qué no es, plan gratis, suscripción mensual o anual con renovación automática, invita y gana, cancelación y datos.', 'Cuentas', CUENTAS,
    aplica='Aplica a quien usa cuentas.vorka.mx', migas=MIGAS_CUENTAS, actualizado=ACTUALIZADO_CUENTAS))
escribir('/legal/cuentas/privacidad/', pagina('/legal/cuentas/privacidad/', 'Aviso de privacidad de Cuentas', 'Aviso de privacidad de <span class="metal">Cuentas.</span>',
    'Qué datos tratamos de las personas que usan Cuentas y de quienes registran en ella, para qué y cómo ejercer tus derechos.', 'Cuentas', CUENTAS_PRIVACIDAD,
    aplica='Aplica a quien usa cuentas.vorka.mx', migas=MIGAS_CUENTAS, actualizado=ACTUALIZADO_CUENTAS))
escribir('/legal/vende/', pagina('/legal/vende/', 'Condiciones de Vende', 'Condiciones de <span class="metal">Vende.</span>',
    'El contrato entre Vorka México y quien usa Vende para llevar su negocio de venta: qué es y qué no es, plan gratis, programas patrocinados, Vende Pro con renovación automática, cancelación y datos.', 'Vende', VENDE,
    aplica='Aplica a quien usa vende.vorka.mx', migas=MIGAS_VENDE, actualizado=ACTUALIZADO_VENDE))
escribir('/legal/vende/privacidad/', pagina('/legal/vende/privacidad/', 'Aviso de privacidad de Vende', 'Aviso de privacidad de <span class="metal">Vende.</span>',
    'Qué datos tratamos de las vendedoras que usan Vende, para qué y cómo ejercer tus derechos.', 'Vende · Vendedoras', VENDE_PRIVACIDAD,
    aplica='Aplica a quien usa vende.vorka.mx', migas=MIGAS_VENDE, actualizado=ACTUALIZADO_VENDE))
escribir('/legal/vende/privacidad-clientas/', pagina('/legal/vende/privacidad-clientas/', 'Aviso de privacidad para clientas', 'Aviso de privacidad para <span class="metal">clientas.</span>',
    'Tu vendedora lleva tus pedidos y pagos con Vende. Esto es lo que pasa con tus datos.', 'Vende · Clientas', VENDE_CLIENTAS,
    aplica='Aplica a las clientas registradas por una vendedora en Vende', migas=MIGAS_VENDE, actualizado=ACTUALIZADO_VENDE))
escribir('/legal/agenda/', pagina('/legal/agenda/', 'Condiciones de Agenda', 'Condiciones de <span class="metal">Agenda.</span>',
    'El contrato entre Vorka México y el negocio que usa Agenda: prueba gratis, suscripción por profesional con renovación automática, el paquete con Vuelve, cancelación, tus citas y los datos de tus clientes.', 'Agenda', AGENDA,
    aplica='Aplica a los negocios que usan Agenda', migas=MIGAS_AGENDA, actualizado=ACTUALIZADO_AGENDA))
escribir('/legal/agenda/privacidad/', pagina('/legal/agenda/privacidad/', 'Aviso de privacidad de Agenda', 'Aviso de privacidad de <span class="metal">Agenda.</span>',
    'Qué datos tratamos de los negocios que usan Agenda, para qué y cómo ejercer tus derechos.', 'Agenda · Negocios', AGENDA_PRIVACIDAD,
    aplica='Aplica a los negocios que usan Agenda', migas=MIGAS_AGENDA, actualizado=ACTUALIZADO_AGENDA))
escribir('/legal/brillo/', pagina('/legal/brillo/', 'Condiciones de Brillo', 'Condiciones de <span class="metal">Brillo.</span>',
    'El contrato entre Vorka México y el salón que usa Brillo: prueba gratis, planes con renovación automática, el paquete con Vuelve y Agenda, cancelación, tu dinero y los datos de tus clientas y tu equipo.', 'Brillo', BRILLO,
    aplica='Aplica a los salones que usan Brillo', migas=MIGAS_BRILLO, actualizado=ACTUALIZADO_BRILLO))
escribir('/legal/brillo/privacidad/', pagina('/legal/brillo/privacidad/', 'Aviso de privacidad de Brillo', 'Aviso de privacidad de <span class="metal">Brillo.</span>',
    'Qué datos tratamos de los salones que usan Brillo, para qué y cómo ejercer tus derechos.', 'Brillo · Salones', BRILLO_PRIVACIDAD,
    aplica='Aplica a los salones que usan Brillo', migas=MIGAS_BRILLO, actualizado=ACTUALIZADO_BRILLO))
escribir('/legal/clara/', pagina('/legal/clara/', 'Condiciones de Clara', 'Condiciones de <span class="metal">Clara.</span>',
    'El contrato entre Vorka México y quien usa Clara para organizar sus tarjetas y su dinero: qué es y qué no es, edad mínima, plan gratis, Clara Pro con renovación automática, cálculos estimados, cancelación y datos.', 'Clara', CLARA,
    aplica='Aplica a quien usa clara.vorka.mx', migas=MIGAS_CLARA, actualizado=ACTUALIZADO_CLARA))
escribir('/legal/clara/privacidad/', pagina('/legal/clara/privacidad/', 'Aviso de privacidad de Clara', 'Aviso de privacidad de <span class="metal">Clara.</span>',
    'Qué datos tratamos de las personas que usan Clara, incluidos los datos financieros que capturan, para qué, con quién y cómo ejercer tus derechos.', 'Clara', CLARA_PRIVACIDAD,
    aplica='Aplica a quien usa clara.vorka.mx', migas=MIGAS_CLARA, actualizado=ACTUALIZADO_CLARA))
