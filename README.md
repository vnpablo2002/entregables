# Entregables

Repositorio multi-estilo para generar, organizar y consultar entregables HTML con trazabilidad specs-driven mediante **OpenSpec** y un **Hub visual** (`index.html`) construido con **Nter Design System**.

## Estructura

- `.agents/skills/`
  - `generador-entregables/` — Skill orquestadora: selecciona estilo en `styles/registry.json`, gestiona la spec en OpenSpec, aplica la skill del estilo elegido, guarda el entregable y regenera el Hub.
  - `nter-design-system/` — Skill del design system oficial de Nter (tokens, 20 componentes CSS/JS, logos y validador `check_brand.js`).
  - `skill-creator/` — Skill para crear y validar nuevas skills de estilo (`quick_validate.py`).
  - `openspec*` — Skills de OpenSpec para `oh-my-pi` (`omp`).
- `styles/registry.json` — Catálogo declarativo de estilos disponibles.
- `openspec/` — Memoria specs-driven del proyecto y de cada entregable.
- `deliverables/` — Entregables ordenados como `YYYY-MM-DD-<slug>/` con `deliverable.json` + `index.html`.
- `index.html` — Hub HTML generado automáticamente con `npm run hub`.

## Comandos

```bash
npm run hub             # Regenera index.html desde deliverables/ y styles/registry.json
npm run validate        # Valida registry/deliverables, skills (quick_validate.py) y marca del Hub (check_brand.js)
```

## Cómo pedir un entregable en OMP

1. Pide el entregable indicando el estilo (ej.: *"Genera un informe HTML de métricas Q4 usando el estilo nter"*).
2. Si no indicas estilo, `generador-entregables` te preguntará cuál de `styles/registry.json` aplicar.
3. Para añadir otro estilo, pide crear una nueva skill de diseño con `skill-creator` y registrarla en `styles/registry.json`.
