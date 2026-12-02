---
name: nter-design-system
description: 'Nter Design System — identidad visual oficial de Nter (NWorld, Nfq, Nforce): logos SVG/PNG, paleta Light/Normal/Dark con hover/active, tipografía Sora + Instrument Sans, geometría de ángulo recto (radius 0), 20 componentes CSS/JS (clases nds-) y validador check_brand.js. Úsalo como estilo seleccionado desde generador-entregables o cuando el usuario pida explícitamente el estilo Nter, "corporativo", "de la empresa", o el archivo ya use tokens nter-tokens.css / nds-. NO lo apliques si el usuario eligió otro estilo del registro styles/registry.json.'
metadata:
  version: "1.1.0"
  category: "design-system"
  author: "David Torres Lopez"
  style_id: "nter"
---

# Nter Design System

Este skill traslada la guía técnica oficial ("Nter Design System: guía técnica") a cualquier proyecto. La guía define un sistema compartido por las marcas NWorld, Nfq, Nter y Nforce. Su carácter se resume en **pragmatismo elegante**: interfaces funcionales que transmiten solidez corporativa, confianza tecnológica y una jerarquía de información impecable.

**Cuándo aplicarlo:** cuando el usuario elija el estilo `nter` (directamente o a través de `generador-entregables`) o pida un entregable corporativo de Nter/NWorld/Nfq/Nforce. Una vez seleccionado, aplícalo a todo lo visual sin mezclar estilos por defecto del navegador ni esquinas redondeadas. Si el usuario eligió otro estilo en `styles/registry.json`, **no** apliques esta skill.

## Los cuatro pilares (el porqué de cada regla)

1. **Geometría estricta y ortogonal.** Líneas rectas y ángulos perfectos: `border-radius: 0` en tarjetas, botones, inputs, tablas, badges, acordeones, tabs, imágenes… Proyecta precisión y rigor. **Únicas excepciones**: el radio button (círculo `50%`) y el toggle (track `99px` y thumb `50%`).
2. **Cromatismo funcional y sistémico.** El color comunica estados, no decora. Primarios Blue, Orange, Red en tres niveles (Light, Normal, Dark), cada uno con su `:hover` y `:active` ya definidos. Fondo blanco puro y oscuro **Grey Black `#100D25`** (violáceo) en lugar de negro puro.
3. **Contraste tipográfico dinámico.** Ritmo por contraste extremo: números y titulares gigantes en peso **Light (300)** frente a micro-tipografía en **mayúsculas y bold** con tracking para categorizar.
4. **Modularidad y espacios abiertos.** Espacio en blanco generoso; bloques delimitados por bordes grises sutiles o sombras controladas, cada uno con espacio para respirar.

## Reglas obligatorias y prohibidas

| Haz | No hagas |
|---|---|
| Radio 0 en todo componente estructural e interactivo | Redondear botones, tarjetas o contenedores (50 % / 99px solo radio y toggle) |
| Normal para acciones principales, Light para fondos sutiles/inactivos, Dark para máxima jerarquía (cabeceras pesadas, footers, texto de marca) | Inventar colores u opacidades intermedias para hover: usa el token `-hover`/`-active` exacto |
| Texto Black `#100D25` sobre fondos Light; texto blanco sobre Dark y sobre Blue/Red Normal | Texto blanco sobre **Orange Normal** o **Yellow Normal** (usa siempre texto oscuro) |
| Light 300 en números gigantes (Display/Key Facts); Regular en cuerpo; Medium/Bold en micro-tipografía e interactivos | Bold o Black en tamaños masivos |
| Interlineado 1.5 en cuerpo, 1.1–1.2 en titulares | Micro-tipografía en mayúsculas sin `letter-spacing` (usa `0.08em`) |
| Feedback en `:hover`, `:active`, `:focus` (y `:focus-visible` visible) | Componentes estáticos: siempre `transition: all 0.2s ease-in-out` en botones, acordeones, toggles, dots… |
| Negro de marca `#100D25` | `#000000` |

## Color

Fuente única de verdad: `assets/tokens.json` (y su versión CSS `assets/nter-tokens.css`). Nombre del token: `--color-{familia}-{estado}`.

