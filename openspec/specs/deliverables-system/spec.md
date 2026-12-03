# Deliverables System Specification

## Purpose

Definir la arquitectura multi-estilo y el ciclo de vida specs-driven para generar, organizar, validar y publicar entregables HTML en este repositorio.

## Requirements

### Requirement: Multi-style catalog and selection
The system SHALL maintain a declarative style catalog in `styles/registry.json` where each style maps to a dedicated skill under `.agents/skills/<style-skill>/SKILL.md`.

#### Scenario: User specifies a registered style
- **WHEN** el usuario solicita generar un entregable indicando un `id` o nombre de estilo presente en `styles/registry.json`
- **THEN** la skill `generador-entregables` carga la skill correspondiente a ese estilo y aplica exclusivamente sus tokens, componentes y validador.

#### Scenario: User omits the style
- **WHEN** el usuario solicita un entregable sin indicar estilo
- **THEN** `generador-entregables` consulta `styles/registry.json` y solicita confirmación al usuario mostrando los estilos activos y el `defaultStyle`.

#### Scenario: Adding a new reusable style
- **WHEN** el usuario solicita añadir un nuevo design system
- **THEN** se crea una nueva skill con `skill-creator`, se valida con `quick_validate.py`, se añade su entrada a `styles/registry.json` y se regenera el Hub.

### Requirement: Structured deliverables storage
The system MUST store every deliverable inside `deliverables/YYYY-MM-DD-<slug>/` with a `deliverable.json` manifest and an HTML entry point (`index.html`).

#### Scenario: Deliverable manifest validation
- **WHEN** se ejecuta `npm run validate:data`
- **THEN** cada carpeta en `deliverables/` MUST contener `deliverable.json` con `id`, `title`, `summary`, `date`, `style`, `type`, `status` y `entry` apuntando a un archivo existente, y `style` MUST existir en `styles/registry.json`.

### Requirement: Canonical deliverable types and native exports
The system MUST distinguish 5 canonical deliverable types (`informe`, `video`, `presentacion`, `tabla`, `correo`) in `deliverable.json` (`type`), in the Hub UI, and in every registered design system skill:
- `informe`: formato vertical visual estilo páginas A4; la exportación genera un PDF real, muestra el estado y habilita Descargar al terminar, o comunica un error si no se puede generar.
- `video`: formato horizontal con reproducción en 1 clic, controles tipo editor (volumen, avance/retroceso por pasos/frames, timeline, velocidad) y exportación rápida a `.mp4`.
- `presentacion`: formato vertical a modo de slides navegables con exportación en 1 clic a `.pptx`.
- `tabla`: formato tabular interactivo (búsqueda/ordenación) exportable en 1 clic a Google Sheets (TSV al portapapeles + descarga CSV + apertura de `sheets.new`).
- `correo`: formato vertical HTML preparado para cliente de correo **sin pie ni firma** (para preservar la firma del usuario) y acción principal `data-dk-open-draft` en 1 clic (puente local Outlook COM `npm run mail:bridge` que inserta el HTML encima de la firma real, o copia de HTML enriquecido + apertura del redactor web; `.eml` solo como respaldo manual).

### Requirement: Specs-driven memory with OpenSpec
The system SHALL document every deliverable in `openspec/` before or alongside implementation so requirements, style choice, deliverable type, and verification criteria persist outside chat history.

#### Scenario: New deliverable workflow
- **WHEN** se crea un nuevo entregable
- **THEN** se registra su propuesta y especificación en `openspec/changes/<slug>/` y al finalizar se sincroniza en `openspec/specs/<slug>/spec.md`.
