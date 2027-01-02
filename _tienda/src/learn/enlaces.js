// Vorka Learn · enlaces entre guías: la caja «También te sirve» que va dentro de cada artículo, después de los primeros
// apartados. «Sigue leyendo» (al final) se queda en la misma sección; esta caja cruza secciones, para que quien llega por
// un trámite encuentre la siguiente guía que de verdad necesita y para que ninguna guía quede sin enlaces.
//   ENLACES[slug] = slugs en orden de utilidad (4 o 5). Se muestran hasta 3, sin repetir lo que la guía ya enlaza en su
//   texto ni lo que sale en «Sigue leyendo».
// Al agregar una guía: ponle aquí su lista y agrégala a la de dos o tres guías afines (lo revisa test/learn-enlaces.test.js).
import { esc } from '../paginas.js';
import { FLECHA } from '../marco.generado.js';
import { articulos } from './datos.js';

export const ENLACES = {
  // ---------- exámenes de admisión ----------
  'que-es-la-paa': ['excoba-guia-y-temario', 'como-elegir-carrera', 'becas-para-prepa-y-universidad', 'como-estudiar-para-un-examen', 'como-estudiar-para-el-exani-ii'],
  'temario-paa': ['como-estudiar-para-un-examen', 'becas-para-prepa-y-universidad', 'como-organizar-mi-tiempo', 'como-elegir-carrera'],
  'puntaje-paa': ['temario-paa', 'como-prepararte-para-la-paa', 'becas-para-prepa-y-universidad', 'como-estudiar-para-un-examen', 'como-elegir-carrera'],
  'como-prepararte-para-la-paa': ['como-estudiar-para-un-examen', 'como-organizar-mi-tiempo', 'como-manejar-el-estres-academico', 'como-dormir-mejor'],
  'paa-vs-examen-unam': ['como-elegir-carrera', 'que-viene-en-el-examen-ipn', 'puntaje-paa', 'como-estudiar-para-el-exani-ii'],
  'examen-unam-por-area': ['como-elegir-carrera', 'que-viene-en-el-examen-ipn', 'como-estudiar-para-un-examen', 'becas-para-prepa-y-universidad'],
  'cuantos-aciertos-para-entrar-a-la-unam': ['cuantos-aciertos-para-entrar-al-ipn', 'que-hacer-si-no-te-quedaste-en-la-unam', 'como-elegir-carrera', 'como-estudiar-para-un-examen'],
  'como-estudiar-para-el-examen-unam': ['como-estudiar-para-un-examen', 'como-organizar-mi-tiempo', 'como-manejar-el-estres-academico', 'como-prepararte-para-el-examen-ipn'],
  'que-viene-en-el-examen-ecoems': ['beca-rita-cetina', 'como-estudiar-para-un-examen', 'becas-para-prepa-y-universidad', 'como-organizar-mi-tiempo'],
  'como-elegir-tus-opciones-ecoems': ['examen-prepa-udg-piense-ii', 'como-elegir-carrera', 'becas-para-prepa-y-universidad', 'beca-rita-cetina'],
  'como-prepararte-para-el-examen-ecoems': ['examen-prepa-udg-piense-ii', 'como-estudiar-para-un-examen', 'como-organizar-mi-tiempo', 'como-manejar-el-estres-academico', 'como-dormir-mejor'],
  'examen-admision-prepa-ug': ['excoba-guia-y-temario', 'examen-prepa-udg-piense-ii', 'como-estudiar-para-un-examen', 'becas-para-prepa-y-universidad'],
  'que-viene-en-el-examen-ipn': ['como-elegir-carrera', 'paa-vs-examen-unam', 'como-estudiar-para-un-examen', 'becas-para-prepa-y-universidad'],
  'cuantos-aciertos-para-entrar-al-ipn': ['como-elegir-carrera', 'que-hacer-si-no-te-quedaste-en-la-unam', 'como-estudiar-para-un-examen', 'examen-unam-por-area'],
  'como-prepararte-para-el-examen-ipn': ['como-estudiar-para-un-examen', 'como-organizar-mi-tiempo', 'como-manejar-el-estres-academico', 'como-elegir-carrera'],
  'como-estudiar-para-el-exani-ii': ['como-estudiar-para-un-examen', 'como-elegir-carrera', 'becas-para-prepa-y-universidad', 'puntaje-paa'],
  'excoba-guia-y-temario': ['como-elegir-carrera', 'como-estudiar-para-un-examen', 'becas-para-prepa-y-universidad', 'como-organizar-mi-tiempo'],
  'examen-prepa-udg-piense-ii': ['como-estudiar-para-un-examen', 'beca-rita-cetina', 'becas-para-prepa-y-universidad', 'como-elegir-tus-opciones-ecoems'],
  // ---------- Elegir tu camino: escuela ----------
  'becas-para-prepa-y-universidad': ['como-hacer-una-carta-de-motivos-para-una-beca', 'llave-mx-como-crearla', 'que-es-la-paa', 'examen-unam-por-area', 'seguro-imss-para-estudiantes'],
  'como-elegir-carrera': ['excoba-guia-y-temario', 'examen-unam-por-area', 'que-viene-en-el-examen-ipn', 'que-es-la-paa', 'como-estudiar-para-el-exani-ii'],
  'que-hacer-si-no-te-quedaste-en-la-unam': ['cuantos-aciertos-para-entrar-a-la-unam', 'como-estudiar-para-el-exani-ii', 'que-viene-en-el-examen-ipn', 'como-manejar-el-estres-academico'],
  'como-hacer-una-carta-de-motivos-para-una-beca': ['como-escribir-un-correo-formal', 'como-hablar-en-publico-sin-nervios', 'entrevista-de-trabajo-sin-experiencia', 'que-es-la-paa'],
  'beca-rita-cetina': ['examen-prepa-udg-piense-ii', 'llave-mx-como-crearla', 'curp-biometrica', 'que-viene-en-el-examen-ecoems', 'como-elegir-tus-opciones-ecoems'],
  'como-estudiar-para-un-examen': ['temario-paa', 'como-estudiar-para-el-examen-unam', 'como-prepararte-para-el-examen-ipn', 'como-dormir-mejor'],
  'como-manejar-el-estres-academico': ['como-dormir-mejor', 'rutina-de-ejercicio-en-casa-para-principiantes', 'como-empezar-a-correr-desde-cero', 'como-organizar-mi-tiempo', 'como-dejar-de-vapear'],
  'como-organizar-mi-tiempo': ['como-dormir-mejor', 'rutina-de-ejercicio-en-casa-para-principiantes', 'como-estudiar-para-el-examen-unam', 'como-prepararte-para-la-paa'],
  'como-hablar-en-publico-sin-nervios': ['como-manejar-el-estres-academico', 'como-hacer-una-carta-de-motivos-para-una-beca', 'como-hacer-tu-cv-sin-experiencia', 'como-pedir-aumento-de-sueldo'],
  // ---------- Elegir tu camino: trámites ----------
  'primera-credencial-ine': ['cartilla-servicio-militar', 'acta-de-nacimiento-en-linea', 'papeles-para-tu-primer-empleo', 'como-elegir-carrera', 'cambio-de-domicilio-ine', 'renovar-ine-2026'],
  'renovar-ine-2026': ['ine-robada-o-extraviada', 'cambio-de-domicilio-ine', 'carta-poder-simple', 'curp-biometrica', 'como-saber-si-estoy-en-buro-de-credito', 'llave-mx-como-crearla'],
  'cambio-de-domicilio-ine': ['ine-robada-o-extraviada', 'como-rentar-un-departamento', 'carta-poder-simple', 'llave-mx-como-crearla', 'curp-biometrica'],
  'cartilla-servicio-militar': ['acta-de-nacimiento-en-linea', 'primera-credencial-ine', 'curp-biometrica', 'papeles-para-tu-primer-empleo', 'como-elegir-carrera', 'jovenes-construyendo-el-futuro'],
  'curp-biometrica': ['cartilla-servicio-militar', 'renovar-ine-2026', 'como-darse-de-alta-en-el-sat-por-primera-vez', 'fraude-por-whatsapp'],
  'acta-de-nacimiento-en-linea': ['cartilla-servicio-militar', 'curp-biometrica', 'papeles-para-tu-primer-empleo', 'fraude-por-whatsapp', 'carta-poder-simple'],
  'llave-mx-como-crearla': ['cartilla-servicio-militar', 'acta-de-nacimiento-en-linea', 'curp-biometrica', 'jovenes-construyendo-el-futuro', 'semanas-cotizadas-imss', 'fraude-por-whatsapp'],
  'ine-robada-o-extraviada': ['fraude-por-whatsapp', 'carta-poder-simple', 'curp-biometrica', 'llave-mx-como-crearla', 'primera-credencial-ine'],
  'como-poner-una-queja-en-profeco': ['buen-fin-como-comprar-sin-endeudarte', 'como-funciona-una-tarjeta-de-credito', 'como-hacer-un-presupuesto-personal', 'fraude-por-whatsapp', 'carta-poder-simple'],
  'carta-poder-simple': ['como-rentar-un-departamento', 'renovar-ine-2026', 'cambio-de-domicilio-ine', 'como-prestar-dinero-a-un-familiar-o-amigo'],
  'seguro-imss-para-estudiantes': ['numero-de-seguro-social', 'constancia-de-vigencia-de-derechos-imss', 'cartilla-servicio-militar', 'semanas-cotizadas-imss', 'curp-biometrica', 'becas-para-prepa-y-universidad', 'como-dejar-de-vapear'],
  'como-rentar-un-departamento': ['fraude-por-whatsapp', 'como-poner-una-queja-en-profeco', 'cambio-de-domicilio-ine', 'como-hacer-un-presupuesto-personal', 'fondo-de-emergencia'],
  // ---------- Elegir tu camino: trabajo ----------
  'carta-de-presentacion-para-empleo': ['como-hacer-tu-cv-sin-experiencia', 'entrevista-de-trabajo-sin-experiencia', 'como-escribir-un-correo-formal', 'papeles-para-tu-primer-empleo', 'jovenes-construyendo-el-futuro', 'salario-minimo'],
  'como-hacer-tu-cv-sin-experiencia': ['carta-de-presentacion-para-empleo', 'entrevista-de-trabajo-sin-experiencia', 'como-escribir-un-correo-formal', 'papeles-para-tu-primer-empleo', 'jovenes-construyendo-el-futuro'],
  'constancia-de-vigencia-de-derechos-imss': ['numero-de-seguro-social', 'acta-de-nacimiento-en-linea', 'carta-poder-simple', 'llave-mx-como-crearla', 'afore-como-saber-en-cual-estas', 'fraude-por-whatsapp'],
  'numero-de-seguro-social': ['constancia-de-vigencia-de-derechos-imss', 'semanas-cotizadas-imss', 'acta-de-nacimiento-en-linea', 'afore-como-saber-en-cual-estas', 'fraude-por-whatsapp'],
  'papeles-para-tu-primer-empleo': ['numero-de-seguro-social', 'constancia-de-vigencia-de-derechos-imss', 'constancia-de-situacion-fiscal', 'cartilla-servicio-militar', 'afore-como-saber-en-cual-estas', 'cuanto-me-descuentan-de-isr', 'primera-credencial-ine', 'entrevista-de-trabajo-sin-experiencia'],
  'jovenes-construyendo-el-futuro': ['constancia-de-situacion-fiscal', 'cartilla-servicio-militar', 'llave-mx-como-crearla', 'papeles-para-tu-primer-empleo', 'entrevista-de-trabajo-sin-experiencia', 'salario-minimo'],
  'entrevista-de-trabajo-sin-experiencia': ['carta-de-presentacion-para-empleo', 'como-hablar-en-publico-sin-nervios', 'como-escribir-un-correo-formal', 'salario-minimo', 'como-pedir-aumento-de-sueldo'],
  'como-escribir-un-correo-formal': ['carta-de-presentacion-para-empleo', 'como-hacer-tu-cv-sin-experiencia', 'carta-de-renuncia-voluntaria', 'como-pedir-aumento-de-sueldo', 'como-hacer-una-carta-de-motivos-para-una-beca'],
  'jornada-laboral-40-horas': ['dias-festivos-oficiales', 'vacaciones-cuantos-dias-te-tocan', 'salario-minimo', 'cuanto-me-descuentan-de-isr'],
  'vacaciones-cuantos-dias-te-tocan': ['como-pedir-aumento-de-sueldo', 'dias-festivos-oficiales', 'aguinaldo-cuanto-te-toca', 'carta-de-renuncia-voluntaria', 'salario-minimo'],
  'dias-festivos-oficiales': ['aguinaldo-cuanto-te-toca', 'salario-minimo', 'cuanto-me-descuentan-de-isr', 'como-hacer-un-presupuesto-personal'],
  'salario-minimo': ['como-pedir-aumento-de-sueldo', 'cuanto-me-descuentan-de-isr', 'aguinaldo-cuanto-te-toca', 'vacaciones-cuantos-dias-te-tocan', 'como-hacer-un-presupuesto-personal'],
  'como-pedir-aumento-de-sueldo': ['salario-minimo', 'cuanto-me-descuentan-de-isr', 'carta-de-renuncia-voluntaria', 'como-hacer-un-presupuesto-personal'],
  'carta-de-renuncia-voluntaria': ['aguinaldo-cuanto-te-toca', 'retiro-por-desempleo-afore', 'semanas-cotizadas-imss', 'fondo-de-emergencia', 'afore-como-saber-en-cual-estas'],
  'afore-como-saber-en-cual-estas': ['retiro-por-desempleo-afore', 'semanas-cotizadas-imss', 'como-invertir-en-cetes', 'cuanto-me-descuentan-de-isr', 'fraude-por-whatsapp'],
  'semanas-cotizadas-imss': ['numero-de-seguro-social', 'constancia-de-vigencia-de-derechos-imss', 'como-invertir-en-cetes', 'cuanto-me-descuentan-de-isr', 'llave-mx-como-crearla', 'seguro-imss-para-estudiantes'],
  'retiro-por-desempleo-afore': ['como-hacer-un-presupuesto-personal', 'fondo-de-emergencia', 'cuanto-me-descuentan-de-isr', 'como-salir-de-deudas', 'llave-mx-como-crearla'],
  'constancia-de-situacion-fiscal': ['cuanto-me-descuentan-de-isr', 'jovenes-construyendo-el-futuro', 'afore-como-saber-en-cual-estas', 'fraude-por-whatsapp'],
  // ---------- Elegir tu camino: bienestar ----------
  'como-dormir-mejor': ['rutina-de-ejercicio-en-casa-para-principiantes', 'como-empezar-a-correr-desde-cero', 'como-dejar-de-vapear', 'como-prepararte-para-la-paa', 'como-estudiar-para-un-examen'],
  'rutina-de-ejercicio-en-casa-para-principiantes': ['como-empezar-a-correr-desde-cero', 'menu-semanal-saludable-y-economico', 'como-dejar-de-vapear', 'como-organizar-mi-tiempo', 'como-dormir-mejor'],
  'menu-semanal-saludable-y-economico': ['como-hacer-un-presupuesto-personal', 'como-ahorrar-si-eres-joven', 'como-dormir-mejor', 'como-salir-de-deudas', 'fondo-de-emergencia'],
  'como-empezar-a-correr-desde-cero': ['menu-semanal-saludable-y-economico', 'como-dejar-de-vapear', 'como-manejar-el-estres-academico', 'seguro-imss-para-estudiantes', 'reto-de-ahorro-52-semanas'],
  'como-dejar-de-vapear': ['como-empezar-a-correr-desde-cero', 'como-organizar-mi-tiempo', 'como-ahorrar-si-eres-joven', 'seguro-imss-para-estudiantes', 'reto-de-ahorro-52-semanas'],
  // ---------- Finanzas personales ----------
  'reto-de-ahorro-52-semanas': ['como-organizar-una-tanda', 'como-ahorrar-si-eres-joven', 'aguinaldo-cuanto-te-toca', 'como-salir-de-deudas'],
  'como-invertir-en-cetes': ['reto-de-ahorro-52-semanas', 'afore-como-saber-en-cual-estas', 'como-ahorrar-si-eres-joven', 'fraude-por-whatsapp'],
  'fondo-de-emergencia': ['como-invertir-en-cetes', 'retiro-por-desempleo-afore', 'reto-de-ahorro-52-semanas', 'carta-de-renuncia-voluntaria', 'como-organizar-una-tanda'],
  'cuanto-me-descuentan-de-isr': ['constancia-de-situacion-fiscal', 'como-pedir-aumento-de-sueldo', 'salario-minimo', 'semanas-cotizadas-imss', 'como-darse-de-alta-en-el-sat-por-primera-vez'],
  'como-saber-si-estoy-en-buro-de-credito': ['buen-fin-como-comprar-sin-endeudarte', 'como-hacer-un-presupuesto-personal', 'como-prestar-dinero-a-un-familiar-o-amigo', 'fondo-de-emergencia', 'renovar-ine-2026'],
  'fraude-por-whatsapp': ['ine-robada-o-extraviada', 'como-poner-una-queja-en-profeco', 'como-saber-si-estoy-en-buro-de-credito', 'como-organizar-una-tanda', 'llave-mx-como-crearla', 'como-rentar-un-departamento'],
  'como-funciona-una-tarjeta-de-credito': ['buen-fin-como-comprar-sin-endeudarte', 'como-saber-si-estoy-en-buro-de-credito', 'como-hacer-un-presupuesto-personal', 'fondo-de-emergencia'],
  'como-prestar-dinero-a-un-familiar-o-amigo': ['fraude-por-whatsapp', 'carta-poder-simple', 'fondo-de-emergencia', 'como-vender-por-catalogo'],
  'como-organizar-una-tanda': ['reto-de-ahorro-52-semanas', 'como-ahorrar-si-eres-joven', 'fraude-por-whatsapp', 'como-vender-por-catalogo'],
  'como-salir-de-deudas': ['buen-fin-como-comprar-sin-endeudarte', 'como-saber-si-estoy-en-buro-de-credito', 'como-hacer-un-presupuesto-personal', 'fondo-de-emergencia', 'como-pedir-aumento-de-sueldo'],
  'como-ahorrar-si-eres-joven': ['reto-de-ahorro-52-semanas', 'menu-semanal-saludable-y-economico', 'como-invertir-en-cetes', 'fondo-de-emergencia', 'como-organizar-una-tanda'],
  'aguinaldo-cuanto-te-toca': ['invitacion-para-posada-navidena', 'dias-festivos-oficiales', 'vacaciones-cuantos-dias-te-tocan', 'como-invertir-en-cetes', 'fondo-de-emergencia'],
  'buen-fin-como-comprar-sin-endeudarte': ['como-poner-una-queja-en-profeco', 'invitacion-para-posada-navidena', 'como-hacer-un-presupuesto-personal', 'fraude-por-whatsapp', 'como-saber-si-estoy-en-buro-de-credito', 'reto-de-ahorro-52-semanas'],
  'como-hacer-un-presupuesto-personal': ['menu-semanal-saludable-y-economico', 'como-rentar-un-departamento', 'fondo-de-emergencia', 'reto-de-ahorro-52-semanas', 'cuanto-me-descuentan-de-isr'],
  // ---------- Negocio pequeño ----------
  'como-hacer-que-tus-clientes-regresen': ['como-hacer-una-pagina-web', 'como-darse-de-alta-en-el-sat-por-primera-vez', 'como-hacer-invitaciones-digitales', 'primeros-clientes-y-metricas-saas'],
  'como-dejar-de-perder-citas': ['como-hacer-una-pagina-web', 'como-darse-de-alta-en-el-sat-por-primera-vez', 'como-organizar-mi-tiempo', 'fraude-por-whatsapp'],
  'como-vender-por-catalogo': ['como-darse-de-alta-en-el-sat-por-primera-vez', 'como-prestar-dinero-a-un-familiar-o-amigo', 'como-organizar-una-tanda', 'como-hacer-una-pagina-web'],
  'como-organizar-un-evento-y-cobrar-entradas': ['invitacion-para-posada-navidena', 'como-hacer-invitaciones-digitales', 'como-darse-de-alta-en-el-sat-por-primera-vez', 'como-hacer-una-pagina-web'],
  'como-darse-de-alta-en-el-sat-por-primera-vez': ['constancia-de-situacion-fiscal', 'cuanto-me-descuentan-de-isr', 'como-hacer-que-tus-clientes-regresen', 'como-hacer-una-pagina-web', 'curp-biometrica'],
  // ---------- Crea tu app ----------
  'que-es-un-saas-y-como-validar-tu-idea': ['como-programar-una-pagina-web', 'primeros-clientes-y-metricas-saas', 'como-darse-de-alta-en-el-sat-por-primera-vez', 'donde-vender-tu-app-o-producto-digital', 'lo-legal-y-fiscal-de-vender-una-app'],
  'como-construir-tu-primera-version': ['como-programar-una-pagina-web', 'que-es-un-saas-y-como-validar-tu-idea', 'como-publicar-en-app-store-y-google-play', 'donde-vender-tu-app-o-producto-digital'],
  'como-cobrar-tu-app-en-mexico': ['como-darse-de-alta-en-el-sat-por-primera-vez', 'lo-legal-y-fiscal-de-vender-una-app', 'donde-vender-tu-app-o-producto-digital', 'como-construir-tu-primera-version', 'que-es-un-saas-y-como-validar-tu-idea'],
  'como-publicar-en-app-store-y-google-play': ['como-construir-tu-primera-version', 'lo-legal-y-fiscal-de-vender-una-app', 'donde-vender-tu-app-o-producto-digital', 'que-es-un-saas-y-como-validar-tu-idea', 'primeros-clientes-y-metricas-saas'],
  'lo-legal-y-fiscal-de-vender-una-app': ['como-darse-de-alta-en-el-sat-por-primera-vez', 'como-publicar-en-app-store-y-google-play', 'que-es-un-saas-y-como-validar-tu-idea', 'como-construir-tu-primera-version', 'donde-vender-tu-app-o-producto-digital'],
  'primeros-clientes-y-metricas-saas': ['como-hacer-que-tus-clientes-regresen', 'como-publicar-en-app-store-y-google-play', 'lo-legal-y-fiscal-de-vender-una-app', 'como-construir-tu-primera-version', 'donde-vender-tu-app-o-producto-digital'],
  'donde-vender-tu-app-o-producto-digital': ['lo-legal-y-fiscal-de-vender-una-app', 'como-hacer-una-pagina-web', 'que-es-un-saas-y-como-validar-tu-idea', 'primeros-clientes-y-metricas-saas', 'como-construir-tu-primera-version'],
  // ---------- Páginas web y fiestas ----------
  'como-hacer-una-pagina-web': ['como-hacer-invitaciones-digitales', 'como-hacer-que-tus-clientes-regresen', 'como-dejar-de-perder-citas', 'como-darse-de-alta-en-el-sat-por-primera-vez', 'como-vender-por-catalogo'],
  'como-programar-una-pagina-web': ['como-construir-tu-primera-version', 'que-es-un-saas-y-como-validar-tu-idea', 'como-elegir-carrera', 'como-publicar-en-app-store-y-google-play'],
  'como-hacer-invitaciones-digitales': ['como-hacer-un-presupuesto-personal', 'como-organizar-una-tanda', 'como-hacer-una-pagina-web', 'como-organizar-un-evento-y-cobrar-entradas'],
  'invitacion-para-posada-navidena': ['aguinaldo-cuanto-te-toca', 'como-hacer-un-presupuesto-personal', 'como-organizar-una-tanda', 'como-organizar-un-evento-y-cobrar-entradas'],
};

