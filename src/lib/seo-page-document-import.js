import mammoth from 'mammoth';
import { DomUtils, parseDocument } from 'htmlparser2';
import { emptySeoPage, LAYOUT_TYPES, sanitizeHtml, slugify, validateSeoPage } from './seo-landing-page.js';

export const SEO_PAGE_DOCUMENT_MAX_BYTES = Math.max(1024, Number(process.env.SEO_PAGE_DOCUMENT_MAX_BYTES || 10 * 1024 * 1024));

/** Stable labels matching the DOCX template (lower-cased, digits removed). */
export const FIELD_MAP = new Map([
    // Tab 1 - Basic
    ['page title', 'title'],
    ['url', 'slug'],
    ['url slug', 'slug'],
    ['short description', 'shortDescription'],
    ['external id', 'externalId'],
    ['featured image url', 'featuredImageUrl'],
    ['featured image alt text', 'featuredImageAlt'],
    // Tab 2 - Hero
    ['hero badge', 'hero.badge'],
    ['badge', 'hero.badge'],
    ['hero h', 'hero.h1'],
    ['hero h1', 'hero.h1'],
    ['h page title', 'hero.h1'],
    ['hero h page title', 'hero.h1'],
    ['hero subtitle', 'hero.subtitle'],
    ['subtitle', 'hero.subtitle'],
    ['hero description', 'hero.description'],
    ['hero image url', 'hero.imageUrl'],
    ['hero image alt text', 'hero.imageAlt'],
    ['primary cta text', 'hero.primaryCtaText'],
    ['primary cta link', 'hero.primaryCtaHref'],
    ['secondary cta text', 'hero.secondaryCtaText'],
    ['secondary cta link', 'hero.secondaryCtaHref'],
    ['phone number', 'hero.phone'],
    ['hero theme', 'hero.theme'],
    ['hero stats', 'hero.stats'],
    ['chips', 'hero.stats'],
    // Tab 3 - Content sections (repeatable)
    ['section heading', 'section.heading'],
    ['section heading level', 'section.headingLevel'],
    ['section anchor', 'section.anchorId'],
    ['section layout', 'section.layout'],
    ['section image url', 'section.imageUrl'],
    ['section image alt text', 'section.imageAlt'],
    ['section image position', 'section.imagePosition'],
    ['section cta text', 'section.ctaText'],
    ['section cta link', 'section.ctaHref'],
    ['section background', 'section.background'],
    ['section content', 'section.html'],
    ['section description', 'section.html'],
    // Dedicated Contact Details block
    ['contact section heading', 'contact.heading'],
    ['contact introduction', 'contact.introduction'],
    ['phone', 'contact.phone'],
    ['whatsapp link', 'contact.whatsappUrl'],
    ['email', 'contact.email'],
    ['website', 'contact.websiteUrl'],
    ['primary service link title', 'contact.primaryLinkTitle'],
    ['primary service link url', 'contact.primaryLinkUrl'],
    ['secondary service link title', 'contact.secondaryLinkTitle'],
    ['secondary service link url', 'contact.secondaryLinkUrl'],
    ['budget calculator url', 'contact.calculatorUrl'],
    ['project gallery url', 'contact.galleryUrl'],
    ['office address', 'contact.officeAddress'],
    ['free quote text', 'contact.freeQuoteText'],
    ['contact closing paragraph', 'contact.closingParagraph'],
    // Tab 4 - FAQs (repeatable)
    ['faq question', 'faq.question'],
    ['question', 'faq.question'],
    ['faq answer', 'faq.answer'],
    // Tab 5 - SEO
    ['seo title', 'metaTitle'],
    ['meta title', 'metaTitle'],
    ['meta description', 'metaDescription'],
    ['primary keyword', 'focusKeyword'],
    ['secondary keywords', 'secondaryKeywords'],
    ['keywords', 'secondaryKeywords'],
    ['canonical url', 'canonicalUrl'],
    ['open graph title', 'ogTitle'],
    ['open graph description', 'ogDescription'],
    ['open graph image url', 'ogImageUrl'],
    ['twitter title', 'twitterTitle'],
    ['twitter description', 'twitterDescription'],
    ['twitter image url', 'twitterImageUrl'],
    ['robots', 'robots'],
    ['include in sitemap', 'sitemapInclude'],
    ['sitemap priority', 'sitemapPriority'],
    ['change frequency', 'changeFrequency'],
    // Tab 6 - Links & schema
    ['related service ids', 'relatedServiceIds'],
    ['related service slugs', 'relatedServiceSlugs'],
    ['quick home services', 'showQuickHomeServices'],
    ['construction services', 'showConstructionServices'],
    ['construction budget calculator', 'showFreePlanningTool'],
    ['free planning tool', 'showFreePlanningTool'],
    ['final cta', 'showFinalCTA'],
    ['footer', 'showFooter'],
    ['related links', 'relatedLinks'],
    ['link title', 'relatedLink.title'],
    ['link url', 'relatedLink.href'],
    ['display order', 'displayOrder'],
    ['schema json', 'schema'],
]);

