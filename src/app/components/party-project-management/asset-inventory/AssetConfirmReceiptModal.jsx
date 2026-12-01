'use client';

import RequiredAsterisk from '../../shared/RequiredAsterisk';
import pmStyles from '../pmStyles';
import { Input } from '../shared';

export default function AssetConfirmReceiptModal({
  open,
  form,
  setForm,
  onClose,
  onSave,
  saving,
  error,
  projectStaff = [],
  setPhotoFile,
}) {
  if (!open) return null;

  const dispatched = Number(form.quantity_dispatched || 0);
  const received = Number(form.quantity_received || 0);
  const shortQty = Math.max(0, Number((dispatched - received).toFixed(3)));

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
          <h3 style={{ margin: '0 0 14px', fontSize: 17 }}>Confirm Received / Returned Quantity</h3>
          <p style={{ margin: '0 0 14px', fontSize: 12, color: '#64748b' }}>
            Enter how much quantity actually arrived. Shortage is saved as missing.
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
              <small style={{ display: 'block', marginBottom: 4, fontWeight: 600, color: '#475569' }}>Dispatched Qty</small>
              <div style={{ padding: '9px 12px', background: '#eff6ff', border: '1px solid #bfdbfe', borderRadius: 6, fontWeight: 700, fontSize: 13, color: '#1d4ed8' }}>
                {dispatched}
              </div>
            </div>

            <Input
              label="Received Quantity"
              name="quantity_received"
              type="number"
              step="any"
              min="0"
              max={dispatched}
              value={form.quantity_received}
              set={setForm}
              required
            />
            <Input
              label="Received Date"
              name="received_date"
              type="date"
              value={form.received_date}
              set={setForm}
              required
            />

            <label>
              <small style={{ display: 'block', marginBottom: 4, fontWeight: 600, color: '#475569' }}>
                Received By (Site Supervisor / Responsible) <RequiredAsterisk />
              </small>
              <input
                list="asset-confirm-staff-list"
                required
                value={form.received_by || ''}
                onChange={(e) => setForm({ ...form, received_by: e.target.value })}
                placeholder="Who received at destination"
              />
              <datalist id="asset-confirm-staff-list">
                {(projectStaff || []).map((st) => (
                  <option key={st.id} value={`${st.name}${st.role ? ` (${st.role})` : ''}`} />
                ))}
              </datalist>
            </label>

            <label>
              <small style={{ display: 'block', marginBottom: 4, fontWeight: 600, color: '#475569' }}>
                Upload Receiving Photograph (optional)
              </small>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={(e) => setPhotoFile(e.target.files?.[0] || null)}
              />
            </label>

            <Input
              label="Note"
              name="note"
              value={form.note}
              set={setForm}
              placeholder="Any shortage / condition notes"
            />
          </div>

          {shortQty > 0 && (
            <div style={{ marginTop: 12, padding: '10px 12px', background: '#fef2f2', border: '1px solid #fecaca', borderRadius: 8, fontSize: 13, color: '#991b1b' }}>
              Shortage of <b>{shortQty}</b> will be recorded as missing against this handover.
            </div>
          )}

          <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 16 }}>
            <button type="button" className="muted" disabled={saving} onClick={onClose}>Cancel</button>
            <button type="submit" disabled={saving}>{saving ? 'Saving…' : 'Confirm Receipt'}</button>
          </div>
        </form>
      </div>
    </>
  );
}