// Las guías que muestra la caja de un artículo: hasta 3, sin las que ya salen (yaEnlazadas: rutas del texto y de «Sigue leyendo»)
export function enlacesDe(slug, yaEnlazadas = []) {
  const ya = new Set(yaEnlazadas), todas = articulos();
  return (ENLACES[slug] || []).map(s => todas.find(a => a.slug === s)).filter(a => a && a.slug !== slug && !ya.has(a.ruta)).slice(0, 3);
}
export function cajaEnlaces(slug, yaEnlazadas) {
  const l = enlacesDe(slug, yaEnlazadas);
  if (!l.length) return '';
  return `<nav class="lr-tambien" aria-label="También te sirve"><p>También te sirve</p><ul>${l.map(a => `<li><a href="${a.ruta}"><span>${esc(a.x.titulo.replace(/\s*\|\s*Vorka( México)?$/, ''))}</span>${FLECHA}</a></li>`).join('')}</ul></nav>`;
}

// Estilos (los incluye src/learn/estilos.js)
export const CSS_ENLACES = `
.lr-tambien{margin:26px 0 30px;padding:16px 18px 6px;border-radius:18px;background:var(--bg-2)}
.lr-art .lr-tambien p{margin:0 0 4px;font-size:15px;font-weight:750;color:var(--fg)}
.lr-art .lr-tambien ul{list-style:none;margin:0;padding:0}
.lr-art .lr-tambien li{margin:0;padding:0;border-top:1px solid var(--line)}.lr-art .lr-tambien li:first-child{border-top:0}
.lr-tambien li::before{content:none}
.lr-art .lr-tambien a{display:flex;align-items:center;justify-content:space-between;gap:14px;min-height:48px;padding:10px 0;font-size:16px;line-height:1.35;font-weight:600;color:var(--sec-t);text-decoration:none}
.lr-art .lr-tambien a:hover span{text-decoration:underline;text-underline-offset:3px}
.lr-tambien a svg{flex:none;width:18px;height:18px}
/* tarjeta del simulador (compra-arriba.js) dentro de una guía: sin el subrayado de las ligas del texto */
.lr-art .ca-caja{margin:28px 0 32px}.lr-art .ca-caja .btn{text-decoration:none}
.lr-art .ca-caja>div:last-child p{font-size:16px;line-height:1.35}.lr-art .ca-caja .ca-t{line-height:1.3}
`;
