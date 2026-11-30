-- Store arrival and departure times for project staff attendance only.
ALTER TABLE pm_staff_attendance
  ADD COLUMN IF NOT EXISTS in_time TIME,
  ADD COLUMN IF NOT EXISTS out_time TIME;
