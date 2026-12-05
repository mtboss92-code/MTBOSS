import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { requireAdmin } from '@/lib/agent-auth';
import { seoAudit } from '@/lib/seo-auth';

export async function PATCH(req, { params }) {
  const admin = requireAdmin(req);
  if (!admin) return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 });
  const { id } = await params;
  const body = await req.json().catch(() => ({}));
  const action = String(body.action || '').toUpperCase();
  if (!['APPROVE', 'REJECT'].includes(action)) return NextResponse.json({ success: false, error: 'Invalid review action.' }, { status: 400 });
  if (action === 'REJECT' && !String(body.comment || '').trim()) return NextResponse.json({ success: false, error: 'A rejection comment is required.' }, { status: 400 });
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const current = await client.query(
      `SELECT c.*, r.entity_type, r.entity_id, r.live_fields FROM seo_changes c
        JOIN seo_records r ON r.id = c.seo_record_id WHERE c.id = $1 AND c.status = 'IN_REVIEW' FOR UPDATE`, [id]
    );
    const change = current.rows[0];
    if (!change) { await client.query('ROLLBACK'); return NextResponse.json({ success: false, error: 'Review item not found.' }, { status: 404 }); }
    if (action === 'REJECT') {
      await client.query(`UPDATE seo_changes SET status='REJECTED', rejection_comment=$2, reviewed_by=$3, reviewed_at=NOW(), updated_at=NOW() WHERE id=$1`, [id, String(body.comment).trim(), admin.id]);
    } else {
      await client.query(`UPDATE seo_records SET live_fields=$2::jsonb, approved_by=$3, updated_at=NOW(), published_at=NOW() WHERE id=$1`, [change.seo_record_id, JSON.stringify(change.proposed_fields), admin.id]);
      await client.query(`UPDATE seo_changes SET status='PUBLISHED', reviewed_by=$2, approved_by=$2, reviewed_at=NOW(), published_at=NOW(), updated_at=NOW() WHERE id=$1`, [id, admin.id]);
    }
    await client.query('COMMIT');
    await seoAudit({ actorType: 'ADMIN', actorId: admin.id, action: action === 'REJECT' ? 'SEO_CHANGE_REJECTED' : 'SEO_CHANGE_APPROVED', targetType: change.entity_type, targetId: change.entity_id, req, oldValues: change.live_fields, newValues: change.proposed_fields, metadata: { comment: body.comment || null } });
    return NextResponse.json({ success: true, status: action === 'REJECT' ? 'REJECTED' : 'PUBLISHED' });
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('SEO review error:', error);
    return NextResponse.json({ success: false, error: 'Could not complete review.' }, { status: 500 });
  } finally { client.release(); }
}

