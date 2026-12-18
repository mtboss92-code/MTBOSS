import { canViewAllSeoPages, hasSeoPermission } from './seo-policy.js';

// Bind the authenticated creator before applying search, pagination or export filters.
// The optional creator filter can only narrow the scope granted by the admin.
export function seoPageVisibility(staff, params, createdBy = '') {
  if (!staff?.id || !hasSeoPermission(staff, 'seo.page.view')) return 'FALSE';
  const creator = canViewAllSeoPages(staff) ? String(createdBy || '').trim() : String(staff.id);
  if (!creator) return 'p.deleted_at IS NULL';
  if (creator === 'hardcoded') return "p.deleted_at IS NULL AND p.created_by_staff IS NULL AND p.external_id LIKE 'hardcoded:%'";
  if (!/^\d+$/.test(creator)) return 'FALSE';
  params.push(creator);
  return `p.deleted_at IS NULL AND p.created_by_staff = $${params.length}`;
}

// Published landing pages store their ID in seo_records.entity_id, and the
// original creator on the page. Older standalone SEO records use created_by.
export function ownedSeoRecord(actorParam) {
  return `(r.entity_type <> 'PAGE' OR COALESCE(
    (SELECT p.deleted_at IS NULL AND p.created_by_staff IS NOT NULL AND p.created_by_staff = ${actorParam}
       FROM seo_landing_pages p WHERE p.id::text = r.entity_id),
    r.created_by = ${actorParam}
  ))`;
}

export function seoRecordVisibility(staff, params) {
  if (!staff?.id || !hasSeoPermission(staff, 'seo.page.view')) return "r.entity_type <> 'PAGE'";
  if (canViewAllSeoPages(staff)) return 'TRUE';
  params.push(staff.id);
  return ownedSeoRecord(`$${params.length}`);
}
