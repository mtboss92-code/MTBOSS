import {
    AlignmentType,
    BorderStyle,
    Document,
    HeadingLevel,
    Packer,
    Paragraph,
    ShadingType,
    Table,
    TableCell,
    TableRow,
    TextRun,
    WidthType,
} from 'docx';
import PDFDocument from 'pdfkit';

const BASIC_FIELDS = ['Blog Title', 'URL Slug', 'Short Summary', 'Author Name', 'Category', 'Tags', 'Featured Image URL', 'Featured Image Alt Text', 'Publish Date', 'Blog Status'];
const SEO_FIELDS = ['SEO Title', 'Meta Description', 'Primary Keyword', 'Secondary Keywords', 'Canonical URL', 'Open Graph Title', 'Open Graph Description', 'Open Graph Image URL', 'Robots'];
const CONTENT_FIELDS = ['Introduction', 'Heading 1', 'Paragraph', 'Heading 2', 'Paragraph', 'Heading 3', 'Paragraph', 'Bullet List', 'Numbered List', 'Quote', 'FAQ Question', 'FAQ Answer', 'Call to Action', 'Conclusion'];
const INSTRUCTIONS = [
    'Do not remove the field labels; replace only the text after each label.',
    'Keep headings and content in their correct sections.',
    'Copy content blocks to add more headings, paragraphs, lists, FAQs, or images.',
    'Use image URLs here, or upload images separately in the SEO Workspace.',
    'Required fields (title, category, author, introduction/content) must not be empty.',
    'An uploaded document is always reviewed as a draft and is never published automatically.',
];

const border = { style: BorderStyle.SINGLE, size: 1, color: 'B9CBE1' };
const borders = { top: border, bottom: border, left: border, right: border, insideHorizontal: border, insideVertical: border };
const fieldText = (text, options = {}) => new Paragraph({ spacing: { after: 0 }, children: [new TextRun({ text, font: 'Aptos', size: 20, ...options })] });
const sectionHeading = (text) => new Paragraph({ heading: HeadingLevel.HEADING_1, spacing: { before: 320, after: 140 }, children: [new TextRun({ text, bold: true, color: '17365D', font: 'Aptos Display' })] });

function fieldsTable(fields) {
    return new Table({
        width: { size: 100, type: WidthType.PERCENTAGE },
        borders,
        rows: fields.map((field) => new TableRow({
            children: [
                new TableCell({ width: { size: 34, type: WidthType.PERCENTAGE }, shading: { type: ShadingType.CLEAR, fill: 'EAF2FB' }, margins: { top: 100, bottom: 100, left: 120, right: 120 }, children: [fieldText(`${field}:`, { bold: true, color: '17365D' })] }),
                new TableCell({ width: { size: 66, type: WidthType.PERCENTAGE }, margins: { top: 100, bottom: 100, left: 120, right: 120 }, children: [fieldText(field === 'Blog Status' ? 'Draft' : field === 'Robots' ? 'index, follow' : '[Enter value]', { color: '667085' })] }),
            ]
        })),
    });
}

function contentBlocks() {
    return CONTENT_FIELDS.flatMap((field) => {
        const level = Number(field.match(/Heading (\d)/)?.[1] || 0);
        const placeholder = field.includes('List') ? '[One item per line]' : level ? '[Enter heading]' : '[Enter content]';
        return [
            new Paragraph({ keepNext: true, spacing: { before: 180, after: 50 }, children: [new TextRun({ text: `${field}:`, bold: true, color: '17365D', font: 'Aptos', size: 21 })] }),
            new Paragraph({ heading: level ? [null, HeadingLevel.HEADING_1, HeadingLevel.HEADING_2, HeadingLevel.HEADING_3, HeadingLevel.HEADING_4][Math.min(level, 4)] : undefined, spacing: { after: 120 }, children: [new TextRun({ text: placeholder, color: '667085', font: 'Aptos', size: level ? 22 : 20 })] }),
        ];
    });
}

