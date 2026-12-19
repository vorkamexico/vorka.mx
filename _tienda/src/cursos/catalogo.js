// Vorka Learn · Cursos: catálogo de cursos en video (ver _tienda/PLAN-CURSOS.md).
// Cada curso tiene niveles de compra, unidades y lecciones. El contenido de las lecciones (títulos y duraciones) es un
// borrador sacado del programa del taller presencial; se ajusta con la instructora al escribir los guiones.
//
// Reglas que viven aquí y en acceso.js:
// - La lección marcada `gratis` se ve con cuenta, sin pagar (la puerta de entrada).
// - Esencial: la unidad 1 se abre al inscribirse y cada unidad siguiente 15 días después de la anterior.
// - Profesional y Certificación: todas las unidades del curso base desde el primer día.
// - Las unidades `avanzada` (8 a 15) solo las ve Certificación.
// - Una unidad con `grabada: false` sale como «Próximamente» para todas, sin importar el nivel.
// - El precio de Certificación NO incluye lo que cobra la entidad certificadora (SDES 479); ese pago va aparte.

export const DIAS_ENTRE_UNIDADES = 15;

const L = (id, titulo, min, extra = {}) => ({ id, titulo, min, video: null, ...extra });

// Instructora de los dos cursos de imagen (solo datos publicados en /anaoleynick/: inicio y trayectoria)
const ANA_LAURA = {
  slug: 'ana-laura-hernandez',
  nombre: 'Ana Laura Hernández',
  recorte: '/anaoleynick/img/ana-laura-recorte.webp',
  aliado: { nombre: 'Oleynick Center', sitio: '/anaoleynick/' },
  cargo: 'Consultora en imagen, empresaria y capacitadora',
  foto: '/anaoleynick/img/ana-laura-retrato.webp',
  sitio: '/anaoleynick/',
  datos: [
    ['20+', 'años en la industria de la belleza, el desarrollo humano y la capacitación'],
    ['3', 'clínicas de belleza abiertas como propietaria'],
    ['2014', 'Consultora en Imagen Pública por el Colegio de Consultores en Imagen'],
    ['2015', 'Capacitadora e Instructora por Competencias'],
  ],
  bio: 'Directora de Oleynick Center en Celaya, Guanajuato. Ha capacitado en empresas e instituciones como Bosch, GKN, CFE y DIF, y fue Presidenta Estatal de AMMJE Guanajuato.',
};

// Los tres niveles son iguales en los dos cursos; cambian el diploma y a quién le hablan.
const niveles = ({ diploma }) => ({
  esencial: {
    nombre: 'Esencial', precio: 149000,
    para: 'Para cuidar y mejorar tu propia imagen.',
    incluye: ['Las 8 unidades en video, 12 meses de acceso', 'Se libera una unidad nueva cada 15 días', 'Ejercicios y examen por unidad', 'Constancia de finalización con folio'],
    goteo: true, avanzadas: false, msi: [3, 6],
  },
  profesional: {
    nombre: 'Profesional', precio: 269000, destacado: true,
    para: 'Para quien quiere cobrar asesorías.',
    incluye: ['Todo lo de Esencial, con las unidades abiertas desde el primer día', 'Revisión de tu proyecto final', `${diploma}, Oleynick Center`, '2 sesiones grupales de dudas en vivo por generación'],
    goteo: false, avanzadas: false, msi: [3, 6],
  },
  certificacion: {
    nombre: 'Certificación', precio: 389000,
    para: 'Para quien quiere ejercer y necesita un aval oficial.',
    nota: 'No incluye el costo de la certificación',
    incluye: ['Todo lo de Profesional', '16 unidades: las 8 del curso y 8 avanzadas', 'Preparación para la evaluación de SDES 479', 'Acompañamiento para armar tu carpeta de evidencias', 'El pago de la certificación a la entidad va aparte'],
    goteo: false, avanzadas: true, msi: [3, 6],
  },
});
// Unidades avanzadas: solo Certificación. Temas propuestos desde la trayectoria de la instructora; por confirmar con ella.
const avanzadas = lista => lista.map(([titulo, resumen], i) => ({ n: 8 + i, titulo, resumen, avanzada: true, grabada: false, lecciones: [] }));

