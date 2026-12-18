export const SEO_PERMISSIONS = Object.freeze([
  'seo.dashboard.view',
  'seo.page.view',
  'seo.page.view_all',
  'seo.page.edit',
  'seo.page.create',
  'seo.page.import',
  'seo.page.submit',
  'seo.page.delete',
  'seo.blog.view',
  'seo.blog.create',
  'seo.blog.edit',
  'seo.blog.import',
  'seo.blog.submit',
  'seo.keyword.view',
  'seo.keyword.edit',
  'seo.import',
  'seo.submit',
  'seo.image_alt.edit',
  'seo.schema.edit',
  'seo.redirect.view',
  'seo.redirect.manage',
  'seo.sitemap.view',
  'seo.sitemap.regenerate',
  'seo.audit.view',
  'seo.export',
  'seo.publish',
  'seo_staff.manage',
]);

export const CONTENT_PERMISSIONS = Object.freeze({
  SEO_PAGE_VIEW: 'seo.page.view',
  SEO_PAGE_VIEW_ALL: 'seo.page.view_all',
  SEO_PAGE_EDIT: 'seo.page.edit',
  SEO_PAGE_CREATE: 'seo.page.create',
  SEO_PAGE_IMPORT: 'seo.page.import',
  SEO_PAGE_SUBMIT: 'seo.page.submit',
  SEO_PAGE_DELETE: 'seo.page.delete',
  BLOG_VIEW: 'seo.blog.view',
  BLOG_CREATE: 'seo.blog.create',
  BLOG_EDIT: 'seo.blog.edit',
  BLOG_IMPORT: 'seo.blog.import',
  BLOG_SUBMIT: 'seo.blog.submit',
  SEO_IMPORT: 'seo.import',
  SEO_SUBMIT: 'seo.submit',
});

export const DEFAULT_SEO_PERMISSIONS = Object.freeze([
  'seo.dashboard.view',
  'seo.page.view',
  'seo.page.edit',
  'seo.page.create',
  'seo.page.import',
  'seo.page.submit',
  'seo.page.delete',
  'seo.blog.view',
  'seo.blog.create',
  'seo.blog.edit',
  'seo.blog.import',
  'seo.blog.submit',
  'seo.keyword.view',
  'seo.keyword.edit',
  'seo.import',
  'seo.submit',
  'seo.export',
  'seo.image_alt.edit',
  'seo.schema.edit',
  'seo.redirect.view',
  'seo.sitemap.view',
  'seo.audit.view',
  'seo.publish',
]);

export const SEO_FIELDS = Object.freeze([
  'seoTitle', 'metaDescription', 'focusKeyword', 'secondaryKeywords', 'slug',
  'canonicalUrl', 'openGraphTitle', 'openGraphDescription', 'openGraphImage',
  'twitterTitle', 'twitterDescription', 'twitterImage', 'imageAltText',
  'robotsIndex', 'robotsFollow', 'schema', 'internalLinkSuggestions',
]);

const ENTITY_PERMISSION = Object.freeze({
  PAGE: 'seo.page', BLOG: 'seo.blog', IMAGE: 'seo.image_alt',
});

export function sanitizePermissions(input) {
  const requested = Array.isArray(input) ? input : [];
  return [...new Set(requested.filter((item) => SEO_PERMISSIONS.includes(item)))];
}

export function hasSeoPermission(user, permission) {
  return Array.isArray(user?.permissions) && user.permissions.includes(permission);
}

export function canViewAllSeoPages(staff) {
  return hasSeoPermission(staff, CONTENT_PERMISSIONS.SEO_PAGE_VIEW)
    && hasSeoPermission(staff, CONTENT_PERMISSIONS.SEO_PAGE_VIEW_ALL);
}

export function ownsSeoPage(staff, creatorId) {
  return !!staff?.id && creatorId != null && String(staff.id) === String(creatorId);
}

export function entityPermission(entityType, operation = 'view') {
  const prefix = ENTITY_PERMISSION[String(entityType || '').toUpperCase()];
  return prefix ? `${prefix}.${operation}` : null;
}

export function sanitizeSeoFields(input, permissions = []) {
  const source = input && typeof input === 'object' && !Array.isArray(input) ? input : {};
  const allowed = {};
  for (const field of SEO_FIELDS) {
    if (!(field in source)) continue;
    if (field === 'imageAltText' && !permissions.includes('seo.image_alt.edit')) continue;
    if (field === 'schema' && !permissions.includes('seo.schema.edit')) continue;
    allowed[field] = source[field];
  }
  return allowed;
}

