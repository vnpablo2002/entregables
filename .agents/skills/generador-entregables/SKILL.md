---
name: generador-entregables
description: 'Orquestador principal para crear, actualizar o registrar entregables HTML (informes, dashboards, presentaciones, landings, prototipos) aplicando un estilo del catálogo styles/registry.json, llevando la memoria specs-driven con OpenSpec y actualizando automáticamente el Hub HTML del proyecto. Úsalo SIEMPRE que el usuario pida generar, crear, maquetar, rediseñar o añadir un entregable, elegir un estilo para un entregable, añadir un nuevo estilo al catálogo, o regenerar el hub de entregables.'
metadata:
  version: "1.0.0"
  category: "workflow"
  author: "Pablo Valverde Nieto"
---

# Generador de Entregables (Multi-Estilo + OpenSpec + Hub)

Skill orquestadora del repositorio `entregables`. Centraliza la selección de estilo, la trazabilidad specs-driven con OpenSpec, la organización en `deliverables/` y la publicación en el Hub HTML (`index.html`).

## Flujo obligatorio al generar un entregable

Sigue estos pasos en orden sin saltarte ninguno:

### 1. Seleccionar el estilo
1. Lee `styles/registry.json`.
2. Comprueba si el usuario indicó explícitamente qué estilo aplicar (por `id` o por nombre, por ejemplo `nter`).
   - **Si indicó un estilo válido**: úsalo y confirma en una línea qué estilo se aplicará.
   - **Si NO indicó estilo**:
     - Si hay más de un estilo con `"status": "active"`, pregunta al usuario cuál quiere usar mostrando la lista de estilos activos (`id`, `name`, `description`) y marcando `defaultStyle` como recomendación.
     - Si solo existe un estilo activo en `styles/registry.json`, pregunta brevemente si desea usar ese estilo (`defaultStyle`) o crear uno nuevo antes de empezar, salvo que el usuario haya dicho explícitamente "usa el estilo por defecto".
   - **Si pidió un estilo que no existe**: indícalo y ofrece crear una nueva skill de estilo con `skill-creator` y registrarla en `styles/registry.json`.

### 2. Memoria specs-driven (OpenSpec)
Antes de escribir el HTML del entregable:
1. Crea o actualiza un cambio en `openspec/changes/<slug>/` siguiendo el flujo de `openspec-propose` (con `proposal.md`, `specs/<slug>/spec.md`, `design.md` y `tasks.md`).
2. La spec del entregable debe documentar al menos:
   - Propósito y audiencia del entregable.
   - Estilo seleccionado (`styleId` y skill invocada).
   - Secciones, datos/componentes y requisitos funcionales (filtros, tablas, KPIs, responsive).
   - Criterios de verificación (validador del estilo si existe + revisión visual).
3. Si el usuario solo pidió un ajuste menor a un entregable existente, actualiza su spec existente en `openspec/specs/<slug>/spec.md` o crea un cambio delta en `openspec/changes/`.

### 3. Cargar y aplicar la skill del estilo seleccionado
1. Lee el `SKILL.md` indicado en `skillPath` del estilo seleccionado en `styles/registry.json` (por ejemplo, `skill://nter-design-system` → `.agents/skills/nter-design-system/SKILL.md`), su guía de tipos (`references/deliverable-types.md`) y su guía contextual de componentes (`references/patterns.md`). Verifica siempre los nombres exactos de variables CSS en su archivo de tokens (`--color-white`, `--color-black`, `--font-family-heading`).
2. **Identifica el tipo de entregable** (`informe`, `video`, `presentacion`, `tabla` o `correo`) y enlaza siempre `../../assets/deliverable-kit.css` y `../../assets/deliverable-kit.js` junto con el estilo elegido para garantizar la orientación y exportación en 1 clic:
   - `informe`: formato vertical visual A4, con `data-dk-export-pdf` y `data-dk-pdf-renderer` para generar un PDF real. Mostrar estado de generación y ofrecer Descargar al terminar; verificar visualmente el archivo descargado y su contenido, no solo el botón.
   - `video`: formato horizontal 16:9 con reproducción en 1 clic, controles tipo editor (volumen, paso atrás/adelante, timeline, velocidad) + botón `data-dk-export-mp4` (`.mp4`).
   - `presentacion`: formato vertical a modo de slides (`.dk-slide`) + botón `data-dk-export-pptx` (`.pptx`).
   - `tabla`: formato tabular interactivo + botones `data-dk-export-sheets` / `data-dk-export-csv` (Google Sheets).
   - `correo`: formato vertical HTML para cliente de correo **sin pie ni firma** dentro de `[data-dk-email-body]` + botón principal `data-dk-open-draft` (abre borrador en Outlook encima de la firma vía `npm run mail:bridge`, o copia HTML enriquecido y abre el redactor web) y respaldo manual `data-dk-export-eml` / `data-dk-copy-email`.
