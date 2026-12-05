import { NextResponse } from 'next/server';
import { requireSeoStaff, seoAudit } from '@/lib/seo-auth';
import { consumeRateLimit } from '@/lib/content-import';
import { BLOG_DOCUMENT_MAX_BYTES, parseBlogDocument, parsePastedBlogHtml } from '@/lib/blog-document-import';

export const runtime = 'nodejs';

function permitted(staff) {
  return staff?.permissions?.includes('seo.blog.create') || staff?.permissions?.includes('seo.blog.import') || staff?.permissions?.includes('seo.blog.edit');
}

export async function POST(req) {
  const staff = await requireSeoStaff(req);
  if (!permitted(staff)) return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 });
  const limit = consumeRateLimit(`blog-document:${staff.id}`, 20, 10 * 60 * 1000);
  if (!limit.allowed) return NextResponse.json({ success: false, error: 'Too many parsing attempts. Try again in a few minutes.' }, { status: 429 });
  try {
    const contentType = req.headers.get('content-type') || '';
    let result;
    let filename = 'pasted-content';
    if (contentType.includes('application/json')) {
      const body = await req.json();
      if (!String(body.html || '').trim()) return NextResponse.json({ success: false, error: 'Paste some blog content first.' }, { status: 400 });
      if (Buffer.byteLength(String(body.html), 'utf8') > BLOG_DOCUMENT_MAX_BYTES) return NextResponse.json({ success: false, error: 'Pasted content is too large.' }, { status: 413 });
      result = parsePastedBlogHtml(body.html);
    } else {
      const form = await req.formData();
      const file = form.get('file');
      if (!file || typeof file.arrayBuffer !== 'function') return NextResponse.json({ success: false, error: 'Choose a DOCX or PDF file.' }, { status: 400 });
      filename = String(file.name || 'blog-document').replace(/[^a-zA-Z0-9._-]/g, '_').slice(-180);
      const bytes = Buffer.from(await file.arrayBuffer());
      result = await parseBlogDocument({ filename, mime: file.type || '', bytes });
    }
    if (!result.ok) return NextResponse.json({ success: false, error: result.error }, { status: 400 });
    await seoAudit({ actorType: 'SEO_STAFF', actorId: staff.id, action: 'BLOG_CONTENT_PARSED', targetType: 'BLOG_PREVIEW', req, newValues: { source: result.source, errors: result.errors.length, warnings: result.warnings.length }, metadata: { filename } });
    return NextResponse.json({ success: true, data: result.data, review: result.review || null, rawText: result.rawText || '', validation: { errors: result.errors, warnings: result.warnings, seo: result.seo }, source: result.source });
  } catch (error) {
    console.error('Blog content parsing failed:', error);
    return NextResponse.json({ success: false, error: 'The content could not be parsed safely.' }, { status: 500 });
  }
}
