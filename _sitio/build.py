# Vorka México · genera las páginas principales del sitio
# Uso: python3 _sitio/build.py   (desde la raíz del repo vorka.mx)
# Páginas: / · /servicios/ · /servicios/<slug>/ · /agenda/ · /fc/ · /nosotros/ · /contacto/ · /404.html
# Diseño: sistema visual v3 (portada con la V y tarjetas flotantes, titulares con degradado metálico, etiquetas «/», bento,
# secciones oscuras redondeadas, aparición al hacer scroll). El contenido es el corto: tres caminos, cuatro servicios,
# lo que hemos hecho, Vorka Learn, cifras con respaldo y el formulario corto (#platiquemos) como único CTA.
import os, sys, json
sys.path.insert(0, os.path.dirname(__file__))
from partes import *
from datos import SERVICIOS, PREGUNTAS_CORTAS, FASES, EJEMPLOS, CASOS, CASOS_SERVICIO, FORMATOS, PORTAFOLIO, NECESIDADES
from agenda import pagina_agenda
from fc import actualizar_fc
from equipo import paginas_equipo
from institucional import pagina_nosotros, pagina_contacto, ORG_ID
from paginaweb import pagina_web, banda_pagina_web
from anunciate import pagina_anunciate

RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
LOGO_DECO = LOGO.replace('<svg ', '<svg class="v-deco" ')
CTA_FORM = ('#platiquemos', 'Agenda tu diagnóstico')   # en páginas que ya tienen el formulario corto, el botón del menú baja a él

def escribir(ruta, contenido):
    p = os.path.join(RAIZ, ruta)
    os.makedirs(os.path.dirname(p), exist_ok=True)
    with open(p, 'w', encoding='utf-8') as f:
        f.write(contenido)
    print('·', ruta, f'{len(contenido) // 1024} KB')

def palabras(texto, metal_desde):
    """Titular que aparece palabra por palabra; las últimas llevan el degradado metálico."""
    out = []
    for i, p in enumerate(texto.split()):
        clase = 'p metal' if i >= metal_desde else 'p'
        out.append(f'<span class="{clase}" style="--i:{i}">{e(p)}</span>')
    return ' '.join(out)

VENTANA = [('monterrey-silla', 'Monterrey', '50% 60%'), ('cdmx-reforma', 'Ciudad de México', '30% 50%'), ('guadalajara', 'Guadalajara', '50% 45%'),
           ('queretaro', 'Querétaro', '40% 50%'), ('celaya', 'Celaya', '50% 40%')]
SECTORES = ['Sector público federal', 'Gobiernos estatales y municipales', 'Banca y finanzas', 'Grupos industriales', 'Empresas familiares',
            'Organizaciones civiles', 'Campañas y partidos', 'Startups', 'Medios y comunicación']

def chispa():
    return '<svg class="chispa" viewBox="0 0 130 40" aria-hidden="true"><defs><linearGradient id="ch" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6B2A85" stop-opacity=".25"/><stop offset="1" stop-color="#6B2A85" stop-opacity="0"/></linearGradient></defs><path d="M0 32 L16 30 L30 33 L44 24 L58 26 L72 18 L86 20 L100 11 L114 13 L130 4 L130 40 L0 40Z" fill="url(#ch)"/><path d="M0 32 L16 30 L30 33 L44 24 L58 26 L72 18 L86 20 L100 11 L114 13 L130 4" fill="none" stroke="#6B2A85" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/></svg>'

def escena():
    cuadros = ''.join(svg_cuadro(n, f, i == 0, c) for i, (n, c, f) in enumerate(VENTANA))
    caras = ''.join(f'<i style="background-image:url(/img/ciudades/{n}-960.webp)"></i>' for n in ['monterrey', 'cdmx', 'guadalajara'])
    return f'''<div class="escena" aria-hidden="true">
    {v_contorno('contorno-v', 'vc')}
    {ventana_svg(cuadros, 'vv')}
    <div class="flota f1" data-z="1.4"><div class="tarjeta"><div class="fila-t"><span class="ok">{ICONOS['check']}</span><div><span class="t">Diagnóstico agendado</span><b>Jueves · 10:00</b><small>20 min · videollamada</small></div></div></div></div>
    <div class="flota f2" data-z="1"><div class="tarjeta"><span class="t">Prioridades del trimestre</span><div class="barras"><div>Estructura<span><i style="--w:86%"></i></span></div><div>Talento<span><i style="--w:62%"></i></span></div><div>Narrativa<span><i style="--w:40%"></i></span></div></div></div></div>
    <div class="flota f3" data-z="1.2"><div class="tarjeta"><span class="t">Conversación pública</span><b>Tendencia al alza</b>{chispa()}</div></div>
    <div class="flota f4" data-z=".8"><div class="tarjeta"><span class="t"><span class="punto"></span>Equipo en campo</span><b id="lugar">Monterrey</b></div></div>
    <div class="flota f5" data-z="1.8"><div class="icono-app ia-1">{ICONOS['brujula']}</div></div>
    <div class="flota f6" data-z="1.6"><div class="icono-app ia-2">{ICONOS['megafono']}</div></div>
    <div class="flota f7" data-z="2"><div class="icono-app ia-3">{ICONOS['personas']}</div></div>
    <div class="flota f8" data-z="1.1"><div class="tarjeta"><div class="fila-t"><div class="caras">{caras}</div><div><b>40+ consultores</b><small>senior, en red activa</small></div></div></div></div>
    <div class="escena-pie"></div>
  </div>'''

def caja_servicio(s, clase, mini='', foto_n=None, foco='70% 50%', corto=False):
    """Tarjeta v3 de un servicio. corto=True: la línea breve y «Ver más» (inicio); si no, la descripción v3 (otros servicios)."""
    tags = ''.join(f'<span>{e(t)}</span>' for t in s['tags'][:5])
    fondo = f'<div class="foto-c" style="--foco:{foco}">{img(foto_n, "(max-width: 1020px) 100vw, 66vw", alt="")}</div>' if foto_n else ''
    extra = mini or f'<div class="chips-c">{tags}</div>'
    ver = f'<span class="flecha ver">Ver más {FLECHA}</span>' if corto else ''
    return f'''<a class="caja {clase} rv" href="/servicios/{s['slug']}/">{fondo}
      <span class="etq">Servicio {s['num']}<span class="ir">{FLECHA}</span></span>
      <h3 class="h3">{s['area']}</h3><p>{e(s['breve'] if corto else s['corta'])}</p>
      {extra}{ver}
    </a>'''

def faq_html(lista):
    return ''.join(f'<details class="rv"><summary>{e(q)}<i aria-hidden="true"></i></summary><p>{e(a)}</p></details>' for q, a in lista)

def svg_cuadro(nombre, foco, activa=False, lugar=''):
    # La foto se recorta con la forma de la V (SVG clipPath: más estable que mask-image)
    x, y = [float(v.strip('%')) / 100 for v in foco.split()]
    alin = f"xM{'in' if x < .34 else 'id' if x < .67 else 'ax'}YM{'in' if y < .34 else 'id' if y < .67 else 'ax'}"
    ancho = 1600 if activa else 960
    return (f'<image class="cuadro{" activa" if activa else ""}" data-lugar="{lugar}" href="/img/ciudades/{nombre}-{ancho}.webp" '
            f'x="69" y="225" width="940" height="909" preserveAspectRatio="{alin} slice"/>')

def ventana_svg(cuadros, uid, clase='ventana-v'):
    return (f'<svg class="{clase}" viewBox="69 225 940 909" aria-hidden="true"><defs><clipPath id="{uid}">{V_PATHS}</clipPath></defs>'
            f'<rect x="69" y="225" width="940" height="909" fill="#0F0D10" clip-path="url(#{uid})"/><g clip-path="url(#{uid})">{cuadros}</g></svg>')

def v_foto(nombre, foco='50% 50%'):
    return ventana_svg(svg_cuadro(nombre, foco, True), 'vf', 'ventana-v v-cab')

