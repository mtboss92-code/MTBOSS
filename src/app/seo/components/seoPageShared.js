import { DEFAULT_SEO_IMAGE } from '@/lib/seo-landing-page';
import { DEFAULT_CONTACT_DETAILS, deriveContactDetails } from '@/lib/seo-contact-details';

export const uid = (p = 'id') => `${p}-${Math.random().toString(36).slice(2, 9)}${Date.now().toString(36).slice(-3)}`;

export const STATUS_META = {
  DRAFT: ['Draft', 'grey'],
  PENDING_APPROVAL: ['Pending Approval', 'orange'],
  CHANGES_REQUESTED: ['Changes Requested', 'amber'],
  APPROVED: ['Approved', 'blue'],
  SCHEDULED: ['Scheduled', 'blue'],
  PUBLISHED: ['Published', 'green'],
  REJECTED: ['Rejected', 'red'],
  ARCHIVED: ['Archived', 'dark'],
  VALIDATION_FAILED: ['Validation Failed', 'red'],
};
export const STATUS_OPTIONS = Object.keys(STATUS_META);

export function statusMeta(status) {
  const key = String(status || 'DRAFT').toUpperCase();
  return STATUS_META[key] || [key.replace(/_/g, ' '), 'grey'];
}

export function slugify(value = '') {
  return String(value).toLowerCase().trim().replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 120);
}

export function emptyHero() {
  return { badge: '', h1: '', subtitle: '', description: '', imageUrl: DEFAULT_SEO_IMAGE, imageAlt: '', backgroundColor: '#0b1629', primaryCtaText: 'Get Free Quote', primaryCtaHref: '#enquiry', secondaryCtaText: '', secondaryCtaHref: '', phone: '', theme: 'blue', stats: [] };
}

export function emptySection() {
  return { id: uid('sec'), heading: 'New Section Heading', headingLevel: 1, anchorId: 'new-section-heading', layout: 'text', html: '', imageUrl: '', imageAlt: '', imagePosition: 'right', ctaText: '', ctaHref: '', background: '' };
}

export function emptyFaq() { return { id: uid('faq'), question: '', answerHtml: '' }; }

export function emptyPage() {
  return {
    title: '', slug: '', shortDescription: '', status: 'DRAFT',
    metaTitle: '', metaDescription: '', focusKeyword: '', secondaryKeywords: '',
    canonicalUrl: '', ogTitle: '', ogDescription: '', ogImageUrl: DEFAULT_SEO_IMAGE, twitterTitle: '', twitterDescription: '', twitterImageUrl: DEFAULT_SEO_IMAGE,
    robotsIndex: true, robotsFollow: true, sitemapInclude: true, sitemapPriority: 0.7, changeFrequency: 'monthly',
    featuredImageUrl: DEFAULT_SEO_IMAGE, featuredImageAlt: '',
    hero: { ...emptyHero(), formType: 'service' }, contentSections: [emptySection()], contactDetails: { ...DEFAULT_CONTACT_DETAILS }, faqs: [], relatedServiceIds: [], relatedLinks: [], manualServices: [], schemaJson: null,
    showQuickHomeServices: true, showConstructionServices: true, showFreePlanningTool: true, showFooter: true,
    showFinalCTA: true,
    enabledDefaultSections: { quickHomeServices: true, constructionServices: true, freePlanningTool: true, finalCTA: true, footer: true },
  };
}

