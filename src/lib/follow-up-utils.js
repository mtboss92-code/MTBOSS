export function indiaDate(now = new Date()) {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata', year: 'numeric', month: '2-digit', day: '2-digit' }).format(now);
}

export function pendingFollowUp(lead) {
  return Boolean(lead.follow_up_date && !lead.follow_up_completed_at
    && !['Converted', 'Lost'].includes(lead.status) && !['Final', 'Lost'].includes(lead.lead_stage));
}

export function escapeEmail(value) {
  return String(value ?? '').replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
}
