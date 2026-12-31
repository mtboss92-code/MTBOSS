import { Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell, HeadingLevel, ExternalHyperlink, WidthType } from 'docx';
import { parseDocument, DomUtils } from 'htmlparser2';
import { editorialHtml } from './seo-editorial.js';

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
  const contact = page.contactDetails || {};
  children.push(new Paragraph('CONTACT DETAILS (REFERENCE ONLY — NOT IMPORTED)'));
  children.push(new Paragraph('These values are included for reference. Content import does not change the page Contact Details fields.'));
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
