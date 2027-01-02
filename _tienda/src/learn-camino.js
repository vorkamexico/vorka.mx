// Vorka Learn › Elegir tu camino (vorka.mx/learn/camino/…): guías para decidir qué y dónde estudiar después de la
// secundaria o la prepa: becas federales, cómo elegir carrera, qué hacer si no te quedaste en tu primera opción y cómo
// hacer tu primer CV sin experiencia.
// Es un «tema» (no examen): plantilla común de src/learn/tema.js. Catálogo y rutas: src/learn/datos.js (TEMAS) y
// src/simulador/guias.js (rutasLearn, urlsGuias).
// Reglas (política de la organización: sin inventar datos):
//  - Todo dato concreto (nombres de becas, montos, requisitos, fechas, cómo se asignan lugares) sale de la fuente que el
//    artículo cita en «Fuentes»: Coordinación Nacional de Becas para el Bienestar Benito Juárez y SEP (gob.mx), DGAE UNAM,
//    UAM, UACM e IMCO (Compara Carreras). Revisadas el 31 de octubre de 2026. Montos solo con su fuente y su ciclo.
//    La guía del CV cita la Ley Federal del Trabajo (texto vigente, reforma DOF 14-05-2026: artículos 22, 22 Bis y 133)
//    la Constitución (artículo 123, apartado A, fracción III; reforma DOF 07-10-2026) y el Portal del Empleo;
//    revisadas el 6 de noviembre de 2026. La guía de la carta de motivos cita cuatro convocatorias (CIESAS, FCA UNAM,
//    SECIHTI y COMEXUS) se revisó el 7 de noviembre de 2026; la de la Beca Rita Cetina (Programas para el Bienestar,
//    preguntas frecuentes de la Coordinación en gob.mx, SEP, reglas de operación 2026 en el DOF y CONDUSEF), el 1 de enero de 2027. Lo demás de esa guía se dice como consejo nuestro.
//    La guía de los papeles para tu primer empleo cita la LFT (artículos 24, 25, 26, 39-A, 101 y 132), la Ley del Seguro
//    Social (artículos 12 y 15), el Código Fiscal (artículo 27), la Ley del ISR (artículo 99), dos fichas de trámite del SAT,
//    el SAT sobre la Constancia de Situación Fiscal, dos fichas del IMSS (IMSS-02-008 e IMSS-02-025-A), un comunicado del IMSS y RENAPO (CURP);
//    revisadas el 9 de noviembre de 2026.
//    La de Jóvenes Construyendo el Futuro (reglas de operación 2026 en el DOF, boletín 114/26 de la STPS, versión
//    estenográfica de la conferencia del 5 de octubre de 2026 y preguntas frecuentes de la STPS) se revisó el 9 de
//    noviembre de 2026. No hay fecha exacta de reapertura en 2027: solo «en enero», dicho por la Presidenta.
//    La de la jornada laboral (decretos en el DOF del 3 de marzo y del 1 de mayo de 2026, LFT vigente y PROFEDET) se
//    revisó el 11 de noviembre de 2026.
//    La de vacaciones y días de descanso de fin de año (LFT vigente: artículos 74, 75, 76 a 81, 178, 179, 291-F, 334 Bis,
//    336 Bis, 516 y 994; decreto de vacaciones dignas en el DOF del 27 de diciembre de 2022; Ley del ISR, artículo 93-XIV;
//    y PROFEDET) se revisó el 13 de noviembre de 2026.
//    La de la primera credencial del INE (acuerdo INE/CG519/2026, LGIPE vigente y páginas del INE) se revisó el 23 de
//    noviembre de 2026.
//    La de la Afore (LSAR vigente: artículos 18, 37-A, 74 y 76; CONSAR: localiza tu Afore, registro, Catálogo de Trámites
//    del SAR, comisiones 2026 y máximo 2027; PENSIONISSSTE sobre cuentas asignadas) se revisó el 21 de noviembre de 2026.
//    La de Llave MX (lineamientos en el DOF del 6 de febrero de 2025, Ley Nacional para Eliminar Trámites Burocráticos,
//    manual del CFCRL y notas de Programas para el Bienestar sobre los registros de becas de 2026) se revisó el 25 de
//    noviembre de 2026.
//    La de la cartilla del Servicio Militar Nacional (Ley del Servicio Militar vigente: artículos 5, 11, 15, 26, 42, 43, 49
//    y 51; páginas de Defensa en gob.mx sobre alistamiento, remisos y reposición; Formato universal para trámites del
//    S.M.N. 2026; comunicado de Defensa del 7 de noviembre de 2025 sobre el sorteo, y notas de los ayuntamientos de San
//    Cristóbal de Las Casas y Playa del Carmen sobre el sorteo de la Clase 2008) se revisó el 27 de noviembre de 2026.
//    La de la CURP biométrica (Ley General de Población vigente: artículos 91 a 91 Sexies y 114 Bis, reforma DOF 16-07-2025;
//    Ley Nacional para Eliminar Trámites Burocráticos, artículo 72; comunicado 018 de Segob del 25 de diciembre de 2024;
//    preguntas frecuentes de RENAPO, y comunicados de los gobiernos de San Luis Potosí, Yucatán y Chihuahua) se revisó el
//    29 de noviembre de 2026.
//    La del seguro del IMSS para estudiantes (páginas del IMSS sobre el Seguro de Salud para Estudiantes y sus preguntas
//    frecuentes, comunicado 117/2022, ficha IMSS-02-066 de alta en clínica, ficha IMSS-02-008 del NSS, Ley del Seguro
//    Social, artículo 84, y la página de la Facultad de Ingeniería de la UNAM sobre el seguro) se revisó el 1 de diciembre
//    de 2026.
//    La de renovar la INE que vence en 2026 (comunicado 584 del 17 de diciembre de 2026 con la prórroga, boletines del
//    INE en Aguascalientes y Durango, acuerdo INE/CG519/2026, LGIPE y páginas del INE) se revisó el 21 de diciembre de 2026.
//    La de cómo rentar un departamento (Código Civil Federal, artículos 2406 a 2487; LFPC, artículo 73; PROFECO: Brújula de
//    compra «Proceso para rentar casa o departamento» y Revista del Consumidor 428; CONDUSEF sobre fraudes en rentas, y
//    Guardia Nacional CERT-MX) se revisó el 6 de diciembre de 2026. La renta entre particulares la regula el código civil
//    de cada estado y la guía lo dice.
//    La de la entrevista de trabajo sin experiencia (Ley Federal del Trabajo, artículos 3o., 24, 39-A, 90 y 133; tabla de
//    salarios mínimos 2026 de la CONASAMI; Portal del Empleo; Guardia Nacional CERT-MX) se revisó el 9 de diciembre de 2026.
//    La del correo formal (RAE, Diccionario panhispánico de dudas: «dos puntos»; Ley Federal del Trabajo, artículos 42, 47,
//    76, 78 y 81; Norma de Incapacidad Temporal para el Trabajo del IMSS) se revisó el 10 de diciembre de 2026.
//    La de cómo estudiar para un examen (Dunlosky y colegas, 2013, en Psychological Science in the Public Interest, y su
//    resumen en American Educator; infografía de higiene del sueño del IMSS; NINDS sobre sueño y memoria; Línea de la Vida
//    de la CONASAMA) se revisó el 11 de diciembre de 2026. Los planes por días son consejo nuestro y la guía lo dice.
//    La de cómo hablar en público sin nervios (Brooks, 2014, Journal of Experimental Psychology: General, en PubMed; NIMH,
//    trastorno de ansiedad social en español; UNAM Global, consejos de la FES Iztacala del 1 de octubre de 2026; boletín
//    104/2025 del IMSS sobre respiración diafragmática; Línea de la Vida de la CONASAMA) se revisó el 14 de diciembre de
//    2026. El guion, los tiempos, el plan de ensayo y las frases de rescate son consejo nuestro y la guía lo dice.
//    La de cómo pedir aumento de sueldo (Ley Federal del Trabajo, artículos 47, 51, 52, 57, 85, 86, 90, 133 y 399 Bis; boletín
//    09/2026 de la CONASAMI sobre el salario mínimo 2027; boletín 788/26 del INEGI sobre la inflación de noviembre de 2026;
//    Portal del Empleo; IMCO; PROFEDET) se revisó el 13 de diciembre de 2026. El método de cálculo y el guion son consejo nuestro.
//    La de cómo manejar el estrés académico (OMS, preguntas y respuestas sobre el estrés y nota de actividad física; OPS, «En
//    tiempos de estrés, haz lo que importa», versión para América Latina; IMSS, higiene del sueño y boletín 146/2026; NINDS;
//    Línea de la Vida de la CONASAMA) se revisó el 16 de diciembre de 2026. El inventario de pendientes, las cuatro
//    decisiones, el correo de prórroga y los planes son consejo nuestro y la guía lo dice. No da diagnósticos.
//    La de cómo organizar mi tiempo (INEGI, ENUT 2024, reporte de resultados 29/25; LFT, artículos 22 Bis, 177 y 178;
//    IMSS, higiene del sueño; Gollwitzer y Sheeran sobre los planes «si… entonces» en el Instituto Nacional del Cáncer de
//    Estados Unidos; Universidad de Texas en Austin sobre el estudio de Ward y colegas, 2017, del celular cerca) se revisó el
//    19 de diciembre de 2026. El cálculo de horas, el horario semanal, la matriz y las reglas son consejo nuestro y la guía lo dice.
//    La de cómo dormir mejor (CDC, About Sleep; NHLBI, hábitos de sueño saludables e insomnio; MedlinePlus, cambiar sus
//    hábitos de sueño y apnea del sueño; IMSS, infografía de higiene del sueño y boletín 131/2025; FDA sobre la cafeína;
//    Drake y colegas, 2013, y Scullin y colegas, 2018, en PubMed; Línea de la Vida) se revisó el 20 de diciembre de 2026.
//    El plan por días, la cuenta de la hora de dormir, la rutina y las reglas son consejo nuestro y la guía lo dice. No da diagnósticos.
//    La de la rutina de ejercicio en casa para principiantes (OMS, comunicado del 25 de noviembre de 2020 y nota de actividad
//    física; CDC, recomendaciones para adultos e intensidad; INEGI, MOPRADEF 2025; NIDDK; NHLBI; MedlinePlus) se revisó el
//    24 de diciembre de 2026. Los ejercicios, el plan de 4 semanas, los niveles y el registro son consejo nuestro. No da diagnósticos.
//    La de los días festivos 2027 (LFT vigente: artículos 73 a 75, 178 y 516; INE, Proceso Electoral Federal 2026-2027;
//    LGIPE, artículo 22; disposiciones de la CNBV en el DOF del 26 de noviembre de 2026 sobre los días que cierran los
//    bancos en 2027; calendario escolar 2026-2027 de educación básica de la SEP; LFTSE, artículo 29) se revisó el 22 de
//    diciembre de 2026. La cuenta del salario diario y el mensaje para pedir el pago son consejo nuestro. Caduca: diciembre de 2027.
//    La del cambio de domicilio en la INE (calendario de trámites 2026-2027 en la página de avisos del INE, páginas del
//    INE de documentos, trámites y preguntas frecuentes, LGIPE vigente: artículos 130, 137, 142 y 155) se revisó el 23 de
//    diciembre de 2026. La lista de revisión, el orden de los pasos y el ejemplo son consejo nuestro. Caduca: junio de 2027.
//    La de la carta poder simple (Código Civil Federal vigente: artículos 1o., 2546 a 2556 y 2595 a 2598; DOF del 27 de enero
//    de 2016, desindexación del salario mínimo; INEGI, UMA 2026; LFPA y CFF vigentes, artículo 19; IMSS, vigencia de derechos)
//    se revisó el 24 de diciembre de 2026. El formato, la tabla, el ejemplo y la lista son consejo nuestro. Caduca: febrero de 2027.
//    La de la carta de renuncia voluntaria (LFT vigente: artículos 32, 33, 53, 79, 80, 87, 132, 162, 209, 342 y 516; LSS,
//    artículos 15 y 109; PROFEDET sobre despidos y sobre el aguinaldo) se revisó el 25 de diciembre de 2026. Las cartas, la
//    tabla de cuánto avisar y la lista de revisión son consejo nuestro. No calcula el finiquito.
//    La del salario mínimo (resolución de la CONASAMI en el DOF del 21 de diciembre de 2026 y su tabla 2027; boletín 09/2026;
//    LFT vigente: artículos 69, 83, 85, 87, 90, 97 y 516; LISR, artículo 96; LSS, artículo 36; PROFEDET) se revisó el 25 de
//    diciembre de 2026. Semana, quincena, hora y aguinaldo son cálculo nuestro. Caduca: diciembre de 2027 (montos de 2028).
//    La de la carta de presentación para empleo (Universidad Veracruzana, Bolsa de Trabajo; FAD UNAM, carta para prácticas;
//    LFT vigente, artículo 133, fracciones I y III; Portal del Empleo) se revisó el 27 de diciembre de 2026. Las plantillas,
//    la tabla, el ejemplo y la lista son consejo nuestro.
//    La de cómo poner una queja en Profeco (LFPC vigente, última reforma DOF 12-12-2025: artículos 5, 77, 79, 81, 92, 99,
//    105 y 111; comunicados de Profeco del 9 de noviembre de 2024, 15 de febrero y 19 de abril de 2025; Teléfono del
//    Consumidor; páginas de Concilianet: inicio con el periodo inhábil del 21 de diciembre de 2026 al 5 de enero de 2027,
//    qué es, requisitos, preguntas frecuentes y proveedores participantes) se revisó el 29 de diciembre de 2026. Las
//    plantillas, la tabla de vías, la lista, el ejemplo y la tabla de errores son consejo nuestro. Caduca: revisar en
//    junio de 2027 que Concilianet, los teléfonos y los horarios sigan iguales.
//    La del menú semanal saludable y económico (Guías Alimentarias Saludables y Sostenibles para la Población Mexicana,
//    2a. edición 2025, de la Secretaría de Salud, el INSP y UNICEF, y su aviso en el DOF del 2 de enero de 2026; Profeco,
//    Quién es Quién en los Precios) se revisó el 30 de diciembre de 2026. El menú, la lista, el ejemplo con precios
//    inventados y la tabla de errores son consejo nuestro. No da dietas para bajar de peso ni para enfermedades.
//    La de la constancia de vigencia de derechos del IMSS (ficha IMSS-02-020-B, boletín 347/2025 del IMSS, formulario de
//    servicios digitales del IMSS consultado el 31 de diciembre de 2026, ficha IMSS-02-066 de alta en clínica y LSS vigente,
//    última reforma DOF 15-01-2026: artículos 15, 84 y 109) se revisó el 31 de diciembre de 2026. Los pasos con números,
//    las tablas, la lista, el ejemplo y la tabla de errores son consejo nuestro.
//    La del número de seguro social (fichas IMSS-02-008 en gob.mx e imss.gob.mx, formulario de asignación o localización
//    del NSS consultado el 1 de enero de 2027, preguntas frecuentes del IMSS sobre el NSS y el alta, ficha IMSS-02-012 de
//    corrección de datos, ficha IMSS-02-066 y LSS vigente, artículos 12 y 15) se revisó el 1 de enero de 2027. Los pasos
//    con números, las tablas de errores, el mensaje para copiar y el ejemplo son consejo nuestro.
//  - Lo que no pudimos verificar en una fuente oficial no se afirma (p. ej. fechas 2027, otras universidades).
//  - Un solo llamado final por artículo.
import { p, ul, ol, tabla, nota, caja, a, ext } from './learn/piezas.js';
import { conPlazo } from './learn/plazo.js';
import { crearTema } from './learn/tema.js';
import { llamadoProducto, llamadoGuia } from './learn/cta.js';
import { tarjetaPruebasGratis } from './learn/pruebas-gratis.js';

export const ACTUALIZADO_CAM = '2026-10-31';
const ACTUALIZADO_TXT = 'octubre de 2026';

export const CAMINO = {
  clave: 'camino', nombre: 'Elegir tu camino', corto: 'Camino',
  indice: {
    titulo: 'Elegir tu camino: becas, carrera y opciones',
    descripcion: 'Guías para decidir qué y dónde estudiar: becas federales para prepa y universidad, cómo elegir carrera y qué hacer si no te quedaste en la UNAM.',
    h1: 'Guías para elegir tu camino',
    lead: 'Becas, carrera y plan B, con lo que publican la Coordinación Nacional de Becas, las universidades y el IMCO, y con preguntas para decidir con calma.',
  },
};

// ---------- fuentes (todas revisadas el 31 de octubre de 2026) ----------
const F = {
  becas: { nombre: 'Becas Bienestar Coordinación Nacional (antes Coordinación Nacional de Becas para el Bienestar Benito Juárez): página principal (gob.mx)', url: 'https://www.gob.mx/becasbenitojuarez/' },
  becaMs: { nombre: 'Coordinación Nacional de Becas: Conoce todo sobre la Beca Universal de Educación Media Superior Benito Juárez (actualizada el 14 de septiembre de 2026)', url: 'https://www.gob.mx/becasbenitojuarez/es/articulos/conoce-todo-sobre-la-beca-universal-de-educacion-media-superior-benito-juarez' },
  becaJef: { nombre: 'Coordinación Nacional de Becas: Conoce todo sobre la Beca Jóvenes Escribiendo el Futuro (actualizada en septiembre de 2026)', url: 'https://www.gob.mx/becasbenitojuarez/es/articulos/conoce-todo-sobre-la-beca-jovenes-escribiendo-el-futuro' },
  becaGb: { nombre: 'Coordinación Nacional de Becas: Beca de Transporte «Gertrudis Bocanegra» (actualizada el 23 de septiembre de 2026)', url: 'https://www.gob.mx/becasbenitojuarez/articulos/beca-de-transporte-gertrudis-bocanegra' },
  // Reglas de operación 2027 de las becas federales de prepa y universidad (DOF 29-dic-2026; el anexo con las reglas es un PDF escaneado)
  dofBj: { nombre: 'DOF: Acuerdo 13/12/26, Reglas de Operación del Programa Beca Universal de Educación Media Superior Benito Juárez 2027 (29 de diciembre de 2026)', url: 'https://dof.gob.mx/nota_detalle.php?codigo=5809166&fecha=29/12/2026' },
  dofBjAnexo: { nombre: 'DOF: Anexo del Acuerdo 13/12/26, texto de las Reglas de Operación de la Beca Benito Juárez 2027 (PDF)', url: 'https://dof.gob.mx/2026/SEP/ANEXO_DEL_ACUERDO_13_12_26.pdf' },
  dofJef: { nombre: 'DOF: Acuerdo 14/12/26, Reglas de Operación del Programa Jóvenes Escribiendo el Futuro 2027, con la Beca Gertrudis Bocanegra (29 de diciembre de 2026)', url: 'https://dof.gob.mx/nota_detalle.php?codigo=5809167&fecha=29/12/2026' },
  dofJefAnexo: { nombre: 'DOF: Anexo del Acuerdo 14/12/26, texto de las Reglas de Operación de Jóvenes Escribiendo el Futuro 2027 (PDF)', url: 'https://dof.gob.mx/2026/SEP/ANEXO_DEL_ACUERDO_14_12_26.pdf' },
  dofElisa: { nombre: 'DOF: Acuerdo 18/12/26, Reglas de Operación del Programa de Becas Elisa Acuña 2027 (31 de diciembre de 2026)', url: 'https://dof.gob.mx/nota_detalle.php?codigo=5810090&fecha=31/12/2026' },
  imco: { nombre: 'IMCO: Compara Carreras', url: 'https://comparacarreras.imco.org.mx/' },
  imcoMet: { nombre: 'IMCO: Compara Carreras, metodología (fuentes e indicadores de la edición 2026)', url: 'https://comparacarreras.imco.org.mx/metodologia' },
  unamInstr: { nombre: 'DGAE UNAM: Instructivo del Concurso de Selección Ingreso a Licenciatura 2026', url: 'https://repositorio.dgae.unam.mx/Licenciatura2026/instructivo_licenciatura2026.pdf' },
  unamOferta: { nombre: 'UNAM: Oferta académica de licenciatura por área', url: 'https://oferta.unam.mx/' },
  uam: { nombre: 'UAM: Admisión a licenciatura, Tercer Proceso de Selección 2026', url: 'https://admision.uam.mx/' },
  uacm: { nombre: 'UACM: Convocatoria a Sorteo 2026, extensión del periodo de registro', url: 'https://uacm.edu.mx/publicaciones/2026/6/4/Convocatoriaingreso2026.pdf' },
  lft: { nombre: 'Ley Federal del Trabajo, texto vigente (última reforma DOF 14-05-2026; artículos 22, 22 Bis y 133), Cámara de Diputados', url: 'https://www.diputados.gob.mx/LeyesBiblio/pdf/LFT.pdf' },
  cpeum: { nombre: 'Constitución Política de los Estados Unidos Mexicanos, texto vigente (última reforma DOF 07-10-2026; artículo 123, apartado A, fracción III), Cámara de Diputados', url: 'https://www.diputados.gob.mx/LeyesBiblio/pdf/CPEUM.pdf' },
  empleo: { nombre: 'Portal del Empleo (gobierno de México)', url: 'https://www.empleo.gob.mx/' },
  probepi: { nombre: 'CIESAS: Convocatoria PROBEPI 2026, becas de posgrado para personas indígenas (becas apoyadas por la SECIHTI)', url: 'https://ciesas.edu.mx/wp-content/uploads/2026/04/Convocatoria-Probepi-2026.pdf' },
  fcaMovilidad: { nombre: 'FCA UNAM: Convocatoria de movilidad estudiantil internacional de licenciatura 2027-1', url: 'https://www.fca.unam.mx/docs/avisos/convocatoria_movilidad_intl_2027-1.pdf' },
  secihtiGuia: { nombre: 'SECIHTI: Guía de postulación, Becas de Posgrado en Ciencia y Humanidades en el Extranjero 2026', url: 'https://secihti.mx/wp-content/uploads/2026/03/Guia_Postulacion_BEXT_CYH_2026-20260324T232028.pdf' },
  comexus: { nombre: 'COMEXUS: Convocatoria Fulbright-García Robles, posgrado regular', url: 'https://comexus.org.mx/documentos/becas/ConvocatoriaPosgradoRegular_sitioweb_2026-08-06_H_22-32-12.pdf' },
  ritaReglas: { nombre: 'DOF: Acuerdo 39/12/25, reglas de operación del Programa Beca Universal de Educación Básica Rita Cetina 2026 (31 de diciembre de 2025)', url: 'https://www.dof.gob.mx/nota_detalle.php?codigo=5777733&fecha=31/12/2025' },
  ritaModif: { nombre: 'DOF: Acuerdo 06/07/26, que modifica las reglas de operación de la Beca Rita Cetina 2026 (13 de julio de 2026)', url: 'https://dof.gob.mx/nota_detalle_popup.php?codigo=5793386' },
  ritaSep: { nombre: 'SEP: Boletín 353, arranca el registro para la Beca Rita Cetina para primaria y secundaria (25 de octubre de 2026)', url: 'https://www.gob.mx/sep/prensa/boletin-353-este-lunes-arranca-el-registro-para-obtener-la-beca-rita-cetina-para-primaria-y-secundaria-mario-delgado' },
  ritaBienestar: { nombre: 'Programas para el Bienestar: Beca Rita Cetina (montos, requisitos y documentos del ciclo 2026-2027)', url: 'https://www.programasparaelbienestar.gob.mx/programas/infancias/beca-rita-cetina/' },
  ritaDic: { nombre: 'Programas para el Bienestar: La Beca Rita Cetina cierra el año con depósitos del 15 al 23 de diciembre (14 de diciembre de 2026)', url: 'https://www.programasparaelbienestar.gob.mx/noticias-y-comunicados/noticia/la-beca-rita-cetina-para-secundaria-cierra-el-ano-con-depositos-del-15-al-23-de-diciembre/' },
  ritaPresencial: { nombre: 'Programas para el Bienestar: ¿No registraste a tu hija o hijo a la Beca Rita Cetina? Hazlo presencialmente del 12 al 22 de noviembre (14 de noviembre de 2026)', url: 'https://www.programasparaelbienestar.gob.mx/noticias-y-comunicados/noticia/no-registraste-a-tu-hija-o-hijo-a-la-beca-rita-cetina-hazlo-presencialmente-del-12-al-22-de-noviembre/' },
  ritaFaq: { nombre: 'Coordinación Nacional de Becas para el Bienestar Benito Juárez: ¿Ya eres beneficiaria o beneficiario de una Beca Rita Cetina? Preguntas frecuentes (gob.mx)', url: 'https://www.gob.mx/becasbenitojuarez/es/articulos/ya-eres-beneficiaria-o-beneficiario-de-una-beca-de-educacion-basica-consulta-las-preguntas-frecuentes' },
  condusefBeca: { nombre: 'CONDUSEF, revista Proteja su Dinero: ¿Te dieron una beca? (agosto de 2026)', url: 'https://revista.condusef.gob.mx/credito/2026/08/te-dieron-una-beca/' },
  cff: { nombre: 'Código Fiscal de la Federación, texto vigente (última reforma DOF 09-04-2026; artículo 27), Cámara de Diputados', url: 'https://www.diputados.gob.mx/LeyesBiblio/pdf/CFF.pdf' },
  lss: { nombre: 'Ley del Seguro Social, texto vigente (última reforma DOF 15-01-2026; artículos 12 y 15), Cámara de Diputados', url: 'https://www.diputados.gob.mx/LeyesBiblio/pdf/LSS.pdf' },
  lisr: { nombre: 'Ley del Impuesto sobre la Renta, texto vigente (última reforma DOF 01-04-2024; artículo 99), Cámara de Diputados', url: 'https://www.diputados.gob.mx/LeyesBiblio/pdf/LISR.pdf' },
  satRfcCurp: { nombre: 'SAT: ficha de trámite 3/CFF, solicitud de inscripción en el RFC de personas físicas con CURP', url: 'https://www.sat.gob.mx/gobmx/Paginas/ficha_3_cff.html' },
  satRfcMenores: { nombre: 'SAT: ficha de trámite 160/CFF, inscripción en el RFC de personas físicas menores de edad a partir de los 16 años', url: 'https://www.sat.gob.mx/gobmx/Paginas/ficha_160_cff.html' },
  satCsf: { nombre: 'SAT: Genera tu Constancia de Situación Fiscal (CSF) (gob.mx, 10 de junio de 2025)', url: 'https://www.gob.mx/sat/articulos/genera-tu-constancia-de-situacion-fiscal-csf' },
  imssNss: { nombre: 'IMSS: Homoclave IMSS-02-008, asignación o localización del Número de Seguridad Social', url: 'https://www.gob.mx/imss/articulos/homoclave-imss-02-008' },
  imssSemanas: { nombre: 'IMSS: Homoclave IMSS-02-025-A, constancia de semanas cotizadas', url: 'https://www.gob.mx/imss/articulos/homoclave-imss-02-025-a' },
  imssSemanasPrensa: { nombre: 'IMSS: comunicado, obtén tu constancia de semanas cotizadas en línea (11 de julio de 2025)', url: 'https://www.gob.mx/imss/prensa/el-imss-te-invita-a-obtener-tu-constancia-de-semanas-cotizadas-a-traves-de-sus-servicios-digitales-sin-salir-de-casa' },
  renapo: { nombre: 'RENAPO (Secretaría de Gobernación): consulta e impresión de la CURP', url: 'https://www.gob.mx/curp/' },
  jcfReglas: { nombre: 'DOF: Reglas de Operación del Programa Jóvenes Construyendo el Futuro para el ejercicio fiscal 2026 (STPS, 31 de diciembre de 2025)', url: 'https://dof.gob.mx/nota_detalle.php?codigo=5777674&fecha=31/12/2025' },
  jcfAviso: { nombre: 'STPS: Boletín 114/26, Aviso importante sobre el periodo de registro y postulaciones de Jóvenes Construyendo el Futuro (2 de octubre de 2026)', url: 'https://www.gob.mx/stps/prensa/aviso-importante-436951' },
  jcfPresidencia: { nombre: 'Presidencia de la República: versión estenográfica de la conferencia de prensa del 5 de octubre de 2026', url: 'https://www.gob.mx/presidencia/articulos/version-estenografica-conferencia-de-prensa-de-la-presidenta-claudia-sheinbaum-pardo-del-05-de-octubre-de-2026' },
  jcfFaq: { nombre: 'STPS: Preguntas frecuentes, Jóvenes Construyendo el Futuro', url: 'https://www.gob.mx/stps/articulos/preguntas-frecuentes-jovenes-construyendo-el-futuro' },
  dofJornadaLft: { nombre: 'DOF: Decreto por el que se reforman, adicionan y derogan diversas disposiciones de la Ley Federal del Trabajo, en materia de reducción de la jornada laboral (1 de mayo de 2026)', url: 'https://dof.gob.mx/nota_detalle.php?codigo=5786537&fecha=01/05/2026' },
  dofJornadaCpeum: { nombre: 'DOF: Decreto por el que se reforman las fracciones IV y XI del apartado A del artículo 123 de la Constitución, en materia de reducción de la jornada laboral (3 de marzo de 2026)', url: 'https://dof.gob.mx/nota_detalle.php?codigo=5781417&fecha=03/03/2026' },
  lftJornada: { nombre: 'Ley Federal del Trabajo, texto vigente (última reforma DOF 14-05-2026; artículos 5o., 58 a 69, 71, 132, 177, 178 y 994), Cámara de Diputados', url: 'https://www.diputados.gob.mx/LeyesBiblio/pdf/LFT.pdf' },
  profedet: { nombre: 'PROFEDET: ¿Aún no recibes tu aguinaldo? Acércate a la PROFEDET (orientación y representación gratuitas; 22 de enero de 2024)', url: 'https://www.gob.mx/profedet/articulos/aun-no-recibes-tu-aguinaldo-acercate-a-la-profedet?idiom=es' },
  dofVacaciones: { nombre: 'DOF: Decreto por el que se reforman los artículos 76 y 78 de la Ley Federal del Trabajo, en materia de vacaciones (27 de diciembre de 2022)', url: 'https://dof.gob.mx/nota_detalle.php?codigo=5675889&fecha=27/12/2022' },
  lftVacaciones: { nombre: 'Ley Federal del Trabajo, texto vigente (última reforma DOF 14-05-2026; artículos 74 a 81, 178, 179, 291-F, 334 Bis, 336 Bis, 516 y 994), Cámara de Diputados', url: 'https://www.diputados.gob.mx/LeyesBiblio/pdf/LFT.pdf' },
  lisrPrima: { nombre: 'Ley del Impuesto sobre la Renta, texto vigente (última reforma DOF 01-04-2024; artículo 93, fracción XIV), Cámara de Diputados', url: 'https://www.diputados.gob.mx/LeyesBiblio/pdf/LISR.pdf' },
  profedetVacaciones: { nombre: 'PROFEDET: Persona trabajadora, las vacaciones son tu derecho (23 de julio de 2025)', url: 'https://www.gob.mx/profedet/es/articulos/persona-trabajadora-las-vacaciones-son-tu-derecho?idiom=es' },
  ineAcuerdo: { nombre: 'INE: Acuerdo INE/CG519/2026 del Consejo General, plazos para la actualización del Padrón Electoral y cortes de la Lista Nominal para los procesos electorales federal y locales 2026-2027 (aprobado por unanimidad el 3 de septiembre de 2026)', url: 'https://repositoriodocumental.ine.mx/xmlui/bitstream/handle/123456789/189759/CGex202609-03-ap-4.pdf' },
  ineActa: { nombre: 'INE: Acta de la sesión extraordinaria del Consejo General del 3 de septiembre de 2026 (punto 4, acuerdo INE/CG519/2026)', url: 'https://repositoriodocumental.ine.mx/xmlui/bitstream/handle/123456789/190841/CGex202609-03-Acta.pdf' },
  lgipe: { nombre: 'Ley General de Instituciones y Procedimientos Electorales, texto vigente (última reforma DOF 02-06-2026; artículos 137, 138, 139 y 156), Cámara de Diputados', url: 'https://www.diputados.gob.mx/LeyesBiblio/pdf/LGIPE.pdf' },
  ineDocs: { nombre: 'INE: Documentos para solicitar tu Credencial para Votar', url: 'https://ine.mx/credencial/documentos-necesarios/' },
  ineTramite: { nombre: 'INE: Trámites de la Credencial y Servicios (requisitos y trámite por primera vez)', url: 'https://ine.mx/credencial/tramite-credencial-tipo/' },
  ineFaq: { nombre: 'INE: Preguntas frecuentes sobre la Credencial para Votar', url: 'https://ine.mx/preguntas-frecuentes-credencial-para-votar/' },
  ineSinaloa: { nombre: 'INE, Central Electoral: INE Sinaloa invita a jóvenes a tramitar su primera Credencial para Votar (2 de octubre de 2026)', url: 'https://centralelectoral.ine.mx/2026/10/02/ine-sinaloa-invita-a-jovenes-a-tramitar-su-primera-credencial-para-votar/' },
  lsar: { nombre: 'Ley de los Sistemas de Ahorro para el Retiro, texto vigente (última reforma DOF 14-11-2025; artículos 18, 37-A, 74 y 76), Cámara de Diputados', url: 'https://www.diputados.gob.mx/LeyesBiblio/pdf/LSAR.pdf' },
  consarLocaliza: { nombre: 'CONSAR: ¿No sabes en qué Afore estás? (25 de marzo de 2024)', url: 'https://www.gob.mx/consar/acciones-y-programas/en-que-afore-estoy-56776' },
  consarPrimer: { nombre: 'CONSAR: ¿Es tu primer acercamiento al SAR? (8 de diciembre de 2021)', url: 'https://www.gob.mx/consar/articulos/es-tu-primer-acercamiento-al-sar' },
  consarRegistro: { nombre: 'CONSAR: ¿Cómo me registro en una AFORE? (6 de octubre de 2020)', url: 'https://www.gob.mx/consar/articulos/como-me-registro-en-una-afore' },
  consarTramiteRegistro: { nombre: 'CONSAR: Catálogo de Trámites del SAR, registro de la cuenta individual en una Afore', url: 'https://www.consar.gob.mx/gobmx/aplicativo/catsar/Principal/TramiteExt.aspx?idTramite=4' },
  consarTramiteVoluntario: { nombre: 'CONSAR: Catálogo de Trámites del SAR, depósito de ahorro voluntario', url: 'https://www.consar.gob.mx/gobmx/aplicativo/catsar/Principal/TramiteExt.aspx?idTramite=11' },
  consarComisiones2026: { nombre: 'CONSAR: La Junta de Gobierno autoriza las comisiones de las Afore para 2026 (21 de noviembre de 2025)', url: 'https://www.gob.mx/consar/articulos/junta-de-gobierno-de-la-consar-autoriza-comisiones-de-las-afore-para-2026-413436' },
  consarMaximo2027: { nombre: 'CONSAR: Aviso del máximo al que estarán sujetas las comisiones de las Afore para 2027 (23 de octubre de 2026)', url: 'https://www.gob.mx/consar/articulos/aviso-por-el-cual-la-comision-nacional-del-sistema-de-ahorro-para-el-retiro-da-a-conocer-el-maximo-al-que-estaran-sujetas-las-comisiones-que-cobren-las-afore-para-el-ano-2027' },
  pensionisssteAsignada: { nombre: 'PENSIONISSSTE: ¿Cómo saber en qué Afore estoy si mi cuenta fue asignada por la CONSAR? (24 de marzo de 2026)', url: 'https://www.gob.mx/pensionissste/es/articulos/como-saber-en-que-afore-estoy-si-mi-cuenta-fue-asignada-por-la-consar' },
  // Llave MX (revisadas el 25 de noviembre de 2026)
  llaveLineamientos: { nombre: 'DOF: Lineamientos para la implementación y operación de Llave MX, emitidos por la ATDT (6 de febrero de 2025)', url: 'https://www.dof.gob.mx/nota_detalle.php?codigo=5748515&fecha=06/02/2025' },
  lnetb: { nombre: 'Ley Nacional para Eliminar Trámites Burocráticos, texto vigente (DOF 16-07-2025; artículos 64 a 75), Cámara de Diputados', url: 'https://www.diputados.gob.mx/LeyesBiblio/pdf/LNETB.pdf' },
  llaveManual: { nombre: 'Centro Federal de Conciliación y Registro Laboral: Manual de usuario de SICOLECTIVA, inicio de sesión y creación de cuenta con Llave MX (enero de 2026)', url: 'https://cilab.centrolaboral.gob.mx/wp-content/uploads/2026/01/Manual-LlaveMX-SICOLECTIVA.pdf' },
  bienestarBbj: { nombre: 'Programas para el Bienestar: Así puedes solicitar la Beca Benito Juárez de bachillerato, paso a paso (18 de septiembre de 2026)', url: 'https://www.programasparaelbienestar.gob.mx/noticias-y-comunicados/noticia/asi-puedes-solicitar-la-beca-benito-juarez-de-bachillerato-paso-a-paso/' },
  bienestarJef: { nombre: 'Programas para el Bienestar: Beca Jóvenes Escribiendo el Futuro abre solicitudes, qué necesitas y cómo hacer el trámite (18 de septiembre de 2026)', url: 'https://www.programasparaelbienestar.gob.mx/noticias-y-comunicados/noticia/beca-jovenes-escribiendo-el-futuro-abre-solicitudes-que-necesitas-y-como-hacer-el-tramite/' },
  bienestarRita: { nombre: 'Programas para el Bienestar: Ya inició el registro a la Beca Rita Cetina para primaria y secundaria (26 de octubre de 2026)', url: 'https://www.programasparaelbienestar.gob.mx/noticias-y-comunicados/noticia/ya-inicio-el-registro-a-la-beca-rita-cetina-para-primaria-y-secundaria/' },
  // Cartilla del Servicio Militar Nacional (revisadas el 27 de noviembre de 2026)
  lsm: { nombre: 'Ley del Servicio Militar, texto vigente (última reforma DOF 18-05-2022), Cámara de Diputados', url: 'https://www.diputados.gob.mx/LeyesBiblio/pdf/LSM.pdf' },
  defensaAlistamiento: { nombre: 'Defensa: Alistamiento para obtener la Cartilla de Identidad del Servicio Militar Nacional', url: 'https://www.gob.mx/defensa/documentos/tramita-tu-cartilla-del-s-m-n-alistamiento' },
  defensaRemiso: { nombre: 'Defensa: Si no realizo el trámite de la cartilla en el año que me corresponde, ¿qué tengo que hacer? (28 de noviembre de 2025)', url: 'https://www.gob.mx/defensa/acciones-y-programas/si-no-realizo-el-tramite-de-la-cartilla-en-el-ano-que-me-corresponde-que-tengo-que-hacer' },
  defensaReposicion: { nombre: 'Defensa: Reposición de la Cartilla de Identidad del Servicio Militar Nacional (31 de diciembre de 2025)', url: 'https://www.gob.mx/defensa/documentos/renueva-tu-cartilla-del-s-m-n' },
  defensaFormato: { nombre: 'Defensa: Formato universal para trámites del Servicio Militar Nacional 2026 (requisitos de aplazamiento, reposición y otros trámites)', url: 'https://www.gob.mx/cms/uploads/attachment/file/1047249/Formato_universal_para_tramites_del_SMN_2026.pdf' },
  defensaSorteo: { nombre: 'Defensa: La Secretaría de la Defensa Nacional invita a los jóvenes a participar en el sorteo del Servicio Militar Nacional (7 de noviembre de 2025)', url: 'https://www.gob.mx/defensa/prensa/la-secretaria-de-la-defensa-nacional-invita-a-los-jovenes-a-participar-en-el-sorteo-del-servicio-militar-nacional' },
  sorteoSanCristobal: { nombre: 'Ayuntamiento de San Cristóbal de Las Casas: Realizan sorteo del Servicio Militar Nacional Clase 2008 y remisos (23 de noviembre de 2026)', url: 'https://www.sancristobal.gob.mx/2026/11/23/realizan-sorteo-del-servicio-militar-nacional-clase-2008-y-remisos-en-san-cristobal' },
  sorteoPlaya: { nombre: 'Ayuntamiento de Playa del Carmen: Más de 500 jóvenes participan en el Sorteo del Servicio Militar Nacional, clase 2008 y remisos (22 de noviembre de 2026)', url: 'https://playadelcarmen.gob.mx/mas-de-500-jovenes-de-playa-del-carmen-participan-en-el-sorteo-del-servicio-militar-nacional-clase-2008-y-remisos' },
  // CURP biométrica (revisadas el 29 de noviembre de 2026)
  lgp: { nombre: 'Ley General de Población, texto vigente (última reforma DOF 16-07-2025; artículos 91 a 91 Sexies y 114 Bis), Cámara de Diputados', url: 'https://www.diputados.gob.mx/LeyesBiblio/pdf/LGP.pdf' },
  dofCurp: { nombre: 'DOF: Decreto que reforma la Ley General de Población y la ley en materia de desaparición de personas (16 de julio de 2025)', url: 'https://dof.gob.mx/nota_detalle.php?codigo=5763157&fecha=16/07/2025' },
  segobCurp: { nombre: 'Segob: CURP, derecho para acceder a otros derechos (comunicado 018, 25 de diciembre de 2024)', url: 'https://www.gob.mx/segob/prensa/curp-derecho-para-acceder-a-otros-derechos' },
  renapoFaq: { nombre: 'RENAPO: Preguntas frecuentes sobre la Clave Única de Registro de Población (CURP)', url: 'https://www.gob.mx/segob%7Crenapo/acciones-y-programas/clave-unica-de-registro-de-poblacion-curp-142226' },
  curpSlp: { nombre: 'Dirección del Registro Civil de San Luis Potosí: Ya se puede realizar el trámite de la CURP Biométrica (28 de agosto de 2025)', url: 'https://registrocivil.slp.gob.mx/noticias/2025/8/28/ya-se-puede-realizar-el-tr%C3%A1mite-de-la-curp-biom%C3%A9trica/' },
  curpYucatan: { nombre: 'Gobierno de Yucatán: Yucatán apoya implementación del programa federal de CURP Biométrica (comunicado 26-017, 5 de enero de 2026)', url: 'https://www.yucatan.gob.mx/saladeprensa/ver_nota.php?id=10298' },
  curpChihuahua: { nombre: 'Gobierno de Chihuahua: Arranca en Chihuahua programa piloto de CURP Biométrica (22 de julio de 2026)', url: 'https://www.chihuahua.gob.mx/prensa/arranca-en-chihuahua-programa-piloto-de-curp-biometrica' },
  // Seguro de Salud para Estudiantes del IMSS (revisadas el 1 de diciembre de 2026)
  imssEstudiantes: { nombre: 'IMSS: Seguro de Salud para Estudiantes', url: 'https://www.imss.gob.mx/faq/seguro-estudiantes' },
  imssEstudiantesFaq: { nombre: 'IMSS: Seguro de Salud para Estudiantes, preguntas frecuentes (última actualización 28-01-2016)', url: 'https://www.imss.gob.mx/faq/seguro-estudiantes/pf' },
  imss117: { nombre: 'IMSS: Comunicado 117/2022, Cuenta el IMSS con el Seguro para Estudiantes (10 de marzo de 2022)', url: 'https://www.imss.gob.mx/node/102337' },
  imssUmf: { nombre: 'IMSS: Homoclave IMSS-02-066, Alta en Clínica o UMF (última actualización 09-10-2024)', url: 'https://www.imss.gob.mx/tramites/registro-umf' },
  lssBenef: { nombre: 'Ley del Seguro Social, texto vigente (última reforma DOF 15-01-2026; artículo 84), Cámara de Diputados', url: 'https://www.diputados.gob.mx/LeyesBiblio/pdf/LSS.pdf' },
  unamIngSeguro: { nombre: 'UNAM, Facultad de Ingeniería: Seguro de salud IMSS para estudiantes', url: 'https://escolar.ingenieria.unam.mx/tramites/seguro/' },
  // Renovar la INE que vence en 2026 (revisadas el 3 de diciembre de 2026)
  ineAgs: { nombre: 'INE, Central Electoral: Boletín 009, convoca INE Aguascalientes a renovar Credenciales para Votar que perderán vigencia en 2026 (6 de noviembre de 2026)', url: 'https://centralelectoral.ine.mx/2026/11/06/convoca-ine-aguascalientes-a-renovar-credenciales-para-votar-que-perderan-vigencia-en-2026/' },
  ineAmplia: { nombre: 'INE, Central Electoral: Comunicado 584, amplía INE vigencia de más de 4.2 millones de Credenciales para Votar hasta las elecciones de 2027 (17 de diciembre de 2026)', url: 'https://centralelectoral.ine.mx/2026/12/17/amplia-ine-vigencia-de-mas-de-4-2-millones-de-credenciales-para-votar-hasta-las-elecciones-de-2027/' },
  ineAmpliaTramites: { nombre: 'INE, Central Electoral: INE amplía la vigencia de tu credencial hasta el 6 de junio de 2027 (votar y hacer trámites; 17 de diciembre de 2026)', url: 'https://centralelectoral.ine.mx/2026/12/17/ine-amplia-la-vigencia-de-tu-credencial-hasta-el-6-de-junio-de-2027/' },
  ineResumen17: { nombre: 'INE, Central Electoral: Extienden vigencia de las credenciales 2026 para quienes deseen votar en los comicios 2027, resumen de la sesión del Consejo General (uso como identificación; 17 de diciembre de 2026)', url: 'https://centralelectoral.ine.mx/2026/12/17/extienden-vigencia-de-las-credenciales-2026-para-quienes-deseen-votar-en-los-comicios-2027/' },
  ineDurango: { nombre: 'INE, Central Electoral: Boletín 42, INE Durango llama a renovar las Credenciales para Votar con vigencia 2026 (22 de septiembre de 2026)', url: 'https://centralelectoral.ine.mx/2026/09/22/ine-durango-llama-a-renovar-las-credenciales-para-votar-con-vigencia-2026/' },
  // Rentar un departamento (revisadas el 6 de diciembre de 2026)
  ccfRenta: { nombre: 'Código Civil Federal, texto vigente (última reforma DOF 14-11-2025; artículos 2406, 2412, 2415, 2416, 2425, 2429, 2442 a 2444, 2448-C, 2448-F, 2478, 2480 y 2487), Cámara de Diputados', url: 'https://www.diputados.gob.mx/LeyesBiblio/pdf/CCF.pdf' },
  lfpcInmuebles: { nombre: 'Ley Federal de Protección al Consumidor, texto vigente (última reforma DOF 12-12-2025; artículo 73), Cámara de Diputados', url: 'https://www.diputados.gob.mx/LeyesBiblio/pdf/LFPC.pdf' },
  profecoRenta: { nombre: 'PROFECO, Brújula de compra: Proceso para rentar casa o departamento (30 de noviembre de 2012)', url: 'https://www.gob.mx/profeco/documentos/proceso-para-rentar-casa-o-departamento' },
  profecoRevista428: { nombre: 'PROFECO, Revista del Consumidor 428: vender, comprar o rentar un inmueble (octubre de 2012)', url: 'https://bibliotecadelconsumidor.profeco.gob.mx/media/revistas/RC-428%20Octubre%202012.pdf' },
  condusefRentar: { nombre: 'CONDUSEF: ¿Buscas rentar?, ¡cuídate de un fraude! (17 de julio de 2020)', url: 'https://www.gob.mx/condusef/articulos/97865' },
  gnVictima: { nombre: 'Guardia Nacional, CERT-MX: Recomendaciones en caso de ser víctima de un ciberdelito (2 de julio de 2024)', url: 'https://www.gob.mx/gncertmx/articulos/recomendaciones-en-caso-de-ser-victima-de-un-ciberdelito' },
  // Entrevista de trabajo sin experiencia (revisadas el 9 de diciembre de 2026)
  lftEntrevista: { nombre: 'Ley Federal del Trabajo, texto vigente (última reforma DOF 14-05-2026; artículos 3o., 24, 39-A, 90 y 133, fracciones I, III y XIV), Cámara de Diputados', url: 'https://www.diputados.gob.mx/LeyesBiblio/pdf/LFT.pdf' },
  conasamiMin: { nombre: 'CONASAMI: Tabla de salarios mínimos generales y profesionales 2026 (vigentes desde el 1 de enero de 2026)', url: 'https://www.gob.mx/cms/uploads/attachment/file/1041076/Tabla_de_Salarios_M_nimos_2026.pdf' },
  // Correo formal (revisadas el 10 de diciembre de 2026)
  raeDosPuntos: { nombre: 'Real Academia Española, Diccionario panhispánico de dudas: «dos puntos» (uso tras el saludo de cartas y documentos)', url: 'https://www.rae.es/dpd/dos%20puntos' },
  lftCorreo: { nombre: 'Ley Federal del Trabajo, texto vigente (última reforma DOF 14-05-2026; artículos 42, fracción II; 47, fracción X; 76, 78 y 81), Cámara de Diputados', url: 'https://www.diputados.gob.mx/LeyesBiblio/pdf/LFT.pdf' },
  imssCitt: { nombre: 'IMSS: Norma de Incapacidad Temporal para el Trabajo (clave 2000-B09-001), definición del Certificado de Incapacidad Temporal para el Trabajo', url: 'https://www.imss.gob.mx/sites/all/statics/pdf/manualesynormas/3000-B01-001.pdf' },
  // Cómo estudiar para un examen (revisadas el 11 de diciembre de 2026)
  dunlosky: { nombre: 'Dunlosky, Rawson, Marsh, Nathan y Willingham (2013): Improving Students\' Learning With Effective Learning Techniques, Psychological Science in the Public Interest, 14(1), 4-58', url: 'https://journals.sagepub.com/doi/10.1177/1529100612453266' },
  dunloskyAft: { nombre: 'Dunlosky (2013): Strengthening the Student Toolbox, American Educator, otoño de 2013 (American Federation of Teachers)', url: 'https://www.aft.org/ae/fall2013/dunlosky' },
  imssSueno: { nombre: 'IMSS: infografía Higiene del sueño (horas de sueño recomendadas por edad)', url: 'https://www.imss.gob.mx/sites/all/statics/salud/infografiasl/Higiene-sueno.pdf' },
  nindsSueno: { nombre: 'NINDS, Institutos Nacionales de Salud de Estados Unidos: Brain Basics: Understanding Sleep', url: 'https://www.ninds.nih.gov/health-information/public-education/brain-basics/brain-basics-understanding-sleep' },
  lineaVida: { nombre: 'CONASAMA (Secretaría de Salud): Línea de la Vida 800 911 2000 (23 de octubre de 2025)', url: 'https://www.gob.mx/conasama/articulos/linea-de-la-vida-800-911-2000' },
  // Cómo hablar en público sin nervios (revisadas el 14 de diciembre de 2026)
  brooks: { nombre: 'Brooks (2014): Get excited: reappraising pre-performance anxiety as excitement, Journal of Experimental Psychology: General, 143(3), 1144-58 (resumen en PubMed)', url: 'https://pubmed.ncbi.nlm.nih.gov/24364682/' },
  nimhSocial: { nombre: 'NIMH, Institutos Nacionales de Salud de Estados Unidos: El trastorno de ansiedad social, más allá de la simple timidez (en español)', url: 'https://www.nimh.nih.gov/health/publications/espanol/trastorno-de-ansiedad-social-mas-alla-de-la-simple-timidez' },
  unamHablar: { nombre: 'UNAM Global: Consejos de expertos para perder el miedo a hablar en público (FES Iztacala, 1 de octubre de 2026)', url: 'https://unamglobal.unam.mx/global_revista/consejos-de-expertos-para-perder-el-miedo-a-hablar-en-publico/' },
  imssRelajacion: { nombre: 'IMSS: Boletín 104/2025, Promueve IMSS el uso de técnicas de relajación para mantener el bienestar físico y mental (27 de febrero de 2025)', url: 'https://www.imss.gob.mx/sites/all/statics/i2f_news/IMSS.%20Boletin.%20Promueve%20IMSS%20el%20uso%20de%20t%C3%A9cnicas%20de%20relajaci%C3%B3n%20para%20mantener%20el%20bienestar%20f%C3%ADsico%20y%20mental%5B1%5D.pdf' },
  // Cómo pedir aumento de sueldo (revisadas el 13 de diciembre de 2026)
  lftAumento: { nombre: 'Ley Federal del Trabajo, texto vigente (última reforma DOF 14-05-2026; artículos 47, 51, fracción IV; 52, 57, 85, 86, 90, 133, fracción VII, y 399 Bis), Cámara de Diputados', url: 'https://www.diputados.gob.mx/LeyesBiblio/pdf/LFT.pdf' },
  conasami2027: { nombre: 'CONASAMI: Boletín 09/2026, Salario mínimo aumenta 10.5 % en 2027 y alcanza 10,588 pesos mensuales (7 de diciembre de 2026)', url: 'https://www.gob.mx/conasami/prensa/salario-minimo-aumenta-10-5-en-2027-y-alcanza-10-588-pesos-mensuales-avanza-la-recuperacion-del-poder-adquisitivo-442558' },
  inegiInpc: { nombre: 'INEGI: Boletín de indicador 788/26, Índice Nacional de Precios al Consumidor, noviembre de 2026 (9 de diciembre de 2026)', url: 'https://www.inegi.org.mx/contenidos/saladeprensa/boletines/2026/inpc/inpc_2q2026_12.pdf' },
  // Cómo manejar el estrés académico (revisadas el 16 de diciembre de 2026)
  omsEstres: { nombre: 'OMS: Estrés, preguntas y respuestas (30 de marzo de 2026)', url: 'https://www.who.int/es/news-room/questions-and-answers/item/stress' },
  opsEstres: { nombre: 'OPS/OMS: En tiempos de estrés, haz lo que importa. Una guía ilustrada. Versión adaptada para América Latina (2022)', url: 'https://www.paho.org/es/documentos/tiempos-estres-haz-lo-que-importa-guia-ilustrada-version-adaptada-para-america-latina' },
  omsActividad: { nombre: 'OMS: Actividad física, nota descriptiva (4 de noviembre de 2026)', url: 'https://www.who.int/es/news-room/fact-sheets/detail/physical-activity' },
  imssAdolescentes: { nombre: 'IMSS: Boletín 146/2026, IMSS llama a acompañar a adolescentes en socialización, conformación de identidad e identificar factores de riesgo (19 de marzo de 2026)', url: 'https://www.imss.gob.mx/sites/all/statics/i2f_news/IMSS.%20Bolet%C3%ADn%20146..pdf' },
  // Cómo organizar mi tiempo (revisadas el 19 de diciembre de 2026)
  inegiEnut: { nombre: 'INEGI: Encuesta Nacional sobre Uso del Tiempo (ENUT) 2024, reporte de resultados 29/25 (28 de agosto de 2025)', url: 'https://www.inegi.org.mx/contenidos/saladeprensa/boletines/2025/enut/enut2024_RR.pdf' },
  lftMenores: { nombre: 'Ley Federal del Trabajo, texto vigente (última reforma DOF 14-05-2026; artículos 22 Bis, 177 y 178), Cámara de Diputados', url: 'https://www.diputados.gob.mx/LeyesBiblio/pdf/LFT.pdf' },
  nciPlanes: { nombre: 'Instituto Nacional del Cáncer de Estados Unidos (NCI): Implementation Intentions, por Peter M. Gollwitzer y Paschal Sheeran', url: 'https://cancercontrol.cancer.gov/brp/research/constructs/implementation-intentions' },
  utCelular: { nombre: 'Universidad de Texas en Austin: The mere presence of your smartphone reduces brain power, study shows (26 de junio de 2017), sobre Ward, Duke, Gneezy y Bos, Journal of the Association for Consumer Research', url: 'https://news.utexas.edu/2017/06/26/the-mere-presence-of-your-smartphone-reduces-brain-power' },
  // Cómo dormir mejor (revisadas el 20 de diciembre de 2026)
  cdcSueno: { nombre: 'CDC, Centros para el Control y la Prevención de Enfermedades de Estados Unidos: About Sleep (15 de mayo de 2024)', url: 'https://www.cdc.gov/sleep/about/index.html' },
  nhlbiHabitos: { nombre: 'NHLBI, Institutos Nacionales de Salud de Estados Unidos: Sleep Deprivation and Deficiency, Healthy Sleep Habits (24 de marzo de 2022)', url: 'https://www.nhlbi.nih.gov/health/sleep-deprivation/healthy-sleep-habits' },
  nhlbiInsomnio: { nombre: 'NHLBI, Institutos Nacionales de Salud de Estados Unidos: What Is Insomnia? (24 de marzo de 2022)', url: 'https://www.nhlbi.nih.gov/health/insomnia' },
  // Cómo empezar a correr desde cero (revisadas el 28 de diciembre de 2026)
  nhsC25Plan: { nombre: 'NHS, Servicio Nacional de Salud del Reino Unido: Couch to 5K running plan (plan semana por semana)', url: 'https://www.nhs.uk/better-health/get-active/get-running-with-couch-to-5k/couch-to-5k-running-plan/' },
  nhsC25: { nombre: 'NHS, Servicio Nacional de Salud del Reino Unido: Get running with Couch to 5K', url: 'https://www.nhs.uk/live-well/exercise/running-and-aerobic-exercises/get-running-with-couch-to-5k/' },
  aapCorrer: { nombre: 'HealthyChildren.org, Academia Americana de Pediatría: Correr (consejos para prevenir lesiones)', url: 'https://www.healthychildren.org/Spanish/healthy-living/sports/Paginas/Running.aspx' },
  aapEspinilla: { nombre: 'HealthyChildren.org, Academia Americana de Pediatría: Dolor del periostio (dolor de espinilla)', url: 'https://www.healthychildren.org/Spanish/health-issues/injuries-emergencies/sports-injuries/Paginas/Shin-Pain.aspx' },
  // Menú semanal saludable y económico (revisadas el 30 de diciembre de 2026)
  guiasAlimentarias: { nombre: 'Secretaría de Salud, INSP y UNICEF: Guías Alimentarias Saludables y Sostenibles para la Población Mexicana (2a. edición y revisión 2025)', url: 'https://www.gob.mx/cms/uploads/attachment/file/1030919/GUIASALIMENTARIAS2025C.pdf' },
  dofGuias: { nombre: 'DOF: Aviso mediante el cual se dan a conocer las Guías Alimentarias Saludables y Sostenibles para la Población Mexicana (2 de enero de 2026)', url: 'https://dof.gob.mx/nota_detalle.php?codigo=5777764&fecha=02/01/2026' },
  profecoQqp: { nombre: 'Profeco: Quién es Quién en los Precios (consulta de precios por tienda y ciudad)', url: 'https://qqp.profeco.gob.mx/' },
  medlineHabitos: { nombre: 'MedlinePlus (Biblioteca Nacional de Medicina de Estados Unidos): Cambiar sus hábitos de sueño', url: 'https://medlineplus.gov/spanish/ency/patientinstructions/000757.htm' },
  medlineApnea: { nombre: 'MedlinePlus (Biblioteca Nacional de Medicina de Estados Unidos): Apnea del sueño', url: 'https://medlineplus.gov/spanish/sleepapnea.html' },
  imssDormir: { nombre: 'IMSS: Boletín 131/2025, Dormir bien mejora la salud mental y reduce la probabilidad de padecer enfermedades crónico degenerativas (14 de marzo de 2025)', url: 'https://www.imss.gob.mx/prensa/archivo/202503/131' },
  fdaCafeina: { nombre: 'FDA, Administración de Alimentos y Medicamentos de Estados Unidos: Spilling the Beans: How Much Caffeine is Too Much? (vigente al 28 de agosto de 2024)', url: 'https://www.fda.gov/consumers/consumer-updates/spilling-beans-how-much-caffeine-too-much' },
  drakeCafeina: { nombre: 'Drake, Roehrs, Shambroom y Roth: Caffeine effects on sleep taken 0, 3, or 6 hours before going to bed, Journal of Clinical Sleep Medicine (2013), en PubMed', url: 'https://pubmed.ncbi.nlm.nih.gov/24235903/' },
  scullinLista: { nombre: 'Scullin, Krueger, Ballard, Pruett y Bliwise: The effects of bedtime writing on difficulty falling asleep, Journal of Experimental Psychology: General (2018), en PubMed', url: 'https://pubmed.ncbi.nlm.nih.gov/29058942/' },
  // Días festivos 2027 (revisadas el 22 de diciembre de 2026)
  lftFestivos: { nombre: 'Ley Federal del Trabajo, texto vigente (última reforma DOF 14-05-2026; artículos 73, 74, 75, 178 y 516), Cámara de Diputados', url: 'https://www.diputados.gob.mx/LeyesBiblio/pdf/LFT.pdf' },
  ineEleccion2027: { nombre: 'INE: Proceso Electoral Federal 2026-2027 (la jornada electoral será el 6 de junio de 2027)', url: 'https://ine.mx/voto-y-elecciones/elecciones-2027/' },
  lgipeJornada: { nombre: 'Ley General de Instituciones y Procedimientos Electorales, texto vigente (última reforma DOF 02-06-2026; artículo 22), Cámara de Diputados', url: 'https://www.diputados.gob.mx/LeyesBiblio/pdf/LGIPE.pdf' },
  dofBancos2027: { nombre: 'DOF: Disposiciones de carácter general que señalan los días del año 2027 en que las entidades financieras sujetas a la supervisión de la CNBV deberán cerrar sus puertas y suspender sus operaciones (26 de noviembre de 2026)', url: 'https://dof.gob.mx/nota_detalle.php?codigo=5805364&fecha=26/11/2026' },
  sepCalendario2027: { nombre: 'SEP: Publica SEP Calendario Escolar 2026-2027 para Educación Básica y Normal (15 de julio de 2026)', url: 'https://educacionbasica.sep.gob.mx/publica-sep-calendario-escolar-2026-2027-para-educacion-basica-y-normal/' },
  lftse: { nombre: 'Ley Federal de los Trabajadores al Servicio del Estado, texto vigente (última reforma DOF 15-01-2026; artículo 29), Cámara de Diputados', url: 'https://www.diputados.gob.mx/LeyesBiblio/pdf/LFTSE.pdf' },
  // Cambio de domicilio en la INE (revisadas el 23 de diciembre de 2026)
  ineAvisos: { nombre: 'INE: Avisos de la Credencial para Votar (calendario de trámites para el Proceso Electoral Federal y Local 2026-2027; consultado el 23 de diciembre de 2026)', url: 'https://ine.mx/avisos-credencial-para-votar/' },
  lgipeDomicilio: { nombre: 'Ley General de Instituciones y Procedimientos Electorales, texto vigente (última reforma DOF 02-06-2026; artículos 130, 137, 142 y 155), Cámara de Diputados', url: 'https://www.diputados.gob.mx/LeyesBiblio/pdf/LGIPE.pdf' },
  sepUbbj: { nombre: 'SEP: Boletín 393, Universidades para el Bienestar Benito Juárez (28 de noviembre de 2025)', url: 'https://www.gob.mx/sep/prensa/boletin-393-universidades-para-el-bienestar-benito-juarez-proyecto-que-transforma-la-vida-comunitaria-20-nuevas-sedes-en-2026-secretario' },
  // Rutina de ejercicio en casa para principiantes (revisadas el 24 de diciembre de 2026)
  omsCadaMovimiento: { nombre: 'OMS: Cada movimiento cuenta para mejorar la salud, comunicado sobre las directrices de actividad física y hábitos sedentarios (25 de noviembre de 2020)', url: 'https://www.who.int/es/news/item/25-11-2020-every-move-counts-towards-better-health-says-who' },
  cdcAdultos: { nombre: 'CDC, Centros para el Control y la Prevención de Enfermedades de Estados Unidos: Adult Activity: An Overview (20 de diciembre de 2023)', url: 'https://www.cdc.gov/physical-activity-basics/guidelines/adults.html' },
  cdcIntensidad: { nombre: 'CDC, Centros para el Control y la Prevención de Enfermedades de Estados Unidos: Measuring Physical Activity Intensity (4 de diciembre de 2025)', url: 'https://www.cdc.gov/physical-activity-basics/measuring/index.html' },
  inegiMopradef: { nombre: 'INEGI: Módulo de Práctica Deportiva y Ejercicio Físico (MOPRADEF) 2025, reporte de resultados 4/26 (27 de enero de 2026)', url: 'https://www.inegi.org.mx/contenidos/saladeprensa/boletines/2026/mopradef/mopradef2025_RR.pdf' },
  niddkActivo: { nombre: 'NIDDK, Institutos Nacionales de Salud de Estados Unidos: Cómo mantenerse activo independientemente de su peso', url: 'https://www.niddk.nih.gov/health-information/informacion-de-la-salud/control-de-peso/como-mantenerse-activo-independientemente-peso' },
  nhlbiRiesgos: { nombre: 'NHLBI, Institutos Nacionales de Salud de Estados Unidos: La actividad física y el corazón, riesgos (24 de marzo de 2022)', url: 'https://www.nhlbi.nih.gov/es/salud/corazon/actividad-fisica/riesgos' },
  // Carta poder simple (revisadas el 24 de diciembre de 2026)
  ccfMandato: { nombre: 'Código Civil Federal, texto vigente (última reforma DOF 14-11-2025; artículos 1o., 2546 a 2556 y 2595 a 2598, del mandato), Cámara de Diputados', url: 'https://www.diputados.gob.mx/LeyesBiblio/pdf/CCF.pdf' },
  lfpa19: { nombre: 'Ley Federal de Procedimiento Administrativo, texto vigente (última reforma DOF 14-11-2025; artículo 19), Cámara de Diputados', url: 'https://www.diputados.gob.mx/LeyesBiblio/pdf/LFPA.pdf' },
  cff19: { nombre: 'Código Fiscal de la Federación, texto vigente (última reforma DOF 09-04-2026; artículo 19), Cámara de Diputados', url: 'https://www.diputados.gob.mx/LeyesBiblio/pdf/CFF.pdf' },
  imssVigencia: { nombre: 'IMSS: Constancia de vigencia de derechos para recibir servicio médico (representación legal y trámite en línea)', url: 'https://www.imss.gob.mx/node/1454' },
  inegiUma2026: { nombre: 'INEGI: Unidad de Medida y Actualización (UMA) 2026, comunicado de prensa 1/26 (valores vigentes desde el 1 de febrero de 2026)', url: 'https://www.inegi.org.mx/contenidos/saladeprensa/boletines/2026/uma/uma2026.pdf' },
  dofDesindexacion: { nombre: 'DOF: Decreto por el que se declara reformadas y adicionadas diversas disposiciones de la Constitución, en materia de desindexación del salario mínimo (27 de enero de 2016; artículo tercero transitorio)', url: 'https://dof.gob.mx/nota_detalle_popup.php?codigo=5423663' },
  // Carta de renuncia voluntaria (revisadas el 25 de diciembre de 2026)
  lftRenuncia: { nombre: 'Ley Federal del Trabajo, texto vigente (última reforma DOF 14-05-2026; artículos 32, 33, 53, 79, 80, 87, 132, fracción VIII; 162, 209, 342 y 516), Cámara de Diputados', url: 'https://www.diputados.gob.mx/LeyesBiblio/pdf/LFT.pdf' },
  lssRenuncia: { nombre: 'Ley del Seguro Social, texto vigente (última reforma DOF 15-01-2026; artículos 15, fracción I, y 109), Cámara de Diputados', url: 'https://www.diputados.gob.mx/LeyesBiblio/pdf/LSS.pdf' },
  profedetDespido: { nombre: 'PROFEDET: ¿Qué hacer si te despiden? Profedet defiende tus derechos laborales (26 de septiembre de 2025)', url: 'https://www.gob.mx/profedet/articulos/que-hacer-si-te-despiden-profedet-defiende-tus-derechos-laborales?idiom=es' },
  // Salario mínimo 2027 (revisadas el 25 de diciembre de 2026)
  conasamiDof2027: { nombre: 'CONASAMI: Se publican en el Diario Oficial de la Federación los salarios mínimos vigentes a partir del 1 de enero de 2027 (21 de diciembre de 2026), con la resolución completa', url: 'https://www.gob.mx/conasami/articulos/se-publican-en-el-diario-oficial-de-la-federacion-los-salarios-minimos-vigentes-a-partir-del-1-de-enero-de-2027' },
  conasamiTabla2027: { nombre: 'CONASAMI: Tabla de salarios mínimos generales y profesionales vigentes a partir del 1 de enero de 2027', url: 'https://www.gob.mx/cms/uploads/attachment/file/1119691/Tabla_de_Salarios_Mi_nimos_2027.pdf' },
  lftSalario: { nombre: 'Ley Federal del Trabajo, texto vigente (última reforma DOF 14-05-2026; artículos 69, 83, 85, 87, 90, 97 y 516), Cámara de Diputados', url: 'https://www.diputados.gob.mx/LeyesBiblio/pdf/LFT.pdf' },
  lisrSalario: { nombre: 'Ley del Impuesto sobre la Renta, texto vigente (última reforma DOF 13-11-2026; artículo 96), Cámara de Diputados', url: 'https://www.diputados.gob.mx/LeyesBiblio/pdf/LISR.pdf' },
  lssSalario: { nombre: 'Ley del Seguro Social, texto vigente (última reforma DOF 15-01-2026; artículo 36), Cámara de Diputados', url: 'https://www.diputados.gob.mx/LeyesBiblio/pdf/LSS.pdf' },
  // Cómo dejar de vapear (revisadas el 26 de diciembre de 2026)
  omsDejarTabaco: { nombre: 'OMS: Abandone el tabaco hoy, guía paso a paso para dejar el tabaco y la nicotina (campaña del Día Mundial Sin Tabaco 2026)', url: 'https://www.who.int/es/campaigns/world-no-tobacco-day/2026/quit-today' },
  cdcAbstinencia: { nombre: 'CDC, Centros para el Control y la Prevención de Enfermedades de Estados Unidos: 7 síntomas comunes de abstinencia (12 de septiembre de 2023)', url: 'https://www.cdc.gov/tobacco/campaign/tips/spanish/dejar-fumar/medicamentos/7-sintomas-comunes-de-abstinencia/index.html' },
  cdcDejarVapear: { nombre: 'CDC, Centros para el Control y la Prevención de Enfermedades de Estados Unidos: Vaping and Quitting (15 de mayo de 2024)', url: 'https://www.cdc.gov/tobacco/e-cigarettes/quitting.html' },
  cdcCigElectronicos: { nombre: 'CDC, Centros para el Control y la Prevención de Enfermedades de Estados Unidos: Acerca de los cigarrillos electrónicos', url: 'https://www.cdc.gov/tobacco/basic_information/e-cigarettes/spanish/acerca-de-los-cigarrillos-electronicos.html' },
  imssTabaquismo: { nombre: 'IMSS: Boletín 321/2026, Más de 110 mil personas beneficiadas por el IMSS con servicios preventivos contra el tabaquismo (junio de 2026)', url: 'https://www.imss.gob.mx/node/112661' },
  lgsVapeadores: { nombre: 'Ley General de Salud, texto vigente (última reforma DOF 15-01-2026; artículos 282 Ter, 282 Quater y 282 Quinquies), Cámara de Diputados', url: 'https://www.diputados.gob.mx/LeyesBiblio/pdf/LGS.pdf' },
  // Semanas cotizadas del IMSS (revisadas el 26 de diciembre de 2026)
  imssSemanasTramite: { nombre: 'IMSS: Constancia de semanas cotizadas en el IMSS (IMSS-02-025, modalidad A), requisitos en línea y en ventanilla', url: 'https://www.imss.gob.mx/tramites/imss02025a' },
  imssAclaracion: { nombre: 'IMSS: Constancia de aclaración de semanas cotizadas en el IMSS (IMSS-02-025, modalidad C)', url: 'https://www.imss.gob.mx/node/1476' },
  lssSemanas: { nombre: 'Ley del Seguro Social, texto vigente (última reforma DOF 15-01-2026; artículos 15, 97, 102, 109, 151, 154, 162, 191 y 198, y artículo cuarto transitorio del decreto DOF 16-12-2020), Cámara de Diputados', url: 'https://www.diputados.gob.mx/LeyesBiblio/pdf/LSS.pdf' },
  // Constancia de situación fiscal (revisadas el 27 de diciembre de 2026)
  satCsf2026: { nombre: 'SAT: Obtén tu Constancia de Situación Fiscal en línea o presencial (gob.mx, 5 de noviembre de 2026)', url: 'https://www.gob.mx/sat/articulos/obten-tu-constancia-de-situacion-fiscal-en-linea-o-presencial?idiom=es' },
  satCsfFicha: { nombre: 'SAT: ficha del trámite SAT-2025-271-051-A, Constancia de situación fiscal con Cédula de Identificación Fiscal (Catálogo Nacional de Trámites, actualizada el 23 de diciembre de 2026)', url: 'https://www.gob.mx/public/tramites/detalleTramite.xhtml?homoclave=SAT-2025-271-051-A' },
  satCsfGratis: { nombre: 'SAT: Comunicado 022-2025, Constancia de Situación Fiscal, trámite gratuito que se expide fácilmente (8 de mayo de 2025)', url: 'https://www.gob.mx/sat/prensa/constancia-de-situacion-fiscal-tramite-gratuito-que-se-expide-facilmente-022-2025' },
  satContrasena: { nombre: 'SAT: Lo que debes saber de la contraseña (ficha 7/CFF, en línea, presencial o por SAT ID)', url: 'https://www.gob.mx/cms/uploads/attachment/file/850665/Dato-8_Contrase_a.pdf' },
  // Carta de presentación para empleo (revisadas el 27 de diciembre de 2026)
  uvCartaPresentacion: { nombre: 'Universidad Veracruzana, Bolsa de Trabajo: Cómo escribir una excelente carta de presentación', url: 'https://www.uv.mx/bolsadetrabajo/files/2012/12/Como-escribir-carta-presentacion.pdf' },
  fadPracticas: { nombre: 'Facultad de Artes y Diseño, UNAM: Requisitos para solicitar carta de presentación para realizar prácticas profesionales', url: 'https://fad.unam.mx/wp-content/uploads/2021/02/carta-presentacion-pp.pdf' },
  lftPresentacion: { nombre: 'Ley Federal del Trabajo, texto vigente (última reforma DOF 14-05-2026; artículo 133, fracciones I y III), Cámara de Diputados', url: 'https://www.diputados.gob.mx/LeyesBiblio/pdf/LFT.pdf' },
  // Acta de nacimiento en línea (revisadas el 28 de diciembre de 2026)
  rcActa: { nombre: 'Plataforma Nacional del Registro Civil: Acta de nacimiento en línea, requisitos (Llave MX, CURP o datos del acta, pago en línea; costo por entidad, respuesta inmediata, sin vigencia)', url: 'https://www.miregistrocivil.gob.mx/public/actas/commons/RequisitosTramites.xhtml?idTramite=1' },
  rcCaptura: { nombre: 'Plataforma Nacional del Registro Civil: Captura de registro de acta, requisitos', url: 'https://www.miregistrocivil.gob.mx/public/actas/commons/RequisitosTramites.xhtml?idTramite=4' },
  rcCorreccion: { nombre: 'Plataforma Nacional del Registro Civil: Corrección de registro de acta, requisitos', url: 'https://www.miregistrocivil.gob.mx/public/actas/commons/RequisitosTramites.xhtml?idTramite=5' },
  rcAclaracion: { nombre: 'Plataforma Nacional del Registro Civil: Aclaración administrativa de acta por error o enmienda, requisitos', url: 'https://www.miregistrocivil.gob.mx/public/actas/commons/RequisitosTramites.xhtml?idTramite=6' },
  rcInexistencia: { nombre: 'Plataforma Nacional del Registro Civil: Constancia de inexistencia de acta de nacimiento, requisitos', url: 'https://www.miregistrocivil.gob.mx/public/actas/commons/RequisitosTramites.xhtml?idTramite=7' },
  rcValidez: { nombre: 'Registro Civil (RENAPO): Consulta de validez de acta digital de nacimiento, matrimonio o defunción (eVAR)', url: 'https://cevar.registrocivil.gob.mx/eVAR/ConsultaFolio.jsp' },
  renapoTramites: { nombre: 'RENAPO (Secretaría de Gobernación): trámites y servicios, expedición de la copia certificada del acta de nacimiento en línea y copia certificada autorizada en una oficina consular', url: 'https://www.gob.mx/segob/renapo' },
  // Cómo poner una queja en Profeco (revisadas el 29 de diciembre de 2026)
  lfpcQueja: { nombre: 'Ley Federal de Protección al Consumidor, texto vigente (última reforma DOF 12-12-2025; artículos 5, 77, 79, 81, 92, 99, 105 y 111), Cámara de Diputados', url: 'https://www.diputados.gob.mx/LeyesBiblio/pdf/LFPC.pdf' },
  profecoComoQueja: { nombre: 'PROFECO: Orienta Profeco a las y los consumidores sobre cómo presentar una queja (comunicado, 9 de noviembre de 2024)', url: 'https://www.gob.mx/profeco/prensa/284069' },
  profecoTelcon: { nombre: 'PROFECO: Teléfono del Consumidor (55 5568 8722 y 800 468 8722, horarios, Procitel y Buró comercial)', url: 'https://www.gob.mx/profeco/articulos/telefono-del-consumidor?idiom=es' },
  profecoConciliaexpres: { nombre: 'PROFECO: Conciliaexprés, el mecanismo de intermediación inmediata de Profeco (comunicado, 15 de febrero de 2025)', url: 'https://www.gob.mx/profeco/prensa/conciliaexpres-el-mecanismo-de-intermediacion-inmediata-de-profeco' },
  profecoCanales: { nombre: 'PROFECO: canales de contacto para interponer quejas y denuncias, 38 ODECO y su horario (comunicado, 19 de abril de 2025)', url: 'https://www.gob.mx/profeco/prensa/en-estas-vacaciones-la-profeco-recuerda-sus-canales-de-contacto-para-interponer-quejas-y-denuncias' },
  concilianetInicio: { nombre: 'PROFECO, Concilianet: inicio y aviso del periodo inhábil del 21 de diciembre de 2026 al 5 de enero de 2027', url: 'https://concilianet.profeco.gob.mx/Concilianet/inicio.jsp' },
  concilianetQue: { nombre: 'PROFECO, Concilianet: ¿Qué es Concilianet? (paso a paso, formatos de archivo y plazos de respuesta)', url: 'https://concilianet.profeco.gob.mx/Concilianet/comoconciliar.jsp' },
  concilianetRequisitos: { nombre: 'PROFECO, Concilianet: requisitos (documentos en versión electrónica)', url: 'https://concilianet.profeco.gob.mx/Concilianet/requisitos.jsp' },
  concilianetFaq: { nombre: 'PROFECO, Concilianet: preguntas frecuentes (representante, daños y perjuicios, audiencia y qué pasa si no te conectas)', url: 'https://concilianet.profeco.gob.mx/Concilianet/faq.jsp' },
  concilianetProveedores: { nombre: 'PROFECO, Concilianet: proveedores participantes (servicios y telecomunicaciones)', url: 'https://concilianet.profeco.gob.mx/Concilianet/proveedores_que_concilian.jsp' },
  // INE robada o extraviada (revisadas el 29 de diciembre de 2026)
  ineReporte: { nombre: 'INE: Reporte por robo o extravío de tu Credencial para Votar (INETEL, folio temporal de 30 días naturales y verificación del reporte)', url: 'https://ine.mx/reporte-por-robo-extravio-credencial/' },
  ineFaqRobo: { nombre: 'INE: Preguntas frecuentes sobre la Credencial para Votar (preguntas 2, 8 y 9: robo o extravío, trámite en otro estado y comprobante perdido)', url: 'https://ine.mx/preguntas-frecuentes-credencial-para-votar/' },
  ineDocsRobo: { nombre: 'INE: Documentos para solicitar tu Credencial para Votar (originales, identificaciones aceptadas, comprobante de no más de 3 meses y testigos)', url: 'https://ine.mx/credencial/documentos-necesarios/' },
  ineTramiteRobo: { nombre: 'INE: Trámites de la Credencial y Servicios (reposición por robo o extravío, reimpresión en periodo electoral y trámites gratuitos)', url: 'https://ine.mx/credencial/tramite-credencial-tipo/' },
  ineAvisosRobo: { nombre: 'INE: Avisos de la Credencial para Votar (calendario de trámites del Proceso Electoral Federal y Local 2026-2027; consultado el 29 de diciembre de 2026)', url: 'https://ine.mx/avisos-credencial-para-votar/' },
  condusefIdentidad: { nombre: 'CONDUSEF: ¿Cómo minimizar el riesgo de un posible robo de identidad? (31 de enero de 2020)', url: 'https://www.gob.mx/condusef/es/articulos/como-minimizar-el-riesgo-de-un-posible-robo-de-identidad?idiom=es' },
  lrsicIne: { nombre: 'Ley para Regular las Sociedades de Información Crediticia, texto vigente (última reforma DOF 24-01-2024; Reporte de Crédito Especial gratuito cada 12 meses), Cámara de Diputados', url: 'https://www.diputados.gob.mx/LeyesBiblio/pdf/LRSIC.pdf' },
  // Constancia de vigencia de derechos del IMSS (revisadas el 31 de diciembre de 2026)
  imssVigenciaB: { nombre: 'IMSS: Constancia de vigencia de derechos para recibir servicio médico (IMSS-02-020-B): requisitos, app, ventanilla, horarios y vigencia de un día', url: 'https://www.imss.gob.mx/tramites/imss02020b' },
  imssVigencia347: { nombre: 'IMSS: Boletín 347/2025, Con servicios digitales IMSS facilita obtención de la constancia de vigencia de derechos (14 de julio de 2025)', url: 'https://www.imss.gob.mx/prensa/archivo/202507/347' },
  imssVigenciaForm: { nombre: 'IMSS, servicios digitales: Solicitud de constancia de vigencia de derechos (formulario: CURP, NSS y correo asociado a tu CURP; consultado el 31 de diciembre de 2026)', url: 'https://serviciosdigitales.imss.gob.mx/gestionAsegurados-web-externo/vigencia' },
  lssVigencia: { nombre: 'Ley del Seguro Social, texto vigente (última reforma DOF 15-01-2026; artículos 15, fracción I, 84 y 109), Cámara de Diputados', url: 'https://www.diputados.gob.mx/LeyesBiblio/pdf/LSS.pdf' },
  segobFormatoActa: { nombre: 'SEGOB, Dirección General del RENAPO: Anexo 1, Formato Único del Acta de Nacimiento (diseño, contenido, medidas de seguridad y periodo de transición), publicado por la Cámara de Diputados', url: 'https://www.diputados.gob.mx/documentos/N_Acta_Nacimiento.pdf' },
  // Retiro por desempleo de la Afore (revisadas el 30 de diciembre de 2026)
  consarDesempleoImss: { nombre: 'CONSAR: Catálogo de Trámites del SAR, Retiro Parcial por Desempleo IMSS (requisitos, modalidades A y B, documentos en sucursal y plazo máximo de 15 días hábiles)', url: 'https://www.consar.gob.mx/gobmx/aplicativo/catsar/Principal/TramiteExt.aspx?idTramite=13' },
  consarDesempleoMovil: { nombre: 'CONSAR: Catálogo de Trámites del SAR, Retiro Parcial por Desempleo en AforeMóvil (pasos en la app, trámite gratuito y descuento de semanas)', url: 'https://www.consar.gob.mx/gobmx/aplicativo/catsar/Principal/TramiteExt.aspx?idTramite=14' },
  consarRetirosImss: { nombre: 'CONSAR: Retiros parciales IMSS (desempleo y matrimonio; cita en AforeWeb, Clave Única de Servicio y pago en máximo 5 días hábiles tras validar la solicitud en AforeMóvil)', url: 'https://www.gob.mx/consar/articulos/retiros-parciales-97089' },
  consarDesempleoIssste: { nombre: 'CONSAR: Retiro parcial por desempleo para trabajadores ISSSTE (certificado del ISSSTE desde el día 46 y montos; 7 de agosto de 2015)', url: 'https://www.gob.mx/consar/articulos/retiro-por-desempleo-para-trabajadores-issste?idiom=es' },
  lssDesempleo: { nombre: 'Ley del Seguro Social, texto vigente (última reforma DOF 15-01-2026; artículos 15, fracción I, 109, 191, fracción II, y 198), Cámara de Diputados', url: 'https://www.diputados.gob.mx/LeyesBiblio/pdf/LSS.pdf' },
  inegiUma2026: { nombre: 'INEGI: Unidad de Medida y Actualización 2026 (comunicado 1/26: $117.31 diarios y $3,566.22 mensuales desde el 1 de febrero de 2026)', url: 'https://www.inegi.org.mx/contenidos/saladeprensa/boletines/2026/uma/uma2026.pdf' },
  // Número de seguro social por primera vez (revisadas el 1 de enero de 2027)
  imssNssTramite: { nombre: 'IMSS: Asignación o localización del Número de Seguridad Social (IMSS-02-008): en línea, app IMSS Digital, ventanilla, documentos e identificaciones para menores', url: 'https://www.imss.gob.mx/tramites/imss02008' },
  imssNssForm: { nombre: 'IMSS, servicios digitales: Asignación o localización de NSS (formulario en 3 pasos: CURP y correo, domicilio, finalizar; consultado el 1 de enero de 2027)', url: 'https://serviciosdigitales.imss.gob.mx/gestionAsegurados-web-externo/asignacionNSS' },
  imssNssFaq: { nombre: 'IMSS: Preguntas frecuentes sobre servicios digitales, ¿Cómo obtengo mi NSS?', url: 'https://www.imss.gob.mx/node/95507' },
  imssAltaFaq: { nombre: 'IMSS: Preguntas frecuentes sobre servicios digitales, ¿Cómo darme de alta en el IMSS?', url: 'https://www.imss.gob.mx/faq/como-darme-alta-imss' },
  imssCorreccion: { nombre: 'IMSS: Solicitud de corrección de datos del asegurado (IMSS-02-012): regularizar nombre, CURP o NSS, en línea o en la subdelegación', url: 'https://www.imss.gob.mx/tramites/imss02012' },
  lssNss: { nombre: 'Ley del Seguro Social, texto vigente (última reforma DOF 15-01-2026; artículos 12 y 15, fracción I), Cámara de Diputados', url: 'https://www.diputados.gob.mx/LeyesBiblio/pdf/LSS.pdf' },
};

const S = { becas: 'becas-para-prepa-y-universidad', carrera: 'como-elegir-carrera', unam: 'que-hacer-si-no-te-quedaste-en-la-unam', cv: 'como-hacer-tu-cv-sin-experiencia', carta: 'como-hacer-una-carta-de-motivos-para-una-beca', rita: 'beca-rita-cetina', papeles: 'papeles-para-tu-primer-empleo', jcf: 'jovenes-construyendo-el-futuro', jornada: 'jornada-laboral-40-horas', vacaciones: 'vacaciones-cuantos-dias-te-tocan', ine: 'primera-credencial-ine', afore: 'afore-como-saber-en-cual-estas', llave: 'llave-mx-como-crearla', cartilla: 'cartilla-servicio-militar', curp: 'curp-biometrica', seguro: 'seguro-imss-para-estudiantes', renovarIne: 'renovar-ine-2026', rentar: 'como-rentar-un-departamento', entrevista: 'entrevista-de-trabajo-sin-experiencia', correo: 'como-escribir-un-correo-formal', estudiar: 'como-estudiar-para-un-examen', hablar: 'como-hablar-en-publico-sin-nervios', aumento: 'como-pedir-aumento-de-sueldo', estres: 'como-manejar-el-estres-academico', tiempo: 'como-organizar-mi-tiempo', dormir: 'como-dormir-mejor', festivos: 'dias-festivos-oficiales', ejercicio: 'rutina-de-ejercicio-en-casa-para-principiantes', domicilio: 'cambio-de-domicilio-ine', cartaPoder: 'carta-poder-simple', renuncia: 'carta-de-renuncia-voluntaria', salario: 'salario-minimo', vapear: 'como-dejar-de-vapear', semanas: 'semanas-cotizadas-imss', csf: 'constancia-de-situacion-fiscal', presentacion: 'carta-de-presentacion-para-empleo', correr: 'como-empezar-a-correr-desde-cero', acta: 'acta-de-nacimiento-en-linea', profeco: 'como-poner-una-queja-en-profeco', ineRobada: 'ine-robada-o-extraviada', menu: 'menu-semanal-saludable-y-economico', vigencia: 'constancia-de-vigencia-de-derechos-imss', desempleo: 'retiro-por-desempleo-afore', nss: 'numero-de-seguro-social' };
const r = slug => `/learn/camino/${slug}/`;
// Ejemplo con cifras inventadas (mismo marcado que en Finanzas y en la guía de la jornada)
const ejemplo = (titulo, html) => `<div class="gu-ej"><span class="gu-ej-t">Ejemplo propio de Vorka Learn, con cifras inventadas</span>
<p class="gu-ej-p">${titulo}</p>${html}</div>`;
// Agenda de Brandon Oleynick en Vorka OS (servicios express y mentoria, como en vorka.mx/oleynickhdz/; o = de dónde llegó)
const AGENDA_BRANDON = s => `https://os.vorka.mx/agendar/oleynickhdz?s=${s}&amp;o=learn-cv`;

const LLAMADO = {
  // Test vocacional Vorka (src/tests/): contestar y ver el perfil básico es gratis; el reporte completo es de pago
  practica: llamadoProducto({ etiqueta: 'Test vocacional gratis', producto: 'Test vocacional Vorka', de: 'Orientación vocacional · Vorka México', icono: 'brujula', chip: 'Gratis',
    titulo: '¿Todavía no sabes qué carrera elegir?',
    texto: '48 preguntas, de 8 a 10 minutos, basadas en los seis tipos de intereses de Holland (RIASEC).',
    puntos: ['Al terminar ves gratis tus 3 tipos de interés y tu carrera más afín.', 'Si quieres, el reporte completo trae 20 carreras, el examen que te toca y un plan de 30 días.', 'Para orientadores: se puede usar con todo el grupo.'],
    nota: 'Es orientativo: no es una prueba psicométrica.',
    href: '/test-vocacional/', boton: 'Hacer el test gratis' }),
  simUnam: llamadoProducto({ etiqueta: 'Practica con el simulador', producto: 'Simulador UNAM', de: 'Simulador de práctica · Vorka México', icono: 'palomita',
    titulo: '¿Vas por el siguiente concurso?',
    texto: 'Empieza con tiempo: haz un examen de práctica con el formato del examen de licenciatura.',
    puntos: ['Reactivos originales de las asignaturas de tu área.', 'Un reporte de qué reforzar.', 'Aciertos estimados para ponerte una meta.'],
    nota: 'Es un simulador de práctica; sus aciertos son una estimación para orientar tu estudio.',
    href: '/simulador-unam/', boton: 'Ir al Simulador UNAM' }),
  // Tú en Vorka (/voluntariado/): lo que promete esa página (16 a 29 años, 4 a 8 h por semana, sin costo, constancia y portafolio)
  tuEnVorka: llamadoProducto({ etiqueta: 'Tú en Vorka', producto: 'Tú en Vorka', de: 'Programa para jóvenes · Vorka México', icono: 'personas', chip: 'Sin costo',
    titulo: '¿Quieres experiencia real para tu CV?',
    texto: 'Para jóvenes de 16 a 29 años que quieren aprender construyendo proyectos sociales reales, con mentoría.',
    puntos: ['Áreas como redacción, diseño y redes, eventos y estrategia.', 'De 4 a 8 horas por semana, según tu área.', 'Es sin costo, con constancia y portafolio.', 'Presencial en el Bajío o a distancia desde cualquier parte de México.'],
    href: '/voluntariado/', boton: 'Conoce Tú en Vorka' }),
  // Tú en Vorka para quien espera la reapertura de Jóvenes Construyendo el Futuro (mismos datos que el llamado «tuEnVorka»)
  tuEnVorkaJcf: llamadoProducto({ etiqueta: 'Tú en Vorka', producto: 'Tú en Vorka', de: 'Programa para jóvenes · Vorka México', icono: 'personas', chip: 'Sin costo',
    titulo: '¿Quieres ir sumando experiencia mientras abre el registro?',
    texto: 'Para jóvenes de 16 a 29 años que quieren aprender construyendo proyectos sociales reales, con mentoría.',
    puntos: ['Áreas como redacción, diseño y redes, eventos y estrategia.', 'De 4 a 8 horas por semana, según tu área.', 'Es sin costo, con constancia y portafolio.', 'Presencial en el Bajío o a distancia desde cualquier parte de México.'],
    nota: 'Tú en Vorka es un programa de Vorka México: no es parte de Jóvenes Construyendo el Futuro ni da apoyo económico.',
    href: '/voluntariado/', boton: 'Conoce Tú en Vorka' }),
  // Asesoría y mentoría con Brandon Oleynick (vorka.mx/oleynickhdz/servicios/ y /becas/): sin precios aquí; no garantiza la beca
  brandon: llamadoProducto({ etiqueta: 'Prepara tu beca con Brandon Oleynick', producto: 'Brandon Oleynick', de: 'Mentoría para becas · Vorka México', icono: 'personas', chip: '1:1 por videollamada',
    titulo: '¿Quieres que alguien revise tu carta antes de mandarla?',
    texto: 'Agenda una sesión con Brandon Oleynick, fundador de Vorka México, para preparar tu beca o convocatoria.',
    puntos: ['<b>Asesoría Express</b> (20 minutos): orientación para una beca o convocatoria concreta y retroalimentación directa, con notas de lo acordado.', '<b>Mentoría mensual</b>: plan personalizado, preparación para becas y convocatorias, revisión de tus materiales y WhatsApp directo entre sesiones.', 'Eliges tu horario en línea y te llega el enlace de la videollamada al confirmar.'],
    nota: 'La mentoría no asegura la beca: cada institución decide. Brandon te acompaña a escribir mejor tu carta; no la escribe ni llena nada por ti.',
    href: 'https://os.vorka.mx/agendar/oleynickhdz?s=express&amp;o=learn-carta', boton: 'Agendar Asesoría Express', href2: '/oleynickhdz/becas/', boton2: 'Ver becas que acompaña' }),
  // Test vocacional para familias con hijos en secundaria (paginas-vocacional.js: «¿Sirve si voy en secundaria? Sí…»)
  testFamilia: llamadoProducto({ etiqueta: 'Test vocacional gratis', producto: 'Test vocacional Vorka', de: 'Orientación vocacional · Vorka México', icono: 'brujula', chip: 'Gratis',
    titulo: '¿Tu hija o tu hijo ya va en secundaria?',
    texto: 'El siguiente paso es elegir prepa. El Test vocacional Vorka le ayuda a elegir una prepa o un bachillerato que vaya con sus intereses: 48 preguntas, de 8 a 10 minutos.',
    puntos: ['Al terminar ve gratis sus 3 tipos de interés y su carrera más afín.', 'Le dice si le toca el examen ECOEMS o el de la prepa de la UG.', 'Si quieren, el reporte completo trae 20 carreras, el examen que le toca y un plan de 30 días.'],
    nota: 'Es orientativo: no es una prueba psicométrica.',
    href: '/test-vocacional/', boton: 'Hacer el test gratis' }),
  // Clara (/tienda/clara/) para el primer sueldo: mismos datos de su ficha (src/clara.js) que los llamados de Finanzas
  claraSueldo: llamadoProducto({ etiqueta: 'Organiza tu primer sueldo con Clara', producto: 'Clara', de: 'Finanzas para jóvenes · Vorka México', icono: 'cartera', chip: 'Gratis para empezar',
    titulo: '¿Ya te llegó tu primer sueldo?',
    texto: 'Clara es una app de finanzas para jóvenes desde 15 años: anotas tus gastos y antes de comprar te dice «¿me alcanza?».',
    puntos: ['El resumen de tu mes, para ver a dónde se va lo que ganas.', 'Si tienes tarjeta de crédito, te recuerda el corte y el pago.', 'Con Clara Pro: metas de ahorro con fecha y presupuesto por categoría; pruébalo 7 días sin poner tarjeta.'],
    nota: 'Clara no es un banco, no mueve dinero, no se conecta a tus cuentas y no da asesoría financiera.',
    href: '/tienda/clara/', boton: 'Conoce Clara' }),
  // Clara para quien cobra horas extra o prima dominical: lleva gastos e ingresos (src/clara.js); mismos datos de su ficha
  claraHoras: llamadoProducto({ etiqueta: 'Lleva lo que ganas con Clara', producto: 'Clara', de: 'Finanzas para jóvenes · Vorka México', icono: 'cartera', chip: 'Gratis para empezar',
    titulo: '¿Te pagan horas extra o domingos?',
    texto: 'Clara es una app de finanzas para jóvenes desde 15 años: anotas lo que entra y lo que gastas, y antes de comprar te dice «¿me alcanza?».',
    puntos: ['Registra cada ingreso, también las horas extra y la prima dominical, para ver cuánto ganaste en el mes.', 'El resumen de tu mes, para ver a dónde se va lo que ganas.', 'Con Clara Pro: metas de ahorro con fecha y presupuesto por categoría; pruébalo 7 días sin poner tarjeta.'],
    nota: 'Clara no es un banco, no mueve dinero, no se conecta a tus cuentas y no da asesoría financiera.',
    href: '/tienda/clara/', boton: 'Conoce Clara' }),
  // Clara para planear la prima vacacional y los días libres (mismos datos de su ficha, src/clara.js)
  claraVacaciones: llamadoProducto({ etiqueta: 'Planea tus vacaciones con Clara', producto: 'Clara', de: 'Finanzas para jóvenes · Vorka México', icono: 'cartera', chip: 'Gratis para empezar',
    titulo: '¿Quieres que tus vacaciones no te dejen sin dinero en enero?',
    texto: 'Clara es una app de finanzas para jóvenes desde 15 años: anotas tus gastos y antes de comprar te dice «¿me alcanza?».',
    puntos: ['El resumen de tu mes, para ver a dónde se va lo que ganas.', 'Si tienes tarjeta de crédito, te recuerda el corte y el pago.', 'Con Clara Pro: metas de ahorro con fecha, por ejemplo para tu próximo viaje, y presupuesto por categoría; pruébalo 7 días sin poner tarjeta.'],
    nota: 'Clara no es un banco, no mueve dinero, no se conecta a tus cuentas y no da asesoría financiera.',
    href: '/tienda/clara/', boton: 'Conoce Clara' }),
  // Clara para quien acaba de revisar su Afore: lleva su dinero de hoy (src/clara.js); mismos datos de su ficha. Clara no toca la Afore.
  claraAfore: llamadoProducto({ etiqueta: 'Organiza tu sueldo con Clara', producto: 'Clara', de: 'Finanzas para jóvenes · Vorka México', icono: 'cartera', chip: 'Gratis para empezar',
    titulo: '¿Ya tienes en orden tu retiro y ahora quieres ordenar tu mes?',
    texto: 'Clara es una app de finanzas para jóvenes desde 15 años: anotas tus gastos y antes de comprar te dice «¿me alcanza?».',
    puntos: ['El resumen de tu mes, para ver a dónde se va lo que ganas.', 'Si tienes tarjeta de crédito, te recuerda el corte y el pago.', 'Con Clara Pro: metas de ahorro con fecha y presupuesto por categoría; pruébalo 7 días sin poner tarjeta.'],
    nota: 'Clara no es un banco, no mueve dinero, no se conecta a tus cuentas ni a tu Afore y no da asesoría financiera.',
    href: '/tienda/clara/', boton: 'Conoce Clara' }),
  // Herramienta gratis «Reducir peso» (src/learn/herramientas-nuevas.js): las becas piden archivos de máximo 5 MB
  // Herramienta gratis «Foto para trámites» (src/learn/herramientas-nuevas.js): el alta en la clínica del IMSS pide foto tamaño infantil
  fotoUmf: llamadoProducto({ etiqueta: 'Haz tu foto tamaño infantil', producto: 'Foto para trámites', de: 'Herramienta gratis · Vorka Learn', icono: 'subir', chip: 'Gratis',
    titulo: '¿Te piden foto tamaño infantil para tu clínica?',
    texto: 'Si haces el alta en persona, el IMSS pide una fotografía tamaño infantil. Puedes recortarla a la medida e imprimir varias copias en una hoja.',
    puntos: ['Recorta tu foto a tamaño infantil (2.5 × 3 cm) o a la medida que te pidan.', 'Descarga una hoja carta o de 10 × 15 cm lista para imprimir.', 'Funciona en tu navegador y no pide cuenta; tu foto no se sube a Vorka.'],
    nota: 'Es una herramienta de Vorka México: no está ligada al IMSS ni a tu escuela, no cambia el fondo y no hace el trámite por ti.',
    href: '/learn/herramientas/foto-tramites/', boton: 'Hacer mi foto' }),
  pesoBeca: llamadoProducto({ etiqueta: 'Reduce el peso de tus documentos', producto: 'Reducir peso', de: 'Herramienta gratis · Vorka Learn', icono: 'subir', chip: 'Gratis',
    titulo: '¿Tu comprobante de domicilio pesa más de lo que te piden?',
    texto: 'Ya con tu Llave MX, el siguiente tropiezo suele ser el archivo: los registros de becas de 2026 pidieron PDF, JPG o PNG de máximo 5 MB.',
    puntos: ['Comprime una foto o un PDF para que pese menos de lo que te piden: 2 MB, 1 MB o menos.', 'Funciona en tu navegador y no pide cuenta.', 'Tu archivo se queda en tu dispositivo: no se sube a Vorka.'],
    nota: 'Es una herramienta de Vorka México: no está ligada a Llave MX ni a la Coordinación Nacional de Becas y no hace el registro por ti.',
    href: '/learn/herramientas/reducir-peso/', boton: 'Reducir el peso de un archivo' }),
  // Herramienta gratis «Reducir peso»: la CURP certificada y la identificación se suben en PDF o foto a becas y trámites
  pesoCurp: llamadoProducto({ etiqueta: 'Reduce el peso de tus documentos', producto: 'Reducir peso', de: 'Herramienta gratis · Vorka Learn', icono: 'subir', chip: 'Gratis',
    titulo: '¿Tu CURP o tu identificación escaneada pesa demasiado?',
    texto: 'Muchos registros en línea, como los de las becas de 2026, piden subir documentos en PDF, JPG o PNG de máximo 5 MB.',
    puntos: ['Comprime una foto o un PDF para que pese menos de lo que te piden: 2 MB, 1 MB o menos.', 'Funciona en tu navegador y no pide cuenta.', 'Tu archivo se queda en tu dispositivo: no se sube a Vorka.'],
    nota: 'Es una herramienta de Vorka México: no está ligada a RENAPO ni al Registro Civil, no toma datos biométricos y no hace el registro por ti.',
    href: '/learn/herramientas/reducir-peso/', boton: 'Reducir el peso de un archivo' }),
  // Tú en Vorka para quien acaba de mudarse: conocer gente y proyectos en su nueva ciudad (mismos datos que «tuEnVorka»)
  tuEnVorkaDomicilio: llamadoProducto({ etiqueta: 'Tú en Vorka', producto: 'Tú en Vorka', de: 'Programa para jóvenes · Vorka México', icono: 'personas', chip: 'Sin costo',
    titulo: '¿Te mudaste y todavía no conoces a nadie en tu nueva ciudad?',
    texto: 'Para jóvenes de 16 a 29 años que quieren aprender construyendo proyectos sociales reales, con mentoría.',
    puntos: ['Áreas como redacción, diseño y redes, eventos y estrategia.', 'De 4 a 8 horas por semana, según tu área.', 'Es sin costo, con constancia y portafolio.', 'Presencial en el Bajío o a distancia desde cualquier parte de México.'],
    nota: 'Tú en Vorka es un programa de Vorka México: no tiene relación con el INE ni con ningún partido político, y no hace trámites por ti.',
    href: '/voluntariado/', boton: 'Conoce Tú en Vorka' }),
  // Clara para quien renuncia: que el finiquito y el ahorro alcancen hasta el siguiente sueldo (mismos datos de su ficha, src/clara.js)
  claraRenuncia: llamadoProducto({ etiqueta: 'Que tu dinero alcance con Clara', producto: 'Clara', de: 'Finanzas para jóvenes · Vorka México', icono: 'cartera', chip: 'Gratis para empezar',
    titulo: '¿Te vas y quieres que el dinero te alcance hasta el siguiente sueldo?',
    texto: 'Clara es una app de finanzas para jóvenes desde 15 años: anotas tus gastos y antes de comprar te dice «¿me alcanza?».',
    puntos: ['Registra tu finiquito y cada gasto para ver cuántas semanas te dura.', 'El resumen de tu mes, para ver a dónde se va tu dinero.', 'Con Clara Pro: metas de ahorro con fecha y presupuesto por categoría; pruébalo 7 días sin poner tarjeta.'],
    nota: 'Clara no es un banco, no mueve dinero, no se conecta a tus cuentas y no da asesoría financiera.',
    href: '/tienda/clara/', boton: 'Conoce Clara' }),
  // Clara para quien se muda: llevar la renta y los gastos nuevos del depa (mismos datos de su ficha, src/clara.js)
  claraRenta: llamadoProducto({ etiqueta: 'Lleva tus gastos del depa con Clara', producto: 'Clara', de: 'Finanzas para jóvenes · Vorka México', icono: 'cartera', chip: 'Gratis para empezar',
    titulo: '¿Te vas a mudar y quieres que la renta no te ahogue?',
    texto: 'Clara es una app de finanzas para jóvenes desde 15 años: anotas tus gastos y antes de comprar te dice «¿me alcanza?».',
    puntos: ['El resumen de tu mes, para ver cuánto te queda después de la renta y los servicios.', 'Si tienes tarjeta de crédito, te recuerda el corte y el pago.', 'Con Clara Pro: metas de ahorro con fecha, por ejemplo para juntar tu depósito, y presupuesto por categoría; pruébalo 7 días sin poner tarjeta.'],
    nota: 'Clara no es un banco, no mueve dinero, no se conecta a tus cuentas y no da asesoría financiera.',
    href: '/tienda/clara/', boton: 'Conoce Clara' }),
  // Tú en Vorka para quien prepara su primera entrevista: historias reales que contar (mismos datos que «tuEnVorka»)
  tuEnVorkaEntrevista: llamadoProducto({ etiqueta: 'Tú en Vorka', producto: 'Tú en Vorka', de: 'Programa para jóvenes · Vorka México', icono: 'personas', chip: 'Sin costo',
    titulo: '¿Te faltan historias para contar en tu entrevista?',
    texto: 'Para jóvenes de 16 a 29 años que quieren aprender construyendo proyectos sociales reales, con mentoría.',
    puntos: ['Áreas como redacción, diseño y redes, eventos y estrategia.', 'De 4 a 8 horas por semana, según tu área.', 'Es sin costo, con constancia y portafolio.', 'Presencial en el Bajío o a distancia desde cualquier parte de México.'],
    nota: 'Tú en Vorka es un programa de voluntariado de Vorka México: no es una bolsa de trabajo ni da apoyo económico.',
    href: '/voluntariado/', boton: 'Conoce Tú en Vorka' }),
  // Tú en Vorka para quien aprende a escribir correos formales: el área de redacción (mismos datos que «tuEnVorka»)
  tuEnVorkaCorreo: llamadoProducto({ etiqueta: 'Tú en Vorka', producto: 'Tú en Vorka', de: 'Programa para jóvenes · Vorka México', icono: 'personas', chip: 'Sin costo',
    titulo: '¿Quieres practicar tu redacción en un proyecto real?',
    texto: 'Para jóvenes de 16 a 29 años que quieren aprender construyendo proyectos sociales reales, con mentoría.',
    puntos: ['Áreas como redacción, diseño y redes, eventos y estrategia.', 'De 4 a 8 horas por semana, según tu área.', 'Es sin costo, con constancia y portafolio.', 'Presencial en el Bajío o a distancia desde cualquier parte de México.'],
    nota: 'Tú en Vorka es un programa de voluntariado de Vorka México: no es una bolsa de trabajo ni da apoyo económico.',
    href: '/voluntariado/', boton: 'Conoce Tú en Vorka' }),
  // Simuladores de examen (/tienda/simuladores/) para quien estudia para un examen: practicar con exámenes es la técnica
  // con más evidencia. Sin precio y sin prometer resultados (la ficha de la tienda lista los simuladores a la venta).
  simuladores: llamadoProducto({ etiqueta: 'Simuladores de examen', producto: 'Simuladores de examen', de: 'Simuladores de práctica · Vorka México', icono: 'palomita',
    titulo: '¿Tu examen es de admisión?',
    texto: 'Ponte a prueba con exámenes de práctica con el formato del examen al que vas, que es justo la técnica que más funciona.',
    puntos: ['Para entrar a la prepa o a la universidad: ECOEMS, PAA, UNAM, IPN y más.', 'Práctica con tutor y exámenes completos con reloj.', 'Un plan de estudio con recordatorios.'],
    nota: 'Son simuladores de práctica: no son el examen oficial y no aseguran tu lugar.',
    href: '/tienda/simuladores/', boton: 'Ver los simuladores' }),
  // Los simuladores donde quien lee tiene edad de presentar examen de admisión (17 y 18 años) o está estudiando para uno
  simuladoresEdad: llamadoProducto({ etiqueta: 'Simuladores de examen', producto: 'Simuladores de examen', de: 'Simuladores de práctica · Vorka México', icono: 'palomita',
    titulo: '¿También te toca hacer tu examen de admisión?',
    texto: 'Si este año también buscas entrar a la universidad, practica desde ahora con el formato del examen al que vas.',
    puntos: ['PAA, UNAM, IPN, EXANI-II y EXCOBA, entre otros.', 'Práctica con tutor y exámenes completos con reloj.', 'Antes de comprar puedes probar 10 preguntas gratis.'],
    nota: 'Son simuladores de práctica: no son el examen oficial y no aseguran tu lugar.',
    href: '/tienda/simuladores/', boton: 'Ver los simuladores' }),
  simuladoresPlan: llamadoProducto({ etiqueta: 'Simuladores de examen', producto: 'Simuladores de examen', de: 'Simuladores de práctica · Vorka México', icono: 'palomita',
    titulo: '¿Lo que te preocupa es un examen de admisión?',
    texto: 'Practicar con un examen parecido al real te dice qué ya sabes y qué te falta, para que uses bien las horas que sí tienes.',
    puntos: ['PAA, UNAM, IPN, ECOEMS, EXANI-II y más.', 'Un plan de estudio con recordatorios.', 'Antes de comprar puedes probar 10 preguntas gratis.'],
    nota: 'Son simuladores de práctica: no son el examen oficial y no aseguran tu lugar.',
    href: '/tienda/simuladores/', boton: 'Ver los simuladores' }),
  // Renovar la INE: quien renueva ya pasó de los 26 a 29 años que pide Tú en Vorka; Clara sirve a cualquier edad desde los 15
  claraRenovar: llamadoProducto({ etiqueta: 'Lleva tus fechas de pago con Clara', producto: 'Clara', de: 'Finanzas para jóvenes · Vorka México', icono: 'cartera', chip: 'Gratis para empezar',
    titulo: '¿Se te pasan las fechas? Que no te pase con tu tarjeta',
    texto: 'Clara es una app de finanzas desde los 15 años: anotas tus gastos y antes de comprar te dice «¿me alcanza?».',
    puntos: ['Si tienes tarjeta de crédito, te recuerda el corte y el pago; con 1 tarjeta es gratis.', 'El resumen de tu mes, para ver a dónde se va tu dinero.', 'Con Clara Pro: metas de ahorro con fecha y presupuesto por categoría; pruébalo 7 días sin poner tarjeta.'],
    nota: 'Clara no recuerda ni hace trámites del INE, no es un banco, no mueve dinero, no se conecta a tus cuentas y no da asesoría financiera.',
    href: '/tienda/clara/', boton: 'Conoce Clara' }),
  // Tú en Vorka para quien quiere practicar hablar frente a otros: equipo real y mentoría (mismos datos que «tuEnVorka»)
  tuEnVorkaHablar: llamadoProducto({ etiqueta: 'Tú en Vorka', producto: 'Tú en Vorka', de: 'Programa para jóvenes · Vorka México', icono: 'personas', chip: 'Sin costo',
    titulo: '¿Quieres practicar con un equipo de verdad?',
    texto: 'Para jóvenes de 16 a 29 años que quieren aprender construyendo proyectos sociales reales, con mentoría.',
    puntos: ['Áreas como redacción, diseño y redes, eventos y estrategia.', 'De 4 a 8 horas por semana, según tu área.', 'Es sin costo, con constancia y portafolio.', 'Presencial en el Bajío o a distancia desde cualquier parte de México.'],
    nota: 'Tú en Vorka es un programa de voluntariado de Vorka México: no es un curso de oratoria ni da apoyo económico.',
    href: '/voluntariado/', boton: 'Conoce Tú en Vorka' }),
  // Clara para quien pide (o ya consiguió) un aumento: que el dinero extra tenga destino (mismos datos de su ficha, src/clara.js)
  claraAumento: llamadoProducto({ etiqueta: 'Dale destino a tu aumento con Clara', producto: 'Clara', de: 'Finanzas para jóvenes · Vorka México', icono: 'cartera', chip: 'Gratis para empezar',
    titulo: '¿Quieres que el aumento sí se note a fin de mes?',
    texto: 'Clara es una app de finanzas para jóvenes desde 15 años: anotas tus gastos y antes de comprar te dice «¿me alcanza?».',
    puntos: ['El resumen de tu mes, para ver a dónde se va lo que ganas.', 'Si tienes tarjeta de crédito, te recuerda el corte y el pago.', 'Con Clara Pro: metas de ahorro con fecha y presupuesto por categoría; pruébalo 7 días sin poner tarjeta.'],
    nota: 'Clara no es un banco, no mueve dinero, no se conecta a tus cuentas y no da asesoría financiera.',
    href: '/tienda/clara/', boton: 'Conoce Clara' }),
  // Dormir mejor: la siguiente guía es la de meter tus horas de sueño en un horario semanal que sí se cumple
  // Clara para quien trabaja un día festivo o planea sus puentes (mismos datos de su ficha, src/clara.js)
  claraFestivos: llamadoProducto({ etiqueta: 'Lleva lo que ganas con Clara', producto: 'Clara', de: 'Finanzas para jóvenes · Vorka México', icono: 'cartera', chip: 'Gratis para empezar',
    titulo: '¿Te toca trabajar un festivo o vas a salir en un puente?',
    texto: 'Clara es una app de finanzas para jóvenes desde 15 años: anotas lo que entra y lo que gastas, y antes de comprar te dice «¿me alcanza?».',
    puntos: ['Registra cada ingreso, también el pago del día festivo, para comparar con tu recibo.', 'El resumen de tu mes, para ver a dónde se va lo que ganas.', 'Con Clara Pro: metas de ahorro con fecha, por ejemplo para el próximo puente, y presupuesto por categoría; pruébalo 7 días sin poner tarjeta.'],
    nota: 'Clara no es un banco, no mueve dinero, no se conecta a tus cuentas y no da asesoría financiera.',
    href: '/tienda/clara/', boton: 'Conoce Clara' }),
  dormirTiempo: llamadoGuia({ titulo: '¿Ya sabes a qué hora te vas a dormir?',
    texto: 'Ahora acomoda lo demás alrededor: cuenta tus horas libres y arma en 30 minutos un horario semanal para estudiar, trabajar y descansar.',
    href: r(S.tiempo), boton: 'Lee: cómo organizar mi tiempo' }),
  // Ejercicio en casa: la siguiente guía es la de meter tus bloques de ejercicio en un horario semanal que sí se cumple
  // Carta poder: la siguiente guía es Llave MX, para hacer tú mismo en línea lo que no necesita a nadie más
  cartaPoderLlave: llamadoGuia({ titulo: '¿Y si mejor lo haces tú desde el celular?',
    texto: 'Muchos trámites federales ya se hacen en línea con una sola cuenta. Crea tu Llave MX en unos minutos y te ahorras la carta, los testigos y la vuelta.',
    href: r(S.llave), boton: 'Lee: cómo crear tu Llave MX' }),
  ejercicioTiempo: llamadoGuia({ titulo: '¿Ya sabes en qué horario vas a hacer tu rutina?',
    texto: 'Cuenta tus horas libres y arma en 30 minutos un horario semanal para estudiar, trabajar, moverte y descansar.',
    href: r(S.tiempo), boton: 'Lee: cómo organizar mi tiempo' }),
  // Dejar de vapear: la siguiente guía es la rutina de ejercicio en casa, que ayuda con las ganas y el hambre (CDC)
  vapearEjercicio: llamadoGuia({ titulo: '¿Ya sabes qué hacer cuando te den ganas?',
    texto: 'Moverte ayuda con las ganas y con el hambre de los primeros días. Empieza con 10 minutos al día, sin pesas ni gimnasio, y sube poco a poco.',
    href: r(S.ejercicio), boton: 'Lee: rutina de ejercicio en casa' }),
  // Semanas cotizadas: el siguiente paso es saber en qué Afore estás (ahí se pide el retiro por desempleo y se ve el ahorro)
  semanasAfore: llamadoGuia({ titulo: '¿Ya sabes en qué Afore está tu dinero?',
    texto: 'Tus semanas viven en el IMSS; tu ahorro para el retiro, en una Afore. Localízala con tu NSS en unos minutos y regístrate gratis.',
    href: r(S.afore), boton: 'Lee: cómo saber en qué Afore estás' }),
  // Acta de nacimiento: la corrección y la captura piden subir la identificación y el acta en PDF, JPG o PNG
  pesoActa: llamadoProducto({ etiqueta: 'Reduce el peso de tus documentos', producto: 'Reducir peso', de: 'Herramienta gratis · Vorka Learn', icono: 'subir', chip: 'Gratis',
    titulo: '¿Te piden subir tu acta o tu INE escaneada y el archivo no pasa?',
    texto: 'La captura, la corrección y la aclaración del acta piden subir tu identificación y tu acta en PDF, JPG o PNG.',
    puntos: ['Comprime una foto o un PDF para que pese menos de lo que te piden: 2 MB, 1 MB o menos.', 'Funciona en tu navegador y no pide cuenta.', 'Tu archivo se queda en tu dispositivo: no se sube a Vorka.'],
    nota: 'Es una herramienta de Vorka México: no está ligada a RENAPO ni al Registro Civil y no hace el registro por ti.',
    href: '/learn/herramientas/reducir-peso/', boton: 'Reducir el peso de un archivo' }),
  // Queja en Profeco: Concilianet pide subir la identificación y los comprobantes en versión electrónica (doc, jpg, pdf…)
  pesoProfeco: llamadoProducto({ etiqueta: 'Reduce el peso de tus documentos', producto: 'Reducir peso', de: 'Herramienta gratis · Vorka Learn', icono: 'subir', chip: 'Gratis',
    titulo: '¿Tu ticket o tu INE escaneada no se deja subir?',
    texto: 'Para quejarte en línea tienes que subir tu identificación por ambos lados y tus comprobantes en archivo: foto o PDF.',
    puntos: ['Comprime una foto o un PDF para que pese menos y se suba a la primera.', 'Funciona en tu navegador y no pide cuenta.', 'Tu archivo se queda en tu dispositivo: no se sube a Vorka.'],
    nota: 'Es una herramienta de Vorka México: no está ligada a Profeco y no hace el registro por ti en Concilianet.',
    href: '/learn/herramientas/reducir-peso/', boton: 'Reducir el peso de un archivo' }),
  // INE robada o extraviada: el siguiente paso, si te la robaron, es revisar que nadie haya sacado créditos a tu nombre
  buroIne: llamadoGuia({ titulo: '¿Y si alguien ya usó tu INE para pedir un crédito?',
    texto: 'Pide gratis tu reporte de buró, revisa que todos los créditos sean tuyos y reclama los que no reconozcas con un texto listo.',
    href: '/learn/finanzas/como-saber-si-estoy-en-buro-de-credito/', boton: 'Lee: cómo saber si estoy en buró' }),
  // Vigencia de derechos: el alta de hijos, pareja o padres como beneficiarios en la UMF pide foto tamaño infantil (IMSS-02-066)
  fotoBeneficiario: llamadoProducto({ etiqueta: 'Haz tu foto tamaño infantil', producto: 'Foto para trámites', de: 'Herramienta gratis · Vorka Learn', icono: 'subir', chip: 'Gratis',
    titulo: '¿Vas a registrar a tu hijo, tu pareja o tus papás en el IMSS?',
    texto: 'Para darlos de alta como beneficiarios, el IMSS pide una fotografía tamaño infantil de cada uno. Puedes recortarla a la medida e imprimir varias en una hoja.',
    puntos: ['Recorta la foto a tamaño infantil (2.5 × 3 cm) o a la medida que te pidan.', 'Descarga una hoja carta o de 10 × 15 cm lista para imprimir.', 'Funciona en tu navegador y no pide cuenta; la foto no se sube a Vorka.'],
    nota: 'Es una herramienta de Vorka México: no está ligada al IMSS, no cambia el fondo y no hace el trámite por ti.',
    href: '/learn/herramientas/foto-tramites/', boton: 'Hacer la foto' }),
  // Correr desde cero: el siguiente paso son los 2 días de fuerza que piden los CDC, con la rutina en casa sin pesas
  correrFuerza: llamadoGuia({ titulo: '¿Y los días que no corres?',
    texto: 'Los CDC piden fuerza al menos 2 días a la semana. Con 6 ejercicios sin pesas y 20 minutos fortaleces piernas, cadera y abdomen, lo que más trabaja al correr.',
    href: r(S.ejercicio), boton: 'Lee: rutina de ejercicio en casa' }),
  // Clara para quien arma su menú semanal: presupuesto por categoría para la comida (mismos datos de su ficha, src/clara.js)
  claraSuper: llamadoProducto({ etiqueta: 'Lleva tu gasto del súper con Clara', producto: 'Clara', de: 'Finanzas para jóvenes · Vorka México', icono: 'cartera', chip: 'Gratis para empezar',
    titulo: '¿Quieres saber cuánto se te va en comida cada mes?',
    texto: 'Clara es una app de finanzas para jóvenes desde 15 años: anotas tus gastos y antes de comprar te dice «¿me alcanza?».',
    puntos: ['Anota lo del súper, el mercado y la tienda, y ve cuánto gastas en comida al mes.', 'El resumen de tu mes, para ver a dónde se va tu dinero.', 'Con Clara Pro: presupuesto por categoría, por ejemplo para la comida, y metas de ahorro con fecha; pruébalo 7 días sin poner tarjeta.'],
    nota: 'Clara no es un banco, no mueve dinero, no se conecta a tus cuentas y no da asesoría financiera ni nutricional.',
    href: '/tienda/clara/', boton: 'Conoce Clara' }),
  // Clara para quien se quedó sin trabajo: que el retiro de la Afore (o lo que tenga) le dure hasta el siguiente sueldo
  claraDesempleo: llamadoProducto({ etiqueta: 'Que tu dinero te dure con Clara', producto: 'Clara', de: 'Finanzas para jóvenes · Vorka México', icono: 'cartera', chip: 'Gratis para empezar',
    titulo: '¿Quieres que ese dinero te dure hasta tu siguiente trabajo?',
    texto: 'Clara es una app de finanzas para jóvenes desde 15 años: anotas tus gastos y antes de comprar te dice «¿me alcanza?».',
    puntos: ['Registra lo que te depositó tu Afore y cada gasto para ver cuántas semanas te dura.', 'El resumen de tu mes, para ver a dónde se va tu dinero.', 'Con Clara Pro: metas de ahorro con fecha y presupuesto por categoría; pruébalo 7 días sin poner tarjeta.'],
    nota: 'Clara no es un banco, no mueve dinero, no se conecta a tus cuentas ni a tu Afore y no da asesoría financiera.',
    href: '/tienda/clara/', boton: 'Conoce Clara' }),
  // Tú en Vorka para quien escribe su carta de presentación sin experiencia: ejemplos reales que contar (mismos datos que «tuEnVorka»)
  tuEnVorkaPresentacion: llamadoProducto({ etiqueta: 'Tú en Vorka', producto: 'Tú en Vorka', de: 'Programa para jóvenes · Vorka México', icono: 'personas', chip: 'Sin costo',
    titulo: '¿Te faltan ejemplos para el segundo párrafo?',
    texto: 'Para jóvenes de 16 a 29 años que quieren aprender construyendo proyectos sociales reales, con mentoría.',
    puntos: ['Áreas como redacción, diseño y redes, eventos y estrategia.', 'De 4 a 8 horas por semana, según tu área.', 'Es sin costo, con constancia y portafolio.', 'Presencial en el Bajío o a distancia desde cualquier parte de México.'],
    nota: 'Tú en Vorka es un programa de voluntariado de Vorka México: no es una bolsa de trabajo ni da apoyo económico.',
    href: '/voluntariado/', boton: 'Conoce Tú en Vorka' }),
};

// Plantilla de correo para copiar: asunto en negritas y cada renglón en su párrafo (guía del correo formal)
const correo = (titulo, asunto, renglones) => caja(titulo, p(`<b>Asunto:</b> ${asunto}`) + renglones.map(p).join(''));

// ---------- los artículos ----------
export const ARTICULOS_CAMINO = [
  // =============== 1. Becas ===============
  {
    slug: S.becas, llamado: 'simuladoresPlan', actualizado: '2026-12-31', actualizadoTxt: 'diciembre de 2026',
    titulo: 'Becas para prepa y universidad 2027: montos y requisitos',
    descripcion: 'La Beca Benito Juárez sube a 2,000 pesos en 2027. Revisa si tu prepa o universidad entra (también privadas y en línea), qué juntar y cómo no perder pagos.',
    h1: 'Becas para prepa y universidad 2027: cuánto dan, quién entra y cómo pedirlas',
    lead: 'En 2027 la beca federal de prepa (Benito Juárez) sube a <b>2,000 pesos bimestrales</b>, la de universidad (Jóvenes Escribiendo el Futuro) se queda en <b>5,800</b> y la de transporte Gertrudis Bocanegra sube a <b>2,000</b>. Lo dicen sus reglas de operación, publicadas en el DOF el 29 de diciembre de 2026. Que te toque depende sobre todo de <b>tu escuela</b>: aquí ves cómo revisarlo en cinco minutos y qué papeles tener listos antes del próximo registro.',
    secciones: [
      { h2: '¿Qué becas hay para prepa y universidad en 2027?', html: caja('Lo esencial', ul([
          'Prepa: <b>2,000 pesos cada bimestre</b>, hasta 5 pagos en 2027 y un máximo de 40 meses en total.',
          'Universidad: <b>5,800 pesos</b> si tu escuela es prioritaria; <b>2,000</b> (Gertrudis Bocanegra) si es pública escolarizada y no prioritaria.',
          'Lo primero es buscar tu escuela con su <b>CCT</b> en el Buscador de Escuelas: ahí ves si entra.',
          'Al 31 de diciembre de 2026 todavía no hay fecha del siguiente registro. Junta hoy tus papeles para no correr.',
        ]))
        + p('Las tres becas las da <b>Becas Bienestar Coordinación Nacional</b>, el nuevo nombre de la Coordinación Nacional de Becas Benito Juárez desde julio de 2026. Esto dicen sus reglas de operación 2027:')
        + tabla(['Beca', 'Para quién', 'Cuánto da en 2027', 'Máximo'], [
          ['Beca Universal de Educación Media Superior Benito Juárez', 'Prepa, bachillerato o profesional técnico bachiller, hasta <b>25 años</b> cumplidos al 31 de diciembre de 2026.', '<b>$2,000 bimestrales</b>, hasta 5 bimestres en 2027.', '40 meses'],
          ['Beca Jóvenes Escribiendo el Futuro', 'Licenciatura, TSU o profesional asociado escolarizado en una escuela pública <b>prioritaria</b>, hasta <b>29 años</b>.', '<b>$5,800 bimestrales</b>, hasta 5 bimestres en 2027.', '45 meses (más en medicina y enfermería)'],
          ['Beca Gertrudis Bocanegra', 'Licenciatura, TSU o profesional asociado escolarizado en una escuela pública <b>no prioritaria</b> («susceptible de atención»), hasta <b>29 años</b>.', '<b>$2,000 bimestrales</b>, hasta 5 bimestres en 2027.', '45 meses'],
        ], 'En Jóvenes Escribiendo el Futuro, licenciatura en medicina llega a 55 meses; medicina y enfermería en las Universidades para el Bienestar Benito Juárez García, a 65 y 50 meses. Ninguna se puede juntar con otra beca federal para lo mismo.')
        + p(`Si tienes hermanos en primaria o secundaria, su beca es otra: la explicamos en ${a(r(S.rita), 'Beca Rita Cetina: cuánto da y cuándo pagan')}.`) },

      { h2: '¿Cuánto da la Beca Benito Juárez en 2027?', html: p('Las reglas 2027 fijan <b>2,000 pesos por bimestre</b> (antes eran 1,900). Se paga en bimestres del ciclo escolar, hasta 5 en el año, y nadie la recibe más de <b>40 meses</b>.')
        + ejemplo('Cuánto junta Dani en un año de prepa', ul([
          'Dani, 16 años, estudia en un CBTIS de León y recibe los 5 pagos de 2027.',
          '<b>5 × 2,000 = 10,000 pesos</b> en el año.',
          'Si guarda 500 de cada pago para inscripción y útiles, en diciembre tiene <b>2,500 pesos</b> apartados sin pedir prestado.',
        ]) + p('En universidad, con Jóvenes Escribiendo el Futuro, los mismos 5 pagos serían <b>5 × 5,800 = 29,000 pesos</b> en el año.'))
        + nota('Los montos de años futuros los fijan las reglas de cada año: no supongas que se quedan igual.') },

      { h2: '¿Hay becas para preparatoria privada, abierta o en línea?', html: p('Sí puede haber, y casi nadie lo explica bien. Las reglas 2027 de la Beca Benito Juárez clasifican cada escuela en tres grupos. Primero se da la beca en las <b>prioritarias</b>; si queda presupuesto, sigue con las <b>susceptibles de atención</b>.')
        + tabla(['Tu escuela', '¿Entra a la Beca Benito Juárez?'], [
          ['Prepa pública escolarizada o mixta', '<b>Sí</b>: es escuela prioritaria.'],
          ['Telebachillerato', '<b>Sí</b>: es escuela prioritaria.'],
          ['Prepa privada escolarizada', '<b>Solo si está en el listado</b> de escuelas privadas autorizadas, y depende de que alcance el presupuesto.'],
          ['Prepa pública abierta o en línea (no escolarizada)', '<b>Puede</b>, si aprobaste al menos <b>dos módulos o materias</b> en los seis meses antes de que tu escuela reporte la matrícula. También depende del presupuesto.'],
          ['Centro de Atención para Estudiantes con Discapacidad', '<b>Puede</b>: es susceptible de atención.'],
          ['Cualquier otra (por ejemplo, privada fuera del listado)', '<b>No</b>: no participa en la selección.'],
        ])
        + p('En universidad es más estricto: las reglas de Jóvenes Escribiendo el Futuro dejan fuera a las escuelas <b>privadas</b> y a las públicas <b>mixtas o no escolarizadas</b>. Si estudias en una privada, pregunta en servicios escolares por las becas de la propia escuela y por las de tu estado.') },

      { h2: '¿Cómo saber si mi escuela tiene beca?', html: p('Te toma cinco minutos y te dice si vale la pena preparar todo:')
        + ol([
          ['Consigue la CCT de tu escuela', 'Es la Clave de Centro de Trabajo. Viene en tu credencial o en tu boleta, o te la dan en control escolar.'],
          ['Entra al Buscador de Escuelas', `Está en ${ext('https://buscador.becasbienestar.gob.mx/', 'buscador.becasbienestar.gob.mx')}, la dirección que dan las reglas 2027.`],
          ['Lee cómo está clasificada', '«Prioritaria» o «susceptible de atención» quiere decir que sí participa. «No susceptible de atención» quiere decir que esa beca no aplica en tu escuela.'],
          ['Pregunta quién es el enlace de becas', 'Cada escuela tiene un enlace que reporta la matrícula a Becas Bienestar. Si tu escuela no te reporta, no avanzas.'],
        ])
        + caja('Mensaje para mandar a control escolar', [
          'Hola, buen día. Soy [tu nombre], de [grado y grupo], matrícula [número].',
          'Quiero solicitar la beca federal [Benito Juárez / Jóvenes Escribiendo el Futuro / Gertrudis Bocanegra] en el próximo registro. ¿Me pueden confirmar la CCT de la escuela y quién es el enlace de becas?',
          'También quiero saber si la escuela ya está reportando la matrícula a Becas Bienestar y si debo entregar algún documento aquí.',
          'Muchas gracias. [Tu nombre y teléfono]',
        ].map(p).join('')) },

      { h2: '¿Cuándo es el registro de la Beca Benito Juárez 2027?', html: p('Al 31 de diciembre de 2026 <b>no hay fecha oficial</b>. Las reglas 2027 dicen que Becas Bienestar publica un <b>Comunicado de Inicio cada semestre</b>, con los requisitos y la plataforma para registrarte. Desconfía de cualquier página que hoy te dé fechas «confirmadas».')
        + p('Como referencia, estos fueron los registros del ciclo 2026-2027, según las fichas oficiales:')
        + tabla(['Beca', 'Registro de 2026'], [
          ['Benito Juárez (prepa)', 'Del 17 al 30 de septiembre, en becabenitojuarez.gob.mx.'],
          ['Jóvenes Escribiendo el Futuro', 'Del 18 al 30 de septiembre, en becajovenesescribiendoelfuturo.gob.mx.'],
          ['Gertrudis Bocanegra', 'Del 21 de septiembre al 9 de octubre.'],
        ], 'Duraron de dos a tres semanas. Si no alcanzaste a registrarte, las reglas te dejan pedirla en el siguiente procedimiento, siempre que tu escuela participe.')
        + p('Consejo nuestro: revisa cada semana gob.mx/becasbenitojuarez y las redes oficiales de Becas Benito Juárez, y pregunta en tu escuela si ya llegó el comunicado.') },

      { h2: '¿Qué necesito para registrarme a la beca?', html: p('Esta es la lista del Anexo 3 de las reglas 2027. Guárdala y ve marcando:')
        + ul([
          '<b>CURP certificada</b> tuya y, si eres menor de edad, la de tu mamá, papá o tutor. Si no está certificada, la ficha oficial indica ir al Registro Civil.',
          '<b>Nombre y CCT</b> de tu escuela.',
          'Un <b>correo y un teléfono</b> que sí revises. Las reglas te piden darlos y mantenerlos al día.',
          '<b>Identificación oficial</b> vigente: credencial para votar, pasaporte, cartilla del Servicio Militar, matrícula consular, Tarjeta Única de Identidad Militar o documento migratorio. Si eres menor, la de quien te representa.',
          '<b>Comprobante de domicilio</b>: luz, teléfono fijo, internet o estado de cuenta de máximo <b>3 meses</b>; constancia de residencia de máximo <b>6 meses</b>; o gas, agua o predial de máximo <b>1 año</b>.',
        ])
        + p(`En 2026 el registro también pidió una cuenta <b>Llave MX</b>; créala desde ahora con ${a(r(S.llave), 'nuestra guía de Llave MX')}. Y si tu comprobante escaneado pesa demasiado (la ficha 2026 pedía máximo 3 MB), achícalo con la herramienta gratis para ${a('/learn/herramientas/reducir-peso/', 'reducir el peso de un archivo')}.`) },

      { h2: '¿Por qué te pueden dar de baja o hacerte perder un pago?', html: p('Las reglas 2027 enlistan las causas de baja. Las que más le pasan a un estudiante:')
        + tabla(['Lo que pasa', 'Cómo evitarlo'], [
          ['Tu escuela reporta que dejaste de estudiar', 'Si te vas a cambiar de escuela, pregunta antes en control escolar cómo queda tu registro.'],
          ['En prepa abierta o en línea, no aprobaste dos módulos en seis meses', 'Lleva un ritmo de al menos un módulo cada tres meses.'],
          ['Tienes otra beca federal para lo mismo', 'Elige una: si te detectan en dos padrones, te dan de baja.'],
          ['Ya cobraste los 40 meses o terminaste la prepa', 'Es el final normal: la de universidad es otra beca y se pide aparte.'],
          ['No cobraste un pago', 'Tienes hasta <b>las dos emisiones siguientes</b> para cobrarlo; después el dinero se regresa a la Tesorería.'],
        ])
        + caja('Nadie te «mete» a la beca', p('El trámite es gratis. Si alguien te pide dinero para registrarte o para «liberar» un pago, es fraude. Las dudas se resuelven en las oficinas de Becas Bienestar o en el <b>079</b>, gratis, las 24 horas.')) },

      { h2: '¿Qué hago si no me salió la beca?', html: ol([
          ['Revisa tu resultado', 'Las reglas indican el Buscador de Folios, en el mismo buscador.becasbienestar.gob.mx.'],
          ['Pide una aclaración', 'En una oficina de Becas Bienestar o al 079. Tienen hasta 3 meses para responderte; lleva tus documentos completos para que no te pidan corregir.'],
          ['Revisa tu escuela', 'Si salió «no susceptible de atención», esa beca no aplica ahí. Si es otra causa, pregunta al enlace si te reportaron bien.'],
          ['Prepárate para el siguiente registro', 'Quien no alcanzó a registrarse o no cumplió puede pedirla en el siguiente procedimiento, si su escuela participa.'],
        ])
        + p(`Mientras, busca otras: tu estado, tu municipio y tu escuela pueden tener becas propias, y para posgrado o titulación existe el Programa de Becas Elisa Acuña, cuyas reglas 2027 salieron en el DOF el 31 de diciembre de 2026. Para las que piden escribir por qué la mereces, usa ${a(r(S.carta), 'cómo hacer una carta de motivos para una beca')}.`) },
    ],
    faq: [
      { p: '¿Cuánto da la beca Benito Juárez en 2027?', r: 'Según sus reglas de operación 2027, publicadas en el DOF el 29 de diciembre de 2026, 2,000 pesos bimestrales, hasta 5 bimestres en 2027 y hasta 40 meses en total por estudiante.' },
      { p: '¿Hay becas para preparatoria privada?', r: 'Puede haber. Las reglas 2027 de la Beca Benito Juárez incluyen como escuelas susceptibles de atención a las prepas privadas escolarizadas que estén en el listado de escuelas autorizadas, aunque primero se atiende a las escuelas prioritarias. Busca la tuya con su CCT en el Buscador de Escuelas.' },
      { p: '¿La beca Benito Juárez es para prepa abierta o en línea?', r: 'Las prepas públicas no escolarizadas pueden participar si el estudiante aprobó al menos dos módulos o materias en los seis meses previos al reporte de la matrícula, y siempre que alcance el presupuesto.' },
      { p: '¿Qué becas hay para universitarios en 2027?', r: 'Jóvenes Escribiendo el Futuro, de 5,800 pesos bimestrales, para escuelas públicas prioritarias, y Gertrudis Bocanegra, de 2,000 pesos bimestrales, para el resto de las escuelas públicas escolarizadas. Las dos son para estudiantes de hasta 29 años y no aplican en universidades privadas.' },
      { p: '¿Cuándo es el registro de la beca Benito Juárez 2027?', r: 'Al 31 de diciembre de 2026 no hay fecha oficial. Las reglas 2027 dicen que Becas Bienestar publica un Comunicado de Inicio cada semestre. En 2026 el registro de prepa fue del 17 al 30 de septiembre.' },
      { p: '¿Necesito Llave MX para pedir la beca?', r: 'En el registro de 2026, las fichas de las tres becas pidieron una cuenta Llave MX y una CURP certificada. Conviene crearla antes de que abra el siguiente registro.' },
    ],
    fuentes: [F.dofBj, F.dofBjAnexo, F.dofJef, F.dofJefAnexo, F.becas, F.becaMs, F.becaJef, F.becaGb, F.dofElisa],
    relacionadas: [S.carrera, S.unam],
  },

  // =============== 2. Elegir carrera ===============
  {
    slug: S.carrera, llamado: 'practica',
    titulo: 'Cómo elegir carrera: un método práctico',
    descripcion: 'Un método en cinco pasos para elegir carrera: tus intereses, tus habilidades, el empleo y salario de cada carrera con datos del IMCO y dónde estudiarla.',
    h1: 'Cómo elegir carrera: un método práctico en cinco pasos',
    lead: 'No hay una carrera perfecta, pero sí formas de decidir mejor que «la que estudió mi primo». Este método junta lo que te gusta, lo que se te da y lo que dicen los datos de empleo, y termina con preguntas para que decidas tú.',
    secciones: [
      { h2: 'Paso 1: tus intereses', html: p('Esto es consejo nuestro. Durante una semana, anota:')
        + ul([
          '<b>Qué haces sin que nadie te lo pida</b>: arreglar cosas, dibujar, organizar, explicar, investigar, cuidar a alguien.',
          '<b>Qué temas buscas por tu cuenta</b> en internet o en videos.',
          '<b>Qué clases se te pasan rápido</b>, aunque no sean en las que mejor te va.',
        ])
        + p('Busca el patrón: ¿te jalan más las personas, los datos, las cosas o las ideas? Ese patrón señala familias de carreras, no una sola.') },
      { h2: 'Paso 2: tus habilidades', html: p('Interés y habilidad no siempre coinciden, y está bien: una habilidad se entrena. Pero conviene saber dónde estás. Consejo nuestro:')
        + ul([
          'Revisa tus calificaciones de los últimos dos años por materia, no solo el promedio.',
          'Pregunta a dos profesores qué ven que se te da bien.',
          'Mira las materias de los primeros semestres de las carreras que te interesan: si traen mucho cálculo, mucha lectura o mucho laboratorio, pregúntate si estás dispuesto a trabajar en eso.',
        ]) },
      { h2: 'Paso 3: el trabajo y el salario, con datos', html: p(`El Instituto Mexicano para la Competitividad (IMCO) publica ${ext('https://comparacarreras.imco.org.mx/', 'Compara Carreras')}, una herramienta gratuita con información de más de 60 carreras universitarias, licenciaturas y técnicas (TSU). Según su metodología, la edición 2026 usa:`)
        + ul([
          'La <b>Encuesta Nacional de Ocupación y Empleo (ENOE) del INEGI</b>: el segundo, tercero y cuarto trimestres de 2025 y el primero de 2026.',
          'Los anuarios de educación superior de la <b>ANUIES</b>, ciclo 2024-2025, para matrícula, egreso, lugares y solicitudes.',
          'La <b>ENIGH 2024</b> del INEGI, para ajustar el subreporte de ingresos.',
        ])
        + tabla(['Indicador', 'Qué te dice'], [
          ['Salario promedio mensual', 'Cuánto ganan, en promedio, las personas de esa carrera.'],
          ['Tasa de ocupación y de desempleo', 'Cuántas de las que buscan trabajo lo tienen.'],
          ['Tasa de informalidad', 'Cuántas trabajan en un empleo no amparado por el marco legal (sin prestaciones, por ejemplo).'],
          ['Porcentaje de aceptación', 'En universidades públicas, cuántos de los que piden lugar entran.'],
          ['Retorno de la inversión', 'En cuánto tiempo se recupera lo que cuesta estudiarla.'],
        ], 'Definiciones tomadas de la metodología de Compara Carreras del IMCO.')
        + caja('Léelo con cuidado', p('La misma metodología advierte límites: los salarios se ajustan por subreporte (es un supuesto, no un dato observado), el retorno de inversión no distingue universidades públicas de privadas, y solo se publican las carreras con suficientes datos. Úsalo para comparar familias de carreras, no para predecir cuánto vas a ganar tú.')) },
      { h2: 'Paso 4: dónde se estudia y cómo se entra', html: p(`Una carrera con buen panorama no te sirve si no hay dónde estudiarla o si el ingreso es casi imposible para ti este año. Revisa la oferta de cada universidad; por ejemplo, la de la UNAM está en ${ext('https://oferta.unam.mx/', 'oferta.unam.mx')}.`)
        + p('El instructivo del concurso de licenciatura 2026 de la UNAM pide revisar las características de la carrera antes de registrarte, porque hay carreras <b>de muy alta demanda</b>, <b>de ingreso indirecto</b> y otras <b>con requisitos previos</b>, como dominio de un idioma, entrevistas o conocimientos de matemáticas. Además, algunas carreras de la UNAM se imparten también en las modalidades <b>abierta y a distancia</b>.')
        + p(`Si vas a presentar examen, revisa también ${a('/learn/unam/examen-unam-por-area/', 'qué viene en el examen de la UNAM según tu área')} o ${a('/learn/paa/que-es-la-paa/', 'qué es la PAA')}.`) },
      { h2: 'Paso 5: pruébala antes de decidir', html: p('Esto es consejo nuestro:')
        + ol([
          ['Platica con alguien que la estudia', 'Y con alguien que ya trabaja de eso. Pregúntales qué hacen en un día normal.'],
          ['Revisa el plan de estudios completo', 'No solo el nombre: las materias de los ocho o diez semestres.'],
          ['Haz una prueba corta', 'Un curso en línea gratuito, un taller o un fin de semana ayudando en algo relacionado.'],
        ])
        + nota(`Si eres orientadora u orientador y quieres trabajar este método con tu grupo, mira ${a('/test-vocacional/escuelas/', 'cómo usar el Test vocacional Vorka en tu escuela')}.`) },
      { h2: 'Preguntas para hacerte antes de elegir', html: ul([
          '¿Me imagino haciendo esto en un día normal, no solo en lo emocionante?',
          '¿Las materias de los primeros semestres me retan o me ahogan?',
          '¿Qué dicen los datos de empleo e informalidad de esta carrera?',
          '¿Dónde la puedo estudiar y qué tan difícil es entrar este año?',
          '¿Cuánto me cuesta estudiarla (transporte, materiales, tiempo) y cómo la voy a sostener?',
          '¿Hay una carrera cercana con la que podría llegar a lo mismo?',
          '¿Estoy eligiendo yo, o estoy eligiendo lo que esperan de mí?',
        ]) },
    ],
    faq: [
      { p: '¿Dónde veo cuánto gana cada carrera en México?', r: 'En Compara Carreras del IMCO. Su edición 2026 usa la ENOE del INEGI (del segundo trimestre de 2025 al primero de 2026) y muestra, entre otros, salario promedio mensual, tasa de ocupación e informalidad por carrera.' },
      { p: '¿Qué hago si me gustan dos carreras muy distintas?', r: 'Como consejo nuestro: compara las materias de los primeros semestres, platica con alguien de cada una y revisa sus datos de empleo. Si sigues en empate, elige la que te deje más puertas abiertas para cambiar después.' },
      { p: '¿Qué es una carrera de ingreso indirecto en la UNAM?', r: 'El instructivo de licenciatura 2026 de la UNAM distingue carreras de muy alta demanda, de ingreso indirecto y con requisitos previos. Revisa en la oferta de la UNAM y en la página de la facultad cómo se entra a la que te interesa.' },
    ],
    fuentes: [F.imco, F.imcoMet, F.unamInstr, F.unamOferta],
    relacionadas: [S.becas, S.unam],
  },

  // =============== 3. Plan B ===============
  {
    slug: S.unam, llamado: 'simUnam',
    titulo: 'Qué hacer si no te quedaste en la UNAM',
    descripcion: 'Si no te quedaste en la UNAM o en tu primera opción: el siguiente concurso, la modalidad abierta y a distancia, y otras universidades públicas.',
    h1: 'Qué hacer si no te quedaste en la UNAM (o en tu primera opción)',
    lead: 'No quedarte duele, pero no cierra el camino. Hay un siguiente concurso, otras modalidades en la misma UNAM y otras universidades públicas con procesos en distintas épocas del año. Estas son las opciones, con lo que publica cada institución.',
    secciones: [
      { h2: 'Primero, entiende tu resultado', html: p('Según el instructivo del concurso de licenciatura 2026 de la UNAM, concursas por <b>una sola</b> combinación de carrera, plantel y sistema o modalidad, y si tus aciertos no alcanzan para esa combinación, <b>no te asignan a otra</b>. Es decir: no quedarte en una carrera y un plantel no dice que no puedas entrar a otra combinación, ni el año siguiente.')
        + p(`Revisa tus aciertos contra la referencia de tu carrera y plantel. Lo explicamos en ${a('/learn/unam/cuantos-aciertos-para-entrar-a-la-unam/', 'cuántos aciertos necesitas para la UNAM')}.`) },
      { h2: 'Opción 1: preparar el siguiente concurso', html: p('El calendario del concurso 2026 te da una idea de los tiempos (el de 2027 lo publica la DGAE en su propia convocatoria):')
        + tabla(['Etapa', 'Concurso 2026'], [
          ['Lectura de la convocatoria', '12 de enero de 2026'],
          ['Registro', 'Del 23 de enero al 3 de febrero'],
          ['Examen', 'Del 23 de mayo al 10 de junio, en línea'],
          ['Resultados', '17 de julio'],
        ], 'Fuente: instructivo del concurso 2026 de la DGAE. Confirma las fechas de tu año en la convocatoria vigente.')
        + p('Esto es consejo nuestro: si vas a volver a intentarlo, usa estos meses para medir dónde estás, estudiar por asignatura y elegir una combinación de carrera y plantel que puedas alcanzar.') },
      { h2: 'Opción 2: la misma UNAM, en modalidad abierta o a distancia', html: p('En el concurso 2026, la UNAM ofreció licenciaturas en el <b>Sistema Escolarizado</b> y también en las modalidades <b>Abierta y a Distancia del SUAyED</b> (Sistema Universidad Abierta y Educación a Distancia), cada una con su propia oferta de lugares. Lo que dice el instructivo:')
        + ul([
          'Estudiar a distancia usa métodos y medios distintos a los de la educación presencial; por eso la UNAM sugiere su <b>Programa de Apoyo al Ingreso (PAI)</b> en línea. En 2026 fue del 18 de mayo al 14 de junio.',
          'En la modalidad a distancia, las actividades presenciales y los trámites de cada carrera siguen las reglas y calendarios de cada facultad o escuela.',
          'Conoce sus características en cuaed.unam.mx antes de registrarte.',
        ])
        + p('Como consejo nuestro: es una opción seria si necesitas trabajar o vives lejos de un plantel; revisa bien cómo es el día a día antes de elegirla solo por los aciertos.') },
      { h2: 'Opción 3: otras universidades públicas', html: p('No todas abren en las mismas fechas ni seleccionan igual. Tres ejemplos con lo que publican:')
        + tabla(['Universidad', 'Cómo entras', 'Lo que publicó en 2026'], [
          ['UAM (Universidad Autónoma Metropolitana)', 'Examen de selección.', 'Un «Tercer Proceso de Selección 2026» para entrar en el trimestre de invierno de 2027: registro del 5 al 11 de octubre, examen entre el 29 de octubre y el 15 de noviembre y resultados el 30 de noviembre.'],
          ['UACM (Universidad Autónoma de la Ciudad de México)', 'Sorteo entre quienes se registran.', 'Convocatoria a sorteo publicada el 5 de junio, registro ampliado del 15 al 23 de junio y sorteo el 25 de junio. Todos sus trámites de ingreso son gratuitos.'],
          ['Universidades para el Bienestar Benito Juárez García', 'Según su convocatoria (ubbj.gob.mx).', 'La SEP informó en noviembre de 2025 que tenían 214 sedes en el país y que en 2026 se construirían 20 nuevas.'],
        ], 'Fuentes: página de admisión de la UAM, convocatoria a sorteo 2026 de la UACM y boletín 393 de la SEP. Revisa la convocatoria vigente de cada una.')
        + p('Esto es consejo nuestro: revisa también la universidad pública de tu estado y haz una lista con fechas de registro de tres o cuatro opciones para no depender de un solo examen.') },
      { h2: 'Opción 4: estudiar y trabajar mientras', html: p(`Esto es consejo nuestro. Si decides esperar al siguiente concurso, que el año cuente: trabaja o estudia algo corto, y separa horas fijas a la semana para prepararte. Si vas a entrar a una pública, revisa también ${a(r(S.becas), 'las becas federales para la universidad')}.`)
        + caja('Si lo que buscabas era la prepa', p(`Si te tocaba entrar a la prepa en la Ciudad de México y su zona metropolitana, el proceso es otro: «Mi derecho, mi lugar». Lo explicamos en ${a('/learn/ecoems/como-elegir-tus-opciones-ecoems/', 'cómo elegir tus opciones del ECOEMS')}.`)) },
      { h2: 'Cuidado con quien te promete un lugar', html: p('El instructivo 2026 de la UNAM es claro: la UNAM <b>no tiene convenios</b> con ninguna institución para hacer trámites de ingreso a sus licenciaturas, no debes hacer trámites ni pagos en instituciones ajenas, y la UNAM <b>no cobra colegiaturas ni inscripción</b>: esos trámites son gratuitos.')
        + p('Si alguien te ofrece un lugar a cambio de dinero, es un fraude.') },
    ],
    faq: [
      { p: '¿Si no me quedé en la UNAM, me pueden dar otra carrera?', r: 'No. Según el instructivo 2026 de la DGAE, concursas solo por la carrera, plantel y sistema o modalidad que registraste; si no alcanzas, no te asignan a otra. Puedes volver a concursar en la siguiente convocatoria.' },
      { p: '¿La UNAM tiene licenciaturas en línea?', r: 'Sí. En el concurso 2026 la UNAM ofreció licenciaturas en las modalidades Abierta y a Distancia del SUAyED, cada una con su propia oferta de lugares, además del Sistema Escolarizado.' },
      { p: '¿Qué universidades públicas tienen otro proceso de admisión en el año?', r: 'Por ejemplo, la UAM tuvo en 2026 un tercer proceso de selección para entrar en invierno de 2027 (registro del 5 al 11 de octubre). La UACM asigna sus lugares por sorteo; en 2026 su registro fue en junio.' },
      { p: '¿Alguien me puede conseguir un lugar en la UNAM si le pago?', r: 'No. El instructivo de la UNAM dice que no tiene convenios con ninguna institución para trámites de ingreso y que sus trámites son gratuitos. Quien te cobre por un lugar te está estafando.' },
    ],
    fuentes: [F.unamInstr, F.unamOferta, F.uam, F.uacm, F.sepUbbj],
    relacionadas: [S.carrera, S.becas],
  },
  // =============== 4. Tu primer CV ===============
  {
    slug: S.cv, llamado: 'tuEnVorka', actualizado: '2026-11-06', actualizadoTxt: 'noviembre de 2026',
    titulo: 'Cómo hacer tu CV sin experiencia laboral',
    descripcion: 'Tu primer currículum sin experiencia: qué poner, cómo contar escuela, proyectos y voluntariado, qué datos omitir y qué dice la ley si tienes 15 a 17.',
    h1: 'Cómo hacer tu CV sin experiencia laboral, paso a paso',
    lead: '«Piden experiencia, pero nadie me la da.» Casi siempre sí tienes algo que contar: proyectos de la escuela, voluntariado, el negocio de tu familia o lo que haces por tu cuenta. Esta guía te dice cómo ponerlo en una hoja, qué datos no hace falta incluir y qué dice la Ley Federal del Trabajo si todavía no cumples 18.',
    secciones: [
      { h2: 'Qué busca quien lee tu CV', html: p('Esto es consejo nuestro. En un primer empleo nadie espera una carrera larga. Quien lee tu currículum quiere responder tres preguntas rápido:')
        + ol([
          ['¿Te puedo contactar?', 'Tus datos de contacto, claros y arriba.'],
          ['¿Sabes hacer algo útil para este puesto?', 'Habilidades con ejemplos, no solo una lista de palabras.'],
          ['¿Eres responsable?', 'Cosas que empezaste y terminaste: un proyecto, un voluntariado, un torneo, un negocio familiar.'],
        ])
        + p('Por eso un CV sin experiencia no se llena con relleno. Se llena con <b>ejemplos concretos</b> de lo que ya hiciste.') },
      { h2: 'Paso 1: tus datos de contacto (y los que no hacen falta)', html: p('Consejo nuestro: arriba, en dos o tres renglones:')
        + ul([
          '<b>Tu nombre completo</b>, más grande que el resto.',
          '<b>Tu ciudad</b>, por ejemplo «Celaya, Gto.». No hace falta tu dirección completa.',
          '<b>Tu celular con WhatsApp</b> y un <b>correo serio</b>, de preferencia tu nombre y apellido. Evita correos como «elmasperron2009».',
          'Si tienes algo que enseñar, <b>la liga a tu portafolio</b> o a tu perfil de LinkedIn.',
        ])
        + p('La Ley Federal del Trabajo, en su artículo 133, fracción I, prohíbe a quien contrata <b>negarse a aceptar trabajadores</b> por su origen étnico o nacional, género, edad, discapacidad, condición social, condiciones de salud, religión, opiniones, preferencias sexuales o estado civil. Como consejo nuestro: esos datos no dicen si sabes hacer el trabajo, así que no hace falta ponerlos. Lo mismo con la foto, tu CURP o tu número de seguridad social: se piden después, si te contratan.')
        + caja('Ojo', p('La misma ley prohíbe pedir un certificado médico de no embarazo para entrar, quedarte o subir de puesto en un empleo (artículo 133, fracción XIV).')) },
      { h2: 'Paso 2: un resumen de dos o tres líneas', html: p('Consejo nuestro: justo debajo de tus datos, di quién eres y qué buscas. Sin frases vacías como «soy proactivo y dinámico»: mejor algo que se pueda comprobar.')
        + caja('Ejemplo', p('«Estudiante de bachillerato (5.º semestre) con experiencia en atención a clientes en el negocio familiar y en redes sociales de un proyecto escolar. Busco empleo de medio tiempo por las tardes en ventas o atención a clientes.»'))
        + p('Cambia el resumen para cada vacante: si el puesto es de bodega, habla de orden y puntualidad; si es de cafetería, de trato con la gente.') },
      { h2: 'Paso 3: la experiencia que sí tienes', html: p('Esto es consejo nuestro. Haz una sección que se llame <b>«Experiencia y proyectos»</b> en lugar de «Experiencia laboral». Ahí cabe todo lo que hiciste con responsabilidad, aunque no te hayan pagado:')
        + tabla(['Lo que hiciste', 'Cómo escribirlo'], [
          ['Ayudas en la tienda o el negocio de tu familia', '«Atención a clientes y cobro en caja en tienda de abarrotes familiar, fines de semana (2024 a la fecha).»'],
          ['Un proyecto de la escuela', '«Coordiné a un equipo de 5 para una feria de ciencias; me encargué del presupuesto y de la presentación.»'],
          ['Voluntariado o servicio social', '«Voluntaria en colecta de víveres: organicé el registro de 120 donaciones en una hoja de cálculo.»'],
          ['Llevas las redes de alguien', '«Manejo de Instagram de una panadería local: 3 publicaciones por semana durante 6 meses.»'],
          ['Das clases, cuidas o haces encargos', '«Asesorías de matemáticas a 4 alumnos de secundaria, dos tardes por semana.»'],
          ['Deporte, música o concursos', '«Capitán del equipo de fútbol de la escuela (2025); segundo lugar en concurso estatal de oratoria.»'],
        ], 'Los ejemplos son ilustrativos: escribe solo lo que de verdad hiciste y que puedas contar en una entrevista.')
        + p('La fórmula que funciona: <b>verbo + qué hiciste + un dato</b> (cuánto, cuántos o por cuánto tiempo). «Ayudé en la tienda» dice poco; «Atendí clientes y cuadré la caja los sábados durante un año» dice mucho.') },
      { h2: 'Paso 4: estudios, cursos y habilidades', html: ul([
          '<b>Estudios</b>: lo último que estudias o terminaste, con la escuela y los años. Si tu promedio es bueno, puedes ponerlo; si no, no hace falta.',
          '<b>Cursos</b>: los que terminaste, aunque sean gratuitos y en línea, con el nombre de quien lo dio.',
          '<b>Habilidades con nivel honesto</b>: en lugar de «Excel», escribe «Excel: tablas, filtros y fórmulas básicas». En lugar de «inglés avanzado» si no lo es, escribe «inglés: leo y entiendo, conversación básica».',
          '<b>Disponibilidad</b>: si buscas medio tiempo, di qué días y horarios puedes.',
        ]) + nota('Consejo nuestro: no inventes. Todo lo que pongas te lo pueden preguntar o pedir que lo demuestres en la entrevista.') },
      { h2: 'Paso 5: el formato', html: p('Consejo nuestro, para que lo lean completo:')
        + ul([
          '<b>Una sola hoja.</b> Sin experiencia, una hoja bien hecha se ve mejor que dos con relleno.',
          '<b>En PDF</b> y con un nombre claro: «CV-Ana-Lopez.pdf», no «documento final final 2.pdf».',
          '<b>Letra legible</b>, de un solo tipo, y títulos claros para cada sección.',
          '<b>Sin faltas de ortografía.</b> Pídele a alguien que lo lea antes de mandarlo.',
          '<b>El orden</b>: datos de contacto, resumen, experiencia y proyectos, estudios, cursos y habilidades.',
        ])
        + caja('Si lo mandas por WhatsApp o correo', p('Escribe un mensaje corto con tu nombre, la vacante que te interesa y por qué, y adjunta el PDF. Un archivo solo, sin saludo, se pierde.')) },
      { h2: 'Si tienes 15, 16 o 17 años', html: p('Esto es lo que dice la Ley Federal del Trabajo (texto vigente con la reforma publicada el 14 de mayo de 2026):')
        + tabla(['Edad', 'Qué dice la ley'], [
          ['Menos de 15 años', 'El trabajo está prohibido (artículo 22 Bis).'],
          ['De 15 a menos de 16', 'Puedes trabajar con las limitaciones de la ley, pero necesitas autorización de tus padres o tutores; a falta de ellos, del sindicato, del Tribunal, del Inspector del Trabajo o de la Autoridad Política (artículo 22). Según la Constitución, tu jornada máxima es de seis horas (artículo 123, apartado A, fracción III).'],
          ['De 15 a menos de 18', 'No pueden contratarte si no terminaste tu educación básica obligatoria, salvo que la autoridad laboral lo apruebe porque el trabajo es compatible con tus estudios (artículo 22 Bis).'],
        ], 'Fuentes: Ley Federal del Trabajo, artículos 22 y 22 Bis, y Constitución, artículo 123, apartado A, fracción III. Además, la ley pone otras limitaciones para menores de 18 años; si te ofrecen un trabajo, pregunta en qué horario y en qué condiciones.')
        + p('Como consejo nuestro: si todavía estudias, busca un horario que no te quite la escuela. Un CV con «estudiante, disponible sábados y domingos» es perfectamente válido.') },
      { h2: 'Dónde buscar y de qué cuidarte', html: p(`El gobierno federal tiene el ${ext('https://www.empleo.gob.mx/', 'Portal del Empleo')}, donde puedes buscar vacantes. Como consejo nuestro, también sirven las bolsas de trabajo de tu escuela, los anuncios en los negocios de tu colonia y preguntar directamente con tu CV en la mano.`)
        + p('La Ley Federal del Trabajo prohíbe a quien contrata <b>exigir o aceptar dinero</b> de los trabajadores como gratificación para admitirlos en el trabajo (artículo 133, fracción III). Consejo nuestro: desconfía de cualquier «vacante» que te pida pagar antes de contratarte, por ejemplo por un curso obligatorio o un registro.') },
      { h2: 'Antes de mandarlo, revisa', html: ul([
          '¿Mi celular y mi correo están bien escritos?',
          '¿Cada cosa de «Experiencia y proyectos» tiene un verbo y un dato?',
          '¿Adapté el resumen a esta vacante?',
          '¿Cabe en una hoja y está en PDF?',
          '¿Lo leyó alguien más para buscar faltas?',
          '¿Puedo explicar en una entrevista todo lo que puse?',
        ]) },
      { h2: 'Si quieres que alguien lo revise contigo', html: p('Puedes agendar una sesión 1:1 por videollamada con <b>Brandon Oleynick</b>, fundador de Vorka México:')
        + ul([
          `<b>${ext(AGENDA_BRANDON('express'), 'Asesoría Express')}</b> (20 minutos): para revisar tu CV o resolver una duda concreta antes de mandarlo.`,
          `<b>${ext(AGENDA_BRANDON('mentoria'), 'Mentoría mensual')}</b> (45 minutos al mes): un plan personalizado y seguimiento mes a mes, con revisión de tu CV y WhatsApp directo entre sesiones.`,
        ])
        + nota('Las sesiones tienen costo; lo ves al agendar, eliges tu horario y te llega el enlace de la videollamada al confirmar.') },
    ],
    faq: [
      { p: '¿Qué pongo en mi CV si nunca he trabajado?', r: 'Una sección de «Experiencia y proyectos» con lo que hiciste con responsabilidad aunque no te pagaran: proyectos escolares, voluntariado, ayudar en el negocio familiar, dar asesorías o llevar redes. Escribe cada cosa con un verbo, qué hiciste y un dato concreto.' },
      { p: '¿Tengo que poner foto, edad o estado civil en mi CV?', r: 'No hace falta. La Ley Federal del Trabajo (artículo 133, fracción I) prohíbe negarse a aceptar trabajadores por edad, estado civil, género o religión, entre otros motivos. Como consejo nuestro, pon solo lo que muestra que puedes hacer el trabajo.' },
      { p: '¿A qué edad puedo trabajar en México?', r: 'Según la Ley Federal del Trabajo, desde los 15 años y con las limitaciones de la ley. De 15 a menos de 16 necesitas autorización de tus padres o tutores y tu jornada máxima es de seis horas, según la Constitución; de 15 a menos de 18 no pueden contratarte si no terminaste tu educación básica obligatoria, salvo que la autoridad laboral lo apruebe. El trabajo de menores de 15 está prohibido.' },
      { p: '¿Es normal que me pidan dinero para darme un trabajo?', r: 'No. La Ley Federal del Trabajo (artículo 133, fracción III) prohíbe exigir o aceptar dinero de los trabajadores como gratificación para admitirlos en el trabajo. Desconfía de cualquier oferta que te pida pagar antes de contratarte.' },
    ],
    fuentes: [F.lft, F.cpeum, F.empleo],
    relacionadas: [S.carrera, S.becas],
  },

  // =============== 5. Carta de motivos para una beca ===============
  // Revisada el 7 de noviembre de 2026 en cuatro convocatorias reales: PROBEPI 2026 (CIESAS, becas apoyadas por SECIHTI),
  // movilidad internacional de licenciatura 2027-1 (FCA UNAM), becas al extranjero 2026 de SECIHTI (guía de postulación)
  // y Fulbright-García Robles posgrado (COMEXUS). Lo demás (estructura, ejemplo, errores) es consejo nuestro.
  {
    slug: S.carta, llamado: 'brandon', actualizado: '2026-11-07', actualizadoTxt: 'noviembre de 2026',
    titulo: 'Cómo hacer una carta de motivos para una beca',
    descripcion: 'Cómo escribir tu carta de motivos para una beca o un intercambio: qué piden convocatorias reales, una estructura en cinco partes y los errores comunes.',
    h1: 'Cómo hacer una carta de exposición de motivos para una beca',
    lead: 'La carta de motivos es donde dejas de ser un promedio y te vuelves una persona con una historia y un plan. Aquí está qué piden de ella cuatro convocatorias reales, una estructura que funciona, un ejemplo y los errores que más se repiten.',
    secciones: [
      { h2: 'Qué es y qué buscan en ella', html: p('Es un texto breve, en primera persona, donde explicas por qué quieres esa beca o ese programa, qué has hecho para llegar ahí y qué vas a hacer con la oportunidad. Cada convocatoria le pone su nombre: «carta de exposición de motivos», «sección de motivos» o «ensayo personal».')
        + p('Para darte una idea de cómo se evalúa: la convocatoria 2026 del Programa de Becas de Posgrado para Indígenas (PROBEPI) del CIESAS califica, entre otras cosas, la <b>argumentación clara</b> del tema que propones y su relevancia, la <b>coherencia</b> de tu trayectoria con ese tema y tu <b>compromiso social comunitario</b>.')
        + caja('La regla de oro', p('Esto es consejo nuestro: quien lee tu carta debe terminar sabiendo tres cosas: quién eres, por qué esta beca y no otra, y qué vas a hacer con ella.')) },
      { h2: 'Primero, lee lo que pide tu convocatoria', html: p('No hay un formato único: cada convocatoria fija sus reglas. Así lo piden cuatro reales:')
        + tabla(['Convocatoria', 'Qué pide de la carta'], [
          ['PROBEPI 2026 (CIESAS, becas de posgrado para personas indígenas)', 'Carta de exposición de motivos de <b>máximo dos cuartillas</b>.'],
          ['Movilidad internacional de licenciatura 2027-1 (FCA UNAM)', 'Carta de exposición de motivos <b>firmada, en español</b>, en formato libre, con un nombre de archivo específico. No acepta documentos incompletos ni fuera de tiempo.'],
          ['Becas de posgrado en el extranjero 2026 (SECIHTI)', 'Una sección de «Motivos» en la plataforma: tu experiencia vinculada a los estudios, <b>por qué es pertinente para México</b> apoyar tu formación y las ventajas del programa frente a la oferta en México.'],
          ['Fulbright-García Robles, posgrado (COMEXUS)', 'Un <b>ensayo personal</b> en inglés, de <b>400 a 600 palabras</b>, además de tus objetivos de estudio. Si cambias de disciplina, tienes que justificarlo.'],
        ], 'Fuentes: las convocatorias citadas al final. Revisa siempre la versión vigente de la tuya.')
        + p('Esto es consejo nuestro: subraya en tu convocatoria cada palabra que diga qué evalúan. Esas palabras son tu guion.') },
      { h2: 'Una estructura en cinco partes', html: p('Esto es consejo nuestro; adáptala a la extensión que te pidan:') + ol([
          ['Un arranque concreto', 'Una escena, un problema o un momento que explique de dónde viene tu interés. Nada de «Por medio de la presente…».'],
          ['Lo que ya hiciste', 'Tu trayectoria con hechos: materias, proyectos, trabajo, voluntariado. Cada cosa, con un resultado.'],
          ['Por qué esta beca y este programa', 'Lo que ofrece que no encuentras en otro lado: profesores, enfoque, lugar, materias. Demuestra que lo investigaste.'],
          ['Tu plan', 'Qué vas a estudiar o hacer y qué quieres lograr al terminar, con metas claras.'],
          ['Qué vas a devolver', 'Cómo vas a usar lo aprendido en tu comunidad, tu escuela o tu país. Muchas convocatorias lo evalúan.'],
        ]) },
      { h2: 'Un ejemplo de arranque', html: `<div class="gu-ej"><span class="gu-ej-t">Ejemplo propio de Vorka Learn, con cifras inventadas (no es una carta real)</span>
<p class="gu-ej-p">Arranque débil</p><p>«Por medio de la presente me permito solicitar la beca, ya que soy una persona responsable, dedicada y con muchas ganas de superarme.»</p>
<p class="gu-ej-p">Arranque fuerte</p><p>«En mi comunidad, la clínica más cercana está a dos horas. Cuando a los 15 años acompañé a mi abuela a consulta, entendí que quería estudiar salud pública. Hoy, después de dos años como voluntaria en campañas de vacunación, busco esta beca para especializarme en epidemiología y volver a trabajar en mi región.»</p></div>`
        + p('El segundo dice quién eres, qué has hecho y qué quieres, en tres frases y sin adjetivos vacíos.') },
      { h2: 'Errores que más se repiten', html: ul([
          '<b>Adjetivos sin pruebas</b>: «responsable», «proactivo», «apasionado». Cámbialos por algo que hiciste.',
          '<b>La misma carta para todas las becas</b>. Se nota: no menciona nada específico del programa.',
          '<b>Contar tu vida entera</b>. Elige dos o tres momentos que expliquen tu decisión.',
          '<b>Pasarte de la extensión</b> o ignorar el formato que pide la convocatoria.',
          '<b>Faltas de ortografía</b>. Léela en voz alta y pídele a alguien más que la revise.',
          '<b>Que la escriba otra persona o una herramienta por ti</b>. Puedes pedir retroalimentación, pero la carta tiene que ser tuya: en la entrevista te van a preguntar por ella.',
        ]) + nota('Todo esto es consejo nuestro.') },
      { h2: 'Formato y envío', html: ul([
          'Respeta la extensión: cuartillas, palabras o caracteres, según pida tu convocatoria.',
          'Si te piden firma, fírmala; la convocatoria de movilidad de la FCA UNAM, por ejemplo, la pide firmada.',
          'Guárdala en PDF y nómbrala como diga la convocatoria. Si no dice nada, como consejo nuestro: «Carta-motivos-Apellido-Nombre.pdf».',
          'Envíala antes de la fecha límite: las convocatorias suelen no aceptar documentos fuera de tiempo.',
        ]) },
      { h2: 'Antes de mandarla, revisa', html: ul([
          '¿Responde exactamente lo que pide la convocatoria?',
          '¿Dice por qué esta beca y no otra?',
          '¿Cada afirmación sobre ti tiene un ejemplo o un resultado?',
          '¿Tiene un plan claro y qué vas a devolver?',
          '¿Respeta la extensión y el formato?',
          '¿La leyó alguien más?',
        ]) },
    ],
    faq: [
      { p: '¿Cuánto debe medir una carta de exposición de motivos?', r: 'Depende de la convocatoria. Por ejemplo, el PROBEPI 2026 del CIESAS pide máximo dos cuartillas; la convocatoria de movilidad de la FCA UNAM la deja en formato libre, y Fulbright-García Robles pide un ensayo personal de 400 a 600 palabras.' },
      { p: '¿Qué debe llevar una carta de motivos para una beca?', r: 'Como consejo nuestro: un arranque concreto, lo que ya hiciste, por qué esa beca y ese programa, tu plan y qué vas a devolver. Y, antes que nada, lo que pida tu convocatoria.' },
      { p: '¿La carta de motivos va firmada?', r: 'Solo si la convocatoria lo pide. La de movilidad internacional de la FCA UNAM, por ejemplo, la pide firmada y en español.' },
      { p: '¿Alguien puede escribir mi carta por mí?', r: 'Puedes pedir retroalimentación, pero la carta debe ser tuya: es tu historia y en la entrevista te van a preguntar por ella.' },
    ],
    fuentes: [F.probepi, F.fcaMovilidad, F.secihtiGuia, F.comexus],
    relacionadas: [S.becas, S.cv, S.carrera],
  },

  // =============== 6. Beca Rita Cetina ===============
  // Revisada el 1 de enero de 2027: Programas para el Bienestar (página del programa con montos del ciclo 2026-2027;
  // comunicado del 14-11-2026 sobre el registro presencial del 12 al 22 de noviembre; comunicado del 14-12-2026 con el
  // pago del 15 al 23 de diciembre por letra), preguntas frecuentes de la Coordinación en gob.mx (buscadores de folio y de
  // estatus, horario del 55 1162 0300), SEP (boletín 353) y reglas de operación 2026 (Acuerdo 39/12/25 y su modificación,
  // Acuerdo 06/07/26) para cobro y bajas. No publicado al 1-ene-2027: fecha del pago de enero-febrero, primer pago y entrega
  // de tarjetas de quienes se registraron en octubre-noviembre. El DOF no respondió ese día, así que las reglas 2027 no se
  // pudieron consultar: revisarlas antes de publicar y de nuevo cuando salga el calendario de enero-febrero.
  {
    slug: S.rita, llamado: 'testFamilia', actualizado: '2027-01-01', actualizadoTxt: 'enero de 2027',
    titulo: 'Beca Rita Cetina 2027: cuándo pagan, monto y cómo consultar',
    descripcion: 'Cuánto da la Beca Rita Cetina en primaria y secundaria, qué pagos hubo en el ciclo 2026-2027, cuándo sigue y cómo consultar tu folio y tu fecha.',
    h1: 'Beca Rita Cetina: cuánto da, cuándo pagan y cómo consultar tu folio',
    lead: 'En secundaria, la Beca Rita Cetina da <b>$1,900 cada bimestre por familia</b>, más $700 por cada hijo extra en secundaria; en primaria, <b>$2,500 en un solo pago al año</b> por alumno. El último depósito fue del <b>15 al 23 de diciembre de 2026</b> y, al 1 de enero de 2027, la fecha del pago de enero-febrero todavía no se publica. Aquí está el calendario del ciclo, cómo ver tu fecha exacta y qué hacer si te registraste hace poco o no te llegó.',
    secciones: [
      { h2: '¿Cuánto da la Beca Rita Cetina?', html: caja('Lo esencial', ul([
          'Secundaria: <b>$1,900 bimestrales por familia</b>, más <b>$700</b> por cada hija o hijo adicional en secundaria. Se paga en hasta 5 bimestres del ciclo escolar.',
          'Primaria: <b>$2,500 por alumno</b>, en un pago al año, para útiles y uniformes.',
          'Tu fecha exacta de depósito aparece en el <b>buscador de estatus</b> de Becas Benito Juárez, con la CURP del alumno.',
          'Todo es gratis. Nadie te puede cobrar por registrarte, por «acelerar» el pago o por darte tu tarjeta.',
        ]))
        + tabla(['Nivel', 'Cuánto', 'Cada cuándo'], [
          ['Secundaria', '<b>$1,900 por familia</b> + $700 por cada alumno extra en secundaria', 'Bimestral'],
          ['Primaria', '<b>$2,500 por alumno</b>', 'Una vez al año'],
        ], 'Fuente: Programas para el Bienestar (página del programa y comunicados del 14 de noviembre y del 14 de diciembre de 2026).')
        + ejemplo('Laura tiene dos hijos en secundaria y una hija en primaria. ¿Cuánto recibe en el ciclo 2026-2027?', ul([
          'Por bimestre, en secundaria: $1,900 + $700 = <b>$2,600</b>.',
          'En los 5 bimestres del ciclo: $2,600 × 5 = <b>$13,000</b>.',
          'Más el pago anual de primaria: $2,500. Total del ciclo: <b>$15,500</b>.',
        ]))
        + caja('No la confundas', p(`En secundaria, los $1,900 son <b>por familia</b>, no por alumno. La beca de prepa (Beca Universal Benito Juárez) es otra; está en ${a(r(S.becas), 'becas para prepa y universidad')}.`)) },

      { h2: '¿Cuándo pagan la Beca Rita Cetina? Calendario del ciclo 2026-2027', html: tabla(['Pago', 'Fechas', 'Estado'], [
          ['Primaria, pago anual de $2,500', '3 al 14 de agosto de 2026', 'Pagado'],
          ['Secundaria, septiembre-octubre', '5 al 16 de octubre de 2026', 'Pagado'],
          ['Secundaria, noviembre-diciembre', '<b>15 al 23 de diciembre de 2026</b>', 'Pagado'],
          ['Secundaria, enero-febrero 2027', 'Sin fecha oficial al 1 de enero de 2027', 'Pendiente'],
          ['Los bimestres que siguen', 'Sin fecha oficial', 'Pendiente'],
        ], 'Fuente: comunicados de Programas para el Bienestar. Actualizamos esta tabla cuando se publique el siguiente calendario.')
        + p('El pago de diciembre se hizo por la letra inicial del <b>primer apellido de quien tiene la tarjeta</b> (la mamá, el papá o el tutor, no el alumno). Los calendarios anteriores usaron el mismo orden:')
        + tabla(['Primer apellido del titular', 'Día de depósito (diciembre de 2026)'], [
          ['A y B', 'Martes 15'],
          ['C, D y E', 'Miércoles 16'],
          ['F y G', 'Jueves 17'],
          ['H, I, J, K y L', 'Viernes 18'],
          ['M, N, Ñ y O', 'Lunes 21'],
          ['P, Q y R', 'Martes 22'],
          ['S a Z', 'Miércoles 23'],
        ], 'Fuente: Programas para el Bienestar, comunicado del 14 de diciembre de 2026.')
        + p('Según ese mismo comunicado, el dinero <b>se queda en tu cuenta</b> desde el día del depósito: no tienes que correr al cajero ese día. El de diciembre fue para las familias que ya venían cobrando; el comunicado no habla de las que se registraron en octubre o noviembre.') },

      { h2: '¿Cómo consultar tu folio y tu fecha de depósito?', html: p('La Coordinación de Becas tiene dos buscadores distintos. Usa el que corresponde a tu caso:')
        + ol([
          ['Si apenas te registraste: buscador de folios', `Entra a ${ext('https://buscador.becasbenitojuarez.gob.mx/folio', 'buscador.becasbenitojuarez.gob.mx/folio')} con el folio que te dio el registro. Ahí ves en qué va tu solicitud.`],
          ['Si ya tienes tarjeta: buscador de estatus', `Entra a ${ext('https://buscador.becasbenitojuarez.gob.mx/consulta', 'buscador.becasbenitojuarez.gob.mx/consulta')} con la <b>CURP del alumno</b>. Según la Coordinación, ahí aparece la fecha exacta de tu depósito.`],
          ['Si no sabes dónde recoger la tarjeta: buscador de escuelas', `En ${ext('https://buscador.becasbenitojuarez.gob.mx/escuelas', 'buscador.becasbenitojuarez.gob.mx/escuelas')} buscas la escuela y ves los avisos de fechas, sedes y papeles para la entrega.`],
          ['Toma captura', 'Consejo nuestro: guarda una captura con la fecha. Si algo sale mal, es lo primero que te van a pedir.'],
        ])
        + nota('Fuente: preguntas frecuentes de la Coordinación Nacional de Becas para el Bienestar Benito Juárez en gob.mx. Los avisos de fechas y sedes también salen en sus redes verificadas (palomita azul): Facebook, X @becasbenito, Instagram, YouTube y TikTok.') },

      { h2: 'Me registré en octubre o noviembre: ¿cuándo me pagan?', html: p('El registro del ciclo 2026-2027 fue en línea del <b>26 de octubre al 6 de noviembre de 2026</b> y, para quien no alcanzó, en persona del <b>12 al 22 de noviembre</b> en las sedes de Becas Bienestar. Al 1 de enero de 2027 no hay fecha oficial para el primer pago ni para la entrega de tarjetas de esas familias.')
        + p('La Coordinación aclara que registrarte <b>no garantiza</b> la beca: primero revisan que cumplas los requisitos. Mientras sale la fecha, esto sí lo puedes hacer hoy:')
        + ul([
          'Busca tu <b>folio</b> (en tu correo o en la captura del registro) y revísalo en el buscador de folios.',
          'Confirma que la <b>CURP</b> del alumno y la <b>CCT</b> de su escuela sean correctas. Un error ahí frena todo.',
          'Sigue las redes verificadas de Becas Benito Juárez: ahí avisan la entrega de tarjetas.',
          'La tarjeta del Banco del Bienestar la recoge <b>en persona</b> quien hizo el registro. Como consejo, ten en un sobre tu identificación oficial vigente, tu CURP, la CURP del alumno y tu comprobante de domicilio, que fueron los papeles del registro presencial.',
        ])
        + p(`Si todavía no tienes Llave MX, sácala ya: el registro en línea la pidió y la vas a necesitar para la siguiente convocatoria. Te explicamos cómo en ${a(r(S.llave), 'cómo crear tu Llave MX')}.`) },

      { h2: 'No me llegó el pago de la Beca Rita Cetina: qué hacer', html: ol([
          ['Revisa tu fecha', 'Busca tu letra en la tabla y, sobre todo, tu fecha en el buscador de estatus. Puede que simplemente no te tocara todavía.'],
          ['Consulta el saldo', 'Revisa el saldo de tu tarjeta del Banco del Bienestar. El depósito se queda ahí aunque no lo retires ese día.'],
          ['Llama a la Coordinación', 'Al <b>55 1162 0300</b>, de lunes a viernes de 8:00 a 22:00 y sábados de 9:00 a 14:00 (hora del centro), o escribe a atencionciudadana@becasbenitojuarez.gob.mx.'],
          ['No dejes pasar el cobro', 'Según las reglas 2026, si no cobras un apoyo puedes recibirlo en las dos emisiones siguientes; después se cancela.'],
        ])
        + caja('Ten esto a la mano antes de llamar', ul([
          'CURP del alumno y la tuya (de quien tiene la tarjeta).',
          'Folio del registro y CCT de la escuela.',
          'Nivel y grado del alumno, y qué bimestre no te llegó.',
          'La captura del buscador de estatus.',
        ]) + p('Para empezar puedes decir: «Llamo por la Beca Rita Cetina de mi hijo, CURP [tu dato]. El buscador dice que me depositaban el [fecha] y no veo el pago en mi tarjeta del Banco del Bienestar. ¿Me pueden decir en qué estatus está?». Anota la fecha, la hora y el nombre de quien te atendió.')) },

      { h2: '¿Quién puede recibir la Beca Rita Cetina?', html: p('Es el Programa Beca Universal de Educación Básica Rita Cetina, de la Coordinación Nacional de Becas para el Bienestar Benito Juárez (SEP). Es para familias con hijas e hijos inscritos en <b>primaria o secundaria públicas</b>, en modalidad escolarizada, que no reciban otra beca federal para lo mismo.')
        + ul([
          'Sí es compatible con becas de otro tipo (de excelencia o deportivas) y con becas estatales, locales o privadas.',
          'Según las reglas 2026, la beca se pierde cuando el alumno cumple 18 años o termina tercero de secundaria, si deja la escuela pública o si se pide la baja.',
          'Mantén al corriente tu correo y tus datos: es obligación de quien recibe la beca, y por ahí llegan los avisos.',
        ]) + nota('Fuentes: Programas para el Bienestar, preguntas frecuentes de la Coordinación en gob.mx y reglas de operación 2026 (Acuerdo 39/12/25 y Acuerdo 06/07/26).') },

      { h2: 'Cuidado con los fraudes', html: ul([
          'Los trámites son <b>gratuitos</b> y, según sus reglas, la atención es sin condicionamientos.',
          'CONDUSEF advierte que las convocatorias oficiales <b>no piden depósitos</b> para registrarte.',
          `No compartas tu Llave MX, tu NIP ni fotos de tu tarjeta con quien te ofrezca «registrarte» o «adelantar el pago». Las señales para reconocer el engaño están en ${a('/learn/finanzas/fraude-por-whatsapp/', 'cómo detectar un fraude por WhatsApp')}.`,
          'Para quejas, las reglas dan el 800 11 28 700 de la Secretaría Anticorrupción y Buen Gobierno.',
        ]) },

      { h2: 'Y después de la secundaria', html: p(`Al terminar tercero de secundaria termina la Rita Cetina, pero empieza la beca de prepa. Lo explicamos en ${a(r(S.becas), 'becas para prepa y universidad')}. Y si tu hija o tu hijo va en secundaria, este es buen momento para pensar qué prepa le conviene: ${a(r(S.carrera), 'cómo elegir carrera')} te da un método.`) },
    ],
    faq: [
      { p: '¿Cuándo pagan la Beca Rita Cetina en enero 2027?', r: 'Al 1 de enero de 2027 no se había publicado la fecha del pago del bimestre enero-febrero. El anterior fue del 15 al 23 de diciembre de 2026, por la letra del primer apellido de quien tiene la tarjeta. Tu fecha exacta sale en el buscador de estatus de Becas Benito Juárez.' },
      { p: '¿Cuánto da la Beca Rita Cetina en secundaria y primaria?', r: 'En secundaria, 1,900 pesos bimestrales por familia más 700 pesos por cada hijo adicional en secundaria. En primaria, 2,500 pesos por alumno en un solo pago al año.' },
      { p: '¿Cómo consultar el folio de la Beca Rita Cetina?', r: 'En buscador.becasbenitojuarez.gob.mx/folio, con el folio que te dio el registro. Si ya tienes tarjeta, usa buscador.becasbenitojuarez.gob.mx/consulta con la CURP del alumno.' },
      { p: '¿La Beca Rita Cetina es por alumno o por familia?', r: 'En secundaria es por familia, con 700 pesos extra por cada hijo adicional en secundaria. En primaria, el pago anual es por alumno.' },
      { p: '¿Qué pasa si no cobro la Beca Rita Cetina?', r: 'El depósito se queda en tu tarjeta. Según las reglas 2026, un apoyo no cobrado se puede recibir en las dos emisiones siguientes; después se cancela.' },
    ],
    fuentes: [F.ritaBienestar, F.ritaDic, F.ritaPresencial, F.ritaFaq, F.ritaSep, F.ritaReglas, F.ritaModif, F.condusefBeca],
    relacionadas: [S.becas, S.llave, S.carta],
  },
  // =============== 7. Papeles para tu primer empleo ===============
  // Revisada el 9 de noviembre de 2026 en la LFT, la LSS, el CFF y la LISR (textos vigentes en diputados.gob.mx), las fichas
  // 3/CFF y 160/CFF del SAT, su página de la Constancia de Situación Fiscal, las fichas IMSS-02-008 e IMSS-02-025-A y RENAPO.
  // Lo demás (orden de los pasos, carpeta, qué preguntar) es consejo nuestro.
  {
    slug: S.papeles, llamado: 'claraSueldo', actualizado: '2026-11-09', actualizadoTxt: 'noviembre de 2026',
    titulo: 'Papeles para tu primer empleo: CURP, RFC y NSS',
    descripcion: 'Qué papeles te piden en tu primer empleo y cómo sacarlos gratis: CURP, RFC, constancia de situación fiscal y número de seguridad social del IMSS.',
    h1: 'Papeles para tu primer empleo: CURP, RFC, constancia fiscal y NSS',
    lead: 'Te dijeron «sí» y ahora Recursos Humanos te pide tu CURP, tu RFC, tu constancia de situación fiscal y tu número de seguridad social. Aquí está qué es cada uno, cómo sacarlo gratis, qué cambia si tienes 16 o 17 años y cómo revisar que tu patrón te dio de alta en el IMSS, con lo que dicen las leyes, el SAT y el IMSS.',
    secciones: [
      { h2: 'Por qué te los piden', html: p('No es un capricho de la empresa. Según la Ley Federal del Trabajo, cuando no hay contrato colectivo, tus condiciones de trabajo deben constar <b>por escrito</b>, en al menos dos ejemplares, uno para cada parte (artículo 24). Ese escrito lleva tu nombre, tu <b>CURP</b>, tu <b>RFC</b> y tu domicilio, entre otros datos (artículo 25, fracción I).')
        + p('Además, la ley obliga a quien te paga un salario a:')
        + ul([
          '<b>Inscribirte en el IMSS</b> en un plazo no mayor de cinco días hábiles (Ley del Seguro Social, artículo 15, fracción I).',
          '<b>Pedirte tus datos para inscribirte en el RFC</b>, o tu clave si ya la tienes (Ley del ISR, artículo 99, fracción V), y cerciorarse de que estés inscrito a más tardar dentro del mes siguiente a que empiezas (fracción IV).',
          '<b>Darte comprobantes fiscales</b> de cada pago, que sirven como recibo de nómina (Ley del ISR, artículo 99, fracción III).',
        ])
        + caja('Aunque sea un trabajo de temporada', p('La Ley del Seguro Social incluye en el régimen obligatorio a quien presta un servicio remunerado y subordinado <b>en forma permanente o eventual</b> (artículo 12, fracción I). Un trabajo de diciembre también cuenta.')) },
      { h2: 'La lista corta', html: tabla(['Papel', 'Qué es', 'Dónde se saca'], [
          ['CURP', 'Tu Clave Única de Registro de Población.', 'gob.mx/curp, en línea.'],
          ['RFC', 'Tu clave en el Registro Federal de Contribuyentes del SAT.', 'Portal del SAT con tu CURP, si tienes 18 o más; en oficina del SAT con cita, si tienes 16 o 17.'],
          ['Constancia de Situación Fiscal', 'El documento del SAT que muestra que estás inscrito en el RFC.', 'Portal del SAT, SAT Móvil, SAT ID, Oficina Virtual u oficina del SAT.'],
          ['NSS', 'Tu Número de Seguridad Social del IMSS.', 'En línea con tu CURP y un correo, o en tu subdelegación del IMSS.'],
        ], 'Fuentes: RENAPO, fichas 3/CFF y 160/CFF del SAT, SAT (Constancia de Situación Fiscal) e IMSS (ficha IMSS-02-008). Los trámites del SAT y del IMSS son gratuitos.')
        + p('Como consejo nuestro, sácalos en ese orden: casi todo lo demás pide la CURP.') },
      { h2: '1. Tu CURP', html: p(`Es probable que ya la tengas en papeles de la escuela o de algún trámite anterior. Si no la encuentras, RENAPO tiene el trámite de consulta e impresión en ${ext('https://www.gob.mx/curp/', 'gob.mx/curp')}.`)
        + p('Consejo nuestro: revisa que tu nombre y tu fecha de nacimiento estén bien escritos. Si la CURP trae un error, todo lo que saques con ella lo va a arrastrar.') },
      { h2: '2. Tu RFC', html: p('Depende de tu edad:')
        + tabla(['Edad', 'Cómo se saca, según el SAT'], [
          ['18 años o más', 'En el Portal del SAT, en la opción de inscripción <b>con CURP</b>. No te piden documentos: solo tener CURP y llenar el formulario. Al terminar descargas tu acuse de inscripción con la <b>cédula de identificación fiscal</b> y su código QR.'],
          ['16 o 17 años', 'Solo si es para un trabajo con salario. Se hace en una <b>oficina del SAT con cita</b>, dentro del mes siguiente a que empiezas a trabajar. Piden CURP, un escrito firmado por ti donde dices que te inscribes solo para trabajar con salario, comprobante de domicilio e identificación oficial vigente, todo en original.'],
        ], 'Fuentes: fichas de trámite 3/CFF y 160/CFF del SAT. Revisa la ficha vigente antes de ir: los requisitos pueden cambiar.')
        + p('Si tienes 18 o más y todavía no trabajas, el Código Fiscal (artículo 27) dice que las personas mayores de edad deben inscribirse en el RFC, y que quien no tiene actividad económica se inscribe en un rubro <b>sin actividad económica</b>: no tiene que presentar declaraciones ni pagar contribuciones y no le aplican multas por eso.')
        + nota('Consejo nuestro: si te inscribiste sin actividad económica y ya te van a contratar, díselo a Recursos Humanos al entregar tu constancia. El Código Fiscal (artículo 27, apartado B, fracción VII) obliga a quien paga salarios a solicitar la inscripción de sus trabajadores; si tu situación en el RFC debe cambiar, que te digan cómo lo van a hacer.') },
      { h2: '3. Tu Constancia de Situación Fiscal', html: p('Es el documento del SAT con tu información fiscal: tu cédula de identificación fiscal con código QR, tu RFC, tu CURP, tu nombre completo, el domicilio registrado y tu régimen fiscal. Sirve para comprobar que estás inscrito en el RFC. El SAT da cinco formas de generarla, todas gratis:')
        + ul([
          '<b>En el Portal del SAT</b>, con tu RFC y tu contraseña o tu e.firma.',
          '<b>En la app SAT Móvil</b>, con tu RFC y tu contraseña.',
          '<b>En SAT ID</b> (satid.sat.gob.mx), con tu identificación oficial vigente.',
          '<b>En la Oficina Virtual</b>, por videollamada, con cita.',
          '<b>En una oficina del SAT</b>, sin cita, con tu identificación oficial vigente.',
        ])
        + caja('Ojo con los «gestores»', p('El SAT recuerda que <b>todos sus trámites son gratuitos</b>. No pagues a nadie por sacarte el RFC o la constancia, y no compartas tu contraseña.')) },
      { h2: '4. Tu Número de Seguridad Social (NSS)', html: p('Es un número único y permanente que el IMSS asigna para llevar el registro de trabajadores y asegurados. Si ya lo sacaste antes y no lo encuentras, el mismo trámite sirve para <b>sacarlo por primera vez o para localizarlo</b>.')
        + ul([
          '<b>En línea</b>, a cualquier hora: solo necesitas tu <b>CURP</b> y un <b>correo electrónico</b>.',
          '<b>En persona</b>, en la subdelegación del IMSS que te corresponda, de lunes a viernes de 8:00 a 15:30: copia certificada de tu acta de nacimiento, identificación oficial vigente y copia de tu CURP.',
          'Si tienes menos de 18, el IMSS acepta como identificación tu certificado o constancia de estudios, tu credencial escolar o tu boleta, siempre que tengan foto y el número de incorporación a la SEP.',
        ])
        + caja('Tener NSS no es estar dado de alta', p('El IMSS aclara que sacar tu número <b>no te da derechos</b> ni te registra en una clínica. Lo que te da el servicio médico y las demás prestaciones es que tu patrón te inscriba.'))
        + p(`Los pasos en pantalla, qué hacer si la página no te deja y un mensaje para mandárselo a Recursos Humanos están en ${a(r(S.nss), 'número de seguro social por primera vez')}.`) },
      { h2: 'Ya empezaste: revisa que todo esté en orden', html: ol([
          ['Tu contrato por escrito', 'Pide tu ejemplar. Debe decir, entre otras cosas, si el trabajo es por tiempo indeterminado, por temporada o por obra, tu jornada, tu salario y el día y lugar de pago (LFT, artículo 25). Si no te lo dan, no pierdes tus derechos: la ley se lo imputa al patrón (artículo 26).'],
          ['Tu alta en el IMSS', 'Descarga tu constancia de semanas cotizadas en línea con tu CURP, tu NSS y un correo. Según el IMSS, ahí aparecen tus semanas, tu historia laboral y el nombre de tus patrones con su registro patronal. Consejo nuestro: hazlo después de tus primeras dos semanas; la ley le da al patrón hasta cinco días hábiles para inscribirte.'],
          ['Tus recibos de nómina', 'Tienes derecho a ver el detalle de lo que te pagan y lo que te descuentan. Si te pagan por depósito, debe ser con tu consentimiento y las comisiones las paga el patrón (LFT, artículo 101).'],
          ['Tus constancias', 'Si lo pides, tu patrón debe darte cada quince días una constancia escrita de los días trabajados y el salario, y al irte, una constancia de tus servicios dentro de tres días (LFT, artículo 132, fracciones VII y VIII). Te sirve para tu próximo CV.'],
        ])
        + p('Si te ponen un <b>periodo de prueba</b>, la ley lo permite solo en trabajos por tiempo indeterminado o de más de 180 días, y por regla general hasta treinta días. Durante ese periodo recibes tu salario y tienes seguridad social (LFT, artículo 39-A).') },
      { h2: 'Tu carpeta de papeles', html: p('Consejo nuestro: guarda todo en una carpeta en tu celular o en la nube, en PDF y con nombres claros. Así lo vuelves a mandar en minutos para el siguiente empleo, una beca o un crédito.')
        + `<div class="gu-ej"><span class="gu-ej-t">Ejemplo propio de Vorka Learn, con cifras inventadas</span>
<p>Carpeta «Papeles-Ana-Lopez»: CURP.pdf · RFC-acuse.pdf · Constancia-situacion-fiscal-2026-11.pdf · NSS.pdf · Contrato-tienda-diciembre.pdf · Recibo-nomina-2026-12-15.pdf</p></div>`
        + p('Consejo nuestro: pon la fecha en el nombre de la constancia de situación fiscal, para saber de cuándo es si te piden una reciente.') },
    ],
    faq: [
      { p: '¿Qué papeles me piden en mi primer trabajo?', r: 'Casi siempre tu CURP, tu RFC (o tu Constancia de Situación Fiscal) y tu Número de Seguridad Social. La Ley Federal del Trabajo pide que el escrito con tus condiciones de trabajo incluya tu CURP y tu RFC (artículo 25), y la Ley del Seguro Social obliga al patrón a inscribirte en el IMSS en no más de cinco días hábiles (artículo 15).' },
      { p: '¿Puedo sacar mi RFC si tengo 16 o 17 años?', r: 'Sí, si es para trabajar con salario. Según la ficha 160/CFF del SAT, se hace en una oficina del SAT con cita, dentro del mes siguiente a que empiezas, con tu CURP, un escrito firmado por ti, comprobante de domicilio e identificación oficial vigente.' },
      { p: '¿Cómo saco mi número de seguridad social?', r: 'En línea, con tu CURP y un correo electrónico, en el trámite de asignación o localización del NSS del IMSS. También en tu subdelegación del IMSS, de lunes a viernes de 8:00 a 15:30. Es gratuito.' },
      { p: '¿Cómo sé si mi patrón me dio de alta en el IMSS?', r: 'Descarga tu constancia de semanas cotizadas en línea con tu CURP, tu NSS y un correo. Ahí aparecen tus patrones con su registro. Tener NSS no significa estar dado de alta: eso lo hace tu patrón.' },
      { p: '¿Cuánto cuesta sacar el RFC o la constancia de situación fiscal?', r: 'Nada. El SAT recuerda que todos sus trámites son gratuitos; no le pagues a nadie por hacerlos.' },
    ],
    fuentes: [F.lft, F.lss, F.cff, F.lisr, F.satRfcCurp, F.satRfcMenores, F.satCsf, F.imssNss, F.imssSemanas, F.imssSemanasPrensa, F.renapo],
    relacionadas: [S.cv, S.carrera, S.becas],
  },

  // =============== 8. Jóvenes Construyendo el Futuro ===============
  // Revisada el 9 de noviembre de 2026: reglas de operación 2026 (DOF, firmadas el 31-12-2025), boletín 114/26 de la STPS
  // (2-10-2026), versión estenográfica de la conferencia del 5-10-2026 y preguntas frecuentes de la STPS.
  // No hay fecha exacta de reapertura: solo «en enero» (Presidenta). El total anual (12 × $9,582.47) es una cuenta, no un dato nuevo.
  {
    slug: S.jcf, llamado: 'tuEnVorkaJcf', actualizado: '2026-11-09', actualizadoTxt: 'noviembre de 2026',
    titulo: 'Jóvenes Construyendo el Futuro 2027: registro y requisitos',
    descripcion: 'El registro de Jóvenes Construyendo el Futuro vuelve en enero de 2027. Requisitos, documentos que conviene tener listos, cuánto paga y cuánto dura.',
    h1: 'Jóvenes Construyendo el Futuro: cuándo vuelve el registro y cómo prepararte',
    lead: 'Si tienes entre 18 y 29 años, no estudias ni trabajas y buscabas entrar a Jóvenes Construyendo el Futuro, ya viste que la plataforma no abrió en octubre. Aquí está qué dijeron la STPS y la Presidencia, cuándo se espera que vuelva, qué piden, cuánto paga en 2026 y qué cuidar para no perder tu lugar, con lo que dicen las reglas de operación del programa.',
    secciones: [
      { h2: 'Por qué no hay registro ahora', html: p('El 2 de octubre de 2026, la Secretaría del Trabajo y Previsión Social (STPS) publicó el boletín 114/26: por su <b>estrategia de focalización</b>, el programa no abrió la plataforma en octubre para nuevas vinculaciones, y el siguiente periodo se daría a conocer después.')
        + p('El 5 de octubre, en su conferencia de prensa, la presidenta Claudia Sheinbaum explicó que el programa no se suspende: se cumplió prácticamente la meta del año, de aquí a diciembre ya no habrá nuevas inscripciones y <b>las inscripciones inician nuevamente en enero</b>.')
        + caja('Lo que todavía no se sabe', p('Al 9 de noviembre de 2026 no hay una fecha exacta de reapertura ni un número de lugares para 2027. Solo se dijo «en enero». Si ves una fecha precisa en redes, búscala en los canales oficiales de la STPS antes de creerla.')) },
      { h2: 'Qué es y qué te da', html: p('Es un programa de la STPS que te vincula con un <b>centro de trabajo</b> (una empresa, un negocio, una institución u organización) para que te capacites ahí, con un tutor y un plan de actividades. Según sus reglas de operación 2026:')
        + ul([
          '<b>Apoyo económico mensual de $9,582.47</b>, igual en todo el país. La STPS explica que equivale a un salario mínimo mensual.',
          '<b>Hasta 12 meses</b> de capacitación, con hasta 12 pagos.',
          '<b>Seguro médico del IMSS</b> (enfermedades, maternidad y riesgos de trabajo) mientras participas. El alta la haces tú en el IMSS, por internet, en la app o en tu Unidad de Medicina Familiar.',
          'Al terminar, una <b>Constancia de Capacitación</b> que se emite en la plataforma, con código de validación, y que acredita los meses de experiencia.',
        ])
        + p('Si completas los 12 meses, la cuenta es 12 × $9,582.47 = <b>$114,989.64</b> en total. Ese monto es el de 2026; las reglas de 2027 todavía no se publican y pueden cambiarlo.')
        + nota('No es un empleo: las reglas dicen que la relación es de tutor y aprendiz, sin subordinación al centro de trabajo. Tampoco es una beca escolar.') },
      { h2: 'Quién puede entrar', html: ul([
          'Tener <b>entre 18 y 29 años</b> al momento de postularte.',
          '<b>No estar estudiando ni trabajando</b> cuando te postulas.',
          'Vivir en México. Si eres extranjero, necesitas un documento vigente que acredite tu estancia regular.',
        ])
        + p('Las reglas dan prioridad a jóvenes de municipios con alto rezago social o alta incidencia delictiva, y a grupos históricamente discriminados. Eso no quiere decir que los demás no puedan postularse; quiere decir que esos casos van primero cuando hay pocos lugares.') },
      { h2: 'Qué tener listo para enero', html: p('Según las reglas, el registro es en la plataforma del programa (jovenesconstruyendoelfuturo.stps.gob.mx) o en las oficinas autorizadas, y es <b>gratuito</b>. Para registrarte y postularte te piden:')
        + ol([
          ['Identificación oficial vigente', 'Legible y por ambos lados.'],
          ['Una foto tuya', 'Con el rostro descubierto, sin filtros ni ediciones, sosteniendo tu identificación.'],
          ['Comprobante de domicilio', 'Con no más de 3 meses de expedido al momento de postularte.'],
          ['Aceptar la carta compromiso', 'Declaras, bajo protesta de decir verdad, que tus datos son ciertos.'],
        ])
        + p('Esto es consejo nuestro: no esperes a que abra la plataforma para juntar papeles. Revisa que tu identificación no esté vencida y escanéala de los dos lados. El comprobante de domicilio sácalo cerca de la fecha, porque si tiene más de tres meses no te sirve. Y entra con un correo y un celular que sí revises, porque por ahí te van a contactar.') },
      { h2: 'Cómo funciona una vez que abre', html: ol([
          ['Te registras', 'En la plataforma o en una oficina autorizada.'],
          ['Eliges un centro de trabajo', 'Entre los espacios que te muestra la plataforma, según donde vives y lo que te interesa. La postulación depende de que haya presupuesto disponible.'],
          ['Primer encuentro', 'Contactas al centro y te presentas. El centro tiene al menos 4 días naturales para aceptarte o no.'],
          ['Empiezas', 'El día que indique el programa. La capacitación es de 5 a 8 horas diarias, 5 días a la semana, de preferencia de día.'],
          ['Evaluación cada mes', 'En la última semana de cada mes, tú evalúas a tu tutor y tu tutor te evalúa a ti en la plataforma. El pago depende de que cumplas tu plan de actividades.'],
        ])
        + p('Consejo nuestro para elegir: piensa en qué quieres poder poner en tu CV dentro de un año. Un lugar cerca de tu casa te ahorra pasajes, pero un lugar donde aprendas algo que te sirva para el trabajo que buscas vale más. Pregunta en el primer encuentro qué vas a hacer día a día.') },
      { h2: 'Lo que te puede sacar del programa', html: p('Las reglas distinguen entre desvincularte (sales de ese centro) y la baja definitiva. Algunas causas de desvinculación:')
        + ul([
          'Recibir al mismo tiempo <b>otra beca educativa</b> de otro programa, como la beca federal de prepa o de universidad.',
          'No cumplir los horarios o las actividades de tu plan.',
          'No atender los requerimientos o la supervisión del programa.',
        ])
        + p('Y algunas causas de <b>baja definitiva</b>:')
        + ul([
          'Dar datos o documentos falsos.',
          'Registrarte cuando ya estudiabas o trabajabas, o que el centro te contrate.',
          'Que otra persona tome la capacitación por ti, simularla o <b>prestar tu cuenta bancaria</b>.',
          'Agotar tus dos oportunidades.',
        ])
        + p('Tienes derecho a cambiar de centro una sola vez y, si te desvinculan, a una segunda oportunidad si hay presupuesto y espacios. Cuando terminas tu participación, no puedes volver a registrarte, salvo excepciones del programa.')
        + caja('Si ya tienes beca', p(`Si recibes la beca de prepa o de universidad del gobierno federal, no puedes tener las dos. Antes de decidir, compara: en ${a(r(S.becas), 'becas para prepa y universidad')} explicamos las becas que hay.`)) },
      { h2: 'Cuidado con los fraudes', html: ul([
          'El registro es gratuito. La STPS advierte que no le pagues a nadie por inscribirte y que reportes cualquier cobro al <b>079</b>.',
          'El apoyo se entrega directo, sin intermediarios, en un instrumento bancario a tu nombre. Las reglas prohíben que tu tutor o el centro te pidan tu tarjeta o tu cuenta.',
          'Consejo nuestro: desconfía de páginas o perfiles que prometan «apartarte un lugar» antes de enero.',
        ])
        + p('Para orientación, las reglas dan la línea 079 y la plataforma del programa. Para quejas contra servidores públicos, el Órgano Interno de Control en la STPS (quejas_oic@stps.gob.mx).') },
      { h2: 'Mientras tanto', html: p(`Esto es consejo nuestro. Usa noviembre y diciembre para tener lista tu historia: qué sabes hacer, qué te gustaría aprender y en qué tipo de lugar. Si todavía no tienes CV, ${a(r(S.cv), 'cómo hacer tu CV sin experiencia')} te lleva paso a paso, y te sirve igual para el programa que para buscar empleo por tu cuenta. Si estás pensando en volver a estudiar, ${a(r(S.carrera), 'cómo elegir carrera')} te ayuda a decidir.`) },
    ],
    faq: [
      { p: '¿Cuándo abre el registro de Jóvenes Construyendo el Futuro?', r: 'La STPS no abrió la plataforma en octubre de 2026 y la presidenta Claudia Sheinbaum dijo el 5 de octubre que las inscripciones inician nuevamente en enero. Al 9 de noviembre de 2026 no hay una fecha exacta publicada.' },
      { p: '¿Cuánto paga Jóvenes Construyendo el Futuro en 2026?', r: 'Según sus reglas de operación 2026, 9,582.47 pesos mensuales, igual en todo el país, hasta por 12 meses, más seguro médico del IMSS.' },
      { p: '¿Cuáles son los requisitos?', r: 'Tener entre 18 y 29 años al postularte, no estudiar ni trabajar y vivir en México. Para registrarte necesitas identificación oficial vigente, una foto sosteniéndola, comprobante de domicilio de no más de 3 meses y aceptar la carta compromiso.' },
      { p: '¿Puedo estar en Jóvenes Construyendo el Futuro y tener una beca?', r: 'No una beca educativa de otro programa: según las reglas de operación 2026, recibirla es causa de desvinculación.' },
      { p: '¿Se paga por registrarse?', r: 'No. El registro es gratuito. La STPS pide reportar cualquier cobro al 079.' },
    ],
    fuentes: [F.jcfReglas, F.jcfAviso, F.jcfPresidencia, F.jcfFaq],
    relacionadas: [S.cv, S.becas, S.carrera],
  },
  // =============== 9. Jornada laboral (reducción a 40 horas) ===============
  // Revisada el 11 de noviembre de 2026 contra el decreto de la LFT (DOF 01-05-2026, transitorios segundo a séptimo), el
  // decreto constitucional (DOF 03-03-2026, art. 123-A fracciones IV y XI) y el texto vigente de la LFT (reforma DOF 14-05-2026).
  // No afirmamos cómo debe repartir cada empresa las 46 horas (la ley dice que se acuerda: art. 58) ni el contenido de las
  // disposiciones de la STPS sobre el registro electrónico (art. 132-XXXIV): la ley solo dice que la STPS las expedirá.
  // El valor por hora del ejemplo es inventado; la ley no fija una fórmula para sacarlo.
  {
    slug: S.jornada, llamado: 'claraHoras', actualizado: '2026-11-11', actualizadoTxt: 'noviembre de 2026',
    titulo: 'Jornada laboral de 40 horas: qué cambia en 2027',
    descripcion: 'La jornada máxima baja de 48 a 46 horas el 1 de enero de 2027 y llega a 40 en 2030. Qué cambia en horas extra, descanso, sueldo y si eres menor de 18.',
    h1: 'Jornada laboral de 40 horas: qué cambia en enero de 2027 y qué no',
    lead: 'La reforma ya es ley, pero no llega de golpe: el 1 de enero de 2027 la jornada máxima baja de 48 a 46 horas a la semana y seguirá bajando hasta 40 en 2030. Aquí está qué cambia en tu horario, en las horas extra y en tu sueldo, qué aplica si tienes 15, 16 o 17 años y a dónde acudir si no te lo respetan, con lo que dicen el Diario Oficial y la Ley Federal del Trabajo.',
    secciones: [
      { h2: 'Qué se aprobó y desde cuándo', html: p('Son dos reformas. El 3 de marzo de 2026 se publicó en el Diario Oficial de la Federación (DOF) la reforma al artículo 123 de la Constitución que fija la jornada en <b>cuarenta horas semanales</b>. El 1 de mayo de 2026 se publicó la reforma a la Ley Federal del Trabajo que dice cómo se aplica; entró en vigor ese mismo día.')
        + p('El artículo 59 de la ley ya dice que la jornada ordinaria máxima es de 40 horas a la semana. Pero un artículo transitorio del decreto marca que se alcanza <b>poco a poco, cada 1 de enero</b>:')
        + tabla(['Desde el 1 de enero de', 'Jornada máxima a la semana', 'Tope de horas extra a la semana'], [
          ['2026', '48 horas', '9 horas'],
          ['2027', '<b>46 horas</b>', '9 horas'],
          ['2028', '44 horas', '10 horas'],
          ['2029', '42 horas', '11 horas'],
          ['2030', '40 horas', '12 horas'],
        ], 'Transitorios segundo y cuarto del decreto publicado en el DOF el 1 de mayo de 2026. Del 1 de mayo al 31 de diciembre de 2026 es el periodo para que empresas y trabajadores ajusten sus procesos.')
        + caja('¿Entonces ya trabajo 40 horas?', p('Todavía no. En 2026 el máximo sigue siendo 48 horas. El primer cambio que vas a notar es el de enero de 2027: dos horas menos a la semana.')) },
      { h2: 'Tu sueldo no puede bajar', html: p('El decreto lo dice sin rodeos (transitorio séptimo): <b>en ningún caso la reducción de la jornada implicará la disminución de sueldos, salarios o prestaciones</b>. La reforma constitucional dice lo mismo.')
        + p('Si en enero te dicen que como trabajas menos horas te van a pagar menos, eso va contra la ley. Más abajo te decimos qué hacer.') },
      { h2: 'Qué no cambia', html: ul([
          '<b>La jornada diaria:</b> ocho horas la diurna (de 6:00 a 20:00), siete la nocturna (de 20:00 a 6:00) y siete y media la mixta (artículos 60 y 61).',
          '<b>El descanso semanal:</b> por cada seis días de trabajo, por lo menos un día de descanso con salario completo (artículo 69).',
          '<b>La media hora de descanso</b> durante la jornada continua (artículo 63).',
          '<b>La prima dominical:</b> si trabajas en domingo, por lo menos 25 % más sobre el salario de un día ordinario (artículo 71).',
        ])
        + p('Lo nuevo es que la ley ahora dice que la jornada se puede <b>distribuir de común acuerdo</b> entre la empresa y quien trabaja (artículo 58). La ley no fija un solo horario para llegar a las 46 horas: eso se acuerda en cada lugar de trabajo, dentro de los límites de arriba.')
        + `<div class="gu-ej"><span class="gu-ej-t">Ejemplo propio de Vorka Learn, con cifras inventadas</span>
<p class="gu-ej-p">Trabajas de lunes a sábado, ocho horas diarias de día. ¿Cuántas horas son y qué pasa en 2027?</p>${ul([
          '6 días × 8 horas = <b>48 horas</b>: el máximo de 2026.',
          'En 2027 el máximo es de 46 horas, así que ese horario ya no cabe: sobran <b>2 horas</b> a la semana.',
          'Cómo se acomodan esas dos horas (por ejemplo, salir antes un día) lo acuerdan tú y tu empresa; la ley no impone una forma.',
        ])}</div>` },
      { h2: 'Horas extra: las reglas nuevas', html: p('La reforma cambió los artículos 66 y 68. Esto es lo que dicen hoy:')
        + ol([
          ['Se pagan al doble', 'Cada hora extra se paga con un 100 % más que una hora normal.'],
          ['Tienen tope semanal', 'La ley habla de hasta 12 horas a la semana, en hasta 4 horas diarias y un máximo de 4 días. Pero ese tope también sube poco a poco: <b>9 horas en 2026 y en 2027</b>, 10 en 2028, 11 en 2029 y 12 en 2030 (transitorio cuarto).'],
          ['Lo que pase del tope se paga al triple', 'Si te piden más horas extra que el tope, la ley permite como máximo 4 horas más a la semana y obliga a pagarlas con un 200 % más.'],
          ['Nunca más de 12 horas en un día', 'La suma de jornada normal más horas extra no puede pasar de 12 horas diarias (artículo 68).'],
          ['No estás obligado a trabajar de más', 'La ley dice que no estás obligado a trabajar más tiempo del que permite este capítulo (artículo 68).'],
        ])
        + `<div class="gu-ej"><span class="gu-ej-t">Ejemplo propio de Vorka Learn, con cifras inventadas</span>
<p class="gu-ej-p">Tu hora normal vale $50 y en una semana de 2027 trabajas 2 horas extra, dentro del tope. ¿Cuánto te deben por esas horas?</p>${ul([
          'Hora extra al doble: $50 × 2 = <b>$100</b>.',
          'Dos horas extra: 2 × $100 = <b>$200</b>.',
          'Si fuera una hora más allá del tope, se pagaría con 200 % más: $50 × 3 = <b>$150</b>.',
        ])}</div>`
        + nota('Cuánto vale tu hora depende de tu salario y tu horario; revisa tu contrato y tu recibo de nómina.') },
      { h2: 'Si tienes 15, 16 o 17 años', html: p('Para quienes son menores de edad, la ley ya tenía reglas propias que siguen igual:')
        + ul([
          'Si tienes menos de 16 años, tu jornada <b>no puede pasar de seis horas diarias</b>, en periodos de máximo tres horas con por lo menos una hora de descanso entre ellos (artículo 177).',
          'Si tienes menos de 18 años, <b>no puedes trabajar horas extra</b>, ni en domingo ni en días de descanso obligatorio (artículo 178). La reforma constitucional de 2026 lo repite.',
          'Si aun así te ponen a hacer horas extra, la ley dice que se pagan con 200 % más (artículo 178).',
        ])
        + p(`Si vas a empezar a trabajar, antes revisa ${a(r(S.papeles), 'qué papeles te van a pedir en tu primer empleo')}.`) },
      { h2: 'El registro de tu horario', html: p('La reforma agregó una obligación para las empresas (artículo 132, fracción XXXIV): <b>registrar de manera electrónica la jornada</b> de cada persona trabajadora, con hora de entrada y de salida, y entregarlo a la autoridad cuando lo pida.')
        + ul([
          'La Secretaría del Trabajo y Previsión Social (STPS) debe publicar reglas que digan a quién aplica y qué excepciones hay. Según el decreto, esas reglas entran en vigor el <b>1 de enero de 2027</b>.',
          'No cumplir con el registro puede costarle a la empresa una multa de 250 a 5,000 veces la Unidad de Medida y Actualización, UMA (artículo 994, fracción IV Bis).',
        ])
        + p('Esto es consejo nuestro: aunque tu empresa lleve el registro, anota tú también tus horas de entrada y salida, sobre todo los días con horas extra. Si algún día hay un desacuerdo, te sirve tener tu propia cuenta.') },
      { h2: 'Si no te lo respetan', html: ol([
          ['Habla y pide por escrito', 'Pregunta a recursos humanos cómo quedará tu horario en 2027 y pide la respuesta por escrito. Guarda tus recibos de nómina.'],
          ['Acude a PROFEDET', 'La Procuraduría Federal de la Defensa del Trabajo da orientación y representación gratuitas. Publica los teléfonos 800 911 7877 y 800 717 2942 y el correo orientacionprofedet@stps.gob.mx.'],
          ['No pagues por ayuda', 'PROFEDET aclara que nadie puede cobrarte por su asesoría.'],
        ]) },
    ],
    faq: [
      { p: '¿Cuándo empieza la jornada laboral de 40 horas?', r: 'La jornada máxima baja poco a poco cada 1 de enero: 46 horas en 2027, 44 en 2028, 42 en 2029 y 40 en 2030. En 2026 sigue siendo de 48 horas.' },
      { p: '¿Me pueden bajar el sueldo por trabajar menos horas?', r: 'No. El decreto dice que en ningún caso la reducción de la jornada implicará la disminución de sueldos, salarios o prestaciones.' },
      { p: '¿Cuántas horas extra me pueden pedir en 2027?', r: 'El tope es de 9 horas a la semana en 2027, pagadas al doble, sin pasar de 12 horas en un día sumando la jornada normal. Lo que pase del tope (máximo 4 horas más a la semana) se paga con 200 % más.' },
      { p: '¿Sigo teniendo un día de descanso a la semana?', r: 'Sí. Por cada seis días de trabajo te toca por lo menos un día de descanso con salario completo (artículo 69 de la Ley Federal del Trabajo).' },
      { p: '¿Si soy menor de edad puedo hacer horas extra?', r: 'No. Si tienes menos de 18 años, la ley prohíbe que trabajes horas extra, en domingo o en días de descanso obligatorio. Si tienes menos de 16, tu jornada no puede pasar de seis horas al día.' },
    ],
    fuentes: [F.dofJornadaLft, F.dofJornadaCpeum, F.lftJornada, F.profedet],
    relacionadas: [S.papeles, S.cv, S.jcf],
  },
  // =============== 10. Vacaciones y días de descanso de fin de año ===============
  // Revisada el 13 de noviembre de 2026 contra el texto vigente de la LFT (reforma DOF 14-05-2026). Los artículos 76 y 78
  // no cambiaron con la reforma de la jornada: su última reforma es la de vacaciones dignas (DOF 27-12-2022).
  // No afirmamos con qué valor se calcula la exención de ISR de la prima (la ley dice «salario mínimo general»; la guía del
  // aguinaldo explica la UMA), ni cómo corre exactamente el plazo para reclamar vacaciones: se manda a PROFEDET.
  // La ley no regula los cierres de fin de año de las empresas: lo que se dice de eso es consejo nuestro.
  // Los salarios de los ejemplos son inventados.
  {
    slug: S.vacaciones, llamado: 'claraVacaciones', actualizado: '2026-11-13', actualizadoTxt: 'noviembre de 2026',
    titulo: 'Días de vacaciones por año en México: tabla de la ley',
    descripcion: 'Con 1 año de trabajo te tocan 12 días de vacaciones; con 5, 20. Tabla completa por años, cómo se paga la prima y qué pasa si renuncias antes del año.',
    h1: 'Días de vacaciones por año en México: cuántos te tocan y cómo se paga la prima',
    lead: 'Al cumplir un año en tu trabajo te tocan por lo menos 12 días de vacaciones pagadas, más una prima de 25 %. Aquí está la tabla completa por años de servicio, cómo se paga, qué pasa si eres menor de edad o si dejas el trabajo antes del año, y qué te deben pagar si trabajas el 25 de diciembre o el 1 de enero, con lo que dicen la Ley Federal del Trabajo y la PROFEDET.',
    secciones: [
      { h2: 'Cuántos días te tocan', html: p('La Ley Federal del Trabajo (artículo 76) dice que, al tener más de un año de servicios, te toca un periodo anual de vacaciones pagadas de <b>por lo menos 12 días laborables</b>. Sube dos días por cada año, hasta llegar a 20; a partir del sexto año, sube dos días por cada cinco años de servicio. Así lo resume la PROFEDET:')
        + tabla(['Años de servicio', 'Días de vacaciones, por lo menos'], [
          ['1', '<b>12</b>'], ['2', '14'], ['3', '16'], ['4', '18'], ['5', '20'],
          ['6 a 10', '22'], ['11 a 15', '24'], ['16 a 20', '26'], ['21 a 25', '28'], ['26 a 30', '30'],
        ], 'Artículo 76 de la Ley Federal del Trabajo, reformado por el decreto publicado en el DOF el 27 de diciembre de 2022 (vigente desde el 1 de enero de 2023). Tabla de la PROFEDET.')
        + p('La ley habla de días <b>laborables</b>, es decir, días en los que te tocaría trabajar. Tu contrato o tu empresa pueden darte más días, pero no menos.')
        + caja('¿Ya cambió con la jornada de 40 horas?', p(`No. La reforma de la jornada no tocó las vacaciones: la tabla sigue siendo la de 2023. Lo que sí cambia en enero de 2027 lo explicamos en ${a(r(S.jornada), 'la guía de la jornada laboral')}.`)) },
      { h2: 'Cómo se toman', html: ul([
          'Del total, disfrutas <b>por lo menos 12 días seguidos</b>; la ley agrega que ese periodo puede distribuirse en la forma y el tiempo que decida la persona trabajadora (artículo 78).',
          'Tu empresa debe darte las vacaciones <b>dentro de los seis meses</b> siguientes a que cumples cada año de servicios (artículo 81).',
          'Cada año, tu empresa debe entregarte una <b>constancia</b> con tu antigüedad, los días que te tocan y la fecha en que debes tomarlos (artículo 81).',
          'Las vacaciones <b>no se pueden cambiar por dinero</b>: se tienen que disfrutar (artículo 79).',
        ])
        + p('Esto es consejo nuestro: pide tus vacaciones por escrito, con las fechas exactas, y guarda la respuesta. Si tu empresa cierra unos días en diciembre, pregunta también por escrito si esos días se van a contar como parte de tus vacaciones: la ley no tiene una regla específica para los cierres de fin de año.') },
      { h2: 'La prima vacacional', html: p('Además de tu salario normal durante esos días, te toca una <b>prima de por lo menos 25 %</b> sobre el salario de tus días de vacaciones (artículo 80).')
        + ejemplo('Ganas $400 al día y cumpliste tu primer año. ¿Cuánto te pagan por tus vacaciones?', ul([
          'Salario de tus 12 días: 12 × $400 = <b>$4,800</b>, que cobras como siempre aunque no trabajes.',
          'Prima vacacional mínima: 25 % de $4,800 = <b>$1,200</b>, aparte.',
        ]))
        + p('Sobre impuestos: la Ley del ISR (artículo 93, fracción XIV) exenta la prima vacacional que se da en forma general hasta el equivalente de 15 días de salario mínimo general; lo que pase de ahí sí paga ISR. En la guía del aguinaldo explicamos con qué valor se hace hoy esa cuenta. Tu retención exacta viene en tu recibo de nómina.') },
      { h2: 'Si tienes 15, 16 o 17 años', html: p('La ley tiene una regla propia: si eres menor de 18 años, te tocan <b>por lo menos 18 días laborables</b> de vacaciones pagadas al año (artículo 179). Y no puedes trabajar en días de descanso obligatorio (artículo 178).')
        + p(`Si vas a empezar a trabajar, revisa antes ${a(r(S.papeles), 'qué papeles te van a pedir en tu primer empleo')}.`) },
      { h2: 'Si dejas el trabajo antes del año', html: p('Si la relación de trabajo termina antes de que cumplas el año, te toca un pago <b>proporcional</b> al tiempo que trabajaste (artículo 79). Si trabajas por temporada o de forma discontinua, también te toca un periodo de vacaciones en proporción a los días trabajados (artículo 77).')
        + ejemplo('Ganas $400 al día y renuncias después de 182 días. ¿Cuánto te toca por vacaciones?', ul([
          'Días proporcionales: 12 ÷ 365 × 182 = 5.98 días.',
          'Pago: 12 ÷ 365 × 182 × $400 = <b>$2,393.42</b>.',
        ]))
        + nota('La ley no dice cómo se calcula la prima vacacional en este caso. Revisa tu finiquito y, si tienes dudas, pregunta en la PROFEDET.') },
      { h2: 'Quién más tiene vacaciones', html: ul([
          '<b>Trabajadoras y trabajadores del hogar:</b> tienen vacaciones, prima vacacional y pago de días de descanso, con las mismas reglas (artículos 334 Bis y 336 Bis).',
          '<b>Plataformas digitales:</b> la ley dice que el pago por cada tarea ya incluye la parte proporcional de vacaciones y prima vacacional (artículo 291-F).',
          '<b>Honorarios o independiente:</b> la ley laboral da vacaciones a quien tiene una relación de trabajo subordinada; si cobras por honorarios, no aplica.',
        ]) },
      { h2: 'El 25 de diciembre y el 1 de enero', html: p('Los dos son <b>días de descanso obligatorio</b> (artículo 74). En la lista también está el tercer lunes de noviembre, que en 2026 cae el lunes 16. El 12, el 24 y el 31 de diciembre <b>no</b> están en esa lista.')
        + p('Si te toca trabajar en un día de descanso obligatorio, la ley dice que te pagan el salario de ese día de descanso y, <b>además, un salario doble</b> por el servicio (artículo 75). Quiénes trabajan ese día lo acuerdan la empresa y las personas trabajadoras.')
        + ejemplo('Ganas $400 al día y trabajas el viernes 25 de diciembre. ¿Cuánto te deben por ese día?', ul([
          'Salario del día de descanso: <b>$400</b>.',
          'Salario doble por trabajarlo: 2 × $400 = <b>$800</b>.',
          'Total: $400 + $800 = <b>$1,200</b>.',
        ])) },
      { h2: 'Si no te las dan o no te las pagan', html: ol([
          ['Pídelas por escrito', 'Un correo o un mensaje a recursos humanos con las fechas que pides y los días que te tocan según la tabla. Guarda tus recibos de nómina y la constancia de vacaciones, si te la dieron.'],
          ['Acude a la PROFEDET', 'La Procuraduría Federal de la Defensa del Trabajo da orientación y representación gratuitas. Publica los teléfonos 800 911 7877 y 800 717 2942 y el correo orientacionprofedet@stps.gob.mx. Nadie puede cobrarte por su asesoría.'],
          ['No lo dejes pasar', 'En general, la ley da un año para reclamar, contado desde que la obligación es exigible (artículo 516). Pregunta en la PROFEDET cómo se cuenta en tu caso.'],
        ])
        + p('No dar las vacaciones que marca la ley puede costarle al patrón una multa de 50 a 250 veces la Unidad de Medida y Actualización, UMA (artículo 994, fracción I).') },
    ],
    faq: [
      { p: '¿Cuántos días de vacaciones me tocan en mi primer año?', r: 'Por lo menos 12 días laborables al cumplir un año de servicios, según el artículo 76 de la Ley Federal del Trabajo. Si eres menor de 18 años, por lo menos 18.' },
      { p: '¿Cuánto es la prima vacacional?', r: 'Por lo menos 25 % sobre el salario de tus días de vacaciones (artículo 80). Se paga aparte de tu salario normal.' },
      { p: '¿Me pueden pagar las vacaciones en lugar de dármelas?', r: 'No mientras sigas en el trabajo: la ley dice que las vacaciones no se pueden compensar con dinero. Si la relación de trabajo termina antes del año, sí te toca un pago proporcional.' },
      { p: '¿El 24 y el 31 de diciembre son días de descanso obligatorio?', r: 'No. En diciembre, el único día de descanso obligatorio es el 25. El 1 de enero también lo es.' },
      { p: '¿Cuánto me pagan si trabajo el 25 de diciembre?', r: 'El salario de ese día de descanso más un salario doble por trabajarlo, según el artículo 75 de la Ley Federal del Trabajo. Si eres menor de 18 años, no puedes trabajar ese día.' },
    ],
    fuentes: [F.lftVacaciones, F.dofVacaciones, F.profedetVacaciones, F.lisrPrima, F.profedet],
    relacionadas: [S.jornada, S.papeles, S.cv],
  },

  // =============== 11. Tu primera credencial del INE (elecciones 2027) ===============
  // Revisada el 23 de noviembre de 2026: acuerdo INE/CG519/2026 (puntos SEGUNDO 1, 2, 8, 9, 17 y 24; aprobado por
  // unanimidad el 3-sep-2026, según el acta de la sesión), LGIPE vigente (arts. 137, 138, 139 y 156), y las páginas del INE
  // de documentos, trámites y preguntas frecuentes, más el boletín del INE Sinaloa (cualquier módulo, INETEL).
  // No afirmamos cuándo se reabre la inscripción después del 25 de enero de 2027: el INE no lo ha publicado.
  // Lo demás (orden, revisar nombres, ir antes de enero) es consejo nuestro.
  conPlazo({
    slug: S.ine, llamado: 'simuladoresEdad', actualizado: '2026-11-23', actualizadoTxt: 'noviembre de 2026',
    titulo: 'Sacar la INE a los 17 años: requisitos y fecha límite 2027',
    descripcion: 'Sí puedes sacar la INE a los 17 si cumples 18 a más tardar el 6 de junio de 2027. Tienes hasta el 25 de enero. Qué documentos llevar y cómo tramitarla.',
    h1: 'Sacar la INE a los 17 años o por primera vez: requisitos y fechas para votar en 2027',
    lead: 'Si cumples 18 años antes de la elección del 6 de junio de 2027 o ese mismo día, puedes tramitar tu primera credencial para votar desde ahora, aunque hoy tengas 17. El plazo cierra el 25 de enero de 2027. Aquí están las fechas, los cuatro documentos, el paso a paso y el error que deja a mucha gente sin votar, con lo que dicen el INE y la ley electoral.',
    secciones: [
      { h2: '¿Te toca? Las fechas que importan', html: p('El Consejo General del INE aprobó en septiembre de 2026 el acuerdo INE/CG519/2026, con el calendario del padrón para las elecciones federales y locales de 2027. Para quien saca su credencial por primera vez, estas son las fechas:')
        + tabla(['Qué', 'Fecha'], [
          ['Quién puede inscribirse', 'Quien cumpla 18 años entre el 1 de septiembre de 2026 y el día de la elección, el 6 de junio de 2027.'],
          ['Inscripción al padrón y trámite de la credencial', 'Del 1 de septiembre de 2026 al <b>25 de enero de 2027</b>.'],
          ['Último día para recoger tu credencial', '<b>15 de marzo de 2027</b>.'],
          ['Día de la elección', 'Domingo 6 de junio de 2027.'],
        ], 'Fuente: acuerdo INE/CG519/2026, punto segundo (numerales 2 y 17).')
        + p('La ley electoral (LGIPE, artículo 139) pone como fecha límite el 30 de noviembre del año anterior a la elección para quienes cumplen 18 antes de los comicios. Para este proceso, el INE amplió ese plazo hasta el 25 de enero de 2027 para que más jóvenes alcancen a inscribirse.')
        + caja('Si cumples 18 después del 6 de junio de 2027', p('No entras en este periodo. En sus preguntas frecuentes, el INE explica que con 17 años no puedes tramitar la credencial, salvo cuando hay elecciones y cumples 18 a más tardar el día de la votación. En ese caso tendrás que esperar a tener 18 cumplidos; pregunta en INETEL cuándo se vuelven a recibir trámites.')) },
      { h2: 'Los cuatro documentos', html: p('Para inscribirte por primera vez, el INE pide cuatro documentos, todos <b>originales, sin tachaduras ni enmendaduras</b>:')
        + ol([
          ['Acta de nacimiento', 'No tiene que ser reciente: según el INE, basta con que sea legible y no esté maltratada. Si no la tienes o está en mal estado, la puedes tramitar en línea o en el Registro Civil.'],
          ['CURP', 'Actualizada. El INE la pide solo cuando es tu primera vez (o si te dieron de baja del padrón).'],
          ['Identificación con fotografía', 'Vigente, legible y en buen estado. Si no tiene vigencia, que no tenga más de 10 años de expedida.'],
          ['Comprobante de domicilio', 'Con no más de 3 meses de antigüedad. Si es un documento que se emite una vez al año, como el predial, debe ser del año en curso o del anterior.'],
        ])
        + p('Entre las identificaciones que acepta el INE, varias son fáciles de conseguir si estás estudiando:')
        + ul([
          'Credencial de una escuela pública o privada con reconocimiento oficial (secundaria, prepa, técnico o universidad).',
          'Documentos escolares con foto: certificado, constancia o diploma de estudios.',
          'Pasaporte, licencia de conducir o cartilla del Servicio Militar.',
          'Credencial de una institución de salud o de derechohabiente.',
        ])
        + p('Como comprobante de domicilio sirven, entre otros, los recibos de luz, agua, predial, teléfono, gas o televisión, y los estados de cuenta bancarios. Si llevas un recibo descargado de internet, el INE pide que puedas entrar a la cuenta de donde lo bajaste.')
        + caja('¿No tienes identificación o comprobante?', p('Puedes ir con <b>dos testigos</b>. Según el INE, la primera persona debe tener su credencial registrada en el mismo municipio o alcaldía de tu domicilio, y la segunda, en el mismo estado. Cada testigo puede serlo hasta cuatro veces en 120 días naturales.')) },
      { h2: 'Paso a paso', html: ol([
          ['Haz tu cita', `En ${ext('https://ine.mx/credencial/', 'ine.mx/credencial')}, en la opción «Haz una cita», o por teléfono en INETEL, al 800 433 2000 (gratis, de lunes a viernes de 9:00 a 18:00).`],
          ['Ve al módulo con tus cuatro documentos', 'El INE en Sinaloa recuerda que puedes ir al Módulo de Atención Ciudadana que tú elijas. Consejo nuestro: ve al que te quede más cerca, porque ahí mismo vas a tener que regresar por tu credencial.'],
          ['Revisión y registro', 'En el módulo revisan tus documentos y te toman foto, firma y huellas. También puedes elegir si tu domicilio aparece visible o no en la credencial.'],
          ['Guarda tu comprobante', 'Al final te entregan un comprobante con el número de tu solicitud. Lo vas a devolver cuando recojas tu credencial. Si lo pierdes, el INE indica que vayas al módulo y te identifican con tus huellas.'],
          ['Regresa a recogerla', 'En el mismo módulo donde hiciste el trámite, a más tardar el 15 de marzo de 2027.'],
        ])
        + caja('Es gratis', p('El INE señala que todos los trámites de la credencial son <b>gratuitos</b>. Nadie te puede cobrar por la cita ni por «apartarte» un lugar.')) },
      { h2: 'El paso que más se olvida: recogerla', html: p('Hacer el trámite no basta para votar. La ley (LGIPE, artículo 137) dice que la lista nominal, que es la lista de personas que pueden votar en cada casilla, se forma con los nombres de quienes <b>ya recibieron</b> su credencial.')
        + ul([
          'Las credenciales de quien hizo su trámite hasta el 25 de enero estarán en los módulos hasta el <b>15 de marzo de 2027</b>.',
          'Las que no se recojan para esa fecha se guardan en las juntas distritales del INE a partir del 5 de abril de 2027.',
          'Si pasan dos años y no la recoges, el INE indica que tendrás que pedir tu reincorporación al padrón y volver a hacer el trámite.',
        ])
        + p('Consejo nuestro: en cuanto hagas el trámite, pon en tu calendario una alarma para ir por ella y lleva el comprobante en tu cartera o tómale una foto.') },
      { h2: 'Si la pierdes antes de la elección', html: p('Según el mismo acuerdo del INE, si te roban la credencial o la pierdes, puedes pedir una <b>reposición</b> hasta el 8 de febrero de 2027, siempre que no cambies ningún dato. Del 9 de febrero al 21 de mayo de 2027 se puede pedir una <b>reimpresión</b>, también sin cambiar datos. El INE recomienda reportar el robo o la pérdida a INETEL.') },
      { h2: 'Antes de ir: revisa estos detalles', html: p('Esto es consejo nuestro, para no perder el viaje:')
        + ol([
          ['Que tu nombre coincida', 'Compara tu nombre en el acta, en la CURP y en tu identificación. Si hay una diferencia, pregunta en INETEL antes de ir qué documento te van a pedir.'],
          ['Que tu comprobante esté al día', 'Revisa la fecha: más de 3 meses y no te lo aceptan.'],
          ['Que todo sea original', 'Las copias no sirven para este trámite.'],
          ['No dejes todo para enero', 'El 25 de enero es la fecha límite. Si te falta un documento y tienes que regresar, necesitas margen.'],
        ])
        + p(`La credencial tiene una vigencia de 10 años, contados a partir del año en que se emite (LGIPE, artículo 156). Si también estás sacando papeles para trabajar, te explicamos la CURP, el RFC y el NSS en ${a(r(S.papeles), 'papeles para tu primer empleo')}.`) },
    ],
    faq: [
      { p: '¿Puedo sacar mi INE si tengo 17 años?', r: 'Sí, si cumples 18 a más tardar el 6 de junio de 2027, día de la elección. Según el acuerdo INE/CG519/2026, puedes inscribirte y tramitar tu credencial del 1 de septiembre de 2026 al 25 de enero de 2027.' },
      { p: '¿Cuál es la fecha límite para tramitar mi primera credencial y votar en 2027?', r: 'El 25 de enero de 2027. Después tienes hasta el 15 de marzo de 2027 para recogerla en el módulo donde hiciste el trámite.' },
      { p: '¿Qué documentos necesito para sacar mi INE por primera vez?', r: 'Cuatro, en original: acta de nacimiento, CURP, identificación con fotografía y comprobante de domicilio de no más de 3 meses. Si no tienes identificación o comprobante, puedes ir con dos testigos que cumplan los requisitos del INE.' },
      { p: '¿Cuánto cuesta sacar la credencial del INE?', r: 'Nada. El INE señala que todos los trámites de la credencial para votar son gratuitos.' },
      { p: '¿Puedo votar si hice el trámite pero no recogí mi credencial?', r: 'No. La lista nominal se forma con quienes ya recibieron su credencial (LGIPE, artículo 137). Recógela a más tardar el 15 de marzo de 2027.' },
    ],
    fuentes: [F.ineAcuerdo, F.ineActa, F.lgipe, F.ineTramite, F.ineDocs, F.ineFaq, F.ineSinaloa],
    relacionadas: [S.papeles, S.cv, S.becas],
  }, {
    // Desde el 26 de enero de 2027: la inscripción para esta elección ya cerró
    desde: '2027-01-26',
    titulo: 'INE por primera vez: qué hacer si ya cerró el plazo 2027',
    descripcion: 'La inscripción para votar en 2027 cerró el 25 de enero. Si ya hiciste el trámite, recoge tu INE antes del 15 de marzo. Si no, esto puedes hacer.',
    h1: 'Tu primera credencial del INE: qué hacer después del 25 de enero de 2027',
    lead: 'El plazo para inscribirte y votar el 6 de junio de 2027 cerró el 25 de enero. Si ya hiciste el trámite, te falta lo más importante: recoger tu credencial a más tardar el 15 de marzo. Si no alcanzaste, aquí están los cuatro documentos para tenerlos listos y a quién preguntarle cuándo se vuelven a recibir trámites, con lo que dicen el INE y la ley electoral.',
    cambios: [
      ['<p>El Consejo General del INE aprobó en septiembre', '<div class="gu-caja"><b>El plazo ya cerró</b><p>La inscripción para la elección de 2027 terminó el 25 de enero. El INE no ha publicado, en las fuentes que revisamos, cuándo vuelve a recibir trámites de primera vez: pregúntalo en INETEL, 800 433 2000.</p></div><p>El Consejo General del INE aprobó en septiembre'],
      ['No entras en este periodo.', 'No entrabas en este periodo.'],
      ['<b>Haz tu cita</b><span>En ', '<b>Pregunta cuándo se reabre y haz tu cita</b><span>En '],
      ['En el mismo módulo donde hiciste el trámite, a más tardar el 15 de marzo de 2027.', 'En el mismo módulo donde hiciste el trámite. Si lo hiciste antes del cierre, a más tardar el 15 de marzo de 2027.'],
      ['<b>No dejes todo para enero</b><span>El 25 de enero es la fecha límite. Si te falta un documento y tienes que regresar, necesitas margen.</span>', '<b>Ten todo listo</b><span>El plazo de esta elección cerró el 25 de enero. Con tus documentos juntos vas en cuanto se reabra el trámite.</span>'],
      ['Sí, si cumples 18 a más tardar el 6 de junio de 2027, día de la elección. Según el acuerdo INE/CG519/2026, puedes inscribirte y tramitar tu credencial del 1 de septiembre de 2026 al 25 de enero de 2027.', 'Por ahora no. Para la elección de 2027 se podía si cumplías 18 a más tardar el 6 de junio, pero la inscripción cerró el 25 de enero de 2027 (acuerdo INE/CG519/2026). Fuera de ese periodo necesitas tener 18 cumplidos.'],
      ['¿Cuál es la fecha límite para tramitar mi primera credencial y votar en 2027?', '¿Cuál fue la fecha límite para tramitar mi primera credencial y votar en 2027?'],
      ['El 25 de enero de 2027. Después tienes hasta el 15 de marzo de 2027 para recogerla en el módulo donde hiciste el trámite.', 'El 25 de enero de 2027. Si alcanzaste a hacer el trámite, tienes hasta el 15 de marzo de 2027 para recogerla en el mismo módulo.'],
    ],
  }),
  // =============== 12. Afore ===============
  // Revisada el 21 de noviembre de 2026: LSAR vigente (reforma DOF 14-11-2025: arts. 18-IV, 37-A, 74 y 76), CONSAR (localiza
  // tu Afore, primer acercamiento al SAR, registro, Catálogo de Trámites del SAR: registro y ahorro voluntario, comisiones
  // 2026 y máximo 2027) y PENSIONISSSTE (cuenta asignada). Las páginas de CONSAR de 2020, 2021 y 2024 son las vigentes en gob.mx.
  // No afirmamos porcentajes de aportación obligatoria (cambian por año con la reforma de 2020) ni cuál Afore conviene.
  // El saldo del ejemplo es inventado; las comisiones son las de CONSAR para 2026.
  {
    slug: S.afore, llamado: 'claraAfore', actualizado: '2026-11-21', actualizadoTxt: 'noviembre de 2026',
    titulo: 'En qué Afore estoy: cómo saberlo gratis y registrarte',
    descripcion: 'Tres formas gratis de saber en qué Afore estás, qué significa que tu cuenta esté asignada, cómo registrarte, cómo elegir bien y cuándo puedes cambiarte.',
    h1: 'Afore: cómo saber en cuál estás, registrarte y elegir bien desde tu primer empleo',
    lead: 'Si ya trabajaste con alta en el IMSS, aunque haya sido un trabajo de temporada, tienes una cuenta para tu retiro en alguna Afore, la hayas elegido o no. Aquí está cómo saber en cuál está, qué significa que esté «asignada», cómo registrarte, cómo comparar y cuándo puedes cambiarte, con lo que dicen la Ley de los Sistemas de Ahorro para el Retiro y la CONSAR.',
    secciones: [
      { h2: 'Qué es tu cuenta de Afore', html: p('Las Afore son las administradoras de los fondos para el retiro. Según la Ley de los Sistemas de Ahorro para el Retiro (artículo 74), si trabajas con alta en el IMSS tienes derecho a abrir tu <b>cuenta individual</b> en la administradora que tú elijas. Esa cuenta tiene cuatro subcuentas:')
        + ul([
          '<b>Retiro, cesantía en edad avanzada y vejez</b>: lo que se junta para tu pensión.',
          '<b>Vivienda</b>: la que se rige por la ley del Infonavit.',
          '<b>Aportaciones voluntarias</b>: lo que tú decidas ahorrar de más.',
          '<b>Aportaciones complementarias de retiro</b>.',
        ])
        + p('Tu estado de cuenta muestra las aportaciones de tu patrón, del Estado y tuyas, y los días que cotizaste en cada bimestre (artículo 37-A). La CONSAR, que regula a las Afore, recuerda que <b>solo tu Afore</b> puede darte estados de cuenta, constancias de saldo y el detalle de tus movimientos.')
        + p(`Para todo lo que sigue vas a necesitar tu Número de Seguridad Social. Si no lo tienes a la mano, en ${a(r(S.papeles), 'la guía de papeles para tu primer empleo')} explicamos cómo sacarlo o localizarlo gratis.`) },
      { h2: 'Si nunca elegiste: tu cuenta puede estar «asignada»', html: p('Si empezaste a trabajar y nunca elegiste Afore, la ley no deja tu dinero sin dueño. El artículo 76 dice que las cuentas de quienes no eligieron administradora y que recibieron aportaciones durante <b>al menos seis bimestres seguidos</b> se asignan a las Afore con mayor rendimiento neto. Ese proceso se hace <b>una vez al año</b>. Mientras tanto, esos recursos se quedan depositados en el Banco de México.')
        + p('Estar asignado no es lo mismo que estar registrado. PENSIONISSSTE, la Afore pública, explica que en una cuenta asignada la Afore administra tu dinero, pero puede no tener tu expediente ni tus datos de contacto. Eso puede traer problemas:')
        + ul([
          'Que no te lleguen tus estados de cuenta.',
          'Que se te compliquen trámites como actualizar tus datos o hacer ahorro voluntario.',
          'Que tus beneficiarios batallen para reclamar el dinero si no los registraste.',
        ])
        + caja('Si tu Afore asignada no te registra', p('La ley dice que si después de dos años una Afore no registra las cuentas que le asignaron, la asignación caduca y la cuenta se reasigna (artículo 76). Registrarte tú evita que tu cuenta ande de un lado a otro sin que lo sepas.')) },
      { h2: 'Cómo saber en qué Afore estás', html: p('La CONSAR da tres formas, todas sin costo:')
        + ol([
          ['Por teléfono', 'Llama a SARTEL, al 55 1328 5000, y elige la opción 2, «Localiza tu AFORE».'],
          ['Por internet', 'En AforeWeb (aforeweb.com.mx), en la sección «Localiza tu AFORE».'],
          ['Con la app', 'En AforeMóvil, para iPhone y Android.'],
        ])
        + p('Te van a pedir tu <b>NSS</b> si cotizas en el IMSS, o tu <b>CURP</b> si cotizas en el ISSSTE. Los dos vienen en tus recibos de nómina. Por seguridad, la CONSAR solo permite <b>una consulta al día</b>.')
        + nota('Consejo nuestro: si la consulta dice que no tienes Afore, revisa primero que tu patrón te haya dado de alta en el IMSS. Recuerda que la asignación solo llega después de seis bimestres seguidos con aportaciones.') },
      { h2: 'Cómo registrarte en una Afore', html: p('Registrarte es elegir tú la Afore que va a administrar tu cuenta. Según la CONSAR, puedes hacerlo de dos formas:')
        + ul([
          '<b>En línea, con AforeMóvil</b>: necesitas tu CURP, un correo electrónico y una identificación oficial vigente. Si ya cotizaste en el IMSS, captura tu NSS cuando te lo pida.',
          '<b>En persona</b>: en una sucursal de la Afore o pidiendo la visita de un agente promotor. También puedes hacer una pre-solicitud en AforeWeb; la Afore debe contactarte en un plazo no mayor a seis días hábiles.',
        ])
        + p('Para armar tu expediente, el Catálogo de Trámites del SAR pide:')
        + tabla(['Qué', 'Detalle, según la CONSAR'], [
          ['Identificación oficial vigente', 'INE, pasaporte o matrícula consular. Si eres menor de edad: tu acta de nacimiento o tu pasaporte, o la identificación de tu mamá, tu papá o tu tutor.'],
          ['Comprobante de domicilio', 'De no más de tres meses: luz, teléfono, gas, agua, predial, estado de cuenta bancario o de tienda departamental, o tu Constancia de Situación Fiscal.'],
          ['Tu firma y tu consentimiento', 'Se toman tu fotografía, tus huellas y tu firma digital, y se graba un video en el que das tu consentimiento. Firmas la solicitud, el contrato y el documento de rendimiento neto.'],
        ], 'Fuente: CONSAR, Catálogo de Trámites del SAR y «¿Cómo me registro en una AFORE?».')
        + p('La Afore debe avisarte el resultado en <b>hasta cinco días hábiles</b> después de terminar el trámite, o en hasta veinte si tu cuenta estaba asignada a otra Afore. Si te aceptan, te manda una constancia de registro; si te rechazan, un documento con los motivos.')
        + nota('Consejo nuestro: aprovecha el registro para designar a tus beneficiarios y para dejar un correo y un celular que sí revises.') },
      { h2: 'Cómo comparar Afores', html: p('La CONSAR pone tres herramientas para comparar: <b>servicios</b>, <b>comisiones</b> y <b>rendimientos</b> (el indicador de rendimiento neto). Su regla para elegir es corta: a mayor rendimiento neto, mayor pensión.')
        + p('Sobre comisiones, la CONSAR autorizó para 2026 que nueve Afores cobren <b>0.54 %</b> anual sobre el saldo y PENSIONISSSTE <b>0.52 %</b>. Para 2027 fijó un máximo de <b>0.53 %</b>.')
        + ejemplo('Tienes $20,000 en tu Afore. ¿Cuánto pagas de comisión en un año?', ul([
          'Con 0.54 %: $20,000 × 0.0054 = <b>$108</b>.',
          'Con 0.52 %: $20,000 × 0.0052 = <b>$104</b>.',
        ]))
        + p('Esto es consejo nuestro: con comisiones tan parecidas, la diferencia grande suele estar en el rendimiento neto y en el servicio. Revisa la tabla comparativa que viene en tu estado de cuenta antes de decidir.') },
      { h2: 'Cuándo puedes cambiarte', html: p('Cambiarte de Afore se llama <b>traspaso</b>. La ley (artículo 74) dice que puedes hacerlo:')
        + ul([
          'Una vez que pasó <b>un año</b> desde que te registraste o desde tu último traspaso.',
          'Antes del año, si te cambias a una Afore con <b>mayor rendimiento neto</b>. En ese caso tienes que quedarte al menos doce meses en la nueva.',
          'Si tu Afore cambia su régimen de inversión o de comisiones, entra en disolución o se fusiona con otra.',
        ])
        + p('Si tu cuenta fue asignada, también puedes traspasarla en esos mismos términos (artículo 76).') },
      { h2: 'Revisa tu estado de cuenta', html: p('La ley obliga a tu Afore a mandarte tu estado de cuenta <b>por lo menos tres veces al año, cada cuatro meses</b>, al domicilio que le diste (artículo 18, fracción IV). La CONSAR dice que revisarlo toma unos diez minutos. Ahí vienen tu saldo, tus aportaciones, tus rendimientos, la comisión que te cobraron y una tabla para comparar Afores.')
        + p('Consejo nuestro: busca los <b>días cotizados de cada bimestre</b>. Si trabajaste y un bimestre aparece vacío, pregúntale a Recursos Humanos y revisa tu constancia de semanas cotizadas del IMSS.') },
      { h2: 'Si quieres ahorrar de más', html: p('Además de lo que pone tu patrón, puedes hacer <b>ahorro voluntario</b>. Según la CONSAR, puedes depositar desde $50 en tiendas y otros puntos de la red comercial, programar cargos a tu cuenta de débito en AforeWeb o AforeMóvil, o pedirle a tu patrón por escrito que te lo descuente de la nómina. Para eso necesitas estar registrado.')
        + p(`Esto es consejo nuestro: si todavía no tienes un fondo para emergencias, empieza por ahí. Lo que va a tu cuenta de retiro está pensado para el largo plazo. En ${a('/learn/finanzas/como-ahorrar-si-eres-joven/', 'cómo ahorrar si eres joven')} te explicamos cómo armar tu fondo para emergencias.`) },
    ],
    faq: [
      { p: '¿Cómo sé en qué Afore estoy?', r: 'Llama a SARTEL al 55 1328 5000 (opción 2), entra a AforeWeb en «Localiza tu AFORE» o usa la app AforeMóvil. Necesitas tu NSS si cotizas en el IMSS o tu CURP si cotizas en el ISSSTE. Solo se permite una consulta al día.' },
      { p: '¿Qué significa que mi cuenta esté asignada?', r: 'Que nunca elegiste Afore y la CONSAR asignó tu cuenta a una con mayor rendimiento neto, después de al menos seis bimestres seguidos con aportaciones (artículo 76 de la Ley de los Sistemas de Ahorro para el Retiro). Conviene registrarte para que la Afore tenga tus datos.' },
      { p: '¿Cuánto cuesta registrarse en una Afore?', r: 'La CONSAR presenta el registro como tu derecho a elegir Afore y no menciona ningún costo. Necesitas tu CURP, una identificación oficial vigente y, en persona, un comprobante de domicilio de no más de tres meses.' },
      { p: '¿Puedo tener Afore si soy menor de edad?', r: 'Sí. El Catálogo de Trámites del SAR acepta como identificación, para menores de edad, el acta de nacimiento, el pasaporte o la identificación de quien ejerza la patria potestad o la tutela.' },
      { p: '¿Cada cuánto me puedo cambiar de Afore?', r: 'Una vez al año, contado desde tu registro o tu último traspaso. Puedes hacerlo antes si te cambias a una Afore con mayor rendimiento neto, pero luego debes quedarte al menos doce meses (artículo 74).' },
    ],
    fuentes: [F.lsar, F.consarLocaliza, F.consarPrimer, F.consarRegistro, F.consarTramiteRegistro, F.consarTramiteVoluntario, F.consarComisiones2026, F.consarMaximo2027, F.pensionisssteAsignada],
    relacionadas: [S.papeles, S.vacaciones, S.jornada],
  },
  // =============== 13. Llave MX ===============
  // Revisada el 25 de noviembre de 2026: Lineamientos de Llave MX (DOF 06-02-2025: arts. 1 a 9, 11, 14 a 17, 20, 23 a 26,
  // 28, 29 y 31, y transitorios), Ley Nacional para Eliminar Trámites Burocráticos (DOF 16-07-2025: arts. 64, 65, 72 y 74),
  // manual del CFCRL (pantallas de «Crear cuenta», el CABI 079 y el sitio de actualización de medios de contacto) y tres
  // notas de Programas para el Bienestar sobre los registros de becas de 2026. llave.gob.mx bloquea las consultas
  // automáticas, así que no citamos sus preguntas frecuentes. No afirmamos fechas de registro de 2027 (no se habían
  // publicado), ni que la Llave MX Verificada ya esté disponible para todos, ni una edad mínima: no la encontramos.
  {
    slug: S.llave, llamado: 'pesoBeca', actualizado: '2026-12-21', actualizadoTxt: 'diciembre de 2026',
    titulo: 'Llave MX: crear cuenta, iniciar sesión y recuperarla',
    descripcion: 'Cómo crear tu Llave MX con tu CURP, iniciar sesión para la Beca Benito Juárez y otras becas, y qué hacer si olvidaste tu contraseña o cambiaste de celular.',
    h1: 'Llave MX: cómo crear tu cuenta, iniciar sesión y recuperarla',
    lead: 'Llave MX es tu cuenta única para los trámites digitales del gobierno y para pedir las becas Benito Juárez, Jóvenes Escribiendo el Futuro y Rita Cetina. <b>Se crea con tu CURP, un celular y un correo, y entras con tu celular o correo y tu contraseña.</b> El sitio oficial es llave.gob.mx; aquí te explicamos cómo crearla, entrar y recuperarla.',
    secciones: [
      { h2: 'Qué es Llave MX', html: p('La Ley Nacional para Eliminar Trámites Burocráticos, publicada en julio de 2025, define Llave MX como el <b>mecanismo de autenticación e identificación de las personas en medios digitales</b> (artículo 64). Dicho más fácil: es tu usuario y contraseña para los trámites del gobierno en internet. La administra la ATDT, la dependencia federal de transformación digital y telecomunicaciones, en llave.gob.mx.')
        + p('Lo que dicen sus lineamientos, publicados en el Diario Oficial el 6 de febrero de 2025:')
        + ul([
          'Toda cuenta va <b>asociada a tu CURP</b> (artículo 65 de la ley).',
          'Es <b>única, personal e intransferible</b>: solo la puede usar su titular o su representante (artículo 3).',
          'Lo que tramites con ella tiene la <b>misma validez</b> que si lo hicieras en persona con papeles (artículo 4).',
          'Al usarla para un trámite <b>aceptas recibir notificaciones por medios electrónicos</b> (artículo 4). Por eso importa que tu correo y tu celular estén al día.',
        ])
        + p('La ley también dice que toda plataforma digital de trámites que habiliten las autoridades debe integrar el inicio de sesión de Llave MX (artículo 74), y la ATDT debe publicar en gob.mx los trámites que ya se pueden hacer con ella (artículo 28 de los lineamientos).') },
      { h2: 'Para qué la vas a necesitar', html: p('Si estudias, el uso más claro está en las becas federales. Según las notas de Programas para el Bienestar sobre los registros de 2026:')
        + tabla(['Beca', 'Quién entra con su Llave MX', 'Registro en 2026'], [
          ['Benito Juárez (prepa)', 'La o el estudiante, en becabenitojuarez.gob.mx.', 'Del 17 al 30 de septiembre.'],
          ['Jóvenes Escribiendo el Futuro (universidad)', 'La o el estudiante, en becajovenesescribiendoelfuturo.gob.mx.', 'Del 18 al 30 de septiembre.'],
          ['Rita Cetina (primaria y secundaria)', 'La madre, el padre, la tutora o el tutor, en becaritacetina.gob.mx.', 'Del 26 de octubre al 6 de noviembre.'],
        ], 'Fuente: Programas para el Bienestar (18 de septiembre y 26 de octubre de 2026). Al 25 de noviembre de 2026 no encontramos fechas oficiales para 2027.')
        + p('En las becas de prepa y de universidad, esas notas describen el registro también para quien es menor de edad: entras con tu Llave MX y luego agregas la CURP, el celular, el correo y la identificación de tu mamá, papá o tutor.')
        + p(`Esto es consejo nuestro: los registros de 2026 duraron de dos a tres semanas. Crear tu cuenta con calma, antes de que abra la convocatoria, te ahorra el estrés de hacerlo el último día con la página saturada. Las becas las explicamos en ${a(r(S.becas), 'becas para prepa y universidad')} y en ${a(r(S.rita), 'Beca Rita Cetina')}.`) },
      { h2: 'Qué datos te piden', html: p('Para una persona mexicana, el artículo 9 de los lineamientos pide:')
        + ul([
          'Tu <b>CURP</b>, y con ella tu nombre, apellidos, sexo, fecha y lugar de nacimiento.',
          'Tu <b>domicilio</b>.',
          'Un <b>número de celular</b> y un <b>correo electrónico</b>.',
          'Una <b>contraseña</b> que tú eliges.',
        ])
        + p('En la práctica no capturas todo a mano: al validar tu CURP, tus datos personales se llenan solos y tú agregas el código postal, la colonia, el celular y el correo. Las personas extranjeras se registran con sus datos y un documento de identificación, como pasaporte o tarjeta de residente (artículo 10).')
        + nota('Consejo nuestro: usa un correo y un número que sean tuyos y que vayas a conservar. Si te registras con el celular de alguien más, cada código de verificación le va a llegar a esa persona.') },
      { h2: 'Cómo crear tu cuenta, paso a paso', html: p('Así describe la creación de la cuenta el manual del Centro Federal de Conciliación y Registro Laboral, una de las dependencias que ya usan Llave MX (enero de 2026):')
        + ol([
          ['Entra a «Crear cuenta»', 'En la pantalla para iniciar sesión con Llave MX, da clic en «Crear cuenta».'],
          ['Elige «Soy mexicano» y escribe tu CURP', 'Marca la casilla «No soy un robot» y da clic en «Validar CURP».'],
          ['Completa tu domicilio', 'Si tu CURP es correcta, tus datos aparecen solos. Escribe tu código postal y elige tu colonia.'],
          ['Captura tu celular y tu correo', 'El manual pide que sean reales y personales, porque con ellos se valida tu identidad.'],
          ['Crea tu contraseña', 'Lee y acepta el aviso de privacidad y los términos y condiciones, y da clic en «Finalizar».'],
          ['Verifica tu celular y tu correo', 'Te llegan un SMS y un correo con un enlace. El manual dice que este paso es <b>indispensable</b> para terminar de crear tu Llave MX.'],
        ])
        + caja('Si tu CURP no pasa', p(`Llave MX se apoya en tu CURP. Si al validarla sale un error, revisa primero que tus datos estén bien en la consulta de RENAPO; en ${a(r(S.papeles), 'papeles para tu primer empleo')} explicamos cómo consultarla e imprimirla gratis. La ley dice que si no tienes CURP, la dependencia debe ayudarte a obtenerla y no puede negarte el trámite por eso (artículo 66).`)) },
      { h2: 'Cómo iniciar sesión con Llave MX', html: p('Para entrar a cualquier plataforma que use Llave MX escribes <b>tu celular o tu correo y tu contraseña</b> (artículo 11 de los lineamientos). Entra siempre desde el sitio de tu trámite:')
        + ul([
          `Tu cuenta: ${a('https://www.llave.gob.mx/', 'llave.gob.mx')}.`,
          `Beca Benito Juárez de prepa: ${a('https://becabenitojuarez.gob.mx/', 'becabenitojuarez.gob.mx')}.`,
          `Jóvenes Escribiendo el Futuro: ${a('https://becajovenesescribiendoelfuturo.gob.mx/', 'becajovenesescribiendoelfuturo.gob.mx')}.`,
          `Beca Rita Cetina: ${a('https://becaritacetina.gob.mx/', 'becaritacetina.gob.mx')}; ahí entra la madre, el padre, la tutora o el tutor con su propia cuenta.`,
        ])
        + nota('Vorka Learn es una guía independiente: no es un sitio del gobierno y aquí nunca te pedimos tu CURP ni tu contraseña.') },
      { h2: 'Básica y Verificada: qué cambia', html: p('Los lineamientos definen dos niveles (artículos 6 a 8):')
        + tabla(['Nivel', 'Qué es'], [
          ['Llave MX Básica', 'La que obtienes al crear tu cuenta. Tu identidad se valida con tu CURP.'],
          ['Llave MX Verificada', 'La Básica más un factor que confirma que eres tú. Puede incluir una firma electrónica.'],
        ], 'Fuente: Lineamientos de Llave MX, DOF 6 de febrero de 2025.')
        + p('Para pasar a Verificada, el artículo 14 da tres opciones, y la ATDT puede sumar otras:')
        + ul([
          '<b>Credencial para votar</b>: capturas el CIC o el OCR, que se validan con el INE (artículo 15).',
          '<b>e.firma</b>: capturas tu RFC, que se valida con el SAT (artículo 16).',
          '<b>Pasaporte</b>: capturas el número de registro del Padrón de Pasaportes, que se valida con la SRE (artículo 17).',
        ])
        + p('Cada dependencia decide qué nivel pide para cada trámite, y si pide la Verificada, el mismo sitio debe darte cómo verificarla (artículo 8). Los lineamientos dijeron que la ATDT avisaría en llave.gob.mx cuando la Verificada estuviera disponible; no pudimos confirmar en una fuente oficial si ya está abierta para todas las personas.')
        + p(`Si todavía no tienes INE, en ${a(r(S.ine), 'tu primera credencial del INE')} explicamos cómo sacarla.`) },
      { h2: 'Si olvidas tu contraseña o cambias de celular', html: p('Primero intenta restablecer tu contraseña. Si aun así no puedes entrar, los lineamientos prevén una <b>actualización</b> de tu Llave MX en dos casos (artículo 25):')
        + ul([
          'Necesitas cambiar tu celular o tu correo y ya no tienes acceso a tu cuenta.',
          'Perdiste tus datos de acceso y no puedes entrar ni restableciendo la contraseña.',
        ])
        + p('En esos casos das aviso a la ATDT por los medios que tiene la plataforma. Las solicitudes las atiende el Centro de Atención para el Bienestar, CABI (artículo 26). El manual del Centro Federal de Conciliación da dos vías:')
        + ul([
          'Llamar al CABI al <b>079</b>, para dudas sobre la creación de la cuenta y la recuperación de tus claves.',
          'Actualizar tus medios de contacto en actualizacionmedios.atdt.gob.mx.',
        ])
        + p('No crees una segunda cuenta para salir del paso: los lineamientos dicen que la Llave MX es única para cada persona (artículo 3).') },
      { h2: 'Cuida tu Llave MX', html: p('Con tu Llave MX alguien podría pedir trámites a tu nombre, así que los lineamientos te ponen obligaciones (artículo 23): dar datos verdaderos, mantener tus claves confidenciales y al día, y <b>avisar a la ATDT</b> si las pierdes o si alguien las roba o se hace pasar por ti. Si se comprueba la suplantación o el robo, tu cuenta se cancela y puedes generar una nueva desde la plataforma (artículo 24). También puedes pedir tú la cancelación.')
        + p('Sobre tus datos, la ATDT es la responsable de tratarlos y puede usarlos para llenar de antemano los formatos de otros trámites (artículo 31). La ley dice que solo si tú lo pides, y con tu consentimiento, se pueden asociar a tu Llave MX tu fotografía y tus huellas (artículo 72).')
        + p('Esto es consejo nuestro:')
        + ul([
          'Escribe tu contraseña solo en páginas cuya dirección termine en <b>.gob.mx</b>.',
          'No le des tu contraseña ni los códigos que te llegan a nadie que te ofrezca «registrarte», «acelerar» una beca o «arreglar» tu cuenta. Las notas oficiales describen el trámite para hacerlo tú, desde tu propia cuenta.',
          'Si un café internet o una papelería te ayuda con el registro, cierra sesión al terminar y cambia tu contraseña en cuanto puedas.',
          'Guarda el comprobante de cada solicitud que hagas: en las becas, el folio que viene ahí es con el que le das seguimiento.',
        ]) },
    ],
    faq: [
      { p: '¿Qué necesito para crear mi Llave MX?', r: 'Tu CURP, tu código postal y colonia, un número de celular, un correo electrónico y una contraseña. Al final tienes que verificar tu celular y tu correo con el enlace que te llega por SMS y por correo.' },
      { p: '¿Necesito Llave MX para pedir una beca?', r: 'En 2026, sí: las notas de Programas para el Bienestar indican que el registro de la Beca Benito Juárez, de Jóvenes Escribiendo el Futuro y de la Beca Rita Cetina se hizo en línea con Llave MX. En la Rita Cetina la usa la madre, el padre o el tutor.' },
      { p: '¿Puedo tener dos cuentas de Llave MX?', r: 'No. Según el artículo 3 de sus lineamientos, la Llave MX es única para cada persona, intransferible y solo la puede usar su titular o su representante.' },
      { p: '¿Qué hago si cambié de número y no puedo entrar?', r: 'Puedes pedir la actualización de tus medios de contacto (artículo 25 de los lineamientos). El manual del Centro Federal de Conciliación indica el sitio actualizacionmedios.atdt.gob.mx y el teléfono 079 del Centro de Atención para el Bienestar.' },
      { p: '¿Qué diferencia hay entre Llave MX Básica y Verificada?', r: 'La Básica se valida con tu CURP. La Verificada agrega un factor más: tu credencial para votar, tu e.firma o tu pasaporte, que se validan con el INE, el SAT o la SRE. Cada dependencia decide cuál pide para cada trámite.' },
    ],
    fuentes: [F.lnetb, F.llaveLineamientos, F.llaveManual, F.bienestarBbj, F.bienestarJef, F.bienestarRita, F.renapo],
    relacionadas: [S.becas, S.rita, S.ine],
  },
  // =============== 14. Cartilla del Servicio Militar Nacional ===============
  // Revisada el 27 de noviembre de 2026: Ley del Servicio Militar (DOF 18-05-2022: arts. 5, 11, 15, 26, 42, 43, 49 y 51),
  // páginas de Defensa en gob.mx (alistamiento, remisos y reposición), Formato universal para trámites del S.M.N. 2026,
  // comunicado de Defensa del 7 de noviembre de 2025 sobre el sorteo de la Clase 2007, y boletines de dos ayuntamientos
  // sobre el sorteo de la Clase 2008 (22 y 23 de noviembre de 2026). transparencia.sedena.gob.mx no respondió desde
  // nuestro entorno, así que no la citamos. No afirmamos: la convocatoria de la Clase 2009 ni la fecha de su sorteo (no
  // encontramos un comunicado federal de 2027), el registro de mujeres voluntarias en 2027, ni que el adiestramiento
  // en dos escalones de tres meses aplique en todo el país (solo lo dijo el representante de la 31 Zona Militar).
  {
    slug: S.cartilla, llamado: 'simuladoresEdad', actualizado: '2026-12-30', actualizadoTxt: 'diciembre de 2026',
    titulo: 'Cartilla militar 2027: requisitos y fechas (clase 2009)',
    descripcion: '¿Naciste en 2009? Tu cartilla se tramita del 2 de enero al 15 de octubre de 2027 y es gratis. Qué documentos y fotos llevar, el sorteo y los remisos.',
    h1: 'Cartilla militar 2027 (servicio militar): requisitos, fotos, fechas y sorteo',
    lead: 'Si naciste en 2009, en 2027 te toca tramitar tu cartilla militar: <b>del 2 de enero al 15 de octubre, gratis y en persona</b>, en la junta de reclutamiento de tu municipio. Llevas acta de nacimiento, CURP, comprobante de domicilio, comprobante de estudios y cuatro fotos. Aquí está cada requisito y qué hacer si ya se te pasó el año.',
    secciones: [
      { h2: 'Quién la tramita y cuándo', html: p('La Ley del Servicio Militar dice que el servicio de las armas se presta <b>por un año en el activo a los 18 años</b>, y después en la reserva: la primera hasta los 30 años y la segunda hasta los 40 (artículo 5). Todos los mexicanos en edad militar tienen la obligación de inscribirse en su Junta Municipal de Reclutamiento o en un consulado, en las fechas que fije la Defensa (artículo 11).')
        + p('A cada generación se le llama «clase» por su año de nacimiento. En su comunicado de noviembre de 2025, la Defensa llamó al sorteo a la Clase 2007 y a los remisos: quienes tramitaron su cartilla en 2025, el año en que cumplieron 18. Siguiendo esa lógica, en 2027 le toca a la Clase 2009.')
        + tabla(['Dato', 'Lo que dice la Defensa'], [
          ['Cuándo', 'Del <b>2 de enero al 15 de octubre</b> de cada año.'],
          ['Dónde', 'En la Junta Municipal o Alcaldía de Reclutamiento más cercana a tu domicilio, o en el consulado de México si vives en el extranjero.'],
          ['Costo', 'Gratis.'],
          ['Cita', 'No hace falta.'],
          ['Quién va', 'Tú en persona: te toman una huella dactilar, así que nadie puede hacerlo en tu lugar.'],
        ], 'Fuente: Defensa, página de alistamiento en gob.mx. Al 27 de noviembre de 2026 no encontramos un comunicado federal específico para la Clase 2009.')
        + caja('Confirma qué día abre tu junta', p('El 2 de enero de 2027 cae en sábado, así que es posible que tu junta empiece a recibir documentos días después. Antes de ir, pregunta en tu presidencia municipal o alcaldía el día y el horario.'))
        + p('Las mujeres pueden participar de forma voluntaria. En el comunicado de 2025, la Defensa invitó a quienes quisieran hacerlo a registrarse en la instalación militar más cercana durante los primeros días de enero de 2026; para 2027 no encontramos todavía el aviso equivalente.') },
      { h2: 'Qué documentos llevar', html: p('La página de alistamiento de la Defensa pide:')
        + ul([
          '<b>Acta de nacimiento certificada</b> por el Registro Civil, legible, sin tachaduras ni enmendaduras, y una copia.',
          '<b>Comprobante de domicilio vigente</b> (agua, luz, teléfono), original y copia.',
          '<b>Comprobante de tu último grado de estudios</b> (certificado de primaria, secundaria o prepa), original y copia.',
          '<b>CURP</b>, original y copia.',
          '<b>Cuatro fotografías</b> recientes, no digitalizadas, de 35 × 45 mm.',
        ])
        + p('Las fotos son lo que más regresan, porque las reglas son estrictas. Según la misma página:')
        + tabla(['Para todas las personas', 'Detalle'], [
          ['Fondo y ropa', 'Fondo blanco y ropa clara; a color o en blanco y negro.'],
          ['Rostro', 'De frente, sin retoque, sin lentes, sin gorra ni sombrero, con las orejas descubiertas.'],
          ['Perforaciones', 'Sin aretes ni otros objetos en el rostro.'],
          ['Cabello', 'Color natural, sin tintes llamativos.'],
          ['Medida', 'Del nacimiento del cabello al borde de la barbilla, 21 mm.'],
          ['Hombres', 'Corte «casquete corto», sin barba, patillas recortadas y bigote recortado hasta la comisura de los labios.'],
          ['Mujeres', 'Cabello recogido, sin fleco y sin maquillaje.'],
        ], 'Fuente: Defensa, página de alistamiento en gob.mx.')
        + nota(`Consejo nuestro: pide las fotos en un estudio diciendo que son «para cartilla militar», y córtate el cabello antes, no después. Si tu CURP tiene un error, corrígela primero: en ${a(r(S.papeles), 'papeles para tu primer empleo')} explicamos cómo consultarla gratis.`) },
      { h2: 'Cómo es el trámite, paso a paso', html: ol([
          ['Reúne todo', 'Documentos originales, copias y las cuatro fotos. Revisa que el nombre sea idéntico en el acta y en la CURP.'],
          ['Ve a tu junta', 'Es la Junta Municipal de Reclutamiento de tu municipio; en la Ciudad de México, la de tu alcaldía. Por ley la forman el presidente municipal, un regidor y tres vecinos (artículo 38).'],
          ['Te registran', 'La junta te empadrona y te toma la huella (artículo 42). La cartilla lleva tus datos generales, tus huellas y tu clase (artículo 49). Anota tu número de matrícula: lo vas a necesitar si algún día la pierdes.'],
          ['Guarda el dato del sorteo', 'La misma junta publica las listas y hace el sorteo (artículo 42); en 2025 y en 2026 fue en noviembre. Pregunta cómo avisará la fecha.'],
        ])
        + p('Si tienes dudas, la página de la Defensa da el teléfono <b>55 55 57 88 20</b>, de lunes a viernes de 8:00 a 13:00.')
        + nota('Consejo nuestro: como el trámite es gratis y solo lo puedes hacer tú en persona, desconfía de quien te ofrezca «sacarte la cartilla» por dinero o por mensaje.') },
      { h2: 'El sorteo: qué significa cada bola', html: p('Cuando hay más jóvenes de los que la Defensa necesita en el activo, el contingente se elige por sorteo, y quienes no pasan al activo quedan sujetos a periodos de instrucción (artículo 15 de la ley). El sorteo es público y se hace en la junta donde tramitaste (artículo 46).')
        + p('En el comunicado de noviembre de 2025, la Defensa explicó que con bolas de color <b>blanco, azul o negro</b> se define si cumples tu servicio <b>encuadrado</b> o <b>a disponibilidad</b>. Así lo describieron dos ayuntamientos en el sorteo de la Clase 2008, el 22 y 23 de noviembre de 2026:')
        + ul([
          '<b>Bola negra, a disponibilidad</b>: en Playa del Carmen, los 547 jóvenes que la sacaron no tendrán que ir los sábados al adiestramiento, pero deben tramitar la liberación de su cartilla en enero de 2027.',
          '<b>Encuadrados</b>: en San Cristóbal de Las Casas, el representante de la 31 Zona Militar dijo que el servicio se hará en dos escalones de tres meses.',
        ])
        + p('La fecha, el horario y el lugar del adiestramiento te los da tu junta o la zona militar de tu región. No encontramos un comunicado federal de 2026 con estas reglas para todo el país, así que confírmalas ahí. Si el sorteo te toca y no puedes ir ese día, la ley permite que te represente alguien con causa justificada (artículo 46).') },
      { h2: 'Si estudias o vives fuera: el aplazamiento', html: p('El artículo 26 de la ley permite aplazar la incorporación al activo:')
        + ul([
          'A <b>estudiantes</b>, por el tiempo que pida su plan de estudios.',
          'A quienes <b>viven en el extranjero</b>, hasta por 5 años.',
          'A quien es <b>sostén de familia</b>, durante los cinco años siguientes a la edad de enrolamiento.',
        ])
        + p('Según el Formato universal para trámites del Servicio Militar 2026, para pedirlo llevas acta de nacimiento, identificación con foto, CURP, tu cartilla y documentos que justifiquen la solicitud por estudios o por trabajo. Si vives en otro país, el consulado mexicano tiene las funciones de la junta (artículo 43).') },
      { h2: 'Si ya pasó tu año o perdiste la cartilla', html: p('Si no la tramitaste a los 18, eres <b>remiso</b>. La Defensa dice que si tienes de 18 a 39 años debes acudir a tu junta, del 2 de enero al 15 de octubre, para tramitarla. Además de los documentos de siempre, llevas una <b>constancia de no registro</b> de la junta del lugar donde naciste, que diga que no se te ha expedido cartilla.')
        + ejemplo('Si te pasó un año', p('Diego (nombre inventado) nació en 2008 y en 2026 no fue a su junta. En 2027 ya es remiso: primero pide la constancia de no registro en el municipio donde nació y, con ella y los demás documentos, tramita su cartilla en la junta de donde vive, entre enero y octubre. Lo normal es que entre al sorteo de ese año: en 2026, los remisos sortearon junto con la Clase 2008.'))
        + p('¿Qué pasa si no la tramitas? La página de la Defensa dice que estarías incumpliendo una obligación prevista en la Constitución, y el artículo 51 de la ley señala de un mes a un año de prisión para quien, sin causa justificada, no comparezca ante su junta.')
        + p('Si la perdiste o se dañó, la <b>reposición</b> se hace en la oficina de reclutamiento de la zona militar más cercana o en la Oficina Central de Reclutamiento, en la Ciudad de México. La Defensa pide acta de nacimiento, identificación, CURP, tu número de matrícula (si no lo sabes, lo pides en la junta donde la tramitaste), dos fotos y un pago de derechos de <b>$301</b> con el formato e5cinco, en cualquier banco.') },
    ],
    faq: [
      { p: '¿Cuándo se tramita la cartilla militar en 2027?', r: 'La Defensa indica que el alistamiento es del 2 de enero al 15 de octubre de cada año, en la Junta Municipal o Alcaldía de Reclutamiento de tu domicilio o en un consulado si vives fuera. Al 27 de noviembre de 2026 no encontramos un comunicado específico para la Clase 2009.' },
      { p: '¿Qué es la precartilla militar?', r: 'Es como mucha gente le dice a la cartilla cuando apenas te registraste y todavía no la liberas. En la página de alistamiento de la Defensa el trámite se llama Cartilla de Identidad del Servicio Militar Nacional y es el mismo que explicamos aquí.' },
      { p: '¿Qué documentos piden para la cartilla militar?', r: 'Acta de nacimiento certificada, comprobante de domicilio vigente, comprobante de tu último grado de estudios y CURP, cada uno con copia, y cuatro fotografías de 35 × 45 mm con fondo blanco y las reglas que publica la Defensa.' },
      { p: '¿Cuánto cuesta tramitar la cartilla?', r: 'Sacarla por primera vez es gratis, según la Defensa. La reposición por pérdida sí tiene costo: un pago de derechos de 301 pesos con el formato e5cinco.' },
      { p: '¿Qué significa sacar bola negra en el sorteo?', r: 'Que cumples tu servicio a disponibilidad. En el sorteo de noviembre de 2026, el ayuntamiento de Playa del Carmen explicó que quienes la sacaron no van los sábados al adiestramiento, pero deben tramitar la liberación de su cartilla en enero de 2027.' },
      { p: '¿Las mujeres tienen que tramitar la cartilla?', r: 'No es obligatorio: pueden participar de forma voluntaria. La Defensa pide los mismos documentos y, si participaron en el adiestramiento sabatino en años anteriores, el reconocimiento de haber asistido.' },
    ],
    fuentes: [F.lsm, F.defensaAlistamiento, F.defensaRemiso, F.defensaSorteo, F.defensaFormato, F.defensaReposicion, F.sorteoSanCristobal, F.sorteoPlaya],
    relacionadas: [S.ine, S.papeles, S.llave],
  },
  // =============== 15. CURP biométrica ===============
  // Revisada el 29 de noviembre de 2026: Ley General de Población (DOF 16-07-2025: arts. 91, 91 Bis a 91 Sexies, 114 Bis y
  // transitorios del decreto), Ley Nacional para Eliminar Trámites Burocráticos (art. 72), comunicado 018 de Segob (25 de
  // diciembre de 2024), preguntas frecuentes de RENAPO y comunicados de San Luis Potosí (28-ago-2025), Yucatán (5-ene-2026)
  // y Chihuahua (22-jul-2026). gob.mx/curp y citas.renapo.gob.mx no respondieron sin JavaScript desde nuestro entorno, así
  // que no citamos un sistema de citas. No afirmamos: una fecha en que sea obligatoria tenerla (no la encontramos en una
  // fuente federal), que haya módulos en todos los estados, una credencial física fuera de lo que dice Chihuahua, ni listas
  // de módulos de medios o sitios no oficiales.
  {
    slug: S.curp, llamado: 'pesoCurp', actualizado: '2026-11-29', actualizadoTxt: 'noviembre de 2026',
    titulo: 'CURP biométrica: qué es y cómo tramitarla',
    descripcion: 'Qué dice la ley de la CURP biométrica, si es obligatoria, qué documentos llevar, qué te toman en el módulo y cómo evitar fraudes.',
    h1: 'CURP biométrica: qué es, si es obligatoria y cómo tramitarla',
    lead: 'Desde la reforma de julio de 2025, la CURP puede llevar tus huellas y tu fotografía, y en redes circula de todo: que es obligatoria, que te quitan la beca si no la tienes, que se tramita en línea. Aquí está lo que dice la Ley General de Población, lo que han publicado Segob y los gobiernos estatales que ya abrieron módulos, qué documentos llevar si tienes 18 años o menos, y qué hacer para no caer en un fraude.',
    secciones: [
      { h2: 'Qué es la CURP biométrica', html: p('Tu CURP de siempre tiene tus nombres y apellidos, tu fecha y lugar de nacimiento, tu sexo y tu nacionalidad (artículo 91 de la Ley General de Población). La reforma publicada en el Diario Oficial el 16 de julio de 2025 agregó el artículo 91 Bis, que dice que la CURP que además tenga <b>huellas dactilares y fotografía</b> será el <b>documento nacional de identificación</b>, de aceptación obligatoria en todo el país, en formato físico y digital.')
        + p('La misma reforma dice cómo se juntan esos datos con tu CURP. La Secretaría de Gobernación puede hacerlo de dos maneras:')
        + ul([
          'Pasando al Registro Nacional de Población las huellas y fotos que ya tengan otras autoridades, <b>con tu autorización</b>.',
          'Con tu visita a uno de los centros que habilite Gobernación para tomarlos.',
        ])
        + p('En los dos casos, la ley pide tu <b>consentimiento previo</b> (artículo 91 Bis). Además, crea una Plataforma Única de Identidad para consultar y validar las CURP (artículo 91 Quater) y deja la versión digital a cargo de la ATDT, la dependencia federal de transformación digital y telecomunicaciones (artículo 91 Quinquies).')
        + p(`Hay una conexión con Llave MX: la Ley Nacional para Eliminar Trámites Burocráticos dice que, si tú lo pides y das tu consentimiento, tu foto y tus huellas pueden asociarse a tu Llave MX para usarla como identificación digital (artículo 72). La cuenta la explicamos en ${a(r(S.llave), 'Llave MX: cómo crearla')}.`) },
      { h2: '¿Es obligatoria?', html: p('Aquí está la confusión más grande, porque la palabra «obligatoria» aparece en la ley, pero no en el sentido que se repite en redes. Esto es lo que encontramos en fuentes oficiales al 29 de noviembre de 2026:')
        + tabla(['Lo que se dice', 'Lo que dicen las fuentes oficiales'], [
          ['«Todos tienen que sacarla ya»', 'La ley pide tu consentimiento para integrar tus datos biométricos (artículo 91 Bis). Yucatán (enero de 2026) y Chihuahua (julio de 2026) la describen como un trámite <b>voluntario</b>, y Yucatán dice que no existe una fecha obligatoria para tenerla.'],
          ['«Es de aceptación obligatoria»', 'Cierto, pero eso obliga a quien la recibe: la ley dice que es de aceptación universal y obligatoria en todo el país, y prevé multas para autoridades y particulares que incumplan las obligaciones del artículo 91 Bis (artículo 114 Bis).'],
          ['«Sin ella pierdes tu beca o tu pensión»', 'El comunicado de Yucatán dice que no sustituye a la credencial para votar y que <b>no condiciona</b> el acceso a programas sociales, pensiones ni becas.'],
          ['«Te van a pedir la CURP en todo»', 'Eso sí lo dice la ley, pero de la CURP en general, no de la biométrica: todo ente público o particular debe pedir la CURP para sus trámites y servicios (artículo 91 Sexies).'],
        ], 'Fuentes: Ley General de Población vigente y comunicados de los gobiernos de Yucatán y Chihuahua.')
        + p('Antes de la reforma, en diciembre de 2024, Segob ya había aclarado que no había emitido ningún comunicado para hacer obligatoria la «CURP biométrica» ni para condicionar otros trámites a ella. Ese aviso es anterior a la ley, así que lo citamos como antecedente, no como la regla de hoy.')
        + nota('Consejo nuestro: si alguien te dice que una fecha límite ya está encima, pide la fuente. Una obligación nueva para toda la población tendría que salir en el Diario Oficial o en un comunicado de Segob, no solo en un video o en una cadena de WhatsApp.') },
      { h2: 'Dónde y desde cuándo se puede tramitar', html: p('La ley no fijó un calendario para que cada persona la tramite, y los módulos han abierto por estado y poco a poco. Tres ejemplos con fuente oficial:')
        + tabla(['Estado', 'Desde cuándo', 'Dónde y en qué horario'], [
          ['San Luis Potosí', 'Agosto de 2025', 'Oficinas de la Dirección del Registro Civil, en San Luis Potosí capital, de lunes a viernes de 8:00 a 15:00.'],
          ['Yucatán', '2 de febrero de 2026', 'Siete módulos en las oficinas centrales del Registro Civil, en el centro de Mérida, de lunes a viernes de 8:00 a 15:00.'],
          ['Chihuahua', '27 de julio de 2026 (programa piloto)', 'Seis módulos en Chihuahua, Juárez, Delicias y Cuauhtémoc, de lunes a viernes de 9:00 a 14:00.'],
        ], 'Fuentes: comunicados de los gobiernos de San Luis Potosí, Yucatán y Chihuahua.')
        + p('Chihuahua explicó que su piloto es parte de una estrategia federal con los registros civiles de todas las entidades y que se proyectaba de manera paulatina durante los siguientes seis meses. Yucatán dice que, según los lineamientos de RENAPO, el registro <b>no requiere cita previa</b>, es <b>presencial</b> y <b>no tiene costo</b>.')
        + p('Si tu estado no aparece aquí, no quiere decir que no tenga módulos: quiere decir que no encontramos un aviso oficial que podamos citar. Pregunta en el Registro Civil de tu estado o en los teléfonos de RENAPO que aparecen más abajo.') },
      { h2: 'Qué documentos llevar', html: p('Cada estado ha publicado su lista y no son idénticas. La más detallada es la de Chihuahua, que pide documentos originales y legibles:')
        + tabla(['Si tienes', 'Lo que pide Chihuahua'], [
          ['18 años o más', '<b>CURP certificada</b>; <b>identificación oficial vigente</b> con fotografía, en original (INE, pasaporte, cédula profesional con foto impresa, cartilla militar, credencial del INAPAM o una identificación de una autoridad federal, estatal o municipal), y un <b>correo electrónico</b> activo.'],
          ['De 5 a 17 años', 'Ir con tu mamá, papá o tutor; tu CURP certificada; la CURP y la identificación oficial vigente de quien te acompaña; una identificación tuya con foto (credencial escolar, pasaporte, cartilla de vacunación o certificado escolar), y el correo de tu mamá, papá o tutor.'],
          ['Menos de 5 años', 'Ir con mamá, papá o tutor, con la CURP certificada del menor y la CURP e identificación de quien lo acompaña.'],
        ], 'Fuente: Gobierno de Chihuahua, 22 de julio de 2026. Si te acompaña un tutor legal, también pide el documento jurídico que lo acredite.')
        + p('San Luis Potosí pide algo parecido para adultos: tu CURP impresa y certificada por RENAPO, una identificación oficial vigente y un correo electrónico personal.')
        + ejemplo('Si tienes 16 años y todavía no tienes INE', p('Valeria (nombre inventado) vive en Ciudad Juárez y quiere tramitarla. Sin credencial para votar, según la lista de Chihuahua le sirve su credencial escolar con foto. Va con su mamá, que lleva su propia INE y su CURP. Antes de salir, las dos revisan que la CURP de Valeria tenga sus datos bien escritos. Como el aviso de alta llega por correo y Valeria es menor, el correo que se registra es el de su mamá.'))
        + nota(`Consejo nuestro: revisa tu CURP antes de ir. Si tiene un error, RENAPO indica corregirla en un módulo CURP con original y copia de tu identificación y de tu documento probatorio de identidad, como el acta de nacimiento; en ${a(r(S.papeles), 'papeles para tu primer empleo')} explicamos cómo consultarla e imprimirla gratis. Si todavía no tienes INE, en ${a(r(S.ine), 'tu primera credencial del INE')} te decimos cómo sacarla.`) },
      { h2: 'Qué pasa en el módulo', html: ol([
          ['Entregas tus documentos', 'El personal revisa tu CURP y tu identificación.'],
          ['Te toman tus datos', 'Según Yucatán, el registro incluye tus <b>huellas dactilares</b>, un <b>escaneo de iris</b>, una <b>fotografía digital</b> y tu <b>firma electrónica</b>.'],
          ['Recibes la confirmación por correo', 'Chihuahua dice que, al terminar, te llega al correo que diste la notificación oficial de tu alta en el sistema de RENAPO.'],
        ])
        + p('Un detalle que conviene saber: en la fase piloto de Chihuahua <b>no se entrega una credencial física</b> al terminar. La ley dice que el documento estará disponible en formato físico y digital, pero no encontramos una fuente oficial que diga cuándo ni cómo se entregará la versión física en todo el país.')
        + p('Sobre tus datos, Yucatán señala que su uso está limitado a los fines legales que establece la autoridad federal. Y la Ley Nacional para Eliminar Trámites Burocráticos dice que los datos asociados a tu Llave MX quedan bajo tu control y decisión (artículo 72).') },
      { h2: 'Cómo evitar fraudes', html: p('Con un tema que genera tantas dudas, también aparecen quienes cobran por «ayudarte». Lo que dicen las fuentes oficiales te da tres pistas claras: el trámite es <b>presencial</b>, <b>gratuito</b> y en un <b>Registro Civil o módulo oficial</b>.')
        + p('Esto es consejo nuestro:')
        + ul([
          'Desconfía de cualquier página o persona que te ofrezca tramitarla en línea o «sin ir»: tus huellas y tu iris solo se pueden tomar contigo presente.',
          'No pagues por una cita ni por un lugar en la fila. Yucatán dice que no se necesita cita previa y que no tiene costo.',
          'No mandes fotos de tu INE, de tu CURP ni de tu cara a números o perfiles que no sean oficiales. Con esos datos alguien podría hacer trámites a tu nombre.',
          'Para cualquier duda, usa canales oficiales. Segob da el <b>55 51 28 00 00</b>, extensiones 15980 o 15693, y el <b>800 911 11 11</b> para problemas con tu CURP.',
        ])
        + caja('Lo esencial', p('La CURP biométrica ya existe en la ley y hay estados que ya la tramitan, pero al 29 de noviembre de 2026 no encontramos una fuente oficial que fije una fecha para que tenerla sea obligatoria. Si decides sacarla, que sea en tu Registro Civil, gratis y con tus documentos en regla.')) },
    ],
    faq: [
      { p: '¿La CURP biométrica es obligatoria?', r: 'La ley pide tu consentimiento para integrar tus huellas y tu fotografía a la CURP (artículo 91 Bis). Los gobiernos de Yucatán y Chihuahua la describen como un trámite voluntario y, al 29 de noviembre de 2026, no encontramos una fuente oficial con una fecha en que sea obligatorio tenerla.' },
      { p: '¿Cuánto cuesta la CURP biométrica?', r: 'Nada. El comunicado del Gobierno de Yucatán dice que, según los lineamientos de RENAPO, el trámite no tiene costo, es presencial y no requiere cita previa.' },
      { p: '¿Qué documentos necesito para la CURP biométrica?', r: 'En Chihuahua, si tienes 18 años o más: CURP certificada, identificación oficial vigente con foto y un correo electrónico. Si eres menor, vas con tu mamá, papá o tutor, que lleva su CURP e identificación; de 5 a 17 años también llevas una identificación tuya con foto, como la credencial escolar.' },
      { p: '¿Se puede tramitar la CURP biométrica en línea?', r: 'No encontramos una fuente oficial que lo permita. Los estados que la tramitan la describen como presencial, porque te toman huellas, iris, fotografía y firma en el módulo.' },
      { p: '¿Si no tengo CURP biométrica pierdo mi beca?', r: 'El comunicado del Gobierno de Yucatán dice que la CURP biométrica no condiciona el acceso a programas sociales, pensiones ni becas, y que no sustituye a la credencial para votar.' },
    ],
    fuentes: [F.lgp, F.dofCurp, F.lnetb, F.segobCurp, F.renapoFaq, F.curpYucatan, F.curpChihuahua, F.curpSlp],
    relacionadas: [S.llave, S.papeles, S.ine],
  },
  // =============== 16. Seguro del IMSS para estudiantes ===============
  // Revisada el 1 de diciembre de 2026: páginas del IMSS sobre el Seguro de Salud para Estudiantes (la de preguntas
  // frecuentes dice «última actualización 28/01/2016»), comunicado 117/2022, fichas IMSS-02-066 (alta en clínica) e
  // IMSS-02-008 (NSS), Ley del Seguro Social (artículo 84) y la página de la Facultad de Ingeniería de la UNAM. El DOF no
  // respondió desde nuestro entorno, así que no citamos el decreto de 1998 ni su texto. No afirmamos: un plazo para que la
  // escuela registre al alumno, una edad mínima (solo la menciona un plantel), ni el acceso a esquemas voluntarios sin
  // restricciones médicas al egresar (la UNAM pide confirmarlo con el IMSS).
  {
    slug: S.seguro, llamado: 'fotoUmf', actualizado: '2026-12-01', actualizadoTxt: 'diciembre de 2026',
    titulo: 'Seguro del IMSS para estudiantes: cómo activarlo',
    descripcion: 'Quién tiene el seguro gratuito del IMSS para estudiantes, qué cubre, cómo activarlo paso a paso y qué pasa si ya te cubren tus papás o tu trabajo.',
    h1: 'Seguro del IMSS para estudiantes: qué cubre y cómo activarlo paso a paso',
    lead: 'Si estudias la prepa, la universidad o un posgrado en una escuela pública, tienes derecho a servicio médico del IMSS sin pagar nada. Pero no se activa solo: necesitas tu Número de Seguridad Social, que tu escuela te registre y darte de alta en tu clínica. Aquí está quién lo tiene, qué cubre, cómo activarlo, cómo revisar que esté vigente y qué pasa si ya te cubren tus papás o tu trabajo, con lo que dicen el IMSS y la Ley del Seguro Social.',
    secciones: [
      { h2: 'Quién lo tiene', html: p('El IMSS lo llama <b>Seguro de Salud para Estudiantes</b>, aunque en muchas escuelas le dicen «seguro facultativo». Es un esquema de aseguramiento médico que el IMSS da de forma gratuita a estudiantes de instituciones públicas.')
        + tabla(['Dato', 'Lo que dice el IMSS'], [
          ['Nivel', 'Medio superior (bachillerato o equivalente) y superior: licenciatura, especialidad, maestría o doctorado.'],
          ['Tipo de escuela', 'Instituciones educativas <b>públicas</b>. El IMSS no lo describe para escuelas particulares.'],
          ['Modalidad', 'Escolarizada o a distancia: no hay restricción por modalidad.'],
          ['Edad', 'No hay límite de edad.'],
          ['Costo', 'Ninguno, ni para ti ni para tu escuela.'],
          ['Condición', 'Que no tengas otro esquema de protección similar o superior.'],
        ], 'Fuentes: IMSS, página del Seguro de Salud para Estudiantes y sus preguntas frecuentes; comunicado 117/2022.')
        + p('La escuela es la que te registra ante el IMSS. Según las preguntas frecuentes del IMSS, las instituciones públicas están obligadas a hacerlo.') },
      { h2: 'Qué cubre', html: p('Según el IMSS, te da <b>atención médica, farmacéutica y hospitalaria</b>, sin excluir enfermedades específicas. En su comunicado 117/2022 lo detalla como servicios médicos, medicamentos, hospital y atención obstétrica, además de orientación preventiva en salud sexual, cuidado dental y nutrición.')
        + p('Si te embarazas mientras estás asegurada como estudiante, el IMSS indica que cubre la atención médica, farmacéutica y hospitalaria, incluido el parto, hasta el alta posterior.')
        + nota('Consejo nuestro: date de alta en tu clínica antes de necesitarla. El día que te enfermes no vas a querer estar buscando tu número ni haciendo filas para un trámite.') },
      { h2: 'Cómo activarlo, paso a paso', html: ol([
          ['Saca o localiza tu NSS', 'El Número de Seguridad Social es para toda la vida: si ya trabajaste o lo sacaste antes, es el mismo. Lo obtienes gratis en la página del IMSS o en la app IMSS Digital con tu CURP, comprobante de domicilio y un correo electrónico; en una subdelegación te piden además identificación oficial y acta de nacimiento.'],
          ['Entrégalo a tu escuela', 'Tu escuela usa tu NSS para registrarte como estudiante ante el IMSS. Cada escuela tiene su forma de pedirlo (en la inscripción, en su sistema escolar o en Servicios Escolares), así que pregunta cuál es la tuya.'],
          ['Date de alta en tu clínica', `Es el trámite «Alta en Clínica o UMF» (IMSS-02-066). Te toca la Unidad de Medicina Familiar más cercana a tu domicilio. Puedes hacerlo en la app IMSS Digital, en «Alta o cambio de clínica», o en persona en la UMF. En persona, el IMSS pide identificación oficial, CURP, NSS y comprobante de domicilio, y la ficha del trámite pide además una fotografía tamaño infantil. Si eres menor de edad, no te piden identificación.`],
          ['Revisa que estés vigente', 'En la consulta de vigencia de derechos del IMSS (también en la app) ves si tu escuela ya te registró y qué clínica te corresponde.'],
        ])
        + caja('Tener NSS no es estar asegurado', p(`Sacar tu número no te da servicio médico por sí solo. Lo que te lo da es que tu escuela te registre y que tú te des de alta en tu clínica. En ${a(r(S.papeles), 'papeles para tu primer empleo')} explicamos el mismo punto para cuando empieces a trabajar.`))
        + p('El trámite de alta en clínica es gratuito. En persona, las UMF lo atienden en días hábiles de 8:00 a 14:00 si solo tienen turno matutino, o de 8:00 a 19:30 si tienen los dos turnos.') },
      { h2: 'Si ya te cubren tus papás o tu trabajo', html: p('La condición del IMSS es que no tengas otra protección similar o superior. Eso pasa en dos casos muy comunes:')
        + ul([
          '<b>Por tus papás</b>: la Ley del Seguro Social (artículo 84) ampara a los hijos de una persona asegurada menores de 16 años y, según su fracción VI, hasta los 25 cuando estudian en planteles del sistema educativo nacional.',
          '<b>Por tu trabajo</b>: si tienes un empleo formal, tu patrón tiene que inscribirte en el IMSS, y esa es tu cobertura.',
        ])
        + p('Así lo explica la Facultad de Ingeniería de la UNAM a sus alumnos: si ya tienes otro servicio de salud, o IMSS por tu trabajo o por tus papás, el seguro de estudiante queda sin efecto y prevalece el otro. También advierte que, cuando te dan de alta como trabajador, el IMSS da de baja tu registro como estudiante; si después dejas ese trabajo, tienes que pedir en Servicios Escolares que te registren de nuevo.')
        + ejemplo('Si trabajas en vacaciones', p('Sofía (nombre inventado) tiene 20 años y estudia en una universidad pública. Entra a trabajar tres meses con alta en el IMSS y en marzo renuncia. En abril va a su clínica y le dicen que no está vigente. Lo que le toca es consultar su vigencia, ir a Servicios Escolares y pedir que la vuelvan a registrar como estudiante. Si no quiere quedarse sin servicio, mejor revisarlo en cuanto termina el trabajo, no cuando se enferma.'))
        + nota('Consejo nuestro: si tus papás te tienen como beneficiario y además tu escuela te registra, revisa tu vigencia y pregunta en tu clínica cuál de los dos registros quedó activo. Lo importante es que tengas uno.') },
      { h2: 'Cuándo termina y qué hacer si algo falla', html: p('Según el IMSS, la cobertura dura <b>mientras estés dado de alta como estudiante</b> en una institución pública. Cuando causas baja como estudiante, no hay cobertura adicional.')
        + ul([
          '<b>Tu escuela no te ha registrado</b>: el IMSS indica que las instituciones públicas están obligadas a hacerlo y que, si no lo hacen, debes solicitarlo formalmente. Empieza por Servicios Escolares de tu plantel.',
          '<b>Cambiaste de domicilio</b>: pide el cambio de clínica; en la app aparece como «Alta o cambio de clínica».',
          '<b>Ya terminaste o te diste de baja</b>: esta cobertura se acaba. Si no vas a trabajar con alta en el IMSS pronto, pregunta en el IMSS por sus esquemas de aseguramiento voluntario.',
        ])
        + p('Si tu escuela tiene su propio sistema, ahí también suele estar tu número: en la UNAM, por ejemplo, la Facultad de Ingeniería indica que lo consultas en el SIAE, en el logo del IMSS sobre tu trayectoria escolar.') },
    ],
    faq: [
      { p: '¿El seguro del IMSS para estudiantes cuesta?', r: 'No. El IMSS lo da sin costo para los estudiantes ni para las instituciones educativas públicas.' },
      { p: '¿Quién tiene derecho al seguro del IMSS para estudiantes?', r: 'Estudiantes de instituciones públicas de nivel medio superior, licenciatura, especialidad, maestría o doctorado, escolarizados o a distancia, sin límite de edad, que no tengan otra protección similar o superior.' },
      { p: '¿Cómo me doy de alta en el IMSS como estudiante?', r: 'Saca o localiza tu Número de Seguridad Social, entrégalo a tu escuela para que te registre y date de alta en tu Unidad de Medicina Familiar, en la app IMSS Digital o en persona. Después revisa tu vigencia de derechos.' },
      { p: '¿Si ya soy beneficiario del IMSS de mis papás también me toca?', r: 'La condición del IMSS es no tener otra protección similar o superior. La Ley del Seguro Social ampara a los hijos de una persona asegurada hasta los 25 años cuando estudian. Revisa tu vigencia y pregunta en tu clínica cuál registro quedó activo.' },
      { p: '¿Hasta cuándo dura el seguro de estudiante?', r: 'Mientras estés dado de alta como estudiante en una institución pública. Según el IMSS, cuando causas baja como estudiante no hay cobertura adicional.' },
    ],
    fuentes: [F.imssEstudiantes, F.imssEstudiantesFaq, F.imss117, F.imssNss, F.imssUmf, F.lssBenef, F.unamIngSeguro],
    relacionadas: [S.papeles, S.becas, S.llave],
  },
  // =============== 17. Renovar la INE que vence en 2026 ===============
  // Revisada el 21 de diciembre de 2026: el 17 de diciembre el Consejo General amplió la vigencia de las credenciales 2026
  // hasta el 6 de junio de 2027 (comunicado 584); otra nota del INE del mismo día dice que permite votar y hacer trámites, y el
  // resumen de la sesión, que podrán usarse como identificación. Al día siguiente de la elección salen del padrón. Siguen
  // igual el último día para tramitar (25 de enero de 2027, boletín 009 del INE Aguascalientes), los documentos y la entrega
  // (15 de marzo, INE/CG519/2026). No afirmamos: que un banco u otra institución esté obligada a aceptarla, cuánto tarda en
  // estar lista la credencial ni si un módulo atiende sin cita.
  conPlazo({
    slug: S.renovarIne, llamado: 'claraRenovar', actualizado: '2026-12-30', actualizadoTxt: 'diciembre de 2026',
    titulo: 'Renovar INE 2026: requisitos y prórroga a junio de 2027',
    descripcion: 'El INE ya aprobó la prórroga: tu credencial 2026 vale hasta el 6 de junio de 2027. Renuévala gratis, con 3 documentos, a más tardar el 25 de enero.',
    h1: 'Renovar la INE que vence en 2026: requisitos, fechas y prórroga',
    lead: 'Si tu credencial dice «Vigencia 2026», el INE ya aprobó que siga vigente hasta el <b>6 de junio de 2027</b>, el día de la elección. Es una prórroga temporal, así que de todos modos tienes que renovarla. Es <b>gratis</b>, se hace en un módulo con tres documentos y el último día para tramitarla es el <b>25 de enero de 2027</b>.',
    secciones: [
      { h2: '¿Hasta cuándo es válida mi INE si vence en 2026?', html: caja('Lo esencial', ul([
          '<b>Vale hasta el 6 de junio de 2027.</b> El INE amplió la vigencia el 17 de diciembre. Antes vencía el 31 de diciembre de 2026.',
          '<b>Último día para tramitar la nueva: 25 de enero de 2027.</b> Lo que se amplió es la vigencia, no este plazo.',
          '<b>Lleva en original:</b> acta de nacimiento, comprobante de domicilio reciente y tu credencial que dice 2026.',
          '<b>No cuesta nada.</b> Cita en inetel-citas.ine.mx o al 800 433 2000.',
        ]))
        + caja('¿Tu trámite es otro?', ul([
          `<b>Nunca has tenido INE</b> (también si tienes 17): ${a(r(S.ine), 'tu primera credencial')}.`,
          `<b>Te la robaron o la perdiste:</b> ${a(r(S.ineRobada), 'cómo reportarla y reponerla')}.`,
          `<b>Te mudaste:</b> ${a(r(S.domicilio), 'cambio de domicilio en la INE')}.`,
        ]))
        + p('La credencial dura <b>10 años</b> desde que se expide (LGIPE, artículo 156). El INE en Aguascalientes lo explica así: vence el 31 de diciembre del año que marca la vigencia. Si la sacaste en 2016, la tuya es de este grupo.')
        + p('El INE contó <b>4,275,605</b> credenciales con esta fecha al 5 de diciembre. Si la tuya es una, no lo dejes para los últimos días de enero.')
        + tabla(['Qué', 'Fecha'], [
          ['Vigencia que dice tu credencial', '31 de diciembre de 2026.'],
          ['Último día para tramitar la nueva', '<b>25 de enero de 2027</b>.'],
          ['Último día para recogerla en el módulo', '<b>15 de marzo de 2027</b>.'],
          ['Hasta cuándo vale con la prórroga', '<b>6 de junio de 2027</b>, día de la elección.'],
          ['Sales del padrón si no renovaste', 'Al día siguiente de la elección.'],
        ], 'Fuentes: comunicado 584 del INE; boletines 009 del INE Aguascalientes y 42 del INE Durango; acuerdo INE/CG519/2026.') },
      { h2: '¿La INE que vence en 2026 sirve para votar en 2027?', html: p('<b>Sí.</b> El 17 de diciembre de 2026 el Consejo General del INE aprobó que las credenciales que vencen el 31 de diciembre sigan vigentes hasta el <b>6 de junio de 2027</b>. Aplica para las que se sacaron en México y en el extranjero, y no tienes que hacer ningún trámite para que te cuente.')
        + p('La medida es temporal. Al día siguiente de la elección, el registro de quien no haya renovado sale del Padrón Electoral y de la Lista Nominal.') },
      { h2: '¿Sirve como identificación después del 31 de diciembre?', html: p('Según el INE, sí. Al anunciar la prórroga informó que permite <b>votar y hacer trámites</b>, y en el resumen de la sesión del Consejo General dice que estas credenciales podrán usarse como identificación.')
        + caja('Pregunta antes de ir al banco', p('Tu plástico va a seguir diciendo 2026. El INE no explica qué pasa si un banco, una notaría u otra oficina no te la acepta, así que confirma con ellos antes de un trámite importante. Con la credencial nueva te quitas ese problema.')) },
      { h2: '¿Qué requisitos piden para renovar la INE en 2026?', html: p('Para renovar por vencimiento, el INE pide tres documentos, <b>originales, sin tachaduras ni enmendaduras</b>:')
        + ol([
          ['Acta de nacimiento', 'No tiene que ser reciente: basta con que sea legible y esté en buen estado. Si la perdiste, la puedes tramitar en línea o en el Registro Civil.'],
          ['Comprobante de domicilio', 'Con no más de <b>3 meses</b> de antigüedad: luz, agua, predial, teléfono, gas, televisión o estado de cuenta bancario, entre otros.'],
          ['Tu credencial que dice 2026', 'El INE la acepta como identificación aunque ya no esté vigente, cuando el trámite es por pérdida de vigencia. Ellos verifican tu registro en su base de datos.'],
        ])
        + p('La CURP no te la piden: según el INE, solo es para inscribirte por primera vez o para reincorporarte al padrón. Si es tu primera vez, te conviene más la guía de ' + a(r(S.ine), 'tu primera credencial del INE') + '.')
        + nota('Consejo nuestro: si te cambiaste de casa, lleva el comprobante del domicilio nuevo y aprovecha el mismo trámite. Así no tienes que regresar después.') },
      { h2: '¿Cómo renovar mi INE? Paso a paso', html: ol([
          ['Saca tu cita', `En ${ext('https://inetel-citas.ine.mx/ReservaCitas/', 'inetel-citas.ine.mx')} o llamando a INETEL al <b>800 433 2000</b>, gratis desde cualquier parte del país.`],
          ['Ve al módulo con tus tres documentos', 'Puedes ir a cualquier Módulo de Atención Ciudadana, incluso de otro estado si ahí está tu domicilio nuevo. Elige uno al que puedas volver, porque ahí mismo la recoges.'],
          ['Te toman foto, firma y huellas', 'Revisan tus documentos y capturan tus datos. Al final te dan un comprobante con el número de tu solicitud.'],
          ['Regresa por ella', 'En el mismo módulo, con tu comprobante, a más tardar el <b>15 de marzo de 2027</b>. La credencial nueva dura otros 10 años.'],
        ])
        + p('<b>¿Se puede renovar en línea?</b> No. En línea solo sacas la cita: el trámite y la entrega son en persona, porque el INE tiene que tomar tu foto y tus huellas.')
        + caja('Es gratis', p('El INE señala que todos los trámites de la credencial son gratuitos. Si alguien te cobra por la cita o por «apartarte» lugar, no es del INE.')) },
      { h2: '¿Si mi INE vence en 2026 ya la puedo renovar?', html: p('Sí, desde ahora. En su página de trámites, el INE pone el reemplazo por vigencia para credenciales «próximas a vencer», y sus oficinas en Durango y Aguascalientes piden no esperar a los últimos días del año.')
        + ejemplo('Si la sacaste a los 18', p('Diego (nombre inventado) tiene 28 años y sacó su INE en 2016, cuando se estrenó como votante. Su credencial dice 2026. En febrero entra a un trabajo nuevo y quiere llegar con su credencial al día para abrir la cuenta de nómina.')
          + p('Saca cita para los primeros días de enero, lleva su acta, el recibo de luz de diciembre y su credencial vieja, y pregunta en el módulo cuándo pasar por la nueva. Si lo deja para el 25 de enero y le falta un papel, ya no alcanza a regresar.')) },
      { h2: 'Errores que te hacen perder el viaje (o el voto)', html: ul([
          '<b>Llevar copias.</b> Todo tiene que ser original.',
          '<b>Un comprobante viejo.</b> Revisa la fecha: con más de 3 meses no te lo aceptan.',
          '<b>Confiarte por la prórroga.</b> Solo cubre hasta el 6 de junio de 2027. Si no renovaste, al día siguiente sales del padrón.',
          '<b>Dejarlo para el 25 de enero.</b> Si te falta un papel ese día, ya no hay tiempo de regresar.',
          '<b>No recogerla.</b> La lista de quienes pueden votar se forma con quienes ya recibieron su credencial (LGIPE, artículo 137). Hacer el trámite no basta.',
        ]) },
      { h2: '¿Qué hago si algo sale mal?', html: ul([
          '<b>No tengo identificación con foto o comprobante de domicilio:</b> puedes ir con <b>dos testigos</b>. El primero debe tener credencial vigente registrada en tu mismo municipio o alcaldía; el segundo, en tu mismo estado.',
          '<b>Perdí el comprobante para recoger la nueva:</b> ve al módulo donde hiciste el trámite. Te identifican con tus huellas y te la entregan.',
          '<b>Perdí o me robaron la credencial:</b> repórtala a INETEL y pide una reposición. Según el acuerdo del INE, para esta elección la reposición se puede pedir hasta el 8 de febrero de 2027.',
          '<b>Hice el trámite y nunca la recogí:</b> si pasan dos años, el INE pide hacer el trámite de reincorporación al padrón.',
        ])
        + p(`Para cualquier duda de tu caso, INETEL atiende en el 800 433 2000 y en inetelmx@ine.mx. Si además estás sacando papeles para trabajar, te explicamos la CURP, el RFC y el NSS en ${a(r(S.papeles), 'papeles para tu primer empleo')}.`) },
    ],
    faq: [
      { p: '¿Mi INE vence en 2026, cuándo debo renovarla?', r: 'Lo antes posible y a más tardar el 25 de enero de 2027, que es el último día para tramitar la nueva. Tu credencial 2026 sigue vigente hasta el 6 de junio de 2027 por la prórroga del INE, pero es temporal.' },
      { p: '¿Si mi INE vence en 2026 hasta cuándo es válida?', r: 'Hasta el 6 de junio de 2027. El Consejo General del INE amplió la vigencia el 17 de diciembre de 2026. Al día siguiente de la elección, quien no haya renovado sale del padrón.' },
      { p: '¿El INE aprobó la prórroga de las credenciales 2026?', r: 'Sí, el 17 de diciembre de 2026. Cubre 4,275,605 credenciales de México y del extranjero, y vale sin hacer ningún trámite. No sustituye la renovación.' },
      { p: '¿Qué documentos necesito para renovar la INE por vencimiento?', r: 'En original: acta de nacimiento, comprobante de domicilio de no más de 3 meses y tu credencial que perdió o está por perder su vigencia. La CURP solo se pide para inscribirte por primera vez o reincorporarte.' },
      { p: '¿Se puede renovar la INE en línea?', r: 'No. En línea o por teléfono solo sacas la cita (inetel-citas.ine.mx o 800 433 2000). El trámite y la entrega son en un Módulo de Atención Ciudadana.' },
      { p: '¿Cuánto cuesta renovar la INE?', r: 'Nada. El INE señala que todos los trámites de la credencial para votar son gratuitos.' },
      { p: '¿Puedo renovar mi INE sin cita?', r: 'El INE invita a agendar cita. En las fuentes que revisamos no hay una regla nacional sobre atención sin cita, así que pregunta en INETEL por tu módulo antes de ir.' },
    ],
    fuentes: [F.ineAmplia, F.ineAmpliaTramites, F.ineResumen17, F.ineAgs, F.ineDurango, F.ineAcuerdo, F.lgipe, F.ineTramite, F.ineDocs, F.ineFaq],
    relacionadas: [S.ine, S.papeles, S.curp],
  }, {
    // Desde el 26 de enero de 2027: el trámite ya cerró. No decimos cuándo se reabre (el INE no lo ha publicado): se manda a INETEL.
    desde: '2027-01-26',
    titulo: 'Renovar INE 2026: qué hacer si ya cerró el plazo',
    descripcion: 'El trámite cerró el 25 de enero, pero tu INE 2026 vale hasta el 6 de junio de 2027. Qué puedes hacer ahora y hasta cuándo recoger la nueva.',
    h1: 'Renovar la INE que vence en 2026: qué hacer después del 25 de enero',
    lead: 'El plazo para renovar antes de la elección cerró el <b>25 de enero de 2027</b>. Si tu credencial dice «Vigencia 2026» y no alcanzaste, sigue vigente hasta el <b>6 de junio de 2027</b> y con ella puedes votar. Si sí hiciste el trámite, recoge la nueva a más tardar el <b>15 de marzo</b>. Aquí está qué hacer en cada caso.',
    cambios: [
      ['<b>Último día para tramitar la nueva: 25 de enero de 2027.</b> Lo que se amplió es la vigencia, no este plazo.', '<b>El plazo para tramitar la nueva cerró el 25 de enero de 2027.</b> El INE no ha publicado, en las fuentes que revisamos, cuándo vuelve a recibir renovaciones. Pregúntalo en INETEL, 800 433 2000.'],
      ['<b>Lleva en original:</b> acta de nacimiento, comprobante de domicilio reciente y tu credencial que dice 2026.', '<b>¿Ya la tramitaste?</b> Recógela en el mismo módulo a más tardar el 15 de marzo de 2027.'],
      ['<b>No cuesta nada.</b> Cita en inetel-citas.ine.mx o al 800 433 2000.', '<b>¿La perdiste o te la robaron?</b> La reposición se pide hasta el 8 de febrero de 2027 y la reimpresión, del 9 de febrero al 21 de mayo, sin cambiar datos.'],
      ['Si la tuya es una, no lo dejes para los últimos días de enero.', 'Si la tuya es una y no la renovaste, apunta el 6 de junio: hasta ese día vale.'],
      ['Último día para tramitar la nueva', 'Cierre del trámite para renovarla'],
      ['¿Qué requisitos piden para renovar la INE en 2026?', '¿Qué documentos piden para renovar la INE?'],
      ['<p>Para renovar por vencimiento, el INE pide', '<p>Te sirven para cuando el INE vuelva a recibir renovaciones. Para renovar por vencimiento pide'],
      ['¿Cómo renovar mi INE? Paso a paso', '¿Cómo es el trámite para renovar la INE?'],
      ['<b>Saca tu cita</b><span>En ', '<b>Pregunta cuándo se reabre y saca tu cita</b><span>En '],
      ['En el mismo módulo, con tu comprobante, a más tardar el <b>15 de marzo de 2027</b>. La credencial nueva', 'En el mismo módulo, con tu comprobante. Si tu trámite fue antes del cierre, a más tardar el <b>15 de marzo de 2027</b>. La credencial nueva'],
      ['¿Si mi INE vence en 2026 ya la puedo renovar?', '¿Todavía puedo renovar mi INE que vence en 2026?'],
      ['<p>Sí, desde ahora. En su página de trámites, el INE pone el reemplazo por vigencia para credenciales «próximas a vencer», y sus oficinas en Durango y Aguascalientes piden no esperar a los últimos días del año.</p>', '<p>Para la elección del 6 de junio, ya no: el trámite cerró el 25 de enero de 2027. Tu credencial 2026 vale hasta ese día, y al siguiente sales del padrón si no renovaste. Llama a INETEL para saber desde cuándo puedes renovar y ten listos tus documentos.</p>'],
      ['Saca cita para los primeros días de enero, lleva su acta, el recibo de luz de diciembre y su credencial vieja, y pregunta en el módulo cuándo pasar por la nueva. Si lo deja para el 25 de enero y le falta un papel, ya no alcanza a regresar.', 'Se le pasó el 25 de enero. Antes de su primer día pregunta al banco si acepta su credencial 2026 con la prórroga, lleva también su pasaporte por si acaso y llama a INETEL para saber desde cuándo puede renovar.'],
      ['<b>Dejarlo para el 25 de enero.</b> Si te falta un papel ese día, ya no hay tiempo de regresar.', '<b>Creer que ya no puedes votar.</b> Con tu credencial 2026 votas el 6 de junio de 2027, aunque no hayas renovado.'],
      ['¿Mi INE vence en 2026, cuándo debo renovarla?', '¿Qué hago si no renové mi INE antes del 25 de enero?'],
      ['Lo antes posible y a más tardar el 25 de enero de 2027, que es el último día para tramitar la nueva. Tu credencial 2026 sigue vigente hasta el 6 de junio de 2027 por la prórroga del INE, pero es temporal.', 'Tu credencial 2026 sigue vigente hasta el 6 de junio de 2027 y con ella puedes votar. El INE no ha publicado, en las fuentes que revisamos, cuándo vuelve a recibir renovaciones: pregúntalo en INETEL, 800 433 2000.'],
    ],
  }),
  // =============== 18. Rentar tu primer departamento (Clara) ===============
  // Revisada el 6 de diciembre de 2026: Código Civil Federal (artículos 2406, 2412, 2415, 2416, 2425, 2429, 2442 a 2444,
  // 2448-C, 2448-F, 2478, 2480 y 2487); LFPC, artículo 73 (PROFECO no atiende rentas entre particulares); PROFECO,
  // «Proceso para rentar casa o departamento» (Brújula de compra, 2012) y Revista del Consumidor 428 (octubre de 2012: renta
  // de máximo una cuarta parte del ingreso, uno o dos meses de depósito y el primer mes, inventario con fotos, cambiar
  // chapas, conflictos con el casero fuera de su competencia); CONDUSEF, «¿Buscas rentar?, ¡cuídate de un fraude!» (17 de
  // julio de 2020: anticipo de hasta 50 %, ver en persona, firmar, llaves y luego pagar), y Guardia Nacional CERT-MX,
  // recomendaciones si eres víctima de un ciberdelito (2 de julio de 2024: 088 y evidencia). La renta entre particulares
  // se rige por el código civil de cada estado: se dice en la guía. La póliza jurídica, la cláusula del depósito, el
  // mensaje para el dueño y llamar al banco son consejo nuestro y se dicen así. No damos precios de pólizas.
  {
    slug: S.rentar, llamado: 'claraRenta', actualizado: '2026-12-06', actualizadoTxt: 'diciembre de 2026',
    titulo: 'Cómo rentar un departamento sin que te estafen',
    descripcion: 'Renta tu primer depa con calma: qué requisitos te piden, cuánto juntar, qué revisar en el contrato y cómo detectar un fraude antes de pagar.',
    h1: 'Cómo rentar un departamento: requisitos, contrato y cómo no caer en un fraude',
    lead: 'Para rentar un departamento necesitas tres cosas: una renta que te alcance (PROFECO recomienda que no pase de <b>una cuarta parte de tus ingresos</b>), el dinero para entrar (casi siempre <b>uno o dos meses de depósito más el primer mes</b>) y una garantía, como un aval. Y una regla que te salva de casi todos los fraudes: <b>primero ves el depa en persona, firmas y recibes llaves; después pagas</b>.',
    secciones: [
      { h2: '¿Qué necesito para rentar un departamento?', html: caja('Lo esencial', ul([
          'Busca una renta de máximo <b>25 % de lo que ganas</b>.',
          'Junta antes de buscar: depósito, primer mes y la mudanza.',
          'No pagues nada sin ver el depa y sin contrato firmado: así operan los fraudes.',
          'El día que te entreguen, toma fotos de todo y anótalo en el contrato: te protege el depósito.',
        ]))
        + p('Según la Revista del Consumidor de PROFECO, esto es lo que suelen pedirte:')
        + ul([
          '<b>Tu identificación</b> y tus datos generales.',
          '<b>Comprobantes de ingresos</b>: recibos de nómina u honorarios, o estados de cuenta.',
          '<b>Referencias</b> personales o familiares.',
          '<b>Un aval o fiador</b>, con sus datos y las escrituras de una propiedad libre de gravamen.',
          '<b>Uno o dos meses de depósito</b> y el primer mes de renta.',
          'A veces, una <b>investigación</b> de tus datos que te cobran aparte.',
        ])
        + p('Lo que piden depende de cada dueño o inmobiliaria: pregunta la lista completa, y cuánto cuesta cada cosa, antes de ir a ver el lugar.') },

      { h2: '¿Cuánto debo ganar para rentar un departamento?', html: p('PROFECO recomienda destinar a la renta <b>como máximo una cuarta parte de tus ingresos</b>. Divide entre cuatro lo que te llega al mes: ese es tu tope. Suma también lo que vivir ahí te va a costar aparte, como transporte, gas, internet o mantenimiento.')
        + ejemplo('Mariana tiene 22 años, gana $12,000 al mes libres y se va a mudar en enero por su trabajo nuevo. ¿Cuánto puede pagar de renta y cuánto necesita juntar para entrar?', ul([
            'Su tope de renta: $12,000 ÷ 4 = <b>$3,000</b> al mes.',
            'Para entrar con un mes de depósito: $3,000 de depósito + $3,000 del primer mes = <b>$6,000</b>.',
            'Si le piden dos meses de depósito: $6,000 + $3,000 + $3,000 = <b>$12,000</b>, casi un mes entero de sueldo.',
            'Mudanza y básicos (gas, cortinas, algo para dormir): calcula <b>$2,000</b>. Total con un mes de depósito: $6,000 + $2,000 = <b>$8,000</b>.',
          ])
          + p('Con esas cuentas, Mariana busca un cuarto o un depa compartido de $3,000, y negocia un solo mes de depósito antes de firmar.'))
        + p(`Si no te sale con un depa para ti, compartir es lo más común. Para que tu sueldo aguante la renta mes a mes, arma primero ${a('/learn/finanzas/como-hacer-un-presupuesto-personal/', 'tu presupuesto personal')}.`) },

      { h2: '¿Cómo rentar un departamento sin aval?', html: p('El aval responde por ti si no pagas, y muchos dueños lo piden con una propiedad a su nombre. Si no tienes a nadie, estas son las opciones que se usan en la práctica. Cuál acepta cada dueño se negocia.')
        + tabla(['Opción', 'Cómo funciona', 'Qué cuidar'], [
          ['Póliza jurídica', 'Un despacho de abogados revisa tus datos y, si algo sale mal, lleva el proceso legal por el dueño. Es la más común sin aval.', 'Muchas veces te piden pagarla a ti. Pide el costo por escrito y quién la contrata antes de dar dinero.'],
          ['Más depósito o meses por adelantado', 'Pagas dos o tres meses de garantía en lugar de aval.', 'Que quede en el contrato cuánto diste, como qué y cuándo te lo devuelven.'],
          ['Rentar con alguien que sí tenga aval', 'Compartes depa con alguien que ya lo resolvió.', 'Si no estás en el contrato, pide que el dueño te autorice por escrito: subarrendar sin permiso del dueño está prohibido (Código Civil Federal, artículo 2480).'],
        ], 'No encontramos una fuente oficial con precios de pólizas jurídicas: varían por despacho y ciudad.') },

      { h2: '¿Cómo saber si una renta es un fraude?', html: p('CONDUSEF describe así el fraude más común: un depa en una <b>zona muy buscada a un precio muy bajo</b>, un «dueño» que no te lo puede enseñar porque está de viaje o tuvo un accidente, y la presión de que hay muchos interesados. Te pide un anticipo de <b>hasta el 50 % de la renta</b> para apartar y una foto de tu INE. Cuando depositas, borra el anuncio y te bloquea.')
        + tabla(['Señal de alerta', 'Qué hacer'], [
          ['No te lo puede mostrar en persona', 'No hay trato. Sin visita no hay depósito, aunque te manden video.'],
          ['Te pide un anticipo para apartar', 'CONDUSEF lo dice directo: no deposites nada por adelantado sin haber tratado en persona con quien renta.'],
          ['Precio muy por debajo de la zona', 'Compara con otros anuncios de la misma colonia. Si está muy barato, desconfía.'],
          ['Te pide foto de tu INE o de tu tarjeta', 'No la mandes antes de conocerlo. Pide tú una copia de su identificación.'],
          ['Todo es por mensaje y con prisa', 'Un dueño real te da cita y un contrato para leer con calma.'],
        ])
        + p('El orden seguro, según CONDUSEF: <b>1)</b> ves el inmueble en persona, <b>2)</b> firmas el contrato, <b>3)</b> recibes las llaves y <b>4)</b> hasta entonces entregas renta o depósito.')
        + p('Este mensaje es consejo nuestro. Cópialo y mándalo antes de visitar: si el «dueño» se molesta o deja de contestar, ya tienes tu respuesta.')
        + caja('Mensaje para copiar', p('«Hola, me interesa el departamento. ¿Podemos agendar una visita esta semana? Para avanzar me gustaría ver tu identificación y algún documento que muestre que el depa es tuyo o que lo administras, como la escritura o el predial a tu nombre. Antes de pagar cualquier cosa quiero leer el contrato. ¿Me lo puedes mandar?»')) },

      { h2: '¿Qué debe decir un contrato de arrendamiento?', html: p('El contrato de renta <b>debe ser por escrito</b>; si no lo hay, la falta es del dueño (Código Civil Federal, artículo 2406). Para vivienda, el artículo 2448-F dice que debe incluir, como mínimo, lo que está en esta lista. Úsala antes de firmar:')
        + ul([
          'Nombres del dueño (arrendador) y tuyo (arrendatario).',
          'Dirección del depa.',
          '<b>Descripción detallada</b> del depa, sus instalaciones y en qué estado están.',
          'El monto de la renta, en pesos.',
          'La garantía: depósito, aval o póliza.',
          'Que es para vivienda.',
          'Cuánto dura el contrato.',
          'Las obligaciones extra que acuerden.',
        ])
        + p('PROFECO sugiere dejar escrito, además: fecha y forma de pago, el cargo si pagas tarde, si se permiten mascotas o más personas, qué pasa si te sales antes y cómo se entrega el depa al final. Pregunta también qué servicios incluye la renta y cómo va a subir cada año.')
        + p('El Código Civil Federal no dice en cuánto tiempo se devuelve el depósito. Por eso conviene que quede en el contrato. Esta cláusula es consejo nuestro, para proponerla tal cual:')
        + caja('Cláusula para proponer', p('«El arrendador devolverá el depósito en garantía dentro de los 30 días siguientes a la entrega del inmueble. Solo podrá descontar adeudos de renta o servicios y daños distintos al desgaste normal por el uso, que deberá comprobar con el inventario y las fotografías firmadas al inicio del contrato.»'))
        + nota('Ojo: estos artículos son del Código Civil Federal. La renta entre particulares la regula el código civil de tu estado; muchos dicen lo mismo, pero revisa el tuyo o pregunta en la defensoría pública de tu estado.') },

      { h2: '¿Qué revisar antes de rentar y el día que te entregan?', html: ol([
          ['En la visita', 'Abre llaves y regaderas, prende todos los apagadores, revisa contactos, humedad en techos y muros, ventanas, chapas y el boiler. Pregunta dónde están los medidores y si hay adeudos de luz o agua.'],
          ['Antes de firmar', 'Lee todo el contrato con calma, en casa si hace falta. No firmes hojas en blanco y pide tu copia firmada.'],
          ['El día de la entrega', 'Haz un inventario y toma fotos y video de cada cuarto, con fecha. Anota los daños que ya tenía y que el dueño lo firme. Esto importa: si recibes el depa sin descripción, la ley presume que lo recibiste en buen estado (artículo 2443).'],
          ['Al recibir las llaves', 'PROFECO recomienda cambiar las chapas.'],
          ['Cada pago', 'Paga por transferencia o pide recibo. Guarda todos los comprobantes.'],
        ]) },

      { h2: '¿Cuáles son mis derechos y obligaciones como inquilino?', html: tabla(['Le toca al dueño', 'Te toca a ti'], [
          ['Entregarte el depa en estado de servir, con higiene y seguridad (artículo 2412).', 'Pagar la renta en la forma y fechas acordadas (artículo 2425).'],
          ['Hacer las reparaciones necesarias durante la renta. Si no las hace, puedes ir con un juez o terminar el contrato (artículos 2412 y 2416).', 'Avisarle pronto cuando algo se descomponga, o pagas los daños por no avisar (artículo 2415).'],
          ['No meterse en tu uso del depa, salvo reparaciones urgentes (artículo 2412).', 'Arreglar los deterioros pequeños del uso diario (artículo 2444) y responder por lo que dañes.'],
          ['—', 'Devolverlo como lo recibiste, salvo el desgaste por el tiempo (artículo 2442).'],
        ], 'Código Civil Federal. Revisa el código civil de tu estado.')
        + p('<b>¿Me puedo salir antes?</b> Para vivienda, el contrato dura <b>un año forzoso para los dos, salvo que acuerden otra cosa</b> (artículo 2448-C). Por eso importa la cláusula de salida anticipada. Si el plazo ya terminó y sigues ahí sin que nadie se oponga, el contrato pasa a tiempo indeterminado (artículo 2487), y cualquiera de los dos lo puede terminar avisando <b>por escrito con 15 días</b> de anticipación (artículo 2478). La renta se paga hasta el día que entregas (artículo 2429).') },

      { h2: '¿Qué hago si ya pagué y era un fraude, o si no me devuelven el depósito?', html: ol([
          ['Llama a tu banco de inmediato', 'Consejo nuestro: repórtalo en cuanto te des cuenta, por si se puede detener la transferencia o registrar tu reclamación.'],
          ['Guarda evidencia', 'La Guardia Nacional pide guardar capturas, mensajes, el anuncio y tus comprobantes de pago, y no publicarlos.'],
          ['Llama al 088', 'Es la línea de la Guardia Nacional: te orienta para presentar tu denuncia ante la autoridad que corresponda.'],
          ['Si el problema es con tu casero', 'PROFECO aclara que los conflictos con el casero no son de su competencia: la ley solo le da a PROFECO los inmuebles que venden fraccionadores, constructores y promotores (LFPC, artículo 73). Ve a la defensoría pública de tu estado, que da asesoría gratuita, con tu contrato, tu inventario y tus recibos.'],
        ])
        + p('Con el contrato, las fotos del día uno y tus comprobantes, reclamar un depósito es mucho más fácil. Sin ellos, es tu palabra contra la del dueño.') },
    ],
    faq: [
      { p: '¿Qué requisitos piden para rentar un departamento?', r: 'Normalmente identificación, comprobantes de ingresos, referencias, un aval o fiador con propiedad, uno o dos meses de depósito y el primer mes de renta. Algunos dueños cobran una investigación o piden póliza jurídica en lugar de aval.' },
      { p: '¿Cuánto debo ganar para rentar un departamento?', r: 'PROFECO recomienda que la renta no pase de una cuarta parte de tus ingresos. Si ganas $12,000 al mes, tu tope sería $3,000. Cuenta además el depósito y el primer mes para entrar.' },
      { p: '¿Cómo rentar un departamento sin aval?', r: 'Las opciones más comunes son una póliza jurídica, dar más depósito o meses por adelantado, o compartir con alguien que ya tenga contrato, con permiso del dueño por escrito. Cuál acepta cada dueño se negocia y debe quedar en el contrato.' },
      { p: '¿El depósito de renta se regresa?', r: 'Sí, el depósito es una garantía y se devuelve al terminar si no debes renta ni servicios y no hay daños más allá del desgaste normal. El Código Civil Federal no fija el plazo, así que conviene escribir en el contrato en cuántos días te lo devuelven.' },
      { p: '¿Cómo saber si un departamento en renta es fraude?', r: 'Desconfía si el precio está muy por debajo de la zona, si no te lo pueden mostrar en persona o si te piden un anticipo para apartar. CONDUSEF recomienda ver el inmueble, firmar el contrato y recibir las llaves antes de pagar cualquier cosa.' },
      { p: '¿Cuánto dura un contrato de renta?', r: 'Lo que acuerden. Si no dice otra cosa, el Código Civil Federal pone un año forzoso para vivienda. Al terminar, si sigues ahí sin oposición, pasa a tiempo indeterminado y se termina avisando por escrito con 15 días.' },
    ],
    fuentes: [F.ccfRenta, F.profecoRenta, F.profecoRevista428, F.condusefRentar, F.gnVictima, F.lfpcInmuebles],
    relacionadas: [S.papeles, S.seguro, S.afore],
  },
  // =============== 19. Entrevista de trabajo sin experiencia (Tú en Vorka) ===============
  // Revisada el 9 de diciembre de 2026: Ley Federal del Trabajo (texto vigente, reforma DOF 14-05-2026: artículos 3o., 24,
  // 39-A, 90 y 133, fracciones I, III y XIV), tabla de salarios mínimos 2026 de la CONASAMI (315.04 pesos diarios en la
  // zona general y 440.87 en la Zona Libre de la Frontera Norte), Portal del Empleo y Guardia Nacional CERT-MX (088 y
  // evidencia). El aumento de 2027 se anunció el 7 de diciembre de 2026 pero no estaba publicado en el DOF al revisar:
  // la guía no da el monto nuevo y lo dice. Las fórmulas de respuesta, la lista de qué llevar, los mensajes y las
  // preguntas para el final son consejo nuestro y se dicen así. El ejemplo de sueldos es inventado y está marcado.
  {
    slug: S.entrevista, llamado: 'tuEnVorkaEntrevista', actualizado: '2026-12-09', actualizadoTxt: 'diciembre de 2026',
    titulo: 'Entrevista de trabajo sin experiencia: qué responder',
    descripcion: 'Prepara tu primera entrevista en una tarde: qué responder a «háblame de ti», cuánto pedir de sueldo, qué llevar y qué mensaje mandar después.',
    h1: 'Entrevista de trabajo sin experiencia: cómo prepararte y qué responder',
    lead: 'Si nunca has trabajado, en la entrevista te toca demostrar tres cosas: <b>que eres responsable, que aprendes rápido y que de verdad quieres el puesto</b>. Lo logras con ejemplos de la escuela, de tu casa o de lo que haces por tu cuenta. Con esta guía te preparas en una tarde: respuestas para las preguntas que siempre hacen, cuánto pedir de sueldo y qué no te pueden pedir a ti.',
    secciones: [
      { h2: '¿Cómo prepararse para una entrevista de trabajo sin experiencia?', html: caja('Lo esencial', ul([
          'Lleva <b>tres historias tuyas</b> listas para contar: un problema que resolviste, algo que terminaste y algo que aprendiste rápido.',
          'Contesta «háblame de ti» en <b>menos de un minuto</b>: quién eres hoy, una prueba y por qué este puesto.',
          'Antes de ir, busca cuánto pagan <b>cinco vacantes parecidas</b> en tu ciudad para saber qué pedir.',
          'Nadie puede cobrarte por contratarte: la Ley Federal del Trabajo lo prohíbe (artículo 133, fracción III).',
        ]))
        + p('Este plan es consejo nuestro y te toma unas tres horas. Hazlo el día anterior, no la mañana de la entrevista.')
        + ol([
          ['Lee la vacante con pluma en mano', 'Subraya las tres cosas que más repiten: puntualidad, trato con clientes, manejo de Excel, trabajo en equipo. Tus respuestas van a girar alrededor de esas tres.'],
          ['Investiga la empresa 15 minutos', 'Qué vende, dónde está, cómo habla en sus redes y qué dicen sus reseñas. Con eso contestas «¿por qué quieres trabajar aquí?» sin sonar a copia.'],
          ['Junta tus tres historias', 'Cuéntalas así: qué pasaba, qué hiciste tú y qué salió. Sirven proyectos de la escuela, el negocio de tu familia, cuidar a tus hermanos, un torneo, un voluntariado o vender algo por tu cuenta.'],
          ['Escribe tus respuestas y dilas en voz alta', 'Usa las preguntas de abajo. Grábate con el celular dos veces: la segunda ya suena más natural. No te las aprendas palabra por palabra.'],
          ['Deja listo todo lo de mañana', 'Ropa, documentos, ruta y hora de salida. Si es en línea, prueba la videollamada con alguien.'],
        ]) },

      { h2: '¿Qué responder en «háblame de ti» si no tengo experiencia?', html: p('Es casi siempre la primera pregunta y marca el tono de lo demás. Quieren ver si te sabes presentar en orden, no tu biografía. Esta fórmula de tres partes es consejo nuestro:')
        + caja('Plantilla para llenar', p('«Soy <b>[nombre]</b>, tengo <b>[edad]</b> años y <b>[estudio / terminé]</b> <b>[escuela o nivel]</b>. <b>[Una prueba: algo que hiciste y qué salió]</b>. Me interesa este puesto porque <b>[algo concreto de la vacante o de la empresa]</b> y quiero <b>[lo que quieres aprender o aportar]</b>.»'))
        + p('Así suena ya llena, para un puesto de atención en una tienda:')
        + caja('Ejemplo inventado', p('«Soy Diego, tengo 19 años y estudio la prepa abierta en las tardes. Los fines de semana ayudo en la papelería de mi tía: atiendo, cobro y hago el corte de caja, y en temporada de regreso a clases sacamos los pedidos de listas escolares sin errores. Me interesa este puesto porque es de atención a clientes, que es lo que más me gusta, y quiero aprender a manejar un punto de venta más grande.»'))
        + p('Dura unos 40 segundos. Si te quedas en blanco, regresa a la estructura: <b>hoy, prueba, por qué aquí</b>.') },

      { h2: '¿Qué preguntas hacen en una entrevista de trabajo por primera vez?', html: p('Estas son las que más aparecen cuando la gente busca cómo prepararse. Las respuestas de ejemplo son consejo nuestro: cámbialas por lo que tú de verdad hiciste, porque te pueden pedir detalles.')
        + tabla(['Pregunta', 'Qué quieren saber', 'Cómo responder sin experiencia'], [
          ['¿Por qué quieres trabajar aquí?', 'Si investigaste o mandaste CV a todos lados.', 'Menciona algo real de la empresa y júntalo con lo tuyo: «Vi que abren a las 7 y me queda cerca de la escuela; puedo cubrir el turno de la mañana sin faltar a clases».'],
          ['¿Cuáles son tus fortalezas?', 'Si te conoces y puedes probarlo.', 'Elige dos que pida la vacante y da un ejemplo de cada una. «Soy puntual» no dice nada; «en dos años de prepa no tuve un retardo» sí.'],
          ['¿Cuál es tu mayor debilidad?', 'Si eres honesto y haces algo al respecto.', 'Una debilidad real que no sea la base del puesto, más lo que ya haces para mejorarla: «Me cuesta hablar frente a mucha gente; por eso me apunto a exponer primero en clase».'],
          ['¿Por qué deberíamos contratarte?', 'Si entiendes qué necesita el puesto.', 'Repite las tres cosas que subrayaste de la vacante y una prueba tuya para cada una. Cierra con tu disponibilidad.'],
          ['¿Cómo te ves en cinco años?', 'Si te vas a ir en dos meses.', 'Algo que conecte con el puesto: «Terminando la carrera y con experiencia en ventas; me gustaría crecer aquí si hay oportunidad».'],
          ['Cuéntame de un problema que resolviste', 'Cómo reaccionas bajo presión.', 'Usa una de tus tres historias: qué pasaba, qué hiciste tú y qué salió. Habla en primera persona.'],
          ['¿Qué horario tienes disponible?', 'Si encajas en los turnos.', 'Di la verdad con días y horas. Si estudias, llévalo escrito para no comprometerte a algo que no puedes cumplir.'],
        ])
        + p('Si no sabes algo, dilo y muestra cómo lo aprenderías: «No he usado ese sistema, pero aprendí Canva solo con videos en una semana». Eso suma más que inventar.') },

      { h2: '¿Qué contestar en pretensiones salariales sin experiencia?', html: p('«Lo que ustedes me den» suele terminar en el sueldo más bajo. Llega con un <b>rango</b> que puedas explicar. Este método es consejo nuestro:')
        + ol([
          ['Busca cinco vacantes iguales en tu ciudad', `En el ${ext('https://www.empleo.gob.mx/', 'Portal del Empleo')} del gobierno y en bolsas de trabajo muchas vacantes traen el sueldo. Anota cinco del mismo puesto.`],
          ['Saca el promedio', 'Suma los cinco sueldos y divide entre cinco.'],
          ['Pide un rango alrededor del promedio', 'Ni el más alto ni el más bajo. Si te ofrecen menos, pregunta qué prestaciones tiene el puesto antes de decir que sí o que no.'],
          ['Pregunta si la cifra es bruta o neta', 'La bruta es antes de impuestos y descuentos; la neta es lo que te llega. Pregúntalo siempre para no comparar peras con manzanas.'],
        ])
        + ejemplo('Diego busca trabajo de auxiliar de almacén en su ciudad. Encuentra cinco vacantes que pagan al mes $11,500, $12,000, $12,000, $12,500 y $13,000. ¿Qué pide?', ul([
            'Suma: $11,500 + $12,000 + $12,000 + $12,500 + $13,000 = <b>$61,000</b>.',
            'Promedio: $61,000 ÷ 5 = <b>$12,200</b> al mes.',
            'Su rango: <b>de $12,000 a $12,500</b> al mes.',
          ])
          + p('Su respuesta: «Por lo que vi en vacantes parecidas, busco entre $12,000 y $12,500 al mes. ¿Ese monto es bruto o neto, y qué prestaciones tiene el puesto?»'))
        + p('Hay un piso que ningún sueldo puede romper: el <b>salario mínimo</b> es la cantidad menor que debe recibir en efectivo quien trabaja una jornada (Ley Federal del Trabajo, artículo 90). En 2026 es de <b>$315.04 diarios</b> en la zona general y <b>$440.87</b> en la Zona Libre de la Frontera Norte (CONASAMI). Para 2027 se anunció un aumento desde el 1 de enero; al revisar esta guía todavía no estaba publicado en el Diario Oficial, así que confirma ahí el monto nuevo.') },

      { h2: '¿Qué llevar a una entrevista de trabajo?', html: p('Esta lista es consejo nuestro. Revísala la noche anterior:')
        + ul([
          '<b>Dos copias impresas de tu CV</b>, aunque ya lo hayas mandado. Si todavía no lo tienes, ' + a(r(S.cv), 'hazlo con esta guía') + '.',
          '<b>Tu identificación</b> y los papeles que te hayan pedido. Los que te van a pedir al contratarte están en ' + a(r(S.papeles), 'papeles para tu primer empleo') + '.',
          '<b>Pluma y una hoja</b> con tus tres historias y tus preguntas para el final.',
          '<b>Celular cargado</b> y en silencio.',
          '<b>Ropa limpia, un poco más formal</b> de lo que usan quienes ya trabajan ahí. Si no sabes, pregunta al agendar: «¿Hay algún código de vestimenta?».',
          '<b>Llegar 10 minutos antes</b>. Calcula la ruta con tiempo de sobra.',
        ])
        + caja('Si la entrevista es por videollamada', ul([
          'Prueba la plataforma un día antes con alguien de tu casa.',
          'Luz de frente, no detrás de ti; cámara a la altura de los ojos.',
          'Revisa que tu nombre de usuario y tu foto de perfil sean presentables.',
          'Ten tu CV abierto en otra ventana y audífonos a la mano.',
        ])) },

      { h2: '¿Qué preguntar al final de una entrevista de trabajo?', html: p('Casi siempre cierran con «¿tienes alguna pregunta?». Decir «no» te hace ver con poco interés. Copia dos o tres de estas, que son consejo nuestro:')
        + ul([
          '«¿Cómo es un día normal en este puesto?»',
          '«¿Qué esperan que logre en el primer mes?»',
          '«¿Cuál es el horario, y cuáles son los días de descanso?»',
          '«¿Qué prestaciones tiene el puesto y cómo sería el contrato?»',
          '«¿Cuándo me darían una respuesta?»',
        ])
        + p('La última es la más útil: te dice cuándo mandar tu mensaje de seguimiento.') },

      { h2: '¿Qué no te pueden pedir en una entrevista de trabajo?', html: p('La Ley Federal del Trabajo te protege desde antes de que te contraten. Esto dice el texto vigente:')
        + tabla(['Lo que la ley dice', 'Qué significa en tu entrevista'], [
          ['Prohibido exigir o aceptar dinero para admitirte en el trabajo (artículo 133, fracción III).', 'Si te piden pagar un curso, un registro, un uniforme o un examen para quedarte, desconfía: es una señal de fraude.'],
          ['Prohibido negarse a contratarte por origen étnico, género, edad, discapacidad, condición social, salud, religión, opiniones, preferencias sexuales o estado civil (artículos 3o. y 133, fracción I).', 'Puedes no contestar preguntas sobre esos temas cuando no tienen que ver con el puesto.'],
          ['Prohibido exigir certificados médicos de no embarazo para entrar, quedarte o ascender (artículo 133, fracción XIV).', 'Una prueba de embarazo como requisito de contratación es ilegal.'],
          ['El periodo de prueba es de máximo 30 días en la mayoría de los puestos, y durante él recibes salario y seguridad social (artículo 39-A).', '«Ven una semana a prueba sin pago» no es un periodo de prueba de la ley.'],
          ['Las condiciones de trabajo deben constar por escrito, en dos ejemplares, uno para cada parte, cuando no hay contrato colectivo (artículo 24).', 'Pide tu copia firmada del contrato.'],
        ], 'Ley Federal del Trabajo, texto vigente con reforma del DOF del 14 de mayo de 2026.')
        + p('Otras señales de vacante falsa, como consejo nuestro: todo es por WhatsApp y con prisa, el sueldo es altísimo para un puesto sin requisitos, te piden datos de tu tarjeta o códigos que te llegan por mensaje, o la entrevista es en un lugar que no es oficina ni negocio. Si ya pagaste o diste datos, guarda capturas y comprobantes y llama al <b>088</b> de la Guardia Nacional, que te orienta para denunciar.')
        + nota('Si tienes 15, 16 o 17 años, hay reglas extra para tu jornada y tu trabajo: están en ' + a(r(S.cv), 'la guía del CV sin experiencia') + '.') },

      { h2: '¿Cómo mandar un mensaje después de una entrevista de trabajo?', html: p('Un mensaje corto el mismo día deja tu nombre fresco en quien va a decidir. Estos dos mensajes son consejo nuestro; cópialos y cambia lo que está entre corchetes.')
        + caja('El mismo día, por correo o WhatsApp', p('«Hola, [nombre de quien te entrevistó]. Gracias por su tiempo hoy en la entrevista para [puesto]. Me quedé con más ganas de trabajar con ustedes después de conocer [algo concreto que te contaron]. Quedo al pendiente. Saludos, [tu nombre y teléfono].»'))
        + caja('Si pasó la fecha y no te contestaron', p('«Hola, [nombre]. Le escribo para dar seguimiento a mi entrevista del [día] para [puesto]. Sigo con mucho interés en la vacante. ¿Me podría decir si ya hay una decisión o cuándo la tendrán? Gracias.»'))
        + p('Si te dicen que no, pide algo a cambio: «Gracias por avisarme. ¿Me podría decir qué me faltó para la siguiente entrevista?». No siempre contestan, pero cuando lo hacen, es oro.') },

      { h2: 'Errores que cuestan el trabajo en la primera entrevista', html: tabla(['Error', 'Qué hacer en su lugar'], [
          ['Decir «no tengo experiencia» y quedarte callado.', 'Dilo y sigue con una de tus historias: «No he trabajado formal, pero…».'],
          ['Inventar habilidades.', 'Di lo que sabes y cómo aprenderías lo que falta. Te pueden poner a prueba ahí mismo.'],
          ['Hablar mal de tu escuela, un maestro o un jefe.', 'Habla de lo que aprendiste, no de quién tuvo la culpa.'],
          ['Llegar sin saber qué hace la empresa.', 'Quince minutos de investigación cambian tu respuesta a «¿por qué aquí?».'],
          ['Contestar el sueldo con «lo que me den».', 'Lleva tu rango con su explicación.'],
          ['No preguntar nada al final.', 'Lleva escritas dos preguntas.'],
        ], 'Consejo nuestro.') },
    ],
    faq: [
      { p: '¿Cómo prepararse para una entrevista de trabajo sin experiencia?', r: 'Lee la vacante y subraya lo que piden, investiga la empresa, prepara tres historias tuyas de la escuela, tu casa o un voluntariado, practica en voz alta las preguntas comunes y deja lista la ropa, los documentos y la ruta desde el día anterior.' },
      { p: '¿Qué responder en «háblame de ti» si no tengo experiencia?', r: 'En menos de un minuto: quién eres hoy (edad y estudios), una prueba concreta de algo que hiciste y qué salió, y por qué te interesa ese puesto en específico.' },
      { p: '¿Qué decir en debilidades en una entrevista de trabajo?', r: 'Una debilidad real que no sea la base del puesto, junto con lo que ya haces para mejorarla. Por ejemplo, que te cuesta hablar en público y por eso te apuntas a exponer en clase.' },
      { p: '¿Qué contestar en pretensiones salariales sin experiencia?', r: 'Un rango basado en lo que pagan cinco vacantes parecidas en tu ciudad, alrededor del promedio. Pregunta si la cifra es bruta o neta y qué prestaciones tiene el puesto. Ningún sueldo puede ser menor al salario mínimo.' },
      { p: '¿Qué preguntar al final de una entrevista de trabajo?', r: 'Cómo es un día normal en el puesto, qué esperan que logres en el primer mes, el horario y los días de descanso, las prestaciones y cuándo te darán una respuesta.' },
      { p: '¿Es normal que te cobren por una entrevista de trabajo?', r: 'No. La Ley Federal del Trabajo prohíbe a quien contrata exigir o aceptar dinero para admitirte en el trabajo (artículo 133, fracción III). Si te piden pagar un curso, registro o examen para quedarte, desconfía.' },
    ],
    fuentes: [F.lftEntrevista, F.conasamiMin, F.empleo, F.gnVictima],
    relacionadas: [S.cv, S.papeles, S.jcf],
  },
  // =============== 20. Cómo escribir un correo formal (Tú en Vorka) ===============
  // Revisada el 10 de diciembre de 2026: RAE, Diccionario panhispánico de dudas («dos puntos»: tras la fórmula de saludo de
  // cartas y documentos van dos puntos y lo que sigue, en renglón aparte, con mayúscula); Ley Federal del Trabajo (texto
  // vigente, reforma DOF 14-05-2026: artículos 42, fracción II; 47, fracción X; 76, 78 y 81) y Norma de Incapacidad
  // Temporal para el Trabajo del IMSS (definición del CITT). La estructura, los asuntos, las plantillas, los plazos para dar
  // seguimiento y la lista de errores son consejo nuestro y se dicen así. Los nombres de los ejemplos son inventados.
  {
    slug: S.correo, llamado: 'tuEnVorkaCorreo', actualizado: '2026-12-10', actualizadoTxt: 'diciembre de 2026',
    titulo: 'Cómo escribir un correo formal: ejemplos para copiar',
    descripcion: 'Escribe hoy un correo formal que sí te contesten: asunto, saludo, despedida y plantillas para tu profesor, tu CV, pedir permiso y dar seguimiento.',
    h1: 'Cómo escribir un correo formal: estructura y ejemplos para copiar',
    lead: 'Un correo formal tiene cinco partes: <b>un asunto que diga de qué se trata, un saludo con el nombre de la persona, una primera frase con quién eres y qué necesitas, los detalles y una firma con tus datos</b>. Con esas cinco, te entienden a la primera y es más fácil que te contesten. Abajo tienes plantillas listas para escribirle a un profesor, mandar tu CV, pedir permiso en el trabajo, avisar de una falta y dar seguimiento cuando no te responden.',
    secciones: [
      { h2: '¿Cómo se escribe un correo formal paso a paso?', html: caja('Lo esencial', ul([
          'En el asunto pon <b>qué es y de quién</b>: «Solicitud de prórroga – Ana López, grupo 302».',
          'Saluda con el nombre y cierra el saludo con <b>dos puntos</b>, no con coma: «Estimada maestra Ruiz:».',
          'En la primera frase di <b>quién eres y qué necesitas</b>. Los detalles van después.',
          'Termina pidiendo algo concreto y firma con tu <b>nombre completo y teléfono</b>.',
        ]))
        + p('Este orden es consejo nuestro y sirve para casi cualquier correo formal:')
        + ol([
          ['Asunto', 'De 4 a 10 palabras: el tema y, si aplica, tu nombre, tu grupo o el nombre de la vacante. Es lo único que la persona ve antes de abrirlo.'],
          ['Saludo', '«Estimado» o «Estimada», el título y el apellido, y dos puntos. El texto empieza en el renglón de abajo, con mayúscula.'],
          ['Quién eres y qué quieres', 'Una o dos frases: «Soy Ana López, del grupo 302 de Química. Le escribo para pedirle una prórroga para el proyecto final».'],
          ['Los detalles', 'Fechas, motivo y lo que adjuntas. Si son varias cosas, ponlas en una lista corta.'],
          ['Cierre y firma', 'Una frase que diga qué esperas («¿Me podría confirmar si es posible?»), una despedida corta y tu firma.'],
        ])
        + p('Escribe desde una dirección con tu nombre y apellido. Si la tuya es «elchidoxd2008», abre otra gratis solo para escuela, trámites y trabajo. Si tu escuela te dio correo institucional, úsalo con tus profesores.') },

      { h2: '¿Qué poner en el asunto de un correo formal?', html: p('El asunto decide si abren tu correo hoy o la próxima semana. Compara:')
        + tabla(['Para qué escribes', 'Asunto que se pierde', 'Asunto que se entiende'], [
          ['Mandar tu CV', '«CV»', '«Postulación: Auxiliar de almacén – Diego Martínez»'],
          ['Escribirle a un profesor', '«Duda»', '«Duda sobre el proyecto final – Ana López, grupo 302»'],
          ['Pedir permiso en el trabajo', '«Permiso»', '«Solicitud de permiso para el 15 de enero – Diego Martínez»'],
          ['Pedir información', '«Hola»', '«Solicitud de información sobre inscripciones»'],
          ['Dar seguimiento', '«???»', '«Seguimiento: postulación a Auxiliar de almacén»'],
        ], 'Consejo nuestro. Nunca mandes un correo con el asunto vacío.') },

      { h2: '¿Cómo saludar en un correo formal?', html: p('En español, el saludo de una carta o un correo <b>se cierra con dos puntos</b> y el texto sigue en otro renglón, con mayúscula. Así lo indica la Real Academia Española en su Diccionario panhispánico de dudas; la coma después del saludo es costumbre del inglés.')
        + tabla(['A quién le escribes', 'Saludo'], [
          ['Un profesor o una profesora', '«Estimado profesor Hernández:» o «Estimada maestra Ruiz:»'],
          ['Alguien con título', '«Estimada licenciada Torres:» o «Estimado ingeniero Pérez:»'],
          ['Una empresa, sin saber el nombre', '«Estimado equipo de Recursos Humanos:»'],
          ['Varias personas', '«Estimados integrantes del comité:» o «Buenos días a todos:»'],
          ['Alguien que ya te escribe con confianza', '«Hola, Marta:» (la coma antes del nombre va porque le hablas a ella)'],
        ], 'Consejo nuestro, con la puntuación de la RAE.')
        + p('Si no sabes si es licenciada, maestra o doctora, busca su nombre en la página de la escuela o de la empresa. Si no aparece, «Estimada Mariana Torres:» con nombre y apellido es correcto. Háblale de usted hasta que la otra persona te tutee.') },

      { h2: '¿Cómo terminar un correo formal?', html: p('El cierre tiene dos partes: una frase que diga qué esperas y la despedida con tu firma. «Quedo al pendiente» sola no le dice a la otra persona qué hacer; mejor pídelo directo.')
        + tabla(['Si quieres…', 'Escribe'], [
          ['Que te respondan', '«¿Me podría confirmar antes del viernes 12?»'],
          ['Agradecer', '«Gracias de antemano por su tiempo.»'],
          ['Dejar la puerta abierta', '«Si necesita algún documento más, se lo envío el mismo día.»'],
          ['Despedirte', '«Saludos cordiales», «Atentamente» o «Un saludo»'],
        ], 'Consejo nuestro.')
        + caja('Firma para copiar', p('[Nombre y apellidos]<br>[Estudiante de… / puesto], [escuela o empresa]<br>Tel. [tu celular]')) },

      { h2: 'Ejemplo de correo formal para solicitar algo', html: p('Esta plantilla sirve para pedir información, un documento, una cita o una constancia. Cambia lo que está entre corchetes.')
        + correo('Plantilla para copiar', 'Solicitud de [qué pides] – [tu nombre]', [
          'Estimado [título y apellido]:',
          'Mi nombre es [nombre completo] y soy [estudiante de…, cliente con número…, aspirante a…]. Le escribo para solicitarle [qué necesitas, en una frase].',
          '[Para qué lo necesitas y para cuándo, en una o dos frases. Si adjuntas algo, dilo: «Adjunto mi comprobante en PDF».]',
          '¿Me podría indicar si es posible y qué necesito hacer? Gracias de antemano por su tiempo.',
          'Saludos cordiales,<br>[Nombre completo]<br>Tel. [tu celular]',
        ]) },

      { h2: '¿Cómo escribir un correo formal a un profesor?', html: p('Al cierre del semestre tus profesores reciben decenas de correos. Ayúdale a ubicarte: <b>materia, grupo y qué necesitas, todo en las dos primeras líneas</b>. Este ejemplo es para pedir que revise una calificación:')
        + correo('Plantilla para copiar', 'Revisión de calificación final – [materia], grupo [número]', [
          'Estimado profesor [apellido]:',
          'Soy [nombre completo], de su grupo [número] de [materia], con número de cuenta [matrícula]. Le escribo porque en la calificación final aparece [calificación] y creo que falta registrar [qué: por ejemplo, el proyecto que entregué el 20 de noviembre].',
          'Adjunto [la captura de la entrega o el archivo]. ¿Me podría decir si es posible revisarlo y si debo hacer algún trámite?',
          'Gracias por su tiempo.',
          'Saludos cordiales,<br>[Nombre completo]',
        ])
        + p('Tres reglas, como consejo nuestro: revisa el reglamento de tu escuela por si la revisión tiene un plazo, explica con datos y sin reclamar, y no mandes tres correos el mismo día. Si en tres días hábiles no contesta, usa el correo de seguimiento de más abajo.') },

      { h2: '¿Cómo redactar un correo para enviar tu CV?', html: p('Muchos reclutadores leen primero el correo y, si les convence, abren el archivo. Un adjunto sin texto se pierde.')
        + correo('Plantilla para copiar', 'Postulación: [nombre de la vacante] – [tu nombre]', [
          'Estimado equipo de [Recursos Humanos o nombre de la empresa]:',
          'Me llamo [nombre completo] y me interesa la vacante de [puesto] que vi en [dónde la viste]. [Tu mejor prueba en una frase: «Llevo dos años atendiendo y cobrando en el negocio de mi familia».]',
          'Adjunto mi CV en PDF. Tengo disponibilidad [días y horario] y puedo presentarme a entrevista cuando ustedes indiquen.',
          'Gracias por su tiempo.',
          'Saludos cordiales,<br>[Nombre completo]<br>Tel. [tu celular] · [tu ciudad]',
        ])
        + ul([
          'Manda el CV en <b>PDF</b> y nómbralo con tu nombre: «CV-Diego-Martinez.pdf». Un «cv final final2.docx» se ve descuidado.',
          'Si la vacante pide un asunto o un folio, cópialo tal cual.',
          'Un correo por empresa. Si escribes a varias direcciones a la vez, todas se ven entre sí y se nota el envío masivo.',
          'Si todavía no tienes CV, ' + a(r(S.cv), 'hazlo con esta guía') + '; si ya te llamaron, prepárate con ' + a(r(S.entrevista), 'la guía de la entrevista') + '.',
        ]) },

      { h2: 'Correo para pedir permiso en el trabajo o justificar una falta', html: p('Aquí el correo te protege, porque deja constancia con fecha. La Ley Federal del Trabajo permite al patrón terminar la relación de trabajo, sin responsabilidad para él, si tienes <b>más de tres faltas en 30 días sin permiso o sin causa justificada</b> (artículo 47, fracción X). Un permiso por escrito o el aviso de por qué faltaste es tu respaldo.')
        + correo('Para pedir permiso', 'Solicitud de permiso para el [fecha] – [tu nombre]', [
          'Estimada [nombre de tu jefa o jefe]:',
          'Le escribo para solicitarle permiso de ausentarme el [día y fecha], de [hora] a [hora], porque tengo [una cita médica, un trámite, un examen].',
          '[Cómo queda cubierto tu trabajo: «Dejo listo el inventario un día antes y Luis puede cubrir la caja de 9 a 11».]',
          '¿Me podría confirmar si es posible? Si hace falta, le entrego el comprobante al regresar.',
          'Saludos cordiales,<br>[Nombre completo]<br>[Puesto]',
        ])
        + correo('Para avisar de una falta', 'Aviso de falta del [fecha] – [tu nombre]', [
          'Estimado [nombre de tu jefa o jefe]:',
          'Le aviso que hoy, [fecha], no podré presentarme a trabajar porque [motivo, sin más detalles médicos de los necesarios]. [Si fuiste al IMSS: «Me dieron incapacidad del [fecha] al [fecha]; adjunto el certificado».]',
          'Regreso el [fecha]. Para lo urgente de mis pendientes, [quién lo cubre o cómo se resuelve].',
          'Saludos cordiales,<br>[Nombre completo]',
        ])
        + p('Si estás dado de alta en el IMSS y faltas por enfermedad, el documento que cuenta es el <b>Certificado de Incapacidad Temporal para el Trabajo</b>, el documento oficial que expide tu médico del IMSS. La ley considera la incapacidad por una enfermedad que no es riesgo de trabajo una causa de suspensión temporal, sin responsabilidad para ti (artículo 42, fracción II). Consejo nuestro: si te atiende un médico particular, pregunta en tu trabajo si aceptan esa constancia antes de darla por buena.')
        + p('Para pedir vacaciones usa la plantilla del permiso con las fechas completas. Después de un año de trabajo te tocan <b>al menos 12 días</b> (artículo 76); de ellos, al menos 12 seguidos, aunque tú puedes decidir repartirlos (artículo 78), y te los deben dar dentro de los <b>seis meses</b> siguientes a cumplir el año (artículo 81). Cuántos días te tocan según tu antigüedad está en ' + a(r(S.vacaciones), 'la guía de vacaciones') + '.') },

      { h2: '¿Qué hacer si no te contestan un correo formal?', html: p('Espera <b>tres días hábiles</b>, o a que pase la fecha que te dieron (consejo nuestro). Luego responde sobre el mismo correo, para que la persona vea el original abajo, con dos líneas:')
        + correo('Plantilla de seguimiento', 'El mismo, con «Seguimiento:» al inicio', [
          'Estimada [título y apellido]:',
          'Le escribo para dar seguimiento a mi correo del [fecha] sobre [tema]. ¿Me podría indicar si lo recibió o si necesita algo más de mi parte?',
          'Gracias.',
          'Saludos cordiales,<br>[Nombre completo]',
        ])
        + p('Si tampoco contestan, cambia de canal: llama, pregunta en la coordinación o en recepción, o busca a la persona en su horario de atención. Un tercer correo igual casi nunca funciona.') },

      { h2: 'Errores comunes al escribir un correo formal', html: tabla(['Error', 'Qué hacer en su lugar'], [
          ['Mandar solo el adjunto, sin asunto ni texto.', 'Asunto claro y tres líneas que expliquen qué mandas.'],
          ['Escribir «Buenas, una pregunta» y esperar respuesta para preguntar.', 'Haz la pregunta completa en el primer correo.'],
          ['Escribir en mayúsculas o con «!!!».', 'Mayúsculas solo donde van; un signo basta.'],
          ['Usar abreviaturas de chat: «xq», «q», «tmb».', 'Escribe las palabras completas.'],
          ['Olvidar el adjunto.', 'Adjunta el archivo antes de escribir el texto.'],
          ['Contestar enojado.', 'Guárdalo como borrador y reléelo una hora después.'],
          ['Pedir algo «para hoy».', 'Escribe con días de anticipación y di la fecha límite real.'],
        ], 'Consejo nuestro.')
        + caja('Revisa antes de enviar', ul([
          '¿El asunto dice qué es y de quién?',
          '¿El nombre y el título de la persona están bien escritos?',
          '¿La primera frase dice quién eres y qué necesitas?',
          '¿Está el adjunto, en PDF y con un nombre claro?',
          '¿Tu firma tiene nombre completo y teléfono?',
          '¿Lo leíste una vez en voz alta?',
        ])) },
    ],
    faq: [
      { p: '¿Cómo se escribe un correo formal?', r: 'Con cinco partes: un asunto claro, un saludo con el nombre seguido de dos puntos, un primer párrafo con quién eres y qué necesitas, los detalles, y un cierre con lo que esperas y tu firma con nombre completo y teléfono.' },
      { p: '¿Cómo iniciar un correo formal?', r: 'Con «Estimado» o «Estimada», el título y el apellido de la persona y dos puntos, por ejemplo «Estimada maestra Ruiz:». En el siguiente renglón di quién eres y para qué escribes.' },
      { p: '¿El saludo de un correo formal va con coma o con dos puntos?', r: 'Con dos puntos. La Real Academia Española indica que tras el saludo de cartas y documentos van dos puntos y el texto sigue en otro renglón con mayúscula; la coma es costumbre del inglés.' },
      { p: '¿Cómo saludar en un correo formal a varias personas?', r: 'Con «Estimados integrantes del comité:» o «Buenos días a todos:». Si es el equipo de una empresa y no sabes el nombre, «Estimado equipo de Recursos Humanos:».' },
      { p: '¿Cómo terminar un correo formal?', r: 'Con una frase que diga qué esperas, como «¿Me podría confirmar antes del viernes?», una despedida corta como «Saludos cordiales» o «Atentamente», y tu nombre completo con tu teléfono.' },
      { p: '¿Cómo escribir un correo formal a un profesor?', r: 'Desde tu correo institucional si tienes uno, con un asunto que diga el tema, la materia y el grupo, un saludo con su título y apellido, y en las dos primeras líneas quién eres, de qué grupo y qué necesitas.' },
      { p: '¿Cómo redactar un correo para enviar un CV?', r: 'Asunto con «Postulación», el nombre de la vacante y tu nombre; tres líneas con quién eres, qué puesto te interesa y tu mejor prueba; tu disponibilidad, y el CV adjunto en PDF con tu nombre en el archivo.' },
    ],
    fuentes: [F.raeDosPuntos, F.lftCorreo, F.imssCitt],
    relacionadas: [S.cv, S.entrevista, S.vacaciones],
  },
  // =============== 21. Cómo estudiar para un examen (Simuladores) ===============
  // Revisada el 11 de diciembre de 2026: Dunlosky, Rawson, Marsh, Nathan y Willingham (2013), «Improving Students' Learning
  // With Effective Learning Techniques», Psychological Science in the Public Interest 14(1): 4-58 (las diez técnicas y su
  // utilidad: alta para práctica de evaluación y práctica distribuida; moderada para intercalada, interrogación elaborativa
  // y autoexplicación; baja para resumen, subrayado, palabra clave, imágenes y relectura); Dunlosky (2013), «Strengthening
  // the Student Toolbox», American Educator (AFT): tarjetas, criterio de «recordar cada concepto al menos una vez y volver
  // otro día», «dos bloques cortos por semana» como punto de partida, el estudio de volúmenes (intercalada, tres veces mejor
  // una semana después) y el de autoexplicación (cerca de 90 % contra menos de 30 %); IMSS, infografía de higiene del sueño
  // (adultos de 7 a 9 horas; escolares y adolescentes, 10 horas); NINDS (NIH), «Brain Basics: Understanding Sleep», y
  // CONASAMA, Línea de la Vida (800 911 2000, gratis, 24 horas, los 365 días). Los planes por días, el sistema de cajas, el
  // semáforo de temas y la lista del día del examen son consejo nuestro y se dicen así. Valeria y sus cifras son inventadas.
  {
    slug: S.estudiar, llamado: 'simuladores', actualizado: '2026-12-11', actualizadoTxt: 'diciembre de 2026',
    titulo: 'Cómo estudiar para un examen: técnicas que sí funcionan',
    descripcion: 'Arma hoy tu plan para estudiar para un examen: las dos técnicas con más evidencia, qué hacer si es mañana o en una semana y cómo hacer tarjetas.',
    h1: 'Cómo estudiar para un examen: lo que sí funciona y un plan según los días que te quedan',
    lead: 'Lo que más funciona para estudiar para un examen es <b>ponerte a prueba (sacar las respuestas de tu memoria, sin ver tus apuntes) y repartir el estudio en varios días</b>. Releer y subrayar, que es lo que casi todos hacemos, rinde poco. Abajo tienes cómo aplicarlo, un plan según los días que te quedan y qué hacer si el examen es mañana.',
    secciones: [
      { h2: '¿Cómo estudiar para un examen y que se te quede?', html: caja('Lo esencial', ul([
          'Cierra el cuaderno y <b>escribe o di en voz alta lo que recuerdas</b>. Luego compara y marca lo que fallaste.',
          'Estudia el mismo tema en <b>dos o más días distintos</b>, aunque sean bloques cortos. Una sola sesión larga se olvida rápido.',
          'Lo que fallaste es tu lista de estudio para mañana. Lo que ya sale solo, déjalo para el repaso final.',
          'Duerme: estudiar de madrugada te quita justo lo que necesitas para recordar.',
        ]))
        + p('En 2013, cinco investigadores de psicología revisaron cientos de estudios sobre diez técnicas de estudio. Solo dos salieron con <b>utilidad alta</b>: la práctica de evaluación (ponerte a prueba) y la práctica distribuida (repartir el estudio en el tiempo). Funcionaron en estudiantes de distintas edades y con materias muy diferentes.')
        + tarjetaPruebasGratis()
        + p('Así se ve una sesión con las dos técnicas juntas:')
        + ol([
          ['Lee el tema una vez, con atención', 'Una sola lectura. Si no entiendes algo, resuélvelo ahora: pregunta, busca un video o un ejemplo.'],
          ['Cierra todo y sácalo de memoria', 'Escribe en una hoja lo que recuerdas, resuelve un ejercicio sin ver el ejemplo o explícalo en voz alta como si le dieras clase a alguien.'],
          ['Compara con tus apuntes', 'Marca en rojo lo que faltó o estaba mal. Esa es tu lista.'],
          ['Vuelve otro día', 'Al día siguiente o dos días después, ponte a prueba otra vez empezando por lo rojo.'],
        ])
        + p('Se siente más difícil que releer, y por eso funciona. La revisión advierte que releer da una sensación de «ya me lo sé» que engaña: lo reconoces cuando lo ves, pero no lo puedes sacar solo en el examen.') },

      { h2: '¿Qué técnicas de estudio funcionan de verdad?', html: p('Esta es la calificación que dio la revisión de 2013 a las diez técnicas, con lo que significa para ti:')
        + tabla(['Técnica', 'Qué es', 'Utilidad', 'Cómo usarla'], [
          ['Práctica de evaluación', 'Ponerte a prueba: tarjetas, exámenes de práctica, preguntas sin ver la respuesta.', '<b>Alta</b>', 'La base de todo tu estudio.'],
          ['Práctica distribuida', 'Repartir el estudio de un tema en varios días.', '<b>Alta</b>', 'Junta las dos: ponte a prueba en días distintos.'],
          ['Práctica intercalada', 'Mezclar tipos de problemas o temas en la misma sesión.', 'Moderada', 'Muy útil en matemáticas y física.'],
          ['Preguntarte «¿por qué?»', 'Explicarte por qué un dato es cierto.', 'Moderada', 'Funciona mejor cuando ya sabes algo del tema.'],
          ['Autoexplicación', 'Explicar con tus palabras cada paso de lo que resuelves.', 'Moderada', 'Úsala al revisar ejercicios.'],
          ['Hacer resúmenes', 'Escribir lo principal de un texto.', 'Baja', 'Sirve si después te pones a prueba con él.'],
          ['Subrayar', 'Marcar el texto con color.', 'Baja', 'Como primer paso, nunca como todo el estudio.'],
          ['Releer', 'Leer otra vez el mismo material.', 'Baja', 'Cámbiala por cerrar el cuaderno y recordar.'],
          ['Palabra clave e imágenes mentales', 'Asociar un dato con una palabra o una imagen.', 'Baja', 'Para listas cortas de datos sueltos; dura poco.'],
        ], 'Utilidad según Dunlosky y colegas (2013). La columna «Cómo usarla» es consejo nuestro.')
        + p('Las dos mejores solo piden una hoja, una pluma y un calendario.') },

      { h2: '¿Cómo hacer tarjetas de estudio para memorizar?', html: p('Las tarjetas (flashcards) son la forma más fácil de ponerte a prueba. Sirven para definiciones, fechas, fórmulas, vocabulario de inglés y reglas.')
        + ol([
          ['Una pregunta por tarjeta', 'De un lado la pregunta, del otro la respuesta corta. «¿Qué hace la mitocondria?» funciona mejor que «Mitocondria».'],
          ['Contesta antes de voltearla', 'Escribe o di la respuesta completa. Si solo piensas «ah, sí, esa», no cuenta.'],
          ['Separa las que fallas', 'Las que aciertas salen del montón; las que fallas van al final y vuelven a salir.'],
          ['Sigue hasta acertar todas una vez', 'Ese es el criterio que propone la revisión: recordar cada concepto correctamente al menos una vez.'],
          ['Repite otro día', 'Acertar una vez no basta. Vuelve a pasar el montón completo en otra sesión, en un día distinto.'],
        ])
        + caja('Sistema de tres cajas (consejo nuestro)', ul([
          '<b>Caja 1:</b> las nuevas y las que fallaste. Las repasas todos los días.',
          '<b>Caja 2:</b> las que acertaste una vez. Cada dos días.',
          '<b>Caja 3:</b> las que acertaste dos veces seguidas. Una vez antes del examen.',
          'Si fallas una de la caja 2 o 3, regresa a la caja 1.',
        ]))
        + p('Papel o app, da igual. Haz tú las tarjetas: decidir qué preguntar ya es estudiar.') },

      { h2: '¿Cómo estudiar para un examen en una semana?', html: p('Una semana alcanza para repasar con las dos técnicas. Ajusta el plan a los días que te quedan:')
        + tabla(['Si te quedan…', 'Qué hacer'], [
          ['Dos semanas o más', 'Divide el temario en bloques y ve un bloque nuevo cada día. Desde el segundo día, empieza cada sesión con 10 minutos de preguntas de lo anterior. Haz un examen de práctica completo a la mitad y otro al final.'],
          ['Una semana', 'Haz primero la lista de temas y el semáforo (abajo). Cada tema rojo o amarillo debe salir al menos en dos días distintos. Deja el último día para ponerte a prueba con todo.'],
          ['Tres días', 'Día 1: temas rojos. Día 2: amarillos y una ronda de preguntas de los rojos. Día 3: preguntas de todo, sin leer nada nuevo.'],
          ['Un día', 'Ve a la siguiente sección.'],
        ], 'Consejo nuestro, basado en la práctica de evaluación y la práctica distribuida.')
        + caja('El semáforo de temas', p('Saca la lista de temas de la guía, del temario o de lo que dijo tu profesor. Junto a cada uno, pon un color después de intentar contestar una pregunta de ese tema sin ver nada:')
          + ul(['<b>Verde:</b> lo explicas o lo resuelves sin ayuda.', '<b>Amarillo:</b> te acuerdas a medias o te equivocas en un paso.', '<b>Rojo:</b> no sabes por dónde empezar.']))
        + ejemplo('Valeria tiene 17 años, examen final de Química el viernes y trabaja el sábado y el domingo. Así repartió su semana:', tabla(['Día', 'Qué hizo (dos bloques de 40 minutos)'], [
          ['Lunes', 'Semáforo con 8 temas: 3 rojos, 3 amarillos y 2 verdes. Estudió el primer rojo (balanceo de ecuaciones) y se puso a prueba con 5 ejercicios.'],
          ['Martes', '10 minutos de ejercicios de balanceo sin ver apuntes. Luego los otros 2 temas rojos.'],
          ['Miércoles', 'Preguntas de los 3 rojos, mezcladas. Después, los 3 amarillos con tarjetas.'],
          ['Jueves', 'Examen de práctica con preguntas de los 8 temas, sin apuntes y con reloj. Corrigió y repasó solo lo que falló.'],
          ['Viernes', 'En el camión, una vuelta rápida a la caja 1 de sus tarjetas. Nada nuevo.'],
        ]) + p('En total fueron cerca de 5 horas y media, y cada tema difícil salió en por lo menos dos días distintos. Con las mismas horas en una sola noche del jueves, lo habría visto una vez.'))
        + p('Para el resto del semestre, el autor de la revisión dice que <b>dos bloques cortos de estudio por semana</b> por materia pueden bastar como punto de partida. Así, en finales ya no partes de cero.') },

      { h2: '¿Cómo estudiar para un examen un día antes?', html: p('Si es mañana, ya no te da tiempo de verlo todo. La meta: asegurar los temas que más van a preguntar y llegar descansado.')
        + ol([
          ['Haz el semáforo en 20 minutos', 'Lista de temas y color a cada uno. Si tu profesor dijo qué entra o hay guía, empieza por ahí.'],
          ['Prioriza los amarillos', 'Son los que se arreglan más rápido. Después, los rojos que más peso tienen en el examen.'],
          ['Ponte a prueba, no releas', 'Por cada tema: lee lo mínimo, cierra y contesta preguntas o ejercicios. Repite con lo que fallaste.'],
          ['Haz una última ronda en la noche', 'Contesta una o dos preguntas de cada tema que viste hoy. Lo que falles, lo repasas en la mañana.'],
          ['Duérmete a una hora normal', 'La desvelada te cuesta más de lo que te da.'],
        ])
        + p('El IMSS recomienda <b>de 7 a 9 horas de sueño para personas adultas</b> y <b>10 horas para adolescentes</b>. Y el Instituto Nacional de Trastornos Neurológicos de Estados Unidos (NINDS) explica que sin sueño no se forman ni se mantienen las conexiones del cerebro que te permiten aprender y crear recuerdos nuevos.')
        + p('Para concentrarte, deja el celular en otro cuarto o en modo avión mientras dura cada bloque (consejo nuestro). Si te sirve, usa la técnica Pomodoro: 25 minutos de estudio y 5 de descanso. Es una forma de organizar el tiempo; lo que hagas en esos 25 minutos es lo que cuenta, así que úsalos para ponerte a prueba.') },

      { h2: '¿Cómo estudiar matemáticas para un examen?', html: p('En matemáticas, física y química, ponerte a prueba significa <b>resolver ejercicios sin ver la solución</b>. Ver al profesor resolverlos o leer el ejemplo se siente productivo, pero no es lo que vas a hacer en el examen.')
        + ul([
          '<b>Mezcla tipos de problema.</b> En un estudio con volúmenes de figuras, quienes practicaron con problemas mezclados sacaron resultados unas <b>tres veces mejores</b> una semana después que quienes resolvieron todos los del mismo tipo seguidos. Al mezclar, aprendes a reconocer qué método usar, y eso es lo que pide el examen.',
          '<b>Explica cada paso.</b> Al revisar un ejercicio, di por qué hiciste cada paso. En un estudio de razonamiento lógico, quienes se explicaron los pasos acertaron cerca del <b>90 %</b> en el examen final, contra <b>menos del 30 %</b> de quienes no lo hicieron.',
          '<b>Lleva una libreta de errores.</b> Copia cada ejercicio que fallaste, en qué te equivocaste y la regla correcta. Antes del examen, resuelve otra vez esos ejercicios.',
          '<b>Practica como será el examen.</b> Si no te dejan usar calculadora o formulario, practica sin ellos.',
        ]) },

      { h2: 'Errores comunes al estudiar para un examen', html: tabla(['Error', 'Qué hacer en su lugar'], [
          ['Pintar todo el libro de amarillo.', 'Convierte lo subrayado en preguntas para tus tarjetas.'],
          ['Estudiar solo lo que ya te sale.', 'Empieza por amarillos y rojos; lo verde va al final.'],
          ['Ver videos de ejercicios sin resolver ninguno.', 'Pausa el video y resuelve tú antes de ver la solución.'],
          ['Estudiar con el celular a la mano.', 'Bloques cortos sin celular y descansos con celular.'],
        ], 'Consejo nuestro.')
        + caja('Lista para el día del examen', ul([
          '¿Dormiste tus horas?',
          '¿Desayunaste algo, aunque sea ligero?',
          '¿Llevas lo que piden: credencial, lápiz, goma, calculadora si se permite?',
          '¿Sabes el salón y la hora, y saliste con tiempo de sobra?',
          'Al empezar: lee todo el examen y contesta primero lo que sabes. Regresa al final a lo difícil.',
        ])) },

      { h2: '¿Y si los nervios no te dejan estudiar?', html: p('Un poco de nervios antes de un examen es común. Tener un plan escrito ayuda, porque cambia el «no voy a acabar» por una lista de lo que toca hoy. Si te bloqueas, empieza por algo de 10 minutos: diez tarjetas o dos ejercicios.')
        + p('Si la ansiedad no te deja dormir ni comer, o sientes que ya no puedes, pide ayuda a alguien de confianza o al departamento de orientación de tu escuela. También puedes llamar a la <b>Línea de la Vida, 800 911 2000</b>: es gratuita, atiende <b>las 24 horas, los 365 días</b>, y la opera la Comisión Nacional de Salud Mental y Adicciones (CONASAMA) de la Secretaría de Salud.') },
    ],
    faq: [
      { p: '¿Cómo estudiar para un examen y sacar 10?', r: 'Nadie te puede asegurar un 10, pero lo que más ayuda es ponerte a prueba sin ver tus apuntes y repasar cada tema en varios días distintos. Empieza por los temas que fallas, haz un examen de práctica antes del real y duerme tus horas la noche anterior.' },
      { p: '¿Cuáles son las mejores técnicas de estudio?', r: 'Según una revisión de diez técnicas publicada en 2013, las dos con utilidad alta son ponerte a prueba (tarjetas, exámenes de práctica) y repartir el estudio en varios días. Releer, subrayar y hacer resúmenes salieron con utilidad baja.' },
      { p: '¿Cómo memorizar rápido para un examen?', r: 'Con tarjetas de pregunta y respuesta: contesta antes de voltear, separa las que fallas y sigue hasta acertarlas todas una vez. Luego repite el montón otro día. Repetir en voz alta sin ponerte a prueba se olvida más rápido.' },
      { p: '¿Sirve el método Pomodoro para estudiar?', r: 'Puede ayudarte a concentrarte: 25 minutos de estudio y 5 de descanso. Es una forma de organizar el tiempo; lo que más cuenta es qué haces en esos 25 minutos. Úsalos para ponerte a prueba, no para releer.' },
      { p: '¿Cuántas horas debo dormir antes de un examen?', r: 'El IMSS recomienda de 7 a 9 horas para personas adultas y 10 horas para adolescentes. Desvelarte para estudiar te quita el descanso que tu cerebro necesita para guardar lo que aprendiste.' },
    ],
    fuentes: [F.dunlosky, F.dunloskyAft, F.imssSueno, F.nindsSueno, F.lineaVida],
    relacionadas: [S.unam, S.carrera, S.correo],
  },
  // =============== 22. Cómo hablar en público sin nervios (Tú en Vorka) ===============
  // Revisada el 14 de diciembre de 2026: Brooks (2014), «Get excited: reappraising pre-performance anxiety as excitement»,
  // Journal of Experimental Psychology: General 143(3): 1144-58 (resumen en PubMed: la mayoría cree que calmarse es lo
  // mejor; en karaoke, discurso y matemáticas, quienes reinterpretan los nervios como emoción se sienten más emocionados y
  // rinden mejor; basta decir en voz alta «estoy emocionado»); NIMH, «El trastorno de ansiedad social» en español
  // (dar un discurso como situación de desempeño; enrojecer, sudar, temblar, «mente en blanco»; al menos seis meses e
  // interferir en la vida cotidiana; terapia cognitivo-conductual); UNAM Global (1 de octubre de 2026): consejos de
  // Alejandra Pamela Saldaña Badillo, FES Iztacala (es una habilidad que se adquiere con práctica; notas breves; ensayar
  // en voz alta y ante una audiencia de prueba; lenguaje no verbal; conocer a la audiencia) y el curso gratuito
  // «Exposición oral y presentaciones» en Aprendo+ (autogestivo, unas 20 horas, certificado digital); IMSS, boletín
  // 104/2025 (respiración diafragmática y relajación progresiva; practicar 5 a 10 minutos al día; más de 1,500 UMF), y
  // CONASAMA, Línea de la Vida. El guion, los tiempos, el plan de ensayo, la respiración paso a paso y las frases de
  // rescate son consejo nuestro y se dicen así. Diego y sus cifras son inventados.
  {
    slug: S.hablar, llamado: 'tuEnVorkaHablar', actualizado: '2026-12-14', actualizadoTxt: 'diciembre de 2026',
    titulo: 'Cómo hablar en público sin nervios: guion y plan de ensayo',
    descripcion: 'Prepara tu próxima exposición hoy: un guion para llenar, cómo ensayar en tres pasos, qué hacer si te quedas en blanco y cómo bajar los nervios.',
    h1: 'Cómo hablar en público sin nervios: un guion para llenar, cómo ensayar y qué hacer si te quedas en blanco',
    lead: 'Los nervios no se van del todo, y no hace falta: lo que te deja hablar tranquilo es <b>saber exactamente cómo empiezas, tener tres ideas claras y haberlo dicho en voz alta antes</b>. Aquí tienes un guion para llenar en 20 minutos, un plan de ensayo según el tiempo que te queda y las frases que te rescatan si te quedas en blanco. Sirve para una exposición en clase, una junta de trabajo o la presentación de un proyecto.',
    secciones: [
      { h2: '¿Cómo hablar en público sin nervios?', html: caja('Lo esencial', ul([
          '<b>Apréndete de memoria solo las primeras dos frases.</b> Lo demás, en tarjetas con palabras clave.',
          '<b>Tres ideas como máximo</b>, cada una con un ejemplo. Lo que no cabe, va a la sesión de preguntas.',
          '<b>Ensaya en voz alta, de pie y con cronómetro.</b> Repasarlo en tu cabeza no cuenta.',
          'Antes de pasar, en vez de decirte «cálmate», di <b>«estoy emocionado»</b>. Abajo te explicamos por qué.',
        ]))
        + p('Sudar, temblar, sentir el corazón rápido o que la mente se pone en blanco son reacciones que el Instituto Nacional de Salud Mental de Estados Unidos (NIMH) describe en situaciones como <b>dar un discurso</b>. Le pasa a muchísima gente y no significa que lo vayas a hacer mal.')
        + p('Una profesora de la FES Iztacala de la UNAM lo resume así: hablar en público es una <b>habilidad que se adquiere con práctica</b>. Por eso esta guía es casi toda de preparación: lo que hagas antes es lo que baja los nervios durante.') },

      { h2: '¿Cómo empezar una exposición?', html: p('Con un guion de tres partes. Llénalo antes de abrir PowerPoint o Canva: las diapositivas se hacen al final, para apoyar lo que vas a decir.')
        + caja('Guion para llenar (consejo nuestro, para 5 minutos)', ol([
          ['Apertura (30 segundos)', '«Buenos días, soy ___. Hoy les voy a hablar de ___.» Después, un gancho: una pregunta al público, un dato o una situación que todos conozcan. Cierra la apertura con el mapa: «Les voy a contar tres cosas: ___, ___ y ___.»'],
          ['Desarrollo (3 minutos y medio)', 'Tus tres ideas, más o menos 1 minuto cada una. Para cada idea: la frase principal, un ejemplo o dato, y por qué le importa a quien te escucha. Entre idea e idea, una frase puente: «Eso es lo primero. Lo segundo es…».'],
          ['Cierre (1 minuto)', 'Resume en una frase: «En resumen: ___, ___ y ___.» Luego lo que quieres que hagan o recuerden: «Si se llevan una sola cosa, que sea ___.» Termina con «Gracias. ¿Tienen alguna pregunta?».'],
        ]))
        + p('Si tu exposición dura 10 o 15 minutos, conserva la misma forma y estira el desarrollo: más ejemplos por idea, no más ideas.')
        + ejemplo('Diego tiene 20 años, trabaja medio tiempo en una cafetería y tiene 5 minutos en la junta del lunes para proponer cómo bajar las filas de la mañana. Así llenó su guion:', ul([
          '<b>Apertura:</b> «Buenos días, soy Diego, del turno de la mañana. ¿Alguien ha visto a un cliente irse de la fila sin comprar? Esta semana conté 9. Les voy a proponer tres cambios: una caja solo para pedidos para llevar, el menú en la fila y preparar la leche antes de abrir.»',
          '<b>Desarrollo:</b> un minuto por cambio, con lo que vio en su turno: de 7:30 a 8:30 la fila llega a 12 minutos, la mitad de los pedidos son para llevar y cada café con leche espera 2 minutos la leche.',
          '<b>Cierre:</b> «En resumen: caja para llevar, menú en la fila y leche lista. Si solo probamos uno, que sea la caja para llevar, una semana. Gracias. ¿Tienen alguna pregunta?»',
        ]) + p('Diego se aprendió de memoria la apertura y el cierre. El desarrollo lo llevó en una tarjeta con nueve palabras.'))
        + p('Para presentarte en una exposición escolar o de la universidad, basta con tu nombre y, si es en equipo, el de cada integrante y qué parte le toca. Evita empezar con «perdón, estoy muy nervioso» o «no me dio tiempo de preparar»: le avisas al público que se fije en eso.') },

      { h2: '¿Cómo ensayar una exposición?', html: p('La profesora de la FES Iztacala recomienda ensayar el contenido y la forma <b>en voz alta</b> y, si se puede, <b>ante una audiencia de prueba</b>; si hay diapositivas, ensayar con ellas. Nosotros lo hacemos en tres ensayos:')
        + ol([
          ['Ensayo 1: con el guion en la mano', 'Dilo completo en voz alta, aunque te trabes. Marca dónde te atoras: ahí tu guion tiene una frase muy larga o una idea que no entiendes bien.'],
          ['Ensayo 2: con cronómetro y grabándote', 'Usa la cámara del celular. Al verte, revisa solo tres cosas: si te pasaste de tiempo, si dices muletillas («este», «o sea», «básicamente») y qué haces con las manos.'],
          ['Ensayo 3: de pie, frente a alguien', 'Tu mamá, tu hermano, un amigo por videollamada. Pídele que te diga una sola cosa: qué fue lo que más le quedó. Si no es tu idea principal, refuerza esa parte.'],
        ])
        + tabla(['Si te quedan…', 'Qué hacer'], [
          ['Una semana', 'Guion el primer día. Un ensayo por día, alternando los tres tipos. Haz las diapositivas a la mitad de la semana, cuando ya sabes qué vas a decir.'],
          ['Un día', 'Guion en 20 minutos, ensayo 1 y ensayo 2 hoy. Ensayo 3 en la noche, con quien esté en tu casa. Repite la apertura antes de dormir.'],
          ['Una hora', 'Escribe apertura, tres ideas y cierre en una tarjeta. Dilo dos veces en voz baja en un pasillo o en el baño. Memoriza solo la primera frase.'],
        ], 'Consejo nuestro.')
        + p('Las tarjetas sirven más que leer. La misma profesora sugiere notas de apoyo con información <b>clara, precisa y breve</b>. Una tarjeta por idea, con tres o cuatro palabras clave en letra grande, se lee de un vistazo; un párrafo, no.') },

      { h2: '¿Cómo quitar los nervios antes de exponer?', html: p('Lo primero que casi todos hacemos es decirnos «tranquilo, cálmate». Un estudio de Alison Wood Brooks, de la Escuela de Negocios de Harvard, publicado en 2014, encontró que la mayoría de la gente cree que calmarse es lo mejor, y probó otra cosa: <b>reinterpretar los nervios como emoción</b>.')
        + p('En sus experimentos con karaoke, discursos y problemas de matemáticas, las personas que dijeron en voz alta frases como <b>«estoy emocionado»</b> se sintieron más emocionadas y <b>rindieron mejor</b> que las que intentaron calmarse. La idea: el cuerpo acelerado se parece mucho en los nervios y en la emoción, y es más fácil cambiar la etiqueta que frenar el cuerpo. Fueron experimentos con tareas cortas, así que tómalo como una herramienta más, no como una garantía.')
        + p('La otra herramienta es la respiración. Psicólogos del IMSS recomiendan la <b>respiración diafragmática</b> para bajar el estrés y la ansiedad, y practicar una técnica <b>de 5 a 10 minutos al día</b>; con constancia, dicen, cada vez es más fácil y funciona mejor. Así la puedes hacer (los pasos y los tiempos son consejo nuestro):')
        + ol([
          ['Pon una mano en el abdomen', 'Siéntate o párate derecho, con los hombros sueltos.'],
          ['Inhala por la nariz contando hasta 4', 'Siente cómo se infla el abdomen, no el pecho.'],
          ['Saca el aire por la boca contando hasta 6', 'Despacio, como si apagaras una vela sin que se apague del todo.'],
          ['Repite 5 o 6 veces', 'Es un minuto. Hazlo mientras pasa el equipo anterior.'],
        ])
        + caja('Lista de los 10 minutos antes (consejo nuestro)', ul([
          '¿Llegaste temprano y ya probaste la computadora, el cable o el enlace de la videollamada?',
          '¿Tienes agua cerca?',
          '¿Leíste tu apertura una última vez?',
          '¿Respiraste un minuto y te dijiste «estoy emocionado»?',
          'Al empezar: busca dos o tres caras amables en distintas partes del salón y háblales a ellas.',
        ])) },

      { h2: '¿Qué hacer si te quedas en blanco al exponer?', html: p('Le pasa a casi todos alguna vez. El público casi nunca lo nota si haces una pausa con calma; lo que se nota es el pánico. Ten listas estas salidas (consejo nuestro):')
        + tabla(['Si te pasa esto…', 'Haz o di esto'], [
          ['Se te borró lo que seguía.', 'Calla dos segundos, respira y mira tu tarjeta. Una pausa se ve como seguridad.'],
          ['No encuentras ni la tarjeta.', '«Para resumir lo que llevamos…» y repite tu última idea. Mientras la dices, casi siempre regresa la siguiente.'],
          ['Te perdiste por completo.', 'Salta a tu cierre: «Lo más importante que quiero que se lleven es…». Mejor un final claro que un desarrollo completo.'],
          ['Te hacen una pregunta y no sabes.', '«Buena pregunta. No tengo el dato exacto; lo reviso y se lo mando.» Y mándalo.'],
          ['Te equivocas en un dato.', '«Perdón, corrijo: son 12, no 20», y sigues. Sin pedir más disculpas.'],
        ])
        + p('También ayuda lo que dice la profesora de la FES Iztacala sobre el cuerpo: los brazos cruzados o las manos escondidas transmiten timidez. Deja las manos a la vista, sosteniendo tus tarjetas, y mira al público, no a la pantalla.') },

      { h2: '¿Cómo hacer una buena exposición en equipo?', html: ul([
          '<b>Una persona abre y la misma cierra.</b> Así la exposición se siente como una sola.',
          '<b>Pasen la palabra por nombre:</b> «Ahora Fer les va a contar cómo lo medimos.»',
          '<b>Ensayen juntos al menos una vez completo</b>, con cronómetro. Cada quien se apura en su parte y el total se pasa.',
          '<b>Cada quien conoce la parte de otro.</b> Si alguien falta o se queda en blanco, otro puede seguir.',
          '<b>Una sola presentación compartida</b>, con la misma letra y los mismos colores en todas las diapositivas.',
        ]) + p('Todo esto es consejo nuestro, de ver muchas exposiciones en equipo que se desarman en la transición de una persona a otra.') },

      { h2: 'Errores comunes al hablar en público', html: tabla(['Error', 'Qué hacer en su lugar'], [
          ['Leer las diapositivas en voz alta.', 'Pocas palabras en la diapositiva y la explicación la das tú. Si el público puede leerlo solo, no te necesita.'],
          ['Memorizar todo palabra por palabra.', 'Si se te olvida una palabra, se cae todo. Memoriza apertura y cierre; lo demás, ideas clave.'],
          ['Hablar muy rápido para acabar pronto.', 'Haz una pausa después de cada idea. En el ensayo 2, revisa si el tiempo te sobra.'],
          ['Meter todo lo que investigaste.', 'Tres ideas. Lo demás queda para las preguntas.'],
          ['No conocer a tu público.', 'Piensa antes quién te escucha y qué necesita saber. La FES Iztacala también lo recomienda: ajusta el mensaje a tu audiencia.'],
        ], 'Consejo nuestro, salvo lo atribuido a la FES Iztacala.')
        + p(`Si te toca hablar en una entrevista de trabajo, casi todo lo de aquí aplica. Tenemos una guía para eso: ${a(r(S.entrevista), 'entrevista de trabajo sin experiencia')}.`) },

      { h2: '¿Y si el miedo a hablar en público es más fuerte que unos nervios?', html: p('Hay una diferencia entre ponerte nervioso antes de exponer y que el miedo te haga faltar a clase, dejar una materia o rechazar un trabajo. El NIMH explica que cuando ese miedo a ser juzgado dura <b>al menos seis meses</b> e <b>interfiere en la vida cotidiana</b> (la escuela, el trabajo, las relaciones), puede tratarse de un <b>trastorno de ansiedad social</b>, que tiene tratamiento. La terapia cognitivo-conductual es la más estudiada.')
        + p('Esta guía no da diagnósticos. Si te reconoces ahí, habla con alguien de confianza o con el área de orientación de tu escuela. Si tienes IMSS, el Instituto invita a acudir a tu <b>Unidad de Medicina Familiar</b> por cualquier síntoma de salud mental. Y si sientes que ya no puedes, llama a la <b>Línea de la Vida, 800 911 2000</b>: es gratuita y atiende <b>las 24 horas, los 365 días</b>.')
        + p('Si quieres seguir practicando por tu cuenta, UNAM Global informó en octubre de 2026 del curso gratuito <b>«Exposición oral y presentaciones»</b> en la plataforma Aprendo+ de la UNAM: a tu ritmo, de unas <b>20 horas</b> y con certificado digital. Confirma en la plataforma que siga abierto antes de registrarte.') },
    ],
    faq: [
      { p: '¿Cómo perder el miedo a hablar en público?', r: 'Con práctica, en pasos pequeños: prepara un guion corto, ensáyalo en voz alta, grábate y luego dilo frente a una persona. Cada exposición que terminas te da evidencia de que sí puedes. Si el miedo dura meses y te hace evitar la escuela o el trabajo, busca ayuda profesional.' },
      { p: '¿Cómo exponer sin nervios?', r: 'No hace falta llegar sin nervios. Memoriza tus primeras dos frases, lleva tarjetas con palabras clave, respira despacio un minuto antes y di en voz alta «estoy emocionado» en lugar de «cálmate». Un estudio de 2014 encontró que reinterpretar los nervios como emoción mejoró el desempeño.' },
      { p: '¿Cómo presentarse en una exposición?', r: 'Saluda, di tu nombre y el tema en una frase: «Buenos días, soy Ana y hoy les voy a hablar de…». Si es en equipo, presenta a cada integrante y la parte que le toca. Evita empezar disculpándote por los nervios.' },
      { p: '¿Cómo empezar una exposición?', r: 'Con tu nombre y el tema, luego un gancho (una pregunta al público, un dato o una situación conocida) y el mapa de lo que vas a decir: «Les voy a contar tres cosas…». Esa apertura cabe en 30 segundos y conviene saberla de memoria.' },
      { p: '¿Qué hago si me quedo en blanco al exponer?', r: 'Haz una pausa de dos segundos, respira y mira tu tarjeta. Si no regresa, repite tu última idea con «para resumir lo que llevamos…». Si te perdiste por completo, salta a tu cierre.' },
    ],
    fuentes: [F.brooks, F.nimhSocial, F.unamHablar, F.imssRelajacion, F.lineaVida],
    relacionadas: [S.entrevista, S.correo, S.estudiar],
  },
  // =============== 23. Cómo pedir aumento de sueldo (Clara) ===============
  // Revisada el 13 de diciembre de 2026: Ley Federal del Trabajo (texto vigente, reforma DOF 14-05-2026: artículos 47, 51,
  // fracción IV; 52, 57, 85, 86, 90, 133, fracción VII, y 399 Bis); CONASAMI, boletín 09/2026 del 7 de diciembre de 2026
  // (salario mínimo 2027: 348.12 pesos diarios en la zona general, +10.5 %, y 462.91 en la Zona Libre de la Frontera Norte,
  // +5 %, desde el 1 de enero de 2027; al revisar no estaba publicado en el DOF y la guía lo dice); INEGI, boletín 788/26 del
  // 9 de diciembre de 2026 (inflación anual de noviembre de 2026: 3.88 %); Portal del Empleo; IMCO Compara Carreras;
  // PROFEDET. El método para calcular cuánto pedir, el guion, los correos, las respuestas a objeciones y los errores son
  // consejo nuestro y se dicen así. Mariana y sus cifras son inventadas y están marcadas.
  {
    slug: S.aumento, llamado: 'claraAumento', actualizado: '2026-12-13', actualizadoTxt: 'diciembre de 2026',
    titulo: 'Cómo pedir aumento de sueldo: cuánto pedir y qué decir',
    descripcion: 'Calcula cuánto pedir, prepara la plática con tu jefe y manda el correo para pedir tu aumento esta semana, con guion y respuestas a cada «no».',
    h1: 'Cómo pedir aumento de sueldo: cuánto pedir, qué decirle a tu jefe y un correo de ejemplo',
    lead: 'Para pedir un aumento de sueldo necesitas tres cosas: <b>pruebas de lo que aportas, una cifra que puedas explicar y una plática agendada con quien decide</b>. Si llegas con eso, tu jefe tiene algo concreto que defender ante quien aprueba el dinero. Aquí tienes cómo calcular la cifra, el guion de la plática, el correo para pedir la reunión y qué contestar si te dicen que no.',
    secciones: [
      { h2: '¿Cómo pedir un aumento de sueldo a mi jefe?', html: caja('Lo esencial', ul([
          'Pide una <b>reunión a solas</b> para hablar de tu sueldo. No lo sueltes en el pasillo ni en un chat de grupo.',
          'Lleva <b>tres logros con números</b>: qué hiciste, cuánto y qué cambió para la empresa.',
          'Di <b>una cifra concreta</b> que sacaste de vacantes parecidas a la tuya, no «lo que me puedan dar».',
          'Si te dicen que no, pide <b>qué te falta y para cuándo</b> lo pueden volver a revisar, y déjalo por escrito.',
        ]))
        + p('Este plan es consejo nuestro. Te toma una o dos semanas, porque necesitas juntar pruebas y escoger el momento:')
        + ol([
          ['Junta tus pruebas', 'Revisa tus últimos 6 a 12 meses: tareas nuevas que te pasaron, problemas que resolviste, clientes, ventas, errores que bajaste, gente que capacitaste. Anota cada una con su número.'],
          ['Investiga cuánto pagan por tu puesto', `Busca cinco vacantes con tus mismas tareas en tu ciudad. Abajo está cómo convertir eso en una cifra.`],
          ['Agenda la reunión', 'Por correo o mensaje, con el tema claro y unos días de anticipación. Más abajo tienes el texto para copiar.'],
          ['Ensaya en voz alta', 'Sobre todo la cifra. Si al decirla te ríes o pides perdón, ensaya otra vez.'],
          ['Ten la plática y cierra por escrito', 'Ese mismo día manda un correo con lo que acordaron: monto, fecha o lo que quedó pendiente.'],
        ]) },

      { h2: '¿Cuánto pedir de aumento de sueldo?', html: p('Una cifra con explicación se discute; un «quiero ganar más» se archiva. Este cálculo es consejo nuestro y usa dos datos públicos:')
        + ol([
          ['El piso: lo que subieron los precios', `Según el INEGI, la <b>inflación anual fue de 3.88 %</b> en noviembre de 2026. Si tu sueldo no sube al menos eso en un año, con el mismo dinero compras menos. Multiplica tu sueldo por 1.0388 y ese es tu piso.`],
          ['La meta: lo que paga el mercado', `Busca cinco vacantes de tu puesto, con tus tareas, en tu ciudad, en el ${ext('https://www.empleo.gob.mx/', 'Portal del Empleo')} y en bolsas de trabajo. Suma los sueldos y divide entre cinco. Si tienes carrera, en ${ext('https://comparacarreras.imco.org.mx/', 'Compara Carreras del IMCO')} ves el ingreso promedio de quienes la estudiaron.`],
          ['Tu cifra y tu mínimo', 'Pide la meta. Antes de entrar, decide cuál es la cifra más baja que aceptarías hoy, y no la digas.'],
          ['Revisa si es bruto o neto', 'Compara siempre igual con igual: las vacantes casi siempre publican el sueldo bruto, antes de impuestos y descuentos. Usa tu sueldo bruto del recibo de nómina.'],
        ])
        + ejemplo('Mariana tiene 22 años y es auxiliar administrativa en una distribuidora. Gana $12,500 brutos al mes y lleva 14 meses. Desde agosto también hace la facturación, que antes llevaba otra persona. ¿Cuánto pide?', ul([
            'Piso por inflación: $12,500 × 1.0388 = <b>$12,985</b>.',
            'Encuentra cinco vacantes de «auxiliar administrativo con facturación» en su ciudad: $13,500, $14,000, $14,000, $14,500 y $15,000. Suma: <b>$71,000</b>.',
            'Promedio: $71,000 ÷ 5 = <b>$14,200</b>. Esa es su meta: $1,700 más, un <b>13.6 %</b>.',
            'Su mínimo, que se guarda: <b>$13,500</b>, un 8 % más.',
          ])
          + p('Su frase: «Por las tareas que llevo hoy y lo que pagan puestos parecidos en la ciudad, te propongo un sueldo de $14,200 al mes».'))
        + p('Si ganas el <b>salario mínimo</b>, el aumento te toca por ley. La CONASAMI acordó que desde el <b>1 de enero de 2027</b> el mínimo general pasa de $315.04 a <b>$348.12 diarios</b> (10.5 % más) y en la Zona Libre de la Frontera Norte de $440.87 a <b>$462.91</b> (5 % más). Ningún sueldo por una jornada puede quedar debajo de esa cifra (Ley Federal del Trabajo, artículos 85 y 90). Al revisar esta guía el acuerdo aún no aparecía en el Diario Oficial; confírmalo ahí.') },

      { h2: '¿Cuándo es el mejor momento para pedir aumento de sueldo?', html: p('El cuándo pesa casi tanto como el cuánto. Esta tabla es consejo nuestro:')
        + tabla(['Buen momento', 'Mal momento'], [
          ['Unas semanas <b>antes</b> de que armen el presupuesto del año o de tu evaluación.', 'Cuando el presupuesto ya está cerrado.'],
          ['Justo después de un logro que tu jefe vio.', 'La semana de un error tuyo o de un cierre complicado.'],
          ['Cuando te pasaron tareas de otro puesto y ya llevas meses haciéndolas bien.', 'Al mes de entrar o después de faltar seguido.'],
          ['Cuando cumples un año y nadie ha revisado tu sueldo.', 'Cuando la empresa está despidiendo gente o recortando gastos.'],
        ], 'Consejo nuestro.')
        + p('Pregunta a recursos humanos o a tu jefe en qué mes revisan sueldos. Si trabajas con <b>contrato colectivo</b>, el sindicato y la empresa revisan los salarios cada año (Ley Federal del Trabajo, artículo 399 Bis): pregunta a tu delegado cuándo toca.') },

      { h2: '¿Qué decir para pedir un aumento de sueldo?', html: p('La plática dura de 10 a 20 minutos. Este guion es consejo nuestro; cambia lo que está entre corchetes y dilo con tus palabras:')
        + caja('Guion para la reunión', ol([
          ['Abre directo', '«Gracias por el espacio. Quiero hablar de mi sueldo y de lo que estoy haciendo en el puesto.»'],
          ['Pon tus pruebas', '«En estos [meses] [logro 1 con número], [logro 2 con número] y desde [mes] también llevo [tarea nueva].»'],
          ['Di tu cifra', '«Por eso y por lo que pagan puestos parecidos en [ciudad], te propongo un sueldo de [cifra] al mes.»'],
          ['Calla', 'Después de la cifra, espera la respuesta. Llenar el silencio con «bueno, o lo que se pueda» te baja la cifra tú solo.'],
          ['Cierra con un paso siguiente', '«¿Qué necesitas de mí para llevarlo a quien lo aprueba? ¿Para cuándo podríamos tener respuesta?»'],
        ]))
        + p('Habla de lo que aportas. «Necesito más porque subió mi renta» es real, pero no le da a tu jefe un argumento que pueda defender arriba. Y no compares con lo que gana un compañero: suele cerrar la plática.')
        + tabla(['Si te dicen…', 'Puedes contestar'], [
          ['«No hay presupuesto.»', '«Entiendo. ¿En qué mes se abre el presupuesto y qué tendría que lograr para estar en él?»'],
          ['«A todos les damos el mismo porcentaje.»', '«Va. Mis tareas cambiaron desde [mes]; ¿se puede revisar el puesto, además del porcentaje general?»'],
          ['«Todavía no llevas tanto tiempo.»', '«¿Qué tiempo y qué resultados necesitas ver? Lo anoto y lo revisamos en esa fecha.»'],
          ['«Déjame verlo.»', '«Claro. ¿Te parece si lo platicamos de nuevo el [fecha]?»'],
          ['«Te puedo dar menos de lo que pides.»', 'Si llega a tu mínimo, puedes aceptar y pedir fecha para revisar el resto. Si no llega, pide tiempo para pensarlo.'],
        ], 'Consejo nuestro.') },

      { h2: 'Ejemplo de correo para pedir aumento de sueldo', html: p('Por correo pides la reunión. El sueldo platícalo en persona o por videollamada: así ves la reacción y puedes contestar dudas. Si tu jefe solo atiende por escrito, usa el segundo modelo completo.')
        + correo('Para pedir la reunión', 'Reunión para revisar mi sueldo – [tu nombre]', [
          'Hola, [nombre de tu jefa o jefe]:',
          'Me gustaría agendar 20 minutos contigo para platicar de mi sueldo y de cómo han cambiado mis tareas desde [mes]. ¿Te queda bien el [día] a las [hora], o me dices qué día te funciona?',
          'Gracias.',
          'Saludos,<br>[Nombre completo]<br>[Puesto]',
        ])
        + correo('Para pedirlo por escrito o confirmar lo que hablaron', 'Solicitud de revisión de sueldo – [tu nombre]', [
          'Hola, [nombre]:',
          'Te escribo para pedirte que revisemos mi sueldo. En los últimos [meses]: [logro 1 con número]; [logro 2 con número], y desde [mes] llevo además [tarea nueva].',
          'Revisé vacantes con estas mismas tareas en [ciudad] y pagan alrededor de [cifra] al mes. Por eso te propongo un sueldo de [cifra] brutos mensuales a partir de [fecha].',
          '[Si ya hablaron: «Como quedamos hoy, lo revisas con [quién] y me das respuesta el [fecha]».]',
          'Gracias por tomarlo en cuenta.',
          'Saludos,<br>[Nombre completo]<br>[Puesto]',
        ])
        + p('Más plantillas en ' + a(r(S.correo), 'la guía del correo formal') + '.') },

      { h2: '¿La ley obliga a darme un aumento de sueldo?', html: p('Fuera del salario mínimo y de la revisión anual de los contratos colectivos, <b>la ley no fija un aumento obligatorio cada año</b>: lo demás se negocia. Lo que sí dice la Ley Federal del Trabajo:')
        + tabla(['Lo que dice la ley', 'Qué significa para ti'], [
          ['El salario debe ser remunerador y nunca menor al mínimo; para fijarlo se toman en cuenta la cantidad y la calidad del trabajo (artículo 85).', 'Si ganas el mínimo, el aumento de enero te toca sin pedirlo.'],
          ['A trabajo igual, en puesto, jornada y condiciones de eficiencia iguales, salario igual; el Estado debe promover acciones para cerrar la brecha salarial de género (artículo 86).', 'Si haces lo mismo que otra persona en tu mismo puesto, jornada y condiciones, te corresponde el mismo salario.'],
          ['El patrón no puede reducir tu salario: si lo hace, puedes terminar la relación sin responsabilidad para ti en los 30 días siguientes y pedir indemnización (artículos 51, fracción IV, y 52).', 'Pedir aumento no puede costarte una baja de sueldo.'],
          ['Las causas por las que el patrón puede rescindir la relación sin responsabilidad para él están en el artículo 47, y pedir un aumento no está entre ellas. Además, le está prohibido cualquier acto que restrinja los derechos que te dan las leyes (artículo 133, fracción VII).', 'Pedir un aumento de forma respetuosa no es motivo legal para correrte.'],
          ['Puedes pedir al Tribunal laboral que modifique tus condiciones cuando el salario no sea remunerador (artículo 57).', 'Es un último recurso; primero pide orientación gratuita.'],
        ], 'Ley Federal del Trabajo, texto vigente con reforma del DOF del 14 de mayo de 2026.')
        + p('Si te bajan el sueldo, no te pagan completo o te tratan peor por pedir un aumento, la <b>PROFEDET</b> da orientación y representación gratuitas: 800 911 7877 y 800 717 2942. Guarda tus recibos de nómina y los correos.') },

      { h2: '¿Qué hacer si no me dan el aumento de sueldo?', html: p('Un «no» hoy puede ser un «sí» en seis meses si sales de la reunión con algo concreto. Estos pasos son consejo nuestro:')
        + ol([
          ['Pide criterios y fecha', '«¿Qué tendría que lograr para que me lo aprueben, y cuándo lo revisamos?» Anótalo y mándalo por correo.'],
          ['Negocia otras cosas', 'Si no hay dinero, a veces sí hay: un curso pagado, horario flexible, un día de home office, cambio de nombre del puesto o más vacaciones de las que marca la ley.'],
          ['Cumple y vuelve en la fecha', 'Lleva tus nuevas pruebas a la reunión acordada. Si la fecha pasa y nadie la recuerda, tú pídela.'],
          ['Mide el mercado', 'Si en dos revisiones no cambia nada y las vacantes pagan claramente más, busca trabajo sin renunciar todavía. Prepárate con ' + a(r(S.entrevista), 'la guía de la entrevista') + '.'],
        ])
        + p('Menciona una oferta de otro lado solo si de verdad te irías: amenazar sin intención suele romper la confianza.') },

      { h2: 'Errores al pedir aumento de sueldo', html: tabla(['Error', 'Qué hacer en su lugar'], [
          ['Pedirlo de pasada o por WhatsApp.', 'Agenda una reunión a solas con tema claro.'],
          ['Decir «lo que me puedan dar».', 'Di una cifra con su explicación.'],
          ['Aceptar «luego lo vemos» sin fecha.', 'Pide fecha y confírmala por correo.'],
          ['Comparar tu neto con el bruto de una vacante.', 'Compara bruto con bruto.'],
          ['Que el aumento se vaya en gastos nuevos.', 'Decide desde antes a qué va: ahorro, una deuda o tu presupuesto.'],
        ], 'Consejo nuestro.')
        + caja('Antes de entrar a la reunión', ul([
          '¿Tengo tres logros con número?',
          '¿Sé mi cifra, de dónde sale y si es bruta?',
          '¿Decidí mi mínimo y me lo voy a guardar?',
          '¿Ensayé la cifra en voz alta?',
          '¿Tengo lista la pregunta del paso siguiente?',
        ]))
        + p('Cuando llegue el aumento, ajusta ' + a('/learn/finanzas/como-hacer-un-presupuesto-personal/', 'tu presupuesto personal') + ' ese mismo mes, antes de que el dinero extra se reparta solo.') },
    ],
    faq: [
      { p: '¿Cómo pedir un aumento de sueldo a mi jefe?', r: 'Pide una reunión a solas, lleva tres logros con números, di una cifra concreta basada en lo que pagan vacantes parecidas en tu ciudad y cierra preguntando qué sigue y para cuándo habrá respuesta. Después confirma lo acordado por correo.' },
      { p: '¿Cuánto pedir de aumento de sueldo?', r: 'Como piso, lo que subieron los precios: la inflación anual fue de 3.88 % en noviembre de 2026, según el INEGI. Como meta, el promedio de cinco vacantes con tus mismas tareas en tu ciudad. Decide también tu mínimo y no lo digas.' },
      { p: '¿Cómo pedir aumento de sueldo por correo?', r: 'Usa el correo para pedir la reunión, con un asunto claro como «Reunión para revisar mi sueldo». Si tienes que pedirlo por escrito, incluye tus logros con números, lo que pagan puestos parecidos, la cifra bruta mensual que propones y desde qué fecha.' },
      { p: '¿Cada cuánto pedir aumento de sueldo?', r: 'Como consejo, una vez al año o cuando cambian mucho tus tareas. Pregunta en qué mes revisan sueldos en tu empresa y pide unas semanas antes de que armen el presupuesto.' },
      { p: '¿Es obligatorio el aumento de sueldo cada año?', r: 'Solo si ganas el salario mínimo, que sube el 1 de enero, o si tienes contrato colectivo, cuyos salarios se revisan cada año (Ley Federal del Trabajo, artículo 399 Bis). Fuera de eso, el aumento se negocia.' },
      { p: '¿Me pueden correr por pedir aumento de sueldo?', r: 'Pedir un aumento no está entre las causas por las que el patrón puede rescindir la relación sin responsabilidad para él (Ley Federal del Trabajo, artículo 47), y tampoco te pueden bajar el sueldo (artículo 51, fracción IV). Si te pasa algo así, acude a la PROFEDET, que orienta gratis.' },
    ],
    fuentes: [F.lftAumento, F.conasami2027, F.inegiInpc, F.empleo, F.imco, F.profedet],
    relacionadas: [S.entrevista, S.correo, S.vacaciones],
  },
  // =============== 24. Cómo manejar el estrés académico (siguiente guía: cómo estudiar para un examen) ===============
  // Revisada el 16 de diciembre de 2026: OMS, preguntas y respuestas «Estrés» (30 de marzo de 2026: definición; dificultad
  // para relajarse y concentrarse, ansiedad o irritabilidad, dolor de cabeza, malestar gástrico, problemas para dormir y
  // cambios en el apetito; rutina diaria, higiene del sueño, hablar con personas de confianza, ejercicio, limitar noticias;
  // acudir a un profesional cuando es difícil controlarlo); OPS, «En tiempos de estrés, haz lo que importa. Una guía
  // ilustrada. Versión adaptada para América Latina» (2022): unos minutos cada día; poner los pies en la tierra (darte
  // cuenta de lo que piensas y sientes, respirar más despacio vaciando los pulmones, presionar el suelo con los pies, cinco
  // cosas que ves y tres o cuatro que oyes; practicar uno o dos minutos); darse cuenta y ponerle nombre («Me doy cuenta de
  // que aquí hay…»); OMS, nota descriptiva de actividad física (4 de noviembre de 2026: en adultos reduce síntomas de
  // depresión y ansiedad; en adolescentes mejora la capacidad cognitiva y la salud mental); IMSS, infografía de higiene
  // del sueño (7 a 9 horas adultos, 10 adolescentes); IMSS, boletín 146/2026 (19 de marzo de 2026: cambios drásticos de
  // humor, tristeza persistente, ansiedad, dificultad para dormir, pérdida de interés, ideas de autolesión, abandono de
  // responsabilidades; la familia como puerto seguro, preguntar sin sarcasmo ni rechazo; UMF; orientación telefónica
  // 800 2222 668 opción 4, de lunes a domingo de 8:00 a 20:00), y CONASAMA, Línea de la Vida. El inventario de
  // pendientes, las cuatro decisiones, el correo y los planes son consejo nuestro y se dicen así. Mariana es inventada.
  {
    slug: S.estres, llamado: 'simuladoresPlan', actualizado: '2026-12-16', actualizadoTxt: 'diciembre de 2026',
    titulo: 'Cómo manejar el estrés académico: plan para esta semana',
    descripcion: 'Baja el estrés académico esta semana: ordena tus pendientes en 20 minutos, una técnica de 2 minutos de la OMS, qué decirle al profe y cuándo pedir ayuda.',
    h1: 'Cómo manejar el estrés académico: ordena tus pendientes, calma la tensión en 2 minutos y sabe cuándo pedir ayuda',
    lead: 'Si sientes que no llegas con exámenes, tareas y quizá trabajo, lo que más baja el estrés es <b>ver todos tus pendientes en una sola hoja y decidir qué haces, qué recortas y qué pides</b>. Aquí tienes cómo hacerlo en 20 minutos, una técnica de la OMS para cuando la tensión te gana, un correo para pedir más tiempo y las señales de que ya toca pedir ayuda.',
    secciones: [
      { h2: '¿Cómo manejar el estrés académico?', html: caja('Lo esencial', ul([
          '<b>Saca todo de tu cabeza a una hoja</b>: cada examen, tarea y turno, con su fecha. Lo que está escrito pesa menos que lo que andas cargando en la mente.',
          'A cada pendiente dale una de cuatro decisiones: <b>hacerlo completo, hacer una versión mínima, pedir más tiempo o soltarlo</b>.',
          'Cuando la tensión te gane, usa <b>dos minutos para poner los pies en la tierra</b> (abajo están los pasos de la OMS) y regresa a una sola tarea.',
          '<b>No recortes el sueño</b>: es lo primero que se sacrifica y lo que más te cobra en el examen.',
        ]))
        + p('La Organización Mundial de la Salud (OMS) define el estrés como <b>un estado de preocupación o tensión mental generado por una situación difícil</b>. Es una respuesta natural y todos lo sentimos; lo que cambia el resultado es qué haces con él.')
        + p('Según la OMS, con estrés cuesta <b>relajarse y concentrarse</b>, puedes sentirte ansioso o irritable, y pueden aparecer <b>dolor de cabeza, malestar estomacal, problemas para dormir y cambios en el apetito</b>.') },

      { h2: '¿Qué hacer cuando tienes muchas tareas y exámenes?', html: p('Hacer un inventario. Toma 20 minutos, una hoja y tu calendario (consejo nuestro):')
        + ol([
          ['Escribe todos tus pendientes', 'De las próximas dos semanas: exámenes, entregas, exposiciones, turnos de trabajo y compromisos de casa.'],
          ['Ponle a cada uno su fecha y su peso', 'Cuánto vale en tu calificación final, si lo sabes. Un examen que vale 40 % no se trata igual que una tarea de 5 %.'],
          ['Calcula cuánto tiempo tienes de verdad', 'Cuenta las horas libres que te quedan cada día, sin contar sueño, comidas ni traslados. Casi siempre son menos de las que creías.'],
          ['Decide qué haces con cada uno', 'Usa la tabla de abajo. Si todo cabe, perfecto. Si no, recorta por los pendientes de menor peso, no por tus horas de sueño.'],
          ['Pasa a tu calendario solo lo que decidiste hacer', 'Con día y hora. Lo que pediste o soltaste, táchalo de la hoja para que deje de rondarte.'],
        ])
        + tabla(['Decisión', 'Cuándo usarla', 'Ejemplo'], [
          ['Hacerlo completo', 'Vale mucho en tu calificación o es requisito para pasar.', 'El examen final, el proyecto integrador.'],
          ['Versión mínima', 'Cuenta, pero poco, y entregar algo vale más que no entregar.', 'Una tarea de 5 %: la haces bien hecha pero corta, sin extras.'],
          ['Pedir más tiempo', 'Vale mucho, la fecha choca con otra cosa importante y tienes un avance que mostrar.', 'Un ensayo que vence el mismo día que dos exámenes.'],
          ['Soltarlo', 'No cuenta para la calificación o puede esperar a vacaciones.', 'El curso extra en línea, reorganizar tus apuntes.'],
        ], 'Consejo nuestro.')
        + ejemplo('Mariana tiene 19 años, va en tercer semestre de Contaduría y trabaja 20 horas a la semana en una tienda. A ocho días del cierre del semestre, este fue su inventario:', tabla(['Pendiente', 'Fecha', 'Peso', 'Decisión'], [
          ['Examen final de Estadística', 'Viernes', '40 %', 'Completo: una hora diaria, poniéndose a prueba con ejercicios.'],
          ['Examen final de Contabilidad', 'Lunes', '50 %', 'Completo: lo estudia el fin de semana, después de su turno.'],
          ['Ensayo de Derecho (5 cuartillas)', 'Viernes', '20 %', 'Pedir más tiempo: le escribe a la profesora con su esquema listo.'],
          ['Proyecto en equipo', 'Miércoles', '30 %', 'Versión mínima de su parte, bien hecha, y avisa al equipo hoy.'],
          ['Turno extra que le ofrecieron', 'Sábado', 'Pago extra', 'Soltarlo: lo dice en la tienda esta semana, para que puedan cubrirlo.'],
        ]) + p('En su cabeza eran «mil cosas». En la hoja eran cinco.'))
        + p(`Para estudiar mejor en las horas que sí tienes, usa las técnicas de nuestra guía de ${a(r(S.estudiar), 'cómo estudiar para un examen')}: ponerte a prueba y repartir el estudio en varios días rinde más que releer toda la noche.`) },

      { h2: '¿Cómo calmar los nervios antes de un examen?', html: p('La OPS, la oficina de la OMS para las Américas, publicó una guía con técnicas para el estrés que se aprenden rápido y se practican <b>unos minutos cada día</b>. La más útil antes de un examen, o a media madrugada cuando no puedes dejar de pensar, es <b>poner los pies en la tierra</b>:')
        + ol([
          ['Date cuenta de lo que estás pensando y sintiendo', 'Por ejemplo: «voy a reprobar», un nudo en el estómago, las manos frías.'],
          ['Respira más despacio', 'Vacía por completo los pulmones y deja que se llenen otra vez lo más lentamente que puedas.'],
          ['Conéctate con tu cuerpo', 'Presiona despacio el suelo con los pies, estira los brazos o presiona una mano contra la otra.'],
          ['Vuelve al lugar donde estás', 'Busca cinco cosas que puedas ver y tres o cuatro que puedas oír. Fíjate en dónde estás y qué estás haciendo.'],
        ])
        + p('La guía aclara que la técnica no hace desaparecer lo que sientes: <b>te mantiene a salvo hasta que pase la tormenta</b>. Recomienda practicarla aunque sea <b>uno o dos minutos</b> en cualquier momento del día, para que te salga sola cuando la necesites.')
        + p('Si un pensamiento se repite sin parar, la misma guía propone <b>darte cuenta y ponerle nombre</b>: dite en silencio «me doy cuenta de que aquí hay un pensamiento: que voy a reprobar», y regresa a tu ejercicio.')
        + p(`Si los nervios te dan al exponer, mira la guía de ${a(r(S.hablar), 'cómo hablar en público sin nervios')}.`) },

      { h2: '¿Cómo pedirle a un profesor más tiempo para una entrega?', html: p('Pídelo antes de la fecha, con un avance y una fecha nueva concreta. Este correo lo puedes copiar (consejo nuestro):')
        + correo('Correo para pedir una prórroga', 'Solicitud de prórroga para el ensayo de Derecho Civil — Mariana López, grupo 3B', [
          'Buenas tardes, profesora Ramírez:',
          'Le escribo para pedirle una prórroga de dos días para entregar el ensayo sobre contratos, que vence este viernes.',
          'Esta semana presento dos exámenes finales y trabajo 20 horas; quiero entregarle un trabajo completo y no uno hecho con prisa. Ya tengo el esquema y la introducción, que le adjunto.',
          'Si me lo permite, se lo entrego el domingo antes de las 20:00 por la plataforma. Si no es posible, lo entiendo y lo entrego en la fecha original.',
          'Muchas gracias por su tiempo.',
          'Saludos,<br>Mariana López Hernández · Matrícula 2025-0000 · Grupo 3B',
        ])
        + p('Cambia los datos por los tuyos y di el motivo real en una frase. Si te dicen que no, vuelve a tu inventario con esa respuesta.')
        + p(`Para el tono y la estructura, tenemos una guía de ${a(r(S.correo), 'cómo escribir un correo formal')}. Si es un problema de salud o familiar, pregunta en tu escuela qué documento te piden para justificarlo.`) },

      { h2: '¿Cómo dormir bien en semana de exámenes?', html: p('El IMSS recomienda <b>de 7 a 9 horas de sueño para personas adultas</b> y <b>10 horas para adolescentes</b>. En semana de exámenes es justo lo primero que recortamos, y es un mal negocio: el Instituto Nacional de Trastornos Neurológicos de Estados Unidos (NINDS) explica que sin sueño no se forman ni se mantienen las conexiones del cerebro que te permiten aprender.')
        + p('Estas son las recomendaciones de higiene del sueño de la OMS para manejar el estrés:')
        + ul([
          '<b>Acuéstate y levántate a la misma hora todos los días</b>, incluidos los fines de semana.',
          'Duerme en un lugar <b>tranquilo, oscuro</b> y con temperatura agradable.',
          '<b>Limita las pantallas</b> (tele, computadora, celular) antes de dormir.',
          'Evita comidas abundantes, alcohol y <b>cafeína antes de acostarte</b>.',
          'Haz ejercicio durante el día: ayuda a dormir mejor.',
        ])
        + caja('Plan de noche para semana de finales (consejo nuestro)', ul([
          '<b>Pon una hora de cierre</b>, por ejemplo, 23:00. A esa hora dejas de estudiar aunque falte algo; lo que falte va a la lista de mañana.',
          '<b>Último café a mediodía.</b> En la tarde, agua.',
          '<b>Celular cargando lejos de la cama.</b> Si te despiertas pensando en el examen, anota el pendiente en un papel y vuelve a la técnica de los pies en la tierra.',
        ])) },

      { h2: 'Errores comunes cuando estás estresado por la escuela', html: tabla(['Error', 'Qué hacer en su lugar'], [
          ['Desvelarte varios días seguidos para «adelantar».', 'Protege tus horas de sueño y recorta por los pendientes de menor peso.'],
          ['Dejar de comer o comer a deshoras.', 'La OMS recomienda comer a intervalos regulares y tomar suficiente agua. Ten a la mano algo sencillo: fruta, un sándwich.'],
          ['Quitar el ejercicio «porque no hay tiempo».', 'Una caminata de 20 minutos cuenta. La OMS dice que la actividad física mejora la salud mental en adolescentes y reduce síntomas de ansiedad en adultos.'],
          ['Aislarte y no decirle a nadie.', 'La OMS recomienda hablar de lo que te preocupa con familia o amistades de confianza.'],
        ], 'Consejo nuestro, salvo lo atribuido a la OMS.') },

      { h2: '¿Cuándo el estrés académico necesita ayuda profesional?', html: p('Un poco de estrés en finales es normal y se va cuando terminan. La OMS recomienda acudir con un profesional de la salud <b>cuando resulta difícil controlar el estrés</b> y empieza a afectar tu vida. Esta guía no da diagnósticos; esta tabla te ayuda a distinguir:')
        + tabla(['Estrés que se va', 'Señales para pedir ayuda'], [
          ['Te sientes tenso antes de un examen y se te pasa después.', 'Llevas semanas sintiéndote mal aunque ya pasaron los exámenes.'],
          ['Duermes peor algunas noches de la semana de finales.', 'No puedes dormir casi ninguna noche, o duermes todo el día.'],
          ['Te preocupa una materia en particular.', '<b>Tristeza persistente</b>, cambios drásticos de humor o perdiste el interés por lo que antes disfrutabas.'],
          ['Te cuesta concentrarte cuando estás cansado.', 'Dejaste de ir a clases, de comer o de cumplir con tus responsabilidades.'],
          ['Te desahogas y te sientes mejor.', 'Piensas en hacerte daño o sientes que la vida no tiene sentido.'],
        ], 'Las señales de la columna derecha las menciona el IMSS (boletín 146/2026) como posibles problemas de salud mental en adolescentes.')
        + p('Si te reconoces en la columna derecha, díselo hoy a alguien de confianza y busca apoyo:')
        + ul([
          '<b>El área de orientación o el servicio psicológico de tu escuela</b>, si lo tiene.',
          'Si tienes IMSS, tu <b>Unidad de Medicina Familiar</b>. El IMSS también da orientación telefónica de salud mental en el <b>800 2222 668, opción 4</b>, de lunes a domingo de <b>8:00 a 20:00</b>.',
          'La <b>Línea de la Vida, 800 911 2000</b>: gratuita, <b>las 24 horas, los 365 días</b>.',
        ])
        + p('Si piensas en hacerte daño, no esperes: llama ahora a la Línea de la Vida o pide a alguien que te acompañe a urgencias.') },

      { h2: 'Si eres mamá, papá o tutor: cómo ayudar sin presionar', html: p('El IMSS pide que la familia sea <b>un puerto seguro</b> y que se pregunte <b>sin sarcasmo ni rechazo</b>. En semana de exámenes, eso se ve así (consejo nuestro):')
        + ul([
          'Pregunta «¿qué tienes esta semana y en qué te ayudo?» en vez de «¿ya estudiaste?».',
          'Ofrece algo concreto: cubrirle una tarea de la casa o llevarle de comer.',
          'Fíjate en las señales de la tabla de arriba. Si aparecen, acompáñale a pedir ayuda; no le toca resolverlo solo.',
        ]) },
    ],
    faq: [
      { p: '¿Cómo manejar el estrés académico?', r: 'Escribe todos tus pendientes con su fecha y su peso en la calificación, y decide para cada uno si lo haces completo, haces una versión mínima, pides más tiempo o lo sueltas. Protege tus horas de sueño y, cuando la tensión te gane, usa dos minutos para poner los pies en la tierra.' },
      { p: '¿Qué es el estrés académico?', r: 'Es el estrés que viene de la escuela: exámenes, entregas, calificaciones y la carga de tareas. La OMS define el estrés como un estado de preocupación o tensión mental generado por una situación difícil.' },
      { p: '¿Cuáles son los síntomas del estrés académico?', r: 'La OMS menciona dificultad para relajarte y concentrarte, sentirte ansioso o irritable, dolor de cabeza, malestar estomacal, problemas para dormir y cambios en el apetito. Si duran semanas o te impiden cumplir con tus actividades, busca ayuda.' },
      { p: '¿Cómo calmar los nervios antes de un examen?', r: 'Date cuenta de lo que piensas y sientes, respira más despacio vaciando bien los pulmones, presiona el suelo con los pies y busca cinco cosas que puedas ver y tres o cuatro que puedas oír. Es la técnica de poner los pies en la tierra de la guía de la OMS y la OPS.' },
      { p: '¿Dónde pedir ayuda por estrés o ansiedad en México?', r: 'En el área de orientación de tu escuela, en tu Unidad de Medicina Familiar del IMSS, en la orientación telefónica del IMSS (800 2222 668, opción 4) o en la Línea de la Vida, 800 911 2000, gratuita y las 24 horas.' },
    ],
    fuentes: [F.omsEstres, F.opsEstres, F.omsActividad, F.imssSueno, F.nindsSueno, F.imssAdolescentes, F.lineaVida],
    relacionadas: [S.estudiar, S.hablar, S.correo],
  },
  // =============== 25. Cómo organizar mi tiempo (siguiente guía: cómo estudiar para un examen) ===============
  // Revisada el 19 de diciembre de 2026: INEGI, ENUT 2024, reporte de resultados 29/25 (28 de agosto de 2025: la
  // población de 12 a 29 años dedicó más de 28 horas semanales a ir a clases, 8.9 horas las mujeres y 7.7 los hombres a
  // tareas y 4.2 y 4.0 horas a trasladarse a la escuela; la población de 12 años y más, 15.4 horas a medios de
  // comunicación, 7.4 a redes sociales y 52.5 horas a dormir, unas 7 horas y media por día); LFT vigente, artículos 22 Bis
  // (prohibido el trabajo de menores de 15; de 15 a 17 sin educación básica terminada, solo con aprobación de la autoridad
  // laboral), 177 (menores de 16: máximo 6 horas diarias en periodos de máximo 3 horas, con reposos de al menos una hora) y
  // 178 (menores de 18: prohibidas horas extra, domingos y días de descanso obligatorio); IMSS, higiene del sueño (7 a 9
  // horas adultos, 10 adolescentes); NCI, página de Gollwitzer y Sheeran (planes «si… entonces» que dicen cuándo, dónde y
  // cómo; efecto de mediano a grande, d = .65, en 94 estudios), y Universidad de Texas en Austin (26 de junio de 2017:
  // casi 800 personas; quienes dejaron el celular en otro cuarto rindieron significativamente mejor que quienes lo tenían
  // en el escritorio; no importó si estaba apagado ni boca abajo). Lo demás es consejo nuestro y la guía lo dice.
  {
    slug: S.tiempo, llamado: 'simuladoresPlan', actualizado: '2026-12-19', actualizadoTxt: 'diciembre de 2026',
    titulo: 'Cómo organizar mi tiempo: horario semanal que sí se cumple',
    descripcion: 'Arma en 30 minutos un horario semanal para estudiar, trabajar y descansar: cuenta tus horas libres, prioriza tareas y deja de posponer.',
    h1: 'Cómo organizar mi tiempo para estudiar, trabajar y descansar: un horario semanal que sí se cumple',
    lead: 'Para organizar tu tiempo, <b>primero cuenta cuántas horas te quedan de verdad en la semana y luego dales nombre en un horario</b>: qué estudias, cuándo y dónde. Te toma 30 minutos el domingo y 10 para revisarlo la semana siguiente. Abajo tienes la cuenta con un ejemplo, un horario para copiar y qué hacer cuando todo parece urgente.',
    secciones: [
      { h2: '¿Cómo organizar mi tiempo?', html: caja('Lo esencial', ul([
          'Haz la cuenta: la semana tiene <b>168 horas</b>. Réstale sueño, clases, trabajo, traslados y comidas, y mira cuántas te quedan.',
          'Pon primero lo fijo y el sueño. Luego aparta <b>bloques de estudio de 50 minutos</b> con día, hora y materia.',
          'Deja <b>un bloque vacío a la semana</b> para lo que se atrase. Un horario sin espacio libre se rompe el martes.',
          'El domingo, <b>10 minutos</b>: qué se cumplió, qué no y qué cambias.',
        ]))
        + p('Para darte una idea, el INEGI midió en 2024 que las personas de 12 a 29 años que estudian dedican <b>más de 28 horas a la semana a ir a clases</b>, cerca de <b>8 horas a tareas</b> y unas <b>4 horas a trasladarse</b> a la escuela.')
        + p('En la misma encuesta, la población de 12 años y más pasó <b>15.4 horas a la semana</b> en televisión, radio o celular; de esas, <b>7.4 horas en redes sociales</b>. Son más de dos horas al día que casi nunca aparecen en un horario.') },

      { h2: '¿Cuántas horas libres tengo a la semana?', html: p('Haz esta cuenta con tu semana real, no con la ideal (consejo nuestro):')
        + ol([
          ['Empieza con 168 horas', 'Son las horas de una semana: 24 × 7.'],
          ['Resta el sueño', 'El IMSS recomienda <b>de 7 a 9 horas para personas adultas</b> y <b>10 horas para adolescentes</b>. Con 8 horas son 56 a la semana.'],
          ['Resta lo fijo', 'Clases, trabajo y traslados, con los horarios que ya tienes.'],
          ['Resta comer y arreglarte', 'Si no sabes cuánto, calcula 2 horas al día.'],
          ['Lo que queda es tu tiempo para repartir', 'Ahí van el estudio, la casa, la familia, el ejercicio y el descanso.'],
        ])
        + ejemplo('Dani tiene 19 años, va en cuarto semestre de Administración con clases de lunes a viernes de 7:00 a 13:00, y trabaja en una cafetería lunes, miércoles y viernes de 16:00 a 22:00 y los sábados de 9:00 a 15:00. Esta es su cuenta:', tabla(['Actividad', 'Horas a la semana'], [
          ['Dormir (8 horas diarias)', '56'],
          ['Clases', '30'],
          ['Trabajo', '24'],
          ['Traslados a la escuela y al trabajo', '12'],
          ['Comer, bañarse y arreglarse', '14'],
          ['<b>Total ocupado</b>', '<b>136</b>'],
          ['<b>Le quedan</b>', '<b>32</b>'],
        ]) + p('Dani sentía que no tenía tiempo para nada. Tiene 32 horas: si aparta 10 para estudiar y 5 para la casa, le quedan 17 para descansar, ver a sus amigos y hacer ejercicio. Le faltaba decidir cuándo.'))
        + p('Si tu cuenta sale negativa o casi en cero, ningún horario te va a alcanzar. Recorta compromisos (menos materias, menos turnos o menos actividades extra) antes que horas de sueño.') },

      { h2: '¿Cómo hacer un horario para estudiar y trabajar?', html: p('Siéntate el domingo con tu calendario (en papel, en Google Calendar o en el que uses) y sigue estos pasos (consejo nuestro):')
        + ol([
          ['Pon primero lo que no se mueve', 'Clases, turnos de trabajo, traslados y tus horas de dormir. Lo que queda en blanco es lo que tienes.'],
          ['Aparta bloques de estudio de 50 minutos', 'Con 10 de descanso entre uno y otro. Para empezar, máximo dos bloques seguidos: es más fácil cumplir dos que planear cuatro y abandonar.'],
          ['Ponle nombre a cada bloque', '«Estudiar» no sirve. «Martes 14:30, biblioteca, ejercicios del tema 3 de Estadística» sí: ya sabes qué abrir al sentarte.'],
          ['Deja un bloque vacío', 'Una hora a la semana sin nada asignado. Ahí cae la tarea que se alargó o el turno que te cambiaron.'],
          ['Reserva 10 minutos el domingo', 'Revisa qué bloques cumpliste. Si uno falló dos semanas seguidas, cámbialo de hora: está mal puesto.'],
        ])
        + p('Así quedó el horario de Dani, que puedes copiar y ajustar:')
        + ejemplo('Horario semanal de Dani (las clases son de 7:00 a 13:00 de lunes a viernes):', tabla(['Día', 'Fijo', 'Bloques de estudio', 'Lo demás'], [
          ['Lunes', 'Clases. Trabajo de 16:00 a 22:00.', '14:00 a 15:00: repaso de Contabilidad.', 'Come antes de salir al trabajo.'],
          ['Martes', 'Clases.', '14:30 a 16:30: dos bloques de ejercicios de Estadística.', 'Desde las 17:00, libre: ejercicio o familia.'],
          ['Miércoles', 'Clases. Trabajo de 16:00 a 22:00.', '14:00 a 15:00: lectura de Derecho.', 'Duerme a su hora: al día siguiente entra a las 7:00.'],
          ['Jueves', 'Clases.', '14:30 a 16:30: tareas de la semana.', '17:00 a 18:00: bloque vacío para lo atrasado.'],
          ['Viernes', 'Clases. Trabajo de 16:00 a 22:00.', '14:00 a 15:00: terminar y subir entregas.', 'Nada de estudio en la noche.'],
          ['Sábado', 'Trabajo de 9:00 a 15:00.', 'Ninguno.', 'Tarde libre.'],
          ['Domingo', 'Nada.', '10:00 a 12:00: dos bloques de la materia más pesada.', '18:00: revisión de 10 minutos y horario de la semana.'],
        ]) + p('Son 9 horas de estudio, una de colchón y tardes libres el martes, el sábado y el domingo.'))
        + p('No estudia las noches que trabaja: llega cansado y a las 22:30 casi nada se queda. Pon tus bloques donde tienes energía, aunque sean cortos.') },

      { h2: '¿Cómo priorizar tareas cuando todo es urgente?', html: p('Antes de repartir tus bloques, clasifica tus pendientes según dos preguntas: ¿cuenta mucho? y ¿la fecha está cerca? Es una versión de la matriz de Eisenhower para la escuela y el trabajo (consejo nuestro):')
        + tabla(['Tipo de pendiente', 'Qué hacer', 'Ejemplo'], [
          ['Cuenta mucho y la fecha está cerca', 'Va primero en tus bloques de esta semana.', 'El examen parcial del viernes.'],
          ['Cuenta mucho y la fecha está lejos', 'Aparta un bloque fijo desde hoy. Aquí está lo que más te cambia la vida, y es lo primero que se pospone.', 'El proyecto final, practicar inglés, preparar la solicitud de una beca.'],
          ['Cuenta poco y la fecha está cerca', 'Hazlo rápido y en versión corta, en un hueco entre bloques.', 'Una tarea que vale 2 %, contestar el correo del grupo.'],
          ['Cuenta poco y no tiene fecha', 'Déjalo para tu tiempo libre, o suéltalo.', 'Pasar tus apuntes en limpio, el curso extra que nadie te pidió.'],
        ], 'Consejo nuestro.')
        + p('Cada mañana, elige <b>tres pendientes</b> para ese día, empezando por los de las dos primeras filas. Si terminas los tres, lo demás es extra.')
        + p(`Si es semana de finales y ya no te alcanza, usa el inventario de 20 minutos de nuestra guía de ${a(r(S.estres), 'cómo manejar el estrés académico')}: ahí decides qué haces completo, qué haces en versión mínima y qué pides con más tiempo.`) },

      { h2: '¿Cómo dejar de procrastinar y empezar a estudiar?', html: p('Dos cosas tienen buena evidencia y se aplican hoy mismo.')
        + p('<b>1. Planes «si… entonces».</b> Los psicólogos Peter Gollwitzer y Paschal Sheeran los llaman intenciones de implementación: un plan que dice <b>cuándo, dónde y cómo</b> vas a actuar. En su revisión de <b>94 estudios</b>, hacer este tipo de plan ayudó a cumplir metas con un efecto <b>de mediano a grande</b>, comparado con solo proponérselo. Puedes copiar estos y cambiarlos por los tuyos:')
        + caja('Planes para copiar', ul([
          '«Si es martes y salgo de clase a la 13:00, entonces como y a las 14:30 abro los ejercicios de Estadística en la biblioteca.»',
          '«Si me siento a estudiar y me dan ganas de dejarlo para después, entonces hago solo 10 minutos y luego decido si sigo.»',
          '«Si llego del trabajo después de las 22:30, entonces no estudio: preparo la mochila y me duermo.»',
        ]))
        + p('<b>2. El celular en otro cuarto.</b> En un estudio de la Universidad de Texas en Austin con casi <b>800 personas</b>, quienes dejaron el celular en otra habitación rindieron <b>significativamente mejor</b> en pruebas de atención y memoria que quienes lo tenían en el escritorio. <b>No importó si estaba apagado o boca abajo</b>: con tenerlo cerca, bastaba.')
        + p('Consejo nuestro: durante tus bloques, deja el celular en otro cuarto o en la mochila cerrada, lejos de ti. Si lo necesitas para estudiar, quita las notificaciones y cierra WhatsApp hasta el descanso.') },

      { h2: 'Si tienes menos de 18 años y trabajas', html: p('La Ley Federal del Trabajo protege tu tiempo para estudiar y descansar. Esto es lo que dice:')
        + ul([
          'Está <b>prohibido el trabajo de menores de 15 años</b>. De 15 a 17, si no has terminado la educación básica obligatoria, solo se permite cuando la autoridad laboral aprueba que el trabajo es compatible con tus estudios (artículo 22 Bis).',
          'Si tienes <b>menos de 16 años</b>, tu jornada <b>no puede pasar de 6 horas diarias</b>, en periodos de máximo 3 horas con al menos una hora de descanso entre ellos (artículo 177).',
          'Si tienes <b>menos de 18 años</b>, <b>no te pueden poner horas extra</b> ni hacerte trabajar en domingo o en días de descanso obligatorio (artículo 178).',
        ])
        + p(`Si te piden lo contrario, la PROFEDET asesora gratis. Para la jornada de las personas adultas, mira nuestra guía de la ${a(r(S.jornada), 'jornada laboral de 40 horas')}.`) },

      { h2: 'Errores comunes al organizar tu tiempo', html: tabla(['Error', 'Qué hacer en su lugar'], [
          ['Llenar cada hora del horario.', 'Deja un bloque vacío a la semana y tardes libres. El descanso también va en el horario.'],
          ['Quitar horas de sueño para que todo quepa.', 'Recorta compromisos de menor peso. Dormir poco te quita justo lo que necesitas para aprender.'],
          ['Bloques sin nombre: «estudiar en la tarde».', 'Día, hora, lugar y qué vas a hacer exactamente.'],
          ['Estudiar con el celular a un lado.', 'En otro cuarto durante el bloque; lo revisas en el descanso.'],
          ['Tirar el horario el primer día que falla.', 'Mueve el bloque perdido a tu hora vacía y sigue. Un día malo no rompe la semana.'],
          ['Hacer un horario nuevo cada lunes desde cero.', 'Usa el de la semana pasada y cambia solo lo que no funcionó.'],
        ], 'Consejo nuestro.') },
    ],
    faq: [
      { p: '¿Cómo organizar mi tiempo para estudiar y trabajar?', r: 'Pon primero en tu calendario las clases, los turnos, los traslados y tus horas de sueño. En los huecos que quedan, aparta bloques de estudio de 50 minutos con día, hora y materia, y deja un bloque vacío a la semana para lo que se atrase. Evita estudiar las noches en que llegas cansado del trabajo.' },
      { p: '¿Cómo organizar mi tiempo para estudiar y hacer tareas?', r: 'Separa las tareas con fecha cercana de lo que vale mucho pero vence después, como un proyecto final. Las primeras van en tus bloques de esta semana; a lo segundo dale un bloque fijo desde hoy para que no se acumule al final.' },
      { p: '¿Cómo administrar mi tiempo diario?', r: 'Cada mañana elige tres pendientes para ese día, empezando por los que cuentan mucho. Haz cada uno en un bloque con hora fija y el celular lejos. Si terminas los tres, lo demás es extra.' },
      { p: '¿Cuántas horas al día debo estudiar?', r: 'No hay una cifra oficial: depende de tu carrera y de tus materias. Como referencia, el INEGI midió en 2024 que las personas de 12 a 29 años dedican cerca de 8 horas a la semana a tareas, además de las clases. Empieza por lo que te cabe en la semana y ajusta cada domingo según tus resultados.' },
      { p: '¿Qué app sirve para organizar mi tiempo?', r: 'Cualquier calendario que ya uses, como Google Calendar, o una libreta. Lo que hace que funcione es apartar bloques con nombre y revisarlos cada semana, no la app.' },
    ],
    fuentes: [F.inegiEnut, F.imssSueno, F.nciPlanes, F.utCelular, F.lftMenores, F.profedet],
    relacionadas: [S.estudiar, S.estres, S.jornada],
  },
  // =============== 26. Cómo dormir mejor (siguiente guía: cómo organizar mi tiempo) ===============
  // Revisada el 20 de diciembre de 2026: CDC, About Sleep (13 a 17 años: 8 a 10 horas; 18 a 60: 7 o más; apagar
  // dispositivos al menos 30 minutos antes de dormir; evitar cafeína en la tarde o la noche); IMSS, infografía de higiene
  // del sueño (7 a 9 horas adultos, 10 adolescentes) y boletín 131/2025 (horario regular, limitar pantallas, evitar café,
  // alcohol y nicotina; el tratamiento con medicamento se adapta a cada persona tras un diagnóstico; 79 mil 322 consultas
  // por problemas de sueño en 2024); NHLBI, hábitos de sueño saludables (misma hora todos los días; entre semana y fin de
  // semana, no más de una hora de diferencia; la hora antes de dormir, tranquila; la luz brillante le avisa al cerebro
  // que es hora de estar despierto; la cafeína puede durar hasta 8 horas; siestas de no más de 20 minutos; salir al
  // exterior todos los días; consejos para trabajo por turnos) e insomnio (crónico: 3 o más noches a la semana por más de
  // 3 meses; terapia cognitivo-conductual); MedlinePlus, cambiar sus hábitos de sueño (si no te duermes en 30 minutos,
  // levántate y ve a otro cuarto; ejercicio intenso y comidas pesadas, no en las 2 horas antes) y apnea del sueño (pausas
  // en la respiración y ronquido o resoplido, somnolencia de día); FDA (400 mg al día para la mayoría de los adultos;
  // café de 12 onzas, 113 a 247 mg; bebida energética de 16 onzas, 54 a 328 mg; refresco con cafeína de 12 onzas, 23 a
  // 83 mg; los expertos desaconsejan bebidas energéticas para adolescentes); Drake y colegas, 2013 (400 mg de cafeína 6
  // horas antes de dormir alteran el sueño; recomiendan al menos 6 horas sin cafeína fuerte), y Scullin y colegas, 2018
  // (57 personas de 18 a 30 años; escribir 5 minutos una lista de pendientes las hizo dormirse más rápido que escribir lo
  // ya hecho; entre más específica, más rápido). Lo demás es consejo nuestro y la guía lo dice. No da diagnósticos.
  {
    slug: S.dormir, llamado: 'dormirTiempo', actualizado: '2026-12-20', actualizadoTxt: 'diciembre de 2026',
    titulo: 'Cómo dormir mejor: acomoda tu horario y duérmete más rápido',
    descripcion: 'Calcula a qué hora dormirte, acomoda tu horario de sueño por días y sabe qué hacer cuando no puedes dormir, con cafeína y celular bajo control.',
    h1: 'Cómo dormir mejor: acomoda tu horario de sueño y qué hacer si no puedes dormir',
    lead: 'Para dormir mejor, <b>fija primero tu hora de despertar, todos los días, y de ahí calcula a qué hora acostarte</b>. Si tu horario está desacomodado, muévelo poco a poco, no de golpe. Abajo tienes la cuenta, un plan por días para regresar a clases o al trabajo, qué hacer esta noche si no te duermes y cuándo ir al médico.',
    secciones: [
      { h2: '¿Cómo dormir mejor?', html: caja('Lo esencial', ul([
          'Despierta <b>a la misma hora todos los días</b>. Entre semana y fin de semana, que no haya <b>más de una hora de diferencia</b>.',
          'Tu hora de dormir sale de una resta: hora de despertar menos las horas que necesitas (<b>8 a 10 si tienes de 13 a 17 años; 7 o más desde los 18</b>).',
          'El último café o bebida energética, <b>al menos 6 horas antes de dormir</b>. El celular, apagado o lejos <b>30 minutos antes</b>.',
          'Si en <b>30 minutos</b> no te duermes, levántate, ve a otro cuarto y haz algo tranquilo hasta que te dé sueño.',
        ]))
        + p('Dormir bien no es un lujo para cuando haya tiempo. El Instituto Nacional de Trastornos Neurológicos de Estados Unidos (NINDS) explica que sin sueño no se forman ni se mantienen las conexiones del cerebro que te permiten aprender y guardar lo que estudiaste.')
        + p('Y no es un problema raro: el IMSS dio <b>79 mil 322 consultas</b> por problemas de sueño en 2024.') },

      { h2: '¿Cuántas horas debo dormir según mi edad?', html: tabla(['Edad', 'Horas por noche', 'Fuente'], [
          ['13 a 17 años', '<b>8 a 10 horas</b>', 'CDC. El IMSS recomienda 10 horas para adolescentes.'],
          ['18 a 60 años', '<b>7 horas o más</b>', 'CDC. El IMSS recomienda de 7 a 9 horas para personas adultas.'],
        ])
        + p('Si tienes 20 años, la meta es <b>7 horas o más</b>. Si duermes 5 o 6 entre semana y tratas de reponerlas durmiendo hasta el mediodía el sábado, desacomodas tu reloj: el NHLBI de Estados Unidos recomienda no pasar de <b>una hora de diferencia</b> entre semana y fin de semana.') },

      { h2: '¿A qué hora me tengo que dormir?', html: p('Haz esta cuenta una vez y apúntala en tu celular (consejo nuestro):')
        + ol([
          ['Escribe tu hora de despertar', 'La que necesitas entre semana para llegar a tiempo, sin correr.'],
          ['Réstale las horas que necesitas', 'Con la tabla de arriba. Si no sabes cuántas, empieza con 8.'],
          ['Réstale 20 minutos más', 'Casi nadie se duerme en cuanto apaga la luz. Esa es tu hora de estar en la cama.'],
          ['Réstale 30 minutos más', 'Esa es tu hora de cierre: apagas pantallas y empiezas la rutina de abajo.'],
        ])
        + tabla(['Si despiertas a las…', 'Pantallas fuera a las…', 'En la cama a las…', 'Para dormir…'], [
          ['5:00', '20:10', '20:40', '8 horas'],
          ['6:00', '21:10', '21:40', '8 horas'],
          ['7:00', '22:10', '22:40', '8 horas'],
          ['6:00', '22:10', '22:40', '7 horas (desde los 18 años)'],
        ], 'Cuenta propia de Vorka Learn con la resta de arriba.')
        + p('Si la hora que te sale es imposible con tu escuela y tu trabajo, el problema es el horario, no tu fuerza de voluntad. Revisa qué compromisos puedes mover con nuestra guía de ' + a(r(S.tiempo), 'cómo organizar mi tiempo') + '.') },

      { h2: '¿Cómo acomodar mi horario de sueño si me duermo muy tarde?', html: p('En vacaciones es normal que el horario se recorra: te duermes a las 3:00 y despiertas a las 11:00. Si quieres regresar de golpe la noche antes de clases, vas a estar despierto a las 2:00 viendo el techo. Muévelo por partes (consejo nuestro):')
        + ol([
          ['Cuenta los días que te faltan', 'Calcula cuántas horas tienes que mover tu despertar y divide entre media hora. Ese es el número de días que necesitas.'],
          ['Mueve el despertador, no la hora de dormir', 'Cada día pon la alarma <b>30 minutos más temprano</b> y levántate aunque hayas dormido poco. El sueño de la noche siguiente llega solo, más temprano.'],
          ['Sal a la luz en la mañana', 'En cuanto te levantes, abre la cortina o sal unos minutos. El NHLBI recomienda pasar tiempo al aire libre todos los días y explica que la luz brillante le avisa a tu cerebro que es hora de estar despierto.'],
          ['De noche, luz baja', 'La última hora antes de dormir, luces tenues y pantallas fuera. Es la misma señal, al revés.'],
          ['Nada de siestas largas', 'Si no aguantas, que sea antes de media tarde y de <b>no más de 20 minutos</b>, como recomienda el NHLBI para adultos.'],
        ])
        + ejemplo('Fer tiene 18 años. En vacaciones se duerme a las 3:00 y despierta a las 11:00. Regresa a la prepa a las 7:00 y necesita despertar a las 6:00, durmiendo 8 horas: tiene que mover su despertar 5 horas. A media hora por día, son 10 días. Este es su plan:', tabla(['Día', 'Alarma', 'Se acuesta cerca de las…'], [
          ['Día 1', '10:30', '2:30'],
          ['Día 2', '10:00', '2:00'],
          ['Día 4', '9:00', '1:00'],
          ['Día 6', '8:00', '0:00'],
          ['Día 8', '7:00', '23:00'],
          ['Día 10', '6:00', '22:00'],
        ]) + p('Fer empieza 10 días antes de regresar a clases. Si le quedaran menos días, puede mover una hora diaria, pero las primeras mañanas cuestan más. Lo que no negocia: levantarse con la alarma, aunque la noche anterior no se haya dormido a la hora del plan.'))
        + p('Cuando llegues a tu horario, cuídalo el fin de semana. Una noche de fiesta hasta las 4:00 no arruina tu horario si al día siguiente te levantas a más tardar una hora después de lo normal y, si te hace falta, tomas una siesta corta.') },

      { h2: 'No puedo dormir, ¿qué hago?', html: p('Si ya estás en la cama y no te duermes, esto es lo que dicen las fuentes de salud:')
        + ol([
          ['No te quedes peleando con la almohada', 'MedlinePlus recomienda que si no te duermes en <b>30 minutos</b>, te levantes y te vayas a otro cuarto. Lee algo en papel o escucha algo tranquilo con luz baja, y regresa cuando te dé sueño.'],
          ['Si tu cerebro no deja de pensar, escríbelo', 'En un estudio con <b>57 personas de 18 a 30 años</b>, quienes escribieron durante <b>5 minutos una lista de pendientes</b> para los días siguientes se durmieron más rápido que quienes escribieron lo que ya habían hecho. Entre más específica la lista, más rápido.'],
          ['No veas el reloj ni el celular', 'Consejo nuestro: calcular «si me duermo ya, todavía duermo 5 horas» te pone más alerta. Voltea el reloj y deja el celular fuera de alcance.'],
          ['Mañana, levántate a tu hora', 'Aunque hayas dormido poco. Si duermes hasta tarde para reponer, la noche siguiente se repite el problema.'],
        ])
        + caja('Lista para escribir antes de dormir (5 minutos, consejo nuestro)', ul([
          'Mañana tengo que: (tres cosas, con hora si la tienen).',
          'Lo que me preocupa y el primer paso que puedo dar: «Examen de Química: repasar el tema 4 a las 16:00».',
          'Lo que no depende de mí esta noche: (escríbelo y suéltalo hasta mañana).',
        ]))
        + p('Si la preocupación es por la escuela y ya no te deja dormir varios días, en nuestra guía de ' + a(r(S.estres), 'cómo manejar el estrés académico') + ' tienes un inventario de 20 minutos para decidir qué hacer con cada pendiente.') },

      { h2: '¿A qué hora debo tomar mi último café?', html: p('La cafeína es la causa más fácil de arreglar. El NHLBI explica que su efecto <b>puede durar hasta 8 horas</b>. En un estudio publicado en el Journal of Clinical Sleep Medicine, una dosis de 400 mg tomada <b>6 horas antes de dormir</b> todavía alteró el sueño; los autores recomiendan dejar la cafeína fuerte al menos 6 horas antes de acostarte.')
        + tabla(['Bebida', 'Cafeína aproximada', 'Fuente'], [
          ['Café regular de 12 onzas (unos 355 ml)', '<b>113 a 247 mg</b>', 'FDA'],
          ['Bebida energética de 16 onzas (unos 473 ml)', '<b>54 a 328 mg</b>', 'FDA'],
          ['Refresco con cafeína de 12 onzas (una lata)', '<b>23 a 83 mg</b>', 'FDA'],
        ], 'La FDA cita 400 mg al día como un nivel seguro para la mayoría de los adultos, y advierte que la sensibilidad cambia mucho entre personas. Los expertos médicos desaconsejan las bebidas energéticas para adolescentes.')
        + p('La cuenta rápida (consejo nuestro): si te duermes a las 23:00, tu último café o energética va <b>antes de las 17:00</b>, y mejor antes de las 15:00. Si estudias de noche, cambia a agua o té sin cafeína desde la tarde.') },

      { h2: '¿Es malo usar el celular antes de dormir?', html: p('Los CDC recomiendan <b>apagar los dispositivos electrónicos al menos 30 minutos antes de dormir</b>, y el IMSS, limitar el uso de pantallas. El NHLBI explica por qué: la luz brillante de una pantalla le puede indicar a tu cerebro que es hora de estar despierto. A eso súmale las notificaciones y el «nada más un video».')
        + caja('Rutina de 30 minutos antes de dormir (consejo nuestro)', ol([
          ['Minuto 0', 'Alarma de cierre en el celular. Lo pones a cargar <b>fuera de tu alcance</b>, de preferencia en otro cuarto, y usas un despertador si lo necesitas.'],
          ['Minutos 1 a 10', 'Prepara lo de mañana: mochila, ropa, comida. Una cosa menos en qué pensar.'],
          ['Minutos 10 a 15', 'Tu lista de pendientes en papel.'],
          ['Minutos 15 a 30', 'Baño, dientes, luz baja. Lee algo en papel si quieres.'],
        ]))
        + p('Tu cuarto también cuenta: los CDC lo recomiendan <b>tranquilo y fresco</b>, y el NHLBI, además, <b>oscuro</b>. Si compartes cuarto, un antifaz y tapones baratos ayudan más que cualquier app.') },

      { h2: 'Si trabajas de noche o por turnos', html: p('Si tu horario cambia cada semana, las reglas de arriba no siempre caben. Estas son las recomendaciones del NHLBI para quienes trabajan por turnos:')
        + ul([
          'Toma <b>siestas</b> y aparta más tiempo total para dormir.',
          'Mantén las <b>luces brillantes en el trabajo</b>.',
          'Limita los cambios de turno para que tu cuerpo se pueda ajustar.',
          'Toma cafeína <b>solo en la primera parte de tu turno</b>.',
          'Si duermes de día, quita el ruido y la luz del cuarto, por ejemplo con <b>cortinas que bloqueen la luz</b>.',
        ])
        + p('Consejo nuestro: si puedes elegir, pide turnos fijos aunque sean de noche antes que turnos que cambian cada semana, y avisa en casa tus horas de dormir para que no te despierten.') },

      { h2: '¿Cuándo ir al médico por no poder dormir?', html: p('Una mala noche le pasa a todo el mundo. Busca atención médica si te pasa algo de esto:')
        + tabla(['Señal', 'Por qué importa', 'Fuente'], [
          ['No puedes dormir <b>3 o más noches a la semana</b>, desde hace <b>más de 3 meses</b>.', 'Así define el NHLBI el insomnio crónico. Tiene tratamiento, como la terapia cognitivo-conductual para el insomnio.', 'NHLBI'],
          ['Alguien te dice que <b>roncas y dejas de respirar</b> o que respiras con resoplidos, y tienes sueño todo el día.', 'Son señales de la apnea del sueño: la respiración se interrumpe mientras duermes.', 'MedlinePlus'],
          ['Te quedas dormido manejando, en clase o en el trabajo aunque duermas tus horas.', 'Puede haber otra causa que conviene revisar.', 'Consejo nuestro'],
          ['La ansiedad o la tristeza no te dejan dormir ni comer.', 'Pide ayuda hoy, no esperes a que se pase.', 'Consejo nuestro'],
        ])
        + p('Si tienes IMSS, empieza en tu <b>Unidad de Medicina Familiar</b>; si no, en el centro de salud que te toque. El IMSS tiene clínicas del sueño y atiende estos problemas con tratamiento sin medicamento (higiene del sueño) y, cuando hace falta, con medicamento, pero solo <b>después de un diagnóstico</b> y adaptado a cada persona. No te automediques con pastillas para dormir.')
        + p(`Si te diste de alta como estudiante, revisa cómo usar tu seguro en nuestra guía del ${a(r(S.seguro), 'seguro del IMSS para estudiantes')}. Y si sientes que ya no puedes, llama a la <b>Línea de la Vida, 800 911 2000</b>: es gratuita y atiende <b>las 24 horas, los 365 días</b>.`) },

      { h2: 'Errores comunes al tratar de dormir mejor', html: tabla(['Error', 'Qué hacer en su lugar'], [
          ['Dormir hasta el mediodía el fin de semana para «reponer».', 'Levántate máximo una hora después de lo normal y, si hace falta, toma una siesta corta.'],
          ['Querer acomodar el horario en una sola noche.', 'Mueve tu alarma media hora por día y sal a la luz en la mañana.'],
          ['Tomar café o energética en la tarde para terminar la tarea.', 'Último café al menos 6 horas antes de dormir. Si te falta energía en la tarde, una siesta de 20 minutos.'],
          ['Quedarte en la cama una hora con el celular «para que te dé sueño».', 'Celular fuera del cuarto; si en 30 minutos no te duermes, levántate y haz algo tranquilo con luz baja.'],
          ['Desvelarte la noche antes del examen.', 'Duerme tus horas: lo que estudiaste se guarda mientras duermes. Mira cómo repartir el estudio en nuestra guía de ' + a(r(S.estudiar), 'cómo estudiar para un examen') + '.'],
          ['Tomar pastillas para dormir sin receta.', 'Ve al médico; el IMSS indica que el medicamento va solo después de un diagnóstico.'],
        ], 'Consejo nuestro, salvo lo atribuido a las fuentes de salud.') },
    ],
    faq: [
      { p: '¿Cuántas horas debo dormir si tengo 20 años?', r: 'Los CDC recomiendan 7 horas o más para personas de 18 a 60 años, y el IMSS, de 7 a 9 horas para personas adultas. De 13 a 17 años, los CDC recomiendan de 8 a 10 horas.' },
      { p: '¿Cómo dormir temprano si me duermo tarde?', r: 'Mueve tu alarma 30 minutos más temprano cada día y levántate aunque hayas dormido poco; el sueño de la noche siguiente llegará antes. Sal a la luz en la mañana, baja las luces y deja las pantallas la última media hora antes de dormir, y evita siestas de más de 20 minutos.' },
      { p: '¿Cómo dormir rápido si no tengo sueño?', r: 'No te fuerces en la cama. Si en 30 minutos no te duermes, levántate, ve a otro cuarto y haz algo tranquilo con luz baja hasta que te dé sueño. Antes de acostarte, escribe durante 5 minutos una lista específica de tus pendientes: en un estudio, eso ayudó a dormirse más rápido.' },
      { p: '¿Qué hago si no puedo dormir porque mi cerebro no deja de pensar?', r: 'Escribe en papel lo que tienes pendiente para los próximos días, con el primer paso de cada cosa. Si la preocupación o la ansiedad no te dejan dormir varias noches, habla con alguien de confianza o con un médico, o llama a la Línea de la Vida, 800 911 2000, gratis las 24 horas.' },
      { p: '¿Es malo dormir con el celular al lado?', r: 'Las fuentes de salud que consultamos no hablan de dormir con el celular cerca, pero sí de usarlo antes de dormir: los CDC recomiendan apagar los dispositivos al menos 30 minutos antes, porque la luz y las notificaciones te mantienen despierto. Ponlo a cargar fuera de tu alcance.' },
      { p: '¿Es malo dormir poco antes de un examen?', r: 'Sí te afecta: el sueño es cuando tu cerebro forma y mantiene las conexiones que te permiten aprender. Es mejor estudiar repartido en varios días y dormir tus horas la noche anterior que desvelarte repasando.' },
    ],
    fuentes: [F.cdcSueno, F.imssSueno, F.imssDormir, F.nhlbiHabitos, F.nhlbiInsomnio, F.medlineHabitos, F.medlineApnea, F.fdaCafeina, F.drakeCafeina, F.scullinLista, F.nindsSueno, F.lineaVida],
    relacionadas: [S.estres, S.tiempo, S.estudiar],
  },
  // =============== 27. Días festivos oficiales 2027 (siguiente paso: Clara para registrar lo que ganas) ===============
  // Revisada el 22 de diciembre de 2026 contra: LFT vigente (reforma DOF 14-05-2026; artículos 73, 74, 75, 178 y 516;
  // la fracción VII del 74, transmisión del Poder Ejecutivo, no aplica en 2027); página del INE del Proceso Electoral
  // Federal 2026-2027 (jornada electoral el 6 de junio de 2027) y LGIPE vigente (reforma DOF 02-06-2026; artículo 22:
  // primer domingo de junio); disposiciones de la CNBV publicadas en el DOF el 26 de noviembre de 2026 con los días de
  // 2027 en que cierran los bancos (artículo 1, fracciones I a IX); calendario escolar 2026-2027 de educación básica de la
  // SEP (suspensiones, recesos y Consejo Técnico); Ley Federal de los Trabajadores al Servicio del Estado (reforma DOF
  // 15-01-2026; artículo 29). Los días de la semana se calcularon con el calendario. La ley no detalla el pago por horas
  // ni recorre un día de descanso que cae en sábado o domingo: la guía lo dice así. La cuenta del salario diario por
  // quincena y el mensaje para pedir el pago son consejo nuestro. Hay que actualizarla en diciembre de 2027.
  {
    slug: S.festivos, llamado: 'claraFestivos', actualizado: '2026-12-22', actualizadoTxt: 'diciembre de 2026',
    titulo: 'Días festivos 2027 en México: fechas oficiales y pago triple',
    descripcion: 'Los 8 días de descanso obligatorio de 2027, los puentes, cuándo cierran los bancos, los días sin clases de la SEP y cuánto te pagan si trabajas.',
    h1: 'Días festivos 2027 en México: los días de descanso obligatorio, los puentes y cuánto te pagan si trabajas',
    lead: 'En 2027 hay <b>8 días de descanso obligatorio</b> por ley: 1 de enero, 1 de febrero, 15 de marzo, 1 de mayo, 6 de junio (elecciones), 16 de septiembre, 15 de noviembre y 25 de diciembre. Si te toca trabajar uno, te deben pagar <b>el triple</b> de un día normal. Abajo tienes el calendario con los puentes, los días que cierran los bancos, los días sin clases de la SEP y un mensaje listo para reclamar si no te pagaron.',
    secciones: [
      { h2: '¿Cuáles son los días festivos 2027 en México?', html: caja('Lo esencial', ul([
          'Son <b>8 días de descanso obligatorio</b> en 2027: los 7 de cada año más el <b>domingo 6 de junio</b>, día de elecciones.',
          'Hay <b>cuatro fines de semana largos</b> por ley: 1 al 3 de enero, 30 de enero al 1 de febrero, 13 al 15 de marzo y 13 al 15 de noviembre.',
          'Si trabajas uno de esos días, te pagan tu día normal <b>más un salario doble</b>: el triple en total.',
          'Jueves y Viernes Santo, 2 de noviembre y 12 de diciembre <b>no</b> son descanso obligatorio, pero ese día cierran los bancos.',
        ]))
        + p('La lista sale del artículo 74 de la Ley Federal del Trabajo. Aplica a quien trabaja para una empresa o un patrón, con o sin contrato por escrito.')
        + tabla(['Fecha en 2027', 'Día', 'Qué se conmemora'], [
          ['1 de enero', 'Viernes', 'Año Nuevo'],
          ['1 de febrero', '<b>Lunes</b>', 'Constitución (primer lunes de febrero, por el 5 de febrero)'],
          ['15 de marzo', '<b>Lunes</b>', 'Natalicio de Benito Juárez (tercer lunes de marzo, por el 21 de marzo)'],
          ['1 de mayo', 'Sábado', 'Día del Trabajo'],
          ['6 de junio', 'Domingo', 'Jornada electoral federal'],
          ['16 de septiembre', 'Jueves', 'Independencia'],
          ['15 de noviembre', '<b>Lunes</b>', 'Revolución (tercer lunes de noviembre, por el 20 de noviembre)'],
          ['25 de diciembre', 'Sábado', 'Navidad'],
        ], 'Artículo 74 de la Ley Federal del Trabajo (fracciones I a VI, VIII y IX). La fracción VII, el 1 de octubre de cada seis años, solo aplica cuando cambia la Presidencia; la próxima vez será en 2030.') },

      { h2: '¿Por qué el 6 de junio de 2027 es día de descanso?', html: p('La ley también da descanso obligatorio el día que fijen las leyes electorales para votar en elecciones ordinarias (artículo 74, fracción IX). La ley electoral dice que las elecciones ordinarias son <b>el primer domingo de junio</b>, y el INE confirmó que la jornada electoral será el <b>6 de junio de 2027</b>: se eligen las 500 diputaciones federales y, en varios estados, cargos locales.')
        + p('Como cae en domingo, la mayoría ya descansa. Pero si trabajas en una tienda, restaurante, hospital o fábrica que abre en domingo, ese día cuenta como descanso obligatorio y se paga como tal.')
        + p(`Si vas a votar por primera vez, revisa ${a(r(S.ine), 'cómo sacar tu primera credencial del INE')} con tiempo.`) },

      { h2: '¿Cuáles son los puentes 2027?', html: p('Un puente por ley es cuando el descanso obligatorio cae en lunes o en viernes. En 2027 quedan así:')
        + tabla(['Puente', 'Días seguidos', 'Por qué'], [
          ['1 al 3 de enero', '3 (viernes a domingo)', 'Año Nuevo cae en viernes'],
          ['30 de enero al 1 de febrero', '3 (sábado a lunes)', 'Día de la Constitución'],
          ['13 al 15 de marzo', '3 (sábado a lunes)', 'Natalicio de Benito Juárez'],
          ['13 al 15 de noviembre', '3 (sábado a lunes)', 'Revolución Mexicana'],
        ], 'Para quien descansa sábado y domingo. Si trabajas los sábados, tu puente es de dos días.')
        + p('El jueves 16 de septiembre <b>no</b> hace puente: el viernes 17 es día normal de trabajo, salvo que tu empresa te lo dé. Y el 1 de mayo y el 25 de diciembre caen en sábado.')
        + p(`Consejo nuestro: si quieres juntar un puente con vacaciones, pídelas por escrito con al menos un mes de anticipación. En ${a(r(S.vacaciones), 'la guía de vacaciones')} está la tabla de cuántos días te tocan.`) },

      { h2: '¿Qué pasa si el día festivo cae en sábado o domingo?', html: p('La ley no lo recorre a otro día. El sábado 1 de mayo y el sábado 25 de diciembre son descanso obligatorio <b>ese mismo sábado</b>:')
        + ul([
          'Si normalmente trabajas los sábados, ese día descansas con goce de sueldo, o te lo pagan triple si lo trabajas.',
          'Si de por sí descansas los sábados, la ley no te da otro día a cambio.',
          'Lo mismo con el domingo 6 de junio: si tu día de descanso semanal es otro y el domingo te toca trabajar, ese domingo se paga como descanso obligatorio.',
        ]) },

      { h2: '¿Si trabajo un día festivo cuánto me pagan?', html: p('La ley dice que, si trabajas un día de descanso obligatorio, te pagan el salario que ya te tocaba por ese día de descanso y, <b>además, un salario doble</b> por el trabajo (artículo 75). En total, <b>tres veces tu salario diario</b>. Quiénes trabajan ese día se acuerda entre la empresa y las personas trabajadoras.')
        + ejemplo('Dani tiene 19 años, trabaja en una tienda y gana $5,250 a la quincena. Le toca abrir el lunes 1 de febrero. ¿Cuánto le deben por ese día?', ol([
          ['Saca tu salario diario', 'Cuenta práctica, consejo nuestro: $5,250 ÷ 15 días = <b>$350</b>. Si te pagan por semana, divide entre 7.'],
          ['El día de descanso, pagado', 'Ese salario ya viene incluido en su quincena: <b>$350</b>.'],
          ['El salario doble por trabajarlo', '2 × $350 = <b>$700</b>, aparte.'],
          ['Total por ese día', '$350 + $700 = <b>$1,050</b>. En su recibo debe aparecer un concepto extra de $700, por ejemplo «día festivo laborado».'],
        ]))
        + ul([
          '<b>Si trabajas solo unas horas:</b> la ley no detalla cómo se paga por horas. Pide que te expliquen la cuenta por escrito y, si no te cuadra, pregunta en la PROFEDET.',
          '<b>Si tienes menos de 18 años:</b> la ley prohíbe que trabajes en días de descanso obligatorio. Si aun así lo haces, te lo deben pagar igual, con salario doble (artículo 178).',
          '<b>Si trabajas por honorarios o por tu cuenta:</b> esta regla es para relaciones de trabajo con patrón; no aplica.',
        ])
        + p(`Si además te toca trabajar en domingo o hacer horas extra, en ${a(r(S.jornada), 'la guía de la jornada laboral')} explicamos cómo se pagan.`) },

      { h2: '¿Qué días cierran los bancos en 2027?', html: p('La CNBV publicó en el DOF del 26 de noviembre de 2026 los días de 2027 en que bancos, Sofipos, casas de bolsa y fintech reguladas cierran sus puertas y suspenden operaciones:')
        + tabla(['Fecha', 'Día', '¿Es descanso obligatorio para trabajadores?'], [
          ['1 de enero', 'Viernes', 'Sí'],
          ['1 de febrero', 'Lunes', 'Sí'],
          ['15 de marzo', 'Lunes', 'Sí'],
          ['25 y 26 de marzo', 'Jueves y Viernes Santo', '<b>No</b>'],
          ['1 de mayo', 'Sábado', 'Sí'],
          ['16 de septiembre', 'Jueves', 'Sí'],
          ['2 de noviembre', 'Martes', '<b>No</b>'],
          ['15 de noviembre', 'Lunes', 'Sí'],
          ['12 de diciembre', 'Domingo', '<b>No</b>'],
          ['25 de diciembre', 'Sábado', 'Sí'],
        ], 'Además, todos los sábados y domingos. Disposiciones de la CNBV, artículo 1, publicadas en el DOF el 26 de noviembre de 2026. Las casas de cambio pueden abrir todos los días.')
        + p('Un banco puede abrir alguna sucursal esos días si avisa a la CNBV, pero no cuentes con eso. Consejo nuestro: si tu pago de tarjeta, renta o crédito vence en uno de esos días, hazlo el día hábil anterior.')
        + p(`Para saber cuándo vence tu tarjeta, usa ${a('/learn/herramientas/fecha-de-corte-y-pago/', 'la calculadora de fecha de corte y pago')}.`) },

      { h2: '¿Qué días no hay clases en 2027 según la SEP?', html: p('El calendario escolar 2026-2027 de la SEP de educación básica (preescolar, primaria y secundaria) marca estos días sin clases en lo que queda del ciclo:')
        + tabla(['Fecha en 2027', 'Día', 'Motivo'], [
          ['1 de enero', 'Viernes', 'Suspensión de labores (dentro del receso de invierno)'],
          ['6 de enero', 'Miércoles', 'Suspensión de labores; las clases regresan el jueves 7'],
          ['1 de febrero', 'Lunes', 'Suspensión de labores'],
          ['15 de marzo', 'Lunes', 'Suspensión de labores'],
          ['22 de marzo al 3 de abril', 'Dos semanas', 'Receso escolar (Semana Santa)'],
          ['5 de mayo', 'Miércoles', 'Suspensión de labores'],
          ['9 de julio', 'Viernes', 'Último día de clases'],
        ], 'Calendario escolar 2026-2027 de educación básica, SEP.')
        + p('También hay sesiones de <b>Consejo Técnico Escolar</b> los viernes 29 de enero, 26 de febrero, 30 de abril, 28 de mayo y 25 de junio. Esos días los maestros se reúnen; confirma con tu escuela si hay clases. El 29 de enero se junta con el lunes 1 de febrero: <b>cuatro días seguidos</b>.')
        + nota('Las prepas y universidades (UNAM, IPN, bachilleratos estatales) tienen su propio calendario: revísalo en su página.') },

      { h2: '¿Y si trabajo en el gobierno?', html: p('Si trabajas para una dependencia federal, tu relación laboral la rige otra ley: la Ley Federal de los Trabajadores al Servicio del Estado. Su artículo 29 dice que tus días de descanso obligatorio son <b>los que señale el calendario oficial</b> y el día de la jornada electoral.')
        + p('En la práctica, cada dependencia publica su calendario. Pídelo en recursos humanos al empezar el año. En gobiernos estatales y municipales aplica la ley de cada estado.') },

      { h2: 'Si trabajaste un festivo y no te lo pagaron', html: ol([
          ['Revisa tu recibo de nómina', 'Busca un concepto aparte por el día festivo trabajado. Si solo ves tu sueldo normal, falta el salario doble.'],
          ['Pídelo por escrito', 'Manda un correo o mensaje a tu jefe o a recursos humanos y guarda la respuesta. Abajo tienes el texto.'],
          ['Acude a la PROFEDET', 'La Procuraduría Federal de la Defensa del Trabajo da orientación y representación gratuitas. Publica los teléfonos 800 911 7877 y 800 717 2942 y el correo orientacionprofedet@stps.gob.mx.'],
          ['No lo dejes pasar', 'En general tienes <b>un año</b> para reclamar, contado desde el día siguiente a que te lo debían pagar (artículo 516).'],
        ])
        + caja('Mensaje para pedir el pago, listo para copiar', p('Hola, [nombre]. Revisé mi recibo de la quincena del [fecha] y no veo el pago del [día y fecha], que trabajé. Es día de descanso obligatorio (artículo 74 de la Ley Federal del Trabajo) y, según el artículo 75, además de mi salario de ese día me corresponde un salario doble. ¿Me ayudas a revisarlo para que se pague en la próxima quincena? Gracias.') + p('[Tu nombre] · [Tu puesto] · [Tu número de empleado, si tienes]'))
        + nota('Modelo de Vorka Learn. Cámbialo a tus datos; mándalo por un medio que deje registro, como el correo.')
        + p(`Si apenas vas a empezar a trabajar, revisa ${a(r(S.papeles), 'los papeles que te piden en tu primer empleo')}.`) },
    ],
    faq: [
      { p: '¿Cuáles son los días festivos 2027 oficiales en México?', r: 'Los días de descanso obligatorio de 2027 son el 1 de enero, el lunes 1 de febrero, el lunes 15 de marzo, el 1 de mayo, el domingo 6 de junio (jornada electoral), el 16 de septiembre, el lunes 15 de noviembre y el 25 de diciembre, según el artículo 74 de la Ley Federal del Trabajo.' },
      { p: '¿Si trabajo un día festivo cuánto me pagan?', r: 'El salario de ese día más un salario doble por trabajarlo: tres veces tu salario diario en total (artículo 75 de la Ley Federal del Trabajo). Si ganas $350 al día, son $1,050 por ese día.' },
      { p: '¿El Jueves y el Viernes Santo son días de descanso obligatorio?', r: 'No están en la Ley Federal del Trabajo. En 2027 caen el 25 y el 26 de marzo: ese día cierran los bancos, y las escuelas de la SEP están en receso del 22 de marzo al 3 de abril, pero tu empresa no está obligada a darte el día.' },
      { p: '¿El 6 de junio de 2027 es festivo?', r: 'Sí. Es la jornada electoral federal y la ley la hace día de descanso obligatorio (artículo 74, fracción IX). Cae en domingo.' },
      { p: '¿Cuáles son los puentes 2027?', r: 'Del 1 al 3 de enero, del 30 de enero al 1 de febrero, del 13 al 15 de marzo y del 13 al 15 de noviembre. El 16 de septiembre cae en jueves y no hace puente por ley.' },
      { p: '¿El 5 de mayo es día festivo?', r: 'No es día de descanso obligatorio para trabajadores. En el calendario de la SEP sí es día sin clases en 2027 (miércoles 5 de mayo).' },
    ],
    fuentes: [F.lftFestivos, F.ineEleccion2027, F.lgipeJornada, F.dofBancos2027, F.sepCalendario2027, F.lftse, F.profedet, F.profedetVacaciones],
    relacionadas: [S.vacaciones, S.jornada, S.papeles],
  },
  // =============== 28. Rutina de ejercicio en casa para principiantes (siguiente paso: cómo organizar mi tiempo) ===============
  // Revisada el 24 de diciembre de 2026 contra: OMS, comunicado «Cada movimiento cuenta para mejorar la salud» (25 de
  // noviembre de 2020: adultos, por lo menos de 150 a 300 minutos de actividad aeróbica moderada o vigorosa por semana;
  // niños y adolescentes, un promedio de 60 minutos al día; cualquier tipo y duración puede mejorar la salud, pero más es
  // siempre mejor) y nota descriptiva de actividad física (4 de noviembre de 2026: 31 % de los adultos y 86 % de los
  // adolescentes no cumplen; incluso un poco es mejor que nada; beneficios en mortalidad, hipertensión, diabetes tipo 2,
  // salud mental y sueño); CDC, Adult Activity: An Overview (20 de diciembre de 2023: 150 minutos moderados o 75 vigorosos,
  // 30 minutos 5 días, fortalecimiento al menos 2 días con todos los grupos musculares: piernas, caderas, espalda, abdomen,
  // pecho, hombros y brazos; se puede repartir en bloques cortos) y Measuring Physical Activity Intensity (prueba del
  // habla: moderada, puedes hablar pero no cantar; vigorosa, no dices más de unas palabras sin tomar aire; bailar y
  // saltar la cuerda como ejemplos); INEGI, MOPRADEF 2025, reporte de resultados 4/26 (27 de enero de 2026: 41.7 % de la
  // población de 12 años y más es activa en su tiempo libre; 57.9 % de quienes se ejercitan lo hacen en nivel suficiente;
  // razones de inactividad: 32.2 % cansancio o falta de tiempo por trabajo o estudio, 17.6 % por labores domésticas o de
  // cuidados, 3.4 % falta de instalaciones o inseguridad); NIDDK, cómo mantenerse activo (empezar con 5 minutos varias
  // veces al día; 10 minutos tres veces al día; parar ante dolor, opresión o presión en el pecho, cuello, hombro o brazo,
  // falta de aliento extrema, mareo o náuseas; calentar y enfriar más despacio); NHLBI, riesgos de la actividad física
  // (consultar al médico si hay una condición de salud o dolor en el pecho o mareo); MedlinePlus, cambiar sus hábitos de
  // sueño (ejercicio intenso no en las 2 horas antes de dormir). Los ejercicios, el plan de 4 semanas, la regla para subir
  // de nivel, el registro y el ejemplo de Ana son consejo nuestro y la guía lo dice. No da diagnósticos ni promete kilos.
  {
    slug: S.ejercicio, llamado: 'ejercicioTiempo', actualizado: '2026-12-24', actualizadoTxt: 'diciembre de 2026',
    titulo: 'Rutina de ejercicio en casa para principiantes: 4 semanas',
    descripcion: 'Empieza hoy sin pesas ni gimnasio: 6 ejercicios con versión fácil, un plan de 4 semanas hasta los 150 minutos de la OMS y cómo saber si vas bien.',
    h1: 'Rutina de ejercicio en casa para principiantes: plan de 4 semanas, sin pesas y desde cero',
    lead: 'Si nunca has hecho ejercicio o lo dejaste hace mucho, empieza con <b>10 minutos de caminar rápido o bailar y una ronda de 6 ejercicios con tu propio peso</b>, sin aparatos. Cada semana subes un poco, hasta llegar a los <b>150 minutos a la semana</b> que recomienda la OMS. Abajo tienes la rutina con su versión fácil, el plan semana por semana, una tabla para anotar tu avance y las señales para parar.',
    secciones: [
      { h2: '¿Cómo empezar a hacer ejercicio en casa desde cero?', html: caja('Lo esencial', ul([
          'La meta para adultos: <b>150 a 300 minutos a la semana</b> de actividad moderada (OMS), más ejercicios de fuerza <b>al menos 2 días</b> (CDC).',
          'No tienes que llegar ahí la primera semana: el NIDDK sugiere empezar con <b>5 minutos varias veces al día</b> e ir subiendo.',
          'Sin pesas sí funciona: sentadillas, lagartijas en la pared y puente de glúteo trabajan tus músculos con tu propio peso.',
          'Para si sientes <b>dolor u opresión en el pecho</b>, falta de aire extrema, mareo o náuseas.',
        ]))
        + p('Si el problema es el tiempo, no estás solo. Según el INEGI, en 2025 solo el <b>41.7 %</b> de las personas de 12 años y más hacía deporte o ejercicio en su tiempo libre, y entre quienes no lo hacían, la razón principal fue el <b>cansancio o la falta de tiempo por trabajo o estudio (32.2 %)</b>.')
        + p('Por eso esta rutina está hecha para un cuarto de 2 por 2 metros, una silla, una pared y 20 a 30 minutos. Nada de membresía ni aparatos.') },

      { h2: '¿Cuántos minutos de ejercicio recomienda la OMS?', html: tabla(['Edad', 'Ejercicio aeróbico', 'Fuerza', 'Fuente'], [
          ['5 a 17 años', 'Un promedio de <b>60 minutos al día</b>', 'Reforzar la musculatura, a cualquier edad', 'OMS'],
          ['18 años y más', '<b>150 a 300 minutos a la semana</b> moderados, o <b>75 minutos</b> vigorosos', '<b>Al menos 2 días</b> a la semana, con todos los grupos musculares', 'OMS y CDC'],
        ])
        + p('Los CDC lo traducen así: <b>30 minutos al día, 5 días a la semana</b>, y se vale repartirlos en bloques más cortos durante la semana: por ejemplo, tres caminatas rápidas de 10 minutos en vez de una de 30.')
        + p('Y si hoy haces cero, cualquier cosa ya suma: la OMS dice que <b>incluso un poco de actividad física es mejor que ninguna</b>. Entre sus beneficios menciona menos riesgo de hipertensión, diabetes tipo 2 y algunos cánceres, y mejor salud mental y mejor sueño.') },

      { h2: '¿Cómo saber si estoy haciendo ejercicio moderado?', html: p('No necesitas reloj ni app. Usa la prueba del habla de los CDC:')
        + tabla(['Si mientras te mueves…', 'Tu intensidad es…', 'Ejemplos en casa'], [
          ['Puedes hablar, pero <b>no cantar</b>', '<b>Moderada</b>: la que cuenta para los 150 minutos', 'Marchar en tu lugar moviendo los brazos, bailar, subir y bajar escaleras a paso firme, caminar rápido afuera'],
          ['No puedes decir <b>más de unas palabras</b> sin tomar aire', '<b>Vigorosa</b>: cada minuto vale por dos', 'Saltar la cuerda, bailar con todo, trotar'],
          ['Puedes cantar sin problema', 'Ligera: muévete un poco más rápido', 'Caminar por la casa, estirarte'],
        ], 'Prueba del habla y ejemplos de intensidad de los CDC. La equivalencia de 150 minutos moderados con 75 vigorosos también es de los CDC.')
        + p('Consejo nuestro: pon una canción que te sepas y trata de cantarla mientras marchas. Si sale completa y sin aire de sobra, acelera.') },

      { h2: 'Rutina de ejercicio en casa para principiantes sin pesas', html: p('Estos 6 ejercicios cubren los grupos musculares que piden los CDC: <b>piernas, caderas, espalda, abdomen, pecho, hombros y brazos</b>. Haz todos seguidos, uno tras otro: eso es <b>una ronda</b> y toma unos 7 minutos. La selección, las repeticiones y las versiones son consejo nuestro.')
        + tabla(['Ejercicio', 'Cuántas', 'Versión fácil', 'Qué trabaja'], [
          ['1. Sentadilla a la silla', '10', 'Siéntate y levántate de la silla despacio, con las manos en las rodillas si hace falta.', 'Piernas y caderas'],
          ['2. Lagartija en la pared', '10', 'De pie, manos en la pared a la altura del pecho. Más lejos de la pared, más difícil.', 'Pecho, hombros y brazos'],
          ['3. Puente de glúteo', '12', 'Acostado boca arriba, rodillas dobladas, sube la cadera y baja despacio.', 'Caderas y espalda baja'],
          ['4. Remo con mochila', '10 por brazo', 'Mochila con 2 o 3 cuadernos; una mano y una rodilla en la silla, jala la mochila hacia tu costado.', 'Espalda y brazos'],
          ['5. Plancha con rodillas', '20 segundos', 'Antebrazos y rodillas en el piso, cuerpo recto de la cabeza a las rodillas.', 'Abdomen'],
          ['6. Zancada hacia atrás', '8 por pierna', 'Agarrado del respaldo de la silla, da un paso largo hacia atrás y baja un poco.', 'Piernas y caderas'],
        ])
        + p('Antes de la primera ronda, calienta 3 minutos marchando en tu lugar, más lento al principio; al terminar, camina despacio otros 2 minutos. Así lo recomienda el NIDDK: empezar y terminar a un paso más suave. Descansa <b>1 minuto entre rondas</b> (consejo nuestro).')
        + caja('Cómo hacerlo bien (consejo nuestro)', ul([
          'Hazlo <b>despacio</b>: 2 segundos para bajar, 1 para subir. Rápido y chueco no te sirve.',
          'Respira, no aguantes el aire. Exhala al hacer la parte pesada.',
          'Si algo duele en una articulación (rodilla, hombro, espalda), para ese ejercicio y usa la versión fácil. Cansancio en el músculo es normal; dolor punzante, no.',
        ])) },

      { h2: '¿Cuánto ejercicio debo hacer al día si soy principiante?', html: p('Este es el plan para llegar en 4 semanas a lo que recomiendan la OMS y los CDC. Los días de fuerza pueden ser lunes y jueves, por ejemplo; lo aeróbico, de lunes a viernes. Es consejo nuestro: si una semana te costó mucho, repítela antes de pasar a la siguiente.')
        + tabla(['Semana', 'Aeróbico (5 días)', 'Fuerza (2 días)', 'Total aeróbico'], [
          ['Semana 1', '<b>10 minutos</b> al día, o dos bloques de 5', '1 ronda', '50 minutos'],
          ['Semana 2', '<b>15 minutos</b> al día', '2 rondas', '75 minutos'],
          ['Semana 3', '<b>20 minutos</b> al día', '2 rondas', '100 minutos'],
          ['Semana 4', '<b>30 minutos</b> al día, o tres bloques de 10', '3 rondas', '<b>150 minutos</b>: la meta de la OMS'],
        ], 'Plan propio de Vorka Learn. Los 150 minutos semanales y los 2 días de fuerza son las recomendaciones de la OMS y los CDC.')
        + ejemplo('Ana tiene 19 años, estudia en la tarde y trabaja los sábados. Tiene libres 25 minutos entre que se levanta y se baña. Así queda su semana 2:', tabla(['Día', 'Qué hace', 'Minutos'], [
          ['Lunes', '15 minutos de marcha con música + 2 rondas de fuerza', '15 aeróbicos + 16 de fuerza'],
          ['Martes', '15 minutos bailando con una lista de 4 canciones', '15'],
          ['Miércoles', 'Camina rápido 15 minutos a la parada del camión, en vez de esperar el que pasa más cerca', '15'],
          ['Jueves', '15 minutos de marcha + 2 rondas de fuerza', '15 aeróbicos + 16 de fuerza'],
          ['Viernes', '3 bloques de 5 minutos subiendo y bajando las escaleras del edificio', '15'],
          ['Sábado y domingo', 'Descanso, o una caminata si se le antoja', '—'],
        ]) + p('Total: 75 minutos aeróbicos y 2 días de fuerza. Lunes y jueves le toma 31 minutos, así que esos dos días pone la alarma 10 minutos antes. Lo que no negocia: la ropa de ejercicio queda lista desde la noche anterior junto a la cama.'))
        + p('Si no sabes de dónde sacar esos minutos, en nuestra guía de ' + a(r(S.tiempo), 'cómo organizar mi tiempo') + ' cuentas tus horas libres y armas un horario semanal en 30 minutos.') },

      { h2: '¿Cuándo subir de nivel?', html: p('Esta regla es consejo nuestro: cuando terminas las repeticiones de un ejercicio <b>con buena forma y sientes que te sobraban 2 o 3</b>, súbelo un escalón. Uno por uno, no todos a la vez.')
        + tabla(['Ejercicio', 'Nivel 1', 'Nivel 2', 'Nivel 3'], [
          ['Sentadilla', 'A la silla', 'Sin silla, bajando hasta donde puedas', 'Sin silla, 3 segundos para bajar'],
          ['Lagartija', 'En la pared', 'En la mesa o el respaldo de un sillón firme', 'En el piso, con rodillas apoyadas'],
          ['Puente de glúteo', 'Dos piernas', 'Dos piernas, 3 segundos arriba', 'Una pierna'],
          ['Remo', 'Mochila con 2 o 3 cuadernos', 'Mochila con libros', 'Mochila con libros, más lento'],
          ['Plancha', 'Rodillas, 20 segundos', 'Rodillas, 40 segundos', 'Puntas de los pies, 20 segundos'],
          ['Zancada', 'Con apoyo en la silla', 'Sin apoyo', 'Sin apoyo, 12 por pierna'],
        ], 'Escalones propios de Vorka Learn.') },

      { h2: 'Tabla para anotar tu avance', html: p('Lo que no se anota se olvida. Cópiala en tu cuaderno o en las notas del celular y llena una línea cada día (consejo nuestro):')
        + caja('Registro semanal, listo para copiar', ul([
          'Semana: ___ · Meta aeróbica: ___ minutos · Días de fuerza: ___ y ___',
          'Lunes: aeróbico ___ min · fuerza ___ rondas · ¿cómo me sentí? (1 a 5): ___',
          'Martes: aeróbico ___ min · ¿cómo me sentí?: ___',
          'Miércoles: aeróbico ___ min · ¿cómo me sentí?: ___',
          'Jueves: aeróbico ___ min · fuerza ___ rondas · ¿cómo me sentí?: ___',
          'Viernes: aeróbico ___ min · ¿cómo me sentí?: ___',
          'Total de la semana: ___ minutos · Ejercicio que ya subo de nivel: ___',
        ]))
        + p('Si un día no hiciste nada, anota un cero y sigue al día siguiente. Una semana con 3 días de 5 sigue siendo mejor que ninguna, y la semana que viene la repites.') },

      { h2: '¿Cuándo debo parar o ir al médico?', html: p('Hacer ejercicio cansa y al principio te puede dejar adolorido. Pero estas señales no son normales:')
        + tabla(['Señal', 'Qué hacer', 'Fuente'], [
          ['<b>Dolor, opresión o presión en el pecho</b>, el cuello, el hombro o el brazo', 'Detente y busca ayuda de inmediato.', 'NIDDK'],
          ['Falta de aliento extrema, mareo o náuseas', 'Detente y busca ayuda de inmediato.', 'NIDDK'],
          ['Tienes una condición de salud (por ejemplo, presión alta, diabetes, asma o algo del corazón)', 'Antes de empezar, pregúntale a tu médico qué tipo de actividad es segura para ti.', 'NHLBI'],
          ['Dolor en una articulación que no se quita después de 2 o 3 días', 'Deja ese ejercicio y consulta.', 'Consejo nuestro'],
        ])
        + p(`Si tienes IMSS, empieza en tu <b>Unidad de Medicina Familiar</b>; si eres estudiante y no sabes si tienes seguro, revisa nuestra guía del ${a(r(S.seguro), 'seguro del IMSS para estudiantes')}.`) },

      { h2: 'Errores comunes al empezar a hacer ejercicio en casa', html: tabla(['Error', 'Qué hacer en su lugar'], [
          ['Empezar con una rutina de 1 hora que viste en un video.', 'Semana 1 de este plan: 10 minutos y una ronda. Lo difícil es volver mañana, no aguantar hoy.'],
          ['Hacer solo abdominales «para bajar la panza».', 'Trabaja todo el cuerpo 2 días y suma minutos aeróbicos. Esta guía no promete kilos: los beneficios que citan la OMS y los CDC son de salud.'],
          ['Esperar a tener tiempo para una sesión completa.', 'Bloques de 5 o 10 minutos sí cuentan. Uno antes de bañarte, otro al llegar.'],
          ['Hacer ejercicio intenso justo antes de dormir.', 'MedlinePlus recomienda no hacerlo en las <b>2 horas antes de acostarte</b>. Más tips en nuestra guía de ' + a(r(S.dormir), 'cómo dormir mejor') + '.'],
          ['Dejarlo todo porque fallaste dos días.', 'Repite la semana en la que ibas. Nadie te está cronometrando.'],
          ['Ignorar un dolor en el pecho o mareo «porque es normal al empezar».', 'Para y busca ayuda (NIDDK).'],
        ], 'Consejo nuestro, salvo lo atribuido a las fuentes de salud.') },
    ],
    faq: [
      { p: '¿Cuántos minutos de ejercicio recomienda la OMS?', r: 'Para adultos, por lo menos de 150 a 300 minutos a la semana de actividad aeróbica moderada o vigorosa; para niños y adolescentes de 5 a 17 años, un promedio de 60 minutos al día. Los CDC agregan ejercicios de fuerza al menos 2 días a la semana.' },
      { p: '¿Cómo empezar a hacer ejercicio si soy sedentario?', r: 'Empieza con poco: el NIDDK sugiere 5 minutos varias veces al día y subir poco a poco. En este plan, la primera semana son 10 minutos diarios de caminar rápido, marchar o bailar, más una ronda de 6 ejercicios con tu propio peso 2 días. Si tienes una condición de salud, pregunta antes a tu médico.' },
      { p: '¿Sirve hacer ejercicio en casa sin pesas?', r: 'Sí. Sentadillas, lagartijas, puente de glúteo y plancha usan tu propio peso para trabajar piernas, caderas, pecho, hombros, brazos y abdomen, y una mochila con libros sirve para la espalda. Para seguir avanzando, pasa a versiones más difíciles o haz más rondas.' },
      { p: '¿Cuánto ejercicio debo hacer al día?', r: 'Si eres adulto, unos 30 minutos al día, 5 días a la semana, te llevan a los 150 minutos semanales. Puedes partirlos en bloques de 10 minutos. Si tienes de 5 a 17 años, la OMS recomienda un promedio de 60 minutos al día.' },
      { p: '¿Cuánto ejercicio debo hacer para bajar de peso?', r: 'Esta guía no da una cifra para bajar de peso: las recomendaciones de la OMS y los CDC que citamos son para la salud en general. Si tu meta es bajar de peso, platícalo con tu médico, que puede revisar también tu alimentación.' },
      { p: '¿Es mejor hacer ejercicio en la mañana o en la noche?', r: 'La mejor hora es la que puedes cumplir todos los días. Solo evita el ejercicio intenso en las 2 horas antes de dormir, como recomienda MedlinePlus.' },
    ],
    fuentes: [F.omsCadaMovimiento, F.omsActividad, F.cdcAdultos, F.cdcIntensidad, F.inegiMopradef, F.niddkActivo, F.nhlbiRiesgos, F.medlineHabitos],
    relacionadas: [S.tiempo, S.dormir, S.estres],
  },
  // =============== 29. Cambio de domicilio en la INE (siguiente paso: Tú en Vorka en tu nueva ciudad) ===============
  // Revisada el 23 de diciembre de 2026 contra: la página de avisos del INE (tabla «Calendario de trámites de la Credencial
  // para Votar por Proceso Electoral Federal y Local 2026-2027»: actualización de datos personales o de domicilio hasta el
  // 25 de enero de 2027, recoger hasta el 15 de marzo; acudir con cita o directo al módulo por un turno; recoger solo con la
  // huella); páginas del INE de documentos (comprobantes, antigüedad, recibos de internet, testigos; la credencial anterior
  // como identificación tiene reglas propias), de trámites (corrección vs. cambio de ubicación física, domicilio visible,
  // gratuidad) y de preguntas frecuentes (cualquier módulo, aun de otra entidad, si la recoges ahí); LGIPE vigente
  // (artículos 130: aviso en 30 días; 137: lista nominal con quienes ya recogieron; 142: entregar la credencial anterior,
  // que se destruye; 155: cancelación si no la recoges). No afirmamos: cuánto tarda en estar lista, si un comprobante a
  // nombre de otra persona sirve, multas ni horarios de fin de año de los módulos: el INE no lo publica en esas páginas.
  conPlazo({
    slug: S.domicilio, llamado: 'tuEnVorkaDomicilio', actualizado: '2026-12-23', actualizadoTxt: 'diciembre de 2026',
    titulo: 'Cambio de domicilio INE: requisitos y fecha límite 2027',
    descripcion: 'Te mudaste: qué documentos llevar al módulo, si se puede por internet, cómo no quedarte sin identificación y el último día para votar en 2027.',
    h1: 'Cambio de domicilio en la INE: requisitos, pasos y fecha límite para votar en 2027',
    lead: 'Si te mudaste, el cambio de domicilio de tu credencial se hace <b>en persona</b>, en un módulo del INE, y es <b>gratis</b>. Llevas tu acta de nacimiento, una identificación con foto, un comprobante de tu <b>casa nueva</b> y tu credencial actual, que se queda en el módulo. Si quieres votar el 6 de junio de 2027 cerca de donde vives ahora, el último día para hacerlo es el <b>25 de enero de 2027</b>.',
    secciones: [
      { h2: '¿Cuál es la fecha límite para el cambio de domicilio del INE?', html: caja('Lo esencial', ul([
          '<b>Último día para tramitarlo: 25 de enero de 2027.</b> Después ya no alcanzas a votar en la casilla de tu domicilio nuevo.',
          '<b>Último día para recoger la credencial nueva: 15 de marzo de 2027</b>, en el mismo módulo.',
          '<b>No se hace por internet.</b> En línea solo sacas la cita; también puedes llegar directo al módulo y pedir turno.',
          '<b>Tu credencial vieja se queda en el módulo.</b> Planea con qué te vas a identificar mientras sale la nueva.',
        ]))
        + p('Las fechas salen del calendario de trámites que el INE publicó para las elecciones federales y locales del <b>6 de junio de 2027</b>:')
        + tabla(['Trámite', 'Último día para hacerlo', 'Último día para recogerla'], [
          ['Actualización de datos personales o de domicilio', '<b>25 de enero de 2027</b>', '15 de marzo de 2027'],
          ['Primera credencial (si cumples 18 a más tardar el día de la elección)', '25 de enero de 2027', '15 de marzo de 2027'],
          ['Reposición (sin cambiar datos)', '8 de febrero de 2027', '15 de marzo de 2027'],
          ['Reimpresión por robo o extravío', '21 de mayo de 2027', '4 de junio de 2027'],
        ], 'Fuente: INE, calendario de trámites de la Credencial para Votar, Proceso Electoral Federal y Local 2026-2027.')
        + p('Además, aunque no haya elecciones, la ley te pide avisar al INE de tu cambio de domicilio <b>dentro de los 30 días siguientes</b> a la mudanza (LGIPE, artículo 130).') },

      { h2: '¿Qué requisitos piden para el cambio de domicilio en la INE?', html: p('Todo en <b>original</b>, sin tachaduras ni enmendaduras:')
        + ol([
          ['Acta de nacimiento', 'Es tu documento de identidad. No tiene que ser reciente, solo legible y en buen estado.'],
          ['Identificación con fotografía', 'Por ejemplo: pasaporte vigente, licencia de conducir vigente, cédula profesional, cartilla militar o una credencial escolar con reconocimiento oficial. La lista completa está en la página de documentos del INE.'],
          ['Comprobante de tu domicilio nuevo', 'De <b>no más de 3 meses</b>: luz, agua, predial, teléfono, gas, televisión, estado de cuenta bancario o departamental, o tu <b>contrato de arrendamiento con su recibo de pago</b>, entre otros.'],
          ['Tu credencial actual', 'La ley dice que, al pedir tu alta por cambio de domicilio, debes <b>exhibir y entregar</b> la credencial de tu domicilio anterior, o dar sus datos si la perdiste. Esa credencial se destruye (LGIPE, artículo 142).'],
        ])
        + p('Si el comprobante lo bajaste de internet, el INE pide que puedas entrar ahí mismo a la cuenta de donde lo descargaste, con tu usuario y contraseña. Un ticket de pago lo rechazan si no trae nombre y RFC de la empresa, folio, fecha, hora y lugar.')
        + caja('Sobre la identificación', p('El INE acepta la credencial anterior como identificación en algunos trámites, con excepciones. Consejo nuestro: si tienes pasaporte, licencia o credencial escolar, llévala también y te ahorras la duda. Si no tienes ninguna, pregunta en INETEL (800 433 2000) antes de ir.'))
        + p(`Si apenas vas a rentar, en ${a(r(S.rentar), 'la guía para rentar tu primer departamento')} te decimos qué revisar del contrato. Pide que tu nombre aparezca en él: es uno de los comprobantes que acepta el INE.`) },

      { h2: '¿El cambio de domicilio del INE se puede hacer por internet?', html: p('<b>No.</b> En línea o por teléfono solo agendas la cita. El trámite es en un Módulo de Atención Ciudadana porque ahí te toman foto, huellas y firma.')
        + p('Cuidado con las búsquedas de «cambio de domicilio por internet»: el domicilio fiscal del SAT y tus datos del IMSS son trámites aparte, con cada institución. Cambiar uno no actualiza los otros.') },

      { h2: '¿Cómo hacer el cambio de domicilio en la INE? Paso a paso', html: ol([
          ['Junta tus cuatro documentos', 'Revisa la fecha del comprobante: si tiene más de 3 meses, no sirve. Si es digital, confirma que puedes abrir la cuenta desde tu celular.'],
          ['Saca cita o ve por turno', `Agenda en ${ext('https://inetel-citas.ine.mx/ReservaCitas/', 'inetel-citas.ine.mx')} o al <b>800 433 2000</b>. El INE también dice que puedes acudir directo al módulo para que te asignen un turno. Ubica el más cercano en ${ext('https://ubicatumodulo.ine.mx/', 'ubicatumodulo.ine.mx')} y revisa su horario antes de ir.`],
          ['Elige bien el módulo', 'Puedes ir a cualquier módulo, aunque tu comprobante sea de otro estado, <b>siempre que recojas la credencial en ese mismo módulo</b>. Consejo nuestro: escoge uno cerca de donde vas a estar en las próximas semanas.'],
          ['En el módulo', 'Entregas tu credencial actual, revisan tus documentos y te toman foto, huellas y firma. Ahí eliges si quieres que tu domicilio <b>aparezca visible o no</b> en la credencial. Te dan un comprobante de tu trámite.'],
          ['Recógela', 'En el mismo módulo, a más tardar el <b>15 de marzo de 2027</b>. Según el INE, puedes recogerla aunque hayas perdido el comprobante: basta con tu huella.'],
        ])
        + p('Todos los trámites de la credencial son gratuitos. Si alguien te cobra por la cita o por «apartarte» lugar, no es del INE.') },

      { h2: '¿Me quedo sin INE mientras sale la nueva?', html: p('Sí, por unos días. Como tu credencial anterior se queda en el módulo, entre el trámite y la entrega no la vas a tener. Si en esas semanas necesitas identificarte, ten a la mano otra identificación oficial, como pasaporte o licencia.')
        + ejemplo('Valeria (nombre inventado) tiene 20 años. En diciembre se mudó de León a Querétaro por un trabajo que empieza el lunes 18 de enero, donde le van a pedir su INE para abrir la cuenta de nómina.', ol([
          ['Lo que casi hace', 'Ir al módulo el viernes 15 de enero. Habría entregado su credencial justo antes de necesitarla en su primer día.'],
          ['Lo que hizo', 'Fue el <b>lunes 11 de enero</b> con su acta, su pasaporte, su contrato de renta con el recibo de enero y su credencial vieja. En el módulo preguntó cuándo pasar por la nueva.'],
          ['Cómo le quedó', 'Abrió la cuenta de nómina con su pasaporte y recogió la credencial nueva en ese mismo módulo, semanas antes del 15 de marzo. En junio vota en la casilla de su colonia nueva.'],
        ]))
        + p('El INE no publica en sus páginas de trámites cuánto tarda en estar lista la credencial. Pregúntalo en el módulo el día que vayas y apúntalo.') },

      { h2: '¿Qué pasa si no hago el cambio de domicilio en la INE?', html: ul([
          '<b>Votas lejos de casa.</b> Tu registro sigue en la sección de tu domicilio anterior, así que tu casilla es la de allá. Por eso el INE invita a actualizarlo: «Ya no votes tan lejos de casa».',
          '<b>No cumples con la ley.</b> El artículo 130 de la LGIPE pide avisar del cambio dentro de los 30 días siguientes.',
          '<b>Si haces el trámite y no la recoges, tampoco votas.</b> La lista nominal se forma con quienes ya recibieron su credencial (LGIPE, artículo 137). Y si no la recoges a más tardar el último día de febrero del segundo año después del trámite, la solicitud se cancela (artículo 155).',
        ])
        + p(`Si tu credencial dice «Vigencia 2026», aprovecha el mismo viaje: con el cambio de domicilio sale una credencial nueva. Te explicamos la prórroga en ${a(r(S.renovarIne), 'renovar la INE que vence en 2026')}.`) },

      { h2: 'Lista para el día del trámite', html: caja('Antes de salir de casa', ul([
          'Acta de nacimiento original, legible.',
          'Identificación con foto vigente (pasaporte, licencia, credencial escolar u otra de la lista del INE).',
          'Comprobante del domicilio nuevo con fecha de los últimos 3 meses; si es digital, tu usuario y contraseña a la mano.',
          'Tu credencial actual.',
          'Folio de tu cita, o tiempo para esperar turno.',
          'Una foto con tu celular de cada documento, por si te piden algún dato después.',
        ]))
        + nota('Lista de Vorka Learn. La foto de los documentos es consejo nuestro; el módulo te pide los originales.') },

      { h2: '¿Qué hago si algo sale mal?', html: ul([
          '<b>No tengo comprobante a mi nombre o no tengo ninguno:</b> el INE permite ir con <b>dos testigos</b>. El primero debe tener su credencial registrada en el mismo municipio o alcaldía de tu domicilio, y el segundo, en el mismo estado. Cada testigo puede serlo hasta cuatro veces en 120 días. Si tienes un comprobante a nombre de otra persona, pregunta en INETEL si te lo aceptan: la página de documentos no lo aclara.',
          '<b>Perdí la credencial antes del trámite:</b> lo dices en el módulo y das sus datos; la ley prevé ese caso (artículo 142).',
          '<b>Me la robaron y no me he mudado:</b> eso es una reposición, no un cambio de domicilio. Repórtala a INETEL; para esta elección se puede pedir hasta el 8 de febrero de 2027.',
          '<b>Me rechazaron un documento:</b> pide que te digan cuál y por qué, consíguelo y regresa. Por eso conviene no dejarlo para la última semana de enero.',
        ])
        + p(`Para cualquier duda de tu caso: INETEL, 800 433 2000, o inetelmx@ine.mx. Si vas a votar por primera vez, revisa ${a(r(S.ine), 'tu primera credencial del INE')}.`) },
    ],
    faq: [
      { p: '¿Cuáles son los requisitos para el cambio de domicilio del INE?', r: 'En original: acta de nacimiento, identificación con fotografía, comprobante de tu domicilio nuevo de no más de 3 meses y tu credencial actual, que entregas en el módulo (LGIPE, artículo 142).' },
      { p: '¿El cambio de domicilio del INE se puede hacer por internet?', r: 'No. En inetel-citas.ine.mx o al 800 433 2000 solo sacas la cita. El trámite y la entrega son en un Módulo de Atención Ciudadana.' },
      { p: '¿Hasta cuándo puedo hacer el cambio de domicilio en el INE para votar en 2027?', r: 'Hasta el 25 de enero de 2027, según el calendario de trámites del INE. Tienes hasta el 15 de marzo de 2027 para recoger la credencial.' },
      { p: '¿Se puede hacer cambio de domicilio en el INE sin cita?', r: 'Sí. El INE indica que puedes hacer una cita o acudir directamente al módulo para que te asignen un turno. Con cita sueles esperar menos.' },
      { p: '¿Cuánto tarda el cambio de domicilio del INE?', r: 'El INE no publica en sus páginas de trámites un plazo fijo de entrega. Pregúntalo en el módulo y recógela a más tardar el 15 de marzo de 2027 si quieres votar en junio.' },
      { p: '¿Cuánto cuesta el cambio de domicilio del INE?', r: 'Nada. Todos los trámites de la credencial para votar son gratuitos.' },
    ],
    fuentes: [F.ineAvisos, F.ineDocs, F.ineTramite, F.ineFaq, F.lgipeDomicilio, F.ineAcuerdo],
    relacionadas: [S.renovarIne, S.ine, S.rentar],
  }, {
    // Desde el 26 de enero de 2027: el cambio de domicilio para esta elección ya cerró
    desde: '2027-01-26',
    titulo: 'Cambio de domicilio INE: qué hacer si ya cerró el plazo',
    descripcion: 'El cambio de domicilio para votar en 2027 cerró el 25 de enero. Dónde te toca votar, hasta cuándo recoger tu INE nueva y qué documentos piden.',
    h1: 'Cambio de domicilio en la INE: qué hacer después del 25 de enero de 2027',
    lead: 'El plazo para cambiar tu domicilio antes de la elección cerró el <b>25 de enero de 2027</b>. Si no alcanzaste, votas el 6 de junio en la casilla de tu domicilio anterior. Si ya hiciste el trámite, recoge tu credencial nueva a más tardar el <b>15 de marzo</b>. Aquí están los documentos y los pasos para cuando se reabra: es <b>gratis</b> y <b>en persona</b>.',
    cambios: [
      ['¿Cuál es la fecha límite para el cambio de domicilio del INE?', '¿Cuál fue la fecha límite para el cambio de domicilio del INE?'],
      ['<b>Último día para tramitarlo: 25 de enero de 2027.</b> Después ya no alcanzas a votar en la casilla de tu domicilio nuevo.', '<b>El plazo cerró el 25 de enero de 2027.</b> Si no lo hiciste, votas en la casilla de tu domicilio anterior. El INE no ha publicado, en las fuentes que revisamos, cuándo vuelve a recibir este trámite: pregúntalo en INETEL, 800 433 2000.'],
      ['<b>Saca cita o ve por turno</b><span>Agenda en ', '<b>Pregunta cuándo se reabre y saca tu cita</b><span>Agenda en '],
      ['En el mismo módulo, a más tardar el <b>15 de marzo de 2027</b>. Según el INE', 'En el mismo módulo. Si tu trámite fue antes del cierre, a más tardar el <b>15 de marzo de 2027</b>. Según el INE'],
      ['aprovecha el mismo viaje: con el cambio de domicilio sale una credencial nueva. Te explicamos la prórroga en', 'vale hasta el 6 de junio de 2027. Te explicamos la prórroga en'],
      ['consíguelo y regresa. Por eso conviene no dejarlo para la última semana de enero.', 'consíguelo y regresa.'],
      ['¿Hasta cuándo puedo hacer el cambio de domicilio en el INE para votar en 2027?', '¿Todavía puedo hacer el cambio de domicilio en el INE para votar en 2027?'],
      ['Hasta el 25 de enero de 2027, según el calendario de trámites del INE. Tienes hasta el 15 de marzo de 2027 para recoger la credencial.', 'No. El plazo cerró el 25 de enero de 2027, según el calendario de trámites del INE. Si lo hiciste a tiempo, tienes hasta el 15 de marzo de 2027 para recoger la credencial.'],
    ],
  }),
  // =============== 30. Carta poder simple (siguiente paso: Llave MX, para hacer tú mismo en línea lo que se pueda) ========  },
  // Revisada el 24 de diciembre de 2026 contra: Código Civil Federal vigente (última reforma DOF 14-11-2025), artículos 1o.
  // (rige en asuntos del orden federal), 2546 a 2548 (qué es el mandato, aceptación, actos que no exigen intervención
  // personal), 2551 (escritura pública; escrito privado con dos testigos y firmas ratificadas; carta poder sin ratificación),
  // 2555 (escritura o carta poder ratificada cuando el poder es general, el negocio supera mil veces el salario mínimo o el
  // acto debe constar en instrumento público), 2556 (escrito privado ante dos testigos sin ratificar hasta mil veces el
  // salario mínimo), 2595 a 2598 (termina por revocación, renuncia, muerte, vencimiento del plazo o conclusión del negocio;
  // se revoca cuando y como le parezca al mandante; hay que avisar a la persona con quien se trataba; se puede pedir el escrito
  // de vuelta); DOF 27-01-2016, decreto de desindexación del salario mínimo, artículo tercero transitorio (las referencias al
  // salario mínimo como unidad de medida se entienden hechas a la UMA); INEGI, boletín UMA 2026 (117.31 pesos diarios desde el
  // 1 de febrero de 2026); Ley Federal de Procedimiento Administrativo vigente (última reforma DOF 14-11-2025), artículo 19;
  // Código Fiscal de la Federación vigente (última reforma DOF 09-04-2026), artículo 19; IMSS, constancia de vigencia de
  // derechos (representación con carta poder ratificada, según el artículo 19 de la LFPA; trámite en línea con CURP, NSS y
  // correo). El formato, la tabla de llenado, el ejemplo de Diego, la lista y los consejos son nuestros y la guía lo dice.
  // Caduca: febrero de 2027, cuando el INEGI publique la UMA 2027 (cambia el tope de 117,310 pesos).
  {
    slug: S.cartaPoder, llamado: 'cartaPoderLlave', actualizado: '2026-12-24', actualizadoTxt: 'diciembre de 2026',
    titulo: 'Carta poder simple: ejemplo para copiar y cómo se llena',
    descripcion: 'Copia el formato, llénalo sin errores y sabe cuándo basta con dos testigos y cuándo el SAT, el IMSS o un notario te piden más antes de ir.',
    h1: 'Carta poder simple: ejemplo para copiar, cómo se llena y cuándo necesitas testigos o notario',
    lead: 'Una carta poder simple es un escrito en el que autorizas a otra persona para que haga <b>un trámite concreto</b> en tu nombre: recoger un documento, entregar papeles, recibir un paquete. La firman tú, esa persona y <b>dos testigos</b>, y no cuesta nada. Abajo tienes el formato para copiar, cómo llenar cada línea y la tabla de cuándo no basta: el SAT y varios trámites federales piden además ratificar las firmas.',
    secciones: [
      { h2: '¿Qué es una carta poder simple y para qué sirve?', html: caja('Lo esencial', ul([
          'La ley la llama <b>mandato</b>: tú (quien da el poder) le encargas a otra persona actos que la ley no exige que hagas en persona (Código Civil Federal, artículos 2546 y 2548).',
          'En asuntos federales, el escrito firmado ante <b>dos testigos</b> vale sin ratificar firmas si el asunto no pasa de <b>mil veces el salario mínimo</b>, que hoy se calcula en UMA: unos <b>117,310 pesos</b> en 2026 (artículo 2556).',
          'Ante el SAT, y para iniciar solicitudes ante dependencias federales como el IMSS, la ley pide además <b>ratificar las firmas</b> ante la autoridad o un notario.',
          'Sirve para <b>una sola cosa</b>: escribe el trámite exacto y hasta cuándo vale.',
        ]))
        + p('Ojo: el Código Civil Federal rige los asuntos del <b>orden federal</b> (artículo 1o.). Entre particulares, manda el código civil de tu estado, que puede poner otros montos o reglas. Si es algo de valor, pregunta a un notario.') },

      { h2: 'Formato de carta poder simple para copiar', html: p('Copia este texto en Word, en Google Docs o a mano, y cambia lo que está entre corchetes. La ley no pide un formato fijo; este orden es consejo nuestro porque es lo que revisan en ventanilla: quién da el poder, a quién, para qué exactamente y quiénes firman.')
        + caja('Carta poder simple, lista para copiar', p('[Ciudad], [estado], a [día] de [mes] de [año].')
          + p('[Nombre de la institución, empresa o escuela]<br>Presente.')
          + p('Yo, <b>[tu nombre completo]</b>, mayor de edad, con domicilio en [calle, número, colonia, código postal, municipio y estado], me identifico con [credencial para votar / pasaporte] número [número o clave de elector].')
          + p('Otorgo poder simple a <b>[nombre completo de quien va por ti]</b>, quien se identifica con [credencial para votar / pasaporte] número [número], para que en mi nombre y representación <b>[trámite exacto: por ejemplo, «recoja mi certificado de bachillerato»]</b> ante [institución y lugar], y firme los acuses o recibos que hagan falta para ese trámite.')
          + p('Este poder es válido únicamente para el trámite descrito y hasta el [fecha límite].')
          + p('Otorgo el poder: ______________________ [tu nombre y firma]<br>Acepto el poder: ______________________ [nombre y firma de quien va por ti]<br>Testigo: ______________________ [nombre, domicilio y firma]<br>Testigo: ______________________ [nombre, domicilio y firma]')
          + p('Anexo: copia de la identificación de quien otorga, de quien acepta y de los dos testigos.'))
        + nota('Formato propio de Vorka Learn. Los dos testigos vienen del Código Civil Federal (artículos 2551 y 2556); las copias de identificación las piden casi todas las ventanillas, y el SAT las exige (Código Fiscal de la Federación, artículo 19).') },

      { h2: '¿Cómo se llena una carta poder simple?', html: tabla(['Parte', 'Qué poner', 'Error que hace que te la rechacen'], [
          ['Lugar y fecha', 'La ciudad donde la firmas y la fecha de ese día.', 'Dejarla sin fecha o con una fecha después del trámite.'],
          ['A quién va dirigida', 'La institución o escuela; si no la sabes, «A quien corresponda».', 'Dirigirla a otra oficina.'],
          ['Tus datos', 'Nombre completo como viene en tu INE, domicilio y número de identificación.', 'Usar apodos o un nombre que no coincide con tu identificación.'],
          ['Datos de quien va por ti', 'Su nombre completo como viene en su INE y su número de identificación.', 'Poner «mi mamá» o solo un nombre de pila.'],
          ['El trámite', 'Una frase concreta: qué va a hacer, qué va a recoger o entregar, y dónde.', 'Escribir «para todo tipo de trámites». Un poder general necesita escritura pública o firmas ratificadas (artículo 2555).'],
          ['Vigencia', 'Una fecha límite o «únicamente para este trámite».', 'No ponerla: queda abierta hasta que se termine el asunto o la revoques.'],
          ['Firmas', 'Las cuatro, con la misma firma de cada identificación.', 'Firmas distintas a las de la INE, o un testigo que es la misma persona que recibe el poder.'],
        ], 'Tabla propia de Vorka Learn; lo de los testigos y el poder general es del Código Civil Federal.')
        + p('Consejo nuestro: si la llenas a mano, letra de molde y sin tachaduras. Una corrección encima del nombre basta para que te la regresen.') },

      { h2: 'Ejemplo de carta poder simple llenada', html: ejemplo('Diego (nombre inventado) tiene 19 años. Su escuela le avisó que su certificado de bachillerato ya está listo, pero la ventanilla abre de 9:00 a 13:00 y él trabaja en ese horario. Su mamá lo va a recoger. Así queda su carta:',
          caja('Carta de Diego', p('León, Guanajuato, a 11 de enero de 2027.')
            + p('Control Escolar del [nombre de su bachillerato]<br>Presente.')
            + p('Yo, Diego Ramírez Soto, mayor de edad, con domicilio en calle Ejemplo 123, colonia Centro, C. P. 37000, León, Guanajuato, me identifico con credencial para votar con clave de elector [su clave].')
            + p('Otorgo poder simple a Laura Soto Pérez, quien se identifica con credencial para votar con clave de elector [su clave], para que en mi nombre y representación recoja mi certificado de terminación de estudios de bachillerato en la ventanilla de Control Escolar, y firme el acuse de entrega.')
            + p('Este poder es válido únicamente para el trámite descrito y hasta el 30 de enero de 2027.')
            + p('Firman: Diego Ramírez Soto (otorga), Laura Soto Pérez (acepta), y como testigos su tía y un vecino, cada uno con su domicilio.'))
          + p('Antes, Diego llamó a Control Escolar: le pidieron además copia de su INE y de la de su mamá. Ella recogió el certificado y le mandó foto del acuse por WhatsApp.'))
        + p('Fíjate: el trámite dice <b>qué documento y en qué ventanilla</b>, y la carta vence en unas semanas.') },

      { h2: '¿La carta poder necesita testigos? ¿Y notario?', html: p('Depende de para qué es y ante quién. Esto dice la ley:')
        + tabla(['Para qué la vas a usar', 'Qué pide la ley', 'Dónde lo dice'], [
          ['Un asunto concreto de hasta mil veces el salario mínimo (con la UMA 2026, unos <b>117,310 pesos</b>)', 'Escrito firmado ante <b>dos testigos</b>, sin ratificar firmas.', 'Código Civil Federal, artículo 2556'],
          ['Un poder general, un asunto de más de ese monto, o algo que debe constar en escritura pública (por ejemplo, firmar la escritura de una casa)', 'Escritura pública, o carta poder ante dos testigos con <b>firmas ratificadas</b> ante notario, juez o la autoridad que corresponda.', 'Código Civil Federal, artículo 2555'],
          ['Cualquier trámite ante el <b>SAT</b>', 'Escritura pública, o carta poder ante dos testigos con firmas ratificadas ante las autoridades fiscales, notario o fedatario público, más <b>copia de la identificación</b>.', 'Código Fiscal de la Federación, artículo 19'],
          ['Iniciar una solicitud ante una dependencia federal (por ejemplo, el IMSS)', 'Instrumento público, o carta poder ante dos testigos con firmas ratificadas ante la propia autoridad o un fedatario, o que vayas tú a declararlo en persona.', 'Ley Federal de Procedimiento Administrativo, artículo 19; el IMSS lo repite en sus trámites'],
          ['Darle seguimiento a un trámite federal que ya iniciaste: recibir notificaciones, gestiones', 'Basta un <b>escrito firmado</b> en el que autorizas a esa persona.', 'Ley Federal de Procedimiento Administrativo, artículo 19, tercer párrafo'],
          ['Paqueterías, bancos, escuelas y otras empresas', 'Cada una pone sus reglas.', 'Pregunta antes o revisa su página'],
        ])
        + p('Cómo sale la cifra: el Código Civil Federal habla de «salario mínimo», pero desde la reforma de 2016 esas referencias se entienden hechas a la <b>UMA</b>. La UMA vale <b>117.31 pesos diarios</b> desde el 1 de febrero de 2026 (INEGI), y 117.31 × 1,000 = 117,310 pesos. En febrero de 2027 cambia.')
        + caja('Qué significa ratificar', p('Que los cuatro firmantes vayan ante la autoridad o el notario a reconocer sus firmas. Consejo nuestro: pregunta antes en la oficina si ratifican ahí mismo y qué días.')) },

      { h2: 'Antes de mandar a alguien: ¿lo puedes hacer tú en línea?', html: p('Muchas veces sobra, porque el trámite ya se hace desde tu celular:')
        + ul([
          '<b>Constancia de vigencia de derechos del IMSS:</b> el IMSS dice que la puedes sacar en línea con tu CURP, tu NSS y un correo.',
          '<b>Constancia de situación fiscal, RFC y número de seguridad social:</b> te explicamos cómo sacarlos tú en ' + a(r(S.papeles), 'los papeles para tu primer empleo') + '.',
          '<b>Trámites del gobierno federal con cuenta única:</b> crea tu ' + a(r(S.llave), 'Llave MX') + ' una vez y la usas en varios portales.',
        ])
        + p('Consejo nuestro: no le des a nadie tu contraseña ni tu e.firma. Es mucho más arriesgado que una carta poder para una sola cosa.') },

      { h2: '¿Cuánto tiempo dura una carta poder?', html: p('La ley no le pone un plazo fijo. Según el artículo 2595 del Código Civil Federal, el poder <b>termina</b> cuando:')
        + ul([
          'Se acaba el trámite para el que la diste, o llega la fecha que escribiste.',
          'Tú la revocas, o la otra persona renuncia.',
          'Muere cualquiera de los dos. Por eso una carta poder <b>no sirve después del fallecimiento</b> de quien la firmó.',
        ])
        + p('Puedes revocarla <b>cuando quieras</b>, salvo casos especiales como cuando el poder es condición de un contrato (artículo 2596). Si la diste para tratar con una oficina o persona concreta, avísales por escrito que ya no vale: si no lo saben y actúan de buena fe, lo que haga el apoderado después te sigue obligando (artículo 2597). También puedes pedir que te regresen la carta (artículo 2598).')
        + p('Si la inscribiste en el registro de representantes del SAT, el Código Fiscal te da <b>5 días</b> para avisar que la revocaste; si no, lo que haga esa persona sigue surtiendo efectos.') },

      { h2: 'Lista antes de entregarla', html: caja('Revisa esto antes de que salga de tu casa', ul([
          'Nombres completos, igual que en cada INE.',
          'El trámite escrito en una frase concreta, con el lugar.',
          'Fecha de hoy y fecha límite.',
          'Cuatro firmas: tú, quien va por ti y dos testigos distintos de ustedes dos.',
          'Copia legible de las cuatro identificaciones, por si las piden.',
          'Quien va por ti lleva su identificación original.',
          'Si es SAT o una solicitud federal: ya preguntaste dónde y cuándo ratificar.',
          'Le tomaste foto a la carta firmada antes de entregarla.',
        ]))
        + nota('Lista propia de Vorka Learn.') },

      { h2: 'Errores comunes y qué hacer si te la rechazan', html: tabla(['Lo que pasa', 'Qué hacer'], [
          ['La llevaron al SAT sin ratificar.', 'Regresar con las cuatro personas a ratificar ante la autoridad fiscal o ir con un notario. O mejor: hazlo tú en línea si se puede.'],
          ['«Para todo tipo de trámites» y la rechazaron.', 'Haz una nueva con un solo trámite. Si de verdad necesitas un poder amplio, eso es con notario.'],
          ['La paquetería o el banco pide su propio formato.', 'Usa el suyo: en empresas privadas manda su regla. Pregúntalo antes de mandar a alguien.'],
        ], 'Consejo nuestro, con base en lo que piden el Código Civil Federal, el Código Fiscal y la Ley Federal de Procedimiento Administrativo.') },
    ],
    faq: [
      { p: '¿Qué es una carta poder simple?', r: 'Un escrito en el que autorizas a otra persona a hacer un trámite concreto en tu nombre, firmado por los dos y por dos testigos. En asuntos federales vale sin ratificar firmas hasta mil veces el salario mínimo (en UMA, unos 117,310 pesos en 2026).' },
      { p: '¿La carta poder simple necesita testigos?', r: 'Sí, dos (Código Civil Federal, artículos 2551 y 2556). Para el SAT y para iniciar solicitudes federales, además hay que ratificar las firmas ante la autoridad o un notario.' },
      { p: '¿Cuánto tiempo dura una carta poder simple?', r: 'La ley no le pone plazo fijo: termina al acabarse el trámite, al llegar la fecha que escribiste, si la revocas o si muere cualquiera de los dos (Código Civil Federal, artículo 2595).' },
      { p: '¿La carta poder tiene validez después del fallecimiento?', r: 'No. El poder termina por la muerte de quien lo da o de quien lo recibe (Código Civil Federal, artículo 2595, fracción III).' },
      { p: '¿Sirve una carta poder simple para trámites del SAT?', r: 'Solo con las firmas ratificadas ante las autoridades fiscales, un notario o un fedatario, y con copia de la identificación (Código Fiscal de la Federación, artículo 19).' },
      { p: '¿Cuánto cuesta una carta poder simple?', r: 'Nada: la escribes tú. Si la tienes que ratificar ante notario, el notario cobra por ese servicio; pregunta el costo antes de ir.' },
      { p: '¿Cómo hacer una carta poder para recoger un paquete?', r: 'Usa el mismo formato y en el trámite escribe el número de guía y la sucursal. Cada paquetería pone sus reglas: revisa su página antes.' },
    ],
    fuentes: [F.ccfMandato, F.lfpa19, F.cff19, F.imssVigencia, F.inegiUma2026, F.dofDesindexacion],
    relacionadas: [S.papeles, S.llave, S.correo],
  },
  // =============== 31. Carta de renuncia voluntaria (Clara) ===============
  // Revisada el 25 de diciembre de 2026: Ley Federal del Trabajo (texto vigente, reforma DOF 14-05-2026: artículos 32, 33,
  // 53, fracción I; 79, 80, 87, 132, fracción VIII; 162, fracción III; 209, fracción IV; 342 y 516); Ley del Seguro Social
  // (texto vigente, reforma DOF 15-01-2026: artículos 15, fracción I, y 109); PROFEDET, «¿Qué hacer si te despiden?» (26 de
  // septiembre de 2025: no firmes una carta de renuncia ni hojas en blanco si te despiden; nadie te puede presionar a
  // renunciar; servicios gratuitos), y PROFEDET sobre el aguinaldo (teléfonos). La LFT no fija un plazo de aviso para que la
  // persona trabajadora renuncie, salvo el trabajo del hogar (8 días, artículo 342) y los buques (72 horas, artículo 209); se
  // revisó el texto completo buscando «aviso» y «anticipación». Las cartas, el orden de los pasos, la tabla de cuánto avisar y
  // la lista de revisión son consejo nuestro y se dicen así. No calcula el finiquito: solo dice qué conceptos marca la ley.
  {
    slug: S.renuncia, llamado: 'claraRenuncia', actualizado: '2026-12-25', actualizadoTxt: 'diciembre de 2026',
    titulo: 'Carta de renuncia voluntaria: ejemplo y cuántos días avisar',
    descripcion: 'Copia el ejemplo de carta de renuncia voluntaria, entrégala con acuse de recibido y sal sin firmar nada que te quite lo que te deben.',
    h1: 'Carta de renuncia voluntaria: ejemplo para copiar, cuántos días avisar y cómo entregarla',
    lead: 'Una carta de renuncia voluntaria solo necesita <b>tus datos, tu puesto, la fecha de tu último día y tu firma</b>. En México la Ley Federal del Trabajo no te obliga a avisar con un número de días, aunque avisar con tiempo te cuida las referencias. Abajo tienes la carta lista para copiar, una versión corta, el correo y lo que debes revisar antes de firmar cualquier otro papel.',
    secciones: [
      { h2: '¿Cómo hacer una carta de renuncia voluntaria?', html: caja('Lo esencial', ul([
          'La carta lleva <b>lugar y fecha, a quién va, tu nombre, tu puesto, la palabra «renuncia voluntaria», tu último día y tu firma</b>. Con eso basta.',
          'No tienes que explicar por qué te vas. Si quieres dar un motivo, que sea de una línea.',
          'Imprime <b>dos copias</b>: una se queda en la empresa y en la otra te firman de recibido.',
          '<b>No escribas</b> que «no te deben nada» ni que «no te reservas ninguna acción». Tu finiquito todavía no te lo pagan.',
        ]))
        + p('Estos pasos son consejo nuestro. Te toman una tarde:')
        + ol([
          ['Elige tu último día', 'Cuenta hacia adelante desde el día que vas a entregar la carta. Abajo hay una tabla para decidir cuántos días dar.'],
          ['Llena la carta', 'Copia el ejemplo, cambia lo que está entre corchetes y revisa que tu nombre y tu puesto estén escritos igual que en tu recibo de nómina.'],
          ['Avisa primero en persona', 'Pide 10 minutos a tu jefa o jefe y díselo tú. Que no se entere por recursos humanos ni por un compañero.'],
          ['Entrega la carta con acuse', 'Ese mismo día, a tu jefe o a recursos humanos. Que firmen tu copia con nombre, fecha y, si hay, sello.'],
          ['Pide por escrito tu finiquito y tu constancia', 'Pregunta qué día te pagan y pide tu constancia de servicios. Abajo está qué revisar.'],
        ]) },

      { h2: 'Ejemplo de carta de renuncia voluntaria para copiar', html: p('Este formato es consejo nuestro. Sirve para empresa, tienda, oficina o fábrica. Cambia lo que está entre corchetes y borra los corchetes:')
        + caja('Carta de renuncia voluntaria (formal)', [
          '[Ciudad], [Estado], a [día] de [mes] de [año].',
          '[Nombre de la empresa o razón social]<br>Atención: [nombre de tu jefa o jefe, o de Recursos Humanos]<br>[Puesto de esa persona]',
          'Presente.',
          'Por medio de la presente, yo, [tu nombre completo], con el puesto de [tu puesto] en el área de [área], presento mi <b>renuncia voluntaria</b> a mi empleo. Mi último día de trabajo será el [día] de [mes] de [año].',
          'Agradezco la oportunidad de haber trabajado con ustedes y lo aprendido en este tiempo. Durante estos días entregaré mis pendientes, equipo y accesos a quien me indiquen.',
          'Solicito que me informen la fecha de pago de mi finiquito y que me entreguen la constancia de mis servicios.',
          'Atentamente,',
          '______________________<br>[Tu nombre completo]<br>[Tu número de empleado, si tienes]<br>[Tu teléfono o correo]',
        ].map(p).join(''))
        + p('Si quieres algo más corto, también vale. Esta es la <b>carta de renuncia sencilla</b>:')
        + caja('Carta de renuncia sencilla y corta', [
          '[Ciudad], a [día] de [mes] de [año].',
          'A [nombre de la empresa]:',
          'Yo, [tu nombre completo], [tu puesto], presento mi renuncia voluntaria a mi empleo. Mi último día de trabajo será el [día] de [mes] de [año].',
          'Atentamente,<br>______________________<br>[Tu nombre completo]',
        ].map(p).join(''))
        + p('Frases para ajustar el segundo párrafo, según tu caso:')
        + tabla(['Si quieres…', 'Escribe'], [
          ['Dar un motivo personal', '«Tomo esta decisión por motivos personales.»'],
          ['Irte con buena relación', '«Me llevo un buen recuerdo del equipo y quedo a sus órdenes para cualquier duda sobre mis pendientes.»'],
          ['Salir el mismo día', '«Mi renuncia es efectiva a partir de hoy, [fecha].»'],
          ['Dejar la puerta abierta', '«Me gustaría seguir en contacto y, si es posible, contar con ustedes como referencia laboral.»'],
        ], 'Consejo nuestro.') },

      { h2: '¿Con cuántos días de anticipación se entrega la carta de renuncia?', html: p('La Ley Federal del Trabajo <b>no fija un plazo de aviso</b> para que la persona trabajadora renuncie. Hay dos excepciones: las <b>trabajadoras y trabajadores del hogar</b> deben avisar con <b>8 días de anticipación</b> (artículo 342), y en los buques el aviso es de <b>72 horas</b> en contratos por tiempo indeterminado (artículo 209).')
        + p('Revisa tu contrato: si pide un aviso, lo mejor es cumplirlo. Si no lo cumples, la ley dice que el incumplimiento de la persona trabajadora solo da lugar a responsabilidad civil y que <b>nunca se puede hacer coacción sobre su persona</b> (artículo 32): nadie te puede obligar a seguir yendo.')
        + p('Más allá de la ley, avisar con tiempo te deja una buena referencia. Esta tabla es consejo nuestro:')
        + tabla(['Tu situación', 'Cuánto avisar'], [
          ['Trabajo de medio tiempo, por turnos o de temporada', 'Una semana.'],
          ['Puesto de tiempo completo con pendientes que entregar', 'Dos semanas.'],
          ['Llevas un equipo, un proyecto o clientes a tu cargo', 'De dos a cuatro semanas, si puedes.'],
          ['Ya empiezas en otro lado el lunes', 'Lo que te quede, y dilo de frente: «Me surgió una oportunidad que empieza el [fecha]».'],
          ['Hay acoso, malos tratos o riesgo para ti', 'Puedes salir el mismo día. Antes, llama a la PROFEDET para cuidar tus derechos.'],
        ], 'Consejo nuestro, salvo el trabajo del hogar (8 días por ley).') },

      { h2: '¿Cómo entregar la carta de renuncia y que te firmen de recibido?', html: p('El acuse de recibido es tu prueba de qué día renunciaste y cuál fue tu último día. Estos pasos son consejo nuestro:')
        + ol([
          ['Lleva dos copias firmadas', 'Una para la empresa y otra para ti.'],
          ['Pide la firma en tu copia', 'Que escriban «Recibí original», su nombre, su puesto, la fecha y la hora. Si la empresa tiene sello, que lo pongan.'],
          ['Si no te la quieren firmar', 'Manda ese mismo día la carta en PDF por correo a tu jefe y a recursos humanos, y guarda el correo enviado y cualquier respuesta.'],
          ['Saca foto de tu acuse', 'Guárdala en tu celular y en tu correo. El papel se pierde.'],
        ])
        + p('Si renuncias por correo, usa este texto. Para el asunto y el saludo, te sirve ' + a(r(S.correo), 'la guía del correo formal') + ':')
        + correo('Correo para entregar tu carta de renuncia', 'Renuncia voluntaria – [tu nombre completo]', [
          'Hola, [nombre]:',
          'Como platicamos hoy, te comparto en el archivo adjunto mi carta de renuncia voluntaria. Mi último día de trabajo será el [día] de [mes].',
          'Antes de irme dejo lista la entrega de [pendientes]. ¿Me confirmas, por favor, que la recibiste y qué día se paga mi finiquito?',
          'Gracias por todo.',
          'Saludos,<br>[Nombre completo]<br>[Puesto]',
        ]) },

      { h2: '¿Si renuncio me dan finiquito?', html: p('Sí. Renunciar no te quita lo que ya ganaste. La ley dice que es <b>nula la renuncia a los salarios devengados y demás prestaciones</b> que deriven de tu trabajo, la llames como la llames (Ley Federal del Trabajo, artículo 33). Al irte, la ley marca estos conceptos:')
        + tabla(['Concepto', 'Qué dice la ley'], [
          ['Días trabajados que no te han pagado', 'Es salario devengado: te lo deben (artículo 33).'],
          ['Aguinaldo proporcional', 'Si no cumpliste el año, te toca la parte proporcional al tiempo que trabajaste (artículo 87).'],
          ['Vacaciones no tomadas', 'Si te vas antes de cumplir el año de servicios, te toca una remuneración proporcional al tiempo trabajado (artículo 79).'],
          ['Prima vacacional', 'Es de al menos <b>25 %</b> sobre el salario de tus vacaciones (artículo 80).'],
          ['Prima de antigüedad', 'Al renunciar, solo si cumpliste <b>15 años de servicios</b> o más (artículo 162, fracción III).'],
        ], 'Ley Federal del Trabajo, texto vigente con reforma del DOF del 14 de mayo de 2026.')
        + p('Esta guía no hace la cuenta de tu caso. Para entender cómo se calculan dos de esos conceptos, revisa ' + a(r(S.vacaciones), 'cuántos días de vacaciones te tocan') + ' y ' + a('/learn/finanzas/aguinaldo-cuanto-te-toca/', 'cuánto aguinaldo te toca') + '. Pide que te den el desglose por escrito y, si algo no cuadra, la <b>PROFEDET</b> revisa tu caso gratis: 800 911 7877 y 800 717 2942.')
        + p('Tienes <b>un año</b> para reclamar, contado a partir del día siguiente a que la obligación sea exigible (artículo 516). No lo dejes para el último mes.') },

      { h2: '¿Qué pasa con mi seguro del IMSS si renuncio?', html: p('La empresa tiene que avisar tu <b>baja</b> al IMSS en un plazo no mayor de <b>cinco días hábiles</b> (Ley del Seguro Social, artículo 15, fracción I). Desde ahí deja de pagar tus cuotas.')
        + p('Si cotizaste al menos <b>8 semanas seguidas</b> justo antes de quedarte sin trabajo, conservas durante las <b>8 semanas siguientes</b> la atención médica, de maternidad, quirúrgica, farmacéutica y hospitalaria, para ti y tus beneficiarios (Ley del Seguro Social, artículo 109). Si tienes una cita o un tratamiento, agéndalo dentro de ese tiempo.')
        + caja('Antes de tu último día, pide y revisa', ul([
          '<b>Constancia de servicios:</b> la empresa debe entregártela dentro de los <b>3 días</b> siguientes a que la pidas o a que te separes (Ley Federal del Trabajo, artículo 132, fracción VIII). Sirve para tu siguiente trabajo.',
          '<b>Tus últimos recibos de nómina</b> descargados, por si luego necesitas comprobar tu sueldo.',
          '<b>El desglose de tu finiquito</b> por escrito, antes de firmar de recibido.',
          '<b>Tus cosas personales y tus contraseñas</b>: entrega lo de la empresa y llévate lo tuyo.',
        ])) },

      { h2: '¿Qué hacer si te obligan a firmar una renuncia?', html: p('Si en realidad te están corriendo, la PROFEDET es clara: <b>no firmes una carta de renuncia, no firmes hojas en blanco y nadie te puede presionar a renunciar</b>. Una renuncia firmada cuando te despidieron te puede complicar reclamar lo que te toca por un despido.')
        + ol([
          ['No firmes en el momento', 'Di: «Necesito revisarlo con calma». Pide copia de lo que te quieren dar a firmar.'],
          ['Anota todo', 'Fecha, hora, quién te lo pidió y qué te dijeron. Guarda mensajes, correos y recibos de nómina.'],
          ['Llama a la PROFEDET', '800 911 7877 o 800 717 2942. Sus servicios son gratuitos; nadie te puede cobrar por su asesoría.'],
        ])
        + p('Y si sí te quieres ir, revisa también los errores que más cuestan:')
        + tabla(['Error', 'Qué hacer en su lugar'], [
          ['Copiar un formato de internet que dice «no se me adeuda cantidad alguna».', 'Quita esa frase. Escribe solo que renuncias y tu último día.'],
          ['Entregar la carta sin copia.', 'Lleva dos y que firmen la tuya de recibido.'],
          ['Firmar el recibo del finiquito sin leer el desglose.', 'Revisa cada concepto y pide copia antes de firmar.'],
          ['Renunciar sin otro ingreso ni ahorro.', 'Si puedes, consigue el trabajo nuevo antes. Para prepararte, lee ' + a(r(S.entrevista), 'la guía de la entrevista de trabajo') + '.'],
          ['Irte de un día para otro sin decir nada.', 'Aunque la ley no fije días, avisa en persona: es tu referencia para el siguiente empleo.'],
        ], 'Consejo nuestro.') },
    ],
    faq: [
      { p: '¿Qué debe decir una carta de renuncia voluntaria?', r: 'Lugar y fecha, a quién va dirigida, tu nombre completo, tu puesto, que presentas tu renuncia voluntaria, la fecha de tu último día de trabajo y tu firma. El motivo es opcional. Evita frases como «no se me adeuda cantidad alguna» antes de que te paguen el finiquito.' },
      { p: '¿Con cuántos días de anticipación se entrega la carta de renuncia?', r: 'La Ley Federal del Trabajo no fija un plazo general para que la persona trabajadora avise que renuncia. Las excepciones son el trabajo del hogar, con 8 días (artículo 342), y los buques, con 72 horas en contratos por tiempo indeterminado (artículo 209). Revisa tu contrato y, como consejo, avisa con una o dos semanas.' },
      { p: '¿Puedo renunciar a un trabajo de un día para otro?', r: 'Sí. Fuera del trabajo del hogar y de los buques, la ley no fija días de aviso, y nadie te puede obligar a seguir trabajando (Ley Federal del Trabajo, artículo 32). Si tu contrato pide aviso, conviene cumplirlo.' },
      { p: '¿Si renuncio me tienen que pagar finiquito?', r: 'Sí. Al renunciar te deben los días trabajados que no te han pagado, el aguinaldo y las vacaciones proporcionales con su prima vacacional, y la prima de antigüedad si cumpliste 15 años o más (Ley Federal del Trabajo, artículos 33, 79, 80, 87 y 162). Tienes un año para reclamar.' },
      { p: '¿Qué hago si no me quieren firmar de recibido la carta de renuncia?', r: 'Mándala ese mismo día en PDF por correo a tu jefe y a recursos humanos, y guarda el correo enviado y cualquier respuesta. Así tienes prueba de la fecha en que renunciaste.' },
      { p: '¿Es obligatorio hacer una carta de renuncia?', r: 'La Ley Federal del Trabajo no exige un formato para renunciar, pero la carta con acuse de recibido es tu prueba de que renunciaste y de cuál fue tu último día. Por eso conviene hacerla siempre.' },
    ],
    fuentes: [F.lftRenuncia, F.lssRenuncia, F.profedetDespido, F.profedet],
    relacionadas: [S.correo, S.vacaciones, S.entrevista],
  },
  // =============== 31. Salario mínimo (Clara) ===============
  // Revisada el 25 de diciembre de 2026: Resolución del Consejo de Representantes de la CONASAMI publicada en el DOF el 21 de
  // diciembre de 2026 (resolutivos primero a octavo: zonas, 348.12 y 462.91 pesos diarios, MIR de 11.83 pesos, mensual =
  // diario × 365 ÷ 12, el mínimo no se fracciona por hora, cálculo de horas extra y salarios profesionales); tabla de salarios
  // mínimos 2027 de la CONASAMI (61 oficios; municipios de la Zona Libre de la Frontera Norte); boletín 09/2026 de la CONASAMI;
  // LFT vigente (reforma DOF 14-05-2026: artículos 69, 83, 85, 87, 90, 97 y 516); LISR vigente (reforma DOF 13-11-2026,
  // artículo 96) y LSS vigente (reforma DOF 15-01-2026, artículo 36). Las cifras semanales, quincenales, por hora y de
  // aguinaldo son multiplicaciones nuestras sobre el monto diario oficial y se dicen así. El ejemplo, los pasos y el mensaje
  // son consejo nuestro. Caduca: diciembre de 2027, cuando la CONASAMI publique los montos de 2028.
  {
    slug: S.salario, llamado: 'claraAumento', actualizado: '2026-12-30', actualizadoTxt: 'diciembre de 2026',
    titulo: 'Salario mínimo 2027 por semana: $2,436.84 (y diario y mes)',
    descripcion: 'Por semana son $2,436.84; por día, $348.12; por quincena, $5,221.80, y por mes, $10,588.65. También en la frontera, por oficio y si te pagan menos.',
    h1: 'Salario mínimo 2027 en México: cuánto es por semana, por día y al mes',
    lead: 'El salario mínimo 2027 es de <b>$2,436.84 por semana</b>, <b>$348.12 por día</b> y <b>$10,588.65 al mes</b> desde el <b>1 de enero</b>. En los municipios de la frontera norte son <b>$3,240.37</b> por semana y <b>$462.91</b> por día. Abajo tienes la tabla para tu forma de pago, el mínimo de tu oficio, por qué no te deben descontar ISR ni IMSS y qué hacer si te pagan menos.',
    secciones: [
      { h2: '¿Cuánto es el salario mínimo 2027 en México?', html: caja('Lo esencial', ul([
          'Por semana: <b>$2,436.84</b> (7 días, con tu descanso pagado).',
          'Por día: <b>$348.12</b>, 10.5 % más que los $315.04 de 2026.',
          'En la Zona Libre de la Frontera Norte: <b>$462.91 diarios</b>, 5 % más que en 2026.',
          'Si tu oficio está en la lista de <b>61 salarios mínimos profesionales</b>, te toca un poco más. Abajo está la tabla.',
          'Si solo ganas el mínimo, <b>no te retienen ISR</b> y tu patrón paga tu cuota del IMSS: lo que dice tu contrato es lo que te llega.',
        ]))
        + p('Lo fijó la Comisión Nacional de los Salarios Mínimos (CONASAMI) y se publicó en el Diario Oficial de la Federación el <b>21 de diciembre de 2026</b>. Aplica a los días trabajados desde el <b>1 de enero de 2027</b>.')
        + p('La CONASAMI publica el monto diario y el mensual. El semanal y el quincenal son multiplicaciones nuestras: la semana cuenta 7 días porque tu día de descanso también se paga (Ley Federal del Trabajo, artículo 69).')
        + tabla(['Forma de pago', 'Zona general (casi todo el país)', 'Frontera norte'], [
          ['Por día', '<b>$348.12</b>', '<b>$462.91</b>'],
          ['Por semana (7 días)', '<b>$2,436.84</b>', '<b>$3,240.37</b>'],
          ['Por quincena (15 días)', '<b>$5,221.80</b>', '<b>$6,943.65</b>'],
          ['Por mes (oficial)', '<b>$10,588.65</b>', '<b>$14,080.18</b>'],
        ], 'Diario y mensual: resolución de la CONASAMI, DOF del 21 de diciembre de 2026 (mensual = diario × 365 ÷ 12). Semana y quincena: cálculo nuestro sobre el monto diario.') },

      { h2: '¿Cuánto es el salario mínimo en la frontera?', html: p('El mínimo de <b>$462.91</b> aplica solo en los municipios de la <b>Zona Libre de la Frontera Norte</b> que lista la CONASAMI. Todo lo demás, incluidos la Ciudad de México, Monterrey, Guadalajara y todo Guanajuato (Celaya, León, Irapuato), es zona general con <b>$348.12</b>.')
        + tabla(['Estado', 'Municipios con el salario mínimo de la frontera'], [
          ['Baja California', 'Ensenada, Playas de Rosarito, Mexicali, Tecate, Tijuana, San Quintín y San Felipe'],
          ['Sonora', 'San Luis Río Colorado, Puerto Peñasco, General Plutarco Elías Calles, Caborca, Altar, Sáric, Nogales, Santa Cruz, Cananea, Naco y Agua Prieta'],
          ['Chihuahua', 'Janos, Ascensión, Juárez, Práxedis G. Guerrero, Guadalupe, Coyame del Sotol, Ojinaga y Manuel Benavides'],
          ['Coahuila', 'Ocampo, Acuña, Zaragoza, Jiménez, Piedras Negras, Nava, Guerrero e Hidalgo'],
          ['Nuevo León', 'Anáhuac'],
          ['Tamaulipas', 'Nuevo Laredo, Guerrero, Mier, Miguel Alemán, Camargo, Gustavo Díaz Ordaz, Reynosa, Río Bravo, Valle Hermoso y Matamoros'],
        ], 'Resolución de la CONASAMI, DOF del 21 de diciembre de 2026, resolutivo primero.') },

      { h2: 'Salario mínimo profesional 2027: ¿tu oficio gana más?', html: p('Para <b>61 oficios</b> hay un mínimo propio, más alto que el general. Si tu trabajo es uno de estos, ese es tu piso. Estos son algunos de los que más se ven en primeros empleos:')
        + tabla(['Oficio', 'Mínimo diario en zona general', 'Por semana (cálculo nuestro)'], [
          ['Empleado(a) de góndola, anaquel o sección en tienda de autoservicio', '$353.95', '$2,477.65'],
          ['Recamarero(a) en hoteles, moteles y hospedaje', '$353.95', '$2,477.65'],
          ['Dependiente(a) de mostrador en farmacias', '$354.99', '$2,484.93'],
          ['Costurero(a) en confección de ropa en talleres o fábricas', '$360.65', '$2,524.55'],
          ['Gasolinero(a), oficial', '$360.65', '$2,524.55'],
          ['Cajero(a) de máquina registradora', '$361.16', '$2,528.12'],
          ['Peluquero(a) y cultor(a) de belleza', '$377.27', '$2,640.89'],
          ['Trabajador(a) del hogar', '$378.43', '$2,649.01'],
          ['Cocinero(a) mayor en restaurantes y fondas', '$406.70', '$2,846.90'],
          ['Secretario(a) auxiliar', '$413.93', '$2,897.51'],
          ['Mecánico(a) en reparación de automóviles, oficial', '$414.76', '$2,903.32'],
        ], 'Tabla de salarios mínimos 2027 de la CONASAMI. En la frontera norte, todos estos oficios tienen el mínimo de $462.91.')
        + p('Revisa la <b>tabla completa de los 61 oficios</b> en la página de la CONASAMI (la liga está en las fuentes). La resolución describe qué hace cada oficio. Consejo nuestro: compara lo que tú haces con esa descripción, no con el nombre de tu puesto.') },

      { h2: '¿Cuánto es el salario mínimo por hora?', html: p('Aquí está la trampa más común. La CONASAMI dice que el salario mínimo <b>no puede ser fraccionado por hora</b> para pagar jornadas más cortas que la máxima legal. Y la Ley Federal del Trabajo dice que si te pagan por hora, lo que ganes <b>en ningún caso será inferior al que corresponda a una jornada diaria</b> (artículo 83).')
        + p('En palabras simples: si trabajas 4 horas en un día, según la CONASAMI ese día no te pueden pagar menos de $348.12.')
        + p('La hora sí se calcula para pagar las <b>horas extra</b>: se divide el mínimo diario entre las horas de tu jornada (8 si es de día) y se paga al doble.')
        + tabla(['Concepto', 'Zona general', 'Frontera norte'], [
          ['Valor de una hora normal (jornada de día, 8 horas)', '$43.52', '$57.86'],
          ['Hora extra al doble', '<b>$87.03</b>', '<b>$115.73</b>'],
        ], 'Regla de la resolución de la CONASAMI (resolutivo quinto). Las cifras son cálculo nuestro, redondeadas al centavo.')
        + p(`En 2027 la jornada máxima baja a 46 horas a la semana sin que te puedan bajar el sueldo. Qué cambia en tu horario y en las horas extra está en ${a(r(S.jornada), 'la guía de la jornada laboral de 40 horas')}.`) },

      { h2: 'Salario mínimo neto: ¿cuánto te descuentan?', html: p('Si en el mes solo ganas un salario mínimo, la ley te protege por dos lados:')
        + ul([
          '<b>ISR:</b> no se efectúa retención a quien en el mes únicamente percibe un salario mínimo general de su zona (Ley del ISR, artículo 96).',
          '<b>IMSS:</b> el patrón paga íntegra la cuota que le tocaría al trabajador cuando este gana el salario mínimo (Ley del Seguro Social, artículo 36).',
        ])
        + p('Además, la Ley Federal del Trabajo dice que el salario mínimo <b>no puede tener descuentos</b>, salvo cuatro casos (artículo 97):')
        + tabla(['Descuento permitido', 'Tope'], [
          ['Pensión alimenticia ordenada por un juez', 'Lo que fije la autoridad'],
          ['Renta de una habitación que te da tu patrón', '10 % del salario'],
          ['Crédito o renta del Infonavit que aceptaste', '20 % para préstamos y 30 % para rentas'],
          ['Crédito Fonacot que aceptaste', '10 % del salario'],
        ], 'Ley Federal del Trabajo, artículo 97, texto vigente.')
        + p(`Uniformes, faltantes de caja, «la comida» o «el gafete» no están en esa lista. Si ganas más que el mínimo y quieres entender cada línea de tu recibo, revisa ${a('/learn/finanzas/cuanto-me-descuentan-de-isr/', 'cuánto te descuentan de ISR e IMSS')}.`) },

      { h2: '¿Cómo saber si me pagan el salario mínimo?', html: p('Te toma 10 minutos con tu último recibo o con lo que te depositaron. Estos pasos son consejo nuestro:')
        + ol([
          ['Ubica tu zona', 'Busca tu municipio en la tabla de la frontera. Si no está, tu piso es $348.12 por día.'],
          ['Busca tu oficio', 'Si aparece en la tabla de salarios profesionales, usa ese monto en lugar del general.'],
          ['Convierte tu pago a pago por día', 'Divide lo que te pagan entre los días que cubre: 7 si es semanal, 15 si es quincenal. Usa lo que te pagan <b>antes</b> de los descuentos que sí permite la ley (los de la tabla de arriba).'],
          ['Compara', 'Si tu pago por día es menor que el mínimo de tu zona u oficio, te están pagando de menos desde el 1 de enero.'],
          ['Guarda la prueba', 'Foto del recibo, del depósito o del sobre, con fecha. La vas a necesitar si reclamas.'],
        ])
        + ejemplo('Dani tiene 19 años, acomoda producto en un supermercado de Celaya y le pagan $2,300 a la semana. ¿Está bien?', ul([
          'Su trabajo es el de <b>empleada de góndola en tienda de autoservicio</b>: su mínimo profesional en 2027 es $353.95 diarios.',
          'Por semana: $353.95 × 7 = <b>$2,477.65</b>.',
          'Le pagan $2,300: le faltan <b>$177.65 cada semana</b>, más de $9,200 en un año.',
          'Si solo hubiera revisado el mínimo general ($2,436.84), también le faltaría dinero, pero menos. Por eso conviene buscar tu oficio.',
        ]))
        + p(`El mínimo también cambia tu aguinaldo: con 15 días de salario mínimo, que es lo menos que marca la ley (artículo 87), son <b>$5,221.80</b> en zona general por un año completo. La cuenta paso a paso está en ${a('/learn/finanzas/aguinaldo-cuanto-te-toca/', 'cuánto aguinaldo te toca')}.`) },

      { h2: '¿Qué hacer si me pagan menos del salario mínimo?', html: p('La ley dice que el salario <b>nunca puede ser menor</b> al mínimo (Ley Federal del Trabajo, artículo 85). Estos pasos son consejo nuestro:')
        + ol([
          ['Pregunta primero, por escrito', 'Muchas empresas tardan una o dos semanas en ajustar la nómina. Manda el mensaje de abajo y guarda la respuesta.'],
          ['Si no lo corrigen, llama a la PROFEDET', 'La Procuraduría Federal de la Defensa del Trabajo te orienta y te representa gratis: 800 911 7877 y 800 717 2942. Nadie te puede cobrar por su asesoría.'],
          ['No dejes pasar el año', 'Tienes <b>un año</b> para reclamar, contado desde el día siguiente a que te debían pagar (artículo 516).'],
        ])
        + caja('Mensaje para pedir el ajuste (cópialo y cambia lo que está entre corchetes)', [
          'Hola, [nombre]. Una duda sobre mi pago de la semana del [fecha]:',
          'Me depositaron $[monto] por [7 o 15] días. Desde el 1 de enero de 2027 el salario mínimo [general / de mi oficio, «nombre del oficio»] es de $[monto diario] diarios según la CONASAMI, o sea $[monto por semana o quincena].',
          '¿Me pueden confirmar cuándo se ajusta y si me pagan la diferencia de los días que ya trabajé? Gracias.',
        ].map(p).join(''))
        + tabla(['Error', 'Qué hacer en su lugar'], [
          ['Dar por bueno «te pago por horas» cuando trabajas menos de 8.', 'Según la CONASAMI, el mínimo no se fracciona por hora: tu día vale al menos $348.12.'],
          ['Comparar contra el mínimo general cuando tu oficio tiene uno más alto.', 'Busca tu oficio en la tabla antes de sacar cuentas.'],
          ['Aceptar descuentos por uniforme, faltantes o comida sobre el mínimo.', 'Pide por escrito de qué es cada descuento y compáralo con los cuatro que permite la ley.'],
          ['Esperar meses a ver si lo corrigen.', 'Pregunta en la primera semana de enero y guarda cada recibo.'],
        ], 'Consejo nuestro, con base en la resolución de la CONASAMI y la Ley Federal del Trabajo.') },
    ],
    faq: [
      { p: '¿Cuánto es el salario mínimo 2027 en México?', r: 'Es de $348.12 diarios en la zona general y de $462.91 en la Zona Libre de la Frontera Norte, desde el 1 de enero de 2027. Al mes, según la CONASAMI, son $10,588.65 y $14,080.18.' },
      { p: '¿Cuánto es el salario mínimo semanal 2027?', r: 'Por 7 días, que incluyen tu día de descanso pagado, son $2,436.84 en la zona general y $3,240.37 en la frontera norte. Es una multiplicación sobre el monto diario oficial.' },
      { p: '¿Cuánto es el salario mínimo quincenal 2027?', r: 'Por 15 días son $5,221.80 en la zona general y $6,943.65 en la frontera norte, calculado sobre el monto diario oficial.' },
      { p: '¿Cuánto subió el salario mínimo 2027?', r: 'Un 10.5 % en la zona general, de $315.04 a $348.12 diarios, y un 5 % en la frontera norte, de $440.87 a $462.91. Lo publicó la CONASAMI en el DOF el 21 de diciembre de 2026.' },
      { p: '¿Cuánto es el salario mínimo por hora en México?', r: 'La CONASAMI dice que el salario mínimo no se puede fraccionar por hora para pagar jornadas más cortas: si te pagan por hora, lo de un día no puede ser menor a un salario mínimo diario (LFT, artículo 83). Para horas extra de día, la hora vale $43.52 y la extra $87.03.' },
      { p: '¿Al salario mínimo le descuentan ISR?', r: 'No, si en el mes solo ganas un salario mínimo (Ley del ISR, artículo 96). Tampoco pagas tu cuota del IMSS: la paga tu patrón (Ley del Seguro Social, artículo 36).' },
    ],
    fuentes: [F.conasamiDof2027, F.conasamiTabla2027, F.conasami2027, F.lftSalario, F.lisrSalario, F.lssSalario, F.profedet],
    relacionadas: [S.jornada, S.aumento, S.papeles],
  },
  // =============== 33. Cómo dejar de vapear (siguiente paso: la rutina de ejercicio en casa) ===============
  // Revisada el 26 de diciembre de 2026 contra: OMS, «Abandone el tabaco hoy» (campaña del Día Mundial Sin Tabaco 2026:
  // fecha hoy o en las próximas dos semanas, deshacerse de dispositivos y líquidos, equipo de apoyo, desencadenantes,
  // síntomas que alcanzan su punto álgido en la primera semana, respirar/caminar/beber agua, apoyo profesional y líneas,
  // evitar lugares donde se vapea, hitos de 24 horas, 3 días, 1 semana y 1 mes, recaer es común y dejarlo es un proceso);
  // CDC, 7 síntomas comunes de abstinencia (12 de septiembre de 2023: qué hacer con cada uno; nervios los primeros días o
  // semanas; consultar si el ánimo no mejora en un par de semanas); CDC, Vaping and Quitting (15 de mayo de 2024: se
  // estudia cómo ayudar a dejar de vapear; probablemente parecido a dejar de fumar; el médico puede sugerir medicamentos;
  // la FDA no aprobó ningún cigarrillo electrónico para dejar de fumar; usar ambos no protege la salud); CDC, Acerca de
  // los cigarrillos electrónicos (nicotina altamente adictiva; cerebro en desarrollo hasta los 20 a 25 años; productos con
  // «0 % de nicotina» que sí la tienen; metales pesados y otras sustancias en el aerosol); CONASAMA, Línea de la Vida
  // (gratuita, 24 horas, 365 días, apoya para dejar de fumar); IMSS, boletín 321/2026 (servicios en las UMF, incluidos
  // los terapéuticos para la cesación); Ley General de Salud vigente (reforma DOF 15-01-2026, artículos 282 Ter a 282
  // Quinquies: prohibida la venta; el consumo y la posesión personal quedan exceptuados). El plan de 14 días, las tablas
  // de momentos y de errores, el mensaje, la tarjeta y el ejemplo de Diego son consejo nuestro y la guía lo dice.
  // No da diagnósticos ni recomienda medicamentos: eso se lo deja al médico.
  {
    slug: S.vapear, llamado: 'vapearEjercicio', actualizado: '2026-12-26', actualizadoTxt: 'diciembre de 2026',
    titulo: 'Cómo dejar de vapear: plan de 14 días y ayuda gratis',
    descripcion: 'Elige tu día para dejar el vape, prepárate en 14 días, aguanta las ganas y la ansiedad de la primera semana y sabe dónde pedir ayuda gratis en México.',
    h1: 'Cómo dejar de vapear: plan de 14 días, qué vas a sentir y dónde pedir ayuda gratis',
    lead: 'Para dejar de vapear, elige <b>un día para dejarlo por completo, hoy o en las próximas dos semanas</b>, como recomienda la OMS, y usa esos días para prepararte: saber en qué momentos vapeas, tener un plan para cada uno y avisarle a quien te va a echar la mano. Las ganas pegan más fuerte la <b>primera semana</b> y luego bajan. Abajo tienes el plan día por día, qué hacer con cada síntoma y un número gratuito que contesta a cualquier hora.',
    secciones: [
      { h2: '¿Cómo dejar de vapear para siempre?', html: caja('Lo esencial', ul([
          'Pon fecha: tu <b>Día D</b> es hoy o, como máximo, en <b>14 días</b>. Ese día dejas el vape por completo (OMS).',
          'Las ganas, la irritabilidad y la falta de concentración llegan a su punto más alto en la <b>primera semana</b> y después disminuyen (OMS). Los CDC lo dicen así: las ganas <b>siempre pasan</b>.',
          'La <b>Línea de la Vida, 800 911 2000</b>, es gratuita, atiende las 24 horas los 365 días del año y apoya para dejar de fumar (CONASAMA).',
          'Si recaes, no empiezas de cero: ves qué lo provocó, ajustas el plan y vuelves a tu fecha.',
        ]))
        + p('Cuesta trabajo por la nicotina. Los CDC explican que la mayoría de los vapes tienen nicotina y que la nicotina es <b>altamente adictiva</b>. Además, el cerebro sigue en desarrollo <b>hasta los 20 a 25 años</b>, y la nicotina lo afecta.')
        + p('Por eso conviene llegar a tu fecha con un plan para cada momento en que normalmente vapeas.') },

      { h2: '¿Es mejor dejar de vapear de golpe o poco a poco?', html: p('Las dos formas terminan igual: con una fecha en la que lo dejas del todo. La diferencia es cómo llegas a ella. La comparación es consejo nuestro:')
        + tabla(['Forma', 'Te conviene si…', 'Cuidado con…'], [
          ['De golpe, hoy', 'Vapeas pocas veces al día o ya intentaste reducir y siempre regresas a lo mismo.', 'Las ganas empiezan hoy mismo: ten listo tu plan de momentos (más abajo) antes de dormir.'],
          ['Poco a poco hasta tu Día D', 'Vapeas desde que despiertas o casi sin darte cuenta, y quieres llegar con práctica.', 'Que «poco a poco» se vuelva para siempre. Tu fecha no se mueve: como máximo, 14 días.'],
        ])
        + p('Lo que no recomendamos es cambiar el vape por cigarro, o usar los dos: los CDC dicen que usar ambos <b>no protege tu salud</b>. Y un vape «sin nicotina» tampoco es salida: los CDC han encontrado productos vendidos con <b>0 % de nicotina que sí la tienen</b>, y el aerosol trae otras sustancias, como metales pesados.') },

      { h2: 'Plan de 14 días para dejar de vapear', html: p('Este plan sigue los pasos de la OMS y los acomoda en dos semanas. Los días y las tareas son consejo nuestro: si eliges dejarlo de golpe, haz hoy lo del día 1, el kit y tirar todo.')
        + tabla(['Días', 'Qué haces'], [
          ['Día 1', 'Elige tu Día D (máximo el día 14) y anótalo en el calendario del celular. Que no caiga en semana de exámenes ni el día de una fiesta. Escribe tus 3 razones para dejarlo.'],
          ['Días 1 a 4', 'Cada vez que vapees, anota en tus notas: hora, dónde, con quién y qué sentías (aburrimiento, estrés, ganas de socializar).'],
          ['Días 5 a 9', 'Antes de cada uso, espera 10 minutos. Declara zonas sin vape: tu cuarto, el transporte y la escuela o el trabajo.'],
          ['Días 10 a 12', 'Avisa a 2 o 3 personas (abajo tienes el mensaje). Arma tu kit: botella de agua, chicles sin azúcar, zanahorias o apio y algo para tener las manos ocupadas. Guarda el 800 911 2000.'],
          ['Un día antes', 'Tira todo: vapes, cartuchos, líquidos y cargadores, de tu cuarto, tu mochila y donde los guardes. Silencia o borra el chat de quien te los consigue.'],
          ['Día D', 'Cero vape. Desayuna, toma agua y repasa tu plan de momentos. Cuenta las horas.'],
          ['Después', 'Celebra a las <b>24 horas</b>, a los <b>3 días</b>, a la <b>semana</b> y al <b>mes</b> con algo que te guste.'],
        ], 'Plan propio de Vorka Learn. La fecha en máximo dos semanas, anotar tus momentos, el equipo de apoyo, tirar todo y los hitos son pasos de la OMS; las botanas bajas en calorías, de los CDC.')
        + caja('Tu tarjeta para dejar el vape, lista para copiar', ul([
          'Mi Día D: ___ de ___',
          'Mis 3 razones: 1) ___ 2) ___ 3) ___',
          'Mis momentos más difíciles: ___, ___ y ___',
          'Lo que voy a hacer en cada uno: ___',
          'Quién me apoya: ___ y ___',
          'Mi premio a la semana: ___ · Mi premio al mes: ___',
          'Si tengo ganas fuertes: tomo agua, respiro hondo 4 veces y salgo a caminar 5 minutos. Si no se quitan: Línea de la Vida, 800 911 2000.',
        ])) + p('Guárdala en tus notas fijadas o como fondo de pantalla.') },


      { h2: '¿Qué pasa si dejo de vapear? Síntomas y qué hacer', html: p('Cuando dejas la nicotina, tu cuerpo lo resiente unos días. Estos son los síntomas más comunes que enumeran los CDC y lo que recomiendan para cada uno:')
        + tabla(['Síntoma', 'Qué hacer'], [
          ['Ganas o antojo de vapear', 'Mantente ocupado, haz actividad física y pasa tiempo con gente que no vapea. Las ganas siempre pasan aunque no les hagas caso.'],
          ['Irritabilidad o mal humor', 'Respira hondo y repasa tus 3 razones.'],
          ['Nervios e inquietud', 'Camina un poco y baja el café, el té y los energéticos. Es normal los primeros días o semanas.'],
          ['Te cuesta concentrarte', 'No te exijas de más los primeros días: si puedes, no pongas tu Día D en semana de exámenes.'],
          ['Problemas para dormir', 'Nada de cafeína en la tarde y la noche, y horarios regulares. Mejora con el tiempo; si te sigue molestando, consulta.'],
          ['Más hambre o subir de peso', 'Ten botanas bajas en calorías (zanahoria, apio, mentas sin azúcar), muévete y come sin pantallas.'],
          ['Ansiedad o tristeza', 'Mantente activo, organiza tu día y habla con alguien. Si en un par de semanas no te sientes mejor, busca atención médica.'],
        ], 'Síntomas y recomendaciones de los CDC (7 síntomas comunes de abstinencia).')
        + p('¿Cuánto duran? La OMS dice que alcanzan su punto más alto <b>durante la primera semana</b> y luego disminuyen. Si en algún momento tienes pensamientos de hacerte daño, no esperes: llama a la Línea de la Vida o al <b>911</b>.')
        + p(`Para el sueño, nuestra guía de ${a(r(S.dormir), 'cómo dormir mejor')} trae un horario por días que te sirve justo en esta etapa.`) },

      { h2: '¿Cómo controlar la ansiedad por dejar de vapear?', html: p('La OMS recomienda ubicar tus momentos de consumo y tus detonantes. Prepara una respuesta para cada uno antes del Día D. Estas son las que proponemos (consejo nuestro, con lo que sugieren la OMS y los CDC entre paréntesis):')
        + tabla(['Momento', 'Qué hacer en lugar de vapear'], [
          ['Al despertar', 'Agua y regadera antes de agarrar el celular. Sal del cuarto en cuanto suene la alarma.'],
          ['Después de comer', 'Lávate los dientes o sal a caminar 5 minutos (OMS: caminar).'],
          ['Estrés por tarea, examen o trabajo', 'Respira hondo 4 veces y trabaja 25 minutos seguidos antes de pararte (OMS: respirar profundamente).'],
          ['Aburrimiento con el celular', 'Manos ocupadas: una pluma, una liga, la botella de agua. Chicle sin azúcar a la mano.'],
          ['Con amigos que vapean o en una fiesta', 'Avisa antes de llegar, aléjate cuando saquen el vape y ten tu frase lista: «Lo estoy dejando, gracias» (OMS: evitar lugares donde otros vapean y pedirles que no lo hagan frente a ti).'],
          ['Con café o energético', 'Bájale a la cafeína las primeras semanas (CDC).'],
        ])
        + caja('Mensaje para tu equipo de apoyo (cópialo y cambia lo que está entre corchetes)', [
          'Oye, [nombre]: el [fecha] dejo el vape y quiero que lo sepas porque me puedes ayudar mucho.',
          'Las primeras semanas: no vapees frente a mí, no me ofrezcas aunque te diga que «uno no pasa nada» y, si te escribo «ganas», contéstame lo que sea, un meme o un audio.',
          'Gracias. Te aviso cuando cumpla la primera semana.',

        ].map(p).join(''))
        + p(`Si el estrés de la escuela es tu detonante más fuerte, en nuestra guía de ${a(r(S.estres), 'cómo manejar el estrés académico')} tienes técnicas para bajarlo en el momento.`) },

      { h2: '¿Cuánto dinero ahorras si dejas de vapear?', html: p('Haz la cuenta con tus números: lo que gastas a la semana en vapes, por 52 semanas. Ponerle cifra a lo que vas a ahorrar te da una razón más para tu tarjeta y un premio concreto.')
        + ejemplo('Diego tiene 19 años, estudia y trabaja medio tiempo. Vapeaba desde que se levantaba y gastaba unos $250 a la semana.', tabla(['Concepto', 'Cuenta', 'Resultado'], [
          ['Gasto a la semana', '—', '$250'],
          ['Al mes', '$250 × 52 ÷ 12', '$1,083'],
          ['Al año', '$250 × 52', '<b>$13,000</b>'],
        ]) + p('Diego eligió su Día D para dentro de 12 días, un sábado sin exámenes. Después de comer en el trabajo, en vez de vapear, sale a caminar 5 minutos. Cada semana sin vape aparta $250 para unos tenis.'))
        + p('Si quieres que ese dinero no se vaya en otra cosa, nuestra guía de ' + a('/learn/finanzas/como-ahorrar-si-eres-joven/', 'cómo ahorrar si eres joven') + ' te ayuda a apartarlo cada semana con una meta.') },

      { h2: '¿Dónde pedir ayuda gratis para dejar de vapear en México?', html: p('Los CDC explican que todavía se estudia cuál es la mejor forma de ayudar a dejar de vapear y que probablemente se parece a dejar de fumar, porque en los dos casos hay adicción a la nicotina. Estas son las opciones en México:')
        + tabla(['Dónde', 'Qué te ofrecen', 'Cómo'], [
          ['Línea de la Vida (CONASAMA)', 'Orientación en salud mental y adicciones; apoya para dejar de fumar. <b>Gratuita, 24 horas, 365 días.</b>', 'Llama al <b>800 911 2000</b>.'],
          ['Tu Unidad de Medicina Familiar del IMSS', 'Según el IMSS, información personalizada sobre el daño del tabaco y de otros productos con nicotina, y servicios terapéuticos para dejarlo.', 'Pide consulta con tu médico familiar y dile que quieres dejar de vapear.'],
          ['Tu médico, en cualquier institución', 'Los CDC dicen que puede sugerir medicamentos para manejar la abstinencia y los antojos.', 'No te automediques: los medicamentos para dejar la nicotina se usan con indicación médica.'],
        ])
        + p(`¿Estudias en una escuela pública? Tienes derecho al IMSS sin pagar, pero hay que activarlo: revisa nuestra guía del ${a(r(S.seguro), 'seguro del IMSS para estudiantes')}.`) },

      { h2: '¿Es ilegal vapear en México?', html: p('Desde la reforma a la Ley General de Salud publicada en el DOF el <b>15 de enero de 2026</b>, está prohibido en todo el país fabricar, importar, distribuir, <b>vender y suministrar</b> vapes, incluidos los desechables (artículo 282 Quater). La misma ley <b>exceptúa el consumo y la posesión</b> cuando no son para venderlos.')
        + p('Para quien lo está dejando, eso significa que ya no hay venta legal de vapes en México. Úsalo a tu favor: corta el contacto de quien te los vende un día antes de tu Día D.') },

      { h2: '¿Qué hacer si vuelves a vapear?', html: p('La OMS dice que recaer es común y que dejarlo es un proceso. Lo que propone: identifica qué lo provocó, ajusta tu plan y retoma tu propósito. Un vape un viernes no borra los días que llevas.')
        + tabla(['Error común', 'Qué hacer en su lugar'], [
          ['Guardar «uno por si acaso».', 'Tira todo un día antes, también el de emergencia (OMS).'],
          ['Pensar «ya la regué, mejor lo dejo después de las fiestas».', 'Anota qué pasó, agrega una respuesta para ese momento y pon una nueva fecha dentro de los siguientes 7 días.'],
          ['Cambiar el vape por cigarro «solo mientras».', 'Los CDC dicen que usar ambos no protege tu salud. Si fumas también, inclúyelo en tu plan y pide ayuda.'],
        ], 'Consejo nuestro, salvo lo atribuido a la OMS y los CDC.') },
    ],
    faq: [
      { p: '¿Qué pasa si dejo de vapear de golpe?', r: 'Lo más común es sentir ganas de vapear, irritabilidad, nervios, dificultad para concentrarte, problemas para dormir, más hambre y cambios de ánimo. Son los síntomas de abstinencia que enumeran los CDC. Según la OMS, llegan a su punto más alto la primera semana y después disminuyen.' },
      { p: '¿Cuánto duran los síntomas de dejar de vapear?', r: 'La OMS dice que alcanzan su punto más alto durante la primera semana y disminuyen con el tiempo. Los CDC dicen que es normal sentir nervios los primeros días o semanas. Si la ansiedad o la tristeza no mejoran en un par de semanas, busca atención médica.' },
      { p: '¿Dejar de vapear engorda?', r: 'Tener más hambre o subir de peso es uno de los síntomas comunes al dejar la nicotina, según los CDC. Recomiendan botanas bajas en calorías, como zanahoria, apio o mentas sin azúcar, mantenerte activo y comer sin distracciones.' },
      { p: '¿Vapear ayuda a dejar de fumar?', r: 'Según los CDC, la FDA de Estados Unidos no ha aprobado ningún cigarrillo electrónico para dejar de fumar, y usar vape y cigarro a la vez no protege tu salud. Si quieres dejar los dos, pide ayuda a tu médico o llama a la Línea de la Vida.' },
    ],
    fuentes: [F.omsDejarTabaco, F.cdcAbstinencia, F.cdcDejarVapear, F.cdcCigElectronicos, F.lineaVida, F.imssTabaquismo, F.lgsVapeadores],
    relacionadas: [S.estres, S.dormir, S.ejercicio],
  },
  // =============== 34. Semanas cotizadas del IMSS (siguiente paso: saber en qué Afore estás) ===============
  // Revisada el 26 de diciembre de 2026 contra: IMSS, fichas IMSS-02-025-A y del trámite IMSS-02-025 modalidad A (en línea
  // con CURP, NSS y correo, 24 horas; en ventanilla con identificación oficial vigente en original y NSS, en la subdelegación,
  // de lunes a viernes de 8:00 a 15:30; gratuito; semanas hasta la fecha de baja o de solicitud; si ya tienes las semanas
  // para pensionarte, la solicitud va en tu UMF; inconsistencias del NSS se aclaran en la subdelegación); IMSS, comunicado
  // del 11 de julio de 2025 (portal: «palabras más buscadas» > «semanas cotizadas»; app IMSS Digital con CURP y correo;
  // qué trae el PDF: semanas, historia laboral, patrones con registro patronal, entidad, descuentos por retiro por
  // desempleo o reintegro; revisar y aclarar con el patrón; 800 623 2323, opción 1); IMSS, aclaración de semanas
  // (IMSS-02-025 modalidad C: en línea o en ventanilla, gratis, resolución en máximo 30 días hábiles, avisos afiliatorios
  // opcionales, denuncia ante el área fiscalizadora si el patrón no te registró); Ley del Seguro Social vigente (artículos
  // 97, 102, 109, 151, 154, 162, 191 y 198; cuarto transitorio del decreto DOF 16-12-2020: 750 semanas al entrar en vigor
  // y 25 más cada año hasta 1,000 en 2031, o sea 900 en 2027). Las listas, el mensaje, la tabla de errores y el ejemplo de
  // Mariana son nuestros y la guía lo dice. Caduca: diciembre de 2027 (en 2028 el requisito de la Ley 97 sube a 925).
  {
    slug: S.semanas, llamado: 'semanasAfore', actualizado: '2026-12-26', actualizadoTxt: 'diciembre de 2026',
    titulo: 'Semanas cotizadas IMSS: cómo sacarlas y cuántas necesitas',
    descripcion: 'Descarga tu constancia de semanas cotizadas del IMSS en línea o sin correo, revisa que estén todos tus patrones y sabe cuántas semanas pide cada trámite.',
    h1: 'Semanas cotizadas del IMSS: cómo sacar tu constancia, cómo leerla y cuántas semanas necesitas',
    lead: 'Tus semanas cotizadas se consultan gratis en la página del IMSS con <b>tu CURP, tu número de seguridad social (NSS) y un correo</b>, a cualquier hora. Si no tienes correo, te la dan en tu subdelegación con tu INE. Abajo está cómo sacarla paso a paso, qué revisar en el PDF, qué hacer si falta un trabajo y cuántas semanas te piden para incapacidades, retiro por desempleo y pensión.',
    secciones: [
      { h2: '¿Qué son las semanas cotizadas y para qué sirven?', html: caja('Lo esencial', ul([
          'Cada semana que un patrón te tiene dado de alta en el IMSS y paga tus cuotas cuenta como <b>una semana cotizada</b>. La constancia las suma y te dice con qué patrones.',
          'Sacarla es <b>gratis</b>: en línea las 24 horas o en ventanilla de lunes a viernes, de 8:00 a 15:30 (IMSS).',
          'De tus semanas depende si te pagan una incapacidad, si puedes retirar dinero de tu Afore por desempleo y, a la larga, tu pensión: en 2027 la Ley 97 pide <b>900 semanas</b>.',
          'Si falta un trabajo, lo puedes aclarar gratis. El IMSS tiene hasta <b>30 días hábiles</b> para responder.',
        ]))
        + p('Sirve también para comprobar algo que mucha gente no revisa: <b>si tu patrón de verdad te dio de alta</b>. Si en tu recibo de nómina te descuentan IMSS pero en la constancia no aparece esa empresa, algo está mal y conviene saberlo hoy, no en 30 años.') },

      { h2: '¿Cómo sacar mis semanas cotizadas del IMSS en línea?', html: p('Ten a la mano tu CURP, tu NSS (viene en tus recibos de nómina) y un correo al que puedas entrar en ese momento. Si todavía no tienes NSS, primero sácalo: te explicamos cómo en ' + a(r(S.papeles), 'los papeles para tu primer empleo') + '.')
        + ol([
          ['Entra a imss.gob.mx', 'En la página del IMSS ve a «palabras más buscadas» y elige «semanas cotizadas», como indica el propio IMSS. También puedes entrar directo al servicio en serviciosdigitales.imss.gob.mx.'],
          ['Captura tus datos', 'Escribe tu CURP, tu NSS y tu correo electrónico, tal como los tienes registrados.'],
          ['Abre tu correo', 'El trámite en línea pide correo porque ahí te llega lo que necesitas para descargar la constancia. Si no lo ves, revisa la carpeta de spam.'],
          ['Descarga el PDF y guárdalo', 'Consejo nuestro: ponle la fecha en el nombre, por ejemplo «Semanas-cotizadas-2026-12.pdf», y guárdalo en tu carpeta de papeles.'],
        ])
        + p('<b>Desde el celular:</b> en la app IMSS Digital entra a «Constancia de Semanas Cotizadas» e inicia sesión con tu CURP y tu correo (comunicado del IMSS, julio de 2025).')
        + caja('Cuidado con los sitios que cobran', p('El trámite es gratuito. Captura tus datos solo en páginas que terminen en <b>imss.gob.mx</b>; no le pagues a nadie por «sacarte las semanas».')) },

      { h2: '¿Cómo saco mis semanas cotizadas sin correo?', html: p('En línea no se puede: el correo es requisito del trámite. Tienes dos salidas:')
        + tabla(['Opción', 'Qué necesitas', 'Cuándo conviene'], [
          ['Ir a tu subdelegación del IMSS', '<b>Identificación oficial vigente en original</b> (INE, pasaporte, cartilla militar, cédula profesional o matrícula consular) y tu NSS. De lunes a viernes hábiles, de 8:00 a 15:30.', 'Si no quieres usar correo, o si tu NSS tiene algún error: el IMSS dice que las inconsistencias del NSS se aclaran ahí.'],
          ['Crear un correo gratis y hacerlo en línea', 'Un celular con internet y 10 minutos.', 'Consejo nuestro: casi siempre es más rápido que ir a ventanilla, y ese correo te va a servir para el SAT, el Infonavit y tu Afore.'],
        ], 'Requisitos y horario: fichas del trámite IMSS-02-025 en gob.mx e imss.gob.mx. Busca tu subdelegación en imss.gob.mx/directorio.')
        + p('Si tu duda es otra (no recuerdas tu NSS, te marca error con tu CURP), el IMSS atiende en el <b>800 623 2323, opción 1</b>, de lunes a viernes de 9:00 a 18:00.') },

      { h2: '¿Cómo leer tu constancia de semanas cotizadas?', html: p('Según el IMSS, el PDF trae tu nombre, CURP y NSS, el <b>total de semanas</b>, tu historia laboral, el <b>nombre y registro patronal</b> de cada patrón, el estado donde estaba el centro de trabajo y, si aplica, las semanas que te descontaron por un retiro por desempleo o las que te regresaron por un reintegro.')
        + caja('Lista para revisarla en 5 minutos', ul([
          'Tu nombre y tu CURP están bien escritos.',
          'Aparecen <b>todos</b> los lugares donde trabajaste con recibo de nómina.',
          'Las fechas de entrada y de baja coinciden con lo que trabajaste.',
          'El salario registrado se parece a lo que ganabas: de ese salario sale lo que te pagan en una incapacidad (comunicado del IMSS).',
          'Si alguna vez retiraste dinero de tu Afore por desempleo, ves el descuento de semanas.',
        ]))
        + nota('Lista propia de Vorka Learn, con base en lo que el IMSS dice que trae la constancia.')
        + p('Consejo nuestro: sácala <b>cada vez que cambies de trabajo</b> y unas semanas después de entrar a uno nuevo. Así detectas a tiempo si un patrón no te registró o te registró con menos sueldo.') },

      { h2: '¿Cuántas semanas cotizadas necesito?', html: p('Depende de para qué. Esto dice la Ley del Seguro Social:')
        + tabla(['Para qué', 'Semanas que pide la ley', 'Dónde lo dice'], [
          ['Que te paguen una incapacidad por enfermedad', '<b>4 semanas</b> cotizadas justo antes de enfermarte. Si eres eventual, 6 en los últimos 4 meses.', 'Artículo 97'],
          ['Que te paguen la incapacidad por maternidad', '<b>30 semanas</b> en los 12 meses anteriores a que empiece el pago.', 'Artículo 102'],
          ['Seguir con servicio médico después de perder el trabajo', 'Si cotizaste al menos <b>8 semanas seguidas</b> antes de la baja, conservas 8 semanas de atención médica, para ti y tus beneficiarios.', 'Artículo 109'],
          ['Retirar dinero de tu Afore por desempleo', 'Cuenta con <b>al menos 3 años abierta</b> y <b>12 bimestres</b> de cotización (o 5 años o más de cuenta para la otra modalidad), a partir del <b>día 46</b> sin trabajo y sin retiros en los 5 años anteriores.', 'Artículo 191, fracción II'],
          ['Pensionarte por la Ley 97 (empezaste a cotizar desde el 1 de julio de 1997)', '<b>900 semanas en 2027</b>, más la edad: 60 años para cesantía o 65 para vejez.', 'Artículos 154 y 162, y cuarto transitorio de la reforma de 2020'],
        ])
        + p('Lo de la pensión va subiendo: la reforma de 2020 lo bajó a 750 semanas y lo sube <b>25 cada año</b> hasta llegar a las 1,000 que marca la ley en 2031.')
        + tabla(['Año', 'Semanas para pensionarte por la Ley 97'], [
          ['2027', '900'], ['2028', '925'], ['2029', '950'], ['2030', '975'], ['2031 en adelante', '1,000'],
        ], 'Cálculo propio con el cuarto transitorio del decreto publicado en el DOF el 16 de diciembre de 2020: 750 semanas en 2021 y 25 más cada año.')
        + p('Si empezaste a cotizar <b>antes del 1 de julio de 1997</b>, te tocan las reglas de la ley anterior (la «Ley 73»). Confirma tu caso con el IMSS antes de tomar una decisión.') },

      { h2: 'Ojo: retirar tu Afore por desempleo te quita semanas', html: p('La ley lo dice claro: lo que retiras por desempleo <b>disminuye tus semanas cotizadas</b> en la misma proporción (artículo 198). Se calcula así: el saldo de tu cuenta entre tus semanas da cuánto «vale» cada semana, y lo que retiras entre ese valor da las semanas que pierdes.')
        + ejemplo('Mariana tiene 24 años. Se quedó sin trabajo en diciembre y lleva 260 semanas cotizadas. En su subcuenta de retiro, cesantía y vejez tiene 52,000 pesos y piensa retirar 6,000 por desempleo.',
          tabla(['Paso', 'Cuenta', 'Resultado'], [
            ['1. Valor de cada semana', '52,000 ÷ 260', '200 pesos por semana'],
            ['2. Semanas que se descuentan', '6,000 ÷ 200', '30 semanas'],
            ['3. Semanas que le quedan', '260 − 30', '<b>230 semanas</b>'],
          ])
          + p('Antes de pedirlo, Mariana revisa si de verdad lo necesita o si le alcanza con su fondo de emergencia. Si lo retira, puede regresar el dinero después y recuperar esas semanas en proporción a lo que reintegre (artículo 198).'))
        + p('Consejo nuestro: si tienes otra salida, como un ' + a('/learn/finanzas/fondo-de-emergencia/', 'fondo de emergencia') + ', úsala primero. El retiro por desempleo existe para cuando de verdad lo necesitas, y en tu constancia vas a ver el descuento. Si ya lo decidiste, aquí está ' + a(r(S.desempleo), 'cómo pedir el retiro por desempleo de la Afore') + ', con requisitos y cuánto te dan.') },

      { h2: '¿Qué hago si no aparecen mis semanas cotizadas?', html: ol([
          ['Junta tus pruebas', 'Recibos de nómina, contrato, gafete o cualquier papel con el nombre de la empresa y las fechas. Si tienes avisos de alta o baja del IMSS, guárdalos: el IMSS los acepta como prueba.'],
          ['Pregúntale primero a tu patrón', 'El IMSS recomienda aclarar con el patrón los salarios registrados y los movimientos. A veces la empresa te dio de alta con otro registro patronal o con un error en tu nombre.'],
          ['Pide la aclaración de semanas', 'Es el trámite «Constancia de aclaración de semanas cotizadas» (IMSS-02-025, modalidad C). Se hace en línea con tu CURP, NSS y correo, o en tu subdelegación con tu identificación. Es gratis y el IMSS tiene hasta <b>30 días hábiles</b> para resolver.'],
          ['Si tu patrón nunca te registró', 'El IMSS indica que se presenta una <b>denuncia ante su área fiscalizadora</b>. La empresa tenía que darte de alta en un plazo no mayor de <b>cinco días hábiles</b> (Ley del Seguro Social, artículo 15).'],
        ])
        + caja('Mensaje para Recursos Humanos (cópialo y cambia lo que está entre corchetes)', p('Hola, [nombre]. Revisé mi constancia de semanas cotizadas del IMSS del [fecha] y no aparece mi periodo en [empresa], del [fecha de entrada] al [fecha de salida]. Mi NSS es [número]. ¿Me pueden confirmar con qué registro patronal me dieron de alta y mandarme mi aviso de alta? Adjunto mi constancia y mis recibos de nómina. Gracias.'))
        + p('Consejo nuestro: manda ese mensaje por correo y no solo por WhatsApp, para que te quede constancia con fecha. Si no sabes cómo escribirlo formal, aquí está ' + a(r(S.correo), 'cómo escribir un correo formal') + '.') },

      { h2: '¿Se pierden las semanas cotizadas si dejo de trabajar?', html: p('No se borran. Lo que cambia es cuándo te las vuelven a reconocer al regresar a un trabajo formal (artículo 151 de la Ley del Seguro Social):')
        + tabla(['Tiempo sin cotizar', 'Cuándo te reconocen las semanas anteriores'], [
          ['Hasta 3 años', 'Todas, en cuanto te vuelven a dar de alta.'],
          ['Más de 3 y hasta 6 años', 'Todas, cuando juntes <b>26 semanas</b> nuevas.'],
          ['Más de 6 años', 'Se te acreditan al reunir <b>52 semanas</b> en tu nuevo trabajo.'],
        ])
        + p('Si renunciaste, revisa también qué pasa con tu seguro y tus papeles en ' + a(r(S.renuncia), 'la carta de renuncia voluntaria') + '.') },
    ],
    faq: [
      { p: '¿Cómo saber cuántas semanas cotizadas tengo en el IMSS?', r: 'Descarga tu constancia de semanas cotizadas en la página del IMSS con tu CURP, tu NSS y un correo, o en la app IMSS Digital con tu CURP y tu correo. El total viene en el PDF junto con tus patrones. Es gratis y está disponible las 24 horas.' },
      { p: '¿Puedo sacar mis semanas cotizadas sin correo?', r: 'En línea no, porque el correo es requisito. Ve a tu subdelegación del IMSS con una identificación oficial vigente en original y tu NSS, de lunes a viernes hábiles de 8:00 a 15:30.' },
      { p: '¿Cuántas semanas cotizadas necesito para pensionarme en 2027?', r: 'Si empezaste a cotizar desde el 1 de julio de 1997 (Ley 97), 900 semanas en 2027, además de tener 60 años (cesantía) o 65 (vejez). El requisito sube 25 semanas cada año hasta 1,000 en 2031.' },
      { p: '¿Cuántas semanas cotizadas debo tener para retirar mi Afore por desempleo?', r: 'La ley lo pide en tiempo de cuenta y bimestres: tu cuenta debe tener al menos 3 años abierta y 12 bimestres de cotización, o 5 años o más para la otra modalidad. Lo puedes pedir desde el día 46 sin trabajo, si no hiciste otro retiro en los 5 años anteriores. Ese retiro te descuenta semanas.' },
      { p: '¿Qué hago si no aparecen mis semanas cotizadas?', r: 'Pregunta a tu patrón con qué registro te dio de alta y pide la aclaración de semanas cotizadas (IMSS-02-025, modalidad C), en línea o en tu subdelegación. Es gratis y el IMSS responde en máximo 30 días hábiles. Si el patrón nunca te registró, el IMSS indica presentar una denuncia ante su área fiscalizadora.' },
    ],
    fuentes: [F.imssSemanas, F.imssSemanasTramite, F.imssSemanasPrensa, F.imssAclaracion, F.lssSemanas],
    relacionadas: [S.papeles, S.afore, S.renuncia],
  },
  // =============== 35. Constancia de situación fiscal (siguiente paso: organizar tu primer sueldo con Clara) ===============
  // Revisada el 27 de diciembre de 2026 contra: SAT, «Obtén tu Constancia de Situación Fiscal en línea o presencial»
  // (gob.mx, 5 de noviembre de 2026: siete vías; Portal y Mi espacio SAT con RFC a 13 posiciones y contraseña o e.firma;
  // SAT Móvil con contraseña; SAT ID con RFC, correo personal, código, foto de la identificación por ambos lados, video
  // diciendo una frase y firma parecida a la de la identificación, respuesta en máximo cinco días hábiles y PDF al correo;
  // Oficina Virtual con cita en «Entrega de constancias» e identificación en PDF; oficinas y Oficina Móvil sin cita, con
  // identificación oficial vigente en original, constancia impresa); SAT, ficha SAT-2025-271-051-A del Catálogo Nacional
  // de Trámites (actualizada el 23 de diciembre de 2026: por SAT ID, persona física mayor de edad y de nacionalidad
  // mexicana, con captura de la credencial para votar vigente, que se valida en listanominal.ine.mx; documentos legibles;
  // gratuito; tiempo de respuesta de 5 días hábiles); SAT, comunicado 022-2025 (qué datos trae: CIF con QR, RFC, CURP,
  // nombre, lugar y fecha de emisión, domicilio, régimen y obligaciones; 161 oficinas; sin cita; no es obligatorio darla
  // para pedir facturas o recibos de nómina; todos los trámites son gratuitos); SAT, ficha 7/CFF de la contraseña (se
  // tramita en línea, en oficina o por SAT ID; RFC activo, identificación vigente y correo; 8 caracteres), y Código Fiscal
  // de la Federación, artículo 27. La tabla para decidir, la lista de revisión, los errores, el mensaje y el ejemplo de Luis
  // son nuestros y la guía lo dice. No caduca por año: revisar si el SAT cambia vías o requisitos (próxima revisión: junio de 2027).
  {
    slug: S.csf, llamado: 'claraSueldo', actualizado: '2026-12-27', actualizadoTxt: 'diciembre de 2026',
    titulo: 'Constancia de situación fiscal sin contraseña, paso a paso',
    descripcion: 'Saca gratis tu constancia de situación fiscal sin contraseña ni e.firma (SAT ID u oficina sin cita) o en 2 minutos con contraseña. Qué revisar y errores.',
    h1: 'Constancia de situación fiscal: cómo sacarla sin contraseña ni e.firma (y en 2 minutos si ya tienes contraseña)',
    lead: 'Si no tienes contraseña del SAT ni e.firma, tienes dos caminos gratis: pedir tu constancia en <b>SAT ID</b> con tu RFC, un correo y tu INE (te llega al correo en <b>máximo cinco días hábiles</b>), o ir a una oficina del SAT <b>sin cita</b> y salir con ella impresa. Si ya tienes contraseña, la descargas al momento desde el portal o la app SAT Móvil. Abajo está cuál te conviene según para cuándo la necesitas, los pasos y por qué rechazan las solicitudes.',
    secciones: [
      { h2: '¿Cómo sacar la constancia de situación fiscal?', html: caja('Lo esencial', ul([
          'Es <b>gratis</b> por cualquier vía. Si alguien te cobra por «sacártela», no le des tus datos (SAT).',
          '<b>Sin contraseña ni e.firma:</b> SAT ID (en línea, hasta 5 días hábiles), Oficina Virtual (videollamada con cita) u oficina del SAT y Oficina Móvil (sin cita).',
          '<b>Con contraseña:</b> en el portal del SAT o en SAT Móvil, y la tienes en un par de minutos.',
          'Necesitas tu <b>RFC a 13 posiciones</b>. Si nunca te inscribiste al RFC, eso va primero.',
        ]))
        + p('El SAT da siete formas de obtenerla. Esto es lo que pide cada una:')
        + tabla(['Vía', 'Qué necesitas', 'Cuándo la tienes'], [
          ['Portal del SAT', 'RFC y contraseña, o e.firma', 'Al momento: la generas y la descargas'],
          ['Mi espacio SAT', 'RFC y contraseña', 'Al momento: se descarga sola'],
          ['App SAT Móvil', 'RFC y contraseña', 'Al momento, en «Mi RFC» › «Constancia»'],
          ['SAT ID', 'RFC, correo personal, celular y tu INE vigente', 'En <b>máximo cinco días hábiles</b>, en PDF a tu correo'],
          ['Oficina Virtual', 'Cita y tu identificación en PDF', 'Al terminar la videollamada, en PDF a tu correo'],
          ['Oficina del SAT', 'Identificación oficial vigente en original; <b>sin cita</b>', 'Ese mismo día, impresa'],
          ['Oficina Móvil', 'Identificación oficial vigente; <b>sin cita</b>', 'En la unidad móvil; antes revisa en el portal del SAT si está en tu municipio'],
        ], 'Fuentes: SAT, «Obtén tu Constancia de Situación Fiscal en línea o presencial» (5 de noviembre de 2026) y ficha SAT-2025-271-051-A (23 de diciembre de 2026).')
        + p('La constancia trae tu cédula de identificación fiscal con <b>código QR</b>, tu RFC, tu CURP, tu nombre, tu domicilio fiscal, tu régimen y tus obligaciones, además del lugar y la <b>fecha de emisión</b> (comunicado 022-2025 del SAT).') },

      { h2: '¿Cómo sacar la constancia de situación fiscal sin contraseña ni e.firma?', html: p('La vía en línea es <b>SAT ID</b> (satid.sat.gob.mx), desde la compu o el celular. Antes de empezar, ten a la mano tu RFC a 13 posiciones, un correo que sea solo tuyo, tu celular y tu credencial para votar.')
        + ol([
          ['Entra a SAT ID', 'Abre satid.sat.gob.mx, elige «Constancia de Situación Fiscal con CIF» y acepta los términos y el aviso de privacidad.'],
          ['Escribe tu RFC y tu correo', 'El RFC completo, de 13 posiciones, y un correo <b>personal</b>. Si quieres que te la manden cada cierto tiempo, marca la casilla para recibirla de forma periódica.'],
          ['Confirma el código', 'Te llega un código a tu correo; cópialo en la pantalla. Si no lo ves, revisa spam.'],
          ['Toma la foto de tu INE', 'Por ambos lados, con buena luz y sin reflejos. La ficha del trámite pide que se lea bien.'],
          ['Graba el video', 'Enfoca tu cara, muestra los dos lados de tu identificación y di la frase que te aparece.'],
          ['Firma la solicitud', 'En la pantalla, lo más parecido posible a la firma de tu INE.'],
          ['Espera el correo', 'El SAT revisa y responde en <b>máximo cinco días hábiles</b>. Si te aprueban, te llega el PDF; si te rechazan, empieza otra vez corrigiendo lo que te digan.'],
        ])
        + caja('Antes de empezar, revisa esto', ul([
          'Por SAT ID el trámite es para <b>personas mayores de edad y de nacionalidad mexicana</b>, con la credencial para votar <b>vigente</b> (ficha SAT-2025-271-051-A).',
          'Comprueba que tu INE sigue vigente en listanominal.ine.mx, como indica la ficha. Si ya venció, aquí está ' + a(r(S.renovarIne), 'cómo renovar tu INE') + '.',
          'Si tienes una discapacidad que te impide hacer los pasos, otra persona te puede ayudar: tiene que salir contigo en el video y decir por qué te ayuda (SAT).',
        ]))
        + p('<b>Sin internet o con prisa:</b> ve a cualquier oficina del SAT con tu identificación oficial vigente en original. No necesitas cita y te la dan impresa. El SAT tiene <b>161 oficinas</b> en el país, y la Oficina Móvil recorre municipios: en el portal del SAT puedes ver si está en el tuyo.') },

      { h2: '¿Cuál me conviene? Depende de para cuándo la necesitas', html: tabla(['Tu situación', 'Lo que te conviene', 'Por qué'], [
          ['Ya tienes contraseña', 'Portal del SAT o SAT Móvil', 'La descargas al momento.'],
          ['No tienes contraseña y la necesitas <b>hoy o mañana</b>', 'Oficina del SAT u Oficina Móvil, sin cita', 'SAT ID puede tardar hasta cinco días hábiles.'],
          ['No tienes contraseña y puedes esperar una semana', 'SAT ID', 'No sales de tu casa.'],
          ['Tu INE está vencida o no tienes INE', 'Oficina del SAT con otra identificación oficial vigente, u Oficina Virtual', 'Por SAT ID la ficha pide la credencial para votar vigente.'],
          ['Te la van a pedir seguido (trabajo, renta, becas)', 'Saca también tu <b>contraseña</b>', 'La próxima vez la bajas desde el celular en dos minutos.'],
        ], 'Tabla propia de Vorka Learn con los requisitos y tiempos que publica el SAT.')
        + ejemplo('Luis tiene 19 años. El viernes le dicen que el lunes entra a trabajar a una cafetería y que lleve su constancia de situación fiscal. No tiene contraseña del SAT ni e.firma.',
          ol([
            ['Viernes en la noche', 'Revisa que su INE esté vigente en listanominal.ine.mx y busca la oficina del SAT más cercana.'],
            ['Lunes temprano', 'Como SAT ID podría tardar hasta cinco días hábiles, va a la oficina sin cita con su INE original y sale con la constancia impresa.'],
            ['Ese mismo día', 'Le manda a Recursos Humanos una foto clara y guarda el PDF o la foto en su carpeta de papeles.'],
            ['Esa semana', 'Saca su contraseña del SAT para no volver a hacer fila la próxima vez.'],
          ])
          + p('Si la cafetería le hubiera dado una semana de plazo, Luis la habría pedido por SAT ID desde su celular.'))
        + nota('Consejo nuestro: si de plano no llegas a tiempo, avisa antes. El SAT aclara que <b>no es obligatorio entregar la constancia</b> para que te hagan tus recibos de nómina (comunicado 022-2025).') },

      { h2: '¿Cómo sacar la constancia de situación fiscal con contraseña?', html: ol([
          ['En el portal del SAT', 'Entra a sat.gob.mx, da clic en el búho de la derecha, elige «Constancia de Situación Fiscal» y luego «Obtén la Constancia». Inicia sesión con tu RFC y tu contraseña o e.firma, y da clic en «Generar Constancia». Guárdala y cierra sesión.'],
          ['En Mi espacio SAT', 'Desde el portal, entra a «Mi espacio SAT» con tu RFC y tu contraseña y da clic en «Constancia de Situación Fiscal»: se descarga sola.'],
          ['En SAT Móvil', 'Descarga la app (Android o iOS), entra con tu RFC y tu contraseña, y en «Mi RFC» toca «Constancia». La puedes guardar o compartir desde ahí.'],
        ])
        + p('<b>¿No tienes contraseña?</b> El SAT indica que se tramita en línea, en una oficina o por SAT ID. Necesitas estar inscrito y activo en el RFC, una identificación oficial vigente y un correo; la contraseña lleva <b>8 caracteres</b> entre letras y números.') },

      { h2: '¿Cómo sacar la constancia de situación fiscal por primera vez?', html: p('Si nunca te inscribiste al RFC, no tienes constancia que descargar: primero te tienes que inscribir. Para una persona con CURP, la inscripción se hace en línea y es gratis; te explicamos los pasos en ' + a(r(S.papeles), 'los papeles para tu primer empleo') + '.')
        + p('Si vas a vender o a trabajar por tu cuenta, tu inscripción es distinta a la de un empleado: aquí está ' + a('/learn/negocio/como-darse-de-alta-en-el-sat-por-primera-vez/', 'cómo darte de alta en el SAT por primera vez') + '.')
        + p('Si te inscribiste hace tiempo «sin actividad económica» y ahora te van a contratar, el Código Fiscal (artículo 27) obliga a quien paga salarios a solicitar la inscripción de sus trabajadores. Pregúntale a Recursos Humanos cómo lo van a hacer antes de que te pidan otra constancia.') },

      { h2: '¿Por qué rechazan la constancia de situación fiscal en SAT ID?', html: p('El SAT no publica una lista de motivos de rechazo, pero sí dice qué tiene que cumplir cada paso. Estos son los tropiezos que se evitan revisando eso:')
        + tabla(['Error', 'Cómo evitarlo'], [
          ['Usar el correo de alguien más (tu mamá, el ciber, tu trabajo)', 'El SAT pide un correo <b>personal</b>. Si no tienes uno, crea uno gratis antes de empezar.'],
          ['Escribir el RFC de 10 caracteres', 'Va completo, con homoclave: <b>13 posiciones</b>.'],
          ['INE vencida', 'Revísala en listanominal.ine.mx. Si venció, ve a una oficina del SAT con otra identificación vigente.'],
          ['Foto borrosa, con reflejo o cortada', 'La ficha pide documentos legibles. Ponla sobre una mesa oscura, con luz de frente y sin flash.'],
          ['Firma «rápida» que no se parece a la de tu INE', 'Firma despacio, igual que en tu credencial.'],
          ['Leer mal la frase del video o salir sin cara', 'Graba en un lugar con luz y sin ruido, y muestra los dos lados de tu INE.'],
        ], 'Tabla propia de Vorka Learn con los requisitos que publica el SAT.')
        + p('Si te rechazan, el SAT indica que inicies de nuevo y corrijas lo que falló. Si vas contra el tiempo, ve a la oficina sin cita.') },

      { h2: '¿Qué revisar en tu constancia y cuánto tiempo es válida?', html: caja('Lista para revisarla en 2 minutos', ul([
          'Tu nombre y tu CURP están bien escritos.',
          'El <b>código postal</b> de tu domicilio fiscal es el correcto.',
          'Tu <b>régimen</b> es el que te piden (por ejemplo, el de sueldos y salarios si vas a trabajar en nómina).',
          'La <b>fecha de emisión</b> es reciente.',
          'El código QR se ve completo y nítido, sin cortes ni manchas.',
        ]))
        + nota('Lista propia de Vorka Learn, con base en los datos que el SAT dice que trae la constancia.')
        + p('<b>¿Cuánto dura?</b> En las fuentes del SAT que revisamos no aparece una fecha de vencimiento. Lo que sí trae es la fecha de emisión. Consejo nuestro: como muchas empresas, escuelas y arrendadores piden una «reciente», pregunta de cuántos días la aceptan y, si dudas, saca una nueva. Es gratis.')
        + caja('Mensaje para Recursos Humanos si tu régimen no es el que piden (cópialo y cambia lo que está entre corchetes)', p('Hola, [nombre]. Ya saqué mi constancia de situación fiscal con fecha del [fecha]. Aparece con el régimen [el que dice tu constancia] y entiendo que para la nómina necesitan el de sueldos y salarios. ¿Ustedes solicitan el cambio o me indican qué trámite hago? Mi RFC es [RFC]. Adjunto la constancia. Gracias.'))
        + p('Consejo nuestro: mándalo por correo para que te quede con fecha; si no sabes cómo escribirlo formal, aquí está ' + a(r(S.correo), 'cómo escribir un correo formal') + '. Y si el portal donde la subes te pide un archivo más ligero, ' + a('/learn/herramientas/reducir-peso/', 'reduce el peso del PDF') + ' sin bajar la calidad.') },
    ],
    faq: [
      { p: '¿Cómo saco mi constancia de situación fiscal sin contraseña ni e.firma?', r: 'En línea con SAT ID (satid.sat.gob.mx): RFC a 13 posiciones, correo personal, foto de tu INE vigente por ambos lados, un video corto y tu firma. El SAT responde en máximo cinco días hábiles y te manda el PDF al correo. Si la necesitas antes, ve a una oficina del SAT sin cita con tu identificación oficial vigente.' },
      { p: '¿Cuánto tarda la constancia de situación fiscal por SAT ID?', r: 'Máximo cinco días hábiles, según el SAT. Si te la aprueban, llega en PDF al correo que registraste; si la rechazan, tienes que volver a iniciar el trámite.' },
      { p: '¿Cuánto cuesta la constancia de situación fiscal?', r: 'Nada. Es gratuita por todas las vías: portal, SAT Móvil, SAT ID, Oficina Virtual, oficinas y Oficina Móvil. No le pagues a nadie por sacártela.' },
      { p: '¿La constancia de situación fiscal y el RFC es lo mismo?', r: 'No. El RFC es tu clave en el Registro Federal de Contribuyentes. La constancia es el documento del SAT que muestra que estás inscrito: trae tu RFC, tu CURP, tu domicilio fiscal, tu régimen y un código QR.' },
      { p: '¿Cuánto tiempo es válida la constancia de situación fiscal?', r: 'En las fuentes del SAT que revisamos no aparece una fecha de vencimiento; la constancia trae su fecha de emisión. Quien te la pide decide qué tan reciente la quiere. Como es gratis, saca una nueva si tienes duda.' },
      { p: '¿Puedo sacar la constancia de situación fiscal solo con la CURP?', r: 'No. Todas las vías piden tu RFC o que te identifiques en persona. Si todavía no tienes RFC, con tu CURP te puedes inscribir en línea, y después ya puedes sacar la constancia.' },
    ],
    fuentes: [F.satCsf2026, F.satCsfFicha, F.satCsfGratis, F.satContrasena, F.cff],
    relacionadas: [S.papeles, S.semanas, S.llave],
  },
  // =============== 36. Carta de presentación para empleo (Tú en Vorka) ===============
  // Revisada el 27 de diciembre de 2026 contra: Universidad Veracruzana, Bolsa de Trabajo, «Cómo escribir una excelente carta
  // de presentación» (tres partes; en el primer párrafo el puesto y cómo te enteraste; dirigirla a una persona con nombre;
  // un ejemplo de tu experiencia por cada requisito del anuncio; no más de una cuartilla y párrafos de dos a cuatro oraciones;
  // decir que anexas el CV y poner tu teléfono en el último párrafo; no hablar de salario si el anuncio no lo pide, no repetir
  // el CV, no generalizar, no dar información personal innecesaria, no incluir lo que no puedas explicar en la entrevista ni
  // prometer seguimiento sin plan); FAD UNAM, requisitos para pedir la carta de presentación para prácticas profesionales (la
  // emite la escuela; piden nombre y cargo de la persona y nombre de la empresa); Ley Federal del Trabajo (texto vigente,
  // reforma DOF 14-05-2026: artículo 133, fracciones I y III), y Portal del Empleo. Las plantillas, la tabla, el ejemplo de
  // Daniela, los pasos y la lista de revisión son consejo nuestro y se dicen así. No caduca: revisar en diciembre de 2027.
  {
    slug: S.presentacion, llamado: 'tuEnVorkaPresentacion', actualizado: '2026-12-27', actualizadoTxt: 'diciembre de 2026',
    titulo: 'Carta de presentación para empleo: ejemplos para copiar',
    descripcion: 'Copia el ejemplo de carta de presentación para empleo, aunque no tengas experiencia, y mándala hoy por correo o WhatsApp junto con tu CV.',
    h1: 'Carta de presentación para empleo: ejemplo sin experiencia, versión corta para correo y cómo enviarla',
    lead: 'Una carta de presentación para empleo es <b>una hoja que acompaña tu CV</b> y explica en tres párrafos por qué tú encajas en esa vacante. Si nunca has trabajado, sirve todavía más: es donde cuentas lo que hiciste en la escuela, en casa o como voluntario. Abajo tienes el ejemplo para copiar, la versión corta para el correo o WhatsApp y una tabla para escribir el párrafo que más pesa.',
    secciones: [
      { h2: '¿Cómo hacer una carta de presentación para un empleo?', html: caja('Lo esencial', ul([
          'Tres párrafos: <b>quién eres y a qué puesto aplicas</b>, <b>por qué encajas</b> (con ejemplos) y <b>un cierre con tu teléfono</b>.',
          'Máximo <b>una cuartilla</b>, con párrafos de dos a cuatro oraciones, como recomienda la Bolsa de Trabajo de la Universidad Veracruzana.',
          'Una carta para cada vacante. Cambia el puesto, la empresa y los ejemplos según lo que pide el anuncio.',
          'Si la mandas por correo, el texto corto va en el cuerpo y la carta completa en PDF junto con tu CV.',
        ]))
        + p('Estos pasos son consejo nuestro. Con el anuncio abierto te toman unos 40 minutos:')
        + ol([
          ['Copia los requisitos del anuncio', 'Pégalos en una nota. Son tu guion: la carta tiene que responderlos.'],
          ['Busca a quién va dirigida', 'El nombre de quien recluta suele venir en el anuncio, en LinkedIn o en la página de la empresa. Si no lo encuentras, usa «Equipo de Recursos Humanos de [empresa]».'],
          ['Llena la plantilla de abajo', 'Cambia todo lo que está entre corchetes. Para el segundo párrafo usa la tabla «requisito → prueba».'],
          ['Léela en voz alta', 'Así se notan las frases largas y las faltas. Mejor si alguien más la lee antes.'],
          ['Guárdala en PDF con tu nombre', 'Por ejemplo «Carta-Daniela-Ramirez.pdf», y mándala junto con tu CV.'],
        ]) },

      { h2: 'Ejemplo de carta de presentación para empleo sin experiencia', html: p('Este formato es consejo nuestro y sigue la estructura de tres partes de la Universidad Veracruzana. Sirve para tienda, oficina, restaurante, call center o almacén. Cambia lo que está entre corchetes y borra los corchetes:')
        + caja('Carta de presentación para empleo (sin experiencia laboral)', [
          '[Ciudad], [Estado], a [día] de [mes] de [año].',
          '[Nombre de quien recluta o «Equipo de Recursos Humanos»]<br>[Nombre de la empresa]',
          'Presente.',
          'Me llamo [tu nombre completo] y quiero aplicar a la vacante de <b>[puesto]</b> que vi en [dónde la viste: Portal del Empleo, Indeed, un letrero en la tienda, recomendación de alguien]. Soy [estudiante de 5.º semestre de bachillerato / recién egresada de la carrera de…] y busco mi primer empleo [de medio tiempo / de tiempo completo].',
          'Aunque todavía no tengo experiencia laboral formal, ya he hecho cosas parecidas a lo que piden: [ejemplo 1 con un dato]. Además, [ejemplo 2 con un dato]. Me interesa trabajar en [empresa] porque [una razón concreta: está cerca y puedo llegar puntual, me gusta el producto, quiero aprender de ventas].',
          'Adjunto mi CV. Tengo disponibilidad [días y horario] y puedo ir a una entrevista cuando les acomode. Me pueden localizar al [tu celular] o en [tu correo]. Gracias por su tiempo.',
          'Atentamente,',
          '[Tu nombre completo]',
        ].map(p).join(''))
        + p('Consejo nuestro: si la entregas impresa, fírmala arriba de tu nombre y usa el mismo tipo de letra que tu CV. Si todavía no tienes CV, empieza por ' + a(r(S.cv), 'cómo hacer tu CV sin experiencia') + '.') },

      { h2: '¿Qué poner en una carta de presentación si no tengo experiencia?', html: p('El segundo párrafo es el que decide. La Universidad Veracruzana recomienda escribir la carta según lo que pide el anuncio y dar <b>un ejemplo de tu experiencia por cada requisito</b>. Sin empleo previo, tus ejemplos salen de la escuela, de tu casa, del voluntariado o de lo que haces por tu cuenta. Esta tabla es consejo nuestro:')
        + tabla(['Si el anuncio pide…', 'Escribe una prueba así'], [
          ['Atención a clientes', '«Atiendo a clientes y cobro en la tienda de mi familia los fines de semana desde 2024.»'],
          ['Trabajo en equipo', '«Coordiné a un equipo de 5 compañeros para la feria de ciencias y entregamos a tiempo.»'],
          ['Manejo de computadora o Excel', '«Llevé en Excel el registro de 120 donaciones de una colecta escolar, con filtros y sumas.»'],
          ['Responsabilidad y puntualidad', '«En dos años de bachillerato tuve [número] faltas» o «Cuido a mi hermano todas las tardes después de clases».'],
          ['Redes sociales', '«Manejo el Instagram de una panadería de mi colonia: tres publicaciones por semana desde hace seis meses.»'],
          ['Ganas de aprender', 'Un curso que terminaste por tu cuenta, con su nombre: suena más fuerte que decir «soy proactivo».'],
        ], 'Los ejemplos son ilustrativos: pon solo lo que de verdad hiciste y puedas contar en una entrevista.')
        + ejemplo('Daniela tiene 19 años, vive en Celaya y aplica a «auxiliar de atención a clientes» en una papelería. El anuncio pide trato amable, manejo de caja y disponibilidad por las tardes.', p('Su segundo párrafo queda así: «Aunque no he tenido un empleo formal, desde hace dos años ayudo en la cocina económica de mi tía: tomo pedidos, cobro y cuadro la caja al cierre, unos <b>$3,000</b> en un día normal. En la prepa organicé la venta de pasteles de mi grupo y juntamos <b>$4,500</b> para la graduación. Salgo de clases a la 1:00, así que puedo cubrir el turno de 3:00 a 9:00.» Tres requisitos, tres pruebas con números: quien la lea sabe exactamente qué hizo y a qué hora puede llegar.')) },

      { h2: 'Carta de presentación ejemplos cortos para correo y WhatsApp', html: p('Muchas vacantes se piden por correo o por WhatsApp. Ahí la carta larga va adjunta y el mensaje funciona como una versión corta. Estas plantillas son consejo nuestro:')
        + correo('Correo para mandar tu carta y tu CV', 'Vacante [puesto] – [tu nombre completo]', [
          'Buen día, [nombre o «equipo de Recursos Humanos»]:',
          'Les escribo por la vacante de [puesto] publicada en [dónde la viste]. Soy [estudiante / egresada de…] y tengo disponibilidad [días y horario].',
          'Les comparto en archivos adjuntos mi carta de presentación y mi CV en PDF. Me pueden localizar al [celular].',
          'Gracias por su atención.',
          'Saludos,<br>[Nombre completo]',
        ])
        + caja('Mensaje de WhatsApp (corto)', p('Hola, buenas tardes. Soy [nombre] y vi su anuncio de [puesto] en [dónde]. Me interesa mucho. Tengo disponibilidad [días y horario] y les mando mi CV en PDF. ¿Me podrían decir si sigue disponible la vacante y cuál es el siguiente paso? Gracias.'))
        + p('Consejo nuestro: manda el mensaje en horario de oficina, escribe con mayúsculas y puntos como en un correo y adjunta el PDF en el mismo envío. Para el asunto, el saludo y la firma te sirve ' + a(r(S.correo), 'la guía del correo formal') + '.') },

      { h2: '¿La carta de presentación para prácticas profesionales o servicio social la hago yo?', html: p('Casi siempre <b>la emite tu escuela</b>. En la FAD de la UNAM, por ejemplo, para pedirla te solicitan tu último historial académico, tu credencial y el <b>nombre completo y cargo</b> de la persona a quien va dirigida, con el nombre de la empresa o institución, y la mandan a tu correo.')
        + p('Consejo nuestro: antes de pedirla en tu escuela, consigue esos datos con la empresa. Si la escuela tarda, puedes mandar tu propia carta de presentación (la plantilla de arriba) y avisar que la carta oficial va en camino.')
        + caja('Mensaje para pedir los datos a la empresa', p('Hola, [nombre]. Para tramitar mi carta de presentación de prácticas profesionales en [escuela], necesito el nombre completo y el cargo de la persona a quien va dirigida, y el nombre del área o programa. ¿Me los podría compartir? Gracias.')) },

      { h2: 'Errores que te pueden costar la entrevista', html: tabla(['Error', 'Qué hacer en su lugar'], [
          ['Mandar la misma carta a 20 vacantes, con el nombre de otra empresa.', 'Cambia el puesto, la empresa y los ejemplos. Revisa el nombre de la empresa dos veces.'],
          ['Repetir tu CV renglón por renglón.', 'La Universidad Veracruzana recomienda no repetir lo que ya está en el CV: elige dos o tres ejemplos y cuéntalos.'],
          ['Escribir «soy responsable, proactivo y dinámico».', 'Cambia cada adjetivo por algo que hiciste y que se pueda comprobar.'],
          ['Hablar de cuánto quieres ganar.', 'La misma guía recomienda no hablar de salario si el anuncio no lo pide. Pregúntalo en la entrevista.'],
          ['Poner edad, estado civil, religión o foto sin que te los pidan.', 'Esos datos no dicen si puedes hacer el trabajo. La Ley Federal del Trabajo prohíbe negarse a aceptar trabajadores por esos motivos (artículo 133, fracción I).'],
          ['Prometer «les llamaré la próxima semana» y no hacerlo.', 'Si dices que darás seguimiento, anótalo en tu calendario. Si no, mejor no lo prometas.'],
        ], 'Consejo nuestro, con las recomendaciones de la Bolsa de Trabajo de la Universidad Veracruzana.')
        + caja('Ojo con las vacantes falsas', p('La Ley Federal del Trabajo prohíbe a quien contrata <b>exigir o aceptar dinero</b> de los trabajadores para admitirlos en el empleo (artículo 133, fracción III). Consejo nuestro: si después de mandar tu carta te piden pagar un curso, un uniforme o un «registro» antes de contratarte, desconfía. Para buscar vacantes, el gobierno tiene el ' + ext('https://www.empleo.gob.mx/', 'Portal del Empleo') + '.')) },

      { h2: 'Antes de enviarla, revisa', html: p('Lista de revisión, consejo nuestro. Si alguna respuesta es «no», corrígela antes de enviar:')
        + ul([
          '¿El primer párrafo dice el <b>nombre exacto del puesto</b> y dónde viste la vacante?',
          '¿El segundo párrafo tiene <b>al menos dos ejemplos con un dato</b> (cuánto, cuántos, desde cuándo)?',
          '¿El nombre de la empresa y de la persona están bien escritos?',
          '¿Dice que adjuntas tu CV y trae tu <b>celular y tu correo</b>?',
          '¿Cabe en una hoja y está en PDF con tu nombre en el archivo?',
          '¿Podrías explicar en una entrevista todo lo que escribiste?',
        ])
        + p('Si te llaman, el siguiente paso es la entrevista: prepárala con ' + a(r(S.entrevista), 'la guía de la entrevista de trabajo sin experiencia') + '.') },
    ],
    faq: [
      { p: '¿Qué es una carta de presentación para empleo?', r: 'Es una hoja que acompaña tu CV y explica por qué encajas en una vacante concreta. Tiene tres partes: quién eres y a qué puesto aplicas, por qué encajas con ejemplos, y un cierre con tu teléfono. No debe pasar de una cuartilla.' },
      { p: '¿Cómo hacer una carta de presentación si no tengo experiencia laboral?', r: 'Usa ejemplos de la escuela, del negocio de tu familia, del voluntariado o de cursos que terminaste. Por cada requisito del anuncio escribe una prueba con un dato, por ejemplo: «Cobro y cuadro la caja en la tienda de mi familia los fines de semana desde 2024».' },
      { p: '¿Cómo enviar una carta de presentación por correo?', r: 'Escribe en el asunto el puesto y tu nombre, pon en el cuerpo un mensaje corto con la vacante, tu disponibilidad y tu celular, y adjunta la carta y el CV en PDF con tu nombre en el archivo.' },
      { p: '¿La carta de presentación va antes o después del CV?', r: 'Antes. Si la entregas impresa, va encima del CV; si la mandas por correo, adjunta los dos archivos y menciona en el mensaje que van la carta y el CV.' },
      { p: '¿Cuánto debe medir una carta de presentación?', r: 'Máximo una cuartilla, con párrafos de dos a cuatro oraciones. Una carta corta y con ejemplos concretos se lee completa; una larga y general, casi nunca.' },
      { p: '¿Quién hace la carta de presentación para prácticas profesionales?', r: 'Casi siempre la emite tu escuela. Te piden el nombre completo y el cargo de la persona a quien va dirigida y el nombre de la empresa, así que consigue esos datos antes de solicitarla.' },
    ],
    fuentes: [F.uvCartaPresentacion, F.fadPracticas, F.lftPresentacion, F.empleo],
    relacionadas: [S.cv, S.entrevista, S.correo],
  },
  // =============== 37. Cómo empezar a correr desde cero (siguiente paso: rutina de ejercicio en casa, para la fuerza) ===============
  // Revisada el 28 de diciembre de 2026 contra: NHS, Couch to 5K running plan (9 semanas, 3 carreras por semana con días de
  // descanso en medio; cada sesión con 5 minutos de caminata para calentar y 5 para enfriar; semana 1: correr 1 minuto y
  // caminar 1 minuto 30 segundos, 7 veces, y 1 minuto final; semana 5, carrera 3: 20 minutos seguidos; semana 9: 30 minutos
  // seguidos; «it's totally okay to repeat a week»; botana ligera con carbohidratos 1 a 2 horas antes, como un plátano o un
  // pan tostado; ropa reflejante y rutas iluminadas si está oscuro; agua en días calurosos; «speak to a GP first if you're
  // worried about your health») y Get running with Couch to 5K (9 semanas o más, a tu ritmo; atención con audífonos a
  // peatones, ciclistas y vehículos); HealthyChildren.org (AAP): Correr (aumentar no más del 10 % por semana; cambiar los
  // tenis cada 6 meses o 300 a 500 millas; lesiones por hacer mucho y muy rápido, pie plano o arco alto, lesiones previas,
  // terreno o clima; fortalecer cadera, glúteos, abdomen, rodilla y tobillo; superficies blandas y planas) y Dolor del
  // periostio (la periostitis es la causa más común del dolor de espinilla en corredores; seguir corriendo puede volverla
  // fractura por estrés; reposo sin correr; aumento máximo de 10 % por semana); OMS (150 a 300 minutos moderados o 75 a 150
  // vigorosos); CDC (prueba del habla; fuerza al menos 2 días); NIDDK (parar ante dolor u opresión en el pecho, falta de
  // aliento extrema, mareo o náuseas); NHLBI (consultar al médico si hay una condición de salud). El ejemplo de Diego, la
  // tabla de tenis, el registro, los pasos de la primera salida y los errores son consejo nuestro y se dicen así. No da
  // diagnósticos ni promete kilos. No caduca: revisar en diciembre de 2027 que el plan del NHS siga igual.
  {
    slug: S.correr, llamado: 'correrFuerza', actualizado: '2026-12-28', actualizadoTxt: 'diciembre de 2026',
    titulo: 'Cómo empezar a correr desde cero: plan de 9 semanas',
    descripcion: 'Sal a correr esta semana con un plan gratuito de 3 días: de correr 1 minuto a 30 seguidos en 9 semanas, sin cansarte de más ni lastimarte.',
    h1: 'Cómo empezar a correr desde cero: plan de 9 semanas, 3 días a la semana y sin lastimarte',
    lead: 'Si nunca has corrido o te ahogas a la primera cuadra, no empieces corriendo: empieza <b>alternando 1 minuto de trote con 1 minuto y medio de caminata</b>, 3 días a la semana. Así arranca el plan gratuito del Servicio Nacional de Salud del Reino Unido (NHS), que en <b>9 semanas</b> te lleva a correr <b>30 minutos seguidos</b>. Abajo lo tienes traducido semana por semana, con lo que necesitas para salir mañana y las señales para parar.',
    secciones: [
      { h2: '¿Cómo empezar a correr desde cero?', html: caja('Lo esencial', ul([
          'Corre <b>3 días a la semana</b> con un día de descanso en medio, por ejemplo lunes, miércoles y viernes (NHS).',
          'Cada salida dura <b>25 a 40 minutos</b>: 5 de caminata para calentar, los bloques de trote y caminata, y 5 de caminata para enfriar.',
          'Ve tan lento que <b>puedas hablar</b>. Si no puedes decir una frase completa, baja el ritmo o camina.',
          'Si una semana te costó mucho, <b>repítela</b>. El NHS lo dice tal cual: está bien repetir una semana.',
        ]))
        + p('El error más común es salir a correr «hasta donde aguante»: terminas ahogado, te duelen las piernas dos días y no vuelves. Alternar trote y caminata hace lo contrario, y solo necesitas un cronómetro en el celular y unos tenis cómodos.') },

      { h2: 'Tu primera salida, paso a paso', html: ol([
          ['Elige tus 3 días y tu hora', 'Apúntalos en el calendario del celular con alarma. Que sean días con descanso en medio.'],
          ['Elige una ruta plana y segura', 'Un parque, la pista de una unidad deportiva o una calle con banqueta amplia e iluminada. Si sales de noche o muy temprano, usa algo reflejante (NHS).'],
          ['Come algo ligero 1 a 2 horas antes', 'Por ejemplo, un plátano o un pan tostado (NHS), y lleva agua si hace calor.'],
          ['Camina 5 minutos', 'A paso firme, para calentar.'],
          ['Haz 7 veces: trota 1 minuto y camina 1 minuto 30 segundos', 'Al final, trota 1 minuto más.'],
          ['Camina 5 minutos más', 'Para enfriar. Luego estira las piernas suave. En total: 28 minutos y medio.'],
          ['Anota', 'Cómo te fue, en el registro que está al final de la guía.'],
        ])
        + p('Consejo nuestro: programa el cronómetro de intervalos del celular (o busca «temporizador de intervalos» en tu tienda de apps) para que vibre en cada cambio y no tengas que ir viendo la pantalla. El NHS también tiene su app gratuita Couch to 5K, en inglés.') },

      { h2: 'Plan para correr desde cero: semana por semana', html: p('Este es el plan Couch to 5K del NHS, traducido. Todas las salidas empiezan con 5 minutos de caminata y terminan con otros 5; en la tabla solo va la parte de en medio. Cuando una semana tiene salidas distintas, se indican por separado.')
        + tabla(['Semana', 'Lo que haces en cada salida (3 por semana)', 'Duración total'], [
          ['1', 'Trota 1 min y camina 1 min 30 s, <b>7 veces</b>; trota 1 min final', '28 min 30 s'],
          ['2', 'Trota 1 min 30 s y camina 2 min, <b>5 veces</b>; trota 1 min 30 s final', '29 min'],
          ['3', 'Trota 1 min 30 s, camina 1 min 30 s, trota 3, camina 3, trota 1 min 30 s, camina 1 min 30 s, trota 3', '25 min'],
          ['4', 'Trota 3, camina 1 min 30 s, trota 5, camina 2 min 30 s, trota 3, camina 1 min 30 s, trota 5', '31 min 30 s'],
          ['5', 'Salida 1: trota 5, camina 3, trota 5, camina 3, trota 5 · Salida 2: trota 8, camina 5, trota 8 · Salida 3: <b>trota 20 minutos seguidos</b>', '30 a 31 min'],
          ['6', 'Salida 1: trota 5, camina 3, trota 8, camina 3, trota 5 · Salida 2: trota 10, camina 3, trota 10 · Salida 3: <b>trota 25 minutos seguidos</b>', '33 a 35 min'],
          ['7', 'Trota <b>25 minutos</b> seguidos', '35 min'],
          ['8', 'Trota <b>28 minutos</b> seguidos', '38 min'],
          ['9', 'Trota <b>30 minutos</b> seguidos', '40 min'],
        ], 'Plan Couch to 5K del NHS (Servicio Nacional de Salud del Reino Unido). Minutos, salvo donde dice segundos. La duración total incluye el calentamiento y el enfriamiento.')
        + p('El nombre dice «5K», pero el plan mide <b>tiempo, no distancia</b>: la meta es trotar 30 minutos sin parar. Si en ese tiempo no llegas a 5 kilómetros, vas bien igual. El NHS dice que puedes terminarlo en <b>9 semanas o más</b>, a tu ritmo.') },

      { h2: '¿Cómo empezar a correr y no cansarse tan rápido?', html: p('Cansarte un poco es normal. Ahogarte en el primer minuto casi siempre quiere decir una cosa: vas demasiado rápido.')
        + tabla(['Lo que sientes', 'Qué quiere decir', 'Qué hacer'], [
          ['Puedes hablar, pero no cantar', 'Intensidad moderada (CDC)', 'Ese es el ritmo de trote que buscas al empezar.'],
          ['No puedes decir más de unas palabras sin tomar aire', 'Intensidad vigorosa (CDC)', 'Baja el ritmo. Trotar casi a paso de caminata está bien.'],
          ['Te dan punzadas en el costado', 'Consejo nuestro: suele pasar al ir rápido o con el estómago lleno', 'Camina, respira hondo y suelta el aire despacio hasta que pase.'],
          ['No llegas al final de un bloque', 'La semana todavía es mucho para ti', 'Termina caminando y repite esa semana antes de pasar a la siguiente.'],
        ], 'Prueba del habla de los CDC. Lo demás es consejo nuestro.')
        + p('Consejo nuestro: haz pasos cortos y ligeros, con la mirada al frente y los hombros sueltos. El NHS da la misma idea en su semana 1: cabeza arriba, espalda recta y hombros relajados.') },

      { h2: '¿Cuánto correr si soy principiante?', html: p('Lo que marca el plan: <b>3 salidas de 25 a 40 minutos por semana</b>. No hace falta más para avanzar.')
        + p('Para tu salud en general, la OMS recomienda a los adultos de <b>150 a 300 minutos a la semana</b> de actividad moderada o de <b>75 a 150</b> de actividad vigorosa, y los CDC suman ejercicios de fuerza <b>al menos 2 días</b>. Tus 3 salidas son un buen pedazo de eso; los días sin correr puedes caminar o hacer la ' + a(r(S.ejercicio), 'rutina de ejercicio en casa sin pesas') + ', que fortalece las piernas y la cadera que usas al correr.')
        + p('Cuando termines el plan y quieras correr más, sube poco a poco: la Academia Americana de Pediatría (AAP) recomienda aumentar <b>no más del 10 % por semana</b>. Si esta semana corres 90 minutos en total, la próxima no pases de 99.') },

      { h2: 'Ejemplo: así cabe el plan en una semana con trabajo y escuela', html: ejemplo('Diego tiene 20 años, estudia en la mañana y trabaja de 4 a 9 de la noche en una tienda. Su única hora libre fija es de 6:00 a 7:00 de la mañana. Así arma su semana 1:', tabla(['Día', 'Qué hace', 'Tiempo'], [
          ['Lunes', 'Salida 1 en el parque que le queda a 5 minutos: camina 5, 7 bloques de trote y caminata, camina 5', '6:10 a 6:40'],
          ['Martes', 'Descanso. Se va caminando rápido a la escuela en vez de tomar el camión dos paradas', '15 min'],
          ['Miércoles', 'Salida 2, igual que el lunes', '6:10 a 6:40'],
          ['Jueves', 'Rutina de fuerza en casa: 2 rondas de 6 ejercicios', '6:15 a 6:35'],
          ['Viernes', 'Salida 3, igual que el lunes', '6:10 a 6:40'],
          ['Sábado y domingo', 'Descanso', '—'],
        ]) + p('El miércoles durmió mal y no pudo trotar el último bloque: lo terminó caminando, y el viernes le salió completo. Para no negociar consigo mismo a las 6 de la mañana, deja la ropa y los tenis listos junto a la cama desde la noche anterior.'))
        + p('Si no sabes de dónde sacar esa media hora, en la guía de ' + a(r(S.tiempo), 'cómo organizar mi tiempo') + ' cuentas tus horas libres y armas un horario semanal. Y si correr temprano te quita sueño, revisa ' + a(r(S.dormir), 'cómo dormir mejor') + '.') },

      { h2: '¿Qué tenis usar para empezar a correr?', html: p('No necesitas los más caros. Necesitas que te queden bien y que no estén acabados. Esto dice la AAP:')
        + tabla(['Si tu pie es…', 'Busca tenis de…', 'Cómo saberlo (prueba de la AAP)'], [
          ['Plano', '<b>Control de movimiento</b>', 'Moja tu pie y písalo sobre un cartón: la huella sale casi completa'],
          ['De arco normal', '<b>Estabilidad</b>', 'La huella muestra la curva del arco a medias'],
          ['De arco alto', '<b>Acolchonado</b>', 'Casi solo se marcan el talón y la parte de adelante'],
        ], 'Tipos de pie y de tenis según HealthyChildren.org (AAP).')
        + ul([
          'Que <b>ajusten bien</b>: ni apretados ni flojos. Pruébatelos en la tarde, con los calcetines con los que vas a correr (consejo nuestro).',
          'Cámbialos <b>cada 6 meses o cada 300 a 500 millas</b> (unos 480 a 800 km), lo que pase primero (AAP).',
          'Ropa: la que te deje moverte cómodo (NHS). Consejo nuestro: evita playeras de algodón grueso en días de calor, porque se empapan y rozan.',
        ]) },

      { h2: '¿Cómo empezar a correr con sobrepeso o si nunca has hecho ejercicio?', html: p('El mismo plan sirve, porque empieza con bloques de 1 minuto y mucha caminata. Solo ajusta dos cosas:')
        + ol([
          ['Si tienes una condición de salud', 'Por ejemplo presión alta, diabetes, asma o algo del corazón, o si te preocupa tu salud: habla con tu médico antes de empezar (NHLBI y NHS). Si tienes IMSS, ve a tu Unidad de Medicina Familiar.'],
          ['Si la semana 1 te queda grande', 'Consejo nuestro: haz primero 1 o 2 semanas de caminata rápida de 30 minutos, 3 días, y luego empieza el plan. Repetir semanas no es hacer trampa.'],
        ])
        + p('La AAP recomienda correr en <b>superficies blandas y planas</b>, de preferencia tierra o pasto, lo que ayuda si te pesan las rodillas. Y una aclaración honesta: esta guía no promete kilos. Los beneficios que citan la OMS y los CDC son para tu salud; si tu meta es bajar de peso, platícalo con tu médico.') },

      { h2: '¿Cuándo parar? Dolor de espinilla y otras señales', html: tabla(['Señal', 'Qué hacer', 'Fuente'], [
          ['<b>Dolor u opresión en el pecho</b>, el cuello, el hombro o el brazo', 'Detente y busca ayuda de inmediato.', 'NIDDK'],
          ['Falta de aliento extrema, mareo o náuseas', 'Detente y busca ayuda de inmediato.', 'NIDDK'],
          ['Dolor en la orilla de adentro de la espinilla', 'Es la causa más común de dolor de espinilla en corredores (periostitis). Deja de correr y descansa: seguir corriendo puede volverla una fractura por estrés.', 'AAP'],
          ['Dolor en un punto exacto del hueso, que empeora con los días', 'Consulta al médico.', 'AAP'],
          ['Piernas cargadas uno o dos días después', 'Es normal al empezar. Camina, estira suave y sigue el plan.', 'Consejo nuestro'],
        ])
        + p('El NHS lo resume en una línea: escucha a tu cuerpo, ve a tu ritmo y <b>para si algo no se siente bien</b>.') },

      { h2: 'Errores comunes al empezar a correr', html: tabla(['Error', 'Qué hacer en su lugar'], [
          ['Salir a correr «hasta donde aguante» el primer día.', 'Semana 1: bloques de 1 minuto. Lo difícil es volver el miércoles, no aguantar el lunes.'],
          ['Correr diario porque vas motivado.', '3 días con descanso en medio, como marca el NHS. Los otros días, camina o haz fuerza.'],
          ['Correr con los tenis viejos de la escuela, ya sin suela.', 'Revisa la suela y el tiempo de uso: la AAP pide cambiarlos cada 6 meses o 300 a 500 millas.'],
          ['Ir con audífonos a todo volumen por calles con tráfico.', 'Volumen bajo o un solo audífono, y atento a peatones, bicis y coches (NHS).'],
        ], 'Consejo nuestro, salvo lo atribuido a las fuentes.') },

      { h2: 'Registro para copiar', html: p('Cópialo en tus notas y llena una línea por salida (consejo nuestro). Ver las 27 palomitas juntas ayuda más que cualquier frase motivadora.')
        + caja('Registro de mi plan, listo para copiar', ul([
          'Mis días: ___, ___ y ___ · Mi hora: ___ · Mi ruta: ___',
          'Semana ___ · Salida 1: ¿completa? sí / no · ¿Cómo me sentí? (1 a 5): ___',
          'Semana ___ · Salida 2: ¿completa? sí / no · ¿Cómo me sentí?: ___',
          'Semana ___ · Salida 3: ¿completa? sí / no · ¿Cómo me sentí?: ___',
          '¿Paso a la siguiente semana? Sí, si completé las 3 salidas · No, si me faltó alguna: la repito',
          'Dolor que no se quitó en 2 o 3 días: ___ (si hay, no corro y lo reviso)',
        ])) },
    ],
    faq: [
      { p: '¿Cómo empezar a correr desde cero?', r: 'Alterna trote y caminata 3 días a la semana, con un día de descanso en medio. La primera semana del plan Couch to 5K del NHS es: 5 minutos caminando, 7 veces 1 minuto de trote y 1 minuto 30 segundos de caminata, 1 minuto más de trote y 5 minutos caminando.' },
      { p: '¿Cuánto tiempo tarda en correr 5 km un principiante?', r: 'El plan del NHS lleva en 9 semanas a trotar 30 minutos seguidos, y dice que puedes tardar más si lo necesitas. Mide tiempo, no distancia: según tu ritmo, en 30 minutos puedes llegar a 5 km o quedarte un poco antes.' },
      { p: '¿Cómo empezar a correr y no cansarse?', r: 'Trota tan lento que puedas hablar pero no cantar, que es la intensidad moderada según los CDC, y alterna con caminata. Si te ahogas, baja el ritmo o camina; si no terminas una semana, repítela.' },
      { p: '¿Cuántos días a la semana debo correr si soy principiante?', r: 'Tres, con un día de descanso entre cada salida, como marca el plan del NHS. Los demás días puedes caminar o hacer ejercicios de fuerza: los CDC recomiendan fuerza al menos 2 días a la semana.' },
      { p: '¿Es mejor correr en la mañana o en la noche?', r: 'La mejor hora es la que puedes cumplir 3 veces por semana. Si corres de noche o muy temprano, el NHS recomienda usar ropa reflejante y rutas iluminadas. Come algo ligero 1 a 2 horas antes, como un plátano.' },
      { p: '¿Sirve correr en la caminadora para empezar?', r: 'Sí, puedes seguir el mismo plan de tiempos en caminadora. Consejo nuestro: usa una velocidad a la que puedas hablar y bájala en los bloques de caminata.' },
      { p: '¿Por qué me duelen las espinillas al correr?', r: 'La causa más común en corredores es la periostitis, casi siempre por aumentar el ejercicio muy rápido, según la Academia Americana de Pediatría. Deja de correr y descansa; si el dolor está en un punto exacto o empeora, consulta al médico.' },
    ],
    fuentes: [F.nhsC25Plan, F.nhsC25, F.aapCorrer, F.aapEspinilla, F.omsActividad, F.cdcAdultos, F.cdcIntensidad, F.niddkActivo, F.nhlbiRiesgos],
    relacionadas: [S.ejercicio, S.tiempo, S.dormir],
  },
  // =============== 38. Acta de nacimiento en línea (siguiente paso: reducir el peso de los archivos que pide la corrección) ===============
  // Revisada el 28 de diciembre de 2026 contra: Plataforma Nacional del Registro Civil (miregistrocivil.gob.mx), fichas de
  // requisitos idTramite=1 (acta de nacimiento en línea: cuenta Llave MX; CURP o, en su lugar, nombre completo, fecha y lugar
  // de nacimiento; pago en línea; costo diferente por entidad federativa; respuesta inmediata; sin vigencia; copia digital
  // oficial; validez en cevar.registrocivil.gob.mx), idTramite=4 (captura de registro de acta: Llave MX, identificación
  // oficial vigente del titular y el acta en PDF, JPG o PNG; 5 días; costo por entidad), idTramite=5 (corrección de datos
  // generados por error al digitalizar el acta: mismos requisitos; 5 días), idTramite=6 (aclaración administrativa: además,
  // documentos que comprueben el dato y pago; 5 días) e idTramite=7 (constancia de inexistencia: nombre, fecha y lugar de
  // nacimiento y nombres de la madre y el padre; inmediata); RENAPO (lista «Expedición de la copia certificada del acta de
  // nacimiento en línea» y la copia certificada autorizada en una oficina consular); SEGOB-RENAPO, Anexo 1 «Formato Único
  // del Acta de Nacimiento» (identificador electrónico de 20 dígitos verificable en línea, código de verificación ligado a la
  // CURP, código QR, firma electrónica avanzada con los mismos efectos jurídicos que la autógrafa, y la impresión en hoja
  // blanca tipo bond, a color o en blanco y negro, plenamente válida para cualquier trámite), e INE (documentos para la
  // credencial: el acta no tiene que ser reciente). Los costos no se publican por estado en la fuente oficial: la guía no da
  // montos. La tabla de errores, la lista, el mensaje y el ejemplo de Fernanda son nuestros y se dicen así.
  // No caduca por año: revisar en junio de 2027 que la plataforma siga pidiendo lo mismo.
  {
    slug: S.acta, llamado: 'pesoActa', actualizado: '2026-12-28', actualizadoTxt: 'diciembre de 2026',
    titulo: 'Acta de nacimiento en línea: paso a paso y si no aparece',
    descripcion: 'Descarga hoy tu acta de nacimiento en línea en la página oficial, sin pagarle de más a páginas falsas, y qué hacer si no aparece o tiene errores.',
    h1: 'Acta de nacimiento en línea: cómo sacarla en la página oficial, cuánto cuesta y qué hacer si no aparece',
    lead: 'Para sacar tu acta de nacimiento en línea necesitas tres cosas: una cuenta de <b>Llave MX</b>, tu <b>CURP</b> (o tu nombre completo, fecha y lugar de nacimiento) y pagar en línea lo que cobra el estado donde te registraron. La página oficial es la <b>Plataforma Nacional del Registro Civil</b> (miregistrocivil.gob.mx) y la descargas <b>al momento</b>. Abajo están los pasos, cómo no caer en páginas que cobran de más y qué hacer si tu acta no aparece o sale con un error.',
    secciones: [
      { h2: '¿Cómo sacar el acta de nacimiento en línea?', html: caja('Lo esencial', ul([
          'La página oficial es <b>miregistrocivil.gob.mx</b>. Si la dirección no termina en <b>.gob.mx</b>, no es del gobierno (consejo nuestro).',
          'Necesitas <b>Llave MX</b>, tu CURP o tus datos de nacimiento, y pagar en línea. El costo lo pone <b>cada estado</b>.',
          'La entrega es <b>inmediata</b> y el acta <b>no tiene vigencia</b>, según la plataforma.',
          'Impresa en <b>hoja blanca</b>, a color o en blanco y negro, es válida para cualquier trámite (SEGOB).',
        ]))
        + p('Estos son los pasos tal como los pide la plataforma, con lo que nosotros revisaríamos en cada uno:')
        + ol([
          ['Crea tu Llave MX o inicia sesión', `Es la cuenta única del gobierno para trámites en línea. Si no la tienes, en ${a(r(S.llave), 'cómo crear tu Llave MX')} está el paso a paso; tarda unos minutos.`],
          ['Entra a la Plataforma Nacional del Registro Civil', 'Escribe tú la dirección <b>miregistrocivil.gob.mx</b> en el navegador o entra desde gob.mx, en «Acta de nacimiento». Consejo nuestro: no le des clic a anuncios ni a ligas que te mandan por WhatsApp.'],
          ['Elige «Acta de nacimiento en línea»', 'Captura la <b>CURP</b> de la persona registrada. Si no la tienes a la mano, usa su nombre completo, fecha y lugar de nacimiento.'],
          ['Revisa los datos antes de pagar', 'Que sean tu nombre, tus apellidos, tu fecha y tu estado. Si algo no coincide, no pagues todavía: más abajo está qué hacer.'],
          ['Paga en línea', 'El monto depende del estado donde te registraron y la plataforma te lo muestra antes de cobrar.'],
          ['Descarga el PDF y guárdalo en dos lugares', 'Consejo nuestro: en tu celular y en tu correo o tu nube, con un nombre claro como «Acta-Nacimiento-Fernanda-Ruiz.pdf». Así no vuelves a pagar la próxima vez.'],
        ])
        + p('¿Es tu primera credencial para votar o tu cartilla? Esta es justo la acta que vas a llevar: revisa también los requisitos de ' + a(r(S.ine), 'la primera credencial del INE') + ' y de ' + a(r(S.cartilla), 'la cartilla militar') + '.') },

      { h2: '¿Cuánto cuesta el acta de nacimiento en línea?', html: p('Depende del estado donde te registraron, no de donde vives ahora. La Plataforma Nacional del Registro Civil lo dice así: el costo es <b>diferente por entidad federativa</b>, y no publica una tabla única de montos. Por eso aquí no te damos una cifra que podría estar vieja.')
        + p('Lo que sí puedes hacer es comparar: si una página te cobra mucho más de lo que te marca la plataforma oficial para tu estado, es un intermediario o un fraude (consejo nuestro).')
        + caja('Antes de pagar, revisa esto', ul([
          'La dirección dice <b>miregistrocivil.gob.mx</b> o <b>gob.mx</b>, sin guiones ni palabras extra como «acta-gob» o «tramite-acta».',
          'Te pidió entrar con <b>Llave MX</b>. Una página que solo pide tu CURP y tu tarjeta no es la oficial.',
          'Ves tus datos y el monto <b>antes</b> de pagar.',
          'Nadie te pide pagar por transferencia a una persona ni por WhatsApp.',
        ]))
        + nota('Lista propia de Vorka Learn. Si ya le diste tus datos de tarjeta a una página falsa, llama a tu banco y bloquéala; en ' + a('/learn/finanzas/fraude-por-whatsapp/', 'la guía de fraudes') + ' está qué más hacer.') },

      { h2: '¿El acta de nacimiento impresa en hoja blanca es válida?', html: p('Sí. El documento oficial de SEGOB y RENAPO sobre el Formato Único del Acta de Nacimiento dice que las actas impresas en <b>hoja blanca tipo bond</b>, a color o en blanco y negro, son <b>plenamente válidas para realizar cualquier trámite</b>.')
        + p('Lo que la hace válida no es el papel: es la <b>firma electrónica avanzada</b>, que según ese documento produce los mismos efectos que una firma a mano, y tres datos para verificarla:')
        + tabla(['Dato', 'Dónde está', 'Para qué sirve'], [
          ['Identificador electrónico', 'Arriba: una serie de <b>20 dígitos</b>', 'Distingue cada impresión y se verifica en línea'],
          ['Código de verificación', 'Abajo, junto a la firma', 'Comprueba los datos y liga el acta con tu CURP'],
          ['Código QR', 'Abajo', 'Permite verificar que el acta es auténtica'],
        ])
        + p('Si en una ventanilla dudan de tu acta impresa, la plataforma tiene una consulta de validez en <b>cevar.registrocivil.gob.mx</b>, donde se revisa el folio del acta digital.')
        + caja('Mensaje si te rechazan el acta impresa (cópialo y cambia lo que está entre corchetes)', p('Buen día. Les entrego mi acta de nacimiento descargada de la Plataforma Nacional del Registro Civil el [fecha]. Trae firma electrónica avanzada, identificador electrónico y código QR, y se puede verificar en cevar.registrocivil.gob.mx. El Formato Único del Acta de Nacimiento de SEGOB señala que la impresión en hoja blanca es válida para cualquier trámite. ¿Me pueden indicar por escrito qué documento necesitan en su lugar? Gracias.'))
        + p('Consejo nuestro: pide la respuesta por escrito o por correo. Muchas veces el problema se resuelve ahí, y si no, ya sabes exactamente qué te piden.') },

      { h2: '¿Cuánto tiempo es válida el acta de nacimiento?', html: p('La plataforma dice que el acta en línea es <b>sin vigencia</b>: no caduca. Para tu credencial de elector, el INE tampoco pide que sea reciente; basta con que sea legible y no esté maltratada.')
        + p('Lo que pasa es que algunas escuelas, empresas o dependencias piden un acta «actualizada» o «reciente» por sus propias reglas. Consejo nuestro: pregunta de cuántos meses la aceptan antes de pagar otra. Si ya la tienes en PDF, a veces basta con imprimir de nuevo la que descargaste.')
        + ejemplo('Fernanda tiene 17 años, vive en Celaya y en enero tiene que entregar su acta para la inscripción de la prepa y, al cumplir 18, para su credencial del INE.', ul([
          'Crea su Llave MX con su CURP, su celular y su correo un domingo en la noche.',
          'Entra a miregistrocivil.gob.mx, pone su CURP y ve que la plataforma le muestra el costo de Guanajuato antes de pagar.',
          'Paga en línea con ayuda de su mamá, descarga el PDF y lo guarda en su celular y en su correo.',
          'Imprime dos copias en hoja blanca: una para la prepa y otra para la carpeta de papeles del INE.',
          'Meses después, cuando el INE le pide su acta, no paga otra: imprime la misma, porque no caduca.',
        ])) },

      { h2: '¿Qué hago si no aparece mi acta de nacimiento en línea?', html: p('Si la plataforma no encuentra tu acta, casi siempre es porque tu registro todavía no está capturado en el sistema nacional o porque buscaste con un dato distinto. Ve en este orden:')
        + ol([
          ['Busca de las dos formas', 'Primero con tu CURP y luego con tu nombre completo, fecha y lugar de nacimiento tal como vienen en tu acta en papel, con los mismos acentos y apellidos.'],
          ['Revisa tu CURP', `Si tu CURP tiene un error, la búsqueda puede fallar. Consúltala gratis; si hay que corregirla, RENAPO lo hace en un módulo CURP con tu identificación y tu acta como documento probatorio. En ${a(r(S.curp), 'la guía de la CURP')} te explicamos cómo prepararte.`],
          ['Pide la «Captura de registro de acta»', 'Es un trámite de la misma plataforma para que digitalicen tu acta. Pide Llave MX, tu <b>identificación oficial vigente</b> y tu acta en papel escaneada o fotografiada, en <b>PDF, JPG o PNG</b>. La respuesta tarda <b>5 días</b> y el costo depende del estado.'],
          ['Si nunca te registraron', 'La plataforma tiene una <b>constancia de inexistencia</b> de acta de nacimiento: pide nombre completo, fecha y lugar de nacimiento y los nombres de tu mamá y tu papá. El registro como tal se hace en el Registro Civil de tu estado.'],
        ])
        + p('Si naciste fuera de México y te registraron en un consulado, RENAPO tiene un trámite aparte: la copia certificada del acta autorizada en una oficina consular de México.') },

      { h2: '¿Qué hago si mi acta de nacimiento tiene errores?', html: p('Primero identifica de dónde viene el error, porque cada caso tiene su trámite en la misma plataforma, con Llave MX y una respuesta en <b>5 días</b>:')
        + tabla(['Si el error…', 'Trámite', 'Qué necesitas'], [
          ['Está en la versión digital, pero tu acta en papel está bien', 'Corrección de registro de acta', 'Identificación oficial vigente y el acta en PDF, JPG o PNG'],
          ['Viene desde tu acta original (un nombre mal escrito, una fecha)', 'Aclaración administrativa de acta', 'Lo mismo, más los <b>documentos que comprueben</b> el dato correcto y el pago'],
          ['Es de tu CURP, no del acta', 'Corrección de la CURP con RENAPO, en un módulo CURP', 'Tu identificación y tu acta como documento probatorio'],
        ])
        + nota('Tabla propia de Vorka Learn con los trámites que publica la Plataforma Nacional del Registro Civil. Los costos varían por estado.')
        + p('Consejo nuestro: los portales suelen rechazar archivos pesados o borrosos. Escanea con buena luz, que se lean las cuatro esquinas, y si el PDF pesa mucho, ' + a('/learn/herramientas/reducir-peso/', 'redúcele el peso') + ' antes de subirlo.')
        + caja('Lista para revisar tu acta en 2 minutos', ul([
          'Nombre y apellidos, letra por letra, con acentos.',
          'Fecha y lugar de nacimiento.',
          'Tu CURP impresa en el acta coincide con la de tu INE o tu escuela.',
          'Nombres de tu mamá y tu papá.',
          'Se leen el identificador electrónico, el código de verificación y el QR.',
        ])) },
    ],
    faq: [
      { p: '¿Cómo sacar el acta de nacimiento en línea?', r: 'En la Plataforma Nacional del Registro Civil (miregistrocivil.gob.mx): entra con tu Llave MX, captura tu CURP o tu nombre completo, fecha y lugar de nacimiento, paga en línea y descarga el PDF al momento.' },
      { p: '¿Puedo sacar mi acta de nacimiento sin CURP?', r: 'Sí. La plataforma acepta, en lugar de la CURP, el nombre completo, la fecha y el lugar de nacimiento de la persona registrada. Lo que sí necesitas es una cuenta de Llave MX.' },
      { p: '¿El acta de nacimiento en línea es gratis?', r: 'No en la plataforma oficial: se paga y el costo lo pone cada estado. Desconfía de páginas que prometen el acta «gratis» o que cobran mucho más de lo que muestra la plataforma para tu estado.' },
      { p: '¿Puedo sacar un acta de nacimiento de otro estado?', r: 'Sí. La plataforma es nacional: buscas tu acta desde donde estés y pagas lo que cobra el estado donde te registraron.' },
      { p: '¿Cuánto tarda el acta de nacimiento en línea?', r: 'La plataforma indica que la respuesta es inmediata: pagas y descargas. Si tu acta no aparece y pides la captura de registro, ese trámite tarda 5 días.' },
      { p: 'Pagué mi acta de nacimiento en línea y no aparece, ¿qué hago?', r: 'Primero confirma que pagaste en miregistrocivil.gob.mx y no en una página parecida. Luego entra con tu Llave MX y revisa el estado de tu trámite en la misma plataforma. Si pagaste en una página falsa, avisa a tu banco.' },
      { p: '¿El acta de nacimiento tiene vigencia?', r: 'No. La plataforma la marca como sin vigencia y el INE no pide que sea reciente. Algunas escuelas o empresas piden una «actualizada» por sus reglas: pregunta de cuántos meses la aceptan.' },
    ],
    fuentes: [F.rcActa, F.rcCaptura, F.rcCorreccion, F.rcAclaracion, F.rcInexistencia, F.rcValidez, F.renapoTramites, F.segobFormatoActa, F.ineDocs, F.renapoFaq],
    relacionadas: [S.ine, S.cartilla, S.llave],
  },
  // Cómo poner una queja en Profeco (fuentes revisadas el 29 de diciembre de 2026): LFPC vigente (artículos 5, 77, 79, 81, 92,
  // 99, 105 y 111), comunicados de Profeco (requisitos y vías, Conciliaexprés, 38 ODECO de 8:30 a 15:00), Teléfono del
  // Consumidor (55 5568 8722 y 800 468 8722; lunes a viernes de 9:00 a 19:00, fines de semana y festivos de 10:00 a 18:00)
  // y Concilianet (requisitos, formatos, plazos de 10 y 15 días hábiles, audiencia virtual, archivo provisional de 10 días
  // naturales, sin daños y perjuicios, periodo inhábil del 21 de diciembre de 2026 al 5 de enero de 2027). No nombramos qué
  // empresas están en Concilianet: la lista oficial cambia y se consulta en su página. Las plantillas, la tabla de vías, la
  // lista, el ejemplo de Diego y la tabla de errores son nuestros y se dicen así.
  // Caduca: revisar en junio de 2027 que Concilianet, los teléfonos y los horarios sigan iguales.
  {
    slug: S.profeco, llamado: 'pesoProfeco', actualizado: '2026-12-29', actualizadoTxt: 'diciembre de 2026',
    titulo: 'Cómo poner una queja en Profeco: en línea y con ejemplo',
    descripcion: 'Pon tu queja en Profeco esta semana: qué vía usar (en línea, teléfono u oficina), qué documentos juntar y un texto para copiar con tu reclamo.',
    h1: 'Cómo poner una queja en Profeco: en línea, por teléfono o en oficina, con ejemplo para copiar',
    lead: 'Si una tienda o empresa no te respeta un precio, una garantía, una entrega o un servicio, puedes poner una queja en Profeco <b>gratis</b>. Se hace <b>en línea por Concilianet</b> si la empresa está inscrita, <b>por teléfono</b> al 55 5568 8722 o al 800 468 8722, o en una <b>Oficina de Defensa del Consumidor</b>. Tienes <b>un año</b> para hacerlo, y aquí está qué vía te conviene, qué juntar y qué escribir.',
    secciones: [
      { h2: '¿Cómo poner una queja en Profeco?', html: caja('Lo esencial', ul([
          'La queja es <b>gratis</b> y la presentas tú. Profeco cita a la empresa a una conciliación para que te cumpla.',
          'Junta antes: tu <b>identificación oficial</b>, el <b>ticket, factura o contrato</b>, y el nombre y domicilio de la empresa.',
          'Revisa primero si la empresa está en <b>Concilianet</b> o en <b>Conciliaexprés</b>: ahí todo es en línea o por teléfono.',
          'Si no está, llama al <b>Teléfono del Consumidor</b> o agenda cita en la oficina de Profeco más cercana.',
        ]))
        + p('Estos son los pasos en el orden que nosotros seguiríamos:')
        + ol([
          ['Reclámale primero a la empresa, por escrito', 'Por correo, chat o carta, y guarda la captura con fecha: la ley también cuenta tu año desde el último reclamo que puedas probar. Abajo hay un texto para copiar.'],
          ['Junta tus pruebas en el celular', 'Identificación por ambos lados, comprobante, garantía o contrato y capturas. Concilianet acepta archivos <b>doc, jpg, jpeg, gif, pdf o tiff</b>.'],
          ['Busca a la empresa en las listas', 'Entra a la lista de <b>proveedores participantes de Concilianet</b> (hay una de servicios y otra de telecomunicaciones) y pregunta en el Teléfono del Consumidor si está en <b>Conciliaexprés</b>.'],
          ['Presenta la queja por la vía que te toque', 'Usa la tabla de abajo para elegir. En todas te piden lo mismo: quién eres, qué pasó, a quién le reclamas y qué quieres.'],
          ['Anota tu número de queja y las fechas', 'Profeco revisa si procede y, si la acepta, fija una audiencia de conciliación. Por ley es <b>al menos cuatro días después</b> de avisarle a la empresa.'],
          ['Conéctate o acude a la audiencia', 'Llega cinco minutos antes: faltar te puede costar la queja (abajo está por qué).'],
        ]) },

      { h2: '¿Se puede poner una queja en Profeco en línea?', html: p('Sí, con dos condiciones: que la empresa tenga convenio con Profeco para conciliar por internet y que tengas tus documentos en archivo. Esa plataforma se llama <b>Concilianet</b> y su dirección es concilianet.profeco.gob.mx.')
        + tabla(['Vía', 'Cuándo usarla', 'Cómo es'], [
          ['Concilianet', 'La empresa aparece en su lista de proveedores participantes', 'Te registras con tu correo, subes tu queja y tus archivos, y la audiencia es en una sala virtual. No vas a ninguna oficina.'],
          ['Conciliaexprés', 'La empresa está inscrita en ese servicio del Teléfono del Consumidor', 'Llamas y un agente de Profeco contacta a la empresa para llegar a un acuerdo. También se pide por correo a conciliaexpres@profeco.gob.mx con tus comprobantes.'],
          ['Teléfono del Consumidor', 'No sabes qué vía te toca o quieres asesoría', '<b>55 5568 8722</b> o <b>800 468 8722</b>. De lunes a viernes de <b>9:00 a 19:00</b>, y fines de semana y festivos de <b>10:00 a 18:00</b>. Ahí también agendan tu cita.'],
          ['Oficina de Defensa del Consumidor (ODECO)', 'La empresa no está en Concilianet ni en Conciliaexprés', 'Hay <b>38</b> en el país, de lunes a viernes de <b>8:30 a 15:00</b>. Llevas impreso el formato de recepción de queja y tus documentos.'],
        ], 'Tabla propia de Vorka Learn con lo que publica Profeco. Los horarios y la lista de empresas pueden cambiar: confírmalos antes de ir.')
        + p('En Concilianet te registras con un correo y una contraseña, confirmas en la liga que te llega y eliges «Presentar nueva queja». La cuenta es personal: si la queja es de tu mamá, ella hace la suya.')
        + p('Si te va a representar otra persona, Profeco acepta una carta poder simple con dos testigos y la credencial de quien va por ti. En ' + a(r(S.cartaPoder), 'la guía de la carta poder simple') + ' tienes un formato listo.') },

      { h2: '¿Qué necesito para poner una queja en Profeco?', html: p('La ley pide cuatro cosas en cualquier queja: tu <b>nombre y domicilio</b>, la <b>descripción</b> de lo que compraste y de lo que pasó, el <b>nombre y domicilio de la empresa</b> tal como vienen en tu comprobante, y <b>cómo quieres que se atienda</b> tu reclamo. Profeco agrega tu <b>identificación oficial</b> y los documentos que tengas.')
        + caja('Lista antes de presentar tu queja', ul([
          'Identificación oficial vigente, por ambos lados (INE, pasaporte o la que tengas).',
          'Ticket, factura, recibo, estado de cuenta o captura del pago.',
          'Contrato, póliza de garantía o los términos de la compra, si los hay.',
          'Capturas de tu reclamo a la empresa y de lo que te contestó (o de que no contestó).',
          'Nombre y domicilio de la empresa: búscalos en el ticket, la factura o el contrato.',
          'Qué quieres exactamente: cambio, reparación, devolución de tu dinero o que cumplan el servicio.',
        ]))
        + nota('Lista propia de Vorka Learn con los requisitos del artículo 99 de la ley y lo que pide Profeco.')
        + p('Consejo nuestro: escanea con buena luz y que se lean las cuatro esquinas. Si el archivo pesa demasiado para subirlo, ' + a('/learn/herramientas/reducir-peso/', 'redúcele el peso') + ' antes.') },

      { h2: '¿Qué escribo en mi queja de Profeco?', html: p('La ley pide una «relación sucinta de los hechos»: qué pasó, en orden, con fechas y sin adjetivos. Usa estos dos textos.')
        + caja('1. Reclamo a la empresa (cópialo y cambia lo que está entre corchetes)', p('Buen día. El [fecha] compré [producto o servicio] con número de pedido o ticket [número], por [monto]. El [fecha] [qué falló: no llegó, dejó de funcionar, me cobraron de más, no me respetaron el precio anunciado]. Les pido [cambio, reparación, devolución de mi dinero o que cumplan lo contratado] a más tardar el [fecha, unos 5 días hábiles]. Si no recibo respuesta, presentaré una queja ante Profeco. Adjunto mi comprobante. Gracias, [tu nombre y teléfono].'))
        + caja('2. Relato de hechos para Profeco (cópialo y cambia lo que está entre corchetes)', p('1. El [fecha] compré a [nombre de la empresa] [producto o servicio] por [monto], con [forma de pago]. Adjunto [ticket, factura o captura].<br>2. El [fecha] [qué pasó].<br>3. El [fecha] reclamé por [correo, chat o en tienda] y [no me respondieron / me respondieron que…]. Adjunto capturas.<br>4. Solicito [la reposición del producto, la devolución de [monto] en la misma forma de pago, la reparación o el cumplimiento del servicio].'))
        + p('Consejo nuestro: pide una sola cosa concreta y con cifra. «Que me devuelvan $1,299» se concilia más rápido que «que me compensen».')
        + p('¿Necesitas mandar el reclamo como correo formal a la empresa? En ' + a(r(S.correo), 'cómo escribir un correo formal') + ' tienes el formato de asunto, saludo y cierre.') },

      { h2: '¿Qué puedo reclamar en Profeco y qué no?', html: p('Profeco atiende cuando una empresa no te respeta <b>precios, cantidades, plazos, condiciones, garantías</b> o te da un servicio deficiente. Algunos derechos que vienen directo de la ley:')
        + ul([
          'Si un producto viene con garantía, la garantía <b>no puede ser menor a 90 días</b> desde que te lo entregan.',
          'Si te lo repararon y vuelve a fallar <b>dentro de 90 días</b> por la reparación, te lo tienen que reparar otra vez sin costo.',
          'Si el producto no es lo que te ofrecieron o la reparación no quedó bien dentro de la garantía, puedes elegir <b>reposición o devolución</b> de tu dinero, más una bonificación.',
          'La devolución se hace en la <b>misma forma de pago</b> que usaste, salvo que aceptes otra.',
        ])
        + p('Y esto <b>no</b> lo ve Profeco, porque la misma ley lo excluye:')
        + tabla(['Si tu problema es con…', 'A dónde va'], [
          ['Un banco, una tarjeta, un seguro o tu Afore', 'CONDUSEF, porque son servicios financieros'],
          ['Tu patrón: sueldo, despido o prestaciones', 'Es un tema laboral, no de consumo'],
          ['Un reporte en buró de crédito', 'Se aclara con la sociedad de información crediticia; en ' + a('/learn/finanzas/como-saber-si-estoy-en-buro-de-credito/', 'la guía del buró') + ' está cómo'],
          ['Daños y perjuicios (que te paguen más de lo pactado)', 'Ante un juez; en la queja solo se pide que cumplan lo acordado'],
        ])
        + p('Si alguien te escribió por WhatsApp haciéndose pasar por una tienda y ya pagaste, eso es fraude, no una queja de consumo: en ' + a('/learn/finanzas/fraude-por-whatsapp/', 'la guía de fraudes por WhatsApp') + ' está qué hacer primero.') },

      { h2: '¿Cuánto tarda una queja en Profeco?', html: p('Depende de la vía. En Concilianet, si tu queja es de <b>telecomunicaciones</b>, la respuesta llega en <b>10 días hábiles</b>. Si es de <b>servicios</b>, primero tienes <b>15 días hábiles</b> para arreglarte con la empresa en «Preconciliación» y, si no hay acuerdo, Profeco responde en los <b>10 días hábiles</b> siguientes.')
        + p('La audiencia puede ser por teléfono, en línea o en oficina, y lo que acuerden se puede pedir por escrito. Revisa tu correo y la carpeta de spam cada semana.')
        + p('Para estas fechas: Profeco tiene días <b>inhábiles del 21 de diciembre de 2026 al 5 de enero de 2027</b>. Concilianet sí recibe quejas en esos días, pero avisa que la respuesta podría llegar <b>a partir del 11 de enero de 2027</b>. Si tu regalo salió mal, preséntala ya para quedar en la fila.')
        + ejemplo('Diego tiene 20 años y vive en León. El 12 de diciembre compró en línea unos audífonos de $1,299; el 26 dejaron de funcionar y la tienda no le contesta.', ul([
          '27 de diciembre: manda el reclamo por el chat de la tienda con la plantilla 1, pide la devolución de $1,299 y guarda la captura.',
          '2 de enero: sin respuesta. Busca la tienda en la lista de Concilianet y sí aparece en la de servicios.',
          '2 de enero: se registra, sube su INE por ambos lados, la factura y las capturas, y pega el relato de la plantilla 2.',
          'Enero: recibe respuesta en su correo (revisa también el spam) y pasa la preconciliación sin acuerdo.',
          'Audiencia virtual: entra cinco minutos antes y la tienda acepta devolverle los $1,299 a la misma tarjeta.',
        ])) },

      { h2: '¿Qué pasa si la empresa no se presenta o no cumple?', html: p('Si la empresa no se presenta o no entrega su informe, la ley dice que Profeco le impone una medida de apremio y la cita a una segunda audiencia. Lo que sí te puede costar la queja son estos errores:')
        + tabla(['Error', 'Qué pasa', 'Cómo evitarlo'], [
          ['Faltar a la audiencia', 'Tu queja va a archivo provisional <b>10 días naturales</b>; si no justificas, se archiva y ya no puedes quejarte por lo mismo', 'Pon alarma un día antes y una hora antes. Si no puedes, manda a alguien con carta poder'],
          ['Pedir cambio de fecha en Concilianet', 'No se puede: fechas y horas no se modifican', 'Revisa tu agenda antes de aceptar y ten lista la carta poder'],
          ['Dejar pasar más de un año', 'Se vence el plazo de la ley', 'Presenta la queja en cuanto la empresa no te responda'],
          ['Pagarle a alguien que «gestiona» tu queja', 'Pierdes dinero: el trámite es gratis', 'Hazlo tú en las páginas que terminan en .gob.mx'],
        ])
        + nota('Tabla propia de Vorka Learn con las reglas de Concilianet y de la ley.')
        + p('Consejo nuestro: antes de una compra grande, pregunta en el Teléfono del Consumidor por el <b>Buró comercial</b>, que muestra cuántas quejas tiene una empresa.') },
    ],
    faq: [
      { p: '¿Cómo poner una queja en Profeco por internet?', r: 'Por Concilianet (concilianet.profeco.gob.mx), si la empresa está en su lista de proveedores participantes: te registras con tu correo, presentas la queja, subes tu identificación y comprobantes, y la audiencia es en una sala virtual.' },
      { p: '¿Cuál es el teléfono de Profeco para quejas?', r: 'El Teléfono del Consumidor: 55 5568 8722 y 800 468 8722. Atiende de lunes a viernes de 9:00 a 19:00, y fines de semana y días festivos de 10:00 a 18:00.' },
      { p: '¿Poner una queja en Profeco cuesta?', r: 'No. Los servicios de Profeco son gratuitos y la queja la puedes presentar tú. Desconfía de quien te cobre por «gestionar» tu queja.' },
      { p: '¿Puedo poner una queja en Profeco sin ticket?', r: 'La ley pide el nombre y domicilio de la empresa que vienen en tu comprobante o, si no lo tienes, el que tú le des. Junta lo que pruebe la compra: el cargo en tu estado de cuenta, el correo de confirmación o los mensajes con el vendedor.' },
      { p: '¿Cómo poner una queja en Profeco contra Telcel, Telmex u otra compañía de internet?', r: 'Concilianet tiene una lista de proveedores de telecomunicaciones. Si tu compañía aparece, presenta la queja ahí y la respuesta llega en 10 días hábiles. Si no aparece, llama al Teléfono del Consumidor.' },
      { p: '¿Cómo poner una queja en Profeco contra Mercado Libre o una tienda en línea?', r: 'Busca a la empresa en la lista de Concilianet y pregunta en el Teléfono del Consumidor si está en Conciliaexprés. Si no está en ninguno, ve a una Oficina de Defensa del Consumidor.' },
      { p: '¿Cuál es la diferencia entre queja y denuncia en Profeco?', r: 'La queja es tu reclamo personal contra una empresa que no te cumplió. La denuncia expone ante Profeco algo que hace una empresa y que afecta a un grupo de la sociedad, no solo a ti.' },
    ],
    fuentes: [F.lfpcQueja, F.profecoComoQueja, F.profecoTelcon, F.profecoConciliaexpres, F.profecoCanales, F.concilianetInicio, F.concilianetQue, F.concilianetRequisitos, F.concilianetFaq, F.concilianetProveedores],
    relacionadas: [S.cartaPoder, S.correo, S.rentar],
  },
  // INE robada o extraviada (29 de diciembre de 2026). Búsquedas: «ine robada o extraviada», «perdí mi ine que hago»,
  // «me robaron mi ine que hago», «reposición de ine por robo o extravío requisitos», «reportar ine robada por internet»,
  // «reposición de ine cuánto tarda», «reposición de ine en línea», «me robaron mi ine que pueden hacer con ella».
  // Fuentes: página del INE de reporte por robo o extravío (INETEL 800 433 2000, folio temporal de 30 días naturales,
  // cita, módulo dentro de 30 días, la credencial anterior pierde vigencia, verificación del reporte en listanominal.ine.mx),
  // preguntas frecuentes del INE (2, 8 y 9), documentos necesarios (originales, identificaciones, comprobante de no más de
  // 3 meses, dos testigos), trámites (reimpresión solo en periodo electoral y trámites gratuitos), avisos del INE con el
  // calendario 2026-2027 (reposición hasta el 8 de febrero de 2027; reimpresión por robo o extravío hasta el 21 de mayo de
  // 2027, a recoger hasta el 4 de junio de 2027), CONDUSEF sobre robo de identidad y la LRSIC (reporte gratis cada 12 meses).
  // El INE no publica en esas páginas cuánto tarda la entrega ni pide denuncia: lo decimos así. El guion, la lista de las
  // primeras 24 horas, el ejemplo de Mariana y la tabla de errores son nuestros y se dicen así.
  // Caduca: revisar después del 6 de junio de 2027 (termina el calendario electoral) y cada enero los teléfonos de INETEL.
  {
    slug: S.ineRobada, llamado: 'buroIne', actualizado: '2026-12-29', actualizadoTxt: 'diciembre de 2026',
    titulo: 'INE robada o extraviada: qué hacer y cómo reponerla gratis',
    descripcion: 'Reporta hoy tu INE robada o perdida, junta los 3 documentos para la reposición y conoce la fecha límite de 2027 para no quedarte sin credencial.',
    h1: 'INE robada o extraviada: cómo reportarla, qué llevar a la reposición y hasta cuándo hay tiempo',
    lead: 'Si te robaron o perdiste tu INE, lo primero es <b>reportarla a INETEL al 800 433 2000</b> (llamada gratis): te dan un folio que dura <b>30 días</b>, y en ese plazo vas a un módulo del INE por la nueva. La reposición es <b>gratis</b> y se pide <b>hasta el 8 de febrero de 2027</b>; después queda la reimpresión hasta el 21 de mayo. Aquí está qué llevar, qué decir en la llamada y cómo cuidarte de que alguien use tu credencial.',
    secciones: [
      { h2: '¿Qué hacer si te robaron o perdiste tu INE?', html: caja('Lo esencial', ul([
          '<b>Llama hoy a INETEL: 800 433 2000.</b> Es gratis desde cualquier parte del país, de lunes a viernes de 9:00 a 18:00.',
          'Anota tu <b>folio</b>: dura <b>30 días naturales</b>. Si no vas al módulo en ese plazo, el reporte se cancela.',
          'Lleva al módulo <b>acta de nacimiento, identificación con foto y comprobante de domicilio</b>, todo en original.',
          'Si te la robaron junto con tarjetas, <b>avisa a tu banco</b> el mismo día y revisa tu buró en las siguientes semanas.',
        ]))
        + p('Estos son los pasos en orden, con lo que pide el INE:')
        + ol([
          ['Repórtala a INETEL', 'Llama al <b>800 433 2000</b>. Si estás en Estados Unidos, al <b>1 866 986 8306</b> (sin costo). Al terminar te dan un folio de reporte temporal.'],
          ['Revisa que el reporte quedó', `El INE pide verificar que tu credencial aparezca con la alerta de robo o extravío. Se consulta en ${ext('https://listanominal.ine.mx/scpln/', 'listanominal.ine.mx')}.`],
          ['Saca tu cita', `En ${ext('https://inetel-citas.ine.mx/ReservaCitas/', 'inetel-citas.ine.mx')} o en la misma llamada a INETEL. Puede ser en el módulo que prefieras.`],
          ['Ve al módulo dentro de los 30 días', 'Con tus tres documentos originales. Ahí haces la solicitud de reposición y te dicen cuándo pasar por la credencial nueva.'],
          ['Recoge tu credencial', 'En el mismo módulo donde hiciste el trámite. Si pierdes el comprobante, te identifican con tu huella.'],
        ])
        + p('Cuando tramitas la nueva, la anterior <b>pierde vigencia</b> y ya no se valida, así que si alguien la tiene, ya no le sirve como credencial vigente ante el INE.') },

      { h2: '¿Cómo reportar la INE robada o extraviada?', html: p('El INE indica que el reporte se hace <b>por teléfono con INETEL</b>. Por internet solo verificas que el reporte quedó registrado. También puedes escribir a <b>inetelmx@ine.mx</b> para dudas de tu caso.')
        + caja('Guion para tu llamada a INETEL (guárdalo en tus notas)', p('«Buenas tardes. Quiero reportar mi Credencial para Votar por [robo / extravío]. Me llamo [nombre completo como en tu acta], nací el [fecha] en [estado]. Mi domicilio en la credencial es [calle, colonia, municipio]. La perdí el [fecha] en [lugar]. ¿Me da mi folio de reporte? Y de una vez quiero agendar cita para la reposición en el módulo de [ciudad o colonia], de preferencia el [día].»')
          + p('Antes de colgar, anota: <b>folio</b>, <b>fecha del reporte</b>, <b>fecha límite</b> (30 días después) y <b>día, hora y dirección de tu cita</b>.'))
        + nota('Guion propio de Vorka Learn. El INE no publica qué datos exactos te piden en la llamada; ten a la mano los que vienen en tu credencial y en tu acta.')
        + p('Consejo nuestro: pon una alarma en tu celular para el día 25 después del reporte. Si para entonces no has ido al módulo, todavía te da tiempo.') },

      { h2: '¿Qué requisitos piden para la reposición de la INE?', html: p('Los mismos tres documentos que para cualquier trámite de la credencial, <b>en original</b>, sin tachaduras ni enmendaduras:')
        + tabla(['Documento', 'Qué sirve', 'Si no lo tienes'], [
          ['Acta de nacimiento', 'Legible, con nombre, fecha y lugar de nacimiento, número de acta, folio o foja, y datos de quien la expide', `Sácala en línea; en ${a(r(S.acta), 'la guía del acta de nacimiento en línea')} está el paso a paso`],
          ['Identificación con fotografía', 'Pasaporte o licencia vigentes, cédula profesional, cartilla militar, credencial escolar de una escuela con reconocimiento oficial, credencial de trabajo con los datos de la empresa, entre otras', 'Puedes llevar <b>dos testigos</b> con credencial para votar (ver abajo)'],
          ['Comprobante de domicilio', 'De <b>no más de 3 meses</b>: luz, agua, predial, teléfono, gas, televisión, estado de cuenta, entre otros', 'También se cubre con <b>dos testigos</b>'],
        ], 'Tabla propia de Vorka Learn con la lista de documentos del INE. La lista completa de identificaciones está en su página.')
        + p('Lo de los testigos: el primero debe tener su credencial registrada en el <b>mismo municipio o alcaldía</b> de tu domicilio, y el segundo, en el <b>mismo estado</b>. Cada persona puede ser testigo hasta cuatro veces en 120 días.')
        + p('Si tu identificación no tiene vigencia (como la cartilla o la cédula), el INE pide que tenga <b>menos de 10 años</b> de expedida. Si te robaron la cartera completa y no te queda ninguna, los testigos te sacan del apuro.')
        + caja('Es gratis', p('El INE recuerda que <b>todos los trámites de la credencial son gratuitos</b>. Nadie te puede cobrar por el reporte, la cita ni la reposición.')) },

      { h2: '¿Hasta cuándo puedo reponer mi INE en 2027?', html: p('Como el 6 de junio de 2027 hay elecciones federales y locales, el INE cerró un calendario. Esto es lo que aplica si te la robaron o la perdiste:')
        + tabla(['Trámite', 'Último día para pedirlo', 'Último día para recogerla'], [
          ['Reposición (sin cambiar datos)', '<b>8 de febrero de 2027</b>', '15 de marzo de 2027'],
          ['Reimpresión por robo o extravío', '<b>21 de mayo de 2027</b>', '4 de junio de 2027'],
        ], 'Fuente: INE, calendario de trámites de la Credencial para Votar, Proceso Electoral Federal y Local 2026-2027.')
        + p('La reimpresión solo existe en periodo electoral, cuando ya cerró la reposición. Las dos son <b>sin cambiar datos</b>: si además te mudaste, eso es un cambio de domicilio y su fecha límite es antes, el <b>25 de enero de 2027</b>. En ' + a(r(S.domicilio), 'la guía del cambio de domicilio en la INE') + ' tienes lo que piden.')
        + p('Consejo nuestro: no esperes a febrero. Si la pides en enero, tienes margen para regresar si te falta un papel, y llegas con credencial a cualquier trámite de inicio de año.') },

      { h2: '¿Qué pueden hacer con mi INE robada?', html: p('Con tu credencial alguien podría intentar hacerse pasar por ti, por ejemplo para pedir un crédito. La CONDUSEF recomienda que, si pierdes tu INE, pasaporte o licencia, <b>denuncies ante la autoridad y tramites la reposición</b>. Y si ya hubo movimientos que no reconoces, te ayuda a presentar una reclamación por robo de identidad.')
        + caja('Las primeras 24 horas: lista para palomear', ul([
          'Reporte a INETEL hecho y folio anotado.',
          'Si traías tarjetas en la cartera: llamada a tu banco para bloquearlas.',
          'Si te robaron también el celular: aviso a tu compañía para suspender la línea y cambio de contraseñas de tu correo y de tu app del banco desde otro dispositivo.',
          'Captura o foto de tu folio guardada donde no se pierda.',
          'Si fue robo: denuncia ante la autoridad de tu estado. Guarda la copia.',
        ]))
        + nota('Lista propia de Vorka Learn con las recomendaciones de la CONDUSEF y del INE.')
        + p('En las semanas siguientes, pide tu <b>Reporte de Crédito Especial</b>: la ley te da uno <b>gratis cada 12 meses</b>. Si aparece un crédito que no es tuyo, repórtalo a la sociedad de información crediticia y acude a la CONDUSEF. En ' + a('/learn/finanzas/como-saber-si-estoy-en-buro-de-credito/', 'cómo saber si estoy en buró de crédito') + ' está cómo pedirlo y un texto para reclamar.')
        + p('Consejo nuestro: si después te llega un mensaje de «tu INE fue encontrada, paga para recogerla», es un engaño. El INE no cobra; en ' + a('/learn/finanzas/fraude-por-whatsapp/', 'la guía de fraudes por WhatsApp') + ' están las señales.')
        + ejemplo('Mariana tiene 19 años y vive en León. El 3 de enero le roban la mochila en el camión con su cartera, su INE y una tarjeta de débito.', ul([
          '3 de enero, 18:30: llama a su banco y bloquea la tarjeta. Es domingo e INETEL atiende de lunes a viernes, así que lo deja para el día siguiente.',
          '4 de enero, 9:10: llama al 800 433 2000, reporta el robo con el guion y anota el folio. Su fecha límite es el 3 de febrero.',
          '4 de enero: saca cita para el 8 de enero y pone una alarma para el 29 de enero por si algo falla.',
          '8 de enero: no tiene otra identificación con foto, así que va con su tía (credencial de León) y su vecino (credencial de Guanajuato) como testigos, más su acta y el recibo de luz de diciembre.',
          'Febrero: pide su Reporte de Crédito Especial gratis y revisa que todos los créditos sean suyos.',
        ])) },

      { h2: '¿Qué hago si algo sale mal?', html: tabla(['Lo que pasó', 'Qué hacer'], [
          ['Pasaron los 30 días y no fui al módulo', 'El INE cancela el reporte. Llama otra vez a INETEL y pregunta cómo seguir'],
          ['Ya me mudé, incluso a otro estado', 'Puedes ir a cualquier módulo con tu comprobante nuevo; recoges la credencial en ese mismo módulo'],
          ['Perdí el comprobante para recoger la nueva', 'Ve al módulo donde hiciste el trámite: te identifican con tu huella'],
          ['No tengo identificación ni comprobante', 'Lleva dos testigos que cumplan los requisitos del INE'],
          ['Alguien me ofrece «adelantar» la cita por dinero', 'No pagues: los trámites son gratuitos. Saca la cita tú en inetel-citas.ine.mx o al 800 433 2000'],
          ['Encontré mi INE después de reportarla', 'Llama a INETEL antes de ir al módulo y pregunta qué te conviene en tu caso'],
        ])
        + nota('Tabla propia de Vorka Learn con las respuestas del INE; las dos últimas filas incluyen consejo nuestro.')
        + p('Si estás sacando otros papeles al mismo tiempo, en ' + a(r(S.renovarIne), 'la guía para renovar la INE') + ' y en ' + a(r(S.papeles), 'papeles para tu primer empleo') + ' tienes el resto del camino.') },
    ],
    faq: [
      { p: '¿Cuánto cuesta la reposición de la INE?', r: 'Nada. El INE señala que todos los trámites de la credencial para votar son gratuitos, incluidos el reporte, la cita y la reposición.' },
      { p: '¿Cómo reportar la INE robada por internet?', r: 'Según el INE, el reporte se hace por teléfono con INETEL, al 800 433 2000. Por internet puedes sacar la cita en inetel-citas.ine.mx y verificar en listanominal.ine.mx que tu credencial aparezca con el reporte.' },
      { p: '¿Se puede hacer la reposición de la INE en línea?', r: 'No. En línea solo sacas la cita. La solicitud y la entrega de la credencial nueva son en un Módulo de Atención Ciudadana, en persona y con tus documentos originales.' },
      { p: '¿Cuánto tarda la reposición de la INE?', r: 'Las páginas del INE que revisamos no dan un número fijo de días; el módulo te dice cuándo pasar por ella. Para las elecciones de 2027, la reposición se pide hasta el 8 de febrero y se recoge a más tardar el 15 de marzo.' },
      { p: '¿Necesito una denuncia para reponer mi INE?', r: 'Los pasos del INE para la reposición no la piden: te piden el reporte a INETEL y tus tres documentos. Aun así, la CONDUSEF recomienda denunciar ante la autoridad si pierdes tu INE, y si fue robo te sirve como prueba si alguien usa tu identidad.' },
      { p: 'Perdí mi INE y tengo un vuelo, ¿qué hago?', r: 'El folio de INETEL no es una identificación. Consejo nuestro: lleva otra identificación oficial vigente, como pasaporte o licencia, y pregunta a tu aerolínea qué documentos acepta antes de ir al aeropuerto.' },
      { p: 'Me robaron mi INE en otro estado, ¿qué hago?', r: 'Repórtala a INETEL igual que en tu ciudad. Para la reposición puedes ir al módulo que prefieras; si ya vives en otro estado, lleva tu comprobante de domicilio nuevo y recoge la credencial en ese mismo módulo.' },
    ],
    fuentes: [F.ineReporte, F.ineFaqRobo, F.ineDocsRobo, F.ineTramiteRobo, F.ineAvisosRobo, F.condusefIdentidad, F.lrsicIne],
    relacionadas: [S.domicilio, S.renovarIne, S.acta],
  },
  // Menú semanal saludable y económico (30 de diciembre de 2026). Búsquedas (autocompletado de Google México): «menu
  // semanal saludable economico», «menu semanal saludable y economico mexicano», «menú semanal saludable desayuno comida y
  // cena», «menu saludable y economico para la semana», «lista de super saludable», «lista de super basica saludable»,
  // «como comer saludable con poco dinero», «como comer saludable sin gastar tanto dinero», «comidas saludables y baratas
  // para la semana», «dieta economica y saludable», «guias alimentarias para la poblacion mexicana».
  // Fuentes: Guías Alimentarias Saludables y Sostenibles para la Población Mexicana (SSA, INSP y UNICEF, 2a. edición 2025,
  // PDF en gob.mx; aviso en el DOF del 2 de enero de 2026): medio plato de verduras y frutas; porciones diarias de verduras,
  // frutas, leguminosas, cereales, lácteos y agua; porciones semanales de huevo; ½ a 1 taza de leguminosas al día;
  // leguminosas con cereal suplen a la carne; una dieta con suficientes leguminosas cuesta menos que la habitual; carne roja
  // hasta 2 veces por semana o menos; un día sin carne; pescados pequeños como la sardina; cambiar la molida de res por
  // pollo, pavo o puerco; azúcar de 4 bebidas de 600 ml; sellos; temporada; lista de compras y no ir sin haber comido;
  // cocinar leguminosas para varios días; medio kilo de alimentos desperdiciados por persona al día (2018). Profeco, Quién es
  // Quién en los Precios, para comparar precios. El menú, la lista, las cantidades, el ejemplo de Fernanda con precios
  // inventados y la tabla de errores son consejo nuestro y se dicen así. No da dietas para bajar de peso ni para
  // enfermedades. No caduca: revisar en enero de 2028 que las Guías sigan vigentes.
  {
    slug: S.menu, llamado: 'claraSuper', actualizado: '2026-12-30', actualizadoTxt: 'diciembre de 2026',
    titulo: 'Menú semanal saludable y económico: 7 días y lista del súper',
    descripcion: 'Arma esta semana un menú mexicano de 7 días con lista del súper, porciones de las Guías Alimentarias y la cuenta de cuánto te va a costar.',
    h1: 'Menú semanal saludable y económico: 7 días de comida mexicana, lista del súper y cuánto cuesta',
    lead: 'Sí se puede comer saludable con poco dinero, y en México la base es de lo más barato que hay: <b>frijol, lenteja, tortilla, huevo y verdura de temporada</b>. Las Guías Alimentarias de la Secretaría de Salud lo dicen así: una alimentación con suficientes leguminosas <b>cuesta menos</b> que la alimentación habitual en México. Abajo tienes un menú de 7 días con desayuno, comida y cena, la lista del súper para copiar y la cuenta de una semana real.',
    secciones: [
      { h2: '¿Cómo comer saludable con poco dinero?', html: caja('Lo esencial', ul([
          'Llena <b>la mitad del plato con verduras y frutas</b> en cada comida. Las de temporada cuestan menos.',
          'Come leguminosas <b>todos los días</b>: de <b>½ a 1 taza</b> de frijol, lenteja, haba o garbanzo. Con tortilla o arroz dan una proteína completa y pueden sustituir a la carne.',
          'Usa la carne como acompañante y no como plato principal. Si comes carne roja seguido, bájale poco a poco hasta <b>2 veces por semana o menos</b>.',
          'Toma <b>agua natural</b> en lugar de refresco o jugo, y elige productos <b>sin sellos</b> o con menos sellos.',
        ]))
        + p('Todo eso viene de las Guías Alimentarias Saludables y Sostenibles para la Población Mexicana, que la Secretaría de Salud publicó en el DOF. Lo que sigue es consejo nuestro para llevarlo a tu semana sin que se te dispare el gasto.') },

      { h2: '¿Cómo hacer un menú semanal saludable y económico?', html: p('Te toma unos 30 minutos el fin de semana y te ahorra varias vueltas a la tienda. Así lo hacemos nosotros:')
        + ol([
          ['Revisa qué ya tienes', 'Abre el refri y la alacena y anota lo que hay que usar pronto. Lo que ya tienes no se compra.'],
          ['Elige 2 bases para la semana', 'Por ejemplo, una olla de frijoles y una de lentejas. Las Guías recomiendan cocinarlas para varios días y guardarlas en el refri o congeladas en porciones.'],
          ['Arma cada comida con la regla del plato', 'Media parte de verduras o fruta, una parte de cereal (tortilla, arroz, avena, papa) y una de leguminosa o alimento de origen animal.'],
          ['Repite sin miedo', 'Lo que sobra de una comida es la cena o la comida de otro día. Las Guías recomiendan reutilizar los sobrantes para no desperdiciar.'],
          ['Haz la lista y come antes de salir', 'Las Guías lo dicen tal cual: no vayas a comprar sin lista y sin haber comido y bebido algo.'],
          ['Compara precios', 'En el mercado o tianguis suele haber más alimento fresco. Antes de salir puedes ver precios por tienda en ' + ext('https://qqp.profeco.gob.mx/', 'Quién es Quién en los Precios de Profeco') + '.'],
        ])
        + p('Si los frijoles te caen pesados, las Guías sugieren <b>remojarlos la noche anterior</b> y cambiar el agua antes de cocinarlos.') },

      { h2: 'Menú semanal saludable y económico mexicano: desayuno, comida y cena', html: p('Es un menú para una persona adulta, con platillos que las mismas Guías ponen de ejemplo: enfrijoladas, tlacoyos, molletes, sopa de lentejas, tinga y pasta con jitomate. Toma agua natural en todas las comidas.')
        + tabla(['Día', 'Desayuno', 'Comida', 'Cena'], [
          ['Lunes (sin carne)', 'Avena cocida con plátano', 'Sopa de lentejas con zanahoria y papa, tortillas y pepino con limón', 'Quesadillas de nopal con salsa'],
          ['Martes', 'Huevo a la mexicana, frijoles y tortillas', 'Tinga de pollo (poco pollo y mucha cebolla y jitomate), arroz y frijoles', 'Molletes con pico de gallo'],
          ['Miércoles', 'Licuado de plátano con avena y leche, sin colar', 'Calabacitas a la mexicana, frijoles y tortillas', 'Tacos de frijol con salsa y lechuga'],
          ['Jueves', 'Enfrijoladas con queso fresco y lechuga', 'Caldo de verduras con pollo deshebrado y arroz', 'Sopa de lentejas que sobró'],
          ['Viernes', 'Huevo con nopales y tortillas', 'Picadillo de cerdo con papa y zanahoria, y frijoles', 'Tostadas de frijol con jitomate y aguacate'],
          ['Sábado', 'Chilaquiles con salsa verde, frijoles y huevo (tortilla dorada en comal)', 'Pasta con salsa de jitomate y champiñones', 'Picadillo que sobró en tacos'],
          ['Domingo', 'Avena con guayaba y cacahuates', 'Ensalada de atún con verduras y tostadas', 'Lo que haya sobrado, con verdura fresca'],
        ], 'Menú de ejemplo, consejo nuestro. Entre comidas: fruta de temporada, jícama o pepino con limón, o un puño de cacahuates naturales.')
        + p('Fíjate en lo que tiene: leguminosas todos los días, carne roja ninguna vez, pollo dos, cerdo uno y pescado uno. Si quieres cambiar algo, cambia dentro del mismo grupo: lenteja por frijol, calabacita por chayote, naranja por mandarina.') },

      { h2: 'Lista del súper saludable y básica para una semana', html: p('Estas cantidades alcanzan para el menú de arriba, para una persona. Si son dos o más, multiplica lo fresco y revisa cuánto te dura lo seco.')
        + caja('Lista del súper, lista para copiar', ul([
          '<b>Leguminosas:</b> frijol 1 kg · lenteja 500 g',
          '<b>Cereales y tubérculos:</b> tortilla 1.5 kg · avena 500 g · arroz 500 g · pasta 200 g · 4 bolillos · papa 1 kg',
          '<b>Origen animal:</b> huevo 12 piezas · pechuga de pollo 500 g · carne molida de cerdo 250 g · 1 lata de atún · leche 1 litro · queso fresco 250 g',
          '<b>Verduras:</b> jitomate 1.5 kg · cebolla 500 g · chiles · ajo · nopales 1 kg · calabacita 1 kg · zanahoria 1 kg · 2 pepinos · 1 lechuga · champiñones 200 g',
          '<b>Frutas:</b> plátano 1 kg · mandarina o naranja 2 kg · guayaba 1 kg · 1 jícama',
          '<b>Grasas saludables:</b> cacahuates naturales 200 g · 2 aguacates · aceite (si no tienes)',
        ]))
        + nota('Cantidades aproximadas, consejo nuestro. El frijol, la avena y el arroz suelen durar más de una semana.') },

      { h2: '¿Cuánto cuesta comer saludable a la semana?', html: p('Depende de tu ciudad y de dónde compres, así que no te damos un precio oficial. Lo que sí te damos es la forma de sacar tu cuenta: anota el precio de cada grupo de la lista y súmalo.')
        + ejemplo('Fernanda tiene 20 años, estudia y trabaja medio tiempo en Querétaro. Come casi siempre en casa y tiene $800 para la comida de la semana. Compra la lista de arriba en el tianguis y en el súper:', tabla(['Grupo', 'Lo que gastó'], [
            ['Leguminosas', '$60'],
            ['Cereales, tortilla y papa', '$129'],
            ['Verduras', '$182'],
            ['Frutas', '$108'],
            ['Origen animal', '$234'],
            ['Grasas saludables', '$50'],
            ['<b>Total</b>', '<b>$763</b>: unos <b>$36 por comida</b> (21 comidas)'],
          ])
          + p('Antes compraba un refresco de 600 ml y una bolsa de papas casi diario, a $20 y $18. Eso eran <b>$266 a la semana</b>, más de lo que ahora gasta en huevo, pollo, carne, atún, leche y queso juntos.'))
        + p('Si tu presupuesto es menor, recorta primero en origen animal: cambia la pechuga por otra olla de lentejas y más huevo. Las Guías dicen que las leguminosas con cereal pueden suplir a la carne. Para meter este gasto en tu mes completo, sigue los pasos de ' + a('/learn/finanzas/como-hacer-un-presupuesto-personal/', 'cómo hacer un presupuesto personal') + '.') },

      { h2: '¿Cuánto es una porción? Lo que necesitas al día', html: p('Las Guías dan porciones diarias para personas adultas. No tienes que pesar nada: con estas medidas caseras te das una idea.')
        + tabla(['Grupo', 'Mujeres', 'Hombres', 'Una porción es, por ejemplo'], [
          ['Verduras', '4', '5', '2 nopales, 1 calabacita o 2 jitomates saladet'],
          ['Frutas', '2', '2', '½ plátano, 2 mandarinas o 3 guayabas'],
          ['Leguminosas', '1.5 a 2', '2 a 3', '½ taza de frijoles enteros cocidos'],
          ['Cereales y tubérculos', '7 a 9', '9 a 11', '1 tortilla de maíz o ½ papa'],
          ['Lácteos', '1', '1 a 2', '1 taza de leche o de yogurt natural sin azúcar'],
          ['Agua natural', '9 vasos', '13 vasos', 'Un vaso de 240 ml'],
        ], 'Porciones diarias para adultos según las Guías Alimentarias Saludables y Sostenibles. Para el huevo marcan 7 porciones a la semana: 1 huevo es una porción.')
        + p('Las Guías también piden que <b>por lo menos la mitad de los cereales del día sean integrales</b> o de grano entero. La tortilla de maíz de nixtamal cuenta, y es la más barata.') },

      { h2: '¿Qué dejar de comprar para que te alcance?', html: p('Lo que más se lleva tu dinero sin alimentarte casi nunca está en la lista: está en la caja de la tienda.')
        + ul([
          '<b>Refrescos, jugos y aguas de sobre.</b> En las 4 bebidas de 600 ml que muestran las Guías hay de <b>27.6 a 45 g de azúcar</b>, de 5½ a 9 cucharaditas de 5 g. Las Guías tampoco recomiendan los refrescos «light».',
          '<b>Productos con sellos.</b> Los sellos avisan exceso de calorías, azúcares, grasas saturadas, grasas trans o sodio. Si vas a elegir entre dos, toma el que no tiene sellos o tiene menos.',
          '<b>Embutidos.</b> Jamón, salchicha y chorizo no aparecen en el plato de las Guías. Para tus tortas usa huevo, frijoles, atún o queso.',
          '<b>Pan dulce, galletas y cereal de caja.</b> En su lugar: avena, fruta o pan tostado con frijol.',
        ])
        + p('Verdura enlatada sí se vale si no tienes tiempo: las Guías piden escurrirla y enjuagarla para quitarle sal. La congelada también es buena opción.') },

      { h2: 'Si algo sale mal: errores comunes', html: tabla(['Lo que pasa', 'Qué hacer'], [
          ['Se te echó a perder la verdura a media semana.', 'Compra lo más delicado (lechuga, jitomate maduro) para los primeros días y deja zanahoria, papa y calabacita para el final. En México se desperdicia cerca de <b>medio kilo de comida por persona al día</b>, según las Guías.'],
          ['Te aburriste de los frijoles el miércoles.', 'Cambia la forma, no el ingrediente: enfrijoladas, tacos, tostadas, sopa o molletes.'],
          ['Llegaste con hambre y compraste de más.', 'Come algo antes de salir y compra solo lo de la lista, como piden las Guías.'],
          ['El súper de la esquina sale carísimo.', 'Compara en Quién es Quién en los Precios y compra lo fresco en mercado o tianguis.'],
          ['No te da tiempo de cocinar entre semana.', 'Cocina el domingo las dos ollas, el arroz y la tinga. Entre semana solo calientas y armas.'],
        ], 'Consejo nuestro, salvo lo atribuido a las Guías.')
        + p('Comer bien es la mitad: las Guías también piden moverte más. Si quieres empezar sin gastar, mira la ' + a(r(S.ejercicio), 'rutina de ejercicio en casa para principiantes') + ' o ' + a(r(S.correr), 'cómo empezar a correr desde cero') + '.') },
    ],
    faq: [
      { p: '¿Es posible comer saludable con poco dinero?', r: 'Sí. Las Guías Alimentarias de la Secretaría de Salud señalan que en México una alimentación con suficientes leguminosas es menos costosa que la alimentación habitual. La base barata es frijol, lenteja, tortilla, huevo y verdura de temporada.' },
      { p: '¿Qué es un menú semanal saludable y económico?', r: 'Un plan de desayuno, comida y cena para 7 días que sigue el plato de las Guías: mitad verduras y frutas, cereal de preferencia integral y leguminosas diario, con poca carne y agua natural. Se vuelve económico cuando repites bases como una olla de frijoles y aprovechas lo que sobra.' },
      { p: '¿Cuántas veces a la semana se puede comer carne roja?', r: 'Las Guías dicen que la población adulta no necesita comer carne de res todos los días. A quien la come seguido le recomiendan ir bajando poco a poco hasta 2 veces por semana o menos, y hacer al menos un día sin carne.' },
      { p: '¿Qué es el plato del bien comer actualizado?', r: 'Es el Plato del Bien Comer Saludable y Sostenible de las Guías Alimentarias. Tiene 5 grupos: verduras y frutas (la mitad del plato), cereales y tubérculos, leguminosas, alimentos de origen animal, y aceites y grasas saludables. Pide elegir frutas y verduras de temporada y evitar productos con sellos.' },
      { p: '¿Cuánta agua debo tomar al día?', r: 'Las Guías marcan para adultos 9 vasos de 240 ml de agua natural al día en mujeres y 13 en hombres, en lugar de refrescos, jugos, aguas de sobre o bebidas deportivas.' },
      { p: '¿Este menú sirve para bajar de peso?', r: 'Es un menú para comer saludable, no una dieta para bajar de peso, y no te prometemos kilos. Si tienes una meta de peso, diabetes, estás embarazada o tienes otra condición de salud, pide un plan a tu médico o nutriólogo; si tienes IMSS, ve a tu Unidad de Medicina Familiar.' },
      { p: '¿Las verduras congeladas o enlatadas son saludables?', r: 'Sí sirven. Las Guías dicen que las enlatadas hay que escurrirlas y enjuagarlas para bajarles la sal, y que prefieras las que no tienen sellos o las congeladas.' },
    ],
    fuentes: [F.guiasAlimentarias, F.dofGuias, F.profecoQqp],
    relacionadas: [S.ejercicio, S.correr, S.tiempo],
  },
  // Constancia de vigencia de derechos del IMSS (31 de diciembre de 2026). Búsquedas: «constancia de vigencia de derechos
  // imss», «vigencia de derechos imss sin correo», «vigencia de derechos imss digital», «vigencia de derechos imss
  // descargar», «vigencia de derechos imss estudiantes», «como sacar la vigencia de derechos del imss de mi hijo»,
  // «vigencia de derechos imss después de baja», «vigencia de derechos imss cuanto dura», «vigencia de derechos imss sin nss».
  // Fuentes: ficha IMSS-02-020-B (requisitos, app, UMF, horarios, vale el día de su emisión, carta poder con dos testigos),
  // boletín 347/2025 (muestra el último patrón y los beneficiarios registrados; app con CURP y correo), el formulario del
  // IMSS (correo asociado a tu CURP, aviso de otro correo vinculado y regla de Gmail sin «-» ni «+»), ficha IMSS-02-066
  // (alta de beneficiarios: modalidades A, G y J, en línea con CURP solo para hijos) y LSS (artículos 15-I, 84 y 109).
  // El IMSS no publica cuánto tarda en llegar el correo: lo decimos así. Caduca: revisar en junio de 2027 la ficha y el
  // formulario (el IMSS cambia sus servicios digitales sin aviso).
  {
    slug: S.vigencia, llamado: 'fotoBeneficiario', actualizado: '2026-12-31', actualizadoTxt: 'diciembre de 2026',
    titulo: 'Constancia de vigencia de derechos IMSS: sácala hoy gratis',
    descripcion: 'Descarga tu vigencia de derechos del IMSS en línea, en la app o en tu clínica, revisa a tus beneficiarios y resuelve el «no vigente» o el correo.',
    h1: 'Constancia de vigencia de derechos del IMSS: cómo sacarla, qué significa y qué hacer si sales «no vigente»',
    lead: 'La constancia de vigencia de derechos te dice si hoy tienes servicio médico en el IMSS. La sacas <b>gratis</b> en la página del IMSS o en la app IMSS Digital con tu <b>CURP</b>, tu <b>NSS</b> y un <b>correo</b>, o en tu clínica con una identificación. Ojo: <b>solo vale el día en que la emites</b>. Aquí está el paso a paso, cómo ver a tus hijos o a tu pareja y qué hacer si te sale que no estás vigente.',
    secciones: [
      { h2: '¿Cómo sacar la constancia de vigencia de derechos del IMSS?', html: caja('Lo esencial', ul([
          'Ten a la mano tu <b>CURP</b>, tu <b>NSS</b> (Número de Seguridad Social) y un <b>correo</b> que sí abras.',
          'Hazla en línea, en la app <b>IMSS Digital</b> o en tu Unidad de Medicina Familiar (UMF). Las tres son gratis.',
          'Sácala <b>el mismo día</b> que la vas a entregar: el IMSS dice que vale solo el día de su emisión.',
          'Si tienes trabajo, ahí aparecen tu <b>último patrón</b> y abajo tus <b>beneficiarios registrados</b>.',
        ]))
        + p('En línea, estos son los pasos:')
        + ol([
          ['Entra al trámite oficial', `Es ${ext('https://serviciosdigitales.imss.gob.mx/gestionAsegurados-web-externo/vigencia', 'serviciosdigitales.imss.gob.mx')}. También llegas desde imss.gob.mx en «IMSS Digital» y luego «Vigencia de Derechos».`],
          ['Escribe tu CURP y tu NSS', 'Si no te los sabes, el mismo formulario trae ligas para consultarlos.'],
          ['Pon tu correo dos veces', 'El IMSS lo asocia a tu CURP. Si ya tenías otro correo ligado, te avisa y te deja cambiarlo ahí mismo.'],
          ['Acepta el aviso y resuelve el captcha', 'El captcha distingue mayúsculas y minúsculas.'],
          ['Revisa tu correo', 'Sigue las instrucciones de la pantalla o del correo para descargar tu constancia en PDF. Consejo nuestro: revisa también la carpeta de spam o «no deseado».'],
        ])
        + p('En la app <b>IMSS Digital</b> (Android y iOS): inicia sesión con tu CURP y tu correo, entra a «Tramita» y elige «Vigencia de derechos». En persona: ve a tu UMF con tu identificación oficial en original, tu NSS y tu CURP.') },

      { h2: '¿Qué necesito para sacar la vigencia de derechos?', html: p('Depende de por dónde la saques:')
        + tabla(['Dónde', 'Qué necesitas', 'Cuándo'], [
          ['Página del IMSS', 'CURP, NSS y correo electrónico', 'Las 24 horas, los 365 días'],
          ['App IMSS Digital', 'CURP y correo para iniciar sesión; NSS', 'Las 24 horas, los 365 días'],
          ['Tu UMF (ventanilla)', 'Identificación oficial vigente en original, NSS y CURP', 'Lunes a viernes, días hábiles: de <b>8:00 a 14:00</b> si tu clínica solo tiene turno matutino; de <b>8:00 a 19:30</b> si tiene los dos turnos'],
        ], 'Tabla propia de Vorka Learn con los datos de la ficha IMSS-02-020-B y del boletín 347/2025 del IMSS.')
        + p('En ventanilla aceptan credencial para votar, pasaporte, cartilla del Servicio Militar (de no más de 10 años), matrícula consular o forma migratoria con foto. La credencial para votar basta con que esté <b>vigente</b>, aunque no esté actualizada. A los hijos se les pide identificación <b>a partir de los 18 años</b>.')
        + p(`Si no sabes tu NSS, sácalo o localízalo gratis con tu CURP; en ${a(r(S.papeles), 'papeles para tu primer empleo')} está cómo. Si mandas a otra persona por ti, el IMSS pide una carta poder firmada ante dos testigos con las firmas ratificadas ante autoridad o notario; en ${a(r(S.cartaPoder), 'la guía de la carta poder simple')} te explicamos cómo se hace.`) },

      { h2: '¿Cómo sacar la vigencia de derechos del IMSS sin correo?', html: p('En línea y en la app el correo es <b>obligatorio</b>. Si no tienes uno o ya no puedes entrar al que registraste, tienes dos caminos:')
        + tabla(['Tu caso', 'Qué hacer'], [
          ['No tengo correo', 'Ve a tu UMF con tu identificación, tu NSS y tu CURP: ahí no te piden correo. O crea un correo gratis y úsalo en el formulario (consejo nuestro)'],
          ['Tengo otro correo ligado que ya no abro', 'Llena el formulario con tu correo nuevo. El IMSS avisa que hay otro vinculado y te deja actualizarlo en el mismo trámite'],
          ['Uso Gmail con «+» o «-»', 'El formulario no acepta correos de Gmail que tengan guion o signo de más antes de la @. Usa otro correo'],
          ['No me llega nada', 'Revisa spam y espera unos minutos. Si sigue sin llegar, llama al 800 623 2323 o ve a tu UMF (consejo nuestro)'],
        ], 'Tabla propia de Vorka Learn con lo que dice el formulario del IMSS el 31 de diciembre de 2026.')
        + p('El IMSS no publica cuánto tarda el correo. Si la necesitas para una cita o un trámite de hoy, no la dejes para el último minuto.') },

      { h2: '¿Para qué sirve la constancia de vigencia de derechos y cuánto dura?', html: p('Según el IMSS, sirve para saber si <b>el día que vas a consulta</b> tienes derecho a la atención médica, y evita que tengas que ir a tu clínica por el sello de vigencia. También te la piden en escuelas, trabajos y otros trámites como prueba de que tienes seguro.')
        + caja('Dura un solo día', p('La ficha del IMSS dice: «La vigencia de la constancia será válida por el día de su emisión». Si te la piden para el lunes, sácala el lunes. Una de la semana pasada no prueba que hoy sigas vigente.'))
        + p('Qué revisar cuando la abras (lista propia de Vorka Learn):')
        + ul([
          'Que tu <b>nombre, CURP y NSS</b> estén bien escritos.',
          'Que diga que estás <b>vigente</b> o con derecho al servicio médico.',
          'Que el <b>patrón</b> sea quien te paga hoy. Si aparece el anterior, tu nuevo trabajo todavía no te da de alta.',
          'Tu <b>clínica (UMF)</b>: es a donde vas a consulta.',
          'Que abajo aparezcan los <b>beneficiarios</b> que registraste: hijos, pareja o papás.',
        ])
        + p(`Para ver cuántas semanas llevas cotizadas y con qué patrones, el documento es otro: la constancia de semanas cotizadas. En ${a(r(S.semanas), 'semanas cotizadas del IMSS')} te explicamos cómo sacarla y leerla.`) },

      { h2: '¿Cómo sacar la vigencia de derechos del IMSS de mi hijo o un beneficiario?', html: p('Saca <b>tu</b> constancia como titular. El IMSS explica que, si tienes trabajo vigente, en la parte de abajo aparecen los beneficiarios registrados contigo, como padres, hijos o pareja.')
        + p('Si tu hijo no aparece, es que no está dado de alta. Lo registras con el trámite «Alta en clínica o UMF» (IMSS-02-066):')
        + tabla(['A quién', 'Qué pide el IMSS', 'Dónde'], [
          ['Hijos (modalidad J)', 'Copia certificada del acta de nacimiento, adopción o reconocimiento, identificación del titular y fotografía tamaño infantil', 'En la UMF, en línea con CURP o en línea con e.firma'],
          ['Pareja (modalidad A)', 'Copia certificada del acta de matrimonio, identificación y fotografía tamaño infantil', 'En la UMF o en línea con e.firma'],
          ['Papás (modalidad G)', 'Copia certificada de tu acta de nacimiento y un escrito bajo protesta de decir verdad de que viven contigo y dependen de ti', 'En la UMF o en línea con e.firma'],
        ], 'Tabla propia de Vorka Learn con la ficha IMSS-02-066. Confirma la lista completa en la ficha antes de ir.')
        + p('Quién puede ser beneficiario lo dice la Ley del Seguro Social (artículo 84): los hijos tienen derecho <b>hasta los 16 años</b>, o <b>hasta los 25</b> si estudian en una escuela del sistema educativo nacional. Los papás, si viven en tu casa. En todos los casos deben depender económicamente de ti.')
        + p(`Si te falta el acta, en ${a(r(S.acta), 'la guía del acta de nacimiento en línea')} está cómo sacar una copia certificada sin ir al Registro Civil.`) },

      { h2: '¿Qué significa si me sale que no estoy vigente?', html: p('Que hoy el IMSS no te tiene con derecho al servicio médico. Casi siempre es por una de estas razones:')
        + tabla(['Tu situación', 'Por qué pasa', 'Qué hacer'], [
          ['Acabas de entrar a trabajar', 'La ley le da al patrón hasta <b>5 días hábiles</b> para inscribirte (LSS, artículo 15)', 'Espera esos días y vuelve a consultar. Si sigue igual, pregúntale a Recursos Humanos tu fecha de alta'],
          ['Dejaste tu trabajo', 'Si cotizaste <b>8 semanas seguidas</b> antes de la baja, conservas el servicio médico <b>8 semanas</b> después (LSS, artículo 109)', 'Pasadas esas 8 semanas sales «no vigente». Si no cotizaste 8 semanas seguidas, ese tiempo extra no aplica'],
          ['Eres estudiante', 'Tu escuela todavía no te registra en el seguro para estudiantes', `Entrega tu NSS en tu escuela y date de alta en tu clínica. Paso a paso en ${a(r(S.seguro), 'seguro del IMSS para estudiantes')}`],
          ['Eres beneficiario', 'No te han registrado o el titular ya no tiene trabajo vigente', 'Que el titular revise su constancia y haga el alta en la UMF'],
          ['Tus datos no coinciden', 'La CURP o el NSS tienen un error', 'Ve a tu UMF con tu identificación y tu CURP impresa para que lo revisen (consejo nuestro)'],
        ], 'Tabla propia de Vorka Learn con la Ley del Seguro Social y las fichas del IMSS.')
        + ejemplo('Daniela tiene 22 años. Trabajó 7 meses en una tienda y su último día fue el 30 de noviembre de 2026. En enero empieza la universidad y le piden su vigencia de derechos.', ul([
          'Cotizó más de 8 semanas seguidas, así que conserva el servicio médico <b>8 semanas</b> después de la baja: hasta el <b>25 de enero de 2027</b>.',
          'El 10 de enero saca su constancia y sale vigente, con su antiguo patrón. Sirve para ir a consulta ese día.',
          'Como después del 25 de enero ya no estará vigente por su trabajo, en la inscripción entrega su NSS para que la universidad la registre en el seguro para estudiantes.',
          'En febrero saca otra constancia el mismo día que se la piden y revisa que ya aparezca vigente.',
        ])) },

      { h2: '¿Qué hago si la página del IMSS no me deja?', html: tabla(['Lo que pasa', 'Qué hacer'], [
          ['No sé mi NSS', 'Usa la liga «¿No te sabes tu NSS?» del mismo formulario o sácalo con tu CURP en la página del IMSS'],
          ['No sé mi CURP', 'Consúltala gratis en gob.mx/curp; el formulario también trae la liga'],
          ['El captcha no pasa', 'Escríbelo respetando mayúsculas y minúsculas. Si no pasa, recarga la página y prueba con uno nuevo (consejo nuestro)'],
          ['La página está lenta o no carga', 'Prueba con la app IMSS Digital o más tarde (consejo nuestro)'],
          ['Me piden la constancia para hoy y nada funciona', 'Ve a tu UMF con tu identificación y tus datos, en su horario'],
          ['Una página me cobra por sacarla', 'No pagues: el IMSS dice que todos sus trámites son gratuitos. Usa solo imss.gob.mx o la app oficial'],
        ])
        + nota('Tabla propia de Vorka Learn con lo que dicen la ficha y el formulario del IMSS; las filas que dicen «consejo nuestro» son eso.')
        + p('Para dudas de tu caso, el Centro de Contacto del IMSS es el <b>800 623 2323</b>.') },
    ],
    faq: [
      { p: '¿Cuánto cuesta la constancia de vigencia de derechos del IMSS?', r: 'Nada. El IMSS señala que es un trámite gratuito, en línea, en la app IMSS Digital y en ventanilla.' },
      { p: '¿Cuánto dura la vigencia de derechos del IMSS?', r: 'La constancia vale solo el día en que la emites, según la ficha del IMSS. Si la necesitas otro día, sácala de nuevo; es gratis.' },
      { p: '¿Cómo descargar la vigencia de derechos en la app IMSS Digital?', r: 'Inicia sesión con tu CURP y tu correo, entra a «Tramita», elige «Vigencia de derechos» y sigue las instrucciones. La app está para Android y iOS.' },
      { p: '¿Se puede sacar la vigencia de derechos sin NSS?', r: 'No: en línea y en ventanilla el IMSS pide tu NSS y tu CURP. Si no lo sabes, consúltalo o sácalo gratis con tu CURP en la página del IMSS; el formulario de vigencia trae la liga.' },
      { p: '¿Cuánto tiempo tengo seguro después de que me dan de baja?', r: 'Si cotizaste al menos 8 semanas seguidas antes de quedarte sin trabajo, la Ley del Seguro Social (artículo 109) te da 8 semanas más de asistencia médica, de maternidad, quirúrgica, farmacéutica y hospitalaria. A tus beneficiarios también.' },
      { p: '¿Cómo saco la vigencia de derechos si soy estudiante?', r: 'Igual que cualquier persona: con tu CURP, tu NSS y un correo. Si sales no vigente, tu escuela todavía no te registra o no te has dado de alta en tu clínica.' },
      { p: '¿Necesito la constancia de vigencia de derechos para ir a consulta?', r: 'El IMSS explica que la constancia digital sirve para saber si el día de la consulta tienes derecho a la atención y evita ir a la clínica por el sello. Consejo nuestro: si tienes dudas de tu situación, sácala antes de ir.' },
    ],
    fuentes: [F.imssVigenciaB, F.imssVigencia347, F.imssVigenciaForm, F.imssUmf, F.lssVigencia, F.imssNss],
    relacionadas: [S.semanas, S.seguro, S.papeles],
  },
  // =============== 44. Retiro por desempleo de la Afore (siguiente paso: que el dinero dure, con Clara) ===============
  // Revisada el 30 de diciembre de 2026 contra: Ley del Seguro Social vigente (artículo 191, fracción II: día 46 natural,
  // modalidad A con 3 años de cuenta y 12 bimestres, 30 días del último SBC con límite de 10 salarios mínimos mensuales,
  // que tras la desindexación se calcula en UMA; modalidad B con 5 años de cuenta, lo menor entre 90 días de SBC de las
  // últimas 250 semanas o 11.5 % de la subcuenta RCV; sin retiros en los 5 años anteriores; artículo 198: descuento
  // proporcional de semanas, fórmula y reintegro; artículo 109: 8 semanas de servicio médico); CONSAR, Catálogo de
  // Trámites del SAR, trámites 13 (sucursal: requisitos, expediente de identificación con biométricos, documentos, la
  // Afore gestiona ante el IMSS en no más de 10 días hábiles, plazo máximo de 15 días hábiles, pago en una sola
  // exhibición, CLABE rechazada: 30 días naturales y se reinvierte) y 14 (AforeMóvil: 9 pasos, gratis, semanas
  // recuperables al reintegrar); CONSAR, «Retiros parciales IMSS» (cita en AforeWeb con CUS, «2 años cotizados», límite
  // en UMA, pago en máximo 5 días hábiles tras validar en AforeMóvil); CONSAR, retiro por desempleo ISSSTE (75 días de
  // sueldo básico o 10 %, certificado del ISSSTE); INEGI, UMA 2026 ($3,566.22 mensuales desde el 1 de febrero de 2026,
  // así que el tope de la modalidad A es $35,662.20). El ejemplo de Daniel, la calculadora, la lista y la tabla de errores
  // son nuestros y se dicen así. Caduca: febrero de 2027 (cambia la UMA y con ella el tope; actualizar con el comunicado
  // del INEGI de enero de 2027).
  {
    slug: S.desempleo, llamado: 'claraDesempleo', actualizado: '2026-12-30', actualizadoTxt: 'diciembre de 2026',
    titulo: 'Retiro por desempleo Afore: requisitos y cuánto te dan',
    descripcion: 'Calcula cuánto puedes retirar de tu Afore por desempleo, elige entre la modalidad A o B y pídelo en AforeMóvil sin pagarle a nadie.',
    h1: 'Retiro por desempleo de la Afore: requisitos, cuánto puedes sacar y cómo pedirlo en línea',
    lead: 'Si te quedaste sin trabajo y cotizabas en el IMSS, puedes sacar una parte de tu Afore a partir del <b>día 46 sin empleo</b>, una vez cada <b>5 años</b>. Con una cuenta de 3 años o más y 2 años cotizados te dan <b>30 días de tu último salario</b>, con tope de <b>$35,662.20</b> en 2026; con 5 años o más puedes elegir otra modalidad. Abajo calculas tu monto, lo pides gratis en AforeMóvil y ves cuántas semanas te cuesta.',
    secciones: [
      { h2: '¿Qué es el retiro por desempleo de la Afore?', html: caja('Lo esencial', ul([
          'Es dinero <b>tuyo</b>: sale de tu subcuenta de retiro, cesantía en edad avanzada y vejez (RCV), la que junta para tu pensión. No es un préstamo ni un apoyo del gobierno.',
          'Lo pides desde el <b>día 46 natural</b> después de tu baja, si no hiciste otro retiro por desempleo en los <b>5 años anteriores</b> (Ley del Seguro Social, artículo 191).',
          'El trámite es <b>gratis</b> y se hace en tu Afore: en la app AforeMóvil, en AforeWeb o en sucursal. La CONSAR marca un plazo máximo de <b>15 días hábiles</b>.',
          'Te <b>descuenta semanas cotizadas</b> en proporción a lo que sacas (artículo 198). Las recuperas si después regresas el dinero.',
        ]))
        + p('Esta guía es para quien cotizaba en el <b>IMSS</b>. Si eras trabajador del gobierno y cotizabas en el ISSSTE, el trámite empieza con un certificado del ISSSTE y los montos son otros; lo explicamos al final.') },

      { h2: 'Retiro por desempleo Afore: requisitos', html: p('Hay dos modalidades. Las dos piden lo mismo de base y cambian en la antigüedad de tu cuenta:')
        + tabla(['Requisito', 'Modalidad A', 'Modalidad B'], [
          ['Días sin trabajo', 'Al menos <b>46 días naturales</b>', 'Al menos <b>46 días naturales</b>'],
          ['Antigüedad de tu cuenta en la Afore', '<b>3 años</b> o más', '<b>5 años</b> o más'],
          ['Cotización al IMSS', 'Mínimo <b>12 bimestres</b> (2 años) acreditados en tu cuenta', 'La ley no pide un mínimo aparte'],
          ['Retiros anteriores', 'Ninguno en los últimos 5 años', 'Ninguno en los últimos 5 años'],
        ], 'Ley del Seguro Social, artículo 191, fracción II, y ficha del trámite de la CONSAR. Si cumples la modalidad B, también puedes elegir la A.')
        + p('Además, la CONSAR pide tener tu <b>expediente de identificación</b> actualizado, con tus <b>huellas digitales</b> (enrolamiento biométrico). Lo hace tu Afore con tu identificación oficial y tu comprobante de domicilio. Sin él, la app no te deja seguir.')
        + caja('Lo que tienes que tener a la mano', ul([
          'Identificación oficial vigente: INE, pasaporte o matrícula consular.',
          'Un documento con tu <b>NSS</b>, como un recibo de nómina o tu constancia de semanas cotizadas.',
          'Estado de cuenta bancario <b>a tu nombre</b>, con tu CLABE de 18 dígitos.',
          'Para hacerlo en sucursal: la solicitud que te da la Afore, llenada y firmada.',
        ]))
        + p('¿No sabes en qué Afore estás? Lo averiguas en minutos con ' + a(r(S.afore), 'cómo saber en qué Afore estás') + '. Te piden tu NSS y solo se permite una consulta al día.') },

      { h2: '¿Cuánto puedo retirar de mi Afore por desempleo?', html: tabla(['Modalidad', 'Cuánto te dan', 'Cómo te lo pagan'], [
          ['A', '<b>30 días de tu último salario base de cotización</b>, con tope de 10 UMA mensuales: <b>$35,662.20</b> desde el 1 de febrero de 2026.', 'En una sola exhibición.'],
          ['B', 'Lo que salga <b>menor</b> entre <b>90 días</b> de tu salario base de cotización de las últimas 250 semanas y el <b>11.5 %</b> de tu subcuenta RCV.', 'En una sola exhibición, según la ficha vigente de la CONSAR.'],
        ], 'Ley del Seguro Social (artículo 191) y fichas de la CONSAR. Tope: 10 × $3,566.22, la UMA mensual del INEGI. La ley habla de salarios mínimos; la CONSAR lo aplica en UMA. La UMA cambia cada 1 de febrero.')
        + p('El <b>salario base de cotización</b> es el salario diario con el que tu patrón te registró en el IMSS. Lo ves en tu constancia de semanas cotizadas; si no la tienes, sácala gratis con ' + a(r(S.semanas), 'semanas cotizadas del IMSS') + '.')
        + caja('Calculadora en 3 cuentas (llénala con tus datos)', ol([
          ['Modalidad A', 'Tu último salario diario de cotización × 30 = ____. Si pasa de $35,662.20, te dan $35,662.20.'],
          ['Modalidad B', 'Tu saldo RCV × 0.115 = ____. Tu salario diario promedio × 90 = ____. Te dan la menor de las dos.'],
          ['Semanas que pierdes', 'Tu saldo RCV ÷ tus semanas cotizadas = valor de cada semana. Lo que vas a retirar ÷ ese valor = semanas que te descuentan.'],
        ]))
        + nota('Calculadora propia de Vorka Learn con las fórmulas de los artículos 191 y 198 de la Ley del Seguro Social. Tu saldo RCV viene en tu estado de cuenta de la Afore o en AforeMóvil.')
        + ejemplo('Daniel tiene 27 años y vive en León. Lo despidieron el 2 de enero. Su cuenta en la Afore se abrió en 2018, tiene 410 semanas cotizadas y $95,000 en su subcuenta RCV. Su último salario diario de cotización era de $450, y su promedio de las últimas 250 semanas, de $400.',
          tabla(['', 'Modalidad A', 'Modalidad B'], [
            ['Cuenta', '$450 × 30', 'Menor entre $400 × 90 = $36,000 y $95,000 × 11.5 % = $10,925'],
            ['Le dan', '<b>$13,500</b>', '<b>$10,925</b>'],
            ['Semanas que pierde', '$13,500 ÷ $231.71 = <b>58 semanas</b>', '$10,925 ÷ $231.71 = <b>47 semanas</b>'],
          ])
          + p('Cada semana suya «vale» $95,000 ÷ 410 = $231.71. Con la A recibe $2,575 más, pero pierde 11 semanas más. Daniel elige la B porque con $10,925 y su fondo de emergencia le alcanza para dos meses mientras busca trabajo.'))
        + p('Consejo nuestro: en cuentas jóvenes, la cifra menor de la modalidad B casi siempre es el 11.5 % del saldo, así que la A suele darte más dinero y la B te cuesta menos semanas. La app te muestra a cuál tienes derecho antes de elegir.') },

      { h2: '¿Cómo retirar mi Afore por desempleo en línea?', html: p('La forma más rápida es la app <b>AforeMóvil</b> (Android, iPhone y Huawei). Primero actívala con tu CURP, tu celular, tu correo y una contraseña. Luego, según la CONSAR:')
        + ol([
          ['Entra al menú Servicios', 'Elige «Retiro por Desempleo IMSS». La app te muestra los requisitos.'],
          ['Tómate una foto', 'Es una validación facial para confirmar que eres tú.'],
          ['Elige tu modalidad', 'La app te dice a cuál tienes derecho. Si cumples las dos, compara con la calculadora de arriba antes de tocar.'],
          ['Lee las implicaciones', 'Ahí te avisan del descuento de semanas. Léelo completo: es lo que firmas.'],
          ['Captura tu forma de pago y tus documentos', 'Sube tu identificación oficial vigente y tu estado de cuenta con CLABE.'],
          ['Firma con tu contraseña', 'Es la que creaste al activar la app. Guarda captura de pantalla del folio.'],
        ])
        + p('Según la CONSAR, una vez validada tu solicitud, el dinero llega <b>a más tardar en 5 días hábiles</b>. Si el banco rechaza la CLABE, la Afore debe contactarte para corregirla; si en <b>30 días naturales</b> no se pudo depositar, el dinero regresa a tu cuenta y tendrás que volver a pedirlo.')
        + p('<b>¿Prefieres ir a sucursal?</b> Entra a AforeWeb, ve a «Mis trámites» > «Generación de citas», elige «Retiro por desempleo IMSS» y la sucursal. Te llega por correo tu Clave Única de Servicio (CUS). Lleva tus documentos y firma ahí la solicitud.')
        + caja('No le pagues a nadie', p('El trámite es <b>gratuito</b> (CONSAR). Si alguien te ofrece «sacarte la Afore» a cambio de una comisión o te pide tu contraseña de AforeMóvil, es fraude. Más señales en ' + a('/learn/finanzas/fraude-por-whatsapp/', 'cómo detectar un fraude por WhatsApp') + '.')) },

      { h2: '¿Cuánto tarda el retiro por desempleo de la Afore?', html: tabla(['Etapa', 'Plazo oficial'], [
          ['Esperar desde tu baja', '<b>46 días naturales</b> (cuentan fines de semana y festivos)'],
          ['Tu Afore pide al IMSS el certificado de tu derecho (sucursal)', 'No más de <b>10 días hábiles</b>'],
          ['Todo el trámite, de la solicitud al pago', 'Máximo <b>15 días hábiles</b>'],
          ['Pago después de validar tu solicitud en AforeMóvil', 'A más tardar <b>5 días hábiles</b>'],
        ], 'Ley del Seguro Social (artículo 191) y fichas de la CONSAR.')
        + p('Ejemplo de calendario: si tu baja fue el <b>2 de enero</b>, el día 46 cae a mediados de febrero. Consejo nuestro: usa esas semanas para sacar tu constancia de semanas cotizadas, revisar que tu baja ya aparezca y, si te falta, ir a tu Afore a hacer el expediente con huellas. Así el día 46 solo firmas.')
        + p('Y no te quedas sin doctor: si cotizaste al menos <b>8 semanas seguidas</b> antes de la baja, conservas <b>8 semanas</b> de atención médica en el IMSS, para ti y tus beneficiarios (artículo 109).') },

      { h2: '¿Conviene hacer el retiro por desempleo?', html: p('Depende de qué tan apretado estés. El dinero te ayuda hoy, pero te cuesta semanas para tu pensión. La CONSAR recomienda analizarlo bien porque <b>podría afectar el monto de tu pensión</b>.')
        + caja('Antes de pedirlo, palomea', ul([
          '¿Ya cobraste tu finiquito o liquidación y sabes cuánto te dura?',
          '¿Tienes un fondo de emergencia o algo de ahorro que puedas usar primero?',
          '¿Hiciste la cuenta de cuántas semanas pierdes con cada modalidad?',
          '¿Te faltan pocas semanas para algún trámite que las pida? Revisa tu constancia antes.',
          '¿Sabes en qué lo vas a usar? Renta, comida y transporte, no compras que puedan esperar.',
        ]))
        + nota('Lista propia de Vorka Learn: es consejo, no asesoría financiera.')
        + p('Si decides retirarlo y luego vuelves a trabajar, puedes <b>reintegrar</b> el dinero, completo o en partes, y la ley te regresa las semanas en proporción a lo que devuelves (artículo 198). Pregunta en tu Afore cómo hacer el depósito. Y si todavía no tienes un colchón para la próxima, empieza con ' + a('/learn/finanzas/fondo-de-emergencia/', 'tu fondo de emergencia') + '.') },

      { h2: 'Si algo sale mal: errores comunes', html: tabla(['Lo que pasa', 'Qué hacer'], [
          ['La app no te deja seguir o te dice que falta tu expediente.', 'Ve a una sucursal de tu Afore con tu INE y tu comprobante de domicilio para que hagan tu expediente con huellas. Es requisito de la CONSAR.'],
          ['Te rechazan porque no han pasado 46 días.', 'Revisa en tu constancia de semanas cotizadas qué fecha de baja registró tu patrón. Si no coincide con tu último día de trabajo, pídele por escrito que la corrija.'],
          ['Tu patrón no te ha dado de baja.', 'Tiene <b>5 días hábiles</b> para avisarla al IMSS (Ley del Seguro Social, artículo 15, fracción I). Pídesela por escrito a Recursos Humanos.'],
          ['Ya hiciste un retiro por desempleo hace menos de 5 años.', 'No procede. Revisa en tu estado de cuenta la fecha del anterior y calcula cuándo se cumplen los 5 años.'],
          ['El dinero no llega porque tu CLABE estaba mal.', 'Tu Afore debe contactarte para corregirla. Si pasan 30 días naturales sin depósito, el dinero regresa a tu cuenta.'],
          ['Cotizabas en el ISSSTE.', 'Pide el certificado de desempleo en tu delegación del ISSSTE desde el día 46. Según la CONSAR, te dan lo menor entre 75 días de tu sueldo básico de los últimos 5 años o el 10 % de tu subcuenta RCV.'],
        ], 'Consejo nuestro, salvo lo atribuido a la ley y a la CONSAR.')
        + p('¿Renunciaste en lugar de que te despidieran? La ley habla de dejar de estar sujeto a una relación laboral y no distingue la causa; si tu Afore te dice otra cosa, pídele que te lo muestre por escrito. Para el resto de tus papeles al salir, revisa ' + a(r(S.renuncia), 'la carta de renuncia voluntaria') + '.') },
    ],
    faq: [
      { p: '¿Cuánto puedo retirar de mi Afore por desempleo?', r: 'En la modalidad A, 30 días de tu último salario base de cotización, con tope de $35,662.20 desde el 1 de febrero de 2026 (10 UMA mensuales). En la modalidad B, lo menor entre 90 días de tu salario de las últimas 250 semanas y el 11.5 % de tu subcuenta RCV.' },
      { p: '¿Cuáles son los requisitos para el retiro por desempleo de la Afore?', r: 'Llevar al menos 46 días naturales sin trabajo, no haber hecho otro retiro por desempleo en los últimos 5 años, tener tu expediente de identificación con huellas en tu Afore y una cuenta de al menos 3 años con 12 bimestres cotizados (modalidad A) o de 5 años o más (modalidad B).' },
      { p: '¿Cuánto tarda el retiro por desempleo de la Afore?', r: 'La CONSAR marca un plazo máximo de 15 días hábiles para todo el trámite. Si lo haces en AforeMóvil, una vez validada tu solicitud el dinero llega a más tardar en 5 días hábiles.' },
      { p: '¿Cada cuánto tiempo se puede hacer el retiro por desempleo?', r: 'Una vez cada 5 años: la ley pide que no hayas hecho otro retiro por desempleo en los cinco años anteriores a tu solicitud.' },
      { p: '¿Puedo hacer el retiro por desempleo de mi Afore en línea?', r: 'Sí, en la app AforeMóvil o en AforeWeb, siempre que tu Afore ya tenga tu expediente de identificación con huellas. En la app entra a Servicios y elige «Retiro por Desempleo IMSS».' },
      { p: '¿El retiro por desempleo afecta mis semanas cotizadas?', r: 'Sí, en proporción a lo que retiras (Ley del Seguro Social, artículo 198). Las recuperas si después reintegras el dinero.' },
      { p: '¿El retiro por desempleo afecta mi Infonavit?', r: 'El dinero sale de tu subcuenta de retiro, cesantía y vejez, no de tu subcuenta de vivienda. Si tienes o vas a pedir un crédito Infonavit, confirma directamente con el Infonavit cómo te afecta, porque las fuentes de la CONSAR no lo explican.' },
    ],
    fuentes: [F.lssDesempleo, F.consarDesempleoImss, F.consarDesempleoMovil, F.consarRetirosImss, F.consarDesempleoIssste, F.inegiUma2026],
    relacionadas: [S.semanas, S.afore, S.renuncia],
  },
  // Número de seguro social por primera vez (1 de enero de 2027). Búsquedas: «numero de seguro social por primera vez»,
  // «nss por primera vez en linea», «como sacar mi numero de seguro social», «numero de seguro social con curp», «numero de
  // seguro social descargar pdf», «numero de seguro social requisitos», «numero de seguro social menor de edad», «como sacar
  // mi numero de seguro social si lo olvide», «imss digital tramitar numero de seguro social», «cuanto tardan en darme mi
  // numero de seguro social», «cuanto tarda en activarse el numero de seguro social», «donde viene el numero de seguro social».
  // Fuentes: fichas IMSS-02-008 (gob.mx: respuesta inmediata al correo en línea y no mayor a una hora en ventanilla; poder
  // notarial para representante. imss.gob.mx: app, carta poder simple para un tercero, CURP impresa en papel bond como
  // original), formulario del IMSS (3 pasos; captcha con mayúsculas y minúsculas), preguntas frecuentes del IMSS, ficha
  // IMSS-02-012 (corregir o regularizar el NSS) y LSS (artículos 12 y 15-I). El dato de los 11 dígitos viene de la página
  // de preguntas frecuentes del IMSS sobre el alta. Caduca: revisar en julio de 2027 la ficha y el formulario.
  {
    slug: S.nss, llamado: 'claraSueldo', actualizado: '2027-01-01', actualizadoTxt: 'enero de 2027',
    titulo: 'Número de seguro social por primera vez: sácalo hoy gratis',
    descripcion: 'Saca tu número de seguro social en línea con tu CURP y un correo, guárdalo en PDF, entrégalo en tu trabajo o escuela y resuelve los errores.',
    h1: 'Número de seguro social por primera vez: cómo sacarlo en línea, qué hacer con él y cómo resolver los errores',
    lead: 'Si te lo piden en tu primer trabajo o en tu escuela, lo sacas <b>gratis</b> en la página del IMSS con solo tu <b>CURP</b> y un <b>correo</b>. El IMSS dice que en línea la respuesta llega a tu correo <b>de inmediato</b>. Aquí están los pasos, qué hacer si ya tenías uno y qué sigue para que de verdad tengas seguro.',
    secciones: [
      { h2: '¿Cómo sacar mi número de seguro social por primera vez?', html: caja('Lo esencial', ul([
          'Solo necesitas tu <b>CURP</b> y un <b>correo</b> que sí abras. Es gratis y funciona las 24 horas.',
          'El mismo trámite sirve para <b>sacarlo o para localizarlo</b> si ya tenías uno. El NSS es para toda la vida.',
          'El número solo <b>no te da servicio médico</b>: eso pasa cuando tu patrón o tu escuela te dan de alta.',
          'Nadie te puede cobrar por él. Usa solo imss.gob.mx o la app IMSS Digital.',
        ]))
        + p('En línea, estos son los pasos:')
        + ol([
          ['Entra al trámite oficial', `Es ${ext('https://serviciosdigitales.imss.gob.mx/gestionAsegurados-web-externo/asignacionNSS', 'serviciosdigitales.imss.gob.mx')}. También llegas desde imss.gob.mx buscando «Asignación o localización del Número de Seguridad Social».`],
          ['Escribe tu CURP y tu correo dos veces', 'El IMSS asocia ese correo a tu CURP y te servirá para otros trámites digitales, así que usa uno tuyo, no el de tu escuela ni el de un familiar.'],
          ['Resuelve el captcha', 'Distingue mayúsculas y minúsculas. Si no pasa, pide uno nuevo.'],
          ['Captura tu domicilio', 'Es el paso 2 del formulario. Pon la dirección donde vives hoy, con código postal.'],
          ['Finaliza y revisa tu correo', 'Ahí llega tu número. Consejo nuestro: revisa también spam o «no deseado» y guarda el documento en PDF en tu celular.'],
        ])
        + p('En la app <b>IMSS Digital</b> (Android y iOS) es igual: te das de alta con tus datos y eliges el trámite para obtener o consultar tu NSS. En persona, ve a la Subdelegación u Oficina Auxiliar de Afiliación y Cobranza del IMSS que te toque, de lunes a viernes hábiles de <b>8:00 a 15:30</b>.') },

      { h2: '¿Qué requisitos me piden para el número de seguro social?', html: tabla(['Dónde', 'Qué necesitas', 'Cuánto tarda'], [
          ['Página del IMSS', 'CURP y correo electrónico', 'Inmediato, a tu correo'],
          ['App IMSS Digital', 'CURP y correo para darte de alta en la app', 'Al terminar el trámite'],
          ['Subdelegación (ventanilla)', 'Acta de nacimiento, identificación oficial vigente y CURP (impresa en hoja blanca cuenta como original)', 'No más de <b>una hora</b> después de entregar todo'],
        ], 'Tabla propia de Vorka Learn con las fichas IMSS-02-008 de gob.mx y de imss.gob.mx.')
        + p('Como identificación aceptan credencial para votar vigente, pasaporte, cartilla del Servicio Militar, matrícula consular o documento migratorio vigente. Los documentos no deben tener errores, tachaduras ni enmendaduras.')
        + p('<b>Si tienes menos de 18 años</b>, el IMSS acepta tu certificado de estudios, constancia de estudios, credencial escolar o boleta, siempre que tengan <b>foto</b> y el <b>número de incorporación a la SEP</b>. En línea no te piden identificación: basta tu CURP y tu correo.')
        + p(`¿Te falta el acta para ir a ventanilla? En ${a(r(S.acta), 'la guía del acta de nacimiento en línea')} está cómo sacar una copia certificada sin ir al Registro Civil. Si mandas a otra persona, la ficha de imss.gob.mx pide su identificación y una carta poder simple, y la de gob.mx habla de poder notarial; llama antes al 800 623 2323 para saber cuál te van a pedir.`) },

      { h2: '¿Cómo saber mi número de seguro social si ya tengo uno o lo olvidé?', html: p('Haz el mismo trámite en línea. Si el IMSS ya te había asignado un número, te <b>localiza el que ya tienes</b> en lugar de darte otro.')
        + p('Antes de eso, búscalo donde suele venir (lista propia de Vorka Learn):')
        + ul([
          'En tus <b>recibos de nómina</b> de cualquier trabajo formal que hayas tenido.',
          'En el correo o PDF que te mandó el IMSS la primera vez: busca «Número de Seguridad Social» en tu bandeja.',
          'En tu escuela, si te registraron en el seguro para estudiantes.',
        ])
        + caja('Cuidado con tener dos', p('Si por error tienes dos NSS, tus semanas y tu ahorro pueden quedar repartidos. El IMSS lo arregla con el trámite «Solicitud de corrección de datos del asegurado» (IMSS-02-012), gratis, en línea o en la subdelegación, con tu acta, tu identificación, tu CURP y un documento que traiga el NSS.')) },

      { h2: '¿Cuánto tarda en activarse el número de seguro social?', html: p('El número queda listo en cuanto te llega, pero el IMSS aclara que el trámite <b>no genera derechos</b> ni te registra en una clínica. Para tener servicio médico faltan dos cosas:')
        + tabla(['Tu caso', 'Quién te da de alta', 'Qué haces tú'], [
          ['Vas a trabajar', 'Tu patrón, en un plazo no mayor de <b>5 días hábiles</b> (Ley del Seguro Social, artículo 15)', 'Entrega tu NSS a Recursos Humanos el primer día'],
          ['Estudias en escuela pública', 'Tu escuela, con el seguro para estudiantes', `Entrega tu NSS en tu escuela. Paso a paso en ${a(r(S.seguro), 'seguro del IMSS para estudiantes')}`],
          ['Ya te dieron de alta', 'Nadie más: ahora te toca a ti', 'Date de alta en tu clínica (UMF) con el trámite IMSS-02-066, en la app IMSS Digital o en la clínica'],
        ], 'Tabla propia de Vorka Learn con las fichas del IMSS y la Ley del Seguro Social.')
        + p(`Para comprobar que ya estás dado de alta, saca tu constancia de vigencia de derechos; en ${a(r(S.vigencia), 'esta guía')} te explicamos cómo sacarla y cómo leerla.`) },

      { h2: '¿Qué hago con mi número de seguro social cuando ya lo tengo?', html: ol([
          ['Guárdalo bien', 'Descarga el documento en PDF y mándatelo a ti por WhatsApp o guárdalo en tu nube. Consejo nuestro: anótalo también en tus contactos del celular.'],
          ['Entrégalo', 'A Recursos Humanos si vas a trabajar, o a Servicios Escolares si es para el seguro de estudiante.'],
          ['Pregunta tu fecha de alta', 'Así sabes desde cuándo revisar.'],
          ['Revisa que sí te dieron de alta', 'Después de esa fecha saca tu constancia de vigencia o tu constancia de semanas cotizadas.'],
        ])
        + caja('Mensaje para copiar', p('«Hola, soy [tu nombre], entro el [fecha] como [puesto]. Te mando mi Número de Seguridad Social: [tus 11 dígitos]. Adjunto el comprobante del IMSS. ¿Me podrías decir en qué fecha quedaría mi alta? Gracias.»'))
        + ejemplo('Valeria tiene 17 años y la contrataron en una cafetería. Empieza el lunes 11 de enero y el domingo le piden su NSS.', ul([
          'El domingo en la noche hace el trámite en línea con su CURP y su correo personal. Le llega el número al correo y guarda el PDF.',
          'El lunes le manda el mensaje a Recursos Humanos con el PDF adjunto. Le contestan que la dan de alta esa semana.',
          'El lunes 18 saca su constancia de vigencia: ya aparece la cafetería como patrón.',
          'Ese mismo día se da de alta en su clínica desde la app IMSS Digital. Listo: ya puede ir a consulta.',
        ])) },

      { h2: '¿Qué hago si la página del IMSS no me deja sacar mi NSS?', html: tabla(['Lo que pasa', 'Qué hacer'], [
          ['No sé mi CURP', 'Consúltala gratis en gob.mx/curp; el formulario del IMSS trae la liga'],
          ['Me dice que mi CURP no es válida', 'Revisa que no tenga errores en gob.mx/curp. Si tu CURP tiene un dato mal, corrígela primero con RENAPO (consejo nuestro)'],
          ['No me llega el correo', 'Revisa spam, confirma que lo escribiste bien y vuelve a intentarlo más tarde (consejo nuestro)'],
          ['El captcha no pasa', 'Respeta mayúsculas y minúsculas o pide uno nuevo'],
          ['La página no carga', 'Prueba con la app IMSS Digital o ve a la subdelegación en su horario (consejo nuestro)'],
          ['Me salieron dos números', 'Pide la corrección de datos del asegurado (IMSS-02-012); no uses los dos'],
          ['Una página me cobra', 'No pagues: el IMSS dice que todos sus trámites son gratuitos'],
        ], 'Tabla propia de Vorka Learn con lo que dicen las fichas y el formulario del IMSS; las filas con «consejo nuestro» son eso.')
        + p(`Para dudas de tu caso, el Centro de Contacto del IMSS es el <b>800 623 2323</b>. Si apenas estás juntando tus papeles para trabajar, en ${a(r(S.papeles), 'papeles para tu primer empleo')} están la CURP, el RFC y la constancia fiscal.`) },
    ],
    faq: [
      { p: '¿Cuánto cuesta sacar el número de seguro social?', r: 'Nada. El IMSS señala que es un trámite gratuito en línea, en la app IMSS Digital y en ventanilla.' },
      { p: '¿Puedo sacar mi número de seguro social siendo menor de edad?', r: 'Sí. En línea solo te piden tu CURP y un correo. En ventanilla, si tienes menos de 18, aceptan como identificación tu certificado o constancia de estudios, credencial escolar o boleta con foto y número de incorporación a la SEP.' },
      { p: '¿Se puede sacar el número de seguro social sin correo?', r: 'En línea y en la app el correo es obligatorio. En ventanilla no lo piden: lleva tu acta de nacimiento, tu identificación oficial vigente y tu CURP a la subdelegación del IMSS.' },
      { p: '¿Cuántos dígitos tiene el número de seguro social?', r: 'Once. El IMSS lo describe como un número de 11 dígitos, personal e intransferible, que te sirve durante toda tu vida laboral.' },
      { p: '¿Cuánto tardan en darme mi número de seguro social?', r: 'En línea, la respuesta llega a tu correo de inmediato, según la ficha del IMSS. En ventanilla, no más de una hora después de entregar todos tus documentos.' },
      { p: '¿Dónde viene mi número de seguro social?', r: 'En el correo o documento que te mandó el IMSS al sacarlo y en tus recibos de nómina. Si no lo encuentras, haz otra vez el trámite en línea: te localiza el que ya tienes.' },
      { p: '¿Con el número de seguro social ya tengo servicio médico?', r: 'No. El IMSS aclara que el trámite no genera derechos ni te registra en una clínica. Necesitas que tu patrón o tu escuela te den de alta y luego registrarte en tu Unidad de Medicina Familiar.' },
    ],
    fuentes: [F.imssNssTramite, F.imssNss, F.imssNssForm, F.imssNssFaq, F.imssAltaFaq, F.imssCorreccion, F.imssUmf, F.lssNss],
    relacionadas: [S.papeles, S.vigencia, S.seguro],
  },
];

const NOTA_PIE = 'Vorka Learn es la sección de guías de Vorka México. Estas guías son informativas: confirma siempre requisitos, montos y fechas en la convocatoria vigente. No estamos afiliados a la Coordinación Nacional de Becas, a la SEP, a la UNAM, a la UAM, a la UACM, a la Universidad Veracruzana, a las Universidades para el Bienestar, al IMCO, a la Secretaría del Trabajo y Previsión Social, al SAT, al IMSS, a RENAPO, a la PROFEDET, al INE, a la CONSAR, a ninguna Afore, a la ATDT, a la Secretaría de la Defensa Nacional, a la PROFECO, a la CONDUSEF, a la Guardia Nacional, a la CONASAMI, al INEGI, a la Real Academia Española, a la CONASAMA, a la Secretaría de Salud, al INSP, a UNICEF, a la OMS, a la OPS, a los Institutos Nacionales de Salud de Estados Unidos, a la Universidad de Harvard, a la Universidad de Texas en Austin, a los CDC, a la FDA, al NHS del Reino Unido, a la Academia Americana de Pediatría, a la American Federation of Teachers ni a los registros civiles de los estados.';

export const TEMA_CAMINO = crearTema({
  seccion: CAMINO, articulos: ARTICULOS_CAMINO, llamados: LLAMADO, actualizado: ACTUALIZADO_CAM, actualizadoTxt: ACTUALIZADO_TXT,
  notaFuentes: `<p class="gu-nota">Actualizado: ${ACTUALIZADO_TXT}. Revisamos cada dato en estas fuentes; las becas, las convocatorias y las leyes cambian, así que confírmalos siempre en la fuente vigente.</p>`,
  notaPie: NOTA_PIE, compartirTexto: 'Compártela con quien está decidiendo qué estudiar.', relTitulo: 'Más guías para elegir tu camino',
});
export const RUTA_CAMINO = TEMA_CAMINO.ruta;