# ---- piezas compartidas por el inicio y el índice de servicios
# Cifras de IMPACTO en vivo: {municipios} y {estados} se vuelven spans que vorka.js actualiza desde soyimpacto.org
vivo = lambda t: t.replace('{municipios}', '<span data-vivo="municipios">130</span>').replace('{estados}', '<span data-vivo="estados">32</span>')

def tarjetas_casos(casos):
    """Tarjetas de nota v3 para casos propios (datos.CASOS): captura real, servicio, qué se hizo y su resultado."""
    return ''.join(f'''<a class="nota-h rv" href="{h}" style="--d:{(i % 3) * .06}s"><span class="im"><img src="/img/trabajo/{k}-800.webp" width="800" height="600" alt="{e(alt)}" loading="lazy" decoding="async"></span>
        <span class="tx"><small>{e(et)}</small><b>{e(t)}</b><span>{vivo(e(d))}</span></span></a>''' for i, (h, k, et, t, d, alt) in enumerate(casos))

def hecho_html(pegada=False, enlace=True):
    """«Lo que hemos hecho»: un caso propio por pieza de la solución (datos.EJEMPLOS), con las tarjetas de nota de v3.
    pegada=True: sin el aire de arriba (cuando sigue a otra sección del mismo fondo)."""
    tarjetas = tarjetas_casos(EJEMPLOS)
    return f'''<section class="sec{' pegada' if pegada else ''}" id="hecho" aria-labelledby="t-hecho">
  <div class="marco">
    <div class="cab par rv"><div><span class="etiqueta">Lo que hemos hecho</span><h2 class="h2" id="t-hecho">Casos propios, <span class="metal">en línea hoy.</span></h2></div>
      <p class="lead">Proyectos de Vorka y de nuestro fundador, uno por pieza de la solución. Ábrelos y revisa el resultado.{' <a class="lnk-casos" href="/portafolio/">Ver casos de clientes</a>' if enlace and not pegada else ''}</p></div>
    <div class="hecho-g">{tarjetas}</div>
  </div>
</section>'''

def banda(foto, foco, etq, titulo, chips):
    """Banda de foto v3: tarjeta oscura ancha con la foto de fondo y el degradado de las cajas del bento."""
    ch = ''.join(f'<span>{c}</span>' for c in chips)
    return f'''<div class="caja osc banda rv"><div class="foto-c" style="--foco:{foco}">{img(foto, "(max-width: 1280px) 100vw, 1240px", alt="")}</div>
      <span class="etq">{etq}</span><h3 class="h2">{titulo}</h3><div class="chips-c">{ch}</div></div>'''

CIFRAS_CHIPS = ['<b>180+</b> municipios', '<b>40+</b> consultores senior', 'Formación <b>Harvard Business School · Tec de Monterrey</b>', 'Bases en Monterrey, CDMX, Guadalajara, Querétaro y Celaya']

# ---------------------------------------------------------------- inicio
# Portada v3 intacta → sectores → tres caminos (servicios · tienda y apps · Vorka Learn) → solución integral (cuatro servicios en el bento) →
# cómo trabajamos (las cuatro fases de datos.FASES con la maqueta de la app) → casos propios → por qué podemos responder rápido (pilares) →
# presencia y cifras (sección oscura con el mapa) → Revista Sparks y boletín → Vorka Learn → formulario corto.
# Las anclas viejas siguen vivas (#momentos, #servicios, #proceso, #red, #sparks): páginas hechas a mano las usan.
CAMINOS = [('S', '/servicios/', 'Servicios para organizaciones', 'Estrategia, liderazgo, comunicación y apps a la medida para tomar decisiones importantes y ejecutarlas.', 'empresas · gobiernos · organizaciones'),
           ('T', '/tienda/', 'Tienda y apps', 'Herramientas listas para usar: simuladores de examen, invitaciones, eventos con registro, lealtad y citas en línea.', 'negocios · eventos · estudiantes'),
           ('L', '/learn/', 'Vorka Learn', 'Guías gratis y sin registro para tu examen, tu dinero y tu negocio, con fuentes oficiales citadas.', 'estudiantes · familias · emprendedores')]
LEARN = [('E', '', '/learn/', 'Exámenes de admisión', 'PAA, UNAM, ECOEMS y prepa UG: qué viene, cómo se califica y cómo prepararte.', 'Ver guías'),
         ('C', ' tira-paa', '/learn/camino/', 'Tu camino y tu dinero', 'Cómo elegir carrera, pedir una beca y ordenar tus finanzas personales.', 'Leer'),
         ('N', ' tira-tienda', '/learn/negocio/', 'Negocio pequeño y crea tu app', 'Lo básico para arrancar un negocio y cómo crear y vender tu propia app.', 'Leer')]

