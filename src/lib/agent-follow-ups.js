import pool from '@/lib/db';
import { ensureFollowUpSchema } from '@/lib/agent-follow-up-schema';
import { ensureAgentNotificationsSchema } from '@/lib/agent-notifications';
import { sendBrandedEmail } from '@/lib/email';
import { escapeEmail } from '@/lib/follow-up-utils';

const due = `l.follow_up_date IS NOT NULL AND l.follow_up_completed_at IS NULL
  AND l.status NOT IN ('Converted', 'Lost') AND COALESCE(l.lead_stage, 'New') NOT IN ('Final', 'Lost')
  AND (l.follow_up_date + TIME '09:00') AT TIME ZONE 'Asia/Kolkata' <= NOW()
  AND a.status = 'Approved' AND a.login_enabled = TRUE`;

export async function runFollowUpReminders({ leadId = null, origin } = {}) {
  await ensureFollowUpSchema();
  await ensureAgentNotificationsSchema();
  // Persist all dashboard notifications first, independently of SMTP availability.
  await pool.query(`WITH eligible AS (
    SELECT l.* FROM agent_leads l JOIN agents a ON a.id = l.agent_id
    WHERE ${due} AND ($1::integer IS NULL OR l.id = $1) FOR UPDATE OF l
  ) INSERT INTO agent_notifications
    (agent_id, type, title, message, entity_type, entity_id, dedupe_key, metadata)
    SELECT l.agent_id, 'follow_up_reminder', 'Lead follow-up reminder',
      'Follow up with ' || l.client_name || ' (due ' || l.follow_up_date::text || ').',
      'lead', l.id, 'follow-up-' || l.id || '-' || l.follow_up_version,
      jsonb_build_object('follow_up_date', l.follow_up_date, 'href', '/agent/dashboard?tab=leads&leadId=' || l.id)
    FROM eligible l WHERE TRUE
    ON CONFLICT (agent_id, dedupe_key) WHERE dedupe_key IS NOT NULL DO NOTHING`, [leadId]);
  await pool.query(`WITH eligible AS (
    SELECT l.* FROM agent_leads l JOIN agents a ON a.id = l.agent_id
    WHERE ${due} AND ($1::integer IS NULL OR l.id = $1) FOR UPDATE OF l
  ) INSERT INTO agent_follow_up_deliveries (lead_id, version, agent_id)
    SELECT l.id, l.follow_up_version, l.agent_id FROM eligible l WHERE TRUE ON CONFLICT DO NOTHING`, [leadId]);

  const deadline = Date.now() + 40000;
  let sent = 0;
  let failed = 0;
  while (Date.now() < deadline) {
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      const result = await client.query(`SELECT l.*, a.email, d.version FROM agent_leads l
        JOIN agents a ON a.id = l.agent_id
        JOIN agent_follow_up_deliveries d ON d.lead_id = l.id AND d.version = l.follow_up_version AND d.agent_id = l.agent_id
        WHERE ${due} AND d.email_sent_at IS NULL AND d.next_attempt_at <= NOW()
          AND ($1::integer IS NULL OR l.id = $1)
        ORDER BY d.next_attempt_at, l.id LIMIT 1 FOR UPDATE OF l, d SKIP LOCKED`, [leadId]);
      const lead = result.rows[0];
      if (!lead) { await client.query('COMMIT'); break; }
      try {
        if (!origin || !lead.email) throw new Error('Missing app origin or agent email');
        const href = `${origin}/agent/dashboard?tab=leads&leadId=${lead.id}`;
        const info = await sendBrandedEmail({
          to: lead.email,
          subject: `Follow-up reminder: ${lead.client_name}`,
          html: `<p>Please follow up with <strong>${escapeEmail(lead.client_name)}</strong>.</p>
            <p>Date: ${escapeEmail(lead.follow_up_date)} (IST)<br>Phone: ${escapeEmail(lead.client_phone)}<br>
            Requirement: ${escapeEmail(lead.client_requirement || lead.service_type || '')}</p>
            <p><a href="${escapeEmail(href)}">View Lead</a></p>`,
        });
        if (!info) throw new Error('SMTP is not configured');
        await client.query(`UPDATE agent_follow_up_deliveries SET email_sent_at = NOW(), attempts = attempts + 1
          WHERE lead_id = $1 AND version = $2`, [lead.id, lead.version]);
        sent++;
      } catch {
        await client.query(`UPDATE agent_follow_up_deliveries SET attempts = attempts + 1,
          next_attempt_at = NOW() + INTERVAL '15 minutes' WHERE lead_id = $1 AND version = $2`, [lead.id, lead.version]);
        failed++;
      }
      await client.query('COMMIT');
    } catch (error) {
      await client.query('ROLLBACK').catch(() => {});
      throw error;
    } finally { client.release(); }
  }
  return { sent, failed };
}
