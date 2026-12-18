// Vorka México · interacción del sitio (sin dependencias)
(function () {
  var d = document, raiz = d.documentElement;
  raiz.classList.add('js');
  var quieto = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fino = window.matchMedia('(pointer: fine)').matches;

  // Navegación
  var nav = d.querySelector('.nav');
  function alBajar() { if (nav) nav.classList.toggle('solida', window.scrollY > 30); }
  alBajar(); window.addEventListener('scroll', alBajar, { passive: true });
  var mb = d.querySelector('.menu-btn');
  function cerrarMenu() { d.body.classList.remove('menu-abierto'); mb.setAttribute('aria-expanded', 'false'); d.body.style.overflow = ''; }
  if (mb) {
    mb.addEventListener('click', function () {
      var a = d.body.classList.toggle('menu-abierto');
      mb.setAttribute('aria-expanded', a); d.body.style.overflow = a ? 'hidden' : '';
    });
    d.querySelectorAll('.menu-movil a').forEach(function (a) { a.addEventListener('click', cerrarMenu); });
    d.addEventListener('keydown', function (e) { if (e.key === 'Escape' && d.body.classList.contains('menu-abierto')) cerrarMenu(); });
  }

  // WhatsApp con origen. El botón genérico («me gustaría platicar sobre un proyecto», _sitio/partes.py › WA_MSG) llegaba sin
  // decir de qué página venía la persona ni qué buscaba. Aquí, en todo lo que carga este archivo (sitio, Sparks, Learn,
  // tienda, Impulsa de os), ese mensaje se cambia por uno que dice la página de origen y deja dos datos por llenar.
  // Los mensajes que ya son específicos (portafolio, FC, kit de Sparks…) no se tocan.
  // También el viejo «ya decidí avanzar…», que sigue en algunas páginas hechas a mano.
  var WA_NUM = '528117804869', WA_GEN = ['Hola Vorka, me gustaría platicar sobre un proyecto.', 'Hola Vorka, ya decidí avanzar. Me gustaría empezar formalmente el proceso.'];
  function waLugar() {
    var p = location.pathname, m, t;
    var serv = { estrategia: 'Estrategia y Dirección', liderazgo: 'Liderazgo y Talento', influencia: 'Comunicación e Influencia', apps: 'Apps a la medida', 'pagina-web': 'Página web' };
    var ciudad = { celaya: 'Celaya', cortazar: 'Cortázar', nacional: 'Nacional' };
    var h1 = d.querySelector('h1'), titulo = ((h1 && h1.textContent) || d.title.split(/ [·|–-] /)[0] || '').replace(/\s+/g, ' ').trim();
    if (titulo.length > 70) titulo = titulo.slice(0, 67).replace(/\s+\S*$/, '') + '…';
    if (p === '/' || p === '/index.html') return { lugar: 'la página de inicio' };
    if ((m = p.match(/^\/servicios\/([a-z-]+)/)) && serv[m[1]]) return { lugar: 'la página de ' + serv[m[1]] };
    if (/^\/servicios\/?$/.test(p)) return { lugar: 'la página de servicios' };
    if ((m = p.match(/^\/sparks\/([a-z-]+)(\/[^/]+)?/))) {
      t = ciudad[m[1]] ? 'Sparks ' + ciudad[m[1]] : 'la Revista Sparks';
      return { lugar: m[2] && !/^\/seccion$/.test(m[2]) ? 'una nota de ' + t : t, interes: 'Me interesa (anunciar mi negocio, contar una historia u otra cosa): ' };
    }
    if (/^\/sparks\/?$/.test(p)) return { lugar: 'la Revista Sparks', interes: 'Me interesa (anunciar mi negocio, contar una historia u otra cosa): ' };
    if (/^\/learn\/?$/.test(p)) return { lugar: 'Vorka Learn' };
    if (/^\/learn\//.test(p)) return { lugar: titulo ? 'la guía «' + titulo + '» de Vorka Learn' : 'Vorka Learn' };
    if (/^\/tienda\//.test(p)) return { lugar: titulo ? 'la tienda («' + titulo + '»)' : 'la tienda' };
    if (/^\/impulsa/.test(p)) return { lugar: 'Impulsa (consultorías sin costo)' };
    var otras = { nosotros: 'Quiénes somos', contacto: 'la página de contacto', portafolio: 'su portafolio', agenda: 'la agenda de diagnóstico', fc: 'Vorka FC', voluntariado: 'Tú en Vorka' };
    if ((m = p.match(/^\/([a-z-]+)/)) && otras[m[1]]) return { lugar: otras[m[1]] };
    return { lugar: 'su página' };
  }
  function waLiga() {
    var x = waLugar(), ruta = (location.host + location.pathname).replace(/^www\./, '').replace(/\/(index\.html)?$/, '');
    var txt = 'Hola Vorka, vengo de ' + x.lugar + ' (' + ruta + ').\n' + (x.interes || 'Me interesa: ') + '\nMi negocio u organización: ';
    return 'https://wa.me/' + WA_NUM + '?text=' + encodeURIComponent(txt);
  }
  d.querySelectorAll('a[href*="wa.me/' + WA_NUM + '"]').forEach(function (a) {
    try { if (WA_GEN.indexOf(new URL(a.href).searchParams.get('text')) > -1) a.href = waLiga(); } catch (er) { /* liga rara: se queda igual */ }
  });

  // Aparición al hacer scroll
  var rv = d.querySelectorAll('.rv');
  if ('IntersectionObserver' in window && !quieto) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('visto'); io.unobserve(e.target); } }); }, { rootMargin: '0px 0px -8% 0px', threshold: .06 });
    rv.forEach(function (el) { io.observe(el); });
  } else rv.forEach(function (el) { el.classList.add('visto'); });

  // Cifras que cuentan
  function contar(el) {
    var fin = Number(el.getAttribute('data-cuenta')), t0 = null, dur = 1400;
    if (quieto) return;
    function paso(t) { if (!t0) t0 = t; var p = Math.min(1, (t - t0) / dur); el.textContent = Math.round(fin * (1 - Math.pow(1 - p, 3))).toLocaleString('es-MX'); if (p < 1) requestAnimationFrame(paso); }
    requestAnimationFrame(paso);
    setTimeout(function () { el.textContent = fin.toLocaleString('es-MX'); }, dur + 300);
  }
  if ('IntersectionObserver' in window) {
    var ic = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { contar(e.target); ic.unobserve(e.target); } }); }, { threshold: .6 });
    d.querySelectorAll('[data-cuenta]').forEach(function (el) { ic.observe(el); });
  }

  // La V como ventana: ciudades que cambian
  var cuadros = d.querySelectorAll('.ventana-v .cuadro'), lugar = d.getElementById('lugar');
  if (cuadros.length > 1 && !quieto) {
    var k = 0;
    setInterval(function () {
      if (d.hidden) return;
      cuadros[k].classList.remove('activa');
      k = (k + 1) % cuadros.length;
      cuadros[k].classList.add('activa');
      if (lugar) lugar.textContent = cuadros[k].getAttribute('data-lugar');
    }, 5200);
  }

  // Profundidad: las tarjetas siguen al mouse
  var escena = d.querySelector('.escena');
  if (escena && fino && !quieto) {
    var hijos = escena.querySelectorAll('.flota > *'), raf = null, mx = 0, my = 0;
    escena.addEventListener('mousemove', function (e) {
      var r = escena.getBoundingClientRect(); mx = (e.clientX - r.left) / r.width - .5; my = (e.clientY - r.top) / r.height - .5;
      if (!raf) raf = requestAnimationFrame(function () { raf = null; hijos.forEach(function (h) { var z = Number(h.parentNode.getAttribute('data-z') || 1); h.style.transform = 'translate(' + (mx * 18 * z) + 'px,' + (my * 14 * z) + 'px)'; }); });
    });
    escena.addEventListener('mouseleave', function () { hijos.forEach(function (h) { h.style.transform = ''; }); });
  }

  // Proceso: pasos que avanzan solos (y se pueden elegir)
  var pasos = d.querySelectorAll('.paso-b'), pants = d.querySelectorAll('.pantalla'), ruta = d.getElementById('ruta-app');
  if (pasos.length) {
    var actual = 0, reloj = null, visible = false;
    function ir(n, auto) {
      actual = (n + pasos.length) % pasos.length;
      pasos.forEach(function (p, i) { p.classList.toggle('activo', i === actual); p.classList.remove('corre'); p.setAttribute('aria-selected', i === actual); });
      pants.forEach(function (p, i) { p.classList.toggle('activa', i === actual); });
      if (ruta) ruta.textContent = pasos[actual].getAttribute('data-ruta');
      if (auto && !quieto) { void pasos[actual].offsetWidth; pasos[actual].classList.add('corre'); }
    }
    function correr() { clearInterval(reloj); if (quieto || !visible) return; ir(actual, true); reloj = setInterval(function () { ir(actual + 1, true); }, 6000); }
    pasos.forEach(function (p, i) { p.addEventListener('click', function () { clearInterval(reloj); ir(i, false); }); });
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { visible = es[0].isIntersecting; if (visible) correr(); else clearInterval(reloj); }, { threshold: .4 }).observe(d.querySelector('.proceso'));
    ir(0, false);
  }

  // Últimas noticias de Sparks (si cargan; si no, se queda la tarjeta fija)
  // Cifras de IMPACTO en vivo (casos propios): las mismas que muestra soyimpacto.org
  if (d.querySelector('[data-vivo]')) {
    fetch('https://voluntarios.soyimpacto.org/api/publico/presencia').then(function (r) { return r.json(); }).then(function (x) {
      if (!x || !x.total_municipios) return;
      var est = typeof x.estados === 'number' ? x.estados : (x.estados || []).length;
      d.querySelectorAll('[data-vivo="municipios"]').forEach(function (el) { el.textContent = x.total_municipios.toLocaleString('es-MX'); });
      d.querySelectorAll('[data-vivo="estados"]').forEach(function (el) { el.textContent = est; });
    }).catch(function () {});
  }
  var notas = d.getElementById('notas-sparks');
  if (notas) {
    fetch('/sparks/celaya/noticias.json', { cache: 'no-cache' }).then(function (r) { return r.ok ? r.json() : null; }).then(function (j) {
      if (!j || !j.n || !j.n.length) return;
      var esc = function (s) { return String(s || '').replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
      var fijas = notas.innerHTML;
      notas.innerHTML = j.n.slice(0, 2).map(function (n) {
        var im = n.i ? '<img src="' + esc(j.img + '/' + n.i + '-800.webp') + '" alt="" loading="lazy">' : '';
        return '<a class="nota-h" href="/sparks/celaya/' + esc(n.s) + '/"><span class="im">' + im + '</span><span class="tx"><small>' + esc(n.c) + '</small><b>' + esc(n.t) + '</b></span></a>';
      }).join('');
      if (j.n.length < 2) { var t = d.createElement('div'); t.innerHTML = fijas; notas.appendChild(t.lastElementChild); }
    }).catch(function () {});
  }

  // Boletín Sparks
  var bol = d.getElementById('boletin');
  if (bol) bol.addEventListener('submit', function (e) {
    e.preventDefault();
    var f = new FormData(bol), nombre = String(f.get('nombre') || '').trim(), correo = String(f.get('correo') || '').trim();
    var msg = bol.querySelector('.msg'), btn = bol.querySelector('button');
    if (nombre.length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(correo)) { msg.textContent = 'Escribe tu nombre y un correo válido.'; return; }
    if (!f.get('acepto')) { msg.textContent = 'Acepta recibir comunicaciones para suscribirte.'; return; }
    btn.disabled = true; btn.textContent = 'Enviando…';
    // La suscripción queda en Vorka México (os.vorka.mx → Boletín semanal), desde donde sale el boletín cada semana
    fetch('https://os.vorka.mx/api/publico/boletin', { method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ nombre: nombre, correo: correo, acepto: true, origen: 'vorka.mx', sitio: String(f.get('sitio') || '') }) })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { if (!r.ok) throw new Error(j.error || ''); return j; }); })
      .then(function () { bol.innerHTML = '<p style="font-size:20px;font-weight:700;color:#fff;margin:0">Listo, te sumamos.</p><p style="margin:8px 0 0">Recibirás la próxima edición de Sparks en tu correo.</p>'; })
      .catch(function (er) { msg.textContent = (er && er.message) || 'No se pudo enviar. Intenta de nuevo en un momento.'; btn.disabled = false; btn.textContent = 'Suscribirme'; });
  });

  // Boletín (versión clara del inicio): mismo destino que el de arriba
  d.querySelectorAll('form.v4-boletin').forEach(function (bf) {
    bf.addEventListener('submit', function (e) {
      e.preventDefault();
      var f = new FormData(bf), nombre = String(f.get('nombre') || '').trim(), correo = String(f.get('correo') || '').trim(), msg = bf.querySelector('.msg'), btn = bf.querySelector('button');
      if (nombre.length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(correo)) { msg.textContent = 'Escribe tu nombre y un correo válido.'; return; }
      if (!f.get('acepto')) { msg.textContent = 'Acepta recibir comunicaciones para suscribirte.'; return; }
      btn.disabled = true; btn.textContent = 'Enviando…';
      fetch('https://os.vorka.mx/api/publico/boletin', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ nombre: nombre, correo: correo, acepto: true, origen: 'vorka.mx' }) })
        .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { if (!r.ok) throw new Error(j.error || ''); return j; }); })
        .then(function () { bf.innerHTML = '<p style="font-weight:700;color:var(--fg);margin:0">Listo, te sumamos.</p><p style="margin:6px 0 0">Recibirás la próxima edición de Sparks en tu correo.</p>'; })
        .catch(function (er) { msg.textContent = (er && er.message) || 'No se pudo enviar. Intenta de nuevo en un momento.'; btn.disabled = false; btn.textContent = 'Suscribirme'; });
    });
  });

  // Formulario corto «Platiquemos» → os.vorka.mx › Prospectos (POST /api/publico/vorka/interes, mismas reglas que el servidor).
  // origen: 'sitio' (vorka.mx) o el data-origen del formulario ('learn' en las guías). Se lee la respuesta (errores y folio).
  // Solo si falla la red (sin respuesta), se reintenta como envío simple text/plain sin leer respuesta: os lee el JSON igual.
  var API_INTERES = /^(localhost|127\.0\.0\.1)$/.test(location.hostname) ? 'http://localhost:8787/api/publico/vorka/interes' : 'https://os.vorka.mx/api/publico/vorka/interes';
  d.querySelectorAll('form.platiquemos').forEach(function (pf) {
    var msg = pf.querySelector('.v4-msg'), btn = pf.querySelector('button[type=submit]'), caja = pf.parentNode, ok = caja.querySelector('.v4-exito');
    var WA = waLiga();
    function falla(t, campo) {
      msg.textContent = t;
      pf.querySelectorAll('.v4-campo.error').forEach(function (c) { c.classList.remove('error'); });
      if (campo) { var el = pf.querySelector('[name="' + campo + '"]'); if (el) { var c = el.closest('.v4-campo'); if (c) c.classList.add('error'); el.focus(); } }
      return false;
    }
    pf.addEventListener('submit', function (e) {
      e.preventDefault();
      var f = new FormData(pf);
      var x = { nombre: String(f.get('nombre') || '').trim().replace(/\s+/g, ' '), correo: String(f.get('correo') || '').trim().toLowerCase(),
        whatsapp: String(f.get('whatsapp') || '').trim(), organizacion: String(f.get('organizacion') || '').trim(), intereses: f.getAll('intereses'), acepta: !!f.get('acepta'), empresa_web: String(f.get('empresa_web') || '') };
      if (x.nombre.length < 3) return falla('Escribe tu nombre.', 'nombre');
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(x.correo)) return falla('Revisa tu correo: ahí te escribimos.', 'correo');
      // WhatsApp obligatorio (desde 2026-12-05): solo si la página ya trae el campo, para no trabar páginas viejas en caché
      if (pf.querySelector('[name="whatsapp"]') && x.whatsapp.replace(/\D/g, '').length < 10) return falla('Escribe tu WhatsApp a 10 dígitos: por ahí te contactamos.', 'whatsapp');
      if (!x.intereses.length) return falla('Elige al menos una opción de lo que te interesa.');
      if (!x.acepta) return falla('Necesitamos que aceptes el aviso de privacidad.');
      falla('');
      // ?desde=tienda-<producto>: llegó del puente «¿Lo hacemos por ti?» de una página de la tienda
      var desde = (new URLSearchParams(location.search).get('desde') || '').replace(/[^a-z0-9-]/g, '').slice(0, 40);
      x.origen = pf.getAttribute('data-origen') || (desde.indexOf('tienda') === 0 ? 'tienda' : 'sitio');
      x.mensaje = 'Enviado desde vorka.mx' + (pf.getAttribute('data-pagina') || location.pathname) + (desde ? ' · llegó desde ' + desde : '');   // en la bandeja: desde qué página
      var cuerpo = JSON.stringify(x);
      btn.disabled = true; btn.firstChild.textContent = 'Enviando… ';
      fetch(API_INTERES, { method: 'POST', headers: { 'content-type': 'application/json' }, body: cuerpo })
        .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { if (!r.ok) { var er = new Error(j.error || 'No se pudo enviar.'); er.servidor = true; throw er; } return j; }); },
          function () { return fetch(API_INTERES, { method: 'POST', mode: 'no-cors', headers: { 'content-type': 'text/plain;charset=UTF-8' }, body: cuerpo }).then(function () { return { ok: true }; }); })
        .then(function (j) {
          var fol = ok.querySelector('[data-folio]');
          if (fol && j && j.folio) { fol.textContent = j.folio; fol.parentNode.hidden = false; }
          ok.querySelector('[data-nombre]').textContent = x.nombre.split(' ')[0];
          ok.querySelector('[data-correo]').textContent = x.correo;
          pf.hidden = true; ok.hidden = false; ok.focus();
          if (window.vorkaEvento) window.vorkaEvento('Lead', { content_name: 'Diagnóstico' });
        })
        .catch(function (er) {
          btn.disabled = false; btn.firstChild.textContent = 'Enviar ';
          msg.innerHTML = '';
          msg.appendChild(d.createTextNode((er && er.servidor ? er.message : 'No pudimos enviar. Revisa tu conexión e intenta de nuevo') + ' o '));
          var a = d.createElement('a'); a.href = WA; a.target = '_blank'; a.rel = 'noopener'; a.textContent = 'escríbenos por WhatsApp'; msg.appendChild(a); msg.appendChild(d.createTextNode('.'));
        });
    });
  });


  // Píxel de Meta + API de conversiones. Apagado mientras /api/meta/config no dé un píxel (src/meta.js de la tienda).
  // Cada evento sale dos veces con el mismo id: por el píxel y por /api/meta/evento (servidor → Meta); Meta deja uno.
  (function () {
    var cola = window.vorkaMeta = window.vorkaMeta || [], listo = false, pendientes = [];
    function nuevoId(ev) { return ev.toLowerCase() + '_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 10); }
    function mandar(ev, datos, id) {
      id = id || nuevoId(ev); datos = datos || {};
      window.fbq('track', ev, datos, { eventID: id });
      // Purchase solo lo manda el servidor (webhook del pago); aquí va únicamente por el píxel
      if (ev === 'Purchase') return;
      var cuerpo = JSON.stringify({ evento: ev, id: id, url: location.href, datos: datos });
      try { if (!(navigator.sendBeacon && navigator.sendBeacon('/api/meta/evento', new Blob([cuerpo], { type: 'text/plain' }))))
        fetch('/api/meta/evento', { method: 'POST', body: cuerpo, keepalive: true, credentials: 'same-origin' }); } catch (e) {}
    }
    window.vorkaEvento = function (ev, datos, id) { if (listo) mandar(ev, datos, id); else pendientes.push([ev, datos, id]); };
    cola.push = function (a) { window.vorkaEvento(a[0], a[1], a[2]); return 0; };
    function encender(pixel) {
      /* Código base del píxel de Meta */
      !function (f, b, e, v, n, t, s) { if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); };
        if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = '2.0'; n.queue = []; t = b.createElement(e); t.async = !0;
        t.src = v; s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s); }(window, d, 'script', 'https://connect.facebook.net/en_US/fbevents.js');
      window.fbq('init', pixel);
      listo = true;
      mandar('PageView');
      cola.splice(0).concat(pendientes.splice(0)).forEach(function (a) { mandar(a[0], a[1], a[2]); });
    }
    if (!/(^|\.)vorka\.mx$/.test(location.hostname) || !window.fetch) return;
    // Clic a WhatsApp = Contact (las ligas wa.me del sitio y de la tienda)
    d.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('a[href*="wa.me/"], a[href*="api.whatsapp.com"]');
      if (a) window.vorkaEvento('Contact', { content_name: 'WhatsApp' });
    }, true);
    var guardado = null;
    try { guardado = sessionStorage.getItem('vorka_pixel'); } catch (e) {}
    if (guardado !== null) { if (guardado) encender(guardado); return; }
    fetch('/api/meta/config').then(function (r) { return r.ok ? r.json() : {}; }).then(function (c) {
      try { sessionStorage.setItem('vorka_pixel', c.pixel || ''); } catch (e) {}
      if (c.pixel) encender(c.pixel);
    }).catch(function () {});
  })();

  // Club Negocio Lleno: la comunidad de Vorka para negocios, al inicio del pie de todas las páginas (menos la del club)
  (function () {
    var pie = d.querySelector('footer.pie .marco');
    if (!pie || /^\/learn\/club(\/|$)/.test(location.pathname) || d.querySelector('.pie-club')) return;
    var c = d.createElement('a');
    c.className = 'pie-club'; c.href = '/learn/club/';
    c.innerHTML = '<span class="pie-club-ico"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5 5.5 4h13L20 9.5"/><path d="M4 9.5a2.7 2.7 0 0 0 5.3 0 2.7 2.7 0 0 0 5.4 0 2.7 2.7 0 0 0 5.3 0"/><path d="M5.5 12.5V20h13v-7.5"/><path d="M10 20v-4.5h4V20"/></svg></span>'
      + '<span class="pie-club-tx"><small>La comunidad de Vorka para negocios</small><b>Club Negocio Lleno</b>'
      + '<span>Una misión cada semana para tener más clientes, el grupo de dueños que se ayudan a crecer, tu app del club y beneficios solo para miembros. $99 al mes.</span></span>'
      + '<span class="pie-club-btn">Conocer el club <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></span>';
    pie.insertBefore(c, pie.firstChild);
    // Cuántos somos: el número va subiendo cuando la tarjeta se ve
    if (!window.fetch) return;
    fetch('/api/club/miembros').then(function (r) { return r.ok ? r.json() : null; }).then(function (j) {
      var n = j && +j.miembros; if (!n) return;
      var p = d.createElement('em'); p.className = 'pie-club-n';
      p.innerHTML = '<i aria-hidden="true"></i><b>' + n + '</b> ' + (n === 1 ? 'persona ya está en la comunidad' : 'personas ya están en la comunidad');
      c.querySelector('.pie-club-tx').appendChild(p);
      var b = p.querySelector('b');
      if (quieto || n < 5 || !('IntersectionObserver' in window)) return;
      var io = new IntersectionObserver(function (es) {
        if (!es[0].isIntersecting) return; io.disconnect(); var t0 = null, dur = Math.min(1600, 500 + n * 40);
        (function paso(t) { if (!t0) t0 = t; var q = Math.min(1, (t - t0) / dur); b.textContent = Math.round(n * (1 - Math.pow(1 - q, 3))); if (q < 1) requestAnimationFrame(paso); })(performance.now());
      }, { threshold: .6 });
      b.textContent = '0'; io.observe(p);
    }).catch(function () {});
  })();

  var anio = d.getElementById('anio'); if (anio) anio.textContent = new Date().getFullYear();
})();
