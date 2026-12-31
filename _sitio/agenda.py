# Vorka México · /agenda/: landing del diagnóstico gratis (qué es, situaciones, resultados, cómo sigue, preguntas) con la solicitud
# en cuatro pasos. Primero el reto y al final los datos de contacto. Llega a os.vorka.mx (Prospectos).
# Las cifras de «Lo que logramos» salen de datos.PORTAFOLIO: si cambian ahí, cámbialas aquí.
import json
from partes import *

# Mismos textos que acepta el servidor (vorka-os/src/prospectos.js)
TIPOS = [('Empresa establecida', 'Con operación y equipo consolidados'), ('Startup o empresa en crecimiento', 'Escalando producto, mercado o equipo'),
         ('Gobierno o sector público', 'Dependencia, secretaría o municipio'), ('Campaña o figura política', 'Candidatura, partido o equipo de gobierno'),
         ('Fundación u organización civil', 'Incidencia, filantropía o RSE'), ('Marca personal o figura pública', 'Líder, vocero, creador o experto'),
         ('Emprendimiento en etapa inicial', 'Validando idea o primeros clientes')]
TAMANOS = ['1 a 10 personas', '11 a 50 personas', '51 a 200 personas', '201 a 1,000 personas', 'Más de 1,000 personas']
FACTURACION = ['Menos de $1 millón al año', '$1 a $10 millones al año', '$10 a $50 millones al año', '$50 a $250 millones al año', 'Más de $250 millones al año', 'No aplica (gobierno u organización civil)', 'Prefiero no decirlo']
ANTIGUEDAD = ['Menos de 1 año', '1 a 3 años', '3 a 10 años', 'Más de 10 años']
SECTORES = ['Agroindustria', 'Automotriz y manufactura', 'Banca, finanzas y seguros', 'Comercio y retail', 'Construcción e inmobiliario', 'Educación', 'Energía', 'Gobierno y sector público',
            'Industria alimentaria', 'Logística y transporte', 'Medios y entretenimiento', 'Organizaciones civiles', 'Política', 'Salud', 'Servicios profesionales', 'Tecnología', 'Turismo y hospitalidad', 'Otro']
AREAS = [('Estrategia y Dirección', 'estrategia', 'Rumbo, ventas, procesos, y páginas o apps a la medida'), ('Liderazgo y Talento', 'liderazgo', 'Equipos, mandos medios, formación y coaching'),
         ('Comunicación e Influencia', 'influencia', 'Redes, contenido, campañas, imagen y prensa'), ('Aún no lo sé', 'nose', 'Quiero que me orienten')]
MOMENTOS = [('Una decisión que no admite segundo intento', 'A'), ('Un cambio que no está aterrizando', 'B'), ('Influir en un ecosistema', 'C'), ('Otro', '')]
URGENCIAS = ['Es urgente: esta semana', 'En las próximas semanas', 'En 1 a 3 meses', 'Estoy explorando opciones']
DECISORES = ['Yo tomo la decisión', 'La tomo con socios o consejo', 'Recomiendo a quien decide']
PRESUPUESTOS = ['Menos de $15,000 al mes', '$15,000 a $40,000 al mes', '$40,000 a $100,000 al mes', 'Más de $100,000 al mes', 'Proyecto con presupuesto cerrado', 'Aún no lo tengo definido']
MODALIDADES = ['Videollamada', 'Presencial en CDMX', 'Presencial en Monterrey', 'Presencial en Guadalajara', 'Presencial en Querétaro', 'Presencial en Celaya']
HORARIOS = ['Mañana (9 a 13 h)', 'Tarde (13 a 18 h)', 'Me adapto']
ESTADOS = ['Aguascalientes', 'Baja California', 'Baja California Sur', 'Campeche', 'Chiapas', 'Chihuahua', 'Ciudad de México', 'Coahuila', 'Colima', 'Durango', 'Estado de México', 'Guanajuato', 'Guerrero', 'Hidalgo',
           'Jalisco', 'Michoacán', 'Morelos', 'Nayarit', 'Nuevo León', 'Oaxaca', 'Puebla', 'Querétaro', 'Quintana Roo', 'San Luis Potosí', 'Sinaloa', 'Sonora', 'Tabasco', 'Tamaulipas', 'Tlaxcala', 'Veracruz',
           'Yucatán', 'Zacatecas', 'Fuera de México']
COMO = ['Recomendación de alguien', 'LinkedIn', 'Instagram', 'Google', 'Revista Sparks', 'Evento o conferencia', 'Ya fui cliente', 'Otro']

def campo(nombre, etiqueta, tipo='text', req=False, ancho=False, auto='', ayuda='', extra=''):
    i = f'f-{nombre}'
    clase = 'campo' + (' req' if req else '') + (' ancho' if ancho else '')
    a = f' autocomplete="{auto}"' if auto else ''
    r = ' required' if req else ''
    ay = f'<span class="ayuda">{ayuda}</span>' if ayuda else ''
    if tipo == 'textarea':
        ctl = f'<textarea id="{i}" name="{nombre}" placeholder=" "{r}{extra}></textarea>'
    else:
        ctl = f'<input id="{i}" name="{nombre}" type="{tipo}" placeholder=" "{a}{r}{extra}>'
    return f'<div class="{clase}">{ctl}<label for="{i}">{etiqueta}</label>{ay}</div>'

def selecto(nombre, etiqueta, opciones, req=False, ancho=False):
    i = f'f-{nombre}'
    ops = ''.join(f'<option>{e(o)}</option>' for o in opciones)
    return f'<div class="campo{" req" if req else ""}{" ancho" if ancho else ""}"><select id="{i}" name="{nombre}"{" required" if req else ""}><option value="" disabled selected hidden></option>{ops}</select><label for="{i}">{etiqueta}</label></div>'

def chips(nombre, opciones, multiple=False, clase='chips'):
    t = 'checkbox' if multiple else 'radio'
    return f'<div class="{clase}" role="group">' + ''.join(f'<label class="chip"><input type="{t}" name="{nombre}" value="{e(o)}"><span>{e(o)}</span></label>' for o in opciones) + '</div>'

def pregunta(titulo, ayuda='', req=True):
    return f'<p class="preg{" req" if req else ""}"><span>{titulo}</span>{f"<small>{ayuda}</small>" if ayuda else ""}</p>'