export const CURSOS = {
  imagen: {
    slug: 'imagen',
    titulo: 'Imagen Personal',
    categoria: 'Imagen y estilo',
    para: 'Para mujeres',
    subtitulo: 'Descubre tu estilo, tus colores y tu silueta, y aprende a asesorar a otras mujeres con método, sensibilidad y sustento.',
    gancho: 'Tu imagen comunica antes que tú. Aprende a cuidarla y a acompañar la de otras mujeres.',
    tema: ['#6B2A85', '#C76B98'],
    diploma: 'Diploma de Asesora de Imagen Personal',
    instructora: ANA_LAURA,
    marca: 'Oleynick Center',
    acceso_meses: 12,
    niveles: niveles({ diploma: 'Diploma de Asesora de Imagen Personal' }),
    fundadoras: { lugares: 30, descuento: 30 },
    unidades: [
      { n: 0, titulo: 'Bienvenida', resumen: 'Qué es la imagen personal y cómo funciona el curso.', grabada: true, lecciones: [
        L('0-1', 'La imagen personal como herramienta de comunicación', 11, { gratis: true }),
        L('0-2', 'Cómo funciona el curso y la certificación', 5),
      ] },
      { n: 1, titulo: 'Imagen personal', resumen: 'Identidad, mensaje y propósito; la entrevista de asesoría.', grabada: true, lecciones: [
        L('1-1', 'Identidad, mensaje y propósito', 9), L('1-2', 'Qué hace una asesora de imagen', 8), L('1-3', 'La entrevista de asesoría', 10),
        L('1-4', 'Cómo leer a una clienta', 9), L('1-5', 'Confidencialidad y ética', 7),
      ] },
      { n: 2, titulo: 'Hábitos saludables', resumen: 'Los hábitos que sostienen la imagen y cómo diagnosticarlos.', grabada: false, lecciones: [
        L('2-1', 'Por qué los hábitos son parte de la imagen', 8), L('2-2', 'Sueño, alimentación y cuidado personal', 10),
        L('2-3', 'Diagnóstico de hábitos', 9), L('2-4', 'Plan de hábitos para la clienta', 8),
      ] },
      { n: 3, titulo: 'Siluetas y antropometría', resumen: 'Siluetas femeninas, estudio antropométrico y vestuario.', grabada: false, lecciones: [
        L('3-1', 'Siluetas femeninas', 10), L('3-2', 'Proporciones y líneas del cuerpo', 9), L('3-3', 'Cómo tomar medidas', 9),
        L('3-4', 'El estudio antropométrico', 12), L('3-5', 'Propuesta de vestuario', 10), L('3-6', 'Ocho outfits para una silueta', 8),
      ] },
      { n: 4, titulo: 'Estilos y tendencias', resumen: 'Estilos de moda y cómo adaptar las tendencias a cada mujer.', grabada: false, lecciones: [
        L('4-1', 'Los estilos de moda', 10), L('4-2', 'Cómo investigar tendencias', 9), L('4-3', 'Tendencia contra estilo propio', 8),
        L('4-4', 'Adaptar una tendencia a la clienta', 9), L('4-5', 'Tres outfits de estilo y tendencia', 8),
      ] },
      { n: 5, titulo: 'Colorimetría', resumen: 'Círculo cromático y análisis de color aplicado.', grabada: false, lecciones: [
        L('5-1', 'El círculo cromático', 9), L('5-2', 'Temperatura, valor e intensidad', 10), L('5-3', 'Análisis de color de la clienta', 11),
        L('5-4', 'Paletas personales', 8), L('5-5', 'Color en el vestuario y el maquillaje', 8),
      ] },
      { n: 6, titulo: 'Comunicación y protocolo', resumen: 'Comunicación verbal y no verbal; protocolo profesional, social y digital.', grabada: false, lecciones: [
        L('6-1', 'Comunicación verbal', 9), L('6-2', 'Comunicación no verbal', 10), L('6-3', 'Protocolo profesional', 9),
        L('6-4', 'Protocolo social y personal', 8), L('6-5', 'Protocolo digital', 8),
      ] },
      { n: 7, titulo: 'Proyecto final', resumen: 'Asesorar a una persona real y armar tu carpeta de evidencias.', grabada: false, lecciones: [
        L('7-1', 'Cómo elegir a tu persona asesorada', 8), L('7-2', 'La carpeta de evidencias paso a paso', 12), L('7-3', 'Antes y después: fotos y testimonio', 9),
      ] },
      ...avanzadas([
        ['Imagen ejecutiva', 'Códigos de vestimenta y presencia profesional para líderes.'],
        ['Imagen pública', 'Imagen para figuras públicas y personas con exposición.'],
        ['Imagen digital', 'Fotografía, videollamadas y redes sociales.'],
        ['Maquillaje para la asesoría', 'Maquillaje de día, profesional y para cámara.'],
        ['Guardarropa y compras', 'Clóset cápsula, presupuesto y acompañamiento de compras.'],
        ['Protocolo y etiqueta avanzados', 'Eventos, mesa, negocios y protocolo digital a profundidad.'],
        ['Imagen en etapas de vida', 'Embarazo, maternidad, madurez y cambios de talla.'],
        ['Emprender como asesora', 'Cuánto cobrar, contratos y cómo conseguir clientas.'],
      ]),
    ],
  },

  // Borrador del temario masculino: sale del programa del taller (incluye siluetas masculinas) y de la asesoría de imagen
  // masculina que Ana Laura da en barberías (p/poltrone). Por confirmar con ella antes de grabar.
  'imagen-masculina': {
    slug: 'imagen-masculina',
    titulo: 'Imagen Masculina',
    categoria: 'Imagen y estilo',
    portada: 'oscura',
    para: 'Para hombres',
    subtitulo: 'Vestuario, colores, cuidado personal y presencia para el hombre de hoy, y el método para asesorar a otros hombres.',
    gancho: 'Verte bien no es vanidad: es cómo te leen en una entrevista, una junta o una primera cita.',
    tema: ['#16233F', '#3D6E8F'],
    diploma: 'Diploma de Asesor de Imagen Masculina',
    instructora: ANA_LAURA,
    marca: 'Oleynick Center',
    acceso_meses: 12,
    niveles: niveles({ diploma: 'Diploma de Asesor de Imagen Masculina' }),
    fundadoras: { lugares: 30, descuento: 30 },
    unidades: [
      { n: 0, titulo: 'Bienvenida', resumen: 'Qué es la imagen masculina y cómo funciona el curso.', grabada: true, lecciones: [
        L('0-1', 'La imagen masculina como herramienta de comunicación', 10, { gratis: true }),
        L('0-2', 'Cómo funciona el curso y la certificación', 5),
      ] },
      { n: 1, titulo: 'Imagen personal masculina', resumen: 'Identidad, mensaje y propósito; la entrevista de asesoría.', grabada: false, lecciones: [
        L('1-1', 'Identidad, mensaje y propósito', 9), L('1-2', 'Qué hace un asesor de imagen masculina', 8), L('1-3', 'La entrevista de asesoría', 10),
        L('1-4', 'Cómo leer a un cliente', 9), L('1-5', 'Confidencialidad y ética', 7),
      ] },
      { n: 2, titulo: 'Hábitos y cuidado personal', resumen: 'Hábitos, piel, corte y barba: lo que se nota antes que la ropa.', grabada: false, lecciones: [
        L('2-1', 'Por qué los hábitos son parte de la imagen', 8), L('2-2', 'Sueño, alimentación y ejercicio', 9),
        L('2-3', 'Cuidado de la piel para hombres', 9), L('2-4', 'Corte y barba según tu rostro', 10), L('2-5', 'Diagnóstico de hábitos', 8),
      ] },
      { n: 3, titulo: 'Siluetas masculinas y antropometría', resumen: 'Tipos de cuerpo, medidas y cómo debe quedar cada prenda.', grabada: false, lecciones: [
        L('3-1', 'Siluetas masculinas', 10), L('3-2', 'Cómo tomar medidas', 9), L('3-3', 'El estudio antropométrico', 11),
        L('3-4', 'El ajuste correcto: saco, camisa y pantalón', 10), L('3-5', 'Ocho outfits para una silueta', 8),
      ] },
      { n: 4, titulo: 'Estilos y códigos de vestimenta', resumen: 'Estilos masculinos y qué ponerte en cada ocasión.', grabada: false, lecciones: [
        L('4-1', 'Los estilos masculinos', 9), L('4-2', 'Formal, de negocios, casual de negocios y casual', 10), L('4-3', 'El traje: cómo elegirlo y llevarlo', 10),
        L('4-4', 'Calzado, cinturón, reloj y accesorios', 9), L('4-5', 'Tres outfits de estilo y tendencia', 8),
      ] },
      { n: 5, titulo: 'Colorimetría masculina', resumen: 'Tu paleta y cómo combinar camisa, corbata y traje.', grabada: false, lecciones: [
        L('5-1', 'El círculo cromático', 9), L('5-2', 'Temperatura, valor e intensidad', 9), L('5-3', 'Análisis de color del cliente', 10),
        L('5-4', 'Tu paleta personal', 8), L('5-5', 'Camisa, corbata y traje: combinaciones', 9),
      ] },
      { n: 6, titulo: 'Comunicación y protocolo', resumen: 'Comunicación verbal y no verbal; protocolo profesional, social y digital.', grabada: false, lecciones: [
        L('6-1', 'Comunicación verbal', 9), L('6-2', 'Comunicación no verbal y postura', 10), L('6-3', 'Protocolo profesional', 9),
        L('6-4', 'Protocolo social y personal', 8), L('6-5', 'Protocolo digital', 8),
      ] },
      { n: 7, titulo: 'Proyecto final', resumen: 'Asesorar a un hombre real y armar tu carpeta de evidencias.', grabada: false, lecciones: [
        L('7-1', 'Cómo elegir a tu persona asesorada', 8), L('7-2', 'La carpeta de evidencias paso a paso', 12), L('7-3', 'Antes y después: fotos y testimonio', 9),
      ] },
      ...avanzadas([
        ['Imagen ejecutiva', 'Presencia y vestimenta para directivos y líderes.'],
        ['Imagen pública', 'Imagen para figuras públicas y personas con exposición.'],
        ['Imagen digital', 'Fotografía, videollamadas y redes sociales.'],
        ['Barbería y cuidado avanzado', 'Tendencias de corte, barba y productos.'],
        ['Guardarropa y compras', 'Clóset cápsula, presupuesto y acompañamiento de compras.'],
        ['Sastrería y prendas a la medida', 'Telas, cortes y cómo trabajar con un sastre.'],
        ['Protocolo y etiqueta avanzados', 'Eventos, mesa, negocios y protocolo digital a profundidad.'],
        ['Emprender como asesor', 'Cuánto cobrar, contratos y cómo conseguir clientes.'],
      ]),
    ],
  },
};