def inicio():
    est, lid, inf, apps = SERVICIOS
    mini_lid = '''<div class="mini lista-mini">
        <div class="hecho"><span class="cuadro-c"></span>Mapa de brechas</div>
        <div class="hecho"><span class="cuadro-c"></span>Plan de desarrollo</div>
        <div><span class="cuadro-c"></span>Sesión: decisiones críticas<em>Hoy</em></div>
        <div><span class="cuadro-c"></span>Simulacro de entrevista<em>Jue</em></div></div>'''
    barras = ''.join(f'<i style="--h:{h}%"></i>' for h in [28, 34, 30, 42, 46, 58, 70, 88])
    mini_inf = f'<div class="mini"><div class="dato-g"><span>Alcance por semana</span><b>↑</b></div><div class="grafica">{barras}</div></div>'
    bento = (caja_servicio(est, 'osc c-a', foto_n='monterrey-torres', foco='50% 30%', corto=True)
             + caja_servicio(lid, 'c-b', mini_lid, corto=True) + caja_servicio(inf, 'c-c', mini_inf, corto=True)
             + caja_servicio(apps, 'c-g', corto=True)
             + f'<a class="caja c-oro c-g rv" href="#platiquemos"><span class="etq">Empieza aquí<span class="ir">{FLECHA}</span></span><h3 class="h3">Diagnóstico sin costo</h3><p>20 minutos para entender tu reto y decirte cómo lo resolveríamos.</p>{LOGO_DECO}</a>')
    caminos = ''.join(f'''<a class="momento rv" href="{h}" style="--d:{i * .08}s">
        <span class="letra-v">{l}</span><h3 class="h3" style="font-size:22px">{e(t)}</h3><p>{e(d)}</p>
        <span class="para"><span>Ideal para: {e(p)}</span>{FLECHA}</span></a>''' for i, (l, h, t, d, p) in enumerate(CAMINOS))
    tiras = ''.join(f'''<a class="caja tira{c} rv" href="{h}">
      <span class="letra-v">{l}</span>
      <span class="tira-t"><b>{e(t)}</b><span>{e(d)}</span></span>
      <span class="flecha">{f} {FLECHA}</span>
    </a>''' for l, c, h, t, d, f in LEARN)
    nodos = [('monterrey-skyline', 'Monterrey', 'Industria · finanzas', 80, 14), ('cdmx-chapultepec', 'CDMX', 'Gobierno · corporativos', 86, 62),
             ('queretaro', 'Querétaro', 'Industria del Bajío', 58, 86), ('celaya', 'Celaya', 'Casa de Sparks', 28, 84), ('guadalajara', 'Guadalajara', 'Empresa · cultura', 10, 50)]
    cx, cy = 46, 42
    lineas = ''
    for k, (_, _, _, x, y) in enumerate(nodos):
        d = f'M{cx} {cy} Q{(cx + x) / 2 + (y - cy) * .25:.1f} {(cy + y) / 2 - (x - cx) * .25:.1f} {x} {y}'
        lineas += f'<path class="linea" d="{d}" vector-effect="non-scaling-stroke"/><path class="flujo" d="{d}" vector-effect="non-scaling-stroke" style="animation-delay:-{k * .5}s"/>'
    nodos_html = ''.join(f'<div class="nodo" style="left:{x}%;top:{y}%"><span class="f">{img(n, "120px", alt="")}</span><b>{c}</b><small>{s}</small></div>' for n, c, s, x, y in nodos)
    # Cómo trabajamos (v3): cuatro fases que avanzan solas, con la maqueta de la app a la derecha
    fases = FASES   # un solo proceso para los cuatro servicios (datos.FASES)
    botones_p = ''.join(f'<button class="paso-b" type="button" role="tab" data-ruta="{r}"><span class="n">0{i + 1}</span><b>{t}</b><span>{d}</span><i class="barra"></i></button>' for i, (t, d, r) in enumerate(fases))
    barras2 = ''.join(f'<i style="--h:{h}%"></i>' for h in [20, 26, 31, 38, 44, 52, 60, 66, 74, 82, 90])
    pantallas = f'''<div class="pantalla"><h4>Entrevistas <em>6 de 8</em></h4>
        <div class="nota-p"><b>Dirección general</b>“Sabemos a dónde queremos ir; lo que no tenemos claro es en qué orden.”</div>
        <div class="nota-p"><b>Consejo</b>“Necesitamos indicadores que todos entendamos igual.”</div>
        <div class="nota-p"><b>Equipo operativo</b>“Los cambios llegan por correo y nadie los aterriza.”</div></div>
      <div class="pantalla"><h4>Plan de trabajo <em>12 semanas</em></h4>
        <div class="gantt"><div>Estructura<span><i style="--a:0%;--w:42%"></i></span></div><div>Talento<span><i style="--a:22%;--w:48%"></i></span></div><div>Narrativa<span><i style="--a:40%;--w:44%"></i></span></div><div>Indicadores<span><i style="--a:6%;--w:90%"></i></span></div></div>
        <div class="nota-p" style="margin-top:18px"><b>Criterio de decisión</b>Primero lo que destraba la operación; después lo que la hace crecer.</div></div>
      <div class="pantalla"><h4>Tablero <em>en curso</em></h4>
        <div class="tablero-p"><div><small>Por hacer</small><p style="--c:#A8A4A9">Taller con segunda línea</p><p style="--c:#A8A4A9">Manual de voz</p></div>
          <div><small>En curso</small><p style="--c:#6B2A85">Nuevo comité de dirección</p><p style="--c:#C8A45C">Calendario de contenido</p><p style="--c:#6B2A85">Coaching 1:1</p></div>
          <div><small>Listo</small><p style="--c:#2B8553">Mapa de prioridades</p><p style="--c:#2B8553">Diagnóstico de cultura</p></div></div></div>
      <div class="pantalla"><h4>Resultados <em>contra objetivos</em></h4>
        <div class="kpis"><div><small>Prioridades cumplidas</small><b>4 de 5</b></div><div><small>Adopción del modelo</small><b>Alta</b></div></div>
        <div class="grafica" style="height:150px">{barras2}</div></div>'''
    caras = ''.join(f'<i style="background-image:url(/img/ciudades/{n}-960.webp)"></i>' for n in ['cdmx-reforma', 'monterrey-silla', 'guadalajara', 'queretaro'])
    cinta = ''.join(f'<span>{s}</span>' for s in SECTORES * 2)
    cuerpo = f'''{nav(cta=CTA_FORM)}
<main id="contenido">
<section class="portada" aria-labelledby="t-hero">
  <div class="marco portada-c">
    <a class="aviso entra" href="/tienda/vuelve/empezar/?utm_source=inicio" style="--d:.05s"><b>Nuevo</b>Vuelve: tu tarjeta de lealtad digital{FLECHA}</a>
    <h1 class="h-hero" id="t-hero">{palabras('Definimos el juego con quienes lo juegan.', 5)}</h1>
    <p class="lead entra" style="--d:.75s">Consultora de estrategia, liderazgo, comunicación y apps a la medida. Acompañamos a líderes, empresas y gobiernos en las decisiones que no admiten segundo intento.</p>
    <div class="botones entra" style="--d:.85s"><a class="btn tinta" href="#platiquemos">Agenda tu diagnóstico {FLECHA}</a><a class="btn blanco" href="/servicios/">Explorar servicios</a></div>
    <div class="prueba entra" style="--d:.95s"><span class="caras">{caras}</span><span><b style="color:var(--fg)" class="num">150+</b> proyectos en <b style="color:var(--fg)">26 estados</b></span></div>
  </div>
  <div class="marco">{escena()}</div>
</section>

<section class="sectores" aria-label="Experiencia">
  <p>Experiencia operativa en</p>
  <div class="cinta" aria-hidden="true"><div class="cinta-pista">{cinta}</div></div>
</section>

<section class="sec" id="momentos" aria-labelledby="t-cam">
  <div class="marco">
    <div class="cab centro rv"><span class="etiqueta">Qué hacemos</span><h2 class="h2" id="t-cam">Tres caminos. <span class="metal">¿Cuál es el tuyo?</span></h2>
      <p class="lead">Consultoría para organizaciones, herramientas listas para usar y guías gratis.</p></div>
    <div class="momentos">{caminos}</div>
  </div>
</section>

<section class="sec pegada" id="servicios" aria-labelledby="t-serv">
  <div class="marco">
    <div class="cab centro rv"><span class="etiqueta">Servicios</span><h2 class="h2" id="t-serv">Una solución <span class="metal">integral.</span></h2>
      <p class="lead">Estrategia, liderazgo, comunicación y tecnología: cuatro piezas que se combinan según lo que tu organización necesita.</p></div>
    <div class="bento">{bento}</div>
    <p class="rv" style="text-align:center;margin-top:28px"><a class="flecha" href="/servicios/">Ver todos los servicios {FLECHA}</a></p>
  </div>
</section>

<section class="sec suave" id="proceso" aria-labelledby="t-proc">
  <div class="marco">
    <div class="cab par rv"><div><span class="etiqueta">Cómo trabajamos</span><h2 class="h2" id="t-proc">Cuatro <span class="metal">fases.</span></h2></div>
      <p class="lead">El mismo proceso en los cuatro servicios, del diagnóstico sin costo al cierre.</p></div>
    <div class="proceso">
      <div class="pasos rv" role="tablist" aria-label="Fases">{botones_p}</div>
      <div class="app-v rv" aria-hidden="true"><div class="barra-v"><i></i><i></i><i></i><span id="ruta-app">proyecto / diagnóstico</span></div><div class="pantallas">{pantallas}</div></div>
    </div>
  </div>
</section>

{hecho_html()}

<section class="sec pegada" aria-labelledby="t-hue">
  <div class="marco">
    <div class="cab par rv"><div><span class="etiqueta">Nuestra huella</span><h2 class="h2" id="t-hue">Por qué podemos <span class="metal">responder rápido.</span></h2></div>
      <p class="lead">Criterio por experiencia, velocidad por tecnología y legitimidad por territorio.</p></div>
    <div class="pilares">
      <article class="pilar rv"><span class="ic">{ICONOS['brujula']}</span><h3 class="h3" style="font-size:22px">Trayectoria en decisiones difíciles</h3><p>Sector público federal, banca, industria e incidencia.</p>
        <dl><div style="grid-column:1/-1"><dt style="font-size:18px;letter-spacing:-.01em;line-height:1.3">Harvard Business School · Tec de Monterrey</dt><dd>y Silicon Valley: formación del equipo directivo</dd></div><div><dt class="num">3</dt><dd>sectores: público, privado y civil</dd></div></dl></article>
      <article class="pilar rv" style="--d:.08s"><span class="ic">{ICONOS['rayo']}</span><h3 class="h3" style="font-size:22px">Consultora nativa digital</h3><p>Hacemos y operamos nuestras propias apps, bajo la misma dirección estratégica.</p>
        <dl><div><dt class="num">10</dt><dd>productos propios en línea</dd></div><div><dt class="num">4</dt><dd>simuladores de examen con tutor</dd></div></dl></article>
      <article class="pilar rv" style="--d:.16s"><span class="ic">{ICONOS['globo']}</span><h3 class="h3" style="font-size:22px">Equipo en territorio</h3><p>Equipo de campo y aliados locales, con contexto real de cada territorio.</p>
        <dl><div><dt class="num">5</dt><dd>ciudades base</dd></div><div><dt>Campo</dt><dd>equipo propio, presencial o a distancia</dd></div></dl></article>
    </div>
  </div>
</section>

<section class="sec oscura redondo" id="red" aria-labelledby="t-red">
  <div class="grano"></div>
  <div class="marco red">
    <div class="rv">
      <span class="etiqueta">Presencia nacional</span>
      <h2 class="h2" id="t-red" style="margin-top:18px">Una red que cubre <span class="metal">todo México.</span></h2>
      <p class="lead" style="margin-top:20px">Entendemos la diferencia entre operar en la CDMX y en Chiapas.</p>
      <div class="datos-red">
        <div><b class="num"><span data-cuenta="150">150</span>+</b><span>proyectos</span></div>
        <div><b class="num"><span data-cuenta="26">26</span></b><span>estados con proyectos</span></div>
        <div><b class="num"><span data-cuenta="180">180</span>+</b><span>municipios atendidos</span></div>
        <div><b class="num"><span data-cuenta="40">40</span>+</b><span>consultores senior en red activa</span></div>
      </div>
    </div>
    <div class="mapa rv" aria-hidden="true">
      <svg class="lineas" viewBox="0 0 100 100" preserveAspectRatio="none"><defs><linearGradient id="oro-l" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#E6CF96"/><stop offset="1" stop-color="#C8A45C"/></linearGradient></defs>{lineas}</svg>
      <div class="nodo centro" style="left:{cx}%;top:{cy}%"><span class="f">{v_metal('', 'gn')}</span><b>Vorka</b></div>
      {nodos_html}
    </div>
  </div>
</section>

<section class="sec" id="sparks" aria-labelledby="t-spk">
  <div class="marco">
    <div class="cab par rv"><div><span class="etiqueta">Revista Sparks</span><h2 class="h2" id="t-spk">Lo que vemos en el campo, <span class="metal">contado.</span></h2></div>
      <p class="lead">Nuestro medio propio: historias de quienes mueven su comunidad.</p></div>
    <div class="sparks-g">
      <div class="notas-h rv" id="notas-sparks">
        <a class="nota-h" href="/sparks/celaya/"><span class="im">{img('celaya', '(max-width: 600px) 100vw, 400px', alt='')}</span><span class="tx"><small>Sparks Celaya</small><b>Las historias de la gente que está moviendo Celaya</b></span></a>
        <a class="nota-h" href="/sparks/"><span class="im">{img('queretaro', '(max-width: 600px) 100vw, 400px', alt='')}</span><span class="tx"><small>Revista Sparks</small><b>Ediciones por municipio en el Bajío</b></span></a>
      </div>
      <div class="boletin rv">{LOGO_DECO}
        <h3 class="h3">Boletín semanal</h3>
        <p>Una edición por semana, siete minutos de lectura.</p>
        <form id="boletin" novalidate>
          <input name="nombre" placeholder="Tu nombre" autocomplete="name" aria-label="Nombre">
          <input name="correo" type="email" placeholder="Tu correo" autocomplete="email" aria-label="Correo">
          <label class="casilla"><input type="checkbox" name="acepto" value="1"> Acepto recibir comunicaciones de Vorka México.</label>
          <button class="btn plata" type="submit">Suscribirme</button>
          <p class="msg" role="status"></p>
        </form>
      </div>
    </div>
    <a class="caja tira rv" href="/voluntariado">
      <span class="letra-v">TV</span>
      <span class="tira-t"><b>Programa Tú en Vorka</b><span>Voluntariado estratégico para jóvenes de 16 a 29 años, en el Bajío y a distancia.</span></span>
      <span class="flecha">Conocer el programa {FLECHA}</span>
    </a>
  </div>
</section>

<section class="sec pegada" id="learn" aria-labelledby="t-learn">
  <div class="marco">
    <div class="cab par rv"><div><span class="etiqueta">Vorka Learn</span><h2 class="h2" id="t-learn">Guías para tu examen, <span class="metal">tu dinero y tu negocio.</span></h2></div>
      <p class="lead">Gratis y sin registro. Cada dato sale de la institución que lo publica y la citamos al final de cada guía.</p></div>
    {tiras}
    <p class="rv" style="text-align:center;margin-top:28px;display:flex;flex-wrap:wrap;gap:12px 28px;justify-content:center"><a class="flecha" href="/learn/">Ver todas las guías {FLECHA}</a><a class="flecha" href="/learn/herramientas/">Herramientas gratis {FLECHA}</a></p>
  </div>
</section>
{platiquemos('/')}
</main>
{pie()}'''
    ld = {"@context": "https://schema.org", "@type": "ProfessionalService", "@id": ORG_ID, "name": "Vorka México", "url": SITIO, "logo": SITIO + "/vorka-logo.png",
          "description": "Consultora de estrategia, liderazgo, comunicación y apps a la medida para empresas, gobiernos y organizaciones en México.", "email": CORREO, "telephone": "+52 81 1780 4869",
          "areaServed": "MX", "sameAs": [u for _, u, _ in REDES]}
    sitio_ld = {"@context": "https://schema.org", "@type": "WebSite", "name": "Vorka México", "url": SITIO + "/", "publisher": {"@id": ORG_ID}}
    extra = ('<link rel="preload" as="image" href="/img/ciudades/monterrey-silla-1600.webp" fetchpriority="high">\n'
             + ''.join(f'<script type="application/ld+json">{json.dumps(x, ensure_ascii=False)}</script>\n' for x in (ld, sitio_ld)))
    return cabeza('Vorka México: consultoría en estrategia, liderazgo y comunicación',
                  'Consultora mexicana de estrategia, liderazgo, comunicación y apps a la medida para empresas, gobiernos y organizaciones. 150+ proyectos en 26 estados. Diagnóstico sin costo.',
                  '/', extra=extra) + cuerpo + '\n</body>\n</html>\n'

