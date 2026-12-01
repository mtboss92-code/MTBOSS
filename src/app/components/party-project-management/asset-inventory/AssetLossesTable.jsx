'use client';

import pmStyles from '../pmStyles';
import { labelLossType } from './assetInventoryShared';

export default function AssetLossesTable({ rows = [] }) {
  return (
    <>
      <style jsx>{pmStyles}</style>
      <table>
        <thead>
          <tr>
            <th>Date</th>
            <th>Material</th>
            <th>Type</th>
            <th>Quantity</th>
            <th>Reported by</th>
            <th>Note</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id}>
              <td>{row.loss_date}</td>
              <td>
                <b>{row.material_name}</b>
                <div style={{ fontSize: 11, color: '#64748b' }}>Lot #{row.lot_id}</div>
              </td>
              <td><span className="badge badge-overused">{labelLossType(row.loss_type)}</span></td>
              <td style={{ fontWeight: 700 }}>{Number(row.quantity).toFixed(2)} {row.material_unit || ''}</td>
              <td style={{ fontSize: 12 }}>{row.reported_by || '—'}</td>
              <td style={{ fontSize: 12 }}>{row.note || '—'}</td>
            </tr>
          ))}
          {rows.length === 0 && (
            <tr>
              <td colSpan={6} style={{ textAlign: 'center', color: '#64748b', padding: '28px 16px' }}>
                No broken / damaged / stolen / missing entries yet.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </>
  );
}
