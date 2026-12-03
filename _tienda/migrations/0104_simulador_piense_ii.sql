-- Simulador PIENSE II (vorka.mx/simulador-piense-ii): la prueba del College Board que piden PrepaTec y otras prepas.
-- 154 ejercicios en 2 h 35 min (Habilidad cognoscitiva 42, Español 37, Matemáticas 35, Inglés 40), según la guía oficial.
-- Mismos precios que el EXANI-II y el EXCOBA (aprobados por el usuario el 2-dic-2026):
--   Práctica ($149): Calentamientos, simulacros Medios y práctica por prueba y tema sin límite.
--   Examen ($199): 2 exámenes completos: el 1.º con tutor, el 2.º sin pistas.
--   Completo ($299): los dos.
-- Adicionales (solo para quien ya tiene el simulador): 1 simulacro Medio ($49) o 1 examen completo más ($79).
-- Entran INACTIVOS, como todo producto nuevo: se activan en producción tras revisar la página en vivo.
-- Imágenes: assets/tienda/v3/simulador-piense-ii-*.webp (simulador/portadas_v3.py, SOLO=simulador-piense-ii).
INSERT OR IGNORE INTO products (id, slug, nombre, descripcion_corta, precio_centavos, activo, imagen, categoria, orden, r2_keys, contenido) VALUES
('prod_piense_ii_practica', 'simulador-piense-ii-practica', 'Simulador PIENSE II · Práctica',
  'Calentamientos, simulacros Medios y práctica por prueba y por tema sin límite para el PIENSE II, con tutor y reporte.',
  14900, 0, '/assets/tienda/v3/simulador-piense-ii-portada.webp', 'Exámenes', 18, '[]',
  '{"acceso":{"app":"simulador-piense-ii","ruta":"/simulador-piense-ii/","boton":"Entrar al simulador","tipo":"practica","ilimitado":true,"intentos":0,"examenes":0,"calentamientos":0},"plan":"practica","regalable":true,"titular":"Practica el PIENSE II para PrepaTec","subtitulo":"Calentamientos, simulacros Medios y práctica por prueba sin límite, con un tutor que guía cuando fallas y un reporte de qué reforzar.","portada":"Simulador PIENSE II"}'),
('prod_piense_ii_completo', 'simulador-piense-ii-completo', 'Simulador PIENSE II · Examen',
  '2 exámenes completos de 154 ejercicios en 2 horas y 35 minutos, con aciertos por prueba.',
  19900, 0, '/assets/tienda/v3/simulador-piense-ii-portada.webp', 'Exámenes', 19, '[]',
  '{"acceso":{"app":"simulador-piense-ii","ruta":"/simulador-piense-ii/","boton":"Entrar al simulador","tipo":"completo","intentos":0,"examenes":2,"calentamientos":0},"plan":"completo","regalable":true,"titular":"Mídete como el día de la prueba","subtitulo":"2 exámenes de 154 ejercicios en 2 horas y 35 minutos con las 4 pruebas del PIENSE II y un reporte de aciertos.","portada":"Simulador PIENSE II"}'),
('prod_piense_ii_paquete', 'simulador-piense-ii-paquete', 'Simulador PIENSE II · Completo (práctica + examen)',
  'Práctica y Examen juntos: practica sin límite y presenta 2 exámenes completos.',
  29900, 0, '/assets/tienda/v3/simulador-piense-ii-portada.webp', 'Exámenes', 20, '[]',
  '{"acceso":{"app":"simulador-piense-ii","ruta":"/simulador-piense-ii/","boton":"Entrar al simulador","tipo":"paquete","ilimitado":true,"intentos":0,"examenes":2,"calentamientos":0},"plan":"paquete","regalable":true,"titular":"Prepárate para entrar a PrepaTec","subtitulo":"Práctica sin límite con tutor y 2 exámenes completos de 154 ejercicios en 2 horas y 35 minutos.","portada":"Simulador PIENSE II"}'),
('prod_piense_ii_intento', 'simulador-piense-ii-intento', 'Simulacro adicional · Simulador PIENSE II',
  'Un simulacro Medio adicional del Simulador PIENSE II: 78 ejercicios con tutor y reporte.',
  4900, 0, NULL, 'Exámenes', 99, '[]',
  '{"oculto":true,"acceso":{"app":"simulador-piense-ii","ruta":"/simulador-piense-ii/","boton":"Volver al simulador","tipo":"intento","intentos":1}}'),
('prod_piense_ii_examen', 'simulador-piense-ii-examen', 'Examen completo adicional · Simulador PIENSE II',
  'Un examen completo más del Simulador PIENSE II: 154 ejercicios en 2 horas y 35 minutos, sin pistas.',
  7900, 0, NULL, 'Exámenes', 99, '[]',
  '{"oculto":true,"acceso":{"app":"simulador-piense-ii","ruta":"/simulador-piense-ii/","boton":"Volver al simulador","tipo":"examen","intentos":0,"examenes":1}}');
