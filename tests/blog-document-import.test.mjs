import test from 'node:test';
import assert from 'node:assert/strict';
import { createBlogDocxTemplate, createBlogPdfGuide } from '../src/lib/blog-template-documents.js';
import { parseBlogDocument, parsePastedBlogHtml, parseStructuredBlogText, validateBlogDocumentUpload } from '../src/lib/blog-document-import.js';

test('generated Word template has a valid DOCX signature and can be parsed', async() => {
    const bytes = await createBlogDocxTemplate();
    assert.equal(bytes.subarray(0, 2).toString(), 'PK');
    const parsed = await parseBlogDocument({ filename: 'template.docx', mime: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', bytes });
    assert.equal(parsed.ok, true);
    assert.ok(parsed.errors.includes('Blog Title was not mapped.'));
    assert.equal(parsed.data.title, '');
});

test('generated PDF guide has a valid signature and is parsed as review-only content', async() => {
    const bytes = await createBlogPdfGuide();
    assert.equal(bytes.subarray(0, 5).toString(), '%PDF-');
    const parsed = await parseBlogDocument({ filename: 'guide.pdf', mime: 'application/pdf', bytes });
    assert.equal(parsed.ok, true);
    assert.ok(parsed.warnings.some((warning) => warning.includes('best-effort')));
});

test('pasted HTML is sanitized and mapped to structured content', () => {
    const parsed = parsePastedBlogHtml('<h1>Safe title</h1><p>Hello <strong>world</strong><script>alert(1)</script></p><h2>Details</h2><ul><li>One</li><li>Two</li></ul>');
    assert.equal(parsed.ok, true);
    assert.equal(parsed.sanitizedHtml.includes('<script'), false);
    assert.ok(parsed.data.sections.length >= 1);
});

test('upload validator rejects extension/signature mismatches and oversized documents', () => {
    assert.equal(validateBlogDocumentUpload({ filename: 'attack.docx', mime: 'application/octet-stream', bytes: Buffer.from('MZ executable') }).ok, false);
    assert.equal(validateBlogDocumentUpload({ filename: '../attack.exe', mime: 'application/octet-stream', bytes: Buffer.from('MZ') }).ok, false);
    assert.equal(validateBlogDocumentUpload({ filename: 'huge.pdf', mime: 'application/pdf', bytes: Buffer.concat([Buffer.from('%PDF-'), Buffer.alloc(11 * 1024 * 1024)]) }).ok, false);
});

test('TXT and Markdown templates map metadata without leaking labels or formatting markers', async() => {
    const source = `BLOG BASIC INFORMATION
Blog Title: Best Architect in Moradabad
URL Slug - best-architect-in-moradabad
Author
Dev SEO Manager
Category: Construction Guide

SEO INFORMATION
Meta Title: Best Architect in Moradabad | MTBoss
Meta Description: Trusted planning, architecture and construction guidance in Moradabad from MTBoss.
Primary Keyword: best architect in moradabad

BLOG CONTENT
Introduction:
Build confidently with [Firm Name].

## Why Choose MTBoss?
This is a **complete paragraph** that continues
on the next source line without becoming a new block.

- Experienced team
- Quality material
1. Plan the work
2. Build transparently

FAQ Question: How does consultation work?
FAQ Answer: Book a call and share your project requirements.`;
    const parsedText = parseStructuredBlogText(source);
    assert.equal(parsedText.data.title, 'Best Architect in Moradabad');
    assert.equal(parsedText.data.slug, 'best-architect-in-moradabad');
    assert.equal(parsedText.data.faqs.length, 1);
    assert.ok(parsedText.placeholders.includes('[Firm Name]'));
    const serialized = JSON.stringify(parsedText.data.sections);
    assert.equal(serialized.includes('Blog Title:'), false);
    assert.equal(serialized.includes('**'), false);
    assert.ok(parsedText.stats.lists >= 2);

    const uploaded = await parseBlogDocument({ filename: 'blog.txt', mime: 'text/plain', bytes: Buffer.from(source) });
    assert.equal(uploaded.ok, true);
    assert.equal(uploaded.data.title, 'Best Architect in Moradabad');
});

test('placeholder-like generic template prompts are removed while real unresolved placeholders are reported', () => {
    const parsed = parseStructuredBlogText('Blog Title:\n[Enter value]\nBLOG CONTENT\nParagraph:\n[Enter content]\nParagraph: Call [Phone Number] today.');
    assert.equal(parsed.data.title, undefined);
    assert.equal(JSON.stringify(parsed.data.sections).includes('[Enter content]'), false);
    assert.deepEqual(parsed.placeholders, ['[Phone Number]']);
});