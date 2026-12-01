'use client';

import RequiredAsterisk from '../../shared/RequiredAsterisk';
import pmStyles from '../pmStyles';
import { Input } from '../shared';

export default function AssetReturnModal({
  open,
  form,
  setForm,
  onClose,
  onSave,
  saving,
  error,
  project,
  projectStaff = [],
}) {
  if (!open) return null;

  const isFromOther = form.return_mode === 'other_site';
  const available = Number(form.available_qty || 0);
  const returnedGood = Number(form.returned_good || 0);
  const damaged = Number(form.damaged_qty || 0);
  const missing = Number(form.missing_qty || 0);
  const totalOut = Number((returnedGood + damaged + missing).toFixed(3));
  const remaining = Number((available - totalOut).toFixed(3));
  const otherOptions = Array.isArray(form.other_site_options) ? form.other_site_options : [];

  const destinationLabel = form.return_to === 'this_site'
    ? (project?.name || 'This site')
    : 'Company warehouse';

  return (
    <>
      <style jsx>{pmStyles}</style>
      <div className="modal-overlay">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            onSave();
          }}
          className="modal-card"
        >
          <h3 style={{ margin: '0 0 6px', fontSize: 17 }}>
            {isFromOther ? 'Record Return from Other Site' : 'Record Return from Site'}
          </h3>
          <p style={{ margin: '0 0 14px', fontSize: 12, color: '#64748b' }}>
            {isFromOther
              ? 'Dusri site pe jo material gaya tha, wahan se kitna return aaya — good / damaged / missing alag likho.'
              : 'Is site se kitna return aaya — good condition, damaged aur missing alag record karo.'}
          </p>

          {error && (
            <div role="alert" style={{ background: '#fef2f2', border: '1px solid #fecaca', color: '#b91c1c', padding: '8px 12px', borderRadius: 6, marginBottom: 12, fontSize: 13 }}>
              {error}
            </div>
          )}

          <div className="grid">
            <div>
              <small style={{ display: 'block', marginBottom: 4, fontWeight: 600, color: '#475569' }}>Material</small>
              <div style={{ padding: '9px 12px', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 6, fontWeight: 700, fontSize: 13 }}>
                {form.material_name || '—'}
              </div>
            </div>
            <div>
              <small style={{ display: 'block', marginBottom: 4, fontWeight: 600, color: '#475569' }}>
                {isFromOther ? 'Available at other site' : 'At this site'}
              </small>
              <div style={{ padding: '9px 12px', background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: 6, fontWeight: 700, fontSize: 13, color: '#166534' }}>
                {available.toFixed(2)} {form.unit || ''}
              </div>
            </div>

            {isFromOther ? (
              <label>
                <small style={{ display: 'block', marginBottom: 4, fontWeight: 600, color: '#475569' }}>
                  Returning from site <RequiredAsterisk />
                </small>
                <select
                  required
                  value={form.from_project_id || ''}
                  onChange={(e) => {
                    const id = Number(e.target.value);
                    const opt = otherOptions.find((o) => Number(o.project_id) === id);
                    setForm({
                      ...form,
                      from_project_id: id,
                      from_project_name: opt?.project_name || '',
                      available_qty: Number(opt?.quantity || 0),
                    });
                  }}
                >
                  <option value="">Select site that is returning</option>
                  {otherOptions.map((o) => (
                    <option key={o.project_id} value={o.project_id}>
                      {o.project_name} ({Number(o.quantity).toFixed(2)} {form.unit || ''})
                    </option>
                  ))}
                </select>
              </label>
            ) : (
              <div>
                <small style={{ display: 'block', marginBottom: 4, fontWeight: 600, color: '#475569' }}>From</small>
                <div style={{ padding: '9px 12px', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 6, fontSize: 13 }}>
                  {project?.name || 'This site'}
                </div>
              </div>
            )}

            <label>
              <small style={{ display: 'block', marginBottom: 4, fontWeight: 600, color: '#475569' }}>
                Return to <RequiredAsterisk />
              </small>
              <select
                value={form.return_to || 'warehouse'}
                onChange={(e) => setForm({ ...form, return_to: e.target.value })}
                required
              >
                <option value="warehouse">Company warehouse</option>
                {isFromOther && (
                  <option value="this_site">Back to this site ({project?.name || 'current'})</option>
                )}
              </select>
            </label>

            <div>
              <small style={{ display: 'block', marginBottom: 4, fontWeight: 600, color: '#475569' }}>Destination</small>
              <div style={{ padding: '9px 12px', background: '#eff6ff', border: '1px solid #bfdbfe', borderRadius: 6, fontSize: 13, fontWeight: 600, color: '#1d4ed8' }}>
                {destinationLabel}
              </div>
            </div>

            <Input
              label={`Returned good qty (${form.unit || 'units'})`}
              name="returned_good"
              type="number"
              step="any"
              min="0"
              value={form.returned_good}
              set={setForm}
              required
            />
            <Input
              label={`Damaged / broken (${form.unit || 'units'})`}
              name="damaged_qty"
              type="number"
              step="any"
              min="0"
              value={form.damaged_qty}
              set={setForm}
            />
            <Input
              label={`Missing / stolen (${form.unit || 'units'})`}
              name="missing_qty"
              type="number"
              step="any"
              min="0"
              value={form.missing_qty}
              set={setForm}
            />
            <Input
              label="Return Date"
              name="dispatch_date"
              type="date"
              value={form.dispatch_date}
              set={setForm}
              required
            />

            <label>
              <small style={{ display: 'block', marginBottom: 4, fontWeight: 600, color: '#475569' }}>
                Returned By / Sender <RequiredAsterisk />
              </small>
              <input
                list="asset-return-staff-list"
                required
                value={form.issued_by || ''}
                onChange={(e) => setForm({ ...form, issued_by: e.target.value })}
                placeholder="Who sent return from site"
              />
            </label>
            <label>
              <small style={{ display: 'block', marginBottom: 4, fontWeight: 600, color: '#475569' }}>
                Received by
              </small>
              <input
                list="asset-return-staff-list"
                value={form.received_by || ''}
                onChange={(e) => setForm({ ...form, received_by: e.target.value })}
                placeholder="Who received the return"
              />
            </label>

            <Input
              label="Note"
              name="note"
              value={form.note}
              set={setForm}
              placeholder="Return / recovery note"
            />
          </div>

          <datalist id="asset-return-staff-list">
            {(projectStaff || []).map((st) => (
              <option key={st.id} value={`${st.name}${st.role ? ` (${st.role})` : ''}`} />
            ))}
          </datalist>

          <div style={{ marginTop: 12, padding: '10px 12px', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 8, fontSize: 13 }}>
            <div><b>Total leaving returning site:</b> {totalOut.toFixed(2)} {form.unit || ''}</div>
            <div style={{ marginTop: 4, color: remaining < 0 ? '#b91c1c' : '#475569' }}>
              Remaining there after save: {remaining.toFixed(2)} {form.unit || ''}
            </div>
          </div>

          <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 16 }}>
            <button type="button" className="muted" disabled={saving} onClick={onClose}>Cancel</button>
            <button
              type="submit"
              disabled={
                saving
                || totalOut <= 0
                || remaining < -0.0001
                || (isFromOther && !form.from_project_id)
              }
            >
              {saving ? 'Saving…' : 'Save Return'}
            </button>
          </div>
        </form>
      </div>
    </>
  );
}
