import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DEFAULT_SEO_PERMISSIONS, effectiveSeoPermissions, SEO_PERMISSIONS, canViewAllSeoPages, ownsSeoPage, sanitizePermissions, sanitizeSeoFields } from '../src/lib/seo-policy.js';

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');

test('all-account page viewing is opt-in, requires page access and never transfers ownership', () => {
  const staff = { id: '13', permissions: DEFAULT_SEO_PERMISSIONS };
  assert.equal(canViewAllSeoPages(staff), false);
  staff.permissions = sanitizePermissions(['seo.page.view_all', 'seo.export', 'seo_staff.manage']);
  assert.equal(canViewAllSeoPages(staff), false);
  staff.permissions = sanitizePermissions([...staff.permissions, 'seo.page.view']);
  assert.equal(canViewAllSeoPages(staff), true);
  assert.equal(ownsSeoPage(staff, 13), true);
  assert.equal(ownsSeoPage(staff, '14'), false);
  assert.equal(ownsSeoPage(staff, null), false);
  staff.permissions = sanitizePermissions(['seo.page.view', 'seo.page.edit', 'seo.publish']);
  assert.equal(canViewAllSeoPages(staff), false);
});

test('all staff receive standard access while view-all stays opt-in', () => {
  assert.equal(DEFAULT_SEO_PERMISSIONS.includes('seo.publish'), true);
  for (const permission of ['seo.redirect.manage', 'seo.sitemap.regenerate', 'seo_staff.manage']) {
    assert.equal(DEFAULT_SEO_PERMISSIONS.includes(permission), true);
  }
  assert.deepEqual(effectiveSeoPermissions([]), DEFAULT_SEO_PERMISSIONS);
  assert.equal(effectiveSeoPermissions(['seo.page.view_all']).includes('seo.page.view_all'), true);
  assert.equal(effectiveSeoPermissions([]).includes('seo.page.view_all'), false);
  for (const permission of ['seo.product.view', 'seo.product.edit', 'seo.service.view', 'seo.service.edit']) {
    assert.equal(SEO_PERMISSIONS.includes(permission), false);
    assert.equal(DEFAULT_SEO_PERMISSIONS.includes(permission), false);
  }
});

test('SEO workspace removes obsolete entity navigation and loads real overview data', () => {
  const layout = read('src/app/seo/layout.jsx');
  const dashboard = read('src/app/seo/dashboard/page.jsx');
  const overview = read('src/app/api/seo/overview/route.js');
  for (const label of ['Page SEO', 'Blog SEO', 'Product SEO', 'Service SEO']) assert.doesNotMatch(layout, new RegExp(`'${label}'`));
  assert.match(dashboard, /fetch\('\/api\/seo\/overview'\)/);
  assert.match(dashboard, /overview\.counts\.seoPages/);
  assert.match(overview, /FROM seo_landing_pages/);
  assert.match(overview, /FROM blogs/);
  assert.match(overview, /requireSeoStaff\(req, 'seo\.dashboard\.view'\)/);
});

test('unknown and non-SEO permissions are discarded', () => {
  assert.deepEqual(sanitizePermissions(['seo.page.view', 'admin.users.manage', 'seo.page.view']), ['seo.page.view']);
  assert.ok(SEO_PERMISSIONS.every((permission) => permission.startsWith('seo.') || permission === 'seo_staff.manage'));
});

test('field sanitizer blocks content and permission-specific SEO fields', () => {
  const safe = sanitizeSeoFields({ seoTitle: 'Allowed', content: 'Secret edit', imageAltText: 'Alt', schema: '{}' }, []);
  assert.deepEqual(safe, { seoTitle: 'Allowed' });
  const elevated = sanitizeSeoFields({ imageAltText: 'Alt', schema: '{}' }, ['seo.image_alt.edit', 'seo.schema.edit']);
  assert.deepEqual(elevated, { imageAltText: 'Alt', schema: '{}' });
});

test('SEO passwords are hashed and never returned by management endpoints', () => {
  const source = read('src/app/api/admin/seo-staff/route.js');
  assert.match(source, /bcrypt\.hash\(password, 12\)/);
  assert.doesNotMatch(source, /password:\s*password/);
  assert.match(source, /password_hash:\s*_passwordHash/);
  assert.doesNotMatch(source, /user_email_exists|login_matches_user_email/);
});

