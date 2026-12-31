import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import pool from '@/lib/db';
import { requireSeoStaff, seoAudit } from '@/lib/seo-auth';
import { ownsSeoPage, canViewAllSeoPages } from '@/lib/seo-policy';
import { rowToSeoPage, saveSeoPageVersion } from '@/lib/seo-landing-page';
import { mergeEditorial } from '@/lib/seo-editorial';
import { ensureSeoEditorialSchema } from '@/lib/seo-editorial-schema';
import { originalHardcodedContent } from '@/lib/seo-hardcoded-content';

export async function POST(req, {params}) {
  const {id} = await params;
  const body = await req.json();
  const {action} = body;
  const publishing = action === 'publish' || action === 'rollback';
  const staff = await requireSeoStaff(req, publishing ? 'seo.page.submit' : 'seo.page.edit');
  if (!staff?.permissions.includes('seo.page.edit')) return Response.json({error:'Forbidden'}, {status:403});
  if (!['draft','publish','rollback'].includes(action)) return Response.json({error:'Unknown action'}, {status:400});
  const client = await pool.connect();
  try {
    await ensureSeoEditorialSchema();
    await client.query('BEGIN');
    const {rows:[row]} = await client.query('SELECT * FROM seo_landing_pages WHERE id=$1 AND deleted_at IS NULL FOR UPDATE',[id]);
    const fail = (message,status) => { throw Object.assign(new Error(message),{status}); };
    if (!row || !(ownsSeoPage(staff,row.created_by_staff) || canViewAllSeoPages(staff))) fail('Page unavailable',404);
    if (row.content_import_revision !== body.revision) fail('The content has changed. Reload the editor before continuing.',409);
    const hard = row.external_id?.startsWith('hardcoded:/');
    const page = rowToSeoPage(row);
    const current = hard ? {...await originalHardcodedContent(page),...row.content_import_live} : page;
    let changes;
    if (action === 'rollback') {
      if (!row.content_import_previous) fail('No previous published content is available.',409);
      changes = row.content_import_previous;
    } else {
      changes = mergeEditorial({...current,...row.content_import_draft},body.patch || {});
      if (!Object.keys(changes).length) fail('Select content, FAQs or Contact Details.',400);
      for (const [key,items] of Object.entries(changes)) {
        if (Array.isArray(items) && !items.length && !body.confirmEmpty?.includes(key)) fail('Confirm replacing the empty section.',400);
      }
    }
    const json = JSON.stringify;
    if (action === 'draft') {
      await client.query('UPDATE seo_landing_pages SET content_import_draft=$2,content_import_revision=content_import_revision+1 WHERE id=$1',[id,json(changes)]);
    } else {
      const previous = hard ? row.content_import_live || {} : Object.fromEntries(Object.keys(changes).map(k => [k,current[k]]));
      const live = hard && action === 'rollback' ? changes : {...row.content_import_live,...changes};
      if (!hard && changes.faqs) live.faqSchema = row.content_import_live?.faqSchema ?? Boolean(page.faqs.length || JSON.stringify(page.schema || {}).includes('FAQPage'));
      await saveSeoPageVersion(client,id,{...page,...current},staff.id,row.status);
      await client.query(`UPDATE seo_landing_pages SET content_import_previous=$2,content_import_live=$3,
        content_sections_json=COALESCE($4::jsonb,content_sections_json), faqs_json=COALESCE($5::jsonb,faqs_json),
        contact_details_json=COALESCE($6::jsonb,contact_details_json),
        content_import_draft=NULL,content_import_revision=content_import_revision+1,updated_at=NOW() WHERE id=$1`,
        [id,json(previous),json(live),!hard && changes.contentSections ? json(changes.contentSections):null,!hard && changes.faqs ? json(changes.faqs):null,!hard && changes.contactDetails ? json(changes.contactDetails):null]);
    }
    await client.query('COMMIT');
    if (publishing) revalidatePath(hard ? row.external_id.slice(10) : '/' + row.slug);
    await seoAudit({actorType:'SEO_STAFF',actorId:staff.id,action:'SEO_CONTENT_'+action.toUpperCase(),targetType:'SEO_LANDING_PAGE',targetId:String(id),req,newValues:{fields:Object.keys(changes)}});
    return NextResponse.json({success:true,revision:body.revision+1});
  } catch (error) {
    await client.query('ROLLBACK');
    return NextResponse.json({error:error.status ? error.message : 'Could not store content changes.'},{status:error.status||500});
  } finally {client.release();}
}