# ---------------------------------------------------------------- servicios (índice)
# Cabecera v3 (V translúcida de fondo) → «Si necesitas…» (4) → cómo trabajamos: las cuatro fases y los formatos (sección oscura) →
# lo que hemos hecho → banda de foto con cifras → preguntas → formulario corto. El detalle vive en cada subpágina.
def servicios_hub():
    elegir = ''.join(f'<a class="rv" href="/servicios/{s["slug"]}/" style="--d:{i * .06}s"><small>Si necesitas…</small><b>{e(s["necesitas"])}</b><span>{s["area"]} {FLECHA}</span></a>' for i, s in enumerate(SERVICIOS))
    pasos = ''.join(f'<div class="rv" style="--d:{i * .08}s"><small>Fase 0{i + 1}</small><h3>{e(t)}</h3><p>{e(d)}</p></div>' for i, (t, d, _) in enumerate(FASES))
    formatos = ''.join(f'<article class="formato rv" style="--d:{i * .08}s"><small>{e(k)}</small><h3 class="h3">{e(t)}</h3><p>{e(d)}</p></article>' for i, (k, t, d) in enumerate(FORMATOS))
    faq_ld = {"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [{"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in PREGUNTAS_CORTAS]}
    migas_ld = {"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [
        {"@type": "ListItem", "position": 1, "name": "Inicio", "item": SITIO + "/"}, {"@type": "ListItem", "position": 2, "name": "Servicios", "item": SITIO + "/servicios/"}]}
    cuerpo = f'''{nav('/servicios/', cta=CTA_FORM)}
<main id="contenido">
<section class="cabecera">
  {v_metal('v-fondo', 'gh', oscuro=False)}
  <div class="marco">
    <div class="migas"><a href="/">Inicio</a><span>/</span><span>Servicios</span></div>
    <span class="etiqueta">Servicios</span>
    <h1 class="h1" style="margin-top:18px">Todo para decidir, ejecutar y <span class="metal">hacerte escuchar.</span></h1>
    <p class="lead">Una solución integral en cuatro piezas, para empresas, gobiernos y organizaciones en México.</p>
    <div class="botones"><a class="btn tinta" href="#platiquemos">Agenda tu diagnóstico {FLECHA}</a><a class="btn blanco" href="/portafolio/">Ver portafolio</a></div>
  </div>
</section>
<section class="sec pegada" aria-label="Servicios"><div class="marco"><div class="elegir">{elegir}</div></div></section>
{banda_pagina_web()}
<section class="sec oscura redondo" id="proceso" aria-labelledby="t-proc">
  <div class="grano"></div>
  <div class="marco">
    <div class="cab par rv"><div><span class="etiqueta">Cómo trabajamos</span><h2 class="h2" id="t-proc" style="margin-top:18px">Cuatro <span class="metal">fases.</span></h2></div>
      <p class="lead">Las mismas en los cuatro servicios. El formato lo elegimos juntos en la propuesta: proyecto, acompañamiento mensual o sesiones.</p></div>
    <div class="linea-pasos">{pasos}</div>
    <div class="formatos" style="margin-top:56px">{formatos}</div>
  </div>
</section>
{hecho_html()}
<section class="sec pegada" aria-label="Dónde trabajamos" style="padding-bottom:0"><div class="marco">{banda('monterrey-skyline', '50% 50%', 'Presencia nacional', '150+ proyectos en <span class="metal-osc">26 estados.</span>', CIFRAS_CHIPS)}</div></section>
<section class="sec" aria-labelledby="t-faq">
  <div class="marco">
    <div class="cab centro rv"><span class="etiqueta">Preguntas frecuentes</span><h2 class="h2" id="t-faq">Lo que todos <span class="metal">nos preguntan.</span></h2></div>
    <div class="faq">{faq_html(PREGUNTAS_CORTAS)}</div>
  </div>
</section>
{platiquemos('/servicios/')}
</main>
{pie('empresas')}'''
    extra = ''.join(f'<script type="application/ld+json">{json.dumps(x, ensure_ascii=False)}</script>\n' for x in (faq_ld, migas_ld))
    return cabeza('Consultoría en estrategia, liderazgo y comunicación · Vorka México',
                  'Cuatro servicios para empresas, gobiernos y organizaciones en México: Estrategia y Dirección, Liderazgo y Talento, Comunicación e Influencia, y Apps y páginas a la medida. Diagnóstico de 20 minutos sin costo.',
                  '/servicios/', og='monterrey-skyline', extra=extra) + cuerpo + '\n</body>\n</html>\n'

