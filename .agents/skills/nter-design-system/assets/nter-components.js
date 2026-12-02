/* ==========================================================================
   Nter Design System — Comportamientos (vanilla JS, sin dependencias)
   Uso: cargar este archivo con defer al final del body (o incrustarlo inline).
   Se activa sobre el marcado de referencia (Anexo A / references/components.md).
   NterDS.init(contenedor) se puede llamar de nuevo sobre contenido añadido:
   no duplica eventos en elementos ya inicializados.
   ========================================================================== */
(function () {
  "use strict";

  // Marca un elemento como inicializado para una funcionalidad; devuelve false si ya lo estaba
  function once(el, key) {
    var attr = "ndsInit" + key;
    if (el.dataset[attr]) return false;
    el.dataset[attr] = "1";
    return true;
  }
  var globalBound = {};

  // Acordeón exclusivo: abrir uno cierra el anterior
  function initAccordions(root) {
    root.querySelectorAll(".nds-accordion").forEach(function (acc) {
      acc.querySelectorAll(".nds-accordion__trigger").forEach(function (trigger) {
        if (!once(trigger, "Acc")) return;
        trigger.addEventListener("click", function () {
          var item = trigger.closest(".nds-accordion__item");
          var willOpen = !item.classList.contains("is-open");
          acc.querySelectorAll(".nds-accordion__item.is-open").forEach(function (open) {
            open.classList.remove("is-open");
            var t = open.querySelector(".nds-accordion__trigger");
            if (t) t.setAttribute("aria-expanded", "false");
          });
          if (willOpen) {
            item.classList.add("is-open");
            trigger.setAttribute("aria-expanded", "true");
          }
        });
      });
    });
  }

  // Tabs con teclado (flechas, Inicio, Fin)
  function initTabs(root) {
    root.querySelectorAll(".nds-tabs").forEach(function (tabs) {
      if (!once(tabs, "Tabs")) return;
      var list = Array.prototype.slice.call(tabs.querySelectorAll('[role="tab"]'));
      function select(tab) {
        list.forEach(function (t) {
          var on = t === tab;
          t.setAttribute("aria-selected", on ? "true" : "false");
          t.tabIndex = on ? 0 : -1;
          var panel = document.getElementById(t.getAttribute("aria-controls"));
          if (panel) panel.hidden = !on;
        });
      }
      list.forEach(function (tab, i) {
        tab.addEventListener("click", function () { select(tab); });
        tab.addEventListener("keydown", function (e) {
          var next = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: list.length - 1 }[e.key];
          if (next === undefined) return;
          e.preventDefault();
          var target = list[(next + list.length) % list.length];
          select(target);
          target.focus();
        });
      });
    });
  }

  // Header: mega menú, columna 1 dinámica y menú móvil
  function closeMegamenus(header) {
    header.querySelectorAll("[data-megamenu]").forEach(function (t) {
      t.setAttribute("aria-expanded", "false");
      var m = document.getElementById(t.getAttribute("data-megamenu"));
      if (m) m.classList.remove("is-open");
    });
  }
  function initHeader(root) {
    root.querySelectorAll(".nds-header").forEach(function (header) {
      if (!once(header, "Header")) return;
      var triggers = header.querySelectorAll("[data-megamenu]");
      triggers.forEach(function (t) {
        t.addEventListener("click", function () {
          var open = t.getAttribute("aria-expanded") === "true";
          closeMegamenus(header);
          if (!open) {
            t.setAttribute("aria-expanded", "true");
            var m = document.getElementById(t.getAttribute("data-megamenu"));
            if (m) m.classList.add("is-open");
          }
        });
      });
      header.querySelectorAll(".nds-megamenu").forEach(function (menu) {
        var items = menu.querySelectorAll(".nds-megamenu__item[data-panel]");
        items.forEach(function (item) {
          function activate() {
            items.forEach(function (i) { i.classList.toggle("is-active", i === item); });
            menu.querySelectorAll("[data-panel-content]").forEach(function (p) {
              p.hidden = p.getAttribute("data-panel-content") !== item.getAttribute("data-panel");
            });
          }
          item.addEventListener("mouseenter", activate);
          item.addEventListener("click", activate);
        });
      });
      var burger = header.querySelector(".nds-header__menu-toggle");
      if (burger) {
        burger.addEventListener("click", function () {
          var open = header.classList.toggle("is-menu-open");
          burger.setAttribute("aria-expanded", open ? "true" : "false");
        });
      }
    });
    // Un único listener global: cierra al hacer clic fuera o en un enlace del menú (sin bloquear otros manejadores)
    if (!globalBound.header) {
      globalBound.header = true;
      document.addEventListener("click", function (e) {
        document.querySelectorAll(".nds-header").forEach(function (header) {
          var inTrigger = e.target.closest("[data-megamenu]");
          var inMenu = e.target.closest(".nds-megamenu");
          var onLink = e.target.closest("a[href]");
          if (inTrigger && header.contains(inTrigger)) return;
          if (inMenu && header.contains(inMenu) && !onLink) return;
          closeMegamenus(header);
          if (onLink && header.contains(onLink) && header.classList.contains("is-menu-open")) {
            header.classList.remove("is-menu-open");
            var burger = header.querySelector(".nds-header__menu-toggle");
            if (burger) burger.setAttribute("aria-expanded", "false");
          }
        });
      });
      document.addEventListener("keydown", function (e) {
        if (e.key === "Escape") document.querySelectorAll(".nds-header").forEach(closeMegamenus);
      });
    }
  }

  // Filter tags: salida animada antes de quitar el nodo
  function initFilterTags() {
    if (globalBound.tags) return;
    globalBound.tags = true;
    document.addEventListener("click", function (e) {
      var btn = e.target.closest(".nds-filter-tags .nds-badge__remove");
      if (!btn) return;
      var tag = btn.closest(".nds-badge");
      if (tag.classList.contains("is-leaving")) return;
      tag.classList.add("is-leaving");
      setTimeout(function () {
        tag.dispatchEvent(new CustomEvent("nds:remove", { bubbles: true, detail: { value: tag.dataset.value } }));
        tag.remove();
      }, 200);
    });
  }

  // Filter bar / desplegables: estado abierto del disparador y su panel (aria-controls)
  function dropdownTriggers() {
    return document.querySelectorAll(".nds-filter-btn[aria-expanded], .nds-dropdown > [aria-expanded]");
  }
  function setOpen(btn, open) {
    btn.setAttribute("aria-expanded", open ? "true" : "false");
    var panel = btn.getAttribute("aria-controls") && document.getElementById(btn.getAttribute("aria-controls"));
    if (panel) panel.hidden = !open;
  }
  function initFilterBar(root) {
    root.querySelectorAll(".nds-filter-btn[aria-expanded], .nds-dropdown > [aria-expanded]").forEach(function (btn) {
      if (!once(btn, "Drop")) return;
      btn.addEventListener("click", function () {
        var open = btn.getAttribute("aria-expanded") !== "true";
        dropdownTriggers().forEach(function (other) { if (other !== btn) setOpen(other, false); });
        setOpen(btn, open);
      });
    });
    root.querySelectorAll(".nds-dropdown__panel").forEach(function (p) {
      if (!once(p, "Panel")) return;
      p.addEventListener("click", function (e) {
        // Elegir una opción (ordenar) cierra el panel; marcar checkboxes (filtrar) lo deja abierto
        var option = e.target.closest(".nds-dropdown__option");
        if (!option) return;
        p.querySelectorAll(".nds-dropdown__option").forEach(function (o) { o.setAttribute("aria-selected", o === option ? "true" : "false"); });
        var trigger = document.querySelector("[aria-controls='" + p.id + "']");
        if (trigger) setOpen(trigger, false);
      });
    });
    if (!globalBound.drop) {
      globalBound.drop = true;
      // Cierra al hacer clic fuera del disparador y de su panel (sin bloquear otros manejadores)
      document.addEventListener("click", function (e) {
        dropdownTriggers().forEach(function (b) {
          var panel = b.getAttribute("aria-controls") && document.getElementById(b.getAttribute("aria-controls"));
          if (b.contains(e.target) || (panel && panel.contains(e.target))) return;
          setOpen(b, false);
        });
      });
      document.addEventListener("keydown", function (e) {
        if (e.key === "Escape") dropdownTriggers().forEach(function (b) { setOpen(b, false); });
      });
    }
  }

  // Input y select: estado Filled cuando pierde el foco con contenido
  function initFields(root) {
    root.querySelectorAll(".nds-field__input, .nds-field .nds-select").forEach(function (input) {
      if (!once(input, "Field")) return;
      var field = input.closest(".nds-field");
      if (!field) return;
      function sync() { field.classList.toggle("is-filled", String(input.value).trim() !== "" && document.activeElement !== input); }
      input.addEventListener("blur", sync);
      input.addEventListener("change", sync);
      input.addEventListener("focus", function () { field.classList.remove("is-filled"); });
      sync();
    });
  }

  // Subida de archivo: muestra el nombre elegido
  function initFiles(root) {
    root.querySelectorAll(".nds-file input[type='file']").forEach(function (input) {
      if (!once(input, "File")) return;
      var field = input.closest(".nds-file"), name = field.querySelector(".nds-file__name");
      var empty = name ? name.textContent : "";
      input.addEventListener("change", function () {
        var file = input.files && input.files[0];
        if (name) name.textContent = file ? file.name : empty;
        field.classList.toggle("is-filled", !!file);
      });
    });
  }

  // Slider dots
  function initDots(root) {
    root.querySelectorAll(".nds-dots").forEach(function (group) {
      if (!once(group, "Dots")) return;
      var dots = group.querySelectorAll(".nds-dot");
      dots.forEach(function (dot, i) {
        dot.addEventListener("click", function () {
          dots.forEach(function (d) { d.setAttribute("aria-selected", d === dot ? "true" : "false"); });
          group.dispatchEvent(new CustomEvent("nds:slide", { bubbles: true, detail: { index: i } }));
        });
      });
    });
  }

  function init(root) {
    root = root || document;
    initAccordions(root); initTabs(root); initHeader(root);
    initFilterTags(); initFilterBar(root); initFields(root); initFiles(root); initDots(root);
  }

  window.NterDS = { init: init };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", function () { init(); });
  else init();
})();
