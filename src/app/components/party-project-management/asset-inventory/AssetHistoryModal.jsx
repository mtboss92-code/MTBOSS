'use client';

import { useMemo, useState } from 'react';
import pmStyles from '../pmStyles';
import { INR } from '../shared';
import { labelAcquisition, labelAssetClass, labelLossType, locationLabel } from './assetInventoryShared';

function parseBalances(lot) {
  if (Array.isArray(lot?.balances)) return lot.balances;
  if (typeof lot?.balances === 'string') {
    try {
      const parsed = JSON.parse(lot.balances);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }
  return [];
}

function filterTimeline(timeline, key) {
  const rows = timeline || [];
  switch (key) {
    case 'issued':
      return rows.filter((tx) => tx.type === 'movement' && tx.to_location_type === 'project');
    case 'confirmed':
      return rows.filter((tx) => tx.type === 'movement' && tx.to_location_type === 'project' && ['confirmed', 'short'].includes(tx.status));
    case 'returned':
      return rows.filter((tx) => (
        tx.type === 'movement'
        && ['confirmed', 'short'].includes(tx.status)
        && (
          tx.to_location_type === 'warehouse'
          || (tx.note && String(tx.note).toLowerCase().includes('return'))
        )
      ));
    case 'broken':
      return rows.filter((tx) => tx.type === 'loss' && tx.loss_type === 'broken');
    case 'damaged':
      return rows.filter((tx) => tx.type === 'loss' && tx.loss_type === 'damaged');
    case 'stolen':
      return rows.filter((tx) => tx.type === 'loss' && tx.loss_type === 'stolen');
    case 'missing':
      return rows.filter((tx) => tx.type === 'loss' && tx.loss_type === 'missing');
    case 'on_sites':
      return rows.filter((tx) => tx.type === 'acquired' || tx.type === 'movement' || tx.type === 'loss');
    default:
      return rows;
  }
}

function txDetail(tx) {
  if (tx.type === 'acquired') {
    return `${labelAcquisition(tx.acquisition_type)}${tx.purchase_project_name ? ` for ${tx.purchase_project_name}` : ''}${tx.note ? ` · ${tx.note}` : ''}`;
  }
  if (tx.type === 'movement') {
    return `${locationLabel(tx.from_location_type, tx.from_project_name)} → ${locationLabel(tx.to_location_type, tx.to_project_name)}${tx.status ? ` · ${tx.status}` : ''}${tx.note ? ` · ${tx.note}` : ''}`;
  }
  return `${tx.project_name || 'Location'}${tx.note ? ` · ${tx.note}` : ''}`;
}

function txQty(tx) {
  if (tx.type === 'movement') {
    return `Out ${Number(tx.quantity_dispatched || 0).toFixed(2)}${tx.quantity_received != null ? ` / In ${Number(tx.quantity_received).toFixed(2)}` : ''}`;
  }
  return Number(tx.quantity || 0).toFixed(2);
}

export default function AssetHistoryModal({ open, onClose, loading, history, materialName, projectId, projectName }) {
  const [cardPopup, setCardPopup] = useState(null);

  const recovery = history?.recovery || {};
  const timeline = history?.timeline || [];

  const siteBreakdown = useMemo(() => {
    if (!history || !projectId) return null;
    const pid = Number(projectId);
    let acquired = 0;
    let sentOut = 0;
    let returnedIn = 0;
    let sentWarehouse = 0;
    let damaged = 0;
    let broken = 0;
    let missing = 0;
    let stolen = 0;

    (history.lots || []).forEach((lot) => {
      if (Number(lot.purchase_project_id) === pid) {
        acquired += Number(lot.quantity_acquired || 0);
      }
    });

    (history.movements || []).forEach((mv) => {
      const fromHere = Number(mv.from_project_id) === pid;
      const toHere = Number(mv.to_project_id) === pid;
      const qtyOut = Number(mv.quantity_dispatched || 0);
      const qtyIn = Number(mv.quantity_received != null ? mv.quantity_received : (['confirmed', 'short'].includes(mv.status) ? mv.quantity_dispatched : 0));

      if (fromHere && mv.to_location_type === 'project' && Number(mv.to_project_id) !== pid) {
        sentOut += qtyOut;
      }
      if (fromHere && mv.to_location_type === 'warehouse' && ['confirmed', 'short'].includes(mv.status)) {
        sentWarehouse += qtyIn || qtyOut;
      }
      if (toHere && mv.from_location_type === 'project' && Number(mv.from_project_id) !== pid && ['confirmed', 'short'].includes(mv.status)) {
        returnedIn += qtyIn;
      }
    });

    (history.losses || []).forEach((ls) => {
      if (Number(ls.project_id) !== pid) return;
      const q = Number(ls.quantity || 0);
      if (ls.loss_type === 'damaged') damaged += q;
      if (ls.loss_type === 'broken') broken += q;
      if (ls.loss_type === 'missing') missing += q;
      if (ls.loss_type === 'stolen') stolen += q;
    });

    const afterTransfer = acquired - sentOut;
    const afterReturn = afterTransfer + returnedIn;
    const lossesHere = damaged + broken + missing + stolen;
    const current = afterReturn - sentWarehouse - lossesHere;

    const lotCurrent = (history.lots || []).reduce((sum, lot) => {
      const bals = parseBalances(lot);
      const match = bals.find((b) => b.location_type === 'project' && Number(b.project_id) === pid);
      return sum + Number(match?.quantity || 0);
    }, 0);

    return {
      siteName: projectName || 'This site',
      acquired,
      sentOut,
      afterTransfer,
      returnedIn,
      afterReturn,
      sentWarehouse,
      damaged,
      broken,
      missing,
      stolen,
      lossesHere,
      current: lotCurrent,
      computed: Number(current.toFixed(3)),
    };
  }, [history, projectId, projectName]);

  if (!open) return null;

  const cards = [
    { key: 'issued', label: 'Issued', value: recovery.issued, color: '#1d4ed8', bg: '#eff6ff', border: '#bfdbfe' },
    { key: 'confirmed', label: 'Confirmed in', value: recovery.received_confirmed, color: '#047857', bg: '#ecfdf5', border: '#a7f3d0' },
    { key: 'returned', label: 'Returned good', value: recovery.returned_good, color: '#0f766e', bg: '#f0fdfa', border: '#99f6e4' },
    { key: 'broken', label: 'Broken', value: recovery.broken, color: '#b45309', bg: '#fffbeb', border: '#fde68a' },
    { key: 'damaged', label: 'Damaged', value: recovery.damaged, color: '#b91c1c', bg: '#fef2f2', border: '#fecaca' },
    { key: 'stolen', label: 'Stolen', value: recovery.stolen, color: '#9f1239', bg: '#fff1f2', border: '#fecdd3' },
    { key: 'missing', label: 'Missing', value: recovery.missing, color: '#7c2d12', bg: '#fff7ed', border: '#fed7aa' },
    { key: 'on_sites', label: 'Still on sites', value: recovery.remaining_on_sites, color: '#0f172a', bg: '#f8fafc', border: '#e2e8f0' },
  ];

  const popupRows = cardPopup ? filterTimeline(timeline, cardPopup.key) : [];

  return (
    <>
      <style jsx>{pmStyles}</style>
      <div className="modal-overlay">
        <div className="modal-card" style={{ maxWidth: 960, maxHeight: '90vh', overflow: 'auto' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, alignItems: 'flex-start' }}>
            <div>
              <h3 style={{ margin: 0, fontSize: 17 }}>Material Movement History</h3>
              <p style={{ margin: '4px 0 0', color: '#64748b', fontSize: 13 }}>
                {materialName || history?.material?.name || 'Asset'}
              </p>
            </div>
            <button type="button" className="muted" onClick={onClose}>Close</button>
          </div>

          {loading && <p style={{ marginTop: 16, color: '#64748b', fontSize: 13 }}>Loading history…</p>}

          {!loading && history && (
            <>
              <div className="stats" style={{ marginTop: 14 }}>
                {cards.map((card) => (
                  <button
                    type="button"
                    key={card.key}
                    onClick={() => setCardPopup(card)}
                    style={{
                      textAlign: 'left',
                      background: card.bg,
                      border: `1px solid ${card.border}`,
                      borderRadius: 8,
                      padding: '10px 12px',
                      cursor: 'pointer',
                      boxShadow: 'none',
                    }}
                    title="Click for details"
                  >
                    <small style={{ display: 'block', color: card.color, fontWeight: 700, textTransform: 'uppercase', fontSize: 11, marginBottom: 4 }}>
                      {card.label}
                    </small>
                    <b style={{ fontSize: 18, color: card.color }}>{Number(card.value || 0).toFixed(2)}</b>
                    <div style={{ fontSize: 10, color: '#64748b', marginTop: 4 }}>Click for details</div>
                  </button>
                ))}
              </div>

              {siteBreakdown && (
                <div className="card" style={{ marginTop: 12, marginBottom: 0, background: '#f8fafc' }}>
                  <h4 style={{ margin: '0 0 8px', fontSize: 14 }}>
                    {siteBreakdown.siteName} — stock hisaab
                  </h4>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 8, fontSize: 13 }}>
                    <div>Purchased / opening: <b>{siteBreakdown.acquired.toFixed(2)}</b></div>
                    <div>Sent to other site: <b>-{siteBreakdown.sentOut.toFixed(2)}</b></div>
                    <div style={{ color: '#1d4ed8' }}>
                      After transfer left: <b>{siteBreakdown.afterTransfer.toFixed(2)}</b>
                    </div>
                    <div style={{ color: '#047857' }}>
                      Returned from other site: <b>+{siteBreakdown.returnedIn.toFixed(2)}</b>
                    </div>
                    <div style={{ background: '#ecfdf5', border: '1px solid #a7f3d0', borderRadius: 6, padding: '6px 8px' }}>
                      After return total: <b>{siteBreakdown.afterReturn.toFixed(2)}</b>
                      <div style={{ fontSize: 11, color: '#047857' }}>
                        ({siteBreakdown.afterTransfer.toFixed(2)} left + {siteBreakdown.returnedIn.toFixed(2)} return)
                      </div>
                    </div>
                    <div>Sent to warehouse: <b>-{siteBreakdown.sentWarehouse.toFixed(2)}</b></div>
                    <div>Damaged here: <b>-{siteBreakdown.damaged.toFixed(2)}</b></div>
                    <div>Broken/Missing/Stolen here: <b>-{(siteBreakdown.broken + siteBreakdown.missing + siteBreakdown.stolen).toFixed(2)}</b></div>
                    <div style={{ background: '#eff6ff', border: '1px solid #bfdbfe', borderRadius: 6, padding: '6px 8px' }}>
                      Now HERE: <b>{Number(siteBreakdown.current).toFixed(2)}</b>
                    </div>
                  </div>
                </div>
              )}

              {(history.lots || []).map((lot) => (
                <div key={lot.id} className="card" style={{ marginTop: 12, marginBottom: 0 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' }}>
                    <div style={{ fontSize: 13 }}>
                      <b>Lot #{lot.id}</b> · {labelAssetClass(lot.asset_class)} · {labelAcquisition(lot.acquisition_type)}
                      {lot.asset_code ? ` · Code ${lot.asset_code}` : ''}
                    </div>
                    {!Number.isNaN(Number(lot.amount)) && Number(lot.amount) > 0 && (
                      <div style={{ fontWeight: 700, fontSize: 13 }}>{INR(lot.amount)}</div>
                    )}
                  </div>
                  <div style={{ fontSize: 12, color: '#64748b', marginTop: 4 }}>
                    Purchased for: {lot.purchase_project_name || (lot.acquisition_type === 'company_owned' ? 'Company stock (not a site expense)' : '—')}
                    {lot.bill_url && (
                      <> · <a href={lot.bill_url} target="_blank" rel="noreferrer">View bill</a></>
                    )}
                  </div>
                  <div style={{ marginTop: 8, fontSize: 13 }}>
                    Current locations:{' '}
                    {parseBalances(lot).length === 0
                      ? 'None remaining'
                      : parseBalances(lot).map((b) => (
                        `${locationLabel(b.location_type, b.project_name)}: ${Number(b.quantity).toFixed(2)}`
                      )).join(' · ')}
                  </div>
                </div>
              ))}

              <div style={{ marginTop: 16 }}>
                <h4 style={{ margin: '0 0 10px', fontSize: 14 }}>Full audit timeline</h4>
                <table>
                  <thead>
                    <tr>
                      <th>Date</th>
                      <th>Type</th>
                      <th>Details</th>
                      <th>Qty</th>
                      <th>People / Proof</th>
                    </tr>
                  </thead>
                  <tbody>
                    {timeline.map((tx, idx) => (
                      <tr key={`${tx.type}-${tx.id || tx.lot_id}-${idx}`}>
                        <td>{String(tx.date || '').slice(0, 10)}</td>
                        <td>
                          {tx.type === 'acquired' && <span className="badge badge-completed">Acquired</span>}
                          {tx.type === 'movement' && <span className="badge badge-active">Movement</span>}
                          {tx.type === 'loss' && <span className="badge badge-overused">{labelLossType(tx.loss_type)}</span>}
                        </td>
                        <td style={{ fontSize: 12 }}>{txDetail(tx)}</td>
                        <td style={{ fontWeight: 700 }}>{txQty(tx)}</td>
                        <td style={{ fontSize: 12 }}>
                          {tx.type === 'movement' && (
                            <>
                              Sender: {tx.issued_by || '—'}
                              {tx.loaded_by ? ` · Loader: ${tx.loaded_by}` : ''}
                              {tx.received_by ? ` · Receiver: ${tx.received_by}` : ''}
                              {tx.receipt_photo_url && (
                                <> · <a href={tx.receipt_photo_url} target="_blank" rel="noreferrer">Photo</a></>
                              )}
                            </>
                          )}
                          {tx.type === 'loss' && (tx.reported_by || '—')}
                          {tx.type === 'acquired' && (tx.bill_url ? <a href={tx.bill_url} target="_blank" rel="noreferrer">Bill</a> : '—')}
                        </td>
                      </tr>
                    ))}
                    {timeline.length === 0 && (
                      <tr>
                        <td colSpan={5} style={{ textAlign: 'center', color: '#64748b' }}>No history yet.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>
      </div>

      {cardPopup && (
        <div className="modal-overlay" style={{ zIndex: 80 }}>
          <div className="modal-card" style={{ maxWidth: 720, maxHeight: '85vh', overflow: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10, alignItems: 'center' }}>
              <div>
                <h3 style={{ margin: 0, fontSize: 16 }}>{cardPopup.label} details</h3>
                <p style={{ margin: '4px 0 0', color: '#64748b', fontSize: 12 }}>
                  Total: <b>{Number(cardPopup.value || 0).toFixed(2)}</b> · {popupRows.length} record(s)
                </p>
              </div>
              <button type="button" className="muted" onClick={() => setCardPopup(null)}>Close</button>
            </div>
            <table style={{ marginTop: 12 }}>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Type</th>
                  <th>Details</th>
                  <th>Qty</th>
                </tr>
              </thead>
              <tbody>
                {popupRows.map((tx, idx) => (
                  <tr key={`popup-${tx.type}-${tx.id || tx.lot_id}-${idx}`}>
                    <td>{String(tx.date || '').slice(0, 10)}</td>
                    <td>
                      {tx.type === 'acquired' && <span className="badge badge-completed">Acquired</span>}
                      {tx.type === 'movement' && <span className="badge badge-active">Movement</span>}
                      {tx.type === 'loss' && <span className="badge badge-overused">{labelLossType(tx.loss_type)}</span>}
                    </td>
                    <td style={{ fontSize: 12 }}>{txDetail(tx)}</td>
                    <td style={{ fontWeight: 700 }}>{txQty(tx)}</td>
                  </tr>
                ))}
                {popupRows.length === 0 && (
                  <tr>
                    <td colSpan={4} style={{ textAlign: 'center', color: '#64748b', padding: 20 }}>
                      No detail rows for this card.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </>
  );
}