3. **Simplicidad y foco visual**:
   - NO recicles la plantilla del Hub en los entregables.
   - Evita menús superiores redundantes en páginas cortas (basta con marca + botón de vuelta al Hub y barra de progreso).
   - Respeta el presupuesto de badges (máx. 1 badge principal por fila en tablas/matrices, máx. 2 en tarjetas) y mueve el detalle extenso a modales o drawers.
   - Mantén OpenSpec y los enlaces al repositorio como infraestructura interna: NO los muestres en el Hub ni en los entregables salvo que el usuario lo pida expresamente.
4. No mezcles reglas ni tokens de otros estilos.
### 4. Crear el entregable en su carpeta ordenada
Estructura obligatoria por entregable:

```text
deliverables/
└── YYYY-MM-DD-<slug>/
    ├── deliverable.json   # Metadatos obligatorios para el Hub
    ├── index.html         # Punto de entrada principal
    ├── css/               # Estilos propios y tokens del estilo
    ├── js/                # Scripts propios / del design system
    └── img/               # Logos e imágenes locales del entregable
```

#### Esquema de `deliverable.json`
```json
{
  "id": "YYYY-MM-DD-<slug>",
  "title": "Título legible del entregable",
  "summary": "Resumen breve en 1-2 frases de qué contiene y para quién es.",
  "date": "YYYY-MM-DD",
  "style": "nter",
  "type": "informe",
  "status": "final",
  "tags": ["data", "q4"],
  "entry": "index.html",
  "spec": "openspec/specs/<slug>/spec.md",
  "author": "Pablo Valverde Nieto"
}
```

Valores obligatorios:
- `type`: `"informe"` | `"video"` | `"presentacion"` | `"tabla"` | `"correo"` (validado por `npm run validate:data`)
- `status`: `"borrador"` | `"en-revision"` | `"final"` | `"archivado"`
> Cada entregable debe funcionar abriendo su `index.html` directamente (rutas relativas internas dentro de su carpeta o hacia `../../assets/styles/<style>/`).

### 5. Sincronizar OpenSpec, regenerar el Hub y validar
1. Si el estilo seleccionado define `validator` en `styles/registry.json`, ejecútalo sobre la carpeta del entregable:
   ```bash
   node .agents/skills/nter-design-system/scripts/check_brand.js deliverables/YYYY-MM-DD-<slug>
   ```
   Corrige cualquier error hasta obtener `OK`.
2. Sincroniza la spec en `openspec/specs/<slug>/spec.md` (o archiva el cambio de OpenSpec) **antes** de validar, para que la ruta `spec` de `deliverable.json` exista y pase `npm run validate` (OpenSpec opera de forma interna; no añadas enlaces ni contadores de specs en la UI del Hub).
3. Regenera el Hub HTML:
   ```bash
   npm run hub
   ```
4. Ejecuta la validación completa del proyecto (manifiestos, rutas `spec`, skills y marca del Hub):
   ```bash
   npm run validate
   ```
5. **Verificación visual obligatoria en navegador**: abre el entregable en Chromium headless, captura screenshot de la vista principal y de los estados interactivos (modales, filtros, pestañas) y confirma contraste, opacidad de fondos, carga de fuentes y ausencia de solapes antes de darlo por bueno.
---

## Cómo añadir un nuevo estilo al catálogo

Cuando el usuario quiera guardar un nuevo estilo reutilizable:
1. Lee `skill://skill-creator` (`.agents/skills/skill-creator/SKILL.md`).
2. Crea `.agents/skills/<nuevo-estilo>-design-system/` con:
   - `SKILL.md` (frontmatter válido, reglas claras, paleta, tipografía, componentes, cuándo aplicarlo y cuándo NO).
   - `assets/` (tokens CSS/JSON, componentes, logos si aplica).
   - `scripts/` (validador opcional).
3. Valida la nueva skill con:
   ```bash
   python .agents/skills/skill-creator/scripts/quick_validate.py .agents/skills/<nuevo-estilo>-design-system
   ```
4. Añade la entrada del nuevo estilo a `styles/registry.json`.
5. Ejecuta `npm run hub` para que el nuevo estilo aparezca disponible en los filtros y panel de estilos del Hub.
