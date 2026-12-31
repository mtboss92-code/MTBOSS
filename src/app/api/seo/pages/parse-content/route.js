import { NextResponse } from 'next/server';
import { requireSeoStaff, seoAudit } from '@/lib/seo-auth';
import { parseEditorialFile } from '@/lib/seo-editorial-parser';
import {
  SEO_PAGE_DOCUMENT_MAX_BYTES, parsePastedSeoPageText, parseSeoPageDocument,
} from '@/lib/seo-page-document-import';

export async function POST(req) {
  const staff = await requireSeoStaff(req, 'seo.page.import');
  if (!staff) return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 });
  const contentType = req.headers.get('content-type') || '';
  try {
    if (contentType.includes('application/json')) {
      const body = await req.json();
      if (body.scope === 'content') {
        const text = String(body.text || body.content || '');
        if (!text.trim()) return NextResponse.json({ ok: false, error: 'Paste some content first.' }, { status: 400 });
        if (Buffer.byteLength(text, 'utf8') > SEO_PAGE_DOCUMENT_MAX_BYTES) return NextResponse.json({ ok: false, error: 'Pasted content is too large.' }, { status: 400 });
        const { contentPatch } = await import('@/lib/seo-editorial');
        const { linesToHtml, narrativeSeoPage, labelledSeoPage } = await import('@/lib/seo-page-document-import');
        const { data: parsed, warnings = [] } = /(?:^|\n)\s*URL\s*:/im.test(text) && /(?:^|\n)\s*H1\s*:/im.test(text)
          ? narrativeSeoPage(text) : labelledSeoPage(text);
        const data = contentPatch({ contentSections: parsed.contentSections || [], faqs: parsed.faqs || [], contactDetails: parsed.contactDetails || {} });
        // Free-form pasted articles often separate headings with blank lines.
        // The existing parser preserves those paragraphs and list markers.
        return NextResponse.json({ ok: true, source: 'paste', data, warnings: [] });
      }
      const parsed = parsePastedSeoPageText(body.text || body.content || '');
      if (!parsed.ok && parsed.errors?.length) {
        return NextResponse.json({ success: false, ...parsed }, { status: 400 });
      }
      await seoAudit({
        actorType: 'SEO_STAFF', actorId: staff.id, action: 'SEO_PAGE_DOCUMENT_PARSED',
        targetType: 'SEO_LANDING_PAGE', targetId: 'paste', req, newValues: { source: 'paste' },
      });
      return NextResponse.json({ success: true, ...parsed });
    }

    const form = await req.formData();
    const file = form.get('file');
    if (!file || typeof file === 'string') {
      return NextResponse.json({ success: false, error: 'Choose a .docx or .txt file to import.' }, { status: 400 });
    }
    if (file.size > SEO_PAGE_DOCUMENT_MAX_BYTES) {
      return NextResponse.json({ success: false, error: 'File is too large.' }, { status: 400 });
    }
    const bytes = new Uint8Array(await file.arrayBuffer());
    if (form.get('scope') === 'content') {
      const parsed = await parseEditorialFile({ filename: file.name, mime: file.type, bytes });
      return NextResponse.json(parsed, { status: parsed.ok ? 200 : 400 });
    }
    const parsed = await parseSeoPageDocument({ filename: file.name, mime: file.type, bytes });
    if (!parsed.ok && parsed.errors?.length) {
      return NextResponse.json({ success: false, ...parsed }, { status: 400 });
    }
    await seoAudit({
      actorType: 'SEO_STAFF', actorId: staff.id, action: 'SEO_PAGE_DOCUMENT_PARSED',
      targetType: 'SEO_LANDING_PAGE', targetId: file.name, req, newValues: { source: parsed.source },
    });
    return NextResponse.json({ success: true, ...parsed });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message || 'Could not parse the document.' }, { status: 500 });
  }
}
