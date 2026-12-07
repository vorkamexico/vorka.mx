// Brindi: ¿invitación o evento con registro? Mismo bloque en el catálogo, en la página de Brindi y en la ficha de Cupo, para que nadie compre el equivocado.
import { FLECHA } from './marco.generado.js';

export const ELEGIR = (resaltar = '') => `
<section class="t-sec t-elegir-s"><div class="marco">
  <div class="cab rv"><h2 class="h2">¿Qué vas a organizar?</h2>
    <p class="t-lead">Brindi hace las dos cosas. Si la invitación es parte del recuerdo y se planea con meses, haz una invitación. Si lo que importa es saber quién va (y quién pagó), arma un evento con registro.</p></div>
  <div class="t-elegir">
    <a class="t-elegir-c rv${resaltar === 'brindi' ? ' es' : ''}" href="/tienda/brindi/"><span class="t-cat">Momentos importantes</span><b>Invitación digital</b>
      <p>Bodas, XV años, bautizos y aniversarios. Invitación con diseño de autor, padres y padrinos, itinerario, mesa de regalos, confirmación por invitado y acceso con QR.</p>
      <ul><li>Se prepara con calma y se ve espectacular</li><li>Confirmación y acompañantes por invitado</li><li>Desde $239 MXN por evento</li></ul><span class="flecha">Ver invitaciones ${FLECHA}</span></a>
    <a class="t-elegir-c rv${resaltar === 'cupo' ? ' es' : ''}" href="/tienda/brindi/#eventos-abiertos"><span class="t-cat">Posadas y eventos abiertos</span><b>Evento con registro</b>
      <p>Posadas, fiestas, Halloween, networking, talleres, cumpleaños casuales y eventos de negocio. Una página con los datos, registro en segundos, cover directo a ti y check-in con QR.</p>
      <ul><li>Listo en un minuto, desde el celular</li><li>Acompañantes, entrada por WhatsApp y cover sin comisiones</li><li>Gratis hasta 30 personas · Pro desde $99 MXN según tu aforo</li></ul><span class="flecha">Ver eventos con registro ${FLECHA}</span></a>
  </div>
</div></section>`;
