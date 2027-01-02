// Simuladores de examen · lógica pura del cliente (sin DOM): gráfica de avance, práctica por temas y puntaje por universidad.
// construir.py la pega antes de app.js; las pruebas la corren en node con vm (test/simulador-avance.test.js).
var SIM_LOGICA = (function () {
  'use strict';

  // ---------- fechas y tipos ----------
  function opcionesTz(o, tz) { if (tz) o.timeZone = tz; return o; }
  // "1 nov"
  function fechaCorta(iso, tz) { try { return new Date(iso).toLocaleDateString('es-MX', opcionesTz({ day: 'numeric', month: 'short' }, tz)).replace('.', ''); } catch (e) { return ''; } }
  // "20:10"
  function hora(iso, tz) { try { return new Date(iso).toLocaleTimeString('es-MX', opcionesTz({ hour: '2-digit', minute: '2-digit', hour12: false }, tz)); } catch (e) { return ''; } }
  // "sábado, 1 de noviembre de 2026, 8:10 p.m."
  function fechaLarga(iso, tz) {
    try {
      var d = new Date(iso);
      return d.toLocaleDateString('es-MX', opcionesTz({ weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }, tz)) + ', ' +
        d.toLocaleTimeString('es-MX', opcionesTz({ hour: 'numeric', minute: '2-digit', hour12: true }, tz));
    } catch (e) { return ''; }
  }
  function tipoDe(x) {
    if (x.modo === 'examen') return 'Examen completo' + (x.tutor ? ' con tutor' : '');
    return x.modo === 'calentamiento' ? 'Calentamiento' : x.modo === 'completo' ? 'Simulacro Medio' : x.modo === 'seccion' ? 'Sección' : 'Práctica de temas';
  }
  function miles(n) { return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ','); }

  // ---------- eje de la gráfica ----------
  // Paso "redondo" (1, 2, 5 × 10^k) cercano a x
  function pasoRedondo(x) {
    if (!(x > 0)) return 1;
    var p = Math.pow(10, Math.floor(Math.log(x) / Math.LN10)), f = x / p;
    return (f < 1.5 ? 1 : f < 3.5 ? 2 : f < 7.5 ? 5 : 10) * p;
  }
  // Rango del eje que hace visibles las diferencias: no empieza en el mínimo de la escala si eso aplana las barras.
  // valores: puntajes (y meta o referencia, para que sus líneas se vean); lim: { min, max } de la escala del examen
  function rangoEje(valores, lim) {
    var v = valores.filter(function (x) { return typeof x === 'number' && isFinite(x) && x >= lim.min && x <= lim.max; });
    var paso = pasoRedondo((lim.max - lim.min) / 12);
    if (!v.length) return { min: lim.min, max: lim.max, paso: paso, ticks: ticksDe(lim.min, lim.max, paso) };
    var lo = Math.min.apply(null, v), hi = Math.max.apply(null, v), holgura = Math.max(paso, (hi - lo) * 0.15);
    var min = Math.max(lim.min, Math.floor((lo - holgura) / paso) * paso), max = Math.min(lim.max, Math.ceil((hi + holgura) / paso) * paso);
    // Al menos 4 pasos de alto, para que una diferencia pequeña no parezca enorme
    while ((max - min) / paso < 4 && (min > lim.min || max < lim.max)) { if (min > lim.min) min -= paso; if ((max - min) / paso < 4 && max < lim.max) max += paso; }
    return { min: min, max: max, paso: paso, ticks: ticksDe(min, max, paso) };
  }
  function ticksDe(min, max, paso) {
    var p = paso; while ((max - min) / p > 4) p = pasoRedondo(p * 2);
    var t = [], x = Math.ceil(min / p) * p; for (; x <= max + 1e-9; x += p) t.push(x);
    return t;
  }
  // Datos de la gráfica de avance. lista: resultados (del más viejo al más nuevo); o: { valor(x) → número|null, lim, meta?, ref?: { valor, texto }, tz?, unidad? }
  function datosGrafica(lista, o) {
    var items = [];
    lista.forEach(function (x, i) { var v = o.valor(x); if (v != null && isFinite(v)) items.push({ x: x, i: i, valor: v }); });
    var extra = [o.meta, o.ref && o.ref.valor];
    var eje = rangoEje(items.map(function (b) { return b.valor; }).concat(extra), o.lim);
    var pos = function (v) { return Math.max(0, Math.min(100, 100 * (v - eje.min) / (eje.max - eje.min))); };
    var u = o.unidad || 'puntos';
    var barras = items.map(function (b, k) {
      var tipo = tipoDe(b.x), fc = fechaCorta(b.x.fecha, o.tz), hr = hora(b.x.fecha, o.tz), fl = fechaLarga(b.x.fecha, o.tz);
      return { indice: b.i, valor: b.valor, texto: miles(b.valor), alto: Math.max(4, pos(b.valor)), tipo: tipo, fechaCorta: fc, hora: hr, fechaLarga: fl,
        etiqueta: tipo + ', ' + fl + ': ' + miles(b.valor) + ' ' + u + (k === items.length - 1 ? ' (el más reciente)' : '') };
    });
    return { eje: eje, barras: barras, meta: o.meta != null && o.meta >= eje.min && o.meta <= eje.max ? { valor: o.meta, pos: pos(o.meta) } : null,
      ref: o.ref && o.ref.valor >= eje.min && o.ref.valor <= eje.max ? { valor: o.ref.valor, texto: o.ref.texto, pos: pos(o.ref.valor) } : null,
      ticks: eje.ticks.map(function (t) { return { valor: t, texto: miles(t), pos: pos(t) }; }) };
  }

  // ---------- tabla de conversión de aciertos a la escala PAA (200 a 800) ----------
  // Tabla de referencia que usan los cursos de preparación: Lectura y Redacción va sobre 70 aciertos y Matemáticas sobre 55
  // (igual que el examen completo del simulador: 45 + 25 y 55). Índice = aciertos. No es una tabla oficial del College Board.
  var TABLA_LR = [200,208,217,225,234,242,251,259,268,276,284,293,301,310,318,326,335,343,352,360,363,377,385,394,402,411,419,428,436,445,453,462,470,479,487,495,504,512,521,529,538,546,554,563,571,580,588,596,605,613,621,630,638,647,655,663,672,681,689,698,707,715,724,733,742,752,761,771,780,790,800];
  var TABLA_M = [200,205,212,222,232,245,258,271,285,300,315,330,342,360,375,390,405,419,434,449,463,477,491,504,518,530,543,555,566,577,588,598,608,617,626,634,642,650,658,665,673,680,688,696,704,712,721,730,740,749,759,769,778,787,795,800];
  var REACTIVOS_LR = 70, REACTIVOS_M = 55;
  function tablaDe(parte) { return parte === 'mate' ? TABLA_M : TABLA_LR; }
  // Aciertos de un simulacro de cualquier tamaño, llevados al tamaño del examen real de esa parte
  function aciertosEquivalentes(ok, total, parte) {
    var n = parte === 'mate' ? REACTIVOS_M : REACTIVOS_LR;
    return total ? Math.max(0, Math.min(n, Math.round(ok / total * n))) : 0;
  }
  // Puntaje PAA (200–800) de una parte según sus aciertos: 'lr' (Lectura y Redacción) o 'mate'
  function puntajeTabla(ok, total, parte) { return tablaDe(parte)[aciertosEquivalentes(ok, total, parte)]; }
  // Sección del simulador → parte de la tabla (inglés no está en la tabla: null)
  function parteDeSeccion(id) { return id === 'matematicas' ? 'mate' : id === 'lectura' || id === 'redaccion' ? 'lr' : null; }
  // Menos aciertos de Lectura y Redacción que necesitas para llegar a «meta» (total de 1,600) con «m» aciertos de Matemáticas (null si no alcanza)
  function minimoLR(meta, m) { var falta = meta - TABLA_M[m]; for (var i = 0; i <= REACTIVOS_LR; i++) if (TABLA_LR[i] >= falta) return i; return null; }
  // Combinaciones mínimas para llegar a «meta»: [{ mate, lr, total }], de más aciertos de Matemáticas a menos
  function combinacionesMeta(meta) {
    var out = [];
    for (var m = REACTIVOS_M; m >= 0; m--) { var l = minimoLR(meta, m); if (l == null) break; out.push({ mate: m, lr: l, total: TABLA_M[m] + TABLA_LR[l] }); }
    return out;
  }
  // ¿Cuántos aciertos más te faltan para «meta»? Con tus aciertos actuales (en tamaño de examen real) prueba todas las formas de repartirlos.
  // { alcanza, faltan, lr, mate }: lr y mate = cómo quedarías con el reparto que pide menos aciertos (si empatan, más parejo)
  function faltanParaMeta(meta, lr, mate) {
    if (TABLA_LR[lr] + TABLA_M[mate] >= meta) return { alcanza: true, faltan: 0, lr: lr, mate: mate };
    var mejor = null;
    for (var i = lr; i <= REACTIVOS_LR; i++) for (var j = mate; j <= REACTIVOS_M; j++) {
      if (TABLA_LR[i] + TABLA_M[j] < meta) continue;
      var k = (i - lr) + (j - mate), dif = Math.abs((i - lr) - (j - mate));
      if (!mejor || k < mejor.faltan || (k === mejor.faltan && dif < mejor.dif)) mejor = { alcanza: false, faltan: k, lr: i, mate: j, dif: dif };
      break;
    }
    if (mejor) delete mejor.dif;
    return mejor;
  }

  // ---------- puntaje según la universidad (PAA) ----------
  // Partes de la PAA del College Board: Lectura y Redacción es UNA parte de 200 a 800 (el simulador la mide en dos secciones,
  // así que se combinan pesadas por reactivos) y Matemáticas otra. Total = las dos (400 a 1,600).
  function partesPAA(secciones) {
    var s = {}; (secciones || []).forEach(function (x) { if (x && x.total) s[x.id] = x; });
    var l = s.lectura, r = s.redaccion, m = s.matematicas;
    if (!m || (!l && !r)) return null;
    var nv = (l ? l.total : 0) + (r ? r.total : 0);
    // Sin aciertos (resultados que solo traen el puntaje): se combinan los puntajes pesados por reactivos, como antes
    if ([l, r, m].some(function (x) { return x && x.aciertos == null; })) {
      var vb = Math.round(((l ? l.puntaje * l.total : 0) + (r ? r.puntaje * r.total : 0)) / nv / 10) * 10;
      return { verbal: vb, mate: m.puntaje, total: vb + m.puntaje };
    }
    var okv = (l ? l.aciertos : 0) + (r ? r.aciertos : 0);
    // Con la tabla de conversión: Lectura y Redacción juntas sobre 70 aciertos y Matemáticas sobre 55
    var aLR = aciertosEquivalentes(okv, nv, 'lr'), aM = aciertosEquivalentes(m.aciertos || 0, m.total, 'mate');
    var verbal = TABLA_LR[aLR], mate = TABLA_M[aM];
    return { verbal: verbal, mate: mate, total: verbal + mate, aciertosLR: aLR, aciertosMate: aM };
  }
  // Puntaje de un resultado en la escala de la universidad elegida. u: config de la universidad (o null = escala estándar)
  function puntajeUni(res, u) {
    if (u && u.escala === 'total') {
      var p = partesPAA(res.secciones);
      return p ? { valor: p.total, min: 400, max: 1600, partes: p, escala: 'total' } : null;
    }
    return res.global == null ? null : { valor: res.global, min: 200, max: 800, escala: 'paa' };
  }
  // Meta (por sección, de 200 a 800) en la escala de la universidad
  function metaEnEscala(meta, u) { return u && u.escala === 'total' ? meta * 2 : meta; }
  // ¿Cumple los mínimos por parte de la universidad? (solo si los publica)
  function cumpleMinimos(p, u) {
    if (!p || !u || !u.minimos) return null;
    var m = u.minimos;
    return { total: p.total >= m.total, verbal: p.verbal >= m.verbal, mate: p.mate >= m.mate, todo: p.total >= m.total && p.verbal >= m.verbal && p.mate >= m.mate };
  }

  // ---------- práctica por temas ----------
  // Temas de cada sección que tienen reactivos en el banco, con cuántos hay y cuántos ha visto
  function temasPorSeccion(B, visto) {
    visto = visto || {};
    var cuenta = {};
    B.reactivos.forEach(function (r) { var c = cuenta[r.tema] || (cuenta[r.tema] = { total: 0, vistos: 0 }); c.total++; if (visto[r.id]) c.vistos++; });
    return B.secciones.map(function (s) {
      return { id: s.id, nombre: s.nombre, temas: Object.keys(B.temas).filter(function (k) { return B.temas[k].seccion === s.id && cuenta[k]; })
        .map(function (k) { return { id: k, nombre: B.temas[k].nombre, total: cuenta[k].total, vistos: cuenta[k].vistos }; }) };
    }).filter(function (s) { return s.temas.length; });
  }
  // Ruta por niveles (Inglés, dic 2026): si el banco trae config.niveles, la ruta va un nivel a la vez (A1 → B2) y dentro
  // de cada nivel los temas van por sección (cada sección es un tramo). Sin niveles devuelve null y la ruta va por sección.
  function temasPorNivel(B, visto) {
    var nv = B.config && B.config.niveles;
    if (!nv || !nv.length) return null;
    visto = visto || {};
    var cuenta = {}, orden = B.secciones.map(function (s) { return s.id; });
    B.reactivos.forEach(function (r) { var c = cuenta[r.tema] || (cuenta[r.tema] = { total: 0, vistos: 0 }); c.total++; if (visto[r.id]) c.vistos++; });
    return nv.map(function (n) {
      var ks = Object.keys(B.temas).filter(function (k) { return B.temas[k].nivel === n.id && cuenta[k]; });
      ks.sort(function (a, b) { return orden.indexOf(B.temas[a].seccion) - orden.indexOf(B.temas[b].seccion); });
      return { id: 'n' + n.id, nombre: n.nombre + ' · ' + n.corto, nivel: n, porSeccion: true,
        temas: ks.map(function (k) { return { id: k, nombre: B.temas[k].base || B.temas[k].nombre, sec: B.temas[k].seccion, total: cuenta[k].total, vistos: cuenta[k].vistos }; }) };
    }).filter(function (g) { return g.temas.length; });
  }
  // Temas (con preguntas) de una sección en un nivel; nivel 0 = todos. Para «Practica por sección» en los bancos por niveles
  function temasLibres(B, sec, nivel) {
    var hay = {}; B.reactivos.forEach(function (r) { hay[r.tema] = 1; });
    return Object.keys(B.temas).filter(function (k) { var t = B.temas[k]; return hay[k] && t.seccion === sec && (!nivel || t.nivel === nivel); });
  }
  // Camino por partes (estilo lecciones): los temas de una sección en partes de «tam», cada uno con su estado
  // (dominado = 70 % o más a la primera con 3+ respuestas; practicado; nuevo) y cuál sigue (el primero sin dominar).
  function caminoSeccion(grupo, agg, tam) {
    tam = tam || 4; agg = agg || {};
    var temas = grupo.temas.map(function (t) {
      var a = agg[t.id] || { ok: 0, total: 0 }, dom = a.total >= 3 && a.ok / a.total >= 0.7;
      return { id: t.id, nombre: t.nombre, sec: t.sec, total: t.total, ok: a.ok, hechas: a.total, estado: dom ? 'dominado' : a.total ? 'practicado' : 'nuevo',
        huellas: dom ? 5 : a.total ? Math.min(4, Math.max(1, Math.round(5 * a.ok / Math.max(a.total, 3)))) : 0 };
    });
    var sig = temas.filter(function (t) { return t.estado !== 'dominado'; })[0] || null, partes = [];
    if (grupo.porSeccion) {
      // Un tramo por sección (Gramática, Vocabulario…), en el orden en que vienen los temas
      temas.forEach(function (t) {
        var p = partes[partes.length - 1];
        if (!p || p.sec !== t.sec) partes.push(p = { n: partes.length + 1, sec: t.sec, temas: [], dominados: 0 });
        p.temas.push(t); if (t.estado === 'dominado') p.dominados++;
      });
    } else for (var i = 0; i < temas.length; i += tam) {
      var ts = temas.slice(i, i + tam);
      partes.push({ n: partes.length + 1, temas: ts, dominados: ts.filter(function (t) { return t.estado === 'dominado'; }).length });
    }
    return { partes: partes, siguiente: sig ? sig.id : null, dominados: temas.filter(function (t) { return t.estado === 'dominado'; }).length, total: temas.length };
  }
  // El selector solo tiene sentido si al menos una sección tiene 2 o más temas etiquetados
  function hayTemas(B) { return temasPorSeccion(B).some(function (s) { return s.temas.length >= 2; }); }
  // Aciertos a la primera por tema en todo el historial (simulacros, secciones y prácticas)
  function desempenoTemas(historial) {
    var t = {};
    (historial || []).forEach(function (x) { Object.keys(x.temas || {}).forEach(function (k) { var v = x.temas[k], a = t[k] || (t[k] = { ok: 0, total: 0 }); a.ok += v.ok || 0; a.total += v.total || 0; }); });
    return t;
  }
  // Avance por sección (como «Temas 7/25 · Avance 28 %»): de los temas que tiene la sección en el banco, cuántos ya practicó
  // y cuántos domina (70 % o más a la primera con al menos 3 respuestas). { [seccion]: { total, practicados, dominados, pct } }
  function avancePorSeccion(B, agg) {
    var out = {};
    temasPorSeccion(B, {}).forEach(function (g) {
      var total = g.temas.length, pr = 0, dom = 0;
      g.temas.forEach(function (t) { var a = (agg || {})[t.id]; if (a && a.total) { pr++; if (a.total >= 3 && a.ok / a.total >= 0.7) dom++; } });
      out[g.id] = { total: total, practicados: pr, dominados: dom, pct: total ? Math.round(100 * dom / total) : 0 };
    });
    return out;
  }
  // Temas con menos de 60 % de aciertos y al menos minTotal respuestas, del más débil al menos débil
  function temasDebiles(agg, TEMAS, n, minTotal) {
    minTotal = minTotal == null ? 2 : minTotal;
    return Object.keys(agg || {}).filter(function (k) { return TEMAS[k] && agg[k].total >= minTotal && agg[k].ok / agg[k].total < 0.6; })
      .map(function (k) { return { id: k, nombre: TEMAS[k].nombre, seccion: TEMAS[k].seccion, ok: agg[k].ok, total: agg[k].total, p: agg[k].ok / agg[k].total }; })
      .sort(function (a, b) { return a.p - b.p || b.total - a.total; }).slice(0, n);
  }
  function barajar(a, azar) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(azar() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  // Reactivos para practicar SOLO los temas elegidos: reparte entre temas y dentro de cada uno van primero los que
  // fallaste, luego los que no has visto. o: { n, fallados, vistos, azar }
  function elegirPractica(reactivos, temas, o) {
    o = o || {}; var n = o.n || 10, fal = o.fallados || {}, vis = o.vistos || {}, azar = o.azar || Math.random;
    var grupos = {};
    barajar(reactivos.filter(function (r) { return temas.indexOf(r.tema) >= 0; }), azar).forEach(function (r) { (grupos[r.tema] = grupos[r.tema] || []).push(r); });
    Object.keys(grupos).forEach(function (t) { grupos[t].sort(function (a, b) { return (fal[b.id] ? 1 : 0) - (fal[a.id] ? 1 : 0) || (vis[a.id] ? 1 : 0) - (vis[b.id] ? 1 : 0); }); });
    var orden = barajar(Object.keys(grupos), azar), out = [];
    while (out.length < n && orden.some(function (t) { return grupos[t].length; }))
      orden.forEach(function (t) { if (out.length < n && grupos[t].length) out.push(grupos[t].shift()); });
    return out.sort(function (a, b) { return a.dificultad - b.dificultad; });
  }

  // Las 3 preguntas con las que empieza alguien nuevo, antes de pedirle nada: de opción múltiple, sin lectura, de las más
  // fáciles y cortas, y de materias distintas. Con áreas (UNAM, IPN), solo de materias que llevan todas: todavía no dice la suya.
  function primeras(reactivos, secciones, areas, azar) {
    azar = azar || Math.random;
    var ids = secciones.map(function (s) { return s.id; }).filter(function (id) {
      return !areas || areas.every(function (a) { return (a.materias || []).some(function (m) { return m.id === id; }); });
    });
    var porSec = ids.map(function (id) {
      var l = reactivos.filter(function (r) { return r.seccion === id && !r.retirado && !r.texto && !r.tabla && !r.figura && r.opciones && (!r.tipo || r.tipo === 'opcion') && typeof r.correcta === 'number' && r.enunciado.length <= 220; });
      var min = Math.min.apply(null, l.map(function (r) { return r.dificultad || 1; }));
      return barajar(l.filter(function (r) { return (r.dificultad || 1) === min; }), azar);
    }).filter(function (l) { return l.length; }), out = [];
    while (out.length < 3 && porSec.some(function (l) { return l.length; })) porSec.forEach(function (l) { if (out.length < 3 && l.length) out.push(l.shift()); });
    return out.length === 3 ? out : [];
  }

  // ---------- plan de estudio (plan Completo) ----------
  // 'AAAA-MM-DD' de una fecha en la zona dada (o la del dispositivo)
  function diaDe(fecha, tz) {
    try {
      var p = {}; new Intl.DateTimeFormat('en-CA', opcionesTz({ year: 'numeric', month: '2-digit', day: '2-digit' }, tz)).formatToParts(new Date(fecha)).forEach(function (x) { p[x.type] = x.value; });
      return p.year + '-' + p.month + '-' + p.day;
    } catch (e) { return ''; }
  }
  // Suma días a 'AAAA-MM-DD' (a mediodía UTC para que no brinque de día) y el día de la semana (0 = domingo)
  function masDias(dia, n) { return new Date(Date.parse(dia + 'T12:00:00Z') + n * 864e5).toISOString().slice(0, 10); }
  function semanaDe(dia) { return new Date(dia + 'T12:00:00Z').getUTCDay(); }
  function diasEntre(a, b) { return Math.round((Date.parse(b + 'T12:00:00Z') - Date.parse(a + 'T12:00:00Z')) / 864e5); }
  // Reparte los temas en los días de estudio que quedan antes del examen, empezando por los más débiles.
  // o: { hoy, fechaExamen, dias: [0..6], temas: [{ id, nombre, seccion }], desempeno: { id: { ok, total } }, porSesion?,
  //      prioridad?: [ids que el estudiante eligió reforzar], solo?: true = estudiar únicamente esos }
  // Devuelve [{ f, k, t }]: k = 'temas' (practicar t), 'simulacro' (cada 6.ª sesión, para medir el avance) o 'repaso' (la última)
  function planEstudio(o) {
    var hoy = o.hoy, fin = o.fechaExamen, dias = o.dias || [], fechas = [];
    if (!hoy || !fin || diasEntre(hoy, fin) < 1) return [];
    for (var d = hoy; d < fin && fechas.length < 400; d = masDias(d, 1)) if (dias.indexOf(semanaDe(d)) >= 0) fechas.push(d);
    if (!fechas.length) return [];
    var des = o.desempeno || {};
    // Débiles primero (aciertos a la primera); lo que no ha practicado va en medio (0.55); lo que domina, al final
    var nota = function (t) { var a = des[t.id]; return a && a.total ? a.ok / a.total : 0.55; };
    // Los temas que eligió reforzar van primero (entre ellos, el más débil antes); con «solo», únicamente esos
    var elegidos = (o.prioridad || []).filter(function (id) { return (o.temas || []).some(function (t) { return t.id === id; }); });
    var pri = function (t) { return elegidos.indexOf(t.id) >= 0 ? 0 : 1; };
    var base = o.solo && elegidos.length ? (o.temas || []).filter(function (t) { return pri(t) === 0; }) : (o.temas || []);
    var ranking = base.map(function (t, i) { return { t: t, n: nota(t), i: i }; })
      .sort(function (a, b) { return pri(a.t) - pri(b.t) || a.n - b.n || a.i - b.i; }).map(function (x) { return x.t; });
    var foco = elegidos.length ? ranking.filter(function (t) { return pri(t) === 0; }) : ranking.slice(0, Math.max(1, Math.ceil(ranking.length / 2)));
    if (!ranking.length) return fechas.map(function (f) { return { f: f, k: 'temas', t: [] }; });
    var tipos = fechas.map(function (f, i) {
      if (fechas.length >= 3 && i === fechas.length - 1) return 'repaso';
      if (fechas.length >= 6 && i % 6 === 5) return 'simulacro';
      return 'temas';
    });
    var huecos = tipos.filter(function (k) { return k === 'temas'; }).length;
    var por = o.porSesion || Math.max(1, Math.min(3, Math.ceil(ranking.length / Math.max(1, huecos))));
    // Primera vuelta: todos los temas; después se repasan los elegidos (o, si no eligió, la mitad más débil) y luego otra vez todo
    var cola = [], vuelta = 0;
    function siguiente() {
      if (!cola.length) { cola = vuelta % 2 === 1 ? foco.slice() : ranking.slice(); vuelta++; }
      return cola.shift();
    }
    return fechas.map(function (f, i) {
      var k = tipos[i], t = [];
      if (k === 'repaso') t = (foco.length >= 3 ? foco : ranking).slice(0, 3).map(function (x) { return x.id; });
      if (k === 'temas') while (t.length < Math.min(por, ranking.length)) { var x = siguiente(); if (t.indexOf(x.id) < 0) t.push(x.id); }
      return { f: f, k: k, t: t };
    });
  }
  // Fechas de sesiones ya cumplidas: ese día terminó una práctica o sección de alguno de esos temas (temas/repaso) o un
  // simulacro (simulacro). historial: los resultados de /yo (con fecha ISO)
  function sesionesHechas(sesiones, historial, tz) {
    var porDia = {};
    (historial || []).forEach(function (x) { var d = diaDe(x.fecha, tz); (porDia[d] = porDia[d] || []).push(x); });
    var out = {};
    (sesiones || []).forEach(function (s) {
      var del = porDia[s.f] || [];
      var ok = s.k === 'simulacro'
        ? del.some(function (x) { return x.modo === 'completo' || x.modo === 'examen' || x.modo === 'calentamiento'; })
        : del.some(function (x) { return !s.t.length || s.t.some(function (t) { return x.temas && x.temas[t]; }); });
      if (ok) out[s.f] = true;
    });
    return out;
  }

  // ---------- calificación por tipo de reactivo ----------
  // Tipos: opción única (sin tipo: opciones + correcta), 'abierta' (número, PAA), y los de respuesta semiconstruida del
  // EXCOBA: 'multiple' (elegir exactamente correctas.length opciones), 'numerica' (número o expresión algebraica escrita)
  // y 'clasificar' (asignar cada elemento a una categoría). Las de varias respuestas dan crédito parcial por elemento.
  // Número escrito por el estudiante: «6,050» es separador de miles y «2,5» es decimal; acepta fracciones como 3/4
  function numero(v) {
    v = String(v == null ? '' : v).trim().replace(/\s/g, '').replace(/[−–]/g, '-').replace(/°$/, '');
    v = /^-?\d{1,3}(,\d{3})+(\.\d+)?$/.test(v) ? v.replace(/,/g, '') : v.replace(',', '.');
    var f = v.match(/^(-?\d+(?:\.\d+)?)\/(-?\d+(?:\.\d+)?)$/); if (f && Number(f[2])) return Number(f[1]) / Number(f[2]);
    return v === '' || isNaN(Number(v)) ? NaN : Number(v);
  }
  // Botón «±» de las respuestas con número: pone o quita el signo menos del principio
  function cambiarSigno(v) { v = String(v == null ? '' : v).trim(); return /^[-−–]/.test(v) ? v.replace(/^[-−–]\s*/, '') : '-' + v; }
  // Expresión algebraica → función de sus variables (una letra cada una). Acepta + − · × * / ÷ ^ ² ³, paréntesis, √,
  // multiplicación implícita (2x, 3(x+1), (x+1)(x−1)) y π. Devuelve null si no se puede leer.
  function expresion(s) {
    s = String(s == null ? '' : s).toLowerCase().replace(/\s+/g, '').replace(/[−–]/g, '-').replace(/[·×]/g, '*').replace(/÷/g, '/')
      .replace(/²/g, '^2').replace(/³/g, '^3').replace(/π/g, 'p').replace(/,/g, '.');
    if (!s || s.length > 80 || /[^0-9a-z.+\-*/^()√]/.test(s)) return null;
    var i = 0, vars = {};
    function ver() { return s.charAt(i); }
    function suma() { var a = prod(); while (ver() === '+' || ver() === '-') { var op = s.charAt(i++), b = prod(); a = op === '+' ? sumar(a, b) : restar(a, b); } return a; }
    function sumar(a, b) { return function (x) { return a(x) + b(x); }; }
    function restar(a, b) { return function (x) { return a(x) - b(x); }; }
    function prod() {
      var a = signo();
      for (;;) {
        var c = ver();
        if (c === '*' || c === '/') { i++; var b = signo(); a = c === '*' ? mult(a, b) : divi(a, b); }
        else if (c && /[0-9a-z.(√]/.test(c)) { a = mult(a, pot()); }   // implícita
        else return a;
      }
    }
    function mult(a, b) { return function (x) { return a(x) * b(x); }; }
    function divi(a, b) { return function (x) { return a(x) / b(x); }; }
    function signo() { if (ver() === '-') { i++; var a = signo(); return function (x) { return -a(x); }; } if (ver() === '+') { i++; return signo(); } return pot(); }
    function pot() { var a = base(); if (ver() === '^') { i++; var b = signo(); return function (x) { return Math.pow(a(x), b(x)); }; } return a; }
    function base() {
      var c = ver();
      if (c === '(') { i++; var a = suma(); if (ver() !== ')') throw 0; i++; return a; }
      if (c === '√') { i++; var r = pot(); return function (x) { return Math.sqrt(r(x)); }; }
      var m = s.slice(i).match(/^\d+(\.\d+)?|^\.\d+/);
      if (m) { i += m[0].length; var n = Number(m[0]); return function () { return n; }; }
      if (c === 'p') { i++; return function () { return Math.PI; }; }
      if (/[a-z]/.test(c)) { i++; vars[c] = 1; return function (x) { return x[c]; }; }
      throw 0;
    }
    try { var f = suma(); if (i !== s.length) return null; return { f: f, vars: vars }; } catch (e) { return null; }
  }
  function mismaExpresion(a, b) {
    var ea = expresion(a), eb = expresion(b); if (!ea || !eb) return false;
    var vs = Object.keys(ea.vars).concat(Object.keys(eb.vars)).filter(function (v, k, l) { return l.indexOf(v) === k; });
    var puntos = [[1.3, 2.1, -0.7], [2.7, -1.9, 0.6], [-3.1, 0.45, 1.75], [0.35, 3.3, -2.4], [4.2, 1.15, 2.95]];
    var probados = 0;
    for (var k = 0; k < puntos.length; k++) {
      var x = {}; vs.forEach(function (v, j) { x[v] = puntos[k][(j + k) % 3] + j * 0.37; });
      var u = ea.f(x), w = eb.f(x);
      if (!isFinite(u) && !isFinite(w)) continue;
      if (!isFinite(u) || !isFinite(w) || Math.abs(u - w) > 1e-6 * Math.max(1, Math.abs(u), Math.abs(w))) return false;
      probados++;
    }
    return probados >= 3;
  }
  // Respuesta escrita (palabras: true, como el inglés de «completa escribiendo»): sin importar mayúsculas, espacios de
  // más, apóstrofos curvos ni el punto final
  function textoPlano(v) { return String(v == null ? '' : v).toLowerCase().replace(/[\u2018\u2019\u00b4`]/g, "'").replace(/\s+/g, ' ').trim().replace(/[.!?]+$/, '').trim(); }
  function mismoNumero(r, v, a) {
    var n = numero(v), x = numero(a); if (isNaN(n) || isNaN(x)) return false;
    return Math.abs(n - x) <= Math.max(1e-6, Number(r.tolerancia) || 0) + 1e-9;
  }
  // Puntos (0 a 1) que vale la respuesta v. Opción única: índice · multiple: arreglo de índices · numerica/abierta: texto ·
  // clasificar: arreglo con la categoría elegida para cada elemento (en el orden del banco)
  function calificar(r, v) {
    if (!r) return 0;
    if (r.tipo === 'abierta' || r.tipo === 'numerica') {
      if (v == null || String(v).trim() === '') return 0;
      // sinParentesis: «desarrolla» o «simplifica»; copiar la expresión del enunciado no cuenta
      if (r.expresion && r.sinParentesis && /[()]/.test(String(v))) return 0;
      return (r.respuestas || []).some(function (a) { return r.palabras ? textoPlano(v) === textoPlano(a) : r.expresion ? mismaExpresion(v, a) : mismoNumero(r, v, a); }) ? 1 : 0;
    }
    if (r.tipo === 'multiple') {
      if (!Array.isArray(v)) return 0;
      var elegidas = v.filter(function (o, k) { return v.indexOf(o) === k; });
      if (elegidas.length > r.correctas.length) return 0;
      var bien = elegidas.filter(function (o) { return r.correctas.indexOf(o) >= 0; }).length;
      return Math.round(100 * bien / r.correctas.length) / 100;
    }
    if (r.tipo === 'clasificar') {
      if (!Array.isArray(v)) return 0;
      var ok = r.elementos.filter(function (e, k) { return v[k] === e.categoria; }).length;
      return Math.round(100 * ok / r.elementos.length) / 100;
    }
    return v === r.correcta ? 1 : 0;
  }
  // Aciertos con decimales (crédito parcial) para mostrar: 12.5, 7.33
  function puntos2(n) { return Math.round((Number(n) || 0) * 100) / 100; }

  // ---------- la manada: racha, semana, logros y ánimo del lobito ----------
  // dias: ['2026-12-01', …] días con práctica (pueden repetirse). Racha = días seguidos que terminan hoy o ayer.
  function setDias(dias) { var s = {}; (dias || []).forEach(function (d) { if (d) s[d] = 1; }); return s; }
  function racha(dias, hoy) {
    var s = setDias(dias), d = s[hoy] ? hoy : masDias(hoy, -1), n = 0;
    while (s[d]) { n++; d = masDias(d, -1); }
    return n;
  }
  function mejorRacha(dias) {
    var u = Object.keys(setDias(dias)).sort(), mejor = 0, n = 0;
    u.forEach(function (d, i) { n = i && diasEntre(u[i - 1], d) === 1 ? n + 1 : 1; if (n > mejor) mejor = n; });
    return mejor;
  }
  // Días con práctica en la semana de hoy (lunes a domingo)
  function diasSemana(dias, hoy) {
    var lunes = masDias(hoy, -((semanaDe(hoy) + 6) % 7));
    return Object.keys(setDias(dias)).filter(function (d) { return d >= lunes && d <= hoy; }).length;
  }
  var LOGROS = [
    { id: 'arranque', nombre: 'Primer paso', texto: 'Terminaste tu primera práctica.' },
    { id: 'simulacro', nombre: 'Primer simulacro', texto: 'Terminaste un simulacro con cronómetro.' },
    { id: 'racha3', nombre: '3 días seguidos', texto: 'Practicaste tres días sin parar.' },
    { id: 'cien', nombre: '100 preguntas', texto: 'Ya contestaste 100 preguntas.' },
    { id: 'sube', nombre: 'Vas para arriba', texto: 'Tu puntaje subió de un simulacro al siguiente.' },
    { id: 'racha7', nombre: 'Una semana seguida', texto: 'Practicaste siete días seguidos.' },
    { id: 'quinientas', nombre: '500 preguntas', texto: 'Ya contestaste 500 preguntas.' },
    { id: 'listo', nombre: 'Casi listo', texto: 'Tu medidor de preparación llegó a 70.' },
    { id: 'meta', nombre: 'Llegaste a tu meta', texto: 'Un simulacro alcanzó tu meta.' },
    { id: 'examen', nombre: 'Como el día del examen', texto: 'Presentaste un examen completo.' },
  ];
  function esSimulacro(x) { return x.modo === 'completo' || x.modo === 'examen' || x.modo === 'calentamiento'; }
  function preguntasDe(historial) { return (historial || []).reduce(function (a, x) { return a + (x.secciones || []).reduce(function (b, s) { return b + (s.total || 0); }, 0); }, 0); }
  // historial: el más reciente primero (como llega del servidor). metaV: la meta actual por si un resultado no trae la suya.
  function logros(historial, dias, metaV) {
    var h = historial || [], g = {}, n = preguntasDe(h), mr = mejorRacha(dias);
    var ints = h.filter(function (x) { return esSimulacro(x) && x.global != null; }).slice().reverse();
    if (h.length) g.arranque = 1;
    if (h.some(esSimulacro)) g.simulacro = 1;
    if (mr >= 3) g.racha3 = 1;
    if (mr >= 7) g.racha7 = 1;
    if (n >= 100) g.cien = 1;
    if (n >= 500) g.quinientas = 1;
    for (var i = 1; i < ints.length; i++) if (ints[i].global > ints[i - 1].global) g.sube = 1;
    if (ints.some(function (x) { return (x.confianza || 0) >= 70; })) g.listo = 1;
    if (ints.some(function (x) { return x.global >= (x.meta || metaV || Infinity); })) g.meta = 1;
    if (h.some(function (x) { return x.modo === 'examen'; })) g.examen = 1;
    return LOGROS.map(function (l) { return { id: l.id, nombre: l.nombre, texto: l.texto, ok: !!g[l.id] }; });
  }
  // Ánimo del lobito en el inicio: contento si ya practicó hoy, tranquilo si le toca hoy, cansado si lleva 2 días o más sin practicar
  function animoInicio(dias, hoy) {
    var s = setDias(dias), u = Object.keys(s).sort().pop();
    if (!u) return 'tranquilo';
    if (s[hoy]) return racha(dias, hoy) >= 3 ? 'festejo' : 'feliz';
    return diasEntre(u, hoy) >= 2 ? 'cansado' : 'tranquilo';
  }
  // Ánimo según el medidor de preparación (0–100)
  function animoMedidor(c) { return c >= 70 ? 'festejo' : c >= 45 ? 'feliz' : 'pensando'; }

  // ---------- Preparación para el examen (dic 2026) ----------
  // Mide qué tan listo está para SU examen con lo que ha demostrado, empezando en 0:
  //  · Por tema: aciertos a la primera ponderados por dificultad (una difícil vale más que una fácil) y por tiempo
  //    (acertar tardando más que el ritmo del examen vale menos). Lo de hace un mes pesa la mitad (se olvida).
  //  · Cada tema empieza con PRIOR respuestas «en cero»: con pocas respuestas no puede salir alto. 10 de 10 ≈ 60 %,
  //    30 de 30 ≈ 83 %. Así el número es exigente y solo sube con práctica real y sostenida.
  //  · Por sección: promedio de sus temas según cuántas preguntas de cada tema hay en el banco; tema sin practicar = 0.
  //  · Total: secciones con el peso que tienen en el examen (en la UNAM, las materias de su área).
  // historial: [{ fecha, temas: { tema: { ok, total, seg?, d?, dok? } } }]; reactivos: el banco; examen: [{ id, reactivos, minutos }]
  var PREP_PRIOR = 6, PREP_VIDA = 30;
  function factorTiempo(segPorReactivo, ritmo) {
    if (!segPorReactivo || !ritmo) return 1;
    var r = segPorReactivo / ritmo;
    return r <= 1 ? 1 : r >= 2.5 ? 0.6 : 1 - 0.4 * (r - 1) / 1.5;
  }
  function preparacion(o) {
    var ahora = o.ahora || Date.now(), examen = (o.examen || []).filter(function (x) { return x && x.reactivos; });
    var secDe = {}, enBanco = {}, ritmo = {};
    (o.reactivos || []).forEach(function (r) { secDe[r.tema] = r.seccion; var e = enBanco[r.seccion] || (enBanco[r.seccion] = {}); e[r.tema] = (e[r.tema] || 0) + 1; });
    examen.forEach(function (x) { ritmo[x.id] = x.minutos ? x.minutos * 60 / x.reactivos : 0; });
    // Evidencia por tema con olvido
    var ev = {}, segT = 0, nT = 0, ritmoT = 0;
    (o.historial || []).forEach(function (h) {
      var dias = Math.max(0, (ahora - Date.parse(h.fecha || 0)) / 864e5), w = Math.pow(0.5, dias / PREP_VIDA);
      Object.keys(h.temas || {}).forEach(function (k) {
        var t = h.temas[k]; if (!t || !t.total || !secDe[k]) return;
        var exito = t.d && t.dok != null ? Math.min(1, t.dok / t.d) : Math.min(1, (t.ok || 0) / t.total);
        var rt = ritmo[secDe[k]], spr = t.seg ? t.seg / t.total : 0;
        if (spr && rt) { segT += t.seg; nT += t.total; ritmoT += rt * t.total; }
        var e = ev[k] || (ev[k] = { n: 0, k: 0, total: 0 });
        e.n += w * t.total; e.k += w * t.total * exito * factorTiempo(spr, rt); e.total += t.total;
      });
    });
    var dominio = function (k) { var e = ev[k]; return e ? e.k / (e.n + PREP_PRIOR) : 0; };
    var secciones = examen.map(function (x) {
      var temas = enBanco[x.id] || {}, ids = Object.keys(temas), peso = ids.reduce(function (a, k) { return a + temas[k]; }, 0) || 1;
      var pct = ids.reduce(function (a, k) { return a + temas[k] * dominio(k); }, 0) / peso;
      return { id: x.id, reactivos: x.reactivos, pct: Math.round(100 * pct), valor: pct, temas: ids.length, practicados: ids.filter(function (k) { return ev[k]; }).length };
    });
    var totalR = examen.reduce(function (a, x) { return a + x.reactivos; }, 0) || 1;
    var valor = secciones.reduce(function (a, s) { return a + s.valor * s.reactivos; }, 0) / totalR;
    // Lo que más sube la preparación: peso del tema en el examen × lo que le falta
    var prioridad = [];
    secciones.forEach(function (s) { var temas = enBanco[s.id] || {}, peso = Object.keys(temas).reduce(function (a, k) { return a + temas[k]; }, 0) || 1;
      Object.keys(temas).forEach(function (k) { prioridad.push({ id: k, seccion: s.id, dominio: Math.round(100 * dominio(k)), ganancia: s.reactivos / totalR * temas[k] / peso * (1 - dominio(k)), respuestas: ev[k] ? ev[k].total : 0 }); }); });
    prioridad.sort(function (a, b) { return b.ganancia - a.ganancia; });
    var respuestas = Object.keys(ev).reduce(function (a, k) { return a + ev[k].total; }, 0);
    return { pct: Math.round(100 * valor), secciones: secciones, prioridad: prioridad.slice(0, 3), respuestas: respuestas,
      ritmo: nT >= 10 ? Math.round(100 * segT / ritmoT) / 100 : null, aciertos: Math.round(valor * totalR), totalReactivos: totalR, nivel: nivelPrep(Math.round(100 * valor)) };
  }
  function nivelPrep(p) { return p >= 85 ? 'Muy preparado' : p >= 70 ? 'Listo para competir' : p >= 50 ? 'Ya casi' : p >= 25 ? 'En camino' : p > 0 ? 'Empezando' : 'Sin empezar'; }

  return { numero: numero, cambiarSigno: cambiarSigno, expresion: expresion, mismaExpresion: mismaExpresion, calificar: calificar, puntos2: puntos2,
    diaDe: diaDe, masDias: masDias, semanaDe: semanaDe, diasEntre: diasEntre, planEstudio: planEstudio, sesionesHechas: sesionesHechas,
    fechaCorta: fechaCorta, hora: hora, fechaLarga: fechaLarga, tipoDe: tipoDe, miles: miles, pasoRedondo: pasoRedondo, rangoEje: rangoEje, datosGrafica: datosGrafica,
    partesPAA: partesPAA, puntajeUni: puntajeUni, TABLA_LR: TABLA_LR, TABLA_M: TABLA_M, puntajeTabla: puntajeTabla, parteDeSeccion: parteDeSeccion,
    aciertosEquivalentes: aciertosEquivalentes, minimoLR: minimoLR, combinacionesMeta: combinacionesMeta, faltanParaMeta: faltanParaMeta, metaEnEscala: metaEnEscala, cumpleMinimos: cumpleMinimos,
    textoPlano: textoPlano, temasPorSeccion: temasPorSeccion, temasPorNivel: temasPorNivel, temasLibres: temasLibres, caminoSeccion: caminoSeccion, hayTemas: hayTemas, desempenoTemas: desempenoTemas, avancePorSeccion: avancePorSeccion, temasDebiles: temasDebiles, elegirPractica: elegirPractica, primeras: primeras,
    racha: racha, mejorRacha: mejorRacha, diasSemana: diasSemana, logros: logros, LOGROS: LOGROS, preguntasDe: preguntasDe, animoInicio: animoInicio, animoMedidor: animoMedidor, preparacion: preparacion, factorTiempo: factorTiempo };
})();
