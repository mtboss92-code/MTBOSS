'use client';

import { useState } from 'react';
import { usePm } from '../../PmContext';
import pmStyles from '../../pmStyles';
import { Input, INR, isSameDayIST, today } from '../../shared';
import { api } from '../../api';
import { ClientEmailField } from './PartyInvoiceFields';

export default function PartyPaymentsView() {
  const {
    isAgent, submitAction, setMessage, partyPayments, partyPaymentForm, setPartyPaymentForm,
    setPartyPaymentModal, setEditingPartyPaymentId, setModalReadOnly, setModalError, del,
    savePartyPayment, project,
  } = usePm();
  const [addPaymentOpen, setAddPaymentOpen] = useState(false);
  const projectId = project?.id;
  const exportUrl = (format) => `/api/admin/project-management/export/party-statement?${new URLSearchParams({ projectId: String(projectId), format, refresh: String(Date.now()) })}`;

  return (
    <>
      <style jsx>{pmStyles}</style>
      <div>
        <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 12 }}>
          <button type="button" onClick={() => setAddPaymentOpen((open) => !open)} style={{ padding: '8px 14px', fontSize: 13, fontWeight: 700, boxShadow: '0 2px 5px rgba(37,99,235,.22)' }}>
            {addPaymentOpen ? 'Close Form' : '+ Add Payment'}
          </button>
          <a href={projectId ? exportUrl('xlsx') : undefined} aria-disabled={!projectId} style={{ padding: '8px 14px', fontSize: 13, fontWeight: 700, textDecoration: 'none', borderRadius: 6, border: '1px solid #15803d', background: projectId ? '#16a34a' : '#94a3b8', color: '#fff', pointerEvents: projectId ? 'auto' : 'none' }}>Download Excel</a>
          <a href={projectId ? exportUrl('pdf') : undefined} aria-disabled={!projectId} style={{ padding: '8px 14px', fontSize: 13, fontWeight: 700, textDecoration: 'none', borderRadius: 6, border: '1px solid #1d4ed8', background: projectId ? '#2563eb' : '#94a3b8', color: '#fff', pointerEvents: projectId ? 'auto' : 'none' }}>Download PDF</a>
        </div>
        {addPaymentOpen && <form onSubmit={async (e) => {
          const saved = await submitAction.submit('partyPayment', () => savePartyPayment(e), { successMessage: 'Party payment recorded. Receipt status is shown below.', onError: setMessage });
          if (saved) setAddPaymentOpen(false);
        }} className="card" style={{ marginBottom: 16 }}>
      <h4 style={{ margin: '0 0 12px', fontSize: 15 }}>Record Party Payment (Client Receipts)</h4>
      <div className="grid">
      <Input label="Amount (₹)" name="amount" type="number" step="any" min="1" value={partyPaymentForm.amount} set={setPartyPaymentForm} required />
      <Input label="Date" name="payment_date" type="date" value={partyPaymentForm.payment_date} set={setPartyPaymentForm} required />
      <label>
      <small style={{ display: 'block', marginBottom: 4, fontWeight: 600, color: '#475569' }}>Mode</small>
      <select
        value={partyPaymentForm.mode}
        onChange={(e) => setPartyPaymentForm((f) => ({ ...f, mode: e.target.value }))}
      >
        <option value="bank">Bank Transfer</option>
        <option value="cheque">Cheque</option>
        <option value="cash">Cash</option>
        <option value="upi">UPI</option>
      </select>
      </label>
      {(partyPaymentForm.mode === 'upi' || partyPaymentForm.mode === 'bank') && (
      <Input label="Transaction Reference / UPI ID" name="transaction_reference" value={partyPaymentForm.transaction_reference || ''} set={setPartyPaymentForm} placeholder="e.g. UPI ID, UTR number, or bank transaction ID" />
      )}
      <Input label="Note / Reference" name="note" value={partyPaymentForm.note} set={setPartyPaymentForm} />
      <ClientEmailField />
      </div>
      <p style={{ marginTop: 12, textAlign: 'right' }}>
      <button type="submit" disabled={submitAction.isSubmitting('partyPayment')}>{submitAction.isSubmitting('partyPayment') ? 'Saving…' : 'Record Payment'}</button>
      </p>
      </form>}

      <table>
      <thead>
      <tr>
      <th>Date</th>
      <th>Amount</th>
      <th>Mode</th>
      <th>Note</th>
      <th>Receipt No.</th>
      <th>Client Email</th>
      <th>Email Status</th>
      <th style={{ textAlign: 'right' }}>Actions</th>
      </tr>
      </thead>
      <tbody>
      {partyPayments.map((p) => (
      <tr key={p.id}>
        <td>{p.payment_date}</td>
        <td style={{ fontWeight: 700, color: '#16a34a' }}>{INR(p.amount)}</td>
        <td style={{ textTransform: 'uppercase', fontSize: 11 }}>{p.mode}</td>
        <td>
          {p.note || '—'}
          {p.transaction_reference && <div style={{ fontSize: 11, color: '#64748b', marginTop: 2 }}>Ref: {p.transaction_reference}</div>}
        </td>
        <td>{p.receipt_number || '—'}</td>
        <td>{p.client_email || '—'}</td>
        <td>
          <span>{p.client_email ? ({ queued: 'Queued', processing: 'Sending', sent: 'Sent', failed: 'Failed', delivered: 'Delivered', bounced: 'Bounced' }[p.email_status] || 'Queued') : 'Not requested'}</span>
          {p.receipt_email_error && <div style={{ fontSize: 11, color: '#b91c1c', marginTop: 4 }}>{p.receipt_email_error}</div>}
          {p.client_email && ['failed', 'bounced', 'sent', 'delivered'].includes(p.email_status) && (
            <button type="button" className="muted" style={{ marginLeft: 6, padding: '3px 6px', fontSize: 11 }} onClick={async () => {
              const client_email = window.prompt('Recipient email address:', p.client_email || '');
              if (client_email === null) return;
              try {
                const result = await api(`/api/admin/project-management/payments/${p.id}/receipt`, { method: 'POST', body: JSON.stringify({ client_email }) });
                setMessage(result.sent ? 'Invoice email sent' : (result.error || 'Invoice email could not be sent. Use Retry.'));
                window.location.reload();
              } catch (error) { setMessage(error.message); }
            }}>{['failed', 'bounced'].includes(p.email_status) ? 'Retry' : 'Resend'}</button>
          )}
        </td>
        <td className="actions" style={{ justifyContent: 'flex-end', display: 'flex', gap: 6 }} onClick={(e) => e.stopPropagation()}>
          {isSameDayIST(p.created_at || p.payment_date) ? (
            <>
              <button
                type="button"
                className="muted"
                style={{ padding: '4px 8px', fontSize: 12 }}
                onClick={() => {
                  setEditingPartyPaymentId(p.id);
                  setPartyPaymentForm({
                    amount: p.amount,
                    payment_date: p.payment_date ? String(p.payment_date).slice(0, 10) : today(),
                    mode: p.mode || 'bank',
                    transaction_reference: p.transaction_reference || '',
                    note: p.note || '',
                    client_email: p.client_email || '',
                    invoice_details: p.invoice_details || {},
                  });
                  setModalReadOnly(false);
                  setModalError('');
                  setPartyPaymentModal(true);
                }}
              >
                ✏️ Edit
              </button>
              {!isAgent && (
                <button className="danger" style={{ padding: '4px 8px', fontSize: 12 }} onClick={() => del('partyPayment', p.id)}>
                  Delete
                </button>
              )}
            </>
          ) : (
            <>
              <button
                type="button"
                className="muted"
                style={{ padding: '4px 8px', fontSize: 12 }}
                onClick={() => {
                  setEditingPartyPaymentId(p.id);
                  setPartyPaymentForm({
                    amount: p.amount,
                    payment_date: p.payment_date ? String(p.payment_date).slice(0, 10) : today(),
                    mode: p.mode || 'bank',
                    transaction_reference: p.transaction_reference || '',
                    note: p.note || '',
                    client_email: p.client_email || '',
                    invoice_details: p.invoice_details || {},
                  });
                  setModalReadOnly(true);
                  setModalError('');
                  setPartyPaymentModal(true);
                }}
              >
                👁️ View
              </button>
              <span title="Locked: Can only be edited or deleted within 48 hours" style={{ fontSize: 11, color: '#94a3b8' }}>
                🔒 Locked
              </span>
            </>
          )}
        </td>
      </tr>
      ))}
      {partyPayments.length === 0 && (
      <tr>
        <td colSpan={8} style={{ textAlign: 'center', padding: '2rem', color: '#64748b' }}>
          No party payments recorded yet.
        </td>
      </tr>
      )}
      </tbody>
      </table>
      </div>
    </>
  );
}
