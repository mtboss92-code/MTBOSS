import { Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell, HeadingLevel, ExternalHyperlink, WidthType } from 'docx';
import { parseDocument, DomUtils } from 'htmlparser2';
import { editorialHtml } from './seo-editorial.js';
import { DEFAULT_CONTACT_DETAILS, deriveContactDetails } from './seo-contact-details.js';

function contactDetailsForDocument(page) {
  const existing = page.contactDetails || {};
  const derived = deriveContactDetails({ primaryKeyword: page.focusKeyword, title: page.title, h1: page.hero?.h1, slug: page.slug, contactDetails: existing });
  const titleSource = String(page.focusKeyword || page.hero?.h1 || page.title || 'MTBOSS Services').replace(/\s*\|\s*MTBOSS.*$/i, '').trim();
  const title = titleSource.replace(/\b[a-z][a-z'-]*\b/gi, (word, offset) => {
    const lower = word.toLowerCase();
    return offset > 0 && ['for','in','of','and','to','with'].includes(lower) ? lower : lower.charAt(0).toUpperCase() + lower.slice(1);
  });
  const city = derived.city ? ` in ${derived.city}` : '';
  const introductions = {
    architect: `Planning a new building${city}, an extension or a renovation, or want a second opinion on a plan or quote? Contact us now.`,
    interior: `Planning a home, office or shop interior${city}, or want a second opinion on a design or quote? Contact us now.`,
    waterproofing: `Dealing with a leak or dampness${city}, or need a waterproofing inspection or quote? Contact us now.`,
    construction: `Planning a new building${city}, an extension or a renovation, or need a construction quote? Contact us now.`,
    builder: `Planning a building project${city} or need a second opinion on a plan or quote? Contact us now.`,
    pest: `Need pest treatment${city} or a service quote? Contact us now.`,
    general: `Planning a project${city}, or want a second opinion on a plan or quote? Contact us now.`,
  };
  const primaryLinkTitle = existing.primaryLinkTitle || 'Service page';
  const primaryLinkUrl = existing.primaryLinkUrl || 'https://www.mtboss.in/quick/architecture-interior';
  const secondaryLinkTitle = existing.secondaryLinkTitle || 'Building contractor service';
  const secondaryLinkUrl = existing.secondaryLinkUrl || 'https://www.mtboss.in/quick/building-contractor';
  return {
    ...DEFAULT_CONTACT_DETAILS,
    ...existing,
    heading: `Contact MTBOSS: ${title}`,
    introduction: existing.introduction || introductions[derived.serviceKind] || introductions.general,
    email: existing.email || DEFAULT_CONTACT_DETAILS.email,
    websiteUrl: existing.websiteUrl || DEFAULT_CONTACT_DETAILS.websiteUrl,
    calculatorUrl: existing.calculatorUrl || DEFAULT_CONTACT_DETAILS.calculatorUrl,
    galleryUrl: existing.galleryUrl || DEFAULT_CONTACT_DETAILS.galleryUrl,
    officeAddress: existing.officeAddress || DEFAULT_CONTACT_DETAILS.officeAddress,
    freeQuoteText: existing.freeQuoteText || `Request a consultation and quote${city}.`,
    primaryLinkTitle,
    primaryLinkUrl,
    secondaryLinkTitle,
    secondaryLinkUrl,
  };
}

