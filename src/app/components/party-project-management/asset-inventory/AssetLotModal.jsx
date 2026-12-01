'use client';

import RequiredAsterisk from '../../shared/RequiredAsterisk';
import pmStyles from '../pmStyles';
import { Input, UnitSelector, INR } from '../shared';
import { ACQUISITION_OPTIONS, ASSET_CLASS_OPTIONS } from './assetInventoryShared';

export default function AssetLotModal({
  open,
  form,
  setForm,
  onClose,
  onSave,
  saving,
  error,
  project,
  isSupervisor,
  setBillFile,
}) {
  if (!open) return null;

  const isSitePurchase = form.acquisition_type === 'site_purchase';
  const isCompanyOwned = form.acquisition_type === 'company_owned';
  const qty = Number(form.quantity || 0);
  const rate = Number(form.rate || 0);
  const computedAmount = Number(form.amount || '') || qty * rate;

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
          <h3 style={{ margin: '0 0 14px', fontSize: 17 }}>
            Record Asset / Material Lot
          </h3>
          {error && (
            <div role="alert" style={{ background: '#fef2f2', border: '1px solid #fecaca', color: '#b91c1c', padding: '8px 12px', borderRadius: 6, marginBottom: 12, fontSize: 13 }}>
              {error}
            </div>
          )}

          <div className="grid">
            <label>
              <small style={{ display: 'block', marginBottom: 4, fontWeight: 600, color: '#475569' }}>
                Asset Class <RequiredAsterisk />
              </small>
              <select
                value={form.asset_class}
                onChange={(e) => setForm({ ...form, asset_class: e.target.value })}
                required
              >
                {ASSET_CLASS_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>{o.label}</option>
                ))}
              </select>
            </label>

            <label>
              <small style={{ display: 'block', marginBottom: 4, fontWeight: 600, color: '#475569' }}>
                Ownership / Source <RequiredAsterisk />
              </small>
              <select
                value={form.acquisition_type}
                onChange={(e) => {
                  const acquisition_type = e.target.value;
                  setForm({
                    ...form,
                    acquisition_type,
                    initial_location_type: acquisition_type === 'company_owned' ? 'warehouse' : 'project',
                    initial_project_id: acquisition_type === 'company_owned' ? '' : (project?.id || ''),
                    purchase_project_id: acquisition_type === 'site_purchase' ? (project?.id || '') : '',
                  });
                }}
                required
              >
                {ACQUISITION_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>{o.label}</option>
                ))}
              </select>
            </label>

            <Input
              label="Material / Item Name"
              name="material_name"
              list="all-master-materials-list"
              value={form.material_name}
              onChange={(e) => setForm({ ...form, material_name: e.target.value, material_id: '' })}
              required
              placeholder="e.g. Ply sheet, Balli, Shuttering plate"
            />
            <UnitSelector
              label="Unit / इकाई"
              value={form.unit}
              onChange={(u) => setForm({ ...form, unit: u })}
              required
            />
            <Input
              label={`Quantity (${form.unit || 'units'})`}
              name="quantity"
              type="number"
              step="any"
              min="0.001"
              value={form.quantity}
              set={setForm}
              required
            />
            <Input
              label="Date"
              name="acquired_date"
              type="date"
              value={form.acquired_date}
              set={setForm}
              required
            />

            {!isCompanyOwned && !isSupervisor && (
              <>
                <Input
                  label={`Rate (₹ per ${form.unit || 'unit'})`}
                  name="rate"
                  type="number"
                  step="any"
                  min="0"
                  value={form.rate}
                  set={setForm}
                  required={isSitePurchase}
                />
                <Input
                  label="Amount (₹)"
                  name="amount"
                  type="number"
                  step="any"
                  min="0"
                  value={form.amount}
                  set={setForm}
                  placeholder={String(computedAmount || '')}
                />
              </>
            )}

            {isSitePurchase && (
              <Input
                label="Vendor / Supplier"
                name="supplier_name"
                value={form.supplier_name}
                set={setForm}
                placeholder="Vendor name"
              />
            )}

            <Input
              label="Challan / Bill No."
              name="challan_no"
              value={form.challan_no}
              set={setForm}
            />
            <Input
              label="Asset Code (optional)"
              name="asset_code"
              value={form.asset_code}
              set={setForm}
              placeholder="e.g. MIXER-01"
            />
            <Input
              label="Note"
              name="note"
              value={form.note}
              set={setForm}
              placeholder="Opening stock / site purchase details"
            />

            <label>
              <small style={{ display: 'block', marginBottom: 4, fontWeight: 600, color: '#475569' }}>
                Upload Purchase Bill (optional)
              </small>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,application/pdf"
                onChange={(e) => setBillFile(e.target.files?.[0] || null)}
              />
            </label>
          </div>

          {isSitePurchase && !isSupervisor && (
            <div style={{ marginTop: 12, padding: '10px 12px', background: '#eff6ff', border: '1px solid #bfdbfe', borderRadius: 8, fontSize: 13, color: '#1e40af' }}>
              Purchase cost {INR(computedAmount)} stays linked to <b>{project?.name || 'this site'}</b> even after transfer.
            </div>
          )}
          {isCompanyOwned && (
            <div style={{ marginTop: 12, padding: '10px 12px', background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: 8, fontSize: 13, color: '#166534' }}>
              Company-owned stock goes to warehouse and is not added as a new project purchase expense.
            </div>
          )}

          <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 16 }}>
            <button type="button" className="muted" disabled={saving} onClick={onClose}>Cancel</button>
            <button type="submit" disabled={saving}>{saving ? 'Saving…' : 'Save Lot'}</button>
          </div>
        </form>
      </div>
    </>
  );
}
