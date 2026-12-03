# Escenarios de Subida a Producción de DaTRix — Specification

## Purpose

Presentar de forma clara e interactiva los dos escenarios de subida a producción de **DaTRix** (Escenario 1: productivo en PRE vs Escenario 2: productivo en PRO), permitiendo al usuario explorar los bloques funcionales y técnicos (A–E) y abrir una tarjeta flotante con el detalle técnico, riesgos y preguntas abiertas de cada punto al hacer clic.

## Style

- **Style ID**: `nter` (`nter-design-system`)
- **Validación**: `node .agents/skills/nter-design-system/scripts/check_brand.js deliverables/2026-12-02-escenarios-subida-produccion`

## Requirements

### Requirement: Scenario overview and comparison
The deliverable SHALL present both deployment scenarios for DaTRix side by side and via scenario tabs:
- **Escenario 1: DaTRix productivo en PRE** (menor tiempo y coste, sin entorno PRO).
- **Escenario 2: DaTRix productivo en PRO** (mayor madurez, división DEV/PRE/PRO en agentes, MCP de Databricks y App DaTRix).

#### Scenario: Viewing scenario blocks
- **WHEN** el usuario abre el entregable
- **THEN** visualiza ambos escenarios organizados en sus 5 bloques (`A. Infraestructura`, `B. Funcionalidades Caso de Uso`, `C. Funcionalidades BI`, `D. Funcionalidades Comunes`, `E. Nice-to-have`), destacando visualmente los ítems exclusivos de PRO y las preguntas abiertas pendientes.

#### Scenario: MCP y agentes en Caikem
- **WHEN** se consulta cualquiera de las dos propuestas
- **THEN** se indica que todos los MCP y agentes están en Caikem; los entornos previstos siguen siendo PRE para el primer escenario y PRE y PRO para el segundo.
- **AND** la ubicación confirmada no implica por sí sola que esté confirmada la disponibilidad de cada recurso por entorno.

#### Scenario: Key Vault confirmado en PRO
- **WHEN** se compara Key Vault entre escenarios
- **THEN** el Escenario 1 incluye Key Vault en PRE y el Escenario 2 lo requiere en PRE y PRO; se muestra como ampliación en PRO, sin pregunta pendiente de confirmación.

#### Scenario: Identidades de DevOps y agentes
- **WHEN** se consulta la infraestructura
- **THEN** las identidades SPN de DevOps y agentes se presentan como un único punto, con su alcance en PRE y PRO y la decisión de gobierno por entorno pendiente.

### Requirement: Interactive floating detail card on item click
The deliverable MUST open a floating detail card (accessible modal dialog) whenever the user clicks any point in either scenario.

#### Scenario: Opening a point with extended assessment detail
- **WHEN** el usuario hace clic en un punto (por ejemplo, "Proceso de Generación de Especificaciones", "Persistencia en Memoria" o "Concurrencias")
- **THEN** aparece una tarjeta flotante con el título, escenario(s) en los que aplica, bloque, descripción detallada procedente de `Valoración de subida a Producción.txt`, decisiones/preguntas abiertas si existen, y controles para cerrar (`×`, tecla `Escape`, clic fuera) o navegar al punto anterior/siguiente.

#### Scenario: Opening a point without extended text in the assessment document
- **WHEN** el usuario hace clic en un punto sin bloque propio extenso en `Valoración de subida a Producción.txt` (por ejemplo, "Generar Lakebase de PRE" o "Front End BI")
- **THEN** la tarjeta flotante muestra el alcance exacto recogido en los escenarios, las diferencias entre PRE y PRO y las dependencias/preguntas pendientes sin inventar requisitos no documentados.

### Requirement: Transversal context and progress summary
The deliverable SHALL include a compact section summarizing the key milestones already achieved (Caikem adoption, Fallbacks, SharePoint feedback) and transversal considerations from the assessment (user segmentation, test repo cleanup).

### Requirement: Downloadable A4 PDF
El informe SHALL generar un PDF A4 vertical con el resumen de escenarios, los 16 puntos de los cinco bloques y el contexto transversal, independientemente de los filtros activos en pantalla.

#### Scenario: PDF export
- **WHEN** el usuario pulsa Exportar PDF
- **THEN** se muestra un diálogo de generación y, cuando el archivo esté listo, una acción Descargar que guarda el PDF; si falla, se muestra el error sin ofrecer un archivo incompleto.
- **AND** el PDF conserva texto legible, comparación PRE/PRO y preguntas abiertas sin cortes de contenido.

### Requirement: Hub and Nter Design System compliance
The deliverable MUST live in `deliverables/2026-12-02-escenarios-subida-produccion/` with a valid `deliverable.json`, pass `check_brand.js` with zero errors, and be indexed in `index.html` via `npm run hub`.