CSS = '''<style>
.agenda { --tinta: var(--fg); --tinta-2: var(--fg-2); --tinta-3: var(--fg-3); --hueso: var(--bg); --hueso-2: var(--bg-2); --hueso-3: var(--bg-3); --oro-osc: #8a6a2c;
  --linea-c: var(--line); --linea-c2: var(--line-2); --blanco: var(--claro); --gris: var(--claro-2); --linea-o2: rgba(255,255,255,.14); }
.campo { position: relative; display: block; }
.campo input, .campo select, .campo textarea { width: 100%; font: inherit; font-size: 16px; color: var(--fg); background: var(--card); border: 1px solid var(--line); border-radius: 16px; padding: 24px 16px 9px; min-height: 58px; transition: border-color .2s, box-shadow .2s; -webkit-appearance: none; appearance: none; }
.campo select { padding-right: 40px; background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='8' viewBox='0 0 12 8'%3E%3Cpath d='M1 1.5l5 5 5-5' fill='none' stroke='%23141114' stroke-width='1.6'/%3E%3C/svg%3E"); background-repeat: no-repeat; background-position: right 16px center; }
.campo textarea { min-height: 140px; resize: vertical; line-height: 1.5; padding-top: 28px; }
.campo label { position: absolute; left: 17px; top: 18px; font-size: 16px; color: var(--fg-3); pointer-events: none; transition: all .18s var(--ease); }
.campo input:focus, .campo select:focus, .campo textarea:focus { outline: none; border-color: var(--fg); box-shadow: 0 0 0 4px rgba(107, 42, 133, .12); }
.campo input:focus + label, .campo input:not(:placeholder-shown) + label, .campo textarea:focus + label, .campo textarea:not(:placeholder-shown) + label, .campo select:focus + label, .campo select.lleno + label { top: 8px; font-size: 11.5px; font-weight: 650; color: var(--fg-2); }
.campo.req label::after { content: " *"; color: var(--morado); }
.campo.error input, .campo.error select, .campo.error textarea { border-color: #C4412F; }
.campo .ayuda { display: block; font-size: 12.5px; color: var(--fg-3); margin-top: 7px; }
.campos { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
.campos .ancho { grid-column: 1 / -1; }
@media (max-width: 620px) { .campos { grid-template-columns: 1fr; } }
.casilla { display: flex; gap: 12px; align-items: flex-start; font-size: 14.5px; color: var(--fg-2); cursor: pointer; }
.casilla input { width: 20px; height: 20px; margin: 1px 0 0; accent-color: var(--fg); flex: none; }
.casilla a { color: var(--fg); font-weight: 650; }
.trampa { position: absolute; left: -9999px; width: 1px; height: 1px; overflow: hidden; }
.ag-form { padding: clamp(24px, 4vw, 52px); border-radius: 32px; background: var(--card); border: 1px solid var(--line); box-shadow: var(--sombra-2); scroll-margin-top: 6px; }
.ag-caja { max-width: 760px; margin: 0 auto; }
.pasos-ag { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 6px; margin-bottom: 14px; }
.pasos-ag button { background: none; border: 0; padding: 0; text-align: left; cursor: default; font-size: 12.5px; font-weight: 650; color: var(--tinta-3); }
.pasos-ag button::before { content: ""; display: block; height: 3px; border-radius: 3px; background: var(--hueso-3); margin-bottom: 10px; transition: background .4s var(--ease); }
.pasos-ag button.hecho, .pasos-ag button.activo { color: var(--tinta); }
.pasos-ag button.hecho { cursor: pointer; }
.pasos-ag button.hecho::before { background: var(--tinta); }
.pasos-ag button.activo::before { background: var(--morado); }
.estado-ag { display: flex; justify-content: space-between; font-size: 13px; color: var(--tinta-3); margin-bottom: 34px; min-height: 20px; }
.guardado { opacity: 0; transition: opacity .3s; }
.guardado.si { opacity: 1; }
.retomar { display: none; gap: 14px; align-items: center; flex-wrap: wrap; padding: 16px 18px; border-radius: 14px; background: #fff; border: 1px solid var(--linea-c2); margin-bottom: 26px; font-size: 14.5px; }
.retomar.si { display: flex; }
.retomar b { display: block; }
.ag-form .btn.linea { color: var(--tinta); border-color: var(--linea-c2); }
.ag-form .btn.linea:hover { border-color: var(--tinta); background: rgba(0,0,0,.04); }
.retomar .btn { min-height: 40px; padding: 0 16px; font-size: 14px; }
.retomar div { flex: 1; min-width: 180px; }
.paso-ag { display: none; }
.paso-ag.activo { display: block; }
@media (prefers-reduced-motion: no-preference) { .paso-ag.activo { animation: entra .45s var(--ease); } }
@keyframes entra { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: none; } }
.paso-ag h2 { font-weight: 750; font-size: clamp(32px, 3.6vw, 46px); line-height: 1.04; letter-spacing: -.04em; }
.paso-ag h2 em, .exito h2 em { font-style: normal; background: var(--metal); -webkit-background-clip: text; background-clip: text; color: transparent; }
.preg { font-weight: 600; font-size: 16px; margin: 28px 0 12px; }
.preg.req > span::after { content: " *"; color: var(--oro-osc); }
.preg small { display: block; font-weight: 400; font-size: 13.5px; color: var(--tinta-3); margin-top: 3px; }
.chips { display: flex; flex-wrap: wrap; gap: 8px; }
.chip { position: relative; cursor: pointer; }
.chip input { position: absolute; opacity: 0; inset: 0; cursor: pointer; }
.chip span { display: inline-flex; align-items: center; min-height: 44px; padding: 0 18px; border-radius: 999px; border: 1px solid var(--linea-c2); background: #fff; font-size: 14.5px; font-weight: 500; transition: all .2s var(--ease); }
.chip:hover span { border-color: var(--tinta); }
.chip input:checked + span { background: var(--tinta); border-color: var(--tinta); color: var(--hueso); }
.chip input:focus-visible + span { outline: 2px solid var(--oro); outline-offset: 2px; }
.tarjetas-op { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
.op { position: relative; cursor: pointer; }
.op input { position: absolute; opacity: 0; inset: 0; cursor: pointer; }
.op > span { display: block; height: 100%; padding: 18px 18px 18px 50px; border-radius: 16px; border: 1px solid var(--linea-c); background: #fff; transition: all .2s var(--ease); position: relative; }
.op > span::before { content: ""; position: absolute; left: 18px; top: 20px; width: 18px; height: 18px; border-radius: 50%; border: 1.5px solid var(--tinta-3); transition: all .2s; }
.op.multi > span::before { border-radius: 5px; }
.op b { display: block; font-size: 15.5px; font-weight: 600; }
.op small { display: block; font-size: 13.5px; color: var(--tinta-3); margin-top: 3px; line-height: 1.4; }
.op:hover > span { border-color: var(--tinta); }
.op input:checked + span { border-color: var(--tinta); box-shadow: inset 0 0 0 1px var(--tinta); background: #FFFDF8; }
.op input:checked + span::before { background: var(--tinta); border-color: var(--tinta); box-shadow: inset 0 0 0 4px #fff; }
.op.multi input:checked + span::before { box-shadow: none; background: var(--tinta) url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='white' stroke-width='3'%3E%3Cpath d='M5 12.5 10 17 19 7'/%3E%3C/svg%3E") center / 12px no-repeat; }
.op input:focus-visible + span { outline: 2px solid var(--oro); outline-offset: 2px; }
@media (max-width: 620px) { .tarjetas-op { grid-template-columns: 1fr; } }
.contador { font-size: 12.5px; color: var(--tinta-3); text-align: right; margin-top: 6px; }
.contador.bien { color: #3E7B3A; }
.revision { background: #fff; border: 1px solid var(--linea-c2); border-radius: 16px; padding: 6px 22px; margin-bottom: 22px; }
.revision h3 { font-size: 13px; font-weight: 650; color: var(--tinta-3); margin: 18px 0 4px; display: flex; justify-content: space-between; }
.revision h3 button { background: none; border: 0; font: inherit; color: var(--oro-osc); cursor: pointer; letter-spacing: .06em; }
.revision dl > div { display: grid; grid-template-columns: 180px 1fr; gap: 14px; padding: 9px 0; border-bottom: 1px solid var(--linea-c); font-size: 14.5px; }
.revision dl > div:last-child { border-bottom: 0; }
.revision dt { color: var(--tinta-3); }
.revision dd { font-weight: 500; white-space: pre-wrap; overflow-wrap: anywhere; }
@media (max-width: 560px) { .revision dl > div { grid-template-columns: 1fr; gap: 2px; } }
.nav-ag { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin-top: 40px; padding-top: 24px; border-top: 1px solid var(--linea-c2); }
.nav-ag .atras { background: none; border: 0; font-weight: 600; font-size: 15px; cursor: pointer; padding: 12px 4px; color: var(--tinta-2); }
.nav-ag .atras:hover { color: var(--tinta); }
.nav-ag .atras.oculto { visibility: hidden; }
.aviso-err { display: none; margin-top: 18px; padding: 14px 16px; border-radius: 12px; background: #F8E3DE; color: #8A2E1F; font-size: 14.5px; }
.aviso-err.si { display: block; }
.exito { display: none; text-align: left; }
.exito.si { display: block; }
.exito .sello { width: 64px; height: 64px; border-radius: 50%; background: var(--tinta); color: var(--oro-claro); display: grid; place-items: center; margin-bottom: 28px; }
.exito .sello svg { width: 30px; height: 30px; }
.exito h2 { font-weight: 750; font-size: clamp(36px, 4.4vw, 56px); line-height: 1.02; letter-spacing: -.045em; }

.folio { display: inline-flex; gap: 12px; align-items: center; margin: 26px 0 8px; padding: 14px 20px; border-radius: 12px; border: 1px dashed var(--oro-osc); font-size: 15px; font-weight: 650; letter-spacing: .04em; background: #fff; font-variant-numeric: tabular-nums; }
.linea-t { margin-top: 34px; display: grid; gap: 0; border-left: 1px solid var(--linea-c2); padding-left: 0; }
.linea-t li { position: relative; padding: 0 0 22px 28px; }
.linea-t li::before { content: ""; position: absolute; left: -6px; top: 6px; width: 11px; height: 11px; border-radius: 50%; background: var(--hueso-3); border: 2px solid var(--hueso); }
.linea-t li.ya::before { background: var(--tinta); }
.linea-t b { display: block; font-size: 16px; }
.linea-t span { font-size: 14.5px; color: var(--tinta-2); }
@media (max-width: 560px) { .pasos-ag button { font-size: 0; } .pasos-ag button::before { margin-bottom: 0; } .nav-ag .btn { flex: 1; } }
.mas-ag { margin-top: 26px; border-top: 1px solid var(--line); }
.mas-ag summary { cursor: pointer; list-style: none; padding: 16px 0; font-weight: 650; font-size: 15px; color: var(--morado); }
.mas-ag summary::-webkit-details-marker { display: none; }
.mas-ag summary::after { content: " +"; }
.mas-ag[open] summary::after { content: " −"; }
.paso-ag h2, .exito h2 { font-size: clamp(27px, 3vw, 38px); }
/* Landing */
.dg-hero { padding: 132px 0 clamp(64px, 8vw, 110px); }
.dg-hero-in { display: grid; grid-template-columns: minmax(0, 1.05fr) minmax(0, .95fr); gap: clamp(32px, 5vw, 76px); align-items: center; }
.dg-hero .migas { margin-bottom: 26px; }
.dg-hero .lead { margin: 24px 0 30px; }
.dg-datos { display: flex; flex-wrap: wrap; gap: 8px 26px; margin-top: 26px; font-size: 15px; font-weight: 600; }
.dg-datos li { display: flex; align-items: center; gap: 8px; }
.dg-datos svg { width: 17px; height: 17px; color: var(--morado); }
.dg-foto { position: relative; padding-bottom: 92px; }
.dg-foto > img { width: 100%; height: clamp(300px, 34vw, 440px); object-fit: cover; object-position: 62% 50%; border-radius: 28px; }
.dg-sesion { position: absolute; left: clamp(16px, 3vw, 40px); right: clamp(16px, 3vw, 40px); bottom: 0; padding: 22px 24px; border-radius: 22px; background: var(--card); box-shadow: var(--sombra-2); }
.dg-sesion > b { font-size: 16px; font-weight: 700; letter-spacing: -.015em; }
.dg-sesion li { display: grid; grid-template-columns: 22px 1fr; gap: 12px; margin-top: 12px; font-size: 15px; line-height: 1.45; color: var(--fg-2); }
.dg-sesion svg { width: 20px; height: 20px; margin-top: 1px; color: var(--morado); }
.dg-sit { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 14px; }
.dg-sit button { display: flex; flex-direction: column; align-items: flex-start; gap: 10px; text-align: left; padding: 26px; border-radius: var(--r); background: var(--card); border: 1px solid var(--line); cursor: pointer; transition: border-color .2s, transform .25s var(--ease), box-shadow .25s; }
.dg-sit button:hover { border-color: var(--morado); transform: translateY(-2px); box-shadow: var(--sombra); }
.dg-sit b { font-size: 19px; line-height: 1.25; letter-spacing: -.022em; font-weight: 700; }
.dg-sit span { font-size: 15.5px; color: var(--fg-2); }
.dg-sit small { margin-top: auto; padding-top: 8px; display: inline-flex; align-items: center; gap: 6px; font-size: 14.5px; font-weight: 650; color: var(--morado); }
.dg-sit small svg { width: 15px; height: 15px; }
.dg-lleva { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: clamp(26px, 4vw, 56px); }
.dg-lleva div { border-top: 1px solid var(--fg); padding-top: 20px; }
.dg-lleva h3, .dg-sigue h3 { font-size: 21px; font-weight: 700; letter-spacing: -.024em; }
.dg-lleva p, .dg-sigue p { margin-top: 8px; font-size: 16px; color: var(--fg-2); }
.dg-casos { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 14px; }
.dg-casos img { width: 100%; aspect-ratio: 4 / 3; object-fit: cover; object-position: left top; border-radius: 22px; background: var(--bg-3); }
.dg-casos img.entero { object-fit: contain; object-position: center; padding: 18px; }
.dg-casos b { display: block; margin-top: 16px; font-size: 25px; font-weight: 750; letter-spacing: -.034em; }
.dg-casos p { margin-top: 4px; font-size: 15.5px; color: var(--fg-2); }
.dg-mas { margin-top: 34px; }
.dg-pide { display: grid; grid-template-columns: minmax(0, .72fr) minmax(0, 1.28fr); gap: clamp(30px, 5vw, 72px); align-items: start; }
.dg-pide .cab { margin: 0; position: sticky; top: 110px; }
.dg-pide .cab .h2 { font-size: clamp(32px, 3.6vw, 48px); }
.dg-wa { margin-top: 24px; font-size: 15.5px; color: var(--fg-2); }
.dg-wa a { color: var(--morado); font-weight: 650; }
.dg-sigue { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: clamp(20px, 3vw, 40px); }
.dg-sigue li { border-top: 1px solid var(--fg); padding-top: 20px; }
.dg-sigue small { display: block; margin-bottom: 8px; font-size: 14px; font-weight: 650; color: var(--morado); }
.dg-quien { display: flex; align-items: center; gap: 18px; margin-top: 54px; padding: 22px 26px; border-radius: var(--r); background: var(--card); border: 1px solid var(--line); }
.dg-quien img { width: 64px; height: 64px; border-radius: 50%; object-fit: cover; flex: none; }
.dg-quien p { color: var(--fg-2); font-size: 16px; }
.dg-quien a { color: var(--morado); font-weight: 650; }
.dg-barra { display: none; }
@media (max-width: 960px) {
  .dg-hero { padding-top: 112px; }
  .dg-hero-in, .dg-pide { grid-template-columns: minmax(0, 1fr); }
  .dg-sit { grid-template-columns: 1fr 1fr; }
  .dg-sigue { grid-template-columns: 1fr 1fr; }
  .dg-pide .cab { position: static; }
}
@media (max-width: 680px) {
  .dg-sit, .dg-lleva, .dg-casos, .dg-sigue { grid-template-columns: minmax(0, 1fr); }
  .dg-casos { gap: 34px; }
  .dg-sit { gap: 10px; }
  .dg-sit button { padding: 18px 20px; gap: 6px; }
  .dg-sit b { font-size: 17.5px; }
  .dg-sit span { display: none; }
  .dg-sit small { padding-top: 0; }
  .dg-casos img { aspect-ratio: 16 / 10; }
  .dg-hero .btn { width: 100%; }
  .dg-pide .marco, .marco.dg-pide { padding: 0 12px; }
  .dg-pide .cab { padding: 0 8px; }
  .ag-form { padding: 24px 18px; border-radius: 26px; }
  .dg-barra { display: block; position: fixed; inset: auto 0 0; z-index: 80; padding: 10px 16px calc(10px + env(safe-area-inset-bottom)); background: rgba(251, 250, 248, .94); border-top: 1px solid var(--line); -webkit-backdrop-filter: blur(14px); backdrop-filter: blur(14px); transform: translateY(110%); visibility: hidden; transition: transform .3s var(--ease), visibility .3s; }
  .dg-barra.si { transform: none; visibility: visible; }
  .dg-barra .btn { width: 100%; }
}
</style>
'''

