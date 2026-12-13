// Correos a un grupo (dic 2026). Las filas de correos_difusion se cargan a mano; el cron de cada hora manda hasta
// POR_CORRIDA pendientes. El contenido de cada campaña vive aquí. Quien se dio de baja de los correos del simulador
// (simulador_avisos.correo_baja) no lo recibe, y cada correo trae su liga para darse de baja.
import { all, run } from './util.js';
import { marco, enviar, boton, lista, P, esc } from './correo.js';
import { ligaBajaAvisos } from './simulador/avisos.js';

const POR_CORRIDA = 40, MAX_INTENTOS = 3;
const primerNombre = n => String(n || '').trim().split(/\s+/)[0] || '';

// Novedades de dic 2026 para cada simulador: campaña «sim-novedades-2026-12:<app>»
const SIMS = {
  'simulador-paa': { titulo: 'Simulador PAA', examen: 'la PAA', ruta: '/simulador-paa/', nuevas: 'Ya son más de 670 preguntas' },
  'simulador-unam': { titulo: 'Simulador UNAM', examen: 'el examen de la UNAM', ruta: '/simulador-unam/', nuevas: 'Ya son más de 520 preguntas' },
  'simulador-exani-ii': { titulo: 'Simulador EXANI-II', examen: 'el EXANI-II', ruta: '/simulador-exani-ii/' },
  'simulador-excoba': { titulo: 'Simulador EXCOBA', examen: 'el EXCOBA', ruta: '/simulador-excoba/' },
};
function novedades(sim) {
  return {
    asunto: `Tu ${sim.titulo} ya te dice qué tan listo estás`,
    correo(nombre, baja) {
      const hola = nombre ? `Hola, ${esc(nombre)}:` : 'Hola:';
      const url = `https://vorka.mx${sim.ruta}`, reto = 'https://vorka.mx/reto/';
      const h3 = t => `<p style="${P};font-size:18px;font-weight:700;color:#141114;margin-top:30px">${t}</p>`;
      const nuevas = sim.nuevas ? `Además, sumamos preguntas nuevas y retiramos las que más se repetían. ${sim.nuevas}: es muy difícil que te las acabes, así que cada práctica te sigue enseñando algo.` : '';
      const html = marco('¿Ya viste cómo vas para tu examen?', `
<p style="${P}">${hola}</p>
<p style="${P}">Tu simulador ahora te dice qué tan preparado estás para ${sim.examen}. Empiezas en 0 % y sube con lo que practicas:</p>
${lista(['Lo que contestas bien a la primera.', 'Lo que fallas.', 'El tiempo que tardas, comparado con el que tendrás el día del examen.'])}
<p style="${P}">Las preguntas difíciles cuentan más. Si dejas de practicar un tema, tu avance en ese tema baja poco a poco, igual que pasa con lo que no repasas. También te marca los 3 temas que más te suben el porcentaje, con un botón para practicarlos ahí mismo.</p>
${nuevas ? `<p style="${P}">${nuevas}</p>` : ''}
${boton(url, 'Ver cómo voy')}
${h3('Tu lobito te acompaña')}
<p style="${P}">Ponle nombre, pelaje y playera a tu lobito. Cada día que practicas crece tu racha, y si se te olvida, él te avisa. Cada semana juegas la Liga contra otros alumnos: preguntas cortas, misiones y logros.</p>
${h3('Reta a tus amigos y gánate un simulador')}
<p style="${P}">¿Tienes amigos que también van a presentar? Arma un reto en <a href="${reto}" style="color:#6B2A85">vorka.mx/reto</a>: contestan las mismas 10 preguntas que tú y ven quién sacó más en una tabla.</p>
${lista(['Tus amigos se llevan 20 % de descuento en su simulador con el código de tu reto.', 'Cuando 3 de ellos lo compren, te llega por correo un simulador completo de regalo.', 'Ese simulador es tuyo: se lo puedes regalar a quien quieras o venderlo tú.'])}
<p style="${P}">Ponte trucha: entre más amigos invites, más rápido llegas a las 3 compras.</p>
${boton(reto, 'Armar mi reto')}
<p style="${P};color:#8b8790;font-size:13px;text-align:center">Te escribimos porque tienes el ${esc(sim.titulo)}. Si no quieres correos del simulador, <a href="${esc(baja)}" style="color:#8b8790;text-decoration:underline">desactívalos aquí</a>.</p>`, { etiqueta: sim.titulo });
      const texto = `${hola}

Tu simulador ahora te dice qué tan preparado estás para ${sim.examen}. Empiezas en 0 % y sube con lo que practicas:
- Lo que contestas bien a la primera.
- Lo que fallas.
- El tiempo que tardas, comparado con el que tendrás el día del examen.

Las preguntas difíciles cuentan más. Si dejas de practicar un tema, tu avance en ese tema baja poco a poco. También te marca los 3 temas que más te suben el porcentaje, con un botón para practicarlos ahí mismo.
${nuevas ? `\n${nuevas}\n` : ''}
Ver cómo voy: ${url}

Tu lobito te acompaña
Ponle nombre, pelaje y playera a tu lobito. Cada día que practicas crece tu racha, y si se te olvida, él te avisa. Cada semana juegas la Liga contra otros alumnos.

Reta a tus amigos y gánate un simulador
Arma un reto en ${reto}: tus amigos contestan las mismas 10 preguntas que tú y ven quién sacó más.
- Tus amigos se llevan 20 % de descuento en su simulador con el código de tu reto.
- Cuando 3 de ellos lo compren, te llega por correo un simulador completo de regalo.
- Ese simulador es tuyo: se lo puedes regalar a quien quieras o venderlo tú.

Si no quieres correos del simulador: ${baja}`;
      return { html, texto };
    },
  };
}

