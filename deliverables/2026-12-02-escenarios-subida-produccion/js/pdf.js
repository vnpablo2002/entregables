(() => {
  const NAVY = [16, 13, 37];
  const BLUE = [33, 123, 238];
  const ORANGE = [236, 104, 62];
  const BLUE_DARK = [16, 99, 204];
  const ORANGE_DARK = [134, 43, 15];
  const INK = [34, 33, 44];
  const MUTED = [103, 103, 103];
  const LEFT = 16;
  const RIGHT = 16;
  const TOP = 23;
  const BOTTOM = 18;

  // Las fuentes estándar del PDF admiten los caracteres españoles, pero no la flecha Unicode.
  const pdfText = (text) => String(text).replace(/→/g, '->');

  window.createDaTRixPdf = function createDaTRixPdf() {
    const { points, blocks } = window.DaTRixReportData;
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
    const width = doc.internal.pageSize.getWidth();
    const height = doc.internal.pageSize.getHeight();
    let y = TOP;
    let number = 0;

    doc.setProperties({
      title: 'DaTRix - Escenarios de Subida a Producción',
      subject: 'Comparativa de alcance PRE y PRO',
      author: 'Nter'
    });

    function ensureSpace(space) {
      if (y + space > height - BOTTOM) {
        doc.addPage();
        y = TOP;
      }
    }

    function sectionTitle(kicker, title) {
      ensureSpace(32);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8);
      doc.setTextColor(...BLUE);
      doc.text(pdfText(kicker.toUpperCase()), LEFT, y + 3);
      doc.setFontSize(15);
      doc.setTextColor(...NAVY);
      doc.text(pdfText(title), LEFT, y + 10);
      y += 15;
    }

    function table(head, rows, options = {}) {
      doc.autoTable({
        startY: y,
        margin: { top: TOP, right: RIGHT, bottom: BOTTOM, left: LEFT },
        theme: 'plain',
        head: [[{ content: pdfText(head), colSpan: 2 }]],
        body: rows.map(([label, text]) => [pdfText(label), pdfText(text)]),
        showHead: 'everyPage',
        rowPageBreak: 'avoid',
        styles: {
          font: 'helvetica', fontSize: 9.5, textColor: INK,
          cellPadding: { top: 2, right: 2.5, bottom: 2, left: 2.5 },
          overflow: 'linebreak', valign: 'top', lineColor: [229, 229, 233], lineWidth: 0.1
        },
        headStyles: {
          fillColor: options.headColor || NAVY, textColor: [255, 255, 255],
          fontStyle: 'bold', fontSize: 10, cellPadding: 2.8
        },
        columnStyles: {
          0: { cellWidth: 32, fontStyle: 'bold', textColor: [72, 72, 72], fillColor: [244, 244, 247] },
          1: { cellWidth: 'auto' }
        }
      });
      y = doc.lastAutoTable.finalY + 5;
    }

    const allPoints = blocks.flatMap((block) => block.ids.map((id) => points[id]));
    const differentials = allPoints.filter((point) => point.proScopeType === 'exclusive' || point.proScopeType === 'expanded').length;
    const questions = allPoints.reduce((count, point) => count + point.openQuestions.length, 0);

    sectionTitle('Propuesta de despliegue · DaTRix', 'Escenarios de Subida a Producción');
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.setTextColor(...MUTED);
    doc.text(`${allPoints.length} puntos evaluados  |  ${differentials} diferenciales PRO  |  ${questions} preguntas abiertas`, LEFT, y + 2);
    y += 8;

    table('ESCENARIO 1  |  DaTRix productivo en PRE', [
      ['Enfoque', 'Menor tiempo y coste. Prescinde de entorno PRO para disponer antes de la versión productiva. Todos los MCP y agentes están en Caikem. Cubre las funcionalidades solicitadas, seguridad con identidades dedicadas, protección de secciones críticas y evaluación de agentes.'],
      ['Entornos', 'DEV + PRE'],
      ['Identidades', 'SPN PRE (DevOps y agentes)'],
      ['Prioridad', 'Time-to-market']
    ]);
    ensureSpace(40);
    table('ESCENARIO 2  |  DaTRix productivo en PRO', [
      ['Enfoque', 'Más tiempo y coste para lograr segregación completa DEV, PRE y PRO en agentes Foundry, MCP de Databricks, Lakebase, App Registry y aplicación en Corp-PRO. Todos los MCP y agentes están en Caikem. Incluye Key Vault en PRE y PRO.'],
      ['Entornos', 'DEV + PRE + PRO'],
      ['Identidades', 'SPN PRE + PRO + Corp'],
      ['Prioridad', 'Gobierno y aislamiento']
    ], { headColor: BLUE_DARK });

    sectionTitle('Contexto de la valoración', 'Avances y decisiones transversales');
    table('BASE CONSOLIDADA', [
      ['Caikem', 'Todos los MCP y agentes están en Caikem en ambos escenarios.'],
      ['Fallbacks', 'Mecanismos iniciales para deshacer pasos y proteger la usabilidad.'],
      ['SharePoint', 'Ficheros de contexto generados en cada evolución.'],
      ['Flujo', 'Trazabilidad y reducción de inconsistencias entre fases.']
    ]);
    ensureSpace(40);
    table('CONSIDERACIONES PREVIAS A SALIDA', [
      ['Repositorios', 'Depurar repos de prueba antes de producción.'],
      ['Visibilidad', 'Acordar si todos los usuarios ven todos los casos de uso o se segmentan.'],
      ['Validación', 'Probar la calidad de especificaciones y pendientes con usuarios funcionales.'],
      ['Key Vault', 'El Escenario 2 requiere Key Vault en PRE y PRO.']
    ], { headColor: ORANGE_DARK });

    const scopeStatus = {
      exclusive: 'Exclusivo Escenario 2 (PRO)',
      expanded: 'Amplía en PRO',
      pending: 'PRO por confirmar',
      common: 'Común a PRE y PRO'
    };

    blocks.forEach((block) => {
      ensureSpace(55);
      sectionTitle(`Bloque ${block.letter} · ${block.ids.length} ${block.ids.length === 1 ? 'punto' : 'puntos'}`, block.title);
      block.ids.forEach((id) => {
        const point = points[id];
        number += 1;
        ensureSpace(48);
        const rows = [
          ['Estado', `${scopeStatus[point.proScopeType]} · ${point.hasAssessment ? 'Detalle en Valoración' : 'Alcance de escenarios'}`],
          ['Escenario 1 · PRE', point.preScope],
          ['Escenario 2 · PRO', point.proScope],
          ['Resumen', point.summary],
          ...point.details.map((detail) => ['Detalle', detail]),
          ...point.highlights.map((highlight) => ['Punto clave', highlight]),
          ...(point.openQuestions.length
            ? point.openQuestions.map((question) => ['Pregunta abierta', question])
            : [['Preguntas', 'Sin preguntas abiertas registradas.']])
        ];
        table(`${number}. ${point.title}`, rows);
      });
    });

    const pageCount = doc.getNumberOfPages();
    for (let page = 1; page <= pageCount; page += 1) {
      doc.setPage(page);
      doc.setFillColor(...NAVY);
      doc.rect(0, 0, width, 15, 'F');
      doc.setFillColor(...ORANGE);
      doc.rect(LEFT, 4, 1.4, 7, 'F');
      doc.setFillColor(...BLUE);
      doc.rect(LEFT + 1.8, 4, 1.4, 7, 'F');
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(14);
      doc.setTextColor(255, 255, 255);
      doc.text('DaTRix', LEFT + 5, 10.5);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
      doc.text('Comparativa de escenarios  |  PRE / PRO', width - RIGHT, 9.5, { align: 'right' });
      doc.setDrawColor(229, 229, 233);
      doc.line(LEFT, height - 12, width - RIGHT, height - 12);
      doc.setTextColor(...MUTED);
      doc.text('DaTRix  |  Escenarios de subida a producción', LEFT, height - 7);
      doc.text(`Página ${page} de ${pageCount}`, width - RIGHT, height - 7, { align: 'right' });
    }

    return doc.output('blob');
  };
})();
