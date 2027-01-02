// Simuladores de examen (PAA, UNAM, ECOEMS) · cliente. Sin dependencias. La configuración del examen llega en api/banco.
// Se empaqueta dentro del Worker con: python3 _tienda/simulador/construir.py
(function () {
  'use strict';
  var SIM = window.SIM || {};
  var app = document.getElementById('app');
  var barra = document.getElementById('barra-der');
  var B = null;            // banco: { config, secciones, examen, calentamiento, areas, temas, textos, reactivos }
  var CFG = { examen: 'PAA', escala: 'paa', examenReactivos: 175, examenHoras: 3, globalSecciones: ['lectura', 'redaccion', 'matematicas'], oficial: 'College Board' };
  var APP = SIM.app || 'simulador-paa', RUTA = SIM.ruta || '/simulador-paa';
  var R = {};              // reactivos por id
  var YO = { historial: [] };
  var run = null;          // simulacro en curso (se guarda en localStorage para retomarlo)
  var reloj = null;
  var PESO = { 1: 1, 2: 1.25, 3: 1.5 };
  var LETRAS = ['A', 'B', 'C', 'D', 'E', 'F'];
  var HUELLA = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><ellipse cx="12" cy="16.2" rx="5.2" ry="4.3"/><circle cx="5.6" cy="10.4" r="2.3"/><circle cx="9.6" cy="6.4" r="2.3"/><circle cx="14.4" cy="6.4" r="2.3"/><circle cx="18.4" cy="10.4" r="2.3"/></svg>';
  // Avance de una lección corta: una huella por pregunta (morado = a la primera, ámbar = al segundo intento, coral = no salió)
  function huellasAvance(s, actual) {
    return '<div class="sim-huellas" role="progressbar" aria-valuemin="0" aria-valuemax="' + s.items.length + '" aria-valuenow="' + actual + '" aria-label="Pregunta ' + Math.min(actual + 1, s.items.length) + ' de ' + s.items.length + '">' + s.items.map(function (id, k) {
      var st = run.resp[id], e = st && st.fase === 'fin' ? (st.ok1 ? 'a' : st.ok2 ? 'b' : 'c') : k === actual ? 'ahora' : '';
      return '<span class="sim-hp' + (e ? ' e-' + e : '') + '">' + HUELLA + '</span>';
    }).join('') + '</div>';
  }
  // Llaves de localStorage por cuenta (se completan al saber quién entró): dos personas en el mismo dispositivo no se mezclan
  var K_LOBO, K_DIAS, K_LOGROS, K_RUN, K_META, K_PEND, K_VISTOS, K_SPARKS, K_AREA, K_UNI, K_INST, K_VISTOS_V, K_GUIA, K_TOUR, K_APARTE, K_PRIMERAS;
  var L = window.SIM_LOGICA;   // funciones puras (simulador/logica.js): gráfica, temas y puntaje por universidad
  function llaves(email) {
    var h = 0; String(email || '').split('').forEach(function (c) { h = (h * 31 + c.charCodeAt(0)) >>> 0; });
    var x = ':' + h.toString(36);
    var p = APP === 'simulador-paa' ? 'vk_paa' : 'vk_' + APP.replace('simulador-', '');
    K_RUN = p + '_run' + x; K_META = p + '_meta' + x; K_PEND = p + '_pendiente' + x; K_VISTOS = p + '_vistos' + x; K_SPARKS = p + '_sparks' + x; K_AREA = p + '_area' + x; K_UNI = p + '_universidad' + x; K_INST = p + '_instalar_no' + x; K_VISTOS_V = p + '_videos_vistos' + x; K_GUIA = p + '_guia_vista' + x; K_TOUR = p + '_recorrido' + x; K_APARTE = p + '_aparte' + x; K_PRIMERAS = p + '_primeras' + x;
    // La manada: el lobito es uno por cuenta en todos los simuladores; los días y logros vistos, por simulador
    K_LOBO = 'vk_lobo' + x; K_DIAS = p + '_dias' + x; K_LOGROS = p + '_logros' + x;
  }

  // ---------- utilidades ----------
  function guardar(k, v) { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } }
  function leer(k) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : null; } catch (e) { return null; } }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  // Texto del banco: escapado, **negritas** y saltos de línea
  function rico(s) { return esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\n/g, '<br>'); }
  // Índices de las opciones de un reactivo: 4 en PAA, UNAM y ECOEMS; 3 en el EXANI-I (prepa UG)
  function indices(r) { return (r && r.elementos ? r.elementos : r && r.opciones ? r.opciones : [0, 1, 2, 3]).map(function (_, i) { return i; }); }
  // Aciertos con crédito parcial (EXCOBA): 12.5 en vez de 12.499999
  function n2(x) { return L.puntos2(x); }
  function barajar(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function mmss(s) { s = Math.max(0, Math.round(s)); return Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2); }
  function minutos(s) { var m = Math.round(s / 60); return m < 1 ? 'menos de 1 min' : m + ' min'; }
  function pct(a, b) { return b ? Math.round(100 * a / b) : 0; }
  function clamp(x, a, b) { return Math.max(a, Math.min(b, x)); }
  function esPAA() { return CFG.escala === 'paa'; }
  // Rango del puntaje global y de la meta: PAA 200–800; por aciertos, 0 al total del examen
  function rango() { return esPAA() ? { min: 200, max: 800 } : { min: 0, max: CFG.examenReactivos }; }
  function meta() { var m = leer(K_META); return m && m >= rango().min && m <= rango().max ? m : (CFG.meta && CFG.meta.inicial) || 600; }
  function unidad(n) { return esPAA() ? n + ' pts' : n + '/' + CFG.examenReactivos; }
  // Meta expresada en la escala de cada sección (PAA: 200–800; aciertos: porcentaje)
  function metaSec() { return esPAA() ? meta() : Math.round(100 * meta() / CFG.examenReactivos); }
  // Área (UNAM): la elige el estudiante; el examen se arma con su distribución
  function areas() { return B.areas || null; }
  function areaActual() { var a = areas(); if (!a) return null; var x = leer(K_AREA); return a.some(function (y) { return y.id === x; }) ? x : a[0].id; }
  function infoArea() { var a = areas(), id = areaActual(); if (!a) return null; for (var i = 0; i < a.length; i++) if (a[i].id === id) return a[i]; return a[0]; }
  // Universidad a la que quiere entrar (PAA): cambia la escala en la que ve su puntaje. Se guarda junto a la meta.
  function unis() { return esPAA() ? CFG.universidades || [] : []; }
  function uniId() { var x = leer(K_UNI); return x === 'otra' || unis().some(function (u) { return u.id === x; }) ? x : null; }
  function uniInfo() { var id = uniId(); for (var i = 0; i < unis().length; i++) if (unis()[i].id === id) return unis()[i]; return null; }
  function seccion(id) { for (var i = 0; i < B.secciones.length; i++) if (B.secciones[i].id === id) return B.secciones[i]; return { id: id, nombre: 'Práctica', minutos: 0, reactivos: 0 }; }
  // MANTENER: al contestar se vuelve a pintar la misma pregunta; no se brinca hasta arriba
  var MANTENER = false, PARCIAL = false;
  function h(html) { var y = window.scrollY; if (app.classList.contains('sim-previa')) { app.inert = false; app.classList.remove('sim-previa'); } app.innerHTML = html; ponerInicio(); app.focus({ preventScroll: true }); window.scrollTo(0, MANTENER ? y : 0); }
  // «Inicio» siempre a la vista (29-dic: «es difícil regresarte a la pantalla de inicio porque no hay botón»). Lo pone h() arriba
  // de cada pantalla interior; las preguntas y la lección lo traen en su propia barra. Si la pantalla ya tiene su botón
  // #b-inicio (p. ej. «Pausar y volver»), hace exactamente lo mismo. Sin él: bienvenida (fecha y lobito) y lo que se abre desde el perfil.
  var CASA_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 11l8-7 8 7v8.5a1.5 1.5 0 0 1-1.5 1.5H15v-6H9v6H5.5A1.5 1.5 0 0 1 4 19.5z"/></svg>';
  function ponerInicio() {
    var s = app.firstElementChild;
    if (!s || location.hash === '#perfil' || !s.matches('.sim-intro, .sim-cam, .sim-rep') || s.matches('.sim-conf, .sim-lobo')) return;
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'sim-ini'; b.innerHTML = CASA_SVG + '<span>Inicio</span>';
    b.onclick = function () { var x = document.getElementById('b-inicio'); if (x) x.click(); else inicio(); };
    s.insertBefore(b, s.firstChild);
  }
  // Recarga que siempre va al servidor (el service worker abre Estudiar/Jugar/Comunidad desde su copia; ?fresco= la salta)
  function recargar(olvidar) {
    try { if (olvidar && navigator.serviceWorker && navigator.serviceWorker.controller) navigator.serviceWorker.controller.postMessage('olvidar'); } catch (e) { }
    try { if (olvidar) sessionStorage.clear(); } catch (e) { }
    location.replace(location.pathname + '?fresco=' + Date.now() + location.hash);
  }
  function api(ruta, op) {
    return fetch('/api/' + APP + '/' + ruta, Object.assign({ credentials: 'same-origin', headers: { 'content-type': 'application/json' } }, op || {}))
      .then(function (r) { return r.json().then(function (d) { if (!r.ok) throw Object.assign(new Error(d.error || 'Algo falló'), { status: r.status, datos: d }); return d; }); });
  }
  function fecha(iso) { try { return new Date(iso).toLocaleDateString('es-MX', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }); } catch (e) { return ''; } }
  var ICONO = {
    reloj: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
    foco: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"/></svg>',
    ok: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
    no: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M7 7l10 10M17 7L7 17"/></svg>',
    lapiz: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16z"/><path d="M13.5 6.5l4 4"/></svg>',
    campana: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z"/><path d="M10 20.5a2 2 0 0 0 4 0"/></svg>',
    play: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.4-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5z"/></svg>',
    pausa: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="5" width="4" height="14" rx="1.2"/><rect x="14" y="5" width="4" height="14" rx="1.2"/></svg>',
    candado: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="10.5" width="14" height="10" rx="2.2"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/></svg>',
    libro: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z"/><path d="M4 20.5A2.5 2.5 0 0 0 6.5 23H20v-5"/></svg>',
  };
  var FL = SIM.flecha || '→';

  // ---------- la manada: Vorka Wolf (mentor) y el lobito de cada estudiante (src/simulador/lobo.js → window.LOBO) ----------
  var LB = window.LOBO;
  // El lobito y los días se guardan en la cuenta (api/lobo, api/dia) y aquí como copia: así es el mismo en cualquier dispositivo
  function miLobo() {
    var x = leer(K_LOBO); if (x && LB.PELAJES[x.pelaje]) return x;
    if (YO.lobo && LB.PELAJES[YO.lobo.pelaje]) { guardar(K_LOBO, YO.lobo); return YO.lobo; }
    return null;
  }
  function guardarLobo(x) {
    guardar(K_LOBO, x); guardar(K_LOBO + '_p', 1); YO.lobo = x; guardarYo();
    api('lobo', { method: 'POST', body: JSON.stringify(x) }).then(function () { guardar(K_LOBO + '_p', null); }).catch(function () { });
  }
  // Quien armó su lobito antes de que se guardara en la cuenta: se sube una vez
  function subirManada() {
    var x = leer(K_LOBO); if (x && LB.PELAJES[x.pelaje] && (!YO.lobo || leer(K_LOBO + '_p'))) guardarLobo(x);
    var srv = YO.dias || []; (leer(K_DIAS) || []).slice(-3).forEach(function (d) { if (srv.indexOf(d) < 0) api('dia', { method: 'POST', body: JSON.stringify({ dia: d }) }).catch(function () { }); });
  }
  function lobo(animo, extra) {
    var x = miLobo() || { pelaje: 'gris', accesorio: 'ninguno', playera: 'morado' };
    return LB.loboSVG(Object.assign({}, x, { animo: animo, titulo: x.nombre || 'Tu lobito', mentor: !!(extra && extra.mentor), ansioso: true }));
  }
  function mentor(animo) { return LB.loboSVG({ mentor: true, animo: animo, titulo: 'Vorka Wolf', ansioso: true }); }
  // Las 14 caras (su lobito y Vorka Wolf) se bajan al entrar, para que el tutor no aparezca vacío la primera vez
  var precargadas = '';
  function precargarManada() {
    var x = miLobo() || { pelaje: 'gris', playera: 'morado' }, clave = x.pelaje + x.playera; if (precargadas === clave) return; precargadas = clave;
    LB.ANIMOS.forEach(function (a) { [LB.loboSVG({ pelaje: x.pelaje, playera: x.playera, animo: a }), LB.loboSVG({ mentor: true, animo: a })].forEach(function (h) { var m = /src="([^"]+)"/.exec(h); if (m) new Image().src = m[1]; }); });
  }
  function nombreLobo() { var x = miLobo(); return x && x.nombre ? x.nombre : 'Tu lobito'; }
  function hoy() { return L.diaDe(new Date()); }
  // Días con práctica: los que marca este dispositivo + las fechas del historial de la cuenta (sirve entre dispositivos)
  function diasPractica() { return (leer(K_DIAS) || []).concat(YO.dias || [], YO.historial.map(function (x) { return L.diaDe(x.fecha); })); }
  function marcarDia() {
    var d = leer(K_DIAS) || [], h = hoy(); if (d[d.length - 1] === h) return;
    d.push(h); guardar(K_DIAS, d.slice(-200));
    if ((YO.dias || []).indexOf(h) < 0) api('dia', { method: 'POST', body: JSON.stringify({ dia: h }) }).then(function () { (YO.dias = YO.dias || []).push(h); }, function () { });
  }
  var META_SEMANA = 3;   // días de práctica por semana

  // ---------- arranque ----------
  // Pide el banco y la cuenta y pinta el inicio (al abrir y al actualizar con el logo o deslizando hacia abajo)
  // «yo» de la última visita en esta pestaña (sessionStorage): al volver de Jugar o Comunidad el inicio se arma con él en cuanto
  // está el banco (viene de la caché del navegador) y ya responde a los toques; el «yo» fresco llega por red y repinta si cambió.
  var K_YO_SES = 'vk_yo_' + APP;
  function yoGuardado() { try { var v = sessionStorage.getItem(K_YO_SES); return v ? JSON.parse(v) : null; } catch (e) { return null; } }
  function guardarYo() { try { if (YO) sessionStorage.setItem(K_YO_SES, JSON.stringify(YO)); } catch (e) { } }
  function armarDatos(banco, yo) {
    B = banco; YO = yo; if (B.config) CFG = B.config;
    llaves(YO.email);
    R = {}; B.reactivos.forEach(function (r) { R[r.id] = r; });
    // Las retiradas siguen en R (historial, simulacro a medias) pero ya no salen en nada nuevo
    B.reactivos = B.reactivos.filter(function (r) { return !r.retirado; });
  }
  var YO_VIEJO = true;   // true mientras «yo» sea la copia de la visita anterior
  function arrancar() {
    // Resultado que no se pudo guardar por falta de conexión: se manda ahora
    var pend = leer(K_PEND);
    if (pend) api('resultados', { method: 'POST', body: JSON.stringify(pend) }).then(function () { guardar(K_PEND, null); }, function (e) { if (e.status) guardar(K_PEND, null); });
    run = leer(K_RUN);
    if (run && (!run.secciones || run.v !== 1)) { run = null; guardar(K_RUN, null); }
    pintarBarra();
    uniPendiente();
    subirManada();
    if (YO.lobo && !leer(K_LOBO + '_p') && !YO_VIEJO) guardar(K_LOBO, YO.lobo);
    if (location.hash === '#perfil' && miLobo()) perfil(false); else if (!primerasPreguntas()) bienvenida();
    repetirToque();
  }
  // ---------- lo primero que ve alguien nuevo: 3 preguntas. El lobito, la fecha y el recorrido van después ----------
  function bienvenida() { if (!miLobo()) pantallaLobo(true); else entrada(); }
  function primerasPreguntas() {
    if (run && run.fase !== 'fin') { if (!run.primera) return false; pregunta(); return true; }
    if (YO_VIEJO || leer(K_PRIMERAS) || !puedePracticar() || YO.historial.length || diasPractica().length || (miLobo() && !YO.fechaPendiente)) return false;
    var l = L.primeras(B.reactivos, B.secciones, B.areas); if (!l.length) return false;
    var temas = []; l.forEach(function (r) { if (temas.indexOf(r.tema) < 0) temas.push(r.tema); });
    run = nuevoRun('practica', [{ id: 'practica', temas: temas, items: l.map(function (r) { return r.id; }), idx: 0, limite: 0, usado: 0, cerrada: false }]);
    run.primera = true; run.fase = 'preguntas'; guardar(K_RUN, run); pregunta(); return true;
  }
  function saltarPrimeras() {
    guardar(K_PRIMERAS, 1); run = contestadas(run) ? run : null; if (run) delete run.primera;
    guardar(K_RUN, run); bienvenida();
  }
  function finPrimeras(res) {
    var s = res.secciones[0], n = (YO.nombre || SIM.nombre || '').split(' ')[0];
    guardar(K_PRIMERAS, 1); pintarBarra();
    h('<section class="sim-leccion sim-primeras-fin"><div class="sim-leccion-c"><div class="sim-leccion-lobo">' + lobo('festejo') + '</div><h1>Ya empezaste' + (n ? ', ' + esc(n) : '') + '</h1>' +
      '<p class="sim-lead">' + (s.aciertos ? '<b>' + s.aciertos + ' de ' + s.total + '</b> a la primera' + (s.segundo ? ' y ' + s.segundo + ' más con la pista' : '') + '.' : s.segundo ? '<b>' + s.segundo + ' de ' + s.total + '</b> con ayuda de la pista.' : 'Estas 3 no salieron, y está bien. Para eso es practicar.') + ' Hoy ya cuenta como día de práctica.</p>' +
      '<p class="sim-aviso-g" id="aviso-guardar" hidden>No hay conexión. Tu resultado se guardará la próxima vez que entres con internet.</p></div>' +
      '<div class="sim-acc sim-acc-fija"><button class="btn tinta" id="b-go" type="button">Seguir ' + FL + '</button></div></section>');
    document.getElementById('b-go').onclick = bienvenida;
  }
  function cargarDatos() {
    var pB = api('banco' + (SIM.bv ? '?v=' + SIM.bv : '')), pY = api('yo'), previo = B ? null : yoGuardado();
    if (!previo) return Promise.all([pB, pY]).then(function (res) { armarDatos(res[0], res[1]); guardarYo(); YO_VIEJO = false; arrancar(); });
    // Con el «yo» guardado no se espera a la red: se pinta ya y se actualiza en segundo plano
    return pB.then(function (banco) {
      armarDatos(banco, previo); arrancar();
      pY.then(function (fresco) {
        YO_VIEJO = false;
        if (fresco.email !== previo.email) { recargar(true); return; }
        if (JSON.stringify(fresco) === JSON.stringify(YO)) { limpiarApartes(); return; }
        // El lobito de la cuenta manda (lo pudo vestir en otro dispositivo), salvo que aquí haya uno sin subir
        if (fresco.lobo && !leer(K_LOBO + '_p')) guardar(K_LOBO, fresco.lobo); else fresco.lobo = YO.lobo || fresco.lobo;
        YO = fresco; guardarYo();
        // Repinta solo si sigue en el inicio (no le cambia la pantalla a media pregunta) y nunca con el dedo encima de un botón
        (function repinta() {
          if (DEDO) return setTimeout(repinta, 250);
          if (document.querySelector('.sim-hoy') && !document.querySelector('.sim-hoja-f, .sim-tour-c')) { MANTENER = !YO.fechaPendiente; entrada(); MANTENER = false; }
        })();
      }, function (e) { if (e && e.status === 401) recargar(true); });
    });
  }
  // ¿Hay un dedo (o clic) a medio tocar? Se suelta un instante después del click para que el toque termine en el mismo botón
  var DEDO = 0;
  document.addEventListener('pointerdown', function () { DEDO = 1; }, true);
  ['pointerup', 'pointercancel'].forEach(function (n) { document.addEventListener(n, function () { setTimeout(function () { DEDO = 0; }, 80); }, true); });
  // Toques sobre la foto del inicio (mientras carga): se guardan y se repiten en cuanto el inicio de verdad está listo
  var TOQUE = null;
  function selectorDe(el) {
    if (el.id) return '#' + el.id;
    var a = [].slice.call(el.attributes).filter(function (x) { return /^data-/.test(x.name); });
    return a.length ? el.tagName.toLowerCase() + a.map(function (x) { return '[' + x.name + '="' + String(x.value).replace(/"/g, '\\"') + '"]'; }).join('') : null;
  }
  function repetirToque() {
    var t = TOQUE; TOQUE = null; if (!t) return;
    var el = document.querySelector(t); if (el && !el.disabled) el.click();
  }
  function iniciar() {
    cargarDatos().then(function () {
      // App instalable (service worker) y, con plan Completo, el plan de estudio. #hoy = vino de un recordatorio
      registrarSW().then(function () {   // con calma: que Jugar y Comunidad queden guardadas en el celular
        if (navigator.serviceWorker) navigator.serviceWorker.ready.then(function (r) { setTimeout(function () { if (r.active) r.active.postMessage('precargar'); }, 1500); });
      });
      cargarVideos();
      api('clara').then(function (d) { CLARA = d; var c = document.getElementById('clara-caja'); if (c) { c.outerHTML = claraHTML(); conectarClara(); } if (!document.querySelector('.sim-q-cab')) pintarBarra(); }, function () { });
      if (location.hash === '#hoy' || /[?&](app=1|fresco=)/.test(location.search)) try { history.replaceState(null, '', RUTA + '/' + (location.hash === '#hoy' ? '' : location.hash)); } catch (e2) { }
    }).catch(function (e) {
      if (e.status === 401) { recargar(true); return; }
      h('<section class="sim-vacio"><h1>No pudimos cargar el simulador</h1><p>Revisa tu conexión e inténtalo de nuevo.</p><button class="btn tinta" id="reint">Reintentar</button></section>');
      document.getElementById('reint').onclick = function () { location.reload(); };
    });
  }

  function pintarBarra(tiempo) {
    var qr = document.getElementById('q-reloj'); if (qr) qr.innerHTML = tiempo || '';
    if (tiempo) { barra.innerHTML = tiempo; return; }
    var ini = (SIM.nombre || (YO && YO.nombre) || '?').trim().charAt(0).toLocaleUpperCase('es-MX') || '?';
    barra.innerHTML = '<button class="sim-invita-b" id="b-invita" type="button" aria-haspopup="dialog" aria-label="Invita y gana">' + GIFT + '<span class="sim-invita-tx">Invita y gana</span></button>' +
      '<button class="sim-avatar" id="b-perfil" type="button" aria-label="Mi perfil' + (CLARA && CLARA.estado === 'disponible' ? ', tienes un regalo' : '') + '">' + esc(ini) + (CLARA && CLARA.estado === 'disponible' ? '<i class="sim-avatar-p" aria-hidden="true"></i>' : '') + '</button>';
    document.getElementById('b-invita').onclick = function () { abrirInvita('barra'); };
    document.getElementById('b-perfil').onclick = function () { perfil(); };
  }
  function salir() {
    if (!confirm('¿Cerrar sesión en este dispositivo? Para volver a entrar escribes tu correo y te mandamos un código.')) return;
    api('salir', { method: 'POST' }).finally(function () { recargar(true); });
  }

  // ---------- armar simulacros ----------
  // Reactivos ya vistos (simulacros completos del servidor + prácticas en este dispositivo): se dejan para el final
  function vistos() {
    var v = {}; (YO.vistos || []).concat(leer(K_VISTOS) || []).forEach(function (id) { v[id] = 1; }); return v;
  }
  function marcarVistos(ids) { var v = vistos(); ids.forEach(function (id) { v[id] = 1; }); guardar(K_VISTOS, Object.keys(v)); }
  function porTema(lista, n) {
    var grupos = {}, v = vistos();
    barajar(lista).forEach(function (r) { (grupos[r.tema] = grupos[r.tema] || []).push(r); });
    Object.keys(grupos).forEach(function (t) { grupos[t].sort(function (a, b) { return (v[a.id] || 0) - (v[b.id] || 0); }); });
    var temas = barajar(Object.keys(grupos)), out = [];
    while (out.length < n && temas.some(function (t) { return grupos[t].length; }))
      temas.forEach(function (t) { if (out.length < n && grupos[t].length) out.push(grupos[t].shift()); });
    return out.sort(function (a, b) { return a.dificultad - b.dificultad; });
  }
  function delTexto(id) { return B.reactivos.filter(function (r) { return r.texto === id; }); }
  // Lecturas de la sección, las menos vistas primero
  function textosDe(sid, tipo) {
    var v = vistos(), visto = function (k) { return delTexto(k).filter(function (r) { return v[r.id]; }).length; };
    return barajar(Object.keys(B.textos).filter(function (k) { return !B.textos[k].retirado && B.textos[k].seccion === sid && (!tipo || B.textos[k].tipo === tipo); }))
      .sort(function (a, b) { return visto(a) - visto(b); });
  }
  function armarSeccion(sid) {
    var s = seccion(sid), sueltos = B.reactivos.filter(function (r) { return r.seccion === sid && !r.texto; }), items;
    if (sid === 'lectura') {
      items = delTexto(textosDe(sid, 'literario')[0]).concat(delTexto(textosDe(sid, 'no_literario')[0]));
      // Igual que en el servidor (armar.js): si las dos lecturas pasan del número de reactivos de la sección,
      // va una sola y se completa con vocabulario suelto (antes podían salir 18 preguntas para 14 minutos).
      if (items.length > s.reactivos) {
        items = delTexto(textosDe(sid, Math.random() < 0.5 ? 'literario' : 'no_literario')[0]).slice(0, s.reactivos);
        items = items.concat(porTema(sueltos, s.reactivos - items.length));
      }
    }
    else if (textosDe(sid).length) {
      // Materia con lecturas (inglés de la PAA; Español o Literatura): una lectura que quepa y el resto sueltos
      var lect = delTexto(textosDe(sid).filter(function (k) { return delTexto(k).length <= s.reactivos; })[0] || '');
      items = porTema(sueltos, s.reactivos - lect.length).concat(lect);
    }
    else items = porTema(sueltos, s.reactivos);
    return { id: sid, items: items.map(function (r) { return r.id; }), idx: 0, limite: s.minutos * 60, usado: 0, cerrada: false };
  }
  function nuevoRun(modo, secs) {
    var r = { v: 1, modo: modo, secciones: secs, actual: 0, resp: {}, orden: {}, inicio: new Date().toISOString(), fase: 'intro' };
    secs.forEach(function (s) { s.items.forEach(function (id) {
      var x = R[id]; if (x.opciones || x.elementos) r.orden[id] = x.fijo ? indices(x) : barajar(indices(x));
    }); });
    return r;
  }
  function empezar(modo, arg) {
    if (modo === 'examen' && !tieneExamen()) return comprarPlan('completo');
    if (modo !== 'examen' && !puedePracticar()) return comprarPlan('practica');
    if (esIntento(modo)) return empezarCompleto(modo);
    var secs = modo === 'seccion' ? [armarSeccion(arg)] : [armarPractica(arg)];
    run = nuevoRun(modo, secs); guardar(K_RUN, run); introSeccion();
  }
  // El simulacro corto y el examen completo gastan 1 intento: los abre el servidor (o retoma el que esté abierto, aunque sea de otro dispositivo)
  function empezarCompleto(modo) {
    modo = modo === 'examen' || modo === 'calentamiento' ? modo : 'completo';
    var it = cuentaDe(modo), ex = modo === 'examen', ca = modo === 'calentamiento', uno = it.disponibles === 1;
    var nombre = ex ? 'examen completo' : ca ? 'calentamiento' : 'simulacro de nivel Medio', cuantos = it.disponibles + ' ' + (ex ? (uno ? 'examen completo disponible' : 'exámenes completos disponibles') : ca ? (uno ? 'calentamiento disponible' : 'calentamientos disponibles') : (uno ? 'simulacro Medio disponible' : 'simulacros Medios disponibles'));
    if (it.abierto) return retomarIntento(modo);
    {
      if (it.disponibles <= 0) return comprar(modo);
      // Sin límite no hay nada que gastar: se empieza sin preguntar
      if (!it.ilimitado && !confirm('Este ' + nombre + ' usa 1 de tus ' + cuantos + '. Si sales, tus respuestas se guardan y sigues después.' + (ex && it.tutorSiguiente ? ' Este primero va con tutor: si fallas, te da una pista y el reloj se pausa mientras la lees.' : '') + (ex ? ' Son ' + exTotales().reactivos + ' reactivos y ' + horas(exTotales().minutos) + ', como el examen real' + (infoArea() ? ' (' + infoArea().nombre + ')' : '') + '; puedes pausar y seguir después.' : '') + ' ¿Empezar?')) return;
    }
    var bt = app.querySelector('[data-modo="' + modo + '"]'); if (bt) { bt.classList.add('cargando'); bt.setAttribute('aria-busy', 'true'); }
    var listo = function () { if (bt) { bt.classList.remove('cargando'); bt.removeAttribute('aria-busy'); } };
    api('iniciar', { method: 'POST', body: JSON.stringify({ tipo: ex ? 'examen' : ca ? 'calentamiento' : 'corto', area: areaActual() }) }).then(function (d) {
      if (ex) YO.examenes = d.intentos; else if (ca) YO.calentamientos = d.intentos; else YO.intentos = d.intentos;
      abrirIntento(modo, d);
    }).catch(function (e) {
      listo();
      if (e.status === 402) { var c = (e.datos || {}).intentos; if (c) { if (ex) YO.examenes = c; else if (ca) YO.calentamientos = c; else YO.intentos = c; } comprar(modo); }
      else alert(e.message || 'No pudimos abrir el simulacro. Revisa tu conexión.');
    });
  }
  // Arma en pantalla el intento que mandó el servidor. Si ya llevaba respuestas (aquí o en otro dispositivo), sigue donde iba
  function abrirIntento(modo, d, local) {
    var ex = modo === 'examen', ca = modo === 'calentamiento';
    var mejor = [local, d.progreso].filter(function (r) { return r && r.v === 1 && r.intento === d.id && r.secciones && r.resp && r.orden; })
      .sort(function (a, b) { return contestadas(b) - contestadas(a); })[0];
    if (mejor) { run = mejor; guardar(K_RUN, run); return continuar(); }
    // Las secciones vienen del servidor cuando dependen del área (UNAM); si no, son las fijas del banco (PAA)
    var base = d.secciones || (ex ? B.examen : ca ? B.calentamiento : B.secciones);
    var secs = base.map(function (s, i) { return { id: s.id, items: d.items[i], idx: 0, limite: s.minutos * 60, usado: 0, cerrada: false }; });
    run = nuevoRun(modo, secs); run.intento = d.id; run.area = areaActual(); if (ex && d.tutor) run.conTutor = true; else if (ex) run.sinTutor = true; guardar(K_RUN, run); introSeccion();
  }

  // ---------- simulacros a medias (dic 2026) ----------
  // Un simulacro abierto ya no se pierde por empezar otra cosa: se aparta (uno por nivel) y se retoma desde el inicio.
  // Sus respuestas también se guardan en la cuenta (api/progreso), para seguir en otro dispositivo.
  function apartes() { return leer(K_APARTE) || {}; }
  function quitarAparte(modo) { var a = apartes(); if (a[modo]) { delete a[modo]; guardar(K_APARTE, Object.keys(a).length ? a : null); } }
  function apartar() {
    if (!run || !esIntento(run.modo) || run.fase === 'fin') return;
    subirProgreso(true);
    var a = apartes(); a[run.modo] = run; guardar(K_APARTE, a); run = null; guardar(K_RUN, null);
  }
  // ¿Se puede empezar otra cosa? El simulacro se aparta solo; una práctica a medias sí se descarta (y se pregunta)
  function dejarLibre() {
    if (!run || run.fase === 'fin') return true;
    if (esIntento(run.modo)) { apartar(); return true; }
    if (!contestadas(run)) return true;   // la abrió y se salió sin contestar: no hay nada que perder
    return confirm('Tienes una práctica sin terminar. ¿Empezar otra y descartarla?');
  }
  // Quita lo apartado que ya se terminó o se descartó en otro dispositivo (solo con la cuenta recién leída)
  function limpiarApartes() {
    if (YO_VIEJO) return;
    var a = apartes();
    Object.keys(a).forEach(function (m) { var ab = cuentaDe(m).abierto; if (!ab || ab.id !== a[m].intento) quitarAparte(m); });
  }
  var SUBE = null;
  function subirProgreso(ya) {
    if (!run || !esIntento(run.modo) || !run.intento) return;
    clearTimeout(SUBE);
    var r = run, manda = function () {
      SUBE = null;
      var n = contestadas(r), ab = cuentaDe(r.modo).abierto; if (ab && ab.id === r.intento) ab.hechas = Math.max(ab.hechas || 0, n);
      var cuerpo = JSON.stringify({ id: r.intento, n: n, run: r });
      api('progreso', { method: 'POST', body: cuerpo, keepalive: cuerpo.length < 60000 }).catch(function () { });   // sin red: sigue guardado aquí
    };
    if (ya) manda(); else SUBE = setTimeout(manda, 2500);
  }
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden' && SUBE) subirProgreso(true); });
  function retomarIntento(modo) {
    if (run && run.fase !== 'fin' && run.modo !== modo && !dejarLibre()) return;
    var local = run && run.modo === modo ? run : apartes()[modo];
    var bt = app.querySelector('[data-ret="' + modo + '"]'); if (bt) { bt.disabled = true; bt.textContent = 'Abriendo…'; }
    api('iniciar', { method: 'POST', body: JSON.stringify({ tipo: modo === 'completo' ? 'corto' : modo, retomar: true }) }).then(function (d) {
      quitarAparte(modo); abrirIntento(modo, d, local);
    }).catch(function (e) {
      if (!e.status && local) { quitarAparte(modo); run = local; guardar(K_RUN, run); return continuar(); }   // sin conexión: sigue con lo de este dispositivo
      if (e.status === 409) { quitarAparte(modo); if (run && run.modo === modo) { run = null; guardar(K_RUN, null); } cuentaDe(modo).abierto = null; }
      alert(e.message || 'No pudimos abrir el simulacro. Revisa tu conexión.'); inicio();
    });
  }
  // Avisos de «sigue donde ibas»: lo que está en pantalla, lo apartado y lo abierto desde otro dispositivo
  function retomarHTML() {
    var ap = apartes(), out = '';
    var tarjeta = function (modo, titulo, sub) {
      return '<div class="sim-aviso"><div><b>' + titulo + '</b><span>' + sub + '</span></div><div class="botones"><button class="btn tinta chico" data-ret="' + modo + '">Continuar</button><button class="btn blanco chico" data-desc="' + modo + '">Descartar</button></div></div>';
    };
    ['examen', 'completo', 'calentamiento'].forEach(function (m) {
      var ab = cuentaDe(m).abierto, r = run && run.fase !== 'fin' && run.modo === m ? run : ap[m];
      if (!ab && !(r && YO_VIEJO)) return;
      var n = Math.max(r ? contestadas(r) : 0, (ab && ab.hechas) || 0), t = r ? totalItems(r) : ab.items.reduce(function (a, l) { return a + l.length; }, 0);
      out += tarjeta(m, 'Tienes ' + (m === 'examen' ? 'un examen completo' : m === 'calentamiento' ? 'un calentamiento' : 'un simulacro Medio') + ' a medias.', n ? 'Llevas ' + n + ' de ' + t + '. Sigues donde te quedaste.' : t + ' preguntas. Tus respuestas se van guardando.');
    });
    if (run && run.fase !== 'fin' && !esIntento(run.modo)) out += tarjeta('practica', 'Tienes una práctica sin terminar.', esc(nombreModo(run)) + ' · ' + contestadas(run) + ' de ' + totalItems(run) + ' respondidas');
    return out;
  }
  function conectarRetomar() {
    app.querySelectorAll('[data-ret]').forEach(function (b) { b.onclick = function () { b.dataset.ret === 'practica' ? continuar() : retomarIntento(b.dataset.ret); }; });
    app.querySelectorAll('[data-desc]').forEach(function (b) { b.onclick = function () {
      var m = b.dataset.desc;
      if (m === 'practica') { if (confirm('¿Descartar la práctica sin terminar?')) descartar(); return; }
      if (confirm('¿Descartar ' + (m === 'examen' ? 'el examen completo' : m === 'calentamiento' ? 'el calentamiento' : 'el simulacro') + '? Se borran tus respuestas' + (cuentaDe(m).ilimitado ? '.' : ' y el intento ya cuenta.'))) descartar(m);
    }; });
  }

  // El examen real se acerca (fecha de su plan de estudio) y no ha terminado un examen completo aquí: es lo primero que ve
  // Primera vez que entra (o si nunca lo contestó): cuándo es su examen y, si aplica, universidad o área. Una sola vez.
  function entrada() { if (YO.fechaPendiente && !YO_VIEJO && !(run && run.fase !== 'fin')) configurar(true); else inicio(); }
  function configurar(primera) {
    detenerReloj(); pintarBarra();
    var AT = CFG.areaTexto || {}, u = unis(), ar = areas(), hy = hoyMx();
    var sel = function (id, titulo, ops, val, vacio) { return '<label class="sim-pe-campo"><span>' + titulo + '</span><select id="' + id + '">' + (vacio ? '<option value="">' + vacio + '</option>' : '') + ops.map(function (o) { return '<option value="' + esc(o[0]) + '"' + (o[0] === val ? ' selected' : '') + '>' + esc(o[1]) + '</option>'; }).join('') + '</select></label>'; };
    h('<section class="sim-intro sim-conf"><h1>' + (primera ? (YO.historial.length ? 'Ahora, tu examen' : 'Antes de empezar') : 'La fecha de tu examen') + '</h1><p class="sim-lead">Con la fecha te decimos cuántos días te quedan y cuándo te conviene hacer tu examen completo.</p>' +
      '<form class="sim-card sim-pe" id="f-conf" novalidate>' +
        '<label class="sim-pe-campo"><span>¿Cuándo es tu examen?</span><input type="date" id="cf-fecha" min="' + hy + '" value="' + esc(YO.fechaExamen >= hy ? YO.fechaExamen : '') + '"></label>' +
        (primera && u.length ? sel('cf-uni', '¿A qué universidad quieres entrar?', u.map(function (x) { return [x.id, x.nombre]; }).concat([['otra', 'Otra o aún no sé']]), uniId(), 'Elige una') : '') +
        (primera && ar ? sel('cf-area', esc(AT.titulo || 'Tu área'), ar.map(function (x) { return [x.id, (/^\d+$/.test(x.id) ? 'Área ' + x.id + ' · ' : '') + x.nombre]; }), areaActual()) : '') +
        '<p class="sim-error" id="cf-error" role="alert" hidden></p>' +
        '<button class="btn tinta" id="cf-ok" type="submit">Guardar ' + FL + '</button><button class="sim-link" id="cf-no" type="button">Aún no tengo la fecha</button></form>' +
      (primera ? '<p class="sim-nota">Puedes cambiarla después en tu perfil.</p>' : '<div class="botones"><button class="btn blanco" id="cf-volver" type="button">Cancelar</button></div>') + '</section>');
    var manda = function (f) {
      var uni = document.getElementById('cf-uni'), area = document.getElementById('cf-area'), err = document.getElementById('cf-error'), bt = document.getElementById('cf-ok');
      if (area) guardar(K_AREA, area.value);
      if (uni && uni.value && uni.value !== uniId()) { guardar(K_UNI, uni.value); var ui = uniInfo(); if (ui && ui.metaSeccion) guardar(K_META, ui.metaSeccion); }
      bt.disabled = true; err.hidden = true;
      api('fecha', { method: 'POST', body: JSON.stringify({ fecha: f }) }).then(function (d) {
        YO.fechaExamen = d.fechaExamen; YO.fechaPendiente = d.fechaPendiente; guardarYo(); volverDeLobo();
      }).catch(function (e) {
        if (!e.status && primera) return inicio();   // sin conexión: no se le detiene; se le pregunta la próxima vez
        err.textContent = e.status ? e.message : 'No hay conexión. Inténtalo de nuevo.'; err.hidden = false; bt.disabled = false;
      });
    };
    document.getElementById('f-conf').onsubmit = function (ev) {
      ev.preventDefault(); var f = document.getElementById('cf-fecha').value, err = document.getElementById('cf-error');
      if (!f) { err.textContent = 'Escribe la fecha o elige «Aún no tengo la fecha».'; err.hidden = false; return; }
      manda(f);
    };
    document.getElementById('cf-no').onclick = function () { manda(null); };
    var bi = document.getElementById('cf-volver'); if (bi) bi.onclick = volverDeLobo;
  }
  function diasAlExamen() { if (!YO.fechaExamen) return null; return Math.round((Date.parse(YO.fechaExamen + 'T12:00:00Z') - Date.parse(hoy() + 'T12:00:00Z')) / 864e5); }
  function examenCercaHTML() {
    var d = diasAlExamen(), c = cuentaDe('examen');
    if (d == null || d < 1 || d > 35 || c.abierto || !c.disponibles || YO.historial.some(function (x) { return x.modo === 'examen'; })) return '';
    var t = exTotales();
    return '<section class="sim-aviso sim-ex-cerca"><div><b>' + (d === 1 ? 'Tu examen es mañana' : 'Faltan ' + d + ' días para tu examen') + '</b><span>' +
      (d === 1 ? 'Si no has hecho el examen completo, repasa hoy tus temas débiles y descansa.' : 'Haz un examen completo para llegar con el ritmo ya practicado: ' + t.reactivos + ' preguntas en ' + horas(t.minutos) + '. Puedes pausar y seguir después.') + '</span></div>' +
      (d === 1 ? '' : '<div class="botones"><button class="btn tinta chico" data-modo="examen">Hacer mi examen completo</button></div>') + '</section>';
  }
  function descartar(modo) {
    var ab = modo ? cuentaDe(modo).abierto : null, id = ab ? ab.id : modo && run && run.modo === modo ? run.intento : null;
    if (modo) quitarAparte(modo);
    if (!modo || (run && run.modo === modo)) { clearTimeout(SUBE); SUBE = null; run = null; guardar(K_RUN, null); }
    if (!id) return inicio();
    api('abandonar', { method: 'POST', body: JSON.stringify({ id: id }) }).then(function (d) { YO.intentos = d.intentos; YO.examenes = d.examenes; if (d.calentamientos) YO.calentamientos = d.calentamientos; }).finally(inicio);
  }

  function suma(l, k) { return (l || []).reduce(function (a, s) { return a + (s[k] || 0); }, 0); }
  function exTotales() { var a = infoArea(); return a ? a.examen : { reactivos: suma(B.examen, 'reactivos'), minutos: suma(B.examen, 'minutos') }; }
  function medioTotales() { var a = infoArea(); return a ? a.medio : { reactivos: suma(B.secciones, 'reactivos'), minutos: suma(B.secciones, 'minutos') }; }
  function calTotales() { var a = infoArea(); return a ? a.calentamiento : { reactivos: suma(B.calentamiento, 'reactivos'), minutos: suma(B.calentamiento, 'minutos') }; }
  function horas(min) { var h = min / 60; return (h === Math.floor(h) ? h : h.toFixed(1)) + (h === 1 ? ' hora' : ' horas'); }

  // ---------- comprar simulacros adicionales ----------
  function precio(c) { return '$' + (c / 100).toLocaleString('es-MX') + ' MXN'; }
  function comprar(modo) {
    if (modo === 'examen' && !tieneExamen()) return comprarPlan('completo');
    if (modo !== 'examen' && !puedePracticar()) return comprarPlan('practica');
    detenerReloj(); pintarBarra();
    if (modo === 'calentamiento') { h('<section class="sim-intro"><span class="sim-paso">Nivel Calentamiento</span><h1>Ya usaste tus calentamientos</h1><p class="sim-lead">¡Bien! Ya estás listo para subir de nivel: sigue con el simulacro de nivel Medio. La práctica por sección y por temas sigue sin límite.</p><div class="botones"><button class="btn tinta" id="b-medio">Ir al nivel Medio</button><button class="btn blanco" id="b-inicio">Volver al inicio</button></div></section>'); document.getElementById('b-inicio').onclick = inicio; document.getElementById('b-medio').onclick = function () { empezarCompleto('completo'); }; return; }
    var ex = modo === 'examen', x = ex ? YO.examenExtra : YO.intentoExtra, it = cuentaDe(ex ? 'examen' : 'completo');
    var que = ex ? 'exámenes completos' : 'simulacros de nivel Medio', uno = ex ? 'examen completo adicional' : 'simulacro Medio adicional';
    if (!x) { h('<section class="sim-intro"><h1>Ya usaste tus ' + que + '</h1><p class="sim-lead">Escríbenos a <a href="mailto:hola@vorka.mx">hola@vorka.mx</a> para conseguir más intentos. Mientras tanto, puedes seguir practicando por sección sin límite.</p><div class="botones"><button class="btn tinta" id="b-inicio">Volver al inicio</button></div></section>'); document.getElementById('b-inicio').onclick = inicio; return; }
    h('<section class="sim-intro sim-comprar"><span class="sim-paso">' + (ex ? 'Nivel 3 · examen completo' : 'Nivel Medio') + '</span>' +
      '<h1>' + (it.disponibles ? 'Suma más ' + que : 'Ya usaste tus ' + (it.incluidos || (ex ? 1 : 2)) + ' ' + que) + '</h1>' +
      '<p class="sim-lead">Cada ' + uno + ' cuesta <b>' + precio(x.precio_centavos) + '</b> y queda disponible en cuanto se confirma tu pago.' + (ex ? ' Son ' + exTotales().reactivos + ' reactivos y ' + horas(exTotales().minutos) + ', como el examen real, con preguntas que priorizan lo que no has visto.' : '') + ' La práctica por sección y por temas sigue sin límite.</p>' +
      '<form class="sim-card sim-compra" id="f-compra">' +
        '<div class="sim-cant"><span>¿Cuántos quieres?</span><div class="sim-cant-c"><button type="button" id="c-menos" aria-label="Uno menos">−</button><b class="num" id="c-n" aria-live="polite">1</b><button type="button" id="c-mas" aria-label="Uno más">+</button></div></div>' +
        '<div class="sim-total"><span>Total</span><b class="num" id="c-total">' + precio(x.precio_centavos) + '</b></div>' +
        '<label class="sim-casilla"><input type="checkbox" id="c-term" required><span>Acepto los <a href="/legal/terminos/" target="_blank" rel="noopener">términos y condiciones</a> y el <a href="/privacidad/" target="_blank" rel="noopener">aviso de privacidad</a>.</span></label>' +
        '<p class="sim-nota">Se carga a la cuenta de ' + esc(YO.email) + '. Pagas con tarjeta u OXXO.</p>' +
        '<p class="sim-error" id="c-error" role="alert" hidden></p>' +
        '<button class="btn tinta" id="c-pagar">Ir a pagar ' + FL + '</button>' +
      '</form>' +
      '<div class="botones"><button class="btn blanco" id="b-inicio">Volver al inicio</button></div></section>');
    var n = 1, out = document.getElementById('c-n'), tot = document.getElementById('c-total');
    function pinta() { out.textContent = n; tot.textContent = precio(n * x.precio_centavos); }
    document.getElementById('c-menos').onclick = function () { n = Math.max(1, n - 1); pinta(); };
    document.getElementById('c-mas').onclick = function () { n = Math.min(10, n + 1); pinta(); };
    document.getElementById('b-inicio').onclick = inicio;
    document.getElementById('f-compra').onsubmit = function (e) {
      e.preventDefault();
      var err = document.getElementById('c-error'), btn = document.getElementById('c-pagar');
      if (!document.getElementById('c-term').checked) { err.textContent = 'Acepta los términos para continuar.'; err.hidden = false; return; }
      btn.disabled = true; btn.textContent = 'Abriendo el pago…'; err.hidden = true;
      fetch('/api/checkout', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ items: [{ slug: x.slug, cantidad: n }], nombre: YO.nombre, email: YO.email, terminos: true }) })
        .then(function (r) { return r.json().then(function (d) { if (!r.ok || !d.url) throw new Error(d.error || 'No pudimos abrir el pago.'); location.href = d.url; }); })
        .catch(function (e2) { err.textContent = e2.message; err.hidden = false; btn.disabled = false; btn.innerHTML = 'Ir a pagar ' + FL; });
    };
  }
  // Práctica: solo reactivos de los temas pedidos (10 o los que elija); primero los que fallaste, luego los que no has visto.
  // No gasta intentos: se arma aquí, sin pasar por /iniciar.
  var practicaN = 10;
  function armarPractica(temas) {
    var fallados = {};
    YO.historial.forEach(function (x) { (x.fallados || []).forEach(function (id) { fallados[id] = 1; }); });
    var items = L.elegirPractica(B.reactivos, temas, { n: practicaN, fallados: fallados, vistos: vistos() });
    practicaN = 10;
    return { id: 'practica', temas: temas, items: items.map(function (r) { return r.id; }), idx: 0, limite: 0, usado: 0, cerrada: false };
  }

  // ---------- práctica libre por temas (no gasta intentos) ----------
  // Elige sección (o materia) y uno o varios temas; los temas salen del banco con su etiqueta real, con cuántas preguntas
  // hay y cuántas ya vio. Sugiere sus temas más débiles con sus aciertos a la primera en todo su historial.
  var TS = { elegidos: {}, sec: null, n: 10 };
  function elegirTemas() {
    detenerReloj(); pintarBarra();
    var grupos = L.temasPorSeccion(B, vistos());
    if (!TS.sec || !grupos.some(function (g) { return g.id === TS.sec; })) TS.sec = grupos[0].id;
    var agg = L.desempenoTemas(YO.historial), debiles = L.temasDebiles(agg, B.temas, 4, 2), quien = esPAA() ? 'sección' : 'materia';
    var sug = debiles.length
      ? '<div class="sim-card sim-debiles"><h2 class="sim-h3">Tus temas más débiles</h2><p class="sim-nota">Con tus aciertos a la primera en todo tu historial.</p><div class="sim-debiles-l">' +
        debiles.map(function (t) { return '<span class="sim-chip c-bajo">' + esc(t.nombre) + ' · ' + t.ok + '/' + t.total + '</span>'; }).join('') + '</div>' +
        '<button type="button" class="btn tinta chico" id="t-debiles">Practicar estos ' + debiles.length + ' temas ' + FL + '</button></div>'
      : '<p class="sim-nota sim-debiles-vacio">Cuando termines un simulacro o una práctica, aquí te sugerimos tus temas más débiles.</p>';
    h('<section class="sim-intro sim-tsel"><span class="sim-paso">Práctica libre · no gasta intentos</span><h1>Elige qué temas practicar</h1>' +
      '<p class="sim-lead">Escoge una ' + quien + ' y marca uno o varios temas (puedes mezclar ' + (esPAA() ? 'secciones' : 'materias') + '). Te damos preguntas solo de esos temas, sin cronómetro y con tutor.</p>' + sug +
      '<div class="sim-tmats" role="tablist" aria-label="' + (esPAA() ? 'Secciones' : 'Materias') + '">' + grupos.map(function (g) {
        return '<button type="button" role="tab" id="tab-' + g.id + '" aria-controls="t-panel" aria-selected="' + (g.id === TS.sec) + '"' + (g.id === TS.sec ? '' : ' tabindex="-1"') + ' class="sim-tab' + (g.id === TS.sec ? ' sel' : '') + '" data-tsec="' + g.id + '">' + esc(g.nombre) + '<small class="num" data-tcuenta="' + g.id + '"></small></button>';
      }).join('') + '</div>' +
      '<div class="sim-card sim-tpanel" id="t-panel" role="tabpanel"></div>' +
      '<div class="sim-tpie"><p id="t-n" aria-live="polite"></p><label class="sim-tcant">Preguntas <select id="t-cant"><option value="10"' + (TS.n === 10 ? ' selected' : '') + '>10</option><option value="20"' + (TS.n === 20 ? ' selected' : '') + '>20</option></select></label>' +
      '<div class="botones"><button class="btn tinta" id="t-go" type="button">Practicar ' + FL + '</button><button class="btn blanco" id="b-inicio" type="button">Volver al inicio</button></div></div></section>');
    function cuenta() {
      var ids = Object.keys(TS.elegidos);
      document.getElementById('t-n').innerHTML = ids.length ? '<b>' + ids.length + (ids.length === 1 ? ' tema elegido' : ' temas elegidos') + '</b>' : 'Marca al menos un tema.';
      document.getElementById('t-go').disabled = !ids.length;
      grupos.forEach(function (g) { var n = g.temas.filter(function (t) { return TS.elegidos[t.id]; }).length; var c = app.querySelector('[data-tcuenta="' + g.id + '"]'); if (c) c.textContent = n ? ' · ' + n : ''; });
    }
    function panel() {
      var g = grupos.filter(function (x) { return x.id === TS.sec; })[0], todos = g.temas.every(function (t) { return TS.elegidos[t.id]; });
      var pn = document.getElementById('t-panel'); pn.setAttribute('aria-labelledby', 'tab-' + g.id);
      pn.innerHTML = '<fieldset><legend class="sim-h3">Temas de ' + esc(g.nombre) + '</legend><ul class="sim-tlista">' + g.temas.map(function (t) {
        var a = agg[t.id];
        return '<li><label class="sim-top"><input type="checkbox" value="' + t.id + '"' + (TS.elegidos[t.id] ? ' checked' : '') + '><span><b>' + esc(t.nombre) + '</b><small>' + (a && a.total ? a.ok + ' de ' + a.total + ' a la primera' : 'Sin practicar') + '</small></span></label></li>';
      }).join('') + '</ul></fieldset><button type="button" class="sim-link" id="t-todos">' + (todos ? 'Quitar todos' : 'Marcar todos') + ' los de ' + esc(g.nombre) + '</button>';
      pn.querySelectorAll('input').forEach(function (c) { c.onchange = function () { if (c.checked) TS.elegidos[c.value] = 1; else delete TS.elegidos[c.value]; cuenta(); var tb = document.getElementById('t-todos'); tb.textContent = (g.temas.every(function (t) { return TS.elegidos[t.id]; }) ? 'Quitar todos' : 'Marcar todos') + ' los de ' + g.nombre; }; });
      document.getElementById('t-todos').onclick = function () { var q = g.temas.every(function (t) { return TS.elegidos[t.id]; }); g.temas.forEach(function (t) { if (q) delete TS.elegidos[t.id]; else TS.elegidos[t.id] = 1; }); panel(); cuenta(); };
    }
    var tabs = app.querySelectorAll('[data-tsec]');
    tabs.forEach(function (b, k) {
      b.onclick = function () { TS.sec = b.dataset.tsec; tabs.forEach(function (x) { var s = x === b; x.classList.toggle('sel', s); x.setAttribute('aria-selected', s); x.tabIndex = s ? 0 : -1; }); panel(); };
      b.onkeydown = function (e) { var n = e.key === 'ArrowRight' ? k + 1 : e.key === 'ArrowLeft' ? k - 1 : null; if (n == null) return; e.preventDefault(); var t = tabs[(n + tabs.length) % tabs.length]; t.click(); t.focus(); };
    });
    panel(); cuenta();
    document.getElementById('t-cant').onchange = function () { TS.n = Number(this.value) || 10; };
    var bd = document.getElementById('t-debiles'); if (bd) bd.onclick = function () { TS.elegidos = {}; debiles.forEach(function (t) { TS.elegidos[t.id] = 1; }); practicarElegidos(); };
    document.getElementById('t-go').onclick = practicarElegidos;
    document.getElementById('b-inicio').onclick = inicio;
  }
  // ---------- practicar por sección (29-dic, Inglés): solo preguntas, sin ruta ni huellas ----------
  // En los bancos por niveles la sección no se veía en ningún lado (la ruta va por nivel). Eliges sección, nivel y cuántas.
  // run.libre = { sec, nivel, n } marca la práctica: sin pantalla de lección, barra normal y un resultado simple.
  var LIB = { sec: null, nivel: null, n: 10 };
  function nivelActual() {
    var agg = L.desempenoTemas(YO.historial), gs = L.temasPorNivel(B, vistos()) || [];
    var g = gs.filter(function (x) { return L.caminoSeccion(x, agg, 4).siguiente; })[0] || gs[gs.length - 1];
    return g ? g.nivel.id : 0;
  }
  function seccionesHTML() {
    var grupos = L.temasPorNivel(B, vistos()) ? L.temasPorSeccion(B, vistos()) : [];
    if (grupos.length < 2) return '';
    return '<section class="sim-bloque sim-materias sim-porsec"><h2>Practica por sección</h2><p class="sim-nota">Solo preguntas con tutor, sin ruta ni ranking.</p><div class="sim-mat-l">' + grupos.map(function (g) {
      return '<button type="button" class="sim-mat" data-libre="' + g.id + '"><span class="sim-mat-cab"><span class="sim-punto s-' + (seccion(g.id).color || 'morado') + '"></span><b>' + esc(g.nombre) + '</b>' + FL + '</span></button>';
    }).join('') + '</div></section>';
  }
  function practicaLibre(sec) {
    detenerReloj(); pintarBarra();
    var grupos = L.temasPorSeccion(B, vistos());
    LIB.sec = sec || LIB.sec || grupos[0].id;
    if (LIB.nivel == null) LIB.nivel = nivelActual();
    var ops = function (tit, k, lista, sel) {
      return '<fieldset class="sim-lib"><legend>' + tit + '</legend><div>' + lista.map(function (x) {
        return '<label><input type="radio" name="lib-' + k + '" value="' + x[0] + '"' + (String(x[0]) === String(sel) ? ' checked' : '') + '><span>' + esc(x[1]) + '</span></label>';
      }).join('') + '</div></fieldset>';
    };
    var niveles = CFG.niveles.map(function (n) { return [n.id, n.nombre + ' · ' + n.corto]; }).concat([[0, 'Todos']]);
    h('<section class="sim-intro sim-libre"><h1>Practica por sección</h1><p class="sim-lead">Solo preguntas, con tutor y sin cronómetro.</p>' +
      ops('Sección', 'sec', grupos.map(function (g) { return [g.id, g.nombre]; }), LIB.sec) + '<div id="lib-nivel">' + ops('Nivel', 'nivel', niveles, LIB.nivel) + '</div>' +
      ops('Preguntas', 'n', [[10, '10'], [20, '20']], LIB.n) + '<div class="botones"><button class="btn tinta" id="lib-go" type="button">Empezar ' + FL + '</button><button class="sim-link" id="lib-temas" type="button">Elegir temas específicos</button></div></section>');
    function revisa() {
      // Solo se ven los niveles que tiene la sección (Lectura y Redacción empiezan en A2); si el tuyo no está, el más cercano
      var hay = function (n) { return L.temasLibres(B, LIB.sec, n).length > 0; };
      if (!hay(LIB.nivel)) LIB.nivel = CFG.niveles.map(function (n) { return n.id; }).filter(hay).sort(function (a, b) { return Math.abs(a - LIB.nivel) - Math.abs(b - LIB.nivel); })[0] || 0;
      app.querySelectorAll('[name="lib-nivel"]').forEach(function (i) { i.parentNode.hidden = !hay(Number(i.value)); i.checked = Number(i.value) === LIB.nivel; });
    }
    app.querySelectorAll('.sim-lib input').forEach(function (i) { i.onchange = function () { var k = i.name.slice(4); LIB[k] = k === 'sec' ? i.value : Number(i.value); revisa(); }; });
    document.getElementById('lib-go').onclick = function () { empezarLibre(LIB); };
    document.getElementById('lib-temas').onclick = function () { TS.sec = LIB.sec; elegirTemas(); };
    revisa();
  }
  function empezarLibre(o) {
    if (!puedePracticar()) return comprarPlan('practica');
    var ids = L.temasLibres(B, o.sec, o.nivel);
    if (!ids.length || !dejarLibre()) return;
    practicaN = o.n;
    run = nuevoRun('practica', [armarPractica(ids)]); run.libre = { sec: o.sec, nivel: o.nivel, n: o.n }; run.fase = 'preguntas';
    guardar(K_RUN, run); pregunta();
  }
  function nombreLibre(o) { var n = (CFG.niveles || []).filter(function (x) { return x.id === o.nivel; })[0]; return seccion(o.sec).nombre + (n ? ' · ' + n.nombre : ''); }

  // ---------- práctica por partes (camino de lecciones cortas, un tema a la vez) ----------
  var CAM = { sec: null }, ZIG = [0, 44, 70, 44, 0, -44, -70, -44];
  function camino() {
    detenerReloj(); pintarBarra();
    var porNivel = L.temasPorNivel(B, vistos()), grupos = porNivel || L.temasPorSeccion(B, vistos()), agg = L.desempenoTemas(YO.historial);
    if (!grupos.length) return elegirTemas();
    if (!CAM.sec || !grupos.some(function (g) { return g.id === CAM.sec; })) {
      // Por niveles: abre el nivel más bajo que todavía no terminas
      var pend = porNivel ? grupos.filter(function (x) { return L.caminoSeccion(x, agg, 4).siguiente; })[0] : null;
      CAM.sec = (pend || grupos[0]).id;
    }
    var g = grupos.filter(function (x) { return x.id === CAM.sec; })[0], c = L.caminoSeccion(g, agg, 4), k = 0;
    var tabs = grupos.length > 1 ? '<div class="sim-cam-tabs" role="tablist" aria-label="' + (porNivel ? 'Niveles' : esPAA() ? 'Secciones' : 'Materias') + '">' + grupos.map(function (x) {
      return '<button type="button" role="tab" aria-selected="' + (x.id === CAM.sec) + '" class="' + (x.id === CAM.sec ? 'sel' : '') + '" data-csec="' + x.id + '">' + esc(x.nombre) + (x.nivel && x.nivel.meta ? ' <i class="sim-meta-t">meta</i>' : '') + '</button>';
    }).join('') + '</div>' : '';
    var sig = c.siguiente && B.temas[c.siguiente] ? (B.temas[c.siguiente].base || B.temas[c.siguiente].nombre) : null;
    var secNom = function (id) { var x = B.secciones.filter(function (s) { return s.id === id; })[0]; return x ? x.nombre : ''; };
    var partes = c.partes.map(function (p, pi) {
      return '<section class="sim-parte p' + (pi % 4) + '"><div class="sim-parte-cab"><small>Tramo ' + p.n + '</small><b>' + esc(p.sec ? secNom(p.sec) : p.temas[0].nombre + (p.temas.length > 1 ? ' y más' : '')) + '</b><span>' + p.dominados + ' de ' + p.temas.length + ' dominados</span></div><ol class="sim-nodos">' +
        p.temas.map(function (t) {
          var x = ZIG[k++ % ZIG.length], es = t.id === c.siguiente;
          var ico = t.estado === 'dominado' ? ICONO.ok : HUELLA;
          return '<li class="sim-nodo e-' + t.estado + (es ? ' sig' : '') + '" style="--x:' + x + 'px">' + (es ? '<span class="sim-nodo-b">Empieza aquí</span>' : '') +
            '<button type="button" data-leccion="' + t.id + '" aria-label="' + esc(t.nombre) + ': ' + (t.estado === 'dominado' ? 'dominado, 5 de 5 huellas' : t.estado === 'practicado' ? t.huellas + ' de 5 huellas' : 'sin practicar') + '"><span class="sim-nodo-c">' + ico + '</span></button>' +
            '<span class="sim-nodo-n">' + esc(t.nombre) + '</span><span class="sim-nodo-h" aria-hidden="true">' + [0, 1, 2, 3, 4].map(function (i) { return '<i class="' + (i < t.huellas ? 'si' : '') + '">' + HUELLA + '</i>'; }).join('') + '</span></li>';
        }).join('') + '</ol></section>';
    }).join('');
    var AN = (B.config && B.config.animo) || null, gi = grupos.indexOf(g), sigNivel = porNivel && !c.siguiente ? grupos[gi + 1] : null;
    var nivelCaja = porNivel ? '<div class="sim-nivel' + (g.nivel.meta ? ' meta' : '') + '"><small>Nivel ' + g.nivel.id + ' de ' + grupos.length + (g.nivel.meta ? ' · tu meta' : '') + '</small><b>' + esc(g.nivel.nombre) + ' <span>' + esc(g.nivel.corto) + '</span></b><p>' + esc(g.nivel.lema) + '</p>' +
      '<div class="sim-nivel-barra" role="progressbar" aria-valuemin="0" aria-valuemax="' + c.total + '" aria-valuenow="' + c.dominados + '" aria-label="' + c.dominados + ' de ' + c.total + ' temas dominados"><i style="width:' + Math.round(100 * c.dominados / Math.max(1, c.total)) + '%"></i></div><em>' + c.dominados + ' de ' + c.total + ' temas con sus 5 huellas</em></div>' : '';
    var consejos = AN && AN.consejos ? '<section class="sim-tips"><h2>Tu inglés también se entrena fuera de aquí</h2><ul>' + AN.consejos.map(function (x) { return '<li><b>' + esc(x[0]) + '</b><span>' + esc(x[1]) + '</span></li>'; }).join('') + '</ul></section>' : '';
    var globo = porNivel && !c.siguiente
      ? '¡Terminaste ' + esc(g.nivel.nombre) + '! ' + (sigNivel ? 'Ya puedes con <b>' + esc(sigNivel.nombre) + '</b>. Pocos llegan hasta aquí: sigue.' : 'Dominas todos los niveles. Ahora mídete con un examen completo.')
      : porNivel && !c.dominados && gi === 0 && AN && AN.intro ? esc(AN.intro) + ' Empieza con <b>' + esc(sig) + '</b>.' : null;
    h('<section class="sim-cam"><div class="sim-cam-hola"><div class="sim-cam-lobo">' + mentor(c.dominados ? 'feliz' : 'tranquilo') + '</div><p class="sim-globo">' + (globo ||
      (sig ? (c.dominados ? 'Llevas <b>' + c.dominados + ' de ' + c.total + '</b> temas con sus 5 huellas. Sigue con <b>' + esc(sig) + '</b>.' : 'Esta es tu ruta: lecciones de <b>5 preguntas</b>, un tema a la vez. Junta 5 huellas en cada tema. Empieza con <b>' + esc(sig) + '</b>.') : '¡Dominas todos los temas de ' + esc(g.nombre) + '! Repasa el que quieras.')) +
      '</p></div><button type="button" class="btn blanco chico sim-cam-solo" id="c-solo">' + (porNivel ? 'Solo practicar por sección' : 'Solo practicar por temas') + '</button>' + tabs + nivelCaja + '<div class="sim-camino">' + partes + '</div>' + (sigNivel ? '<div class="botones"><button type="button" class="btn tinta" id="c-sig-nivel">Pasar a ' + esc(sigNivel.nombre) + '</button></div>' : '') + consejos +
      '<div class="sim-cam-pie"><button type="button" class="sim-link" id="c-mano">Prefiero elegir varios temas a la vez</button><button type="button" class="sim-link" id="b-inicio">Volver al inicio</button></div></section>');
    app.querySelectorAll('[data-csec]').forEach(function (b) { b.onclick = function () { CAM.sec = b.dataset.csec; camino(); }; });
    app.querySelectorAll('[data-leccion]').forEach(function (b) { b.onclick = function () { practicarTemas([b.dataset.leccion], 5); }; });
    document.getElementById('c-mano').onclick = elegirTemas;
    document.getElementById('c-solo').onclick = function () { if (porNivel) practicaLibre(); else elegirTemas(); };
    var bsn = document.getElementById('c-sig-nivel'); if (bsn) bsn.onclick = function () { CAM.sec = sigNivel.id; camino(); window.scrollTo(0, 0); };
    document.getElementById('b-inicio').onclick = inicio;
    var n = app.querySelector('.sim-nodo.sig'); if (n) setTimeout(function () { n.scrollIntoView({ block: 'center', behavior: 'smooth' }); }, 200);
  }
  function practicarTemas(ids, n) {
    if (!dejarLibre()) return;
    practicaN = n || 10; empezar('practica', ids);
  }
  function practicarElegidos() {
    var ids = Object.keys(TS.elegidos); if (!ids.length) return;
    if (!dejarLibre()) return;
    practicaN = TS.n; empezar('practica', ids);
  }

  // ---------- inicio ----------
  function ultimoCompleto() { for (var i = 0; i < YO.historial.length; i++) if (esIntento(YO.historial[i].modo)) return YO.historial[i]; return null; }
  // ---------- Recorrido guiado (primera vez que entra; se repite desde Mi perfil) ----------
  // Oscurece la pantalla, ilumina cada parte del inicio y explica en una tarjeta con Vorka Wolf. Solo muestra los pasos
  // cuya pieza existe (el plan Práctica no trae lo mismo que el Completo). Esc cierra; flechas o Enter avanzan.
  var tourVisto = false;
  function pasosTour() {
    var n = (YO && YO.nombre || SIM.nombre || '').split(' ')[0];
    return [
      { t: 'Hola' + (n ? ', ' + esc(n) : ''), p: 'Te enseño en un minuto cómo sacarle todo el jugo a tu simulador.', lobo: 1 },
      { sel: '.sim-stats', t: 'Tu lobito, tu racha y tu lugar', p: 'Cada día que practicas suma a tu racha. Toca tu lobito para abrir su vestidor; el trofeo te lleva a tus logros y la gráfica a la Liga.' },
      { sel: '.sim-ruta-hero', t: 'Tu lección de hoy', p: 'Lecciones de 5 preguntas, un tema a la vez y con tutor. No gastan intentos. Junta 5 huellas en cada tema.' },
      { sel: '.sim-porsec', t: '¿Solo quieres practicar?', p: 'Elige una sección, tu nivel y cuántas preguntas. Sin ruta ni ranking.' },
      { sel: '#acc-meta summary', t: 'Tu universidad y tu meta', p: 'Elige a qué universidad vas y el puntaje que quieres. Tus resultados se calculan como lo hace esa universidad.' },
      { sel: '.sim-nivel', t: 'Sube de nivel', p: 'Empieza por Calentamiento. Si fallas, Vorka Wolf te da una pista y otra oportunidad. Cierra con el examen completo, como el día real.' },
      { sel: '.sim-tabs a[href$="/liga/"]', t: 'Jugar', p: 'Rondas cortas, misiones y un ranking que se reinicia cada lunes. Ideal para cuando tienes cinco minutos.' },
      { sel: '#b-perfil', t: 'Tu perfil', p: 'Tu nombre, modo oscuro, regalos y el resto de Vorka. Desde ahí puedes ver este recorrido otra vez.' },
      { t: 'Todo listo', p: 'Arranca con un Calentamiento: tiene tutor y te dice en qué temas enfocarte.', lobo: 1, fin: 1 }
    ].filter(function (x) { return !x.sel || document.querySelector(x.sel); });
  }
  function recorrido() {
    var viejo = document.getElementById('sim-tour'); if (viejo) viejo.remove();
    var pasos = pasosTour(), i = 0, antes = document.activeElement;
    var root = document.createElement('div');
    root.id = 'sim-tour'; root.className = 'sim-tour'; root.setAttribute('role', 'dialog'); root.setAttribute('aria-modal', 'true'); root.setAttribute('aria-labelledby', 'tour-t');
    root.innerHTML = '<div class="sim-tour-luz" aria-hidden="true"></div><div class="sim-tour-c" tabindex="-1"></div>';
    document.body.appendChild(root);
    var luz = root.firstChild, card = root.lastChild;
    function cerrar() {
      guardar(K_TOUR, 1); root.remove();
      window.removeEventListener('resize', ubicar); window.removeEventListener('scroll', ubicar); document.removeEventListener('keydown', tecla, true);
      if (antes && antes.focus) try { antes.focus({ preventScroll: true }); } catch (e) { }
    }
    function ubicar() {
      var x = pasos[i], el = x.sel && document.querySelector(x.sel);
      var vh = window.innerHeight, vw = window.innerWidth, chico = vw < 600;
      if (!el) { root.classList.add('centro'); luz.style.cssText = ''; card.style.cssText = ''; return; }
      root.classList.remove('centro');
      var r = el.getBoundingClientRect(), pad = 8;
      var top = Math.max(8, r.top - pad), bot = Math.min(vh - 8, r.bottom + pad);
      if (bot - top > vh * 0.5) bot = top + vh * 0.5;   // piezas muy altas: solo su parte de arriba
      luz.style.cssText = 'top:' + top + 'px;left:' + Math.max(8, r.left - pad) + 'px;width:' + (Math.min(vw - 8, r.right + pad) - Math.max(8, r.left - pad)) + 'px;height:' + (bot - top) + 'px';
      var ancho = Math.min(380, vw - 32), izq = chico ? (vw - ancho) / 2 : Math.min(Math.max(16, r.left), vw - ancho - 16);
      var abajo = (top + bot) / 2 < vh / 2;
      card.style.cssText = 'width:' + ancho + 'px;left:' + izq + 'px;' + (abajo ? 'top:' + Math.min(bot + 14, vh - 200) + 'px' : 'bottom:' + Math.max(vh - top + 14, 16) + 'px');
    }
    function pintar() {
      var x = pasos[i], ult = i === pasos.length - 1;
      card.innerHTML = (x.lobo ? '<div class="sim-tour-lobo">' + lobo('feliz') + '</div>' : '') +
        '<h2 id="tour-t">' + x.t + '</h2><p>' + x.p + '</p>' +
        '<div class="sim-tour-pie"><span class="sim-tour-pts" aria-hidden="true">' + pasos.map(function (_, k) { return '<i' + (k === i ? ' class="si"' : '') + '></i>'; }).join('') + '</span>' +
        (ult ? '' : '<button type="button" class="sim-link" data-t="saltar">Saltar</button>') +
        (i > 0 && !ult ? '<button type="button" class="btn blanco chico" data-t="atras">Atrás</button>' : '') +
        '<button type="button" class="btn tinta chico" data-t="sig">' + (ult ? 'Empezar a practicar' : i === 0 ? 'Empezar' : 'Siguiente') + '</button></div>';
      var el = x.sel && document.querySelector(x.sel);
      if (el && !/sim-tabs|b-perfil/.test(x.sel)) {
        var alto = el.getBoundingClientRect().height > window.innerHeight * 0.5;
        // Salto directo (sin animación): así la luz y la tarjeta caen exactas en cualquier celular
        var r0 = el.getBoundingClientRect(), barra = 72;
        window.scrollTo(0, Math.max(0, window.scrollY + r0.top - (alto ? barra + 12 : (window.innerHeight - r0.height) / 2)));
        root.classList.add('moviendo'); requestAnimationFrame(function () { ubicar(); setTimeout(function () { root.classList.remove('moviendo'); }, 160); });
      } else ubicar();
      var b = card.querySelector('[data-t="sig"]'); if (b) b.focus({ preventScroll: true });
    }
    function ir(d) {
      if (i + d >= pasos.length) { cerrar(); var n = document.querySelector('.sim-nivel'); if (n) n.scrollIntoView({ block: 'center', behavior: 'smooth' }); return; }
      i = Math.max(0, i + d); pintar();
    }
    function tecla(e) {
      if (e.key === 'Escape') { e.preventDefault(); cerrar(); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); ir(1); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); ir(-1); }
    }
    card.addEventListener('click', function (e) {
      var b = e.target.closest('[data-t]'); if (!b) return;
      var t = b.getAttribute('data-t');
      if (t === 'saltar') cerrar(); else ir(t === 'atras' ? -1 : 1);
    });
    window.addEventListener('resize', ubicar); window.addEventListener('scroll', ubicar, { passive: true }); document.addEventListener('keydown', tecla, true);
    pintar();
  }
  var HOY_ABIERTO = {};
  var IC_HOY = {
    racha: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12.6 2.2c.5 3-1.2 4.6-2.7 6.1C8.4 9.8 7 11.3 7 14a5 5 0 0 0 10 0c0-1.6-.6-2.9-1.4-3.9-.2 1.3-.9 2.2-1.9 2.6.6-3.2-.2-7.2-1.1-10.5z"/></svg>',
    logro: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 3h10v2h3v2.5A4.5 4.5 0 0 1 16.3 12 5 5 0 0 1 13 14.9V17h3v2.5H8V17h3v-2.1A5 5 0 0 1 7.7 12 4.5 4.5 0 0 1 4 7.5V5h3V3zm10 4v3.3A2.5 2.5 0 0 0 18 8V7h-1zM6 7v1a2.5 2.5 0 0 0 1 2.3V7H6z"/></svg>',
    liga: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M4 20h4v-7H4v7zm6 0h4V5h-4v15zm6 0h4v-10h-4v10z"/></svg>'
  };
  // Tira de arriba: tu lobito, racha, logros y lugar en la Liga. Cada uno lleva a su pantalla.
  // ---------- Tu preparación para el examen (L.preparacion) ----------
  // Distribución del examen real: en la UNAM, las materias del área elegida (con el ritmo del examen); si no, B.examen.
  function examenDist() {
    var a = infoArea();
    if (a && a.materias) { var spr = a.examen.minutos / a.examen.reactivos; return a.materias.map(function (m) { return { id: m.id, reactivos: m.reactivos, minutos: m.reactivos * spr }; }); }
    return B.examen || B.secciones;
  }
  function preparacionHTML() {
    var p = L.preparacion({ historial: YO.historial, reactivos: B.reactivos, examen: examenDist() });
    var quien = esPAA() ? 'sección' : 'materia';
    var nota = p.respuestas ? 'Sale de tus ' + L.miles(p.respuestas) + ' respuestas: lo que aciertas a la primera, qué tan difíciles son y cuánto tardas. Lo que no practicas en un mes se va olvidando.'
      : 'Empieza en 0 %. Sube con cada pregunta que contestes bien a la primera y a buen ritmo, en todas las ' + (esPAA() ? 'secciones' : 'materias') + ' de tu examen.';
    var secs = p.secciones.map(function (x) {
      return '<li><span>' + esc(seccion(x.id).nombre) + '</span><i><b style="width:' + x.pct + '%"></b></i><em class="num">' + x.pct + '&nbsp;%</em></li>';
    }).join('');
    var ritmo = p.ritmo == null ? '' : '<p class="sim-prep-r">' + (p.ritmo <= 1 ? 'Ritmo: <b>vas a tiempo</b> para el examen.' : 'Ritmo: tardas <b>' + p.ritmo + ' veces</b> lo que da el examen por pregunta. Acertar lento cuenta menos.') + '</p>';
    var est = !esPAA() && p.respuestas >= 40 ? '<p class="sim-prep-r">Si el examen fuera hoy: unos <b>' + p.aciertos + ' de ' + p.totalReactivos + '</b> aciertos.</p>' : '';
    var pri = p.prioridad.filter(function (t) { return B.temas[t.id]; });
    // Por niveles: lo que más te sube es lo que te falta del nivel en el que vas (no un B2 a quien empieza)
    var gn = L.temasPorNivel(B, vistos());
    if (gn) {
      var ag = L.desempenoTemas(YO.historial), act = gn.map(function (g) { return L.caminoSeccion(g, ag, 4); }).filter(function (c) { return c.siguiente; })[0];
      if (act) pri = [].concat.apply([], act.partes.map(function (x) { return x.temas; })).filter(function (t) { return t.estado !== 'dominado'; })
        .sort(function (a, b) { return (a.hechas ? a.ok / a.hechas : 1) - (b.hechas ? b.ok / b.hechas : 1); }).slice(0, 3)
        .map(function (t) { return { id: t.id, respuestas: t.hechas, dominio: t.hechas ? Math.round(100 * t.ok / t.hechas) : 0 }; });
    }
    var sube = pri.length ? '<div class="sim-prep-sube"><span>Lo que más te sube ahora</span><p>' + pri.map(function (t) { return esc(B.temas[t.id].nombre) + ' <small>' + (t.respuestas ? t.dominio + '&nbsp;%' : 'sin&nbsp;practicar') + '</small>'; }).join(' · ') + '</p>' +
      (puedePracticar() ? '<button type="button" class="btn tinta chico" id="b-prep" data-temas="' + pri.map(function (t) { return t.id; }).join(',') + '">Practicar eso</button>' : '') + '</div>' : '';
    return '<section class="sim-card sim-prep" aria-label="Tu preparación para el examen"><div class="sim-prep-cab"><span>Tu preparación para el examen</span><b class="sim-prep-nivel">' + p.nivel + '</b></div>' +
      '<div class="sim-prep-n"><b class="num">' + p.pct + '&nbsp;%</b><i><b style="width:' + p.pct + '%"></b></i></div>' +
      '<p class="sim-nota">' + nota + '</p><ul class="sim-prep-secs" aria-label="Por ' + quien + '">' + secs + '</ul>' + ritmo + est + sube + '</section>';
  }
  function statsHTML() {
    var d = diasPractica(), h0 = hoy(), ra = L.racha(d, h0), lg = L.logros(YO.historial, d, meta()), ok = lg.filter(function (x) { return x.ok; }).length;
    var hizo = d.indexOf(h0) >= 0, n = esc(nombreLobo()), nom = (SIM.nombre || '').split(' ')[0];
    // Igual que en Mi perfil: primero quién eres y luego cada número con su nombre (antes eran íconos sueltos)
    return '<div class="sim-saludo"><h1>Hola' + (nom ? ', ' + esc(nom) : '') + '</h1><p>' + (hizo ? 'Ya practicaste hoy. Lo que sigas haciendo suma.' : ra ? 'Practica hoy para no perder tu racha.' : 'Empieza con tu lección de hoy.') + '</p></div>' +
      '<div class="sim-stats">' +
      '<button type="button" class="sim-st-lobo" id="b-lobo" aria-label="Tu lobito ' + n + ': abrir el vestidor">' + lobo(L.animoInicio(d, h0)) + '</button>' +
      '<button type="button" class="sim-st r' + (hizo ? ' hoy' : '') + '" id="b-logros-r" aria-label="' + ra + (ra === 1 ? ' día' : ' días') + ' de racha' + (hizo ? ', ya practicaste hoy' : ', hoy te toca') + '">' + '<span>' + IC_HOY.racha + '<b class="num">' + ra + '</b></span><small>' + (ra === 1 ? 'día' : 'días') + ' de racha</small></button>' +
      '<button type="button" class="sim-st l" id="b-logros" aria-label="' + ok + ' de ' + lg.length + ' logros">' + '<span>' + IC_HOY.logro + '<b class="num">' + ok + '</b></span><small>de ' + lg.length + ' logros</small></button>' +
      '<a class="sim-st g" href="' + RUTA + '/liga/" aria-label="Tu lugar en la Liga de la semana">' + '<span>' + IC_HOY.liga + '<b class="num" id="liga-lugar">–</b></span><small>tu lugar</small></a>' +
      '</div>';
  }
  // Lo primero que ves: tu siguiente lección de la ruta, con un solo botón grande
  function rutaHeroHTML() {
    var grupos = L.temasPorNivel(B, vistos()) || L.temasPorSeccion(B, vistos()), agg = L.desempenoTemas(YO.historial);
    if (!grupos.length) return '';
    var dom = 0, tot = 0, elegido = null;
    grupos.forEach(function (g) {
      var c = L.caminoSeccion(g, agg, 4); dom += c.dominados; tot += c.total;
      if (!elegido && c.siguiente) elegido = { g: g, c: c };
      if (g.nivel && elegido && elegido.g === g) elegido.nivelTxt = c.dominados + ' de ' + c.total + ' temas de ' + g.nivel.nombre;
      if (CAM.sec === g.id && c.siguiente && !g.nivel) elegido = { g: g, c: c };
    });
    if (!elegido) return '<section class="sim-ruta-hero listo"><div class="sim-ruta-lobo">' + mentor('festejo') + '</div><div class="sim-ruta-t"><small>Tu ruta</small><b>Dominaste los ' + tot + ' temas</b><p>Ahora mídete con un simulacro completo.</p></div><button type="button" class="sim-ruta-btn" id="b-temas" data-sec="">Ver mi ruta</button></section>';
    var t = B.temas[elegido.c.siguiente], hechas = 0;
    elegido.c.partes.forEach(function (p) { p.temas.forEach(function (x) { if (x.id === elegido.c.siguiente) hechas = x.huellas; }); });
    return '<section class="sim-ruta-hero">' +
      '<div class="sim-ruta-cab"><div class="sim-ruta-lobo">' + mentor(dom ? 'feliz' : 'tranquilo') + '</div><div class="sim-ruta-t"><small>Hoy te toca</small><b>' + esc(t ? (t.base || t.nombre) : '') + '</b><span>' + esc(elegido.g.nombre) + ' · 5 preguntas con tutor</span></div></div>' +
      '<div class="sim-ruta-h" aria-label="' + hechas + ' de 5 huellas en este tema">' + [0, 1, 2, 3, 4].map(function (i) { return '<i class="' + (i < hechas ? 'si' : '') + '">' + HUELLA + '</i>'; }).join('') + '<em>' + (elegido.nivelTxt || dom + ' de ' + tot + ' temas dominados') + '</em></div>' +
      '<button type="button" class="sim-ruta-btn" id="b-hoy-leccion" data-leccion="' + elegido.c.siguiente + '">Empezar lección</button>' +
      '<button type="button" class="sim-link sim-ruta-ver" id="b-temas" data-sec="' + elegido.g.id + '">Ver toda la ruta ' + FL + '</button>' +
      '</section>';
  }
  // «Practica por materia» (14-dic): la lección de hoy siempre caía en la primera materia (Lectura/Español); aquí cada
  // materia tiene su propia lección con tutor, para entrar directo a Matemáticas, Inglés, etc. Inglés (por niveles) no la usa.
  function materiasHTML() {
    if (L.temasPorNivel(B, vistos())) return '';
    var grupos = L.temasPorSeccion(B, vistos()), agg = L.desempenoTemas(YO.historial);
    if (grupos.length < 2) return '';
    var color = {}; B.secciones.forEach(function (s) { color[s.id] = s.color; });
    return '<section class="sim-bloque sim-materias"><h2>Practica por materia</h2><div class="sim-mat-l">' + grupos.map(function (g) {
      var c = L.caminoSeccion(g, agg, 4), sig = c.siguiente || g.temas[0].id, t = B.temas[sig] || {};
      return '<button type="button" class="sim-mat" data-leccion="' + sig + '" aria-label="' + esc(g.nombre + ': lección con tutor de ' + (t.nombre || '')) + '">' +
        '<span class="sim-mat-cab"><span class="sim-punto s-' + (color[g.id] || 'morado') + '"></span><b>' + esc(g.nombre) + '</b>' + FL + '</span>' +
        '<small>' + (c.siguiente ? 'Sigue: ' + esc(t.base || t.nombre || '') : 'Repasar') + '</small>' +
        '<em>' + c.dominados + ' de ' + c.total + ' temas · con tutor</em></button>';
    }).join('') + '</div></section>';
  }
  function inicio() {
    detenerReloj(); pintarBarra();
    var u = ultimoCompleto(), m = meta();
    var totalR = medioTotales().reactivos, totalM = medioTotales().minutos;
    var resumen = u ? tarjetaResumen(u) : '<div class="sim-card sim-primera"><span class="etiqueta">Tu punto de partida</span><h2>Haz tu primer simulacro completo</h2><p>Con él calculamos tu ' + (esPAA() ? 'puntaje estimado por sección' : 'número de aciertos estimado por materia') + ', tu nivel de confianza y los temas exactos que debes reforzar.</p></div>';
    var agTemas = L.desempenoTemas(YO.historial), debiles = L.temasDebiles(agTemas, B.temas, 3, 2), conTemas = L.hayTemas(B), avance = conTemas ? L.avancePorSeccion(B, agTemas) : {};
    var it = cuentaDe('completo'), ie = cuentaDe('examen'), ic = cuentaDe('calentamiento');
    // Si el intento de este dispositivo ya se cerró en otro, se descarta aquí. Con la copia vieja de la cuenta NO: todavía no trae
    // el simulacro recién abierto y al recargar la página se borraban las respuestas (dic 2026)
    if (!YO_VIEJO && run && esIntento(run.modo) && (!cuentaDe(run.modo).abierto || cuentaDe(run.modo).abierto.id !== run.intento)) { run = null; guardar(K_RUN, null); }
    limpiarApartes();
    var retomar = retomarHTML();
    var caR = calTotales().reactivos, caM = calTotales().minutos, exR = exTotales().reactivos, exM = exTotales().minutos;
    // Una tarjeta por nivel: arriba el nivel y cuántos le quedan; abajo qué es y cuánto dura. Si se le acaban y se
    // pueden comprar más, la compra va pegada a la misma tarjeta.
    var nivel = function (o) {
      var c = o.cuenta, quedan = c.ilimitado ? 'Sin límite' : c.disponibles ? 'Te ' + (c.disponibles === 1 ? 'queda 1' : 'quedan ' + c.disponibles) + ' de ' + c.incluidos : 'Ya los usaste';
      var pie = o.extra && !c.ilimitado && !c.disponibles ? '<div class="sim-nivel-pie' + (c.disponibles ? '' : ' agotado') + '"><span>' + (c.disponibles ? '¿Quieres más?' : 'Puedes comprar otro') + '</span><button class="btn ' + (c.disponibles ? 'blanco' : 'acento') + ' chico" type="button" id="' + o.id + '">Comprar 1 · ' + precio(o.extra.precio_centavos) + '</button></div>' : '';
      return '<div class="sim-nivel' + (pie ? ' con-pie' : '') + '"><button class="sim-op sim-op-grande sim-op-nivel ' + o.clase + '" data-modo="' + o.modo + '"><span class="sim-op-t">' +
        '<span class="sim-nivel-cab"><span class="sim-op-tag ' + o.tag + '">' + o.n + '</span><span class="sim-nivel-q' + (c.ilimitado ? ' sin' : c.disponibles ? '' : ' cero') + '">' + quedan + '</span></span>' +
        '<b>' + o.titulo + '</b><small class="sim-nivel-que">' + o.que + '</small><small class="sim-nivel-d">' + o.datos + '</small></span><span class="sim-op-f">' + FL + '</span></button>' + pie + '</div>';
    };
    var tutorEx = ie.tutorSiguiente || (ie.abierto && ie.abierto.tutor);
    var hayCal = !!(B.calentamiento || infoArea()), hayExamen = !!(B.examen || infoArea());
    // UNAM: el examen se arma con la distribución del área (cambia el peso de cada materia)
    var AT = CFG.areaTexto || {}, selArea = areas() ? '<div class="sim-card sim-area"><span class="etiqueta">' + esc(AT.titulo || 'Tu área') + '</span><p class="sim-nota">' + esc(AT.nota || 'El examen y los simulacros se arman con las materias y el peso de tu área.') + '</p><div class="sim-area-ops" role="radiogroup" aria-label="' + esc(AT.titulo || 'Elige tu área') + '">' +
      areas().map(function (a) { return '<button type="button" class="sim-chip-area' + (a.id === areaActual() ? ' sel' : '') + '" role="radio" aria-checked="' + (a.id === areaActual()) + '" data-area="' + a.id + '">' + (/^\d+$/.test(a.id) ? '<b>Área ' + a.id + '</b><small>' + esc(a.corto) + '</small>' : '<b>' + esc(a.corto) + '</b>') + '</button>'; }).join('') + '</div></div>' : '';
    // Computadora: dos columnas (practicar a la izquierda; tu estado, meta y banco a la derecha).
    // Celular: una sola columna; el orden lo dan las clases o-* (las columnas se vuelven display: contents).
    // Inicio calmado (dic 2026): una tira de datos, tu siguiente lección en grande, los simulacros y lo demás plegado.
    var acc = function (id, t, sub, cuerpo, abierto) {
      var ab = HOY_ABIERTO[id] != null ? HOY_ABIERTO[id] : abierto;
      return '<details class="sim-acc-i" id="' + id + '"' + (ab ? ' open' : '') + '><summary>' + icono({ 'acc-meta': 'estrella', 'acc-res': 'trofeo', 'acc-est': 'calendario', 'acc-avisos': 'rayo', 'acc-tuyo': 'hoja' }[id]) + '<span class="sim-acc-t"><b>' + t + '</b>' + (sub ? '<small>' + sub + '</small>' : '') + '</span><i aria-hidden="true">' + FL + '</i></summary><div class="sim-acc-c">' + cuerpo + '</div></details>';
    };
    h(
      '<div class="sim-hoy">' + statsHTML() + retomar + examenCercaHTML() +
      '<div class="sim-hoy-i">' +
      (function () { var se = puedePracticar() && conTemas ? seccionesHTML() : ''; return (puedePracticar() && conTemas ? rutaHeroHTML() : '') + (se || (puedePracticar() && conTemas ? materiasHTML() : '')) + preparacionHTML(); })() +
      '<section class="sim-bloque"><h2>Simulacros</h2>' + selArea +
        (!puedePracticar() ? tarjetaPlan('practica', 'Llega al examen con práctica de sobra') : '') +
        (puedePracticar() && hayCal ? nivel({ modo: 'calentamiento', clase: '', tag: 'n1', n: 'Nivel 1', cuenta: ic, titulo: 'Calentamiento', que: 'Para agarrar ritmo con preguntas básicas e intermedias.', datos: caR + ' preguntas · ' + caM + ' min · con tutor' }) : '') +
        (puedePracticar() ? nivel({ modo: 'completo', clase: '', tag: 'n2', n: 'Nivel 2', cuenta: it, extra: YO.intentoExtra, id: 'b-comprar', titulo: 'Medio', que: 'Más corto que el examen, con casi todas las preguntas difíciles.', datos: totalR + ' preguntas · ' + totalM + ' min · con tutor' }) : '') +
        (hayExamen && !tieneExamen() ? tarjetaPlan('completo', 'Cuando estés listo, mídete con el examen real') : '') +
        (hayExamen && tieneExamen() ? nivel({ modo: 'examen', clase: 'sim-op-examen', tag: 'n3', n: 'Nivel 3', cuenta: ie, extra: YO.examenExtra, id: 'b-comprar-ex', titulo: 'Examen ' + esc(CFG.examen) + ' completo',
          que: (infoArea() ? 'Igual que el examen: las materias de tu área con su peso y su tiempo.' : 'Igual que el examen: las ' + B.examen.length + (esPAA() ? ' secciones' : ' materias') + ' con su tiempo y su dificultad.') + (tutorEx ? ' El primero trae pistas del tutor; el segundo va sin pistas, como el día del examen.' : ' Sin pistas: la revisión va al final.'),
          datos: exR + ' preguntas · ' + horas(exM) }) : '') +
      (puedePracticar() && !conTemas ? '<div class="sim-secs">' + B.secciones.map(function (s) {
        return '<button class="sim-op" data-modo="seccion" data-sec="' + s.id + '"><span class="sim-punto s-' + s.color + '"></span><span class="sim-op-t"><b>' + esc(s.nombre) + '</b><small>' + s.reactivos + ' reactivos · ' + s.minutos + ' min</small></span><span class="sim-op-f">' + FL + '</span></button>';
      }).join('') + '</div>' : '') +
        (puedePracticar() && debiles.length ? '<button class="sim-op sim-op-practica" data-modo="practica" data-temas="' + debiles.map(function (t) { return t.id; }).join(',') + '"><span class="sim-op-i">' + ICONO.foco + '</span><span class="sim-op-t"><b>Practicar mis temas débiles</b><small>' + esc(debiles.map(function (t) { return t.nombre; }).join(' · ')) + '</small></span><span class="sim-op-f">' + FL + '</span></button>' : '') +
      '</section>' +
      '</div>' +
      // Celular: el ranking va justo después de tu lección (lo acomoda el CSS). Compu: columna derecha.
      '<div class="sim-hoy-l"><div id="liga-caja" class="sim-liga-caja">' + ligaCajaHTML(LUGAR) + '</div><div id="av-tarjeta"></div>' +
      '<section class="sim-bloque sim-bloque-mas"><h2>Tu examen y tu plan</h2>' +
        acc('acc-meta', esPAA() ? 'Tu universidad y tu meta' : 'Tu meta de aciertos', esPAA() ? (uniInfo() ? esc(uniInfo().nombre) + ' · ' + m + ' por sección' : 'Elige tu universidad') : m + ' de ' + CFG.examenReactivos,
          (esPAA() ? '<div class="sim-meta' + (unis().length && !uniId() ? ' sim-meta-pend' : '') + '">' + uniHTML() + '<span class="etiqueta">Tu meta por sección</span><div class="sim-meta-v"><b class="num" id="meta-v">' + m + '</b><small>de 800 por sección</small></div>' +
            '<input type="range" id="meta" min="400" max="800" step="10" value="' + m + '" aria-label="Meta de puntaje por sección (200 a 800)">' +
            '<p class="sim-nota" id="meta-nota">' + metaNota(m) + '</p>' + becasHTML() + combinacionesHTML(m * 2) + tablaConversionHTML() + '</div>'
          : '<div class="sim-meta"><span class="etiqueta">Tu meta de aciertos</span><div class="sim-meta-v"><b class="num" id="meta-v">' + m + '</b><small>de ' + CFG.examenReactivos + '</small></div>' +
            '<input type="range" id="meta" min="' + CFG.meta.min + '" max="' + CFG.meta.max + '" step="' + CFG.meta.paso + '" value="' + m + '" aria-label="Meta de aciertos (de ' + CFG.examenReactivos + ')">' +
            '<p class="sim-nota">' + esc(CFG.metaNota || 'Se entra por número de aciertos hasta llenar el cupo de cada carrera. Revisa los aciertos de concursos anteriores de la tuya y ponlos aquí.') + '</p></div>'), false) +
        acc('acc-res', u ? 'Tu último resultado' : 'Tu punto de partida', u ? '' : 'Haz tu primer simulacro', resumen + historial()) +
        acc('acc-est', 'Tu plan de estudio', tieneEstudio() ? 'Recordatorios y apuntes' : 'Con el plan Completo', '<div id="est-card" class="sim-est-caja">' + tarjetaEstudio() + '</div>') +
        acc('acc-avisos', 'Avisos de tu racha', 'Que tu lobito te avise', '<div id="av-caja" class="sim-av-caja"><p class="sim-nota">Cargando…</p></div>') +
        acc('acc-tuyo', 'Tu simulador', 'Lo que incluye tu plan', '<div id="tuyo-card">' + tarjetaTuyo() + '</div>') +
        '<div id="mis-sims"></div>' +
        '<div id="hoy-resena"></div>' +
      '</section></div></div>'
    );
    app.querySelectorAll('[data-area]').forEach(function (b) { b.onclick = function () { guardar(K_AREA, b.dataset.area); inicio(); }; });
    app.querySelectorAll('.sim-acc-i').forEach(function (d) { d.addEventListener('toggle', function () { HOY_ABIERTO[d.id] = d.open; }); });
    var hl = document.getElementById('b-hoy-leccion'); if (hl) hl.onclick = function () { practicarTemas([hl.dataset.leccion], 5); };
    app.querySelectorAll('[data-libre]').forEach(function (b) { b.onclick = function () { practicaLibre(b.dataset.libre); }; });
    app.querySelectorAll('.sim-mat[data-leccion]').forEach(function (b) { b.onclick = function () { practicarTemas([b.dataset.leccion], 5); }; });
    var bp = document.getElementById('b-prep'); if (bp) bp.onclick = function () { var pr = bp.dataset.temas ? bp.dataset.temas.split(',') : L.preparacion({ historial: YO.historial, reactivos: B.reactivos, examen: examenDist() }).prioridad.map(function (t) { return t.id; }).filter(function (id) { return B.temas[id]; }); if (pr.length) practicarTemas(pr, 10); };
    // La invitación a reseñar baja al final del inicio (arriba solo estorbaba)
    var rs = document.querySelector('body > .sim-resena, .sim-resena:not(#hoy-resena .sim-resena)'), hrs = document.getElementById('hoy-resena');
    if (rs && hrs) hrs.appendChild(rs.cloneNode(true));
    var r = document.getElementById('meta');
    r.oninput = function () { document.getElementById('meta-v').textContent = r.value; var n = document.getElementById('meta-nota'); if (n && esPAA()) n.innerHTML = metaNota(Number(r.value)); };
    r.onchange = function () { guardar(K_META, Number(r.value)); repintar('meta'); };
    app.querySelectorAll('[data-uni]').forEach(function (b) { b.onclick = function () { guardar(K_UNI, b.dataset.uni); repintar('[data-uni="' + b.dataset.uni + '"]'); }; });
    var um = document.getElementById('uni-meta'); if (um) um.onclick = function () { guardar(K_META, uniInfo().metaSeccion); repintar('meta'); };
    // «Usar 1,360»: la meta del total se guarda como meta por sección (la mitad)
    app.querySelectorAll('[data-meta-total]').forEach(function (b) { b.onclick = function () { guardar(K_META, Number(b.dataset.metaTotal) / 2); repintar('meta'); }; });
    var bt = document.getElementById('b-temas'); if (bt) bt.onclick = function () { if (bt.dataset.sec) CAM.sec = bt.dataset.sec; camino(); };
    conectarGrafica();
    app.querySelectorAll('[data-modo]').forEach(function (b) {
      b.onclick = function () {
        var it = esIntento(b.dataset.modo);
        if (it && cuentaDe(b.dataset.modo).abierto) return retomarIntento(b.dataset.modo);
        if (!dejarLibre()) return;
        empezar(b.dataset.modo, b.dataset.modo === 'practica' ? b.dataset.temas.split(',') : b.dataset.sec);
      };
    });
    conectarRetomar();
    var bc = document.getElementById('b-comprar'); if (bc) bc.onclick = function () { comprar('completo'); };
    var bce = document.getElementById('b-comprar-ex'); if (bce) bce.onclick = function () { comprar('examen'); };
    app.querySelectorAll('[data-plan]').forEach(function (b) { b.onclick = function () { comprarPlan(b.dataset.plan); }; });
    app.querySelectorAll('[data-hist]').forEach(function (b) { b.onclick = function () { reporte(YO.historial[Number(b.dataset.hist)], true); }; });
    conectarEstudio();
    conectarTuyo();
    conectarManada();
    conectarAvisos();
    precargarManada();
    pintarMisSims();
    pintarLugar();
    try { sessionStorage.setItem('vk_foto_' + APP, app.innerHTML); } catch (e) { }
    guardarYo();
    if (!tourVisto && !leer(K_TOUR)) { tourVisto = true; setTimeout(function () { if (document.querySelector('.sim-hoy')) recorrido(); }, 700); }
  }
  // Vuelve a pintar el inicio sin perder el lugar en la página (al cambiar meta o universidad) y deja el foco donde estaba
  function repintar(foco) {
    var y = window.scrollY; inicio(); window.scrollTo(0, y);
    var x = foco && (document.getElementById(foco) || document.querySelector(foco)); if (x) x.focus({ preventScroll: true });
  }
  // «¿A qué universidad quieres entrar?»: cómo califica cada una (datos verificados de paa-universidades.js, con su fuente)
  function uniHTML() {
    if (!unis().length) return '';
    var id = uniId(), u = uniInfo();
    var ops = unis().map(function (x) { return { id: x.id, nombre: x.nombre }; }).concat([{ id: 'otra', nombre: 'Otra o aún no sé' }]);
    var det = '';
    if (u) det = '<div class="sim-uni-det"><p><b>Cómo usa la PAA:</b> ' + esc(u.explica) + '</p>' +
      (u.sinMinimo && !/no publica/.test(u.explica) ? '<p class="sim-uni-aviso">No publica un puntaje mínimo; revisa su convocatoria.</p>' : '') +
      // La fuente completa vive en el título del enlace (al pasar el mouse) para no llenar la tarjeta de texto
      '<p class="sim-nota sim-fuente"><a href="' + esc(u.fuente.url) + '" target="_blank" rel="noopener" title="' + esc(u.fuente.nombre + ' (' + u.cita + '), revisada el ' + u.verificado) + '">Fuente oficial</a> · <a href="' + esc(u.pagina) + '" target="_blank" rel="noopener">Más sobre ' + esc(u.art + ' ' + u.nombre) + '</a></p>' +
      (u.metaSeccion && meta() !== u.metaSeccion ? '<button class="btn blanco chico" id="uni-meta" type="button">Usar ' + u.metaSeccion + ' como mi meta por sección</button>' : '') + '</div>';
    else if (id === 'otra') det = '<div class="sim-uni-det"><p>Verás tu puntaje en la escala del College Board: cada parte de la PAA va de 200 a 800. Cada universidad lo usa distinto; revisa su convocatoria.</p></div>';
    return '<div class="sim-uni"><span class="etiqueta" id="uni-t">Tu universidad</span><h3>¿A qué universidad quieres entrar?</h3>' +
      (id ? '' : '<p class="sim-nota">Así te mostramos tu puntaje como lo usa esa universidad (no todas califican igual).</p>') +
      '<div class="sim-uni-ops" role="radiogroup" aria-labelledby="uni-t">' + ops.map(function (o) {
        return '<button type="button" class="sim-chip-uni' + (o.id === id ? ' sel' : '') + '" role="radio" aria-checked="' + (o.id === id) + '" data-uni="' + o.id + '">' + esc(o.nombre) + '</button>';
      }).join('') + '</div>' + det + '</div>';
  }
  // ---------- tabla de conversión y meta de beca (PAA) ----------
  // Meta del total (de 1,600): la de la universidad si publica una referencia de beca, o tu meta por sección × 2
  // La meta la pone el estudiante (por sección, de 200 a 800); su total es el doble. Las becas solo son referencias para elegirla.
  function metaTotal() { return meta() * 2; }
  function becasCon(total) { return (CFG.becas || []).filter(function (b) { return b.paa === total; }); }
  // «Líderes del Mañana y Fundación Zaber»
  function textoBecas(bs) { var n = bs.map(function (b) { return b.nombre; }); return n.length > 1 ? n.slice(0, -1).join(', ') + ' y ' + n[n.length - 1] : n[0]; }
  function becasHTML() {
    var bs = CFG.becas || []; if (!bs.length) return '';
    var mt = metaTotal();
    return '<div class="sim-becas"><span class="etiqueta">¿Vas por una beca del 100 %?</span>' +
      '<p class="sim-nota">El puntaje es el mínimo <b>para postularte</b>; también piden promedio, ensayo y entrevista.</p>' +
      '<ul class="sim-becas-l">' + bs.map(function (b) {
        var sel = b.paa === mt;
        return '<li><span><b>' + esc(b.nombre) + '</b><small>' + esc(b.donde) + ' · PAA ' + esc(b.paaTexto || L.miles(b.paa)) + ' · promedio ' + b.promedio + '+ · <a href="' + esc(b.pagina) + '" target="_blank" rel="noopener">requisitos</a></small></span>' +
          (sel ? '<span class="sim-becas-sel">Tu meta</span>' : '<button type="button" class="btn blanco chico" data-meta-total="' + b.paa + '">Usar ' + L.miles(b.paa) + '</button>') + '</li>';
      }).join('') + '</ul></div>';
  }
  function tablaConversionHTML() {
    var fila = function (a, b) { return '<tr><td class="num">' + a + '</td><td class="num">' + b + '</td></tr>'; };
    var col = function (titulo, tabla) {
      var filas = ''; for (var i = tabla.length - 1; i >= 1; i--) filas += fila(i, tabla[i]);
      return '<div><b>' + titulo + '</b><table class="sim-tabla-c"><thead><tr><th>Aciertos</th><th>Puntaje</th></tr></thead><tbody>' + filas + '</tbody></table></div>';
    };
    return '<details class="sim-conv"><summary>Tabla de conversión de aciertos a puntaje PAA</summary>' +
      '<p class="sim-nota">Así pasan tus aciertos a la escala de 200 a 800 en cada parte: Lectura y Redacción sobre 70 reactivos y Matemáticas sobre 55 (el examen completo del simulador trae esos mismos). Tu total es la suma de las dos, de 400 a 1,600. Es una tabla de referencia que usan los cursos de preparación, no la oficial del College Board.</p>' +
      '<div class="sim-conv-g">' + col('Lectura y Redacción', L.TABLA_LR) + col('Matemáticas', L.TABLA_M) + '</div></details>';
  }
  // Combinaciones mínimas de aciertos para una meta del total
  function combinacionesHTML(metaT) {
    var cs = L.combinacionesMeta(metaT); if (!cs.length) return '';
    return '<details class="sim-conv"><summary>¿Cuántos aciertos necesitas como mínimo para ' + L.miles(metaT) + '?</summary>' +
      '<p class="sim-nota">Cada fila es una forma de llegar: si sacas esos aciertos en Matemáticas, necesitas al menos esos en Lectura y Redacción.</p>' +
      '<table class="sim-tabla-c ancha"><thead><tr><th>Matemáticas (de 55)</th><th>Lectura y Redacción (de 70)</th><th>Total</th></tr></thead><tbody>' +
      cs.map(function (c) { return '<tr><td class="num">' + c.mate + '</td><td class="num">' + c.lr + '</td><td class="num">' + L.miles(c.total) + '</td></tr>'; }).join('') + '</tbody></table></details>';
  }
  // En el reporte: tus aciertos en tamaño de examen real, tu total y cuánto te falta para la meta (o la beca)
  function metaTotalHTML(res) {
    if (!esPAA()) return '';
    var p = L.partesPAA(res.secciones); if (!p || p.aciertosLR == null) return '';
    var mt = metaTotal(), f = L.faltanParaMeta(mt, p.aciertosLR, p.aciertosMate), bs = becasCon(mt);
    var msg = !f ? '' : f.alcanza ? '<p class="sim-beca-ok">¡Alcanzas tu meta de ' + L.miles(mt) + '!' + (p.total > mt ? ' Vas ' + (p.total - mt) + ' puntos arriba.' : '') + ' Sostenlo en el examen completo.</p>'
      : '<p class="sim-beca-no">Te ' + (f.faltan === 1 ? 'falta <b>1 acierto</b>' : 'faltan <b>' + f.faltan + ' aciertos</b>') + ' para tu meta de ' + L.miles(mt) + '. Por ejemplo: ' + f.lr + ' en Lectura y Redacción y ' + f.mate + ' en Matemáticas.</p>';
    // Si su meta es el mínimo de una beca, se aclara que es para postularse, no para ganarla
    if (bs.length) msg += '<p class="sim-nota">' + L.miles(mt) + ' es el mínimo de PAA que pide' + (bs.length > 1 ? 'n ' : ' ') + esc(textoBecas(bs)) + ' para postularte; la beca la decide su comité con todo tu expediente.</p>';
    var esc_ = res.secciones.some(function (s) { var x = L.parteDeSeccion(s.id); return x && s.total !== (x === 'mate' ? 55 : s.id === 'lectura' ? 45 : 25); });
    return '<div class="sim-beca"><span class="etiqueta">Tu total PAA</span>' +
      '<p class="sim-beca-t"><span>Lectura y Redacción <b class="num">' + p.aciertosLR + '</b>/70 → <b class="num">' + p.verbal + '</b></span><span>Matemáticas <b class="num">' + p.aciertosMate + '</b>/55 → <b class="num">' + p.mate + '</b></span><span>Total <b class="num">' + L.miles(p.total) + '</b> de 1,600</span></p>' +
      msg + (esc_ ? '<p class="sim-nota">Este simulacro es más corto que el examen: tus aciertos se llevaron al tamaño del examen real (70 y 55).</p>' : '') + '</div>';
  }
  function metaNota(m) {
    var u = uniInfo();
    if (u && u.escala === 'total') return 'Total para ' + esc(laUni(u)) + ': <b>' + L.miles(L.metaEnEscala(m, u)) + '</b> de 1,600' + (u.minimos ? ' (mínimo ' + L.miles(u.minimos.total) + ')' : '') + '.';
    return 'Cada sección va de 200 a 800.' + (u ? '' : ' Ajústalo al puntaje que pide tu universidad.');
  }
  // Puntaje de un resultado como lo ve su universidad: { html corto, detalle } (o null si no aplica)
  function laUni(u) { return u.art + ' ' + u.nombre; }
  function puntajeUniHTML(res) {
    var u = uniInfo(); if (!u || !esPAA()) return null;
    var p = L.puntajeUni(res, u); if (!p) return null;
    if (p.escala === 'total') {
      var c = L.cumpleMinimos(p.partes, u);
      return { corto: 'Para ' + esc(laUni(u)) + ': <b class="num">' + L.miles(p.valor) + '</b> de 1,600',
        detalle: 'Lectura y Redacción ' + p.partes.verbal + ' + Matemáticas ' + p.partes.mate + ' = <b>' + L.miles(p.valor) + '</b> de 1,600' +
          (c ? (c.todo ? ' · <span class="sim-si">cumple los mínimos de ' + esc(laUni(u)) + '</span>' : ' · <span class="sim-no">abajo del mínimo de ' + esc(laUni(u)) + ' (' + L.miles(u.minimos.total) + ' total, ' + u.minimos.verbal + ' por parte)</span>') : u.ref ? ' · referencia: ' + esc(u.ref.texto) + ' ' + L.miles(u.ref.valor) : '') };
    }
    return { corto: 'Escala del College Board (200 a 800)', detalle: 'Escala del College Board (200 a 800). Esta universidad no publica un puntaje mínimo; revisa su convocatoria.' };
  }

  // ---------- «Tu simulador»: qué compró, hasta cuándo, qué incluye y cómo sacarle provecho ----------
  function nombrePlan() {
    var p = plan();
    if (p.paquete || (p.practica && p.examen)) return 'Plan Completo';
    if (p.practica) return 'Plan Práctica';
    if (p.examen) return 'Plan Examen';
    return 'Tu simulador';
  }
  function venceTxt() { try { return new Date(YO.vence).toLocaleDateString('es-MX', { day: 'numeric', month: 'long', year: 'numeric' }); } catch (e) { return ''; } }
  // El plan que le falta para tener todo (Completo = práctica + examen); null si ya lo tiene o si es la compra de antes
  function planQueFalta() { var p = plan(); if (p.legado && !p.practica) return null; return !puedePracticar() ? 'practica' : !tieneExamen() ? 'completo' : null; }
  function tarjetaTuyo() {
    var ie = cuentaDe('examen'), est = tieneEstudio(), hayVid = !!YO.videos;
    var f = [
      { si: puedePracticar(), t: 'Simulacros con tutor', d: plan().practica ? 'Calentamiento y Medio, sin límite' : 'Calentamiento y Medio' },
      { si: tieneExamen(), t: 'Examen completo', d: tieneExamen() ? (ie.incluidos === 1 ? '1 incluido' : ie.incluidos + ' incluidos') + ', como el día del examen' : 'Como el día del examen' },
      { si: puedePracticar(), t: 'Práctica por temas', d: 'Sin cronómetro y sin gastar intentos' },
      hayVid ? { si: est, t: 'Videos de cada tema', d: 'Explicados como en el pizarrón' } : null,
      { si: est, t: 'Plan de estudio', d: 'Hasta tu examen, con recordatorios' },
      { si: est, t: 'Apuntes y app', d: 'Tus notas y el simulador en tu celular' },
    ].filter(Boolean);
    var falta = planQueFalta(), o = falta && (YO.ofertas || {})[falta], bloqueadas = f.some(function (x) { return !x.si; });
    var pasos = [
      ['Mide tu punto de partida', 'Haz un Calentamiento o un Medio: te decimos tu puntaje estimado y los temas que más te cuestan.'],
      ['Refuerza lo que te cuesta', est ? 'Arma tu plan de estudio y practica tus temas débiles con el tutor y los videos.' : 'Practica tus temas débiles con el tutor, sin cronómetro y sin gastar intentos.'],
      ['Mídete como el día del examen', 'Cuando estés cerca de tu meta, haz el examen completo con el tiempo y la dificultad reales.'],
    ];
    var abierta = !leer(K_GUIA);
    return '<div class="sim-card sim-tuyo"><div class="sim-tuyo-cab"><div><span class="etiqueta">Tu simulador</span><h2>' + esc(nombrePlan()) + '</h2></div>' +
      (YO.vence ? '<p class="sim-tuyo-vence">Acceso hasta el <b>' + esc(venceTxt()) + '</b><br>en hasta 2 dispositivos</p>' : '') + '</div>' +
      '<ul class="sim-tuyo-f">' + f.map(function (x) {
        return '<li class="' + (x.si ? 'si' : 'no') + '"><span class="sim-tuyo-i" aria-hidden="true">' + (x.si ? ICONO.ok : ICONO.candado) + '</span><span><b>' + x.t + '</b><small>' + (x.si ? x.d : 'Con el plan Completo') + '</small></span></li>';
      }).join('') + '</ul>' +
      (bloqueadas && o ? '<div class="sim-tuyo-up"><span>Desbloquea lo que te falta y ten todo el simulador.</span><button class="btn tinta chico" type="button" data-plan="' + falta + '">Desbloquear · ' + precio(o.precio_centavos) + '</button></div>' : '') +
      '<details class="sim-tuyo-guia"' + (abierta ? ' open' : '') + '><summary>Cómo sacarle provecho en 3 pasos</summary><ol>' + pasos.map(function (p) { return '<li><b>' + p[0] + '</b><span>' + p[1] + '</span></li>'; }).join('') + '</ol></details></div>';
  }
  function conectarTuyo() {
    var c = document.getElementById('tuyo-card'); if (!c) return;
    c.querySelectorAll('[data-plan]').forEach(function (b) { b.onclick = function () { comprarPlan(b.dataset.plan); }; });
    var g = c.querySelector('.sim-tuyo-guia'); if (g) g.addEventListener('toggle', function () { if (!g.open) guardar(K_GUIA, 1); });
    // La primera vez se ve abierta; a partir de la siguiente visita, cerrada
    if (!leer(K_GUIA)) guardar(K_GUIA, 1);
  }

  // ---------- Recomienda y gana (Puntos Vorka): su liga para este simulador, sus puntos y su nivel ----------
  var PUNTOS = null, PUNTOS_CARGANDO = null;
  function mensajeReco(liga) { return 'Me está sirviendo mucho el ' + (CFG.examen ? 'Simulador ' + CFG.examen : 'simulador') + ' de Vorka para preparar mi examen: simulacros con tiempo real y un tutor que te explica si fallas. Con mi liga tienes ' + ((PUNTOS && PUNTOS.pct_referido) || 5) + ' % de descuento: ' + liga; }
  function recoHTML(d) {
    var pr = (d && d.pct_referido) || 5, pmin = (d && d.pct_min) || 10, pmax = (d && d.pct_max) || 30;
    var cab = '<span class="etiqueta">Recomienda y gana</span><h3>Gana puntos por cada amigo que lo compre</h3>' +
      '<p>Comparte tu liga: tu amigo tiene <b>' + pr + ' % de descuento</b> y tú ganas <b>del ' + pmin + ' % al ' + pmax + ' %</b> de lo que pague en puntos (1 punto = $1) para comprar en la tienda Vorka.</p>';
    if (!d) return '<div class="sim-card sim-reco">' + cab + '<p class="sim-nota">Cargando tu liga…</p></div>';
    if (!d.activa) return '<div class="sim-card sim-reco">' + cab + '<div class="botones"><button class="btn tinta" type="button" id="reco-activar">Obtener mi liga ' + FL + '</button></div>' +
      '<p class="sim-nota">Es gratis. Se crea tu cuenta de Puntos Vorka con este correo y aceptas las <a href="/legal/terminos/#puntos" target="_blank" rel="noopener">condiciones del programa</a>.</p></div>';
    var wa = 'https://wa.me/?text=' + encodeURIComponent(mensajeReco(d.liga));
    return '<div class="sim-card sim-reco">' + cab +
      '<div class="sim-reco-liga"><code id="reco-liga">' + esc(d.liga) + '</code><button class="btn blanco chico" type="button" id="reco-copiar">Copiar</button></div>' +
      '<div class="botones"><a class="btn tinta chico" href="' + esc(wa) + '" target="_blank" rel="noopener">Compartir por WhatsApp</a>' +
      (navigator.share ? '<button class="btn blanco chico" type="button" id="reco-compartir">Más opciones</button>' : '') + '</div>' +
      '<div class="sim-reco-pts"><div><b class="num">' + (d.disponibles || 0) + '</b><span>puntos para usar en la tienda</span></div><div><b>' + esc(d.nivel) + ' · ' + d.pct + ' %</b><span>' +
        (d.siguiente ? 'Te ' + (d.siguiente.faltan === 1 ? 'falta 1 venta' : 'faltan ' + d.siguiente.faltan + ' ventas') + ' para ' + esc(d.siguiente.nombre) + ' (' + d.siguiente.pct + ' %)' : 'El nivel más alto') + '</span></div></div>' +
      '<a class="sim-link" href="/tienda/cuenta/" target="_blank" rel="noopener">Ver mis puntos y en qué usarlos</a></div>';
  }
  function cargarPuntos(crear) {
    if (PUNTOS && !crear) return Promise.resolve(PUNTOS);
    if (PUNTOS_CARGANDO && !crear) return PUNTOS_CARGANDO;
    PUNTOS_CARGANDO = api('puntos', crear ? { method: 'POST', body: '{}' } : undefined).then(function (d) { PUNTOS = d; return d; });
    return PUNTOS_CARGANDO;
  }
  function conectarReco() {
    var caja = document.getElementById('reco-caja'); if (!caja) return;
    var pinta = function () { var c = document.getElementById('reco-caja'); if (c) { c.innerHTML = recoHTML(PUNTOS); conectarReco(); } };
    if (!PUNTOS) { cargarPuntos().then(pinta, function () { PUNTOS = { activa: false }; pinta(); }); return; }
    var ba = document.getElementById('reco-activar');
    if (ba) ba.onclick = function () { ba.disabled = true; ba.textContent = 'Creando tu liga…'; cargarPuntos(true).then(pinta, function (er) { ba.disabled = false; ba.innerHTML = 'Obtener mi liga ' + FL; alert(er.message || 'No pudimos crear tu liga. Intenta de nuevo.'); }); };
    var bc = document.getElementById('reco-copiar');
    if (bc) bc.onclick = function () {
      var ok = function () { bc.textContent = '¡Copiada!'; setTimeout(function () { bc.textContent = 'Copiar'; }, 1800); };
      var aMano = function () { var r = document.createRange(); r.selectNodeContents(document.getElementById('reco-liga')); var s = getSelection(); s.removeAllRanges(); s.addRange(r); };
      try { navigator.clipboard.writeText(PUNTOS.liga).then(ok, aMano); } catch (e) { aMano(); }
    };
    var bs = document.getElementById('reco-compartir');
    if (bs) bs.onclick = function () { navigator.share({ title: 'Simulador ' + (CFG.examen || ''), text: mensajeReco(PUNTOS.liga) }).catch(function () { }); };
  }

  // ---------- Mi perfil: su cuenta, sus puntos, su progreso y el resto del ecosistema Vorka ----------
  // Se abre con el círculo de la barra (o #perfil). Atrás del celular regresa al inicio.
  var WA_SOPORTE = 'https://wa.me/528117804869';
  // Apariencia: Automático (sigue al celular), Claro u Oscuro. tema.js (en el <head>) guarda la elección y la aplica.
  var TEMA_OPS = [
    ['auto', 'Automático', '<rect x="3" y="4.5" width="18" height="12" rx="2"/><path d="M8.5 20h7M12 16.5V20"/>'],
    ['claro', 'Claro', '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M4.6 4.6l1.4 1.4M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4 6 18M18 6l1.4-1.4"/>'],
    ['oscuro', 'Oscuro', '<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z"/>']
  ];
  function temaHTML() {
    var p = window.vorkaTema ? window.vorkaTema.pref() : 'auto';
    return '<div class="sim-tema" role="radiogroup" aria-label="Apariencia">' + TEMA_OPS.map(function (o) {
      return '<button type="button" role="radio" data-tema-op="' + o[0] + '" aria-checked="' + (p === o[0]) + '"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + o[2] + '</svg><span>' + o[1] + '</span></button>';
    }).join('') + '</div>';
  }
  function perfil(push) {
    detenerReloj(); pintarBarra();
    if (push !== false && location.hash !== '#perfil') try { history.pushState({ v: 'perfil' }, '', '#perfil'); } catch (e) { }
    var nombre = YO.nombre || SIM.nombre || '', d = diasPractica(), ra = L.racha(d, hoy()), lg = L.logros(YO.historial, d, meta()), ok = lg.filter(function (x) { return x.ok; }).length;
    var fila = function (o) {
      var a = o.href ? '<a class="sim-pf-fila" href="' + esc(o.href) + '"' + (o.ext ? ' target="_blank" rel="noopener"' : '') + '>' : '<button class="sim-pf-fila" type="button" id="' + o.id + '">';
      return a + o.i + '<span class="sim-pf-t"><b>' + o.t + '</b>' + (o.s ? '<small>' + o.s + '</small>' : '') + '</span>' +
        (o.v ? '<span class="sim-pf-v">' + o.v + '</span>' : '') + '<span class="sim-pf-f" aria-hidden="true">' + (o.ext ? '↗' : '›') + '</span>' + (o.href ? '</a>' : '</button>');
    };
    // Productos de Vorka: la «V» de la marca en el color de cada uno (los mismos de sus portadas, marca-producto.js)
    var eco = [
      { href: RUTA + '/liga/', i: icono('rayo'), t: 'Liga semanal', s: 'Racha, misiones y ranking cada semana' },
      { href: RUTA + '/liga/comunidad/', i: icono('grupo'), t: 'Comunidad', s: 'Quién juega esta semana y retos 1 a 1' },
      { href: '/test-vocacional/', ext: 1, i: vk('#5B1F7A'), t: 'Test vocacional', s: 'Qué carreras van contigo' },
      { href: '/que-proyecto-social/', ext: 1, i: vk('#A8501F'), t: '¿Qué proyecto social hago?', s: 'Encuentra el tuyo; suma en tu solicitud' },
      { href: 'https://liderazgo.vorka.mx/', ext: 1, i: vk('#5B2A63'), t: 'Evaluación de liderazgo', s: 'Descubre tu estilo y cómo crecerlo' },
      { href: '/tienda/ruta-de-impacto/', ext: 1, i: vk('#4338CA'), t: 'Ruta de Impacto', s: 'Saca adelante tu proyecto con un tutor' },
      { href: '/learn/', ext: 1, i: vk('#6B2A85'), t: 'Vorka Learn', s: 'Guías y herramientas gratis' },
      { href: '/sparks/', ext: 1, i: vk('#141114'), t: 'Revista Sparks', s: 'Historias de jóvenes que ya están construyendo' },
    ];
    h('<section class="sim-pf">' +
      '<button type="button" class="sim-pf-volver" id="pf-volver"><span aria-hidden="true">‹</span> Inicio</button>' +
      // Celular: una columna. Compu: a la izquierda (fija) quién eres y tu cuenta; a la derecha recomendaciones y ecosistema.
      '<div class="sim-pf-grid"><aside class="sim-pf-lado">' +
      '<div class="sim-pf-hero"><div class="sim-pf-lobo">' + lobo('feliz') + '</div><div class="sim-pf-quien"><h1>' + esc(nombre || 'Tu perfil') + '</h1><p>' + esc(YO.email || '') + '</p>' +
        '<span class="sim-pf-plan">' + (nombrePlan() !== 'Tu simulador' ? esc(nombrePlan()) + ' · ' : '') + (venceTxt() ? 'Acceso hasta el ' + esc(venceTxt()) : '') + '</span></div></div>' +
      '<div class="sim-pf-stats"><div><b class="num">' + ra + '</b><span>' + (ra === 1 ? 'día' : 'días') + ' de racha</span></div><div><b class="num">' + ok + '</b><span>de ' + lg.length + ' logros</span></div><div><b class="num">' + L.miles(L.preguntasDe(YO.historial)) + '</b><span>preguntas</span></div></div>' +
      '<h2 class="sim-pf-h">Tu cuenta</h2><div class="sim-pf-lista" id="pf-cuenta">' +
        fila({ id: 'pf-nombre', i: icono('persona'), t: 'Tu nombre', s: 'Así te saluda el simulador y sales en la Liga', v: esc(nombre.split(' ')[0] || 'Agrégalo') }) +
        fila({ id: 'pf-lobo', i: '<span class="sim-pf-i sim-pf-lob">' + lobo('feliz') + '</span>', t: 'El vestidor', s: 'Gorros, lentes, bufandas, colores y nombre de tu lobito', v: esc(nombreLobo()) }) +
        fila({ id: 'pf-fecha', i: icono('calendario'), t: 'Fecha de tu examen', s: 'Para saber cuántos días te quedan', v: YO.fechaExamen ? esc(new Date(YO.fechaExamen + 'T12:00:00').toLocaleDateString('es-MX', { day: 'numeric', month: 'short' })) : 'Agrégala' }) +
        fila({ id: 'pf-logros', i: icono('trofeo'), t: 'Tus logros', v: ok + ' de ' + lg.length }) +
        fila({ href: '/tienda/cuenta/', ext: 1, i: vk('#6B2A85'), t: 'Mis compras y puntos', s: 'Tu cuenta de la tienda Vorka' }) +
      '</div>' +
      '<h2 class="sim-pf-h">Tus simuladores</h2><div class="sim-pf-lista" id="pf-sims"></div>' +
      '<h2 class="sim-pf-h">Apariencia</h2>' + temaHTML() +
      salirHTML('sim-pf-salir-compu') +
      '</aside><div class="sim-pf-cont">' +
      '<h2 class="sim-pf-h sim-pf-h1">Recomendado para ti</h2><div class="sim-pf-recos">' + claraHTML() + brindiHTML() + '</div>' +
      '<h2 class="sim-pf-h">Invita y gana</h2><div id="reco-caja">' + recoHTML(PUNTOS) + '</div>' + regaloHTML() +
      '<h2 class="sim-pf-h">Más de Vorka para ti</h2><div class="sim-pf-lista dos">' + eco.map(fila).join('') + '</div>' +
      '<h2 class="sim-pf-h">Ayuda</h2><div class="sim-pf-lista dos">' +
        fila({ id: 'pf-tour', i: icono('brujula'), t: 'Ver el recorrido', s: 'Cómo funciona el simulador, en un minuto' }) +
        fila({ href: WA_SOPORTE + '?text=' + encodeURIComponent('Hola Vorka, tengo una duda con mi ' + (CFG.examen ? 'Simulador ' + CFG.examen : 'simulador') + '.'), ext: 1, i: icono('chat'), t: 'Escríbenos por WhatsApp', s: 'Dudas con tu cuenta, tu acceso o tus pagos' }) +
        fila({ href: RUTA + '/resena', i: icono('estrella'), t: 'Deja tu reseña', s: 'Y te regalamos 20 % en otro producto' }) +
        fila({ href: '/legal/terminos/', ext: 1, i: icono('hoja'), t: 'Términos' }) +
        fila({ href: '/privacidad/', ext: 1, i: icono('candado'), t: 'Aviso de privacidad' }) +
      '</div>' +
      salirHTML('sim-pf-salir-cel') +
      '</div></div></section>');
    document.getElementById('pf-volver').onclick = function () { if (history.state && history.state.v === 'perfil') history.back(); else { try { history.replaceState(null, '', RUTA + '/'); } catch (e) { } inicio(); } };
    [].forEach.call(document.querySelectorAll('.pf-salir'), function (b) { b.onclick = salir; });
    document.getElementById('pf-lobo').onclick = function () { pantallaLobo(false); };
    document.getElementById('pf-logros').onclick = pantallaLogros;
    // Con plan de estudio la fecha se cambia ahí: hay que volver a repartir las sesiones
    document.getElementById('pf-fecha').onclick = function () { if (YO.fechaDelPlan && tieneEstudio()) pantallaPlan(); else configurar(false); };
    document.getElementById('pf-nombre').onclick = editarNombre;
    document.getElementById('pf-tour').onclick = function () { try { history.replaceState(null, '', RUTA + '/'); } catch (e) { } tourVisto = true; inicio(); window.scrollTo(0, 0); setTimeout(recorrido, 300); };
    conectarReco();
    conectarClara();
    misSims(function (l) {
      var caja = document.getElementById('pf-sims'); if (!caja) return;
      caja.innerHTML = l.map(function (x) {
        var aqui = x.ruta === RUTA + '/';
        return fila({ href: aqui ? RUTA + '/' : x.ruta + 'abrir/', i: vk(x.color), t: esc(x.nombre), s: aqui ? 'Estás aquí' : (x.soloLiga ? 'Solo la Liga' : 'Entra sin código') + ' · hasta el ' + fechaCorta(x.vence) });
      }).join('') + fila({ href: '/tienda/simuladores/', ext: 1, i: vk('#6B2A85'), t: 'Suma otro simulador', s: 'Con tu mismo correo, tu lobito y tus puntos' });
    });
  }
  // Tus simuladores: los que tiene vigentes el mismo correo (cada uno con su propia sesión; /<simulador>/abrir/ entra sin código)
  var MIS = null;
  function misSims(cb) {
    if (MIS) return cb(MIS);
    fetch('/api/mis-simuladores', { credentials: 'same-origin' }).then(function (r) { return r.ok ? r.json() : { simuladores: [] }; })
      .then(function (d) { MIS = (d.simuladores || []).sort(function (a, b) { return (b.ruta === RUTA + '/') - (a.ruta === RUTA + '/'); }); cb(MIS); }).catch(function () { });
  }
  function fechaCorta(iso) {
    var m = String(iso || '').match(/^(\d{4})-(\d{2})-(\d{2})/); if (!m) return '';
    return Number(m[3]) + ' ' + ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'][Number(m[2]) - 1];
  }
  // Inicio: solo si tiene más de uno, una franja para brincar entre ellos
  // Tu lugar de la semana en la manada, en la tarjeta «Liga semanal» (si falla, se queda el texto de siempre)
  var LUGAR = null, K_LUGAR = 'vk_lugar_' + APP;
  // Liga de la semana a la vista en el inicio: tu lugar, quién va arriba y cuánto te falta para pasar al de enfrente.
  // Toda la tarjeta lleva a Jugar. Se pinta con lo último guardado en esta pestaña y se actualiza en segundo plano.
  function cierreTexto(ms) { var h = (ms - Date.now()) / 36e5; return h < 24 ? 'Cierra esta noche' : h < 48 ? 'Cierra mañana en la noche' : 'Cierra en ' + Math.floor(h / 24) + ' días'; }
  function ligaCajaHTML(m) {
    // Mientras llega el primer dato, el lugar ya está apartado: así nada brinca bajo el dedo
    if (!m) return '<div class="sim-liga sim-liga-espera" aria-hidden="true"><span class="sim-liga-cab"><b>Ranking de la semana</b></span></div>';
    var top = m.top || [], titulo, sub = '';
    if (!m.lugar) { titulo = top.length ? 'Juega una ronda y entra al ranking' : 'Nadie ha jugado esta semana'; sub = top.length ? '10 preguntas rápidas de tu examen.' : 'Juega una ronda y empieza en primer lugar.'; }
    else if (m.rival) titulo = 'Te faltan <b class="num">' + m.rival.faltan + ' XP</b> para pasar a ' + esc(m.rival.n).replace(/ /g, '&nbsp;');
    else titulo = 'Vas en primer lugar';
    if (m.lugar && m.abajo) sub = esc(m.abajo.n) + ' viene detrás, a ' + (m.xp - m.abajo.xp) + ' XP';
    return '<a class="sim-liga" href="' + RUTA + '/liga/" aria-label="Ranking de la semana: ' + (m.lugar ? 'vas ' + m.lugar + '.º' : 'sin lugar todavía') + '. Abrir Jugar">' +
      '<span class="sim-liga-cab"><b>Ranking de la semana</b><span>' + (m.cierre ? cierreTexto(m.cierre) : '') + FL + '</span></span>' +
      '<span class="sim-liga-yo"><b class="sim-liga-pos num">' + (m.lugar ? m.lugar + '.º' : '–') + '</b><span><span class="sim-liga-t">' + titulo + '</span>' + (sub ? '<small>' + sub + '</small>' : '') + '</span></span>' +
      (top.length ? '<ol class="sim-liga-podio" aria-label="Los primeros de la semana">' + top.map(function (f) {
        return '<li' + (f.yo ? ' class="yo"' : '') + '><span class="k num">' + f.k + '.º</span><span class="n">' + (f.yo ? 'Tú' : esc(f.n)) + '</span><span class="x num">' + f.xp + ' XP</span></li>';
      }).join('') + '</ol>' : '') + '</a>';
  }
  // Punto en la pestaña Comunidad: retos, ánimo o resultados que no ha visto
  function puntoComunidad(n) {
    var a = document.querySelector('.sim-tabs a[href$="/liga/comunidad/"]'), p = a && a.querySelector('.sim-tab-p');
    if (!a) return; if (!n) { if (p) p.remove(); return; }
    if (!p) { p = document.createElement('i'); p.className = 'sim-tab-p'; a.appendChild(p); }
    p.textContent = n > 9 ? '9+' : n; p.setAttribute('aria-label', n + ' sin ver');
  }
  function pintarLugar() {
    var poner = function () {
      var e = document.getElementById('liga-lugar'); if (e && LUGAR) e.textContent = LUGAR.lugar ? LUGAR.lugar + '.º' : 'Jugar';
      var c = document.getElementById('liga-caja'); if (c && LUGAR) c.innerHTML = ligaCajaHTML(LUGAR);
      puntoComunidad(LUGAR && LUGAR.sinVer);
    };
    var quitar = function () { var c = document.getElementById('liga-caja'); if (c && !LUGAR) c.innerHTML = ''; };
    if (LUGAR) return poner();
    try { LUGAR = JSON.parse(sessionStorage.getItem(K_LUGAR) || 'null'); } catch (e) { }
    if (LUGAR) poner();
    fetch('/api/liga/lugar', { method: 'POST', credentials: 'same-origin', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ app: APP }) })
      .then(function (r) { return r.ok ? r.json() : null; }).then(function (m) { if (m) { LUGAR = m; try { sessionStorage.setItem(K_LUGAR, JSON.stringify(m)); } catch (e) { } poner(); } else quitar(); }).catch(quitar);
  }
  function pintarMisSims() {
    misSims(function (l) {
      var caja = document.getElementById('mis-sims'); if (!caja || l.length < 2) return;
      caja.innerHTML = '<nav class="sim-mis" aria-label="Tus simuladores"><div class="sim-mis-cab"><b>Tus simuladores</b><a href="/tienda/simuladores/">Sumar otro</a></div><div class="sim-mis-l">' +
        l.map(function (x) {
          var aqui = x.ruta === RUTA + '/';
          return '<a class="sim-mis-c' + (aqui ? ' aqui' : '') + '" href="' + esc(aqui ? RUTA + '/' : x.ruta + 'abrir/') + '"' + (aqui ? ' aria-current="page"' : '') + ' style="--c:' + esc(x.color) + '"><i aria-hidden="true"></i><span><b>' + esc(x.nombre.replace(/^Simulador (de )?/, '')) + '</b><small>' + (aqui ? 'Estás aquí' : 'Abrir') + '</small></span></a>';
        }).join('') + '</div></nav>';
    });
  }
  function salirHTML(cl) {
    return '<div class="sim-pf-salir ' + cl + '"><p>Tu cuenta funciona en hasta 2 dispositivos a la vez. Para entrar en otro, escribe tu correo y te mandamos un código.</p><button class="btn blanco pf-salir" type="button">Cerrar sesión en este dispositivo</button></div>';
  }
  // Del lobito o de los logros se regresa a donde estaba (el perfil o el inicio)
  function volverDeLobo() { if (location.hash === '#perfil') perfil(false); else entrada(); }
  // Íconos del perfil: la «V» de Vorka en el color del producto, o un trazo fino en morado para lo de su cuenta
  var GIFT = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3.5" y="8" width="17" height="4" rx="1"/><path d="M5 12v8h14v-8M12 8v12M12 8c-1.5-3.5-5.5-4-5.5-1.5S10 8 12 8zM12 8c1.5-3.5 5.5-4 5.5-1.5S14 8 12 8z"/></svg>';
  var V_SVG = '<svg viewBox="69 225 940 909" fill="currentColor" aria-hidden="true"><path d="M69 226H311L652 877L526 1133Z"/><path d="M605 225H1009C930 290 830 380 800 473C775 360 700 270 605 225Z"/></svg>';
  function vk(color) { return '<span class="sim-pf-i vk" style="--c:' + color + '" aria-hidden="true">' + V_SVG + '</span>'; }
  var TRAZOS = {
    persona: '<circle cx="12" cy="8" r="4"/><path d="M4.5 20c1.2-3.6 4-5.5 7.5-5.5s6.3 1.9 7.5 5.5"/>',
    trofeo: '<path d="M8 4h8v5a4 4 0 0 1-8 0V4z"/><path d="M8 6H5a2.5 2.5 0 0 0 3 4M16 6h3a2.5 2.5 0 0 1-3 4M12 13v4M8.5 20h7M10 17h4"/>',
    chat: '<path d="M20 12a8 8 0 0 1-11.6 7.1L4 20l1-4.2A8 8 0 1 1 20 12z"/>',
    estrella: '<path d="M12 3.8l2.5 5.1 5.6.8-4 3.9.9 5.6L12 16.6 7 19.2l1-5.6-4-3.9 5.6-.8z"/>',
    hoja: '<path d="M7 3h7l4 4v14H7z"/><path d="M14 3v4h4M10 12h5M10 16h5"/>',
    candado: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
    rayo: '<path d="M13 3L5 13.5h6L10 21l8-10.5h-6z"/>',
    calendario: '<rect x="4" y="5.5" width="16" height="14.5" rx="2.5"/><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4"/>', brujula: '<circle cx="12" cy="12" r="8.5"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>',
    grupo: '<circle cx="9" cy="8.5" r="3.2"/><path d="M3.5 19c.9-3 3-4.6 5.5-4.6s4.6 1.6 5.5 4.6"/><path d="M15.5 5.6a3 3 0 0 1 0 5.8M17 14.6c1.8.5 3 1.9 3.6 4.4"/>',
  };
  function icono(k) { return '<span class="sim-pf-i tr" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + TRAZOS[k] + '</svg></span>'; }

  // Clara de Vorka: 3 meses de Pro gratis por estudiar con Vorka (api/clara: GET cómo va, POST la activa)
  var CLARA = null;
  function fechaLarga(iso) { try { return new Date(iso).toLocaleDateString('es-MX', { day: 'numeric', month: 'long', year: 'numeric' }); } catch (e) { return ''; } }
  function claraHTML() {
    var c = CLARA || {}, abrir = '<a class="btn blanco chico" href="https://clara.vorka.mx/entrar" target="_blank" rel="noopener">Abrir Clara</a>';
    var pie = !CLARA ? '<span class="sim-nota">Revisando tu regalo…</span>'
      : c.estado === 'disponible' ? '<button class="btn acento chico" type="button" id="b-clara">Activar 3 meses gratis</button>'
      : c.estado === 'activo' ? '<p class="sim-pf-ok">Tienes Clara Pro hasta el <b>' + esc(fechaLarga(c.hasta)) + '</b>. Entra con <b>' + esc(YO.email) + '</b>.</p>' + abrir
      : c.estado === 'pro' ? '<p class="sim-pf-ok">Ya tienes Clara Pro.</p>' + abrir
      : abrir;
    return '<article class="sim-pf-reco" style="--c:#1F5FD6" id="clara-caja"><div class="sim-pf-reco-img"><img src="/assets/tienda/v3/clara-objeto.webp" alt="" loading="lazy" width="672" height="1200"></div>' +
      '<div class="sim-pf-reco-t"><p class="sim-pf-marca"><span>' + V_SVG + '</span><b>Clara</b><small>by Vorka México</small></p>' +
      '<h3>' + (c.estado === 'disponible' || !CLARA ? '3 meses de Pro, gratis por invertir en tu conocimiento' : 'Tu dinero claro, como tu examen') + '</h3>' +
      '<p>La app para controlar tus gastos, tu tarjeta y tus ahorros. Pensada para jóvenes, sin conectar tu banco.</p><div class="sim-pf-reco-a">' + pie + '</div></div></article>';
  }
  function conectarClara() {
    var pinta = function () { var c = document.getElementById('clara-caja'); if (c) { c.outerHTML = claraHTML(); conectarClara(); } };
    if (!CLARA) { api('clara').then(function (d) { CLARA = d; pinta(); }, function () { CLARA = { estado: 'no' }; pinta(); }); return; }
    var b = document.getElementById('b-clara');
    if (b) b.onclick = function () {
      b.disabled = true; b.textContent = 'Activando…';
      api('clara', { method: 'POST', body: '{}' }).then(function (d) { CLARA = d; pinta(); pintarBarra(); avisoNombre('Listo: ya tienes Clara Pro.'); },
        function (er) { b.disabled = false; b.textContent = 'Activar 3 meses gratis'; alert(er.message || 'No pudimos activarlo. Intenta de nuevo.'); });
    };
  }
  function brindiHTML() {
    return '<article class="sim-pf-reco" style="--c:#8A2E4A"><div class="sim-pf-reco-img"><img src="/assets/tienda/v3/brindi-objeto.webp" alt="" loading="lazy" width="672" height="1200"></div>' +
      '<div class="sim-pf-reco-t"><p class="sim-pf-marca"><span>' + V_SVG + '</span><b>Brindi</b><small>by Vorka México</small></p>' +
      '<h3>La invitación de tu graduación o tus XV, lista en minutos</h3>' +
      '<p>Invitaciones digitales con diseños premium, confirmaciones al momento y pase con QR.</p>' +
      '<div class="sim-pf-reco-a"><a class="btn blanco chico" href="/tienda/brindi/" target="_blank" rel="noopener">Crear mi invitación</a></div></div></article>';
  }
  window.addEventListener('popstate', function () { if (location.hash !== '#perfil' && document.querySelector('.sim-pf')) inicio(); else if (location.hash === '#perfil' && !document.querySelector('.sim-pf') && YO) perfil(false); });
  // Editar el nombre dentro de Mi perfil (la fila se vuelve formulario)
  function editarNombre() {
    var b = document.getElementById('pf-nombre'); if (!b) return;
    var f = document.createElement('form'); f.className = 'sim-nombre-f'; f.noValidate = true;
    f.innerHTML = '<label for="in-nombre">¿Cómo te llamas?</label><div class="sim-nombre-fila">' +
      '<input id="in-nombre" name="nombre" autocomplete="name" autocapitalize="words" maxlength="40" value="' + esc(YO.nombre || SIM.nombre || '') + '" placeholder="Nombre y apellido">' +
      '<button class="btn tinta chico" type="submit">Guardar</button></div><p class="sim-nota" id="nombre-nota">Así te saluda el simulador y así sales en la Liga, con tu nombre y la inicial de tu apellido.</p>' +
      '<button type="button" class="sim-link" id="nombre-x">Cancelar</button>';
    b.replaceWith(f);
    var inp = f.querySelector('input'), nota = f.querySelector('#nombre-nota');
    inp.focus(); inp.select();
    f.querySelector('#nombre-x').onclick = function () { perfil(false); };
    f.onsubmit = function (e) {
      e.preventDefault();
      var v = inp.value.trim(); if (v.length < 2) { nota.textContent = 'Escribe tu nombre, de 2 letras o más.'; nota.classList.add('mal'); inp.focus(); return; }
      var bt = f.querySelector('[type=submit]'); bt.disabled = true; bt.textContent = 'Guardando…';
      api('nombre', { method: 'POST', body: JSON.stringify({ nombre: v }) }).then(function (d) {
        YO.nombre = d.nombre; SIM.nombre = d.corto; perfil(false); avisoNombre('Listo, ' + d.corto + '.');
      }, function (er) { bt.disabled = false; bt.textContent = 'Guardar'; nota.textContent = er.message || 'No pudimos guardarlo. Intenta de nuevo.'; nota.classList.add('mal'); inp.focus(); });
    };
  }
  function avisoNombre(t) {
    var a = document.createElement('div'); a.className = 'sim-toast'; a.setAttribute('role', 'status'); a.textContent = t; document.body.appendChild(a);
    setTimeout(function () { a.classList.add('fuera'); setTimeout(function () { a.remove(); }, 400); }, 2200);
  }

  // ---------- «Invita y gana»: hoja que sale desde la barra y del reporte, no del inicio ----------
  // Junta lo que antes vivía en el inicio: su liga de Puntos Vorka (Recomienda y gana) y regalar el simulador.
  function abrirInvita(desde) {
    var previo = document.activeElement;
    var fondo = document.createElement('div'); fondo.className = 'sim-hoja-f';
    fondo.innerHTML = '<div class="sim-hoja" role="dialog" aria-modal="true" aria-labelledby="hoja-t"><div class="sim-hoja-c"><span class="sim-hoja-asa" aria-hidden="true"></span>' +
      '<button type="button" class="sim-hoja-x" aria-label="Cerrar">×</button>' +
      '<h2 class="sim-hoja-t" id="hoja-t">Invita y gana</h2>' +
      '<div id="reco-caja">' + recoHTML(PUNTOS) + '</div>' + regaloHTML() + '</div></div>';
    document.body.appendChild(fondo); document.body.classList.add('con-hoja');
    requestAnimationFrame(function () { fondo.classList.add('ver'); });
    var cerrar = function () {
      fondo.classList.remove('ver'); document.body.classList.remove('con-hoja'); document.removeEventListener('keydown', tecla);
      setTimeout(function () { fondo.remove(); }, 260); if (previo && previo.focus) previo.focus({ preventScroll: true });
    };
    var tecla = function (e) { if (e.key === 'Escape') cerrar(); };
    document.addEventListener('keydown', tecla);
    fondo.onclick = function (e) { if (e.target === fondo) cerrar(); };
    fondo.querySelector('.sim-hoja-x').onclick = cerrar;
    fondo.querySelector('.sim-hoja-x').focus({ preventScroll: true });
    conectarReco();
    void desde;
  }
  // Tarjeta del reporte: aparece al terminar, cuando ya vio lo que le sirvió
  function invitaReporteHTML() {
    return '<button type="button" class="sim-invita-rep" id="b-invita-rep"><span class="sim-invita-rep-e" aria-hidden="true">' + GIFT + '</span><span><b>¿A quién más le serviría?</b><small>Invita a tus amigos: ellos estudian con descuento y tú ganas puntos para la tienda.</small></span><span class="sim-op-f">' + FL + '</span></button>';
  }

  // ---------- Más de Vorka para su camino (se pueden pagar con sus puntos) ----------
  function masVorkaHTML() {
    var items = [
      ['/test-vocacional/', vk('#5B1F7A'), 'Test vocacional', 'Descubre qué carreras van contigo. El test es gratis y el reporte completo, opcional.'],
      ['/que-proyecto-social/', vk('#A8501F'), '¿Qué proyecto social hago?', 'Encuentra el proyecto ideal para ti; suma mucho en tu solicitud a la universidad.'],
      ['/tienda/ruta-de-impacto/', vk('#4338CA'), 'Ruta de Impacto', 'Curso para sacar adelante tu proyecto social, con un tutor que te guía paso a paso.'],
    ];
    return '<h2 class="sim-h2">Más para tu camino</h2><p class="sim-nota" style="margin-top:-4px">De Vorka, para lo que sigue después del examen. Puedes pagarlos con tus puntos.</p>' +
      '<div class="sim-mas">' + items.map(function (x) {
        return '<a class="sim-mas-i" href="' + x[0] + '" target="_blank" rel="noopener"><span class="sim-mas-e" aria-hidden="true">' + x[1] + '</span><span><b>' + x[2] + '</b><small>' + x[3] + '</small></span><span class="sim-op-f">' + FL + '</span></a>';
      }).join('') + '</div>';
  }

  // Regalar: abre la ficha de la tienda (con sesión, /simulador-paa/ muestra la app y no la página de venta)
  function regaloHTML() {
    return '<a class="sim-regalo" href="' + esc(CFG.regalo || '/tienda/simulador-paa/?regalo=1#comprar') + '"><span class="sim-regalo-i" aria-hidden="true">' + GIFT + '</span><span><b>¿Conoces a alguien que va a presentar?</b><small>Regálale el simulador: le llega una liga de un solo uso con tu mensaje.</small></span><span class="sim-op-f">' + FL + '</span></a>';
  }
  // Niveles: 'calentamiento' · 'completo' = Medio · 'examen' = Oficial (examen completo). Los tres gastan intento.
  function esIntento(m) { return m === 'completo' || m === 'examen' || m === 'calentamiento'; }
  function cuentaDe(m) { return (m === 'examen' ? YO.examenes : m === 'calentamiento' ? YO.calentamientos : YO.intentos) || { incluidos: 0, disponibles: 0 }; }
  // Planes: practica (Calentamientos, Medios y práctica sin límite), completo (exámenes completos) o la compra de antes (legado)
  function plan() { return YO.plan || { legado: true }; }
  function puedePracticar() { var p = plan(); return !!(p.practica || p.legado); }
  function tieneExamen() { var e = cuentaDe('examen'); return !!(e.incluidos || e.usados || e.abierto); }
  // Textos de los planes (con el tamaño del examen de este simulador)
  function planInfo(k) {
    var ex = exTotales();
    return {
      practica: { nombre: 'Práctica', lead: 'Entrena todos los días antes de tu examen: Calentamientos, simulacros Medios y práctica por ' + (esPAA() ? 'sección' : 'materia') + ' y por tema, sin límite y con tutor.', trae: ['Calentamientos y simulacros Medios sin límite', 'Práctica por ' + (esPAA() ? 'sección' : 'materia') + ' y por tema', 'Tutor con pistas y explicación paso a paso'] },
      completo: { nombre: 'Examen', lead: 'Mídete como el día del examen: 2 exámenes completos con la misma cantidad de preguntas, el tiempo y la dificultad del examen ' + CFG.examen + ' real.', trae: ['2 exámenes completos: ' + ex.reactivos + ' reactivos en ' + horas(ex.minutos), 'El 1.º con tutor para entrenar; el 2.º sin pistas, como el día del examen', 'Reporte de preparación por ' + (esPAA() ? 'sección' : 'materia')] }
    }[k];
  }

  function tarjetaPlan(k, titulo) {
    var o = (YO.ofertas || {})[k], i = planInfo(k);
    return '<div class="sim-card sim-plan-up"><span class="sim-op-tag ' + (k === 'completo' ? 'n3' : 'n2') + '">' + i.nombre + '</span><h3>' + titulo + '</h3><p>' + i.lead + '</p>' +
      (o ? '<button class="btn tinta" data-plan="' + k + '">Desbloquear · ' + precio(o.precio_centavos) + '</button>' : '<p class="sim-nota">Escríbenos a <a href="mailto:hola@vorka.mx">hola@vorka.mx</a> para sumarlo a tu cuenta.</p>') + '</div>';
  }
  // Comprar el plan que le falta (se suma a su cuenta con el mismo correo)
  function comprarPlan(k) {
    detenerReloj(); pintarBarra();
    var o = (YO.ofertas || {})[k], i = planInfo(k);
    if (!o) { h('<section class="sim-intro"><h1>' + i.nombre + '</h1><p class="sim-lead">' + i.lead + ' Escríbenos a <a href="mailto:hola@vorka.mx">hola@vorka.mx</a> para sumarlo a tu cuenta.</p><div class="botones"><button class="btn tinta" id="b-inicio">Volver al inicio</button></div></section>'); document.getElementById('b-inicio').onclick = inicio; return; }
    h('<section class="sim-intro sim-comprar"><span class="sim-paso">' + i.nombre + '</span><h1>' + (k === 'completo' ? 'Mídete con el examen real' : 'Practica sin límite') + '</h1><p class="sim-lead">' + i.lead + '</p>' +
      '<form class="sim-card sim-compra" id="f-plan"><ul class="sim-plan-l">' + i.trae.map(function (t) { return '<li>' + ICONO.ok + '<span>' + esc(t) + '</span></li>'; }).join('') + '</ul>' +
        '<div class="sim-total"><span>Total</span><b class="num">' + precio(o.precio_centavos) + '</b></div>' +
        '<label class="sim-casilla"><input type="checkbox" id="p-term" required><span>Acepto los <a href="/legal/terminos/" target="_blank" rel="noopener">términos y condiciones</a> y el <a href="/privacidad/" target="_blank" rel="noopener">aviso de privacidad</a>.</span></label>' +
        '<p class="sim-nota">Se suma a la cuenta de ' + esc(YO.email) + ' y queda disponible en cuanto se confirma tu pago. Pagas con tarjeta u OXXO.</p>' +
        '<p class="sim-error" id="p-error" role="alert" hidden></p><button class="btn tinta" id="p-pagar">Ir a pagar ' + FL + '</button></form>' +
      '<div class="botones"><button class="btn blanco" id="b-inicio">Volver al inicio</button></div></section>');
    document.getElementById('b-inicio').onclick = inicio;
    document.getElementById('f-plan').onsubmit = function (e) {
      e.preventDefault();
      var err = document.getElementById('p-error'), btn = document.getElementById('p-pagar');
      if (!document.getElementById('p-term').checked) { err.textContent = 'Acepta los términos para continuar.'; err.hidden = false; return; }
      btn.disabled = true; btn.textContent = 'Abriendo el pago…'; err.hidden = true;
      fetch('/api/checkout', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ items: [{ slug: o.slug, cantidad: 1 }], nombre: YO.nombre, email: YO.email, terminos: true }) })
        .then(function (r) { return r.json().then(function (d) { if (!r.ok || !d.url) throw new Error(d.error || 'No pudimos abrir el pago.'); location.href = d.url; }); })
        .catch(function (e2) { err.textContent = e2.message; err.hidden = false; btn.disabled = false; btn.innerHTML = 'Ir a pagar ' + FL; });
    };
  }
  function nombreModo(r) { return r.modo === 'examen' ? 'Examen ' + CFG.examen + ' completo' + (r.tutor ? ' · con tutor' : '') : r.modo === 'calentamiento' ? 'Calentamiento' : r.modo === 'completo' ? 'Nivel Medio' : r.modo === 'seccion' ? 'Sección de ' + seccion(r.secciones[0].id).nombre : r.libre ? 'Práctica de ' + nombreLibre(r.libre) : 'Práctica de temas'; }
  function totalItems(r) { return r.secciones.reduce(function (a, s) { return a + s.items.length; }, 0); }
  function contestadas(r) { return Object.keys(r.resp).filter(function (id) { return r.resp[id].fase === 'fin'; }).length; }
  function tarjetaResumen(u) {
    var c = u.confianza || 0, e = estado(c);
    return '<div class="sim-card sim-res-mini"><span class="etiqueta">Tu último ' + (u.modo === 'examen' ? 'examen completo' : u.modo === 'calentamiento' ? 'calentamiento' : 'simulacro Medio') + '</span>' +
      '<div class="sim-res-mini-f">' + medidor(c, 120) + '<div><b class="sim-estado e-' + e.clase + '">' + e.nombre + '</b>' +
      (u.global != null ? '<p>' + (esPAA() ? 'Puntaje estimado' : 'Aciertos estimados') + ': <b class="num">' + unidad(u.global) + '</b>' + (esPAA() ? ' por sección' : '') + ' · meta ' + (u.meta || meta()) + '</p>' : '') +
      (function () { var x = puntajeUniHTML(u); return x ? '<p class="sim-nota">' + x.detalle + '</p>' : ''; })() +
      '<p class="sim-nota">' + fecha(u.fecha) + '</p></div></div></div>';
  }
  function historial() {
    if (!YO.historial.length) return '';
    var idx = [];
    YO.historial.forEach(function (x, i) { if (esIntento(x.modo) && x.global != null && idx.length < 8) idx.push(i); });
    idx.reverse();
    var graf = idx.length >= 2 ? graficaHistorial(idx) : '';
    return '<h2 class="sim-h2">Tu avance</h2>' + graf + '<ul class="sim-hist">' + YO.historial.slice(0, 8).map(function (x, i) {
      var t = x.modo === 'examen' ? 'Examen completo' : x.modo === 'calentamiento' ? 'Calentamiento' : x.modo === 'completo' ? 'Nivel Medio' : x.modo === 'seccion' ? seccion((x.secciones[0] || {}).id).nombre : 'Práctica de temas';
      var ok = n2(x.secciones.reduce(function (a, s) { return a + s.aciertos; }, 0)), tot = x.secciones.reduce(function (a, s) { return a + s.total; }, 0);
      return '<li><button data-hist="' + i + '"><span><b>' + esc(t) + '</b><small>' + fecha(x.fecha) + '</small></span><span class="num">' + (x.global != null && esIntento(x.modo) ? unidad(x.global) : pct(ok, tot) + ' %') + '</span>' + FL + '</button></li>';
    }).join('') + '</ul>';
  }
  // Gráfica de avance (una serie): cada barra es un botón con su puntaje, tipo y fecha; la elegida va en color de acento
  // y su detalle completo aparece abajo. El eje no empieza en el mínimo de la escala si eso aplana las barras (y lo dice).
  var GH = null;   // { barras, idx, sel } de la gráfica pintada
  function escalaGrafica() {
    var u = uniInfo();
    if (!esPAA()) return { lim: { min: 0, max: CFG.examenReactivos }, valor: function (x) { return x.global; }, meta: meta(), unidad: 'aciertos', nombre: 'Aciertos estimados (de ' + CFG.examenReactivos + ')' };
    if (u && u.escala === 'total') return { lim: { min: 400, max: 1600 }, valor: function (x) { var p = L.puntajeUni(x, u); return p ? p.valor : null; }, meta: L.metaEnEscala(meta(), u), ref: u.ref, unidad: 'puntos', u: u,
      nombre: 'Total PAA estimado para ' + laUni(u) + ' (Lectura y Redacción + Matemáticas, de 400 a 1,600)' };
    return { lim: { min: 200, max: 800 }, valor: function (x) { return x.global; }, meta: meta(), unidad: 'puntos', nombre: 'Puntaje estimado por sección (escala de 200 a 800)' };
  }
  function graficaHistorial(idx) {
    var E = escalaGrafica();
    var d = L.datosGrafica(idx.map(function (i) { return YO.historial[i]; }), { valor: E.valor, lim: E.lim, meta: E.meta, ref: E.ref, unidad: E.unidad });
    if (d.barras.length < 2) { GH = null; return ''; }
    GH = { barras: d.barras, idx: idx, sel: d.barras.length - 1, E: E };
    var recorte = d.eje.min > E.lim.min || d.eje.max < E.lim.max;
    var lineas = d.ticks.map(function (t) { return '<span class="sim-gh-tick" style="bottom:' + t.pos + '%"><i>' + t.texto + '</i></span>'; }).join('') +
      (d.meta ? '<span class="sim-gh-linea meta" style="bottom:' + d.meta.pos + '%"></span>' : '') +
      (d.ref ? '<span class="sim-gh-linea ref" style="bottom:' + d.ref.pos + '%"></span>' : '');
    var leyenda = (d.meta ? '<span><i class="sim-gh-ley meta"></i>Tu meta: ' + L.miles(d.meta.valor) + (E.u ? ' (' + meta() + ' × 2)' : '') + '</span>' : '') +
      (d.ref ? '<span><i class="sim-gh-ley ref"></i>' + esc(d.ref.texto) + ': ' + L.miles(d.ref.valor) + '</span>' : '');
    var barras = d.barras.map(function (b, k) {
      return '<button type="button" class="sim-gh-b' + (k === GH.sel ? ' sel' : '') + '" data-gh="' + k + '" aria-pressed="' + (k === GH.sel) + '" aria-label="' + esc(b.etiqueta) + '"' + (k === GH.sel ? '' : ' tabindex="-1"') + '>' +
        '<span class="sim-gh-plot" aria-hidden="true"><span class="sim-gh-barra" style="height:' + b.alto + '%"></span><span class="sim-gh-v num" style="bottom:' + b.alto + '%">' + b.texto + '</span></span>' +
        '<span class="sim-gh-f" aria-hidden="true">' + esc(b.fechaCorta) + '<small>' + esc(b.hora) + '</small></span></button>';
    }).join('');
    return '<figure class="sim-card sim-gh"><figcaption><b>' + esc(E.nombre) + '</b><small>' + (recorte ? 'El eje va de ' + L.miles(d.eje.min) + ' a ' + L.miles(d.eje.max) + ' (no desde ' + L.miles(E.lim.min) + ') para que se noten las diferencias. ' : '') + 'Toca o pasa sobre una barra para ver su detalle.</small></figcaption>' + (leyenda ? '<div class="sim-gh-leyenda">' + leyenda + '</div>' : '') +
      '<div class="sim-gh-area"><div class="sim-gh-ejes" aria-hidden="true">' + lineas + '</div>' +
      '<div class="sim-gh-barras" role="group" aria-label="Tus simulacros completos, del más antiguo al más reciente. Usa las flechas para moverte.">' + barras + '</div></div>' +
      '<div class="sim-gh-det" id="gh-det" aria-live="polite">' + detalleBarra(GH.sel) + '</div></figure>';
  }
  function detalleBarra(k) {
    var b = GH.barras[k], i = GH.idx[b.indice], x = YO.historial[i], E = GH.E, u = E.u, extra = '';
    if (u) { var p = L.puntajeUni(x, u); if (p) extra = '<span>Lectura y Redacción ' + p.partes.verbal + ' + Matemáticas ' + p.partes.mate + '</span>'; }
    var falta = E.meta != null ? E.meta - b.valor : null;
    return '<div><b class="sim-gh-dv num">' + b.texto + ' <small>' + (E.unidad === 'aciertos' ? 'aciertos' : 'puntos') + '</small></b>' +
      '<span class="sim-gh-dt">' + esc(b.tipo) + '</span><span>' + esc(b.fechaLarga) + '</span>' + extra +
      (falta != null ? '<span>' + (falta > 0 ? 'A ' + L.miles(falta) + ' de tu meta (' + L.miles(E.meta) + ')' : 'Alcanza tu meta (' + L.miles(E.meta) + ')') + '</span>' : '') + '</div>' +
      '<button type="button" class="btn blanco chico" data-hist="' + i + '">Ver reporte ' + FL + '</button>';
  }
  function conectarGrafica() {
    if (!GH) return;
    var bs = app.querySelectorAll('[data-gh]');
    function elegir(k, foco) {
      GH.sel = k;
      bs.forEach(function (b, j) { var s = j === k; b.classList.toggle('sel', s); b.setAttribute('aria-pressed', s); b.tabIndex = s ? 0 : -1; });
      var det = document.getElementById('gh-det'); det.innerHTML = detalleBarra(k);
      det.querySelector('[data-hist]').onclick = function () { reporte(YO.historial[Number(this.dataset.hist)], true); };
      if (foco) bs[k].focus();
    }
    bs.forEach(function (b, k) {
      b.onclick = function () { elegir(k); };
      b.onmouseenter = function () { if (window.matchMedia && matchMedia('(hover: hover)').matches) elegir(k); };
      b.onkeydown = function (e) {
        var n = e.key === 'ArrowRight' ? k + 1 : e.key === 'ArrowLeft' ? k - 1 : e.key === 'Home' ? 0 : e.key === 'End' ? bs.length - 1 : null;
        if (n == null) return; e.preventDefault(); elegir(clamp(n, 0, bs.length - 1), true);
      };
    });
  }

  // ---------- sección: intro, preguntas, cierre ----------
  function secActual() { return run.secciones[run.actual]; }
  function continuar() {
    var s = secActual();
    if (run.fase === 'intro') introSeccion(); else if (s.idx >= s.items.length || s.cerrada) finSeccion(); else pregunta();
  }
  function introSeccion() {
    detenerReloj(); pintarBarra();
    var s = secActual(), info = seccion(s.id), practica = s.id === 'practica';
    run.fase = 'intro'; guardar(K_RUN, run);
    if (practica && s.temas.length === 1 && !s.idx) {
      var tm = B.temas[s.temas[0]].nombre;
      h('<section class="sim-leccion"><div class="sim-q-top"><button type="button" class="sim-ini" id="b-inicio">' + CASA_SVG + '<span>Inicio</span></button>' + huellasAvance(s, -1) + '</div>' +
        '<div class="sim-leccion-c"><p class="sim-globo">Lección de <b>' + esc(tm) + '</b>: ' + s.items.length + ' preguntas, una huella por cada una. Si fallas, te doy una pista y lo intentas otra vez.</p><div class="sim-leccion-lobo">' + mentor('feliz') + '</div>' +
        '<div class="sim-vintro">' + cajaVideos(s.temas[0], false) + '</div></div>' +
        '<div class="sim-acc sim-acc-fija"><button class="btn tinta" id="b-go">Empezar</button></div></section>');
      document.getElementById('b-go').onclick = function () { run.fase = 'preguntas'; guardar(K_RUN, run); pregunta(); };
      document.getElementById('b-inicio').onclick = inicio;
      llenarVideos(); return;
    }
    var paso = run.secciones.length > 1 ? '<span class="sim-paso">Sección ' + (run.actual + 1) + ' de ' + run.secciones.length + '</span>' : '';
    h('<section class="sim-intro">' + paso + '<h1>' + (practica ? 'Práctica de tus temas' : esc(info.nombre)) + '</h1>' +
      '<p class="sim-lead">' + (practica ? esc(s.temas.slice(0, 4).map(function (t) { return B.temas[t].nombre; }).join(' · ') + (s.temas.length > 4 ? ' y ' + (s.temas.length - 4) + ' más' : '')) + '. Sin límite de tiempo: enfócate en entender el método.' : esc(info.descripcion)) + '</p>' +
      (practica ? '<div class="sim-vintro">' + s.temas.map(function (t) { return cajaVideos(t, false); }).join('') + '</div>' : '') +
      '<ul class="sim-datos"><li><b class="num">' + s.items.length + '</b><span>reactivos</span></li>' + (s.limite ? '<li><b class="num">' + Math.round(s.limite / 60) + '</b><span>minutos</span></li><li><b class="num">' + Math.round(s.limite / s.items.length) + ' s</b><span>por reactivo</span></li>' : '<li><b>Libre</b><span>tiempo</span></li>') + '</ul>' +
      '<div class="sim-reglas"><h2>Cómo funciona</h2><ol>' +
        '<li><b>Primer intento.</b> Elige tu respuesta y confírmala. Este intento es el que cuenta para tu resultado, como en el examen real.</li>' +
        '<li><b>Si fallas,</b> el tutor no te da la respuesta: te explica el concepto y cómo resolverlo para que lo intentes otra vez.</li>' +
        '<li><b>Segundo intento.</b> Aciertes o no, verás la solución paso a paso y la regla teórica detrás.</li>' +
        (s.limite ? '<li><b>El cronómetro</b> solo corre mientras respondes por primera vez; leer pistas y explicaciones no te quita tiempo.</li>' : '') +
      '</ol></div>' +
      '<div class="botones"><button class="btn tinta" id="b-go">' + (s.idx ? 'Continuar sección' : 'Empezar') + ' ' + FL + '</button><button class="btn blanco" id="b-inicio">Volver al inicio</button></div></section>');
    document.getElementById('b-go').onclick = function () { run.fase = 'preguntas'; guardar(K_RUN, run); pregunta(); };
    if (practica) llenarVideos();
    document.getElementById('b-inicio').onclick = inicio;
  }

  function estadoDe(id) { return run.resp[id] || (run.resp[id] = { fase: 'r1', sel1: null, sel2: null, t: 0 }); }
  function pregunta() {
    var s = secActual(), id = s.items[s.idx], r = R[id], st = estadoDe(id);
    var texto = r.texto ? B.textos[r.texto] : null;
    var orden = run.orden[id] || indices(r);
    var progreso = '<div class="sim-prog" role="progressbar" aria-valuemin="0" aria-valuemax="' + s.items.length + '" aria-valuenow="' + (s.idx + 1) + '" aria-label="Reactivo ' + (s.idx + 1) + ' de ' + s.items.length + '"><span style="width:' + pct(s.idx, s.items.length) + '%"></span></div>';
    var cab = '<div class="sim-q-top">' + (run.primera ? '<button type="button" class="sim-ini" id="b-pausa"><span>Saltar</span></button>' : '<button type="button" class="sim-ini" id="b-pausa" aria-label="Inicio, tu avance se guarda">' + CASA_SVG + '<span>Inicio</span></button>') + (s.items.length <= 12 && !run.libre ? huellasAvance(s, s.idx) : progreso) + '<span class="sim-q-n num" aria-hidden="true">' + (s.idx + 1) + '/' + s.items.length + '</span><span id="q-reloj"></span></div>' +
      '<div class="sim-q-cab"><span class="sim-tema">' + esc(B.temas[r.tema].nombre) + '</span>' + (s.id === 'practica' ? '' : '<span>' + esc(seccion(s.id).nombre) + '</span>') + '</div>';
    if (run.primera && !s.idx && st.fase === 'r1') { var nm = (YO.nombre || SIM.nombre || '').split(' ')[0]; cab += '<div class="sim-hola"><div>' + mentor('feliz') + '</div><p>Hola' + (nm ? ', <b>' + esc(nm) + '</b>' : '') + '. Empecemos con 3 preguntas cortas. Si fallas, te doy una pista.</p></div>'; }
    var lectura = texto ? '<details class="sim-texto"' + (window.innerWidth >= 960 || s.idx === 0 || !texto.visto ? ' open' : '') + '><summary>' + ICONO.libro + '<span><b>' + esc(texto.titulo) + '</b><small>' + esc(texto.genero) + '</small></span></summary><div class="sim-texto-c' + (texto.verso ? ' verso' : '') + '">' +
      texto.parrafos.map(function (p, i) { return '<p><span class="sim-np" aria-label="' + (texto.verso ? 'Estrofa ' : 'Párrafo ') + (i + 1) + '">' + (i + 1) + '</span>' + rico(p) + '</p>'; }).join('') + '</div></details>' : '';
    var tabla = r.tabla ? '<table class="sim-tabla"><thead><tr>' + r.tabla[0].map(function (c) { return '<th>' + esc(c) + '</th>'; }).join('') + '</tr></thead><tbody>' + r.tabla.slice(1).map(function (f) { return '<tr>' + f.map(function (c) { return '<td>' + esc(c) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table>' : '';
    var cuerpo;
    if (r.tipo === 'multiple') cuerpo = cuerpoMultiple(r, st, orden);
    else if (r.tipo === 'clasificar') cuerpo = cuerpoClasificar(r, st, orden);
    else if (r.tipo === 'abierta' || r.tipo === 'numerica') {
      cuerpo = '<form class="sim-abierta" id="f-abierta" autocomplete="off"><label for="resp">' + (r.palabras ? 'Escribe lo que va en el espacio' : r.expresion ? 'Escribe la expresión' : 'Tu respuesta') + '</label><div class="sim-abierta-f">' +
        // El teclado numérico del iPhone no trae signo menos: va en TODAS las de número, para no delatar cuáles son negativas
        (r.palabras || r.expresion || st.fase === 'fin' ? '' : '<button class="btn blanco sim-signo" id="resp-signo" type="button" aria-label="Cambiar signo, positivo o negativo">±</button>') + '<input id="resp" ' + (r.palabras ? 'inputmode="text" autocapitalize="off" autocorrect="off" spellcheck="false" maxlength="40" enterkeyhint="done"' : r.expresion ? 'inputmode="text" autocapitalize="off" spellcheck="false" maxlength="60" aria-describedby="resp-ayuda"' : 'inputmode="decimal" maxlength="14"') + ' ' + (st.fase === 'fin' ? 'disabled' : '') + ' value="' + esc(st.fase === 'r2' ? '' : (st.sel2 != null ? st.sel2 : st.sel1 != null ? st.sel1 : '')) + '">' + (r.unidad ? '<span class="sim-unidad">' + esc(r.unidad) + '</span>' : '') + '<button class="btn tinta" ' + (st.fase === 'fin' ? 'disabled' : '') + '>Confirmar</button></div>' +
        (r.expresion && st.fase !== 'fin' ? '<p class="sim-nota" id="resp-ayuda">Usa ^ para potencias (x^2) y * o nada para multiplicar: 3x, 2(x+1).</p>' : '') +
        (st.sel1 != null && st.fase !== 'r1' ? '<p class="sim-nota">Primer intento: <b>' + esc(st.sel1) + '</b>' + (st.sel2 != null ? ' · Segundo intento: <b>' + esc(st.sel2) + '</b>' : '') + '</p>' : '') + '</form>';
    } else {
      cuerpo = '<div class="sim-ops" role="radiogroup" aria-label="Opciones">' + orden.map(function (o, i) {
        var cls = '', dis = st.fase === 'fin', marca = '';
        if (st.sel1 === o && o !== r.correcta) { cls = ' tachada'; dis = true; marca = ICONO.no; }
        if (st.fase === 'fin') {
          if (o === r.correcta) { cls = ' correcta'; marca = ICONO.ok; }
          else if (st.sel2 === o) { cls = ' mal'; marca = ICONO.no; }
        }
        return '<button type="button" class="sim-opc' + cls + '" role="radio" aria-checked="false" data-o="' + o + '"' + (dis ? ' disabled' : '') + '><span class="sim-letra">' + LETRAS[i] + '</span><span class="sim-opc-t">' + rico(r.opciones[o]) + '</span><span class="sim-marca">' + marca + '</span></button>';
      }).join('') + '</div>';
    }
    // La pista va justo arriba del botón para el segundo intento
    var nOps = r.opciones ? r.opciones.length : 4, atajos = r.tipo === 'clasificar' ? '<kbd>Tab</kbd> moverte · <kbd>Enter</kbd> confirmar' : '<kbd>A</kbd>–<kbd>' + LETRAS[nOps - 1] + '</kbd> ' + (r.tipo === 'multiple' ? 'marcar' : 'elegir') + ' · <kbd>Enter</kbd> confirmar';
    var accion = st.fase === 'fin' ? '' : r.tipo === 'abierta' || r.tipo === 'numerica' ? '' : '<div class="sim-acc"><span class="sim-atajos" aria-hidden="true">' + atajos + '</span><button class="btn tinta" id="b-conf" disabled>' + (st.fase === 'r2' ? 'Confirmar segundo intento' : 'Confirmar respuesta') + '</button></div>';
    // Al contestar solo cambian las opciones, el tutor y el botón: se repintan esas tres partes y la lectura, el enunciado
    // y la figura se quedan como están (antes se volvía a armar toda la pantalla y en celulares lentos se sentía el retraso)
    var qc = PARCIAL && document.getElementById('q-cuerpo'), qt = PARCIAL && document.getElementById('tutor'), qa = PARCIAL && document.getElementById('q-acc');
    if (qc && qt && qa) {
      qc.innerHTML = cuerpo; qt.innerHTML = tutor(r, st, orden); qa.innerHTML = accion;
      var hv = s.items.length <= 12 && app.querySelector('.sim-huellas'); if (hv) hv.outerHTML = huellasAvance(s, s.idx);
    }
    else h('<section class="sim-q' + (texto ? ' con-texto' : '') + '">' + cab +
      '<div class="sim-q-cols">' + lectura + '<div class="sim-q-main"><h1 class="sim-enun">' + rico(r.enunciado) + '</h1>' + (r.figura ? '<figure class="sim-fig">' + r.figura + '</figure>' : '') + tabla + '<div id="q-cuerpo">' + cuerpo + '</div>' +
      '<div id="tutor">' + tutor(r, st, orden) + '</div><div id="q-acc">' + accion + '</div></div></div></section>');
    if (texto) texto.visto = true;
    if (st.fase === 'r1') st.t0 = Date.now();
    conectarPregunta(r, st, orden);
    document.getElementById('b-pausa').onclick = run.primera ? saltarPrimeras : function () { if (st.fase === 'r1' && st.t0) { st.acum = (st.acum || 0) + Date.now() - st.t0; st.t0 = null; } detenerReloj(); guardar(K_RUN, run); subirProgreso(true); inicio(); };
    if (s.limite && st.fase === 'r1') correrReloj(); else { detenerReloj(); pintarBarra(s.limite ? relojHTML(s, true) : ''); }
  }
  // Las pistas y pasos usan {A}…{D} = posición de la opción en el banco; aquí se cambian por la letra que se ve
  function letras(txt, orden) { return rico(txt).replace(/\{([A-F])\}/g, function (_, L) { var i = orden.indexOf(LETRAS.indexOf(L)); return i < 0 ? L : LETRAS[i]; }); }
  // Por qué no la opción que eligió (r.porque, alineado con r.opciones; null en la correcta). Cambia según su error.
  function porqueHTML(r, sel, orden, clase) {
    var t = r.porque && typeof sel === 'number' && sel !== r.correcta ? r.porque[sel] : null;
    return t ? '<div class="sim-porque' + (clase ? ' ' + clase : '') + '"><span>Elegiste "' + rico(r.opciones[sel]) + '"</span><p>' + letras(t, orden) + '</p></div>' : '';
  }
  function tutor(r, st, orden) {
    if (st.fase === 'r1') return '';
    if (st.fase === 'r2') return '<div class="sim-tutor pista" role="status"><div class="sim-tutor-i sim-lobo-i">' + mentor('pensando') + '</div><div><b>Todavía no. Aquí va una pista</b>' + porqueHTML(r, st.sel1, orden) + '<p>' + letras(r.pista, orden) + '</p><small>Tienes un intento más. Esta vez te mostraremos la solución completa.</small>' + cajaVideos(r.tema, true) + '</div></div>';
    var ok1 = st.ok1, ok2 = st.ok2;
    var parcial = !ok1 && st.p1 > 0 && st.p1 < 1 ? ' Tu primer intento valió ' + n2(st.p1) + ' de 1 punto.' : '';
    var titulo = ok1 ? '¡Correcto a la primera!' : ok2 ? 'Bien, lo lograste en el segundo intento' : st.sinTiempo ? 'Se acabó el tiempo en este reactivo' : 'Esta era la respuesta correcta';
    var correcta = textoCorrecta(r, orden);
    var ultimo = secActual().idx >= secActual().items.length - 1;
    var cara = ok1 ? lobo(st.racha >= 3 ? 'festejo' : 'feliz') : ok2 ? lobo('feliz') : mentor(st.sinTiempo ? 'sorprendido' : 'tranquilo');
    var fiesta = ok1 && !st.visto ? ' sim-fiesta' : ''; st.visto = 1;
    return '<div class="sim-tutor ' + (ok1 || ok2 ? 'bien' : 'sol') + fiesta + '" role="status"><div class="sim-tutor-i sim-lobo-i">' + cara + '</div><div>' +
      '<b>' + titulo + (ok1 && st.racha >= 3 ? ' <span class="sim-seguidas">' + st.racha + ' seguidas</span>' : '') + '</b>' + ritmoHTML(st) + '<p class="sim-correcta">Respuesta: <b>' + correcta + '</b>' + (parcial ? '<small>' + parcial + '</small>' : '') + '</p>' +
      (ok1 ? '' : (st.sel2 !== st.sel1 ? porqueHTML(r, st.sel2, orden) : '') + porqueHTML(r, st.sel1, orden, st.sel2 != null && st.sel2 !== st.sel1 ? 'antes' : '')) +
      '<details' + (ok1 ? '' : ' open') + '><summary>Solución paso a paso</summary><ol class="sim-pasos">' + r.pasos.map(function (p) { return '<li>' + letras(p, orden) + '</li>'; }).join('') + '</ol>' +
      '<div class="sim-regla"><span>La regla</span><p>' + letras(r.regla, orden) + '</p></div></details>' + (ok1 ? '' : cajaVideos(r.tema, true, r.id)) + apunteHTML(r) + '</div></div>' +
      '<div class="sim-acc"><button class="btn tinta" id="b-sig">' + (ultimo ? (run.primera ? 'Ver cómo me fue' : 'Terminar sección') : 'Siguiente') + ' ' + FL + '</button></div>';
  }
  // Tu tiempo en el reactivo contra el ritmo del simulacro (límite de la sección entre sus reactivos). Solo con cronómetro.
  function ritmoHTML(st) {
    var s = secActual(); if (!s || !s.limite || st.seg == null) return '';
    var r = s.limite / s.items.length, bien = st.seg <= r;
    return '<p class="sim-ritmo' + (bien ? ' a-tiempo' : ' lento') + '">Tardaste <b class="num">' + mmss(st.seg) + '</b> · el ritmo de este simulacro es <b class="num">' + mmss(r) + '</b> por pregunta' + (bien ? '' : '. Si tardas así en todas, no te alcanza el tiempo.') + '</p>';
  }
  // 6,050 es separador de miles; 2,5 es decimal (logica.js › numero)
  function normal(v) { return L.numero(v); }
  // Puntos del reactivo (0 a 1): las de varias respuestas del EXCOBA dan crédito parcial por elemento
  function esCorrecta(r, v) { return L.calificar(r, v) === 1; }
  // Respuesta correcta en texto (con letras según el orden que ve el estudiante)
  function textoCorrecta(r, orden) {
    if (r.tipo === 'abierta' || r.tipo === 'numerica') return rico(r.respuestas[0] + (r.unidad ? ' ' + r.unidad : ''));
    if (r.tipo === 'multiple') return r.correctas.slice().sort(function (a, b) { return orden.indexOf(a) - orden.indexOf(b); }).map(function (o) { return LETRAS[orden.indexOf(o)] + ') ' + rico(r.opciones[o]); }).join(' · ');
    if (r.tipo === 'clasificar') return orden.map(function (k) { return rico(r.elementos[k].texto) + ' → ' + rico(r.categorias[r.elementos[k].categoria]); }).join(' · ');
    return LETRAS[orden.indexOf(r.correcta)] + ') ' + rico(r.opciones[r.correcta]);
  }
  function textoRespuesta(r, v, orden) {
    if (v == null) return '—';
    if (r.tipo === 'abierta' || r.tipo === 'numerica') return esc(v);
    if (r.tipo === 'multiple') return v.length ? v.slice().sort(function (a, b) { return orden.indexOf(a) - orden.indexOf(b); }).map(function (o) { return rico(r.opciones[o]); }).join(' · ') : '—';
    if (r.tipo === 'clasificar') return orden.map(function (k) { return rico(r.elementos[k].texto) + ' → ' + (v[k] != null ? rico(r.categorias[v[k]]) : '—'); }).join(' · ');
    return rico(r.opciones[v]);
  }
  // Seleccionar varios: casillas; se confirma al marcar exactamente las que pide el enunciado
  function cuerpoMultiple(r, st, orden) {
    var n = r.correctas.length, previas = st.fase === 'r2' && Array.isArray(st.sel1) ? st.sel1 : [];
    return '<p class="sim-nota sim-cuantas" id="cuantas" aria-live="polite">Marca ' + n + ' · llevas <b>0</b></p><div class="sim-ops" role="group" aria-label="Opciones (marca ' + n + ')">' + orden.map(function (o, i) {
      var cls = ' multi', dis = st.fase === 'fin', marca = '', bien = r.correctas.indexOf(o) >= 0;
      if (previas.indexOf(o) >= 0 && !bien) { cls += ' tachada'; dis = true; marca = ICONO.no; }
      if (st.fase === 'fin') {
        var ult = Array.isArray(st.sel2) ? st.sel2 : st.sel1 || [];
        if (bien) { cls += ' correcta'; marca = ICONO.ok; } else if (ult.indexOf(o) >= 0) { cls += ' mal'; marca = ICONO.no; }
      }
      return '<button type="button" class="sim-opc' + cls + '" role="checkbox" aria-checked="false" data-o="' + o + '"' + (dis ? ' disabled' : '') + '><span class="sim-letra">' + LETRAS[i] + '</span><span class="sim-opc-t">' + rico(r.opciones[o]) + '</span><span class="sim-marca">' + marca + '</span></button>';
    }).join('') + '</div>';
  }
  // Clasificar o ubicar: por cada elemento, un grupo de botones con las categorías (en lugar de arrastrar; sirve en celular y con teclado)
  function cuerpoClasificar(r, st, orden) {
    var fin = st.fase === 'fin', ult = Array.isArray(st.sel2) ? st.sel2 : st.sel1 || [];
    return '<ol class="sim-clas">' + orden.map(function (k, i) {
      var e = r.elementos[k], bien = fin && ult[k] === e.categoria;
      return '<li class="sim-clas-f' + (fin ? (bien ? ' bien' : ' mal') : '') + '"><span class="sim-clas-t" id="cl-' + i + '">' + rico(e.texto) + (fin ? '<span class="sim-marca">' + (bien ? ICONO.ok : ICONO.no) + '</span>' : '') + '</span>' +
        '<span class="sim-clas-ops" role="radiogroup" aria-labelledby="cl-' + i + '">' + r.categorias.map(function (c, j) {
          var cls = fin ? (j === e.categoria ? ' correcta' : ult[k] === j ? ' mal' : '') : '';
          return '<button type="button" class="sim-cat' + cls + '" role="radio" aria-checked="' + (fin && ult[k] === j) + '" data-k="' + k + '" data-c="' + j + '"' + (fin ? ' disabled' : '') + '>' + rico(c) + '</button>';
        }).join('') + '</span></li>';
    }).join('') + '</ol>';
  }
  function responder(r, st, v) {
    var s = secActual();
    if (st.fase === 'r1' && run.sinTutor) {
      // Examen completo: como en la PAA, una sola respuesta y a la siguiente; las explicaciones van en el reporte
      marcarDia();
      st.sel1 = v; st.p1 = L.calificar(r, v); st.ok1 = st.p1 === 1; st.fase = 'fin';
      if (st.t0) { st.seg = Math.round(((st.acum || 0) + Date.now() - st.t0) / 1000); st.t0 = null; }
      s.idx++; guardar(K_RUN, run); subirProgreso();
      if (s.idx >= s.items.length) { detenerReloj(); finSeccion(); } else pregunta();
      return;
    }
    marcarDia();
    if (st.fase === 'r1') {
      st.sel1 = v; st.p1 = L.calificar(r, v); st.ok1 = st.p1 === 1;
      if (st.t0) { st.seg = Math.round(((st.acum || 0) + Date.now() - st.t0) / 1000); st.t0 = null; }
      run.seguidas = st.ok1 ? (run.seguidas || 0) + 1 : 0; st.racha = run.seguidas;
      st.fase = st.ok1 ? 'fin' : 'r2';
      detenerReloj();
    } else if (st.fase === 'r2') {
      st.sel2 = v; st.ok2 = esCorrecta(r, v); st.fase = 'fin';
    }
    MANTENER = true; PARCIAL = true; pregunta(); PARCIAL = false; MANTENER = false;
    var t = document.getElementById('tutor'); if (t && t.firstChild) t.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    // Guardar en el celular después de pintar: la respuesta se ve al instante
    setTimeout(function () { guardar(K_RUN, run); subirProgreso(); }, 0);
    void s;
  }
  function conectarPregunta(r, st, orden) {
    var elegido = null, conf = document.getElementById('b-conf');
    if (r.tipo === 'multiple') {
      var marcadas = [], n = r.correctas.length, cuantas = document.getElementById('cuantas');
      app.querySelectorAll('.sim-opc').forEach(function (b) {
        b.onclick = function () {
          var o = Number(b.dataset.o), k = marcadas.indexOf(o);
          if (k >= 0) marcadas.splice(k, 1); else if (marcadas.length < n) marcadas.push(o); else return;
          var si = marcadas.indexOf(o) >= 0; b.classList.toggle('sel', si); b.setAttribute('aria-checked', String(si));
          if (cuantas) cuantas.innerHTML = 'Marca ' + n + ' · llevas <b>' + marcadas.length + '</b>';
          if (conf) conf.disabled = marcadas.length !== n;
        };
      });
      if (conf) conf.onclick = function () { if (marcadas.length === n) responder(r, st, marcadas.slice()); };
    } else if (r.tipo === 'clasificar') {
      var asign = r.elementos.map(function () { return null; });
      app.querySelectorAll('.sim-cat').forEach(function (b) {
        b.onclick = function () {
          var k = Number(b.dataset.k); asign[k] = Number(b.dataset.c);
          app.querySelectorAll('.sim-cat[data-k="' + k + '"]').forEach(function (x) { var si = x === b; x.classList.toggle('sel', si); x.setAttribute('aria-checked', String(si)); });
          if (conf) conf.disabled = asign.some(function (x) { return x == null; });
        };
      });
      if (conf) conf.onclick = function () { if (!asign.some(function (x) { return x == null; })) responder(r, st, asign.slice()); };
    } else {
      app.querySelectorAll('.sim-opc').forEach(function (b) {
        b.onclick = function () {
          app.querySelectorAll('.sim-opc').forEach(function (x) { x.classList.remove('sel'); x.setAttribute('aria-checked', 'false'); });
          b.classList.add('sel'); b.setAttribute('aria-checked', 'true'); elegido = Number(b.dataset.o); if (conf) conf.disabled = false;
        };
      });
      if (conf) conf.onclick = function () { if (elegido != null) responder(r, st, elegido); };
    }
    var f = document.getElementById('f-abierta');
    if (f) f.onsubmit = function (e) {
      e.preventDefault(); var v = document.getElementById('resp').value;
      if (r.palabras ? !v.trim() : r.expresion ? !L.expresion(v) : isNaN(normal(v))) { document.getElementById('resp').setCustomValidity(r.palabras ? 'Escribe tu respuesta.' : r.expresion ? 'Escribe una expresión, como 2x+6 o (x+1)^2.' : 'Escribe un número (puede ser fracción, como 3/4).'); document.getElementById('resp').reportValidity(); return; }
      responder(r, st, v.trim());
    };
    var inp = document.getElementById('resp'); if (inp) inp.oninput = function () { inp.setCustomValidity(''); };
    var sg = document.getElementById('resp-signo');
    if (sg) {
      sg.onpointerdown = function (e) { e.preventDefault(); };   // no le quita el foco al campo: el teclado se queda abierto
      sg.onclick = function () { inp.value = L.cambiarSigno(inp.value); inp.setCustomValidity(''); inp.focus(); };
    }
    var sig = document.getElementById('b-sig');
    if (sig) sig.onclick = function () { var s = secActual(); s.idx++; if (s.idx >= s.items.length) { guardar(K_RUN, run); finSeccion(); } else { pregunta(); setTimeout(function () { guardar(K_RUN, run); }, 0); } };
    conectarApunte(r);
    llenarVideos();
    void orden;
  }

  document.addEventListener('keydown', function (e) {
    if (e.metaKey || e.ctrlKey || e.altKey || !app.querySelector('.sim-q') || VP) return;
    var t = e.target; if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA')) return;
    var k = e.key.toLowerCase(), i = 'abcdef'.indexOf(k); if (i < 0) i = '123456'.indexOf(k);
    var ops = app.querySelectorAll('.sim-opc');
    if (i >= 0 && ops[i] && !ops[i].disabled) { e.preventDefault(); ops[i].click(); ops[i].focus(); return; }
    if (k === 'enter') {
      var b = document.getElementById('b-sig') || document.getElementById('b-conf');
      if (b && !b.disabled) { e.preventDefault(); b.click(); }
    }
  });
  // Con el cronómetro corriendo, avisa antes de cerrar la pestaña (el avance se guarda igual)
  window.addEventListener('beforeunload', function (e) { if (reloj) { e.preventDefault(); e.returnValue = ''; } });

  // ---------- cronómetro (solo corre en el primer intento) ----------
  function relojHTML(s, pausado) {
    var resta = s.limite - s.usado, poco = resta <= 60;
    return '<span class="sim-reloj' + (poco ? ' poco' : '') + (pausado ? ' pausa' : '') + '" role="timer" aria-label="Tiempo restante ' + mmss(resta) + (pausado ? ', en pausa' : '') + '">' + ICONO.reloj + '<b class="num">' + mmss(resta) + '</b>' + (pausado ? '<small>pausa</small>' : '') + '</span>';
  }
  function correrReloj() {
    detenerReloj();
    var s = secActual(), id = s.items[s.idx], antes = Date.now();
    pintarBarra(relojHTML(s));
    reloj = setInterval(function () {
      var ahora = Date.now(), d = (ahora - antes) / 1000; antes = ahora;
      s.usado += d; estadoDe(id).t += d;
      if (s.usado >= s.limite) { s.usado = s.limite; tiempoAgotado(); return; }
      pintarBarra(relojHTML(s));
      if (Math.round(s.usado) % 5 === 0) guardar(K_RUN, run);
    }, 1000);
  }
  function detenerReloj() { if (reloj) { clearInterval(reloj); reloj = null; } }
  function tiempoAgotado() {
    detenerReloj();
    var s = secActual();
    s.cerrada = true;
    // Lo que no se respondió cuenta como no contestado (no suma puntos)
    s.items.slice(s.idx).forEach(function (id) { var st = estadoDe(id); if (st.fase === 'r1') { st.fase = 'fin'; st.ok1 = false; st.sinTiempo = true; } });
    guardar(K_RUN, run);
    finSeccion(true);
  }
  function finSeccion(sinTiempo) {
    detenerReloj(); pintarBarra();
    var s = secActual(), res = calcSeccion(s), ultima = run.actual >= run.secciones.length - 1;
    if (ultima) { terminar(); return; }
    var sig = seccion(run.secciones[run.actual + 1].id);
    h('<section class="sim-intro"><span class="sim-paso">Sección ' + (run.actual + 1) + ' de ' + run.secciones.length + ' terminada</span>' +
      '<h1>' + (sinTiempo ? 'Se acabó el tiempo de ' : 'Terminaste ') + esc(seccion(s.id).nombre) + '</h1>' +
      '<ul class="sim-datos"><li><b class="num">' + res.aciertos + '/' + res.total + '</b><span>a la primera</span></li><li><b class="num">' + res.segundo + '</b><span>en el 2.º intento</span></li><li><b class="num">' + mmss(res.tiempo) + '</b><span>de ' + mmss(res.limite) + '</span></li></ul>' +
      '<p class="sim-lead">Respira un momento. Sigue <b>' + esc(sig.nombre) + '</b>: ' + sig.reactivos + ' reactivos en ' + sig.minutos + ' minutos.</p>' +
      '<div class="botones"><button class="btn tinta" id="b-sig">Ir a ' + esc(sig.nombre) + ' ' + FL + '</button><button class="btn blanco" id="b-inicio">Pausar y volver al inicio</button></div></section>');
    document.getElementById('b-sig').onclick = function () { run.actual++; run.fase = 'intro'; guardar(K_RUN, run); introSeccion(); };
    document.getElementById('b-inicio').onclick = function () { run.actual++; run.fase = 'intro'; guardar(K_RUN, run); subirProgreso(true); inicio(); };
  }

  // ---------- cálculo de resultados ----------
  function calcSeccion(s) {
    var ok = 0, seg = 0, w = 0, wt = 0, sinR = 0;
    s.items.forEach(function (id) {
      var r = R[id], st = run.resp[id] || {}, p = PESO[r.dificultad] || 1;
      // p1: puntos del primer intento (crédito parcial en las de varias respuestas); los reactivos viejos solo traen ok1
      var q = st.p1 != null ? st.p1 : st.ok1 ? 1 : 0;
      wt += p; ok += q; w += p * q; if (!st.ok1 && st.ok2) seg++;
      if (st.sinTiempo || st.fase !== 'fin') sinR++;
    });
    // PAA: 200–800 ponderado por dificultad · por aciertos: porcentaje de aciertos a la primera
    // Lectura, Redacción y Matemáticas: tabla de conversión de aciertos (como el examen real); Inglés no está en la tabla
    var parte = esPAA() ? L.parteDeSeccion(s.id) : null;
    var puntaje = parte ? L.puntajeTabla(ok, s.items.length, parte) : esPAA() ? Math.round((200 + 600 * (wt ? w / wt : 0)) / 10) * 10 : pct(ok, s.items.length);
    return { id: s.id, puntaje: puntaje, aciertos: n2(ok), segundo: seg, total: s.items.length, tiempo: Math.round(s.usado), limite: s.limite, sinResponder: sinR };
  }
  function terminar() {
    detenerReloj();
    var secs = run.secciones.map(calcSeccion), temas = {}, fallados = [], vistos_ = [];
    run.secciones.forEach(function (s) { s.items.forEach(function (id) {
      var r = R[id], st = run.resp[id] || {};
      var t = temas[r.tema] || (temas[r.tema] = { ok: 0, total: 0, seg: 0, d: 0, dok: 0 });
      var q = st.p1 != null ? st.p1 : st.ok1 ? 1 : 0, dif = r.dificultad || 2;
      t.total++; t.ok = n2(t.ok + q); if (q < 1) fallados.push(id);
      t.d += dif; t.dok = n2(t.dok + dif * q); t.seg += st.seg || 0;
      vistos_.push(id);
    }); });
    var global = null;
    if (esIntento(run.modo) && esPAA()) {
      var base = secs.filter(function (s) { return (CFG.globalSecciones || []).indexOf(s.id) >= 0; });
      global = base.length ? Math.round(base.reduce(function (a, s) { return a + s.puntaje; }, 0) / base.length / 10) * 10 : null;
    } else if (esIntento(run.modo)) {
      // Aciertos estimados sobre el examen completo (en Calentamiento y Medio se escalan a su tamaño)
      var okT = n2(secs.reduce(function (a, s) { return a + s.aciertos; }, 0)), totT = secs.reduce(function (a, s) { return a + s.total; }, 0);
      global = totT ? Math.round(okT / totT * CFG.examenReactivos) : null;
    }
    var res = { modo: run.modo, tutor: !!run.conTutor || undefined, area: run.area || null, secciones: secs, temas: temas, fallados: fallados, vistos: vistos_, global: global, meta: meta(), fecha: new Date().toISOString(),
      resp: run.resp, orden: run.orden, items: run.secciones.map(function (s) { return s.items; }) };
    if (run.libre) res.libre = run.libre;
    res.confianza = confianza(res, ultimoCompleto()).total;
    var intento = run.intento || null, primera = run.primera;
    clearTimeout(SUBE); SUBE = null;
    marcarVistos(vistos_);
    run.fase = 'fin'; guardar(K_RUN, null); run = null;
    // Al servidor solo va el resumen (el detalle de respuestas se queda para este reporte)
    var envio = { modo: res.modo, tutor: res.tutor, area: res.area, intento: intento, secciones: secs, temas: temas, fallados: fallados, global: global, meta: res.meta, confianza: res.confianza };
    YO.historial.unshift(Object.assign({ fecha: res.fecha, vistos: vistos_ }, envio));
    if (intento) cuentaDe(res.modo).abierto = null;
    api('resultados', { method: 'POST', body: JSON.stringify(envio) }).catch(function (e) {
      // Sin conexión: se guarda y se reintenta al volver a abrir el simulador
      if (!e.status) { guardar(K_PEND, envio); var a = document.getElementById('aviso-guardar'); if (a) a.hidden = false; }
    });
    if (primera) finPrimeras(res); else reporte(res, false);
  }

  // Medidor de preparación: combina nivel frente a la meta, tiempo, consistencia por tema, aprendizaje con el tutor y tendencia
  // Reactivos que no salieron completos a la primera. Con crédito parcial (EXCOBA) no es total − aciertos: uno de 0.5 puntos
  // también es un error. Se cuentan los fallados (el servidor guarda hasta 150) y nunca menos que lo que falta en puntos.
  function errores(res, secs) {
    var falta = Math.ceil(secs.reduce(function (a, s) { return a + s.total - s.aciertos; }, 0) - 1e-9);
    var rec = secs.reduce(function (a, s) { return a + s.segundo; }, 0);
    return Math.max(falta, rec, Array.isArray(res.fallados) && secs.length === res.secciones.length ? res.fallados.length : 0);
  }
  function confianza(res, previo) {
    var m = esPAA() ? (res.meta || meta()) : Math.round(100 * (res.meta || meta()) / CFG.examenReactivos), secs = res.secciones.filter(function (s) { return s.total; });
    var holgura = esPAA() ? 300 : 50;   // la mitad del rango de cada sección
    var nivel = secs.length ? secs.reduce(function (a, s) { return a + clamp(1 - Math.max(0, m - s.puntaje) / holgura, 0, 1); }, 0) / secs.length : 0;
    var conLimite = secs.filter(function (s) { return s.limite; });
    var tiempo = conLimite.length ? conLimite.reduce(function (a, s) { return a + (s.total - (s.sinResponder || 0)) / s.total; }, 0) / conLimite.length : 1;
    var ts = Object.keys(res.temas).map(function (k) { return res.temas[k]; });
    var consist = ts.length ? ts.filter(function (t) { return t.ok / t.total >= .6; }).length / ts.length : 0;
    var fallos = errores(res, secs), recup = secs.reduce(function (a, s) { return a + s.segundo; }, 0);
    var aprend = fallos ? recup / fallos : 1;
    var tend = .5;
    var umbral = esPAA() ? 10 : 3;
    if (previo && previo.global && res.global) tend = res.global > previo.global + umbral ? 1 : res.global < previo.global - umbral ? .2 : .6;
    var partes = { nivel: nivel, tiempo: tiempo, consist: consist, aprend: aprend, tend: tend };
    var total = Math.round(100 * (.5 * nivel + .15 * tiempo + .15 * consist + .1 * aprend + .1 * tend));
    return { total: clamp(total, 0, 100), partes: partes };
  }
  function estado(c) {
    if (c >= 85) return { nombre: 'Listo para el examen', clase: 'listo' };
    if (c >= 70) return { nombre: 'Casi listo', clase: 'casi' };
    if (c >= 50) return { nombre: 'En construcción', clase: 'medio' };
    return { nombre: 'Base inicial', clase: 'base' };
  }
  function temasDebiles(temas, n) {
    return Object.keys(temas || {}).map(function (k) { var t = temas[k]; return { id: k, nombre: (B.temas[k] || {}).nombre || k, ok: t.ok, total: t.total, p: t.ok / t.total }; })
      .filter(function (t) { return B.temas[t.id] && t.p < .6; }).sort(function (a, b) { return a.p - b.p || b.total - a.total; }).slice(0, n);
  }
  function nivelIngles(s) { var p = s.aciertos / s.total; return p < .4 ? 'Novato' : p < .6 ? 'Básico' : p < .8 ? 'Intermedio' : 'Avanzado'; }

  // ---------- reporte (dashboard de retroalimentación) ----------
  function medidor(v, tam) {
    var r = 52, L = Math.PI * r, e = estado(v);
    return '<svg class="sim-medidor e-' + e.clase + '" viewBox="0 0 120 70" width="' + tam + '" role="img" aria-label="Medidor de preparación: ' + v + ' de 100">' +
      '<path class="sim-med-f" d="M8 64a52 52 0 0 1 104 0" pathLength="' + L + '"/>' +
      '<path class="sim-med-v" d="M8 64a52 52 0 0 1 104 0" stroke-dasharray="' + (L * v / 100) + ' ' + L + '" pathLength="' + L + '"/>' +
      '<text x="60" y="58" text-anchor="middle" class="num">' + v + '</text></svg>';
  }
  function mensaje(res, c) {
    var m = res.meta, secs = res.secciones.filter(function (s) { return s.id !== 'practica'; });
    if (!secs.length) {
      var ok = res.secciones[0].aciertos, tot = res.secciones[0].total, rec = res.secciones[0].segundo;
      return 'Acertaste ' + ok + ' de ' + tot + ' a la primera y recuperaste ' + rec + ' con la pista del tutor. ' + (ok / tot >= .7 ? 'Estos temas ya se están volviendo tuyos: pásalos a un simulacro con tiempo.' : 'Repite esta práctica en un par de días: la segunda vuelta es donde se fija el método.');
    }
    var bajo = secs.slice().sort(function (a, b) { return a.puntaje - b.puntaje; })[0], alto = secs.slice().sort(function (a, b) { return b.puntaje - a.puntaje; })[0];
    if (!esPAA()) return mensajeAciertos(res, c, bajo, alto);
    var ref = res.global || bajo.puntaje, dist = m - ref, txt = '';
    if (res.global) txt += dist > 0 ? 'Estás a <b>' + dist + ' puntos</b> de tu meta de ' + m + ' en promedio. ' : 'Tu promedio estimado (' + res.global + ') <b>ya alcanza tu meta</b> de ' + m + '. ';
    if (alto.puntaje >= m) txt += 'Tienes bases sólidas en <b>' + esc(seccion(alto.id).nombre) + '</b> (' + alto.puntaje + '). ';
    else if (alto !== bajo) txt += 'Tu sección más fuerte es <b>' + esc(seccion(alto.id).nombre) + '</b> (' + alto.puntaje + '). ';
    if (bajo.puntaje < m) {
      var faltan = Math.max(1, Math.ceil((m - bajo.puntaje) / 600 * bajo.total));
      txt += 'Tu mayor oportunidad está en <b>' + esc(seccion(bajo.id).nombre) + '</b>: subir de ' + bajo.puntaje + ' a ' + m + ' equivale a acertar unos <b>' + faltan + ' reactivo' + (faltan > 1 ? 's' : '') + ' más</b> de cada ' + bajo.total + '.';
    } else txt += 'Todas tus secciones están en tu meta: mantén el ritmo con un simulacro por semana.';
    if (c.partes.tend === 1) txt += ' Además, <b>mejoraste</b> respecto a tu simulacro anterior.';
    return txt;
  }
  // Mensaje del reporte para exámenes por aciertos (UNAM, ECOEMS): distancia a la meta y materia con más oportunidad
  function mensajeAciertos(res, c, bajo, alto) {
    var m = res.meta || meta(), T = CFG.examenReactivos, mp = Math.round(100 * m / T), txt = '';
    if (res.global != null) txt += res.global < m ? 'Llevas unos <b>' + res.global + ' aciertos de ' + T + '</b>: te faltan <b>' + (m - res.global) + '</b> para tu meta de ' + m + '. ' : 'Llevas unos <b>' + res.global + ' aciertos de ' + T + '</b>: <b>ya alcanzas tu meta</b> de ' + m + '. ';
    if (alto !== bajo) txt += 'Tu materia más fuerte es <b>' + esc(seccion(alto.id).nombre) + '</b> (' + alto.puntaje + ' % de aciertos). ';
    if (bajo.puntaje < mp) txt += 'Tu mayor oportunidad está en <b>' + esc(seccion(bajo.id).nombre) + '</b>: ' + bajo.aciertos + ' de ' + bajo.total + ' a la primera; subir a ' + mp + ' % en esa materia te acerca a tu meta.';
    else txt += 'Todas tus materias están al nivel de tu meta: mantén el ritmo con un simulacro por semana.';
    if (c.partes.tend === 1) txt += ' Además, <b>mejoraste</b> respecto a tu simulacro anterior.';
    return txt;
  }
  // Con CFG.ponderacion ({ seccion: peso en % }, p. ej. la ficha técnica de la prepa UG): aciertos de cada área por su peso, sobre 100
  function ponderadoHTML(res, secs) {
    // Con CFG.globalSin ([secciones], p. ej. el Inglés diagnóstico del EXANI-II): aciertos sin esas secciones, como el puntaje global
    if (CFG.globalSin && esIntento(res.modo)) {
      var dentro = secs.filter(function (s) { return CFG.globalSin.indexOf(s.id) < 0 && s.total; });
      var ac = dentro.reduce(function (a, s) { return a + s.aciertos; }, 0), tot = dentro.reduce(function (a, s) { return a + s.total; }, 0);
      return tot && dentro.length < secs.length ? '<p class="sim-global">' + esc(CFG.globalSinNombre || 'Sin las secciones diagnósticas') + ' <b class="num">' + ac + '</b><small> / ' + tot + '</small></p>' : '';
    }
    var P = CFG.ponderacion; if (!P || !esIntento(res.modo)) return '';
    var ids = Object.keys(P); if (!ids.every(function (k) { return secs.some(function (s) { return s.id === k && s.total; }); })) return '';
    var v = secs.reduce(function (a, s) { return a + (P[s.id] || 0) * s.aciertos / s.total; }, 0);
    return '<p class="sim-global">' + esc(CFG.ponderacionNombre || 'Con los pesos del examen') + ' <b class="num">' + Math.round(v) + '</b><small> / 100</small></p>';
  }
  // ---------- la manada en pantalla ----------

  function conectarManada() {
    var b = document.getElementById('b-lobo'); if (b) b.onclick = function () { pantallaLobo(false); };
    var l = document.getElementById('b-logros'); if (l) l.onclick = pantallaLogros;
    var lr = document.getElementById('b-logros-r'); if (lr) lr.onclick = pantallaLogros;
  }
  function fraseReporte(c) {
    var n = nombreLobo();
    return c >= 70 ? n + ': ¡así se hace! Ya estás cerca de lo que pide tu examen.' : c >= 45 ? n + ': vas bien. Refuerza los temas de abajo y el siguiente sale mejor.' : n + ': aquí empieza tu avance. Cada tema que refuerces te suma puntos.';
  }
  // Logros que se acaban de ganar con este resultado (los ya vistos se guardan por cuenta y simulador)
  function logrosNuevosHTML() {
    var d = diasPractica(), ahora = L.logros(YO.historial, d, meta()), vistos = leer(K_LOGROS);
    if (!vistos) vistos = L.logros(YO.historial.slice(1), d.slice(0, -1), meta()).filter(function (x) { return x.ok; }).map(function (x) { return x.id; });
    var nuevos = ahora.filter(function (x) { return x.ok && vistos.indexOf(x.id) < 0; });
    guardar(K_LOGROS, ahora.filter(function (x) { return x.ok; }).map(function (x) { return x.id; }));
    if (!nuevos.length) return '';
    return '<div class="sim-card sim-logro-nuevo sim-fiesta">' + lobo('festejo') + '<div><span class="etiqueta">' + (nuevos.length === 1 ? 'Logro nuevo' : nuevos.length + ' logros nuevos') + '</span>' +
      nuevos.map(function (x) { return '<p><b>' + esc(x.nombre) + '.</b> ' + esc(x.texto) + '</p>'; }).join('') + '</div></div>';
  }
  function pantallaLogros() {
    var d = diasPractica(), lg = L.logros(YO.historial, d, meta()), ok = lg.filter(function (x) { return x.ok; }).length;
    h('<section class="sim-intro sim-logros"><div class="sim-logros-c">' + lobo(ok ? 'feliz' : 'tranquilo') + '<div><h1>Tus logros</h1><p class="sim-lead">' + ok + ' de ' + lg.length + '. Mejor racha: <b>' + L.mejorRacha(d) + ' ' + (L.mejorRacha(d) === 1 ? 'día' : 'días') + '</b> · preguntas contestadas: <b class="num">' + L.miles(L.preguntasDe(YO.historial)) + '</b></p></div></div>' +
      '<ul class="sim-logros-l">' + lg.map(function (x) { return '<li class="' + (x.ok ? 'si' : 'no') + '"><span class="sim-logro-m" aria-hidden="true">' + (x.ok ? ICONO.ok : ICONO.candado) + '</span><span><b>' + esc(x.nombre) + '</b><small>' + esc(x.texto) + '</small></span><span class="sr">' + (x.ok ? 'Ganado' : 'Pendiente') + '</span></li>'; }).join('') + '</ul>' +
      '<div class="botones"><button class="btn tinta" id="b-inicio">' + (location.hash === '#perfil' ? 'Volver a mi perfil' : 'Volver al inicio') + '</button></div></section>');
    document.getElementById('b-inicio').onclick = volverDeLobo;
  }
  // El vestidor: pelaje, playera y una prenda por lugar (cabeza, lentes, cuello, espalda), cada una con su color, más el nombre.
  // La primera vez sale antes del inicio («Después» deja uno gris). Las prendas viven en src/simulador/lobo.js (LB.PRENDAS).
  var PESTANAS = [['pelaje', 'Pelaje'], ['playera', 'Playera'], ['cabeza', 'Cabeza'], ['lentes', 'Lentes'], ['cuello', 'Cuello'], ['espalda', 'Espalda']];
  function pantallaLobo(primera) {
    var x = Object.assign({ pelaje: 'gris', accesorio: 'ninguno', playera: 'morado', nombre: '' }, miLobo() || {}), tab = primera ? 'pelaje' : 'cabeza', cara = 'feliz';
    var ver = function () { return document.getElementById('lobo-ver'); };
    var pinta = function (brinca) {
      var v = ver(); v.innerHTML = LB.loboSVG(Object.assign({}, x, { animo: cara, titulo: x.nombre || 'Tu lobito', ansioso: true }));
      if (brinca) { v.classList.remove('brinca'); void v.offsetWidth; v.classList.add('brinca'); }
      document.getElementById('b-lobo-nada').disabled = !LB.vestido(x);
    };
    var op = function (k, id, dentro, nombre, clase) {
      var sel = (x[k] || '') === id || (!x[k] && clase === 'sim-ves-c' && x[tab] && LB.PRENDAS[tab][x[tab]][1] === id);   // sin color elegido: el de fábrica
      return '<button type="button" role="radio" aria-checked="' + sel + '" class="' + clase + (sel ? ' sel' : '') + '" data-k="' + k + '" data-v="' + id + '"' + (clase === 'sim-ves-c' ? ' aria-label="' + esc(nombre) + '" title="' + esc(nombre) + '"' : '') + '>' + dentro + (clase === 'sim-ves-c' ? '' : '<span>' + esc(nombre) + '</span>') + '</button>';
    };
    var panel = function () {
      var s, ops, col = '';
      if (tab === 'pelaje' || tab === 'playera') {
        ops = tab === 'pelaje' ? LB.PELAJES : LB.PLAYERAS;
        s = '<div class="sim-ves-g" role="radiogroup" aria-label="' + (tab === 'pelaje' ? 'Pelaje' : 'Playera') + '">' + Object.keys(ops).map(function (id) { var o = ops[id]; return op(tab, id, '<i style="background:' + (o.base || o[1]) + '"></i>', o.nombre || o[0], 'sim-ves-o'); }).join('') + '</div>';
      } else {
        ops = LB.PRENDAS[tab]; var p = ops[x[tab]];
        // Los colores van pegados a la vista previa: se ven aunque la prenda esté hasta abajo. Sin prenda que pintar, apagados
        col = '<div class="sim-ves-cs' + (p && p[1] ? '' : ' no') + '"' + (p && p[1] ? '' : ' inert') + ' role="radiogroup" aria-label="Color">' + Object.keys(LB.COLORES).map(function (id) { return op(tab + 'C', id, '<i style="background:' + LB.COLORES[id][1] + '"></i>', LB.COLORES[id][0], 'sim-ves-c'); }).join('') + '</div>';
        s = '<div class="sim-ves-g" role="radiogroup" aria-label="Prendas">' + op(tab, '', '<svg viewBox="0 0 24 24" class="sim-ves-no" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M6 18L18 6"/></svg>', 'Nada', 'sim-ves-o') +
          Object.keys(ops).map(function (id) { return op(tab, id, LB.prendaSVG(tab, id, x[tab] === id ? x[tab + 'C'] : ''), ops[id][0], 'sim-ves-o'); }).join('') + '</div>';
      }
      document.getElementById('ves-panel').innerHTML = s; document.getElementById('ves-color').innerHTML = col;
      app.querySelectorAll('.sim-ves-t').forEach(function (b) { var on = b.dataset.t === tab; b.classList.toggle('sel', on); b.setAttribute('aria-selected', String(on)); b.classList.toggle('puesto', !!x[b.dataset.t] && !!LB.PRENDAS[b.dataset.t]); });
    };
    h('<section class="sim-intro sim-lobo">' +
      '<div class="sim-lobo-cab">' + (primera ? mentor('feliz') : '') + '<div><h1>' + (primera ? 'Bienvenido a la manada' : 'El vestidor') + '</h1><p class="sim-lead">' + (primera ? (YO.historial.length ? 'Este lobito te acompaña en cada práctica. Vístelo ahora o sigue y lo cambias después.' : 'Soy Vorka Wolf. Te voy a dar pistas cuando falles. Este lobito te acompaña en cada práctica. Vístelo ahora o empieza ya y lo cambias después.') : 'Vístelo como quieras. Te acompaña en todos los simuladores de Vorka.') + '</p></div></div>' +
      '<div class="sim-ves"><div class="sim-ves-l"><button type="button" class="sim-lobo-ver" id="lobo-ver" aria-label="Ver otra cara de tu lobito"></button>' +
      '<div class="sim-ves-b"><button type="button" id="b-lobo-azar">Sorpréndeme</button><button type="button" id="b-lobo-nada">Quitar todo</button></div><div id="ves-color"></div></div>' +
      '<div class="sim-ves-r"><div class="sim-ves-ts" role="tablist" aria-label="Vestidor">' + PESTANAS.map(function (p) { return '<button type="button" role="tab" class="sim-ves-t" data-t="' + p[0] + '">' + p[1] + '</button>'; }).join('') + '</div><div id="ves-panel" role="tabpanel"></div>' +
      '<label class="sim-lobo-n" for="lobo-nombre">Ponle nombre <small>(opcional)</small></label><input id="lobo-nombre" maxlength="20" autocomplete="off" placeholder="Ej. Toto" value="' + esc(x.nombre) + '">' +
      '</div></div><div class="botones sim-ves-fin' + (primera ? ' primera' : '') + '"><button class="btn tinta" id="b-lobo-ok">' + (primera ? (YO.historial.length ? 'Seguir' : 'Empezar') : 'Guardar') + ' ' + FL + '</button><button class="btn blanco" id="b-lobo-no">' + (primera ? 'Después' : 'Cancelar') + '</button></div></section>');
    panel(); pinta();
    app.querySelector('.sim-ves-ts').onclick = function (e) { var b = e.target.closest('.sim-ves-t'); if (!b) return; tab = b.dataset.t; panel(); b.scrollIntoView({ block: 'nearest', inline: 'center' }); };
    document.getElementById('ves-panel').onclick = document.getElementById('ves-color').onclick = function (e) {
      var b = e.target.closest('[data-k]'); if (!b) return; var k = b.dataset.k, v = b.dataset.v;
      if (v) x[k] = v; else delete x[k];
      if (LB.PRENDAS[k]) delete x[k + 'C'];   // prenda nueva: con su color de fábrica
      panel(); pinta(true); var f = app.querySelector('.sim-ves [data-k="' + k + '"][data-v="' + v + '"]'); if (f) f.focus({ preventScroll: true });
    };
    ver().onclick = function () { cara = LB.ANIMOS[(LB.ANIMOS.indexOf(cara) + 1) % LB.ANIMOS.length]; pinta(true); };
    var uno = function (o) { var l = Object.keys(o); return l[Math.floor(Math.random() * l.length)]; };
    document.getElementById('b-lobo-azar').onclick = function () {
      x.pelaje = uno(LB.PELAJES); x.playera = uno(LB.PLAYERAS);
      Object.keys(LB.PRENDAS).forEach(function (k) { delete x[k]; delete x[k + 'C']; if (Math.random() < (k === 'espalda' ? .35 : .75)) { x[k] = uno(LB.PRENDAS[k]); if (LB.PRENDAS[k][x[k]][1]) x[k + 'C'] = uno(LB.COLORES); } });
      cara = 'festejo'; panel(); pinta(true);
    };
    document.getElementById('b-lobo-nada').onclick = function () { Object.keys(LB.PRENDAS).forEach(function (k) { delete x[k]; delete x[k + 'C']; }); panel(); pinta(true); };
    document.getElementById('b-lobo-ok').onclick = function () { x.nombre = document.getElementById('lobo-nombre').value.trim().slice(0, 20); guardarLobo(x); volverDeLobo(); };
    document.getElementById('b-lobo-no').onclick = function () { if (primera) guardarLobo({ pelaje: 'gris', accesorio: 'ninguno', playera: 'morado', nombre: '' }); volverDeLobo(); };
  }
  // Universidad que eligió en la página de venta o en la de su universidad (vorka.mx/simulador-paa/<uni>/ → «Ponerme esa meta»)
  function uniPendiente() {
    var m = /[?&]uni=([a-z0-9-]+)/.exec(location.search), id = m ? m[1] : null;
    try { id = id || localStorage.getItem('vk_uni_pendiente'); localStorage.removeItem('vk_uni_pendiente'); } catch (e) { }
    if (!id || uniId() || !unis().some(function (u) { return u.id === id; })) return;
    guardar(K_UNI, id); var u = uniInfo(); if (u && u.metaSeccion) guardar(K_META, u.metaSeccion);
  }
  function reporte(res, desdeHistorial) {
    detenerReloj(); pintarBarra();
    var c = confianza(res, desdeHistorial ? null : ultimoCompleto()), e = estado(c.total), m = res.meta || meta();
    if (desdeHistorial && res.confianza != null) c.total = res.confianza;
    var secs = res.secciones.filter(function (s) { return s.id !== 'practica'; });
    var temas = Object.keys(res.temas).map(function (k) { var t = res.temas[k]; return { id: k, t: B.temas[k], ok: t.ok, total: t.total, p: t.ok / t.total }; }).filter(function (x) { return x.t; }).sort(function (a, b) { return a.p - b.p; });
    var debiles = temasDebiles(res.temas, 3), fuertes = temas.filter(function (x) { return x.p >= .75 && x.total >= 2; }).slice(-3).reverse();
    var totErr = errores(res, res.secciones), totOk = n2(res.secciones.reduce(function (a, s) { return a + s.aciertos; }, 0)), totSeg = res.secciones.reduce(function (a, s) { return a + s.segundo; }, 0), tot = res.secciones.reduce(function (a, s) { return a + s.total; }, 0);

    var htmlSecs = secs.length ? '<div class="sim-card"><h2 class="sim-h3">' + (esPAA() ? 'Puntaje estimado por sección' : 'Aciertos por materia') + '</h2><p class="sim-nota">' + (esPAA() ? 'Escala de la PAA: 200 a 800. La línea marca tu meta (' + m + ').' : 'Porcentaje de aciertos a la primera. La línea marca el porcentaje de tu meta (' + m + ' de ' + CFG.examenReactivos + ').') + '</p><ul class="sim-barras">' + secs.map(function (s) {
      var w = esPAA() ? (s.puntaje - 200) / 6 : s.puntaje, mw = esPAA() ? (m - 200) / 6 : metaSec();
      return '<li title="' + esc(seccion(s.id).nombre) + ': ' + s.puntaje + ' puntos, ' + s.aciertos + ' de ' + s.total + ' a la primera"><div class="sim-barra-c"><b>' + esc(seccion(s.id).nombre) + '</b><span class="num">' + (esPAA() ? s.puntaje : s.aciertos + '/' + s.total) + (s.id === 'ingles' ? ' · ' + nivelIngles(s) : '') + '</span></div>' +
        '<div class="sim-barra-p"><span class="sim-barra-v" style="width:' + w + '%"></span><span class="sim-barra-m" style="left:' + mw + '%"></span></div>' +
        '<small>' + s.aciertos + '/' + s.total + ' a la primera · ' + s.segundo + ' recuperadas con el tutor' + (s.limite ? ' · ' + mmss(s.tiempo) + ' de ' + mmss(s.limite) + (s.sinResponder ? ' · ' + s.sinResponder + ' sin responder' : '') : '') + '</small></li>';
    }).join('') + '</ul></div>' : '';

    var htmlTemas = '<div class="sim-card"><h2 class="sim-h3">Aciertos por tema</h2><p class="sim-nota">Primer intento. Ordenados de menor a mayor.</p><ul class="sim-temas">' + temas.map(function (x) {
      var cl = x.p >= .75 ? 'alto' : x.p >= .6 ? 'medio' : 'bajo', et = x.p >= .75 ? 'Fortaleza' : x.p >= .6 ? 'En camino' : 'Reforzar';
      return '<li title="' + esc(x.t.nombre) + ': ' + x.ok + ' de ' + x.total + '"><span class="sim-tema-n">' + esc(x.t.nombre) + '<small>' + esc(seccion(x.t.seccion).nombre) + '</small></span><span class="sim-tema-b"><span style="width:' + Math.max(3, x.p * 100) + '%"></span></span><span class="sim-tema-v num">' + x.ok + '/' + x.total + '</span><span class="sim-chip c-' + cl + '">' + et + '</span></li>';
    }).join('') + '</ul></div>';

    var htmlRefuerza = debiles.length ? '<h2 class="sim-h2">Qué reforzar exactamente</h2><div class="sim-refuerzo">' + debiles.map(function (x) {
      return '<div class="sim-card sim-ref"><span class="sim-chip c-bajo">' + x.ok + '/' + x.total + ' a la primera</span><h3>' + esc(x.nombre) + '</h3><p>' + esc(B.temas[x.id].consejo) + '</p><button class="btn blanco chico" data-practica="' + x.id + '">Practicar este tema ' + FL + '</button></div>';
    }).join('') + '</div>' + (debiles.length > 1 ? '<button class="btn tinta" data-practica="' + debiles.map(function (x) { return x.id; }).join(',') + '">Practicar mis ' + debiles.length + ' temas débiles ' + FL + '</button>' : '') : '';

    var htmlFuertes = fuertes.length ? '<div class="sim-card"><h2 class="sim-h3">Tus fortalezas</h2><ul class="sim-fuertes">' + fuertes.map(function (x) { return '<li>' + ICONO.ok + '<span><b>' + esc(x.t.nombre) + '</b> · ' + x.ok + ' de ' + x.total + '</span></li>'; }).join('') + '</ul><p class="sim-nota">Mantén estos temas con práctica ligera; tu tiempo rinde más en los que están en rojo.</p></div>' : '';

    var htmlTutor = '<div class="sim-card"><h2 class="sim-h3">El tutor en números</h2><ul class="sim-datos chico"><li><b class="num">' + totOk + '</b><span>a la primera</span></li><li><b class="num">' + totSeg + '</b><span>con la pista</span></li><li><b class="num">' + (totErr - totSeg) + '</b><span>por repasar</span></li></ul>' +
      '<p class="sim-nota">' + (totErr ? 'Recuperaste ' + pct(totSeg, totErr) + ' % de tus errores con una pista. ' + (totSeg / Math.max(1, totErr) >= .5 ? 'Eso indica que conoces los temas: muchos errores son de método o de prisa, y eso se corrige con práctica cronometrada.' : 'Varios temas todavía necesitan teoría: lee la regla de cada reactivo fallado antes de volver a practicar.') : '¡Ningún error! Sube tu meta para seguir retándote.') + '</p></div>';

    // Siguiente paso: al llegar a su meta en el nivel Medio, ya está listo para medirse con el examen real
    var htmlListo = '';
    if (res.modo === 'completo' && res.global && !desdeHistorial) {
      if (res.global >= m) htmlListo = tieneExamen()
        ? '<div class="sim-card sim-listo"><span class="etiqueta">Siguiente paso</span><h2>¡Ya estás listo para tu examen completo!</h2><p>Llegaste a tu meta (' + m + ') en el nivel Medio. Ahora mídete con el tiempo y la dificultad del examen ' + esc(CFG.examen) + ' real.</p><button class="btn tinta" data-modo-otra="examen">Hacer mi examen completo ' + FL + '</button></div>'
        : '<div class="sim-card sim-listo"><span class="etiqueta">Siguiente paso</span><h2>¡Ya estás listo para el examen completo!</h2><p>Llegaste a tu meta (' + m + ') en el nivel Medio. Mídete como el día del examen: 2 exámenes completos de ' + exTotales().reactivos + ' reactivos en ' + horas(exTotales().minutos) + ': el primero con tutor y el segundo sin pistas, con tu reporte de preparación.</p><button class="btn tinta" data-plan="completo">Quiero los 2 exámenes ' + FL + '</button></div>';
      else if (!tieneExamen()) htmlListo = '<p class="sim-nota sim-casi">Te faltan <b>' + (m - res.global) + (esPAA() ? ' puntos' : ' aciertos') + '</b> para tu meta. Cuando la alcances en un simulacro Medio, te avisamos que ya estás listo para el simulador completo.</p>';
    }

    var revision = '';
    if (res.resp && res.fallados.length) {
      revision = '<h2 class="sim-h2">Repasa tus errores</h2><div class="sim-revision">' + res.fallados.map(function (id) {
        var r = R[id]; if (!r) return ''; var st = res.resp[id] || {}, orden = (res.orden || {})[id] || indices(r);
        var correcta = textoCorrecta(r, orden);
        var tuya = st.sinTiempo ? 'Sin responder (tiempo agotado)' : textoRespuesta(r, st.sel1, orden) + (st.p1 > 0 && st.p1 < 1 ? ' <small>(' + n2(st.p1) + ' de 1 punto)</small>' : '');
        return '<details class="sim-card sim-rev"><summary><span class="sim-tema">' + esc(B.temas[r.tema].nombre) + '</span><b>' + rico(r.enunciado.split('\n')[0]) + '</b></summary>' +
          (r.texto ? '<p class="sim-nota">Lectura: ' + esc(B.textos[r.texto].titulo) + '</p>' : '') +
          '<p><span class="sim-no">Tu respuesta:</span> ' + (st.sinTiempo ? esc(tuya) : tuya) + '</p><p><span class="sim-si">Correcta:</span> ' + correcta + '</p>' + porqueHTML(r, st.sel1, orden) +
          '<ol class="sim-pasos">' + r.pasos.map(function (p) { return '<li>' + letras(p, orden) + '</li>'; }).join('') + '</ol><div class="sim-regla"><span>La regla</span><p>' + letras(r.regla, orden) + '</p></div></details>';
      }).join('') + '</div>';
    }

    h('<section class="sim-rep">' +
      '<span class="etiqueta">' + esc(res.modo === 'examen' ? 'Resultado del examen completo' + (res.tutor ? ' con tutor' : '') : res.modo === 'calentamiento' ? 'Resultado del calentamiento' : res.modo === 'completo' ? 'Resultado del nivel Medio' : res.modo === 'seccion' ? 'Resultado de ' + seccion(res.secciones[0].id).nombre : 'Resultado de la práctica') + (desdeHistorial ? ' · ' + fecha(res.fecha) : '') + '</span>' +
      (res.libre ? '<div class="sim-card sim-lib-res"><small>' + esc(nombreLibre(res.libre)) + '</small><b class="num">' + totOk + ' de ' + tot + '</b><p>a la primera' + (totSeg ? ' y ' + totSeg + ' más con la pista del tutor' : '') + '</p>' +
        '<div class="botones"><button class="btn tinta" type="button" id="lib-otra">Otras ' + res.libre.n + ' preguntas ' + FL + '</button><button class="btn blanco" type="button" id="lib-cambia">Cambiar sección</button></div></div>' :
      '<div class="sim-card sim-hero-rep"><div class="sim-hero-med">' + medidor(c.total, 220) + '<span>Medidor de preparación</span></div>' +
        '<div class="sim-hero-t"><div class="sim-rep-lobo">' + lobo(L.animoMedidor(c.total)) + '<p>' + esc(fraseReporte(c.total)) + '</p></div><b class="sim-estado e-' + e.clase + '">' + e.nombre + '</b>' + (res.global != null ? '<p class="sim-global">' + (esPAA() ? 'Puntaje estimado' : 'Aciertos estimados') + ' <b class="num">' + res.global + '</b><small> / ' + rango().max + (esPAA() ? ' por sección' : '') + ' · meta ' + m + '</small></p>' : '') + ponderadoHTML(res, secs) +
        (function () { var x = esIntento(res.modo) && puntajeUniHTML(res); return x ? '<p class="sim-uni-rep">' + x.detalle + '</p>' : ''; })() +
        (esIntento(res.modo) ? metaTotalHTML(res) : '') +
        '<p>' + mensaje(res, c) + '</p></div></div>') + (desdeHistorial || res.libre ? '' : logrosNuevosHTML()) + htmlListo +
      '<p class="sim-aviso-g" id="aviso-guardar" hidden>No pudimos guardar este resultado (sin conexión). Se guardará en tu historial la próxima vez que abras el simulador con internet.</p>' +
      '<div class="sim-grid2' + (htmlSecs ? '' : ' uno') + '">' + htmlSecs + htmlTutor + '</div>' +
      htmlRefuerza +
      (htmlFuertes ? '<div class="sim-grid2">' + htmlTemas + htmlFuertes + '</div>' : '<div class="sim-grid2 uno">' + htmlTemas + '</div>') +
      revision +
      '<p class="sim-nota sim-disc">' + (esPAA() ? 'El puntaje es una estimación de Vorka México basada en tus aciertos ponderados por dificultad; no es una calificación oficial del College Board.' : 'Los aciertos estimados se calculan sobre un examen de ' + CFG.examenReactivos + ' reactivos con reactivos originales de Vorka México; no es un resultado oficial de ' + esc(CFG.oficial) + '.') + ' Úsalo para orientar tu estudio y medir tu avance.</p>' +
      invitaReporteHTML() +
      sparks('reporte') +
      masVorkaHTML() +
      '<div class="botones sim-fin"><button class="btn tinta" id="b-inicio">Volver al inicio</button>' + (res.modo === 'practica' && L.hayTemas(B) ? '<button class="btn blanco" id="b-otros-temas">Volver a la ruta</button>' : '') + (esIntento(res.modo) ? '' : '<button class="btn blanco" data-modo-otra="completo">Hacer un simulacro corto</button>') + '</div>' +
      '</section>');
    document.getElementById('b-inicio').onclick = inicio;
    var lo = document.getElementById('lib-otra'); if (lo) { lo.onclick = function () { empezarLibre(res.libre); }; document.getElementById('lib-cambia').onclick = function () { practicaLibre(); }; }
    var bot = document.getElementById('b-otros-temas'); if (bot) bot.onclick = function () { camino(); };
    app.querySelectorAll('[data-practica]').forEach(function (b) { b.onclick = function () { empezar('practica', b.dataset.practica.split(',')); }; });
    app.querySelectorAll('[data-modo-otra]').forEach(function (o) { o.onclick = function () { empezar(o.dataset.modoOtra); }; });
    app.querySelectorAll('[data-plan]').forEach(function (b) { b.onclick = function () { comprarPlan(b.dataset.plan); }; });
    var bir = document.getElementById('b-invita-rep'); if (bir) bir.onclick = function () { abrirInvita('reporte'); };
    conectarSparks();
  }

  // ---------- Revista Sparks (boletín) ----------
  function sparks(donde) {
    return '<aside class="sim-sparks" aria-labelledby="sp-' + donde + '"><div class="sim-sparks-t"><span class="etiqueta">Revista Sparks</span>' +
      '<h2 id="sp-' + donde + '">Historias de jóvenes que ya están construyendo lo que sigue</h2>' +
      '<p>Cada semana, en tu correo: jóvenes de Guanajuato que emprenden, crean y cambian su comunidad. Inspiración real para lo que viene después del examen.</p></div>' +
      '<div class="sim-sparks-a"><button class="btn plata" data-sparks>Suscribirme gratis</button><a class="sim-link" href="/sparks/" target="_blank" rel="noopener">Ver la revista</a>' +
      '<small>Te llega al correo de tu compra. Puedes darte de baja cuando quieras.</small></div></aside>';
  }
  function conectarSparks() {
    app.querySelectorAll('[data-sparks]').forEach(function (b) {
      if (leer(K_SPARKS)) { listo(b); return; }
      b.onclick = function () {
        b.disabled = true; b.textContent = 'Suscribiendo…';
        fetch(SIM.os + '/api/publico/boletin', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ nombre: YO.nombre, correo: YO.email, acepto: true, origen: APP }) })
          .then(function (r) { if (!r.ok) throw new Error(); guardar(K_SPARKS, 1); app.querySelectorAll('[data-sparks]').forEach(listo); })
          .catch(function () { b.disabled = false; b.textContent = 'Reintentar suscripción'; });
      };
    });
    function listo(b) { b.disabled = true; b.innerHTML = (SIM.check || '') + ' ¡Listo! Ya estás suscrito'; b.classList.add('hecho'); }
  }

  // ---------- La app de estudio: instalarla, plan de estudio, recordatorios y apuntes ----------
  // Instalar: todos. Plan, recordatorios y apuntes: plan Completo (YO.plan.estudio; api/estudio, src/simulador/estudio.js).
  var EST = null, EST_CARGANDO = false, PROMPT_INSTALAR = null, K_INST;
  var TZ_MX = 'America/Mexico_City';
  var DIAS_C = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'], ORDEN_DIAS = [1, 2, 3, 4, 5, 6, 0];
  function tieneEstudio() { return !!(YO.plan && YO.plan.estudio); }
  function hoyMx() { return L.diaDe(new Date(), TZ_MX); }
  function standalone() { return !!((window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true); }
  function esIOS() { return /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1); }
  function pushPosible() { return 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window; }
  window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); PROMPT_INSTALAR = e; var b = document.getElementById('b-instalar'); if (b) b.hidden = false; });
  window.addEventListener('appinstalled', function () { PROMPT_INSTALAR = null; var c = document.querySelector('.sim-instalar'); if (c) c.remove(); });
  function registrarSW() {
    if (!('serviceWorker' in navigator)) return Promise.resolve(null);
    return navigator.serviceWorker.register(RUTA + '/sw.js', { scope: RUTA + '/' }).catch(function () { return null; });
  }
  function cargarEstudio() {
    if (!tieneEstudio()) return Promise.resolve(null);
    if (EST) return Promise.resolve(EST);
    if (EST_CARGANDO) return EST_CARGANDO;
    EST_CARGANDO = api('estudio').then(function (d) { EST = d; return d; }, function () { return null; }).then(function (d) { EST_CARGANDO = false; return d; });
    return EST_CARGANDO;
  }
  function apunteDe(ref) { var a = (EST && EST.apuntes) || []; for (var i = 0; i < a.length; i++) if (a[i].ref === ref) return a[i]; return null; }
  function seccionDeTema(id) { return B.temas[id] ? B.temas[id].seccion : ''; }
  function nombreTema(id) { return B.temas[id] ? B.temas[id].nombre : 'Tema'; }
  function listaY(n) { return n.length < 2 ? n.join('') : n.slice(0, -1).join(', ') + ' y ' + n[n.length - 1]; }
  // "jueves 12 de noviembre"
  function diaLargo(d) { try { return new Date(d + 'T12:00:00Z').toLocaleDateString('es-MX', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' }); } catch (e) { return d; } }
  function diaCorto(d) { try { var t = new Date(d + 'T12:00:00Z').toLocaleDateString('es-MX', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' }).replace(/\./g, '').replace(/,/g, ''); return t.charAt(0).toUpperCase() + t.slice(1); } catch (e) { return d; } }
  function horaTxt(h) { return (h % 12 || 12) + ':00 ' + (h < 12 ? 'a. m.' : 'p. m.'); }
  // La sesión de hoy o la siguiente
  function proximaSesion() { var e = EST && EST.estudio, h = hoyMx(); if (!e) return null; for (var i = 0; i < e.sesiones.length; i++) if (e.sesiones[i].f >= h) return e.sesiones[i]; return null; }
  function queToca(s) {
    if (s.k === 'simulacro') return 'Simulacro de nivel Medio para medir cuánto has subido';
    var n = s.t.map(nombreTema);
    if (s.k === 'repaso') return 'Repaso final' + (n.length ? ': ' + listaY(n) : '') + ' y tus apuntes';
    return n.length ? listaY(n) : 'Tus temas más débiles';
  }

  // ---------- tarjeta del inicio ----------
  function tarjetaEstudio() { return instalarHTML() + estudioHTML(); }
  function instalarHTML() {
    // La app instalable con recordatorios es del plan Completo
    if (!tieneEstudio() || standalone() || leer(K_INST)) return '';
    var ios = esIOS();
    return '<div class="sim-card sim-instalar"><img class="sim-instalar-i" src="' + esc(SIM.icono || '') + '" alt="" width="56" height="56"><div class="sim-instalar-t"><b>Instala tu simulador como app</b>' +
      '<small>Un acceso directo en tu pantalla de inicio: lo abres con un toque y te llegan los recordatorios de tu plan de estudio.</small>' +
      '<div class="botones">' + (ios ? '' : '<button class="btn tinta chico" id="b-instalar" type="button"' + (PROMPT_INSTALAR ? '' : ' hidden') + '>Instalar</button>') +
      '<button class="btn ' + (ios ? 'tinta' : 'blanco') + ' chico" type="button" data-ir="instalar">Cómo instalarla</button><button class="sim-link" type="button" id="b-inst-no">Ahora no</button></div></div></div>';
  }
  function estudioHTML() {
    if (!tieneEstudio()) return estudioBloqueado();
    if (!EST) return '<div class="sim-card sim-est"><span class="etiqueta">Tu plan de estudio</span><p class="sim-nota"><span class="sim-giro chico" aria-hidden="true"></span> Cargando tu plan…</p></div>';
    var e = EST.estudio, nAp = (EST.apuntes || []).length;
    var links = '<div class="sim-est-links"><button type="button" class="sim-est-link" data-ir="plan">' + ICONO.reloj + '<span>' + (e ? 'Mi plan y recordatorios' : 'Armar mi plan') + '</span></button><button type="button" class="sim-est-link" data-ir="apuntes">' + ICONO.lapiz + '<span>Mis apuntes' + (nAp ? ' <b class="num">' + nAp + '</b>' : '') + '</span></button>' +
      (VID && VID.videos && VID.videos.length && !VID.bloqueado ? '<button type="button" class="sim-est-link" data-ir="videos">' + ICONO.play + '<span>Videos de los temas</span></button>' : '') + '</div>';
    if (!e) return '<div class="sim-card sim-est sim-est-nuevo"><span class="etiqueta">Tu plan de estudio</span><h2>¿Cuándo es tu examen?</h2><p>Dinos la fecha y los días que puedes estudiar: te repartimos los temas hasta ese día, empezando por los que más te cuestan, y te recordamos en tu celular cuándo te toca.</p><div class="botones"><button class="btn tinta" type="button" data-ir="plan">Armar mi plan ' + FL + '</button></div>' + links + '</div>';
    var hoy = hoyMx(), faltan = L.diasEntre(hoy, e.fecha_examen);
    if (faltan < 0) return '<div class="sim-card sim-est"><span class="etiqueta">Tu plan de estudio</span><h2>Tu examen ya pasó</h2><p>Esperamos que te haya ido increíble. ¿Vas a presentar otra vez? Pon la nueva fecha y armamos otro plan.</p><div class="botones"><button class="btn tinta" type="button" data-ir="plan">Nueva fecha ' + FL + '</button></div>' + links + '</div>';
    var hechas = L.sesionesHechas(e.sesiones, YO.historial, TZ_MX), nHechas = e.sesiones.filter(function (x) { return hechas[x.f]; }).length;
    var s = proximaSesion(), esHoy = s && s.f === hoy, lista = s && esHoy && hechas[hoy];
    var cuenta = faltan === 0 ? '<b>¡Hoy!</b>' : '<b class="num">' + faltan + '</b><small>' + (faltan === 1 ? 'día' : 'días') + '</small>';
    var cuerpo;
    if (faltan === 0) cuerpo = '<h2>¡Hoy es tu examen!</h2><p>Lee con calma cada pregunta y administra tu tiempo. Ya te preparaste: ¡mucho éxito!</p>';
    else if (!s) cuerpo = '<h2>Ya no hay sesiones antes de tu examen</h2><p>Repasa tus apuntes y descansa bien la noche anterior.</p>';
    else cuerpo = '<h2>' + (lista ? '¡Sesión de hoy lista! ' + ICONO.ok : esHoy ? 'Hoy toca' : 'Siguiente sesión: ' + esc(diaLargo(s.f))) + '</h2>' +
      '<p class="sim-est-que">' + esc(queToca(s)) + '</p>' +
      (esHoy && !lista ? '<div class="botones"><button class="btn tinta" type="button" data-estudiar="' + s.f + '">Estudiar ahora ' + FL + '</button></div>' : esHoy ? '<p class="sim-nota">Si quieres más, practica otro tema o adelanta la siguiente sesión.</p><div class="botones"><button class="btn blanco chico" type="button" data-estudiar="' + s.f + '">Practicar otra vez</button></div>' : '<div class="botones"><button class="btn blanco chico" type="button" data-estudiar="' + s.f + '">Adelantarla hoy</button></div>');
    var avance = e.sesiones.length ? '<div class="sim-est-av"><div class="sim-banco-p" role="progressbar" aria-valuemin="0" aria-valuemax="' + e.sesiones.length + '" aria-valuenow="' + nHechas + '" aria-label="Sesiones cumplidas"><span style="width:' + pct(nHechas, e.sesiones.length) + '%"></span></div><small>' + nHechas + ' de ' + e.sesiones.length + ' sesiones cumplidas</small></div>' : '';
    var rec = e.recordatorios ? '' : '<p class="sim-nota sim-est-rec">' + ICONO.campana + '<span><button type="button" class="sim-link" data-ir="plan">Activa tus recordatorios</button> para que no se te pase ningún día.</span></p>';
    return '<div class="sim-card sim-est"><div class="sim-est-cab"><span class="etiqueta">Tu plan de estudio</span><span class="sim-est-faltan" title="Para tu examen">' + cuenta + '</span></div>' + cuerpo + avance + rec + links + '</div>';
  }
  // Sin plan Completo: lo que le falta para tenerlo (Práctica + Examen = Completo)
  function estudioBloqueado() {
    var falta = puedePracticar() && !tieneExamen() ? 'completo' : !puedePracticar() ? 'practica' : null;
    var o = falta && (YO.ofertas || {})[falta];
    return '<div class="sim-card sim-est sim-est-bloq"><span class="sim-op-tag n3">Plan Completo</span><h2>Tu plan de estudio, recordatorios y apuntes</h2>' +
      '<ul class="sim-plan-l">' + ['Un plan día por día hasta tu examen, empezando por tus temas débiles', 'Recordatorios en tu celular a la hora que elijas', 'Tus apuntes de cada pregunta y tema, en todos tus dispositivos'].map(function (t) { return '<li>' + ICONO.ok + '<span>' + t + '</span></li>'; }).join('') + '</ul>' +
      (o ? '<button class="btn tinta" type="button" data-plan="' + falta + '">Completar mi plan · ' + precio(o.precio_centavos) + '</button><p class="sim-nota">Te sumamos ' + (falta === 'completo' ? 'el Examen (2 exámenes completos)' : 'la Práctica sin límite') + ' y tu cuenta queda con el plan Completo.</p>' : '<p class="sim-nota">Escríbenos a <a href="mailto:hola@vorka.mx">hola@vorka.mx</a> para sumarlo a tu cuenta.</p>') + '</div>';
  }
  function conectarEstudio() {
    var caja = document.getElementById('est-card'); if (!caja) return;
    caja.querySelectorAll('[data-ir]').forEach(function (b) { b.onclick = function () { ir(b.dataset.ir); }; });
    caja.querySelectorAll('[data-estudiar]').forEach(function (b) { b.onclick = function () { estudiarSesion(b.dataset.estudiar); }; });
    caja.querySelectorAll('[data-plan]').forEach(function (b) { b.onclick = function () { comprarPlan(b.dataset.plan); }; });
    var bi = document.getElementById('b-instalar'); if (bi) bi.onclick = function () { if (!PROMPT_INSTALAR) return ir('instalar'); PROMPT_INSTALAR.prompt(); PROMPT_INSTALAR.userChoice.finally(function () { PROMPT_INSTALAR = null; bi.hidden = true; }); };
    var bn = document.getElementById('b-inst-no'); if (bn) bn.onclick = function () { guardar(K_INST, 1); var c = caja.querySelector('.sim-instalar'); if (c) c.remove(); };
    if (tieneEstudio() && (!EST || !VID)) Promise.all([cargarEstudio(), cargarVideos()]).then(function () { var c = document.getElementById('est-card'); if (c) { c.innerHTML = tarjetaEstudio(); conectarEstudio(); } });
  }
  function ir(a) { if (a === 'plan') pantallaPlan(); else if (a === 'apuntes') pantallaApuntes(); else if (a === 'instalar') guiaInstalar(); else if (a === 'videos') pantallaVideos(); else inicio(); }
  function estudiarSesion(f) {
    var e = EST && EST.estudio, s = null; if (!e) return;
    for (var i = 0; i < e.sesiones.length; i++) if (e.sesiones[i].f === f) s = e.sesiones[i];
    if (!s) return;
    if (!dejarLibre()) return;
    if (s.k === 'simulacro') return empezar('completo');
    var temas = s.t.length ? s.t : L.temasDebiles(L.desempenoTemas(YO.historial), B.temas, 3, 1).map(function (t) { return t.id; });
    if (!temas.length) temas = Object.keys(B.temas).slice(0, 2);
    practicaN = s.k === 'repaso' ? 20 : 10;
    empezar('practica', temas);
  }

  // ---------- guía para instalar ----------
  function guiaInstalar() {
    detenerReloj(); pintarBarra();
    var ios = esIOS(), android = /Android/.test(navigator.userAgent);
    var compartir = '<svg class="sim-ico-in" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-label="Compartir"><path d="M12 3v12M8 7l4-4 4 4"/><path d="M6 11v8a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2v-8"/></svg>';
    var pasosIOS = ['Abre esta página en <b>Safari</b> (en otro navegador el iPhone no deja instalarla).', 'Toca el botón <b>Compartir</b> ' + compartir + ' (abajo, o arriba en iPad).', 'Desliza y elige <b>Agregar a inicio</b>. Luego toca <b>Agregar</b>.', 'Abre el simulador desde el ícono del librito en tu pantalla de inicio.'];
    var pasosAndroid = ['Abre esta página en <b>Chrome</b>.', 'Toca el menú <b>⋮</b> (arriba a la derecha).', 'Elige <b>Instalar app</b> o <b>Agregar a la pantalla principal</b>.', 'Abre el simulador desde el ícono del librito.'];
    var pasosPC = ['En Chrome o Edge, busca el ícono de <b>instalar</b> al final de la barra de direcciones.', 'Haz clic en <b>Instalar</b>.', 'El simulador se abre en su propia ventana y queda en tus aplicaciones.'];
    var bloque = function (t, p, abierto) { return '<details class="sim-card sim-guia"' + (abierto ? ' open' : '') + '><summary><b>' + t + '</b></summary><ol class="sim-guia-l">' + p.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ol></details>'; };
    h('<section class="sim-intro sim-inst"><img class="sim-instalar-i grande" src="' + esc(SIM.icono || '') + '" alt="" width="88" height="88"><h1>Instala tu simulador</h1>' +
      '<p class="sim-lead">Es un acceso directo que funciona como app en iPhone, Android y computadora (no se descarga de ninguna tienda): la abres con un toque y te llegan los recordatorios de tu plan de estudio.</p>' +
      bloque('iPhone o iPad', pasosIOS, ios) + bloque('Android', pasosAndroid, android) + bloque('Computadora', pasosPC, !ios && !android) +
      '<div class="sim-card sim-guia-nota"><p><b>La primera vez que abras la app</b> puede pedirte tu correo: te mandamos un código de 6 dígitos y listo. Tu cuenta funciona en máximo 2 dispositivos: la app y el navegador del mismo celular cuentan como uno, así que al entrar en la app cerramos la sesión del navegador de ese celular.</p></div>' +
      '<div class="botones"><button class="btn tinta" id="b-inicio" type="button">Volver al inicio</button></div></section>');
    document.getElementById('b-inicio').onclick = inicio;
  }

  // ---------- plan de estudio ----------
  function temasDelBanco() { return L.temasPorSeccion(B, {}).reduce(function (a, g) { return a.concat(g.temas.map(function (t) { return { id: t.id, nombre: t.nombre, seccion: g.id }; })); }, []); }
  function pantallaPlan() {
    detenerReloj(); pintarBarra();
    if (!tieneEstudio()) return inicio();
    if (!EST) { h('<div class="sim-cargando"><span class="sim-giro" aria-hidden="true"></span>Cargando tu plan…</div>'); cargarEstudio().then(function (d) { if (d) pantallaPlan(); else inicio(); }); return; }
    var e = EST.estudio, hoy = hoyMx(), manana = L.masDias(hoy, 1);
    var dias = e ? e.dias : [1, 2, 3, 4, 5], hora = e ? e.hora : 19, rec = e ? e.recordatorios : true;
    var horas = []; for (var x = 6; x <= 22; x++) horas.push(x);
    var ios = esIOS() && !standalone();
    var recHTML = !pushPosible() || ios
      ? '<div class="sim-pe-rec sim-pe-rec-no">' + ICONO.campana + '<div><b>Recordatorios en tu celular</b><p class="sim-nota">' + (ios ? 'En iPhone, primero instala la app en tu pantalla de inicio y actívalos desde ahí. <button type="button" class="sim-link" data-ir="instalar">Cómo instalarla</button>' : 'Este navegador no permite recordatorios. Ábrelo en Chrome, Edge o Safari, o instala la app.') + '</p></div></div>'
      : '<label class="sim-pe-rec sim-casilla"><input type="checkbox" id="pe-rec"' + (rec ? ' checked' : '') + '><span><b>Recordarme en este dispositivo</b><small id="pe-rec-estado">Te avisamos los días que elegiste, a esa hora, qué tema te toca.</small></span></label>';
    var calendario = e && e.sesiones.length ? calendarioHTML(e) : '';
    // Temas que quiere reforzar (opcional), agrupados por sección; los que más le cuestan llevan una marca
    var elegidos = e && e.temas ? e.temas : [], grupos = L.temasPorSeccion(B, {});
    var cuesta = {}; L.temasDebiles(L.desempenoTemas(YO.historial), B.temas, 6, 2).forEach(function (x) { cuesta[x.id] = true; });
    var cuentaTxt = function (n) { return n ? n + (n === 1 ? ' elegido' : ' elegidos') : ''; };
    var temasHTML = !grupos.length ? '' : '<fieldset class="sim-pe-campo"><legend>¿Qué temas quieres reforzar? <small class="sim-nota">(opcional)</small></legend>' +
      '<p class="sim-nota">Los que elijas van primero y se repiten en los repasos. Si no eliges ninguno, el plan empieza por los que más te cuestan.</p>' +
      grupos.map(function (g) {
        var n = g.temas.filter(function (x) { return elegidos.indexOf(x.id) >= 0; }).length;
        return '<details class="sim-pe-grupo"' + (n || grupos.length === 1 ? ' open' : '') + '><summary><span>' + esc(g.nombre) + '</span><small class="sim-pe-cuenta" data-cuenta="' + esc(g.id) + '">' + cuentaTxt(n) + '</small></summary><div class="sim-pe-temas">' +
          g.temas.map(function (x) {
            return '<label class="sim-pe-tema"><input type="checkbox" name="pe-tema" value="' + esc(x.id) + '" data-grupo="' + esc(g.id) + '"' + (elegidos.indexOf(x.id) >= 0 ? ' checked' : '') + '><span>' + esc(x.nombre) + (cuesta[x.id] ? '<em>Te cuesta</em>' : '') + '</span></label>';
          }).join('') + '</div></details>';
      }).join('') +
      '<label class="sim-casilla sim-pe-solo"><input type="checkbox" id="pe-solo"' + (e && e.solo ? ' checked' : '') + '><span><b>Estudiar solo estos temas</b><small>Tu plan no incluirá los demás temas.</small></span></label></fieldset>';
    h('<section class="sim-intro sim-plan"><span class="sim-paso">Plan Completo</span><h1>Tu plan de estudio</h1>' +
      '<p class="sim-lead">Repartimos los temas en tus días de estudio hasta el examen: primero los que tú elijas reforzar y los que más te cuestan, un simulacro cada 6 sesiones para medir tu avance y un repaso final. Se reajusta cada vez que lo guardas, con tus resultados más recientes.</p>' +
      '<form class="sim-card sim-pe" id="f-pe" novalidate>' +
        '<label class="sim-pe-campo"><span>¿Cuándo es tu examen?</span><input type="date" id="pe-fecha" required min="' + manana + '" value="' + esc(e && e.fecha_examen >= manana ? e.fecha_examen : !e && YO.fechaExamen >= manana ? YO.fechaExamen : '') + '"></label>' +
        '<fieldset class="sim-pe-campo"><legend>¿Qué días puedes estudiar?</legend><div class="sim-pe-dias">' + ORDEN_DIAS.map(function (d) {
          return '<label class="sim-pe-dia"><input type="checkbox" name="pe-dia" value="' + d + '"' + (dias.indexOf(d) >= 0 ? ' checked' : '') + '><span>' + DIAS_C[d] + '</span></label>';
        }).join('') + '</div></fieldset>' +
        temasHTML +
        '<label class="sim-pe-campo"><span>¿A qué hora te recordamos?</span><select id="pe-hora">' + horas.map(function (x) { return '<option value="' + x + '"' + (x === hora ? ' selected' : '') + '>' + horaTxt(x) + '</option>'; }).join('') + '</select><small class="sim-nota">Hora del centro de México.</small></label>' +
        recHTML +
        '<p class="sim-error" id="pe-error" role="alert" hidden></p>' +
        '<button class="btn tinta" id="pe-guardar" type="submit">' + (e ? 'Guardar y reajustar mi plan' : 'Armar mi plan') + ' ' + FL + '</button>' +
      '</form>' + calendario +
      '<div class="botones"><button class="btn blanco" id="b-inicio" type="button">Volver al inicio</button>' + (e ? '<button class="sim-link" id="pe-borrar" type="button">Borrar mi plan</button>' : '') + '</div></section>');
    document.getElementById('b-inicio').onclick = inicio;
    app.querySelectorAll('[data-ir]').forEach(function (b) { b.onclick = function () { ir(b.dataset.ir); }; });
    app.querySelectorAll('[data-estudiar]').forEach(function (b) { b.onclick = function () { estudiarSesion(b.dataset.estudiar); }; });
    var pb = document.getElementById('pe-borrar');
    if (pb) pb.onclick = function () {
      if (!confirm('¿Borrar tu plan de estudio? Dejarás de recibir recordatorios. Tus apuntes se quedan.')) return;
      api('estudio/borrar', { method: 'POST', body: '{}' }).then(function () { EST.estudio = null; YO.fechaDelPlan = false; guardarYo(); inicio(); }, function (er) { alert(er.message); });
    };
    // ¿Este dispositivo ya recibe los recordatorios?
    var est = document.getElementById('pe-rec-estado');
    if (est && 'serviceWorker' in navigator) navigator.serviceWorker.getRegistration(RUTA + '/').then(function (reg) { return reg && reg.pushManager.getSubscription(); }).then(function (sub) {
      if (sub && e && e.recordatorios) est.innerHTML = '<span class="sim-si">' + ICONO.ok + ' Este dispositivo ya recibe tus recordatorios.</span>';
    }).catch(function () { });
    app.querySelectorAll('input[name="pe-tema"]').forEach(function (c) {
      c.onchange = function () {
        var g = c.dataset.grupo, n = app.querySelectorAll('input[name="pe-tema"][data-grupo="' + g + '"]:checked').length;
        app.querySelectorAll('[data-cuenta]').forEach(function (s) { if (s.dataset.cuenta === g) s.textContent = cuentaTxt(n); });
      };
    });
    document.getElementById('f-pe').onsubmit = function (ev) {
      ev.preventDefault();
      var err = document.getElementById('pe-error'), btn = document.getElementById('pe-guardar');
      var fecha = document.getElementById('pe-fecha').value;
      var ds = [].map.call(app.querySelectorAll('input[name="pe-dia"]:checked'), function (c) { return Number(c.value); });
      var hr = Number(document.getElementById('pe-hora').value);
      var temas = [].map.call(app.querySelectorAll('input[name="pe-tema"]:checked'), function (c) { return c.value; });
      var solo = !!(document.getElementById('pe-solo') && document.getElementById('pe-solo').checked);
      var quiere = document.getElementById('pe-rec') ? document.getElementById('pe-rec').checked : !!(e && e.recordatorios);
      var falla = function (m) { err.textContent = m; err.hidden = false; btn.disabled = false; btn.innerHTML = (e ? 'Guardar y reajustar mi plan' : 'Armar mi plan') + ' ' + FL; };
      if (!fecha) return falla('Escribe la fecha de tu examen.');
      if (fecha < manana) return falla('La fecha de tu examen tiene que ser a partir de mañana.');
      if (!ds.length) return falla('Elige al menos un día para estudiar.');
      if (solo && !temas.length) return falla('Elige al menos un tema, o quita «Estudiar solo estos temas».');
      err.hidden = true; btn.disabled = true; btn.textContent = 'Guardando…';
      // Lo ya pasado se queda como estaba (para contar lo que cumpliste); de hoy en adelante se vuelve a repartir
      var previas = e ? e.sesiones.filter(function (x) { return x.f < hoy; }) : [];
      var nuevas = L.planEstudio({ hoy: hoy, fechaExamen: fecha, dias: ds, temas: temasDelBanco(), desempeno: L.desempenoTemas(YO.historial), prioridad: temas, solo: solo });
      var guardarPlan = function (conRec) {
        return api('estudio', { method: 'POST', body: JSON.stringify({ fecha_examen: fecha, dias: ds, hora: hr, recordatorios: conRec, sesiones: previas.concat(nuevas).slice(-400), temas: temas, solo: solo }) })
          .then(function (d) { EST = d; YO.fechaExamen = fecha; YO.fechaPendiente = false; YO.fechaDelPlan = true; guardarYo(); pantallaPlan(); var c = document.querySelector('.sim-cal'); if (c) c.scrollIntoView({ behavior: 'smooth', block: 'start' }); });
      };
      // Sin la casilla (iPhone sin instalar, navegador sin push) se respeta lo que ya tenía; con ella, se activa aquí
      var conCasilla = !!document.getElementById('pe-rec');
      var paso = !conCasilla ? Promise.resolve(!!(e && e.recordatorios)) : !quiere ? Promise.resolve(false)
        : activarPush().then(function () { return true; }, function (m) { alert(m.message || m); return false; });
      paso.then(guardarPlan).catch(function (er) { falla(er.message || 'No pudimos guardar tu plan. Revisa tu conexión.'); });
    };
  }
  function calendarioHTML(e) {
    var hoy = hoyMx(), hechas = L.sesionesHechas(e.sesiones, YO.historial, TZ_MX), semanas = [], actual = null;
    e.sesiones.forEach(function (s) {
      var lunes = L.masDias(s.f, -((L.semanaDe(s.f) + 6) % 7));
      if (!actual || actual.lunes !== lunes) { actual = { lunes: lunes, s: [] }; semanas.push(actual); }
      actual.s.push(s);
    });
    var lunesHoy = L.masDias(hoy, -((L.semanaDe(hoy) + 6) % 7));
    return '<h2 class="sim-h2">Tu calendario</h2><p class="sim-nota" style="margin-top:-6px">Examen: <b>' + esc(diaLargo(e.fecha_examen)) + '</b> · recordatorio a las ' + horaTxt(e.hora) + (e.recordatorios ? '' : ' (apagado)') + '</p><div class="sim-cal">' +
      semanas.map(function (w) {
        var pasada = L.masDias(w.lunes, 6) < hoy, n = w.s.filter(function (s) { return hechas[s.f]; }).length;
        return '<details class="sim-card sim-cal-sem"' + (w.lunes === lunesHoy || (!pasada && w.lunes > lunesHoy && semanas.filter(function (x) { return x.lunes >= lunesHoy; })[0] === w) ? ' open' : '') + '><summary><b>Semana del ' + esc(diaCorto(w.lunes).replace(/^\S+\s/, '')) + '</b><small>' + n + ' de ' + w.s.length + ' cumplidas</small></summary><ul class="sim-cal-l">' +
          w.s.map(function (s) {
            var ok = hechas[s.f], esHoy = s.f === hoy, cls = ok ? ' hecha' : esHoy ? ' hoy' : s.f < hoy ? ' pasada' : '';
            return '<li class="sim-cal-s' + cls + '"><span class="sim-cal-d">' + esc(diaCorto(s.f)) + '</span><span class="sim-cal-q"><span class="sim-op-tag ' + (s.k === 'simulacro' ? 'n2' : s.k === 'repaso' ? 'n3' : 'n1') + '">' + (s.k === 'simulacro' ? 'Simulacro' : s.k === 'repaso' ? 'Repaso' : 'Temas') + '</span>' + esc(queToca(s)) + '</span>' +
              (ok ? '<span class="sim-cal-ok" aria-label="Cumplida">' + ICONO.ok + '</span>' : s.f >= hoy ? '<button type="button" class="btn ' + (esHoy ? 'tinta' : 'blanco') + ' chico" data-estudiar="' + s.f + '">' + (esHoy ? 'Estudiar' : 'Adelantar') + '</button>' : '<span class="sim-cal-no">Pendiente</span>') + '</li>';
          }).join('') + '</ul></details>';
      }).join('') + '</div>';
  }
  // Pide permiso, suscribe este dispositivo al servicio de push y lo registra en el servidor
  function b64aBytes(s) { var p = '='.repeat((4 - s.length % 4) % 4), b = atob((s + p).replace(/-/g, '+').replace(/_/g, '/')), out = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) out[i] = b.charCodeAt(i); return out; }
  function activarPush() {
    if (!pushPosible()) return Promise.reject(new Error('Este navegador no permite recordatorios.'));
    // Algunos navegadores nunca responden al suscribirse (modo incógnito, sin servicio de push): a los 20 s se avisa
    var limite = new Promise(function (_, no) { setTimeout(function () { no(new Error('No pudimos activar los recordatorios en este dispositivo. Revisa que las notificaciones estén permitidas e inténtalo de nuevo.')); }, 20000); });
    return Promise.race([limite, activarPush2()]);
  }
  function activarPush2() {
    return Notification.requestPermission().then(function (p) {
      if (p !== 'granted') throw new Error('Para recibir recordatorios, permite las notificaciones del simulador en la configuración de tu ' + (esIOS() ? 'iPhone' : 'navegador') + '.');
      return registrarSW().then(function () { return navigator.serviceWorker.ready; });
    }).then(function (reg) {
      // Si este dispositivo ya estaba suscrito y el servidor lo tiene, no se vuelve a registrar (ni a mandar el aviso de prueba)
      return reg.pushManager.getSubscription().then(function (sub) {
        var PK = (EST && EST.push) || AV;
        if (sub && PK.suscripciones) return null;
        return (sub ? Promise.resolve(sub) : reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64aBytes(PK.pub) }))
          .catch(function () { throw new Error('No pudimos activar los recordatorios en este navegador. Si estás en una ventana de incógnito, ábrelo en una normal o instala la app.'); })
          .then(function (s) { return api('push', { method: 'POST', body: JSON.stringify(s.toJSON()) }); })
          .then(function () { PK.suscripciones = (PK.suscripciones || 0) + 1; if (AV && PK !== AV) AV.suscripciones = PK.suscripciones; });
      });
    });
  }

  // ---------- avisos de racha (estilo Duolingo; src/simulador/avisos.js) ----------
  // Para todos los que tienen el simulador o la Liga: push a este dispositivo y, si no hay push, correo (se puede apagar).
  // Arriba, una tarjeta para activarlos (se oculta 7 días con «Ahora no»); en «Lo demás», el apartado para manejarlos.
  var AV = null, K_AV_NO = 'vk_avisos_no';
  function cargarAvisos() { return AV ? Promise.resolve(AV) : api('avisos').then(function (d) { AV = d; return d; }, function () { return null; }); }
  function suscritoAqui() {
    if (!pushPosible()) return Promise.resolve(false);
    return navigator.serviceWorker.getRegistration(RUTA + '/').then(function (reg) { return reg ? reg.pushManager.getSubscription() : null; }).then(function (s) { return !!s; }, function () { return false; });
  }
  function conectarAvisos() {
    cargarAvisos().then(function (d) {
      if (!d) return;
      suscritoAqui().then(function (aqui) { pintarAvisos(aqui); });
    });
  }
  function pintarAvisos(aqui) {
    var x = miLobo(), n = x && x.nombre ? esc(x.nombre) : 'tu lobito', N = n.charAt(0).toUpperCase() + n.slice(1), caja = document.getElementById('av-caja'), tj = document.getElementById('av-tarjeta');
    var ios = esIOS() && !standalone(), bloq = pushPosible() && Notification.permission === 'denied', puede = pushPosible() && !ios && !bloq;
    var no = leer(K_AV_NO);
    if (tj) tj.innerHTML = !aqui && puede && !(no && Date.now() - no < 7 * 864e5) ?
      '<div class="sim-av"><div class="sim-av-l">' + lobo('uy') + '</div><div class="sim-av-t"><b>¿Te aviso para que no pierdas tu racha?</b><span>' + N + ' te manda un aviso cuando no hayas practicado. Máximo dos al día.</span>' +
      '<div class="botones"><button type="button" class="btn tinta chico" id="av-si">Activar avisos</button><button type="button" class="sim-link" id="av-no">Ahora no</button></div></div></div>' : '';
    if (caja) caja.innerHTML =
      '<p class="sim-nota">Si un día no practicas, ' + n + ' te avisa a la hora en que sueles estudiar, y en la Hora del lobo si tu racha está en peligro. Máximo dos al día y nunca de noche.</p>' +
      (aqui ? '<p class="sim-si">' + ICONO.ok + ' Este dispositivo ya recibe los avisos.</p><button type="button" class="sim-link" id="av-quitar">Desactivar en este dispositivo</button>'
        : puede ? '<button type="button" class="btn tinta chico" id="av-si2">Activar en este dispositivo</button>'
        : bloq ? '<p class="sim-nota">Las notificaciones de este sitio están bloqueadas. Permítelas en la configuración de tu navegador (el candado junto a la dirección) y vuelve aquí.</p>'
        : ios ? '<p class="sim-nota">En iPhone, primero instala la app: toca <b>Compartir</b> y luego <b>Agregar a pantalla de inicio</b>. Ábrela desde ahí y activa los avisos.</p>'
        : '<p class="sim-nota">Este navegador no permite avisos. Te los mandamos por correo.</p>') +
      '<label class="sim-av-correo"><input type="checkbox" id="av-correo"' + (AV.correo ? ' checked' : '') + '><span>Si no tengo avisos activados, mándamelos por correo</span></label>';
    var activar = function (b) {
      b.disabled = true; b.textContent = 'Activando…';
      activarPush().then(function () { guardar(K_AV_NO, null); pintarAvisos(true); }, function (m) { alert(m.message || m); pintarAvisos(false); });
    };
    var si = document.getElementById('av-si'); if (si) si.onclick = function () { activar(si); };
    var si2 = document.getElementById('av-si2'); if (si2) si2.onclick = function () { activar(si2); };
    var nn = document.getElementById('av-no'); if (nn) nn.onclick = function () { guardar(K_AV_NO, Date.now()); tj.innerHTML = ''; };
    var q = document.getElementById('av-quitar'); if (q) q.onclick = function () {
      navigator.serviceWorker.getRegistration(RUTA + '/').then(function (reg) { return reg && reg.pushManager.getSubscription(); }).then(function (sub) {
        if (!sub) return;
        return api('push/quitar', { method: 'POST', body: JSON.stringify({ endpoint: sub.endpoint }) }).then(function () { return sub.unsubscribe(); });
      }).then(function () { AV.suscripciones = Math.max(0, (AV.suscripciones || 1) - 1); if (EST && EST.push) EST.push.suscripciones = AV.suscripciones; pintarAvisos(false); }, function () { pintarAvisos(false); });
    };
    var c = document.getElementById('av-correo'); if (c) c.onchange = function () {
      api('avisos', { method: 'POST', body: JSON.stringify({ correo: c.checked }) }).then(function (d) { AV = d; }, function () { c.checked = !c.checked; });
    };
  }

  // ---------- apuntes ----------
  function tituloApunte(a) {
    if (a.ref === 'general') return { t: 'Apunte general', s: '' };
    if (a.ref.indexOf('t:') === 0) return { t: 'Tu apunte del tema', s: nombreTema(a.ref.slice(2)) };
    var r = R[a.ref.slice(2)]; if (!r) return { t: 'Pregunta', s: '' };
    var en = String(r.enunciado || '').replace(/\*\*/g, '').replace(/\s+/g, ' ');
    return { t: en.length > 110 ? en.slice(0, 107) + '…' : en, s: 'Pregunta · ' + nombreTema(r.tema) };
  }
  function temaDeApunte(a) { return a.ref.indexOf('t:') === 0 ? a.ref.slice(2) : a.ref.indexOf('r:') === 0 && R[a.ref.slice(2)] ? R[a.ref.slice(2)].tema : 'general'; }
  function guardarApunte(ref, texto) {
    return api('apuntes', { method: 'POST', body: JSON.stringify({ ref: ref, texto: texto }) }).then(function (d) {
      EST.apuntes = (EST.apuntes || []).filter(function (x) { return x.ref !== ref; });
      if (d.apunte) EST.apuntes.unshift(d.apunte);
      return d;
    });
  }
  function pantallaApuntes(filtro) {
    detenerReloj(); pintarBarra();
    if (!tieneEstudio()) return inicio();
    if (!EST) { h('<div class="sim-cargando"><span class="sim-giro" aria-hidden="true"></span>Cargando tus apuntes…</div>'); cargarEstudio().then(function (d) { if (d) pantallaApuntes(filtro); else inicio(); }); return; }
    var grupos = L.temasPorSeccion(B, {}), aps = EST.apuntes || [], q = String(filtro || '').toLowerCase();
    var visibles = aps.filter(function (a) { return !q || (a.texto + ' ' + tituloApunte(a).t + ' ' + tituloApunte(a).s).toLowerCase().indexOf(q) >= 0; });
    // Agrupados por tema, en el orden del banco
    var orden = ['general'].concat(grupos.reduce(function (x, g) { return x.concat(g.temas.map(function (t) { return t.id; })); }, []));
    var porTema = {}; visibles.forEach(function (a) { var t = temaDeApunte(a); (porTema[t] = porTema[t] || []).push(a); });
    var listas = orden.filter(function (t) { return porTema[t]; }).map(function (t) {
      return '<section class="sim-ap-g"><h2 class="sim-h3">' + esc(t === 'general' ? 'Generales' : nombreTema(t)) + '</h2>' + porTema[t].map(function (a) {
        var ti = tituloApunte(a);
        return '<article class="sim-card sim-ap" data-ref="' + esc(a.ref) + '"><header><small>' + esc(ti.s || 'Apunte') + ' · ' + esc(fecha(a.actualizado_at)) + '</small><b>' + esc(ti.t) + '</b></header><p class="sim-ap-t">' + esc(a.texto) + '</p>' +
          '<div class="sim-ap-acc"><button type="button" class="sim-link" data-ap-editar>Editar</button><button type="button" class="sim-link" data-ap-borrar>Borrar</button>' + (t !== 'general' ? '<button type="button" class="sim-link" data-ap-practicar="' + esc(t) + '">Practicar este tema</button>' : '') + '</div></article>';
      }).join('') + '</section>';
    }).join('');
    h('<section class="sim-intro sim-apuntes"><span class="sim-paso">Plan Completo</span><h1>Mis apuntes</h1>' +
      '<p class="sim-lead">Lo que anotes aquí o al revisar una pregunta se guarda en tu cuenta: lo ves en tu celular y en tu computadora.</p>' +
      '<form class="sim-card sim-ap-nuevo" id="f-ap"><label class="sim-pe-campo"><span>¿De qué tema?</span><select id="ap-tema"><option value="general">General (fórmulas, trucos, lo que sea)</option>' +
        grupos.map(function (g) { return '<optgroup label="' + esc(g.nombre) + '">' + g.temas.map(function (t) { return '<option value="t:' + esc(t.id) + '">' + esc(t.nombre) + '</option>'; }).join('') + '</optgroup>'; }).join('') + '</select></label>' +
        '<label class="vh" for="ap-texto">Tu apunte</label><textarea id="ap-texto" rows="4" maxlength="4000" placeholder="Escribe con tus palabras lo que no quieres olvidar…"></textarea>' +
        '<p class="sim-error" id="ap-error" role="alert" hidden></p><div class="botones"><button class="btn tinta chico" type="submit">Guardar apunte</button></div></form>' +
      (aps.length > 4 ? '<label class="sim-ap-buscar"><span class="vh">Buscar en mis apuntes</span><input type="search" id="ap-q" placeholder="Buscar en mis apuntes" value="' + esc(filtro || '') + '"></label>' : '') +
      (listas || '<p class="sim-nota sim-ap-vacio">' + (q ? 'Ningún apunte coincide con tu búsqueda.' : 'Aún no tienes apuntes. Escribe el primero aquí arriba, o toca <b>Anotar</b> cuando revises una pregunta.') + '</p>') +
      '<div class="botones"><button class="btn blanco" id="b-inicio" type="button">Volver al inicio</button></div></section>');
    document.getElementById('b-inicio').onclick = inicio;
    var sel = document.getElementById('ap-tema'), txt = document.getElementById('ap-texto');
    // Si el tema ya tiene apunte, se edita ese
    sel.onchange = function () { var a = apunteDe(sel.value === 'general' ? 'general' : sel.value); txt.value = a ? a.texto : ''; };
    document.getElementById('f-ap').onsubmit = function (ev) {
      ev.preventDefault();
      var err = document.getElementById('ap-error'), ref = sel.value;
      if (!txt.value.trim()) { err.textContent = 'Escribe tu apunte.'; err.hidden = false; return; }
      guardarApunte(ref, txt.value).then(function () { pantallaApuntes(); }, function (er) { err.textContent = er.message; err.hidden = false; });
    };
    var qq = document.getElementById('ap-q'); if (qq) { qq.oninput = function () { var v = qq.value, pos = qq.selectionStart; pantallaApuntes(v); var n = document.getElementById('ap-q'); if (n) { n.focus({ preventScroll: true }); n.setSelectionRange(pos, pos); } }; }
    app.querySelectorAll('.sim-ap').forEach(function (art) {
      var ref = art.dataset.ref;
      art.querySelector('[data-ap-borrar]').onclick = function () { if (confirm('¿Borrar este apunte?')) guardarApunte(ref, '').then(function () { pantallaApuntes(filtro); }, function (er) { alert(er.message); }); };
      art.querySelector('[data-ap-editar]').onclick = function () { editorApunte(art.querySelector('.sim-ap-t'), ref, function () { pantallaApuntes(filtro); }); };
      var bp = art.querySelector('[data-ap-practicar]'); if (bp) bp.onclick = function () { practicaN = 10; empezar('practica', [bp.dataset.apPracticar]); };
    });
  }
  // Cambia un bloque por un editor (textarea + Guardar/Cancelar) del apunte ref
  function editorApunte(nodo, ref, listo) {
    var a = apunteDe(ref), caja = document.createElement('div');
    caja.className = 'sim-ap-ed';
    caja.innerHTML = '<label class="vh" for="ap-ed">Tu apunte</label><textarea id="ap-ed" rows="4" maxlength="4000" placeholder="¿Qué aprendiste con esta pregunta? El método, el error que no quieres repetir…">' + esc(a ? a.texto : '') + '</textarea><p class="sim-error" role="alert" hidden></p>' +
      '<div class="botones"><button type="button" class="btn tinta chico" data-g>Guardar</button><button type="button" class="btn blanco chico" data-c>Cancelar</button></div>';
    nodo.replaceWith(caja);
    var t = caja.querySelector('textarea'), e = caja.querySelector('.sim-error'); t.focus();
    caja.querySelector('[data-c]').onclick = function () { listo(caja); };
    caja.querySelector('[data-g]').onclick = function () {
      var b = this; b.disabled = true; b.textContent = 'Guardando…';
      guardarApunte(ref, t.value).then(function () { listo(caja); }, function (er) { e.textContent = er.message; e.hidden = false; b.disabled = false; b.textContent = 'Guardar'; });
    };
  }
  // En la revisión de cada pregunta (con tutor): «Anotar en mis apuntes»
  function apunteHTML(r) {
    if (!tieneEstudio()) return '';
    var a = apunteDe('r:' + r.id);
    return '<div class="sim-apunte" id="ap-r">' + (a ? '<div class="sim-apunte-v"><small>' + ICONO.lapiz + ' Tu apunte</small><p class="sim-ap-t">' + esc(a.texto) + '</p></div>' : '') +
      '<button type="button" class="sim-link" id="b-ap">' + (a ? 'Editar mi apunte' : ICONO.lapiz + ' Anotar en mis apuntes') + '</button></div>';
  }
  function conectarApunte(r) {
    var b = document.getElementById('b-ap'); if (!b) return;
    b.onclick = function () {
      var go = function () {
        var caja = document.getElementById('ap-r'); if (!caja) return;
        editorApunte(caja, 'r:' + r.id, function (ed) { var n = document.createElement('div'); n.innerHTML = apunteHTML(r); ed.replaceWith(n.firstChild); conectarApunte(r); });
      };
      if (EST) go(); else cargarEstudio().then(go);
    };
  }

  // ---------- Videos explicativos (plan Completo) ----------
  // Lecciones animadas con voz: la animación se dibuja aquí (no es un MP4) y sigue al audio. Cada paso trae su voz (que es
  // también el subtítulo), cuándo empieza y su vista (bloques: pregunta, barra, fórmula, pasos, tabla, tarjeta, turno).
  // Sin plan Completo, /api/<app>/videos solo lista títulos: el botón ofrece completar el plan.
  var VID = null, VID_CARGANDO = null, K_VISTOS_V;
  function cargarVideos() {
    if (VID) return Promise.resolve(VID);
    if (VID_CARGANDO) return VID_CARGANDO;
    VID_CARGANDO = api('videos' + (/[?&]borradores=1/.test(location.search) ? '?borradores=1' : '')).then(function (d) { VID = d; return d; }, function () { VID = { videos: [] }; return VID; });
    return VID_CARGANDO;
  }
  function videosDeTema(t) { return ((VID && VID.videos) || []).filter(function (v) { return v.tema === t && !v.reactivo; }); }
  // Videos que resuelven una pregunta concreta: solo salen en su solución (en la pista o en la lista regalarían la respuesta)
  function videosDePregunta(id) { return ((VID && VID.videos) || []).filter(function (v) { return v.reactivo === id; }); }
  function videoPorId(id) { var l = (VID && VID.videos) || []; for (var i = 0; i < l.length; i++) if (l[i].id === id) return l[i]; return null; }
  function videosVistos() { return leer(K_VISTOS_V) || {}; }
  function minSeg(s) { s = Math.max(0, Math.round(s || 0)); return Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2); }
  // Botones «Ver video» para un tema (en el tutor y en la práctica). Vacío si el tema aún no tiene video.
  function botonesVideo(t, chico) { return videosDeTema(t).map(function (v) { return botonVideo(v, chico); }).join(''); }
  function botonVideo(v, chico) {
    {
      var visto = videosVistos()[v.id];
      return '<button type="button" class="sim-vbtn' + (chico ? ' chico' : '') + (VID.bloqueado ? ' bloq' : '') + '" data-video="' + esc(v.id) + '">' +
        '<span class="sim-vbtn-i' + (VID.bloqueado ? '' : ' sv-s-' + superficieDe(v)) + '" aria-hidden="true">' + (VID.bloqueado ? ICONO.candado : ICONO.play) + '</span>' +
        '<span class="sim-vbtn-t"><b>' + (VID.bloqueado ? (v.reactivo ? 'Esta pregunta, en video' : 'Video del tema') : (v.reactivo ? '' : 'Video: ') + esc(v.titulo)) + '</b><small>' + (VID.bloqueado ? 'Con el plan Completo · ' : '') + (v.reactivo && !VID.bloqueado ? 'Esta pregunta, en video · ' : '') + minSeg(v.duracion) + ' min' + (visto ? ' · ya lo viste' : '') + '</small></span></button>';
    }
  }
  function conectarBotonesVideo(raiz) {
    (raiz || app).querySelectorAll('[data-video]').forEach(function (b) {
      b.onclick = function () {
        if (VID.bloqueado) return comprarPlan(puedePracticar() && !tieneExamen() ? 'completo' : 'practica');
        abrirVideo(videoPorId(b.dataset.video), b);
      };
    });
  }
  // Lugar para los botones de video de un tema; llenarVideos() los pinta cuando ya se sabe qué videos hay
  function cajaVideos(t, chico, reactivo) { return '<div class="sim-vcaja" data-tema="' + esc(t) + '"' + (reactivo ? ' data-reactivo="' + esc(reactivo) + '"' : '') + (chico ? ' data-chico="1"' : '') + '></div>'; }
  function llenarVideos() {
    cargarVideos().then(function () {
      app.querySelectorAll('.sim-vcaja').forEach(function (c) { var chico = c.dataset.chico === '1';
        // Primero el video de esta pregunta; si no tiene, el del tema
        c.innerHTML = videosDePregunta(c.dataset.reactivo || '-').map(function (v) { return botonVideo(v, chico); }).join('') || botonesVideo(c.dataset.tema, chico); conectarBotonesVideo(c); });
    });
  }

  // ---------- Pizarrón: lo que se escribe y se dibuja en el video ----------
  // Cada paso trae acciones (escribe, flecha, circulo, subraya, tacha, caja, relleno, palomita, trazo). Cada acción empieza cuando la
  // voz dice su frase («en») y dura lo que tarda en trazarse. Todo es función del tiempo: pinta(t) deja el pizarrón exacto en
  // el segundo t, así que adelantar, regresar o pausar siempre se ve bien. Un plumón sigue la punta de lo que se está trazando.
  // Dic 2026: no todos los videos se ven igual. Cada materia tiene sus propias superficies y se van alternando; cambian el
  // fondo, los colores y la forma de marcar (subrayado, marcatexto o recuadro). La letra es la misma porque las medidas dependen de ella.
  var SUPERFICIES = {
    pizarra: { blanco: '#F5F2E8', amarillo: '#FFD45C', azul: '#7CC8FF', verde: '#86E0A0', rojo: '#FF7A70', rosa: '#F7A8D8', tinta: '#14261F' },
    plano: { blanco: '#EAF3FF', amarillo: '#FFE07A', azul: '#8FE3FF', verde: '#9BF0C0', rojo: '#FF9C94', rosa: '#FFB8E4', tinta: '#0F2A4D', marca: 'recuadro' },
    noche: { blanco: '#F6EFFB', amarillo: '#FFCF5A', azul: '#9CC4FF', verde: '#8DEBB4', rojo: '#FF8A8A', rosa: '#F3A6FF', tinta: '#23102F' },
    cuadricula: { blanco: '#23303F', amarillo: '#9A5B00', azul: '#1F5FBF', verde: '#1E7A45', rojo: '#C62F2F', rosa: '#B02A86', tinta: '#FFFFFF', marca: 'recuadro' },
    libro: { blanco: '#33261B', amarillo: '#8F5200', azul: '#23548F', verde: '#2C6E3C', rojo: '#B3321F', rosa: '#9C2F6E', tinta: '#FFFFFF', marca: 'marcatexto' },
    raya: { blanco: '#1F2F6B', amarillo: '#8F5200', azul: '#0B6A8C', verde: '#1E7A45', rojo: '#CC2B2B', rosa: '#B02A86', tinta: '#FFFFFF' },
    blanco: { blanco: '#22242A', amarillo: '#A65300', azul: '#1B62D1', verde: '#14803F', rojo: '#D22F2F', rosa: '#C2258F', tinta: '#FFFFFF', marca: 'marcatexto' }
  };
  var SUPERFICIE_DE = { matematicas: ['pizarra', 'cuadricula', 'plano'], lectura: ['libro', 'noche'], redaccion: ['raya', 'blanco'], ingles: ['noche', 'blanco', 'plano'] };
  function superficieDe(v) {
    if (SUPERFICIES[v.superficie]) return v.superficie;
    var sec = seccionDeTema(v.tema), lista = SUPERFICIE_DE[sec] || Object.keys(SUPERFICIES);
    var k = ((VID && VID.videos) || []).filter(function (x) { return seccionDeTema(x.tema) === sec && !x.reactivo; }).map(function (x) { return x.id; }).indexOf(v.id);
    return lista[Math.max(0, k) % lista.length];
  }
  var SVGNS = 'http://www.w3.org/2000/svg';
  function nodo(tag, at, padre) { var e = document.createElementNS(SVGNS, tag); for (var k in at) e.setAttribute(k, at[k]); if (padre) padre.appendChild(e); return e; }
  function azar(sem) { return function () { sem = (sem * 9301 + 49297) % 233280; return sem / 233280; }; }
  function crearPizarron(v, contenedor) {
    var GIS = SUPERFICIES[superficieDe(v)], marca = GIS.marca;
    var svg = nodo('svg', { viewBox: '0 0 1000 620', class: 'sv-pz', 'aria-hidden': 'true' }, contenedor);
    var defs = nodo('defs', {}, svg);
    var pat = nodo('pattern', { id: 'sv-rayas', width: 14, height: 14, patternUnits: 'userSpaceOnUse', patternTransform: 'rotate(45)' }, defs);
    nodo('rect', { width: 14, height: 14, fill: 'rgba(255,122,112,.18)' }, pat);
    nodo('line', { x1: 0, y1: 0, x2: 0, y2: 14, stroke: GIS.rojo, 'stroke-width': 5 }, pat);
    var capa = nodo('g', {}, svg);
    var plumon = nodo('g', { class: 'sv-plumon', opacity: 0 }, svg);
    nodo('path', { d: 'M0 0 L10 -22 L34 -76 Q38 -84 46 -80 L52 -77 Q60 -73 56 -65 L32 -11 Z', fill: '#E9E4D8', stroke: '#14261F', 'stroke-width': 2.5 }, plumon);
    nodo('path', { d: 'M0 0 L10 -22 L20 -17 Z', fill: '#14261F' }, plumon);
    var dur = v.duracion, acc = [], porId = {};
    // Cuándo empieza cada acción: en la frase que la anuncia (proporcional al lugar de la frase en la voz del paso)
    v.pasos.forEach(function (p, k) {
      var fin = k + 1 < v.pasos.length ? v.pasos[k + 1].inicio : dur, largo = fin - p.inicio, voz = p.voz.toLowerCase();
      // Hasta cuándo se ve: hasta que un paso posterior borre el pizarrón
      var borra = dur + 1; for (var j = k + 1; j < v.pasos.length; j++) if (v.pasos[j].limpia) { borra = v.pasos[j].inicio; break; }
      var ultimo = p.inicio;
      (p.acciones || []).forEach(function (a, i, todas) {
        var pos = a.en ? voz.indexOf(a.en.toLowerCase()) : -1;
        var ini = pos >= 0 ? p.inicio + largo * 0.92 * pos / voz.length : p.inicio + largo * 0.8 * i / Math.max(1, todas.length);
        ini = Math.max(ini, ultimo - 0.2); ultimo = ini;
        var d = a.a === 'escribe' ? Math.min(1.6, Math.max(0.45, a.texto.length * 0.07)) : a.a === 'caja' || a.a === 'trazo' ? 0.9 : a.a === 'relleno' ? 0.7 : a.a === 'flecha' || a.a === 'circulo' ? 0.6 : 0.4;
        var x = { a: a, ini: ini, dur: d, borra: borra };
        // «sobre», «de» y «hacia» apuntan al texto más reciente con ese id (un id puede repetirse en otro paso)
        if (a.sobre) x.refS = porId[a.sobre];
        if (typeof a.de === 'string') x.refDe = porId[a.de];
        if (typeof a.hacia === 'string') x.refA = porId[a.hacia];
        acc.push(x); if (a.id) porId[a.id] = x;
      });
    });
    // 1) Los textos primero: hacen falta sus medidas para dibujar alrededor
    acc.forEach(function (x, n) {
      var a = x.a; if (a.a !== 'escribe') return;
      var g = nodo('g', {}, capa), clip = nodo('clipPath', { id: 'sv-c' + n }, defs);
      x.rect = nodo('rect', { x: a.x - 10, y: a.y - (a.tam || 76) * 1.1, width: 0, height: (a.tam || 76) * 1.6 }, clip);
      x.el = nodo('text', { x: a.x, y: a.y, 'font-size': a.tam || 76, fill: GIS[a.color || 'blanco'], 'clip-path': 'url(#sv-c' + n + ')', class: 'sv-letra' }, g);
      x.el.textContent = a.texto; x.g = g;
    });
    function caja(x) { if (!x) return null; if (x.bb) return x.bb; if (x.a.a === 'caja') return { x: x.a.x, y: x.a.y, width: x.a.w, height: x.a.h }; var b = x.el.getBBox(); return (x.bb = { x: b.x, y: b.y + b.height * 0.12, width: b.width, height: b.height * 0.8 }); }
    function punto(p, ref, otro) {
      if (typeof p !== 'string') return { x: p[0], y: p[1] };
      var b = caja(ref), o = otro; if (!b) return { x: 0, y: 0 };
      if (o && o.x > b.x + b.width) return { x: b.x + b.width + 12, y: b.y + b.height / 2 };
      if (o && o.y > b.y + b.height) return { x: b.x + b.width / 2, y: b.y + b.height + 10 };
      return { x: b.x + b.width / 2, y: b.y - 10 };
    }
    // 2) Los trazos (en el orden en que aparecen, para que lo nuevo quede encima)
    function trazo(d, color, ancho) { return nodo('path', { d: d, fill: 'none', stroke: GIS[color || 'blanco'], 'stroke-width': ancho || 6, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, capa); }
    acc.forEach(function (x, n) {
      var a = x.a, r = azar(n * 31 + 7), b, d;
      if (a.a === 'escribe') { capa.appendChild(x.g); return; }
      if (a.a === 'circulo') {
        b = caja(x.refS); var cx = b.x + b.width / 2, cy = b.y + b.height / 2, rx = b.width / 2 + 26, ry = b.height / 2 + 18, pts = [];
        for (var k = 0; k <= 26; k++) { var ang = -0.5 + (Math.PI * 2 + 0.6) * k / 26, f = 1 + (r() - 0.5) * 0.06; pts.push((cx + Math.cos(ang) * rx * f).toFixed(1) + ' ' + (cy + Math.sin(ang) * ry * f).toFixed(1)); }
        x.el = marca === 'recuadro'
          ? trazo('M' + (cx - rx) + ' ' + (cy - ry + 3) + ' L' + (cx + rx) + ' ' + (cy - ry) + ' L' + (cx + rx - 2) + ' ' + (cy + ry) + ' L' + (cx - rx + 2) + ' ' + (cy + ry - 2) + ' Z', a.color)
          : trazo('M' + pts.join(' L'), a.color);
      } else if (a.a === 'subraya') {
        b = caja(x.refS); var y = b.y + b.height + 14;
        if (marca === 'marcatexto') {   // pasa por encima de la palabra, como marcatexto
          x.el = trazo('M' + (b.x - 6) + ' ' + (b.y + b.height * 0.56) + ' L' + (b.x + b.width + 8) + ' ' + (b.y + b.height * 0.5), a.color, Math.round(b.height * 0.8));
          x.el.style.stroke = { verde: '#8FE3A6', azul: '#9CCBFF', rojo: '#FFB1A8', rosa: '#F9B4DE' }[a.color] || '#FFE066';
          x.el.style.mixBlendMode = 'multiply'; x.el.setAttribute('stroke-linecap', 'butt');
        } else
        x.el = trazo('M' + (b.x - 4) + ' ' + y + ' Q' + (b.x + b.width / 2) + ' ' + (y + 8) + ' ' + (b.x + b.width + 6) + ' ' + (y - 3), a.color);
      } else if (a.a === 'tacha') {
        b = caja(x.refS);
        x.el = trazo('M' + (b.x - 10) + ' ' + (b.y + b.height * 0.62) + ' L' + (b.x + b.width + 10) + ' ' + (b.y + b.height * 0.38), a.color || 'rojo', 8);
      } else if (a.a === 'flecha') {
        // «hacia» es un punto [x, y] o el id de un texto; «de» también
        var aa = punto(a.hacia, x.refA), de = punto(a.de, x.refDe, aa);
        var mx = (de.x + aa.x) / 2, my = (de.y + aa.y) / 2, dx = aa.x - de.x, dy = aa.y - de.y, L = Math.sqrt(dx * dx + dy * dy) || 1;
        var c = { x: mx - dy / L * L * 0.12, y: my + dx / L * L * 0.12 };
        x.el = trazo('M' + de.x + ' ' + de.y + ' Q' + c.x.toFixed(1) + ' ' + c.y.toFixed(1) + ' ' + aa.x + ' ' + aa.y, a.color);
        var ux = (aa.x - c.x), uy = (aa.y - c.y), ul = Math.sqrt(ux * ux + uy * uy) || 1; ux /= ul; uy /= ul;
        x.punta = trazo('M' + (aa.x - ux * 24 - uy * 15).toFixed(1) + ' ' + (aa.y - uy * 24 + ux * 15).toFixed(1) + ' L' + aa.x + ' ' + aa.y + ' L' + (aa.x - ux * 24 + uy * 15).toFixed(1) + ' ' + (aa.y - uy * 24 - ux * 15).toFixed(1), a.color);
      } else if (a.a === 'caja') {
        x.el = trazo('M' + a.x + ' ' + a.y + ' L' + (a.x + a.w) + ' ' + (a.y + 2) + ' L' + (a.x + a.w - 1) + ' ' + (a.y + a.h) + ' L' + (a.x + 1) + ' ' + (a.y + a.h - 1) + ' Z', a.color, 5);
      } else if (a.a === 'relleno') {
        b = caja(x.refS);
        x.base = { x: b.x + b.width * a.desde + 4, y: b.y + 4, w: b.width * (a.hasta - a.desde) - 8, h: b.height - 8 };
        x.el = nodo('rect', { x: x.base.x, y: x.base.y, width: 0, height: x.base.h, rx: 6, fill: a.rayado ? 'url(#sv-rayas)' : GIS[a.color || 'verde'] }, capa);
      } else if (a.a === 'trazo') {   // figura libre: un camino SVG (triángulos, ejes, parábolas…)
        x.el = trazo(a.d, a.color, a.ancho);
      } else if (a.a === 'palomita') {
        x.el = trazo('M' + a.x + ' ' + a.y + ' l18 22 l40 -54', 'verde', 9);
      }
      // Los trazos empiezan ocultos (todo el largo «sin dibujar») y se descubren con el tiempo
      if (x.el && x.el.getTotalLength) { x.largo = x.el.getTotalLength(); x.el.style.strokeDasharray = x.largo; x.el.style.strokeDashoffset = x.largo; x.el.style.opacity = 0; }
      if (x.punta) { x.largoP = x.punta.getTotalLength(); x.punta.style.strokeDasharray = x.largoP; x.punta.style.strokeDashoffset = x.largoP; x.punta.style.opacity = 0; }
    });
    svg.appendChild(plumon);   // el plumón, siempre encima
    // 3) El pizarrón en el segundo t
    function pinta(t) {
      var punta = null;
      acc.forEach(function (x) {
        var a = x.a, p = (t - x.ini) / x.dur, vis = t >= x.ini && t < x.borra;
        var op = vis ? Math.min(1, (x.borra - t) / 0.35) : 0;   // al borrar el pizarrón, se desvanece
        var el = a.a === 'escribe' ? x.g : x.el; if (!el) return;
        el.style.opacity = op;
        if (x.punta) x.punta.style.opacity = op;
        if (!vis) return;
        p = Math.max(0, Math.min(1, p));
        if (a.a === 'escribe') {
          var w = x.w || (x.w = x.el.getBBox().width + 20);
          x.rect.setAttribute('width', (w * p).toFixed(1));
          if (p < 1) punta = { x: a.x + w * p - 10, y: a.y - (a.tam || 76) * 0.25 };
        } else if (a.a === 'relleno') {
          x.el.setAttribute('width', (x.base.w * p).toFixed(1));
          if (p < 1) punta = { x: x.base.x + x.base.w * p, y: x.base.y + x.base.h / 2 };
        } else if (x.largo) {
          var pp = x.punta ? Math.min(1, p / 0.8) : p;
          x.el.style.strokeDashoffset = (x.largo * (1 - pp)).toFixed(1);
          if (x.punta) { var q = Math.max(0, (p - 0.8) / 0.2); x.punta.style.opacity = op; x.punta.style.strokeDashoffset = (x.largoP * (1 - q)).toFixed(1); }
          if (pp < 1) { var pt = x.el.getPointAtLength(x.largo * pp); punta = { x: pt.x, y: pt.y }; }
        }
      });
      plumon.setAttribute('opacity', punta ? 1 : 0);
      if (punta) plumon.setAttribute('transform', 'translate(' + punta.x.toFixed(1) + ' ' + punta.y.toFixed(1) + ')');
    }
    return { pinta: pinta };
  }

  // Reloj del video: el audio de la voz, o (borradores sin voz) un reloj con los tiempos estimados
  function relojSinVoz(dur) {
    var t = 0, base = 0, corre = false, ev = {}, vel = 1;
    var r = {
      addEventListener: function (n, f) { (ev[n] = ev[n] || []).push(f); },
      emitir: function (n) { (ev[n] || []).forEach(function (f) { f(); }); },
      get currentTime() { var x = corre ? t + (performance.now() - base) / 1000 * vel : t; if (x >= dur && corre) { t = dur; corre = false; setTimeout(function () { r.emitir('pause'); r.emitir('ended'); }); } return Math.min(dur, x); },
      set currentTime(x) { t = Math.max(0, Math.min(dur, x)); base = performance.now(); },
      get paused() { return !corre; },
      get ended() { return !corre && t >= dur; },
      get playbackRate() { return vel; },
      set playbackRate(x) { t = r.currentTime; base = performance.now(); vel = x; },
      play: function () { if (!corre) { base = performance.now(); corre = true; r.emitir('play'); } return Promise.resolve(); },
      pause: function () { if (corre) { t = r.currentTime; corre = false; r.emitir('pause'); } }
    };
    return r;
  }

  var VP = null;   // reproductor abierto: { v, audio, i, raf, pausa, origen }
  function abrirVideo(v, origen) {
    if (!v || VP) return;
    detenerReloj();
    var escenas = []; v.pasos.forEach(function (p, i) { if (!escenas.length || escenas[escenas.length - 1].nombre !== p.escena) escenas.push({ nombre: p.escena, i: i }); });
    var caja = document.createElement('div');
    caja.className = 'sim-video';
    caja.setAttribute('role', 'dialog'); caja.setAttribute('aria-modal', 'true'); caja.setAttribute('aria-label', 'Video: ' + v.titulo);
    caja.innerHTML = '<div class="sv-panel" style="--sv:' + esc(SIM.color || '#6B2A85') + '">' +
      '<header class="sv-cab"><div><span class="sv-cab-e">' + (v.reactivo ? 'Esta pregunta' : 'Video del tema') + ' · ' + esc(nombreTema(v.tema)) + '</span><b>' + esc(v.titulo) + '</b></div><button type="button" class="sv-x" id="sv-x" aria-label="Cerrar video">✕</button></header>' +
      '<div class="sv-escenario sv-s-' + superficieDe(v) + '"><div class="sv-pizarra" id="sv-pizarra"></div><span class="sv-escena-n" id="sv-escena-n"></span>' +
        '<div class="sv-cuenta" id="sv-reloj" hidden><svg viewBox="0 0 44 44" aria-hidden="true"><circle cx="22" cy="22" r="19"/><circle class="sv-reloj-a" cx="22" cy="22" r="19"/></svg><b id="sv-reloj-n"></b><span>Resuélvelo</span></div>' +
        '<button type="button" class="sv-play-g" id="sv-play-g" aria-label="Reproducir">' + ICONO.play + '</button><button type="button" class="sv-saltar" id="sv-saltar" hidden>Ver la respuesta</button></div>' +
      '<p class="sv-sub" id="sv-sub"></p>' +
      '<div class="sv-ctrl"><button type="button" class="sv-btn" id="sv-play" aria-label="Reproducir">' + ICONO.play + '</button>' +
        '<button type="button" class="sv-btn" id="sv-atras" aria-label="Regresar 10 segundos">↺10</button>' +
        '<div class="sv-barra-t"><input type="range" id="sv-pos" min="0" max="' + Math.round(v.duracion * 10) + '" value="0" aria-label="Avance del video"><div class="sv-marcas" aria-hidden="true">' +
          escenas.map(function (e) { return '<i style="left:' + (100 * v.pasos[e.i].inicio / v.duracion).toFixed(2) + '%"></i>'; }).join('') + '</div></div>' +
        '<span class="sv-tiempo num" id="sv-tiempo">0:00 / ' + minSeg(v.duracion) + '</span>' +
        '<button type="button" class="sv-btn sv-vel" id="sv-vel" aria-label="Velocidad">1×</button></div>' +
      '<nav class="sv-escenas" aria-label="Partes del video">' + escenas.map(function (e) { return '<button type="button" data-ir-paso="' + e.i + '">' + esc(e.nombre) + '</button>'; }).join('') + '</nav>' +
      '</div>';
    document.body.appendChild(caja);
    document.body.classList.add('sv-abierto');
    var audio = v.audio ? new Audio(v.audio) : relojSinVoz(v.duracion);   // sin voz (borrador): tiempos estimados
    if (v.audio) audio.preload = 'auto';
    // El pizarrón mide sus letras para dibujar alrededor: espera a que cargue la letra de plumón (Caveat)
    var pz = null;
    (document.fonts && document.fonts.load ? document.fonts.load('700 60px Caveat') : Promise.resolve()).catch(function () { }).then(function () {
      if (!VP || VP.audio !== audio) return;
      pz = crearPizarron(v, document.getElementById('sv-pizarra')); pz.pinta(audio.currentTime);
    });
    VP = { v: v, audio: audio, i: -1, raf: 0, pausa: null, hechas: {}, origen: origen || document.activeElement, caja: caja };
    var $ = function (id) { return document.getElementById(id); };
    // El botón grande solo sale antes de empezar (o si el navegador bloqueó el autoplay); después, el de la barra
    function pintaPlay() { var p = !audio.paused || VP.pausa; if (p) VP.empezo = true; $('sv-play').innerHTML = p ? ICONO.pausa : ICONO.play; $('sv-play').setAttribute('aria-label', p ? 'Pausar' : 'Reproducir'); $('sv-play-g').hidden = p || VP.empezo; }
    function pasoEn(t) { var k = 0; for (var i = 0; i < v.pasos.length; i++) if (v.pasos[i].inicio <= t + 0.05) k = i; return k; }
    function render(k) {
      VP.i = k;
      var p = v.pasos[k], fin = k + 1 < v.pasos.length ? v.pasos[k + 1].inicio : v.duracion;
      $('sv-escena-n').textContent = p.escena;
      void fin;
      $('sv-sub').textContent = p.voz;
      caja.querySelectorAll('[data-ir-paso]').forEach(function (b) { var desde = Number(b.dataset.irPaso), sig = b.nextElementSibling ? Number(b.nextElementSibling.dataset.irPaso) : 1e9; b.classList.toggle('sel', k >= desde && k < sig); });
    }
    function tick() {
      var t = audio.currentTime;
      var k = pasoEn(t); if (k !== VP.i) render(k);
      if (pz) pz.pinta(t);
      // «Tu turno»: al terminar su voz, se detiene unos segundos con cuenta regresiva para que lo resuelva
      var p = v.pasos[k], fin = k + 1 < v.pasos.length ? v.pasos[k + 1].inicio : v.duracion;
      if (p.pausa && !VP.hechas[k] && !audio.paused && t >= fin - 0.25) { VP.hechas[k] = 1; pausaTurno(p.pausa); }
      $('sv-pos').value = Math.round(t * 10);
      $('sv-tiempo').textContent = minSeg(t) + ' / ' + minSeg(v.duracion);
      if (!audio.paused) VP.raf = requestAnimationFrame(tick);
    }
    function pausaTurno(seg) {
      audio.pause();
      var r = $('sv-reloj'), n = seg, sal = $('sv-saltar');
      if (r) { r.hidden = false; r.style.setProperty('--d', seg + 's'); r.classList.remove('corre'); void r.offsetWidth; r.classList.add('corre'); }
      sal.hidden = false;
      var listo = function () { clearInterval(VP.pausa); VP.pausa = null; sal.hidden = true; if (r) r.hidden = true; audio.play(); pintaPlay(); };
      if ($('sv-reloj-n')) $('sv-reloj-n').textContent = n;
      VP.pausa = setInterval(function () { n--; if ($('sv-reloj-n')) $('sv-reloj-n').textContent = Math.max(0, n); if (n <= 0) listo(); }, 1000);
      sal.onclick = listo;
      pintaPlay();
    }
    function alternar() {
      if (VP.pausa) { clearInterval(VP.pausa); VP.pausa = null; $('sv-saltar').hidden = true; if ($('sv-reloj')) $('sv-reloj').hidden = true; pintaPlay(); return; }
      if (audio.paused) { if (audio.ended) audio.currentTime = 0; audio.play().catch(function () { }); } else audio.pause();
    }
    function irA(t) { if (VP.pausa) { clearInterval(VP.pausa); VP.pausa = null; $('sv-saltar').hidden = true; $('sv-reloj').hidden = true; } audio.currentTime = Math.max(0, Math.min(v.duracion, t)); VP.hechas = {}; tick(); }
    audio.addEventListener('play', function () { pintaPlay(); cancelAnimationFrame(VP.raf); VP.raf = requestAnimationFrame(tick); });
    audio.addEventListener('pause', pintaPlay);
    audio.addEventListener('ended', function () { var x = videosVistos(); x[v.id] = 1; guardar(K_VISTOS_V, x); pintaPlay(); });
    audio.addEventListener('timeupdate', function () { if (audio.currentTime > v.duracion * 0.9) { var x = videosVistos(); if (!x[v.id]) { x[v.id] = 1; guardar(K_VISTOS_V, x); } } });
    $('sv-play').onclick = alternar; $('sv-play-g').onclick = alternar;
    $('sv-atras').onclick = function () { irA(audio.currentTime - 10); };
    $('sv-pos').oninput = function () { irA(Number(this.value) / 10); };
    var vels = [1, 1.25, 1.5, 0.85];
    $('sv-vel').onclick = function () { var i = (vels.indexOf(audio.playbackRate) + 1) % vels.length; audio.playbackRate = vels[i]; this.textContent = String(vels[i]).replace('.', '.') + '×'; };
    caja.querySelectorAll('[data-ir-paso]').forEach(function (b) { b.onclick = function () { irA(v.pasos[Number(b.dataset.irPaso)].inicio + 0.06); if (audio.paused) audio.play().catch(function () { }); }; });
    $('sv-x').onclick = cerrarVideo;
    caja.addEventListener('click', function (e) { if (e.target === caja) cerrarVideo(); });
    caja.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { e.preventDefault(); cerrarVideo(); }
      else if (e.key === ' ' && e.target.tagName !== 'BUTTON' && e.target.tagName !== 'INPUT') { e.preventDefault(); alternar(); }
      else if (e.key === 'Tab') {   // el foco se queda dentro del video
        var f = caja.querySelectorAll('button:not([hidden]), input'), a = f[0], z = f[f.length - 1];
        if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
      }
    });
    render(0); pintaPlay();
    $('sv-play-g').focus();
    audio.play().catch(function () { });   // si el navegador bloquea el autoplay, queda el botón grande
  }
  function cerrarVideo() {
    if (!VP) return;
    VP.audio.pause(); cancelAnimationFrame(VP.raf); if (VP.pausa) clearInterval(VP.pausa);
    VP.caja.remove(); document.body.classList.remove('sv-abierto');
    var o = VP.origen; VP = null;
    if (o && o.focus) o.focus({ preventScroll: true });
    // Los botones ahora dicen «ya lo viste»
    llenarVideos();
    if (app.querySelector('.sim-videos')) pantallaVideos();
  }

  // Todos los videos, por sección (desde la tarjeta del plan)
  function pantallaVideos() {
    detenerReloj(); pintarBarra();
    if (!VID) { h('<div class="sim-cargando"><span class="sim-giro" aria-hidden="true"></span>Cargando los videos…</div>'); cargarVideos().then(pantallaVideos); return; }
    var grupos = L.temasPorSeccion(B, {}), vistos = videosVistos(), deTema = VID.videos.filter(function (v) { return !v.reactivo; }), total = deTema.length, n = deTema.filter(function (v) { return vistos[v.id]; }).length;
    var listas = grupos.map(function (g) {
      var vs = deTema.filter(function (v) { return g.temas.some(function (t) { return t.id === v.tema; }); });
      return vs.length ? '<section class="sim-vsec"><h2 class="sim-h3">' + esc(g.nombre) + '</h2><div class="sim-vlista">' + vs.map(function (v) { return botonVideo(v); }).join('') + '</div></section>' : '';
    }).join('');
    h('<section class="sim-intro sim-videos"><span class="sim-paso">Plan Completo</span><h1>Videos de los temas</h1>' +
      '<p class="sim-lead">Explicaciones paso a paso, con voz y subtítulos, ' + (deTema.every(function (v) { return v.duracion < 60; }) ? 'de menos de un minuto' : 'de 2 a 3 minutos') + '. También te aparecen junto a la pregunta cuando fallas un tema.</p>' +
      (total ? '<p class="sim-nota">' + n + ' de ' + total + ' vistos.</p>' + listas : '<p class="sim-nota">Muy pronto: estamos terminando los videos de este simulador.</p>') +
      '<div class="botones"><button class="btn blanco" id="b-inicio" type="button">Volver al inicio</button></div></section>');
    document.getElementById('b-inicio').onclick = inicio;
    conectarBotonesVideo();
  }

  // ---------- actualizar: tocar el logo o deslizar hacia abajo desde arriba (como en Clara) ----------
  // Vuelve a pedir el banco y la cuenta y pinta el inicio, sin recargar la página. Si hay una versión nueva del simulador
  // (otro ?v= de app.js), recarga completa con el círculo girando hasta que la página se va.
  // Con una pregunta en pantalla (cronómetro, respuesta sin confirmar) NO se actualiza: ahí el logo pausa y guarda,
  // igual que el botón «Pausa», y deslizar hacia abajo no hace nada. Así nunca se pierde el avance de un examen.
  var actualizando = false;
  function enExamen() { return !!reloj || !!app.querySelector('.sim-q, .sim-cargando') || !!document.querySelector('.sim-video'); }
  function versionNueva() {
    return fetch(RUTA + '/', { cache: 'no-store', credentials: 'same-origin' }).then(function (r) { return r.text(); }).then(function (html) {
      var nueva = (/\/app\.js\?v=([\w.-]+)/.exec(html) || [])[1], s = document.querySelector('script[src*="/app.js?v="]'), actual = s && (/v=([\w.-]+)/.exec(s.getAttribute('src')) || [])[1];
      return !!(nueva && actual && nueva !== actual);
    }).catch(function () { return false; });
  }
  function avisoBreve(txt) {
    var t = document.createElement('div'); t.className = 'sim-ptr-aviso'; t.setAttribute('role', 'status'); t.textContent = txt;
    document.body.appendChild(t); setTimeout(function () { t.remove(); }, 3200);
  }
  function ptr() {
    var p = document.getElementById('ptr'); if (p) return p;
    document.body.insertAdjacentHTML('beforeend', '<div class="sim-ptr" id="ptr" aria-hidden="true"><span><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 12a8 8 0 1 1-2.34-5.66"/><path d="M20 4v5h-5"/></svg></span></div>');
    return document.getElementById('ptr');
  }
  // Logo o «Estudiar» desde otra pantalla (perfil, lobito, logros, resultados…): regresa al inicio del simulador.
  // Si ya está en el inicio, devuelve false y el logo actualiza los datos.
  function irAlInicio() {
    if (!B || document.querySelector('.sim-hoy')) return false;
    if (location.hash) try { history.replaceState(null, '', RUTA + '/'); } catch (e) { }
    inicio(); window.scrollTo(0, 0);
    return true;
  }
  function refrescar() {
    if (actualizando || !B || enExamen()) return Promise.resolve();
    actualizando = true;
    ptr();   // el círculo también sale al tocar el logo
    document.documentElement.classList.add('actualizando');
    var fin = function () { actualizando = false; document.documentElement.classList.remove('actualizando'); };
    return versionNueva().then(function (nueva) {
      if (nueva) { recargar(); return; }   // se queda girando hasta que la página se va
      return cargarDatos().then(fin, function (e) {
        if (e && e.status === 401) { recargar(true); return; }
        fin(); avisoBreve('No pudimos actualizar. Revisa tu conexión.');
      });
    });
  }
  (function () {
    var marca = document.querySelector('.sim-barra .sim-marca');
    if (marca) marca.addEventListener('click', function (e) {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;   // abrir en otra pestaña sigue funcionando
      e.preventDefault();
      if (enExamen()) { var p = document.getElementById('b-pausa'); if (p) p.click(); return; }
      if (irAlInicio()) return;
      refrescar();
    });
    // «Estudiar» de la barra de abajo: también regresa al inicio sin recargar
    var est = document.querySelector('.sim-tabs a[aria-current="page"]');
    if (est && !/liga/.test(est.getAttribute('href') || '')) est.addEventListener('click', function (e) {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.button || enExamen()) return;
      e.preventDefault();
      if (!irAlInicio()) window.scrollTo({ top: 0, behavior: 'smooth' });
    });
    var UMBRAL = 64, MAX = 96, y0 = null, x0 = 0, tirando = false;
    function soltar() { var p = document.getElementById('ptr'); if (p) { p.style.removeProperty('--y'); p.style.removeProperty('--giro'); p.classList.remove('ver', 'listo'); } }
    // ¿El dedo empezó dentro de algo con su propio scroll que no está hasta arriba? (una tabla, un texto largo…)
    function dentroDeScroll(el) { for (; el && el !== document.body && el !== document.documentElement; el = el.parentElement) if (el.scrollTop > 0) return true; return false; }
    document.addEventListener('touchstart', function (e) {
      // Solo hasta arriba de la página, con un dedo, fuera de un examen y sin un video abierto (así no estorba al scroll normal)
      y0 = null; tirando = false;
      if (actualizando || !B || e.touches.length !== 1 || window.scrollY > 0 || enExamen()) return;
      if (e.target.closest && e.target.closest('input, select, textarea, [contenteditable]')) return;
      if (dentroDeScroll(e.target)) return;
      y0 = e.touches[0].clientY; x0 = e.touches[0].clientX;
    }, { passive: true });
    document.addEventListener('touchmove', function (e) {
      if (y0 === null) return;
      var dy = e.touches[0].clientY - y0, dx = Math.abs(e.touches[0].clientX - x0);
      if (!tirando && (dy < 8 || dx > dy || window.scrollY > 0)) { if (dy < 0 || dx > dy) y0 = null; return; }
      tirando = true;
      var d = Math.min(MAX, dy * 0.5), p = ptr();
      p.classList.add('ver'); p.classList.toggle('listo', d >= UMBRAL);
      p.style.setProperty('--y', d + 'px'); p.style.setProperty('--giro', Math.round(d / UMBRAL * 300) + 'deg');
    }, { passive: true });
    document.addEventListener('touchend', function () {
      if (y0 === null) return;
      var p = document.getElementById('ptr'), listo = p && p.classList.contains('listo');
      y0 = null; tirando = false;
      if (!listo || enExamen()) return soltar();
      p.style.setProperty('--y', UMBRAL + 'px');
      refrescar().then(soltar, soltar);
    }, { passive: true });
    document.addEventListener('touchcancel', function () { y0 = null; tirando = false; soltar(); }, { passive: true });
  })();

  // Al volver de Jugar o Comunidad se ve al instante el último inicio (sin tocar) mientras llegan los datos frescos
  if (!location.hash && !/[?&](plan|pago|compra)=/.test(location.search)) try {
    var foto = sessionStorage.getItem('vk_foto_' + APP);
    if (foto) {
      app.innerHTML = foto; app.classList.add('sim-previa');
      // La foto no es inerte: el toque se ve al instante (botón presionado) y se repite cuando el inicio está listo
      app.addEventListener('click', function (e) {
        if (!app.classList.contains('sim-previa')) return;
        var b = e.target.closest && e.target.closest('button, [role="button"], summary, input');
        if (!b || !app.contains(b)) return;
        e.preventDefault(); e.stopPropagation();
        var sel = selectorDe(b); if (!sel) return;
        TOQUE = sel; [].forEach.call(app.querySelectorAll('.sim-pulsado'), function (x) { x.classList.remove('sim-pulsado'); }); b.classList.add('sim-pulsado');
      }, true);
    }
  } catch (e) { }
  iniciar();
})();
