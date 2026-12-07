import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { requireAdmin } from '@/lib/agent-auth';

export async function GET(req) {
  if (!requireAdmin(req)) return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 });
  try {
    const result = await pool.query(
      `SELECT c.id, c.proposed_fields, c.status, c.created_at, c.updated_at,
              r.entity_type, r.entity_id, r.live_fields,
              s.full_name AS submitted_by_name, s.login_id AS submitted_by_login
         FROM seo_changes c
         JOIN seo_records r ON r.id = c.seo_record_id
         JOIN seo_staff s ON s.id = c.created_by
        WHERE c.status = 'IN_REVIEW' ORDER BY c.updated_at ASC`
    );
    return NextResponse.json({ success: true, data: result.rows });
  } catch (error) {
    console.error('Load SEO reviews error:', error);
    const migrationMissing = error?.code === '42P01';
    return NextResponse.json(
      { success: false, error: migrationMissing ? 'SEO database migration has not been applied.' : 'Could not load SEO reviews.' },
      { status: migrationMissing ? 503 : 500 }
    );
  }
}

