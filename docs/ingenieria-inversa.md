# Ingeniería inversa · <Sitio de referencia>

> Historia H1.1. Estudia el sitio con las DevTools del navegador (F12) y documenta al menos
> 10 hallazgos con capturas. Guarda las capturas en `docs/img/`.
>
> ### 1. Estructura (pestaña Elements)

- **Etiquetas y organización:** se observa la estructura del documento con encabezado, listado central de preguntas con contadores de votos, respuestas y vistas, y columnas laterales en escritorio que se adaptan en vistas angostas (como 375 px).
- **Layout:** en escritorio se distribuye en columnas/bloques y en pantallas pequeñas prioriza el contenido principal y las acciones clave sin desbordar.

### 2. Sistema de diseño (pestaña Elements -> Computed / Styles)

- **Variables y colores:** el sitio utiliza variables CSS en formato `hsl(...)` (`--white`, `--black-050` a `--black-600`, `--orange-...`, `--blue-...`, `--green-...`, `--red-...`, `--yellow-...`) y clases de tema.
- **Tipografía y espaciado:** combina fuentes de sistema/web con jerarquía clara entre títulos, cuerpo de texto, etiquetas y botones de acción.

### 3. Red (pestaña Network)

- **Solicitudes y tiempos:** al recargar la página (`F5`) se registraron **285 solicitudes**, con **191 kB** transferidos por red y **9,2 MB** de recursos totales; `DOMContentLoaded` tomó **821 ms**, `Cargar` **1,76 s** y `Finalizar` **7,33 s**.
- **Terceros y caché:** se observan recursos servidos desde caché (`memory cache` / `disk cache`) y scripts externos asociados a publicidad/subastas (`prebid-load.js`, `prebid-wrapper.js`, `gpt.js`).

### 4. Estado y Consola / Seguridad

- **Consola y bloqueos:** aparecen avisos de prevención de seguimiento (`Tracking Prevention blocked access to storage`), errores de red en dominios externos (`ERR_NAME_NOT_RESOLVED`, `ERR_CONNECTION_RESET`) y advertencias de `link preload`.
- **Protección anti-bots:** se presentan verificaciones humanas de Cloudflare y políticas de seguridad de contenido (_Content Security Policy_).

### Mis 10 hallazgos

1. **Estructura en escritorio:** muestra encabezado _Newest Questions_, botón principal de preguntar, pestañas de ordenamiento/filtro (_Newest_, _Active_, _More_), botón _Filter_ y tarjetas con métricas de votos, respuestas y vistas.
2. **Vista móvil (375 px):** adapta el diseño para mantener legible el listado de preguntas y las acciones principales en pantallas angostas.
3. **Atributos y contenedores del DOM:** emplea clases de tema (`questions-page unified-theme`), atributos de esquema (`schema.org/CollectionPage`) y contenedores dinámicos.
4. **Tokens de color en CSS (`hsl`):** define escalas de grises y colores de acento mediante variables CSS para soportar variantes visuales.
5. **Carga diferida de scripts:** utiliza `defer` y fragmentos modulares para no bloquear la lectura inicial del HTML.
6. **Volumen de peticiones:** al recargar (`F5`) se generaron **285 solicitudes** con **191 kB** transferidos y **9,2 MB** de recursos totales.
7. **Tiempos de carga y caché:** registró `DOMContentLoaded` en **821 ms**, `Cargar` en **1,76 s** y `Finalizar` en **7,33 s**, reutilizando archivos en caché de memoria y disco.
8. **Scripts de terceros:** carga scripts externos vinculados a publicidad y subastas (`prebid-load.js`, `prebid-wrapper.js`, `gpt.js`).
9. **Avisos y errores en Consola:** muestra bloqueos por prevención de seguimiento, fallos de conexión hacia dominios externos y avisos de recursos precargados no usados de inmediato.
10. **Verificación de Cloudflare y línea base:** cuenta con desafíos anti-bots de Cloudflare y sirve como referencia inicial frente a nuestras 3 mejoras en `clon/`.
    > Reglas: se recrea la experiencia, no la marca. No descargues sus archivos; no recrees
    > pantallas de inicio de sesión ni de pago.

## 1. Estructura (pestaña Elements)

- ¿Qué etiquetas semánticas usa (`header`, `nav`, `main`, `article`…)? ¿Cuáles faltan? Combina encabezados, navegación lateral y superior, contenedores principales (`main`), bloques de listado de preguntas y atributos de esquema (`schema.org/CollectionPage`) junto con clases de tema (`questions-page unified-theme`) y contenedores específicos; en algunas zonas se apoyan en contenedores genéricos (`div`/`span`) o módulos/islas en vez de etiquetas semánticas más descriptivas en cada bloque.
- ¿Cómo está organizado el layout (Flexbox, Grid)? En escritorio se organiza en columnas (navegación lateral, área central de preguntas con contadores a la izquierda de cada ítem y barra lateral/bloques complementarios) y se adapta en vistas estrechas como 375 px para priorizar el feed y los botones principales.

## 2. Sistema de diseño (pestaña Elements → Computed)

| Elemento              | Valor                                                                                                      |
| --------------------- | ---------------------------------------------------------------------------------------------------------- |
| Color principal       | Azul y naranja/ámbar de acento definidos mediante variables CSS (`hsl(...)`, `--blue-...`, `--orange-...`) |
| Color de fondo        | Blanco y grises claros (`--white`, `--black-050` a `--black-600` en formato `hsl(...)`)                    |
| Tipografía de títulos | Familia tipográfica sans-serif del sistema/web con mayor peso y tamaño de encabezado                       |
| Tipografía de texto   | Familia tipográfica sans-serif legible con variantes de peso y estilo                                      |
| Tamaño base del texto | Escala tipográfica base legible en cuerpo y etiquetas secundarias                                          |
| Espaciado típico      | Márgenes y rellenos escalonados entre tarjetas, botones y barras de navegación                             |
| Radio de bordes       | Bordes ligeramente redondeados en botones, tarjetas, insignias y controles                                 |