/** Merge any (possibly partial / mapped) object over defaults and make arrays safe. */
export function normalizePage(input) {
  const base = emptyPage();
  const src = input && typeof input === 'object' ? input : {};
  const page = { ...base, ...src, hero: { ...base.hero, ...(src.hero || {}) } };
  page.hero.formType = ['service', 'franchise', 'materials'].includes(src.hero?.formType) ? src.hero.formType : null;
  page.contactDetails = deriveContactDetails({ primaryKeyword: page.focusKeyword, title: page.title, h1: page.hero.h1, slug: page.slug, contactDetails: { ...base.contactDetails, ...(src.contactDetails || {}) } });
  page.featuredImageUrl = page.featuredImageUrl || DEFAULT_SEO_IMAGE;
  page.ogImageUrl = page.ogImageUrl || DEFAULT_SEO_IMAGE;
  page.twitterImageUrl = page.twitterImageUrl || DEFAULT_SEO_IMAGE;
  page.hero.imageUrl = page.hero.imageUrl || DEFAULT_SEO_IMAGE;
  if (!String(page.canonicalUrl || '').trim() && page.slug) page.canonicalUrl = `https://www.MTBOSS.in/${slugify(page.slug)}`;
  page.hero.imageAlt = page.hero.h1 || page.title || '';
  page.hero.stats = Array.isArray(page.hero.stats) ? page.hero.stats : [];
  page.contentSections = (Array.isArray(src.contentSections) ? src.contentSections : base.contentSections).map((s) => ({ ...emptySection(), ...s, id: s.id || uid('sec') }));
  page.faqs = (Array.isArray(src.faqs) ? src.faqs : []).map((f) => ({ ...emptyFaq(), ...f, id: f.id || uid('faq') }));
  page.relatedServiceIds = Array.isArray(src.relatedServiceIds) ? src.relatedServiceIds.map(Number).filter(Number.isFinite) : [];
  page.relatedLinks = Array.isArray(src.relatedLinks) ? src.relatedLinks : [];
  const rawManual = Array.isArray(src.manualServices)
    ? src.manualServices
    : (Array.isArray(src.enabledDefaultSections?.manualServices) ? src.enabledDefaultSections.manualServices : []);
  page.manualServices = rawManual.map((s) => ({
    id: s?.id || uid('msvc'),
    title: String(s?.title || ''),
    href: String(s?.href || s?.url || ''),
    description: String(s?.description || ''),
  }));
  page.enabledDefaultSections = {
    quickHomeServices: page.showQuickHomeServices !== false,
    constructionServices: page.showConstructionServices !== false,
    freePlanningTool: page.showFreePlanningTool !== false,
    finalCTA: page.showFinalCTA !== false,
    footer: page.showFooter !== false,
    ...(src.enabledDefaultSections || {}),
    manualServices: page.manualServices,
  };
  page.showQuickHomeServices = page.enabledDefaultSections.quickHomeServices !== false;
  page.showConstructionServices = page.enabledDefaultSections.constructionServices !== false;
  page.showFreePlanningTool = page.enabledDefaultSections.freePlanningTool !== false;
  page.showFinalCTA = page.enabledDefaultSections.finalCTA !== false;
  page.showFooter = page.enabledDefaultSections.footer !== false;
  if (Array.isArray(page.secondaryKeywords)) page.secondaryKeywords = page.secondaryKeywords.join(', ');
  return page;
}

export function stripSchemaScriptTags(raw) {
  return String(raw || '')
    .trim()
    .replace(/^<script\b[^>]*type=["']?application\/ld\+json["']?[^>]*>/i, '')
    .replace(/^<script\b[^>]*>/i, '')
    .replace(/<\/script>\s*$/i, '')
    .trim();
}

export function parseSchemaText(raw) {
  if (raw === null || raw === undefined) return { value: null, error: '' };
  if (typeof raw === 'object') return { value: raw, error: '' };
  const cleaned = stripSchemaScriptTags(raw);
  if (!cleaned) return { value: null, error: '' };
  try {
    const parsed = JSON.parse(cleaned);
    if (!parsed || typeof parsed !== 'object') {
      return { value: null, error: 'Schema must be a JSON-LD object or array.' };
    }
    return { value: parsed, error: '' };
  } catch (error) {
    return { value: null, error: error?.message || 'Invalid JSON' };
  }
}

/** Prepare payload for API. */
export function toPayload(page) {
  const out = { ...page, hero: { ...page.hero, imageAlt: page.hero.h1 || page.title || '' }, showFooter: true, relatedServiceIds: [], enabledDefaultSections: { ...page.enabledDefaultSections, footer: true, constructionServices: page.showConstructionServices !== false } };
  out.secondaryKeywords = String(page.secondaryKeywords || '').split(',').map((s) => s.trim()).filter(Boolean);
  out.manualServices = Array.isArray(page.manualServices) ? page.manualServices : [];
  out.enabledDefaultSections = {
    ...(page.enabledDefaultSections || {}),
    manualServices: out.manualServices,
  };
  const rawSchema = out.schemaJson ?? out.schema;
  if (typeof rawSchema === 'string') {
    const parsed = parseSchemaText(rawSchema);
    if (!stripSchemaScriptTags(rawSchema)) {
      out.schemaJson = null;
      out.schema = null;
    } else if (parsed.value) {
      out.schemaJson = parsed.value;
      out.schema = parsed.value;
    } else {
      out.schemaJson = stripSchemaScriptTags(rawSchema);
      out.schema = out.schemaJson;
    }
  } else {
    out.schema = rawSchema || null;
    out.schemaJson = rawSchema || null;
  }
  return out;
}

export function schemaToText(schema) {
  if (schema == null || schema === '') return '';
  if (typeof schema === 'string') return schema;
  try { return JSON.stringify(schema, null, 2); } catch { return ''; }
}

export async function readJson(response) {
  const text = await response.text();
  if (!text.trim()) return { success: false, error: `Empty response (${response.status}).` };
  try { return JSON.parse(text); } catch { return { success: false, error: `Invalid response (${response.status}).` }; }
}

export function formatDate(value) {
  if (!value) return '—';
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? '—' : d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}

export const IMPORT_KEY = 'mtboss-seo-page-import';