export async function createBlogDocxTemplate() {
    const document = new Document({
        creator: 'MTBoss',
        title: 'MTBOSS Blog Content Template',
        description: 'Editable SEO Workspace blog template',
        styles: { default: { document: { run: { font: 'Aptos', size: 21, color: '344054' }, paragraph: { spacing: { line: 276, after: 80 } } } } },
        numbering: { config: [{ reference: 'instructions', levels: [{ level: 0, format: 'decimal', text: '%1.', alignment: AlignmentType.START, style: { paragraph: { indent: { left: 420, hanging: 220 } } } }] }] },
        sections: [{
            properties: { page: { margin: { top: 720, right: 840, bottom: 720, left: 840 } } },
            children: [
                new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 40 }, children: [new TextRun({ text: 'MTBoss', bold: true, color: '1677C8', font: 'Aptos Display', size: 40 })] }),
                new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 160 }, children: [new TextRun({ text: 'Blog Content Template', bold: true, color: '17365D', font: 'Aptos Display', size: 30 })] }),
                new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 220 }, children: [new TextRun({ text: 'Complete this document, then upload it in SEO Workspace > Blogs. Every extracted value can be edited before saving.', color: '475467', italics: true, size: 19 })] }),
                sectionHeading('INSTRUCTIONS'),
                ...INSTRUCTIONS.map((item) => new Paragraph({ numbering: { reference: 'instructions', level: 0 }, children: [new TextRun({ text: item, font: 'Aptos', size: 20 })] })),
                sectionHeading('BLOG BASIC INFORMATION'), fieldsTable(BASIC_FIELDS), sectionHeading('SEO INFORMATION'), fieldsTable(SEO_FIELDS),
                sectionHeading('BLOG CONTENT'), ...contentBlocks(),
            ]
        }],
    });
    return Buffer.from(await Packer.toBuffer(document));
}

export function createBlogPdfGuide() {
    return new Promise((resolve, reject) => {
        const doc = new PDFDocument({ size: 'A4', margins: { top: 48, bottom: 48, left: 54, right: 54 }, info: { Title: 'MTBOSS Blog Content Guide', Author: 'MTBoss' } });
        const chunks = [];
        doc.on('data', (chunk) => chunks.push(chunk));
        doc.on('end', () => resolve(Buffer.concat(chunks)));
        doc.on('error', reject);
        const heading = (text) => { doc.moveDown(0.6).font('Helvetica-Bold').fontSize(15).fillColor('#17365D').text(text);
            doc.moveDown(0.35); };
        const fields = (items) => items.forEach((item) => { doc.font('Helvetica-Bold').fontSize(9.5).fillColor('#17365D').text(`${item}:`, { continued: true });
            doc.font('Helvetica').fillColor('#667085').text('  [Enter value]'); });
        doc.font('Helvetica-Bold').fontSize(23).fillColor('#1677C8').text('MTBoss');
        doc.font('Helvetica-Bold').fontSize(18).fillColor('#17365D').text('Blog Content Guide');
        doc.font('Helvetica').fontSize(9.5).fillColor('#475467').text('Use the editable DOCX template whenever possible. PDF extraction is best-effort and always requires review before saving.');
        heading('INSTRUCTIONS');
        INSTRUCTIONS.forEach((item, index) => doc.font('Helvetica').fontSize(9.5).fillColor('#344054').text(`${index + 1}. ${item}`, { indent: 8 }));
        heading('BLOG BASIC INFORMATION');
        fields(BASIC_FIELDS);
        heading('SEO INFORMATION');
        fields(SEO_FIELDS);
        doc.addPage();
        heading('BLOG CONTENT');
        fields(CONTENT_FIELDS);
        heading('UPLOAD CHECKLIST');
        ['Review all extracted fields.', 'Correct missing/invalid URLs and image alt text.', 'Preview in desktop, tablet and mobile sizes.', 'Save Draft or Submit for Approval; uploads never publish directly.'].forEach((item) => doc.font('Helvetica').fontSize(9.5).fillColor('#344054').text(`• ${item}`, { indent: 8 }));
        doc.end();
    });
}

export const BLOG_TEMPLATE_FILENAME = 'MTBOSS_Blog_Content_Template.docx';
export const BLOG_PDF_GUIDE_FILENAME = 'MTBOSS_Blog_Content_Guide.pdf';