JS = r'''<script>
(function () {
  var API = /^(localhost|127\.0\.0\.1)$/.test(location.hostname) ? 'http://localhost:8787' : 'https://os.vorka.mx';
  var CLAVE = 'vorka_agenda_v2', VIEJA = 'vorka_agenda_v1', TOTAL = 4;
  var f = document.getElementById('ag'), pasos = f.querySelectorAll('.paso-ag'), marcas = document.querySelectorAll('.pasos-ag button');
  var atras = document.getElementById('atras'), sig = document.getElementById('sig'), enviar = document.getElementById('enviar');
  var err = document.getElementById('err'), guard = document.getElementById('guardado'), num = document.getElementById('num-paso');
  var actual = 1;

  function datos() {
    var d = {};
    new FormData(f).forEach(function (v, k) { if (k === 'areas') (d.areas = d.areas || []).push(v); else d[k] = typeof v === 'string' ? v.trim() : v; });
    d.areas = d.areas || [];
    return d;
  }
  function irForm() { document.querySelector('.ag-form').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' }); }
  function mostrar(n, sinScroll) {
    actual = Math.max(1, Math.min(TOTAL, n));
    pasos.forEach(function (p) { p.classList.toggle('activo', +p.dataset.paso === actual); });
    marcas.forEach(function (b, i) { b.classList.toggle('activo', i + 1 === actual); b.classList.toggle('hecho', i + 1 < actual); b.setAttribute('aria-current', i + 1 === actual ? 'step' : 'false'); });
    num.textContent = 'Paso ' + actual + ' de ' + TOTAL;
    atras.classList.toggle('oculto', actual === 1);
    sig.hidden = actual === TOTAL; enviar.hidden = actual !== TOTAL;
    err.classList.remove('si');
    if (!sinScroll) { irForm(); guardar(); }
  }
  function falla(msg, el) {
    err.textContent = msg; err.classList.add('si');
    if (el) { var c = el.closest('.campo'); if (c) c.classList.add('error'); el.focus({ preventScroll: true }); (c || el).scrollIntoView({ behavior: 'smooth', block: 'center' }); }
    return false;
  }
  function valida(n) {
    var d = datos(), q = function (s) { return f.querySelector('[name="' + s + '"]'); };
    f.querySelectorAll('.campo.error').forEach(function (c) { c.classList.remove('error'); });
    if (n === 1) {
      if (!d.areas.length) return falla('Elige al menos una opción. Si no sabes cuál, marca «Aún no lo sé».');
      if ((d.reto || '').length < 40) return falla('Cuéntanos un poco más de lo que necesitas resolver (mínimo 40 caracteres).', q('reto'));
    }
    if (n === 2) {
      if (d.organizacion.length < 2) return falla('Escribe el nombre de tu negocio, organización o proyecto.', q('organizacion'));
      if (!d.tipo_org) return falla('Elige qué tipo de organización es.');
      if (!d.tamano) return falla('Elige cuántas personas trabajan ahí.');
    }
    if (n === 3) {
      if (!d.urgencia) return falla('Cuéntanos qué tan pronto necesitas avanzar.');
      if (!d.decisor) return falla('Cuéntanos quién toma la decisión.');
      if (!d.presupuesto) return falla('Elige un rango de inversión. Si no lo tienes, marca «Aún no lo tengo definido».');
    }
    if (n === 4) {
      if (d.nombre.length < 3) return falla('Escribe tu nombre completo.', q('nombre'));
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(d.correo)) return falla('Revisa tu correo, ahí te confirmamos.', q('correo'));
      if (d.whatsapp.replace(/\D/g, '').length < 10) return falla('Escribe tu WhatsApp a 10 dígitos.', q('whatsapp'));
      if (!d.acepta) return falla('Necesitamos que aceptes el aviso de privacidad.', q('acepta'));
    }
    return true;
  }
  sig.addEventListener('click', function () { if (valida(actual)) mostrar(actual + 1); });
  atras.addEventListener('click', function () { mostrar(actual - 1); });
  marcas.forEach(function (b, i) { b.addEventListener('click', function () { if (i + 1 < actual) mostrar(i + 1); }); });
  f.addEventListener('keydown', function (e) { if (e.key === 'Enter' && e.target.tagName === 'INPUT' && e.target.type !== 'checkbox' && e.target.type !== 'radio' && actual < TOTAL) { e.preventDefault(); sig.click(); } });

  // Contador del reto
  var reto = f.querySelector('[name=reto]'), cont = document.getElementById('cont-reto');
  function contar() { var n = reto.value.trim().length; cont.textContent = n < 40 ? 'Faltan ' + (40 - n) + ' caracteres' : n < 220 ? n + ' caracteres. Entre más contexto, mejor preparamos tu sesión' : n + ' caracteres, muy bien'; cont.classList.toggle('bien', n >= 40); }
  reto.addEventListener('input', contar);

  // Guardado automático en este navegador
  var t;
  var enviado = false;
  function guardar() { if (enviado) return; try { var d = datos(); d._paso = actual; d._t = Date.now(); localStorage.setItem(CLAVE, JSON.stringify(d)); guard.classList.add('si'); clearTimeout(guard._t); guard._t = setTimeout(function () { guard.classList.remove('si'); }, 1400); } catch (e) {} }
  f.addEventListener('input', function () { err.classList.remove('si'); clearTimeout(t); t = setTimeout(guardar, 400); });
  f.addEventListener('change', function (e) { if (e.target.tagName === 'SELECT') e.target.classList.toggle('lleno', !!e.target.value); clearTimeout(t); t = setTimeout(guardar, 200); });
  function aplicar(d) {
    Object.keys(d).forEach(function (k) {
      if (k.charAt(0) === '_') return;
      var v = d[k];
      f.querySelectorAll('[name="' + k + '"]').forEach(function (el) {
        if (el.type === 'radio' || el.type === 'checkbox') el.checked = Array.isArray(v) ? v.indexOf(el.value) >= 0 : el.value === v;
        else { el.value = v; if (el.tagName === 'SELECT') el.classList.toggle('lleno', !!v); }
      });
    });
    contar();
  }
  function borrar() { try { localStorage.removeItem(CLAVE); localStorage.removeItem(VIEJA); } catch (e) {} }
  var previo = null; try {
    previo = JSON.parse(localStorage.getItem(CLAVE) || 'null');
    if (!previo && (previo = JSON.parse(localStorage.getItem(VIEJA) || 'null'))) previo._paso = 1;   // borrador del formulario anterior: los pasos iban en otro orden
  } catch (e) {}
  if (previo && (previo.reto || previo.organizacion || previo.nombre)) {
    document.querySelectorAll('[data-pedir]').forEach(function (b) { b.firstChild.textContent = 'Continuar mi solicitud '; });
    var r = document.getElementById('retomar'), min = Math.round((Date.now() - (previo._t || 0)) / 60000);
    document.getElementById('retomar-t').textContent = min < 1 ? 'Guardada hace un momento' : min < 60 ? 'Guardada hace ' + min + ' min' : min < 1440 ? 'Guardada hace ' + Math.round(min / 60) + ' h' : 'Guardada hace ' + Math.round(min / 1440) + ' días';
    r.classList.add('si');
    document.getElementById('retomar-si').onclick = function () { aplicar(previo); r.classList.remove('si'); mostrar(previo._paso || 1); };
    document.getElementById('retomar-no').onclick = function () { borrar(); r.classList.remove('si'); };
  }

  // Lo que venga en la liga (?area=estrategia&momento=A)
  var qs = new URLSearchParams(location.search), MAPA = { estrategia: 'Estrategia y Dirección', liderazgo: 'Liderazgo y Talento', influencia: 'Comunicación e Influencia',
    apps: 'Estrategia y Dirección', 'pagina-web': 'Estrategia y Dirección' };   // apps y páginas entran por Estrategia, igual que en os (INTERESES)
  var MOM = { A: 'Una decisión que no admite segundo intento', B: 'Un cambio que no está aterrizando', C: 'Influir en un ecosistema' };
  if (MAPA[qs.get('area')]) { var a = f.querySelector('[name=areas][value="' + MAPA[qs.get('area')] + '"]'); if (a) a.checked = true; }
  if (MOM[qs.get('momento')]) { var m = f.querySelector('[name=momento][value="' + MOM[qs.get('momento')] + '"]'); if (m) m.checked = true; }
  var origen = qs.get('area') || (qs.get('momento') ? 'momento ' + qs.get('momento') : (document.referrer.indexOf(location.host) > -1 ? new URL(document.referrer).pathname : 'directo'));
  // Desde la página de un integrante del equipo (vorka.mx/equipo/<código>): queda quién lo recomendó
  var refV = String(qs.get('ref') || '').toUpperCase();
  if (/^[A-Z0-9_-]{1,30}$/.test(refV)) origen = 'recomendó ' + refV;

  // Situaciones: marcan el área y llevan al formulario con una pista de qué contar
  document.querySelectorAll('[data-area]').forEach(function (b) {
    b.addEventListener('click', function () {
      var a = f.querySelector('[name=areas][value="' + b.dataset.area + '"]'); if (a) a.checked = true;
      document.getElementById('pista-reto').textContent = b.dataset.pista;
      mostrar(1); setTimeout(function () { reto.focus({ preventScroll: true }); }, 700);
    });
  });
  // Barra del celular: visible entre la portada y el formulario, y después de él
  var barra = document.querySelector('.dg-barra'), caja = document.getElementById('solicitud'), hero = document.querySelector('.dg-hero');
  if (barra && 'IntersectionObserver' in window) {
    var ve = new Map(), ob = new IntersectionObserver(function (l) { l.forEach(function (x) { ve.set(x.target, x.isIntersecting); }); barra.classList.toggle('si', !ve.get(caja) && !ve.get(hero) && !enviado); });
    ob.observe(caja); ob.observe(hero);
  }

  // Envío a os.vorka.mx
  f.addEventListener('submit', function (e) {
    e.preventDefault();
    if (actual !== TOTAL) return;
    for (var n = 1; n <= TOTAL; n++) if (!valida(n)) { if (n !== actual) { var m = err.textContent; mostrar(n); falla(m); } return; }
    var d = datos(); d.acepta = true; d.origen = origen;
    enviar.disabled = true; enviar.firstChild.textContent = 'Enviando… ';
    fetch(API + '/api/publico/vorka/diagnostico', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(d) })
      .then(function (r) { return r.json().then(function (j) { if (!r.ok) throw new Error(j.error || 'No se pudo enviar.'); return j; }); })
      .then(function (j) {
        enviado = true; clearTimeout(t);
        borrar();
        document.getElementById('folio').textContent = j.folio;
        document.getElementById('exito-correo').textContent = d.correo;
        document.getElementById('exito-nombre').textContent = d.nombre.split(/\s+/)[0];
        f.hidden = true; document.querySelector('.cabeza-ag').hidden = true; if (barra) barra.classList.remove('si');
        if (window.vorkaEvento) window.vorkaEvento('Lead', { content_name: 'Diagnóstico completo' });
        document.getElementById('exito').classList.add('si');
        irForm(); document.getElementById('exito').focus({ preventScroll: true });
      })
      .catch(function (x) {
        falla(x instanceof TypeError ? 'No pudimos conectar. Tus respuestas siguen aquí, revisa tu internet e intenta de nuevo.' : x.message);
        enviar.disabled = false; enviar.firstChild.textContent = 'Pedir mi diagnóstico ';
      });
  });

  contar(); mostrar(1, true);
})();
</script>
'''

