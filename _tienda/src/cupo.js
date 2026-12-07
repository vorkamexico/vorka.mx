// Brindi eventos (eventos con registro, cover y QR; motor «Cupo» en os.vorka.mx/cupo/). Ya no tiene página de venta propia:
// se vende en /tienda/brindi/ junto con las invitaciones (una sola marca, una sola página). /tienda/cupo/ redirige ahí.
// Aquí viven sus niveles, paquetes y lo que incluye cada plan, para la sección «Eventos con registro» de brindi.js.
import { productoPorSlug } from './modelo.js';

export const NIVELES = [
  { slug: 'cupo-pro-100', personas: '100', para: 'Fiestas, reuniones y talleres' },
  { slug: 'cupo-pro', personas: '300', para: 'Fiestas grandes y eventos de negocio', recomendado: true },
  { slug: 'cupo-pro-1000', personas: '1,000', para: 'Antros, conciertos y festivales' },
  { slug: 'cupo-pro-3000', personas: '3,000', para: 'Eventos masivos' },
];
export const PAQUETES = [
  { slug: 'cupo-paquete-5-100', nombre: '5 eventos de hasta 100', texto: 'Para cafés, talleres, comunidades y reuniones mensuales.' },
  { slug: 'cupo-paquete-5', nombre: '5 eventos de hasta 300', texto: 'Para organizadores que hacen un evento al mes.' },
  { slug: 'cupo-paquete-5-1000', nombre: '5 eventos de hasta 1,000', texto: 'Para antros, bares y fiestas de temporada.' },
];
export const PRO = ['Entrada por correo y recordatorios un día y dos horas antes', '10 avisos por correo a tus asistentes', 'Cobro de cover sin comisión por transferencia o con tu liga de pago, y confirmas cada pago con un toque',
  'Ligas para tus RPs con ranking y panel', 'Aprobar registros y hasta 6 preguntas propias (matrícula, grupo, empresa…)', 'Check-in con tu equipo y lista en Excel'];
export const GRATIS = ['Hasta 30 personas', 'Página del evento con tu foto o tema', 'Registro sin cuentas y entrada con QR, también para sus acompañantes', 'Cada quien se manda su entrada por WhatsApp', 'Cover en la puerta, si quieres cobrarlo', 'Check-in desde tu celular (también sin señal) y lista de espera', 'Sin correos ni RPs'];

// Productos de eventos que están a la venta: niveles Pro, paquetes y el álbum (complemento por evento)
export async function productosEventos(env) {
  const [niveles, paquetes, album] = await Promise.all([
    Promise.all(NIVELES.map(async n => ({ ...n, prod: await productoPorSlug(env, n.slug) }))),
    Promise.all(PAQUETES.map(async x => ({ ...x, prod: await productoPorSlug(env, x.slug) }))),
    productoPorSlug(env, 'cupo-album').then(prod => prod ? { slug: 'cupo-album', prod } : null)]);
  return { niveles: niveles.filter(n => n.prod), paquetes: paquetes.filter(x => x.prod), album };
}
