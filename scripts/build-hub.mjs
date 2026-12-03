#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const REGISTRY_PATH = path.join(ROOT, "styles", "registry.json");
const DELIVERABLES_DIR = path.join(ROOT, "deliverables");
const OUTPUT_HTML = path.join(ROOT, "index.html");

function readJson(filePath) {
  return JSON.parse(fs.readFileSync(filePath, "utf8"));
}

function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function loadDeliverables() {
  if (!fs.existsSync(DELIVERABLES_DIR)) return [];
  const entries = fs.readdirSync(DELIVERABLES_DIR, { withFileTypes: true });
  const items = [];

  for (const entry of entries) {
    if (!entry.isDirectory()) continue;
    const manifestPath = path.join(DELIVERABLES_DIR, entry.name, "deliverable.json");
    if (!fs.existsSync(manifestPath)) continue;
    const data = readJson(manifestPath);
    const entryFile = data.entry || "index.html";
    items.push({
      id: data.id || entry.name,
      folder: entry.name,
      title: data.title || entry.name,
      summary: data.summary || "",
      date: data.date || "",
      style: data.style || "nter",
      type: data.type || "documento",
      status: data.status || "borrador",
      tags: Array.isArray(data.tags) ? data.tags : [],
      href: `deliverables/${entry.name}/${entryFile}`,
      author: data.author || ""
    });
  }

  return items.sort((a, b) => (b.date || "").localeCompare(a.date || "") || a.title.localeCompare(b.title));
}

function statusBadgeClass(status) {
  switch (status) {
    case "final":
      return "nds-badge--success";
    case "en-revision":
      return "nds-badge--warning";
    case "archivado":
      return "nds-badge--neutral";
    default:
      return "nds-badge--info";
  }
}

const DELIVERABLE_TYPES = [
  { id: "informe", label: "Informe", hint: "A4 · PDF", icon: "M6 2h9l5 5v15H6V2zm9 0v5h5M9 12h6M9 16h6" },
  { id: "video", label: "Vídeo", hint: "16:9 · MP4", icon: "M3 5h18v14H3V5zm7 4l5 3-5 3V9z" },
  { id: "presentacion", label: "Presentación", hint: "Slides · PPTX", icon: "M4 3h16v18H4V3zm4 5h8M8 12h8M8 16h5" },
  { id: "tabla", label: "Tabla", hint: "Google Sheets", icon: "M3 4h18v16H3V4zm0 5h18M9 9v11M15 9v11" },
  { id: "correo", label: "Correo", hint: "HTML · Borrador", icon: "M3 5h18v14H3V5zm0 2l9 6 9-6" }
];
const TYPE_MAP = Object.fromEntries(DELIVERABLE_TYPES.map((t) => [t.id, t]));

function statusLabel(status) {
  const labels = {
    final: "Final",
    "en-revision": "En revisión",
    borrador: "Borrador",
    archivado: "Archivado"
  };
  return labels[status] || status;
}

