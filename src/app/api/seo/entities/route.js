import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { entityPermission } from '@/lib/seo-policy';
import { requireSeoStaff, seoAudit } from '@/lib/seo-auth';
import { ownedSeoRecord, seoRecordVisibility } from '@/lib/seo-page-access';
import { fallbackPrimaryServices, fallbackQuickServices } from '@/lib/public-fallbacks';

const SOURCES = {
  BLOG: `SELECT id::text, title AS label, slug FROM blogs ORDER BY updated_at DESC LIMIT 300`,
  PRODUCT: `SELECT id::text, name AS label, product_url_slug AS slug FROM supplier_materials WHERE COALESCE(is_deleted, FALSE) = FALSE ORDER BY updated_at DESC LIMIT 300`,
};

const KNOWN_SEO_CITIES = [
  'Moradabad', 'Bareilly', 'Meerut', 'Rampur', 'Noida', 'Ghaziabad', 'Delhi',
  'Haldwani', 'Rudrapur', 'Amroha', 'Sambhal', 'Chandausi', 'Bijnor', 'Gajraula',
  'Lucknow', 'Dehradun', 'Haridwar', 'Aligarh', 'Agra', 'Muzaffarnagar',
];

function extractCityMatches(textValue, knownList) {
  const hay = String(textValue || '').toLowerCase();
  if (!hay) return [];
  return knownList.filter((city) => {
    const token = city.toLowerCase();
    return new RegExp(`(^|[^a-z])${token.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}([^a-z]|$)`, 'i').test(hay);
  });
}

async function loadAllServicesAndCities() {
  let primaryRows = [];
  try {
    const res = await pool.query(
      `SELECT id::text, title AS label, slug, description, COALESCE(cities, '{}') AS cities
         FROM primary_services
        ORDER BY COALESCE(sort_order, 0) ASC, id ASC`
    );
    primaryRows = res.rows;
  } catch {
    try {
      const res = await pool.query(
        `SELECT id::text, title AS label, slug, description FROM primary_services ORDER BY id ASC`
      );
      primaryRows = res.rows.map((r) => ({ ...r, cities: [] }));
    } catch {
      primaryRows = [];
    }
  }
  if (!primaryRows.length) {
    primaryRows = fallbackPrimaryServices.map((s) => ({
      id: String(s.id),
      label: s.title,
      slug: s.slug,
      description: s.description || '',
      cities: [],
      kind: 'primary',
      href: `https://www.mtboss.in/Services/all/${s.slug}`,
    }));
  } else {
    primaryRows = primaryRows.map((s) => ({
      ...s,
      kind: 'primary',
      href: `https://www.mtboss.in/Services/all/${s.slug}`,
    }));
  }

  let quickRows = [];
  try {
    const res = await pool.query(
      `SELECT id::text, label, slug, description, COALESCE(cities, '{}') AS cities
         FROM quick_services
        ORDER BY id ASC`
    );
    quickRows = res.rows;
  } catch {
    quickRows = [];
  }
  if (!quickRows.length) {
    quickRows = fallbackQuickServices.map((s) => ({
      id: String(s.id),
      label: s.label,
      slug: s.slug,
      description: s.description || '',
      cities: [],
      kind: 'quick',
      href: `https://www.mtboss.in/quick/${s.slug}`,
    }));
  } else {
    quickRows = quickRows.map((s) => ({
      ...s,
      kind: 'quick',
      href: `https://www.mtboss.in/quick/${s.slug}`,
    }));
  }

  let managedCities = [];
  try {
    const res = await pool.query(
      `SELECT name FROM cities WHERE COALESCE(is_active, TRUE) = TRUE ORDER BY sort_order ASC, name ASC`
    );
    managedCities = res.rows.map((r) => String(r.name || '').trim()).filter(Boolean);
  } catch {
    managedCities = [];
  }

  const candidateCities = [...new Set([...managedCities, ...KNOWN_SEO_CITIES])];

  let cityPages = [];
  try {
    const res = await pool.query(
      `SELECT id::text, title AS label, slug, focus_keyword, short_description AS description
         FROM seo_landing_pages
        WHERE deleted_at IS NULL AND status = 'PUBLISHED'
        ORDER BY updated_at DESC
        LIMIT 800`
    );
    cityPages = res.rows.map((row) => ({
      id: row.id,
      label: row.label || row.slug,
      slug: row.slug,
      description: row.description || row.focus_keyword || '',
      focusKeyword: row.focus_keyword || '',
      cities: extractCityMatches(`${row.label || ''} ${row.slug || ''} ${row.focus_keyword || ''}`, candidateCities),
      kind: 'seo-page',
      href: `https://www.mtboss.in/${row.slug}`,
    }));
  } catch {
    cityPages = [];
  }

  const discoveredCities = new Set(managedCities);
  for (const item of [...primaryRows, ...quickRows, ...cityPages]) {
    for (const c of item.cities || []) {
      if (c) discoveredCities.add(String(c).trim());
    }
  }
  const cities = [...discoveredCities].sort((a, b) => a.localeCompare(b));

  return { data: primaryRows, quickServices: quickRows, cityPages, cities };
}

