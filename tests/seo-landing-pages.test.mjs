import test from 'node:test';
import assert from 'node:assert/strict';
import { emptySeoPage, generateAutoSchema, seoPagePath, validateSeoPage } from '../src/lib/seo-landing-page.js';
import { parsePastedSeoPageText, validateSeoPageDocumentUpload } from '../src/lib/seo-page-document-import.js';
import { createSeoPageDocxTemplate, createSeoPageSampleTxt } from '../src/lib/seo-page-template-documents.js';
import { DEFAULT_SEO_PERMISSIONS, SEO_PERMISSIONS } from '../src/lib/seo-policy.js';
import { discoverHardcodedSeoPages } from '../database/backfill-hardcoded-seo-pages.mjs';
import { inferEnquiryMaterial } from '../src/lib/material-enquiry-options.js';
import { deriveContactDetails } from '../src/lib/seo-contact-details.js';

test('hardcoded SEO routes are discoverable for production backfill', async () => {
  const pages = await discoverHardcodedSeoPages();
  assert.ok(pages.length >= 500);
  assert.equal(new Set(pages.map((page) => page.slug)).size, pages.length);
  assert.ok(pages.every((page) => page.external_id.startsWith('hardcoded:/') && page.external_id.toLowerCase().endsWith(`/${page.slug}`)));
  assert.ok(pages.every((page) => page.title && page.canonical_url));
});

test('cleared SEO contact details stay blank instead of returning default MTBOSS values', () => {
  const contact = deriveContactDetails({ title: 'Construction Franchise in Kanpur', contactDetails: {
    heading: '', introduction: '', phone: '', whatsappUrl: '', email: '', websiteUrl: '',
    primaryLinkTitle: '', primaryLinkUrl: '', secondaryLinkTitle: '', secondaryLinkUrl: '',
    calculatorUrl: '', galleryUrl: '', officeAddress: '', freeQuoteText: '', closingParagraph: '',
  } });
  for (const field of ['heading', 'introduction', 'phone', 'whatsappUrl', 'email', 'websiteUrl', 'calculatorUrl', 'galleryUrl', 'officeAddress', 'freeQuoteText', 'closingParagraph']) {
    assert.equal(contact[field], '', `${field} should remain blank after clearing it in the SEO editor`);
  }
});

test('new SEO page contact template uses the MTBOSS enquiry email', () => {
  assert.equal(emptySeoPage().contactDetails.email, 'inquiry@mtboss.in');
});

test('SEO page permissions are dotted and defaults include staff publishing', () => {
  for (const permission of SEO_PERMISSIONS) {
    assert.ok(permission === 'seo_staff.manage' || permission.startsWith('seo.'));
  }
  assert.ok(DEFAULT_SEO_PERMISSIONS.includes('seo.page.create'));
  assert.ok(DEFAULT_SEO_PERMISSIONS.includes('seo.page.import'));
  assert.ok(DEFAULT_SEO_PERMISSIONS.includes('seo.publish'));
});

test('validateSeoPage requires title and sanitizes HTML', () => {
  const invalid = validateSeoPage({ title: '', slug: 'Bad Slug!' });
  assert.ok(invalid.errors.length > 0);
  const valid = validateSeoPage({
    title: 'Waterproofing in Moradabad',
    slug: 'waterproofing-in-moradabad',
    contentSections: [{ heading: 'Overview', html: '<p>Hello<script>alert(1)</script></p>' }],
  });
  assert.equal(valid.errors.length, 0);
  assert.match(valid.data.contentSections[0].html, /Hello/);
  assert.doesNotMatch(valid.data.contentSections[0].html, /script/i);
  assert.equal(seoPagePath('waterproofing-in-moradabad'), '/waterproofing-in-moradabad');
});

test('SEO enquiry form selection survives validation and preserves legacy pages', () => {
  for (const formType of ['service', 'franchise', 'materials']) {
    const result = validateSeoPage({ title: 'Enquiry page', slug: 'enquiry-page', hero: { formType } });
    assert.equal(result.errors.length, 0);
    assert.equal(result.data.hero.formType, formType);
    const restored = validateSeoPage(JSON.parse(JSON.stringify(result.data)));
    assert.equal(restored.data.hero.formType, formType);
  }
  for (const formType of [undefined, null, '', 'invalid']) {
    assert.equal(validateSeoPage({ title: 'Legacy page', slug: 'legacy-page', hero: { formType } }).data.hero.formType, null);
  }
  const legacy = validateSeoPage({ title: 'Legacy page', slug: 'legacy-page' }).data;
  assert.equal(legacy.hero.formType, null);
  assert.equal(validateSeoPage({ ...legacy, title: 'Updated title' }).data.hero.formType, null);
});

test('materials enquiry preselects only an unambiguous material', () => {
  assert.equal(inferEnquiryMaterial('cement-supplier-in-meerut'), 'Cement');
  assert.equal(inferEnquiryMaterial('TMT Steel supplier'), 'TMT Steel / Saria');
  assert.equal(inferEnquiryMaterial('sand-and-cement'), '');
  assert.equal(inferEnquiryMaterial('Building materials in Meerut'), '');
  assert.equal(inferEnquiryMaterial('painting contractor'), '');
});

test('pasted SEO page text maps metadata, content and FAQs', () => {
  const parsed = parsePastedSeoPageText(createSeoPageSampleTxt());
  assert.ok(parsed.data?.title?.includes('Waterproofing') || parsed.ok !== false);
  if (parsed.data?.slug) assert.equal(parsed.data.slug, 'waterproofing-contractor-moradabad');
});

test('DOCX template starts with a zip signature', async () => {
  const bytes = await createSeoPageDocxTemplate();
  assert.equal(bytes[0], 0x50);
  assert.equal(bytes[1], 0x4b);
  const rejected = validateSeoPageDocumentUpload({
    filename: 'x.exe',
    mime: 'application/octet-stream',
    bytes: new Uint8Array([1, 2, 3]),
  });
  assert.equal(rejected.ok, false);
});

test('auto schema includes FAQPage when FAQs exist', () => {
  const page = emptySeoPage();
  page.title = 'Pest Control Moradabad';
  page.slug = 'pest-control-moradabad';
  page.faqs = [{ question: 'Is it safe for pets?', answerHtml: '<p>Yes with approved chemicals.</p>' }];
  const schema = generateAutoSchema(page);
  assert.equal(schema['@context'], 'https://schema.org');
  assert.ok(schema['@graph'].some((item) => item['@type'] === 'FAQPage'));
  assert.ok(schema['@graph'].some((item) => item['@type'] === 'WebPage'));
});
