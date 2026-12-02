// Preset de Tailwind del Nter Design System (generado desde tokens.json).
// SUSTITUYE colores, radios, fuentes y sombras del tema por defecto: clases como
// bg-indigo-500, rounded-lg o font-serif dejan de existir.
//
// Uso con build:  presets: [require("./tailwind.preset.js")]
// Uso con CDN:    copia el objeto "theme" en  tailwind.config = { theme: {...} }
// Clases: bg-blue (Normal), hover:bg-blue-normal-hover, bg-blue-light, text-black,
//         bg-gray-50, border-gray-200, text-error, bg-success-light, font-heading…
module.exports = {
  theme: {
    colors: {
    "transparent": "transparent",
    "current": "currentColor",
    "white": "#FFFFFF",
    "black": "#100D25",
    "blue": {
      "DEFAULT": "#217BEE",
      "light": "#E9F2FF",
      "light-hover": "#B7D7FF",
      "light-active": "#559FFF",
      "normal": "#217BEE",
      "normal-hover": "#1063CC",
      "normal-active": "#034DAA",
      "dark": "#003C88",
      "dark-hover": "#002D66",
      "dark-active": "#001E44"
    },
    "orange": {
      "DEFAULT": "#EC683E",
      "light": "#FFF0EC",
      "light-hover": "#FFD0C2",
      "light-active": "#FC8F6C",
      "normal": "#EC683E",
      "normal-hover": "#CA512B",
      "normal-active": "#A83D1B",
      "dark": "#862B0F",
      "dark-hover": "#641D06",
      "dark-active": "#421000"
    },
    "red": {
      "DEFAULT": "#D13B5F",
      "light": "#FFEEF2",
      "light-hover": "#FFC8D5",
      "light-active": "#FF7B9B",
      "normal": "#D13B5F",
      "normal-hover": "#AF2849",
      "normal-active": "#8D1935",
      "dark": "#6B0D24",
      "dark-hover": "#490516",
      "dark-active": "#2F030E"
    },
    "success": {
      "DEFAULT": "#00A991",
      "light": "#E6F6F4",
      "light-hover": "#D9F2EF",
      "light-active": "#B0E4DD",
      "normal": "#00A991",
      "normal-hover": "#009883",
      "normal-active": "#008774",
      "dark": "#007F6D",
      "dark-hover": "#006557",
      "dark-active": "#004C41"
    },
    "error": {
      "DEFAULT": "#D13B3E",
      "light": "#FFEEEE",
      "light-hover": "#FFC8C9",
      "light-active": "#FF7B7D",
      "normal": "#D13B3E",
      "normal-hover": "#AF282A",
      "normal-active": "#8D191B",
      "dark": "#6B0D0F",
      "dark-hover": "#490506",
      "dark-active": "#2F0304"
    },
    "warning": {
      "DEFAULT": "#EED321",
      "light": "#FFFBE9",
      "light-hover": "#FFF1B7",
      "light-active": "#FFE055",
      "normal": "#EED321",
      "normal-hover": "#CCA610",
      "normal-active": "#AA8603",
      "dark": "#886B00",
      "dark-hover": "#664400",
      "dark-active": "#443000"
    },
    "gray": {
      "50": "#F4F4F7",
      "100": "#E5E5E9",
      "200": "#C9C9C9",
      "300": "#9B9B9B",
      "400": "#676767",
      "450": "#484848",
      "500": "#22212C",
      "600": "#191821"
    }
  },
    fontFamily: {
      heading: ["Sora", "Inter", "system-ui", "sans-serif"],
      body: ["Instrument Sans", "Inter", "system-ui", "sans-serif"],
      sans: ["Instrument Sans", "Inter", "system-ui", "sans-serif"],
    },
    fontSize: {
      display: ["4.5rem", { lineHeight: "1.1" }],
      h1: ["2.75rem", { lineHeight: "1.2" }],
      h2: ["2rem", { lineHeight: "1.2" }],
      h3: ["1.5rem", { lineHeight: "1.2" }],
      h4: ["1.25rem", { lineHeight: "1.2" }],
      "body-lg": ["1.125rem", { lineHeight: "1.5" }],
      body: ["1rem", { lineHeight: "1.5" }],
      ui: ["0.875rem", { lineHeight: "1.5" }],
      micro: ["0.75rem", { lineHeight: "1.5" }],
    },
    fontWeight: { light: "300", normal: "400", medium: "500", bold: "700" },
    letterSpacing: { normal: "0", wide: "0.08em" },
    // Radio 0 en todo. "circle" y "pill" SOLO para radio buttons y toggle.
    borderRadius: { none: "0", DEFAULT: "0", circle: "50%", pill: "99px" },
    boxShadow: {
      none: "none",
      sm: "0 1px 2px rgba(16, 13, 37, 0.06)",
      DEFAULT: "0 4px 12px rgba(16, 13, 37, 0.08)",
      lg: "0 12px 32px rgba(16, 13, 37, 0.12)",
    },
    extend: {
      // Escala de espaciado del DS además de la escala numérica por defecto (múltiplos de 4px)
      spacing: { xs: "4px", sm: "8px", md: "12px", lg: "16px", xl: "24px", xxl: "32px", huge: "48px" },
      transitionTimingFunction: { smooth: "ease-in-out" },
      transitionDuration: { DEFAULT: "200ms" },
      maxWidth: { container: "1280px" },
      backgroundImage: { brand: "linear-gradient(to right, #217BEE, #B7D7FF)" },
    },
  },
};
