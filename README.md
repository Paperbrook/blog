# Blog de Paperbrook

Blog estático hecho con [Eleventy](https://www.11ty.dev/). Necesita Node 22.15 o posterior.

```
npm ci
npm run serve        # vista local en http://localhost:8080/blog/
npm run build        # genera _site
npm run build:final  # vacía _site y falla si queda alguna pieza de prueba
npm run comprobar    # revisa enlaces, feeds y fuentes de lo generado en _site
```

## Añadir una pieza

Un fichero Markdown en `src/piezas/es` o `src/piezas/en`. El nombre del fichero es la dirección de la página y no se cambia después de publicar.

| Campo | Cuándo | Contenido |
|---|---|---|
| `codigo` | Siempre | `p01`. Las dos versiones de una pieza llevan el mismo |
| `tipo` | Siempre | `diario`, `coleccion` o `destacado` |
| `title`, `resumen`, `date` | Siempre | Título, una frase y fecha (`2026-12-26`) |
| `actualizada` | Opcional | Fecha del último cambio de contenido |
| `tema`, `carpeta`, `comprobadas`, `fuentes` | Colección | Nombre del OPML (distinto en cada idioma), carpeta que crea al importarlo, fecha de comprobación y lista con `nombre`, `web`, `feed`, `idioma` y `motivo` |
| `blog` | Destacado | `nombre`, `web` e `idioma` |
| `prueba` | Pruebas | `true` muestra un aviso e impide `build:final` |

La tabla de fuentes, el OPML, el enlace del blog destacado y el enlace a la Store se generan solos.

## Diseño

La portada es una estantería: las cuatro últimas piezas son lomos y la más reciente es la más ancha. Con una sola pieza, los lomos forman el icono de Paperbrook. En la cabecera de una colección hay un lomo por cada fuente.

Cada tipo de pieza tiene su color, `--lomo`, en `src/estaticos/estilo.css`. La retícula es de 8 columnas de 123 px con separación de 24 px, 4 columnas por debajo de 1024 px y una composición propia por debajo de 640 px.

La letra de los títulos y los artículos es Literata, servida desde el propio blog, con licencia SIL Open Font License (`src/estaticos/OFL.txt`).
