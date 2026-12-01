'use client';

import RequiredAsterisk from '../../shared/RequiredAsterisk';
import pmStyles from '../pmStyles';
import { Input } from '../shared';
import { locationLabel } from './assetInventoryShared';

export default function AssetIssueModal({
  open,
  form,
  setForm,
  onClose,
  onSave,
  saving,
  error,
  project,
  allProjectsList = [],
  projectStaff = [],
  mode = 'issue',
}) {
  if (!open) return null;

  const title = mode === 'transfer'
    ? 'Site-to-Site Transfer'
    : mode === 'return'
      ? 'Return to Warehouse'
      : 'Issue Material to Site';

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
          <h3 style={{ margin: '0 0 14px', fontSize: 17 }}>{title}</h3>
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
              <small style={{ display: 'block', marginBottom: 4, fontWeight: 600, color: '#475569' }}>Available at source</small>
              <div style={{ padding: '9px 12px', background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: 6, fontWeight: 700, fontSize: 13, color: '#166534' }}>
                {Number(form.available_qty || 0).toFixed(2)} {form.unit || ''}
              </div>
            </div>

            <label>
              <small style={{ display: 'block', marginBottom: 4, fontWeight: 600, color: '#475569' }}>
                From <RequiredAsterisk />
              </small>
              <select
                value={form.from_location_type === 'warehouse' ? 'warehouse' : `project_${form.from_project_id || project?.id || ''}`}
                onChange={(e) => {
                  const val = e.target.value;
                  if (val === 'warehouse') {
                    setForm({ ...form, from_location_type: 'warehouse', from_project_id: '' });
                  } else {
                    setForm({
                      ...form,
                      from_location_type: 'project',
                      from_project_id: Number(val.replace('project_', '')),
                    });
                  }
                }}
                required
              >
                <option value="warehouse">{locationLabel('warehouse')}</option>
                <option value={`project_${project?.id}`}>This site: {project?.name}</option>
              </select>
            </label>

            <label>
              <small style={{ display: 'block', marginBottom: 4, fontWeight: 600, color: '#475569' }}>
                To <RequiredAsterisk />
              </small>
              <select
                value={form.to_location_type === 'warehouse' ? 'warehouse' : `project_${form.to_project_id || ''}`}
                onChange={(e) => {
                  const val = e.target.value;
                  if (val === 'warehouse') {
                    setForm({ ...form, to_location_type: 'warehouse', to_project_id: '' });
                  } else {
                    setForm({
                      ...form,
                      to_location_type: 'project',
                      to_project_id: Number(val.replace('project_', '')),
                    });
                  }
                }}
                required
              >
                <option value="">Select destination</option>
                <option value="warehouse">{locationLabel('warehouse')}</option>
                {(allProjectsList || []).map((p) => (
                  <option key={p.id} value={`project_${p.id}`}>{p.name}</option>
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
              label="Dispatch Date"
              name="dispatch_date"
              type="date"
              value={form.dispatch_date}
              set={setForm}
              required
            />

            <label>
              <small style={{ display: 'block', marginBottom: 4, fontWeight: 600, color: '#475569' }}>
                Issued By / Sender <RequiredAsterisk />
              </small>
              <input
                list="asset-staff-list"
                required
                value={form.issued_by || ''}
                onChange={(e) => setForm({ ...form, issued_by: e.target.value })}
                placeholder="Who issued / sent the material"
              />
            </label>
            <label>
              <small style={{ display: 'block', marginBottom: 4, fontWeight: 600, color: '#475569' }}>
                Loaded / Transported By
              </small>
              <input
                list="asset-staff-list"
                value={form.loaded_by || ''}
                onChange={(e) => setForm({ ...form, loaded_by: e.target.value })}
                placeholder="Who loaded / transported"
              />
            </label>

            <Input
              label="Note"
              name="note"
              value={form.note}
              set={setForm}
              placeholder="Handover note"
            />
          </div>

          <datalist id="asset-staff-list">
            {(projectStaff || []).map((st) => (
              <option key={st.id} value={`${st.name}${st.role ? ` (${st.role})` : ''}`} />
            ))}
          </datalist>

          <div style={{ marginTop: 12, padding: '10px 12px', background: '#fffbeb', border: '1px solid #fcd34d', borderRadius: 8, fontSize: 13, color: '#92400e' }}>
            Stock leaves the source now. Destination must confirm received quantity before it is added there.
          </div>

          <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 16 }}>
            <button type="button" className="muted" disabled={saving} onClick={onClose}>Cancel</button>
            <button type="submit" disabled={saving}>{saving ? 'Saving…' : 'Dispatch'}</button>
          </div>
        </form>
      </div>
    </>
  );
}
