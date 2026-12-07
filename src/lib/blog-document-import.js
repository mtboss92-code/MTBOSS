import mammoth from 'mammoth';
import sanitizeHtmlLibrary from 'sanitize-html';
import { PDFParse } from 'pdf-parse';
import { normalizeBlogRecord, scoreSeo, slugify } from './content-import.js';

export const BLOG_DOCUMENT_MAX_BYTES = Math.max(1024, Number(process.env.BLOG_DOCUMENT_MAX_BYTES || 10 * 1024 * 1024));

const FIELD_ALIASES = new Map(Object.entries({
    'blog title': 'title',
    title: 'title',
    'url slug': 'slug',
    slug: 'slug',
    excerpt: 'excerpt',
    'short summary': 'excerpt',
    'short description': 'excerpt',
    author: 'author',
    'author name': 'author',
    category: 'category',
    tags: 'tags',
    'publish date': 'publishDate',
    'blog status': 'status',
    'seo title': 'metaTitle',
    'meta title': 'metaTitle',
    'meta description': 'metaDescription',
    'primary keyword': 'focusKeyword',
    'focus keyword': 'focusKeyword',
    'secondary keywords': 'secondaryKeywords',
    'canonical url': 'canonicalUrl',
    'og title': 'ogTitle',
    'open graph title': 'ogTitle',
    'og description': 'ogDescription',
    'open graph description': 'ogDescription',
    'og image': 'ogImageUrl',
    'open graph image': 'ogImageUrl',
    'open graph image url': 'ogImageUrl',
    'featured image': 'featuredImageUrl',
    'featured image url': 'featuredImageUrl',
    'featured image alt': 'featuredImageAlt',
    'featured image alt text': 'featuredImageAlt',
    robots: 'robots',
    'reading time': 'readTime',
    'read time': 'readTime',
    'hero badge': 'heroBadge',
    'hero heading': 'heroHeading',
    'hero subtitle': 'subtitle',
    'call to action': 'heroCtaLabel',
    'cta label': 'heroCtaLabel',
    'cta link': 'heroCtaHref',
    schema: 'schemaJson',
    'json-ld': 'schemaJson',
}));

const CONTENT_LABELS = new Set(['content', 'blog content', 'introduction', 'paragraph', 'heading 1', 'heading 2', 'heading 3', 'heading 4', 'bullet list', 'numbered list', 'quote', 'faq question', 'faq answer', 'call to action', 'conclusion']);
const SECTION_MARKERS = /^(?:blog basic information|seo information|blog content|content|faqs?|related content|schema(?: \(json-ld\))?|instructions?|upload checklist)$/i;
const PLACEHOLDER = /\[(?:firm name|phone number|address|client name|service name|image url|enter[^\]]*|add[^\]]*|optional|required)[^\]]*\]/gi;

function cleanText(value) {
    return String(value || '').replace(/\r\n?/g, '\n').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').replace(/\u00A0/g, ' ').trim();
}

function decodeHtml(value) {
    return String(value || '').replace(/<br\s*\/?\s*>/gi, '\n').replace(/<[^>]+>/g, '').replaceAll('&nbsp;', ' ').replaceAll('&amp;', '&').replaceAll('&lt;', '<').replaceAll('&gt;', '>').trim();
}

