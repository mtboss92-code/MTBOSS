'use client';

import pmStyles from '../pmStyles';
import { locationLabel } from './assetInventoryShared';

export default function AssetMovementsTable({ rows = [], projectId, onConfirm }) {
  return (
    <>
      <style jsx>{pmStyles}</style>
      <table>
        <thead>
          <tr>
            <th>Date</th>
            <th>Material</th>
            <th>From → To</th>
            <th>Dispatched</th>
            <th>Received</th>
            <th>Sender / Receiver</th>
            <th>Status</th>
            <th style={{ textAlign: 'right' }}>Actions</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((mv) => {
            const pendingIncoming =
              mv.status === 'dispatched' &&
              mv.to_location_type === 'project' &&
              Number(mv.to_project_id) === Number(projectId);
            // Allow sender site to complete a stuck site-to-site transfer too
            const pendingOutboundTransfer =
              mv.status === 'dispatched' &&
              mv.to_location_type === 'project' &&
              Number(mv.from_project_id) === Number(projectId);
            const pendingWarehouseReturn =
              mv.status === 'dispatched' &&
              mv.to_location_type === 'warehouse' &&
              Number(mv.from_project_id) === Number(projectId);
            const pendingHere = pendingIncoming || pendingOutboundTransfer || pendingWarehouseReturn;
            return (
              <tr key={mv.id}>
                <td>{mv.dispatch_date}</td>
                <td>
                  <b>{mv.material_name}</b>
                  <div style={{ fontSize: 11, color: '#64748b' }}>Lot #{mv.lot_id}</div>
                </td>
                <td style={{ fontSize: 12 }}>
                  {locationLabel(mv.from_location_type, mv.from_project_name)}
                  {' → '}
                  {locationLabel(mv.to_location_type, mv.to_project_name)}
                </td>
                <td style={{ fontWeight: 700 }}>{Number(mv.quantity_dispatched).toFixed(2)}</td>
                <td>{mv.quantity_received != null ? Number(mv.quantity_received).toFixed(2) : '—'}</td>
                <td style={{ fontSize: 12 }}>
                  <div>Sender: {mv.issued_by || '—'}</div>
                  {mv.loaded_by && <div>Loader: {mv.loaded_by}</div>}
                  <div>Receiver: {mv.received_by || '—'}</div>
                </td>
                <td>
                  <span className={`badge ${mv.status === 'dispatched' ? 'badge-active' : mv.status === 'short' ? 'badge-overused' : 'badge-completed'}`}>
                    {mv.status}
                  </span>
                </td>
                <td style={{ textAlign: 'right' }}>
                  {pendingHere ? (
                    <button type="button" onClick={() => onConfirm(mv)}>
                      {pendingWarehouseReturn
                        ? 'Confirm return qty'
                        : pendingOutboundTransfer && !pendingIncoming
                          ? 'Mark received at destination'
                          : 'Confirm receipt'}
                    </button>
                  ) : mv.receipt_photo_url ? (
                    <a href={mv.receipt_photo_url} target="_blank" rel="noreferrer" style={{ fontSize: 12 }}>Photo</a>
                  ) : (
                    '—'
                  )}
                </td>
              </tr>
            );
          })}
          {rows.length === 0 && (
            <tr>
              <td colSpan={8} style={{ textAlign: 'center', color: '#64748b', padding: '28px 16px' }}>
                No handovers or transfers for this site yet.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </>
  );
}