| Estado | `blue` (primario) | `orange` (primario) | `red` (primario) | `success` (green) | `error` (red) | `warning` (yellow) |
|---|---|---|---|---|---|---|
| light | `#E9F2FF` | `#FFF0EC` | `#FFEEF2` | `#E6F6F4` | `#FFEEEE` | `#FFFBE9` |
| light-hover | `#B7D7FF` | `#FFD0C2` | `#FFC8D5` | `#D9F2EF` | `#FFC8C9` | `#FFF1B7` |
| light-active | `#559FFF` | `#FC8F6C` | `#FF7B9B` | `#B0E4DD` | `#FF7B7D` | `#FFE055` |
| **normal** | **`#217BEE`** | **`#EC683E`** | **`#D13B5F`** | **`#00A991`** | **`#D13B3E`** | **`#EED321`** |
| normal-hover | `#1063CC` | `#CA512B` | `#AF2849` | `#009883` | `#AF282A` | `#CCA610` |
| normal-active | `#034DAA` | `#A83D1B` | `#8D1935` | `#008774` | `#8D191B` | `#AA8603` |
| dark | `#003C88` | `#862B0F` | `#6B0D24` | `#007F6D` | `#6B0D0F` | `#886B00` |
| dark-hover | `#002D66` | `#641D06` | `#490516` | `#006557` | `#490506` | `#664400` |
| dark-active | `#001E44` | `#421000` | `#2F030E` | `#004C41` | `#2F0304` | `#443000` |

**Escala de grises** (`--color-gray-*`): `50 #F4F4F7` fondo general, tarjetas y cebra · `100 #E5E5E9` superficies, fondos de tarjeta · `200 #C9C9C9` bordes en reposo, divisores, fondos disabled · `300 #9B9B9B` divisores secundarios, elipsis · `400 #676767` placeholder, iconos secundarios, texto secundario · `450 #484848` texto secundario de inputs · `500 #22212C` helper text, descripciones · `600 #191821` subtítulos, navegación secundaria · `black #100D25` H1–H6 y cuerpo · `white #FFFFFF` fondos de inputs y tarjetas, texto sobre Dark.

**Cómo elegir:**
- Primarios: guían la navegación y la marca. Blue Normal = color de acento principal (focus, enlaces, checkbox/radio/toggle activos, paginación activa, filtros). Orange = viñetas y numeradores activos (text link, acordeón, tabs, checks de tabla). Red Normal = antetítulos/kickers.
- Secundarios: **solo semánticos**. Green = éxito (validación ✓, "Guardado correctamente"); Red = destructivo y error (botón borrar, ×, validación fallida); Yellow = advertencia y estados pendientes. Su Light es el fondo de la alerta correspondiente.
- No confundas el red primario (`#D13B5F`, marca, magenta) con el red de error (`#D13B3E`).
- Gradiente de marca permitido: Blue Normal → Blue Light/blanco (barras de acento, banners de tarjeta, portadas).
- Sombras: solo sutiles y con `rgba(16, 13, 37, …)` (`--shadow-sm|md|lg`).

### Contraste real (medido con la fórmula WCAG 2.x)

Las fichas de color del PDF muestran ratios que no siempre coinciden con el cálculo. Los reales son:

| Par | Ratio | Resultado |
|---|---|---|
| Blanco sobre Blue Normal `#217BEE` | 4,09 | Solo AA texto grande (la ficha dice 7,00) |
| Blanco sobre Blue Normal:hover `#1063CC` | 5,71 | AA |
| Blanco sobre Red Normal `#D13B5F` | 4,66 | AA |
| Black sobre Orange Normal `#EC683E` | 5,98 | AA (blanco: 3,17, suspende) |
| Black sobre Yellow Normal `#EED321` | 12,63 | AAA (blanco: 1,50) |
| Blanco sobre Green Normal `#00A991` | 2,96 | Suspende: texto verde → `success-dark` `#007F6D` (4,93) |
| Blue Normal sobre `gray-50` | 3,73 | Solo texto grande |
| `gray-400` sobre blanco | 5,66 | AA (texto secundario mínimo) |

El skill aplica la guía tal cual por defecto. **No actives el modo AA por tu cuenta**: es una decisión de marca. Actívalo solo si el usuario lo pide o si el proyecto debe cumplir WCAG AA estricto (por ejemplo, servicios sujetos al Acta Europea de Accesibilidad). Se activa con `<html data-a11y="aa">`, y entonces `nter-tokens.css` sustituye el azul usado como fondo de texto y como texto pequeño por el `normal-hover` del mismo bloque, sin salir de la paleta. Cuando entregues algo público, menciona en una frase que el modo existe.

## Tipografía