# ---------------------------------------------------------------- detalle de servicio
# Cabecera v3 con la V recortada sobre la foto y el «En corto» arriba → qué incluye → casos propios (apps: más la lista de productos) →
# cómo trabajamos: un entregable por fase, con las mismas cuatro fases de todo el sitio (sección oscura) → preguntas →
# formulario corto (el único «cómo empezamos») → las otras piezas de la solución.
SEO_SERVICIO = {
    'estrategia': ('Consultoría en estrategia y dirección · Vorka México', 'Estrategia corporativa y pública, transformación, cultura, gobernanza y sucesión para empresas, gobiernos y fundaciones en México. Diagnóstico de 20 minutos sin costo.'),
    'liderazgo': ('Coaching ejecutivo y desarrollo de liderazgo · Vorka México', 'Coaching ejecutivo 1 a 1, coaching de equipos directivos, programas a la medida y assessment de talento en México. Diagnóstico de 20 minutos sin costo.'),
    'apps': ('Desarrollo de apps y páginas web a la medida · Vorka México', 'Sitios web, tiendas en línea, apps y sistemas a la medida, hechos por el equipo que construyó y opera Agenda, Vuelve, Cupo, Brindi y Vorka Learn. Diagnóstico de 20 minutos sin costo.'),
    'influencia': ('Comunicación estratégica, redes y manejo de crisis · Vorka México', 'Narrativa, redes sociales, diseño, video, campañas digitales, PR, vocería, manejo de crisis y sitio web bajo una sola dirección. Diagnóstico de 20 minutos sin costo.'),
}

def servicio(s):
    caps = ''.join(f'<article class="capacidad rv" style="--d:{(i % 3) * .06}s"><span class="n">{i + 1:02d}</span><h3>{e(t)}</h3><p>{e(d)}</p></article>' for i, (t, d) in enumerate(s['items']))
    ents = ''.join(f'<article class="entregable rv" style="--d:{i * .06}s">{ICONOS[ic]}<h3>{e(t)}</h3><p>{e(d)}</p></article>' for i, (ic, t, d) in enumerate(s['entregables']))
    pasos = ''.join(f'<div class="rv" style="--d:{i * .08}s"><small>Fase 0{i + 1}</small><h3>{e(t)}</h3><p>{e(d)}</p></div>' for i, (t, d) in enumerate(s['pasos']))
    datos = ''.join(f'<div><b>{e(b)}</b><span>{e(t)}</span></div>' for b, t in s['datos'])
    datos = f'<div class="datos">{datos}</div>' if datos else ''
    otros = ''.join(caja_servicio(o, 'osc', foto_n=o['foto'], foco=o['foco']) for o in SERVICIOS if o is not s)
    # Casos propios del servicio (datos.CASOS_SERVICIO) y, en «Apps y páginas», la lista de productos de Vorka que se pueden abrir hoy
    propios = ''.join(f'<a class="capacidad rv" href="{h}" style="--d:{(i % 3) * .06}s"><h3>{e(n)}</h3><p>{e(d)}</p></a>' for i, (h, n, d) in enumerate(s.get('propios', [])))
    propios = f'<div class="capacidades" style="margin-top:14px">{propios}</div>' if propios else ''
    casos = f'''<section class="sec pegada" id="casos" aria-labelledby="t-casos">
  <div class="marco">
    <div class="cab par rv"><div><span class="etiqueta">Casos propios</span><h2 class="h2" id="t-casos">Así se ve <span class="metal">en la práctica.</span></h2></div>
      <p class="lead">Proyectos de Vorka y de nuestro fundador, en línea hoy. Ábrelos y revisa el resultado.</p></div>
    <div class="hecho-g">{tarjetas_casos([CASOS[k] for k in CASOS_SERVICIO[s['slug']]])}</div>
    {propios}
  </div>
</section>'''
    cuerpo = f'''{nav('/servicios/', cta=CTA_FORM)}
<main id="contenido">
<section class="cabecera cab-servicio">
  {v_foto(s['cabecera'], s['cab_foco'])}
  <div class="marco">
    <div class="migas"><a href="/">Inicio</a><span>/</span><a href="/servicios/">Servicios</a><span>/</span><span>{s['area']}</span></div>
    <span class="etiqueta">Servicio {s['num']}</span>
    <h1 class="h1" style="margin-top:18px;max-width:640px">{s['titulo']}</h1>
    <p class="lead" style="max-width:520px">{e(s['promesa'])}</p>
    <dl class="ficha corto" aria-label="En corto">
      <div><dt>Resultado</dt><dd>{e(s['breve'])}</dd></div>
      <div><dt>Para quién</dt><dd>{e(s['quien'])}</dd></div>
      <div><dt>Primer paso</dt><dd>Diagnóstico de 20 minutos, sin costo.</dd></div>
    </dl>
    <div class="botones"><a class="btn tinta" href="#platiquemos">Agenda tu diagnóstico {FLECHA}</a><a class="btn blanco" href="#incluye">Qué incluye</a></div>
    {datos}
  </div>
</section>
<section class="sec pegada" id="incluye" aria-labelledby="t-inc">
  <div class="marco">
    <div class="cab par rv"><div><span class="etiqueta">Qué incluye</span><h2 class="h2" id="t-inc">Capacidades que se combinan <span class="metal">según tu momento.</span></h2></div>
      <p class="lead"><b style="color:var(--fg)">Para quién:</b> {e(s['para'])}</p></div>
    <div class="capacidades">{caps}</div>
  </div>
</section>
{casos}
{banda_pagina_web() if s['slug'] == 'apps' else ''}
<section class="sec oscura redondo" aria-labelledby="t-ent">
  <div class="grano"></div>
  <div class="marco">
    <div class="cab par rv"><div><span class="etiqueta">Cómo trabajamos</span><h2 class="h2" id="t-ent" style="margin-top:18px">Cada fase deja <span class="metal">un entregable.</span></h2></div>
      <p class="lead">{e(s['resultado'])}</p></div>
    <div class="entregables">{ents}</div>
    <div class="linea-pasos">{pasos}</div>
  </div>
</section>
<section class="sec" aria-labelledby="t-faq">
  <div class="marco">
    <div class="cab centro rv"><span class="etiqueta">Antes de empezar</span><h2 class="h2" id="t-faq">Preguntas frecuentes</h2></div>
    <div class="faq">{faq_html(PREGUNTAS_CORTAS)}</div>
  </div>
</section>
{platiquemos(f"/servicios/{s['slug']}/", marcar=s['interes'], area=s['slug'], titulo=s['cta'])}
<section class="sec" aria-labelledby="t-otros">
  <div class="marco">
    <div class="cab rv"><span class="etiqueta">Solución integral</span><h2 class="h2" id="t-otros" style="margin-top:18px">Las otras piezas <span class="metal">de la solución.</span></h2></div>
    <div class="otros">{otros}</div>
  </div>
</section>
</main>
{pie('empresas')}'''
    ld = {"@context": "https://schema.org", "@type": "Service", "name": s['area'], "serviceType": s['area'], "description": f"{s['promesa']} {s['para']}",
          "url": f"{SITIO}/servicios/{s['slug']}/", "areaServed": {"@type": "Country", "name": "México"},
          "provider": {"@type": "ProfessionalService", "name": "Vorka México", "url": SITIO + "/"},
          "potentialAction": {"@type": "ReserveAction", "name": "Agenda tu diagnóstico sin costo", "target": f"{SITIO}/servicios/{s['slug']}/#platiquemos"}}
    migas = {"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [
        {"@type": "ListItem", "position": 1, "name": "Inicio", "item": SITIO + "/"}, {"@type": "ListItem", "position": 2, "name": "Servicios", "item": SITIO + "/servicios/"},
        {"@type": "ListItem", "position": 3, "name": s['area'], "item": f"{SITIO}/servicios/{s['slug']}/"}]}
    extra = ''.join(f'<script type="application/ld+json">{json.dumps(x, ensure_ascii=False)}</script>\n' for x in (ld, migas))
    titulo, desc = SEO_SERVICIO.get(s['slug'], (f"{s['area']} · Vorka México", f"{s['promesa']} {s['para']}"))
    return cabeza(titulo, desc, f"/servicios/{s['slug']}/", og=s['cabecera'], extra=extra) + cuerpo + '\n</body>\n</html>\n'


