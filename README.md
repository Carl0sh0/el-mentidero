# El Mentidero

Medio digital de política, Congreso y economía con datos verificados. *Se habla de política. Con datos.*

## Estructura

| Ruta | Qué es |
|---|---|
| `index.html` | La portada: diseño y funcionamiento. Rara vez cambia. |
| `datos/noticias.js` | **Todo el contenido editorial**: noticias, fuentes, fotos, última hora, minuto a minuto, agenda, examen de los datos y vídeos. Es lo que se actualiza cada día. |
| `img/` | Fotos, guardadas aquí con su autor y licencia (ver `datos/noticias.js` → `imagenes`). |
| `herramientas/` | Utilidades para la redacción (ver abajo). |

## Reglas editoriales

- Solo hechos comprobados. Cada noticia lleva sus fuentes; lo que viene de la prensa va atribuido («según…»).
- Nunca se inventan citas ni cifras. Las estimaciones propias se marcan como tales y explican su método.
- **Fotos**: solo con licencia que permita publicarlas (Wikimedia Commons, o «Pool Moncloa» citando la fuente). Nada copiado de webs de noticias ni de redes sociales sin permiso del autor.
- Ningún cambio se publica sin que lo apruebe la dirección (pull request en GitHub).

## Herramientas

```bash
node herramientas/comprobar.js            # coherencia de datos (fotos, fuentes, portada, escaños…)
node herramientas/comprobar.js --enlaces  # además comprueba que las fuentes responden
node herramientas/fotos.js commons <clave> es:Título_de_Wikipedia
node herramientas/fotos.js archivo <clave> Archivo_de_Commons.jpg
node herramientas/fotos.js url <clave> <url-imagen> "<autor>" "<licencia>" <url-ficha>
node herramientas/construir-prueba.js     # copia para el enlace de prueba en Claude (.prueba/)
```

## Pendiente antes del lanzamiento

- Cotejar las cifras con las fuentes oficiales y quitar el aviso de demostración del pie.
- Conectar el boletín a un servicio de envío.
- ID del canal de YouTube en `CONFIG.youtubeChannelId` (`index.html`).
- Datos de la sociedad editora en Aviso legal, Privacidad y Normas.
- Alojamiento y dominio; registro de usuarios para los comentarios.
