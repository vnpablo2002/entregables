# Nter Design System por framework

Lee solo la sección de tu stack. Todos los valores salen de `assets/tokens.json`.

- [Carga de fuentes](#carga-de-fuentes)
- [HTML / CSS](#html--css) · [Tailwind](#tailwind) · [React / Vue / Angular](#react--vue--angular)
- [Material UI](#material-ui) · [Bootstrap 5](#bootstrap-5) · [shadcn/ui](#shadcnui)
- [React Native](#react-native) · [Flutter](#flutter) · [Jetpack Compose](#jetpack-compose) · [SwiftUI](#swiftui)
- [Gráficos](#gráficos) · [Python: matplotlib / plotly](#python-matplotlib--plotly) · [Mermaid](#mermaid)
- [Email HTML](#email-html) · [Office y documentos](#office-y-documentos)

---

## Carga de fuentes

Sora (titulares: display, H1-H4) e Instrument Sans (texto: body-lg, body, caption, UI). Ambas en Google Fonts:

```html
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Instrument+Sans:wght@400;500;700&family=Sora:wght@300;400;500;700&display=swap" rel="stylesheet">
```
En apps nativas, empaqueta los `.ttf` de ambas familias (licencia OFL). Si no están disponibles, el respaldo es Inter y luego la fuente del sistema.

## HTML / CSS

Copia `assets/nter-tokens.css`, `assets/nter-components.css` y `assets/nter-components.js` al proyecto:

```html
<link rel="stylesheet" href="css/nter-tokens.css">
<link rel="stylesheet" href="css/nter-components.css">
<link rel="stylesheet" href="css/app.css">          <!-- tus estilos, solo con var(--…) -->
<script src="js/nter-components.js" defer></script>
```
Por defecto, enlaza los archivos. Solo si el usuario pide un HTML **totalmente autocontenido** (un solo archivo para enviar o subir), genéralo **con un script** a partir del `index.html` que ya funciona, nunca copiando a mano. Este comando incrusta en `index.standalone.html` todos los `<link rel="stylesheet">` y `<script src>` locales, y convierte en `data:` URI las imágenes locales de `<img src>`, `<link rel="icon">` y `url(...)` del CSS (logos incluidos). Escapa `</script` y respeta las rutas tal como estén en el HTML:
```bash
node -e 'const fs=require("fs"),p=require("path");const local=u=>u&&!/^(https?:|data:|\/\/|#)/i.test(u);const mime={".svg":"image/svg+xml",".png":"image/png",".jpg":"image/jpeg",".jpeg":"image/jpeg",".webp":"image/webp",".gif":"image/gif",".ico":"image/x-icon"};const uri=f=>"data:"+(mime[p.extname(f).toLowerCase()]||"application/octet-stream")+";base64,"+fs.readFileSync(f).toString("base64");const inCss=(css,base)=>css.replace(/url\(\s*["\x27]?([^"\x27)]+)["\x27]?\s*\)/g,(m,u)=>local(u)?"url("+uri(p.join(base,u))+")":m);let h=fs.readFileSync("index.html","utf8");h=h.replace(/<link\b[^>]*rel=["\x27]stylesheet["\x27][^>]*>/gi,t=>{const u=(t.match(/href=["\x27]([^"\x27]+)/)||[])[1];return local(u)?"<style>"+inCss(fs.readFileSync(u,"utf8"),p.dirname(u))+"</style>":t});h=h.replace(/<script\b([^>]*)\ssrc=["\x27]([^"\x27]+)["\x27]([^>]*)><\/script>/gi,(t,a,u,b)=>local(u)?"<script"+(a+b).replace(/\s(defer|async)\b/g,"")+">"+fs.readFileSync(u,"utf8").replace(/<\/script/gi,"<\\/script")+"</script>":t);h=h.replace(/(<(?:img|link)\b[^>]*?\s(?:src|href)=["\x27])([^"\x27]+)(["\x27])/gi,(t,a,u,b)=>local(u)&&/\.(svg|png|jpe?g|webp|gif|ico)$/i.test(u)?a+uri(u)+b:t);fs.writeFileSync("index.standalone.html",h);console.log("index.standalone.html",Math.round(h.length/1024)+" KB")'
```
Después valida también `index.standalone.html` con el validador. Las fuentes siguen cargándose de Google Fonts: sin conexión se usa la fuente de respaldo.

## Tailwind

Con build (v3): `presets: [require("./tailwind.preset.js")]`. Clases: `bg-blue` (Normal), `hover:bg-blue-normal-hover`, `active:bg-blue-normal-active`, `bg-blue-light`, `text-black`, `bg-gray-50`, `border-gray-200`, `bg-error`, `bg-success-light`, `font-heading`, `text-display font-light`, `tracking-wide`, `p-xl`, `gap-sm`, `rounded-circle` (solo radio) y `rounded-pill` (solo track del toggle).

Tailwind v4 (CSS-first):
```css
@import "tailwindcss";
@theme {
  --color-*: initial;  --radius-*: initial;  --font-*: initial;
  --color-white: #FFFFFF;  --color-black: #100D25;
  --color-blue: #217BEE;  --color-blue-normal-hover: #1063CC;  /* …todos los tokens de tokens.json… */
  --font-heading: "Sora", "Inter", sans-serif;  --font-body: "Instrument Sans", "Inter", sans-serif;
  --radius-circle: 50%;  --radius-pill: 99px;
}
```
CDN (`cdn.tailwindcss.com`): justo después, `<script>tailwind.config = { theme: { /* objeto theme del preset */ } }</script>`. Puedes combinarlo con `nter-components.css` para los componentes complejos.

## React / Vue / Angular

Importa los CSS una vez en el punto de entrada (`import "./styles/nter-tokens.css"; import "./styles/nter-components.css";`) y usa las clases `nds-*` en JSX/plantillas (`className` en React). Para el comportamiento, o bien llama a `window.NterDS.init(rootElement)` tras montar, o replica la lógica en estado del framework (acordeón exclusivo, tabs con `aria-selected`, `aria-expanded` en disparadores). En gráficos y SVG, donde las variables CSS no llegan, usa los hex de `tokens.json`.

## Material UI

```js
import { createTheme } from "@mui/material/styles";
export const theme = createTheme({
  shape: { borderRadius: 0 },
  palette: {
    primary:   { main: "#217BEE", dark: "#1063CC", light: "#B7D7FF", contrastText: "#FFFFFF" },
    secondary: { main: "#EC683E", dark: "#CA512B", light: "#FFD0C2", contrastText: "#100D25" },
    error:     { main: "#D13B3E", dark: "#AF282A", light: "#FFEEEE", contrastText: "#FFFFFF" },
    warning:   { main: "#EED321", dark: "#CCA610", light: "#FFFBE9", contrastText: "#100D25" },
    success:   { main: "#00A991", dark: "#007F6D", light: "#E6F6F4", contrastText: "#100D25" },
    info:      { main: "#217BEE", dark: "#1063CC", light: "#E9F2FF", contrastText: "#FFFFFF" },
    text:      { primary: "#100D25", secondary: "#676767", disabled: "#9B9B9B" },
    background:{ default: "#FFFFFF", paper: "#FFFFFF" },
    divider: "#C9C9C9",
    grey: { 50: "#F4F4F7", 100: "#E5E5E9", 200: "#C9C9C9", 300: "#9B9B9B", 400: "#676767", 500: "#22212C", 600: "#191821" },
  },
  typography: {
    fontFamily: '"Instrument Sans", "Inter", system-ui, sans-serif',
    h1: { fontFamily: '"Sora", sans-serif', fontSize: "2.75rem", fontWeight: 300, lineHeight: 1.2 },
    h2: { fontFamily: '"Sora", sans-serif', fontSize: "2rem", fontWeight: 400, lineHeight: 1.2 },
    h3: { fontFamily: '"Sora", sans-serif', fontSize: "1.5rem", fontWeight: 500, lineHeight: 1.2 },
    h4: { fontFamily: '"Sora", sans-serif', fontSize: "1.25rem", fontWeight: 700, lineHeight: 1.2 },
    body1: { fontSize: "1rem", lineHeight: 1.5 }, body2: { fontSize: "0.875rem", lineHeight: 1.5 },
    overline: { fontSize: "0.75rem", fontWeight: 700, letterSpacing: "0.08em" },
    button: { fontSize: "0.875rem", fontWeight: 500, textTransform: "none" },
  },
  transitions: { duration: { standard: 200 }, easing: { easeInOut: "ease-in-out" } },
  components: {
    MuiButton: { defaultProps: { disableElevation: true }, styleOverrides: { root: { border: "1px solid transparent" } } },
    MuiChip: { styleOverrides: { root: { borderRadius: 0 } } },
    MuiAvatar: { defaultProps: { variant: "square" } },
    MuiCheckbox: { styleOverrides: { root: { borderRadius: 0 } } },
  },
});
```
`Radio` y `Switch` pueden conservar su forma redonda (excepción del DS); el resto de componentes, radio 0.

## Bootstrap 5

```scss
$enable-rounded: false;  $enable-shadows: false;
$border-radius: 0; $border-radius-sm: 0; $border-radius-lg: 0; $border-radius-pill: 99px;
$primary: #217BEE; $secondary: #100D25; $success: #00A991; $info: #217BEE;
$warning: #EED321; $danger: #D13B3E; $light: #F4F4F7; $dark: #100D25;
$body-color: #100D25; $body-bg: #FFFFFF; $border-color: #C9C9C9;
$font-family-sans-serif: "Instrument Sans", "Inter", system-ui, sans-serif;
$headings-font-family: "Sora", "Inter", sans-serif;  $headings-font-weight: 400;
$btn-transition: all .2s ease-in-out;
@import "bootstrap/scss/bootstrap";
.btn-warning, .btn-warning:hover { color: #100D25; }   // nunca blanco sobre amarillo/naranja
```

## shadcn/ui

En `globals.css`: `--radius: 0rem;` y colores en HSL: `--primary: 213 86% 53%` (#217BEE), `--primary-foreground: 0 0% 100%`, `--foreground: 247 48% 10%` (#100D25), `--muted: 240 14% 96%` (#F4F4F7), `--border: 0 0% 79%` (#C9C9C9), `--destructive: 359 62% 53%` (#D13B3E). Pasa `check_brand.js` sobre el archivo después.

## React Native

```js
export const nds = {
  color: { blue: "#217BEE", blueHover: "#1063CC", blueLight: "#E9F2FF", orange: "#EC683E", red: "#D13B5F",
    success: "#00A991", successDark: "#007F6D", error: "#D13B3E", errorLight: "#FFEEEE", warning: "#EED321",
    black: "#100D25", white: "#FFFFFF", gray50: "#F4F4F7", gray100: "#E5E5E9", gray200: "#C9C9C9", gray400: "#676767" },
  space: { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32, huge: 48 },
  font: { heading: "Sora", body: "InstrumentSans" },
};
// borderRadius solo en el radio button (8) y el toggle; ActivityIndicator → barra de progreso.
```

## Flutter

```dart
class Nds {
  static const blue = Color(0xFF217BEE), blueHover = Color(0xFF1063CC), blueLight = Color(0xFFE9F2FF);
  static const black = Color(0xFF100D25), gray50 = Color(0xFFF4F4F7), gray200 = Color(0xFFC9C9C9), gray400 = Color(0xFF676767);
  static const error = Color(0xFFD13B3E), success = Color(0xFF00A991), warning = Color(0xFFEED321), orange = Color(0xFFEC683E);
}
final theme = ThemeData(
  colorScheme: const ColorScheme(brightness: Brightness.light,
    primary: Nds.blue, onPrimary: Color(0xFFFFFFFF), secondary: Nds.orange, onSecondary: Nds.black,
    error: Nds.error, onError: Color(0xFFFFFFFF), surface: Color(0xFFFFFFFF), onSurface: Nds.black),
  fontFamily: 'InstrumentSans',
  textTheme: const TextTheme(
    displayLarge: TextStyle(fontFamily: 'Sora', fontSize: 72, fontWeight: FontWeight.w300, height: 1.1),
    headlineLarge: TextStyle(fontFamily: 'Sora', fontSize: 44, fontWeight: FontWeight.w300, height: 1.2),
    bodyMedium: TextStyle(fontSize: 16, height: 1.5),
    labelSmall: TextStyle(fontSize: 12, fontWeight: FontWeight.w700, letterSpacing: 0.96)),
  splashFactory: NoSplash.splashFactory,
  cardTheme: const CardThemeData(shape: RoundedRectangleBorder()),
  filledButtonTheme: FilledButtonThemeData(style: FilledButton.styleFrom(shape: const RoundedRectangleBorder())),
  outlinedButtonTheme: OutlinedButtonThemeData(style: OutlinedButton.styleFrom(shape: const RoundedRectangleBorder())),
  inputDecorationTheme: const InputDecorationTheme(border: OutlineInputBorder(borderRadius: BorderRadius.zero)),
  checkboxTheme: const CheckboxThemeData(shape: RoundedRectangleBorder()),
  chipTheme: const ChipThemeData(shape: RoundedRectangleBorder()),
  dialogTheme: const DialogThemeData(shape: RoundedRectangleBorder()),
);
```
`Radio` y `Switch` conservan su forma (excepción del DS); el resto, `RoundedRectangleBorder()` (radio 0). Nada de `CircleAvatar` ni `StadiumBorder`.

## Jetpack Compose

```kotlin
val NdsColors = lightColorScheme(primary = Color(0xFF217BEE), onPrimary = Color.White,
  secondary = Color(0xFFEC683E), onSecondary = Color(0xFF100D25), error = Color(0xFFD13B3E),
  background = Color.White, surface = Color.White, onSurface = Color(0xFF100D25))
val NdsShapes = Shapes(extraSmall = RectangleShape, small = RectangleShape, medium = RectangleShape,
  large = RectangleShape, extraLarge = RectangleShape)
```

## SwiftUI

Colores con `Color(red:green:blue:)` desde los hex; `Rectangle()` en vez de `RoundedRectangle`/`Capsule`; `Toggle` y selección tipo radio pueden quedar con su forma nativa.

## Gráficos

Orden de series (igual en todos los gráficos): `#217BEE` blue · `#EC683E` orange · `#D13B5F` red · `#00A991` green · `#CCA610` yellow (normal:hover, el Normal es demasiado claro para líneas) · `#559FFF` blue light:active · `#676767` gray-400 · `#003C88` blue dark. Ejes y textos `#676767`, rejilla `#E5E5E9`, títulos `#100D25` en Sora.

- **Chart.js**: `Chart.defaults.font.family = "Instrument Sans"`, `elements.bar.borderRadius = 0`, `elements.line.tension = 0`, `elements.point.pointStyle = "rect"`, `borderCapStyle: "square"`, `borderJoinStyle: "miter"`.
- **Recharts**: `<Bar radius={0}/>`, `<Line type="linear" dot={{ shape: "square" }} strokeLinecap="square"/>`, `<CartesianGrid stroke="#E5E5E9"/>`.
- **ECharts**: `color: SERIES`, `itemStyle.borderRadius: 0`, `smooth: false`, `symbol: "rect"`.
- **D3**: `d3.curveLinear`/`d3.curveStep`, `rect` sin `rx`, `d3.symbolSquare`.

Preferir barras (también apiladas al 100 %) a tartas/donuts.

## Python: matplotlib / plotly

```python
import matplotlib as mpl
from cycler import cycler
SERIES = ["#217BEE", "#EC683E", "#D13B5F", "#00A991", "#CCA610", "#559FFF", "#676767", "#003C88"]
mpl.rcParams.update({"axes.prop_cycle": cycler(color=SERIES), "font.family": ["Instrument Sans", "Inter", "sans-serif"],
  "text.color": "#100D25", "axes.labelcolor": "#100D25", "axes.edgecolor": "#C9C9C9", "grid.color": "#E5E5E9",
  "xtick.color": "#676767", "ytick.color": "#676767", "figure.facecolor": "#FFFFFF", "axes.facecolor": "#FFFFFF",
  "lines.solid_capstyle": "projecting", "lines.solid_joinstyle": "miter", "legend.fancybox": False})
```
Plotly: `colorway=SERIES`, `font_family="Instrument Sans"`, `line_shape="linear"`, `marker_symbol="square"`.

## Mermaid

```
%%{init: {"theme": "base", "flowchart": {"curve": "step"}, "themeVariables": {"fontFamily": "Instrument Sans", "primaryColor": "#E9F2FF", "primaryBorderColor": "#217BEE", "primaryTextColor": "#100D25", "lineColor": "#676767", "secondaryColor": "#FFF0EC", "tertiaryColor": "#F4F4F7"}}}%%
```
Nodos `A[Texto]` (rectángulo); evita `( )`, `([ ])` y `(( ))`.

## Email HTML

Sin variables CSS: hex literales en estilos inline, tablas para el layout, `border-radius:0` explícito, fuentes con respaldo (`'Instrument Sans', Arial, sans-serif` — aquí Arial es solo respaldo técnico). Botón: `<a style="display:inline-block;background:#100D25;color:#FFFFFF;padding:8px 16px;border-radius:0;font-size:14px;text-decoration:none">`.

## Office y documentos

Imitan el estilo de la propia guía: título de sección en Sora azul Normal (`#217BEE`), subtítulos en red Normal (`#D13B5F`), cuerpo en Instrument Sans `#100D25`, interlineado 1,5, barra de gradiente azul → blanco en la cabecera, logo arriba a la derecha y pie con "Página N" en gris. Formas siempre `RECTANGLE` (nunca `ROUNDED_RECTANGLE`). python-pptx/docx/openpyxl: colores como `RGBColor(0x21, 0x7B, 0xEE)` o `"217BEE"`.
