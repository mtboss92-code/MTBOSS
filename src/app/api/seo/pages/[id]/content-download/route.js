import pool from '@/lib/db';
import { requireSeoStaff } from '@/lib/seo-auth';
import { getSeoPageById } from '@/lib/seo-landing-page';
import { ensureSeoEditorialSchema } from '@/lib/seo-editorial-schema';
import { originalHardcodedContent } from '@/lib/seo-hardcoded-content';
import { createCurrentContentDocument } from '@/lib/seo-current-document';
import { contentPatch } from '@/lib/seo-editorial';

export async function POST(req,{params}) {
  const staff=await requireSeoStaff(req,'seo.page.view');
  if (!staff || !staff.permissions.some(p=>['seo.page.import','seo.export'].includes(p))) return Response.json({error:'Forbidden'},{status:403});
  const {id}=await params;
  const page=await getSeoPageById(pool,id,staff,true);
  if (!page) return Response.json({error:'Page not found'},{status:404});
  try {
    await ensureSeoEditorialSchema();
    const {rows:[stored]}=await pool.query('SELECT content_import_live,content_import_draft,content_import_revision FROM seo_landing_pages WHERE id=$1',[id]);
    const body=await req.json();
    if(body.revision!==stored.content_import_revision) return Response.json({error:'This page has newer changes. Reload before downloading.'},{status:409});
    const original=await originalHardcodedContent(page);
    const current={...page,...original,...stored.content_import_live,...stored.content_import_draft};
    // Only explicitly edited fields may replace the persisted content for export.
    const edits=contentPatch(body.content || {});
    for(const key of body.fields || []) if(key in edits) current[key]=edits[key];
    const bytes=await createCurrentContentDocument(current);
    return new Response(bytes,{headers:{
      'Content-Type':'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'Content-Disposition':`attachment; filename="MTBOSS_${page.slug.replace(/[^a-z\d-]/gi,'_')}_Content_FAQs.docx"`,
      'Cache-Control':'private, no-store',
    }});
  } catch(error) {
    console.error('SEO content export failed:',error);
    return Response.json({error:'Could not export current content. Please try again.'},{status:500});
  }
}
