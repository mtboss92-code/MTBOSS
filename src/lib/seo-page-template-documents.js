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
import { DEFAULT_SEO_IMAGE } from './seo-landing-page.js';

const META_FIELDS = [
    'Page Title', 'URL Slug', 'Short Description', 'Meta Title', 'Meta Description',
    'Primary Keyword', 'Secondary Keywords', 'Canonical URL', 'Open Graph Title',
    'Open Graph Description', 'Open Graph Image URL', 'Twitter Title', 'Twitter Description',
    'Twitter Image URL', 'Robots', 'Featured Image URL', 'Featured Image Alt',
];
const HERO_FIELDS = [
    'Hero Badge', 'H1 Page Title', 'Hero Subtitle', 'Hero Description', 'Hero Image URL',
    'Hero Image Alt', 'Primary Button Text', 'Primary Button Link', 'Secondary Button Text',
    'Secondary Button Link', 'Phone / WhatsApp', 'Stat 1 Label', 'Stat 1 Value',
    'Stat 2 Label', 'Stat 2 Value', 'Stat 3 Label', 'Stat 3 Value',
];
const CONTACT_FIELDS = [
    'Contact Section Heading', 'Contact Introduction', 'Phone', 'WhatsApp Link', 'Email', 'Website',
    'Primary Service Link Title', 'Primary Service Link URL', 'Secondary Service Link Title', 'Secondary Service Link URL',
    'Budget Calculator URL', 'Project Gallery URL', 'Office Address', 'Free Quote Text', 'Contact Closing Paragraph',
];
const INSTRUCTIONS = [
    'Do not remove the field labels. Replace only the text after each label.',
    'Use MTBoss services and cities in examples (waterproofing, construction, pest control, interiors).',
    'Put only the title in Section Heading. In the adjacent value cell for Section Content, use Word paragraphs, bulleted or numbered lists, bold labels, links and comparison tables as appropriate. Repeat the two rows for each new section. Enter contact information in the dedicated Contact Details section.',
    'Use the Hero Banner H1 for the page title. Each Section Heading starts a new H2. Within Section Content, use H3 for subtopics, a Word table for side-by-side comparisons, bullets for checklists and a numbered list for sequential steps.',
    'Complete the Contact Details section according to the Primary Keyword, service and target city. Do not copy the same contact heading and paragraph into every SEO page. Keep the provided MTBOSS phone, WhatsApp, email, website and office address unchanged unless an administrator officially updates them.',
    'Upload the completed DOCX in SEO Workspace > Manage SEO Pages. Imports always save as drafts.',
];
const DEFAULT_IMAGE_FIELDS = new Set(['Open Graph Image URL', 'Twitter Image URL', 'Featured Image URL', 'Hero Image URL']);

const border = { style: BorderStyle.SINGLE, size: 1, color: 'B9CBE1' };
const borders = { top: border, bottom: border, left: border, right: border, insideHorizontal: border, insideVertical: border };
const fieldText = (text, options = {}) => new Paragraph({ spacing: { after: 0 }, children: [new TextRun({ text, font: 'Aptos', size: 20, ...options })] });
const sectionHeading = (text) => new Paragraph({ heading: HeadingLevel.HEADING_1, spacing: { before: 320, after: 140 }, children: [new TextRun({ text, bold: true, color: '17365D', font: 'Aptos Display' })] });

function fieldsTable(fields, values = {}) {
    return new Table({
        width: { size: 100, type: WidthType.PERCENTAGE },
        borders,
        rows: fields.map((field) => new TableRow({
            children: [
                new TableCell({ width: { size: 34, type: WidthType.PERCENTAGE }, shading: { type: ShadingType.CLEAR, fill: 'EAF2FB' }, margins: { top: 100, bottom: 100, left: 120, right: 120 }, children: [fieldText(`${field}:`, { bold: true, color: '17365D' })] }),
                new TableCell({ width: { size: 66, type: WidthType.PERCENTAGE }, margins: { top: 100, bottom: 100, left: 120, right: 120 }, children: [fieldText(values[field] || (field === 'Robots' ? 'index, follow' : '[Enter value]'), { color: values[field] ? '162033' : '667085' })] }),
            ]
        })),
    });
}

