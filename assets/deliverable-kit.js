/* ==========================================================================
   Deliverable Kit — Runtime interactivo y exportaciones en 1 clic
   Soporta:
   1. informe      -> Generar y descargar PDF
   2. video        -> Player horizontal estilo editor + exportar MP4
   3. presentacion -> Slides verticales + generación y descarga PPTX nativa
   4. tabla        -> Ordenación/búsqueda + exportar a Google Sheets (TSV/CSV)
   5. correo       -> Borrador .eml (X-Unsent: 1) sin pie/firma + copiar HTML
   ========================================================================== */

(() => {
  /* ---- Utilidades comunes ---- */
  function showToast(message) {
    let toast = document.getElementById("dk-toast");
    if (!toast) {
      toast = document.createElement("div");
      toast.id = "dk-toast";
      toast.className = "dk-toast";
      toast.setAttribute("role", "status");
      toast.setAttribute("aria-live", "polite");
      document.body.appendChild(toast);
    }
    toast.textContent = message;
    toast.classList.add("is-visible");
    clearTimeout(toast._timer);
    toast._timer = setTimeout(() => toast.classList.remove("is-visible"), 3400);
  }

  function downloadBlob(blob, filename) {
    const url = URL.createObjectURL(blob);
    let a;
    try {
      a = document.createElement("a");
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
    } finally {
      if (a) a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1500);
    }
  }

  function slugify(text) {
    return String(text || "entregable")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "") || "entregable";
  }

  /* ---- 1. INFORME -> Exportar PDF ---- */
  let activePdfDialog = null;

  function exportPdf(filename, rendererName) {
    if (activePdfDialog) {
      if (activePdfDialog.open) activePdfDialog.querySelector("[data-pdf-close]").focus();
      return;
    }

    const previousFocus = document.activeElement;
    const dialog = document.createElement("dialog");
    dialog.className = "dk-pdf-dialog";
    dialog.setAttribute("aria-labelledby", "dk-pdf-title");
    dialog.setAttribute("aria-describedby", "dk-pdf-status");
    dialog.innerHTML = `
      <h2 id="dk-pdf-title">Exportar PDF</h2>
      <p id="dk-pdf-status" class="dk-pdf-dialog__status" role="status" aria-live="polite">Preparando la exportación…</p>
      <div class="dk-pdf-dialog__actions">
        <button type="button" class="dk-pdf-dialog__button dk-pdf-dialog__button--primary" data-pdf-download hidden>Descargar</button>
        <button type="button" class="dk-pdf-dialog__button dk-pdf-dialog__button--primary" data-pdf-retry hidden>Reintentar</button>
        <button type="button" class="dk-pdf-dialog__button" data-pdf-close>Cerrar</button>
      </div>`;
    const status = dialog.querySelector("[role=status]");
    const download = dialog.querySelector("[data-pdf-download]");
    const retry = dialog.querySelector("[data-pdf-retry]");
    const close = dialog.querySelector("[data-pdf-close]");
    let pdf = null;

    async function generate() {
      pdf = null;
      download.hidden = true;
      retry.hidden = true;
      status.textContent = "Generando el PDF. Esto puede tardar unos instantes…";
      close.focus();

      // Permite pintar el diálogo antes de ejecutar un renderer síncrono.
      await new Promise((resolve) => requestAnimationFrame(() => setTimeout(resolve, 0)));
      if (!dialog.open) return;

      try {
        if (!rendererName || typeof window[rendererName] !== "function") {
          throw new Error("No está disponible el generador de PDF de este informe.");
        }
        const result = await window[rendererName]();
        if (!dialog.open) return;
        if (!(result instanceof Blob) || result.type.toLowerCase() !== "application/pdf" || result.size < 5) {
          throw new Error("El generador no devolvió un PDF válido.");
        }
        const header = new Uint8Array(await result.slice(0, 5).arrayBuffer());
        if (!dialog.open) return;
        if (header[0] !== 0x25 || header[1] !== 0x50 || header[2] !== 0x44 || header[3] !== 0x46 || header[4] !== 0x2d) {
          throw new Error("El generador no devolvió un PDF válido.");
        }
        pdf = result;
        status.textContent = "El PDF está listo para descargar.";
        download.hidden = false;
        download.focus();
      } catch (error) {
        if (!dialog.open) return;
        status.textContent = error instanceof Error && error.message
          ? `No se pudo generar el PDF. ${error.message}`
          : "No se pudo generar el PDF. Inténtalo de nuevo.";
        retry.hidden = false;
        retry.focus();
      }
    }

    download.addEventListener("click", () => {
      if (!pdf) return;
      try {
        downloadBlob(pdf, filename || `${slugify(document.title)}.pdf`);
      } catch (error) {
        status.textContent = "No se pudo iniciar la descarga. Inténtalo de nuevo.";
      }
    });
    retry.addEventListener("click", generate);
    close.addEventListener("click", () => dialog.close());
    dialog.addEventListener("close", () => {
      pdf = null;
      activePdfDialog = null;
      dialog.remove();
      if (previousFocus && previousFocus.isConnected && typeof previousFocus.focus === "function") previousFocus.focus();
    }, { once: true });
    activePdfDialog = dialog;
    document.body.appendChild(dialog);
    dialog.showModal();
    generate();
  }

  /* ---- 2. VIDEO -> Controles tipo editor + exportar MP4 ---- */
  function formatTimecode(sec) {
    const s = Number.isFinite(sec) && sec > 0 ? sec : 0;
    const mins = Math.floor(s / 60);
    const rem = s % 60;
    const whole = Math.floor(rem);
    const centis = Math.floor((rem - whole) * 100);
    return `${String(mins).padStart(2, "0")}:${String(whole).padStart(2, "0")}.${String(centis).padStart(2, "0")}`;
  }

  function initVideoEditors() {
    document.querySelectorAll("[data-dk-video]").forEach((shell) => {
      const video = shell.querySelector("video");
      const stage = shell.querySelector(".dk-video-stage");
      const playOverlayBtn = shell.querySelector("[data-dk-video-play]");
      const toggleBtn = shell.querySelector("[data-dk-video-toggle]");
      const scrubber = shell.querySelector("[data-dk-video-scrubber]");
      const timecode = shell.querySelector("[data-dk-video-timecode]");
      const volumeSlider = shell.querySelector("[data-dk-video-volume]");
      const muteBtn = shell.querySelector("[data-dk-video-mute]");
      const speedSelect = shell.querySelector("[data-dk-video-speed]");
      const exportBtn = shell.querySelector("[data-dk-export-mp4]");
      if (!video) return;

      const fps = Number(shell.dataset.fps || 30);
      const frameStep = 1 / fps;

      const syncUi = () => {
        if (stage) stage.classList.toggle("is-playing", !video.paused);
        if (toggleBtn) toggleBtn.textContent = video.paused ? "Reproducir" : "Pausar";
        if (scrubber && Number.isFinite(video.duration) && video.duration > 0) {
          scrubber.max = String(video.duration);
          scrubber.value = String(video.currentTime);
        }
        if (timecode) {
          timecode.textContent = `${formatTimecode(video.currentTime)} / ${formatTimecode(video.duration)}`;
        }
        if (muteBtn) muteBtn.textContent = video.muted || video.volume === 0 ? "Activar audio" : "Silenciar";
      };

      const togglePlay = () => {
        if (video.paused) {
          video.play().catch(() => {});
        } else {
          video.pause();
        }
      };

      if (stage) stage.addEventListener("click", togglePlay);
      if (playOverlayBtn) {
        playOverlayBtn.addEventListener("click", (e) => {
          e.stopPropagation();
          togglePlay();
        });
      }
      if (toggleBtn) toggleBtn.addEventListener("click", togglePlay);

      shell.querySelectorAll("[data-dk-video-step]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const raw = btn.dataset.dkVideoStep;
          const delta = raw === "frame-back" ? -frameStep : raw === "frame-fwd" ? frameStep : Number(raw || 0);
          video.currentTime = Math.max(0, Math.min(video.duration || Infinity, video.currentTime + delta));
          syncUi();
        });
      });

      if (scrubber) {
        scrubber.addEventListener("input", () => {
          video.currentTime = Number(scrubber.value);
          syncUi();
        });
      }

      if (volumeSlider) {
        volumeSlider.addEventListener("input", () => {
          const vol = Number(volumeSlider.value);
          video.volume = Math.max(0, Math.min(1, vol));
          video.muted = vol === 0;
          syncUi();
        });
      }

      if (muteBtn) {
        muteBtn.addEventListener("click", () => {
          video.muted = !video.muted;
          if (!video.muted && video.volume === 0) video.volume = 0.8;
          if (volumeSlider) volumeSlider.value = video.muted ? "0" : String(video.volume);
          syncUi();
        });
      }

      if (speedSelect) {
        speedSelect.addEventListener("change", () => {
          video.playbackRate = Number(speedSelect.value) || 1;
        });
      }

      if (exportBtn) {
        exportBtn.addEventListener("click", () => {
          const src = exportBtn.dataset.dkExportMp4 || video.currentSrc || video.querySelector("source")?.getAttribute("src");
          if (!src) {
            showToast("No se encontró archivo MP4 asociado.");
            return;
          }
          const a = document.createElement("a");
          a.href = src;
          a.download = `${slugify(document.title)}.mp4`;
          document.body.appendChild(a);
          a.click();
          a.remove();
          showToast("Descargando vídeo en formato MP4…");
        });
      }

      ["play", "pause", "timeupdate", "loadedmetadata", "volumechange"].forEach((ev) =>
        video.addEventListener(ev, syncUi)
      );
      syncUi();
    });
  }

  /* ---- 3. PRESENTACIÓN -> Generador ZIP + PPTX nativo (vertical 3:4) ---- */
  function crc32(bytes) {
    let crc = 0xffffffff;
    for (let i = 0; i < bytes.length; i++) {
      crc ^= bytes[i];
      for (let j = 0; j < 8; j++) {
        crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0); // brand-ignore (CRC32 polynomial)
      }
    }
    return (crc ^ 0xffffffff) >>> 0;
  }

  function createZip(files) {
    const encoder = new TextEncoder();
    const localParts = [];
    const centralParts = [];
    let offset = 0;

    for (const file of files) {
      const nameBytes = encoder.encode(file.name);
      const dataBytes = typeof file.data === "string" ? encoder.encode(file.data) : file.data;
      const crc = crc32(dataBytes);

      const local = new Uint8Array(30 + nameBytes.length);
      const lv = new DataView(local.buffer);
      lv.setUint32(0, 0x04034b50, true); // brand-ignore (ZIP local header signature)
      lv.setUint16(4, 20, true);
      lv.setUint16(8, 0, true);
      lv.setUint32(14, crc, true);
      lv.setUint32(18, dataBytes.length, true);
      lv.setUint32(22, dataBytes.length, true);
      lv.setUint16(26, nameBytes.length, true);
      local.set(nameBytes, 30);
      localParts.push(local, dataBytes);

      const central = new Uint8Array(46 + nameBytes.length);
      const cv = new DataView(central.buffer);
      cv.setUint32(0, 0x02014b50, true); // brand-ignore (ZIP central directory signature)
      cv.setUint16(4, 20, true);
      cv.setUint16(6, 20, true);
      cv.setUint16(10, 0, true);
      cv.setUint32(16, crc, true);
      cv.setUint32(20, dataBytes.length, true);
      cv.setUint32(24, dataBytes.length, true);
      cv.setUint16(28, nameBytes.length, true);
      cv.setUint32(42, offset, true);
      central.set(nameBytes, 46);
      centralParts.push(central);

      offset += local.length + dataBytes.length;
    }

    const centralSize = centralParts.reduce((sum, p) => sum + p.length, 0);
    const eocd = new Uint8Array(22);
    const ev = new DataView(eocd.buffer);
    ev.setUint32(0, 0x06054b50, true); // brand-ignore (ZIP EOCD signature)
    ev.setUint16(8, files.length, true);
    ev.setUint16(10, files.length, true);
    ev.setUint32(12, centralSize, true);
    ev.setUint32(16, offset, true);

    return new Blob([...localParts, ...centralParts, eocd], {
      type: "application/vnd.openxmlformats-officedocument.presentationml.presentation"
    });
  }

  function xmlEscape(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&apos;");
  }

  function buildPptxBlob(slides) {
    const cx = 6858000; // 7.5 in (vertical 3:4)
    const cy = 9144000; // 10 in
    const files = [];

    const slideOverrides = slides
      .map(
        (_, i) =>
          `<Override PartName="/ppt/slides/slide${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slide+xml"/>`
      )
      .join("");

    files.push({
      name: "[Content_Types].xml",
      data: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/ppt/presentation.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.presentation.main+xml"/>
  <Override PartName="/ppt/slideLayouts/slideLayout1.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slideLayout+xml"/>
  <Override PartName="/ppt/slideMasters/slideMaster1.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slideMaster+xml"/>
  ${slideOverrides}
</Types>`
    });

    files.push({
      name: "_rels/.rels",
      data: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="ppt/presentation.xml"/>
</Relationships>`
    });

    const sldIdLst = slides
      .map((_, i) => `<p:sldId id="${256 + i}" r:id="rId${i + 2}"/>`)
      .join("");
    const presRels = slides
      .map(
        (_, i) =>
          `<Relationship Id="rId${i + 2}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slide" Target="slides/slide${i + 1}.xml"/>`
      )
      .join("");

    files.push({
      name: "ppt/presentation.xml",
      data: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<p:presentation xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main">
  <p:sldMasterIdLst><p:sldMasterId id="2147483648" r:id="rId1"/></p:sldMasterIdLst>
  <p:sldIdLst>${sldIdLst}</p:sldIdLst>
  <p:sldSz cx="${cx}" cy="${cy}" type="custom"/>
  <p:notesSz cx="${cx}" cy="${cy}"/>
</p:presentation>`
    });

    files.push({
      name: "ppt/_rels/presentation.xml.rels",
      data: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slideMaster" Target="slideMasters/slideMaster1.xml"/>
  ${presRels}
</Relationships>`
    });

    files.push({
      name: "ppt/slideMasters/slideMaster1.xml",
      data: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<p:sldMaster xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main">
  <p:cSld><p:spTree><p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr><p:grpSpPr/></p:spTree></p:cSld>
  <p:clrMap bg1="lt1" tx1="dk1" bg2="lt2" tx2="dk2" accent1="accent1" accent2="accent2" accent3="accent3" accent4="accent4" accent5="accent5" accent6="accent6" hlink="hlink" folHlink="folHlink"/>
  <p:sldLayoutIdLst><p:sldLayoutId id="2147483649" r:id="rId1"/></p:sldLayoutIdLst>
</p:sldMaster>`
    });

    files.push({
      name: "ppt/slideMasters/_rels/slideMaster1.xml.rels",
      data: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slideLayout" Target="../slideLayouts/slideLayout1.xml"/>
</Relationships>`
    });

    files.push({
      name: "ppt/slideLayouts/slideLayout1.xml",
      data: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<p:sldLayout xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main" type="blank">
  <p:cSld><p:spTree><p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr><p:grpSpPr/></p:spTree></p:cSld>
</p:sldLayout>`
    });

    files.push({
      name: "ppt/slideLayouts/_rels/slideLayout1.xml.rels",
      data: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slideMaster" Target="../slideMasters/slideMaster1.xml"/>
</Relationships>`
    });

    slides.forEach((s, i) => {
      const bgHex = s.dark ? "100D25" : "FFFFFF";
      const inkHex = s.dark ? "FFFFFF" : "100D25";
      const kickerHex = s.dark ? "FC8F6C" : "D13B5F";
      const bodyParas = (s.lines || [])
        .map(
          (line) =>
            `<a:p><a:r><a:rPr lang="es-ES" sz="1600"><a:solidFill><a:srgbClr val="${inkHex}"/></a:solidFill></a:rPr><a:t>${xmlEscape(line)}</a:t></a:r></a:p>`
        )
        .join("");

      files.push({
        name: `ppt/slides/slide${i + 1}.xml`,
        data: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<p:sld xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main">
  <p:cSld>
    <p:bg><p:bgPr><a:solidFill><a:srgbClr val="${bgHex}"/></a:solidFill></p:bgPr></p:bg>
    <p:spTree>
      <p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr>
      <p:grpSpPr/>
      <p:sp>
        <p:nvSpPr><p:cNvPr id="2" name="Kicker"/><p:cNvSpPr txBox="1"/><p:nvPr/></p:nvSpPr>
        <p:spPr><a:xfrm><a:off x="550000" y="550000"/><a:ext cx="5758000" cy="400000"/></a:xfrm></p:spPr>
        <p:txBody><a:bodyPr/><a:lstStyle/><a:p><a:r><a:rPr lang="es-ES" sz="1100" b="1"><a:solidFill><a:srgbClr val="${kickerHex}"/></a:solidFill></a:rPr><a:t>${xmlEscape((s.kicker || "").toUpperCase())}</a:t></a:r></a:p></p:txBody>
      </p:sp>
      <p:sp>
        <p:nvSpPr><p:cNvPr id="3" name="Title"/><p:cNvSpPr txBox="1"/><p:nvPr/></p:nvSpPr>
        <p:spPr><a:xfrm><a:off x="550000" y="1050000"/><a:ext cx="5758000" cy="1400000"/></a:xfrm></p:spPr>
        <p:txBody><a:bodyPr wrap="square"/><a:lstStyle/><a:p><a:r><a:rPr lang="es-ES" sz="3200"><a:solidFill><a:srgbClr val="${inkHex}"/></a:solidFill></a:rPr><a:t>${xmlEscape(s.title)}</a:t></a:r></a:p></p:txBody>
      </p:sp>
      <p:sp>
        <p:nvSpPr><p:cNvPr id="4" name="Body"/><p:cNvSpPr txBox="1"/><p:nvPr/></p:nvSpPr>
        <p:spPr><a:xfrm><a:off x="550000" y="2650000"/><a:ext cx="5758000" cy="5800000"/></a:xfrm></p:spPr>
        <p:txBody><a:bodyPr wrap="square"/><a:lstStyle/>${bodyParas || "<a:p/>"}</p:txBody>
      </p:sp>
    </p:spTree>
  </p:cSld>
</p:sld>`
      });

      files.push({
        name: `ppt/slides/_rels/slide${i + 1}.xml.rels`,
        data: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slideLayout" Target="../slideLayouts/slideLayout1.xml"/>
</Relationships>`
      });
    });

    return createZip(files);
  }

  function exportPptx(filename) {
    const slideEls = Array.from(document.querySelectorAll(".dk-slide"));
    if (!slideEls.length) {
      showToast("No se encontraron slides para exportar.");
      return;
    }
    const slides = slideEls.map((el, idx) => {
      const kicker = el.querySelector("[data-slide-kicker]")?.textContent?.trim() || `Slide ${idx + 1}`;
      const title = el.querySelector("[data-slide-title], h1, h2, h3")?.textContent?.trim() || `Diapositiva ${idx + 1}`;
      const lines = Array.from(el.querySelectorAll("[data-slide-body] p, [data-slide-body] li"))
        .map((n) => n.textContent.trim())
        .filter(Boolean);
      return {
        kicker,
        title,
        lines,
        dark: el.classList.contains("dk-slide--dark")
      };
    });
    const blob = buildPptxBlob(slides);
    downloadBlob(blob, filename || `${slugify(document.title)}.pptx`);
    showToast(`Presentación exportada (${slides.length} slides en .pptx).`);
  }

  /* ---- 4. TABLA -> Ordenación + Google Sheets (TSV + CSV + sheets.new) ---- */
  function extractTableMatrix(table) {
    const rows = Array.from(table.querySelectorAll("tr")).filter((r) => !r.hidden);
    return rows.map((tr) =>
      Array.from(tr.querySelectorAll("th, td")).map((cell) => cell.textContent.replace(/\s+/g, " ").trim())
    );
  }

  function toCsv(matrix) {
    return matrix
      .map((row) =>
        row
          .map((cell) => {
            const s = String(cell);
            return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
          })
          .join(",")
      )
      .join("\r\n");
  }

  function toTsv(matrix) {
    return matrix
      .map((row) => row.map((cell) => String(cell).replace(/\t|\r|\n/g, " ")).join("\t"))
      .join("\n");
  }

  async function exportGoogleSheets(table, openNewSheet = true) {
    if (!table) return;
    const matrix = extractTableMatrix(table);
    const tsv = toTsv(matrix);
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(tsv);
      }
    } catch (_) {
      // fallback silently to CSV download if clipboard denied
    }
    if (openNewSheet) {
      window.open("https://sheets.new", "_blank", "noopener");
      showToast("Tabla copiada al portapapeles. Pulsa Ctrl+V en Google Sheets.");
    } else {
      const csv = "\uFEFF" + toCsv(matrix);
      downloadBlob(new Blob([csv], { type: "text/csv;charset=utf-8" }), `${slugify(document.title)}.csv`);
      showToast("Archivo CSV descargado (listo para importar en Google Sheets).");
    }
  }

  function initTables() {
    document.querySelectorAll("[data-dk-table]").forEach((wrap) => {
      const table = wrap.querySelector("table");
      if (!table) return;
      const tbody = table.querySelector("tbody");
      const searchInput = wrap.querySelector("[data-dk-table-search]");

      if (searchInput && tbody) {
        searchInput.addEventListener("input", () => {
          const q = searchInput.value.trim().toLowerCase();
          Array.from(tbody.querySelectorAll("tr")).forEach((tr) => {
            tr.hidden = Boolean(q && !tr.textContent.toLowerCase().includes(q));
          });
        });
      }

      table.querySelectorAll("thead th[data-sort-col]").forEach((th) => {
        const colIdx = Number(th.dataset.sortCol);
        let asc = true;
        th.addEventListener("click", () => {
          if (!tbody) return;
          const rows = Array.from(tbody.querySelectorAll("tr"));
          rows.sort((a, b) => {
            const av = a.children[colIdx]?.textContent.trim() || "";
            const bv = b.children[colIdx]?.textContent.trim() || "";
            const an = Number(av.replace(/[^0-9.-]/g, ""));
            const bn = Number(bv.replace(/[^0-9.-]/g, ""));
            const cmp = !Number.isNaN(an) && !Number.isNaN(bn) && av !== "" && bv !== ""
              ? an - bn
              : av.localeCompare(bv, "es", { numeric: true });
            return asc ? cmp : -cmp;
          });
          asc = !asc;
          rows.forEach((r) => tbody.appendChild(r));
        });
      });
    });
  }

  /* ---- 5. CORREO -> HTML sin pie/firma + apertura de borrador preservando firma ---- */
  function buildEmailFragment(bodyEl) {
    const clone = bodyEl.cloneNode(true);
    clone.querySelectorAll("footer, [data-email-signature], [data-no-email]").forEach((n) => n.remove());
    return `<div style="margin:0;padding:0;font-family:'Instrument Sans',Arial,Helvetica,sans-serif;color:#100D25;">${clone.innerHTML}</div>`;
  }

  function buildCleanEmailHtml(bodyEl) {
    return `<!DOCTYPE html><html><head><meta charset="UTF-8"></head><body style="margin:0;padding:0;">${buildEmailFragment(bodyEl)}</body></html>`;
  }

  function encodeMimeWord(str) {
    const bytes = new TextEncoder().encode(String(str || ""));
    let binary = "";
    bytes.forEach((b) => {
      binary += String.fromCharCode(b);
    });
    return `=?UTF-8?B?${btoa(binary)}?=`;
  }

  function buildEmlContent({ to, cc, subject, html }) {
    const headers = [
      "X-Unsent: 1",
      "MIME-Version: 1.0",
      to ? `To: ${to}` : null,
      cc ? `Cc: ${cc}` : null,
      `Subject: ${encodeMimeWord(subject || document.title)}`,
      'Content-Type: text/html; charset="UTF-8"',
      "Content-Transfer-Encoding: 8bit"
    ].filter(Boolean);
    return `${headers.join("\r\n")}\r\n\r\n${html}`;
  }

  function buildComposeUrl({ provider = "mailto", to = "", cc = "", subject = "" }) {
    const q = new URLSearchParams();
    if (provider === "outlook-web") {
      if (to) q.set("to", to);
      if (cc) q.set("cc", cc);
      if (subject) q.set("subject", subject);
      return `https://outlook.office.com/mail/deeplink/compose?${q.toString()}`;
    }
    if (provider === "gmail") {
      q.set("view", "cm");
      q.set("fs", "1");
      if (to) q.set("to", to);
      if (cc) q.set("cc", cc);
      if (subject) q.set("su", subject);
      return `https://mail.google.com/mail/?${q.toString()}`;
    }
    if (cc) q.set("cc", cc);
    if (subject) q.set("subject", subject);
    const qs = q.toString();
    return `mailto:${encodeURIComponent(to)}${qs ? `?${qs}` : ""}`;
  }

  async function copyEmailHtml(bodyEl, silent = false) {
    const fragment = buildEmailFragment(bodyEl);
    const plain = bodyEl.innerText.trim();
    try {
      if (navigator.clipboard && window.ClipboardItem) {
        await navigator.clipboard.write([
          new ClipboardItem({
            "text/html": new Blob([fragment], { type: "text/html" }),
            "text/plain": new Blob([plain], { type: "text/plain" })
          })
        ]);
        if (!silent) showToast("HTML del correo copiado (sin pie ni firma). Pégalo encima de tu firma.");
        return "rich";
      }
    } catch (_) {}
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(fragment);
        if (!silent) showToast("Código HTML copiado al portapapeles.");
        return "text";
      }
    } catch (_) {}
    return "none";
  }

  async function tryLocalOutlookBridge({ to, cc, subject, html, bridgeUrl }) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 1800);
    try {
      const res = await fetch(bridgeUrl || "http://127.0.0.1:3847/draft", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ to, cc, subject, html }),
        signal: controller.signal
      });
      if (!res.ok) return null;
      const data = await res.json();
      return data && data.ok ? data : null;
    } catch (_) {
      return null;
    } finally {
      clearTimeout(timer);
    }
  }

  async function openEmailDraft(shell) {
    const bodyEl = shell.querySelector("[data-dk-email-body]");
    if (!bodyEl) return { mode: "none" };
    const to = shell.dataset.emailTo || "";
    const cc = shell.dataset.emailCc || "";
    const subject = shell.dataset.emailSubject || document.title;
    const provider = shell.dataset.emailProvider || "outlook-web";
    const bridgeUrl = shell.dataset.emailBridge || "http://127.0.0.1:3847/draft";
    const fragment = buildEmailFragment(bodyEl);

    // 1. Intento directo en 1 clic: puente local Outlook COM (abre borrador e inserta HTML encima de la firma real)
    const bridgeResult = await tryLocalOutlookBridge({ to, cc, subject, html: fragment, bridgeUrl });
    if (bridgeResult) {
      showToast("Borrador abierto en Outlook con el HTML insertado encima de tu firma.");
      return { mode: "outlook-bridge", preservedSignature: Boolean(bridgeResult.preservedSignature) };
    }

    // 2. Sin puente local: copia HTML enriquecido al portapapeles y abre el redactor (Outlook Web / Gmail / mailto)
    const copied = await copyEmailHtml(bodyEl, true);
    const composeUrl = buildComposeUrl({ provider, to, cc, subject });
    if (provider === "mailto") {
      window.location.href = composeUrl;
    } else {
      window.open(composeUrl, "_blank", "noopener");
    }
    showToast(
      copied === "rich"
        ? "Redactor abierto y HTML copiado (sin pie ni firma). Pulsa Ctrl+V encima de tu firma."
        : "Redactor abierto. Usa 'Copiar HTML' o 'Descargar .eml' como respaldo manual."
    );
    return { mode: "composer-clipboard", provider, composeUrl, copied };
  }

  function downloadEmlFallback(shell) {
    const bodyEl = shell.querySelector("[data-dk-email-body]");
    if (!bodyEl) return;
    const to = shell.dataset.emailTo || "";
    const cc = shell.dataset.emailCc || "";
    const subject = shell.dataset.emailSubject || document.title;
    const html = buildCleanEmailHtml(bodyEl);
    const eml = buildEmlContent({ to, cc, subject, html });
    downloadBlob(new Blob([eml], { type: "message/rfc822;charset=utf-8" }), `${slugify(subject)}.eml`);
    showToast("Respaldo manual .eml descargado (sin pie ni firma).");
  }
  /* ---- Binding global de botones de exportación ---- */
  function initExports() {
    document.querySelectorAll("[data-dk-export-pdf]").forEach((btn) => {
      btn.addEventListener("click", () => exportPdf(btn.dataset.dkExportPdf || `${slugify(document.title)}.pdf`, btn.dataset.dkPdfRenderer));
    });

    document.querySelectorAll("[data-dk-export-pptx]").forEach((btn) => {
      btn.addEventListener("click", () => exportPptx(btn.dataset.dkExportPptx || `${slugify(document.title)}.pptx`));
    });

    document.querySelectorAll("[data-dk-export-sheets]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const target = document.querySelector(btn.dataset.dkExportSheets || "[data-dk-table] table");
        exportGoogleSheets(target, true);
      });
    });

    document.querySelectorAll("[data-dk-export-csv]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const target = document.querySelector(btn.dataset.dkExportCsv || "[data-dk-table] table");
        exportGoogleSheets(target, false);
      });
    });

    document.querySelectorAll("[data-dk-open-draft]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const shell = btn.closest("[data-dk-email]") || document.querySelector("[data-dk-email]");
        if (shell) openEmailDraft(shell);
      });
    });

    document.querySelectorAll("[data-dk-export-eml]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const shell = btn.closest("[data-dk-email]") || document.querySelector("[data-dk-email]");
        if (shell) downloadEmlFallback(shell);
      });
    });

    document.querySelectorAll("[data-dk-copy-email]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const shell = btn.closest("[data-dk-email]") || document.querySelector("[data-dk-email]");
        const bodyEl = shell?.querySelector("[data-dk-email-body]");
        if (bodyEl) copyEmailHtml(bodyEl);
      });
    });
  }

  function boot() {
    initVideoEditors();
    initTables();
    initExports();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot, { once: true });
  } else {
    boot();
  }
  window.DeliverableKit = {
    exportPdf,
    exportPptx,
    buildPptxBlob,
    exportGoogleSheets,
    toCsv,
    toTsv,
    buildEmailFragment,
    buildCleanEmailHtml,
    buildEmlContent,
    buildComposeUrl,
    openEmailDraft,
    downloadEmlFallback
  };
})();
