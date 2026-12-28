// Attendance is editable today and for the previous five calendar days in IST.
export function isAttendanceEditable(dateOrTimestamp, now = new Date()) {
  if (!dateOrTimestamp) return false;
  try {
    const formatter = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' });
    const value = String(dateOrTimestamp).trim();
    const date = /^\d{4}-\d{2}-\d{2}$/.test(value)
      ? value
      : formatter.format(new Date(dateOrTimestamp));
    const target = new Date(`${date}T00:00:00+05:30`);
    if (formatter.format(target) !== date) return false;
    const today = new Date(`${formatter.format(now)}T00:00:00+05:30`);
    const daysAgo = (today.getTime() - target.getTime()) / 86400000;
    return daysAgo >= 0 && daysAgo <= 5;
  } catch {
    return false;
  }
}
