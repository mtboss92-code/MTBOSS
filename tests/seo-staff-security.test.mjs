import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DEFAULT_SEO_PERMISSIONS, SEO_PERMISSIONS, sanitizePermissions, sanitizeSeoFields } from '../src/lib/seo-policy.js';

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');

test('default SEO staff permissions exclude privileged operations', () => {
  for (const permission of ['seo.publish', 'seo.redirect.manage', 'seo.sitemap.regenerate', 'seo_staff.manage']) {
    assert.equal(DEFAULT_SEO_PERMISSIONS.includes(permission), false);
  }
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

test('SEO routes use status/version authentication and permission middleware', () => {
  const auth = read('src/lib/seo-auth.js');
  const records = read('src/app/api/seo/records/[id]/route.js');
  assert.match(auth, /staff\.status !== 'ACTIVE'/);
  assert.match(auth, /auth_version/);
  assert.match(records, /requireSeoStaff\(req, permission\)/);
  assert.match(read('middleware.js'), /seo-auth-token/);
});

test('approval requires admin and rejection requires a comment', () => {
  const review = read('src/app/api/admin/seo/reviews/[id]/route.js');
  assert.match(review, /requireAdmin\(req\)/);
  assert.match(review, /A rejection comment is required/);
  assert.match(review, /status='PUBLISHED'/);
});

test('SEO password-reset links store only a one-time hash', () => {
  const send = read('src/app/api/admin/seo-staff/[id]/password-reset/route.js');
  const reset = read('src/app/api/seo/auth/reset-password/route.js');
  assert.match(send, /createHash\('sha256'\)/);
  assert.match(send, /randomBytes\(32\)/);
  assert.doesNotMatch(send, /NextResponse\.json\([^)]*token/s);
  assert.match(reset, /used_at IS NULL/);
  assert.match(reset, /expires_at>NOW\(\)/);
  assert.match(reset, /auth_version=auth_version\+1/);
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