| Rol | Familia | Tamaño | Peso | Interlineado |
|---|---|---|---|---|
| Display / Key Facts | Sora | 4.5rem (72px), fluido `clamp(3rem, 5vw, 4.5rem)` | **300** | 1.1 |
| H1 | Sora | 2.75rem (44px) | 300–400 | 1.2 |
| H2 | Sora | 2rem (32px) | 300–400 | 1.2 |
| H3 | Sora | 1.5rem (24px) | 500 | 1.2 |
| H4 | Sora | 1.25rem (20px)* | 700 | 1.2 |
| Body-lg | Instrument Sans | 1.125rem (18px)* | 400–500 | 1.5 |
| Body | Instrument Sans | 1rem (16px) | 400 | 1.5 |
| UI (botones, inputs, filtros) | Instrument Sans | 0.875rem (14px) | 400–500 | 1.5 |
| Micro / caption (antetítulos, helper, badges) | Instrument Sans | 0.75rem (12px) | 400 · **700 + uppercase + 0.08em** en kickers | 1.5 |

\* Valores derivados: la guía no fija H4 ni body-lg. Pesos disponibles: 300, 400, 500 y 700. Respaldo: Inter y después `system-ui`. El enlace de Google Fonts está en `references/frameworks.md`. Un mismo tamaño puede jugar con el peso (light/regular/bold) para dar énfasis sin agrandar el contenedor.

## Espaciado, geometría y movimiento

- Espaciado: `xs 4` · `sm 8` · `md 12` · `lg 16` · `xl 24` · `xxl 32` · `huge 48` px (`--spacing-*`). Gaps internos de 8–12px, padding de tarjetas de 24–32px, celdas de tabla `16px 24px` y badges `4px 8px`.
- Radios: `--radius-none: 0` (todo), `--radius-circle: 50%` (solo radio y thumb del toggle), `--radius-pill: 99px` (solo track del toggle).
- Transición estándar: `--transition-smooth: all 0.2s ease-in-out`. Paneles: `max-height`/`grid-template-rows` 0,3 s. La flecha de los CTA se desplaza `translateX(4px)` en hover y los chevrons rotan 180° al abrir.
- Responsive: punto de corte en 768px. En móvil, el flex pasa a columna, los grids a una columna, los tabs y migas largas hacen scroll horizontal y los paddings bajan de 24px a 16px.
- Iconos: lineales de trazo fino, con terminaciones y uniones rectas (`stroke-linecap: square; stroke-linejoin: miter`). Viñetas: cuadrado `■` o guion `-`/`—`, nunca círculos.

## Logo

Los logos oficiales de **Nter** están en `assets/logos/`. Cópialos al proyecto (por ejemplo a `img/logos/`) y enlázalos; nunca los redibujes, recolorees, deformes ni imites con texto o CSS. Usa SVG en web y PNG en email y Office.

| Archivo | Cuándo |
|---|---|
| `nter-color-on-light.svg` | **Por defecto**: header, interfaces y documentos sobre blanco o gris claro |
| `nter-color-on-dark.svg` | Sobre fondos Dark (`black`, `blue-dark`), footers (clase `nds-logo--large`) y portadas oscuras |
| `nter-claim-color-on-light.svg` / `-on-dark.svg` | Con el claim "DISRUPTING TECH": solo a gran tamaño (≥ 80px de alto: hero, portada, cierre de presentación); clase `nds-logo--hero` |
| `nter-mono-black.svg` / `nter-mono-white.svg` (y `nter-claim-mono-*`) | Una tinta: sobre fotografías o fondos con color donde el degradado no se lee, impresión a un color, sellos, marcas de agua |
| `nter-symbol.svg` | Solo la N (tamaño Small): favicon, avatar de app, espacios mínimos |

Tamaños de la guía: **Small** (favicons, iconografía, firmas) · **Medium** (uso estándar en interfaces y documentos; altura de 32px en el header) · **Large** (pantallas, presentaciones, cabeceras; 48px o más). Recomendaciones derivadas, no recogidas en la guía: el claim mide ~10 % de la altura del logo, así que por debajo de 80px es ilegible: usa la versión sin claim (también en footers); deja alrededor un espacio libre de al menos la altura de la "n"; mantén siempre la proporción (`height` fijo y `width: auto`). Para NWorld, Nfq y Nforce no hay archivos en el skill: pídelos y, mientras tanto, usa el hueco `<span class="nds-logo-placeholder">Logo Nfq</span>` (nunca un `<img>` roto) y avisa de que faltan.

## Componentes

La guía define 20 componentes. Todos están implementados en `assets/nter-components.css` (clases `nds-*`) y su comportamiento en `assets/nter-components.js`. **Antes de maquetar cualquiera, lee su sección en `references/components.md`**: contiene el marcado semántico exacto, los estados y las variantes.

