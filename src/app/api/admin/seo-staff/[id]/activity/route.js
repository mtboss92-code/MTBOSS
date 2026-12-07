import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { requireAdmin } from '@/lib/agent-auth';

export async function GET(req, { params }) {
  if (!requireAdmin(req)) return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 });
  const { id } = await params;
  const result = await pool.query(
    `SELECT id, action, target_type, target_id, ip_address, old_values, new_values, metadata, created_at
       FROM seo_audit_logs WHERE actor_type = 'SEO_STAFF' AND actor_id = $1
       ORDER BY created_at DESC LIMIT 200`, [id]
  );
  return NextResponse.json({ success: true, data: result.rows });
}

