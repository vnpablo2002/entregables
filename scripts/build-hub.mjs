#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const REGISTRY_PATH = path.join(ROOT, "styles", "registry.json");
const DELIVERABLES_DIR = path.join(ROOT, "deliverables");
const SPECS_DIR = path.join(ROOT, "openspec", "specs");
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
      spec: data.spec || "",
      author: data.author || ""
    });
  }

  return items.sort((a, b) => (b.date || "").localeCompare(a.date || "") || a.title.localeCompare(b.title));
}

function countSpecs() {
  if (!fs.existsSync(SPECS_DIR)) return 0;
  return fs
    .readdirSync(SPECS_DIR, { withFileTypes: true })
    .filter((d) => d.isDirectory() && fs.existsSync(path.join(SPECS_DIR, d.name, "spec.md"))).length;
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
  const styleMap = Object.fromEntries(styles.map((s) => [s.id, s]));
  const deliverables = loadDeliverables();
  const specsCount = countSpecs();

  const types = [...new Set(deliverables.map((d) => d.type))].sort();
  const statuses = [...new Set(deliverables.map((d) => d.status))].sort();
  const builtAt = new Date().toISOString().slice(0, 10);

  const cardsHtml =
    deliverables.length === 0
      ? `<div class="hub-empty" id="hub-empty-initial">
          <p class="nds-eyebrow">Catálogo listo</p>
          <h3 class="hub-empty__title">Todavía no hay entregables generados</h3>
          <p class="hub-empty__text">Pide un entregable indicando el estilo que quieres aplicar (por ejemplo: «crea un informe HTML de métricas Q4 con estilo nter»). La skill <strong>generador-entregables</strong> creará la spec en OpenSpec, generará el entregable en <code>deliverables/</code> y actualizará este Hub automáticamente.</p>
        </div>`
      : `<div class="nds-card-grid" id="deliverables-grid">
          ${deliverables
            .map((item) => {
              const styleObj = styleMap[item.style];
              const styleName = styleObj ? styleObj.name : item.style;
              const tagsHtml = item.tags
                .map((t) => `<span class="nds-badge nds-badge--neutral">${escapeHtml(t)}</span>`)
                .join("");
              const specHtml = item.spec
                ? `<a class="hub-spec-link" href="${escapeHtml(item.spec)}" target="_blank" rel="noopener">Ver spec</a>`
                : "";
              const searchBlob = [item.title, item.summary, item.style, styleName, item.type, item.status, ...item.tags]
                .join(" ")
                .toLowerCase();

              return `<article class="nds-card" data-card="true" data-style="${escapeHtml(item.style)}" data-type="${escapeHtml(item.type)}" data-status="${escapeHtml(item.status)}" data-search="${escapeHtml(searchBlob)}">
                <div class="nds-card__body">
                  <div class="hub-card__badges">
                    <span class="nds-badge nds-badge--subtle">${escapeHtml(styleName)}</span>
                    <span class="nds-badge ${statusBadgeClass(item.status)}">${escapeHtml(statusLabel(item.status))}</span>
                    <span class="nds-badge nds-badge--neutral">${escapeHtml(item.type)}</span>
                  </div>
                  <p class="nds-card__meta">${escapeHtml(item.date || "Sin fecha")}${item.author ? ` · ${escapeHtml(item.author)}` : ""}</p>
                  <h3 class="nds-card__title">${escapeHtml(item.title)}</h3>
                  <p class="nds-card__text">${escapeHtml(item.summary)}</p>
                  ${tagsHtml ? `<div class="hub-card__tags">${tagsHtml}</div>` : ""}
                  <div class="nds-card__footer hub-card__actions">
                    <a class="nds-btn nds-btn--ghost-blue" href="${escapeHtml(item.href)}">Abrir entregable
                      <svg class="nds-icon nds-btn__icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6"/></svg>
                    </a>
                    ${specHtml}
                  </div>
                </div>
              </article>`;
            })
            .join("\n")}
        </div>
        <div class="hub-empty" id="hub-empty-filtered" hidden>
          <p class="nds-eyebrow">Sin resultados</p>
          <h3 class="hub-empty__title">Ningún entregable coincide con los filtros actuales</h3>
          <p class="hub-empty__text">Prueba a limpiar la búsqueda o cambiar el estilo, tipo o estado seleccionados.</p>
          <button type="button" class="nds-btn nds-btn--outline nds-btn--sm" id="btn-clear-empty">Limpiar filtros</button>
        </div>`;

  const stylesCardsHtml = styles
    .map((s) => {
      const isDefault = s.id === registry.defaultStyle;
      return `<article class="hub-style-card">
        <div class="hub-style-card__top">
          <span class="nds-badge ${isDefault ? "nds-badge--solid-blue" : "nds-badge--subtle"}">${escapeHtml(s.id)}</span>
          ${isDefault ? `<span class="nds-badge nds-badge--solid-orange">Por defecto</span>` : `<span class="nds-badge nds-badge--neutral">${escapeHtml(s.status)}</span>`}
        </div>
        <h3 class="hub-style-card__title">${escapeHtml(s.name)}</h3>
        <p class="hub-style-card__desc">${escapeHtml(s.description)}</p>
        <p class="hub-style-card__meta">Skill: <code>${escapeHtml(s.skill)}</code> · Formatos: ${escapeHtml((s.formats || []).join(", "))}</p>
      </article>`;
    })
    .join("\n");

  const html = `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Hub de Entregables · Nter Design System</title>
  <link rel="icon" type="image/svg+xml" href="assets/styles/nter/logos/nter-symbol.svg">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Instrument+Sans:wght@400;500;700&family=Sora:wght@300;400;500;700&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="assets/styles/nter/nter-tokens.css">
  <link rel="stylesheet" href="assets/styles/nter/nter-components.css">
  <link rel="stylesheet" href="assets/hub.css">
  <script src="assets/styles/nter/nter-components.js" defer></script>
</head>
<body>
  <header class="nds-header">
    <div class="nds-container nds-header__bar">
      <a class="nds-logo" href="index.html">
        <img src="assets/styles/nter/logos/nter-color-on-light.svg" alt="Nter">
      </a>
      <nav aria-label="Principal">
        <ul class="nds-header__nav">
          <li><a class="nds-header__link" href="#entregables">Entregables</a></li>
          <li><a class="nds-header__link" href="#estilos">Estilos</a></li>
          <li><a class="nds-header__link" href="openspec/specs/deliverables-system/spec.md" target="_blank" rel="noopener">OpenSpec</a></li>
        </ul>
      </nav>
      <div class="nds-header__tools">
        <a class="nds-btn nds-btn--outline nds-btn--sm" href="https://github.com/vnpablo2002/entregables" target="_blank" rel="noopener">Repositorio</a>
        <a class="nds-btn nds-btn--ghost nds-btn--sm" href="/__auth/logout" id="btn-logout" hidden>Cerrar sesión</a>
      </div>
    </div>
  </header>

  <main class="nds-container hub-main">
    <section class="nds-heading nds-heading--split">
      <div class="nds-heading__group">
        <span class="nds-eyebrow">Biblioteca specs-driven</span>
        <h1 class="nds-heading__title">Hub de Entregables</h1>
      </div>
      <div class="nds-heading__group">
        <p class="nds-heading__text">Acceso centralizado a todos los entregables generados en este repositorio, filtrables por estilo visual, formato y estado, con trazabilidad completa en OpenSpec.</p>
        <div class="nds-heading__actions">
          <a class="nds-btn nds-btn--primary" href="#entregables">Explorar entregables
            <svg class="nds-icon nds-btn__icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6"/></svg>
          </a>
          <a class="nds-btn nds-btn--outline" href="#estilos">Ver estilos</a>
        </div>
      </div>
    </section>

    <section class="hub-section" aria-label="Resumen">
      <div class="nds-facts">
        <div class="nds-fact nds-fact--metric">
          <span class="nds-fact__number">${deliverables.length}</span>
          <span class="nds-fact__label">Entregables publicados</span>
        </div>
        <div class="nds-fact nds-fact--metric">
          <span class="nds-fact__number">${styles.filter((s) => s.status === "active").length}</span>
          <span class="nds-fact__label">Estilos activos en catálogo</span>
        </div>
        <div class="nds-fact nds-fact--metric">
          <span class="nds-fact__number">${specsCount}</span>
          <span class="nds-fact__label">Especificaciones en OpenSpec</span>
        </div>
      </div>
    </section>

    <section class="hub-section" id="entregables">
      <div class="hub-section__header">
        <div>
          <span class="nds-eyebrow">Catálogo</span>
          <h2 class="nds-heading__title">Entregables</h2>
        </div>
        <p class="hub-count" id="hub-count">Mostrando ${deliverables.length} de ${deliverables.length} entregables</p>
      </div>

      <div class="hub-controls" role="search" aria-label="Filtrar entregables">
        <div class="nds-field">
          <div class="nds-field__box">
            <label class="nds-field__label" for="filter-search">Buscar</label>
            <input class="nds-field__input" id="filter-search" type="search" placeholder="Título, resumen, tag o estilo…">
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
              ${types.map((t) => `<option value="${escapeHtml(t)}">${escapeHtml(t)}</option>`).join("")}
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
      </div>

      <div class="hub-controls__reset">
        <button type="button" class="nds-btn nds-btn--ghost nds-btn--sm" id="btn-clear-filters">Limpiar filtros</button>
      </div>

      ${cardsHtml}
    </section>

    <section class="hub-section" id="estilos">
      <div class="hub-section__header">
        <div>
          <span class="nds-eyebrow">Design systems configurados</span>
          <h2 class="nds-heading__title">Estilos disponibles</h2>
        </div>
      </div>
      <div class="hub-styles-grid">
        ${stylesCardsHtml}
      </div>
    </section>
  </main>

  <footer class="nds-footer">
    <div class="nds-container">
      <div class="nds-footer__grid">
        <div>
          <a class="nds-logo nds-logo--large" href="index.html">
            <img src="assets/styles/nter/logos/nter-color-on-dark.svg" alt="Nter">
          </a>
          <p>Repositorio multi-estilo de entregables con memoria OpenSpec.</p>
        </div>
        <div>
          <h4>Navegación</h4>
          <ul class="nds-footer__list">
            <li><a href="#entregables">Entregables</a></li>
            <li><a href="#estilos">Estilos disponibles</a></li>
          </ul>
        </div>
        <div>
          <h4>Sistema</h4>
          <ul class="nds-footer__list">
            <li><a href="styles/registry.json" target="_blank" rel="noopener">styles/registry.json</a></li>
            <li><a href="openspec/specs/deliverables-system/spec.md" target="_blank" rel="noopener">OpenSpec</a></li>
          </ul>
        </div>
      </div>
      <div class="nds-footer__bottom nds-footer__bottom-row">
        <span>Actualizado el ${builtAt}</span>
        <span>Hub construido con Nter Design System</span>
      </div>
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

        if (countEl) {
          countEl.textContent = \`Mostrando \${visible} de \${cards.length} entregables\`;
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
      const logoutBtn = document.getElementById("btn-logout");
      if (logoutBtn && (location.protocol === "http:" || location.protocol === "https:")) {
        logoutBtn.hidden = false;
      }
      if (clearEmptyBtn) clearEmptyBtn.addEventListener("click", clearAll);
    })();
  </script>
</body>
</html>
`;

  fs.writeFileSync(OUTPUT_HTML, html, "utf8");
  console.log(`Hub generado en index.html (${deliverables.length} entregables, ${styles.length} estilos, ${specsCount} specs).`);
}

renderHub();
