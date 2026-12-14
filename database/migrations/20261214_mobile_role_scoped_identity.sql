-- Preserve existing identities while allowing customer and partner rows to
-- share a mobile number.
DO $$
DECLARE constraint_name TEXT;
BEGIN
  SELECT c.conname INTO constraint_name
    FROM pg_constraint c JOIN pg_class t ON t.oid = c.conrelid
   WHERE t.relname = 'mobile_users' AND c.contype = 'u'
     AND c.conkey = ARRAY[(SELECT attnum FROM pg_attribute
                             WHERE attrelid = t.oid AND attname = 'mobile')];
  IF constraint_name IS NOT NULL THEN
    EXECUTE format('ALTER TABLE mobile_users DROP CONSTRAINT %I', constraint_name);
  END IF;
END $$;

CREATE UNIQUE INDEX IF NOT EXISTS uq_mobile_users_mobile_role
  ON public.mobile_users (mobile, role);
