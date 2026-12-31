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
    let original=await originalHardcodedContent(page);
    // Some legacy SEO records point at a hard-coded public route without the
    // hardcoded: external-id marker. Use that same selected path as a fallback.
    if (!Object.keys(original).length && page.slug) {
      try { original=await originalHardcodedContent({...page,externalId:`hardcoded:/${page.slug}`}); } catch { original={}; }
    }
    const current={...page,...original};
    for (const key of ['contentSections','faqs']) if (Array.isArray(page[key]) && page[key].length) current[key]=page[key];
    // Empty local/editorial values should not hide content that already exists
    // on the page (notably for hard-coded pages and first-time imports).
    for (const source of [stored.content_import_live,stored.content_import_draft]) {
      if (!source) continue;
      for (const key of ['contentSections','faqs']) if (Array.isArray(source[key]) && source[key].length) current[key]=source[key];
      if (source.contactDetails && Object.values(source.contactDetails).some(value=>String(value||'').trim())) {
        current.contactDetails={...current.contactDetails,...source.contactDetails};
      }
    }
    // Only explicitly edited fields may replace the persisted content for export.
    const edits=contentPatch(body.content || {});
    for(const key of body.fields || []) {
      if (Array.isArray(edits[key]) && edits[key].length) current[key]=edits[key];
      else if (key==='contactDetails' && edits.contactDetails) current.contactDetails={...current.contactDetails,...edits.contactDetails};
    }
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
