/* Tu ruta a la beca: avance, puntos, niveles, logros, reto y compartir.
   El avance vive solo en este navegador (localStorage); sin cuenta ni servidor. La página funciona igual sin este archivo. */
(function () {
  var raiz = document.querySelector('[data-ruta]');
  if (!raiz) return;
  var CLAVE = 'vk-ruta-' + raiz.getAttribute('data-ruta');
  var URL_GUIA = raiz.getAttribute('data-url') || location.href.split('#')[0];
  var BECA = raiz.getAttribute('data-beca') || 'la beca';
  var PTS = { etapa: 10, req: 3, bien: 4, grupo: 10, comparte: 10 };
  var NIVELES = [[0, 'Curioso', 'Palomea tu primera etapa para arrancar.'], [15, 'Aspirante', 'Ya empezaste. Sigue con la etapa que te toca.'], [40, 'En carrera', 'Vas a buen ritmo: no sueltes las fechas.'], [70, 'Casi listo', 'Te falta poco. Revisa cada detalle antes de enviar.'], [95, 'Listo para enviar', '¡Lo tienes! Envía con calma antes del cierre.']];
  var ICONOS = {
    primer: '<path d="M4 21V4m0 0h11l-2 4 2 4H4"/>',
    perfil: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M16 11l2 2 4-4"/>',
    mitad: '<path d="M3 17l6-6 4 4 8-8"/><path d="M14 7h7v7"/>',
    sabe: '<path d="M12 2l3 7h7l-5.5 4.5 2 7.5L12 16.5 5.5 21l2-7.5L2 9h7z"/>',
    grupo: '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
    compa: '<path d="M22 2L11 13"/><path d="M22 2l-7 20-4-9-9-4z"/>'
  };
  var svg = function (d) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>'; };

  var est = { e: [], r: [], q: 0, g: 0, s: 0, l: [] };
  try { var g = JSON.parse(localStorage.getItem(CLAVE) || 'null'); if (g && typeof g === 'object') for (var k in est) if (g[k] !== undefined) est[k] = g[k]; } catch (e) {}
  function guardar() { try { localStorage.setItem(CLAVE, JSON.stringify(est)); } catch (e) {} }
  var listo = false;   // hasta terminar de restaurar no hay avisos

  var etapas = [].slice.call(raiz.querySelectorAll('.ruta-etapa[data-id]'));
  var cajas = [].slice.call(document.querySelectorAll('.ldm-check input'));
  var preguntas = [].slice.call(document.querySelectorAll('.reto-preg'));
  var LOGROS = [
    ['primer', function () { return est.e.length >= 1; }],
    ['perfil', function () { return cajas.length && est.r.length >= cajas.length; }],
    ['mitad', function () { return etapas.length && est.e.length >= Math.ceil(etapas.length / 2); }],
    ['sabe', function () { return preguntas.length && est.q >= preguntas.length; }],
    ['grupo', function () { return !!est.g; }],
    ['compa', function () { return !!est.s; }]
  ];
  var maximo = etapas.length * PTS.etapa + cajas.length * PTS.req + preguntas.length * PTS.bien + PTS.grupo + PTS.comparte;
  function puntos() { return est.e.length * PTS.etapa + est.r.length * PTS.req + est.q * PTS.bien + (est.g ? PTS.grupo : 0) + (est.s ? PTS.comparte : 0); }

  // ---------- Avisos ----------
  var aviso = document.createElement('div'); aviso.className = 'ruta-aviso'; aviso.setAttribute('role', 'status'); aviso.setAttribute('aria-live', 'polite'); document.body.appendChild(aviso);
  var tAviso;
  function avisar(icono, titulo, texto) {
    if (!listo) return;
    aviso.innerHTML = svg(ICONOS[icono] || ICONOS.sabe) + '<div><b>' + titulo + '</b><span>' + texto + '</span></div>';
    aviso.classList.add('ver'); clearTimeout(tAviso); tAviso = setTimeout(function () { aviso.classList.remove('ver'); }, 3200);
  }
  function chispas() {
    if (!listo || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var c = document.createElement('div'); c.className = 'ruta-chispas';
    var col = ['#F7B33E', '#6FAE3B', '#2E88C8', '#D63F4E', '#8446A8', '#FFC966'];
    for (var i = 0; i < 46; i++) { var p = document.createElement('i'); p.style.left = (Math.random() * 100) + 'vw'; p.style.background = col[i % col.length]; p.style.animationDelay = (Math.random() * .35) + 's'; p.style.setProperty('--x', (Math.random() * 160 - 80) + 'px'); p.style.setProperty('--r', (Math.random() * 900 - 450) + 'deg'); c.appendChild(p); }
    document.body.appendChild(c); setTimeout(function () { c.remove(); }, 2200);
  }

  // ---------- Panel ----------
  var anillo = raiz.querySelector('.ruta-anillo .lleno'), pctTxt = raiz.querySelector('.ruta-anillo b');
  var nivelTxt = raiz.querySelector('.ruta-nivel strong'), consejo = raiz.querySelector('.ruta-nivel p'), ptsTxt = raiz.querySelector('.ruta-pts b');
  var R = 2 * Math.PI * 52;
  if (anillo) { anillo.style.strokeDasharray = R; anillo.style.strokeDashoffset = R; }
  var pill = document.createElement('a'); pill.className = 'ruta-pill'; pill.href = '#' + raiz.id;
  pill.innerHTML = '<svg viewBox="0 0 36 36" aria-hidden="true"><circle class="fondo" cx="18" cy="18" r="14"/><circle class="lleno" cx="18" cy="18" r="14"/></svg><span><span class="t">Tu avance 0 %</span><small>Curioso</small></span>';
  document.body.appendChild(pill);
  var pillAnillo = pill.querySelector('.lleno'), R2 = 2 * Math.PI * 14; pillAnillo.style.strokeDasharray = R2;

  function pintar() {
    var p = puntos(), pct = Math.min(100, Math.round(p / maximo * 100)), n = NIVELES[0];
    NIVELES.forEach(function (x) { if (pct >= x[0]) n = x; });
    var sig = NIVELES[NIVELES.indexOf(n) + 1];
    if (anillo) anillo.style.strokeDashoffset = R * (1 - pct / 100);
    if (pctTxt) pctTxt.textContent = pct + ' %';
    if (nivelTxt) nivelTxt.textContent = n[1];
    if (consejo) consejo.innerHTML = n[2] + (sig ? ' Te faltan <b>' + Math.max(1, Math.ceil(sig[0] / 100 * maximo) - p) + ' puntos</b> para ' + sig[1] + '.' : '');
    if (ptsTxt) ptsTxt.textContent = p;
    pill.querySelector('.t').textContent = 'Tu avance ' + pct + ' %'; pill.querySelector('small').textContent = n[1];
    pillAnillo.style.strokeDashoffset = R2 * (1 - pct / 100);
    // Etapa que toca: la primera sin palomear
    var toca = false;
    etapas.forEach(function (li) {
      var hecha = est.e.indexOf(li.getAttribute('data-id')) > -1;
      li.classList.toggle('hecha', hecha);
      li.querySelector('.ruta-ok').setAttribute('aria-pressed', hecha ? 'true' : 'false');
      li.classList.toggle('toca', !hecha && !toca);
      if (!hecha) toca = true;
    });
    // Logros
    LOGROS.forEach(function (l) {
      var li = raiz.querySelector('[data-logro="' + l[0] + '"]'), ya = est.l.indexOf(l[0]) > -1;
      if (l[1]() && !ya) {
        est.l.push(l[0]); guardar(); ya = true;
        if (li && listo) { li.classList.add('nuevo'); setTimeout(function () { li.classList.remove('nuevo'); }, 800); avisar(l[0], 'Logro: ' + li.querySelector('b').textContent, li.querySelector('span').textContent); chispas(); }
      }
      if (li) li.classList.toggle('si', ya);
    });
  }

  // ---------- Etapas ----------
  etapas.forEach(function (li) {
    var id = li.getAttribute('data-id'), b = li.querySelector('.ruta-ok');
    b.addEventListener('click', function () {
      var i = est.e.indexOf(id);
      if (i > -1) est.e.splice(i, 1);
      else { est.e.push(id); li.classList.add('salta'); setTimeout(function () { li.classList.remove('salta'); }, 600); avisar('mitad', '+' + PTS.etapa + ' puntos', li.querySelector('h3').textContent); }
      guardar(); pintar();
      if (est.e.length === etapas.length) { chispas(); avisar('sabe', '¡Completaste tu ruta!', 'Ahora envía con calma antes del cierre.'); }
    });
  });

  // ---------- Requisitos (la lista que ya existe en la página) ----------
  cajas.forEach(function (c) {
    if (est.r.indexOf(c.id) > -1 && !c.checked) { c.checked = true; c.dispatchEvent(new Event('change')); }
    c.addEventListener('change', function () {
      var i = est.r.indexOf(c.id);
      if (c.checked && i < 0) est.r.push(c.id); else if (!c.checked && i > -1) est.r.splice(i, 1);
      guardar(); pintar();
    });
  });

  // ---------- Grupo de WhatsApp ----------
  [].forEach.call(document.querySelectorAll('.vk-wa, .ldm-rec.canal'), function (a) {
    a.addEventListener('click', function () { if (!est.g) { est.g = 1; guardar(); pintar(); } });
  });

  // ---------- Compartir ----------
  function textoCompartir() {
    var base = 'Voy por ' + BECA + '. Esta guía trae requisitos, fechas, tu ruta paso a paso y un reto de 5 preguntas: si las contestas todas bien, te ganas 10 % en el simulador PAA.';
    if (est.q) base += ' Yo saqué ' + est.q + ' de ' + preguntas.length + ', ¿tú cuánto sacas?';
    return base + ' ' + URL_GUIA;
  }
  function compartido() { if (!est.s) { est.s = 1; guardar(); pintar(); } }
  [].forEach.call(document.querySelectorAll('[data-comparte]'), function (b) {
    var modo = b.getAttribute('data-comparte');
    if (modo === 'nativo' && !navigator.share) { b.hidden = true; return; }
    b.addEventListener('click', function (ev) {
      if (modo === 'wa') { b.href = 'https://wa.me/?text=' + encodeURIComponent(textoCompartir()); compartido(); return; }
      ev.preventDefault();
      if (modo === 'nativo') { navigator.share({ title: document.title, text: textoCompartir().replace(' ' + URL_GUIA, ''), url: URL_GUIA }).then(compartido).catch(function () {}); }
      if (modo === 'copiar') {
        var hecho = function () { var t = b.textContent; b.textContent = '¡Liga copiada!'; setTimeout(function () { b.textContent = t; }, 1800); compartido(); };
        if (navigator.clipboard) navigator.clipboard.writeText(URL_GUIA).then(hecho, hecho); else hecho();
      }
    });
  });

  // ---------- Reto ----------
  var reto = document.querySelector('.reto');
  if (reto && preguntas.length) {
    reto.classList.add('vivo');
    var barra = reto.querySelector('.reto-barra'), nav = reto.querySelector('.reto-nav'), sig = reto.querySelector('.reto-sig');
    var res = [], actual = 0;
    barra.innerHTML = preguntas.map(function () { return '<i></i>'; }).join('');
    var marcas = [].slice.call(barra.children);
    function ir(i) {
      actual = i;
      preguntas.forEach(function (p, j) { p.classList.toggle('actual', j === i); });
      marcas.forEach(function (m, j) { m.classList.toggle('aqui', j === i && res[j] === undefined); });
      nav.classList.remove('ver');
    }
    preguntas.forEach(function (p, i) {
      var ok = p.getAttribute('data-ok');
      [].forEach.call(p.querySelectorAll('.reto-ops button'), function (b) {
        b.addEventListener('click', function () {
          if (res[i] !== undefined) return;
          var bien = b.getAttribute('data-op') === ok; res[i] = bien;
          [].forEach.call(p.querySelectorAll('.reto-ops button'), function (x) { x.disabled = true; if (x.getAttribute('data-op') === ok) x.classList.add('bien'); });
          if (!bien) b.classList.add('mal');
          p.classList.add('contestada');
          marcas[i].className = bien ? 'bien' : 'mal';
          sig.textContent = i === preguntas.length - 1 ? 'Ver mi resultado' : 'Siguiente pregunta';
          nav.classList.add('ver'); sig.focus({ preventScroll: true });
        });
      });
    });
    sig.addEventListener('click', function () {
      if (actual < preguntas.length - 1) return ir(actual + 1);
      var n = res.filter(Boolean).length, tot = preguntas.length;
      reto.querySelector('.reto-score').innerHTML = n + '<span> de ' + tot + '</span>';
      var msj = n === tot ? ['¡Te la sabes!', 'Conoces la beca mejor que la mayoría. Reta a quien va contigo a ver si te gana.'] :
        n >= tot - 2 ? ['¡Muy bien!', 'Vas bien. Repasa las respuestas que fallaste y vuelve a intentarlo para sacar el logro.'] :
        ['Buen comienzo', 'Ahora ya sabes lo que más se confunde. Repasa la guía y vuelve a intentarlo.'];
      reto.querySelector('.reto-fin h3').textContent = msj[0];
      reto.querySelector('.reto-msj').textContent = msj[1];
      var premio = reto.querySelector('.reto-premio');
      if (premio) {
        premio.hidden = n !== tot;
        if (n === tot) premio.querySelector('code').textContent = reto.getAttribute('data-premio');
      }
      reto.classList.add('fin');
      if (n > est.q) { est.q = n; guardar(); pintar(); }
      if (n === tot) chispas();
    });
    var otra = reto.querySelector('.reto-otra');
    if (otra) otra.addEventListener('click', function () {
      res = []; reto.classList.remove('fin');
      preguntas.forEach(function (p) { p.classList.remove('contestada'); [].forEach.call(p.querySelectorAll('.reto-ops button'), function (x) { x.disabled = false; x.className = ''; }); });
      marcas.forEach(function (m) { m.className = ''; });
      ir(0);
    });
    ir(0);
  }

  // ---------- Cuenta regresiva en vivo ----------
  var reloj = document.querySelector('[data-cierre]');
  if (reloj) {
    var viejo = document.getElementById('ldmCuenta'); if (viejo) viejo.hidden = true;
    var fin = new Date(reloj.getAttribute('data-cierre')).getTime();
    var cel = { d: reloj.querySelector('[data-u="d"]'), h: reloj.querySelector('[data-u="h"]'), m: reloj.querySelector('[data-u="m"]'), s: reloj.querySelector('[data-u="s"]') };
    var dos = function (n) { return (n < 10 ? '0' : '') + n; };
    var tic = function () {
      var r = Math.max(0, fin - Date.now()), s = Math.floor(r / 1000);
      if (!r) { reloj.classList.add('cerro'); return; }
      cel.d.textContent = Math.floor(s / 86400); cel.h.textContent = dos(Math.floor(s % 86400 / 3600)); cel.m.textContent = dos(Math.floor(s % 3600 / 60)); cel.s.textContent = dos(s % 60);
    };
    tic(); setInterval(tic, 1000);
  }

  // ---------- Píldora flotante ----------
  var heroe = document.querySelector('.pr-hero'), pie = document.querySelector('footer');
  function verPill() {
    var y = scrollY + innerHeight, alto = heroe ? heroe.offsetTop + heroe.offsetHeight : 500;
    var enPanel = raiz.getBoundingClientRect(), dentro = enPanel.top < innerHeight * .6 && enPanel.bottom > innerHeight * .3;
    pill.classList.toggle('ver', scrollY > alto - 80 && !dentro && !(pie && y > pie.offsetTop + 40));
  }
  addEventListener('scroll', verPill, { passive: true }); verPill();

  pintar(); listo = true;
})();
