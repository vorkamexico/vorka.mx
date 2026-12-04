// Vorka Learn · cálculos de fechas de tarjeta y de quincena (sin red, sin datos de la persona). Copia de la lógica de Clara
// (clara/public/shared/calculos.js y fechas.js): si cambian los días inhábiles allá, cámbialos aquí también.
// Fechas como texto 'YYYY-MM-DD'.

// Si la fecha límite de pago cae en día inhábil, se puede pagar el día hábil siguiente: Ley para la Transparencia y
// Ordenamiento de los Servicios Financieros, art. 18 Bis 4 (https://www.diputados.gob.mx/LeyesBiblio/pdf/LTOSF.pdf).
// 2026: CNBV, DOF 10-12-2025 (https://sidof.segob.gob.mx/notas/5775684). 2027: POR CONFIRMAR con el calendario de la CNBV.
export const FESTIVOS_BANCARIOS = {
  2026: ['2026-01-01', '2026-02-02', '2026-03-16', '2026-04-02', '2026-04-03', '2026-05-01', '2026-09-16', '2026-11-02', '2026-11-16', '2026-12-12', '2026-12-25'],
  2027: ['2027-01-01', '2027-02-01', '2027-03-15', '2027-03-25', '2027-03-26', '2027-05-01', '2027-09-16', '2027-11-02', '2027-11-15', '2027-12-12', '2027-12-25'],
};
export const FESTIVOS_ESTADO = { 2026: 'confirmado', 2027: 'por_confirmar' };
const FESTIVOS = new Set(Object.values(FESTIVOS_BANCARIOS).flat());

const aUTC = f => { const [a, m, d] = f.split('-').map(Number); return Date.UTC(a, m - 1, d); };
const deUTC = ms => new Date(ms).toISOString().slice(0, 10);
const dos = n => String(n).padStart(2, '0');
export const hoyMX = (ahora = new Date()) => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Mexico_City', year: 'numeric', month: '2-digit', day: '2-digit' }).format(ahora);
export const sumarDias = (f, n) => deUTC(aUTC(f) + n * 864e5);
export const diasEntre = (desde, hasta) => Math.round((aUTC(hasta) - aUTC(desde)) / 864e5);
const diasDelMes = (a, m) => new Date(Date.UTC(a, m, 0)).getUTCDate();
export const diaDelMes = (a, m, d) => `${a}-${dos(m)}-${dos(Math.min(d, diasDelMes(a, m)))}`;
export const mesSiguiente = (a, m, n = 1) => { const t = a * 12 + (m - 1) + n; return [Math.floor(t / 12), (t % 12) + 1]; };
export const diaSemana = f => new Date(aUTC(f)).getUTCDay();

export const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
export const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
// «viernes 15 de enero» (con año si no es el de hoy)
export function fechaTexto(f, hoy) {
  const [a, m, d] = f.split('-').map(Number);
  return `${DIAS[diaSemana(f)]} ${d} de ${MESES[m - 1]}${hoy && hoy.slice(0, 4) !== String(a) ? ` de ${a}` : ''}`;
}

export const esFinDeSemana = f => [0, 6].includes(diaSemana(f));
export const esFestivo = f => FESTIVOS.has(f);
export const esInhabil = f => esFinDeSemana(f) || esFestivo(f);
export function diaHabilSiguiente(f) { let d = f; while (esInhabil(d)) d = sumarDias(d, 1); return d; }
export const porqueInhabil = f => esFinDeSemana(f) ? `cae en ${DIAS[diaSemana(f)]}` : esFestivo(f) ? 'es día inhábil para los bancos' : '';
// ¿El año de esa fecha tiene calendario confirmado?
export const festivoPorConfirmar = f => FESTIVOS_ESTADO[f.slice(0, 4)] !== 'confirmado';

// ---------- corte y pago ----------
// t: { corte_dia (1–31), pago_tipo: 'dia' | 'despues', pago_valor }
export const corteDelMes = (t, a, m) => diaDelMes(a, m, t.corte_dia);
// Fecha para pagar del corte c tal como la diría el estado de cuenta (sin recorrer por día inhábil)
export function pagoDeCorte(t, c) {
  if (t.pago_tipo === 'despues') return sumarDias(c, t.pago_valor);
  const a = +c.slice(0, 4), m = +c.slice(5, 7), mismo = diaDelMes(a, m, t.pago_valor);
  if (mismo > c) return mismo;
  const [a2, m2] = mesSiguiente(a, m);
  return diaDelMes(a2, m2, t.pago_valor);
}
export function corteDesde(t, f) {
  const a = +f.slice(0, 4), m = +f.slice(5, 7), c = corteDelMes(t, a, m);
  if (c >= f) return c;
  const [a2, m2] = mesSiguiente(a, m);
  return corteDelMes(t, a2, m2);
}
export function corteAntes(t, f) {
  const a = +f.slice(0, 4), m = +f.slice(5, 7), c = corteDelMes(t, a, m);
  if (c < f) return c;
  const [a2, m2] = mesSiguiente(a, m, -1);
  return corteDelMes(t, a2, m2);
}
const ciclo = (t, corte) => { const pago = pagoDeCorte(t, corte), limite = diaHabilSiguiente(pago); return { corte, pago, limite, inhabil: limite !== pago ? porqueInhabil(pago) : '' }; };
// El pago pendiente más próximo (de un corte que ya pasó o es hoy), o null
export function pagoQueViene(t, hoy) {
  const cortes = [], c0 = corteDesde(t, hoy);
  if (c0 === hoy) cortes.push(c0);
  let c = corteAntes(t, hoy);
  for (let i = 0; i < 3; i++) { cortes.push(c); c = corteAntes(t, c); }
  const op = cortes.map(x => ciclo(t, x)).filter(x => x.limite >= hoy).sort((a, b) => a.pago < b.pago ? -1 : 1);
  return op[0] || null;
}
// Los siguientes n cortes desde hoy (incluye hoy si es día de corte), con su fecha para pagar
export function siguientesCortes(t, hoy, n = 3) {
  const l = [];
  let c = corteDesde(t, hoy);
  for (let i = 0; i < n; i++) {
    l.push(ciclo(t, c));
    const [a, m] = mesSiguiente(+c.slice(0, 4), +c.slice(5, 7));
    c = corteDelMes(t, a, m);
  }
  return l;
}

// ---------- siguiente ingreso ----------
// Siguiente quincena después de hoy (15 y último día del mes)
export function siguienteQuincena(hoy) {
  const a = +hoy.slice(0, 4), m = +hoy.slice(5, 7), q15 = diaDelMes(a, m, 15), fin = diaDelMes(a, m, 31);
  if (hoy < q15) return q15;
  if (hoy < fin) return fin;
  const [a2, m2] = mesSiguiente(a, m);
  return diaDelMes(a2, m2, 15);
}
// Siguiente día de la semana dsem (0 = domingo) después de hoy
export function siguienteDiaSemana(hoy, dsem) {
  let n = (dsem - diaSemana(hoy) + 7) % 7;
  if (n === 0) n = 7;
  return sumarDias(hoy, n);
}
// ¿Cuánto puedo gastar al día? Todo en centavos. Días = de hoy al día antes del siguiente ingreso.
export function gastoDiario({ tengo, pagos = 0, guardar = 0, hoy, cobro }) {
  const dias = Math.max(1, diasEntre(hoy, cobro));
  const libre = tengo - pagos - guardar;
  return { dias, libre, diario: libre > 0 ? Math.floor(libre / dias) : 0, semanal: libre > 0 ? Math.floor(libre / dias * 7) : 0 };
}