# (situación, qué revisamos, área que se marca, pista para el campo del reto)
SITUACIONES = [
    ('Vendo, pero no logro crecer', 'Revisamos de dónde vienen tus clientes y qué conviene mover primero.', 'Estrategia y Dirección', 'Cuéntanos qué vendes, a quién y desde cuándo sientes que te estancaste.'),
    ('Publico en redes y no me llegan clientes', 'Vemos qué comunica hoy tu marca y qué le falta para que te escriban.', 'Comunicación e Influencia', 'Cuéntanos en qué redes estás, qué publicas y cuántos clientes te llegan por ahí.'),
    ('Todo depende de mí', 'Ubicamos qué puedes soltar y qué necesita tu equipo para resolverlo.', 'Liderazgo y Talento', 'Cuéntanos cuántas personas son y qué se detiene cuando tú no estás.'),
    ('Llevo el control en libreta o en Excel', 'Vemos si te sirve una herramienta ya hecha o una app a la medida.', 'Estrategia y Dirección', 'Cuéntanos qué llevas a mano hoy y cuánto tiempo te quita.'),
    ('Tengo una decisión importante enfrente', 'Ponemos en orden las opciones, los riesgos y lo que falta por saber.', 'Estrategia y Dirección', 'Cuéntanos qué tienes que decidir, para cuándo y quién más participa.'),
    ('No sé por dónde empezar', 'Nos cuentas cómo está todo y te decimos qué atenderíamos primero.', 'Aún no lo sé', 'Cuéntanos a qué te dedicas y qué es lo que más te preocupa hoy.'),
]
LLEVAS = [('Lo que vemos en tu caso', 'Te decimos qué está funcionando, qué te está frenando y qué información falta.'),
          ('Por dónde empezar', 'Lo que atenderíamos primero y en qué orden, para que avances aunque no trabajes con nosotros.'),
          ('Cómo lo haríamos', 'Si podemos ayudarte, te explicamos el enfoque, el equipo y los tiempos.')]
