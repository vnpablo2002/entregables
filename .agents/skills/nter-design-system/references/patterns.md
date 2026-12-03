# Nter Design System — Guía de Selección Contextual y Patrones Interactivos

Esta referencia ayuda a la skill `nter-design-system` (y a `generador-entregables`) a **elegir el componente y la arquitectura adecuados según el contexto del entregable**, evitando plantillas repetitivas o páginas sobrecargadas.

---

## 1. Matriz de arquitectura por tipo de entregable

| Tipo de entregable | Cabecera recomendada | Estructura principal | Densidad de badges | Navegación superior |
|---|---|---|---|---|
| **Comparativa / Propuesta ejecutiva** | Banda oscura compacta (`nds-magic-dark`) con título, resumen de 1–2 líneas y enlace discreto al Hub | 2 tarjetas de decisión + matriz/tabla comparativa interactiva + `<dialog>` de detalle | Máximo **1 badge de estado** por fila | **NO** poner menú superior si hay ≤ 3 secciones; basta con botón de vuelta al Hub |
| **Dashboard / Métricas** | Barra compacta con título, rango temporal y filtros rápidos | KPIs animados (`data-nds-count`) + rejilla 2 columnas con gráficos/tablas filtrables | Solo alertas o variaciones (`success`/`error`) | Solo si hay vistas/páginas reales |
| **Informe técnico / Documentación** | Portada limpia (clara u oscura) + resumen ejecutivo | Índice lateral fijo (`nds-toc`) + narrativa con `nds-highlight`, bloques de código y tablas | Mínima (etiquetas de sección) | Índice lateral en lugar de barra superior |
| **Presentación / Pitch** | Diapositiva de portada con `nds-magic-dark` y `nter-claim-color-on-dark.svg` | Secciones a pantalla completa con scroll-snap o controles anterior/siguiente | Cero badges decorativos | Indicador de progreso (`nds-scroll-progress`) |
| **Hub / Catálogo** | Cabecera clara corporativa (`nds-header`) | Hero con búsqueda integrada + rejilla de tarjetas `nds-lift-card` filtrables | Máximo 2 por tarjeta (estilo + estado) | Solo enlaces útiles de catálogo (sin enlaces técnicos internos) |

---

## 2. Selector contextual de componentes

Usa esta tabla para decidir **qué componente usar** ante cada necesidad de información:

| Necesidad de información | Componente recomendado | Cuándo NO usarlo |
|---|---|---|
| Comparar 2–3 opciones punto a punto | **Matriz comparativa** (1 fila por ítem, columnas por opción) + **tarjetas de decisión** arriba | No dupliques la misma lista en dos columnas largas: obliga a comparar saltando la vista |
| Mostrar detalle profundo sin saturar la pantalla | **Modal `<dialog class="nds-magic-dialog">`** o **panel lateral (drawer)** con navegación Anterior/Siguiente | No metas 4 párrafos dentro de una fila de tabla o tarjeta de resumen |
| Filtrar categorías excluyentes (4–6 opciones) | **Segmented Tabs animadas** (`[data-nds-seg-tabs]` + `.nds-seg-tabs`) | No uses un `<select>` si solo hay 4–6 categorías visibles de un vistazo |
| Mostrar 3–5 cifras clave | **KPI strip compacto** con `data-nds-count` (peso 300 en el número, micro uppercase en la etiqueta) | No uses cajas gigantes `nds-facts` vacías si los números no son el protagonista |
| Agrupar ítems secundarios o preguntas frecuentes | **Acordeón exclusivo** (`nds-accordion`) | No ocultes en acordeón la información principal de decisión |
| Destacar un riesgo, dependencia o dato pendiente | **Llamada sutil** (punto/indicador discreto en fila + `nds-alert--warning` dentro del detalle) | No apiles 3–4 badges de colores en cada fila de una tabla |
| Listar entregables, casos o recursos | **Tarjetas elevables** (`.nds-card.nds-lift-card`) en rejilla con stagger (`data-nds-stagger`) | No sobrecargues la tarjeta con más de 2 badges ni enlaces internos que el lector no necesita |

---

## 3. Reglas de simplicidad visual (anti-sobrecarga)

1. **Presupuesto de badges**: máximo **1 badge visible** por fila en tablas/matrices y **2** en tarjetas de catálogo. Los atributos secundarios (p. ej. "Con valoración", "Pregunta abierta") se indican con una señal tipográfica discreta (un punto de color, un icono sutil o dentro del modal de detalle).
2. **Presupuesto de navegación**: elimina menús superiores que solo hagan scroll a 2–3 secciones de una misma página corta. Sustitúyelos por una barra limpia (marca + acción de vuelta al Hub o acción principal) y la barra de progreso de lectura (`.nds-scroll-progress`).
3. **Sin ruido interno en vistas de usuario**: los detalles internos de ingeniería (OpenSpec, rutas de specs, enlaces al repo de GitHub) funcionan por debajo y **no** se exponen en el Hub ni en entregables ejecutivos salvo que el usuario los pida expresamente.
4. **Jerarquía en 3 niveles máximo por bloque**: antetítulo/categoría → título/dato principal → resumen corto. Todo lo demás vive en una capa secundaria (modal, drawer o pestaña).

---

## 4. Capa de movimiento y «magia» (`nter-motion.css` + `nter-motion.js`)

La identidad de Nter es **precisión arquitectónica** (ángulos rectos, contraste nítido). La «magia» no son rebotes caricaturescos ni blurs neón: son **transiciones tensas (`cubic-bezier(0.16, 1, 0.3, 1)`), trazos de acento que se dibujan, luz direccional sutil sobre `#100D25` e indicadores deslizantes**.

### Primitivas listas para usar

- **Barra de progreso de lectura**:
  ```html
  <div class="nds-scroll-progress" aria-hidden="true"><div class="nds-scroll-progress__bar"></div></div>
  ```
- **Superficie oscura viva** (portadas, banners ejecutivos):
  Añade `class="nds-magic-dark" data-nds-spotlight` — proyecta una retícula arquitectónica sutil y un foco azul `#217BEE` que sigue suavemente al puntero.
- **Entrada en cascada al hacer scroll**:
  - `data-nds-reveal` (o `data-nds-reveal="fade"` / `"slide-left"`) en secciones y bloques.
  - `data-nds-stagger` en contenedores de tarjetas o filas para entrada escalonada.
- **Tarjetas con trazo de acento animado**:
  Añade `.nds-lift-card` (y opcionalmente `.nds-lift-card--orange` o `.nds-lift-card--dark`) a tarjetas interactivas: al pasar el ratón se elevan 3 px y dibujan su línea superior de acento de izquierda a derecha.
- **Pestañas segmentadas con indicador deslizante**:
  Contenedor `.nds-seg-tabs` con `data-nds-seg-tabs` y botones `.nds-seg-tabs__btn` (`aria-pressed="true"`). `nter-motion.js` anima el bloque activo deslizándose entre opciones y degrada limpiamente si hace wrap en móvil.
- **Contadores animados**:
  `<span data-nds-count="17" data-nds-suffix=" fichas">17 fichas</span>` — anima desde 0 con easing cúbico al entrar en pantalla.
- **Modales con entrada cinematográfica y backdrop blur**:
  Añade `class="nds-magic-dialog"` al `<dialog>` y aplica `.nds-swap-in` al contenido interno al navegar con Anterior/Siguiente.
- **Accesibilidad garantizada**: todas las animaciones se desactivan automáticamente con `@media (prefers-reduced-motion: reduce)` y todo permanece visible si JS no se ejecuta.
