import { NextResponse } from 'next/server';
import { requireSeoStaff, seoAudit } from '@/lib/seo-auth';
import { consumeRateLimit } from '@/lib/content-import';
import { parseImportFile } from '@/lib/parse-upload';
import { createImportPreview, presentImport } from '@/lib/import-service';
import { ensureBlogSchema } from '@/lib/blog-schema';

const TYPES = new Set(['blog', 'seo', 'keyword', 'redirect']);

function canImport(staff, type) {
  if (!staff) return false;
  return type === 'blog' ? staff.permissions.includes('seo.blog.import') : staff.permissions.includes('seo.import');
}

export async function POST(req) {
  const type = String(new URL(req.url).searchParams.get('type') || 'blog').toLowerCase();
  if (!TYPES.has(type)) return NextResponse.json({ success: false, error: 'Unknown import type.' }, { status: 400 });
  const staff = await requireSeoStaff(req);
  if (!canImport(staff, type)) return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 });
  const limit = consumeRateLimit(`import:${staff.id}`);
  if (!limit.allowed) return NextResponse.json({ success: false, error: 'Too many imports. Try again in a few minutes.' }, { status: 429 });
  try {
    await ensureBlogSchema();
    const form = await req.formData();
    const file = form.get('file');
    if (!file || typeof file.arrayBuffer !== 'function') return NextResponse.json({ success: false, error: 'Choose a template file to upload.' }, { status: 400 });
    const bytes = Buffer.from(await file.arrayBuffer());
    const parsed = parseImportFile({ filename: file.name || 'upload', mime: file.type || '', bytes, type });
    if (!parsed.ok) return NextResponse.json({ success: false, error: parsed.error }, { status: 400 });
    if (!parsed.records.length) {
      return NextResponse.json({ success: true, data: null, message: parsed.skippedExamples ? 'The example row was ignored. Add your own rows before importing.' : 'The file has no records.' }, { status: 200 });
    }
    const created = await createImportPreview({ type, filename: file.name || 'upload', records: parsed.records, actorId: staff.id });
    await seoAudit({ actorType: 'SEO_STAFF', actorId: staff.id, action: 'CONTENT_IMPORT_VALIDATED', targetType: 'CONTENT_IMPORT', targetId: created.import.id, req, newValues: { type, rows: created.rows.length }, metadata: { filename: file.name || '', skippedExamples: parsed.skippedExamples } });
    return NextResponse.json({ success: true, data: presentImport(created.import, created.rows), skippedExamples: parsed.skippedExamples });
  } catch (error) {
    console.error('Content import upload failed:', error);
    return NextResponse.json({ success: false, error: 'The file could not be validated.' }, { status: 500 });
  }
}
