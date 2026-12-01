'use client';

import pmStyles from '../pmStyles';
import { INR, parseExpenseItem } from '../shared';

export default function ProjectSummaryDetailModal({ open, card, onClose, onGoTo }) {
  if (!open || !card) return null;

  return (
    <>
      <style jsx>{pmStyles}</style>
      <div className="modal-overlay" style={{ zIndex: 80 }}>
        <div className="modal-card" style={{ maxWidth: card.columns?.length > 4 ? 920 : 720, maxHeight: '85vh', overflow: 'auto' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10, alignItems: 'flex-start' }}>
            <div>
              <h3 style={{ margin: 0, fontSize: 17 }}>{card.title}</h3>
              <p style={{ margin: '4px 0 0', color: '#64748b', fontSize: 13 }}>
                Total: <b style={{ color: card.valueColor || '#0f172a' }}>{card.totalLabel}</b>
              </p>
            </div>
            <button type="button" className="muted" onClick={onClose}>Close</button>
          </div>

          {card.summaryLines?.length > 0 && (
            <div style={{ marginTop: 12, display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 8 }}>
              {card.summaryLines.map((line) => (
                <div key={line.label} style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 8, padding: '8px 10px' }}>
                  <div style={{ fontSize: 11, color: '#64748b', fontWeight: 600 }}>{line.label}</div>
                  <div style={{ fontSize: 14, fontWeight: 700, color: line.color || '#0f172a' }}>{line.value}</div>
                </div>
              ))}
            </div>
          )}

          {card.note && (
            <div style={{ marginTop: 12, padding: '10px 12px', background: '#fffbeb', border: '1px solid #fde68a', borderRadius: 8, fontSize: 13, color: '#92400e' }}>
              {card.note}
            </div>
          )}

          <div style={{ marginTop: 14 }}>
            <h4 style={{ margin: '0 0 8px', fontSize: 14 }}>Details</h4>
            {(!card.rows || card.rows.length === 0) ? (
              <div style={{ padding: '18px 12px', textAlign: 'center', color: '#64748b', fontSize: 13, border: '1px dashed #cbd5e1', borderRadius: 8 }}>
                No line items loaded for this card yet.
              </div>
            ) : (
              <table>
                <thead>
                  <tr>
                    {card.columns.map((col) => (
                      <th key={col.key}>{col.label}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {card.rows.map((row, idx) => (
                    <tr key={row.id || idx}>
                      {card.columns.map((col) => (
                        <td key={col.key} style={col.bold ? { fontWeight: 700 } : undefined}>
                          {col.render ? col.render(row) : (row[col.key] ?? '—')}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', marginTop: 16 }}>
            {card.goToTab && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onGoTo?.(card.goToTab, card.goToSub);
                }}
              >
                Open {card.goToLabel || 'section'}
              </button>
            )}
            <button type="button" className="muted" onClick={onClose}>Close</button>
          </div>
        </div>
      </div>
    </>
  );
}

export function buildSummaryCards({
  project,
  partyPayments = [],
  receivedRows = [],
  expenseRows = [],
  commissionRows = [],
  staffPayments = [],
  vendorPaymentsList = [],
  projectSuppliers = [],
  projectVendors = [],
  projectLabors = [],
  projectStaff = [],
}) {
  const supplierPaid = project.total_paid_to_suppliers
    ?? projectSuppliers.reduce((sum, s) => sum + (Number(s.total_paid) || 0), 0);
  const staffDue = Math.max(0, Number(project.total_staff_cost || 0) - Number(project.total_paid_to_staff || 0));
  const profit = Number((project.profit_or_loss ?? project.profit_so_far) || 0);

  return {
    contract: {
      title: 'Contract Value',
      totalLabel: INR(project.contract_value),
      summaryLines: [
        { label: 'Contract Value', value: INR(project.contract_value) },
        { label: 'Received', value: INR(project.received) },
        { label: 'Pending', value: INR(project.pending), color: '#dc2626' },
      ],
      columns: [
        { key: 'date', label: 'Date' },
        { key: 'detail', label: 'Detail' },
        { key: 'amount', label: 'Amount', bold: true },
      ],
      rows: [
        {
          id: 'contract',
          date: project.start_date || '—',
          detail: `Project contract · ${project.name}`,
          amount: INR(project.contract_value),
        },
      ],
      goToTab: 'payments',
      goToSub: 'party',
      goToLabel: 'Party Payments',
    },
    received: {
      title: 'Received from Party',
      totalLabel: INR(project.received),
      valueColor: '#16a34a',
      summaryLines: [
        { label: 'Total Received', value: INR(project.received), color: '#16a34a' },
        { label: 'Payments count', value: String(partyPayments.length) },
      ],
      columns: [
        { key: 'payment_date', label: 'Date' },
        { key: 'mode', label: 'Mode' },
        { key: 'note', label: 'Note' },
        { key: 'amount', label: 'Amount', bold: true, render: (r) => INR(r.amount) },
      ],
      rows: partyPayments,
      goToTab: 'payments',
      goToSub: 'party',
      goToLabel: 'Party Payments',
    },
    pending: {
      title: 'Pending from Party',
      totalLabel: INR(project.pending),
      valueColor: '#dc2626',
      summaryLines: [
        { label: 'Contract', value: INR(project.contract_value) },
        { label: 'Received', value: INR(project.received), color: '#16a34a' },
        { label: 'Pending', value: INR(project.pending), color: '#dc2626' },
      ],
      note: 'Pending = Contract Value − Received from Party.',
      columns: [
        { key: 'label', label: 'Item' },
        { key: 'amount', label: 'Amount', bold: true },
      ],
      rows: [
        { id: 1, label: 'Contract Value', amount: INR(project.contract_value) },
        { id: 2, label: 'Received from Party', amount: INR(project.received) },
        { id: 3, label: 'Pending from Party', amount: INR(project.pending) },
      ],
      goToTab: 'payments',
      goToSub: 'party',
      goToLabel: 'Party Payments',
    },
    labour: {
      title: 'Total Labour Cost',
      totalLabel: INR(project.total_labour_cost),
      summaryLines: [
        {
          label: 'Service Provider',
          value: INR(project.vendor_labour_cost ?? (Number(project.daily_labour_cost || 0) + Number(project.contract_labour_cost || 0))),
        },
        { label: 'Individual Labor', value: INR(project.individual_labour_cost || 0) },
        { label: 'Total', value: INR(project.total_labour_cost) },
      ],
      columns: [
        { key: 'name', label: 'Name' },
        { key: 'type', label: 'Type' },
        { key: 'rate', label: 'Rate / Contract' },
        { key: 'earned', label: 'Earned', bold: true },
        { key: 'paid', label: 'Paid' },
        { key: 'due', label: 'Due' },
      ],
      rows: [
        ...projectVendors.map((v) => {
          const earned = Number(v.total_earned ?? v.earned ?? 0);
          const paid = Number(v.total_paid || 0);
          const due = Number(v.balance_due ?? v.balance ?? (earned - paid));
          const rateLabel = v.pay_type === 'contract'
            ? `Contract ${INR(v.contract_amount || 0)}`
            : `Daily ${INR(v.daily_rate || 0)}`;
          return {
            id: `v-${v.id}`,
            name: v.vendor_name || v.name || `Vendor #${v.id}`,
            type: 'Service Provider / Contractor',
            rate: `${rateLabel}${v.work_description ? ` · ${v.work_description}` : ''}`,
            earned: INR(earned),
            paid: INR(paid),
            due: INR(due),
          };
        }),
        ...projectLabors.map((l) => {
          const earned = Number(l.total_earned || 0);
          const paid = Number(l.total_paid || 0);
          const due = Number(l.balance_due ?? (earned - paid));
          return {
            id: `l-${l.id}`,
            name: l.name || `Labor #${l.id}`,
            type: 'Labor',
            rate: `${INR(l.daily_rate || 0)}/day${l.trade ? ` · ${l.trade}` : ''}`,
            earned: INR(earned),
            paid: INR(paid),
            due: INR(due),
          };
        }),
      ],
      goToTab: 'labor',
      goToLabel: 'Labor',
    },
    material: {
      title: 'Total Material Cost',
      totalLabel: INR(project.total_material_cost),
      valueColor: '#0369a1',
      summaryLines: [
        { label: 'Direct Material', value: INR(project.direct_material_cost), color: '#0369a1' },
        { label: 'Vendor Material', value: INR(project.total_vendor_material_cost) },
        { label: 'Total', value: INR(project.total_material_cost), color: '#0369a1' },
      ],
      columns: [
        { key: 'received_date', label: 'Date' },
        { key: 'material_name', label: 'Material' },
        { key: 'supplier_name', label: 'Supplier' },
        { key: 'quantity', label: 'Qty' },
        { key: 'amount', label: 'Amount', bold: true, render: (r) => INR(r.amount) },
      ],
      rows: receivedRows.filter((r) => !r.transfer_in),
      goToTab: 'construction',
      goToSub: 'assets',
      goToLabel: 'Construction',
    },
    staff: {
      title: 'Staff Cost',
      totalLabel: INR(project.total_staff_cost || 0),
      valueColor: '#0284c7',
      summaryLines: [
        { label: 'Staff Cost', value: INR(project.total_staff_cost || 0), color: '#0284c7' },
        { label: 'Paid', value: INR(project.total_paid_to_staff || 0), color: '#16a34a' },
        { label: 'Due', value: INR(staffDue), color: '#dc2626' },
      ],
      columns: [
        { key: 'name', label: 'Staff' },
        { key: 'role', label: 'Role' },
        { key: 'rate', label: 'Rate' },
        { key: 'earned', label: 'Earned', bold: true },
        { key: 'paid', label: 'Paid' },
        { key: 'due', label: 'Due' },
      ],
      rows: (projectStaff.length > 0
        ? projectStaff
        : staffPayments.reduce((acc, p) => {
          const sid = p.staff_id || p.id;
          if (!acc.find((x) => Number(x.id) === Number(sid))) {
            acc.push({
              id: sid,
              name: p.staff_name || p.name || `Staff #${sid}`,
              role: p.role || '—',
              pay_type: p.payment_type || '—',
              salary_rate: 0,
              total_salary_earned: 0,
              total_paid: Number(p.amount || 0),
              balance_due: 0,
            });
          } else {
            const row = acc.find((x) => Number(x.id) === Number(sid));
            row.total_paid = Number(row.total_paid || 0) + Number(p.amount || 0);
          }
          return acc;
        }, [])
      ).map((s) => {
        const earned = Number(s.total_salary_earned ?? s.total_earned ?? 0) + Number(s.total_commission_earned || 0);
        const paid = Number(s.total_paid || 0);
        const due = Number(s.balance_due ?? Math.max(0, earned - paid));
        const rate = s.pay_type === 'monthly'
          ? `Monthly ${INR(s.salary_rate || 0)}`
          : s.pay_type === 'per_day'
            ? `Per day ${INR(s.salary_rate || 0)}`
            : (s.salary_rate ? INR(s.salary_rate) : (s.pay_type || '—'));
        return {
          id: s.id,
          name: s.name,
          role: s.role || '—',
          rate,
          earned: INR(earned),
          paid: INR(paid),
          due: INR(due),
        };
      }),
      goToTab: 'staff',
      goToLabel: 'Staff',
    },
    commission: {
      title: 'Commission',
      totalLabel: INR(project.total_commission || 0),
      valueColor: '#d97706',
      columns: [
        { key: 'commission_date', label: 'Date' },
        { key: 'person_name', label: 'Person' },
        { key: 'note', label: 'Note' },
        { key: 'amount', label: 'Amount', bold: true, render: (r) => INR(r.amount) },
      ],
      rows: commissionRows,
      goToTab: 'commission',
      goToLabel: 'Commission',
    },
    expenses: {
      title: 'Other Expenses',
      totalLabel: INR(project.total_other_expenses),
      columns: [
        { key: 'expense_date', label: 'Date' },
        { key: 'category', label: 'Category', render: (r) => parseExpenseItem(r).category || r.category },
        { key: 'item', label: 'Item', render: (r) => parseExpenseItem(r).item_name || '—' },
        { key: 'note', label: 'Note', render: (r) => parseExpenseItem(r).note || '—' },
        { key: 'amount', label: 'Amount', bold: true, render: (r) => INR(r.amount) },
      ],
      rows: expenseRows,
      goToTab: 'construction',
      goToSub: 'expenses',
      goToLabel: 'Other Expenses',
    },
    total_expense: {
      title: 'Total Project Expense',
      totalLabel: INR(project.total_expense),
      valueColor: '#b45309',
      note: 'Labour + Material + Staff + Commission + Other Expenses',
      columns: [
        { key: 'label', label: 'Component' },
        { key: 'amount', label: 'Amount', bold: true },
      ],
      rows: [
        { id: 1, label: 'Labour Cost', amount: INR(project.total_labour_cost) },
        { id: 2, label: 'Material Cost', amount: INR(project.total_material_cost) },
        { id: 3, label: 'Staff Cost', amount: INR(project.total_staff_cost || 0) },
        { id: 4, label: 'Commission', amount: INR(project.total_commission || 0) },
        { id: 5, label: 'Other Expenses', amount: INR(project.total_other_expenses) },
        { id: 6, label: 'Total Project Expense', amount: INR(project.total_expense) },
      ],
    },
    paid_contractors: {
      title: 'Paid to Contractors',
      totalLabel: INR(project.total_paid_to_vendors),
      valueColor: '#ea580c',
      columns: [
        { key: 'payment_date', label: 'Date' },
        { key: 'vendor_name', label: 'Contractor' },
        { key: 'payment_type', label: 'Type' },
        { key: 'amount', label: 'Amount', bold: true, render: (r) => INR(r.amount) },
      ],
      rows: vendorPaymentsList,
      goToTab: 'payments',
      goToSub: 'vendor',
      goToLabel: 'Contractor Payments',
    },
    paid_vendors: {
      title: 'Paid to Vendors',
      totalLabel: INR(supplierPaid),
      valueColor: '#0284c7',
      columns: [
        { key: 'supplier_name', label: 'Vendor' },
        { key: 'total_supplied', label: 'Supplied', render: (r) => INR(r.total_supplied || r.total_delivered || 0) },
        { key: 'total_paid', label: 'Paid', bold: true, render: (r) => INR(r.total_paid || 0) },
        { key: 'balance', label: 'Balance', render: (r) => INR(r.balance || Math.max(0, Number(r.total_supplied || r.total_delivered || 0) - Number(r.total_paid || 0))) },
      ],
      rows: projectSuppliers,
      goToTab: 'suppliers',
      goToLabel: 'Vendors',
    },
    paid_staff: {
      title: 'Paid to Staff',
      totalLabel: INR(project.total_paid_to_staff || 0),
      valueColor: '#16a34a',
      columns: [
        { key: 'payment_date', label: 'Date' },
        { key: 'staff_name', label: 'Staff', render: (r) => r.staff_name || r.name || `Staff #${r.staff_id || r.id}` },
        { key: 'payment_type', label: 'Type' },
        { key: 'amount', label: 'Amount', bold: true, render: (r) => INR(r.amount) },
      ],
      rows: staffPayments,
      goToTab: 'payments',
      goToSub: 'staff',
      goToLabel: 'Staff Payments',
    },
    balance_due: {
      title: 'Total Balance Due',
      totalLabel: INR(project.total_pending_payable || 0),
      valueColor: '#dc2626',
      note: 'Total pending payable across contractors / vendors / staff.',
      columns: [
        { key: 'label', label: 'Item' },
        { key: 'amount', label: 'Amount', bold: true },
      ],
      rows: [
        { id: 1, label: 'Total Pending Payable', amount: INR(project.total_pending_payable || 0) },
        { id: 2, label: 'Staff Due', amount: INR(staffDue) },
      ],
      goToTab: 'payments',
      goToLabel: 'Payments',
    },
    profit: {
      title: 'Profit So Far',
      totalLabel: INR(profit),
      valueColor: profit >= 0 ? '#16a34a' : '#dc2626',
      note: 'Profit = Received from Party − Total Project Expense (approx).',
      columns: [
        { key: 'label', label: 'Item' },
        { key: 'amount', label: 'Amount', bold: true },
      ],
      rows: [
        { id: 1, label: 'Received from Party', amount: INR(project.received) },
        { id: 2, label: 'Total Project Expense', amount: INR(project.total_expense) },
        { id: 3, label: 'Profit So Far', amount: INR(profit) },
      ],
    },
  };
}
