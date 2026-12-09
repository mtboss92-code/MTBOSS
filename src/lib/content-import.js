export const BLOCK_TYPES = Object.freeze([
  'heading', 'paragraph', 'bullets', 'numberedList', 'quote', 'image', 'callout', 'table', 'faq', 'cta', 'divider',
]);

export const BLOG_STATUSES = Object.freeze([
  'DRAFT', 'VALIDATION_FAILED', 'PENDING_APPROVAL', 'CHANGES_REQUESTED', 'APPROVED', 'SCHEDULED', 'PUBLISHED', 'ARCHIVED',
]);

export const EXAMPLE_EXTERNAL_ID = 'EXAMPLE-DO-NOT-IMPORT';
export const FALLBACK_IMAGE = 'https://images.unsplash.com/photo-1541888946425-d0fbb186156a?auto=format&fit=crop&w=1200&q=80';
export const MAX_UPLOAD_BYTES = 2 * 1024 * 1024;
export const MAX_IMPORT_ROWS = 200;

export const KNOWN_INTERNAL_PREFIXES = Object.freeze([
  '/blog', '/calculator', '/ShopNow', '/buy-sale', '/Services', '/contact', '/about', '/login', '/seo',
]);

const BLOCK_ALIASES = {
  bullet: 'bullets', bullets: 'bullets', ul: 'bullets', list: 'bullets',
  numbered: 'numberedList', numberedlist: 'numberedList', ol: 'numberedList',
  p: 'paragraph', text: 'paragraph', paragraph: 'paragraph',
  h2: 'heading', h3: 'heading', heading: 'heading',
  quote: 'quote', blockquote: 'quote',
  image: 'image', img: 'image',
  callout: 'callout', note: 'callout',
  table: 'table',
  faq: 'faq', faqs: 'faq',
  cta: 'cta', divider: 'divider', hr: 'divider',
};

const HEADER_ALIASES = {
  externalid: 'externalId', slug: 'slug', title: 'title', subtitle: 'subtitle', excerpt: 'excerpt',
  category: 'category', author: 'author', authorname: 'author', publishdate: 'publishDate',
  createdat: 'publishDate', readtime: 'readTime', featuredimageurl: 'featuredImageUrl',
  coverimage: 'featuredImageUrl', featuredimagealt: 'featuredImageAlt', content: 'content',
  introduction: 'introduction', reviewedbydepartment: 'reviewedByDepartment',
  reviewedbyname: 'reviewedByName', reviewedbyhospital: 'reviewedByHospital',
  reviewedbyaddress: 'reviewedByAddress', reviewedbyphone: 'reviewedByPhone',
  reviewedbywebsite: 'reviewedByWebsite', sectionsjson: 'sectionsJson', sections: 'sectionsJson',
  tags: 'tags', focuskeyword: 'focusKeyword', secondarykeywords: 'secondaryKeywords',
  metatitle: 'metaTitle', metadescription: 'metaDescription', canonicalurl: 'canonicalUrl',
  ogtitle: 'ogTitle', ogdescription: 'ogDescription', ogimageurl: 'ogImageUrl',
  robotsindex: 'robotsIndex', robotsfollow: 'robotsFollow', schematype: 'schemaType',
  status: 'status', entitytype: 'entityType', entityid: 'entityId', entityslug: 'entitySlug',
  pagepath: 'pagePath', pagename: 'pageName', structureddatajson: 'structuredDataJson',
  keyword: 'keyword', intent: 'intent', isfocus: 'isFocus', sourcepath: 'sourcePath',
  destinationpath: 'destinationPath', statuscode: 'statusCode', conflictaction: 'conflictAction',
};

export const BLOG_COLUMNS = [
  'externalId', 'slug', 'title', 'subtitle', 'excerpt', 'category', 'author', 'publishDate', 'readTime',
  'featuredImageUrl', 'featuredImageAlt', 'content', 'introduction', 'reviewedByDepartment', 'reviewedByName',
  'reviewedByHospital', 'reviewedByAddress', 'reviewedByPhone', 'reviewedByWebsite', 'sectionsJson', 'tags',
  'focusKeyword', 'secondaryKeywords', 'metaTitle', 'metaDescription', 'canonicalUrl', 'ogTitle',
  'ogDescription', 'ogImageUrl', 'robotsIndex', 'robotsFollow', 'schemaType', 'status',
];

export const SEO_COLUMNS = [
  'entityType', 'entityId', 'entitySlug', 'pagePath', 'pageName', 'focusKeyword', 'secondaryKeywords',
  'metaTitle', 'metaDescription', 'canonicalUrl', 'ogTitle', 'ogDescription', 'ogImageUrl', 'robotsIndex',
  'robotsFollow', 'schemaType', 'structuredDataJson', 'status',
];

export const KEYWORD_COLUMNS = ['keyword', 'entityType', 'entityId', 'entitySlug', 'pagePath', 'intent', 'isFocus', 'status'];
export const REDIRECT_COLUMNS = ['sourcePath', 'destinationPath', 'statusCode', 'status'];

export function publicationPaths(slug) {
  const paths = ['/blog', '/sitemap.xml'];
  if (slug) paths.push(`/blog/${slug}`);
  return paths;
}

export function isPubliclyVisibleBlog(row, now = Date.now()) {
  if (!row) return false;
  const raw = row.publish_date || row.publishDate || null;
  const time = raw ? Date.parse(raw) : null;
  const due = time == null || (!Number.isNaN(time) && time <= now);
  if (row.status === 'SCHEDULED') return time != null && !Number.isNaN(time) && time <= now;
  return row.status === 'PUBLISHED' && row.is_published !== false && due;
}

