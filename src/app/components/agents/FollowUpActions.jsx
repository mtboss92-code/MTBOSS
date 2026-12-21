'use client';
import { useState } from 'react';
import { indiaDate, pendingFollowUp } from '@/lib/follow-up-utils';

export default function FollowUpActions({ lead, authFetch, onSaved, onReschedule, canManage }) {
  const [open, setOpen] = useState(false);
  const [notes, setNotes] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  if (!lead.follow_up_date) return null;
  const pending = pendingFollowUp(lead);
  const date = String(lead.follow_up_date).slice(0, 10);
  const label = lead.follow_up_completed_at ? 'Completed' : !pending ? 'Closed' : date < indiaDate() ? 'Overdue' : date === indiaDate() ? 'Today' : 'Scheduled';
  async function complete() {
    setBusy(true);
    setError('');
    try {
      const res = await authFetch('/api/agent/leads', {
        method: 'PATCH', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: lead.id, completeFollowUp: true, followUpVersion: lead.follow_up_version, followUpNotes: notes }),
      });
      if (!res) return;
      const data = await res.json();
      if (!data.success) throw new Error(data.error || 'Could not complete follow-up.');
      onSaved(data.data);
      setOpen(false);
      setNotes('');
    } catch (err) { setError(err.message); }
    finally { setBusy(false); }
  }
  return <div className="mt-3 text-sm space-y-2">
    <p className={label === 'Overdue' ? 'font-bold text-red-500' : 'font-bold text-[var(--brand-blue)]'}>
      Follow-up: {date.split('-').reverse().join('/')} · {label}
    </p>
    {lead.follow_up_notes && <p>Follow-up notes: {lead.follow_up_notes}</p>}
    {pending && canManage && <div className="flex gap-3">
      <button type="button" className="underline" onClick={() => setOpen(!open)}>Mark Completed</button>
      <button type="button" className="underline" onClick={onReschedule}>Reschedule / add notes</button>
    </div>}
    {open && pending && canManage && <div className="space-y-2">
      <textarea aria-label="Follow-up notes" placeholder="What was discussed?" value={notes}
        onChange={(e) => setNotes(e.target.value)} className="w-full border rounded p-2 bg-transparent" maxLength={5000} />
      <button type="button" disabled={busy || !notes.trim()} onClick={complete}
        className="px-3 py-2 bg-sky-600 text-white rounded disabled:opacity-50">{busy ? 'Saving...' : 'Save completion'}</button>
    </div>}
    {error && <p role="alert" className="text-red-500">{error}</p>}
  </div>;
}