# ---------------------------------------------------------------- portafolio
# Casos de clientes sin sus nombres (datos.PORTAFOLIO): quién era, qué necesitaba, qué hicimos y sus cifras, con «Quiero algo así» por
# WhatsApp. Se filtran por necesidad (sin JS se ven todos). Abajo, los casos propios de siempre y el formulario corto.
NEC = dict(NECESIDADES)
# Lo que se ve de cada caso: capturas reales con la marca difuminada (img/portafolio/), el producto tal como lo usa el cliente
# (assets/tienda/v3/*-objeto, con datos de ejemplo) o, en mentoría, un mapa de ruta dibujado que se va palomeando al aparecer.
def visual_caso(k):
    if k == 'alimentos':
        return '<div class="vc-feed"><img src="/img/portafolio/alimentos.webp" width="900" height="1195" alt="Nueve publicaciones de temporada hechas por Vorka para una empresa de alimentos, con su marca difuminada" loading="lazy" decoding="async"></div>'
    if k == 'inmobiliaria':
        return '<div class="vc-dos"><img class="atras" src="/img/portafolio/inmobiliaria-feed.webp" width="960" height="854" alt="Seis publicaciones de su Instagram hechas por Vorka: reels del asesor y departamentos en renta, con su marca difuminada" loading="lazy" decoding="async"><div class="vc-nav"><div class="vc-barra"><i></i><i></i><i></i><span>su-dominio.com.mx/propiedades</span></div><img src="/img/portafolio/inmobiliaria.webp" width="1280" height="860" alt="Portal propio de una inmobiliaria de Monterrey con su catálogo de propiedades, con su marca difuminada" loading="lazy" decoding="async"></div></div>'
    if k == 'estetica':
        return '<div class="vc-obj"><img src="/img/portafolio/brillo.webp" width="551" height="728" alt="Corte del día de una estética con ventas por estilista y el sello que se suma a la tarjeta de la clienta (datos de ejemplo)" loading="lazy" decoding="async"></div>'
    pasos = ['Diagnóstico inicial', 'Su historia y su CV', 'Ensayos y respuestas', 'Preselección', 'Entrevista y resultado']
    li = ''.join(f'<li class="{"rm-ok" if n < 4 else "rm-va"}" style="--n:{n}"><span></span>{e(t)}</li>' for n, t in enumerate(pasos))
    return f'<div class="vc-ruta" aria-hidden="true"><p>Mapa de ruta</p><ul>{li}</ul><div class="vc-avance"><i></i></div></div>'

def caso_html(c, i):
    k, necs, serv, quien, necesitaba, hicimos, cifras, _, wa_txt = c
    hechos = ''.join(f'<li>{e(h)}</li>' for h in hicimos)
    nums = ''.join(f'<div><b>{e(b)}</b><span>{e(t)}</span></div>' for b, t in cifras)
    return f"""<article class="caso{' inv' if i % 2 else ''}{' osc' if k == 'mentoria' else ''}" id="caso-{k}" data-nec="{' '.join(necs)}">
      <div class="caso-v rv">{visual_caso(k)}</div>
      <div class="caso-tx rv" style="--d:.08s">
        <p class="caso-s">{e(serv)}</p>
        <h3 class="caso-h3">{e(quien)}</h3>
        <p class="caso-n">{e(necesitaba)}</p>
        <div class="caso-nums">{nums}</div>
        <ul class="caso-hi">{hechos}</ul>
        <a class="btn {'plata' if k == 'mentoria' else 'tinta'}" href="{wa(wa_txt)}" target="_blank" rel="noopener">Quiero algo así {FLECHA}</a>
      </div>
    </article>"""

FEEDS = [('tel-inmobiliaria', 961, 'Inmobiliaria en Monterrey', 'Reels con el asesor intercalados con propiedades que dan ganas de visitar.', True),
         ('tel-seguros', 1121, 'Agente de seguros y retiro', 'Series con título propio sobre salud, ahorro y retiro que abren conversaciones.', True),
         ('tel-mercado', 961, 'Tienda de productos artesanales', 'Historias de quienes hacen cada producto, del panal al alebrije.', True),
         ('tel-alimentos', 955, 'Empresa de alimentos', 'Temporada, cierres de pedido y antojo en cada pieza.', False)]
SERV_FEED = ['Posicionamiento', 'Estrategia', 'Edición de contenido']

