# Portfolio de Carmen Pesquera

Primera versión estática con Aiko cacao y Alivio. Funciona con HTML, CSS y JavaScript, sin dependencias ni base de datos.

## Abrir en tu ordenador

Descomprime el ZIP y abre `index.html` en el navegador. El selector cambia el título, la descripción y la portada. Las portadas tipográficas son provisionales.

## Editar con Codex

Abre en Codex la carpeta descomprimida, la que contiene `index.html`.

- `index.html` contiene la estructura, el primer proyecto que se ve antes de que cargue JavaScript y la sección «Sobre mí».
- `estilos.css` contiene el diseño y la adaptación a móvil.
- `portfolio.js` contiene los proyectos y controla sus transiciones.
- `imagenes/` es donde van tus imágenes. Guarda una portada, por ejemplo `imagenes/aiko.webp`, y pon esa ruta en `imagen` y una descripción en `alt` dentro del proyecto en `portfolio.js`.

Si cambias el texto del primer proyecto, actualízalo también en el HTML. Si añades otro, añade sus datos en JavaScript y su botón en el selector del HTML.

## Llevarlo a GitHub

Crea un repositorio y sube el contenido de la carpeta descomprimida, con `index.html` en la raíz y conservando la carpeta `imagenes/`. Cuando conectes un alojamiento estático al repositorio, usa esa raíz como carpeta de publicación. El proyecto no necesita ningún comando de compilación.