const PLACEHOLDER = /^\s*\[(?:enter|add|one item|optional|required|one per line)[^\]]*\]\s*$/i;
const BANNER = /^(MTBoss|SEO LANDING PAGE TEMPLATE|TAB \d\b.*|INSTRUCTIONS|BASIC INFORMATION|HERO SECTION|CONTENT SECTIONS|CONTACT DETAILS|FAQS|SEO SETTINGS|RELATED LINKS & SCHEMA)$/i;

export function validateSeoPageDocumentUpload({ filename = '', mime = '', bytes }) {
    const ext = String(filename).split('.').pop()?.toLowerCase();
    if (!['docx', 'txt'].includes(ext)) return { ok: false, error: 'Only .docx and .txt SEO page documents are allowed.' };
    if (!bytes?.length) return { ok: false, error: 'The selected document is empty.' };
    if (bytes.length > SEO_PAGE_DOCUMENT_MAX_BYTES) return { ok: false, error: `The document exceeds the ${Math.round(SEO_PAGE_DOCUMENT_MAX_BYTES / 1024 / 1024)} MB limit.` };
    const allowedMime = ext === 'docx' ?
        ['', 'application/octet-stream', 'application/zip', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'] :
        ['', 'application/octet-stream', 'text/plain'];
    if (mime && !allowedMime.includes(String(mime).toLowerCase())) return { ok: false, error: `The file MIME type does not match .${ext}.` };
    if (ext === 'docx' && !(bytes[0] === 0x50 && bytes[1] === 0x4b)) return { ok: false, error: 'The DOCX signature is invalid or the file is corrupted.' };
    if (ext === 'txt' && Buffer.from(bytes.subarray(0, 4096)).includes(0)) return { ok: false, error: 'The text file appears to be binary.' };
    return { ok: true, ext };
}

const escapeHtml = (value) => String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function inlineHtml(value) {
    return escapeHtml(value)
        .replace(/\[([^\]]+)\]\(((?:https?:\/\/|\/|mailto:|tel:)[^)\s]+)\)/g, '<a href="$2">$1</a>')
        .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
        .replace(/(^|[^*])\*([^*\s][^*]*)\*/g, '$1<em>$2</em>');
}

/** Convert plain labelled-content lines to HTML: blank-line paragraphs, "- " bullets, "1. " numbered lists. */
export function linesToHtml(lines) {
    const html = [];
    let paragraph = [];
    let list = null;
    const flushParagraph = () => { if (paragraph.length) { html.push(`<p>${inlineHtml(paragraph.join(' '))}</p>`);
            paragraph = []; } };
    const flushList = () => { if (list) { html.push(`<${list.tag}>${list.items.map((item) => {
        if (typeof item === 'object') {
            return `<li><input type="checkbox"${item.checked ? ' checked' : ''} disabled> ${inlineHtml(item.text)}</li>`;
        }
        return `<li>${inlineHtml(item)}</li>`;
    }).join('')}</${list.tag}>`); list = null; } };
  for (const raw of lines) {
    const line = raw.trim();
    if (!line) { flushParagraph(); flushList(); continue; }
    if (PLACEHOLDER.test(line)) continue;
    const checkbox = line.match(/^(?:[-*•]\s+)?(?:\[([ xX])\]|(☐|☑))\s+(.*)$/);
    const bullet = !checkbox ? line.match(/^[-*•]\s+(.*)$/) : null;
    const numbered = line.match(/^\d+[.)]\s+(.*)$/);
    const sub = line.match(/^#{2,4}\s+(.*)$/);
    if (checkbox || bullet || numbered) {
      flushParagraph();
      const tag = checkbox || bullet ? 'ul' : 'ol';
      if (list && list.tag !== tag) flushList();
      list = list || { tag, items: [] };
      if (checkbox) {
        const isChecked = checkbox[1] ? checkbox[1].toLowerCase() === 'x' : checkbox[2] === '☑';
        list.items.push({ checked: isChecked, text: checkbox[3] });
      } else {
        list.items.push((bullet || numbered)[1]);
      }
    } else if (sub) {
      flushParagraph(); flushList();
      html.push(`<h3>${inlineHtml(sub[1])}</h3>`);
    } else { flushList(); paragraph.push(line); }
  }
  flushParagraph(); flushList();
  return sanitizeHtml(html.join(''));
}