function renderHub() {
  const registry = readJson(REGISTRY_PATH);
  const styles = registry.styles || [];
  const activeStylesCount = styles.filter((s) => s.status === "active").length;
  const styleMap = Object.fromEntries(styles.map((s) => [s.id, s]));
  const deliverables = loadDeliverables();

  const statuses = [...new Set(deliverables.map((d) => d.status))].sort();
  const builtAt = new Date().toISOString().slice(0, 10);

  const cardsHtml =
    deliverables.length === 0
      ? `<div class="hub-empty" id="hub-empty-initial" data-nds-reveal>
          <p class="nds-eyebrow">Catálogo listo</p>
          <h3 class="hub-empty__title">Todavía no hay entregables publicados</h3>
          <p class="hub-empty__text">Cuando generes un entregable nuevo aparecerá aquí automáticamente, organizado y listo para abrir o filtrar por estilo, formato o estado.</p>
        </div>`
      : `<div class="hub-grid" id="deliverables-grid" data-nds-stagger>
          ${deliverables
            .map((item) => {
              const styleObj = styleMap[item.style];
              const styleName = styleObj ? styleObj.name : item.style;
              const typeObj = TYPE_MAP[item.type] || { id: item.type, label: item.type, hint: "", icon: "M6 2h12v20H6V2z" };
              const tagsLine = item.tags.slice(0, 4).join(" · ");
              const searchBlob = [item.title, item.summary, item.style, styleName, item.type, typeObj.label, typeObj.hint, item.status, ...item.tags]
                .join(" ")
                .toLowerCase();

              return `<article class="hub-card nds-lift-card" data-card="true" data-style="${escapeHtml(item.style)}" data-type="${escapeHtml(item.type)}" data-status="${escapeHtml(item.status)}" data-search="${escapeHtml(searchBlob)}">
                <div class="hub-card__top">
                  <span class="hub-type-pill hub-type-pill--${escapeHtml(item.type)}">
                    <svg class="nds-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="${typeObj.icon}"/></svg>
                    ${escapeHtml(typeObj.label)}${typeObj.hint ? ` · ${escapeHtml(typeObj.hint)}` : ""}
                  </span>
                  <span class="nds-badge ${statusBadgeClass(item.status)}">${escapeHtml(statusLabel(item.status))}</span>
                </div>
                <p class="hub-card__meta">${escapeHtml(item.date || "Sin fecha")} · ${escapeHtml(styleName)}</p>
                <h3 class="hub-card__title">${escapeHtml(item.title)}</h3>
                <p class="hub-card__summary">${escapeHtml(item.summary)}</p>
                ${tagsLine ? `<p class="hub-card__tags">${escapeHtml(tagsLine)}</p>` : ""}
                <div class="hub-card__footer">
                  <a class="nds-btn nds-btn--ghost-blue nds-arrow-hover hub-card__cta" href="${escapeHtml(item.href)}">Abrir entregable
                    <svg class="nds-icon nds-btn__icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6"/></svg>
                  </a>
                </div>
              </article>`;
            })
            .join("\n")}
        </div>
        <div class="hub-empty" id="hub-empty-filtered" hidden>
          <p class="nds-eyebrow">Sin resultados</p>
          <h3 class="hub-empty__title">Ningún entregable coincide con los filtros</h3>
          <p class="hub-empty__text">Prueba con otra búsqueda o limpia los filtros activos.</p>
          <button type="button" class="nds-btn nds-btn--outline nds-btn--sm" id="btn-clear-empty">Limpiar filtros</button>
        </div>`;

  const stylesCardsHtml = styles
    .map((s) => {
      const isDefault = s.id === registry.defaultStyle;
      return `<article class="hub-style-card nds-lift-card ${isDefault ? "nds-lift-card--orange" : ""}">
        <div class="hub-style-card__top">
          <span class="hub-style-card__id">${escapeHtml(s.id)}</span>
          ${isDefault ? `<span class="nds-badge nds-badge--solid-orange">Por defecto</span>` : `<span class="nds-badge nds-badge--neutral">${escapeHtml(s.status)}</span>`}
        </div>
        <h3 class="hub-style-card__title">${escapeHtml(s.name)}</h3>
        <p class="hub-style-card__desc">${escapeHtml(s.description)}</p>
        <p class="hub-style-card__meta">Formatos: ${escapeHtml((s.formats || []).join(", "))}</p>
      </article>`;
    })
    .join("\n");

  const html = `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Hub de Entregables · Nter</title>
  <link rel="icon" type="image/svg+xml" href="assets/styles/nter/logos/nter-symbol.svg">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Instrument+Sans:wght@400;500;700&family=Sora:wght@300;400;500;700&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="assets/styles/nter/nter-tokens.css">
  <link rel="stylesheet" href="assets/styles/nter/nter-components.css">
  <link rel="stylesheet" href="assets/styles/nter/nter-motion.css">
  <link rel="stylesheet" href="assets/hub.css">
  <script src="assets/styles/nter/nter-components.js" defer></script>
  <script src="assets/styles/nter/nter-motion.js" defer></script>
</head>
<body>
  <div class="nds-scroll-progress" aria-hidden="true">
    <div class="nds-scroll-progress__bar"></div>
  </div>

  <header class="hub-header">
    <div class="nds-container hub-header__bar">
      <a class="nds-logo" href="index.html">
        <img src="assets/styles/nter/logos/nter-color-on-light.svg" alt="Nter">
      </a>
      <nav aria-label="Navegación">
        <ul class="hub-header__nav">
          <li><a class="hub-header__link" href="#entregables">Entregables</a></li>
          <li><a class="hub-header__link" href="#estilos">Estilos</a></li>
        </ul>
      </nav>
      <div class="hub-header__tools">
        <a class="nds-btn nds-btn--ghost nds-btn--sm" href="/__auth/logout" id="btn-logout" hidden>Cerrar sesión</a>
      </div>
    </div>
  </header>

  <section class="hub-hero nds-magic-dark" data-nds-spotlight>
    <div class="nds-container hub-hero__inner">
      <div class="hub-hero__copy" data-nds-reveal>
        <span class="hub-hero__eyebrow">Espacio de trabajo</span>
        <h1 class="hub-hero__title">Hub de Entregables</h1>
        <p class="hub-hero__subtitle">Accede rápidamente a todos tus entregables, filtra por estilo o estado y consulta los sistemas de diseño disponibles.</p>
      </div>
      <div class="hub-hero__metrics" data-nds-stagger>
        <div class="hub-metric">
          <span class="hub-metric__value" data-nds-count="${deliverables.length}">${deliverables.length}</span>
          <span class="hub-metric__label">Entregables</span>
        </div>
        <div class="hub-metric">
          <span class="hub-metric__value" data-nds-count="${activeStylesCount}">${activeStylesCount}</span>
          <span class="hub-metric__label">Estilos activos</span>
        </div>
      </div>
    </div>
  </section>

  <main class="nds-container hub-main">
    <section class="hub-section" id="entregables" data-nds-reveal>
      <div class="hub-section__header">
        <div>
          <span class="nds-eyebrow">Catálogo</span>
          <h2 class="hub-section__title">Entregables</h2>
        </div>
        <p class="hub-count" id="hub-count">Mostrando ${deliverables.length} de ${deliverables.length}</p>
      </div>

      <div class="hub-controls" role="search" aria-label="Filtrar entregables">
        <div class="nds-field">
          <div class="nds-field__box">
            <label class="nds-field__label" for="filter-search">Buscar</label>
            <input class="nds-field__input" id="filter-search" type="search" placeholder="Título, resumen, etiqueta o estilo…">
          </div>
        </div>
        <div class="nds-field">
          <div class="nds-field__box">
            <label class="nds-field__label" for="filter-style">Estilo</label>
            <select class="nds-select" id="filter-style">
              <option value="">Todos los estilos</option>
              ${styles.map((s) => `<option value="${escapeHtml(s.id)}">${escapeHtml(s.name)}</option>`).join("")}
            </select>
            <svg class="nds-icon nds-field__chevron" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>
          </div>
        </div>
        <div class="nds-field">
          <div class="nds-field__box">
            <label class="nds-field__label" for="filter-type">Tipo</label>
            <select class="nds-select" id="filter-type">
              <option value="">Todos los tipos</option>
              ${DELIVERABLE_TYPES.map((t) => `<option value="${escapeHtml(t.id)}">${escapeHtml(t.label)} (${escapeHtml(t.hint)})</option>`).join("")}
            </select>
            <svg class="nds-icon nds-field__chevron" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>
          </div>
        </div>
        <div class="nds-field">
          <div class="nds-field__box">
            <label class="nds-field__label" for="filter-status">Estado</label>
            <select class="nds-select" id="filter-status">
              <option value="">Todos los estados</option>
              ${statuses.map((st) => `<option value="${escapeHtml(st)}">${escapeHtml(statusLabel(st))}</option>`).join("")}
            </select>
            <svg class="nds-icon nds-field__chevron" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>
          </div>
        </div>
        <button type="button" class="nds-btn nds-btn--ghost nds-btn--sm hub-controls__clear" id="btn-clear-filters" hidden>Limpiar</button>
      </div>

      ${cardsHtml}
    </section>

    <section class="hub-section" id="estilos" data-nds-reveal>
      <div class="hub-section__header">
        <div>
          <span class="nds-eyebrow">Design systems configurados</span>
          <h2 class="hub-section__title">Estilos disponibles</h2>
        </div>
      </div>
      <div class="hub-styles-grid" data-nds-stagger>
        ${stylesCardsHtml}
      </div>
    </section>
  </main>

  <footer class="hub-footer">
    <div class="nds-container hub-footer__inner">
      <a class="nds-logo" href="index.html">
        <img src="assets/styles/nter/logos/nter-color-on-dark.svg" alt="Nter">
      </a>
      <span class="hub-footer__meta">Actualizado el ${builtAt}</span>
    </div>
  </footer>

  <script>
    (() => {
      const searchEl = document.getElementById("filter-search");
      const styleEl = document.getElementById("filter-style");
      const typeEl = document.getElementById("filter-type");
      const statusEl = document.getElementById("filter-status");
      const clearBtn = document.getElementById("btn-clear-filters");
      const clearEmptyBtn = document.getElementById("btn-clear-empty");
      const countEl = document.getElementById("hub-count");
      const emptyFiltered = document.getElementById("hub-empty-filtered");
      const cards = Array.from(document.querySelectorAll('[data-card="true"]'));

      function applyFilters() {
        const q = (searchEl?.value || "").trim().toLowerCase();
        const style = styleEl?.value || "";
        const type = typeEl?.value || "";
        const status = statusEl?.value || "";
        const hasFilter = Boolean(q || style || type || status);
        let visible = 0;

        for (const card of cards) {
          const matchesSearch = !q || (card.dataset.search || "").includes(q);
          const matchesStyle = !style || card.dataset.style === style;
          const matchesType = !type || card.dataset.type === type;
          const matchesStatus = !status || card.dataset.status === status;
          const show = matchesSearch && matchesStyle && matchesType && matchesStatus;
          card.hidden = !show;
          if (show) visible += 1;
        }

        if (clearBtn) clearBtn.hidden = !hasFilter;
        if (countEl) {
          countEl.textContent = \`Mostrando \${visible} de \${cards.length}\`;
        }
        if (emptyFiltered) {
          emptyFiltered.hidden = !(cards.length > 0 && visible === 0);
        }
      }

      function clearAll() {
        if (searchEl) searchEl.value = "";
        if (styleEl) styleEl.value = "";
        if (typeEl) typeEl.value = "";
        if (statusEl) statusEl.value = "";
        applyFilters();
      }

      [searchEl, styleEl, typeEl, statusEl].forEach((el) => {
        if (!el) return;
        el.addEventListener("input", applyFilters);
        el.addEventListener("change", applyFilters);
      });
      if (clearBtn) clearBtn.addEventListener("click", clearAll);
      if (clearEmptyBtn) clearEmptyBtn.addEventListener("click", clearAll);

      const logoutBtn = document.getElementById("btn-logout");
      if (logoutBtn && (location.protocol === "http:" || location.protocol === "https:")) {
        logoutBtn.hidden = false;
      }
    })();
  </script>
</body>
</html>
`;

  fs.writeFileSync(OUTPUT_HTML, html, "utf8");
  console.log(`Hub generado en index.html (${deliverables.length} entregables, ${styles.length} estilos).`);
}

renderHub();
