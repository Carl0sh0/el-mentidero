# El Mentidero · Lista de tareas

Actualizada: 2 dic. 2026, 14:45. Marca **(tú)** = depende de la dirección; el resto lo puede hacer Claude.

## 1. Ahora mismo
- [ ] **(tú)** Revisar y fusionar las pull requests abiertas en GitHub, de la más reciente a la más antigua: fusionar la última incluye las anteriores.
- [x] Conectar GitHub a Claude y dar acceso al repositorio.
- [x] Tarea automática en la nube creada (2 dic.): noticias + `comprobar.js` + `cotejar.js --guardar`, 2 veces al día, a las 06:00 y 18:00 hora de Madrid (`0 5,17 * * *` UTC; en horario de verano, `0 4,16 * * *`). https://claude.ai/code/routines/trig_01R57gmp6cRNw352EAnwoKJD
- [ ] 28 mar. 2027 (cambio de hora): cambiar el horario de la tarea a `0 4,16 * * *` (UTC).
- [ ] Revisar la primera pull request que abra la tarea automática y ajustar el prompt si hace falta.

## 2. Datos y verificación (nuestro sello)
- [x] Cada cifra con su ficha (valor, qué mide, periodo, fuente, tipo, comprobación).
- [x] Cotejo automático con SEPE (paro, contratos) y Ministerio de Inclusión (afiliación).
- [x] Cotejo automático con el Banco de España (deuda pública: 100,3 % del PIB y 1.767.154 M€).
- [x] Cotejo automático con Hacienda (techo de gasto 2027: 226.032 M€, Referencia del Consejo de Ministros).
- [x] Cotejo automático con Interior: escaños y porcentajes de los 13 partidos, votos, participación (corregida a 79,52 %) y % escrutado.
- [x] EPA cotejada a través del Boletín Estadístico del Banco de España (fuente: INE) e IPCA a través de Eurostat.
- [ ] IPC adelantado de noviembre (4,1 %, subyacente 2,6 %, mensual −0,6 %): el INE corta la conexión desde este equipo. Probar desde la nube; desde el 15 dic., cotejar el definitivo en el CSV be2501 del Banco de España.
- [ ] Cotejar diferencias calculadas (variación de ocupados y parados de la EPA, IPC de octubre a partir del índice).
- [ ] Subir la cobertura de fichas del 61 % al 100 % de las cifras del texto (`node herramientas/comprobar.js --cifras`).
- [ ] 8 dic.: sustituir el escrutinio provisional por la proclamación oficial de electos (JEC) y avisar si cambia algún escaño.
- [ ] Mediados de diciembre: IPC definitivo de noviembre; confirmar o corregir el 4,1 % y la subida de las pensiones (3,5 %).
- [ ] Informe mensual de calidad: cifras cotejadas, correcciones y tiempo hasta corregir.

## 3. Redacción
- [x] Reescribir las 7 noticias de portada con nivel de periódico de referencia: entradilla, contexto, «Lo esencial» y lugar.
- [x] Llevar al nivel de portada las noticias que sirven como guías o actualidad (9 hechas). Decisión: el resto pasa a Hemeroteca (`arch:true`), sin reescribirlo.
- [x] Guías al nivel de portada: a-dhondt, a-senado-poder, a-pge, a-indicadores (13 noticias de nivel periódico; 10 en Hemeroteca).
- [ ] **(tú)** Firmas reales cuando haya redactores. Hasta entonces, «Redacción» o «Unidad de Datos».
- [ ] Libro de estilo completo (titulares, citas, cifras, tratamiento de partidos).

## 4. Web y diseño
- [x] Código ordenado: `index.html` (estructura), `css/estilos.css`, `js/app.js`, `datos/noticias.js`.
- [x] Bloque «Por qué fiarte» en portada y página «Cómo trabajamos».
- [x] Fe de errores automática a partir de los apartados «## Corrección».
- [x] Páginas propias para cada noticia (`noticia/<id>.html`, con título, Open Graph y datos estructurados para Google) y mapa del sitio. Se regeneran con `node herramientas/generar-paginas.js`.
- [ ] Al publicar con dominio: `BASE_URL=https://dominio node herramientas/generar-paginas.js` (canonical, sitemap y fotos de vista previa con dirección absoluta).
- [ ] Revisión de accesibilidad y velocidad antes del lanzamiento.

## 5. Fotos
- [x] Fotos de actos recientes de fuentes oficiales con licencia comprobada.
- [x] Portada al estilo El País: toda noticia de portada lleva foto (lo exige `comprobar.js`); las cifras van dentro de la noticia.
- [ ] **(tú)** Pedir acreditación de prensa a partidos y a Moncloa (gratis) para recibir fotos.
- [ ] **(tú)** Valorar suscripción a una agencia (Europa Press o EFE) cuando haya presupuesto.
- [x] Foto con licencia comprobada en las 30 noticias (9 nuevas: Parlament de Catalunya, Pool Moncloa, Flickr CC0 y Commons CC0/CC BY-SA).
- [x] Banco de fotos (`datos/banco.json`, 44 fotos) y herramienta `banco.js` (sugerir, poner, buscar-commons, commons, flickr): elegir foto cuesta un comando.
- [ ] Ampliar el banco: Rufián, Nogueras, Otegi, Montero y Feijóo reciente no tienen aún foto libre en Commons; buscar en Flickr oficial o pedir al partido. Vivienda, pensiones y sanidad genéricas.
- [ ] Sustituir las fotos de Armengol y de los edificios (aún de Wikimedia Commons) por fotos oficiales recientes.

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