def feeds_html():
    """Feeds de clientes dentro de celulares escalonados: la cuadrícula se desliza sola (como alguien viendo el perfil) y cada
    celular se mueve a su ritmo al hacer scroll. En celular, carrusel que se desliza de lado."""
    chips = lambda pos: ''.join(f'<i>{e(x)}</i>' for x in (SERV_FEED if pos else ['Plan de contenido mensual']))
    tels = ''.join(f"""<figure class="tel-c" style="--i:{i}" data-vel="{(.06, -.04, .08, -.05)[i % 4]}">
      <div class="tel"><div class="tel-pant"><div class="tel-perfil" aria-hidden="true"><i class="av"></i><span><b></b><b></b></span></div><div class="tel-tabs" aria-hidden="true"><i></i><i></i><i></i></div>
        <div class="tel-feed"><div class="tel-rollo"><img src="/img/portafolio/{k}.webp" width="720" height="{h}" alt="Publicaciones de Instagram de {e(n.lower())} hechas por Vorka, con su marca difuminada" loading="lazy" decoding="async"><img src="/img/portafolio/{k}.webp" width="720" height="{h}" alt="" aria-hidden="true" loading="lazy" decoding="async"><img src="/img/portafolio/{k}.webp" width="720" height="{h}" alt="" aria-hidden="true" loading="lazy" decoding="async"></div></div></div></div>
      <figcaption><b>{e(n)}</b><span>{e(d)}</span><span class="feed-chips">{chips(pos)}</span></figcaption></figure>""" for i, (k, h, n, d, pos) in enumerate(FEEDS))
    return f"""<section class="sec oscura redondo feeds" aria-labelledby="t-feeds">
  <div class="grano"></div>
  <div class="marco">
    <div class="cab par rv"><div><span class="etiqueta">Contenido para redes</span><h2 class="h2" id="t-feeds" style="margin-top:18px">Así se ven los feeds <span class="metal">que llevamos.</span></h2></div>
      <p class="lead">Posicionamiento, estrategia y edición de contenido para que cada marca se vea como lo que es. Las marcas van difuminadas para cuidar la privacidad de nuestros clientes.</p></div>
    <div class="tels">{tels}</div>
    <div class="botones feeds-cta"><a class="btn plata" href="{wa('Hola Vorka, vi los feeds de su portafolio y quiero contenido así para mi negocio.')}" target="_blank" rel="noopener">Quiero un feed así {FLECHA}</a></div>
  </div>
</section>
<script>
(() => {{
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || matchMedia('(max-width: 960px)').matches) return;
  const ts = [...document.querySelectorAll('.tel-c')]; let pend = false;
  const mover = () => {{ pend = false; const mid = innerHeight / 2; ts.forEach(t => {{ const r = t.getBoundingClientRect(); t.style.setProperty('--py', ((r.top + r.height / 2 - mid) * +t.dataset.vel).toFixed(1) + 'px'); }}); }};
  addEventListener('scroll', () => {{ if (!pend) {{ pend = true; requestAnimationFrame(mover); }} }}, {{ passive: true }}); mover();
}})();
</script>"""

# Portafolio: portada con collage (estilo de siempre) + cinta de trabajos que corre, cuadrícula filtrable donde cada trabajo abre su
# ficha en una ventana, feeds en celulares, servicios como lista con flecha y barra ancha para la acción (assets/v3/estudio.css)
TRABAJOS = [  # (clave, imagen, ajuste, caso de datos.PORTAFOLIO o None, necesidades, título, servicio, texto si no hay caso)
    ('inmobiliaria', 'inmobiliaria.webp', 'cubrir', 'inmobiliaria', None, None, None, None),
    ('alimentos', 'alimentos.webp', 'cubrir', 'alimentos', None, None, None, None),
    ('mentoria', None, 'texto', 'mentoria', None, None, None, None),
    ('estetica', 'brillo.webp', 'contener', 'estetica', None, None, None, None),
    ('seguros', 'tel-seguros.webp', 'cubrir', None, ('vender', 'encontrar'), 'Un agente de seguros y retiro', 'Posicionamiento, estrategia y edición de contenido',
     'Series con título propio sobre salud, ahorro y retiro que abren conversaciones con nuevos clientes. Él es la cara de su marca; nosotros le damos dirección, estrategia y edición.'),
    ('mercado', 'mercado.webp', 'cubrir', None, ('vender',), 'Una tienda de productos artesanales', 'Posicionamiento, estrategia y edición de contenido',
     'Historias de quienes hacen cada producto, del panal al alebrije, para que la gente compre sabiendo de dónde viene.'),
]
CINTA = ['tel-alimentos.webp', 'inmobiliaria.webp', 'tel-seguros.webp', 'mercado.webp', 'tel-inmobiliaria.webp', 'alimentos.webp', 'tel-mercado.webp', 'inmobiliaria-feed.webp']
SERVICIOS_EST = [('/servicios/influencia/', 'Contenido y redes', 'Estrategia, posicionamiento y edición para que tu marca se vea como lo que es, cada semana.'),
                 ('/servicios/apps/', 'Páginas, portales y apps', 'Tu propio sitio, tu catálogo o tu sistema, con tu dominio y sin depender de nadie.'),
                 ('/tienda/', 'Lealtad y control del negocio', 'Vuelve para que tus clientes regresen y Brillo para llevar tu estética en orden.'),
                 ('/servicios/estrategia/', 'Estrategia y dirección', 'Decisiones grandes con un plan claro, desde el diagnóstico hasta la ejecución.'),
                 ('/servicios/liderazgo/', 'Liderazgo y mentoría', 'Equipos que deciden mejor y jóvenes que llegan listos a becas y convocatorias.')]

def datos_trabajo(t):
    k, img, ajuste, ref, necs, titulo, serv, texto = t
    c = next((x for x in PORTAFOLIO if x[0] == ref), None)
    if c:
        return dict(k=k, img=img, ajuste=ajuste, necs=c[1], serv=c[2], titulo=c[3], texto=c[4], hicimos=c[5], cifras=c[6], wa=c[8])
    return dict(k=k, img=img, ajuste=ajuste, necs=necs, serv=serv, titulo=titulo, texto=texto, hicimos=[], cifras=[],
                wa=f'Hola Vorka, vi en su portafolio el trabajo de {titulo[0].lower() + titulo[1:]} y quiero algo así.')

def ficha_trabajo(d):
    nums = f'<div class="est-dlg-nums">{"".join(f"<div><b>{e(b)}</b><span>{e(x)}</span></div>" for b, x in d["cifras"])}</div>' if d['cifras'] else ''
    hechos = f'<ul>{"".join(f"<li>{e(h)}</li>" for h in d["hicimos"])}</ul>' if d['hicimos'] else ''
    if d['img']:
        im = f'<div class="est-dlg-im{" contener" if d["ajuste"] == "contener" else ""}"><img src="/img/portafolio/{d["img"]}" alt="" loading="lazy"></div>'
    else:
        im = f'<div class="est-dlg-im osc">{visual_caso(d["k"])}</div>'
    return (f'<template id="ficha-{d["k"]}"><div class="est-dlg-in">{im}<div class="est-dlg-tx"><small>{e(d["serv"])}</small><h3>{e(d["titulo"])}</h3>'
            f'<p>{e(d["texto"])}</p>{nums}{hechos}<a class="btn tinta" href="{wa(d["wa"])}" target="_blank" rel="noopener">Quiero algo así {FLECHA}</a></div></div></template>')

def tile_trabajo(d, i):
    if d['ajuste'] == 'texto':
        b, x = d['cifras'][-1] if d['cifras'] else ('Vorka', '')
        im = f'<span class="im texto"><b>{e(b)}</b><span>{e(x)}</span><span class="ver">Ver trabajo {FLECHA}</span></span>'
    else:
        im = (f'<span class="im{" contener" if d["ajuste"] == "contener" else ""}"><img src="/img/portafolio/{d["img"]}" alt="{e(d["titulo"])}, trabajo de Vorka con la marca difuminada" '
              f'loading="{"eager" if i < 3 else "lazy"}" decoding="async"><span class="ver">Ver trabajo {FLECHA}</span></span>')
    return (f'<button class="est-tile rv" style="--d:{(i % 3) * .07}s" type="button" data-ficha="{d["k"]}" data-nec="{" ".join(d["necs"])}">{im}'
            f'<span class="est-pie"><b>{e(d["titulo"])}</b><span>{e(d["serv"])}</span></span></button>')

