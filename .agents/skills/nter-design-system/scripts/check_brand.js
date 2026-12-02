#!/usr/bin/env node
// Validador del Nter Design System.
// Comprueba paleta, geometría (radio 0 salvo radio/toggle), tipografía, contraste en
// Orange/Yellow Normal, tracking en mayúsculas y transiciones.
//
// Uso: node check_brand.js <archivo-o-carpeta> [...] [--warnings-as-errors]
// Sale con 1 si hay errores. "brand-ignore" en una línea la excluye;
// "brand-ignore-file" en cualquier parte excluye el archivo.

const fs = require("fs");
const path = require("path");

const TOKENS = require(path.join(__dirname, "..", "assets", "tokens.json"));
const PALETTE = new Map(); // HEX -> nombre de token
const STEPS = new Map();   // familia -> Set(pasos)
for (const [fam, val] of Object.entries(TOKENS.color)) {
  if (typeof val === "string") { PALETTE.set(val.toUpperCase(), fam); continue; }
  STEPS.set(fam, new Set(Object.keys(val)));
  for (const [step, hex] of Object.entries(val)) PALETTE.set(hex.toUpperCase(), `${fam}-${step}`);
}

const EXTS = new Set([".html", ".htm", ".css", ".scss", ".sass", ".less", ".js", ".jsx", ".ts", ".tsx", ".mjs", ".cjs",
  ".vue", ".svelte", ".astro", ".svg", ".dart", ".kt", ".swift", ".py", ".xml", ".json", ".ipynb", ".mmd"]);
const SKIP_DIRS = new Set(["node_modules", ".git", "dist", "build", ".next", "coverage", "vendor", ".dart_tool", "__pycache__"]);
const SKIP_FILES = /(\.min\.(js|css)$|package-lock\.json$|yarn\.lock$|pnpm-lock\.yaml$|tokens\.json$)/;
// Logos oficiales: archivos de marca cerrados (su degradado usa sombras en #000); no se validan ni se editan
const LOGO_FILES = /(^|[\\/])logos?[\\/]|(^|[\\/])nter-(color|mono|claim|symbol)[\w-]*\.svg$|(^|[\\/])(Nter|NWorld|Nfq|Nforce) - [^\\/]*\.svg$|[\\/](No )?Claim[\\/]|logo[^\\/]*\.svg$/i;

