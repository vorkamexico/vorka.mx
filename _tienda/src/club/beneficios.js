// Club Negocio Lleno › descuentos de miembro (decididos por el dueño: CLUB50 el 17-dic-2026; los otros tres el 20-dic-2026).
// Una sola lista para la landing (/learn/club/), la pestaña Perfil de la app y las pruebas: lo que aquí se promete funciona.
// - CLUB50, CLUB20 y CLUBVUELVE son códigos de la tienda (codigos_descuento.solo_club, migraciones 0130–0131 y 0135): solo
//   valen al pagar con el correo de un miembro vigente (src/descuentos.js › evaluarCodigo). La liga ya trae el código.
// - Página web, Diseño para PyMEs y App a la medida se piden por WhatsApp (servicios-wa.js): el mensaje dice que es miembro
//   y el equipo pone 15 % de descuento en la cotización de Vorka OS (campo descuento_pct), después de revisar en Vorka OS ›
//   Tienda que su club siga vigente con ese correo.
import { WA_VORKA } from '../servicios-wa.js';

export const PCT_SERVICIOS = 15;
export const waClub = (correo = '') => `${WA_VORKA}?text=${encodeURIComponent(`Hola Vorka, soy miembro del Club Negocio Lleno y quiero mi ${PCT_SERVICIOS} % en (página web, Diseño para PyMEs o App a la medida).\n\n${correo ? `Mi correo del club: ${correo}\n` : 'Mi correo del club:\n'}• Nombre del negocio:\n• A qué se dedica:\n• Ciudad:\n• Lo que necesito:`)}`;

// pct: lo que se ve grande · codigo: null si no es un código de la tienda · href(correo): a dónde lleva el botón
export const DESCUENTOS_CLUB = [
  { id: 'vende', pct: '50 %', codigo: 'CLUB50', titulo: 'Vende Pro', corto: '50 % en Vende Pro',
    texto: 'Tu catálogo con foto y precio en una liga para WhatsApp. Plan mensual, a mitad de precio mientras sigas en el club.',
    href: () => '/tienda/vende/?plan=vende-mensual&cupon=CLUB50#comprar', boton: 'Ver Vende con 50 %' },
  { id: 'simuladores', pct: '20 %', codigo: 'CLUB20', titulo: 'Simuladores de examen', corto: '20 % en simuladores de examen',
    texto: 'Todos los simuladores de admisión de Vorka (PAA, UNAM, IPN, EXANI-II, EXCOBA, ECOEMS y más), para tus hijos, tu equipo o para ti.',
    href: () => '/tienda/simuladores/?cupon=CLUB20', boton: 'Ver simuladores' },
  { id: 'vuelve', pct: '50 %', codigo: 'CLUBVUELVE', titulo: 'Tu primer mes de Vuelve', corto: 'tu primer mes de Vuelve a mitad de precio',
    texto: 'La tarjeta de lealtad digital para que tus clientes regresen. Plan mensual: el primer mes a mitad de precio y después el precio normal.',
    href: () => '/tienda/vuelve/?plan=vuelve-mensual&cupon=CLUBVUELVE#comprar', boton: 'Ver Vuelve' },
  { id: 'servicios', pct: `${PCT_SERVICIOS} %`, codigo: null, titulo: 'Página web, diseño o app', corto: `${PCT_SERVICIOS} % en tu página web, Diseño para PyMEs o App a la medida`,
    texto: `Pide tu página web, Diseño para PyMEs o App a la medida por WhatsApp y tu cotización lleva ${PCT_SERVICIOS} % menos.`,
    href: correo => waClub(correo), boton: 'Pedir por WhatsApp', wa: true },
];
// «50 % en Vende Pro, 20 % en simuladores de examen, … y 15 % en …» (FAQ y textos cortos)
export const resumenDescuentos = () => { const c = DESCUENTOS_CLUB.map(d => d.corto); return `${c.slice(0, -1).join(', ')} y ${c.at(-1)}`; };
