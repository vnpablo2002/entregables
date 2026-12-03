# Nter Design System — Adaptación a los 5 Tipos de Entregable

Este documento define cómo adaptar el **Nter Design System** (colores, tipografía Sora + Instrument Sans, geometría ortogonal y capa `nter-motion`) junto con `assets/deliverable-kit.css` y `assets/deliverable-kit.js` a cada uno de los **5 tipos oficiales de entregable**.

---

## 1. `informe` — Formato vertical estilo páginas A4 + PDF en 1 clic
- **Orientación**: vertical (`max-width: 210mm` en páginas `.dk-a4-page` o layout vertical limpio preparado para `@page { size: A4 portrait; }`).
- **Estilo NDS**: portada superior `#100D25` (`nds-magic-dark`) o cabecera limpia con borde azul `#217BEE`, bloques blancos con borde `gray-200`, tipografía Sora 300 en títulos y Instrument Sans en cuerpo, KPIs ligeros y tablas/matrices sin apilar badges (máx. 1 badge principal por fila).
- **Exportación en 1 clic**: barra `.dk-toolbar` con botón `data-dk-export-pdf="<slug>.pdf"`. En `@media print`, `deliverable-kit.css` oculta automáticamente la barra superior, filtros interactivos, barra de progreso y footer de navegación, conservando colores exactos (`print-color-adjust: exact`) y evitando cortes dentro de tarjetas o filas.
- **Cuándo usarlo**: análisis ejecutivos, valoraciones técnicas, comparativas, memorias, propuestas formales.

## 2. `video` — Formato horizontal 16:9 + controles estilo editor + MP4 en 1 clic
- **Orientación**: horizontal (`max-width: 1120px`, contenedor `.dk-video-shell` con escenario `aspect-ratio: 16 / 9`).
- **Estilo NDS**: carcasa oscura `#100D25`, overlay central con botón Play cuadrado `#217BEE` (radio 0), barra de controles tipo editor en `gray-600` con timeline/scrubber en azul `#217BEE`, código de tiempo `MM:SS.CC` en micro uppercase, botones ortogonales de salto (`-5s`, `-1f`, `+1f`, `+5s`), selector de velocidad (`0.5x`–`2x`), control de volumen/silencio y botón `data-dk-export-mp4="<archivo.mp4>"`.
- **Interacción**: un clic sobre el escenario reproduce/pausa al instante; los controles permiten navegar hacia delante/detrás con precisión de frame o segundos.
- **Cuándo usarlo**: demos grabadas, cápsulas de producto, walkthroughs, vídeos explicativos.

## 3. `presentacion` — Formato vertical a modo de slides + PPTX en 1 clic
- **Orientación**: vertical (`max-width: 760px`, pila `.dk-slides-stack` de tarjetas `.dk-slide` en relación `3 / 4`).
- **Estilo NDS**: alternancia rítmica entre slides oscuros (`.dk-slide--dark` `#100D25`, portada/separadores/cierre) y slides claros (`#FFFFFF` con borde `gray-200`), antetítulo micro uppercase con `data-slide-kicker`, titular Sora 300 con `data-slide-title`, cuerpo conciso en `data-slide-body` y pie numerado (`01 / 08`).
- **Exportación en 1 clic**: botón `data-dk-export-pptx="<slug>.pptx"`. `deliverable-kit.js` genera un archivo `.pptx` válido (OOXML vertical 3:4 con paleta NDS) en el navegador sin dependencias externas.
- **Cuándo usarlo**: pitches, decks ejecutivos, resúmenes visuales en formato vertical.

## 4. `tabla` — Formato tabular interactivo + Google Sheets en 1 clic
- **Orientación**: ancho completo dentro de `.nds-container` con `.dk-table-wrap` (`overflow-x: auto`).
- **Estilo NDS**: tabla `.nds-table` con cabecera `#100D25` o `gray-50`, cebra `gray-50`, buscador instantáneo (`data-dk-table-search`) y ordenación por columnas (`th[data-sort-col="0"]`).
- **Exportación en 1 clic**:
  - Botón principal `data-dk-export-sheets`: copia la tabla filtrada como TSV limpio al portapapeles y abre `https://sheets.new` en una pestaña nueva (pegar con `Ctrl+V`).
  - Botón secundario `data-dk-export-csv`: descarga `.csv` UTF-8 con BOM listo para importar en Google Sheets o Excel.
- **Cuándo usarlo**: inventarios, presupuestos, matrices de datos, backlogs, listados operativos.

## 5. `correo` — HTML vertical listo para email sin pie/firma + borrador en 1 clic
- **Orientación**: vertical estrecho (`max-width: 680px`, `.dk-mail-shell` con `data-dk-email data-email-to="…" data-email-subject="…"`).
- **Estilo NDS para email**: dentro de `[data-dk-email-body]` usar tablas HTML y estilos inline compatibles con Outlook/Gmail (paleta NDS exacta: `#100D25`, `#217BEE`, `#EC683E`, `#F4F4F7`, `border-radius: 0`, tipografía `Arial, Helvetica, sans-serif` como respaldo seguro).
- **Regla crítica de firma**: **NUNCA** incluir pie de correo, despedida corporativa fija ni bloque de firma dentro de `[data-dk-email-body]` (el bloque informativo `.dk-mail-signature-guard` vive fuera del cuerpo exportable). Así se respeta siempre la firma configurada en el cliente de correo del usuario.
- **Acciones en 1 clic**:
  - **Principal (`data-dk-open-draft`)**: si está activo el puente local `npm run mail:bridge` (Outlook COM en Windows), abre el borrador en Outlook e inserta el HTML **directamente encima de la firma configurada**. Si no hay puente local, copia el HTML enriquecido (`text/html` + `text/plain`) al portapapeles y abre el redactor web (`outlook-web` / `gmail` / `mailto`, configurable con `data-email-provider`) listo para `Ctrl+V` encima de la firma.
  - **Secundaria (`data-dk-copy-email`)**: copia solo el HTML enriquecido sin pie ni firma.
  - **Respaldo manual (`data-dk-export-eml`)**: descarga un `.eml` (`X-Unsent: 1`) como respaldo manual offline.