export async function GET(req) {
  const type = String(new URL(req.url).searchParams.get('type') || 'PAGE').toUpperCase();
  const staff = await requireSeoStaff(req, entityPermission(type, 'view'));
  if (!staff) return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 });
  if (type === 'PAGE') {
    const params = [];
    const scope = seoRecordVisibility(staff, params);
    const result = await pool.query(
      `SELECT entity_id AS id, COALESCE(live_fields->>'label', entity_id) AS label, entity_id AS slug
         FROM seo_records r WHERE entity_type = 'PAGE' AND ${scope} ORDER BY updated_at DESC`, params
    );
    return NextResponse.json({ success: true, data: result.rows });
  }
  if (type === 'SERVICE') {
    const payload = await loadAllServicesAndCities();
    return NextResponse.json({ success: true, ...payload });
  }
  if (!SOURCES[type]) return NextResponse.json({ success: false, error: 'Unsupported entity type.' }, { status: 400 });
  try {
    const result = await pool.query(SOURCES[type]);
    return NextResponse.json({ success: true, data: result.rows });
  } catch {
    return NextResponse.json({ success: true, data: [] });
  }
}

export async function POST(req) {
  const body = await req.json().catch(() => ({}));
  const type = String(body.entityType || '').toUpperCase();
  const staff = await requireSeoStaff(req, entityPermission(type, 'edit'));
  if (!staff) return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 });
  const entityId = String(body.entityId || '').trim();
  if (!entityId) return NextResponse.json({ success: false, error: 'Entity ID is required.' }, { status: 400 });
  // Page records are created when the page is published. Opening an existing
  // page must never upsert or return a different creator's metadata.
  if (type === 'PAGE') {
    const record = await pool.query(
      `SELECT r.* FROM seo_records r WHERE r.entity_type = 'PAGE' AND r.entity_id = $1 AND ${ownedSeoRecord('$2')}`,
      [entityId, staff.id]
    );
    if (!record.rowCount) return NextResponse.json({ success: false, error: 'SEO record not found.' }, { status: 404 });
    await seoAudit({ actorType: 'SEO_STAFF', actorId: staff.id, action: 'SEO_RECORD_OPENED', targetType: type, targetId: entityId, req });
    return NextResponse.json({ success: true, data: record.rows[0] });
  }
  const result = await pool.query(
    `INSERT INTO seo_records (entity_type, entity_id, live_fields, created_by, updated_by)
     VALUES ($1,$2,$3::jsonb,$4,$4)
     ON CONFLICT (entity_type, entity_id) DO UPDATE SET updated_at = seo_records.updated_at
     RETURNING *`, [type, entityId, JSON.stringify({ label: body.label || entityId }), staff.id]
  );
  await seoAudit({ actorType: 'SEO_STAFF', actorId: staff.id, action: 'SEO_RECORD_OPENED', targetType: type, targetId: entityId, req });
  return NextResponse.json({ success: true, data: result.rows[0] });
}

