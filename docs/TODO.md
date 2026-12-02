# El Mentidero · Lista de tareas

Actualizada: 2 dic. 2026. Marca **(tú)** = depende de la dirección; el resto lo puede hacer Claude.

## 1. Ahora mismo
- [ ] **(tú)** Revisar y fusionar las pull requests abiertas en GitHub, de la más reciente a la más antigua: fusionar la última incluye las anteriores.
- [ ] **(tú)** Conectar GitHub a Claude en https://claude.ai/connect-github para activar la actualización automática cada 6 horas.
- [ ] Crear la tarea automática en la nube: noticias + `comprobar.js` + `cotejar.js --guardar` en cada pasada.

## 2. Datos y verificación (nuestro sello)
- [x] Cada cifra con su ficha (valor, qué mide, periodo, fuente, tipo, comprobación).
- [x] Cotejo automático con SEPE (paro, contratos) y Ministerio de Inclusión (afiliación).
- [ ] Cotejo automático con el Banco de España (deuda pública).
- [ ] Cotejo automático con Hacienda (techo de gasto 2027).
- [ ] Cotejo automático con Interior (escrutinio del 29-N).
- [ ] INE (IPC, EPA): su servidor corta la conexión desde este equipo. Probar desde la nube o por una fuente oficial alternativa.
- [ ] Subir la cobertura de fichas del 51 % al 100 % de las cifras del texto (`node herramientas/comprobar.js --cifras`).
- [ ] 8 dic.: sustituir el escrutinio provisional por la proclamación oficial de electos (JEC) y avisar si cambia algún escaño.
- [ ] Mediados de diciembre: IPC definitivo de noviembre; confirmar o corregir el 4,1 % y la subida de las pensiones (3,5 %).
- [ ] Informe mensual de calidad: cifras cotejadas, correcciones y tiempo hasta corregir.

## 3. Redacción
- [ ] Reescribir las noticias de portada con nivel de periódico de referencia: entradilla, contexto, «Lo esencial» y lugar.
- [ ] Llevar el mismo nivel al resto de noticias.
- [ ] **(tú)** Firmas reales cuando haya redactores. Hasta entonces, «Redacción» o «Unidad de Datos».
- [ ] Libro de estilo completo (titulares, citas, cifras, tratamiento de partidos).

## 4. Web y diseño
- [x] Código ordenado: `index.html` (estructura), `css/estilos.css`, `js/app.js`, `datos/noticias.js`.
- [x] Bloque «Por qué fiarte» en portada y página «Cómo trabajamos».
- [x] Fe de errores automática a partir de los apartados «## Corrección».
- [ ] Páginas propias para cada noticia (enlace compartible y buscable en Google), en lugar de la ventana.
- [ ] Revisión de accesibilidad y velocidad antes del lanzamiento.

## 5. Fotos
- [x] Fotos de actos recientes de fuentes oficiales con licencia comprobada.
- [ ] **(tú)** Pedir acreditación de prensa a partidos y a Moncloa (gratis) para recibir fotos.
- [ ] **(tú)** Valorar suscripción a una agencia (Europa Press o EFE) cuando haya presupuesto.
- [ ] Sustituir las fotos de Armengol y de los edificios (aún de Wikimedia Commons).

## 6. Lanzamiento
- [ ] **(tú)** Datos de la sociedad editora para el aviso legal, la privacidad y el contacto.
- [ ] **(tú)** Dominio y alojamiento (por ejemplo, Netlify).
- [ ] Conectar el boletín a un servicio de envío.
- [ ] Registro de usuarios para comentarios con moderación previa.
- [ ] Analítica respetuosa con la privacidad: lectores, fichas abiertas, vuelven o no.
- [ ] Quitar «Versión de prueba» del pie.

## 7. Vídeo
- [ ] **(tú)** Crear el canal de YouTube y poner su ID en `CONFIG.youtubeChannelId` (`js/app.js`). Al hacerlo, la web vuelve sola a «En directo».

## 8. Más adelante (solo si hay lectores)
- [ ] Pregunta de la semana con votación de lectores, publicada como dato propio.
- [ ] Mapas de consenso entre votantes de distintos bloques.
