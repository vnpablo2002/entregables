/* ==========================================================================
   Nter Design System — Motion & Interactive Polish Runtime (nter-motion.js)
   Progresivo: si JS no corre o prefers-reduced-motion está activo, todo es visible.
   ========================================================================== */

(() => {
  const prefersReduced =
    typeof window !== "undefined" &&
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function initScrollProgress() {
    const bar = document.querySelector(".nds-scroll-progress__bar");
    if (!bar) return;

    let rafId = 0;
    const update = () => {
      rafId = 0;
      const doc = document.documentElement;
      const max = doc.scrollHeight - doc.clientHeight;
      const progress = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      bar.style.transform = `scaleX(${progress})`;
    };

    const onScroll = () => {
      if (!rafId) rafId = window.requestAnimationFrame(update);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    update();
  }

  function initReveal() {
    const targets = Array.from(document.querySelectorAll("[data-nds-reveal], [data-nds-stagger]"));
    if (!targets.length) return;

    if (prefersReduced || typeof IntersectionObserver === "undefined") {
      targets.forEach((el) => el.classList.add("is-visible"));
      return;
    }

    document.documentElement.classList.add("nds-motion-ready");

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.08, rootMargin: "0px 0px -24px 0px" }
    );

    targets.forEach((el) => {
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.96) {
        el.classList.add("is-visible");
      } else {
        io.observe(el);
      }
    });
  }

  function initSpotlight() {
    if (prefersReduced) return;
    const surfaces = document.querySelectorAll("[data-nds-spotlight]");
    surfaces.forEach((surface) => {
      surface.addEventListener(
        "pointermove",
        (e) => {
          const rect = surface.getBoundingClientRect();
          const x = ((e.clientX - rect.left) / rect.width) * 100;
          const y = ((e.clientY - rect.top) / rect.height) * 100;
          surface.style.setProperty("--nds-mx", `${x.toFixed(1)}%`);
          surface.style.setProperty("--nds-my", `${y.toFixed(1)}%`);
          surface.style.setProperty("--nds-spot-opacity", "0.85");
        },
        { passive: true }
      );
      surface.addEventListener(
        "pointerleave",
        () => {
          surface.style.setProperty("--nds-spot-opacity", "0.5");
        },
        { passive: true }
      );
    });
  }

  function initCounters() {
    const counters = Array.from(document.querySelectorAll("[data-nds-count]"));
    if (!counters.length) return;

    const animateCounter = (el) => {
      if (el.dataset.ndsCounted === "true") return;
      el.dataset.ndsCounted = "true";
      const target = Number(el.dataset.ndsCount);
      if (!Number.isFinite(target)) return;
      const suffix = el.dataset.ndsSuffix || "";
      const prefix = el.dataset.ndsPrefix || "";
      if (prefersReduced || target === 0) {
        el.textContent = `${prefix}${target}${suffix}`;
        return;
      }
      const duration = 620;
      const start = performance.now();
      const step = (now) => {
        const t = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - t, 3);
        el.textContent = `${prefix}${Math.round(target * eased)}${suffix}`;
        if (t < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };

    if (typeof IntersectionObserver === "undefined" || prefersReduced) {
      counters.forEach(animateCounter);
      return;
    }

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            animateCounter(entry.target);
            io.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.2 }
    );
    counters.forEach((el) => io.observe(el));
  }

  function syncSegmentedTabs(container) {
    const indicator = container.querySelector(".nds-seg-tabs__indicator");
    const buttons = Array.from(container.querySelectorAll(".nds-seg-tabs__btn"));
    if (!indicator || !buttons.length) return;

    const firstTop = buttons[0].offsetTop;
    const isWrapped = buttons.some((b) => Math.abs(b.offsetTop - firstTop) > 4);
    container.classList.toggle("is-wrapped", isWrapped);
    if (isWrapped) return;

    const active =
      container.querySelector('.nds-seg-tabs__btn[aria-pressed="true"]') ||
      container.querySelector(".nds-seg-tabs__btn.is-active") ||
      buttons[0];

    if (!active) return;
    indicator.style.width = `${active.offsetWidth}px`;
    indicator.style.transform = `translateX(${active.offsetLeft}px)`;
  }

  function initSegmentedTabs() {
    const groups = Array.from(document.querySelectorAll("[data-nds-seg-tabs]"));
    if (!groups.length) return;

    groups.forEach((group) => {
      if (!group.querySelector(".nds-seg-tabs__indicator")) {
        const ind = document.createElement("span");
        ind.className = "nds-seg-tabs__indicator";
        ind.setAttribute("aria-hidden", "true");
        group.prepend(ind);
      }
      syncSegmentedTabs(group);
      group.addEventListener("click", (e) => {
        if (e.target.closest(".nds-seg-tabs__btn")) {
          requestAnimationFrame(() => syncSegmentedTabs(group));
        }
      });
    });

    window.addEventListener(
      "resize",
      () => groups.forEach((g) => syncSegmentedTabs(g)),
      { passive: true }
    );
  }

  function boot() {
    initScrollProgress();
    initReveal();
    initSpotlight();
    initCounters();
    initSegmentedTabs();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot, { once: true });
  } else {
    boot();
  }

  window.NdsMotion = {
    syncSegmentedTabs
  };
})();