## 3. Red (pestaña Network → Fetch/XHR)

- ¿Qué peticiones hace al cargar? ¿A qué URL? Al recargar (`F5`) se registraron **285 solicitudes** (191 kB transferidos, 9,2 MB de recursos), incluyendo el documento/vista de preguntas (`stackoverflow.com/questions`), hojas de estilo, scripts (`defer`, `main.js`, `prebid-load.js`, `prebid-wrapper.js`, `gpt.js`), imágenes y peticiones a dominios externos/de publicidad o verificación.
- ¿Qué formato tienen los datos (JSON)? Pega un ejemplo resumido. En las respuestas dinámicas/API y configuraciones web se manejan estructuras JSON o datos serializados, por ejemplo:
  ```json
  {
    "questionId": 0,
    "sort": "newest",
    "votes": 0,
    "answers": 0,
    "views": 0
  }
  ```
- ¿Qué pasa en la red cuando filtras o buscas? Al cambiar filtros/pestañas o buscar, se disparan nuevas peticiones o actualizaciones de vista/URL con los criterios seleccionados para refrescar los resultados mostrados.

## 4. Estado (pestaña Application)

- ¿Qué guarda en la URL (parámetros)? Conserva la ruta de preguntas (por ejemplo /questions) y puede reflejar pestañas, filtros, ordenamientos o fragmentos (#) según la vista o interacción.
- ¿Qué guarda en cookies y localStorage? Almacena datos de sesión/preferencias, consentimiento o estado del sitio y del navegador, además de registrarse bloqueos de almacenamiento de terceros por prevención de seguimiento (Tracking Prevention blocked access to storage) y desafíos de verificación cuando aplica.

## 5. Rendimiento y accesibilidad (pestaña Lighthouse)

| Métrica          | Sitio original                                                                                                                               | Mi versión                                |
| ---------------- | -------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------- |
| Rendimiento      | Referencia inicial con 285 solicitudes, 9,2 MB de recursos y tiempos `DOMContentLoaded` 821 ms / `Cargar` 1,76 s / `Finalizar` 7,33 s        | **100**                                   |
| Accesibilidad    | Requiere revisar contraste, etiquetas y navegación en vistas de escritorio y 375 px                                                          | **100**                                   |
| Buenas prácticas | Presenta avisos en consola (bloqueos de seguimiento, errores de red en terceros, `link preload` sin uso inmediato y verificación Cloudflare) | **96** (SEO: **90**, consola sin errores) |

## 6. Hallazgos

| #   | Hallazgo                                                                                                                                        | Captura                                               |
| --- | ----------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------- |
| 1   | Estructura de escritorio con encabezado, filtros (Newest, Active, More), botón principal y listado de preguntas con votos, respuestas y vistas. | ![Vista escritorio](./img/01-pantalla-escritorio.png) |
| 2   | Adaptación a pantalla angosta de 375 px manteniendo la lectura principal y acciones visibles.                                                   | ![Vista móvil 375px](./img/02-vista-movil-375px.png)  |
| 3   | Uso de variables CSS en formato hsl(...) (--white, --black-050 a --black-600, colores de acento) y estilos en Elements/Computed.                | ![Estilos y colores](./img/03-estilos-y-colores.png)  |
| 4   | Carga de 285 solicitudes al recargar (F5), con 191 kB transferidos y 9,2 MB de recursos totales.                                                | ![Red y consola](./img/04-red-y-consola.png)          |
| 5   | Tiempos de red con DOMContentLoaded en 821 ms, Cargar en 1,76 s y Finalizar en 7,33 s, usando caché de memoria y disco.                         | ![Red y consola](./img/04-red-y-consola.png)          |
| 6   | Presencia de scripts externos de publicidad/subastas (prebid-load.js, prebid-wrapper.js, gpt.js).                                               | ![Red y consola](./img/04-red-y-consola.png)          |
| 7   | Mensajes en consola por Tracking Prevention blocked access to storage y errores de red en dominios externos.                                    | ![Red y consola](./img/04-red-y-consola.png)          |
| 8   | Scripts cargados con defer y chunks/módulos inspeccionados en Fuentes.                                                                          | ![Fuentes y consola](./img/05-fuentes-y-consola.png)  |
| 9   | Advertencias de recursos precargados (link preload) que no se usan de inmediato tras load.                                                      | ![Fuentes y consola](./img/05-fuentes-y-consola.png)  |
| 10  | Protección antibots de Cloudflare y políticas de seguridad de contenido (Content Security Policy) al navegar/analizar.                          | ![Fuentes y consola](./img/05-fuentes-y-consola.png)  |

## 7. Tres mejoras que hice en mi versión (H1.3)

1.Interfaz limpia sin scripts de publicidad, rastreadores externos ni bloqueos de seguimiento, reduciendo el peso y las solicitudes innecesarias.
2.Diseño responsivo nativo en HTML/CSS puro para 375 px y 1280 px con marca estudiantil original y sin pantallas de login ni pago.
3.Código estático ligero en UTF-8 con interacción local clara y sin errores ni advertencias de recursos precargados en consola.
