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

## Acceso remoto protegido (Cloudflare Pages + repo privado)

El archivo `functions/_middleware.js` protege **todas las rutas** (Hub, entregables HTML/JS/CSS y specs) en servidor con cookie `HttpOnly` firmada (HMAC-SHA256) y límite de intentos (5 intentos / 15 min por IP).

1. En GitHub → `vnpablo2002/entregables` → **Settings → Danger Zone → Change repository visibility** → cambiar a **Private**.
2. En [Cloudflare Dashboard](https://dash.cloudflare.com/) → **Workers & Pages → Create → Pages → Connect to Git** → seleccionar el repo privado `vnpablo2002/entregables`:
   - Branch: `main`
   - Build command: *(vacío)*
   - Build output directory: `.`
3. En **Settings → Environment variables** (Production y Preview), añadir como **Secret**:
   - `HUB_PASSWORD` = tu contraseña secreta elegida *(recomendable una clave larga)*
   - `HUB_SESSION_SECRET` = cadena aleatoria larga (ej. 32+ caracteres)
4. En **Settings → Functions → Fail open / closed**, seleccionar **Fail closed** tanto en **Production** como en **Preview** (evita que Cloudflare sirva estáticos sin ejecutar `_middleware.js` si se agota la cuota o hay un fallo de ejecución).
5. Guardar y redesplegar. La URL `https://<tu-proyecto>.pages.dev` pedirá contraseña antes de servir cualquier archivo.
