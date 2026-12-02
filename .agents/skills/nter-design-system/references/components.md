# Componentes del Nter Design System

Marcado de referencia para `assets/nter-components.css` y `assets/nter-components.js`. Cada sección resume las reglas de la guía (págs. 14-87) y da el HTML mínimo. Las cifras y textos de los ejemplos son de las maquetas de la guía: no son datos reales de la empresa. Copia el marcado y cambia el contenido; no inventes clases nuevas para cosas que ya existen aquí.

Iconos: SVG en línea con `class="nds-icon"` (trazo `currentColor`, extremos rectos). Flecha estándar:
`<svg class="nds-icon nds-btn__icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6"/></svg>`
Chevron: `<path d="M6 9l6 6 6-6"/>` · Filtro: `<path d="M4 7h16M7 12h10M10 17h4"/>` · Check: `<path d="M5 12l5 5 9-10"/>` · Cerrar: `<path d="M6 6l12 12M18 6L6 18"/>`

## Índice
1. [Botones](#1-botones) · 2. [Header y mega menú](#2-header-y-mega-menú) · 3. [Heading](#3-heading) · 4. [Text link](#4-text-link) · 5. [Acordeón](#5-acordeón) · 6. [Paginación](#6-paginación) · 7. [Key facts](#7-key-facts) · 8. [Tabla](#8-tabla) · 9. [Input](#9-input) · 10. [Toggle, checkbox, radio](#10-toggle-checkbox-radio) · 11. [Tabs](#11-tabs) · 12. [Badge y filter tags](#12-badge-y-filter-tags) · 12.1 [Desplegable de filtros](#121-desplegable-de-filtros) · 13. [Filter bar](#13-filter-bar) · 14. [Breadcrumbs](#14-breadcrumbs) · 15. [Slider dots](#15-slider-dots) · 16. [Bullet card (texto)](#16-bullet-card-texto) · 17. [Bullet card (texto e imagen)](#17-bullet-card-texto-e-imagen) · 18. [Blog post](#18-blog-post) · 18.1 [Tarjeta de contenido](#181-tarjeta-de-contenido-listados) · 19. [Alertas, footer y huecos](#19-alertas-footer-y-huecos)

---

## 1. Botones

Variantes: **primario** (sólido oscuro), **secundario** (contorno), **terciario** (texto/ghost) y sólidos de color (blue, red, orange). Estados: normal, hover, active, disabled, con icono. Siempre `inline-flex` + `align-items:center`, `gap` 8px, `border: 1px solid transparent` preventivo, radio 0. La flecha se desplaza `translateX(4px)` en hover. Contorno → se rellena en hover.

```html
<a class="nds-btn nds-btn--primary" href="#">Ver soluciones
  <svg class="nds-icon nds-btn__icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6"/></svg></a>
<button class="nds-btn nds-btn--outline">Ver soluciones <svg …/></button>
<a class="nds-btn nds-btn--ghost" href="#">Ver soluciones <svg …/></a>
<button class="nds-btn nds-btn--blue">Solicitar demo</button>
<button class="nds-btn nds-btn--orange">Descargar informe</button>   <!-- texto oscuro, nunca blanco -->
<button class="nds-btn nds-btn--red">Inscribirme</button>
<button class="nds-btn nds-btn--danger">Eliminar</button>          <!-- acción destructiva -->
<button class="nds-btn nds-btn--primary" disabled>No disponible</button>
```
Tamaños: `nds-btn--sm`, `nds-btn--lg`. En fondo Dark: `nds-btn--inverse`.

## 2. Header y mega menú

En móvil (≤ 480px) la búsqueda (`nds-header__search`) se oculta: ofrécela dentro del menú si hace falta. Tres zonas con `justify-content: space-between`: logo · navegación (texto + chevron) · herramientas (botón outline "Contacto", búsqueda, divisor, idioma). El mega menú va en `position:absolute` bajo el header, aparece con opacidad + desplazamiento y tiene 3 columnas: navegación secundaria (fondo base), terciaria (fondo neutro `gray-100`) y tarjeta destacada (imagen + ghost link + texto). El chevron rota 180° al abrir. En móvil, hamburguesa.

```html
<header class="nds-header">
  <div class="nds-container nds-header__bar">
    <a class="nds-logo" href="/"><img src="img/logos/nter-color-on-light.svg" alt="Nter"></a>
    <nav aria-label="Principal">
      <ul class="nds-header__nav">
        <li><button class="nds-header__link" aria-expanded="false" data-megamenu="mm-quienes">Quiénes somos
          <svg class="nds-icon nds-header__chevron" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></button></li>
        <li><a class="nds-header__link" href="#">Insights</a></li>
      </ul>
    </nav>
    <div class="nds-header__tools">
      <a class="nds-btn nds-btn--outline nds-btn--sm" href="#">Contacto</a>
      <button class="nds-icon-btn nds-header__search" aria-label="Buscar"><svg class="nds-icon" viewBox="0 0 24 24"><path d="M10 4a6 6 0 1 0 0 12 6 6 0 0 0 0-12zM20 20l-5.5-5.5"/></svg></button>
      <span class="nds-header__divider" aria-hidden="true"></span>
      <button class="nds-icon-btn" aria-label="Idioma">ES</button>
      <button class="nds-icon-btn nds-header__menu-toggle" aria-label="Menú" aria-expanded="false"><svg class="nds-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg></button>
    </div>
  </div>
  <div class="nds-megamenu" id="mm-quienes">
    <div class="nds-megamenu__col">
      <button class="nds-megamenu__item is-active" data-panel="proposito">Propósito y valores</button>
      <button class="nds-megamenu__item" data-panel="equipo">Nuestro equipo</button>
    </div>
    <div class="nds-megamenu__col nds-megamenu__col--secondary">
      <div data-panel-content="proposito"><a class="nds-megamenu__item" href="#">En qué creemos</a></div>
      <div data-panel-content="equipo" hidden><a class="nds-megamenu__item" href="#">Dirección</a></div>
    </div>
    <div class="nds-megamenu__col nds-megamenu__feature">
      <img src="…" alt="…"><a class="nds-btn nds-btn--ghost-blue" href="#">Sobre nosotros <svg …/></a>
      <p class="nds-caption">¡Te invitamos a ser parte de nuestra comunidad!</p>
    </div>
  </div>
</header>
```

## 3. Heading

Envoltura de la introducción de página. Submódulos: breadcrumbs, antetítulo (`nds-eyebrow`, mayúsculas bold con tracking, color red), título (el mayor de la jerarquía, peso light), párrafo con `max-width` y área de acciones (`inline-flex; gap 8px`). Variantes: **herramientas** (título izq. + controles der., para listados), **contenido dividido** (der. 40-50 % con texto largo + botón, para heros), **simple** (migas + título gigante). En móvil pasa a columna.

```html
<!-- Contenido dividido -->
<!-- Titular gigante (Display, peso Light): añade nds-display al título → <h1 class="nds-heading__title nds-display"> -->
<section class="nds-heading nds-heading--split">
  <div class="nds-heading__group">
    <span class="nds-eyebrow">Cómo ayudamos a nuestros clientes</span>
    <h1 class="nds-heading__title">Servicios</h1>
  </div>
  <div class="nds-heading__group">
    <p class="nds-heading__text">Colaboramos con clientes y partners…</p>
    <div class="nds-heading__actions"><a class="nds-btn nds-btn--primary" href="#">Ver soluciones <svg …/></a></div>
  </div>
</section>
<!-- Herramientas -->
<section class="nds-heading">
  <div class="nds-heading__group"><h2 class="nds-heading__title">Insights</h2>
    <p class="nds-heading__subtitle">Conoce nuestros análisis prácticos sobre desafíos clave</p></div>
  <div class="nds-heading__actions">…filter bar o flechas de paginación…</div>
</section>
<!-- Simple -->
<section class="nds-heading nds-heading--simple"><div class="nds-heading__group">
  <nav class="nds-breadcrumbs" aria-label="breadcrumb">…</nav><h1 class="nds-heading__title">Stories</h1></div></section>
```

## 4. Text link

Hasta tres piezas: viñeta cuadrada (gris → naranja en hover/activo), etiqueta y flecha (oculta → visible). Hover/activo añade fondo `gray-100` con esquinas rectas. Variante **bloque/menú** (más grande, viñeta siempre) y **en línea/discreta** (pequeña, subrayado en hover).

```html
<a class="nds-link nds-link--block" href="#"><span class="nds-link__bullet"></span>
  <span class="nds-link__label">Alcance global</span>
  <svg class="nds-icon nds-link__arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6"/></svg></a>
<a class="nds-link nds-link--inline" href="#">Alcance global</a>
```

## 5. Acordeón

Pila vertical; cada ítem = disparador (numerador naranja + título) y panel gris expandible con título grande light, texto con `max-width`, flecha a la derecha e imagen opcional que rompe el margen (`top:-40px; right:10%; rotate`). Transición con `grid-template-rows 0fr→1fr`. Solo uno abierto a la vez (JS).

```html
<div class="nds-accordion">
  <div class="nds-accordion__item is-open">
    <button class="nds-accordion__trigger" aria-expanded="true">
      <span class="nds-accordion__number">01</span><span class="nds-accordion__title">Financial Services</span></button>
    <div class="nds-accordion__panel"><div class="nds-accordion__panel-inner">
      <a class="nds-accordion__body" href="#">
        <div><p class="nds-accordion__body-title">Financial Services</p>
          <p class="nds-accordion__body-text">Soluciones end to end de negocio…</p></div>
        <svg class="nds-icon nds-accordion__arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6"/></svg>
        <img class="nds-accordion__media" src="…" alt="">
      </a></div></div>
  </div>
</div>
```

## 6. Paginación

`<nav aria-label="pagination">` + `<ul>`. Con enlaces (`<a href="?p=2">`) si cada página es una URL; con `<button>` si la paginación es en cliente (mismas clases, `aria-current="page"` en la activa); ítems de 40×40 (compacta 32×32), gap 4px. Activo: borde 1px azul + texto azul, radio 0. Hover: fondo gris tenue. Flechas deshabilitadas: `opacity:.5; cursor:not-allowed`. Elipsis no interactiva.

```html
<nav class="nds-pagination" aria-label="pagination"><ul>
  <li><button class="nds-pagination__item" aria-label="Anterior" disabled>‹</button></li>
  <li><a class="nds-pagination__item" href="?p=1">1</a></li>
  <li><a class="nds-pagination__item" href="?p=3" aria-current="page">3</a></li>
  <li><span class="nds-pagination__item nds-pagination__ellipsis">…</span></li>
  <li><a class="nds-pagination__item" href="?p=15">15</a></li>
  <li><a class="nds-pagination__item" href="?p=4" aria-label="Siguiente">›</a></li>
</ul></nav>
```

## 7. Key facts

Tarjetas dentro de `grid`. **Métrica** (outline azul o gris, número gigante light azul + etiqueta), **narrativa** (fondo gris, sin borde, número decorativo a la derecha, antetítulo red, título, texto) y **multimedia** (imagen 100 % con `aspect-ratio` + bloque narrativo). Número con `clamp(3rem, 5vw, 5rem)`. Nunca bold en números gigantes. En móvil, una columna.

```html
<div class="nds-facts">
  <div class="nds-fact nds-fact--metric"><span class="nds-fact__number">+5.000</span><span class="nds-fact__label">Empleados en 5 países</span></div>
  <div class="nds-fact nds-fact--narrative">
    <span class="nds-fact__number">1</span><span class="nds-eyebrow">Inconformismo de verdad</span>
    <h3 class="nds-fact__title">Nacimos para hacer las cosas de otra manera</h3>
    <p class="nds-fact__text">Nos obsesiona dar una vuelta más…</p></div>
  <div class="nds-fact nds-fact--media"><img src="…" alt="…">
    <div class="nds-fact__content"><span class="nds-fact__number">4</span><span class="nds-eyebrow">…</span>
      <h3 class="nds-fact__title">…</h3><p class="nds-fact__text">…</p></div></div>
</div>
```

## 8. Tabla

Semántica nativa (`table/thead/tbody/th/td`), `width:100%`, `border-collapse:collapse`, contenedor gris con padding. Cabecera bold con `border-bottom: 2px solid` Black. Primera columna a la izquierda; datos centrados. Celdas `16px 24px`. Cebra: filas impares blancas. Checks propios (cuadro naranja con ✓ / cuadro gris vacío). Móvil: ocultar columnas secundarias (`nds-hide-mobile`) o scroll interno; variante `nds-table--compact` con líneas finas.

```html
<div class="nds-table-wrap"><table class="nds-table">
  <thead><tr><th scope="col"><span class="nds-sr-only">Característica</span></th><th scope="col">RaaS</th><th scope="col">SaaS</th><th scope="col" class="nds-hide-mobile">On-Premise</th></tr></thead>
  <tbody>
    <tr><td>Implantación e instalación</td><td><span class="nds-check nds-check--on" role="img" aria-label="Incluido"></span></td>
      <td><span class="nds-check" role="img" aria-label="No incluido"></span></td><td class="nds-hide-mobile">…</td></tr>
  </tbody></table></div>
```

## 9. Input

Wrapper en columna; caja con borde 1px gris, radio 0, label **dentro** arriba a la izquierda (micro), `<input>` sin borde ni fondo, iconos opcionales y helper text fuera (`margin-top:4px`). Estados: Default (gris), Focus (`:focus-within`, borde y label azul), Filled (borde y label oscuros), Error (borde, label y helper en rojo error), Validated (verde + icono ✓ a la derecha).

```html
<div class="nds-field">                                         <!-- añade is-error / is-valid -->
  <div class="nds-field__box">
    <label class="nds-field__label" for="email">Email</label>
    <input class="nds-field__input" id="email" type="email" placeholder="nombre@empresa.com">
    <svg class="nds-icon nds-field__status" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12l5 5 9-10"/></svg>
  </div>
  <p class="nds-field__helper">Usaremos este email para responderte</p>
</div>
```
**Subida de archivo** (derivado): misma caja con el nombre del archivo y un botón outline.
```html
<div class="nds-field nds-file">
  <div class="nds-field__box">
    <span class="nds-field__label">Currículum (PDF, máx. 5 MB)</span>
    <span class="nds-file__name">Ningún archivo seleccionado</span>
    <input type="file" id="cv" accept=".pdf,.doc,.docx">
    <label for="cv" class="nds-btn nds-btn--outline nds-btn--sm">Adjuntar</label>
  </div>
</div>
```
**Grupo de opciones** (radios o checkboxes) con leyenda y error: `fieldset.nds-fieldset` (+ `is-error`).
```html
<fieldset class="nds-fieldset is-error">
  <legend class="nds-fieldset__legend">Área de interés</legend>
  <div class="nds-fieldset__options">
    <label class="nds-radio"><input type="radio" name="area" value="data"><span class="nds-radio__control"></span>Data</label>
    <label class="nds-radio"><input type="radio" name="area" value="tech"><span class="nds-radio__control"></span>Tecnología</label>
  </div>
  <p class="nds-fieldset__helper">Elige un área</p>
</fieldset>
```
Checkbox suelto obligatorio sin marcar: `<label class="nds-checkbox is-error">` seguido de `<p class="nds-field__helper">` (el helper hermano se pone rojo solo).

**Select** dentro de la caja de campo, con chevron:
```html
<div class="nds-field">
  <div class="nds-field__box">
    <label class="nds-field__label" for="sector">Sector</label>
    <select class="nds-select" id="sector"><option value="">Elige un sector</option><option>Banca</option></select>
    <svg class="nds-icon nds-field__chevron" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>
  </div>
</div>
```
El JS marca `is-filled` en el select al elegir una opción.

Con icono izquierdo: añade `nds-field--left-icon` y un `<svg class="nds-icon nds-field__icon">` antes del label. Para `<select>` usa `class="nds-select"` dentro de la caja; para `<textarea>`, `class="nds-field__input"`.

## 10. Toggle, checkbox, radio

Todos: `<label>` envolvente `inline-flex` con `cursor:pointer`, input nativo oculto pero accesible, variantes `label+right` (por defecto), `--label-left`, `--spread` y con descripción.

- **Toggle**: track píldora (`99px`) y thumb circular (`50%`) — las **únicas** formas curvas del sistema junto al radio. Off: track gris claro, thumb gris oscuro con ×. On: track azul claro, thumb azul con ✓. `transition: all .2s ease-in-out`. Disabled: `opacity:.5`.
- **Checkbox**: caja 16px **recta**, borde gris; marcado → fondo y borde azul, ✓ blanco.
- **Radio**: círculo 16px; marcado → borde azul + punto interior azul de 8px que crece con `scale`.

El `<input>` debe ir **inmediatamente antes** de la pista/caja/círculo (el CSS usa `input:checked + …`). El texto va después; para ponerlo delante usa `--label-left`, no muevas el texto entre ambos.

```html
<label class="nds-toggle"><input type="checkbox" role="switch"><span class="nds-toggle__track"><span class="nds-toggle__thumb"></span></span>Recibir novedades</label>
<label class="nds-checkbox"><input type="checkbox"><span class="nds-checkbox__box"></span>Acepto la política de privacidad</label>
<label class="nds-checkbox nds-checkbox--description"><input type="checkbox"><span class="nds-checkbox__box"></span>
  <span class="nds-control__text">Newsletter<span class="nds-control__description">Un email al mes</span></span></label>
<label class="nds-radio"><input type="radio" name="tipo" value="pyme"><span class="nds-radio__control"></span>Pyme</label>
```

## 11. Tabs

`Tablist` flex con línea base gris fina; `Tab` = `<button>` transparente. Inactivo: peso 400, gris. Activo: bold, oscuro, `border-bottom: 2px` del color temático y viñeta cuadrada del mismo color (naranja por defecto; `nds-tab--blue`, `--red`). Un solo panel visible; panel gris con padding y rejilla de 2 columnas (texto con lista dividida + imagen). Móvil: scroll horizontal sin saltos y panel en una columna.

```html
<div class="nds-tabs">
  <div class="nds-tabs__list" role="tablist">
    <button class="nds-tab" role="tab" id="t1" aria-selected="true" aria-controls="p1">Alcance global</button>
    <button class="nds-tab nds-tab--red" role="tab" id="t2" aria-selected="false" aria-controls="p2" tabindex="-1">Compromiso local</button>
    <button class="nds-tab nds-tab--blue" role="tab" id="t3" aria-selected="false" aria-controls="p3" tabindex="-1">Dejando huella</button>
  </div>
  <div class="nds-tabs__panel" role="tabpanel" id="p1" aria-labelledby="t1">
    <div class="nds-tabs__panel-grid"><div><h3 class="nds-h4">Más de 2000 personas en 18 países</h3>
      <ul class="nds-divided-list"><li>España</li><li>UK</li></ul></div><img src="…" alt="…"></div></div>
  <div class="nds-tabs__panel" role="tabpanel" id="p2" aria-labelledby="t2" hidden>…</div>
</div>
```

## 12. Badge y filter tags

Badge: `inline-flex`, radio 0, padding `4px 8px`, micro, `nowrap`. **Sólida** (alta jerarquía; texto blanco sobre blue/red/dark, **oscuro sobre orange**), **sutil** (fondo gris casi blanco + texto azul), **removible** (sutil + `<button>` ×). Semánticas para estados: `--success`, `--warning`, `--error`, `--info`, `--neutral`.

Filter tags: contenedor `flex-wrap` con gap 8px, etiqueta "Filtros activos:" en micro gris, tags removibles; al quitarlos salen con `opacity:0; scale(.9)` en 0,2 s (JS emite `nds:remove`).

```html
<span class="nds-badge nds-badge--solid-orange">Banking</span>
<span class="nds-badge nds-badge--subtle">Banking</span>
<span class="nds-badge nds-badge--success">Pagado</span>
<div class="nds-filter-tags"><span class="nds-filter-tags__label">Filtros activos:</span>
  <span class="nds-badge nds-badge--subtle nds-badge--dismissible" data-value="banking">Banking
    <button class="nds-badge__remove" aria-label="Quitar filtro Banking">×</button></span></div>
```

## 12.1 Desplegable de filtros

Elegir una `nds-dropdown__option` cierra el panel (ordenación); marcar checkboxes lo deja abierto (filtros). Los clics dentro del panel siguen llegando a tus propios manejadores (el JS no corta la propagación). Panel bajo el disparador: blanco, borde `gray-200`, `--shadow-md`, radio 0. Contiene checkboxes (`nds-checkbox`) para filtrar u opciones (`nds-dropdown__option`) para ordenar. El JS abre y cierra según `aria-controls`, cierra con clic fuera o Escape y deja uno abierto como máximo.

```html
<div class="nds-dropdown">
  <button class="nds-filter-btn" aria-expanded="false" aria-controls="dd-area">Filtrar por área <svg …filtro…/></button>
  <div class="nds-dropdown__panel" id="dd-area" hidden>
    <label class="nds-checkbox"><input type="checkbox" value="banking"><span class="nds-checkbox__box"></span>Banking</label>
  </div>
</div>
```

## 13. Filter bar

Fila `flex-wrap` con gap 16px de botones `inline-flex; justify-content: space-between` (texto izq., icono der.), padding `8px 16px`, radio 0, texto azul regular. **Sólida/subrayada** (fondo gris, borde inferior 2px azul) para filtros; **contorno** (borde 1px azul) para ordenación. Icono de filtro (líneas decrecientes) o chevron (rota 180° con `aria-expanded`). Compacta: `nds-filter-btn--sm`.

```html
<div class="nds-filter-bar">
  <button class="nds-filter-btn" aria-expanded="false">Filtrar por área
    <svg class="nds-icon nds-filter-btn__icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M7 12h10M10 17h4"/></svg></button>
  <button class="nds-filter-btn nds-filter-btn--outline" aria-expanded="false">Ordenar por
    <svg class="nds-icon nds-filter-btn__icon nds-filter-btn__icon--chevron" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></button>
</div>
```

## 14. Breadcrumbs

`<nav aria-label="breadcrumb">` + `<ol>` flex-wrap sin estilos de lista; enlaces micro en azul sin subrayado (subrayado en hover/focus); separador `/` inyectado con `::after` (margen 8px, gris); nivel actual oscuro, `aria-current="page"`, `cursor:default`.

```html
<nav class="nds-breadcrumbs" aria-label="breadcrumb"><ol>
  <li><a href="/">Home</a></li><li><a href="/insights">Insights</a></li><li><span aria-current="page">Finanzas</span></li>
</ol></nav>
```

## 15. Slider dots

Líneas rectangulares de 2-3px de alto, larga (32px) o corta (`nds-dots--short`, 16px), gap 8px. Tema claro: Black; sobre imagen oscura: `nds-dots--on-dark` (blanco). Inactivo `opacity .3`, hover `.6`, activo `1`, transición 0,3 s.

```html
<div class="nds-dots" role="tablist" aria-label="Diapositivas">
  <button class="nds-dot" role="tab" aria-selected="true" aria-label="Diapositiva 1"></button>
  <button class="nds-dot" role="tab" aria-selected="false" aria-label="Diapositiva 2"></button>
</div>
```

## 16. Bullet card (texto)

Tarjeta blanca con borde gris tenue; cabecera (icono + título bold, padding `16px 24px`); lista reseteada con viñeta propia `::before` (guion `-` o cuadrado `■` gris). Variantes: **cabecera bloque** (fondo azul claro), **lista dividida** (borde inferior por ítem, sin el último), **multicolumna** (grid 2 columnas → 1 en móvil).

```html
<article class="nds-list-card nds-list-card--header-block">
  <header class="nds-list-card__header"><svg class="nds-icon nds-list-card__icon" …/><h3>Estratégico</h3></header>
  <p class="nds-list-card__intro">Acompañamos a las áreas financieras…</p>
  <ul class="nds-bullets nds-bullets--columns"><li>Modelo de gobierno</li><li>Planes directores</li></ul>
</article>
```

## 17. Bullet card (texto e imagen)

Tres franjas sin huecos: cabecera azul (gradiente de marca, texto blanco: numerador + título), imagen al 100 % con `aspect-ratio` + `object-fit: cover`, cuerpo blanco con párrafo (`line-height 1.5`) y lista de guiones. Ancho fluido; en móvil, grid a una columna y padding 16px.

```html
<article class="nds-media-card">
  <header class="nds-media-card__header"><span class="nds-media-card__number">01</span><h3 class="nds-media-card__title">Finance &amp; Accounting</h3></header>
  <img class="nds-media-card__image" src="…" alt="…">
  <div class="nds-media-card__body"><p>Acompañamos a las áreas financieras…</p>
    <ul class="nds-bullets"><li>Planning &amp; Budgeting</li><li>Eficiencia operativa</li></ul></div>
</article>
```

## 18. Blog post

Bloques fluidos (`width:100%`) para el cuerpo del artículo o la barra lateral; el tamaño de fuente, iconos y padding no cambian al estrecharse.

```html
<ol class="nds-toc"><li><a href="#s1" class="is-active"><span class="nds-toc__num">01</span>¿Por qué Shopify?</a></li>
  <li><a href="#s2"><span class="nds-toc__num">02</span>¿Qué aporta este acuerdo?</a></li></ol>

<ul class="nds-share"><li><a href="#"><svg class="nds-icon nds-share__icon" …/>LinkedIn</a></li><li><a href="#">…Email</a></li></ul>

<aside class="nds-highlight"><span class="nds-highlight__eyebrow">El enfoque</span>
  <p class="nds-highlight__text">Partiendo de la definición de los procesos…</p></aside>

<aside class="nds-list-block"><p class="nds-list-block__title">End-to-End</p>
  <ul class="nds-bullets nds-bullets--dash"><li>Definición de procesos</li><li>Diseño de UX</li></ul></aside>
```

## 18.1 Tarjeta de contenido (listados)

Para insights, noticias o casos. Se deriva de Key Facts y Bullet card: imagen a sangre en 16:9, badge de categoría, meta en micro, título H4 en Sora y ghost link con flecha al pie. Va en `nds-card-grid` (3 → 2 → 1 columnas).

```html
<div class="nds-card-grid">
  <article class="nds-card">
    <img class="nds-card__media" src="…" alt="…">          <!-- sin foto: <div class="nds-img-placeholder" role="presentation"></div> -->
    <div class="nds-card__body">
      <span><span class="nds-badge nds-badge--subtle">Banking</span></span>
      <p class="nds-card__meta">12 oct 2026 · 5 min</p>
      <h3 class="nds-card__title">Cómo medir el ROI de un data lake</h3>
      <p class="nds-card__text">Resumen breve…</p>
      <div class="nds-card__footer"><a class="nds-btn nds-btn--ghost-blue" href="#">Leer más <svg …flecha…/></a></div>
    </div>
  </article>
</div>
```

## 19. Alertas, footer y huecos

No están dibujados en la guía, pero se derivan de sus reglas de color: Light es el fondo de la alerta, Normal el acento y Dark se usa en footers.

```html
<div class="nds-alert nds-alert--success" role="status">Guardado correctamente.</div>
<div class="nds-alert nds-alert--error" role="alert" hidden>No hemos podido enviar el formulario.</div>

<footer class="nds-footer"><div class="nds-container">
  <div class="nds-footer__grid">
    <div><a class="nds-logo nds-logo--large" href="/"><img src="img/logos/nter-color-on-dark.svg" alt="Nter"></a><p>Consultoría de negocio y tecnología.</p></div>
    <div><h4>Qué hacemos</h4><ul class="nds-footer__list"><li><a href="#">Data Strategy</a></li></ul></div>
    <div><h4>Compañía</h4><ul class="nds-footer__list">…</ul></div>
    <div><h4>Legal</h4><ul class="nds-footer__list">…</ul></div>
  </div>
  <div class="nds-footer__bottom nds-footer__bottom-row"><span>© 2026 Nter</span><span>…</span></div>
</div></footer>
```

Logos de Nter: `assets/logos/` (ver la tabla del SKILL.md). Para una submarca sin archivo, usa `<span class="nds-logo-placeholder">Logo Nfq</span>` (nunca un `<img>` roto ni una imitación). Sin fotografía, usa `<div class="nds-img-placeholder" role="presentation"></div>`. Los dos son huecos de desarrollo que se sustituyen después.