CASOS_DG = [('/img/portafolio/inmobiliaria.webp', '', '484 visitas', 'a las fichas del portal propio de una inmobiliaria de Monterrey en sus primeros 18 días.'),
            ('/img/portafolio/brillo.webp', 'entero', '133 clientas', 'de una estética ya regresaron dos veces o más con su tarjeta de lealtad.'),
            ('/img/portafolio/alimentos.webp', '', 'Un año', 'llevando el contenido de una empresa de alimentos que vende por pedido.')]
SIGUE = [('Hoy', 'Recibes tu folio', 'Te llega a tu correo la confirmación de tu solicitud.'),
         ('Máximo 2 días hábiles', 'Leemos tu caso', 'Lo revisa una persona del equipo y te responde, también si vemos que otra opción te conviene más.'),
         ('El día que acordemos', 'Platicamos 20 minutos', 'Te llega la invitación a tu calendario, por videollamada o en persona.'),
         ('Después', 'Tú decides', 'Si tiene sentido trabajar juntos, te mandamos una propuesta con alcance, tiempos e inversión.')]
PREGUNTAS_DG = [
    ('¿De verdad es gratis?', 'Sí. La sesión de 20 minutos no tiene costo y no te compromete a contratar nada.'),
    ('¿Mi negocio es muy chico para pedirlo?', 'No. Lo piden desde proyectos que van empezando hasta empresas, gobiernos y organizaciones. Si te sirve más una herramienta sencilla que un proyecto completo, te lo decimos.'),
    ('¿Qué necesito tener listo?', 'Nada especial. Con contarnos bien tu reto en la solicitud llegamos preparados. Si tienes ventas, redes o números a la mano, ayudan.'),
    ('¿Puede ser en persona?', 'Sí, en Monterrey, CDMX, Guadalajara, Querétaro y Celaya, según disponibilidad. Por videollamada atendemos en todo México.'),
    ('¿Por qué preguntan mi presupuesto?', 'Para recomendarte algo que puedas pagar. Es un rango aproximado y puedes responder que aún no lo tienes definido.'),
    ('¿Quién ve lo que escribo?', 'Solo el equipo de Vorka que revisa tu solicitud. Usamos tus datos para responderte, como lo explica nuestro aviso de privacidad.'),
    ('¿Cuánto cuesta trabajar con Vorka después?', 'Depende del alcance. Primero platicamos y después te mandamos una propuesta con la inversión clara, para que la revises con calma.'),
]
WA_DG = 'Hola Vorka, quiero pedir mi diagnóstico gratis de 20 minutos.'