def portafolio():
    ds = [datos_trabajo(t) for t in TRABAJOS]
    filtros = '<button type="button" aria-pressed="true" data-f="">Todos</button>' + ''.join(f'<button type="button" aria-pressed="false" data-f="{k}">{e(t)}</button>' for k, t in NECESIDADES)
    tiles = ''.join(tile_trabajo(d, i) for i, d in enumerate(ds))
    fichas = ''.join(ficha_trabajo(d) for d in ds)
    cinta = ''.join(f'<figure><img src="/img/portafolio/{f}" alt="" loading="eager" decoding="async"></figure>' for f in CINTA * 2)
    flecha = ico('<path d="M5 12h14M13 6l6 6-6 6"/>', 1.6)
    servs = ''.join(f'<a class="est-fila rv" style="--d:{i * .05}s" href="{h}"><span><b>{e(n)}</b><span>{e(d)}</span></span>{flecha}</a>' for i, (h, n, d) in enumerate(SERVICIOS_EST))
    marcar = sorted({x for c in PORTAFOLIO for x in c[7]})
    migas_ld = {"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [
        {"@type": "ListItem", "position": 1, "name": "Inicio", "item": SITIO + "/"}, {"@type": "ListItem", "position": 2, "name": "Portafolio", "item": SITIO + "/portafolio/"}]}
    cuerpo = f"""{nav('/portafolio/', cta=CTA_FORM)}
<main id="contenido" class="pf-mix">
<section class="cabecera pf-cab">
  <div class="marco pf-cab-in">
    <div class="pf-cab-tx">
      <div class="migas"><a href="/">Inicio</a><span>/</span><span>Portafolio</span></div>
      <span class="etiqueta">Portafolio</span>
      <h1 class="h1" style="margin-top:18px">Lo que logran <span class="metal">nuestros clientes.</span></h1>
      <p class="lead">Contenido que vende, portales propios, clientas que regresan y jóvenes que ganan becas. Casos reales, sin nombres para cuidar su privacidad.</p>
      <div class="botones"><a class="btn tinta" href="#casos">Ver los casos {FLECHA}</a><a class="btn blanco" href="{wa('Hola Vorka, vi su portafolio y quiero platicar sobre mi proyecto.')}" target="_blank" rel="noopener">Escríbenos por WhatsApp</a></div>
    </div>
    <div class="pf-collage" aria-hidden="true">
      <img class="c1" src="/img/portafolio/mercado.webp" width="960" height="854" alt="" decoding="async">
      <img class="c2" src="/img/portafolio/inmobiliaria.webp" width="1280" height="860" alt="" decoding="async">
      <img class="c3" src="/img/portafolio/brillo.webp" width="551" height="728" alt="" decoding="async">
    </div>
  </div>
</section>
<div class="est-cinta" aria-hidden="true"><div class="est-cinta-in">{cinta}</div></div>
<section class="sec pegada" id="casos" aria-labelledby="t-casos-c">
  <div class="marco">
    <div class="est-cab rv"><h2 class="h2" id="t-casos-c">Marcas que <span class="metal">ya crecen</span> con nosotros</h2><p>Elige lo que necesitas y toca un trabajo para ver qué buscaban, qué hicimos y sus resultados.</p></div>
    <div class="filtro-casos" role="group" aria-label="¿Qué necesitas?">{filtros}</div>
    <div class="est-grid">{tiles}</div>
    <p class="casos-vacio" hidden>No hay casos de este tipo todavía. Cuéntanos qué necesitas y te decimos cómo lo haríamos.</p>
  </div>
</section>
{fichas}
<dialog class="est-dlg" id="est-dlg" aria-label="Trabajo"><button class="est-cerrar" type="button" aria-label="Cerrar">×</button><div id="est-dlg-c"></div></dialog>
{feeds_html()}
<section class="sec" aria-labelledby="t-serv">
  <div class="marco">
    <div class="est-cab rv"><h2 class="h2" id="t-serv">Lo que <span class="metal">hacemos</span> por ti</h2><p>Una sola dirección para tu marca, tu sitio y tu equipo.</p></div>
    <div class="est-lista">{servs}</div>
    <a class="est-barra rv" href="/servicios/#proceso">Mira cómo trabajamos {flecha}</a>
  </div>
</section>
{hecho_html(enlace=False)}
{platiquemos('/portafolio/', marcar=marcar, titulo='¿Quieres un resultado así? <span class="metal">Platiquemos.</span>')}
</main>
{pie('empresas')}
<script>
(() => {{
  const bs = document.querySelectorAll('.filtro-casos button'), ts = document.querySelectorAll('.est-tile'), vacio = document.querySelector('.casos-vacio');
  bs.forEach(b => b.addEventListener('click', () => {{
    const f = b.dataset.f; let n = 0;
    bs.forEach(x => x.setAttribute('aria-pressed', x === b));
    ts.forEach(t => {{ const ok = !f || t.dataset.nec.split(' ').includes(f); t.hidden = !ok; if (ok) n++; }});
    vacio.hidden = n > 0;
  }}));
  const d = document.getElementById('est-dlg'), c = document.getElementById('est-dlg-c');
  ts.forEach(b => b.addEventListener('click', () => {{
    const t = document.getElementById('ficha-' + b.dataset.ficha); if (!t || !d.showModal) return;
    c.replaceChildren(t.content.cloneNode(true)); d.showModal(); requestAnimationFrame(() => c.firstElementChild.classList.add('visto'));
  }}));
  d.querySelector('.est-cerrar').addEventListener('click', () => d.close());
  d.addEventListener('click', e => {{ if (e.target === d) d.close(); }});
}})();
</script>"""
    extra = (f'<script type="application/ld+json">{json.dumps(migas_ld, ensure_ascii=False)}</script>\n'
             f'<link rel="stylesheet" href="/assets/v3/estudio.css?v={VERSION}">\n<link rel="preload" as="image" href="/img/portafolio/mercado.webp">\n')
    return cabeza('Portafolio: casos de clientes · Vorka México',
                  'Casos reales de Vorka México: contenido para redes, portal inmobiliario, tarjeta de lealtad para una estética, agente de seguros, tienda artesanal y mentoría para becas, con sus resultados.',
                  '/portafolio/', og='monterrey-skyline', extra=extra) + cuerpo + '\n</body>\n</html>\n'

# ---------------------------------------------------------------- 404
def no_encontrada():
    cuerpo = f'''{nav()}
<main id="contenido">
<section class="cabecera" style="min-height:100svh;display:flex;align-items:center">
  {v_metal('v-fondo', 'g4', oscuro=False)}
  <div class="marco">
    <span class="etiqueta">Error 404</span>
    <h1 class="h1" style="margin-top:18px">Esta ruta no está <span class="metal">en el mapa.</span></h1>
    <p class="lead">La página que buscas cambió de lugar o ya no existe. Desde aquí te llevamos de vuelta.</p>
    <div class="botones"><a class="btn tinta" href="/">Ir al inicio {FLECHA}</a><a class="btn blanco" href="/servicios/">Ver servicios</a><a class="btn blanco" href="/sparks/">Revista Sparks</a></div>
  </div>
</section>
</main>
{pie()}'''
    return cabeza('Página no encontrada · Vorka México', 'La página que buscas no existe.', '/404.html', extra='<meta name="robots" content="noindex">\n') + cuerpo + '\n</body>\n</html>\n'

if __name__ == '__main__':
    escribir('index.html', inicio())
    escribir('servicios/index.html', servicios_hub())
    for s in SERVICIOS:
        escribir(f"servicios/{s['slug']}/index.html", servicio(s))
    escribir('servicios/pagina-web/index.html', pagina_web())
    escribir('agenda/index.html', pagina_agenda())
    with open(os.path.join(RAIZ, 'fc/index.html'), encoding='utf-8') as f:
        escribir('fc/index.html', actualizar_fc(f.read()))
    for ruta, html in paginas_equipo().items():
        escribir(ruta, html)
    escribir('nosotros/index.html', pagina_nosotros())
    escribir('contacto/index.html', pagina_contacto())
    escribir('portafolio/index.html', portafolio())
    escribir('sparks/anunciate/index.html', pagina_anunciate())
    escribir('404.html', no_encontrada())