export const CAMPANAS = {
  // La primera (ya mandada): mismo texto que novedades(SIMS['simulador-paa'])
  'paa-novedades-2026-12': novedades({ titulo: 'Simulador PAA', examen: 'la PAA', ruta: '/simulador-paa/', nuevas: 'Ya son más de 670 preguntas' }),
  ...Object.fromEntries(Object.entries(SIMS).map(([app, sim]) => [`sim-novedades-2026-12:${app}`, novedades(sim)])),
};

export async function enviarDifusion(env) {
  const filas = await all(env, `SELECT d.campana, d.email, d.nombre, d.intentos, COALESCE(a.correo_baja, 0) baja FROM correos_difusion d
    LEFT JOIN simulador_avisos a ON a.email = lower(d.email)
    WHERE d.enviado_at IS NULL AND d.omitido IS NULL AND d.intentos < ? ORDER BY d.creado LIMIT ?`, MAX_INTENTOS, POR_CORRIDA);
  const r = { enviados: 0, omitidos: 0, errores: 0 };
  for (const f of filas) {
    const c = CAMPANAS[f.campana];
    if (!c) { await run(env, 'UPDATE correos_difusion SET omitido = ? WHERE campana = ? AND email = ?', 'campaña sin contenido', f.campana, f.email); r.omitidos++; continue; }
    if (f.baja) { await run(env, 'UPDATE correos_difusion SET omitido = ? WHERE campana = ? AND email = ?', 'baja', f.campana, f.email); r.omitidos++; continue; }
    const email = String(f.email).toLowerCase();
    try {
      const { html, texto } = c.correo(primerNombre(f.nombre), await ligaBajaAvisos(env, email));
      await enviar(env, { para: email, asunto: c.asunto, html, texto, idempotencia: `difusion-${f.campana}-${email}`.slice(0, 120) });
      await run(env, 'UPDATE correos_difusion SET enviado_at = ?, error = NULL WHERE campana = ? AND email = ?', new Date().toISOString(), f.campana, f.email);
      r.enviados++;
    } catch (e) {
      await run(env, 'UPDATE correos_difusion SET intentos = intentos + 1, error = ? WHERE campana = ? AND email = ?', String(e?.message || e).slice(0, 300), f.campana, f.email);
      r.errores++;
    }
  }
  return r;
}