export function slugify(text) {
  return String(text || '')
    .toLowerCase()
    .trim()
    .replace(/['’]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 180);
}

export function isValidSlug(slug) {
  return /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(String(slug || '')) && String(slug).length <= 180;
}

export function isValidHttpUrl(value) {
  try {
    const url = new URL(String(value || '').trim());
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
}

export function isValidImageUrl(value) {
  const v = String(value || '').trim();
  if (!v || /^(javascript|data):/i.test(v) || v.includes('..')) return false;
  if (v.startsWith('/')) return true;
  if (/^images\/[^\s]+$/.test(v)) return true;
  return isValidHttpUrl(v);
}

export function isSafeHref(value) {
  const v = String(value || '').trim();
  if (!v || /^(javascript|data):/i.test(v)) return false;
  if (v.startsWith('#') || v.startsWith('/')) return !v.startsWith('//');
  return isValidHttpUrl(v);
}

export function findUnsafeMarkup(value) {
  const text = String(value || '');
  const problems = [];
  if (/<\s*script\b/i.test(text)) problems.push('script tags are not allowed');
  if (/<\s*(iframe|object|embed|form)\b/i.test(text)) problems.push('embedded executable content is not allowed');
  if (/\son[a-z]+\s*=/i.test(text)) problems.push('inline event handlers are not allowed');
  if (/javascript\s*:/i.test(text)) problems.push('javascript URLs are not allowed');
  return problems;
}

export function sanitizeHtml(value) {
  return String(value || '')
    .replace(/<\s*script[\s\S]*?>[\s\S]*?<\s*\/\s*script\s*>/gi, '')
    .replace(/<\s*(script|iframe|object|embed|form)\b[^>]*>([\s\S]*?<\s*\/\s*\1\s*>)?/gi, '')
    .replace(/\son[a-z]+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/javascript\s*:/gi, '');
}

function plain(value, max = 20000) {
  return String(value ?? '').replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim().slice(0, max);
}

function headerKey(value) {
  const compact = String(value || '').trim().toLowerCase().replace(/[\s_-]+/g, '');
  return HEADER_ALIASES[compact] || '';
}

export function normalizeTags(value) {
  const source = Array.isArray(value) ? value : String(value || '').split(/[,|]/);
  const seen = new Set();
  const tags = [];
  for (const item of source) {
    const clean = plain(item, 60);
    if (!clean) continue;
    const key = clean.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    tags.push(clean);
  }
  return tags;
}

export function parseBoolean(value, fallback = true) {
  if (value == null || value === '') return fallback;
  if (typeof value === 'boolean') return value;
  const text = String(value).trim().toLowerCase();
  if (['true', 'yes', '1', 'y', 'index', 'follow'].includes(text)) return true;
  if (['false', 'no', '0', 'n', 'noindex', 'nofollow'].includes(text)) return false;
  return fallback;
}

function blockType(value) {
  return BLOCK_ALIASES[String(value || '').trim().toLowerCase()] || '';
}

function stringList(value) {
  if (Array.isArray(value)) return value.map((item) => plain(item, 2000)).filter(Boolean);
  return String(value || '').split(/\r?\n|\|/).map((item) => plain(item, 2000)).filter(Boolean);
}

function normalizeBlock(input, index) {
  const type = blockType(input?.type);
  if (!type) return { error: `Block ${index + 1} uses an unsupported type.` };
  if (type === 'divider') return { block: { type } };
  if (type === 'heading' || type === 'paragraph' || type === 'quote') {
    const text = plain(input.text || input.content || '', 8000);
    if (!text) return { error: `Block ${index + 1} (${type}) is empty.` };
    const requestedLevel = Number(input.level);
    return { block: { type, text, ...(type === 'heading' ? { level: requestedLevel >= 1 && requestedLevel <= 4 ? requestedLevel : 2 } : {}), ...(type === 'quote' && input.attribution ? { attribution: plain(input.attribution, 200) } : {}) } };
  }
  if (type === 'bullets' || type === 'numberedList') {
    const items = stringList(input.items || input.text);
    if (!items.length) return { error: `Block ${index + 1} (${type}) has no items.` };
    return { block: { type, items } };
  }
  if (type === 'image') {
    const url = String(input.url || input.src || '').trim();
    if (!isValidImageUrl(url)) return { error: `Block ${index + 1} has an invalid image URL.` };
    return { block: { type, url, alt: plain(input.alt, 300) } };
  }
  if (type === 'callout') {
    const text = plain(input.text || input.content, 4000);
    if (!text && !plain(input.title, 200)) return { error: `Block ${index + 1} (callout) is empty.` };
    return { block: { type, title: plain(input.title, 200), text } };
  }
  if (type === 'table') {
    const headers = stringList(input.headers || []);
    const rows = Array.isArray(input.rows) ? input.rows.map((row) => Array.isArray(row) ? row.map((cell) => plain(cell, 500)) : stringList(row)) : [];
    if (!headers.length || !rows.length) return { error: `Block ${index + 1} (table) needs headers and rows.` };
    return { block: { type, headers, rows } };
  }
  if (type === 'faq') {
    const items = Array.isArray(input.items) && input.items.length
      ? input.items
      : [{ question: input.question, answer: input.answer }];
    const cleaned = items.map((item) => ({ question: plain(item.question, 500), answer: plain(item.answer, 4000) })).filter((item) => item.question && item.answer);
    if (!cleaned.length) return { error: `Block ${index + 1} (FAQ) needs a question and answer.` };
    return { block: { type, items: cleaned } };
  }
  const text = plain(input.text || input.content, 2000);
  const title = plain(input.title, 200);
  if (!text && !title) return { error: `Block ${index + 1} (CTA) is empty.` };
  const href = String(input.href || input.url || '').trim();
  if (href && !isSafeHref(href)) return { error: `Block ${index + 1} (CTA) has an unsafe link.` };
  return { block: { type, title, text, href, label: plain(input.label, 80) } };
}

export function normalizeSections(value) {
  if (value == null || value === '') return { sections: [], error: '' };
  let parsed = value;
  if (typeof value === 'string') {
    try { parsed = JSON.parse(value); } catch { return { sections: [], error: 'Sections JSON is invalid.' }; }
  }
  if (!Array.isArray(parsed)) return { sections: [], error: 'Sections JSON must be an array.' };
  if (parsed.length > 100) return { sections: [], error: 'A blog can contain at most 100 sections.' };
  const sections = [];
  for (let i = 0; i < parsed.length; i += 1) {
    const section = parsed[i];
    if (!section || typeof section !== 'object' || Array.isArray(section)) return { sections: [], error: `Section ${i + 1} is invalid.` };
    const blocks = Array.isArray(section.content) ? section.content : Array.isArray(section.blocks) ? section.blocks : [];
    if (blocks.length > 100) return { sections: [], error: `Section ${i + 1} has too many blocks.` };
    const content = [];
    for (let b = 0; b < blocks.length; b += 1) {
      const normalized = normalizeBlock(blocks[b], b);
      if (normalized.error) return { sections: [], error: `Section ${i + 1}: ${normalized.error}` };
      content.push(normalized.block);
    }
    const heading = plain(section.heading, 300);
    if (!heading) return { sections: [], error: `Section ${i + 1} heading is required.` };
    if (!content.length) return { sections: [], error: `Section ${i + 1} is empty.` };
    sections.push({
      id: plain(section.id, 100) || `section-${i + 1}`,
      heading,
      headingLevel: Math.min(6, Math.max(1, Number(section.headingLevel || 1))),
      anchor: slugify(section.anchor || heading),
      layout: ['standard', 'two-column', 'highlight'].includes(section.layout) ? section.layout : 'standard',
      html: sanitizeHtml(section.html || ''),
      content,
    });
  }
  return { sections, error: '' };
}

export function markdownToSections(markdown) {
  const lines = String(markdown || '').replace(/\r\n/g, '\n').split('\n');
  const sections = [];
  let current = { heading: '', content: [] };
  const push = () => {
    if (current.heading || current.content.length) sections.push(current);
    current = { heading: '', content: [] };
  };
  let i = 0;
  while (i < lines.length) {
    const trimmed = lines[i].trim();
    if (!trimmed || trimmed === '---') { i += 1; continue; }
    if (/^#{1,2}\s+/.test(trimmed)) {
      push();
      current.heading = trimmed.replace(/^#{1,2}\s+/, '');
      i += 1;
      continue;
    }
    if (trimmed.startsWith('### ')) { current.content.push({ type: 'heading', text: trimmed.slice(4).trim(), level: 3 }); i += 1; continue; }
    if (trimmed.startsWith('> ')) { current.content.push({ type: 'quote', text: trimmed.slice(2).trim() }); i += 1; continue; }
    if (trimmed.startsWith('|')) {
      const table = [];
      while (i < lines.length && lines[i].trim().startsWith('|')) { table.push(lines[i].trim()); i += 1; }
      const parsed = table.map((row) => row.split('|').slice(1, -1).map((cell) => cell.trim())).filter((cells) => !cells.every((cell) => /^:?-+:?$/.test(cell)));
      if (parsed.length > 1) current.content.push({ type: 'table', headers: parsed[0], rows: parsed.slice(1) });
      continue;
    }
    if (/^[-*]\s+/.test(trimmed)) {
      const items = [];
      while (i < lines.length && /^[-*]\s+/.test(lines[i].trim())) { items.push(lines[i].trim().replace(/^[-*]\s+/, '')); i += 1; }
      current.content.push({ type: 'bullets', items });
      continue;
    }
    if (/^\d+\.\s+/.test(trimmed)) {
      const items = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) { items.push(lines[i].trim().replace(/^\d+\.\s+/, '')); i += 1; }
      current.content.push({ type: 'numberedList', items });
      continue;
    }
    const paragraph = [trimmed];
    i += 1;
    while (i < lines.length && lines[i].trim() && !/^(#{1,3}\s|[-*]\s|\d+\.\s|>\s|\|)/.test(lines[i].trim()) && lines[i].trim() !== '---') {
      paragraph.push(lines[i].trim());
      i += 1;
    }
    current.content.push({ type: 'paragraph', text: paragraph.join(' ') });
  }
  push();
  return sections;
}

function collectStrings(value, out = []) {
  if (typeof value === 'string') out.push(value);
  else if (Array.isArray(value)) value.forEach((item) => collectStrings(item, out));
  else if (value && typeof value === 'object') Object.values(value).forEach((item) => collectStrings(item, out));
  return out;
}

function internalLinks(value) {
  const text = collectStrings(value).join('\n');
  const links = new Set();
  for (const match of text.matchAll(/\[[^\]]+\]\((\/[^)\s]+)\)/g)) links.add(match[1].split('?')[0]);
  return [...links];
}

function knownInternal(path) {
  if (path === '/') return true;
  return KNOWN_INTERNAL_PREFIXES.some((prefix) => path === prefix || path.startsWith(`${prefix}/`));
}

export function scoreSeo(fields) {
  let score = 100;
  const notes = [];
  const title = fields.metaTitle || '';
  const description = fields.metaDescription || '';
  if (!fields.focusKeyword) { score -= 20; notes.push('Missing focus keyword'); }
  if (!title) { score -= 15; notes.push('Missing meta title'); }
  else if (title.length < 50 || title.length > 60) { score -= 10; notes.push('Meta title length'); }
  if (!description) { score -= 15; notes.push('Missing meta description'); }
  else if (description.length < 140 || description.length > 160) { score -= 10; notes.push('Meta description length'); }
  if (!fields.canonicalUrl) { score -= 10; notes.push('Missing canonical URL'); }
  if (!fields.ogTitle) score -= 5;
  if (!fields.ogDescription) score -= 5;
  if (fields.robotsIndex === false) score -= 5;
  score = Math.max(0, Math.min(100, score));
  return { score, label: score >= 80 ? 'good' : score >= 50 ? 'needs-work' : 'poor', notes };
}

export function isExampleRow(row) {
  const id = String(row?.externalId || row?.external_id || '').trim();
  const title = String(row?.title || '').trim();
  const keyword = String(row?.keyword || '').trim();
  const pageName = String(row?.pageName || '').trim();
  const sourcePath = String(row?.sourcePath || '').trim();
  return id === EXAMPLE_EXTERNAL_ID || title.startsWith('[EXAMPLE]') || keyword.startsWith('[EXAMPLE]') || pageName.startsWith('[EXAMPLE]') || sourcePath === '/example-do-not-import';
}

function keywordList(value) {
  return normalizeTags(value);
}

export function normalizeBlogRecord(input = {}) {
  const warnings = [];
  const title = plain(input.title, 240);
  let slug = plain(input.slug, 180).toLowerCase();
  if (!slug && title) {
    slug = slugify(title);
    if (slug) warnings.push('Slug was generated from the title.');
  }
  const sectionsResult = normalizeSections(input.sectionsJson ?? input.sections ?? '');
  const content = String(input.content || '').trim();
  const introduction = String(input.introduction || '').trim();
  let featuredImageUrl = String(input.featuredImageUrl || input.cover_image || '').trim();
  if (!featuredImageUrl) {
    featuredImageUrl = FALLBACK_IMAGE;
    warnings.push('Featured image was missing. The approved fallback image will be used.');
  }
  if (!String(input.featuredImageAlt || input.featured_image_alt || '').trim()) warnings.push('Featured image alt text was missing and was generated from the title. Review it for accessibility.');
  const textForTime = `${introduction} ${content} ${collectStrings(sectionsResult.sections).join(' ')}`;
  let readTime = plain(input.readTime || input.read_time, 40);
  if (!readTime) {
    readTime = `${Math.max(1, Math.round(textForTime.split(/\s+/).filter(Boolean).length / 200))} min read`;
    warnings.push('Read time was estimated from the content length.');
  }
  return {
    warnings,
    sectionsError: sectionsResult.error,
    data: {
      externalId: plain(input.externalId, 160),
      slug,
      title,
      subtitle: plain(input.subtitle, 300),
      excerpt: plain(input.excerpt, 500) || plain(introduction, 500) || plain(content, 500),
      category: plain(input.category, 100),
      author: plain(input.author || input.author_name, 150),
      publishDate: input.publishDate || input.publish_date || '',
      readTime,
      featuredImageUrl,
      featuredImageAlt: plain(input.featuredImageAlt || input.featured_image_alt, 300) || title,
      content,
      introduction,
      sections: sectionsResult.sections,
      tags: normalizeTags(input.tags),
      focusKeyword: plain(input.focusKeyword, 120),
      secondaryKeywords: keywordList(input.secondaryKeywords),
      metaTitle: plain(input.metaTitle, 255),
      metaDescription: plain(input.metaDescription, 320),
      canonicalUrl: String(input.canonicalUrl || '').trim(),
      ogTitle: plain(input.ogTitle, 255),
      ogDescription: plain(input.ogDescription, 320),
      ogImageUrl: String(input.ogImageUrl || '').trim(),
      robotsIndex: parseBoolean(input.robotsIndex, true),
      robotsFollow: parseBoolean(input.robotsFollow, true),
      schemaType: plain(input.schemaType, 80) || 'BlogPosting',
      status: 'DRAFT',
      conflictAction: String(input.conflictAction || '').trim().toLowerCase(),
      reviewedByDepartment: plain(input.reviewedByDepartment, 160),
      reviewedByName: plain(input.reviewedByName, 160),
      reviewedByHospital: plain(input.reviewedByHospital, 200),
      reviewedByAddress: plain(input.reviewedByAddress, 300),
      reviewedByPhone: plain(input.reviewedByPhone, 40),
      reviewedByWebsite: String(input.reviewedByWebsite || '').trim(),
      heroBadge: plain(input.heroBadge, 160),
      heroHeading: plain(input.heroHeading, 300),
      heroCtaLabel: plain(input.heroCtaLabel, 100),
      heroCtaHref: String(input.heroCtaHref || '').trim(),
      faqs: (Array.isArray(input.faqs) ? input.faqs : []).map((item) => ({ question: plain(item?.question, 500), answer: plain(item?.answer || item?.answerHtml, 4000) })).filter((item) => item.question || item.answer),
      relatedContent: (Array.isArray(input.relatedContent) ? input.relatedContent : []).map((item) => ({ type: plain(item?.type, 30), id: String(item?.id || '').trim(), title: plain(item?.title, 300), slug: plain(item?.slug, 200), href: String(item?.href || '').trim() })).filter((item) => item.type && item.id),
      schemaJson: input.schemaJson && typeof input.schemaJson === 'object' ? input.schemaJson : String(input.schemaJson || '').trim(),
    },
  };
}

export function validateBlogDraftRecord(input = {}, context = {}) {
  const prepared = {
    ...input,
    title: plain(input.title, 240) || context.defaultTitle || 'Untitled Draft',
    author: plain(input.author || input.author_name, 150) || context.defaultAuthor || 'MTBOSS SEO Team',
    category: plain(input.category, 100) || 'Uncategorized',
    publishDate: input.publishDate || input.publish_date || null,
  };
  const normalized = normalizeBlogRecord(prepared);
  const data = normalized.data;
  const errors = [];
  const fieldErrors = {};
  const warnings = [...normalized.warnings];
  if (normalized.sectionsError) { errors.push(normalized.sectionsError); fieldErrors.content = normalized.sectionsError; }
  if (!data.slug) data.slug = slugify(data.title) || context.fallbackSlug || `draft-${Date.now()}`;
  if (!isValidSlug(data.slug)) { fieldErrors.slug = 'Use lowercase letters, numbers and hyphens only.'; errors.push('Slug format is invalid.'); }
  const existing = data.slug ? context.existingBySlug?.get?.(data.slug) || context.existingBySlug?.[data.slug] : null;
  if (existing && String(existing.id) !== String(context.currentId || '')) {
    fieldErrors.slug = 'Choose a different slug.'; errors.push('This blog URL is already in use.');
  }
  if (data.publishDate && Number.isNaN(Date.parse(data.publishDate))) { data.publishDate = null; warnings.push('Invalid publish date was cleared for this draft.'); }
  if (data.canonicalUrl && !isValidHttpUrl(data.canonicalUrl)) warnings.push('Canonical URL is invalid and must be fixed before submission.');
  if (data.ogImageUrl && !isValidImageUrl(data.ogImageUrl)) warnings.push('Open Graph image URL must be fixed before submission.');
  const unsafe = collectStrings(data).flatMap(findUnsafeMarkup);
  if (unsafe.length) { fieldErrors.content = 'Unsafe executable HTML is not allowed.'; errors.push(`Unsafe HTML was rejected: ${[...new Set(unsafe)].join(', ')}.`); }
  if (data.schemaJson && typeof data.schemaJson === 'string') {
    try { JSON.parse(data.schemaJson); } catch { fieldErrors.schemaJson = 'Schema JSON-LD is invalid.'; errors.push('Schema JSON-LD is invalid.'); }
  }
  return { data, errors, fieldErrors, warnings, status: errors.length ? 'invalid' : warnings.length ? 'warning' : 'valid', seo: scoreSeo(data) };
}

export function validateBlogRecord(input = {}, context = {}) {
  const normalized = normalizeBlogRecord(input);
  const data = normalized.data;
  data.conflictAction = String(context.conflictAction || data.conflictAction || '').trim().toLowerCase();
  const errors = [];
  const warnings = [...normalized.warnings];
  if (normalized.sectionsError) errors.push(normalized.sectionsError);
  if (!data.title) errors.push('Title is required.');
  if (!data.slug) errors.push('Slug is required.');
  else if (!isValidSlug(data.slug)) errors.push('Slug format is invalid. Use lowercase letters, numbers, and hyphens.');
  if (!data.category) errors.push('Category is required.');
  if (!data.author) errors.push('Author is required.');
  if (!data.introduction && !data.content && !data.sections.length) errors.push('Introduction or content is required.');
  if (!isValidImageUrl(data.featuredImageUrl)) errors.push('Featured image URL is invalid.');
  if (data.publishDate && Number.isNaN(Date.parse(data.publishDate))) errors.push('Publish date is invalid.');
  else if (!data.publishDate) warnings.push('Publish date is empty. The approval date will be used when this is published.');
  if (data.slug && context.batchSlugs?.has(data.slug)) errors.push('Slug is duplicated in this file.');
  else if (data.slug && context.batchSlugs) context.batchSlugs.add(data.slug);
  if (data.title && context.batchTitles?.has(data.title.toLowerCase())) errors.push('Title is duplicated in this file.');
  else if (data.title && context.batchTitles) context.batchTitles.add(data.title.toLowerCase());
  const existing = data.slug ? context.existingBySlug?.get?.(data.slug) || context.existingBySlug?.[data.slug] : null;
  if (existing) {
    data.existingStatus = existing.status;
    data.existingId = existing.id;
    if (!data.conflictAction) warnings.push(existing.status === 'PUBLISHED'
      ? 'This slug is already published. Choose Skip or Create as a new version. Published records are not overwritten.'
      : 'This slug already exists as a draft. Choose Skip or Update existing draft.');
    if (data.conflictAction === 'update_draft' && existing.status === 'PUBLISHED') errors.push('Update existing draft cannot overwrite a published record.');
    if (data.conflictAction === 'new_version') warnings.push('A new draft version will be saved. The published article stays unchanged until an administrator publishes the version.');
    if (!['', 'skip', 'update_draft', 'new_version'].includes(data.conflictAction)) errors.push('Conflict action must be skip, update existing draft, or create as a new version.');
  } else if (data.conflictAction === 'update_draft' || data.conflictAction === 'new_version') {
    warnings.push('No existing record uses this slug. A new draft will be created.');
    data.conflictAction = '';
  }
  if (data.title && context.existingTitles?.has(data.title.toLowerCase()) && !existing) warnings.push('Another record already uses this title.');
  if (!data.focusKeyword) warnings.push('Focus keyword is missing.');
  if (!data.metaTitle) warnings.push('Meta title is empty.');
  else if (data.metaTitle.length < 50 || data.metaTitle.length > 60) warnings.push(`Meta title is ${data.metaTitle.length} characters. Prefer 50–60.`);
  if (!data.metaDescription) warnings.push('Meta description is empty.');
  else if (data.metaDescription.length < 140 || data.metaDescription.length > 160) warnings.push(`Meta description is ${data.metaDescription.length} characters. Prefer 140–160.`);
  if (!data.canonicalUrl) warnings.push('Canonical URL is empty.');
  else if (!isValidHttpUrl(data.canonicalUrl)) errors.push('Canonical URL is invalid.');
  if (data.ogImageUrl && !isValidImageUrl(data.ogImageUrl)) errors.push('Open Graph image URL is invalid.');
  if (data.reviewedByWebsite && !isValidHttpUrl(data.reviewedByWebsite)) errors.push('Reviewer website must be a valid http(s) URL.');
  if (data.heroCtaHref && !isSafeHref(data.heroCtaHref)) errors.push('Hero CTA link is invalid.');
  if (data.schemaJson && typeof data.schemaJson === 'string') {
    try { JSON.parse(data.schemaJson); } catch { errors.push('Schema JSON-LD is invalid.'); }
  }
  const unsafe = collectStrings(data).flatMap(findUnsafeMarkup);
  if (unsafe.length) errors.push(`Unsafe HTML was rejected: ${[...new Set(unsafe)].join(', ')}.`);
  const headingLevels = data.sections.flatMap((section) => section.content.filter((block) => block.type === 'heading').map((block) => block.level));
  for (let index = 1; index < headingLevels.length; index += 1) {
    if (headingLevels[index] > headingLevels[index - 1] + 1) { warnings.push(`Heading hierarchy skips from H${headingLevels[index - 1]} to H${headingLevels[index]}.`); break; }
  }
  const missingBlockAlt = data.sections.some((section) => section.content.some((block) => block.type === 'image' && !block.alt));
  if (missingBlockAlt) warnings.push('One or more content images are missing alt text.');
  for (const link of internalLinks(data)) {
    if (!knownInternal(link)) warnings.push(`Internal link could not be confirmed: ${link}`);
  }
  if (String(input.status || '').toUpperCase() === 'PUBLISHED') warnings.push('Imported blogs are saved as drafts. Publishing requires administrator approval.');
  const needsChoice = Boolean(existing) && !data.conflictAction;
  let status = errors.length ? 'invalid' : warnings.length ? 'warning' : 'valid';
  if (data.conflictAction === 'skip') status = 'excluded';
  const included = status !== 'invalid' && status !== 'excluded' && !needsChoice;
  return { data, errors, warnings, status, included, seo: scoreSeo(data) };
}

export function matchSeoEntity(record, catalog) {
  const type = String(record.entityType || '').toUpperCase();
  const pool = (catalog || []).filter((item) => item.entityType === type);
  const entityId = String(record.entityId || '').trim();
  const entitySlug = String(record.entitySlug || '').trim();
  const pagePath = String(record.pagePath || '').trim();
  if (!entityId && !entitySlug && !pagePath) {
    return { error: 'A stable entityId, entitySlug, or pagePath is required. Records are not matched by display title.' };
  }
  let matches = [];
  if (entityId) matches = pool.filter((item) => String(item.id) === entityId);
  else if (entitySlug) matches = pool.filter((item) => item.slug && item.slug === entitySlug);
  else matches = pool.filter((item) => item.path && item.path === pagePath);
  if (!matches.length) return { error: 'No existing record matched this ID, slug, or path.' };
  if (matches.length > 1) return { error: 'This ID, slug, or path matches more than one record.' };
  return { match: matches[0] };
}

export function validateSeoRecord(input = {}, context = {}) {
  const data = {
    entityType: String(input.entityType || '').trim().toUpperCase(),
    entityId: plain(input.entityId, 255),
    entitySlug: plain(input.entitySlug, 255),
    pagePath: String(input.pagePath || '').trim(),
    pageName: plain(input.pageName, 255),
    focusKeyword: plain(input.focusKeyword, 120),
    secondaryKeywords: keywordList(input.secondaryKeywords),
    metaTitle: plain(input.metaTitle, 255),
    metaDescription: plain(input.metaDescription, 320),
    canonicalUrl: String(input.canonicalUrl || '').trim(),
    ogTitle: plain(input.ogTitle, 255),
    ogDescription: plain(input.ogDescription, 320),
    ogImageUrl: String(input.ogImageUrl || '').trim(),
    robotsIndex: parseBoolean(input.robotsIndex, true),
    robotsFollow: parseBoolean(input.robotsFollow, true),
    schemaType: plain(input.schemaType, 80),
    structuredDataJson: input.structuredDataJson ?? input.structuredData ?? '',
    status: 'DRAFT',
  };
  const errors = [];
  const warnings = [];
  if (!['PAGE', 'BLOG', 'PRODUCT', 'SERVICE'].includes(data.entityType)) errors.push('Entity type must be PAGE, BLOG, PRODUCT, or SERVICE.');
  if (data.structuredDataJson) {
    const raw = typeof data.structuredDataJson === 'string' ? data.structuredDataJson : JSON.stringify(data.structuredDataJson);
    try { JSON.parse(raw); data.structuredDataJson = raw; } catch { errors.push('Structured data JSON is invalid.'); }
  }
  if (context.catalog) {
    const matched = matchSeoEntity(data, context.catalog);
    if (matched.error) errors.push(matched.error);
    else {
      data.matchedEntityId = String(matched.match.id);
      data.matchedLabel = matched.match.title || matched.match.path || matched.match.id;
      const identity = `${data.entityType}:${matched.match.id}`;
      if (context.batchIds?.has(identity)) errors.push('Duplicate entity or path in this file.');
      else context.batchIds?.add(identity);
    }
  }
  if (!data.focusKeyword) warnings.push('Focus keyword is missing.');
  if (!data.metaTitle) warnings.push('Meta title is empty.');
  else if (data.metaTitle.length < 50 || data.metaTitle.length > 60) warnings.push(`Meta title is ${data.metaTitle.length} characters. Prefer 50–60.`);
  if (!data.metaDescription) warnings.push('Meta description is empty.');
  else if (data.metaDescription.length < 140 || data.metaDescription.length > 160) warnings.push(`Meta description is ${data.metaDescription.length} characters. Prefer 140–160.`);
  if (!data.canonicalUrl) warnings.push('Canonical URL is empty.');
  else if (!isValidHttpUrl(data.canonicalUrl)) errors.push('Canonical URL is invalid.');
  if (data.ogImageUrl && !isValidImageUrl(data.ogImageUrl)) errors.push('Open Graph image URL is invalid.');
  const unsafe = collectStrings(data).flatMap(findUnsafeMarkup);
  if (unsafe.length) errors.push(`Unsafe HTML was rejected: ${[...new Set(unsafe)].join(', ')}.`);
  if (String(input.status || '').toUpperCase() === 'PUBLISHED') warnings.push('Imported SEO is saved as a draft and does not replace published metadata until an administrator approves it.');
  const status = errors.length ? 'invalid' : warnings.length ? 'warning' : 'valid';
  return { data, errors, warnings, status, included: status !== 'invalid', seo: scoreSeo(data) };
}

export function validateKeywordRecord(input = {}, context = {}) {
  const data = {
    keyword: plain(input.keyword, 160),
    entityType: String(input.entityType || '').trim().toUpperCase(),
    entityId: plain(input.entityId, 255),
    entitySlug: plain(input.entitySlug, 255),
    pagePath: String(input.pagePath || '').trim(),
    intent: plain(input.intent, 80),
    isFocus: parseBoolean(input.isFocus, false),
    status: 'DRAFT',
  };
  const errors = [];
  const warnings = [];
  if (!data.keyword) errors.push('Keyword is required.');
  if (data.entityType && !['PAGE', 'BLOG', 'PRODUCT', 'SERVICE'].includes(data.entityType)) errors.push('Keyword entity type is invalid.');
  const identity = `${data.keyword.toLowerCase()}|${data.entityType}|${data.entityId}|${data.pagePath}`;
  if (data.keyword && context.batchIds?.has(identity)) errors.push('Duplicate keyword in this file.');
  else if (data.keyword) context.batchIds?.add(identity);
  if (String(input.status || '').toUpperCase() === 'PUBLISHED') warnings.push('Keywords are saved as drafts until an administrator publishes them.');
  const status = errors.length ? 'invalid' : warnings.length ? 'warning' : 'valid';
  return { data, errors, warnings, status, included: status !== 'invalid', seo: { score: data.keyword ? 100 : 0, label: data.keyword ? 'good' : 'poor', notes: [] } };
}

export function validateRedirectRecord(input = {}, context = {}) {
  const data = {
    sourcePath: String(input.sourcePath || '').trim(),
    destinationPath: String(input.destinationPath || '').trim(),
    statusCode: [301, 302, 307, 308].includes(Number(input.statusCode)) ? Number(input.statusCode) : 301,
    status: 'DRAFT',
    conflictAction: String(input.conflictAction || context.conflictAction || '').trim().toLowerCase(),
  };
  const errors = [];
  const warnings = [];
  if (!data.sourcePath.startsWith('/') || data.sourcePath.startsWith('//')) errors.push('Redirect source must start with /.');
  if (!data.destinationPath || /^(javascript|data):/i.test(data.destinationPath)) errors.push('Redirect destination is invalid.');
  if (data.sourcePath && context.batchIds?.has(data.sourcePath)) errors.push('Duplicate redirect source in this file.');
  else if (data.sourcePath) context.batchIds?.add(data.sourcePath);
  const existing = context.existingBySource?.get?.(data.sourcePath);
  if (existing && (existing.is_active || existing.approval_status === 'PUBLISHED') && data.conflictAction !== 'skip') {
    errors.push('A published redirect already uses this source. Choose Skip. Published redirects are not overwritten.');
  } else if (existing && data.conflictAction === 'skip') {
    warnings.push('This existing redirect will be skipped.');
  }
  if (String(input.status || '').toUpperCase() === 'PUBLISHED') warnings.push('Imported redirects stay inactive until an administrator approves them.');
  let status = errors.length ? 'invalid' : warnings.length ? 'warning' : 'valid';
  if (data.conflictAction === 'skip') status = 'excluded';
  return { data, errors, warnings, status, included: status !== 'invalid' && status !== 'excluded', seo: { score: errors.length ? 40 : 100, label: errors.length ? 'poor' : 'good', notes: [] } };
}

export function validateImportRecord(type, input, context = {}) {
  if (type === 'blog') return validateBlogRecord(input, context);
  if (type === 'seo') return validateSeoRecord(input, context);
  if (type === 'keyword') return validateKeywordRecord(input, context);
  if (type === 'redirect') return validateRedirectRecord(input, context);
  return { data: input, errors: ['Unsupported import type.'], warnings: [], status: 'invalid', included: false, seo: { score: 0, label: 'poor', notes: [] } };
}

export function recordsFromMatrix(matrix) {
  const rows = Array.isArray(matrix) ? matrix.filter((row) => Array.isArray(row) && row.some((cell) => String(cell ?? '').trim())) : [];
  if (!rows.length) return [];
  const headers = rows[0].map(headerKey);
  return rows.slice(1).map((row) => {
    const record = {};
    headers.forEach((key, index) => { if (key) record[key] = row[index] ?? ''; });
    return record;
  }).filter((record) => Object.values(record).some((value) => String(value ?? '').trim()) && !String(record.title || record.keyword || record.sourcePath || '').startsWith('#'));
}

export function parseCsv(text) {
  const rows = [];
  let row = [];
  let cell = '';
  let quoted = false;
  const source = String(text || '').replace(/^\uFEFF/, '');
  for (let i = 0; i < source.length; i += 1) {
    const char = source[i];
    if (quoted) {
      if (char === '"') {
        if (source[i + 1] === '"') { cell += '"'; i += 1; } else quoted = false;
      } else cell += char;
    } else if (char === '"') quoted = true;
    else if (char === ',') { row.push(cell); cell = ''; }
    else if (char === '\n') { row.push(cell); rows.push(row); row = []; cell = ''; }
    else if (char !== '\r') cell += char;
  }
  if (cell.length || row.length) { row.push(cell); rows.push(row); }
  return rows.filter((line) => line.some((value) => String(value).trim()) && !String(line[0] || '').trim().startsWith('#'));
}

export function parseJsonRecords(text) {
  let parsed;
  try { parsed = JSON.parse(String(text || '')); } catch { return { ok: false, error: 'Invalid JSON.' }; }
  const records = Array.isArray(parsed) ? parsed : Array.isArray(parsed?.rows) ? parsed.rows : null;
  if (!records) return { ok: false, error: 'JSON must be an array of records or an object with a rows array.' };
  if (records.length > MAX_IMPORT_ROWS) return { ok: false, error: `A file can contain at most ${MAX_IMPORT_ROWS} records.` };
  return { ok: true, records: records.filter((record) => record && typeof record === 'object' && !isExampleRow(record)) };
}

export function assertUpload({ filename = '', mime = '', bytes }) {
  const ext = String(filename).toLowerCase().split('.').pop();
  const allowed = new Set(['xlsx', 'csv', 'json']);
  if (!allowed.has(ext)) return { ok: false, error: 'Upload a .xlsx, .csv, or .json template. Executable files are rejected.' };
  const size = bytes?.byteLength ?? bytes?.length ?? 0;
  if (!size) return { ok: false, error: 'The uploaded file is empty.' };
  if (size > MAX_UPLOAD_BYTES) return { ok: false, error: 'The file exceeds the 2 MB upload limit.' };
  const accepted = {
    xlsx: ['application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', 'application/octet-stream', 'application/zip', 'application/x-zip-compressed', ''],
    csv: ['text/csv', 'application/csv', 'application/vnd.ms-excel', 'text/plain', 'application/octet-stream', ''],
    json: ['application/json', 'text/json', 'text/plain', 'application/octet-stream', ''],
  };
  if (!accepted[ext].includes(String(mime || '').toLowerCase())) return { ok: false, error: 'The file type does not match its extension.' };
  const head = Buffer.isBuffer(bytes) ? bytes : Buffer.from(bytes);
  if (ext === 'xlsx' && head.subarray(0, 2).toString() !== 'PK') return { ok: false, error: 'The XLSX file is not a valid spreadsheet.' };
  if ((ext === 'csv' || ext === 'json') && head.includes(0)) return { ok: false, error: 'The text file contains binary data.' };
  return { ok: true, ext };
}

export function consumeRateLimit(key, limit = 10, windowMs = 10 * 60 * 1000, now = Date.now()) {
  const store = globalThis.__mtbossImportRate || (globalThis.__mtbossImportRate = new Map());
  const hits = (store.get(key) || []).filter((time) => now - time < windowMs);
  if (hits.length >= limit) {
    store.set(key, hits);
    return { allowed: false, retryAfterMs: windowMs - (now - hits[0]) };
  }
  hits.push(now);
  store.set(key, hits);
  return { allowed: true };
}

export function resetRateLimit() {
  globalThis.__mtbossImportRate = new Map();
}

const EXAMPLE_SECTIONS = [
  {
    heading: 'Planning Your Construction Budget with Precision',
    content: [
      { type: 'paragraph', text: 'Building a residential home is one of the biggest financial milestones for any family in India.' },
      { type: 'bullets', items: ['Standard quality: ₹1,500–₹1,800 per sq ft', 'Premium quality: ₹1,850–₹2,300 per sq ft'] },
    ],
  },
];

export function exampleBlogRow() {
  return {
    externalId: EXAMPLE_EXTERNAL_ID,
    slug: 'house-construction-cost-estimation-guide-india-2026',
    title: '[EXAMPLE] Complete Guide to House Construction Cost Estimation in India (2026)',
    subtitle: 'Delete this example before importing. It is never saved automatically.',
    excerpt: 'Calculate real-time building costs per square foot, material expenses, labor charges, and hidden costs.',
    category: 'Construction Guide',
    author: 'Er. Rajesh Verma (Chief Project Engineer)',
    publishDate: '2026-03-01',
    readTime: '6 min read',
    featuredImageUrl: 'images/30f393838ef54ac2bcafbe8b1a2246e0.jpg',
    featuredImageAlt: 'House construction materials arranged on a building site',
    content: '',
    introduction: 'Building a residential home is one of the biggest financial milestones for any individual or family in India.',
    reviewedByDepartment: 'Project Engineering',
    reviewedByName: 'Er. Rajesh Verma',
    reviewedByHospital: '',
    reviewedByAddress: 'MTBOSS Construction Private Limited',
    reviewedByPhone: '',
    reviewedByWebsite: 'https://MTBOSS.in',
    sectionsJson: JSON.stringify(EXAMPLE_SECTIONS),
    tags: 'Cost Calculator, House Construction, Budgeting',
    focusKeyword: 'house construction cost',
    secondaryKeywords: 'construction cost per sq ft, building cost calculator india',
    metaTitle: 'House Construction Cost in India 2026 | MTBOSS',
    metaDescription: 'Learn how to calculate residential house construction cost per sq ft in India, including cement, steel, bricks, labor, and finishing.',
    canonicalUrl: 'https://MTBOSS.in/blog/house-construction-cost-estimation-guide-india-2026',
    ogTitle: 'House Construction Cost in India 2026',
    ogDescription: 'A practical per-square-foot construction budget guide for Indian homes.',
    ogImageUrl: 'https://MTBOSS.in/images/30f393838ef54ac2bcafbe8b1a2246e0.jpg',
    robotsIndex: 'true',
    robotsFollow: 'true',
    schemaType: 'BlogPosting',
    status: 'DRAFT',
  };
}

export const TEMPLATE_INSTRUCTIONS = [
  'Fill the data sheet manually or with an AI tool, then upload it in the SEO workspace.',
  'The Example sheet is documentation only and is never imported.',
  'If you copy the example into the data sheet, keep externalId as EXAMPLE-DO-NOT-IMPORT or it will be skipped.',
  'Imported blogs and SEO fields are saved as drafts. An administrator must approve them before they appear on the website.',
  'Do not include scripts, iframes, or inline event handlers. Those rows are rejected.',
  'sectionsJson is a JSON array. Each section has a heading and a content array.',
  'Supported block types: heading, paragraph, bullets, numberedList, quote, image, callout, table, faq, cta.',
  'Example sectionsJson: [{"heading":"What Is Tinnitus?","content":[{"type":"paragraph","text":"Section paragraph..."},{"type":"bullets","items":["First item","Second item"]}]}]',
  'A paragraph block uses {"type":"paragraph","text":"..."}.',
  'A bullets block uses {"type":"bullets","items":["First","Second"]}. A numberedList uses the same shape.',
  'An image block uses {"type":"image","url":"https://...","alt":"Description"}.',
  'A table block uses {"type":"table","headers":["Column"],"rows":[["Value"]]}.',
  'An FAQ block uses {"type":"faq","items":[{"question":"Question","answer":"Answer"}]}.',
  'A CTA block uses {"type":"cta","title":"Next step","text":"Short text","href":"/calculator","label":"Open calculator"}.',
  'Match SEO rows by entityId, entitySlug, or pagePath. Display titles are not used for matching.',
  'Tags and secondary keywords are comma-separated. Duplicates are removed during validation.',
  'Meta titles should be 50–60 characters and meta descriptions 140–160 characters.',
];

function sheetFrom(columns, records = []) {
  return [columns, ...records.map((record) => columns.map((column) => record[column] ?? ''))];
}

export function templateModel(type) {
  if (type === 'blog') {
    return { filename: 'mtboss-blog-template', dataSheet: 'Blogs', columns: BLOG_COLUMNS, example: exampleBlogRow() };
  }
  if (type === 'seo') {
    return {
      filename: 'mtboss-seo-template', dataSheet: 'SEO', columns: SEO_COLUMNS,
      example: { entityType: 'PAGE', entityId: '', entitySlug: '', pagePath: '/about', pageName: '[EXAMPLE] About', focusKeyword: 'construction company', secondaryKeywords: 'building contractor', metaTitle: 'About MTBOSS Construction Company in India', metaDescription: 'Meet MTBOSS Construction Private Limited and learn how the team plans, builds, and supplies projects across India.', canonicalUrl: 'https://MTBOSS.in/about', ogTitle: 'About MTBOSS', ogDescription: 'Construction, materials, and property services.', ogImageUrl: '', robotsIndex: 'true', robotsFollow: 'true', schemaType: 'WebPage', structuredDataJson: '', status: 'DRAFT' },
    };
  }
  if (type === 'keyword') {
    return { filename: 'mtboss-keyword-template', dataSheet: 'Keywords', columns: KEYWORD_COLUMNS, example: { keyword: '[EXAMPLE] house construction cost', entityType: 'BLOG', entityId: '', entitySlug: 'house-construction-cost-estimation-guide-india-2026', pagePath: '/blog/house-construction-cost-estimation-guide-india-2026', intent: 'informational', isFocus: 'true', status: 'DRAFT' } };
  }
  return { filename: 'mtboss-redirect-template', dataSheet: 'Redirects', columns: REDIRECT_COLUMNS, example: { sourcePath: '/example-do-not-import', destinationPath: '/blog/house-construction-cost-estimation-guide-india-2026', statusCode: 301, status: 'DRAFT' } };
}

export function templateSheets(type) {
  const model = templateModel(type);
  return [
    { name: model.dataSheet, rows: sheetFrom(model.columns) },
    { name: 'Example', rows: sheetFrom(model.columns, [model.example]) },
    { name: 'Instructions', rows: TEMPLATE_INSTRUCTIONS.map((line) => [line]) },
  ];
}

export function templateCsv(type) {
  const model = templateModel(type);
  const lines = [model.columns.join(',')];
  lines.push(model.columns.map((column) => csvCell(model.example[column])).join(','));
  lines.push(`# Example row above uses a reserved marker and is not imported. ${TEMPLATE_INSTRUCTIONS[0]}`);
  return lines.join('\n');
}

function csvCell(value) {
  const text = String(value ?? '');
  const guarded = /^[=+\-@]/.test(text) ? `'${text}` : text;
  return /[",\n]/.test(guarded) ? `"${guarded.replace(/"/g, '""')}"` : guarded;
}

export function templateJson(type) {
  const model = templateModel(type);
  return JSON.stringify({ instructions: TEMPLATE_INSTRUCTIONS, exampleNotImported: model.example, rows: [] }, null, 2);
}

export function seoFieldsFromBlog(blog = {}) {
  const secondary = Array.isArray(blog.secondaryKeywords)
    ? blog.secondaryKeywords
    : String(blog.secondary_keywords || '').split(',').map((item) => item.trim()).filter(Boolean);
  return {
    seoTitle: blog.metaTitle || blog.meta_title || blog.title || '',
    metaDescription: blog.metaDescription || blog.meta_description || blog.excerpt || '',
    focusKeyword: blog.focusKeyword || blog.focus_keyword || '',
    secondaryKeywords: secondary,
    slug: blog.slug || '',
    canonicalUrl: blog.canonicalUrl || blog.canonical_url || '',
    openGraphTitle: blog.ogTitle || blog.og_title || blog.metaTitle || blog.title || '',
    openGraphDescription: blog.ogDescription || blog.og_description || blog.metaDescription || blog.excerpt || '',
    openGraphImage: blog.ogImageUrl || blog.og_image_url || blog.featuredImageUrl || blog.cover_image || '',
    imageAltText: blog.featuredImageAlt || blog.featured_image_alt || blog.title || '',
    robotsIndex: blog.robotsIndex !== false && blog.robots_index !== false,
    robotsFollow: blog.robotsFollow !== false && blog.robots_follow !== false,
    schema: blog.schemaType || blog.schema_type || 'BlogPosting',
    label: blog.title || '',
  };
}

export function emptyBlog() {
  return {
    title: '', slug: '', subtitle: '', excerpt: '', category: 'Construction Guide', author: '', publishDate: '',
    readTime: '', featuredImageUrl: '', featuredImageAlt: '', introduction: '', content: '',
    sections: [{ id: 'section-1', heading: 'New Section Heading', headingLevel: 1, anchor: 'new-section-heading', layout: 'standard', html: '', content: [{ type: 'paragraph', text: '' }] }], tags: [], focusKeyword: '',
    secondaryKeywords: [], metaTitle: '', metaDescription: '', canonicalUrl: '', ogTitle: '', ogDescription: '',
    ogImageUrl: '', robotsIndex: true, robotsFollow: true, schemaType: 'BlogPosting', status: 'DRAFT',
    reviewedByDepartment: '', reviewedByName: '', reviewedByHospital: '', reviewedByAddress: '', reviewedByPhone: '', reviewedByWebsite: '',
  };
}
