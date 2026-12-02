# El Mentidero

Medio digital de política, Congreso y economía con datos verificados. *Se habla de política. Con datos.*

## Estructura

| Ruta | Qué es |
|---|---|
| `index.html` | Estructura de la página. Rara vez cambia. |
| `css/estilos.css` | Diseño: colores, tipografía, maquetación. |
| `js/app.js` | Funcionamiento: portada, noticias, fichas de cifras, buscador, participación. |
| `noticia/` | Una página propia por noticia (enlace compartible, la lee Google). **Se genera**: no se edita a mano. Más `sitemap.xml` y `robots.txt`. |
| `datos/noticias.js` | **Todo el contenido editorial**: noticias, fuentes, cifras con su ficha, fotos, última hora, minuto a minuto, agenda, examen de los datos y vídeos. Es lo que se actualiza cada día. |
| `datos/banco.json` | **Banco de fotos** con licencia comprobada, etiquetadas por persona, tema y lugar. Se usa con `herramientas/banco.js`. |
| `img/` | Fotos, guardadas aquí con su autor y licencia (ver `datos/noticias.js` → `imagenes`). |
| `herramientas/` | Utilidades para la redacción (ver abajo). |
| `docs/TODO.md` | Lista de tareas pendientes y hechas. |

## Reglas editoriales

- Solo hechos comprobados. Cada noticia lleva sus fuentes; lo que viene de la prensa va atribuido («según…»).
- Nunca se inventan citas ni cifras. Las estimaciones propias se marcan como tales y explican su método.
- **Fotos**: solo con licencia que permita publicarlas. Primero, fotos recientes de fuentes oficiales: Flickr de partidos e instituciones con licencia CC0 o CC BY (Vox España, Partido Popular Europeo, Parlamento de Andalucía…), «Pool Moncloa» e Irekia (Gobierno Vasco). Mirar la licencia en la ficha de cada foto: cambia de una foto a otra (el Flickr del PP publica ahora «todos los derechos reservados»; el del PSOE, CC BY-NC-ND, que no sirve). Nada con NC (no comercial) ni ND (sin recortes). Wikimedia Commons solo de reserva. Nada copiado de webs de noticias, de Google Imágenes ni de redes sociales sin permiso del autor. El pie de foto dice el acto y la fecha.
- **Cada cifra, su ficha.** Los números de las noticias se escriben `{{clave}}` y se definen en `cifras` (`datos/noticias.js`) con su valor, qué mide, el periodo, la fuente, el tipo (oficial, provisional, cálculo de la redacción o atribuido) y cuándo se comprobó. Si un dato no está cotejado directamente en la fuente oficial, la ficha lo dice. Los escaños y porcentajes de cada partido salen solos: `{{esc_pp}}`, `{{pct_vox}}`, `{{dif_psoe}}`.
- **Cotejo automático.** Las cifras con campo `cot` se comparan con su documento oficial (`herramientas/cotejar.js`). Si no coinciden, no se cambian solas: se revisa, se corrige y la corrección se explica en la noticia («## Corrección», con fecha, hora y motivo).
- Firmas reales o «Redacción» / «Unidad de Datos». Nada de nombres inventados.
- Ningún cambio se publica sin que lo apruebe la dirección (pull request en GitHub).

## Herramientas

```bash
node herramientas/generar-paginas.js     # regenera noticia/, sitemap.xml y robots.txt (tras tocar noticias o index.html)
node herramientas/comprobar.js            # coherencia de datos (fotos, fuentes, portada, escaños…)
node herramientas/comprobar.js --enlaces  # además comprueba que las fuentes responden
node herramientas/comprobar.js --cifras   # lista los números del texto que aún no tienen ficha
node herramientas/cotejar.js              # coteja las cifras con sus documentos oficiales (campo cot)
node herramientas/cotejar.js --guardar    # y marca como cotejadas las que coinciden
node herramientas/banco.js sugerir <id-noticia>   # las 3 mejores fotos del banco para una noticia
node herramientas/banco.js poner <id-noticia> <id-foto>   # la pone en la noticia
node herramientas/banco.js buscar-commons <texto>   # fotos nuevas con licencia válida; ver la cabecera de banco.js
node herramientas/fotos.js commons <clave> es:Título_de_Wikipedia
node herramientas/fotos.js archivo <clave> Archivo_de_Commons.jpg
node herramientas/fotos.js url <clave> <url-imagen> "<autor>" "<licencia>" <url-ficha>
node herramientas/construir-prueba.js     # copia para el enlace de prueba en Claude (.prueba/)
```

## Pendiente antes del lanzamiento

- Cotejar las cifras con las fuentes oficiales y quitar el aviso de demostración del pie.
- Conectar el boletín a un servicio de envío.
- ID del canal de YouTube en `CONFIG.youtubeChannelId` (`js/app.js`).
- Datos de la sociedad editora en Aviso legal, Privacidad y Normas.
- Alojamiento y dominio; registro de usuarios para los comentarios.