const normalizeLabel = (label) => String(label || '').replace(/\u00a0/g, ' ').replace(/\r?\n/g, ' ').toLowerCase().replace(/\d+/g, ' ').replace(/\s+/g, ' ').trim();
const splitList = (value) => String(value || '').split(/[,;\n]+/).map((item) => item.trim()).filter(Boolean);
const setPath = (target, path, value) => {
  const [head, tail] = path.split('.');
  if (tail) { target[head] = target[head] || {}; target[head][tail] = value; } else target[head] = value;
};

const isNarrativeSeoBrief = (text) => /(?:^|\n)\s*URL\s*:/im.test(String(text || '')) && /(?:^|\n)\s*H1\s*:/im.test(String(text || ''));

/** Parse a filled, narrative SEO brief such as the Zentrix-style document. */
export function narrativeSeoPage(text) {
  const data = { hero: {}, contentSections: [], faqs: [] };
  const lines = String(text || '').replace(/\r/g, '').split('\n');
  const warnings = [];
  let current = null;
  let faqMode = false;
  let faq = null;
  const flush = () => {
    if (!current) return;
    const html = linesToHtml(current.lines);
    if (current.heading && html) data.contentSections.push({
      id: `section-${data.contentSections.length + 1}`,
      heading: current.heading,
      headingLevel: current.headingLevel || 2,
      layout: 'text',
      html,
    });
    current = null;
  };
  const addFaqAnswer = (line) => {
    if (!faq) return;
    faq._answer = faq._answer || [];
    faq._answer.push(line);
  };
  const isHeading = (line) => {
    if (!line || /^[-*•]/.test(line) || /^(?:Q|A|Step)\s*\d*\s*:/i.test(line)) return false;
    if (/^(?:WHY|WHAT|KEY|OUR|OTHER|CONTACT|HOW|MTBOSS|FREQUENTLY|SERVICES|BENEFITS|PROCESS)\b/i.test(line) && !/[.!]$/.test(line)) return true;
    return line.length <= 90 && !/[.!]$/.test(line) && !/^\d+\s/.test(line);
  };

  for (const raw of lines) {
    const line = raw.trim();
    if (!line) { if (current) current.lines.push(''); continue; }

    let match;
    if ((match = line.match(/^URL\s*:\s*(.+)$/i))) { data.slug = match[1].trim().replace(/^\//, '').replace(/^landing\//i, ''); continue; }
    if ((match = line.match(/^META TITLE\s*:\s*(.+)$/i))) { data.metaTitle = match[1].trim(); continue; }
    if ((match = line.match(/^META DESCRIPTION\s*:\s*(.+)$/i))) { data.metaDescription = match[1].trim(); continue; }
    if ((match = line.match(/^KEYWORDS\s*:\s*(.+)$/i))) { data.secondaryKeywords = match[1].trim(); data.focusKeyword = splitList(match[1])[0] || ''; continue; }
    if ((match = line.match(/^BADGE\s*:\s*(.+)$/i))) { data.hero.badge = match[1].trim(); continue; }
    if ((match = line.match(/^H1\s*:\s*(.+)$/i))) {
      if (!data.hero.h1) {
        current = null;
        data.title = data.hero.h1 = match[1].trim();
      } else {
        flush();
        if (/^frequently asked questions$/i.test(match[1])) faqMode = true;
        else current = { heading: match[1].trim(), headingLevel: 2, lines: [] };
      }
      continue;
    }
    if ((match = line.match(/^SUBTITLE\s*:\s*(.+)$/i))) { data.hero.subtitle = match[1].trim(); continue; }
    if ((match = line.match(/^CHIPS\s*:\s*(.+)$/i))) {
      data.hero.stats = match[1].split(';').map((item) => {
        const [label, value] = item.split('|').map((part) => part.trim());
        return { label: label || '', value: value || '' };
      }).filter((item) => item.label && item.value);
      continue;
    }
    if ((match = line.match(/^SERVICES\s*:\s*(.+)$/i))) { data.relatedServiceSlugs = splitList(match[1]); continue; }
    if ((match = line.match(/^RELATED\s*:\s*(.+)$/i))) {
      data.relatedLinks = splitList(match[1]).map((href) => ({ type: 'manual', id: null, title: href, slug: '', href }));
      continue;
    }
    if ((match = line.match(/^H([2-6])\s*:\s*(.+)$/i))) {
      flush();
      current = { heading: match[2].trim(), headingLevel: Number(match[1]), lines: [] };
      continue;
    }
    if (/^FREQUENTLY ASKED QUESTIONS$/i.test(line)) { flush(); faqMode = true; continue; }
    if (faqMode && (match = line.match(/^Q\s*:\s*(.+)$/i))) {
      if (faq?.question) { faq.answerHtml = linesToHtml(faq._answer || []); delete faq._answer; data.faqs.push(faq); }
      faq = { id: `faq-${data.faqs.length + 1}`, question: match[1].trim(), answerHtml: '' };
      continue;
    }
    if (faqMode && (match = line.match(/^A\s*:\s*(.+)$/i))) { addFaqAnswer(match[1]); continue; }
    if (faqMode && faq) { addFaqAnswer(line); continue; }
    if ((match = line.match(/^Step\s*(\d+)\s*:\s*(.+)$/i)) && current) {
      current.lines.push(`${match[1]}. ${match[2]}`);
      continue;
    }
    const currentHasBody = current?.lines?.some((item) => String(item).trim());
    const likelyBody = line.split(/\s+/).length > 12 || /[,;].+\s/.test(line);
    if (current && !currentHasBody && likelyBody) { current.lines.push(raw); continue; }
    if (isHeading(line)) { flush(); current = { heading: line.replace(/:$/, ''), lines: [] }; continue; }
    if (current) current.lines.push(raw);
  }
  flush();
  if (faq?.question) { faq.answerHtml = linesToHtml(faq._answer || []); delete faq._answer; data.faqs.push(faq); }
  if (!data.title && data.metaTitle) data.title = data.metaTitle.split('|')[0].trim();
  if (!data.slug && data.title) data.slug = slugify(data.title);
  if (!data.faqs.length && /FREQUENTLY ASKED QUESTIONS/i.test(String(text))) warnings.push('No FAQ question and answer pairs were found.');
  return { data, warnings };
}

/** Parse labelled text into a raw page object (before normalize/validate). */
export function labelledSeoPage(text, richBodies = new Map()) {
  const data = { hero: {}, contactDetails: {} };
  const sections = [];
  const faqs = [];
  const warnings = [];
  let section = null;
  let faq = null;
  let target = null; // { kind, key, lines }

  const flush = () => {
    if (!target) return;
    const lines = target.lines;
    const joined = lines.map((l) => l.trim()).filter((l) => l && !PLACEHOLDER.test(l)).join('\n');
    const key = target.key;
    if (key === 'section.html') { if (section) section.html = richBodies.get(joined) ?? linesToHtml(lines); }
    else if (key === 'faq.answer') { if (faq) faq.answerHtml = linesToHtml(lines); }
    else if (joined) {
      if (key.startsWith('section.')) { if (section) section[key.slice(8)] = joined.replace(/\n/g, ' '); }
      else if (key.startsWith('contact.')) { data.contactDetails[key.slice(8)] = joined.replace(/\n/g, ' '); }
      else if (key === 'faq.question') { if (faq) faq.question = joined.replace(/\n/g, ' '); }
      else if (key === 'hero.stats') {
        data.hero.stats = joined.split('\n').map((line) => { const [label, value, icon] = line.split('|').map((p) => p.trim()); return { label: label || '', value: value || '', icon: icon || '' }; }).filter((s) => s.label && s.value);
      } else if (key === 'relatedLinks') {
        data.relatedLinks = joined.split('\n').map((line) => {
          const [title, href] = line.split('|').map((p) => p.trim());
          return { type: 'manual', id: null, title: title || href || '', slug: '', href: href || '' };
        }).filter((l) => l.title || l.href);
      } else if (key === 'relatedServiceIds') data.relatedServiceIds = splitList(joined).map(Number).filter((n) => Number.isInteger(n) && n > 0);
      else if (['showQuickHomeServices', 'showConstructionServices', 'showFreePlanningTool', 'showFooter'].includes(key)) setPath(data, key, !/^(no|false|0|off)$/i.test(joined));
      else if (key === 'schema') {
        try { data.schema = JSON.parse(joined); } catch { warnings.push('Schema JSON could not be parsed and was ignored.'); }
      } else if (key === 'secondaryKeywords') data.secondaryKeywords = splitList(joined).join(', ');
      else if (key === 'robots') {
        const robots = joined.toLowerCase();
        data.robotsIndex = !robots.includes('noindex'); data.robotsFollow = !robots.includes('nofollow');
      } else if (['sitemapInclude'].includes(key)) data.sitemapInclude = !/^(no|false|0|off)$/i.test(joined);
      else if (key === 'sitemapPriority') data.sitemapPriority = Number(joined);
      else setPath(data, key, joined.replace(/\n/g, ' '));
    }
    target = null;
  };

  for (const raw of String(text || '').replace(/\r/g, '').split('\n')) {
    const line = raw.trim().replace(/^H[1-6]:\s*(?=section (?:heading|content|description):)/i, '');
    const label = line.replace(/^H[1-6]:\s*/i, '');
    if (BANNER.test(label) || /^(SEO & METADATA|HERO BANNER|RELATED SERVICES|RELATED LINKS|SCHEMA JSON-LD)$/i.test(label)) { flush(); continue; }
    // The Word template uses bold free-form headings such as "H2: ..."
    // instead of the labelled Section Heading fields.
    const contentHeading = line.match(/^H([1-6]):\s*(.+)$/i);
    if (contentHeading) {
      flush();
      section = { heading: contentHeading[2].trim(), headingLevel: Number(contentHeading[1]) };
      sections.push(section);
      target = { key: 'section.html', lines: [] };
      continue;
    }
    const match = line.match(/^([^:]{2,60}):\s*(.*)$/);
    const key = match ? FIELD_MAP.get(normalizeLabel(match[1])) : null;
    if (key) {
      flush();
      if (key === 'section.heading') { section = { heading: '' }; sections.push(section); }
      else if (key.startsWith('section.') && !section) { section = { heading: '' }; sections.push(section); }
      if (key === 'faq.question') { faq = { question: '', answerHtml: '' }; faqs.push(faq); }
      else if (key === 'faq.answer' && !faq) { faq = { question: '', answerHtml: '' }; faqs.push(faq); }
      target = { key, lines: [match[2]] };
      continue;
    }
    // In the document template the first paragraph after a Question is its
    // answer. Keep the question itself from absorbing the answer text.
    if (target?.key === 'section.heading' && line && target.lines.some(value => value.trim())) {
      flush();
      target = { key: 'section.html', lines: [raw] };
    } else if (target?.key === 'faq.question' && line && target.lines.some(value => value.trim())) {
      if (faq) faq.question = target.lines.map((value) => value.trim()).filter(Boolean).join(' ');
      target = { key: 'faq.answer', lines: [raw] };
    } else if (target) target.lines.push(raw);
  }
  flush();

  const outSections = sections.map((item, index) => {
    const { ctaText, ctaHref, layout, ...rest } = item;
    const normalizedLayout = String(layout || '').toLowerCase().replace(/\s+/g, '-');
    return {
      ...rest, id: `section-${index + 1}`,
      layout: LAYOUT_TYPES.includes(normalizedLayout) ? normalizedLayout : 'text',
      headingLevel: Math.max(2, Math.min(6, Number(String(item.headingLevel || '').replace(/^h/i, '')) || 2)),
      cta: ctaText ? { text: ctaText, href: ctaHref || '' } : null,
    };
  });
  data.contentSections = outSections;
  data.faqs = faqs.map((item, index) => ({ id: `faq-${index + 1}`, ...item })).filter((item) => item.question || item.answerHtml);
  for (const item of faqs) if (item.question && !item.answerHtml) warnings.push(`FAQ "${item.question}" has no answer and was skipped.`);
  return { data, warnings };
}

function outcome(raw, warnings = [], options = {}) {
  const base = emptySeoPage();
  const source = { ...raw, hero: { ...base.hero, ...(raw.hero || {}) } };
  if (!source.slug && source.title) source.slug = slugify(source.title);
  const validated = validateSeoPage(source, options);
  return { data: validated.data, errors: validated.errors, warnings: [...new Set([...warnings, ...validated.warnings])] };
}

export function htmlToLines(html) {
  const safe = sanitizeHtml(html).replace(/<h([1-6])\b[^>]*>([\s\S]*?)<\/h\1>/gi, (_, level, content) => `<p>H${level}: ${content}</p>`);
  return safe
    // Preserve DOCX table cell boundaries so labels and values remain
    // separate lines for the labelled-field mapper.
    .replace(/<\/(?:td|th)>/gi, '\n').replace(/<\/tr>/gi, '\n')
    .replace(/<li\b[^>]*>/gi, '\n- ').replace(/<\/(?:p|h[1-6]|li|tr|td|th|ul|ol|blockquote)>/gi, '\n').replace(/<br\s*\/?\s*>/gi, '\n')
    .replace(/<a\b[^>]*href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi, (_, href, label) => `[${label.replace(/<[^>]+>/g, '')}](${href})`)
    .replace(/<(strong|b)\b[^>]*>([\s\S]*?)<\/\1>/gi, '**$2**')
    .replace(/\*\*/g, '')
    .replace(/\*\*(H[1-6]:[^*\n]+)\*\*/gi, '$1')
    .replace(/\*\*(Question:\s*[^*\n]+)\*\*/gi, '$1')
    .replace(/\*\*([^*\n]+):\*\*/g, '$1:')
    .replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'");
}

function parseDocumentHtml(html) {
  const doc = parseDocument(html);
  const bodies = new Map();
  const rows = DomUtils.findAll(node => node.name === 'tr', doc.children);
  for (const row of rows) {
    const cells = row.children.filter(node => node.name === 'td' || node.name === 'th');
    if (cells.length !== 2) continue;
    const label = normalizeLabel(DomUtils.textContent(cells[0]).replace(/:\s*$/, ''));
    if (FIELD_MAP.get(label) !== 'section.html') continue;
    const cell = cells[1];
    const text = DomUtils.textContent(cell).trim();
    if (PLACEHOLDER.test(text)) continue;
    // Keep the entire value cell together, including any nested comparison table.
    const marker = crypto.randomUUID();
    bodies.set(marker, sanitizeHtml(DomUtils.getInnerHTML(cell)));
    cell.children = parseDocument(marker).children;
  }
  const lines = htmlToLines(DomUtils.getInnerHTML(doc, { encodeEntities: 'utf8' }));
  return bodies.size || !isNarrativeSeoBrief(lines) ? labelledSeoPage(lines, bodies) : narrativeSeoPage(lines);
}

export async function parseSeoPageDocument({ filename, mime, bytes }, options = {}) {
  const checked = validateSeoPageDocumentUpload({ filename, mime, bytes });
  if (!checked.ok) return checked;
  try {
    if (checked.ext === 'txt') {
      const rawText = Buffer.from(bytes).toString('utf8');
      const parsed = isNarrativeSeoBrief(rawText) ? narrativeSeoPage(rawText) : labelledSeoPage(rawText);
      if (!Object.keys(parsed.data.contactDetails || {}).length) parsed.warnings.push('Contact Details section was not found. Review and complete the generated contact fields before publishing.');
      return { ok: true, source: 'txt', ...outcome(parsed.data, parsed.warnings, options) };
    }
    const converted = await mammoth.convertToHtml({ buffer: Buffer.from(bytes) }, { includeDefaultStyleMap: true });
    const parsed = parseDocumentHtml(converted.value);
    if (!Object.keys(parsed.data.contactDetails || {}).length) parsed.warnings.push('Contact Details section was not found. Review and complete the generated contact fields before publishing.');
    return { ok: true, source: 'docx', ...outcome(parsed.data, [...parsed.warnings, ...converted.messages.map((item) => item.message)], options) };
  } catch (error) {
    const protectedFile = /password|encrypted/i.test(String(error?.message || error));
    return { ok: false, error: protectedFile ? 'Password-protected documents are not supported.' : `The ${checked.ext.toUpperCase()} file is corrupted or could not be parsed.` };
  }
}

export function parsePastedSeoPageText(input, options = {}) {
  const raw = String(input || '');
  if (!raw.trim()) return { ok: false, error: 'Paste some page content first.' };
  const looksHtml = /<\/?(?:p|h[1-6]|ul|ol|li|div|br|table|tr|td)\b/i.test(raw);
  const parsed = looksHtml ? parseDocumentHtml(raw) : isNarrativeSeoBrief(raw) ? narrativeSeoPage(raw) : labelledSeoPage(raw);
  if (!Object.keys(parsed.data.contactDetails || {}).length) parsed.warnings.push('Contact Details section was not found. Review and complete the generated contact fields before publishing.');
  return { ok: true, source: 'paste', ...outcome(parsed.data, parsed.warnings, options) };
}
