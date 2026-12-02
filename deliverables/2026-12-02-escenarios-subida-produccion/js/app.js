(() => {
  const POINTS = {
    "mcp-databricks": {
      block: "A. Infraestructura",
      title: "MCP Databricks",
      hasAssessment: true,
      proOnly: false,
      preScope: "MCP Databricks de PRE.",
      proScope: "MCP Databricks de PRE y MCP Databricks de PRO (hosteados por la plataforma Caikem).",
      summary: "Despliegue y consumo del servidor MCP de Databricks segregado por entorno dentro de la plataforma Caikem.",
      details: [
        "La adopción del entorno Caikem para desplegar los agentes y el MCP de Databricks es uno de los avances clave ya conseguidos que habilitan esta subida a producción.",
        "En la valoración de estructura de DaTRix se recoge la necesidad de contar con MCP de Databricks en PRE/PRO para evitar compartir conexiones o mezclar entornos de pruebas con entorno productivo."
      ],
      highlights: [
        "En Escenario 1 solo se requiere el MCP de PRE.",
        "En Escenario 2 se requiere separar DEV, PRE y PRO también en el MCP de Databricks."
      ],
      openQuestions: [
        "¿Están disponibles los MCP de Databricks de PRE y PRO hosteados por Caikem? [Preguntar a Elías]"
      ]
    },
    "lakebase": {
      block: "A. Infraestructura",
      title: "Generar Lakebase",
      hasAssessment: true,
      proOnly: false,
      preScope: "Generar Lakebase de PRE.",
      proScope: "Generar Lakebase de PRE y generar Lakebase de PRO.",
      summary: "Base de datos Lakebase por entorno para almacenar el estado de casos de uso, rutas de SharePoint y persistencia de conversaciones.",
      details: [
        "Lakebase soporta la memoria operativa de DaTRix: guarda la ruta de SharePoint de cada caso de uso (evitando volver a preguntarla en evolutivos) y se plantea alojar aquí la tabla de conversaciones por caso de uso y usuario con el id de conversación de Foundry.",
        "También se contempla una política de limpieza periódica de conversaciones inactivas según tiempo sin acceso."
      ],
      highlights: [
        "Escenario 1: instancia Lakebase dedicada a PRE.",
        "Escenario 2: instancias separadas en PRE y PRO para aislamiento completo de datos."
      ],
      openQuestions: []
    },
    "key-vault": {
      block: "A. Infraestructura",
      title: "Key Vault",
      hasAssessment: true,
      proOnly: false,
      preScope: "Key Vault a PRE.",
      proScope: "Key Vault a PRE (en la valoración técnica se indica llevar Key Vault a PRE y PRO).",
      summary: "Gestión centralizada y segregada de secretos, credenciales y certificados de la plataforma.",
      details: [
        "Dentro de la revisión de estructura de DaTRix se identifica como requisito llevar Key Vault a PRE y PRO para asegurar secretos de conexión, SPNs y configuraciones sin exposición en código ni reutilización entre entornos."
      ],
      highlights: [
        "Almacena las credenciales de los Service Principals que sustituyen al PAT personal.",
        "Verificar si en Escenario 2 se despliega también Key Vault dedicado en PRO (en el guion de escenarios figura 'Key Vault a PRE', mientras que en la valoración aparece 'Key Vault a PRE y PRO')."
      ],
      openQuestions: [
        "Confirmar si Escenario 2 incluye Key Vault dedicado en PRO además de PRE."
      ]
    },
    "spn-devops": {
      block: "A. Infraestructura",
      title: "Identidades de DevOps con SPN",
      hasAssessment: true,
      proOnly: false,
      preScope: "Sustituir el PAT personal de Javier por un SPN para DevOps.",
      proScope: "Sustituir el PAT personal de Javier por un SPN para DevOps.",
      summary: "Eliminación del PAT personal en conexiones hacia Azure DevOps y aplicación de principio de mínimo privilegio.",
      details: [
        "Actualmente el PAT de Javier se usa en la conexión OpenAPI con la que los agentes lanzan pipelines de Azure DevOps (ADO).",
        "De cara a producción es obligatorio sustituir el PAT por un Service Principal (SPN) dedicado y auditar qué permisos exactos tienen los agentes para evitar acciones indebidas, acceso a datos sensibles o modificaciones erróneas."
      ],
      highlights: [
        "Mitiga la dependencia de credenciales personales y mejora la trazabilidad de auditoría.",
        "Requisito mínimo de seguridad común a ambos escenarios."
      ],
      openQuestions: []
    },
    "spn-agentes": {
      block: "A. Infraestructura",
      title: "Identidades de Agentes con SPN",
      hasAssessment: true,
      proOnly: false,
      preScope: "Sustituir el PAT de Javier por SPN de agentes → Añadir SPN PRE.",
      proScope: "Sustituir el PAT de Javier por SPN de agentes → Añadir SPN PRE y añadir SPN PRO.",
      summary: "Identidades dedicadas por entorno para la ejecución de los agentes de DaTRix y acceso controlado a Foundry y servicios.",
      details: [
        "Hoy los agentes operan con el PAT de Javier. Para producción deben contar con identidades SPN dedicadas y permisos revisados para impedir accesos indebidos.",
        "El SPN también interviene en la recuperación de conversaciones persistidas desde Foundry mediante el id de conversación."
      ],
      highlights: [
        "Propuesta de resolución: 1 SPN por entorno (SPN PRE en Escenario 1; SPN PRE + SPN PRO en Escenario 2)."
      ],
      openQuestions: [
        "Confirmar decisión final de gobierno de identidades: ¿1 SPN por entorno?"
      ]
    },
    "corp-pro-app": {
      block: "A. Infraestructura",
      title: "Aplicación en Corp-PRO, App Registry y segregación",
      hasAssessment: true,
      proOnly: true,
      preScope: "No aplica en Escenario 1 (solo entorno PRE).",
      proScope: "Crear la aplicación en Corp-PRO (SPN como owner); registrarla en App Registry para accesos contra Graph y Entra ID; validar identidades y su segregación.",
      summary: "Alta productiva de la aplicación DaTRix en Corp-PRO con registro formal en Entra ID y validación de permisos.",
      details: [
        "En la valoración técnica se indica gestionar el App Register en PRE y PRO coordinado con Sistemas.",
        "Requiere crear la aplicación en Corp-PRO asignando un SPN como owner, habilitar los accesos necesarios contra Microsoft Graph y Entra ID, y validar la segregación completa entre identidades de DEV, PRE y PRO."
      ],
      highlights: [
        "Exclusivo del Escenario 2 (PRO).",
        "Depende de coordinación con el equipo de Sistemas."
      ],
      openQuestions: [
        "Consultar con Sistemas plazos y requisitos del App Register en PRE y PRO."
      ]
    },
    "foundry-pro": {
      block: "A. Infraestructura",
      title: "Agentes sobre Foundry en PRO",
      hasAssessment: true,
      proOnly: true,
      preScope: "No aplica en Escenario 1 (agentes en DEV/PRE de Caikem).",
      proScope: "Desplegar y consumir agentes sobre Foundry en PRO (hosteados por la plataforma Caikem).",
      summary: "Promoción de los agentes (como especificador-casos-uso e intake-casos-uso) al entorno Foundry de producción.",
      details: [
        "Actualmente los agentes PROMPT 'especificador-casos-uso' e 'intake-casos-uso' ya viven en el Foundry de Caikem en DEV y PRE, además del sandbox de pruebas.",
        "Para el Escenario 2 se requiere desplegarlos y consumirlos también en el Foundry de PRO para completar la separación DEV / PRE / PRO."
      ],
      highlights: [
        "Exclusivo del Escenario 2 (PRO).",
        "Habilita aislar ejecuciones, cuotas y despliegues de agentes productivos."
      ],
      openQuestions: [
        "¿Están disponibles los agentes sobre Foundry en PRO en la plataforma Caikem? [Preguntar a Elías]"
      ]
    },
    "gen-specs": {
      block: "B. Funcionalidades Caso de Uso",
      title: "Proceso de Generación de Especificaciones",
      hasAssessment: true,
      proOnly: false,
      preScope: "Incluido como funcionalidad core solicitada antes de salida productiva.",
      proScope: "Incluido como funcionalidad core solicitada antes de salida productiva.",
      summary: "Módulo conversacional integrado en DaTRix para que usuarios funcionales generen y refinen especificaciones de casos de uso y evolutivos junto con la pipeline de normalización.",
      details: [
        "Situación actual: existen dos agentes PROMPT en Foundry ('especificador-casos-uso' e 'intake-casos-uso', en DEV, PRE y sandbox). El especificador en Marketplace genera un primer boceto pero sin el nivel de detalle técnico óptimo; el intake revisa la documentación e indica qué falta.",
        "Flujo propuesto al crear un caso de uso: insertar el módulo justo al inicio (donde hoy se selecciona la carpeta SharePoint) para partir de documentos existentes o generarlos desde cero mediante chat guiado por apartados que escribe los ficheros por detrás en SharePoint (creando nueva carpeta si se parte de cero).",
        "Revisión en dos niveles con intake + pipeline de normalización: si todo está listo se genera el handoff. Si faltan detalles no bloqueantes, el usuario puede volver al chat o continuar; si son bloqueantes, solo se permite volver al chat. Si ya había documentación, se lanza primero la normalización para iterar en chat sobre el feedback real.",
        "Evolución técnica: pasar 'intake-casos-uso' a agente de tipo hosted (preguntar, editar ficheros, lanzar normalización y repreguntar según intake.md) y evolucionar la pipeline de normalización para que conozca las plantillas obligatorias.",
        "Persistencia durante el chat: guardar el evento en Lakebase con id de conversación y escribir incrementalmente en SharePoint para retomar sin perder trabajo ni repetir preguntas.",
        "Evolutivos: replicar el diseño reutilizando la ruta SharePoint de Lakebase con dos botones: (1) detectar cambios lanzando normalización (contemplando que no haya cambios y no generar handoff) y (2) abrir chat para modificar documentación antes de normalizar."
      ],
      highlights: [
        "El techo funcional es alto: conviene acotar la calidad asumible para la primera salida a producción.",
        "Aplica tanto a nuevos casos de uso como a evolutivos."
      ],
      openQuestions: [
        "Definir el umbral de calidad y nivel de automatización en segundo plano asumible para esta versión."
      ]
    },
    "calidad-pendientes": {
      block: "B. Funcionalidades Caso de Uso",
      title: "Calidad de Pendientes",
      hasAssessment: true,
      proOnly: false,
      preScope: "Resolver deuda de backlog antes de salida.",
      proScope: "Resolver deuda de backlog antes de salida.",
      summary: "Mejora de la claridad y pertinencia de los puntos pendientes detectados por los agentes.",
      details: [
        "Elemento del backlog heredado: actualmente los usuarios catalogan los 'Pendientes' detectados por los agentes como difíciles de entender o irrelevantes.",
        "Es necesario afinar prompts/reglas y la pipeline de normalización para que cada pendiente sea accionable, comprensible para perfiles funcionales y alineado con las plantillas reales."
      ],
      highlights: [
        "Impacto directo en adopción y confianza del usuario funcional.",
        "Complementario a la limpieza de repositorios de prueba antes de producción."
      ],
      openQuestions: []
    },
    "fallo-creacion-cu": {
      block: "B. Funcionalidades Caso de Uso",
      title: "Fallo en creaciones de Caso de Uso",
      hasAssessment: true,
      proOnly: false,
      preScope: "Corregir detección y manejo de errores al crear casos de uso.",
      proScope: "Corregir detección y manejo de errores al crear casos de uso.",
      summary: "Detección fiable y feedback claro en la aplicación cuando falla el alta de un nuevo caso de uso.",
      details: [
        "Elemento del backlog heredado: la aplicación DaTRix actualmente no detecta si falla la creación de un caso de uso nuevo.",
        "Debe incorporarse validación de resultado, captura de errores y notificación visible al usuario para evitar estados inconsistentes o casos huérfanos."
      ],
      highlights: [
        "Bloqueante de fiabilidad básica en cualquier escenario productivo (PRE o PRO)."
      ],
      openQuestions: []
    },
    "fallbacks": {
      block: "B. Funcionalidades Caso de Uso",
      title: "Fallbacks",
      hasAssessment: true,
      proOnly: false,
      preScope: "Cubrir los fallbacks más representativos, con foco en evolutivos.",
      proScope: "Cubrir los fallbacks más representativos, con foco en evolutivos.",
      summary: "Mecanismos de marcha atrás y recuperación controlada para proteger la usabilidad ante fallos o cambios.",
      details: [
        "Ya se ha avanzado en la implementación de fallbacks en DaTRix para deshacer pasos y cumplir objetivos de usabilidad.",
        "Queda completar los fallbacks más representativos —especialmente en flujos de evolutivos— y repasar la experiencia de usuario de extremo a extremo para detectar vulnerabilidades o callejones sin salida adicionales."
      ],
      highlights: [
        "Prioridad en flujos de evolutivos y revisión UX integral."
      ],
      openQuestions: []
    },
    "evolucion-frontend-cu": {
      block: "B. Funcionalidades Caso de Uso",
      title: "Evolución Front End para los cambios sufridos",
      hasAssessment: false,
      proOnly: false,
      preScope: "Adaptar la interfaz de Caso de Uso a las nuevas funcionalidades y flujos.",
      proScope: "Adaptar la interfaz de Caso de Uso a las nuevas funcionalidades y flujos.",
      summary: "Actualización del frontend de Casos de Uso para integrar el chat de especificaciones, la revisión en dos niveles, los botones de evolutivos y los estados de error/fallback.",
      details: [
        "Recoge la adaptación visual y funcional de las pantallas de Caso de Uso tras los cambios introducidos en el flujo (selección/creación de carpeta SharePoint, chat integrado, aviso de bloqueantes vs no bloqueantes, doble acción en evolutivos y gestión de errores)."
      ],
      highlights: [
        "Sin epígrafe independiente en la valoración; se deriva directamente de los cambios de los puntos de Caso de Uso."
      ],
      openQuestions: []
    },
    "frontend-bi": {
      block: "C. Funcionalidades BI",
      title: "Front End (BI)",
      hasAssessment: false,
      proOnly: false,
      preScope: "Adecuación del Front End del módulo de BI.",
      proScope: "Adecuación del Front End del módulo de BI.",
      summary: "Evolución y puesta a punto de la interfaz del flujo de BI en DaTRix para la subida productiva.",
      details: [
        "Punto listado en ambos escenarios dentro del bloque C (Funcionalidades BI). En el documento de valoración detallada no tiene un apartado específico desarrollado, por lo que conviene confirmar su alcance exacto junto con el equipo de BI."
      ],
      highlights: [
        "Alcance pendiente de desglosar en detalle respecto al estado actual del módulo BI."
      ],
      openQuestions: [
        "Confirmar alcance exacto de cambios en Front End de BI y si existen dependencias con memoria de BI."
      ]
    },
    "persistencia-memoria": {
      block: "D. Funcionalidades Comunes",
      title: "Persistencia en Memoria (logs e historial)",
      hasAssessment: true,
      proOnly: false,
      preScope: "Persistencia de logs de acciones e historial de conversaciones.",
      proScope: "Persistencia de logs de acciones e historial de conversaciones. ¿Hay memoria de BI? [Preguntar a Jesús]",
      summary: "Sustituir el cacheo volátil de la app por persistencia en Lakebase para retomar chats y mantener trazabilidad de acciones.",
      details: [
        "Actualmente las conversaciones y chats viven solo en caché de la App, por lo que un usuario no puede volver y retomar la conversación donde la dejó (especialmente crítico en los chats de generación de documentación).",
        "Solución propuesta: crear una tabla en Lakebase que registre las conversaciones de casos de uso a nivel de usuario y verificar la recuperación desde Foundry usando el id de conversación y el SPN.",
        "Definir una política de limpieza periódica de conversaciones según tiempo sin acceso. Cuando Lakebase deseche conversaciones antiguas de Foundry se perderá ese registro de tokens/gasto asociado, aunque se ha demostrado que el coste es irrelevante."
      ],
      highlights: [
        "Clave para retomar sesiones largas de especificación sin pérdida de contexto.",
        "Revisar cómo convive la memoria por usuario cuando varios usuarios tocan el mismo caso de uso."
      ],
      openQuestions: [
        "¿Existe o se requiere persistencia de memoria también para el módulo de BI? [Preguntar a Jesús]"
      ]
    },
    "sharepoint-rw": {
      block: "D. Funcionalidades Comunes",
      title: "Escrituras y lecturas de SharePoint",
      hasAssessment: true,
      proOnly: false,
      preScope: "Asegurar lecturas y escrituras robustas contra SharePoint.",
      proScope: "Asegurar lecturas y escrituras robustas contra SharePoint.",
      summary: "Gestión fiable de carpetas y documentos en SharePoint tanto en alta desde cero como en evolutivos y retroalimentación.",
      details: [
        "Ya se ha logrado un avance clave en la retroalimentación de SharePoint: DaTRix genera ficheros con las evoluciones realizadas para dejar constancia en el contexto.",
        "Con el nuevo flujo de especificaciones, si el usuario parte de cero el sistema deberá crear una carpeta nueva en SharePoint e ir escribiendo progresivamente durante el chat para no perder decisiones si cae la sesión.",
        "En evolutivos, se reutiliza la ruta guardada en Lakebase sin volver a pedirla. Queda por acotar el riesgo de escrituras simultáneas si varios usuarios editan el mismo caso de uso a la vez."
      ],
      highlights: [
        "Escritura incremental durante la conversación como salvaguarda ante cortes de sesión.",
        "Relacionado con permisos de Graph/Entra ID y con el control de concurrencia."
      ],
      openQuestions: []
    },
    "concurrencias": {
      block: "E. Nice-to-have",
      title: "Concurrencias",
      hasAssessment: true,
      proOnly: false,
      preScope: "Nice-to-have: control de concurrencia sobre un mismo caso de uso.",
      proScope: "Nice-to-have: control de concurrencia sobre un mismo caso de uso.",
      summary: "Protección de secciones críticas, visibilidad compartida del historial y control ante ediciones simultáneas en un mismo caso de uso.",
      details: [
        "Múltiples usuarios simultáneos en casos distintos no suponen problema; el riesgo aparece cuando dos usuarios operan sobre el mismo caso de uso.",
        "Sección crítica: aunque la App refresca automáticamente el estado del caso de uso entre pantallas, hay que validar ventanas de carrera donde un usuario lance una acción sobre un estado desactualizado. Se propone bloquear casos de uso en sección crítica (asegurando siempre la liberación del bloqueo).",
        "Desincronización de contexto en agentes: si cada usuario mantiene su propia conversación, puede retomar un chat desactualizado sin saber que otro usuario modificó la documentación entre medias, provocando preguntas repetidas o alucinaciones.",
        "Escenario más incierto: varios usuarios iterando a la vez el mismo caso de uso, escribiendo en SharePoint o lanzando pipelines simultáneamente."
      ],
      highlights: [
        "Asegurar liberación automática de bloqueos (timeout / fin de acción) para no dejar casos bloqueados.",
        "Conecta con la decisión transversal sobre segmentación de visibilidad de casos de uso entre usuarios."
      ],
      openQuestions: [
        "Definir estrategia de bloqueo de sección crítica y si todos los usuarios ven todos los casos de uso."
      ]
    },
    "guardarrailes-eval": {
      block: "E. Nice-to-have",
      title: "Guardarraíles / Evaluaciones en el CI de Agentes",
      hasAssessment: true,
      proOnly: false,
      preScope: "Nice-to-have: baterías de evaluación y guardarraíles integrados en CI.",
      proScope: "Nice-to-have: baterías de evaluación y guardarraíles integrados en CI.",
      summary: "Conjuntos de test automatizados para medir alineamiento y robustez de guardarraíles más allá del gasto.",
      details: [
        "Hasta ahora los agentes se han evaluado principalmente por gasto y capacidad básica de resolver la tarea.",
        "Para producción conviene construir conjuntos de test reproducibles en CI que evalúen alineamiento (porcentaje de tareas completadas correctamente), robustez de guardarraíles y regresiones ante cambios de prompt o modelo."
      ],
      highlights: [
        "Complementa la evaluación de agentes mencionada en la descripción de ambos escenarios."
      ],
      openQuestions: [
        "Definir el resto de métricas de evaluación además de alineamiento y guardarraíles (pendiente de completar en la valoración)."
      ]
    }
  };

  const SCENARIOS = [
    {
      id: "pre",
      eyebrow: "Escenario 1",
      badge: "Menor tiempo y coste",
      badgeClass: "nds-badge--subtle",
      title: "DaTRix productivo en PRE",
      description:
        "Busca reducir tiempo y coste para disponer de la versión subida, prescindiendo de lanzar en entorno PRO. Cubre las funcionalidades solicitadas, seguridad mínima con identidades dedicadas, protección de secciones críticas y evaluación de agentes.",
      blocks: [
        {
          letter: "A",
          title: "Infraestructura",
          items: [
            { id: "mcp-databricks", label: "MCP Databricks de PRE" },
            { id: "lakebase", label: "Generar Lakebase de PRE" },
            { id: "key-vault", label: "Key Vault a PRE" },
            { id: "spn-devops", label: "Identidades de DevOps con SPN (sustituir PAT de Javier)" },
            { id: "spn-agentes", label: "Identidades de Agentes con SPN → Añadir SPN PRE", question: true }
          ]
        },
        {
          letter: "B",
          title: "Funcionalidades Caso de Uso",
          items: [
            { id: "gen-specs", label: "Proceso de Generación de Especificaciones" },
            { id: "calidad-pendientes", label: "Calidad de Pendientes" },
            { id: "fallo-creacion-cu", label: "Fallo en creaciones de Caso de Uso" },
            { id: "fallbacks", label: "Fallbacks" },
            { id: "evolucion-frontend-cu", label: "Evolución Front End para los cambios sufridos" }
          ]
        },
        {
          letter: "C",
          title: "Funcionalidades BI",
          items: [{ id: "frontend-bi", label: "Front End" }]
        },
        {
          letter: "D",
          title: "Funcionalidades Comunes",
          items: [
            { id: "persistencia-memoria", label: "Persistencia en Memoria: logs de acciones, historial de conversaciones" },
            { id: "sharepoint-rw", label: "Escrituras y lecturas de SharePoint" }
          ]
        },
        {
          letter: "E",
          title: "Nice-to-have",
          items: [
            { id: "concurrencias", label: "Concurrencias" },
            { id: "guardarrailes-eval", label: "Guardarraíles / Evaluaciones en el CI de Agentes" }
          ]
        }
      ]
    },
    {
      id: "pro",
      eyebrow: "Escenario 2",
      badge: "Alta madurez · DEV / PRE / PRO",
      badgeClass: "nds-badge--solid-blue",
      title: "DaTRix productivo en PRO",
      description:
        "Busca alcanzar un alto grado de madurez asumiendo más tiempo y coste. Logra división completa DEV, PRE y PRO en agentes, MCP de Databricks y App DaTRix, junto con funcionalidades, identidades dedicadas, secciones críticas y evaluación de agentes.",
      blocks: [
        {
          letter: "A",
          title: "Infraestructura",
          items: [
            { id: "mcp-databricks", label: "MCP Databricks de PRE y PRO (Caikem)", question: true },
            { id: "lakebase", label: "Generar Lakebase de PRE y PRO" },
            { id: "key-vault", label: "Key Vault a PRE" },
            { id: "spn-devops", label: "Identidades de DevOps con SPN (sustituir PAT de Javier)" },
            { id: "spn-agentes", label: "Identidades de Agentes con SPN → Añadir SPN PRE y SPN PRO", question: true },
            { id: "corp-pro-app", label: "App en Corp-PRO (SPN owner), App Registry (Graph / Entra ID) y segregación", proOnly: true },
            { id: "foundry-pro", label: "Agentes sobre Foundry en PRO (Caikem)", proOnly: true, question: true }
          ]
        },
        {
          letter: "B",
          title: "Funcionalidades Caso de Uso",
          items: [
            { id: "gen-specs", label: "Proceso de Generación de Especificaciones" },
            { id: "calidad-pendientes", label: "Calidad de Pendientes" },
            { id: "fallo-creacion-cu", label: "Fallo en creaciones de Caso de Uso" },
            { id: "fallbacks", label: "Fallbacks" },
            { id: "evolucion-frontend-cu", label: "Evolución Front End para los cambios sufridos" }
          ]
        },
        {
          letter: "C",
          title: "Funcionalidades BI",
          items: [{ id: "frontend-bi", label: "Front End" }]
        },
        {
          letter: "D",
          title: "Funcionalidades Comunes",
          items: [
            { id: "persistencia-memoria", label: "Persistencia en Memoria: logs e historial (¿memoria de BI?)", question: true },
            { id: "sharepoint-rw", label: "Escrituras y lecturas de SharePoint" }
          ]
        },
        {
          letter: "E",
          title: "Nice-to-have",
          items: [
            { id: "concurrencias", label: "Concurrencias" },
            { id: "guardarrailes-eval", label: "Guardarraíles / Evaluaciones en el CI de Agentes" }
          ]
        }
      ]
    }
  ];

  const POINT_ORDER = Object.keys(POINTS);
  const gridEl = document.getElementById("scenarios-grid");
  const dialogEl = document.getElementById("detail-dialog");
  const closeBtn = document.getElementById("detail-close");
  const prevBtn = document.getElementById("detail-prev");
  const nextBtn = document.getElementById("detail-next");
  const counterEl = document.getElementById("detail-counter");
  const badgesEl = document.getElementById("detail-badges");
  const titleEl = document.getElementById("detail-title");
  const bodyEl = document.getElementById("detail-body");
  const viewBtns = Array.from(document.querySelectorAll("[data-view]"));

  let currentPointId = null;
  let lastTriggerEl = null;

  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function renderScenarios(view = "both") {
    const visibleScenarios = view === "both" ? SCENARIOS : SCENARIOS.filter((s) => s.id === view);
    gridEl.classList.toggle("is-single", visibleScenarios.length === 1);

    gridEl.innerHTML = visibleScenarios
      .map((sc) => {
        const blocksHtml = sc.blocks
          .map((block) => {
            const itemsHtml = block.items
              .map((item) => {
                const detail = POINTS[item.id];
                const metaBadges = [];
                if (item.proOnly) {
                  metaBadges.push('<span class="nds-badge nds-badge--solid-orange">Solo PRO</span>');
                }
                if (item.question) {
                  metaBadges.push('<span class="nds-badge nds-badge--warning">Pendiente confirmar</span>');
                }
                if (detail && detail.hasAssessment) {
                  metaBadges.push('<span class="nds-badge nds-badge--subtle">Con valoración</span>');
                }

                return `<li>
                  <button type="button" class="point-item ${item.proOnly ? "point-item--pro-only" : ""}" data-point-id="${escapeHtml(item.id)}" data-scenario="${escapeHtml(sc.id)}">
                    <span class="point-item__main">
                      <span class="point-item__title">${escapeHtml(item.label)}</span>
                      ${metaBadges.length ? `<span class="point-item__meta">${metaBadges.join("")}</span>` : ""}
                    </span>
                    <svg class="nds-icon point-item__arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6"/></svg>
                  </button>
                </li>`;
              })
              .join("");

            return `<div class="block-group">
              <div class="block-group__head">
                <span class="block-group__letter">${escapeHtml(block.letter)}</span>
                <h3 class="block-group__title">${escapeHtml(block.title)}</h3>
              </div>
              <ul class="block-group__list">${itemsHtml}</ul>
            </div>`;
          })
          .join("");

        return `<section class="scenario-col scenario-col--${escapeHtml(sc.id)}" aria-labelledby="sc-title-${escapeHtml(sc.id)}">
          <header class="scenario-col__header">
            <div class="scenario-col__top">
              <span class="nds-eyebrow">${escapeHtml(sc.eyebrow)}</span>
              <span class="nds-badge ${escapeHtml(sc.badgeClass)}">${escapeHtml(sc.badge)}</span>
            </div>
            <h2 class="scenario-col__title" id="sc-title-${escapeHtml(sc.id)}">${escapeHtml(sc.title)}</h2>
            <p class="scenario-col__desc">${escapeHtml(sc.description)}</p>
          </header>
          <div class="scenario-col__body">${blocksHtml}</div>
        </section>`;
      })
      .join("");
  }

  function openDetail(pointId, triggerEl) {
    const data = POINTS[pointId];
    if (!data) return;
    currentPointId = pointId;
    if (triggerEl) lastTriggerEl = triggerEl;

    const idx = POINT_ORDER.indexOf(pointId);
    const badges = [
      `<span class="nds-badge nds-badge--subtle">${escapeHtml(data.block)}</span>`,
      data.proOnly
        ? '<span class="nds-badge nds-badge--solid-orange">Exclusivo Escenario 2 (PRO)</span>'
        : '<span class="nds-badge nds-badge--info">Escenario 1 y 2</span>',
      data.hasAssessment
        ? '<span class="nds-badge nds-badge--success">Detalle en Valoración</span>'
        : '<span class="nds-badge nds-badge--neutral">Alcance de escenarios</span>'
    ];
    badgesEl.innerHTML = badges.join("");
    titleEl.textContent = data.title;

    const proseHtml = data.details.map((p) => `<p>${escapeHtml(p)}</p>`).join("");
    const highlightsHtml = data.highlights.length
      ? `<div>
          <h4 class="detail-card__section-title">Puntos clave</h4>
          <ul class="nds-bullets">${data.highlights.map((h) => `<li>${escapeHtml(h)}</li>`).join("")}</ul>
        </div>`
      : "";
    const questionsHtml = data.openQuestions.length
      ? `<div class="nds-alert nds-alert--warning" role="note">
          <strong>Pendiente de confirmar:</strong> ${data.openQuestions.map(escapeHtml).join(" · ")}
        </div>`
      : "";

    bodyEl.innerHTML = `
      <div class="detail-card__compare">
        <div class="detail-card__compare-box">
          <span class="detail-card__compare-label">Escenario 1 · PRE</span>
          <p class="detail-card__compare-text">${escapeHtml(data.preScope)}</p>
        </div>
        <div class="detail-card__compare-box">
          <span class="detail-card__compare-label">Escenario 2 · PRO</span>
          <p class="detail-card__compare-text">${escapeHtml(data.proScope)}</p>
        </div>
      </div>
      <div>
        <h4 class="detail-card__section-title">Detalle técnico y valoración</h4>
        <div class="detail-card__prose">
          <p><strong>${escapeHtml(data.summary)}</strong></p>
          ${proseHtml}
        </div>
      </div>
      ${highlightsHtml}
      ${questionsHtml}
    `;

    counterEl.textContent = `Punto ${idx + 1} de ${POINT_ORDER.length}`;
    if (!dialogEl.open) {
      dialogEl.showModal();
    }
    document.body.style.overflow = "hidden";
    closeBtn.focus();
  }

  function restoreAfterClose() {
    document.body.style.overflow = "";
    if (lastTriggerEl && typeof lastTriggerEl.focus === "function") {
      lastTriggerEl.focus();
    }
  }

  function closeDetail() {
    if (!dialogEl.open) return;
    dialogEl.close();
  }

  function stepDetail(delta) {
    if (!currentPointId) return;
    const idx = POINT_ORDER.indexOf(currentPointId);
    const nextIdx = (idx + delta + POINT_ORDER.length) % POINT_ORDER.length;
    openDetail(POINT_ORDER[nextIdx]);
  }

  gridEl.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-point-id]");
    if (!btn) return;
    openDetail(btn.dataset.pointId, btn);
  });

  viewBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      viewBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-pressed", String(active));
      });
      renderScenarios(btn.dataset.view);
    });
  });

  closeBtn.addEventListener("click", closeDetail);
  prevBtn.addEventListener("click", () => stepDetail(-1));
  nextBtn.addEventListener("click", () => stepDetail(1));

  dialogEl.addEventListener("close", restoreAfterClose);

  dialogEl.addEventListener("click", (e) => {
    if (e.target === dialogEl) closeDetail();
  });

  dialogEl.addEventListener("keydown", (e) => {
    if (!dialogEl.open) return;
    if (e.key === "Tab") {
      const focusables = Array.from(
        dialogEl.querySelectorAll('button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])')
      );
      if (focusables.length === 0) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
      return;
    }
    if (e.key === "ArrowLeft") stepDetail(-1);
    if (e.key === "ArrowRight") stepDetail(1);
  });

  renderScenarios("both");
})();
