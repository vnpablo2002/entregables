#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const errors = [];

const registryPath = path.join(ROOT, "styles", "registry.json");
if (!fs.existsSync(registryPath)) {
  errors.push("Falta styles/registry.json");
} else {
  const registry = JSON.parse(fs.readFileSync(registryPath, "utf8"));
  if (!Array.isArray(registry.styles) || registry.styles.length === 0) {
    errors.push("styles/registry.json debe definir al menos un estilo en styles[]");
  } else {
    const ids = new Set();
    for (const s of registry.styles) {
      if (!s.id || !s.name || !s.skill || !s.skillPath) {
        errors.push(`Estilo incompleto en registry.json: ${JSON.stringify(s)}`);
        continue;
      }
      if (ids.has(s.id)) errors.push(`Estilo duplicado en registry.json: ${s.id}`);
      ids.add(s.id);
      if (!fs.existsSync(path.join(ROOT, s.skillPath))) {
        errors.push(`skillPath no existe para estilo '${s.id}': ${s.skillPath}`);
      }
    }
    if (!ids.has(registry.defaultStyle)) {
      errors.push(`defaultStyle '${registry.defaultStyle}' no existe en styles[]`);
    }

    const deliverablesDir = path.join(ROOT, "deliverables");
    if (fs.existsSync(deliverablesDir)) {
      for (const entry of fs.readdirSync(deliverablesDir, { withFileTypes: true })) {
        if (!entry.isDirectory()) continue;
        const manifestPath = path.join(deliverablesDir, entry.name, "deliverable.json");
        if (!fs.existsSync(manifestPath)) {
          errors.push(`Falta deliverable.json en deliverables/${entry.name}`);
          continue;
        }
        const d = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
        for (const req of ["id", "title", "summary", "date", "style", "type", "status", "entry"]) {
          if (!d[req]) errors.push(`deliverables/${entry.name}/deliverable.json sin campo '${req}'`);
        }
        const VALID_TYPES = new Set(["informe", "video", "presentacion", "tabla", "correo"]);
        if (d.type && !VALID_TYPES.has(d.type)) {
          errors.push(`deliverables/${entry.name} usa tipo no válido '${d.type}' (válidos: ${[...VALID_TYPES].join(", ")})`);
        }
        if (d.style && !ids.has(d.style)) {
          errors.push(`deliverables/${entry.name} usa estilo no registrado: '${d.style}'`);
        }
        const entryFile = path.join(deliverablesDir, entry.name, d.entry || "index.html");
        if (!fs.existsSync(entryFile)) {
          errors.push(`No existe el entry '${d.entry}' en deliverables/${entry.name}`);
        }
        if (d.spec && !fs.existsSync(path.join(ROOT, d.spec))) {
          errors.push(`No existe la spec '${d.spec}' referenciada en deliverables/${entry.name}/deliverable.json`);
        }
      }
    }
  }
}

if (errors.length > 0) {
  console.error("Errores de validación del proyecto:\n- " + errors.join("\n- "));
  process.exit(1);
}

console.log("OK: styles/registry.json y deliverables/ válidos.");