Botones (primario oscuro, outline, ghost, blue/red/orange, danger) · Header con mega menú de 3 columnas · Heading (herramientas / dividido / simple) · Text link · Acordeón exclusivo · Paginación · Key facts (métrica / narrativa / multimedia) · Tabla (cebra, checks naranja) · Input (label interno, 5 estados) · Toggle · Checkbox · Radio · Tabs con color temático · Badge (sólida / sutil / removible / semántica) · Filter tags · Filter bar · Breadcrumbs · Slider dots · Bullet card de texto · Bullet card de texto e imagen · Bloques de blog (índice, compartir, destacado, lista). Derivados de las reglas: tarjeta de contenido para listados (`nds-card`), desplegable de filtros (`nds-dropdown`), alertas, footer con rejilla y huecos de imagen y logo.

Si necesitas algo que la guía no cubre (modal, toast, stepper…), compónlo con las mismas reglas: radio 0, borde `gray-200` o sombra `--shadow-md`, Light para el fondo de estado y Normal para el acento, micro bold uppercase para etiquetas, y transición de 0,2 s.

## Flujo de trabajo

1. **Detecta el stack** y abre la sección correspondiente de `references/frameworks.md`. Allí está el tema listo para MUI, Bootstrap, Tailwind, Flutter, Compose, React Native, gráficos, Mermaid, email y Office.
2. **Instala la base antes de escribir componentes.**
   - Web: copia `nter-tokens.css`, `nter-components.css` y `nter-components.js` al entregable (o enlaza los assets compartidos en `assets/styles/nter/` si está dentro del hub) y carga las fuentes, los logos de `assets/logos/` y `nter-symbol.svg` como favicon.
   - Tailwind: añade además `assets/tailwind.preset.js`.
   - El resto de entornos: traslada los valores de `tokens.json`.
3. **Construye con componentes y roles, no con hex sueltos.** En CSS propio usa `var(--color-…)`, `var(--spacing-…)` y `var(--font-…)`. Usa hex literales solo donde las variables no llegan (SVG de gráficos, emails, apps nativas), copiados de la tabla.
4. **Valida antes de entregar:**
   ```bash
   node .agents/skills/nter-design-system/scripts/check_brand.js <archivos-o-carpeta>
   ```
   - colores fuera de la paleta (hex, `rgb()`, `hsl()`, `0xFF…`, nombres CSS, clases Tailwind ajenas);
   - radios distintos de 0 fuera de radio/toggle y formas redondeadas de Flutter, Compose o SwiftUI;
   - trazos redondeados y curvas en gráficos;
   - fuentes fuera del sistema y `#000`;
   - texto blanco sobre orange/yellow Normal;
   - mayúsculas sin `letter-spacing` y estados `:hover` sin `transition`.

   Corrige hasta que salga `OK`. Si algo debe quedar fuera a propósito (logo de un tercero, color que el usuario exige), añade `brand-ignore` en esa línea y explícalo.
5. **Si es una web y hay navegador disponible**, ábrela (si el navegador no abre `file://`, sírvela en local, por ejemplo con `npx serve` o `python -m http.server`) y comprueba que las fuentes cargan, que los estados hover/focus/abierto funcionan y que en 375px no hay scroll horizontal.
6. **Al entregar**, di en una línea que la pieza sigue el Nter Design System y pasa el validador. Si es pública, menciona el modo `data-a11y="aa"`.

## Decisiones tomadas sobre erratas y contradicciones del PDF

No vuelvas a debatirlas; están resueltas así:
- `--color-orange-light-hover: #ffdoc2` (letra "o") → `#FFD0C2`. Gray 300: ficha `#989898` vs token `#9b9b9b` → `#9B9B9B`.
- Tipografía: la sección 5 (Sora + Instrument Sans) prevalece sobre el `--font-family-base: "Inter"` de los tokens. Inter queda como respaldo.
- Mockups con texto blanco sobre naranja (botón y badge): manda la regla escrita, así que el texto va oscuro.
- Text link "con un ligero border-radius", fondo circular del × del badge y `filter: brightness()` en la filter bar contradicen las reglas globales. Se resuelven con esquinas rectas y tokens de la escala.
- `#f5f5f5` de las key facts narrativas no existe en la paleta → `gray-50 #F4F4F7`.
- Radio: el estado "on" correcto lleva punto interior (la propia guía señala la fila 2 como error de maqueta).

## Conflictos con el usuario

Si el usuario pide expresamente algo fuera del sistema (un color ajeno, esquinas redondeadas, otra fuente), hazlo: es su decisión. Avísale en una frase de que se sale del Nter Design System y ofrece el equivalente más cercano. Si pide algo genérico ("un botón verde", "fondo oscuro", "un aviso"), tradúcelo al token o componente correcto sin preguntar (`success`, `blue-dark` o `black`, `nds-alert--warning`).
