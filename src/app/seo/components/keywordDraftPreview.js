'use server';
import { cookies, headers } from 'next/headers';
import pool from '@/lib/db';
import { requireSeoStaff } from '@/lib/seo-auth';
import { getSeoPageById } from '@/lib/seo-landing-page';
import { mergeEditorial } from '@/lib/seo-editorial';

const templates = [
  slug => import(`@/app/(bareilly_keywords)/${slug}/page.jsx`),
  slug => import(`@/app/(moradabad_keywords)/${slug}/page.jsx`),
  slug => import(`@/app/(meerut_keywords)/${slug}/page.jsx`),
  slug => import(`@/app/(rampur_keywords)/${slug}/page.jsx`),
];

export async function keywordDraftPreview(id, input) {
  const staff = await requireSeoStaff({headers:await headers(), cookies:await cookies()},'seo.page.view');
  if (!staff) throw new Error('Sign in to preview this page.');
  const page = await getSeoPageById(pool,id,staff,true);
  const slug = page?.externalId?.match(/^hardcoded:\/([a-z\d-]+)$/i)?.[1];
  if (!slug) throw new Error('Unknown keyword page.');
  for (const load of templates) {
    let mod;
    try { mod = await load(slug); } catch (error) { if (error.code !== 'MODULE_NOT_FOUND') throw error; continue; }
    return mod.default({editorialPreview:mergeEditorial(page,input || {})});
  }
  throw new Error('Original page template unavailable.');
}