def mas(titulo, contenido):
    return f'<details class="mas-ag"><summary>{titulo}</summary>{contenido}</details>'

def pagina_agenda():
    tipos = ''.join(f'<label class="op"><input type="radio" name="tipo_org" value="{e(t)}"><span><b>{e(t)}</b><small>{e(d)}</small></span></label>' for t, d in TIPOS)
    areas = ''.join(f'<label class="op multi"><input type="checkbox" name="areas" value="{e(t)}"><span><b>{e(t)}</b><small>{e(d)}</small></span></label>' for t, _, d in AREAS)
    momentos = ''.join(f'<label class="op"><input type="radio" name="momento" value="{e(t)}"><span><b>{e(t)}</b></span></label>' for t, _ in MOMENTOS)
    pasos_n = ['Tu reto', 'Tu negocio', 'La sesión', 'Tus datos']
    marcas = ''.join(f'<button type="button" aria-label="Paso {i + 1}, {t}">{t}</button>' for i, t in enumerate(pasos_n))
    situaciones = ''.join(f'<button type="button" class="rv" style="--d:{(i % 3) * .05}s" data-area="{e(a)}" data-pista="{e(p)}"><b>{e(t)}</b><span>{e(d)}</span><small>Me pasa esto {FLECHA}</small></button>' for i, (t, d, a, p) in enumerate(SITUACIONES))
    llevas = ''.join(f'<div class="rv" style="--d:{i * .06}s"><h3>{e(t)}</h3><p>{e(d)}</p></div>' for i, (t, d) in enumerate(LLEVAS))
    casos = ''.join(f'<div class="rv" style="--d:{i * .06}s"><img class="{c}" src="{img_}" alt="" loading="lazy" decoding="async"><b>{e(t)}</b><p>{e(d)}</p></div>' for i, (img_, c, t, d) in enumerate(CASOS_DG))
    sigue = ''.join(f'<li class="rv" style="--d:{i * .06}s"><small>{e(k)}</small><h3>{e(t)}</h3><p>{e(d)}</p></li>' for i, (k, t, d) in enumerate(SIGUE))
    faq = ''.join(f'<details class="rv"><summary>{e(q)}<i aria-hidden="true"></i></summary><p>{e(a)}</p></details>' for q, a in PREGUNTAS_DG)
    cuerpo = f'''{nav(cta=('#solicitud', 'Pedir mi diagnóstico'))}
<main id="contenido" class="agenda pf-mix">
<section class="dg-hero">
  <div class="marco dg-hero-in">
    <div>
      <div class="migas"><a href="/">Inicio</a><span>/</span><span>Diagnóstico gratis</span></div>
      <h1 class="h1">En 20 minutos te decimos <span class="metal">por dónde empezar.</span></h1>
      <p class="lead">Cuéntanos qué está frenando a tu negocio u organización. Lo revisamos contigo en un diagnóstico gratis y te decimos qué haríamos primero.</p>
      <div class="botones"><a class="btn tinta" href="#solicitud" data-pedir>Pedir mi diagnóstico {FLECHA}</a><a class="btn blanco" href="{wa(WA_DG)}" target="_blank" rel="noopener">Escribir por WhatsApp</a></div>
      <ul class="dg-datos"><li>{ICONOS['check']}Gratis y sin compromiso</li><li>{ICONOS['check']}En línea o en persona</li><li>{ICONOS['check']}Respuesta en 2 días hábiles</li></ul>
    </div>
    <div class="dg-foto">
      {img('sala-consejo', '(max-width: 960px) 100vw, 560px', alt='', carga='eager', prioridad=True)}
      <div class="dg-sesion"><b>Así se va tu sesión</b><ul>
        <li>{ICONOS['voz']}<span>Nos cuentas tu situación y te hacemos preguntas.</span></li>
        <li>{ICONOS['lupa']}<span>Te decimos qué vemos y qué atenderíamos primero.</span></li>
        <li>{ICONOS['ruta']}<span>Acordamos si hay un siguiente paso.</span></li></ul></div>
    </div>
  </div>
</section>

<section class="sec pegada" aria-labelledby="t-sit">
  <div class="marco">
    <div class="cab rv"><h2 class="h2" id="t-sit">¿Te pasa <span class="metal">algo de esto?</span></h2><p class="lead">Elige la que más se parezca y empieza tu solicitud desde ahí.</p></div>
    <div class="dg-sit">{situaciones}</div>
  </div>
</section>

<section class="sec pegada" aria-labelledby="t-lleva">
  <div class="marco">
    <div class="cab rv"><h2 class="h2" id="t-lleva">Con qué <span class="metal">te quedas</span></h2></div>
    <div class="dg-lleva">{llevas}</div>
  </div>
</section>

<section class="sec suave" aria-labelledby="t-sol">
  <div class="marco dg-pide">
    <div class="cab"><h2 class="h2" id="t-sol">Pide tu <span class="metal">diagnóstico</span></h2>
      <p class="lead">Son cuatro pasos. Tus respuestas nos sirven para llegar a la sesión con tu caso ya leído, y se guardan en este navegador por si sigues después.</p>
      <p class="dg-wa">¿Prefieres contarnos por mensaje? <a href="{wa(WA_DG)}" target="_blank" rel="noopener">Escríbenos por WhatsApp</a></p></div>
    <div class="ag-form" id="solicitud">
      <div class="cabeza-ag">
        <div class="pasos-ag">{marcas}</div>
        <div class="estado-ag"><span id="num-paso">Paso 1 de 4</span><span class="guardado" id="guardado">Guardado</span></div>
        <div class="retomar" id="retomar"><div><b>Tienes una solicitud a medias</b><span id="retomar-t"></span></div><button class="btn tinta" type="button" id="retomar-si">Continuar</button><button class="btn blanco" type="button" id="retomar-no">Empezar de nuevo</button></div>
      </div>
      <form id="ag" novalidate>
        <div class="trampa" aria-hidden="true"><label>No llenar <input name="empresa_web" tabindex="-1" autocomplete="off"></label></div>

        <div class="paso-ag activo" data-paso="1">
          <h2>¿Qué necesitas resolver?</h2>
          {pregunta('¿En qué te podemos ayudar?', 'Elige una o varias.')}
          <div class="tarjetas-op">{areas}</div>
          {pregunta('Cuéntanos tu reto')}
          {campo('reto', 'Qué pasa hoy y qué te gustaría lograr', 'textarea', extra=' maxlength="4000" aria-describedby="pista-reto cont-reto" aria-required="true"')}
          <p class="contador" id="cont-reto"></p>
          <p class="ayuda-reto" id="pista-reto" style="font-size:14.5px;color:var(--fg-2)">Por ejemplo, a qué te dedicas, qué se detuvo y desde cuándo.</p>
          {mas('Agregar más contexto (opcional)', pregunta('¿Cuál se parece más a tu momento?', '', req=False) + f'<div class="tarjetas-op">{momentos}</div><div style="margin-top:18px">' + campo('intentado', '¿Qué has intentado hasta ahora?', 'textarea', extra=' maxlength="2000" style="min-height:100px"') + '</div>')}
        </div>

        <div class="paso-ag" data-paso="2">
          <h2>Tu negocio u organización</h2>
          <div class="campos" style="margin-top:22px">
            {campo('organizacion', 'Nombre del negocio, organización o proyecto', req=True, ancho=True, auto='organization')}
          </div>
          {pregunta('¿Qué tipo de organización es?')}
          <div class="tarjetas-op">{tipos}</div>
          {pregunta('¿Cuántas personas trabajan ahí?')}
          {chips('tamano', TAMANOS)}
          <div class="campos" style="margin-top:28px">
            {campo('sitio', 'Página o redes (opcional)', ancho=True, ayuda='Para verlas antes de la sesión, por ejemplo @tunegocio.')}
            {selecto('facturacion', 'Ventas al año, aproximado (opcional)', FACTURACION, ancho=True)}
          </div>
          {mas('Agregar sector y antigüedad (opcional)', '<div class="campos">' + selecto('sector', 'Sector', SECTORES) + selecto('antiguedad', 'Antigüedad', ANTIGUEDAD) + '</div>')}
        </div>

        <div class="paso-ag" data-paso="3">
          <h2>Para preparar tu sesión</h2>
          {pregunta('¿Qué tan pronto necesitas avanzar?')}
          {chips('urgencia', URGENCIAS)}
          {pregunta('¿Quién toma la decisión de contratar?')}
          {chips('decisor', DECISORES)}
          {pregunta('Si decidieras avanzar, ¿qué inversión tienes contemplada?', 'El diagnóstico es gratis. Esto nos ayuda a recomendarte algo a tu alcance.')}
          {chips('presupuesto', PRESUPUESTOS)}
          {pregunta('¿Cómo prefieres la sesión?', 'Opcional', req=False)}
          {chips('modalidad', MODALIDADES)}
          {pregunta('¿En qué horario?', 'Opcional', req=False)}
          {chips('horario', HORARIOS)}
        </div>

        <div class="paso-ag" data-paso="4">
          <h2>¿A quién le respondemos?</h2>
          <div class="campos" style="margin-top:22px">
            {campo('nombre', 'Nombre completo', req=True, ancho=True, auto='name')}
            {campo('correo', 'Correo', 'email', req=True, auto='email')}
            {campo('whatsapp', 'WhatsApp a 10 dígitos', 'tel', req=True, auto='tel', extra=' inputmode="tel"')}
            {campo('cargo', 'Tu puesto (opcional)', auto='organization-title')}
            {selecto('estado', 'Estado (opcional)', ESTADOS)}
          </div>
          {mas('Agregar ciudad, LinkedIn y cómo nos conociste (opcional)', '<div class="campos">' + campo('ciudad', 'Ciudad o municipio', auto='address-level2') + campo('linkedin', 'LinkedIn', 'url') + selecto('como_supo', '¿Cómo nos conociste?', COMO, ancho=True) + '</div>')}
          <label class="casilla" style="margin-top:22px"><input type="checkbox" name="acepta" value="1"> <span>Acepto el <a href="/privacidad/" target="_blank" rel="noopener">aviso de privacidad</a> y que Vorka México me contacte sobre esta solicitud.</span></label>
        </div>

        <div class="aviso-err" id="err" role="alert"></div>
        <div class="nav-ag">
          <button type="button" class="atras" id="atras">Anterior</button>
          <button type="button" class="btn tinta" id="sig">Continuar {FLECHA}</button>
          <button type="submit" class="btn tinta" id="enviar" hidden>Pedir mi diagnóstico {FLECHA}</button>
        </div>
      </form>

      <div class="exito" id="exito" role="status" aria-live="polite" tabindex="-1" style="outline:none">
        <h2>Gracias, <span id="exito-nombre"></span>. Ya tenemos tu solicitud.</h2>
        <div class="folio">Folio <b id="folio"></b></div>
        <p style="color:var(--tinta-2)">Te mandamos la confirmación a <b id="exito-correo"></b>. Si no la ves, revisa tu carpeta de spam.</p>
        <ol class="linea-t">
          <li class="ya"><b>Solicitud recibida</b><span>Ya está con nuestro equipo.</span></li>
          <li><b>Revisión de tu caso</b><span>Te respondemos en máximo 2 días hábiles.</span></li>
          <li><b>Diagnóstico de 20 minutos</b><span>Si vemos que podemos ayudarte, te llega la invitación a tu calendario.</span></li>
        </ol>
        <div class="botones" style="margin-top:12px"><a class="btn tinta" href="/portafolio/">Ver nuestro trabajo {FLECHA}</a><a class="btn blanco" href="/learn/">Guías gratis para tu negocio</a></div>
      </div>
    </div>
  </div>
</section>

<section class="sec" aria-labelledby="t-casos">
  <div class="marco">
    <div class="cab rv"><h2 class="h2" id="t-casos">Lo que <span class="metal">logramos</span> con otros negocios</h2><p class="lead">Son clientes reales. No ponemos sus nombres para cuidar su privacidad.</p></div>
    <div class="dg-casos">{casos}</div>
    <div class="dg-mas"><a class="btn blanco" href="/portafolio/">Ver más casos {FLECHA}</a></div>
  </div>
</section>

<section class="sec pegada" aria-labelledby="t-sigue">
  <div class="marco">
    <div class="cab rv"><h2 class="h2" id="t-sigue">Qué pasa <span class="metal">cuando lo pides</span></h2></div>
    <ol class="dg-sigue">{sigue}</ol>
    <div class="dg-quien rv"><img src="/img/equipo/brandon-oleynick-360.webp" alt="Brandon Oleynick" width="64" height="64" loading="lazy" decoding="async">
      <p>Detrás de Vorka está Brandon Oleynick, fundador y CEO, con un equipo que trabaja en estrategia, comunicación, liderazgo y apps. <a href="/nosotros/">Conoce a Vorka</a></p></div>
  </div>
</section>

<section class="sec pegada" aria-labelledby="t-faq">
  <div class="marco">
    <div class="cab centro rv"><h2 class="h2" id="t-faq">Preguntas <span class="metal">frecuentes</span></h2></div>
    <div class="faq">{faq}</div>
    <div class="botones" style="justify-content:center;margin-top:40px"><a class="btn tinta" href="#solicitud" data-pedir>Pedir mi diagnóstico {FLECHA}</a></div>
  </div>
</section>
</main>
<div class="dg-barra"><a class="btn tinta" href="#solicitud" data-pedir>Pedir mi diagnóstico {FLECHA}</a></div>
{pie('empresas')}{JS}'''
    desc = 'Diagnóstico gratis de 20 minutos para tu negocio u organización. Nos cuentas tu reto y te decimos qué vemos y por dónde empezar. En línea o en persona.'
    ld = [{"@context": "https://schema.org", "@type": "Service", "name": "Diagnóstico gratis para negocios y organizaciones", "serviceType": "Diagnóstico empresarial",
           "description": desc, "url": SITIO + "/agenda/", "areaServed": {"@type": "Country", "name": "México"},
           "provider": {"@type": "ProfessionalService", "@id": SITIO + "/#organizacion", "name": "Vorka México", "url": SITIO + "/"},
           "offers": {"@type": "Offer", "price": "0", "priceCurrency": "MXN"}},
          {"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [{"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in PREGUNTAS_DG]},
          {"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [{"@type": "ListItem", "position": 1, "name": "Inicio", "item": SITIO + "/"}, {"@type": "ListItem", "position": 2, "name": "Diagnóstico gratis", "item": SITIO + "/agenda/"}]}]
    extra = CSS + ''.join(f'<script type="application/ld+json">{json.dumps(x, ensure_ascii=False)}</script>\n' for x in ld)
    return cabeza('Diagnóstico gratis para tu negocio en 20 minutos · Vorka México', desc, '/agenda/', og='sala-consejo', extra=extra) + cuerpo + '\n</body>\n</html>\n'
