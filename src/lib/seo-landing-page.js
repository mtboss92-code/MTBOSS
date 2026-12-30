import { readListQuery, listPagination, ListQueryError, containsPattern } from './list-query.js';
import sanitizeHtmlLibrary from 'sanitize-html';
import { canViewAllSeoPages } from './seo-policy.js';
import { seoPageVisibility } from './seo-page-access.js';
import { DEFAULT_CONTACT_DETAILS, deriveContactDetails, isContactPlaceholder } from './seo-contact-details.js';

export const PAGE_STATUSES = Object.freeze(['DRAFT', 'PENDING_APPROVAL', 'APPROVED', 'PUBLISHED', 'UNPUBLISHED', 'REJECTED', 'ARCHIVED', 'ERROR']);
export const LAYOUT_TYPES = Object.freeze(['text', 'highlight', 'image-left', 'image-right', 'full-width', 'cards', 'list', 'checklist', 'cta']);
export const REVIEW_ACTIONS = Object.freeze(['APPROVE', 'REJECT', 'REQUEST_CHANGES', 'PUBLISH', 'UNPUBLISH', 'ARCHIVE', 'RESTORE']);
export const CHANGE_FREQUENCIES = Object.freeze(['always', 'hourly', 'daily', 'weekly', 'monthly', 'yearly', 'never']);
export const SEO_PAGE_PATH_PREFIX = '';
export const DEFAULT_SEO_IMAGE = 'https://www.MTBOSS.in/og-top-interior-designer-in-meerut.jpg';
export const DEFAULT_ENABLED_SECTIONS = Object.freeze({
    quickHomeServices: true,
    constructionServices: true,
    freePlanningTool: true,
    finalCTA: true,
    footer: true,
});

export function seoPagePath(slug) {
    return `/${slug}`;
}

function siteUrl() {
    return String(process.env.NEXT_PUBLIC_APP_URL || process.env.NEXT_PUBLIC_SITE_URL || 'https://www.mtboss.in').replace(/\/+$/, '');
}

export function httpError(message, status = 400) {
    const error = new Error(message);
    error.status = status;
    return error;
}

export function emptySeoPage() {
    return {
        id: null,
        externalId: '',
        slug: '',
        title: '',
        shortDescription: '',
        status: 'DRAFT',
        featuredImageUrl: DEFAULT_SEO_IMAGE,
        featuredImageAlt: '',
        metaTitle: '',
        metaDescription: '',
        focusKeyword: '',
        secondaryKeywords: '',
        canonicalUrl: '',
        ogTitle: '',
        ogDescription: '',
        ogImageUrl: DEFAULT_SEO_IMAGE,
        twitterTitle: '',
        twitterDescription: '',
        twitterImageUrl: DEFAULT_SEO_IMAGE,
        robotsIndex: true,
        robotsFollow: true,
        sitemapInclude: true,
        sitemapPriority: 0.7,
        changeFrequency: 'weekly',
        hero: {
            formType: 'service',
            badge: '',
            h1: '',
            subtitle: '',
            description: '',
            imageUrl: '',
            imageAlt: '',
            primaryCtaText: '',
            primaryCtaHref: '',
            secondaryCtaText: '',
            secondaryCtaHref: '',
            phone: '',
            theme: '',
            stats: [],
        },
        contentSections: [],
        contactDetails: { ...DEFAULT_CONTACT_DETAILS },
        faqs: [],
        relatedServiceIds: [],
        relatedLinks: [],
        manualServices: [],
        schema: null,
        rejectionComment: '',
        showQuickHomeServices: true,
        showConstructionServices: true,
        showFreePlanningTool: true,
        showFooter: true,
        enabledDefaultSections: { ...DEFAULT_ENABLED_SECTIONS },
    };
}

export function slugify(value) {
    return String(value || '')
        .normalize('NFKD').replace(/[\u0300-\u036f]/g, '')
        .toLowerCase().replace(/&/g, ' and ')
        .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')
        .slice(0, 200);
}

