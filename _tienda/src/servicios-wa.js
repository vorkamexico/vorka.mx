// «Que lo hagamos por ti» (Tu página web, App a la medida): se platica primero por WhatsApp, nunca por llamada.
// Cada negocio es distinto, así que el mensaje ya pide lo que necesitamos saber. Después de platicar, Vorka manda la liga
// de pago: la misma ficha con ?pagar=1 (ver paginaweb.js y appmedida.js).
export const WA_VORKA = 'https://wa.me/528117804869';
export const waServicio = nombre => `${WA_VORKA}?text=${encodeURIComponent(`Hola Vorka, vengo de la tienda y me interesa: ${String(nombre).split(' · ')[0]}.\n\nLes cuento de mi negocio:\n• Nombre del negocio:\n• A qué se dedica:\n• Ciudad:\n• ¿Ya tiene página o redes? (pásenme la liga):\n• Lo que necesito:`)}`;
export const ICO_WA = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="currentColor"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.4.8 3.2.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.1-1.2l-.4-.3Z"/></svg>';
// El recuadro que reemplaza al formulario de pago
export const panelPlatiquemos = ({ nombre, pasos }) => `<div class="t-form sw-panel">
  <p class="sw-t">Platiquemos de tu negocio</p>
  <p class="sw-p">Cada negocio es distinto. Escríbenos por WhatsApp: el mensaje ya trae lo que necesitamos saber, solo lo llenas.</p>
  <ol class="sw-pasos">${pasos.map(x => `<li>${x}</li>`).join('')}</ol>
  <a class="btn acento sw-btn" href="${waServicio(nombre)}" target="_blank" rel="noopener">${ICO_WA}Escríbenos por WhatsApp</a>
  <p class="sw-nota">Solo mensajes, sin llamadas. Te respondemos en horario de oficina.</p>
</div>`;
export const CSS_PLATIQUEMOS = `.sw-panel{display:grid;gap:12px}.sw-t{font-size:20px;font-weight:700;letter-spacing:-.015em;margin:0}.sw-p{margin:0;color:var(--fg-2)}
.sw-pasos{margin:0;padding-left:20px;display:grid;gap:6px;color:var(--fg-2);font-size:15px}
.sw-btn{display:inline-flex;align-items:center;justify-content:center;gap:10px;width:100%}.sw-btn svg{flex:none}.sw-nota{margin:0;font-size:13px;color:var(--fg-2);text-align:center}`;