// Un solo video por unidad (decisión dic-2026): Ana Laura graba un video por unidad y Vorka arma lo demás (lectura de apoyo,
// ejercicio práctico, examen y, en el proyecto final, los formatos de la carpeta). Los títulos de arriba quedan como los temas
// que cubre la unidad; la duración del video no se publica hasta que esté grabado.
export const materialesDe = u => [
  'Video con Ana Laura',
  'Lectura de apoyo',
  'Ejercicio práctico',
  ...(u.n === 0 ? [] : ['Examen de la unidad']),
  ...(/proyecto/i.test(u.titulo) ? ['Formatos de la carpeta de evidencias'] : []),
];
for (const c of Object.values(CURSOS)) {
  c.unidades = c.unidades.map(u => {
    if (!u.lecciones.length) return { ...u, temas: [] };
    const primera = u.lecciones[0];
    return { ...u, temas: u.lecciones.map(l => l.titulo), lecciones: [L(`${u.n}-1`, u.n === 0 ? primera.titulo : u.titulo, null, u.n === 0 ? { gratis: true } : {})] };
  });
}

// ---------- pagar a meses ----------
// Stripe México (stripe.com/en-mx/pricing/local-payment-methods, dic-2026): tarjeta nacional 3.6 % + $3 por cobro, y a meses
// un cargo extra de 5 % (3 meses) o 7.5 % (6 meses) sobre el total. Todo más IVA. Decisión: lo paga quien elige meses.
// Un solo «precio a meses» calculado con el cargo de 6 meses, redondeado hacia arriba a múltiplo de $6 (se divide exacto en 3
// y en 6 pagos). Con él Vorka recibe lo mismo que de contado; si la persona elige 3 meses, el cargo es menor y la diferencia
// (≈2.5 %) se queda en Vorka. En el Dashboard de Stripe solo deben estar activos los planes de 3 y 6 meses.
export const MESES = [3, 6];
const IVA = 1.16, TARJETA = 0.036, EXTRA_6 = 0.075;
export const precioMeses = centavos => Math.ceil(centavos * (1 - TARJETA * IVA) / (1 - TARJETA * IVA - EXTRA_6 * IVA) / 600) * 600;