export function sanitizeHtml(html) {
    return sanitizeHtmlLibrary(String(html || ''), {
        allowedTags: ['h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'p', 'div', 'pre', 'code', 'strong', 'b', 'em', 'i', 'u', 's', 'strike', 'ul', 'ol', 'li', 'label', 'input', 'blockquote', 'table', 'thead', 'tbody', 'tr', 'th', 'td', 'a', 'img', 'br', 'span', 'hr'],
        allowedAttributes: { '*': ['style'], a: ['href', 'title', 'target', 'rel'], img: ['src', 'alt', 'title', 'width', 'height', 'data-align'], th: ['colspan', 'rowspan'], td: ['colspan', 'rowspan'], ul: ['data-type'], li: ['data-type', 'data-checked'], input: ['type', 'checked', 'disabled'] },
        allowedStyles: { '*': { 'text-align': [/^(left|center|right|justify)$/] } },
        allowedSchemes: ['http', 'https', 'mailto', 'tel'],
        allowProtocolRelative: false,
        exclusiveFilter: (frame) => frame.tag === 'input' && String(frame.attribs?.type || '').toLowerCase() !== 'checkbox',
        transformTags: {
            a: sanitizeHtmlLibrary.simpleTransform('a', { rel: 'noopener noreferrer' }, true),
            input: (tagName, attribs) => {
                if (String(attribs.type || '').toLowerCase() !== 'checkbox') return { tagName, attribs };
                return {
                    tagName,
                    attribs: {
                        type: 'checkbox',
                        disabled: 'disabled',
                        ...(attribs.checked !== undefined ? { checked: 'checked' } : {}),
                    },
                };
            },
        },
    });
}

const text = (value, max = 5000) => String(value ?? '').replace(/\u0000/g, '').trim().slice(0, max);
const bool = (value, fallback = true) => (value === undefined || value === null || value === '' ? fallback : !['false', '0', 'no', 'off'].includes(String(value).toLowerCase()));
const isUrlLike = (value) => !value || /^(https?:\/\/|\/|tel:|mailto:|#)/i.test(value);

function normalizeStats(stats) {
    return (Array.isArray(stats) ? stats : []).map((item) => ({ label: text(item?.label, 80), value: text(item?.value, 80), icon: text(item?.icon, 60) }))
        .filter((item) => item.label || item.value).slice(0, 8);
}

export function parseSchemaInput(raw) {
    if (raw === null || raw === undefined || raw === '') return { value: null, error: '' };
    if (typeof raw === 'object') return { value: raw, error: '' };
    const trimmed = String(raw).trim();
    if (!trimmed) return { value: null, error: '' };
    const unwrapped = trimmed
        .replace(/^<script\b[^>]*type=["']?application\/ld\+json["']?[^>]*>/i, '')
        .replace(/^<script\b[^>]*>/i, '')
        .replace(/<\/script>\s*$/i, '')
        .trim();
    if (!unwrapped) return { value: null, error: '' };
    try {
        const parsed = JSON.parse(unwrapped);
        if (!parsed || typeof parsed !== 'object') {
            return { value: null, error: 'Schema must be a JSON-LD object or array.' };
        }
        return { value: parsed, error: '' };
    } catch (error) {
        return { value: null, error: error?.message || 'Schema must be valid JSON-LD.' };
    }
}

function normalizeManualServiceHref(rawHref) {
    const raw = text(rawHref, 2000);
    if (!raw) return '';
    if (/^https?:\/\//i.test(raw)) return raw;
    return `https://www.mtboss.in/${raw.replace(/^\/+/, '')}`;
}

function normalizeManualServices(list) {
    return (Array.isArray(list) ? list : []).map((item, index) => {
        const title = text(item?.title, 200);
        const href = normalizeManualServiceHref(item?.href || item?.url);
        const description = text(item?.description, 400);
        return {
            id: text(item?.id, 80) || `manual-service-${index + 1}`,
            title,
            href,
            description,
        };
    }).filter((item) => item.title || item.href);
}

/** Coerce any input (editor payload, import result, DB-ish) into the emptySeoPage shape, sanitizing HTML. */
export function normalizeSeoPage(input = {}) {
    const base = emptySeoPage();
    const src = input && typeof input === 'object' ? input : {};
    const hero = src.hero && typeof src.hero === 'object' ? src.hero : {};
    const rawCanonicalUrl = text(src.canonicalUrl ?? src.canonical_url, 2000);
    const canonicalUrl = rawCanonicalUrl.replace(
        /^(https?:\/\/(?:www\.)?mtboss\.in)?\/landing\/([^/?#]+)\/?$/i,
        (_match, origin, oldSlug) => `${origin || ''}/${oldSlug}`
    );
    const manualServices = normalizeManualServices(src.manualServices ?? src.enabledDefaultSections?.manualServices);
    const schemaInput = src.schema !== undefined ? src.schema : src.schemaJson;
    const parsedSchema = parseSchemaInput(schemaInput);
    const page = {
        ...base,
        id: src.id ?? null,
        externalId: text(src.externalId, 160),
        slug: slugify(src.slug || ''),
        title: text(src.title, 300),
        shortDescription: text(src.shortDescription, 600),
        status: PAGE_STATUSES.includes(String(src.status || '').toUpperCase()) ? String(src.status).toUpperCase() : 'DRAFT',
        featuredImageUrl: text(src.featuredImageUrl, 2000) || DEFAULT_SEO_IMAGE,
        featuredImageAlt: text(src.featuredImageAlt, 300),
        metaTitle: text(src.metaTitle, 300),
        metaDescription: text(src.metaDescription, 600),
        focusKeyword: text(src.focusKeyword, 200),
        secondaryKeywords: Array.isArray(src.secondaryKeywords) ? src.secondaryKeywords.join(', ') : text(src.secondaryKeywords, 1000),
    canonicalUrl: canonicalUrl || (src.slug ? `${siteUrl()}/${slugify(src.slug)}` : ''),
        ogTitle: text(src.ogTitle, 300),
        ogDescription: text(src.ogDescription, 600),
        ogImageUrl: text(src.ogImageUrl, 2000) || DEFAULT_SEO_IMAGE,
        twitterTitle: text(src.twitterTitle, 300),
        twitterDescription: text(src.twitterDescription, 600),
        twitterImageUrl: text(src.twitterImageUrl, 2000) || DEFAULT_SEO_IMAGE,
        robotsIndex: bool(src.robotsIndex, true),
        robotsFollow: bool(src.robotsFollow, true),
        sitemapInclude: bool(src.sitemapInclude, true),
        sitemapPriority: Math.min(1, Math.max(0, Number.isFinite(Number(src.sitemapPriority)) && src.sitemapPriority !== '' && src.sitemapPriority != null ? Number(src.sitemapPriority) : 0.7)),
        changeFrequency: CHANGE_FREQUENCIES.includes(String(src.changeFrequency || '').toLowerCase()) ? String(src.changeFrequency).toLowerCase() : 'weekly',
        hero: {
            ...base.hero,
            formType: ['service', 'franchise', 'materials'].includes(hero.formType) ? hero.formType : null,
            badge: text(hero.badge, 120),
            h1: text(hero.h1, 300),
            subtitle: text(hero.subtitle, 400),
            description: text(hero.description, 2000),
            imageUrl: text(hero.imageUrl, 2000) || DEFAULT_SEO_IMAGE,
            imageAlt: text(hero.imageAlt, 300),
            primaryCtaText: text(hero.primaryCtaText, 100),
            primaryCtaHref: text(hero.primaryCtaHref, 2000),
            secondaryCtaText: text(hero.secondaryCtaText, 100),
            secondaryCtaHref: text(hero.secondaryCtaHref, 2000),
            phone: text(hero.phone, 40),
            theme: text(hero.theme, 40),
            stats: normalizeStats(hero.stats),
        },
        contentSections: (Array.isArray(src.contentSections) ? src.contentSections : []).map((section, index) => ({
            id: text(section?.id, 80) || `section-${index + 1}`,
            heading: text(section?.heading, 300),
            headingLevel: [1, 2, 3, 4, 5, 6].includes(Number(section?.headingLevel)) ? Number(section.headingLevel) : 1,
            anchorId: slugify(section?.anchorId || section?.heading || `section-${index + 1}`),
            layout: LAYOUT_TYPES.includes(section?.layout) ? section.layout : 'text',
            html: sanitizeHtml(section?.html),
            imageUrl: text(section?.imageUrl, 2000),
            imageAlt: text(section?.imageAlt, 300),
            imagePosition: ['left', 'right', 'top', 'bottom'].includes(section?.imagePosition) ? section.imagePosition : 'right',
            cta: section?.cta && typeof section.cta === 'object' ?
                { text: text(section.cta.text, 100), href: text(section.cta.href, 2000) } : (text(section?.cta, 100) ? { text: text(section.cta, 100), href: '' } : null),
            background: text(section?.background, 40),
        })).filter((section) => section.heading || section.html),
        contactDetails: deriveContactDetails({ primaryKeyword: src.focusKeyword, title: src.title, h1: hero.h1, slug: src.slug, contactDetails: src.contactDetails || src.contact_details }),
        faqs: (Array.isArray(src.faqs) ? src.faqs : []).map((faq, index) => ({
            id: text(faq?.id, 80) || `faq-${index + 1}`,
            question: text(faq?.question, 500),
            answerHtml: sanitizeHtml(faq?.answerHtml ?? faq?.answer),
        })).filter((faq) => faq.question && faq.answerHtml),
        relatedServiceIds: [...new Set((Array.isArray(src.relatedServiceIds) ? src.relatedServiceIds : []).map(Number).filter((n) => Number.isInteger(n) && n > 0))],
        relatedLinks: (Array.isArray(src.relatedLinks) ? src.relatedLinks : []).map((link) => ({
            type: ['page', 'blog', 'service', 'product', 'manual'].includes(link?.type) ? link.type : 'manual',
            id: link?.id ?? null,
            title: text(link?.title, 300),
            slug: text(link?.slug, 255),
            href: text(link?.href, 2000),
        })).filter((link) => link.title || link.href || link.slug),
        schema: parsedSchema.value,
        manualServices,
        rejectionComment: text(src.rejectionComment, 2000),
        showQuickHomeServices: bool(src.showQuickHomeServices, true),
        showConstructionServices: bool(src.showConstructionServices, true),
        showFreePlanningTool: bool(src.showFreePlanningTool, true),
        showFooter: bool(src.showFooter, true),
        enabledDefaultSections: {
            quickHomeServices: bool(src.showQuickHomeServices ?? src.enabledDefaultSections?.quickHomeServices, true),
            constructionServices: bool(src.showConstructionServices ?? src.enabledDefaultSections?.constructionServices, true),
            freePlanningTool: bool(src.showFreePlanningTool ?? src.enabledDefaultSections?.freePlanningTool, true),
            finalCTA: bool(src.showFinalCTA ?? src.enabledDefaultSections?.finalCTA, true),
            footer: bool(src.showFooter ?? src.enabledDefaultSections?.footer, true),
            manualServices,
        },
    };
    page.showQuickHomeServices = page.enabledDefaultSections.quickHomeServices;
    page.showConstructionServices = page.enabledDefaultSections.constructionServices;
    page.showFreePlanningTool = page.enabledDefaultSections.freePlanningTool;
    page.showFinalCTA = page.enabledDefaultSections.finalCTA;
    page.showFooter = page.enabledDefaultSections.footer;
    if (!page.slug && page.title) page.slug = slugify(page.title);
    return page;
}

/**
 * Validate a page record. Returns { data, errors, warnings }.
 * options.existingSlug: a slug (or true) already used by another page -> warning (DB unique index enforces on save).
 * options.batch: Set/array of slugs already seen in the same import batch -> error on duplicate.
 * options.forSubmit: require content needed for review.
 */
export function validateSeoPage(record, { existingSlug = null, batch = null, forSubmit = false } = {}) {
    const data = normalizeSeoPage(record);
    const errors = [];
    const warnings = [];
    for (const [index, section] of (Array.isArray(record?.contentSections) ? record.contentSections : []).entries()) {
        if (!String(section?.heading || '').trim()) errors.push(`Section ${index + 1} heading is required.`);
    }
    if (!data.title) errors.push('Title is required.');
    if (!data.slug) errors.push('Slug is required.');
    else {
        if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(data.slug)) errors.push('Slug may only contain lowercase letters, numbers, and hyphens.');
        if (data.slug.length > 200) errors.push('Slug must be 200 characters or fewer.');
        if (existingSlug === true || (existingSlug && String(existingSlug) === data.slug)) warnings.push(`Slug "${data.slug}" is already used by another page. Choose a unique slug before saving.`);
        const seen = batch instanceof Set ? batch : new Set(Array.isArray(batch) ? batch : []);
        if (seen.has(data.slug)) errors.push(`Slug "${data.slug}" is duplicated in this batch.`);
    }
    for (const [label, value] of[['Canonical URL', data.canonicalUrl], ['Featured image URL', data.featuredImageUrl], ['Open Graph image URL', data.ogImageUrl], ['Twitter image URL', data.twitterImageUrl], ['Hero image URL', data.hero.imageUrl]]) {
        // These fields are optional. Keep malformed optional values from
        // blocking publication; the UI can still show the warning for cleanup.
        if (value && !/^(https?:\/\/|\/)/i.test(value)) warnings.push(`${label} should start with http://, https://, or /.`);
    }
    for (const [label, value] of[['Primary CTA link', data.hero.primaryCtaHref], ['Secondary CTA link', data.hero.secondaryCtaHref]]) {
        if (!isUrlLike(value)) errors.push(`${label} must be a URL, path, tel:, mailto:, or #anchor.`);
    }
    const rawSchema = record?.schema !== undefined ? record.schema : record?.schemaJson;
    if (typeof rawSchema === 'string' && rawSchema.trim() && !data.schema) errors.push('Schema must be valid JSON-LD.');
    if (data.metaTitle && data.metaTitle.length > 60) warnings.push('SEO title is longer than 60 characters and may be truncated in search results.');
    if (data.metaDescription && data.metaDescription.length > 160) warnings.push('Meta description is longer than 160 characters.');
    if (!data.metaTitle) warnings.push('SEO title is missing.');
    if (!data.metaDescription) warnings.push('Meta description is missing.');
    if (!data.focusKeyword) warnings.push('Focus keyword is missing.');
    if (!data.hero.h1) warnings.push('Hero H1 is missing; the page title will be used.');
    if (data.featuredImageUrl && !data.featuredImageAlt) warnings.push('Featured image alt text is missing.');
    const contact = data.contactDetails;
    for (const [label, value] of [['Contact section heading', contact.heading], ['Contact introduction', contact.introduction], ['Free quote text', contact.freeQuoteText], ['Contact closing paragraph', contact.closingParagraph]]) {
        if (forSubmit && isContactPlaceholder(value)) errors.push(`${label} is required before publishing.`);
    }
    if (contact.phone && !/^\+?[0-9\s().-]{10,}$/.test(contact.phone)) errors.push('Contact phone number is invalid.');
    if (contact.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact.email)) errors.push('Contact email format is invalid.');
    if (contact.whatsappUrl && !/^https:\/\/wa\.me\/[0-9]+$/i.test(contact.whatsappUrl)) errors.push('WhatsApp URL must use https://wa.me/ followed by the complete country code and number.');
    for (const [label, value] of [['Website', contact.websiteUrl], ['Primary service URL', contact.primaryLinkUrl], ['Secondary service URL', contact.secondaryLinkUrl], ['Budget calculator URL', contact.calculatorUrl], ['Project gallery URL', contact.galleryUrl]]) {
        if (value && !/^(https?:\/\/|\/)/i.test(value)) errors.push(`${label} must be an HTTP(S) URL or an internal path.`);
    }
    if (!data.contentSections.length) warnings.push('No content sections found.');
    const anchors = new Set();
    for (const section of data.contentSections) {
        if (anchors.has(section.anchorId)) warnings.push(`Duplicate section anchor "${section.anchorId}".`);
        anchors.add(section.anchorId);
        if (section.imageUrl && !section.imageAlt) warnings.push(`Section "${section.heading || section.id}" image is missing alt text.`);
    }
    if (forSubmit) {
        if (!data.metaTitle) errors.push('SEO title is required before submitting for approval.');
        if (!data.metaDescription) errors.push('Meta description is required before submitting for approval.');
        if (!data.contentSections.length) errors.push('At least one content section is required before submitting for approval.');
        if (!data.contactDetails.heading || !data.contactDetails.introduction) errors.push('Contact Details must be completed before submitting for approval.');
    }
    return { data, errors, warnings: [...new Set(warnings)] };
}

const stripTags = (html) => String(html || '').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();

/** WebPage + BreadcrumbList + FAQPage (if faqs) + Organization (service provider). */
export function generateAutoSchema(page, { baseUrl = siteUrl() } = {}) {
    const data = page?.contentSections ? page : normalizeSeoPage(page);
    const url = data.canonicalUrl || `${baseUrl}${seoPagePath(data.slug)}`;
    const name = data.metaTitle || data.hero?.h1 || data.title;
    const organization = {
        '@type': 'Organization',
        '@id': `${baseUrl}/#organization`,
        name: 'MTBoss',
        url: baseUrl,
        ...(data.hero?.phone ? { telephone: data.hero.phone } : {}),
    };
    const graph = [{
            '@type': 'WebPage',
            '@id': `${url}#webpage`,
            url,
            name,
            description: data.metaDescription || data.shortDescription || undefined,
            ...(data.ogImageUrl || data.featuredImageUrl ? { primaryImageOfPage: { '@type': 'ImageObject', url: data.ogImageUrl || data.featuredImageUrl } } : {}),
            isPartOf: { '@type': 'WebSite', url: baseUrl, name: 'MTBoss' },
            publisher: { '@id': organization['@id'] },
            about: { '@type': 'Service', name: data.title, provider: { '@id': organization['@id'] }, areaServed: 'IN' },
        },
        {
            '@type': 'BreadcrumbList',
            '@id': `${url}#breadcrumb`,
            itemListElement: [
                { '@type': 'ListItem', position: 1, name: 'Home', item: baseUrl },
                { '@type': 'ListItem', position: 2, name: data.title, item: url },
            ],
        },
        organization,
    ];
    if (data.faqs?.length) {
        graph.push({
            '@type': 'FAQPage',
            '@id': `${url}#faq`,
            mainEntity: data.faqs.map((faq) => ({ '@type': 'Question', name: faq.question, acceptedAnswer: { '@type': 'Answer', text: stripTags(faq.answerHtml) } })),
        });
    }
    return { '@context': 'https://schema.org', '@graph': graph };
}

// ---------- DB mapping ----------

const COLUMNS = [
    'external_id', 'slug', 'title', 'short_description', 'featured_image_url', 'featured_image_alt',
    'meta_title', 'meta_description', 'focus_keyword', 'secondary_keywords', 'canonical_url', 'og_title', 'og_description', 'og_image_url',
    'twitter_title', 'twitter_description', 'twitter_image_url', 'robots_index', 'robots_follow', 'sitemap_include', 'sitemap_priority', 'change_frequency',
    'hero_json', 'content_sections_json', 'contact_details_json', 'faqs_json', 'related_service_ids', 'related_links_json', 'schema_json',
    'enabled_default_sections_json',
];

function pageValues(page) {
    const empty = (v) => (v === '' ? null : v);
    return [
        empty(page.externalId), page.slug, page.title, empty(page.shortDescription), empty(page.featuredImageUrl), empty(page.featuredImageAlt),
        empty(page.metaTitle), empty(page.metaDescription), empty(page.focusKeyword), empty(page.secondaryKeywords), empty(page.canonicalUrl),
        empty(page.ogTitle), empty(page.ogDescription), empty(page.ogImageUrl), empty(page.twitterTitle), empty(page.twitterDescription), empty(page.twitterImageUrl),
        page.robotsIndex, page.robotsFollow, page.sitemapInclude, page.sitemapPriority, page.changeFrequency,
        JSON.stringify(page.hero), JSON.stringify(page.contentSections), JSON.stringify(page.contactDetails), JSON.stringify(page.faqs), page.relatedServiceIds, JSON.stringify(page.relatedLinks),
        page.schema ? JSON.stringify(page.schema) : null,
        JSON.stringify(page.enabledDefaultSections || DEFAULT_ENABLED_SECTIONS),
    ];
}

export function rowToSeoPage(row) {
    if (!row) return null;
    const page = normalizeSeoPage({
        id: row.id,
        externalId: row.external_id,
        slug: row.slug,
        title: row.title,
        shortDescription: row.short_description,
        status: row.status,
        featuredImageUrl: row.featured_image_url,
        featuredImageAlt: row.featured_image_alt,
        metaTitle: row.meta_title,
        metaDescription: row.meta_description,
        focusKeyword: row.focus_keyword,
        secondaryKeywords: row.secondary_keywords,
        canonicalUrl: row.canonical_url,
        ogTitle: row.og_title,
        ogDescription: row.og_description,
        ogImageUrl: row.og_image_url,
        twitterTitle: row.twitter_title,
        twitterDescription: row.twitter_description,
        twitterImageUrl: row.twitter_image_url,
        robotsIndex: row.robots_index,
        robotsFollow: row.robots_follow,
        sitemapInclude: row.sitemap_include,
        sitemapPriority: row.sitemap_priority,
        changeFrequency: row.change_frequency,
        hero: row.hero_json,
        contentSections: row.content_sections_json,
        contactDetails: row.contact_details_json,
        faqs: row.faqs_json,
        relatedServiceIds: (row.related_service_ids || []).map(Number),
        relatedLinks: row.related_links_json,
        schema: row.schema_json,
        enabledDefaultSections: row.enabled_default_sections_json,
        rejectionComment: row.rejection_comment,
    });
    // Keep stored status/ids exactly as saved.
    page.id = Number(row.id);
    page.status = row.status;
    return {
        ...page,
        pageTitle: page.title,
        metadata: {
            metaTitle: page.metaTitle,
            metaDescription: page.metaDescription,
            primaryKeyword: page.focusKeyword,
            secondaryKeywords: page.secondaryKeywords,
            canonicalUrl: page.canonicalUrl,
            openGraphTitle: page.ogTitle,
            openGraphDescription: page.ogDescription,
            openGraphImageUrl: page.ogImageUrl,
            twitterTitle: page.twitterTitle,
            twitterDescription: page.twitterDescription,
            twitterImageUrl: page.twitterImageUrl,
            featuredImageUrl: page.featuredImageUrl,
            featuredImageAlt: page.featuredImageAlt,
            indexEnabled: page.robotsIndex,
            followEnabled: page.robotsFollow,
            includeInSitemap: page.sitemapInclude,
            sitemapPriority: page.sitemapPriority,
        },
        pageSections: { ...page.enabledDefaultSections },
        schemaJson: page.schema,
        editorialFaqSchema: row.content_import_live?.faqSchema,
        createdAt: row.created_at,
        updatedAt: row.updated_at,
        publishedAt: row.published_at,
        approvedAt: row.approved_at,
        archivedAt: row.archived_at,
        createdByStaff: row.created_by_staff,
        updatedByStaff: row.updated_by_staff,
    };
}

const SORTABLE = { updated_at: 'updated_at', created_at: 'created_at', title: 'title', slug: 'slug', status: 'status', published_at: 'published_at' };

export async function listSeoPages(pool, staff, { search = '', status = '', createdBy = '', page = 1, limit = 20, sort = 'updated_at', order = 'desc' } = {}) {
    const options = new URLSearchParams({ search, status, sort, order });
    if (page != null) options.set('page', page);
    if (limit != null) options.set('limit', limit);
    const query = readListQuery(options, { sorts: SORTABLE, defaultSort: 'updated_at' });
    const perPage = query.limit;
    const canViewAll = canViewAllSeoPages(staff);
    const countParams = [];
    const scope = seoPageVisibility(staff, countParams, createdBy);
    const params = [...countParams];
    const where = [scope];
    const st = String(status || '').toUpperCase();
    if (st && !PAGE_STATUSES.includes(st)) throw new ListQueryError('Invalid status');
    if (PAGE_STATUSES.includes(st)) {
        params.push(st);
        where.push(`p.status = $${params.length}`);
    }
    const q = query.search.toLowerCase();
    if (q) {
        params.push(containsPattern(q));
        where.push(`(LOWER(p.title) LIKE $${params.length} OR LOWER(p.slug) LIKE $${params.length} OR LOWER(COALESCE(p.focus_keyword, '')) LIKE $${params.length})`);
    }
    const whereSql = `WHERE ${where.join(' AND ')}`;
    const sortCol = SORTABLE[sort] || 'updated_at';
    const dir = String(order).toLowerCase() === 'asc' ? 'ASC' : 'DESC';
    const total = (await pool.query(`SELECT COUNT(*)::int AS total FROM seo_landing_pages p ${whereSql}`, params)).rows[0]?.total || 0;
    const counts = (await pool.query(
        `SELECT COUNT(*)::int AS total,
            COUNT(*) FILTER (WHERE status = 'DRAFT')::int AS drafts,
            COUNT(*) FILTER (WHERE status = 'PENDING_APPROVAL')::int AS pending,
            COUNT(*) FILTER (WHERE status = 'PUBLISHED')::int AS published
       FROM seo_landing_pages p WHERE ${scope}`,
        countParams
    )).rows[0];
    let creators = [];
    let hardcodedSummary = null;
    if (canViewAll) {
        creators = (await pool.query(
            `SELECT s.id, s.full_name AS name, COUNT(p.id)::int AS total_pages
               FROM seo_staff s
               LEFT JOIN seo_landing_pages p ON p.created_by_staff = s.id AND p.deleted_at IS NULL
              WHERE s.deleted_at IS NULL
              GROUP BY s.id, s.full_name
              ORDER BY total_pages DESC, s.full_name ASC`
        )).rows;
        hardcodedSummary = (await pool.query(
            `SELECT COUNT(*)::int AS total_pages FROM seo_landing_pages
              WHERE deleted_at IS NULL AND created_by_staff IS NULL AND external_id LIKE 'hardcoded:%'`
        )).rows[0];
    }
    const pagination = listPagination(query.page, perPage, counts.total, total);
    const result = await pool.query(
        `SELECT p.id, p.external_id, p.slug, p.title, p.short_description, p.status, p.focus_keyword, p.meta_title, p.featured_image_url, p.featured_image_alt,
            p.og_image_url, p.hero_json,
            p.rejection_comment, p.created_at, p.updated_at, p.published_at, p.created_by_staff,
            COALESCE(s.full_name, CASE WHEN p.external_id LIKE 'hardcoded:%' THEN 'Hardcoded Page' END) AS created_by_name
       FROM seo_landing_pages p
       LEFT JOIN seo_staff s ON s.id = p.created_by_staff
       ${whereSql}
      ORDER BY p.${sortCol} ${dir} NULLS LAST, p.id DESC
      LIMIT $${params.length + 1} OFFSET $${params.length + 2}`, [...params, perPage, (pagination.page - 1) * perPage]
    );
    return {
        rows: result.rows,
        counts,
        canViewAll,
        creators,
        hardcodedSummary,
        pagination,
    };
}

export async function getSeoPageById(pool, id, staff, includeOtherAccounts = false) {
    if (!/^\d+$/.test(String(id))) return null;
    const params = [id];
    const scope = includeOtherAccounts && canViewAllSeoPages(staff)
        ? 'p.deleted_at IS NULL'
        : seoPageVisibility(staff, params);
    const result = await pool.query(`SELECT p.* FROM seo_landing_pages p WHERE p.id = $1 AND ${scope}`, params);
    return rowToSeoPage(result.rows[0]);
}

export async function getPublishedSeoPageBySlug(pool, slug) {
    const result = await pool.query(
        `SELECT * FROM seo_landing_pages WHERE slug = $1 AND status = 'PUBLISHED' AND deleted_at IS NULL LIMIT 1`, [String(slug || '').toLowerCase()]
    );
    return rowToSeoPage(result.rows[0]);
}

export async function saveSeoPageVersion(client, pageId, page, staffId, status = 'DRAFT') {
    const next = await client.query('SELECT COALESCE(MAX(version_number), 0) + 1 AS n FROM seo_landing_page_versions WHERE page_id = $1', [pageId]);
    await client.query(
        `INSERT INTO seo_landing_page_versions (page_id, version_number, snapshot_json, status, created_by_staff) VALUES ($1, $2, $3::jsonb, $4, $5)`, [pageId, next.rows[0].n, JSON.stringify(page), status, staffId || null]
    );
}

const placeholders = (n, offset = 0) => Array.from({ length: n }, (_, i) => `$${i + 1 + offset}`);

function assertValidSchemaInput(page) {
    const rawSchema = page?.schema !== undefined ? page.schema : page?.schemaJson;
    if (typeof rawSchema === 'string' && rawSchema.trim()) {
        const parsed = parseSchemaInput(rawSchema);
        if (parsed.error || !parsed.value) {
            throw httpError(`Schema must be valid JSON-LD${parsed.error ? `: ${parsed.error}` : '.'}`, 400);
        }
    }
}

/** Insert a staff draft. Status is always DRAFT. Throws pg 23505 on duplicate slug. */
export async function insertSeoPageDraft(client, page, staffId) {
    assertValidSchemaInput(page);
    const data = normalizeSeoPage(page);
    if (!data.slug) throw httpError('Slug is required.', 400);
    // Deleted pages are no longer public and must not reserve their slug.
    // Retire the old slug before inserting a replacement (also handles legacy
    // databases whose unique index was created without a partial condition).
    await client.query(
        `UPDATE seo_landing_pages
            SET slug = LEFT(slug || '-deleted-' || id::text, 180), updated_at = NOW()
          WHERE slug = $1 AND deleted_at IS NOT NULL`,
        [data.slug]
    );
    const existing = await client.query(
        `SELECT id, status FROM seo_landing_pages WHERE slug = $1 AND deleted_at IS NULL LIMIT 1`,
        [data.slug]
    );
    if (existing.rows[0]) {
        throw httpError(
            `Slug already exists: "/${data.slug}". Choose a different URL slug.`,
            409
        );
    }
    const values = pageValues(data);
    const casts = placeholders(COLUMNS.length).map((p, i) => (['hero_json', 'content_sections_json', 'contact_details_json', 'faqs_json', 'related_links_json', 'schema_json', 'enabled_default_sections_json'].includes(COLUMNS[i]) ? `${p}::jsonb` : COLUMNS[i] === 'related_service_ids' ? `${p}::bigint[]` : p));
    const result = await client.query(
        `INSERT INTO seo_landing_pages (${COLUMNS.join(', ')}, status, created_by_staff, updated_by_staff)
     VALUES (${casts.join(', ')}, 'DRAFT', $${COLUMNS.length + 1}, $${COLUMNS.length + 1}) RETURNING *`, [...values, staffId || null]
    );
    const saved = rowToSeoPage(result.rows[0]);
    await saveSeoPageVersion(client, saved.id, saved, staffId, 'DRAFT');
    return saved;
}

/** Update a page when the staff member owns it or has cross-account access. */
export async function updateSeoPageDraft(client, id, page, staffId, canManageAll = false) {
    assertValidSchemaInput(page);
    const current = await client.query('SELECT id FROM seo_landing_pages WHERE id = $1 AND ($3::boolean OR created_by_staff = $2) AND deleted_at IS NULL FOR UPDATE', [id, staffId, canManageAll]);
    if (!current.rows[0]) throw httpError('Page not found.', 404);
    const data = normalizeSeoPage(page);
    if (!data.slug) throw httpError('Slug is required.', 400);
    await client.query(
        `UPDATE seo_landing_pages
            SET slug = LEFT(slug || '-deleted-' || id::text, 180), updated_at = NOW()
          WHERE slug = $1 AND deleted_at IS NOT NULL`,
        [data.slug]
    );
    const existing = await client.query(
        `SELECT id, status FROM seo_landing_pages WHERE slug = $1 AND id <> $2 AND deleted_at IS NULL LIMIT 1`,
        [data.slug, id]
    );
    if (existing.rows[0]) {
        throw httpError(
            `Slug already exists: "/${data.slug}". Choose a different URL slug.`,
            409
        );
    }
    const values = pageValues(data);
    const sets = COLUMNS.map((column, index) => {
        const cast = ['hero_json', 'content_sections_json', 'contact_details_json', 'faqs_json', 'related_links_json', 'schema_json', 'enabled_default_sections_json'].includes(column) ? '::jsonb' : column === 'related_service_ids' ? '::bigint[]' : '';
        return `${column} = $${index + 1}${cast}`;
    });
    const result = await client.query(
        `UPDATE seo_landing_pages SET ${sets.join(', ')}, status = 'DRAFT', rejection_comment = NULL,
            content_import_revision = content_import_revision + 1,
            updated_by_staff = $${COLUMNS.length + 1}, updated_at = NOW()
      WHERE id = $${COLUMNS.length + 2} RETURNING *`, [...values, staffId || null, id]
    );
    const saved = rowToSeoPage(result.rows[0]);
    await saveSeoPageVersion(client, saved.id, saved, staffId, 'DRAFT');
    return saved;
}

export async function softDeleteSeoPage(client, id, staffId = null, canManageAll = false) {
    const result = await client.query(
        `UPDATE seo_landing_pages SET deleted_at = NOW(), status = CASE WHEN status = 'PUBLISHED' THEN 'UNPUBLISHED' ELSE status END,
            updated_by_staff = COALESCE($2, updated_by_staff), updated_at = NOW()
      WHERE id = $1 AND ($3::boolean OR created_by_staff = $2) AND deleted_at IS NULL RETURNING id, slug, status`, [id, staffId, canManageAll]
    );
    if (!result.rows[0]) throw httpError('Page not found.', 404);
    // A deleted page must not keep serving live SEO metadata.
    await client.query(`DELETE FROM seo_records WHERE entity_type = 'PAGE' AND entity_id = $1 AND page_path = $2`, [String(result.rows[0].id), seoPagePath(result.rows[0].slug)]);
    return result.rows[0];
}

export async function submitSeoPage(client, id, staff, canManageAll = false) {
    const current = await client.query('SELECT * FROM seo_landing_pages WHERE id = $1 AND ($3::boolean OR created_by_staff = $2) AND deleted_at IS NULL FOR UPDATE', [id, staff.id, canManageAll]);
    const row = current.rows[0];
    if (!row) throw httpError('Page not found.', 404);
    if (!['DRAFT', 'PENDING_APPROVAL', 'APPROVED', 'REJECTED', 'ERROR', 'UNPUBLISHED'].includes(row.status)) {
        throw httpError(`A page in ${row.status} status cannot be published.`, 409);
    }
    const validated = validateSeoPage(rowToSeoPage(row), { forSubmit: true });
    if (validated.errors.length) {
        const error = httpError(validated.errors[0], 400);
        error.errors = validated.errors;
        error.warnings = validated.warnings;
        throw error;
    }
    const duplicate = await client.query(`SELECT 1 FROM seo_landing_pages WHERE slug = $1 AND id <> $2 AND deleted_at IS NULL AND status = 'PUBLISHED'`, [row.slug, id]);
    if (duplicate.rows[0]) throw httpError('Another published page already uses this slug.', 409);
    const updated = await client.query(
        `UPDATE seo_landing_pages SET status = 'PUBLISHED', rejection_comment = NULL, updated_by_staff = $2,
          approved_at = COALESCE(approved_at, NOW()),
          published_at = COALESCE(published_at, NOW()), archived_at = NULL, updated_at = NOW() WHERE id = $1 RETURNING *`,
        [id, staff?.id || null]
    );
    const saved = rowToSeoPage(updated.rows[0]);
    await syncSeoRecordOnPublish(client, saved, null);
    await saveSeoPageVersion(client, saved.id, saved, staff?.id, 'PUBLISHED');
    return { id: saved.id, slug: saved.slug, status: saved.status, warnings: validated.warnings };
}

export function seoRecordFields(page) {
    const data = page.contentSections ? page : normalizeSeoPage(page);
    const schema = data.schema || generateAutoSchema(data);
    return {
        seoTitle: data.metaTitle || data.hero.h1 || data.title,
        metaDescription: data.metaDescription || data.shortDescription,
        focusKeyword: data.focusKeyword,
        secondaryKeywords: data.secondaryKeywords,
        slug: data.slug,
        canonicalUrl: data.canonicalUrl || `${siteUrl()}${seoPagePath(data.slug)}`,
        openGraphTitle: data.ogTitle || data.metaTitle || data.title,
        openGraphDescription: data.ogDescription || data.metaDescription,
        openGraphImage: data.ogImageUrl || data.featuredImageUrl,
        twitterTitle: data.twitterTitle || data.ogTitle || data.metaTitle,
        twitterDescription: data.twitterDescription || data.ogDescription || data.metaDescription,
        twitterImage: data.twitterImageUrl || data.ogImageUrl || data.featuredImageUrl,
        imageAltText: data.featuredImageAlt,
        robotsIndex: data.robotsIndex,
        robotsFollow: data.robotsFollow,
        schema,
    };
}

/** Writes seo_records live_fields. Only called on PUBLISH. */
export async function syncSeoRecordOnPublish(client, page, adminId) {
    const numericAdminId = Number(adminId);
    const approver = Number.isInteger(numericAdminId) && numericAdminId > 0
        ? (await client.query('SELECT id FROM users WHERE id = $1 LIMIT 1', [numericAdminId])).rows[0]?.id || null
        : null;
    await client.query(
        `INSERT INTO seo_records (entity_type, entity_id, live_fields, page_path, approved_by, published_at, updated_at)
     VALUES ('PAGE', $1, $2::jsonb, $3, $4, NOW(), NOW())
     ON CONFLICT (entity_type, entity_id) DO UPDATE
       SET live_fields = EXCLUDED.live_fields, page_path = EXCLUDED.page_path,
           approved_by = EXCLUDED.approved_by, published_at = NOW(), updated_at = NOW()`, [String(page.id), JSON.stringify(seoRecordFields(page)), seoPagePath(page.slug), approver]
    );
}

const TRANSITIONS = {
    APPROVE: { from: ['PENDING_APPROVAL'], to: 'APPROVED' },
    REJECT: { from: ['PENDING_APPROVAL', 'APPROVED'], to: 'REJECTED', comment: true },
    REQUEST_CHANGES: { from: ['PENDING_APPROVAL', 'APPROVED'], to: 'REJECTED', comment: true },
    PUBLISH: { from: ['PENDING_APPROVAL', 'APPROVED', 'UNPUBLISHED'], to: 'PUBLISHED' },
    UNPUBLISH: { from: ['PUBLISHED'], to: 'UNPUBLISHED' },
    ARCHIVE: { from: ['DRAFT', 'PENDING_APPROVAL', 'APPROVED', 'PUBLISHED', 'UNPUBLISHED', 'REJECTED', 'ERROR'], to: 'ARCHIVED' },
    RESTORE: { from: ['ARCHIVED', 'UNPUBLISHED'], to: 'DRAFT' },
};

/**
 * Admin review. Runs inside the caller's transaction. Returns { id, slug, status, action, previousStatus, auditAction }
 * so the route can call seoAudit and revalidate paths.
 */
export async function reviewSeoPage(client, id, action, admin, body = {}) {
    const rule = TRANSITIONS[String(action || '').toUpperCase()];
    if (!rule) throw httpError(`Action must be one of ${REVIEW_ACTIONS.join(', ')}.`, 400);
    const name = String(action).toUpperCase();
    if (body.scheduledAt) throw httpError('Scheduled publishing is not supported for SEO pages yet.', 400);
    const comment = text(body.comment, 2000);
    if (rule.comment && !comment) throw httpError('A comment is required when rejecting or requesting changes.', 400);
    const current = await client.query('SELECT * FROM seo_landing_pages WHERE id = $1 AND deleted_at IS NULL FOR UPDATE', [id]);
    const row = current.rows[0];
    if (!row) throw httpError('Page not found.', 404);
    if (!rule.from.includes(row.status)) throw httpError(`Cannot ${name.toLowerCase().replace('_', ' ')} a page in ${row.status} status.`, 409);

    if (name === 'PUBLISH') {
        const validated = validateSeoPage(rowToSeoPage(row), { forSubmit: true });
        if (validated.errors.length) { const e = httpError(validated.errors[0], 400);
            e.errors = validated.errors; throw e; }
        const dup = await client.query(`SELECT 1 FROM seo_landing_pages WHERE slug = $1 AND id <> $2 AND deleted_at IS NULL AND status = 'PUBLISHED'`, [row.slug, id]);
        if (dup.rows[0]) throw httpError('Another published page already uses this slug.', 409);
    }

    const sets = ['status = $2', 'updated_at = NOW()'];
    const params = [id, rule.to];
    if (name === 'APPROVE') { params.push(admin?.id ?? null);
        sets.push(`approved_by = $${params.length}`, 'approved_at = NOW()'); }
    if (rule.comment) { params.push(comment);
        sets.push(`rejection_comment = $${params.length}`); }
    if (name === 'PUBLISH') {
        params.push(admin?.id ?? null);
        sets.push(`published_by = $${params.length}`, `approved_by = COALESCE(approved_by, $${params.length})`, 'approved_at = COALESCE(approved_at, NOW())', 'published_at = NOW()', 'archived_at = NULL', 'rejection_comment = NULL');
    }
    if (name === 'ARCHIVE') sets.push('archived_at = NOW()');
    if (name === 'RESTORE') sets.push('archived_at = NULL');
    const updated = await client.query(`UPDATE seo_landing_pages SET ${sets.join(', ')} WHERE id = $1 RETURNING *`, params);
    const saved = rowToSeoPage(updated.rows[0]);

    if (name === 'PUBLISH') await syncSeoRecordOnPublish(client, saved, admin?.id);
    if (['UNPUBLISH', 'ARCHIVE'].includes(name) && row.status === 'PUBLISHED') {
        await client.query(`DELETE FROM seo_records WHERE entity_type = 'PAGE' AND entity_id = $1`, [String(saved.id)]);
    }
    await saveSeoPageVersion(client, saved.id, saved, null, rule.to);
    return { id: saved.id, slug: saved.slug, status: saved.status, previousStatus: row.status, action: name, auditAction: `SEO_PAGE_${name}`, comment: comment || null };
}

export function seoPagePublicationPaths(slug) {
    return ['/sitemap.xml', ...(slug ? [seoPagePath(slug)] : [])];
}