function stripInlineMarkdown(value) {
    return decodeHtml(value)
        .replace(/!\[([^\]]*)\]\(([^)]+)\)/g, '$1')
        .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '$1')
        .replace(/(\*\*|__)(.*?)\1/g, '$2')
        .replace(/(^|\s)(\*|_)([^*_\n]+)\2(?=\s|[.,!?;:]|$)/g, '$1$3')
        .replace(/`([^`]+)`/g, '$1').trim();
}

function normalizeLabel(value) {
    return stripInlineMarkdown(value).replace(/[#:*]/g, '').replace(/[_-]+/g, ' ').replace(/\s+/g, ' ').trim().toLowerCase();
}

function splitValues(value) {
    return String(value || '').split(/[,;|\n]+/).map((item) => stripInlineMarkdown(item)).filter(Boolean);
}

function meaningful(value) {
    const text = cleanText(value).replace(/^#{1,6}\s*/, '');
    return text && !/^\[(?:enter|add|one item|optional|required)[^\]]*\]$/i.test(text) ? text : '';
}

function addBodyBlock(state, label, rawValue) {
    const value = meaningful(rawValue);
    if (!value) return;
    if (/^heading [1-4]$/.test(label)) {
        state.blocks.push({ type: 'heading', level: Number(label.slice(-1)), text: stripInlineMarkdown(value) });
    } else if (label === 'bullet list') {
        state.blocks.push({ type: 'bullets', items: value.split(/\n|[;|]/).map((item) => stripInlineMarkdown(item.replace(/^[-*]\s*/, ''))).filter(Boolean) });
    } else if (label === 'numbered list') {
        state.blocks.push({ type: 'numberedList', items: value.split(/\n|[;|]/).map((item) => stripInlineMarkdown(item.replace(/^\d+[.)]\s*/, ''))).filter(Boolean) });
    } else if (label === 'quote') state.blocks.push({ type: 'quote', text: stripInlineMarkdown(value.replace(/^>\s*/, '')) });
    else if (label === 'call to action') state.blocks.push({ type: 'cta', title: 'Next Step', text: stripInlineMarkdown(value), href: '', label: '' });
    else if (label === 'faq question') state.pendingFaq = { question: stripInlineMarkdown(value), answer: '' };
    else if (label === 'faq answer') {
        const faq = state.pendingFaq || { question: 'Frequently asked question', answer: '' };
        faq.answer = stripInlineMarkdown(value);
        state.faqs.push(faq);
        state.pendingFaq = null;
    } else if (label === 'introduction') state.data.introduction = stripInlineMarkdown(value);
    else state.blocks.push({ type: 'paragraph', text: stripInlineMarkdown(value) });
}

function parseMarkdownBody(lines, state) {
    let paragraph = [];
    let list = null;
    const flushParagraph = () => {
        if (!paragraph.length) return;
        const text = meaningful(stripInlineMarkdown(paragraph.join(' ')));
        if (text) state.blocks.push({ type: 'paragraph', text });
        paragraph = [];
    };
    const flushList = () => { if (list?.items.length) state.blocks.push(list);
        list = null; };
    for (const source of lines) {
        const line = source.trim();
        if (!line) { flushParagraph();
            flushList(); continue; }
        if (/^---+$/.test(line)) { flushParagraph();
            flushList();
            state.blocks.push({ type: 'divider' }); continue; }
        const heading = line.match(/^(#{1,4})\s+(.+)$/);
        if (heading) { flushParagraph();
            flushList(); const headingText = meaningful(stripInlineMarkdown(heading[2])); if (headingText) state.blocks.push({ type: 'heading', level: heading[1].length, text: headingText }); continue; }
        if (/^>\s+/.test(line)) { flushParagraph();
            flushList(); const quote = meaningful(stripInlineMarkdown(line.replace(/^>\s+/, ''))); if (quote) state.blocks.push({ type: 'quote', text: quote }); continue; }
        const bullet = line.match(/^[-*+]\s+(.+)$/);
        const numbered = line.match(/^\d+[.)]\s+(.+)$/);
        if (bullet || numbered) {
            flushParagraph();
            const type = numbered ? 'numberedList' : 'bullets';
            if (list && list.type !== type) flushList();
            if (!list) list = { type, items: [] };
            const itemText = meaningful(stripInlineMarkdown((bullet || numbered)[1]));
            if (itemText) list.items.push(itemText);
            continue;
        }
        flushList();
        paragraph.push(line);
    }
    flushParagraph();
    flushList();
}

function blocksToSections(blocks) {
    const sections = [];
    let section = { id: `section-${sections.length + 1}`, heading: '', headingLevel: 2, anchor: '', layout: 'standard', content: [] };
    for (const block of blocks) {
        if (block.type === 'heading' && block.level <= 2) {
            if (section.heading || section.content.length) sections.push(section);
            section = { id: `section-${sections.length + 1}`, heading: block.text, headingLevel: Math.max(2, block.level), anchor: slugify(block.text), layout: 'standard', content: [] };
        } else section.content.push(block);
    }
    if (section.heading || section.content.length) sections.push(section);
    return sections.filter((item) => item.heading || item.content.some((block) => block.type !== 'divider'));
}

export function parseStructuredBlogText(rawText) {
    const text = cleanText(rawText);
    const lines = text.split('\n').map((line) => line.trimEnd());
    const state = { data: {}, blocks: [], faqs: [], pendingFaq: null, unmapped: [], bodyLines: [] };
    let inBody = false;
    let pending = null;
    let skipInstructions = false;

    for (let index = 0; index < lines.length; index += 1) {
        const raw = lines[index].trim();
        if (!raw) { if (inBody) state.bodyLines.push(''); continue; }
        const cleanedHeading = normalizeLabel(raw.replace(/^#{1,6}\s*/, ''));
        if (SECTION_MARKERS.test(cleanedHeading)) {
            skipInstructions = /instructions|upload checklist/i.test(cleanedHeading);
            inBody = /blog content|^content$|^faqs?$/.test(cleanedHeading);
            pending = null;
            continue;
        }
        if (skipInstructions) continue;

        const pair = raw.match(/^(.{2,55}?)(?:\s*:\s*|\s+-\s+)(.*)$/);
        if (pair) {
            const label = normalizeLabel(pair[1]);
            const field = FIELD_ALIASES.get(label);
            if (CONTENT_LABELS.has(label) && inBody) {
                const value = meaningful(pair[2]);
                if (value) addBodyBlock(state, label, value);
                else pending = { kind: 'content', key: label };
                continue;
            }
            if (field) {
                const value = meaningful(pair[2]);
                if (value) state.data[field] = value;
                else pending = { kind: 'field', key: field };
                continue;
            }
            if (CONTENT_LABELS.has(label)) {
                inBody = true;
                const value = meaningful(pair[2]);
                if (value) addBodyBlock(state, label, value);
                else pending = { kind: 'content', key: label };
                continue;
            }
        }

        const standaloneLabel = normalizeLabel(raw.replace(/:$/, ''));
        if (CONTENT_LABELS.has(standaloneLabel) && inBody) { pending = { kind: 'content', key: standaloneLabel }; continue; }
        if (FIELD_ALIASES.has(standaloneLabel)) { pending = { kind: 'field', key: FIELD_ALIASES.get(standaloneLabel) }; continue; }
        if (CONTENT_LABELS.has(standaloneLabel)) { inBody = true;
            pending = { kind: 'content', key: standaloneLabel }; continue; }
        if (pending) {
            const value = meaningful(raw);
            if (value && pending.kind === 'field') state.data[pending.key] = value;
            else if (value) addBodyBlock(state, pending.key, value);
            pending = null;
            continue;
        }
        if (inBody || /^(#{1,4}|[-*+]\s|\d+[.)]\s|>\s)/.test(raw)) state.bodyLines.push(raw);
        else if (!/^MTBoss|blog content template|complete this document/i.test(raw)) state.unmapped.push(raw);
    }

    parseMarkdownBody(state.bodyLines, state);
    if (state.pendingFaq?.question) state.faqs.push(state.pendingFaq);
    if (!state.data.title) {
        const firstH1 = state.blocks.find((block) => block.type === 'heading' && block.level === 1);
        if (firstH1) { state.data.title = firstH1.text;
            state.blocks = state.blocks.filter((block) => block !== firstH1); }
    }
    if (!state.data.slug && state.data.title) state.data.slug = slugify(state.data.title);
    if (state.data.tags) state.data.tags = splitValues(state.data.tags);
    if (state.data.secondaryKeywords) state.data.secondaryKeywords = splitValues(state.data.secondaryKeywords);
    if (state.data.robots) {
        const robots = String(state.data.robots).toLowerCase();
        state.data.robotsIndex = !robots.includes('noindex');
        state.data.robotsFollow = !robots.includes('nofollow');
        delete state.data.robots;
    }
    const sections = blocksToSections(state.blocks);
    const allText = JSON.stringify({ data: state.data, sections, faqs: state.faqs, unmapped: state.unmapped });
    const placeholders = [...new Set(allText.match(PLACEHOLDER) || [])];
    const stats = {
        headings: state.blocks.filter((block) => block.type === 'heading').length,
        paragraphs: state.blocks.filter((block) => block.type === 'paragraph').length,
        lists: state.blocks.filter((block) => ['bullets', 'numberedList'].includes(block.type)).length,
        faqs: state.faqs.length,
    };
    return { data: {...state.data, sections, faqs: state.faqs }, unmappedContent: state.unmapped, placeholders, stats };
}

export function sanitizeBlogHtml(html) {
    return sanitizeHtmlLibrary(String(html || ''), {
        allowedTags: ['h1', 'h2', 'h3', 'h4', 'p', 'strong', 'b', 'em', 'i', 'u', 'ul', 'ol', 'li', 'blockquote', 'table', 'thead', 'tbody', 'tr', 'th', 'td', 'a', 'img', 'br', 'hr'],
        allowedAttributes: { a: ['href', 'title'], img: ['src', 'alt', 'title'], th: ['colspan', 'rowspan'], td: ['colspan', 'rowspan'] },
        allowedSchemes: ['http', 'https', 'mailto'],
        allowProtocolRelative: false,
    });
}

function htmlToStructuredText(html) {
    return sanitizeBlogHtml(html)
        .replace(/<h([1-4])\b[^>]*>([\s\S]*?)<\/h\1>/gi, (_, level, value) => `\n${'#'.repeat(Number(level))} ${decodeHtml(value)}\n`)
        .replace(/<li\b[^>]*>([\s\S]*?)<\/li>/gi, (_, value) => `\n- ${decodeHtml(value)}`)
        .replace(/<blockquote\b[^>]*>([\s\S]*?)<\/blockquote>/gi, (_, value) => `\n> ${decodeHtml(value)}\n`)
        .replace(/<hr\s*\/?\s*>/gi, '\n---\n').replace(/<br\s*\/?\s*>/gi, '\n')
        .replace(/<\/(?:td|th)>/gi, '\n').replace(/<\/tr>/gi, '\n').replace(/<\/p>/gi, '\n\n')
        .replace(/<[^>]+>/g, '').replaceAll('&nbsp;', ' ').replaceAll('&amp;', '&');
}

function validationOutcome(data, extraWarnings = []) {
    const normalized = normalizeBlogRecord(data);
    const errors = [];
    if (!normalized.data.title) errors.push('Blog Title was not mapped.');
    if (!normalized.data.slug) errors.push('Slug was not mapped or generated.');
    if (!normalized.data.sections.length && !normalized.data.introduction && !normalized.data.content) errors.push('No blog body content was found.');
    return { data: {...normalized.data, faqs: data.faqs || [], heroBadge: data.heroBadge || '', heroHeading: data.heroHeading || '', heroCtaLabel: data.heroCtaLabel || '', heroCtaHref: data.heroCtaHref || '', schemaJson: data.schemaJson || '' }, errors, warnings: [...new Set([...extraWarnings, ...normalized.warnings])], seo: scoreSeo(normalized.data) };
}

export function validateBlogDocumentUpload({ filename = '', mime = '', bytes }) {
    const safeName = String(filename).split(/[\\/]/).pop();
    const ext = safeName.split('.').pop()?.toLowerCase();
    if (!['docx', 'txt', 'pdf'].includes(ext)) return { ok: false, error: 'Only .docx, .txt and .pdf blog documents are allowed.' };
    if (!bytes?.length) return { ok: false, error: 'The selected document is empty.' };
    if (bytes.length > BLOG_DOCUMENT_MAX_BYTES) return { ok: false, error: `The document exceeds the ${Math.round(BLOG_DOCUMENT_MAX_BYTES / 1024 / 1024)} MB limit.` };
    const allowedMime = ext === 'docx' ? ['', 'application/octet-stream', 'application/zip', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'] : ext === 'pdf' ? ['', 'application/octet-stream', 'application/pdf'] : ['', 'application/octet-stream', 'text/plain'];
    if (mime && !allowedMime.includes(mime.toLowerCase())) return { ok: false, error: `The file MIME type does not match .${ext}.` };
    if (ext === 'docx' && !(bytes[0] === 0x50 && bytes[1] === 0x4b)) return { ok: false, error: 'The DOCX signature is invalid or the file is corrupted.' };
    if (ext === 'pdf' && Buffer.from(bytes.subarray(0, 5)).toString() !== '%PDF-') return { ok: false, error: 'The PDF signature is invalid or the file is corrupted.' };
    if (ext === 'txt' && Buffer.from(bytes.subarray(0, 512)).includes(0)) return { ok: false, error: 'The TXT file contains binary data.' };
    return { ok: true, ext, safeName };
}

export async function parseBlogDocument({ filename, mime, bytes }) {
    const checked = validateBlogDocumentUpload({ filename, mime, bytes });
    if (!checked.ok) return checked;
    try {
        let rawText = '';
        const parserWarnings = [];
        if (checked.ext === 'docx') {
            const converted = await mammoth.convertToHtml({ buffer: Buffer.from(bytes) });
            rawText = htmlToStructuredText(converted.value);
            parserWarnings.push(...converted.messages.map((item) => item.message));
        } else if (checked.ext === 'txt') rawText = Buffer.from(bytes).toString('utf8');
        else {
            const parser = new PDFParse({ data: new Uint8Array(bytes) });
            const result = await parser.getText();
            await parser.destroy();
            rawText = result.text;
            parserWarnings.push('PDF extraction is best-effort. Check headings, lists, tables and every field before applying it.');
        }
        const parsed = parseStructuredBlogText(rawText);
        return { ok: true, source: checked.ext, rawText: cleanText(rawText), review: parsed, ...validationOutcome(parsed.data, parserWarnings) };
    } catch (error) {
        const protectedFile = /password|encrypted/i.test(String(error?.message || error));
        return { ok: false, error: protectedFile ? 'Password-protected documents are not supported.' : `The ${checked.ext.toUpperCase()} file is corrupted or could not be parsed.` };
    }
}

export function parsePastedBlogHtml(html) {
    const sanitizedHtml = sanitizeBlogHtml(html);
    const parsed = parseStructuredBlogText(htmlToStructuredText(sanitizedHtml));
    return { ok: true, source: 'paste', sanitizedHtml, rawText: htmlToStructuredText(sanitizedHtml), review: parsed, ...validationOutcome(parsed.data) };
}
