-- Brillo (17 dic 2026, aprobado por Dirección): precios que crecen parejo con el salón.
--   · Profesional: hasta 8 personas POR SUCURSAL (antes 8 en toda la cuenta). Persona adicional: $49 al mes ($490 al año), solo
--     en Profesional y en el paquete; se suma a la suscripción como complemento 'profesional' (columna suscripciones.profesionales).
--     $49 ≈ lo que sale cada persona dentro de una sucursal adicional ($399 / 8), así que nadie gana abriendo sucursales falsas.
--   · Paquete "Brillo + Vuelve" (como lo usa Oleynick Center): $999 al mes POR SUCURSAL ($9,990 al año). Trae Brillo Profesional
--     con la agenda de citas de Brillo, 8 personas por sucursal y Vuelve en esa sucursal. Ya no incluye la app Agenda: la agenda va
--     dentro de Brillo (suscripciones.js › PAQUETES['brillo-paquete'] = brillo + vuelve). Antes: $899 con 1 sucursal y Agenda.
-- Nadie tenía suscripción de Brillo ni del paquete al cambiar (revisado en D1 el 17 dic 2026).

INSERT OR IGNORE INTO products (id, slug, nombre, descripcion_corta, precio_centavos, activo, categoria, orden, r2_keys, imagen, contenido) VALUES
('prod_brillo_persona_mensual', 'brillo-persona-mensual', 'Brillo · persona adicional (mensual)', 'Una persona más en tu equipo de Brillo, cuando tus sucursales ya tienen sus 8.', 4900, 1, 'Negocios', 62, '[]', '/assets/tienda/v3/brillo-portada.webp',
  json('{"oculto":true,"complemento":true,"acceso":{"app":"brillo","tipo":"profesional","ruta":"/tienda/brillo/","url":"https://brillo.vorka.mx/entrar/","boton":"Entrar a Brillo"},"suscripcion":{"intervalo":"month"}}')),
('prod_brillo_persona_anual', 'brillo-persona-anual', 'Brillo · persona adicional (anual)', 'Una persona más en tu equipo de Brillo por un año, con 2 meses gratis.', 49000, 1, 'Negocios', 63, '[]', '/assets/tienda/v3/brillo-portada.webp',
  json('{"oculto":true,"complemento":true,"acceso":{"app":"brillo","tipo":"profesional","ruta":"/tienda/brillo/","url":"https://brillo.vorka.mx/entrar/","boton":"Entrar a Brillo"},"suscripcion":{"intervalo":"year"}}')),
('prod_brillo_paquete_sucursal_mensual', 'brillo-paquete-sucursal-mensual', 'Brillo + Vuelve · sucursal adicional (mensual)', 'Una sucursal más con Brillo Profesional, su agenda, 8 personas y Vuelve.', 99900, 1, 'Negocios', 64, '[]', '/assets/tienda/v3/brillo-portada.webp',
  json('{"oculto":true,"complemento":true,"acceso":{"app":"brillo-paquete","tipo":"sucursal","ruta":"/tienda/brillo/","url":"https://brillo.vorka.mx/entrar/","boton":"Entrar a Brillo"},"suscripcion":{"intervalo":"month"}}')),
('prod_brillo_paquete_sucursal_anual', 'brillo-paquete-sucursal-anual', 'Brillo + Vuelve · sucursal adicional (anual)', 'Una sucursal más del paquete por un año, con 2 meses gratis.', 999000, 1, 'Negocios', 65, '[]', '/assets/tienda/v3/brillo-portada.webp',
  json('{"oculto":true,"complemento":true,"acceso":{"app":"brillo-paquete","tipo":"sucursal","ruta":"/tienda/brillo/","url":"https://brillo.vorka.mx/entrar/","boton":"Entrar a Brillo"},"suscripcion":{"intervalo":"year"}}'));

-- Profesional: además de sucursales, admite personas adicionales
UPDATE products SET descripcion_corta = 'Todo Brillo para salones con equipo: hasta 8 personas por sucursal, comisiones, evaluaciones, inventario, gastos y agenda de citas con Google Calendar. $649 al mes.',
  contenido = json_set(contenido, '$.suscripcion.extras', json('{"sucursal":"prod_brillo_sucursal_mensual","profesional":"prod_brillo_persona_mensual"}')),
  updated_at = strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE id = 'prod_brillo_profesional_mensual';
UPDATE products SET contenido = json_set(contenido, '$.suscripcion.extras', json('{"sucursal":"prod_brillo_sucursal_anual","profesional":"prod_brillo_persona_anual"}')),
  updated_at = strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE id = 'prod_brillo_profesional_anual';

-- Paquete Brillo + Vuelve: $999 por sucursal, sin la app Agenda (la agenda va dentro de Brillo)
UPDATE products SET nombre = 'Brillo + Vuelve · paquete mensual', precio_centavos = 99900,
  descripcion_corta = 'Control del salón con agenda de citas y tarjeta de lealtad, por sucursal: Brillo Profesional (8 personas) y Vuelve con la misma cuenta. $999 al mes por sucursal.',
  contenido = json('{"oculto":true,"acceso":{"app":"brillo-paquete","apps":["brillo","vuelve"],"plan":"profesional","tipo":"suscripcion","ruta":"/tienda/brillo/","url":"https://brillo.vorka.mx/entrar/","boton":"Entrar a Brillo","tambien":[{"app":"vuelve","url":"https://os.vorka.mx/vuelve/entrar/","boton":"Entrar a Vuelve"}],"detalle":"Suscripción mensual · Brillo y Vuelve por sucursal"},"suscripcion":{"intervalo":"month","extras":{"sucursal":"prod_brillo_paquete_sucursal_mensual","profesional":"prod_brillo_persona_mensual"}}}'),
  updated_at = strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE id = 'prod_brillo_paquete_mensual';
UPDATE products SET nombre = 'Brillo + Vuelve · paquete anual', precio_centavos = 999000,
  descripcion_corta = 'Brillo y Vuelve por sucursal durante un año, con 2 meses gratis.',
  contenido = json('{"oculto":true,"acceso":{"app":"brillo-paquete","apps":["brillo","vuelve"],"plan":"profesional","tipo":"suscripcion","ruta":"/tienda/brillo/","url":"https://brillo.vorka.mx/entrar/","boton":"Entrar a Brillo","tambien":[{"app":"vuelve","url":"https://os.vorka.mx/vuelve/entrar/","boton":"Entrar a Vuelve"}],"detalle":"Suscripción anual · Brillo y Vuelve por sucursal"},"suscripcion":{"intervalo":"year","extras":{"sucursal":"prod_brillo_paquete_sucursal_anual","profesional":"prod_brillo_persona_anual"}}}'),
  updated_at = strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE id = 'prod_brillo_paquete_anual';

-- Básico es de 1 sucursal y 3 personas: sin complementos (para crecer se pasa a Profesional)
UPDATE products SET contenido = json_remove(contenido, '$.suscripcion.extras'), updated_at = strftime('%Y-%m-%dT%H:%M:%fZ','now')
  WHERE id IN ('prod_brillo_basico_mensual', 'prod_brillo_basico_anual');
