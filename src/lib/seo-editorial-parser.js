import mammoth from 'mammoth';
import { DomUtils, parseDocument } from 'htmlparser2';
import { FIELD_MAP, validateSeoPageDocumentUpload, linesToHtml } from './seo-page-document-import.js';
import { contentPatch, editorialHtml } from './seo-editorial.js';

const markers = /^(?:TAB \d+.*|CONTENT SECTIONS|CONTENT & FAQS|FAQS|FREQUENTLY ASKED QUESTIONS|CONTACT DETAILS|RELATED LINKS(?: & SCHEMA)?|HERO (?:SECTION|BANNER)|BASIC INFORMATION|SEO (?:SETTINGS|& METADATA)|RELATED SERVICES|SCHEMA JSON-LD|INSTRUCTIONS)$/i;
const placeholder = /^\[(?:enter|add|optional|required|one per line).*\]$/i;
const keyFor = s => FIELD_MAP.get(s.toLowerCase().replace(/\d+/g,' ').replace(/\s+/g,' ').trim());
const textOf = html => DomUtils.textContent(parseDocument(html)).trim();
const looksLikeHeading = value => {
  const text = String(value || '').trim();
  return text.length > 2 && text.length <= 100 && !/[.!?;:]$/.test(text) && !/^[-*\d]/.test(text) && text.split(/\s+/).length <= 14;
};

function appendSectionBody(sections, current, html) {
  const nodes = parseDocument(editorialHtml(html)).children;
  for (const node of nodes) {
    const text = DomUtils.textContent(node).trim();
    if (!text) continue;
    const explicitHeading = ['h2', 'h3'].includes(node.name);
    const inferredHeading = node.name === 'p' && looksLikeHeading(text) && (node.children || []).some(child => ['strong', 'b'].includes(child.name));
    if (explicitHeading || inferredHeading) {
      const headingLevel = node.name === 'h3' ? 3 : 2;
      current = { heading: text, headingLevel, html: '' };
      sections.push(current);
    } else {
      if (!current) { current = { heading: '', headingLevel: 2, html: '' }; sections.push(current); }
      current.html += DomUtils.getOuterHTML(node);
    }
  }
  return current;
}

export async function parseEditorialFile(file) {
  const checked = validateSeoPageDocumentUpload(file);
  if (!checked.ok) return checked;
  const warnings = [];
  const reference = {};
  const sections = [], faqs = [], contactDetails = {};
  let section, faq, target = '', area = '';
  const blocks = [];
  if (checked.ext === 'docx') {
    const converted = await mammoth.convertToHtml({ buffer: Buffer.from(file.bytes) }, {convertImage: mammoth.images.imgElement(() => ({}))});
    warnings.push(...converted.messages.map(m => m.message));
    for (const node of parseDocument(converted.value).children) {
      if (node.name === 'table') {
        const rows = DomUtils.findAll(n => n.name === 'tr',node.children);
        const fields = rows.map(r => r.children.filter(c => ['td','th'].includes(c.name)));
        if (fields.some(([label]) => label && keyFor(DomUtils.textContent(label).replace(/:\s*$/,'').trim()))) {
          for (const [label,value] of fields) if (label && value) blocks.push({
            label: DomUtils.textContent(label).trim().replace(/:\s*$/,''), html: DomUtils.getInnerHTML(value),
          });
          continue;
        }
      }
      if (node.name) blocks.push({ tag: node.name, html: DomUtils.getOuterHTML(node) });
    }
  } else {
    for (const line of Buffer.from(file.bytes).toString('utf8').split(/\r?\n/)) blocks.push({line});
  }
  if (blocks.some(b => b.label || /^(?:page title|section heading|faq question|URL):/i.test(b.line || ''))) area = 'ignore';
  for (const block of blocks) {
    const text = block.line?.trim() ?? textOf(block.html);
    if (!text || placeholder.test(text)) continue;
    const ref = text.match(/^(Page ID|Public Path|Page Title|Primary Keyword) \(Reference Only\):\s*(.*)$/i);
    if (ref) { reference[ref[1].toLowerCase()] = ref[2].trim(); area='ignore'; continue; }
    if (!block.label && markers.test(text)) {
      area = /faq|frequently/i.test(text) ? 'faq' : /content/i.test(text) ? 'content' : 'ignore';
      target = ''; continue;
    }
    const match = text.match(/^([^:]{1,60}):\s*(.*)$/s);
    const label = block.label || match?.[1] || '';
    const key = keyFor(label);
    const value = block.label ? text : match?.[2] || '';
    if (placeholder.test(value)) { target = ''; continue; }
    if (key === 'section.heading' || (!block.label && /^H[23]$/i.test(label))) {
      section = {heading:value, headingLevel:/3/.test(label)?3:2, html:''}; sections.push(section);
      target = 'body'; area = 'content'; continue;
    }
    if (key === 'section.headingLevel' && section) { section.headingLevel = /3/.test(value)?3:2; continue; }
    if (key === 'section.html') {
      if (!section) { section = {heading:'',html:''}; sections.push(section); }
      section = appendSectionBody(sections, section, block.label ? block.html : linesToHtml([value]));
      target = 'body'; area = 'content'; continue;
    }
    if (key === 'faq.question' || /^Q\d*$/i.test(label)) {
      faq = {question:value, answerHtml:''}; faqs.push(faq); target='answer'; area='faq'; continue;
    }
    if ((key === 'faq.answer' || /^(A|Answer)$/i.test(label)) && faq) {
      faq.answerHtml += block.label ? editorialHtml(block.html) : linesToHtml([value]); target='answer'; continue;
    }
    if (key?.startsWith('contact.') && value.trim()) {
      contactDetails[key.slice('contact.'.length)] = value.trim();
      target = ''; area = 'ignore'; continue;
    }
    if (key || block.label || /^(H1|URL|META TITLE|META DESCRIPTION|RELATED|SERVICES)$/i.test(label)) { target=''; area='ignore'; continue; }
    if (area === 'ignore') continue;
    const heading = /^(h2|h3)$/.test(block.tag) || /^#{2,3} /.test(text);
    if (heading && area !== 'faq') {
      section = {heading:text.replace(/^#{2,3} /,''),headingLevel:block.tag==='h3'||text.startsWith('### ')?3:2,html:''};
      sections.push(section); target='body'; continue;
    }
    if (target === 'answer' && faq) { faq.answerHtml += block.html || linesToHtml([text]); continue; }
    if (!target && area === 'faq') continue;
    if (!section) { section={heading:'',html:''}; sections.push(section); }
    const likely = text.length < 72 && !/[.!?:;]$/.test(text) && !/^[-*\d]/.test(text) && (!block.tag || block.tag==='p');
    if (likely) warnings.push('Possible heading: ' + text);
    section.html += block.html || linesToHtml([text]);
  }
  for (const s of sections) s.html = s.html.replace(/<\/(ol|ul)>\s*<\1>/g,'');
  for (const f of faqs) if (!f.answerHtml) warnings.push('Skipped unanswered question: '+f.question);
  return {ok:true, data:contentPatch({contentSections:sections,faqs,contactDetails}), warnings, reference};
}
