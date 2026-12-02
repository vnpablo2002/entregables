# Deliverables Hub Specification

## Purpose

Proporcionar un índice HTML estático (`index.html`) estilado con `nter-design-system` para buscar, filtrar y abrir rápidamente todos los entregables del repositorio y consultar sus especificaciones en OpenSpec.

## Requirements

### Requirement: Static Hub generation
The system SHALL generate `index.html` via `npm run hub` (`scripts/build-hub.mjs`) reading `deliverables/*/deliverable.json`, `styles/registry.json` y `openspec/specs/*/spec.md`.

#### Scenario: Empty deliverables catalog
- **WHEN** `deliverables/` no contiene ningún entregable
- **THEN** `index.html` muestra el estado vacío informativo, el listado de estilos configurados y contadores en `0` sin errores en consola.

#### Scenario: Filtering deliverables in the Hub
- **WHEN** el usuario escribe texto en el buscador o selecciona estilo, tipo o estado
- **THEN** el Hub filtra las tarjetas en cliente en tiempo real, actualiza el contador de resultados y ofrece un botón para limpiar filtros.

### Requirement: Nter Design System compliance
The Hub MUST use `nter-design-system` tokens, components (`nds-*`), official Nter SVG logos, and pass `node .agents/skills/nter-design-system/scripts/check_brand.js index.html assets/hub.css` with zero errors.

#### Scenario: Brand validation check
- **WHEN** se ejecuta `npm run validate:hub`
- **THEN** el validador `check_brand.js` finaliza con código de salida `0` (`OK`).
