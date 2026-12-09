-- Simulador de Inglés (vorka.mx/simulador-ingles): puro inglés con tutor, de nivel A2 a B2, sin preparar un examen oficial.
-- 5 secciones (Gramática, Vocabulario, Conversación, Lectura y Redacción); examen completo de 100 ejercicios en 1 h 45 min.
-- Mismos precios que el PIENSE II (por confirmar con Brandon antes de activar):
--   Práctica ($149): Calentamientos, simulacros Medios y práctica por sección y tema sin límite.
--   Examen ($199): 2 exámenes completos: el 1.º con tutor, el 2.º sin pistas.
--   Completo ($299): los dos.
-- Adicionales (solo para quien ya tiene el simulador): 1 simulacro Medio ($49), 1 examen completo más ($79) y la Liga 6 meses más ($99).
-- Entran INACTIVOS, como todo producto nuevo: se activan en producción tras revisar la página en vivo.
INSERT OR IGNORE INTO products (id, slug, nombre, descripcion_corta, precio_centavos, activo, imagen, categoria, orden, r2_keys, contenido) VALUES
('prod_ingles_practica', 'simulador-ingles-practica', 'Simulador de Inglés · Práctica',
  'Calentamientos, simulacros Medios y práctica por sección y por tema sin límite, con tutor y reporte.',
  14900, 0, '/assets/tienda/v3/simulador-ingles-portada.webp', 'Exámenes', 21, '[]',
  '{"acceso":{"app":"simulador-ingles","ruta":"/simulador-ingles/","boton":"Entrar al simulador","tipo":"practica","ilimitado":true,"intentos":0,"examenes":0,"calentamientos":0},"plan":"practica","regalable":true,"titular":"Practica inglés con tutor","subtitulo":"Gramática, vocabulario, conversación, lectura y redacción sin límite, con un tutor que te explica en español cuando fallas.","portada":"Simulador de Inglés"}'),
('prod_ingles_completo', 'simulador-ingles-completo', 'Simulador de Inglés · Examen',
  '2 exámenes completos de 100 ejercicios en 1 hora y 45 minutos, con aciertos por sección.',
  19900, 0, '/assets/tienda/v3/simulador-ingles-portada.webp', 'Exámenes', 22, '[]',
  '{"acceso":{"app":"simulador-ingles","ruta":"/simulador-ingles/","boton":"Entrar al simulador","tipo":"completo","intentos":0,"examenes":2,"calentamientos":0},"plan":"completo","regalable":true,"titular":"Mide tu inglés","subtitulo":"2 exámenes de 100 ejercicios en 1 hora y 45 minutos con las 5 secciones y un reporte de aciertos.","portada":"Simulador de Inglés"}'),
('prod_ingles_paquete', 'simulador-ingles-paquete', 'Simulador de Inglés · Completo (práctica + examen)',
  'Práctica y Examen juntos: practica sin límite y presenta 2 exámenes completos.',
  29900, 0, '/assets/tienda/v3/simulador-ingles-portada.webp', 'Exámenes', 23, '[]',
  '{"acceso":{"app":"simulador-ingles","ruta":"/simulador-ingles/","boton":"Entrar al simulador","tipo":"paquete","ilimitado":true,"intentos":0,"examenes":2,"calentamientos":0},"plan":"paquete","regalable":true,"titular":"Mejora tu inglés con tutor","subtitulo":"Práctica sin límite con tutor y 2 exámenes completos de 100 ejercicios en 1 hora y 45 minutos.","portada":"Simulador de Inglés"}'),
('prod_ingles_intento', 'simulador-ingles-intento', 'Simulacro adicional · Simulador de Inglés',
  'Un simulacro Medio adicional del Simulador de Inglés: 50 ejercicios con tutor y reporte.',
  4900, 0, NULL, 'Exámenes', 99, '[]',
  '{"oculto":true,"acceso":{"app":"simulador-ingles","ruta":"/simulador-ingles/","boton":"Volver al simulador","tipo":"intento","intentos":1}}'),
('prod_ingles_examen', 'simulador-ingles-examen', 'Examen completo adicional · Simulador de Inglés',
  'Un examen completo más del Simulador de Inglés: 100 ejercicios en 1 hora y 45 minutos, sin pistas.',
  7900, 0, NULL, 'Exámenes', 99, '[]',
  '{"oculto":true,"acceso":{"app":"simulador-ingles","ruta":"/simulador-ingles/","boton":"Volver al simulador","tipo":"examen","intentos":0,"examenes":1}}'),
('prod_ingles_liga', 'simulador-ingles-liga', 'Liga semanal · 6 meses más · Simulador de Inglés',
  'Renueva solo la Liga semanal de tu Simulador de Inglés por 6 meses: racha, misiones, logros, modo juego y ranking.',
  9900, 0, NULL, 'Exámenes', 99, '[]',
  '{"oculto":true,"acceso":{"app":"simulador-ingles","ruta":"/simulador-ingles/liga/","boton":"Entrar a mi liga","tipo":"liga"}}');
