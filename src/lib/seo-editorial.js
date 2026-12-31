import clean from 'sanitize-html';
import { parseDocument, DomUtils } from 'htmlparser2';

export function editorialHtml(html) {
  return clean(String(html || ''), {
    allowedTags: ['h2','h3','p','br','strong','em','ul','ol','li','table','thead','tbody','tr','td','th','a'],
    allowedAttributes: { a: ['href','title'], td: ['rowspan','colspan'], th: ['rowspan','colspan'] },
    allowedSchemes: ['https','http','mailto','tel'], allowProtocolRelative: false,
    transformTags: { h1: 'h2', h4: 'h3', b: 'strong', div: 'p' },
  });
}

export function contentPatch(input) {
  const patch = {};
  if (Array.isArray(input.contentSections)) patch.contentSections = input.contentSections.map(s => ({
    heading: String(s.heading || '').trim().slice(0,300), headingLevel: Number(s.headingLevel) === 3 ? 3 : 2,
    html: editorialHtml(s.html),
  })).filter(s => s.heading || DomUtils.textContent(parseDocument(s.html)).trim());
  if (Array.isArray(input.faqs)) patch.faqs = input.faqs.map(f => ({
    question: String(f.question || '').trim().slice(0,500), answerHtml: editorialHtml(f.answerHtml),
  })).filter(f => f.question && DomUtils.textContent(parseDocument(f.answerHtml)).trim());
  if (input.contactDetails && typeof input.contactDetails === 'object' && !Array.isArray(input.contactDetails)) {
    const fields = ['heading','introduction','phone','whatsappUrl','email','websiteUrl','officeAddress','primaryLinkTitle','primaryLinkUrl','secondaryLinkTitle','secondaryLinkUrl','calculatorUrl','galleryUrl','freeQuoteText','closingParagraph'];
    const contactDetails = Object.fromEntries(fields.map(key => [key, String(input.contactDetails[key] || '').trim()]).filter(([, value]) => value));
    if (Object.keys(contactDetails).length) patch.contactDetails = contactDetails;
  }
  return patch;
}

function links(html) {
  return DomUtils.findAll(n => n.name === 'a' && !!n.attribs.href, parseDocument(html || '').children);
}

export function mergeEditorial(page, input) {
  const patch = contentPatch(input);
  if (patch.contactDetails) patch.contactDetails = { ...(page.contactDetails || {}), ...patch.contactDetails };
  for (const [key, items] of Object.entries(patch)) {
    if (!Array.isArray(items)) continue;
    const original = page[key] || [];
    const field = key === 'faqs' ? 'answerHtml' : 'html';
    const present = new Set(items.flatMap(item => links(item[field]).map(a => a.attribs.href)));
    const retained = [];
    for (const old of original) for (const a of links(old[field])) {
      const href = a.attribs.href;
      if (!present.has(href) && /^(?:\/(?!\/)|#|https?:\/\/(?:www\.)?mtboss\.in(?:\/|$))/i.test(href)) {
        retained.push(editorialHtml(DomUtils.getOuterHTML(a))); present.add(href);
      }
    }
    if (items.length && retained.length) items[items.length-1][field] += '<p>' + retained.join(' · ') + '</p>';
    const label = item => String(item.heading ?? item.question ?? '').trim().toLowerCase();
    const used = new Set();
    // Match unchanged headings first, so reordered sections keep their own layout.
    const matches = items.map(item => {
      const index = original.findIndex((old,i) => !used.has(i) && label(old) === label(item));
      if (index !== -1) used.add(index);
      return index;
    });
    const ids = new Set(original.map(item => item.id).filter(Boolean));
    patch[key] = items.map((item,i) => {
      let index = matches[i];
      if (index === -1 && original[i] && !used.has(i)) { index = i; used.add(i); }
      const old = original[index];
      let id = old?.id;
      if (!id) {
        id = key + '-import-' + (i+1);
        while (ids.has(id)) id += '-new';
        ids.add(id);
      }
      return { ...old, id, ...item };
    });
  }
  return patch;
}