// Producto de la tienda para cada nivel: el cobro, los reembolsos y los reportes usan las órdenes de siempre
// (migración 0133). contado: tarjeta u OXXO, sin meses · meses: solo tarjeta de crédito, a 3 o 6 meses.
export const productoId = (curso, nivel, aMeses = false) => `prod_curso_${curso.slug}_${nivel}${aMeses ? '_meses' : ''}`;
export const productoSlug = (curso, nivel, aMeses = false) => `curso-${curso.slug}-${nivel}${aMeses ? '-meses' : ''}`;
export const ORDEN_NIVELES = ['esencial', 'profesional', 'certificacion'];

export const cursoPorSlug = slug => Object.prototype.hasOwnProperty.call(CURSOS, slug) ? CURSOS[slug] : null;
export const listaCursos = () => Object.values(CURSOS);

// Lección por id ('0-1') dentro de un curso, con su unidad
export function leccionPorId(curso, id) {
  for (const u of curso.unidades) for (const l of u.lecciones) if (l.id === id) return { unidad: u, leccion: l };
  return null;
}
export const leccionGratis = curso => {
  for (const u of curso.unidades) for (const l of u.lecciones) if (l.gratis) return { unidad: u, leccion: l };
  return null;
};
export const minutosDe = u => u.lecciones.reduce((s, l) => s + (l.min || 0), 0);   // 0 mientras no haya videos grabados
export const videosDe = c => c.unidades.reduce((s, u) => s + u.lecciones.length, 0);

// Quienes enseñan en Vorka Learn (una entrada por persona, con sus cursos)
export const listaInstructores = () => {
  const m = new Map();
  for (const c of listaCursos()) { const i = c.instructora; if (!m.has(i.slug)) m.set(i.slug, { ...i, cursos: [] }); m.get(i.slug).cursos.push(c); }
  return [...m.values()];
};
export const instructorPorSlug = slug => listaInstructores().find(i => i.slug === slug) || null;
export const slugCategoria = t => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