const FONTS_OK = /^(sora|instrument sans|inter|inherit|initial|unset|var\(--font|system-ui|-apple-system|sans-serif|monospace|ui-monospace|"?sfmono)/i;
const ROUND_CONTEXT = /radio|toggle|switch|thumb|knob|track/i;
const ROUND_VALUE = /^\s*(50%|99px|9999px|999px|100%|var\(--radius-(circle|pill)\))\s*(!important)?\s*$/i;

const NAMED = new Set(("black red blue green yellow orange purple pink gray grey silver navy teal maroon olive lime " +
  "aqua cyan magenta fuchsia indigo violet gold brown tomato coral crimson salmon lightgray lightgrey darkgray " +
  "darkgrey whitesmoke gainsboro dimgray dimgrey slategray slategrey steelblue royalblue dodgerblue skyblue " +
  "lightblue darkblue darkred darkgreen lightgreen forestgreen seagreen orangered hotpink beige ivory khaki " +
  "lavender turquoise tan chocolate firebrick goldenrod limegreen midnightblue cornflowerblue deepskyblue " +
  "darkorange lightcoral mediumseagreen deeppink plum orchid aquamarine chartreuse darkslategray darkslategrey " +
  "lightyellow lightpink palegreen powderblue cadetblue").split(/\s+/));

const TW_FOREIGN = "slate|zinc|neutral|stone|amber|lime|emerald|teal|cyan|sky|indigo|violet|purple|fuchsia|pink|rose|grey|green|yellow";
const TW_PREFIX = "bg|text|border(?:-[trblxyse])?|ring|ring-offset|fill|stroke|from|via|to|outline|divide|decoration|accent|caret|shadow|placeholder";

const issues = [];
let filesChecked = 0;
const add = (file, line, level, msg, text = "") => issues.push({ file, line, level, msg, text: text.trim().slice(0, 140) });

function hexOf(r, g, b) { return "#" + [r, g, b].map((n) => Math.round(n).toString(16).padStart(2, "0")).join("").toUpperCase(); }
function nearest(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.substr(i, 2), 16));
  const saturated = Math.max(r, g, b) - Math.min(r, g, b) > 40;
  let best = null, bd = Infinity;
  for (const [h, name] of PALETTE) {
    if (saturated && (name.startsWith("gray") || name === "white" || name === "black")) continue;
    const [R, G, B] = [1, 3, 5].map((i) => parseInt(h.substr(i, 2), 16));
    const d = (r - R) ** 2 + (g - G) ** 2 + (b - B) ** 2;
    if (d < bd) { bd = d; best = { h, name, d: Math.sqrt(d) }; }
  }
  return best;
}
function checkColor(hex, report, original) {
  if (PALETTE.has(hex)) return;
  const n = nearest(hex);
  if (n.d <= 4) return; // redondeos de rgb()/hsl()
  report("error", `color fuera de paleta ${original} → usa ${n.name} (${n.h})`);
}
function hslToHex(h, s, l) {
  s /= 100; l /= 100;
  const k = (n) => (n + h / 30) % 12, a = s * Math.min(l, 1 - l);
  const f = (n) => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  return hexOf(f(0) * 255, f(8) * 255, f(4) * 255);
}
const isZero = (v) => /^\s*(0+(\.0+)?(px|rem|em|%|dp)?\s*)+(!important)?\s*$/i.test(v) ||
  /^\s*(none|inherit|initial|unset|var\(--radius(-none)?\)|["']0(px)?["']|(Border)?Radius\.zero|RectangleShape)\s*(!important)?\s*$/i.test(v) ||
  (/^\s*\{/.test(v) && [...v.matchAll(/:\s*([^,}]+)/g)].every((m) => isZero(m[1].replace(/["'`]/g, ""))));
const roundAllowed = (value, ctx) => ROUND_CONTEXT.test(ctx) && ROUND_VALUE.test(value.replace(/["'`]/g, ""));

// [regex, nivel, mensaje, condición(m, line, ctx)]
const RULES = [
  [/border(?:-(?:top|bottom|start|end))?(?:-(?:left|right|start|end))?-radius\s*:\s*([^;}"'\n]+)/gi, "error", "border-radius distinto de 0 (solo radio/toggle pueden ser curvos)",
    (m, l, ctx) => !isZero(m[1]) && !roundAllowed(m[1], ctx)],
  [/borderRadius\s*[:=]\s*(\{[^}]*\}?|[^,}\n;)]+)/g, "error", "borderRadius distinto de 0",
    (m, l, ctx) => !isZero(m[1].replace(/["'`]/g, "")) && !roundAllowed(m[1], ctx) && !/circle|pill/.test(m[1])],
  [/--radius(?:-[\w-]+)?\s*:\s*([^;]+)/g, "error", "--radius redefinido con curva", (m) => !isZero(m[1]) && !ROUND_VALUE.test(m[1]) && !/radius-(circle|pill)/.test(m[0])],
  [/\bradius\s*=\s*\{?\s*\[?\s*([\d.]+)/g, "error", "radius distinto de 0", (m) => parseFloat(m[1]) > 0],
  [/\b(?:rx|ry)\s*=\s*["']?\s*([\d.]+)/g, "error", "rx/ry en SVG distinto de 0", (m) => parseFloat(m[1]) > 0],
  [/["'](?:rx|ry)["']\s*,\s*([\d.]+)/g, "error", "rx/ry en SVG distinto de 0", (m) => parseFloat(m[1]) > 0],
  [/(?<=["'`\s:{])rounded(?:-(?!none\b|circle\b|pill\b)[\w\[\].\/%-]+)?(?=["'`\s}])/g, "error", "clase redondeada (usa rounded-none)",
    (m, line, ctx) => !(ROUND_CONTEXT.test(ctx) && /rounded-full/.test(m[0]))],
  [/\brounded-(?:pill|circle)\b/g, "error", "clase Bootstrap redondeada", (m, line, ctx) => !ROUND_CONTEXT.test(ctx)],
  [/(?:stroke-?line(?:cap|join)|line(?:Cap|Join)|border(?:Cap|Join)Style|solid_(?:cap|join)style|capstyle|joinstyle)\s*[:=]\s*[{"'\s]*round/gi, "error", "trazo redondeado (usa square / miter)"],
  [/BorderRadius\.circular\(\s*([\d.]+)/g, "error", "BorderRadius.circular distinto de 0", (m, l, ctx) => parseFloat(m[1]) > 0 && !ROUND_CONTEXT.test(ctx)],
  [/RoundedCornerShape\(\s*([\d.]+)/g, "error", "RoundedCornerShape distinto de 0", (m, l, ctx) => parseFloat(m[1]) > 0 && !ROUND_CONTEXT.test(ctx)],
  [/cornerRadius\s*[:(]\s*([\d.]+)/g, "error", "cornerRadius distinto de 0", (m) => parseFloat(m[1]) > 0],
  [/\b(StadiumBorder|CircleAvatar|CircularProgressIndicator|CircularProgress|ActivityIndicator|Capsule\(\)|ROUNDED_RECTANGLE|ContinuousRectangleBorder)\b/g, "error", "forma redondeada/circular", (m, l, ctx) => !ROUND_CONTEXT.test(ctx)],
  [/\b(CircleBorder|CircleShape|BoxShape\.circle)\b/g, "error", "forma circular fuera de radio/toggle", (m, l, ctx) => !ROUND_CONTEXT.test(ctx)],
  [/\b(?:pointStyle|symbol|marker_symbol)\s*[:=]\s*["']circle/g, "error", "marcador circular (usa rect / square)"],
  [/\btype\s*=\s*\{?\s*["'](?:monotone\w*|basis\w*|natural|cardinal\w*|bump\w*)["']/g, "error", "línea curva en gráfico (usa linear o step)"],
  [/\btension\s*:\s*(0?\.\d*[1-9]|[1-9][\d.]*)/g, "error", "línea suavizada (tension > 0)"],
  [/\bcubicInterpolationMode\b|\bsmooth\s*:\s*true\b|\bcurve(?:Basis|Cardinal|CatmullRom|Monotone\w*|Natural|Bundle|Bump\w*)\b|(?:line_)?shape\s*=\s*["']spline/g, "error", "línea curva/suavizada"],
  [/\bfancybox\s*[:=]\s*True|boxstyle\s*=\s*["']round/g, "error", "caja redondeada en matplotlib"],
  [/\b(?:type|kind)\s*[:=]\s*["'](?:pie|doughnut|donut)["']|<(?:Pie|PieChart)\b|\.pie\(/g, "warning", "gráfico circular: preferir barras"],
  [/<ellipse\b/g, "warning", "elipse en SVG: revisa si debe ser un rect"],
  [/<circle\b/g, "warning", "círculo en SVG: revisa si debe ser un rect (salvo radio/toggle)", (m, l, ctx) => !ROUND_CONTEXT.test(ctx)],
  [/font-weight\s*:\s*(800|900|black|heavy)/gi, "warning", "peso Black/Heavy no existe en el sistema (300/400/500/700)"],
];

function scanLine(line, lineNo, file, ctx) {
  const report = (level, msg) => add(file, lineNo, level, msg, line);

  for (const m of line.matchAll(/(?<![\w&\/%])#([0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3,4})(?![\w-])/g)) {
    if (/href=["']?$/.test(line.slice(Math.max(0, m.index - 6), m.index))) continue;
    let h = m[1].toUpperCase();
    if (h.length <= 4) h = h.slice(0, 3).split("").map((c) => c + c).join("");
    checkColor("#" + h.slice(0, 6), report, m[0]);
  }
  for (const m of line.matchAll(/\b0x([0-9a-fA-F]{2})([0-9a-fA-F]{6})\b/g)) checkColor("#" + m[2].toUpperCase(), report, m[0]);
  for (const m of line.matchAll(/rgba?\(\s*(\d{1,3})\s*[, ]\s*(\d{1,3})\s*[, ]\s*(\d{1,3})/gi)) checkColor(hexOf(+m[1], +m[2], +m[3]), report, m[0] + ")");
  for (const m of line.matchAll(/hsla?\(\s*([\d.]+)(?:deg)?\s*[, ]\s*([\d.]+)%\s*[, ]\s*([\d.]+)%/gi)) checkColor(hslToHex(+m[1], +m[2], +m[3]), report, m[0] + ")");

  for (const m of line.matchAll(/\b(?:color|background(?:-color)?|bg|fill|stroke|border(?:-\w+)?|outline(?:-color)?|facecolor|edgecolor|backgroundColor|borderColor|textColor|tintColor)\s*[:=]\s*([^;,}\n)]*)/gi)) {
    for (const w of m[1].toLowerCase().matchAll(/(?<![\w-])["']?([a-z:]+)["']?(?![\w.\[(-])/g)) {
      if (NAMED.has(w[1])) report("error", `color con nombre "${w[1]}" fuera de paleta${w[1] === "black" ? " (usa #100D25)" : ""}`);
    }
  }

  // Tailwind: familias ajenas o pasos inexistentes
  const tw = new RegExp(`(?<![\\w-])(?:[\\w-]+:)*(?:${TW_PREFIX})-(blue|orange|red|gray|success|error|warning|${TW_FOREIGN})-([\\w-]+?)(?=["'\`\\s}/]|$)`, "g");
  for (const m of line.matchAll(tw)) {
    const [cls, fam, step] = m;
    if (!STEPS.has(fam)) { report("error", `clase Tailwind de color ajeno "${cls}"`); continue; }
    if (!STEPS.get(fam).has(step) && !/^\[/.test(step)) report("error", `paso de color inexistente "${cls}" (pasos: ${[...STEPS.get(fam)].join(", ")})`);
  }

  // Fuentes
  for (const m of line.matchAll(/(?:font-family|fontFamily)\s*[:=]\s*\[?\s*([^;}\n]+)/gi)) {
    const first = m[1].replace(/^[\s"'`\[]+/, "").split(/["'`,]/)[0].trim();
    if (first && !FONTS_OK.test(first) && !/^\$|^\{|^[A-Z_]+$|^\w+\.\w+/.test(first)) report("warning", `fuente "${first}" fuera del sistema (Sora / Instrument Sans)`);
  }
  for (const m of line.matchAll(/fonts\.googleapis\.com\/css2?\?([^"' >]+)/g)) {
    const fams = [...m[1].matchAll(/family=([^:&]+)/g)].map((x) => decodeURIComponent(x[1].replace(/\+/g, " ")));
    const bad = fams.filter((f) => !/^(Sora|Instrument Sans|Inter)$/i.test(f));
    if (bad.length) report("warning", `Google Fonts carga familias fuera del sistema: ${bad.join(", ")}`);
  }

  for (const [re, level, msg, cond] of RULES) {
    for (const m of line.matchAll(re)) if (!cond || cond(m, line, ctx)) report(level, `${msg}: ${m[0].trim().slice(0, 60)}`);
  }
}

// Reglas por bloque CSS (archivos de estilo y <style>)
const ORANGE_YELLOW_BG = /background(?:-color)?\s*:\s*(?:#EC683E|#EED321|var\(--color-(?:orange|warning|yellow)-normal\))\s*(?:!important)?\s*[;}]?/i;
const WHITE_TEXT = /(?:^|[;{\s])color\s*:\s*(?:#fff(?:fff)?|white|var\(--color-white\))\s*(?:!important)?\s*(?:;|$)/i;
function scanCssBlocks(src, file) {
  const lineAt = (idx) => src.slice(0, idx).split("\n").length;
  for (const m of src.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    const sel = m[1].trim().split("\n").pop(), body = m[2];
    if (body.includes("brand-ignore")) continue;
    if (ORANGE_YELLOW_BG.test(body) && WHITE_TEXT.test(body))
      add(file, lineAt(m.index), "error", `texto blanco sobre Orange/Yellow Normal en "${sel.slice(0, 50)}" (usa texto #100D25)`);
    if (/text-transform\s*:\s*uppercase/i.test(body) && !/letter-spacing/i.test(body) && !/^@/.test(sel))
      add(file, lineAt(m.index), "warning", `mayúsculas sin letter-spacing en "${sel.slice(0, 50)}" (usa var(--letter-spacing-wide))`);
  }
  if (/:hover/.test(src) && !/transition/.test(src))
    add(file, 1, "warning", "hay estados :hover pero ninguna transition (usa var(--transition-smooth))");
}

function scanFile(file) {
  const ext = path.extname(file).toLowerCase();
  if (!EXTS.has(ext) || SKIP_FILES.test(file) || (ext === ".svg" && LOGO_FILES.test(file))) return;
  const src = fs.readFileSync(file, "utf8");
  if (src.includes("brand-ignore-file")) return;
  filesChecked++;

  if (/cdn\.tailwindcss\.com|@tailwindcss\/browser/.test(src) && !/tailwind\.config[\s\S]*217BEE|@theme[\s\S]*217BEE/i.test(src))
    add(file, 1, "error", "Tailwind cargado sin el tema del Nter Design System (tailwind.config con la paleta y radios 0)");
  if (/^tailwind\.config\.(js|cjs|mjs|ts)$/.test(path.basename(file)) && !/preset|217BEE/i.test(src))
    add(file, 1, "error", "tailwind.config no usa el preset del Nter Design System");

  if ([".css", ".scss", ".sass", ".less"].includes(ext)) scanCssBlocks(src, file);
  else if ([".html", ".htm", ".vue", ".svelte", ".astro"].includes(ext))
    for (const s of src.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/gi)) scanCssBlocks(s[1], file);

  let selector = "";
  src.split(/\r?\n/).forEach((line, i) => {
    if (line.includes("{")) selector = line.slice(0, line.lastIndexOf("{"));
    const ctx = selector + " " + line;
    if (line.lastIndexOf("}") > line.lastIndexOf("{")) selector = ""; // bloque cerrado: no arrastrar contexto
    if (/^\s*(\/\/|\/\*|\*|<!--|# )/.test(line)) return;
    if (line.includes("brand-ignore")) return;
    // Imágenes incrustadas (data: URI): se omite su contenido, no el resto de la línea
    const clean = line.replace(/data:[a-z]+\/[\w.+-]+(;[\w=-]+)*,[^"')\s]+/gi, "data:…");
    if (clean.length < 20000) scanLine(clean, i + 1, file, ctx);
    else add(file, i + 1, "warning", "línea demasiado larga para validarla (posible código minificado)");
  });
}

function walk(p) {
  const st = fs.statSync(p);
  if (st.isDirectory()) {
    if (SKIP_DIRS.has(path.basename(p))) return;
    for (const e of fs.readdirSync(p)) walk(path.join(p, e));
  } else scanFile(p);
}

const args = process.argv.slice(2);
const strict = args.includes("--warnings-as-errors");
const targets = args.filter((a) => !a.startsWith("--"));
if (!targets.length) { console.error("Uso: node check_brand.js <archivo-o-carpeta> [...] [--warnings-as-errors]"); process.exit(2); }
for (const t of targets) { if (!fs.existsSync(t)) { console.error(`No existe: ${t}`); process.exit(2); } walk(t); }

for (const i of issues) console.log(`${i.file}:${i.line}  [${i.level.toUpperCase()}] ${i.msg}${i.text ? `\n    ${i.text}` : ""}`);
const nErr = issues.filter((i) => i.level === "error").length, nWarn = issues.length - nErr;
if (nErr || (strict && nWarn)) {
  console.log(`\nFALLA: ${nErr} error(es), ${nWarn} aviso(s) en ${filesChecked} archivo(s).`);
  process.exit(1);
}
console.log(`\nOK: ${filesChecked} archivo(s) cumplen el Nter Design System${nWarn ? ` (${nWarn} aviso(s) a revisar)` : ""}.`);
