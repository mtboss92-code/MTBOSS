import PDFDocument from 'pdfkit';
import { requirePmAccess } from '@/lib/project-management';
import { unauthorized } from '@/lib/auth';

export const runtime = 'nodejs';

export async function POST(req) {
  try {
    const body = await req.json();
    const projectId = Number(body?.projectId);
    if (!Number.isInteger(projectId) || projectId <= 0) {
      return Response.json({ success: false, error: 'A valid project is required.' }, { status: 400 });
    }
    if (!await requirePmAccess(req, projectId)) return unauthorized();

    const project = body.project && typeof body.project === 'object' ? body.project : {};
    const sections = Array.isArray(body.sections) ? body.sections : [];
    const doc = new PDFDocument({ size: 'A4', layout: 'portrait', margin: 42 });
    const chunks = [];
    const finished = new Promise((resolve, reject) => {
      doc.on('data', (chunk) => chunks.push(chunk));
      doc.on('end', () => resolve(Buffer.concat(chunks)));
      doc.on('error', reject);
    });

    const pageBottom = () => doc.page.height - doc.page.margins.bottom;
    const contentWidth = () => doc.page.width - doc.page.margins.left - doc.page.margins.right;
    const clean = (value) => String(value ?? '—').replace(/[\r\n]+/g, ' ').trim() || '—';
    const ensureRoom = (height, sectionTitle) => {
      if (doc.y + height <= pageBottom()) return;
      doc.addPage();
      doc.font('Helvetica-Bold').fontSize(9).fillColor('#64748b').text(`${project.name || `Project #${projectId}`} · ${sectionTitle} (continued)`);
      doc.moveDown(0.7);
    };

    doc.font('Helvetica-Bold').fontSize(21).fillColor('#173c9b').text(project.name || `Project #${projectId}`, { width: contentWidth() });
    doc.moveDown(0.25);
    doc.font('Helvetica').fontSize(10).fillColor('#334155').text(`Project overview  ·  Status: ${clean(project.status)}  ·  Generated: ${new Date().toLocaleString('en-IN')}`);
    doc.moveDown(1.1);

    for (const section of sections) {
      const sectionTitle = clean(section?.title || 'Project Records');
      ensureRoom(42, sectionTitle);
      doc.font('Helvetica-Bold').fontSize(14).fillColor('#173c9b').text(sectionTitle, { width: contentWidth() });
      doc.moveDown(0.4);
      if (section?.summary && typeof section.summary === 'object') {
        const summaryEntries = Object.entries(section.summary);
        for (let index = 0; index < summaryEntries.length; index += 2) {
          const pair = summaryEntries.slice(index, index + 2).map(([key, value]) => `${key.replaceAll('_', ' ')}: ${clean(value)}`);
          const line = pair.join('     ·     ');
          doc.font('Helvetica').fontSize(8.5).fillColor('#334155');
          const lineHeight = doc.heightOfString(line, { width: contentWidth() - 16, lineGap: 2 });
          ensureRoom(lineHeight + 10, sectionTitle);
          doc.rect(doc.page.margins.left, doc.y - 2, contentWidth(), lineHeight + 8).fill('#eef3fb');
          doc.fillColor('#334155').text(line, doc.page.margins.left + 8, doc.y + 2, { width: contentWidth() - 16, lineGap: 2 });
          doc.moveDown(0.45);
        }
        doc.moveDown(0.25);
      }
      const headers = Array.isArray(section?.headers) ? section.headers : [];
      const rows = Array.isArray(section?.data) ? section.data : [];
      if (!rows.length) {
        doc.font('Helvetica-Oblique').fontSize(9).fillColor('#64748b').text('No records');
      } else {
        rows.forEach((row, rowIndex) => {
          const fields = headers.map((header) => ({ label: clean(header.label), value: clean(row?.[header.key]) }));
          const pairs = [];
          for (let index = 0; index < fields.length; index += 2) pairs.push(fields.slice(index, index + 2));
          const gap = 12;
          const cellWidth = (contentWidth() - 20 - gap) / 2;
          const pairHeights = pairs.map((pair) => Math.max(...pair.map((field) => {
            const textWidth = cellWidth - 20;
            doc.font('Helvetica-Bold').fontSize(7.5);
            const labelHeight = doc.heightOfString(field.label.toUpperCase(), { width: textWidth, lineGap: 1 });
            doc.font('Helvetica').fontSize(8.5);
            const valueHeight = doc.heightOfString(field.value, { width: textWidth, lineGap: 1 });
            return labelHeight + valueHeight + 3;
          }), 13));
          const cardHeight = pairHeights.reduce((total, height) => total + height + 7, 12);
          ensureRoom(cardHeight + 8, sectionTitle);
          const cardX = doc.page.margins.left;
          const cardY = doc.y;
          doc.roundedRect(cardX, cardY, contentWidth(), cardHeight, 4).fillAndStroke(rowIndex % 2 ? '#f8fafc' : '#ffffff', '#dbe3ef');
          let fieldY = cardY + 7;
          pairs.forEach((pair, pairIndex) => {
            const rowHeight = pairHeights[pairIndex];
            pair.forEach((field, columnIndex) => {
              const fieldX = cardX + 10 + columnIndex * (cellWidth + gap);
              doc.font('Helvetica-Bold').fontSize(7.5).fillColor('#526176').text(field.label.toUpperCase(), fieldX, fieldY, { width: cellWidth - 20, lineGap: 1 });
              doc.font('Helvetica').fontSize(8.5).fillColor('#172033').text(field.value, fieldX, fieldY + 9, { width: cellWidth - 20, lineGap: 1 });
            });
            fieldY += rowHeight + 7;
          });
          doc.y = cardY + cardHeight + 5;
        });
      }
      doc.moveDown(0.7);
    }

    doc.end();
    const pdf = await finished;
    const safeName = String(project.name || `project-${projectId}`).replace(/[^a-z0-9-_]+/gi, '-').replace(/^-|-$/g, '').toLowerCase() || `project-${projectId}`;
    return new Response(new Uint8Array(pdf), {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="project-overview-${safeName}.pdf"`,
        'Cache-Control': 'no-store',
      },
    });
  } catch (error) {
    return Response.json({ success: false, error: error?.message || 'Unable to create project PDF.' }, { status: 500 });
  }
}
