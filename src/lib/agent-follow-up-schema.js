import pool from '@/lib/db';
import { createInitializationGuard } from '@/lib/api-utils';
export const ensureFollowUpSchema = createInitializationGuard(async () => {
  const check = await pool.query("SELECT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'agent_follow_up_delete') AS ready");
  if (check.rows[0]?.ready) return;
  await pool.query(`ALTER TABLE agent_leads ADD COLUMN IF NOT EXISTS follow_up_completed_at TIMESTAMPTZ;
ALTER TABLE agent_leads ADD COLUMN IF NOT EXISTS follow_up_notes TEXT;
ALTER TABLE agent_leads ADD COLUMN IF NOT EXISTS follow_up_version INTEGER NOT NULL DEFAULT 1;
CREATE TABLE IF NOT EXISTS agent_follow_up_deliveries (
  lead_id INTEGER NOT NULL REFERENCES agent_leads(id) ON DELETE CASCADE,
  version INTEGER NOT NULL,
  agent_id INTEGER NOT NULL REFERENCES agents(id) ON DELETE CASCADE,
  email_sent_at TIMESTAMPTZ,
  next_attempt_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  attempts INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (lead_id, version)
);
CREATE INDEX IF NOT EXISTS agent_leads_follow_up_due_idx ON agent_leads(follow_up_date)
  WHERE follow_up_completed_at IS NULL;
CREATE OR REPLACE FUNCTION reset_agent_follow_up() RETURNS TRIGGER AS $$
BEGIN
  IF NEW.follow_up_date IS DISTINCT FROM OLD.follow_up_date
     OR NEW.agent_id IS DISTINCT FROM OLD.agent_id
     OR (NEW.status IS DISTINCT FROM OLD.status AND OLD.status IN ('Converted','Lost'))
     OR (NEW.lead_stage IS DISTINCT FROM OLD.lead_stage AND OLD.lead_stage IN ('Final','Lost')) THEN
    NEW.follow_up_version := OLD.follow_up_version + 1;
    NEW.follow_up_completed_at := NULL;
    NEW.follow_up_notes := NULL;
  END IF;
  IF NEW.follow_up_version IS DISTINCT FROM OLD.follow_up_version
     OR NEW.follow_up_completed_at IS NOT NULL
     OR NEW.status IN ('Converted','Lost') OR NEW.lead_stage IN ('Final','Lost') THEN
    DELETE FROM agent_follow_up_deliveries WHERE lead_id = OLD.id;
    IF to_regclass('public.agent_notifications') IS NOT NULL THEN
      DELETE FROM agent_notifications WHERE entity_type = 'lead' AND entity_id = OLD.id AND type = 'follow_up_reminder';
    END IF;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;
DROP TRIGGER IF EXISTS agent_follow_up_reset ON agent_leads;
CREATE TRIGGER agent_follow_up_reset BEFORE UPDATE ON agent_leads
  FOR EACH ROW EXECUTE FUNCTION reset_agent_follow_up();

CREATE OR REPLACE FUNCTION delete_agent_follow_up_notifications() RETURNS TRIGGER AS $$
BEGIN
  IF to_regclass('public.agent_notifications') IS NOT NULL THEN
    DELETE FROM agent_notifications WHERE entity_type = 'lead' AND entity_id = OLD.id AND type = 'follow_up_reminder';
  END IF;
  RETURN OLD;
END;
$$ LANGUAGE plpgsql;
DROP TRIGGER IF EXISTS agent_follow_up_delete ON agent_leads;
CREATE TRIGGER agent_follow_up_delete AFTER DELETE ON agent_leads
  FOR EACH ROW EXECUTE FUNCTION delete_agent_follow_up_notifications();
`);
});
