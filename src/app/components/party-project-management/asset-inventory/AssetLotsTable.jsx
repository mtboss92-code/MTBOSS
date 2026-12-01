'use client';

import pmStyles from '../pmStyles';
import { INR } from '../shared';
import { labelAcquisition, labelAssetClass, locationLabel } from './assetInventoryShared';

export default function AssetLotsTable({
  rows = [],
  projectId,
  onIssue,
  onTransfer,
  onReturn,
  onReturnFromOther,
  onLoss,
  onHistory,
}) {
  const balancesOf = (lot) => {
    if (Array.isArray(lot.balances)) return lot.balances;
    if (typeof lot.balances === 'string') {
      try {
        const parsed = JSON.parse(lot.balances);
        return Array.isArray(parsed) ? parsed : [];
      } catch {
        return [];
      }
    }
    return [];
  };
  const qtyAtProject = (lot) => {
    const bals = balancesOf(lot);
    const match = bals.find((b) => b.location_type === 'project' && Number(b.project_id) === Number(projectId));
    return Number(match?.quantity || 0);
  };
  const qtyWarehouse = (lot) => Number(lot.warehouse_qty || 0);
  const otherSiteQty = (lot) => balancesOf(lot)
    .filter((b) => b.location_type === 'project' && Number(b.project_id) !== Number(projectId) && Number(b.quantity) > 0)
    .reduce((s, b) => s + Number(b.quantity || 0), 0);

  return (
    <>
      <style jsx>{pmStyles}</style>
      <table>
        <thead>
          <tr>
            <th>Material</th>
            <th>Class</th>
            <th>Ownership</th>
            <th>Expense site</th>
            <th>Here (now)</th>
            <th>Warehouse</th>
            <th>Locations</th>
            <th style={{ textAlign: 'right' }}>Actions</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((lot) => {
            const here = qtyAtProject(lot);
            const wh = qtyWarehouse(lot);
            const elsewhere = otherSiteQty(lot);
            return (
              <tr key={lot.id}>
                <td>
                  <b>{lot.material_name}</b>
                  <div style={{ fontSize: 11, color: '#64748b', marginTop: 2 }}>
                    Lot #{lot.id} · {lot.unit || lot.material_unit || ''}
                    {lot.asset_code ? ` · ${lot.asset_code}` : ''}
                  </div>
                </td>
                <td>{labelAssetClass(lot.asset_class)}</td>
                <td>
                  <span className="badge badge-active">{labelAcquisition(lot.acquisition_type)}</span>
                  {Number(lot.amount) > 0 && (
                    <div style={{ fontSize: 11, marginTop: 4, color: '#475569' }}>{INR(lot.amount)}</div>
                  )}
                </td>
                <td style={{ fontSize: 12 }}>
                  {lot.purchase_project_name || (lot.acquisition_type === 'company_owned' ? 'Company (no site expense)' : '—')}
                </td>
                <td>
                  <div style={{ fontWeight: 800, fontSize: 14 }}>{here.toFixed(2)}</div>
                  {elsewhere > 0 && (
                    <div style={{ fontSize: 11, color: '#b45309', marginTop: 2 }}>
                      Other site: {elsewhere.toFixed(2)}
                    </div>
                  )}
                  <div style={{ fontSize: 10, color: '#64748b', marginTop: 2 }}>
                    Current stock · History me full hisaab
                  </div>
                </td>
                <td>{wh.toFixed(2)}</td>
                <td style={{ fontSize: 12, color: '#475569' }}>
                  {balancesOf(lot).length === 0
                    ? '—'
                    : balancesOf(lot).map((b) => (
                      <div key={`${b.location_type}-${b.project_id || 'wh'}`}>
                        {locationLabel(b.location_type, b.project_name)}: {Number(b.quantity).toFixed(2)}
                      </div>
                    ))}
                </td>
                <td style={{ textAlign: 'right' }}>
                  <div style={{ display: 'inline-flex', gap: 6, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
                    {wh > 0 && (
                      <button type="button" className="muted" onClick={() => onIssue(lot, 'warehouse')}>
                        Issue
                      </button>
                    )}
                    {here > 0 && (
                      <>
                        <button type="button" className="muted" onClick={() => onTransfer(lot)}>Transfer</button>
                        <button type="button" className="muted" onClick={() => onReturn(lot)}>Return (this site)</button>
                        <button type="button" className="muted" onClick={() => onLoss(lot)}>Loss</button>
                      </>
                    )}
                    {elsewhere > 0 && typeof onReturnFromOther === 'function' && (
                      <button type="button" onClick={() => onReturnFromOther(lot)}>
                        Return from other site
                      </button>
                    )}
                    <button type="button" className="muted" onClick={() => onHistory(lot)}>History</button>
                  </div>
                </td>
              </tr>
            );
          })}
          {rows.length === 0 && (
            <tr>
              <td colSpan={8} style={{ textAlign: 'center', color: '#64748b', padding: '28px 16px' }}>
                No asset lots yet. Use <b>+ Site purchase</b> or <b>+ Company stock</b> to start tracking tools, machinery and shuttering.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </>
  );
}
