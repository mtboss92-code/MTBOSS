'use client';

import RequiredAsterisk from '../../shared/RequiredAsterisk';
import pmStyles from '../pmStyles';
import { Input } from '../shared';
import { LOSS_TYPE_OPTIONS } from './assetInventoryShared';

export default function AssetLossModal({
  open,
  form,
  setForm,
  onClose,
  onSave,
  saving,
  error,
  projectStaff = [],
}) {
  if (!open) return null;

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
          <h3 style={{ margin: '0 0 14px', fontSize: 17 }}>Record Broken / Stolen / Missing</h3>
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
              <small style={{ display: 'block', marginBottom: 4, fontWeight: 600, color: '#475569' }}>Available here</small>
              <div style={{ padding: '9px 12px', background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: 6, fontWeight: 700, fontSize: 13, color: '#166534' }}>
                {Number(form.available_qty || 0).toFixed(2)} {form.unit || ''}
              </div>
            </div>

            <label>
              <small style={{ display: 'block', marginBottom: 4, fontWeight: 600, color: '#475569' }}>
                Loss Type <RequiredAsterisk />
              </small>
              <select
                value={form.loss_type}
                onChange={(e) => setForm({ ...form, loss_type: e.target.value })}
                required
              >
                {LOSS_TYPE_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>{o.label}</option>
                ))}
              </select>
            </label>

            <Input
              label={`Quantity (${form.unit || 'units'})`}
              name="quantity"
              type="number"
              step="any"
              min="0.001"
              max={form.available_qty || undefined}
              value={form.quantity}
              set={setForm}
              required
            />
            <Input
              label="Date"
              name="loss_date"
              type="date"
              value={form.loss_date}
              set={setForm}
              required
            />

            <label>
              <small style={{ display: 'block', marginBottom: 4, fontWeight: 600, color: '#475569' }}>
                Reported By
              </small>
              <input
                list="asset-loss-staff-list"
                value={form.reported_by || ''}
                onChange={(e) => setForm({ ...form, reported_by: e.target.value })}
                placeholder="Who reported the loss"
              />
              <datalist id="asset-loss-staff-list">
                {(projectStaff || []).map((st) => (
                  <option key={st.id} value={`${st.name}${st.role ? ` (${st.role})` : ''}`} />
                ))}
              </datalist>
            </label>

            <Input
              label="Note / Reason"
              name="note"
              value={form.note}
              set={setForm}
              placeholder="e.g. Broken during demoulding / missing after shift"
            />
          </div>

          <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 16 }}>
            <button type="button" className="muted" disabled={saving} onClick={onClose}>Cancel</button>
            <button type="submit" disabled={saving}>{saving ? 'Saving…' : 'Save Loss'}</button>
          </div>
        </form>
      </div>
    </>
  );
}
