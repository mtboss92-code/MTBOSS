import { NextResponse } from 'next/server';
import { requireSeoStaff, seoAudit } from '@/lib/seo-auth';
import { consumeRateLimit } from '@/lib/content-import';
import {
  SEO_PAGE_DOCUMENT_MAX_BYTES, parsePastedSeoPageText, parseSeoPageDocument,
} from '@/lib/seo-page-document-import';

export async function POST(req) {
  const staff = await requireSeoStaff(req, 'seo.page.import');
  if (!staff) return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 });
  const rate = consumeRateLimit(`seo-page-parse:${staff.id}`);
  if (!rate.allowed) return NextResponse.json({ success: false, error: 'Too many imports. Please wait and try again.' }, { status: 429 });

  const contentType = req.headers.get('content-type') || '';
  try {
    if (contentType.includes('application/json')) {
      const body = await req.json();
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
    const bytes = new Uint8Array(await file.arrayBuffer());
    if (bytes.byteLength > SEO_PAGE_DOCUMENT_MAX_BYTES) {
      return NextResponse.json({ success: false, error: 'File is too large.' }, { status: 400 });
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