export async function createCurrentContentDocument(page) {
  let listId = 0;
  const numbering = [];
  function inline(nodes, style = {}) {
    return nodes.flatMap(node => {
      if (node.type === 'text') return [new TextRun({ text: node.data, ...style })];
      if (node.name === 'br') return [new TextRun({ break: 1 })];
      const children = inline(node.children || [], { ...style,
        bold: style.bold || ['strong','b'].includes(node.name), italics: style.italics || ['em','i'].includes(node.name) });
      if (node.name === 'a' && node.attribs.href) return [new ExternalHyperlink({link:node.attribs.href,children})];
      return children;
    });
  }
  function blocks(nodes) {
    return nodes.flatMap(node => {
      if (node.type === 'text') return node.data.trim() ? [new Paragraph({children:inline([node])})] : [];
      if (['ul','ol'].includes(node.name)) {
        const reference = `list-${++listId}`;
        numbering.push({reference, levels:[{level:0,format:node.name==='ol'?'decimal':'bullet',text:node.name==='ol'?'%1.':'\u2022',alignment:'left',style:{paragraph:{indent:{left:720,hanging:360}}}}]});
        return (node.children || []).filter(n=>n.name==='li').flatMap(li => [
          new Paragraph({numbering:{reference,level:0},children:inline(li.children.filter(n=>!['ul','ol'].includes(n.name)))}),
          ...blocks(li.children.filter(n=>['ul','ol'].includes(n.name))),
        ]);
      }
      if (node.name === 'table') {
        const rows = DomUtils.findAll(n=>n.name==='tr',node.children).map(row=>new TableRow({children:
          row.children.filter(n=>['td','th'].includes(n.name)).map(cell=>{
            const content=blocks(cell.children);
            return new TableCell({columnSpan:Number(cell.attribs.colspan)||1,children:content.length?content:[new Paragraph('')]});
          }),
        }));
        return rows.length ? [new Table({width:{size:100,type:WidthType.PERCENTAGE},rows})] : [];
      }
      return [new Paragraph({heading:node.name==='h2'?HeadingLevel.HEADING_2:node.name==='h3'?HeadingLevel.HEADING_3:undefined,children:inline(node.children || [])})];
    });
  }
  const rich = html => blocks(parseDocument(editorialHtml(html)).children);
  const field = (label, children) => new TableRow({children:[
    new TableCell({children:[new Paragraph(label+':')]}),
    new TableCell({children:children.length?children:[new Paragraph('')]}),
  ]});
  const table = rows => new Table({width:{size:100,type:WidthType.PERCENTAGE},rows});
  const path = page.externalId?.startsWith('hardcoded:/') ? page.externalId.slice(10) : '/'+page.slug;
  const children = [new Paragraph({text:'MTBOSS Content & FAQs',heading:HeadingLevel.TITLE}),
    new Paragraph(`Page ID (Reference Only): ${page.id}`),
    new Paragraph(`Page Title (Reference Only): ${page.title}`),
    new Paragraph(`Public Path (Reference Only): ${path}`),
    ...(page.focusKeyword?[new Paragraph(`Primary Keyword (Reference Only): ${page.focusKeyword}`)]:[]),
    new Paragraph('CONTENT SECTIONS'),
  ];
  for (const section of page.contentSections || []) children.push(table([
    field('Section Heading',[new Paragraph({text:section.heading || '',heading:section.headingLevel===3?HeadingLevel.HEADING_3:HeadingLevel.HEADING_2})]),
    field('Section Heading Level',[new Paragraph(String(section.headingLevel===3?3:2))]),
    field('Section Content',rich(section.html)),
  ]));
  children.push(new Paragraph('FAQS'));
  for (const faq of page.faqs || []) children.push(table([
    field('FAQ Question',[new Paragraph(faq.question)]),field('FAQ Answer',rich(faq.answerHtml)),
  ]));
  const contact = contactDetailsForDocument(page);
  children.push(new Paragraph('CONTACT DETAILS'));
  children.push(new Paragraph('Review these page-specific contact details. Non-empty values are imported into the Contact Details fields; blank values do not erase existing details.'));
  const contactFields = [
    ['Contact Section Heading', 'heading'], ['Contact Introduction', 'introduction'], ['Phone', 'phone'],
    ['WhatsApp Link', 'whatsappUrl'], ['Email', 'email'], ['Website', 'websiteUrl'],
    ['Office Address', 'officeAddress'], ['Primary Service Link Title', 'primaryLinkTitle'],
    ['Primary Service Link URL', 'primaryLinkUrl'], ['Secondary Service Link Title', 'secondaryLinkTitle'],
    ['Secondary Service Link URL', 'secondaryLinkUrl'], ['Budget Calculator URL', 'calculatorUrl'],
    ['Project Gallery URL', 'galleryUrl'], ['Free Quote Text', 'freeQuoteText'],
    ['Contact Closing Paragraph', 'closingParagraph'],
  ];
  children.push(table(contactFields.map(([label, key]) => field(label, [new Paragraph(String(contact[key] || ''))]))));
  return Packer.toBuffer(new Document({numbering:{config:numbering},sections:[{children}]}));
}