export async function createSeoPageDocxTemplate({ sample = false } = {}) {
    const sampleMap = {
        'Page Title': 'Waterproofing Contractor in Moradabad',
        'URL Slug': 'waterproofing-contractor-moradabad',
        'Short Description': 'Professional terrace, bathroom and basement waterproofing by MTBoss.',
        'Meta Title': 'Waterproofing Contractor in Moradabad | MTBOSS',
        'Meta Description': 'Hire MTBoss for leak-proof terrace, bathroom and basement waterproofing in Moradabad with warranty-backed workmanship.',
        'Primary Keyword': 'waterproofing contractor moradabad',
        'Secondary Keywords': 'terrace waterproofing, bathroom waterproofing, basement sealing',
        'Hero Badge': 'Trusted Home Protection Services',
        'H1 Page Title': 'Waterproofing Contractor in Moradabad',
        'Hero Subtitle': 'Stop leaks before they damage your structure.',
        'Primary Button Text': 'Get Free Quote',
        'Primary Button Link': '/contact',
        'Phone / WhatsApp': '+91 94584 10866',
        'Stat 1 Label': 'Years of Experience',
        'Stat 1 Value': '10+',
        'Stat 2 Label': 'Completed Projects',
        'Stat 2 Value': '500+',
        'Stat 3 Label': 'Service Warranty',
        'Stat 3 Value': 'Up to 5 Years',
        'Contact Section Heading': 'Contact MTBOSS: Waterproofing Contractor in Moradabad',
        'Contact Introduction': 'Facing roof leakage, wall dampness or basement seepage in Moradabad? Contact MTBOSS for a waterproofing inspection and suitable treatment recommendation.',
        Phone: '+91 94584 10866', 'WhatsApp Link': 'https://wa.me/919458410866', Email: 'mtboss2016@gmail.com', Website: 'https://www.mtboss.in/',
        'Budget Calculator URL': 'https://www.mtboss.in/calculator', 'Project Gallery URL': 'https://www.mtboss.in/FeaturedProjects/ProjectGallery',
        'Office Address': "Harthala, Kanth Road, Behind KR Collection, near Domino's, Moradabad, Uttar Pradesh, India",
        'Free Quote Text': 'Request a waterproofing inspection and quote in Moradabad.',
        'Contact Closing Paragraph': 'If you are looking for a waterproofing contractor in Moradabad, contact MTBOSS to arrange an inspection and discuss the most suitable treatment for the affected area.',
    };

    const fill = (field) => (sample && sampleMap[field]) || (DEFAULT_IMAGE_FIELDS.has(field) ? DEFAULT_SEO_IMAGE : field === 'Robots' ? 'index, follow' : '[Enter value]');

    if (sample) {
        const narrative = [
            ['MTBOSS SEO Page Sample', true],
            ['URL: top-interior-designer-in-meerut'],
            ['META TITLE: Top Interior Designer in Meerut | MTBOSS'],
            ['META DESCRIPTION: Plan beautiful, practical interiors in Meerut with MTBOSS design, construction support, transparent pricing and end-to-end execution.'],
            ['KEYWORDS: interior designer meerut, home interior design meerut, turnkey interiors, construction services'],
            ['BADGE: Trusted Interior Design and Construction Partner'],
            ['H1: Top Interior Designer in Meerut'],
            ['SUBTITLE: Beautiful, functional homes and offices designed around your taste and budget.'],
            ['CHIPS: Experience | 10+ Years ; Coverage | Moradabad, Bareilly and Meerut ; Support | End-to-end execution'],
            ['Why Choose MTBOSS'],
            ['MTBOSS combines interior design, architecture and construction expertise to create spaces that look good, work well every day and stay on budget. Our team plans layouts, storage, lighting and materials around how you actually live and work.'],
            ['Our Interior Design Services'],
            ['Full home interiors, modular kitchens, wardrobes, living rooms, bedrooms, false ceilings, lighting, office interiors and turnkey execution.'],
            ['Key Benefits'],
            ['- Local design and construction knowledge'],
            ['- Clear, itemised quotations and practical timelines'],
            ['- 3D design previews before work begins'],
            ['- One coordinated team from design to handover'],
            ['Our Step-by-Step Process'],
            ['Step 1: Consultation and site understanding'],
            ['Step 2: Concept planning and 3D design'],
            ['Step 3: Material selection and detailed quotation'],
            ['Step 4: Skilled execution, quality checks and handover'],
            ['Frequently Asked Questions'],
            ['Q: Does MTBOSS provide complete interior design services?'],
            ['A: Yes. We plan and execute residential and commercial interiors, including design, materials, carpentry, electrical work, ceilings and finishing.'],
            ['Q: Which cities does MTBOSS serve?'],
            ['A: We serve Meerut, Moradabad, Bareilly, Rampur and nearby cities, subject to project requirements.'],
            ['Q: How can I request a consultation?'],
            ['A: Call +91 94584 10866 or use the enquiry form on the page to share your project details.'],
            ['RELATED: /services/interior-design, /services/construction, /services/waterproofing'],
        ];
        const sampleDocument = new Document({
            creator: 'MTBOSS', title: 'MTBOSS SEO Page Sample',
            styles: { default: { document: { run: { font: 'Aptos', size: 21, color: '162033' }, paragraph: { spacing: { line: 276, after: 120 } } } } },
            sections: [{ properties: { page: { margin: { top: 900, right: 900, bottom: 900, left: 900 } } }, children: narrative.map(([text, title]) => {
                const isSection = title || /^(Why Choose|Our |Key Benefits|Frequently Asked Questions)/i.test(text);
                return new Paragraph({ heading: title ? undefined : isSection ? HeadingLevel.HEADING_1 : undefined, spacing: { before: isSection ? 260 : 0, after: isSection ? 120 : 100 }, children: [new TextRun({ text, bold: Boolean(isSection), color: isSection ? '17365D' : '162033', font: isSection ? 'Aptos Display' : 'Aptos', size: title ? 34 : isSection ? 26 : 21 })] });
            }) }],
        });
        return Buffer.from(await Packer.toBuffer(sampleDocument));
    }

    const document = new Document({
        creator: 'MTBoss',
        title: sample ? 'MTBOSS SEO Page Sample' : 'MTBOSS SEO Page Template',
        styles: { default: { document: { run: { font: 'Aptos', size: 21, color: '344054' }, paragraph: { spacing: { line: 276, after: 80 } } } } },
        numbering: { config: [{ reference: 'instructions', levels: [{ level: 0, format: 'decimal', text: '%1.', alignment: AlignmentType.START, style: { paragraph: { indent: { left: 420, hanging: 220 } } } }] }] },
        sections: [{
            properties: { page: { margin: { top: 720, right: 840, bottom: 720, left: 840 } } },
            children: [
                new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 40 }, children: [new TextRun({ text: 'MTBoss', bold: true, color: '1677C8', font: 'Aptos Display', size: 40 })] }),
                new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 160 }, children: [new TextRun({ text: sample ? 'SEO Page Sample Document' : 'SEO Page Content Template', bold: true, color: '17365D', font: 'Aptos Display', size: 30 })] }),
                sectionHeading('INSTRUCTIONS'),
                ...INSTRUCTIONS.map((item) => new Paragraph({ numbering: { reference: 'instructions', level: 0 }, children: [new TextRun({ text: item, font: 'Aptos', size: 20 })] })),
                sectionHeading('SEO & METADATA'),
                new Table({
                    width: { size: 100, type: WidthType.PERCENTAGE },
                    borders,
                    rows: META_FIELDS.map((field) => new TableRow({
                        children: [
                            new TableCell({ width: { size: 34, type: WidthType.PERCENTAGE }, shading: { type: ShadingType.CLEAR, fill: 'EAF2FB' }, margins: { top: 100, bottom: 100, left: 120, right: 120 }, children: [fieldText(`${field}:`, { bold: true, color: '17365D' })] }),
                            new TableCell({ width: { size: 66, type: WidthType.PERCENTAGE }, margins: { top: 100, bottom: 100, left: 120, right: 120 }, children: [fieldText(fill(field), { color: sample ? '162033' : '667085' })] }),
                        ]
                    })),
                }),
                sectionHeading('HERO BANNER'),
                new Table({
                    width: { size: 100, type: WidthType.PERCENTAGE },
                    borders,
                    rows: HERO_FIELDS.map((field) => new TableRow({
                        children: [
                            new TableCell({ width: { size: 34, type: WidthType.PERCENTAGE }, shading: { type: ShadingType.CLEAR, fill: 'EAF2FB' }, margins: { top: 100, bottom: 100, left: 120, right: 120 }, children: [fieldText(`${field}:`, { bold: true, color: '17365D' })] }),
                            new TableCell({ width: { size: 66, type: WidthType.PERCENTAGE }, margins: { top: 100, bottom: 100, left: 120, right: 120 }, children: [fieldText(fill(field), { color: sample ? '162033' : '667085' })] }),
                        ]
                    })),
                }),
                sectionHeading('CONTENT SECTIONS'),
                fieldsTable(['Section Heading', 'Section Content', 'Section Heading', 'Section Content']),
                sectionHeading('CONTACT DETAILS'),
                fieldsTable(CONTACT_FIELDS, sample ? Object.fromEntries(CONTACT_FIELDS.map((field) => [field, sampleMap[field]])) : { Phone: '+91 94584 10866', 'WhatsApp Link': 'https://wa.me/919458410866', Email: 'mtboss2016@gmail.com', Website: 'https://www.mtboss.in/', 'Budget Calculator URL': 'https://www.mtboss.in/calculator', 'Project Gallery URL': 'https://www.mtboss.in/FeaturedProjects/ProjectGallery', 'Office Address': "Harthala, Kanth Road, Behind KR Collection, near Domino's, Moradabad, Uttar Pradesh, India" }),
                sectionHeading('FAQS'),
                new Paragraph({ children: [new TextRun({ text: sample ? 'Question: How long does terrace waterproofing last?' : 'Question: [Enter question]', bold: true })] }),
                new Paragraph({ spacing: { after: 120 }, children: [new TextRun({ text: sample ? 'With proper surface preparation and maintenance, MTBoss systems are designed for multi-year protection backed by service warranty terms.' : '[Enter answer]', color: sample ? '162033' : '667085' })] }),
                new Paragraph({ children: [new TextRun({ text: sample ? 'Question: Do you cover bathrooms and basements?' : 'Question: [Enter question]', bold: true })] }),
                new Paragraph({ children: [new TextRun({ text: sample ? 'Yes. We handle terrace, bathroom, basement and exterior wall waterproofing across Moradabad, Bareilly, Rampur and nearby cities.' : '[Enter answer]', color: sample ? '162033' : '667085' })] }),
                sectionHeading('RELATED LINKS'),
                fieldText('Related Links:'),
                fieldText('[Enter one Title | /path per line]'),
            ],
        }],
    });
    return Buffer.from(await Packer.toBuffer(document));
}

