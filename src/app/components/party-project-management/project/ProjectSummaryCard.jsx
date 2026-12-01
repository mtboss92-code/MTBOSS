'use client';

import { useMemo, useState } from 'react';
import { usePm } from '../PmContext';
import pmStyles from '../pmStyles';
import { INR } from '../shared';
import ProjectSummaryDetailModal, { buildSummaryCards } from './ProjectSummaryDetailModal';

function ClickStat({ title, value, valueColor, sub, onClick, style }) {
  return (
    <button
      type="button"
      className="stat"
      onClick={onClick}
      title="Click for details"
      style={{
        cursor: 'pointer',
        textAlign: 'left',
        width: '100%',
        background: style?.background || '#f8fafc',
        border: style?.border || '1px solid #e2e8f0',
        color: '#0f172a',
        padding: '10px 12px',
        borderRadius: 6,
      }}
    >
      <small style={{ display: 'block', fontSize: 11, color: style?.labelColor || '#64748b', fontWeight: 600, textTransform: 'uppercase', marginBottom: 4 }}>
        {title}
      </small>
      <b style={{ fontSize: 16, color: valueColor || '#0f172a' }}>{value}</b>
      {sub && (
        <span style={{ fontSize: 10, color: '#64748b', display: 'block', marginTop: 2 }}>
          {sub}
        </span>
      )}
      <span style={{ fontSize: 10, color: '#94a3b8', display: 'block', marginTop: 4 }}>Click for details</span>
    </button>
  );
}

