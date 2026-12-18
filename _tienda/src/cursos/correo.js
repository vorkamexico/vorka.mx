// Vorka Learn · Cursos: correo de compra de un nivel. No lleva enlace de un solo uso: se entra a la app con el mismo correo
// (código de 6 dígitos) y el nivel se liga solo, porque sale de la orden pagada (inscripciones.js).
import { marco, boton, lista, esc, P } from '../correo.js';
import { cursoPorSlug } from './catalogo.js';

export function correoCursos(env, orden, acceso) {
  const c = cursoPorSlug(acceso.curso);
  const n = c?.niveles[acceso.nivel];
  const nombre = String(orden.nombre || '').split(' ')[0];
  const titulo = c ? c.titulo : 'tu curso';
  const url = `${env.SITE_URL}/learn/cursos/app/${c ? `${c.slug}/` : ''}`;   // directo a la app (acceso.ruta es la landing)
  const asunto = `Tu inscripción está lista: ${titulo}${n ? ` · ${n.nombre}` : ''}`;
  const pasos = [
    'Abre Vorka Learn con el botón de abajo.',
    'Entra con este mismo correo: te mandamos un código de 6 dígitos, sin contraseña.',
    n?.goteo ? 'Empieza por la unidad 1. Cada 15 días se abre una unidad nueva.' : 'Todas las unidades grabadas ya están abiertas para ti.',
  ];
  const html = marco(asunto, `
<p style="${P}">Hola${nombre ? `, ${esc(nombre)}` : ''}:</p>
<p style="${P}">Ya quedó tu inscripción al curso <b>${esc(titulo)}</b>${n ? `, nivel <b>${esc(n.nombre)}</b>` : ''}. Tienes ${c?.acceso_meses || 12} meses de acceso.</p>
${lista(pasos.map(esc))}
${boton(url, 'Entrar a mi curso')}
${n?.nota ? `<p style="${P}">${esc(n.nota)}.</p>` : ''}
<p style="${P};color:#8b8790;font-size:13px">Orden ${esc(orden.id)}</p>`, { etiqueta: 'Vorka Learn' });
  const texto = `Hola${nombre ? `, ${nombre}` : ''}:\n\nYa quedó tu inscripción al curso ${titulo}${n ? `, nivel ${n.nombre}` : ''}.\n\n${pasos.map((x, i) => `${i + 1}. ${x}`).join('\n')}\n\nEntra aquí: ${url}\n\nOrden ${orden.id}\nVorka México`;
  return { asunto, html, texto };
}