export function createSeoPageSampleTxt() {
    return `MTBoss
SEO Page Sample Document

SEO & METADATA
Page Title: Waterproofing Contractor in Moradabad
URL Slug: waterproofing-contractor-moradabad
Short Description: Professional terrace, bathroom and basement waterproofing by MTBoss.
Meta Title: Waterproofing Contractor in Moradabad | MTBOSS
Meta Description: Hire MTBoss for leak-proof terrace, bathroom and basement waterproofing in Moradabad with warranty-backed workmanship.
Primary Keyword: waterproofing contractor moradabad
Secondary Keywords: terrace waterproofing, bathroom waterproofing, basement sealing
Canonical URL: https://www.MTBOSS.in/landing/waterproofing-contractor-moradabad
Open Graph Image URL: ${DEFAULT_SEO_IMAGE}
Twitter Image URL: ${DEFAULT_SEO_IMAGE}
Featured Image URL: ${DEFAULT_SEO_IMAGE}
Robots: index, follow

HERO BANNER
Hero Badge: Trusted Home Protection Services
H1 Page Title: Waterproofing Contractor in Moradabad
Hero Subtitle: Stop leaks before they damage your structure.
Hero Description: Inspect, treat and protect your property with certified MTBoss waterproofing experts.
Primary Button Text: Get Free Quote
Primary Button Link: /contact
Phone / WhatsApp: +91 94584 10866
Stat 1 Label: Years of Experience
Stat 1 Value: 10+
Stat 2 Label: Completed Projects
Stat 2 Value: 500+
Stat 3 Label: Service Warranty
Stat 3 Value: Up to 5 Years

RELATED LINKS
Related Links:
Construction budget calculator | /construction-budget-calculator

CONTENT SECTIONS
Section Heading: Why Choose MTBoss Waterproofing
Section Content: Our certified team inspects the source of dampness, prepares the surface, and applies warranty-backed waterproofing systems for terraces, bathrooms and basements.
Section Heading: Our Process
Section Content: Inspection, surface preparation, membrane application, curing and quality checks.

CONTACT DETAILS
Contact Section Heading: Contact MTBOSS: Waterproofing Contractor in Moradabad
Contact Introduction: Facing roof leakage, wall dampness or basement seepage in Moradabad? Contact MTBOSS for a waterproofing inspection and suitable treatment recommendation.
Phone: +91 94584 10866
WhatsApp Link: https://wa.me/919458410866
Email: mtboss2016@gmail.com
Website: https://www.mtboss.in/
Primary Service Link Title: Architecture and Interior Services
Primary Service Link URL: /quick/architecture-interior
Secondary Service Link Title: Building Contractor Service
Secondary Service Link URL: /quick/building-contractor
Budget Calculator URL: https://www.mtboss.in/calculator
Project Gallery URL: https://www.mtboss.in/FeaturedProjects/ProjectGallery
Office Address: Harthala, Kanth Road, Behind KR Collection, near Domino's, Moradabad, Uttar Pradesh, India
Free Quote Text: Request a waterproofing inspection and quote in Moradabad.
Contact Closing Paragraph: If you are looking for a waterproofing contractor in Moradabad, contact MTBOSS to arrange an inspection and discuss the most suitable treatment for the affected area.

FAQS
Question: How long does terrace waterproofing last?
Answer: With proper surface preparation and maintenance, MTBoss systems are designed for multi-year protection.
Question: Do you cover bathrooms and basements?
Answer: Yes. We handle terrace, bathroom, basement and exterior wall waterproofing across Moradabad, Bareilly and Rampur.
`;
}

export const SEO_PAGE_TEMPLATE_FILENAME = 'MTBOSS_SEO_Page_Template.docx';
export const SEO_PAGE_SAMPLE_DOCX_FILENAME = 'MTBOSS_SEO_Page_Sample.docx';
export const SEO_PAGE_SAMPLE_TXT_FILENAME = 'MTBOSS_SEO_Page_Sample.txt';