test('SEO staff admin supports partial edits and searchable combined work', () => {
  const updateRoute = read('src/app/api/admin/seo-staff/[id]/route.js');
  const pageReviewsRoute = read('src/app/api/admin/seo-pages/reviews/route.js');
  const admin = read('src/app/components/seo/SeoStaffAdmin.jsx');
  assert.match(updateRoute, /Object\.prototype\.hasOwnProperty\.call\(body, 'email'\)/);
  assert.match(updateRoute, /if \(fullName\) add\('full_name'/);
  assert.match(updateRoute, /if \(body\.permissions != null\) add\('permissions'/);
  assert.match(admin, /Create SEO account/);
  assert.match(admin, /SEO Staff Members/);
  assert.match(admin, /SEO & Blog Work/);
  assert.match(admin, /Search SEO pages or blogs/);
  assert.match(admin, /Other SEO/);
  assert.match(admin, /const WORK_PAGE_SIZE = 20/);
  assert.match(admin, /useState\('PAGE'\)/);
  assert.match(admin, /paginatedWork\.map/);
  assert.match(admin, />Previous</);
  assert.match(admin, />Next</);
  assert.match(admin, /workspaceView === 'STAFF'/);
  assert.match(admin, /Search staff name, login or email/);
  assert.match(admin, /tabIndex=\{0\}/);
  assert.match(admin, /Back to SEO staff/);
  assert.match(admin, /role="dialog"/);
  assert.match(admin, /aria-modal="true"/);
  assert.match(admin, /Show new password/);
  assert.match(admin, /Set new password/);
  assert.doesNotMatch(pageReviewsRoute, /LIMIT 100/);
  assert.match(pageReviewsRoute, /WHERE p\.deleted_at IS NULL\s+ORDER BY p\.updated_at DESC/);
});

test('SEO routes use status/version authentication and permission middleware', () => {
  const auth = read('src/lib/seo-auth.js');
  const login = read('src/app/api/seo/auth/login/route.js');
  const records = read('src/app/api/seo/records/[id]/route.js');
  assert.match(auth, /staff\.status !== 'ACTIVE'/);
  assert.match(auth, /auth_version/);
  assert.match(records, /requireSeoStaff\(req, permission\)/);
  assert.match(login, /failed_login_attempts = \$2::integer/);
  assert.match(login, /make_interval\(mins => \$4::integer\)/);
  assert.match(read('middleware.js'), /seo-auth-token/);
});

test('approval requires admin and rejection requires a comment', () => {
  const review = read('src/app/api/admin/seo/reviews/[id]/route.js');
  assert.match(review, /requireAdmin\(req\)/);
  assert.match(review, /A rejection comment is required/);
  assert.match(review, /status='PUBLISHED'/);
});

test('SEO staff passwords can only be changed by an administrator', () => {
  const update = read('src/app/api/admin/seo-staff/[id]/route.js');
  const create = read('src/app/api/admin/seo-staff/route.js');
  const change = read('src/app/api/seo/auth/change-password/route.js');
  const reset = read('src/app/api/seo/auth/reset-password/route.js');
  assert.match(update, /bcrypt\.hash\(password, 12\)/);
  assert.match(update, /must_change_password = FALSE/);
  assert.match(create, /false, admin\.id/);
  assert.match(change, /Only an administrator can change/);
  assert.match(reset, /Only an administrator can reset/);
});

test('blog and SEO document imports use the editable full review workspace', () => {
  const blogEditor = read('src/app/seo/components/BlogEditor.jsx');
  const pageImport = read('src/app/seo/components/ImportSeoPageModal.jsx');
  const newPage = read('src/app/seo/pages/new/page.jsx');
  for (const source of [blogEditor, pageImport]) {
    assert.match(source, /document-review-summary/);
    assert.match(source, /SEO & Metadata/);
    assert.match(source, /Hero Banner/);
    assert.match(source, /Sections/);
    assert.match(source, /FAQs/);
    assert.match(source, /Unmapped/);
    assert.match(source, /Preview Template/);
    assert.match(source, /Save Draft/);
  }
  assert.match(newPage, /sessionStorage\.getItem\(IMPORT_KEY\)/);
  assert.match(pageImport, /onOpenEditor/);
});

test('SEO and blog listings share resilient thumbnails and real hardcoded-page images', () => {
  const thumbnail = read('src/app/seo/components/ContentThumbnail.jsx');
  const pages = read('src/app/seo/pages/page.jsx');
  const blogs = read('src/app/seo/blogs/page.jsx');
  const backfill = read('database/backfill-hardcoded-seo-pages.mjs');
  assert.match(thumbnail, /normalizeContentImageUrl/);
  assert.match(thumbnail, /onError=\{\(\) => setFailedUrl\(imageUrl\)\}/);
  assert.match(pages, /ContentThumbnail/);
  assert.match(blogs, /ContentThumbnail/);
  assert.match(pages, /className="content-actions"/);
  assert.match(blogs, /className="content-actions"/);
  assert.match(pages, /from 'lucide-react'/);
  assert.match(blogs, /from 'lucide-react'/);
  assert.match(pages, /<Eye aria-hidden="true"/);
  assert.match(pages, /<Pencil aria-hidden="true"/);
  assert.match(pages, /target="_blank"/);
  assert.match(pages, /hardcoded:\//);
  assert.match(pages, /\/seo-page-preview\//);
  assert.doesNotMatch(pages, /SeoPageLivePreview/);
  assert.doesNotMatch(pages, /content-archive-action/);
  assert.doesNotMatch(blogs, /content-archive-action/);
  assert.doesNotMatch(pages, /Archive SEO page/);
  assert.doesNotMatch(blogs, /Archive blog/);
  assert.match(backfill, /function bannerImage/);
  assert.match(backfill, /featured_image_url: featuredImage/);
});

test('SEO page view opens a standalone full-content preview', () => {
  const preview = read('src/app/seo-page-preview/[id]/page.jsx');
  const layout = read('src/app/seo-page-preview/layout.js');
  assert.match(preview, /SeoLandingPageTemplate/);
  assert.match(preview, /fetch\(`\/api\/seo\/pages\/\$\{encodeURIComponent\(id\)\}`/);
  assert.match(preview, /Edit page/);
  assert.match(layout, /index: false/);
});

test('SEO page and blog exports support date-filtered Title and URL CSV downloads', () => {
  const modal = read('src/app/seo/components/ExportContentModal.jsx');
  const route = read('src/app/api/seo/exports/route.js');
  const pages = read('src/app/seo/pages/page.jsx');
  const blogs = read('src/app/seo/blogs/page.jsx');
  assert.match(modal, /From Date \(Start\)/);
  assert.match(modal, /Last 7 Days/);
  assert.match(modal, /Clear Dates \(All \{label\}\)/);
  assert.match(modal, /Download CSV Sheet/);
  assert.match(modal, /format: 'csv'/);
  assert.match(route, /Title,URL/);
  assert.match(route, /FROM seo_landing_pages p/);
  assert.match(route, /FROM blogs b/);
  assert.match(route, /dateFilter\(searchParams/);
  assert.match(pages, /<ExportContentModal type="seo"/);
  assert.match(blogs, /<ExportContentModal type="blog"/);
});

test('blog and SEO editor tabs isolate global button styling and highlight only the active step', () => {
  const layout = read('src/app/seo/layout.jsx');
  const css = read('src/app/seo/seo.css');
  const blogEditor = read('src/app/seo/components/BlogEditor.jsx');
  const pageEditor = read('src/app/seo/components/SeoPageWizard.jsx');
  assert.match(layout, /seo-shell seo-dashboard-shell/);
  assert.match(css, /\.cms-wizard-tabs button\{[^}]*background:#fff/);
  assert.match(css, /\.cms-wizard-tabs button\.on[^}]*\{background:#1677ff;color:#fff\}/);
  assert.match(blogEditor, /TAB_ICONS/);
  assert.match(pageEditor, /TAB_ICONS/);
  assert.match(blogEditor, /aria-current=\{tab === index \? 'step'/);
  assert.match(pageEditor, /aria-current=\{tab === index \? 'step'/);
});

test('SEO page editor uses the padded, recoverable and responsive editor layout', () => {
  const editor = read('src/app/seo/components/SeoPageWizard.jsx');
  const blogEditor = read('src/app/seo/components/BlogEditor.jsx');
  const sectionBuilder = read('src/app/seo/components/ContentSectionBuilder.jsx');
  const newPage = read('src/app/seo/pages/new/page.jsx');
  const editPage = read('src/app/seo/pages/[id]/page.jsx');
  const css = read('src/app/seo/content-manager.css');
  assert.match(newPage, /seo-content seo-editor-page/);
  assert.match(editPage, /seo-content seo-editor-page/);
  assert.match(editor, /cms-editor-head seo-page-editor-head/);
  assert.match(editor, /Unsaved local draft found/);
  assert.match(editor, /cms-editor-card seo-form/);
  assert.match(editor, /Public path:/);
  assert.match(editor, /<ContentSectionBuilder/);
  assert.match(blogEditor, /<ContentSectionBuilder/);
  assert.match(sectionBuilder, /function ContentRichTextEditor/);
  assert.match(sectionBuilder, /HEADING_LEVELS = \[1, 2, 3, 4, 5, 6\]/);
  assert.match(sectionBuilder, /Section Display Layout Type/);
  assert.match(sectionBuilder, /Strikethrough/);
  assert.match(sectionBuilder, /AlignJustify/);
  assert.match(sectionBuilder, /HTML view/);
  assert.match(sectionBuilder, /Add Another Content Section/);
  assert.match(editor, /cms-faq seo-page-faq/);
  assert.match(css, /\.seo-draft-banner/);
  assert.match(css, /\.seo-page-wizard-footer/);
  assert.match(css, /\.content-builder-card/);
  assert.match(css, /\.content-builder-add/);
});

test('production build applies and verifies the complete SEO schema first', () => {
  const pkg = JSON.parse(read('package.json'));
  const runner = read('database/migrate-production.mjs');
  assert.equal(pkg.scripts.prebuild, 'npm run migrate:production');
  assert.equal(pkg.scripts['migrate:production'], 'node database/migrate-production.mjs');
  assert.match(runner, /connectWithRetry\(\{\s*maxAttempts:\s*3\s*\}\)/);
  assert.match(runner, /retrying full migration/);
  assert.match(runner, /pg_advisory_lock/);
  assert.match(runner, /app_schema_migrations/);
  assert.match(runner, /20261203_seo_staff_portal/);
  assert.match(runner, /20261204_blog_seo_content_import/);
  assert.match(runner, /20261204_seo_landing_pages/);
  assert.match(runner, /verifySchema/);
});