export default function ProjectSummaryCard() {
  const {
    isAgent, submitAction, setScreen, isSupervisor, hasAgentPayment, hasAgentLabor,
    hasAgentConstruction, party, project, setProjectForm, projectSuppliers, setModalError,
    projectAgents, allAgentsList, assignAgentModal, setAssignAgentModal, assigningAgentId,
    setAssigningAgentId, openDeleteProjectModal, assignAgent, removeAgent,
    partyPayments, receivedRows, expenseRows, commissionRows, staffPayments, vendorPaymentsList,
    projectVendors, projectLabors, projectStaff, handleSectionChange, handlePaymentsSubChange,
    handleConstructionSubChange, loadProjectStaff, loadStaffPayments, loadProjectLabors,
  } = usePm();

  const [detailKey, setDetailKey] = useState(null);

  const cards = useMemo(
    () => buildSummaryCards({
      project,
      partyPayments,
      receivedRows,
      expenseRows,
      commissionRows,
      staffPayments,
      vendorPaymentsList,
      projectSuppliers,
      projectVendors,
      projectLabors,
      projectStaff,
    }),
    [
      project,
      partyPayments,
      receivedRows,
      expenseRows,
      commissionRows,
      staffPayments,
      vendorPaymentsList,
      projectSuppliers,
      projectVendors,
      projectLabors,
      projectStaff,
    ]
  );

  const openCard = (key) => {
    setDetailKey(key);
    if (!project?.id) return;
    if (key === 'staff') {
      loadProjectStaff?.(project.id);
      loadStaffPayments?.(project.id);
    } else if (key === 'labour') {
      loadProjectLabors?.(project.id);
    }
  };
  const activeCard = detailKey ? cards[detailKey] : null;

  const goTo = (tab, sub) => {
    if (!tab) return;
    if (tab === 'payments' && sub) {
      handleSectionChange('payments');
      handlePaymentsSubChange?.(sub);
      return;
    }
    if (tab === 'construction' && sub) {
      handleSectionChange('construction');
      handleConstructionSubChange?.(sub);
      return;
    }
    handleSectionChange(tab);
  };

  const profit = Number((project.profit_or_loss ?? project.profit_so_far) || 0);
  const supplierPaid = project.total_paid_to_suppliers
    ?? projectSuppliers.reduce((sum, s) => sum + (Number(s.total_paid) || 0), 0);

  return (
    <>
      <style jsx>{pmStyles}</style>
      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 8 }}>
          <div>
            <h3 style={{ margin: 0, fontSize: 20 }}>{project.name}</h3>
            <p style={{ margin: '4px 0 0', color: '#64748b', fontSize: 13 }}>
              Party: <b>{project.party_name}</b> &bull; Site: {project.site_address || 'No address'} &bull; Status: <b>{project.status}</b> &bull; Running: <b>{project.days_running || 0} days</b>
            </p>
          </div>
          <div style={{ display: 'flex', gap: 6 }}>
            {!isAgent && !isSupervisor && (
              <button onClick={() => setAssignAgentModal(true)}>+ Assign Agent</button>
            )}
            <button
              className="muted"
              onClick={() => {
                setProjectForm(project);
                setScreen('projectForm');
              }}
            >
              Edit Project
            </button>
            {!isAgent && !isSupervisor && (
              <button
                className="danger"
                onClick={() => openDeleteProjectModal(project, party?.party?.name || project.party_name)}
              >
                Delete Project
              </button>
            )}
          </div>
        </div>

        {projectAgents.length > 0 && (
          <div style={{ marginTop: 10, display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            <span style={{ fontSize: 11, color: '#64748b', fontWeight: 600, alignSelf: 'center' }}>Agents:</span>
            {projectAgents.map((a) => (
              <span key={a.id} style={{ display: 'inline-flex', alignItems: 'center', gap: 4, background: '#eff6ff', border: '1px solid #bfdbfe', borderRadius: 20, padding: '2px 10px', fontSize: 12, fontWeight: 600, color: '#1d4ed8' }}>
                {a.name}
                {!isSupervisor && !isAgent && (
                  <button onClick={() => removeAgent(a.id)} style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer', fontSize: 13, lineHeight: 1, padding: '0 2px' }}>&times;</button>
                )}
              </span>
            ))}
          </div>
        )}

        {assignAgentModal && (
          <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 2000, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <div style={{ background: '#fff', borderRadius: 10, padding: '1.5rem', width: 360, boxShadow: '0 8px 30px rgba(0,0,0,0.15)' }}>
              <h4 style={{ margin: '0 0 12px' }}>Assign Agent to Project</h4>
              <select
                value={assigningAgentId}
                onChange={(e) => setAssigningAgentId(e.target.value)}
                style={{ width: '100%', padding: '8px', borderRadius: 6, border: '1px solid #e2e8f0', marginBottom: 12 }}
              >
                <option value="">-- Select Agent --</option>
                {allAgentsList
                  .filter((a) => !projectAgents.find((pa) => pa.id === a.id))
                  .map((a) => (
                    <option key={a.id} value={a.id}>{a.name} ({a.city || 'No city'})</option>
                  ))}
              </select>
              <div style={{ display: 'flex', gap: 8 }}>
                <button onClick={() => submitAction.submit('agent', assignAgent, { successMessage: 'Agent assigned successfully', onError: setModalError })} disabled={!assigningAgentId || submitAction.isSubmitting('agent')}>{submitAction.isSubmitting('agent') ? 'Adding…' : 'Assign Agent'}</button>
                <button className="muted" disabled={submitAction.isSubmitting('agent')} onClick={() => { setAssignAgentModal(false); setAssigningAgentId(''); }}>Cancel</button>
              </div>
            </div>
          </div>
        )}

        <div className="stats" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))' }}>
          {hasAgentPayment && (
            <>
              <ClickStat title="Contract Value" value={INR(project.contract_value)} onClick={() => openCard('contract')} />
              <ClickStat title="Received from Party" value={INR(project.received)} valueColor="#16a34a" onClick={() => openCard('received')} />
              <ClickStat title="Pending from Party" value={INR(project.pending)} valueColor="#dc2626" onClick={() => openCard('pending')} />
            </>
          )}
          {!isSupervisor && (
            <>
              {hasAgentLabor && (
                <ClickStat
                  title="Total Labour Cost"
                  value={INR(project.total_labour_cost)}
                  sub={`Service Provider: ${INR(project.vendor_labour_cost ?? (Number(project.daily_labour_cost || 0) + Number(project.contract_labour_cost || 0)))} | Labor: ${INR(project.individual_labour_cost || 0)}`}
                  onClick={() => openCard('labour')}
                />
              )}
              {hasAgentConstruction && (
                <>
                  <ClickStat
                    title="Total Material Cost"
                    value={INR(project.total_material_cost)}
                    valueColor="#0369a1"
                    sub={`Dir: ${INR(project.direct_material_cost)} | Ven: ${INR(project.total_vendor_material_cost)}`}
                    onClick={() => openCard('material')}
                  />
                  <ClickStat
                    title="Staff Cost"
                    value={INR(project.total_staff_cost || 0)}
                    valueColor="#0284c7"
                    sub={`Paid: ${INR(project.total_paid_to_staff || 0)} | Due: ${INR(Math.max(0, Number(project.total_staff_cost || 0) - Number(project.total_paid_to_staff || 0)))}`}
                    onClick={() => openCard('staff')}
                  />
                  <ClickStat
                    title="Commission"
                    value={INR(project.total_commission || 0)}
                    valueColor="#d97706"
                    onClick={() => openCard('commission')}
                  />
                  <ClickStat
                    title="Other Expenses"
                    value={INR(project.total_other_expenses)}
                    onClick={() => openCard('expenses')}
                  />
                </>
              )}
              {hasAgentPayment && (
                <>
                  <ClickStat
                    title="Total Project Expense"
                    value={INR(project.total_expense)}
                    valueColor="#b45309"
                    sub="Labour + Mat + Staff + Comm + Exp"
                    onClick={() => openCard('total_expense')}
                  />
                  <ClickStat
                    title="Paid to Contractors"
                    value={INR(project.total_paid_to_vendors)}
                    valueColor="#ea580c"
                    onClick={() => openCard('paid_contractors')}
                  />
                  <ClickStat
                    title="Paid to Vendors"
                    value={INR(supplierPaid)}
                    valueColor="#0284c7"
                    onClick={() => openCard('paid_vendors')}
                  />
                  <ClickStat
                    title="Paid to Staff"
                    value={INR(project.total_paid_to_staff || 0)}
                    valueColor="#16a34a"
                    onClick={() => openCard('paid_staff')}
                  />
                  <ClickStat
                    title="Total Balance Due"
                    value={INR(project.total_pending_payable || 0)}
                    valueColor="#dc2626"
                    sub="Total Pending Payable"
                    onClick={() => openCard('balance_due')}
                  />
                  <ClickStat
                    title="Profit So Far"
                    value={INR(profit)}
                    valueColor={profit >= 0 ? '#16a34a' : '#dc2626'}
                    style={{
                      background: profit >= 0 ? '#f0fdf4' : '#fef2f2',
                      border: `1px solid ${profit >= 0 ? '#bbf7d0' : '#fecaca'}`,
                      labelColor: profit >= 0 ? '#166534' : '#991b1b',
                    }}
                    onClick={() => openCard('profit')}
                  />
                </>
              )}
            </>
          )}
        </div>
      </div>

      <ProjectSummaryDetailModal
        open={Boolean(activeCard)}
        card={activeCard}
        onClose={() => setDetailKey(null)}
        onGoTo={goTo}
      />
    </>
  );
}
