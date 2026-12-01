'use client';

import { useCallback, useEffect, useState } from 'react';
import { usePm } from '../PmContext';
import { api, uploadFile } from '../api';
import pmStyles from '../pmStyles';
import {
  assetConfirmBlank,
  assetIssueBlank,
  assetLossBlank,
  assetLotBlank,
  assetReturnBlank,
} from './assetInventoryShared';
import AssetLotModal from './AssetLotModal';
import AssetIssueModal from './AssetIssueModal';
import AssetReturnModal from './AssetReturnModal';
import AssetConfirmReceiptModal from './AssetConfirmReceiptModal';
import AssetLossModal from './AssetLossModal';
import AssetHistoryModal from './AssetHistoryModal';
import AssetLotsTable from './AssetLotsTable';
import AssetMovementsTable from './AssetMovementsTable';
import AssetLossesTable from './AssetLossesTable';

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

function qtyOnLot(lot, locationType, projectId) {
  const bals = parseBalances(lot);
  if (locationType === 'warehouse') {
    const wh = bals.find((b) => b.location_type === 'warehouse');
    return Number(wh?.quantity || lot?.warehouse_qty || 0);
  }
  const match = bals.find(
    (b) => b.location_type === 'project' && Number(b.project_id) === Number(projectId)
  );
  return Number(match?.quantity || 0);
}

export default function AssetInventoryView() {
  const {
    project,
    projectStaff = [],
    allProjectsList = [],
    isSupervisor,
    setMessage,
  } = usePm();

  const [loading, setLoading] = useState(false);
  const [lots, setLots] = useState([]);
  const [movements, setMovements] = useState([]);
  const [losses, setLosses] = useState([]);
  const [projectsForTransfer, setProjectsForTransfer] = useState([]);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [innerTab, setInnerTab] = useState('lots');

  const [lotModal, setLotModal] = useState(false);
  const [lotForm, setLotForm] = useState(assetLotBlank);
  const [billFile, setBillFile] = useState(null);

  const [issueModal, setIssueModal] = useState(false);
  const [issueMode, setIssueMode] = useState('issue');
  const [issueForm, setIssueForm] = useState(assetIssueBlank);

  const [returnModal, setReturnModal] = useState(false);
  const [returnForm, setReturnForm] = useState(assetReturnBlank);

  const [confirmModal, setConfirmModal] = useState(false);
  const [confirmForm, setConfirmForm] = useState(assetConfirmBlank);
  const [photoFile, setPhotoFile] = useState(null);

  const [lossModal, setLossModal] = useState(false);
  const [lossForm, setLossForm] = useState(assetLossBlank);

  const [historyModal, setHistoryModal] = useState(false);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [historyData, setHistoryData] = useState(null);
  const [historyName, setHistoryName] = useState('');

  const loadData = useCallback(async () => {
    if (!project?.id) return;
    setLoading(true);
    try {
      const [lotRes, mvRes, lossRes, projRes] = await Promise.all([
        api(`/api/admin/project-management/material-lots?projectId=${project.id}&pageSize=100&includeWarehouse=1`),
        api(`/api/admin/project-management/material-movements?projectId=${project.id}&pageSize=100`),
        api(`/api/admin/project-management/material-losses?projectId=${project.id}&pageSize=100`),
        api('/api/admin/project-management/projects?pageSize=200').catch(() => ({ data: [] })),
      ]);
      setLots(lotRes.data || []);
      setMovements(mvRes.data || []);
      setLosses(lossRes.data || []);
      setProjectsForTransfer(projRes.data || []);
    } catch (e) {
      setMessage(e.message || 'Failed to load asset inventory');
    } finally {
      setLoading(false);
    }
  }, [project?.id, setMessage]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const pendingCount = movements.filter(
    (m) => m.status === 'dispatched' && Number(m.to_project_id) === Number(project?.id)
  ).length;

  const openLotModal = (acquisitionType = 'company_owned') => {
    setError('');
    setBillFile(null);
    setLotForm({
      ...assetLotBlank,
      acquisition_type: acquisitionType,
      purchase_project_id: acquisitionType === 'site_purchase' ? project.id : '',
      initial_location_type: acquisitionType === 'company_owned' ? 'warehouse' : 'project',
      initial_project_id: acquisitionType === 'company_owned' ? '' : project.id,
    });
    setLotModal(true);
  };

  const saveLot = async () => {
    if (!project?.id) return;
    setSaving(true);
    setError('');
    try {
      let bill_url = lotForm.bill_url;
      let bill_filename = lotForm.bill_filename;
      if (billFile) {
        const uploaded = await uploadFile(billFile);
        bill_url = uploaded.url;
        bill_filename = uploaded.filename;
      }

      const payload = {
        ...lotForm,
        purchase_project_id: lotForm.acquisition_type === 'site_purchase' ? project.id : null,
        initial_location_type: lotForm.acquisition_type === 'company_owned' ? 'warehouse' : 'project',
        initial_project_id: lotForm.acquisition_type === 'company_owned' ? null : project.id,
        rate: isSupervisor ? 0 : Number(lotForm.rate || 0),
        amount: isSupervisor ? 0 : (lotForm.amount !== '' ? Number(lotForm.amount) : undefined),
        bill_url,
        bill_filename,
      };

      await api('/api/admin/project-management/material-lots', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      setLotModal(false);
      setBillFile(null);
      setMessage(
        lotForm.acquisition_type === 'site_purchase'
          ? 'Site purchase lot recorded. Purchase cost stays on this project.'
          : 'Asset lot recorded'
      );
      setInnerTab('lots');
      await loadData();
    } catch (e) {
      setError(e.message || 'Could not save lot');
    } finally {
      setSaving(false);
    }
  };

  const openIssue = (lot, from = 'warehouse') => {
    setError('');
    setIssueMode('issue');
    setIssueForm({
      ...assetIssueBlank,
      lot_id: lot.id,
      material_name: lot.material_name,
      unit: lot.unit || lot.material_unit || 'pcs',
      available_qty: from === 'warehouse' ? qtyOnLot(lot, 'warehouse') : qtyOnLot(lot, 'project', project.id),
      from_location_type: from,
      from_project_id: from === 'project' ? project.id : '',
      to_location_type: 'project',
      to_project_id: project.id,
    });
    setIssueModal(true);
  };

  const openTransfer = (lot) => {
    setError('');
    setIssueMode('transfer');
    setIssueForm({
      ...assetIssueBlank,
      lot_id: lot.id,
      material_name: lot.material_name,
      unit: lot.unit || lot.material_unit || 'pcs',
      available_qty: qtyOnLot(lot, 'project', project.id),
      from_location_type: 'project',
      from_project_id: project.id,
      to_location_type: 'project',
      to_project_id: '',
    });
    setIssueModal(true);
  };

  const otherSiteBalances = (lot) => {
    const bals = parseBalances(lot);
    return bals.filter(
      (b) => b.location_type === 'project'
        && Number(b.project_id) !== Number(project.id)
        && Number(b.quantity) > 0
    );
  };

  const openReturn = (lot) => {
    setError('');
    setReturnForm({
      ...assetReturnBlank,
      lot_id: lot.id,
      material_name: lot.material_name,
      unit: lot.unit || lot.material_unit || 'pcs',
      available_qty: qtyOnLot(lot, 'project', project.id),
      return_mode: 'this_site',
      from_project_id: project.id,
      from_project_name: project.name,
      return_to: 'warehouse',
      other_site_options: [],
      returned_good: '',
      damaged_qty: '',
      missing_qty: '',
    });
    setReturnModal(true);
  };

  const openReturnFromOther = (lot) => {
    setError('');
    const options = otherSiteBalances(lot).map((b) => ({
      project_id: Number(b.project_id),
      project_name: b.project_name || `Site #${b.project_id}`,
      quantity: Number(b.quantity || 0),
    }));
    if (options.length === 0) {
      setMessage('Is lot ki quantity kisi dusri site par available nahi hai. Pehle transfer confirm karein.');
      return;
    }
    const first = options[0];
    setReturnForm({
      ...assetReturnBlank,
      lot_id: lot.id,
      material_name: lot.material_name,
      unit: lot.unit || lot.material_unit || 'pcs',
      return_mode: 'other_site',
      from_project_id: first.project_id,
      from_project_name: first.project_name,
      available_qty: first.quantity,
      return_to: 'this_site',
      other_site_options: options,
      returned_good: '',
      damaged_qty: '',
      missing_qty: '',
    });
    setReturnModal(true);
  };

  const saveReturn = async () => {
    setSaving(true);
    setError('');
    try {
      const returnedGood = Number(returnForm.returned_good || 0);
      const damagedQty = Number(returnForm.damaged_qty || 0);
      const missingQty = Number(returnForm.missing_qty || 0);
      const totalOut = returnedGood + damagedQty + missingQty;
      const fromProjectId = returnForm.return_mode === 'other_site'
        ? Number(returnForm.from_project_id)
        : Number(project.id);
      const toWarehouse = returnForm.return_to !== 'this_site';

      if (!Number.isInteger(fromProjectId)) throw new Error('Returning site is required');
      if (totalOut <= 0) throw new Error('Enter returned / damaged / missing quantity');
      if (totalOut - Number(returnForm.available_qty || 0) > 0.0001) {
        throw new Error('Total cannot exceed quantity available at returning site');
      }
      if (!toWarehouse && Number(fromProjectId) === Number(project.id)) {
        throw new Error('Return destination must be different from source site');
      }

      if (returnedGood > 0) {
        await api('/api/admin/project-management/material-movements', {
          method: 'POST',
          body: JSON.stringify({
            lot_id: returnForm.lot_id,
            quantity_dispatched: returnedGood,
            quantity_received: returnedGood,
            auto_confirm: true,
            from_location_type: 'project',
            from_project_id: fromProjectId,
            to_location_type: toWarehouse ? 'warehouse' : 'project',
            to_project_id: toWarehouse ? null : project.id,
            issued_by: returnForm.issued_by,
            received_by: returnForm.received_by || returnForm.issued_by,
            dispatch_date: returnForm.dispatch_date,
            received_date: returnForm.dispatch_date,
            note: returnForm.note || (toWarehouse
              ? 'Return to warehouse'
              : `Return back to ${project.name || 'this site'}`),
          }),
        });
      }

      if (damagedQty > 0) {
        await api('/api/admin/project-management/material-losses', {
          method: 'POST',
          body: JSON.stringify({
            lot_id: returnForm.lot_id,
            quantity: damagedQty,
            loss_type: 'damaged',
            location_type: 'project',
            project_id: fromProjectId,
            loss_date: returnForm.dispatch_date,
            reported_by: returnForm.issued_by,
            note: returnForm.note || 'Damaged during return/recovery',
          }),
        });
      }

      if (missingQty > 0) {
        await api('/api/admin/project-management/material-losses', {
          method: 'POST',
          body: JSON.stringify({
            lot_id: returnForm.lot_id,
            quantity: missingQty,
            loss_type: 'missing',
            location_type: 'project',
            project_id: fromProjectId,
            loss_date: returnForm.dispatch_date,
            reported_by: returnForm.issued_by,
            note: returnForm.note || 'Missing during return/recovery',
          }),
        });
      }

      setReturnModal(false);
      setMessage(`Return saved. Good: ${returnedGood}, Damaged: ${damagedQty}, Missing: ${missingQty}`);
      setInnerTab('movements');
      await loadData();
    } catch (e) {
      setError(e.message || 'Could not save return');
    } finally {
      setSaving(false);
    }
  };

  const saveIssue = async () => {
    setSaving(true);
    setError('');
    try {
      const qty = Number(issueForm.quantity);
      // Site-to-site transfer: stock should land on destination immediately
      // so return from that site can be recorded.
      const isTransfer = issueMode === 'transfer'
        || (issueForm.from_location_type === 'project'
          && issueForm.to_location_type === 'project'
          && Number(issueForm.from_project_id) !== Number(issueForm.to_project_id));

      await api('/api/admin/project-management/material-movements', {
        method: 'POST',
        body: JSON.stringify({
          lot_id: issueForm.lot_id,
          quantity_dispatched: qty,
          quantity_received: isTransfer ? qty : undefined,
          auto_confirm: isTransfer ? true : undefined,
          from_location_type: issueForm.from_location_type,
          from_project_id: issueForm.from_location_type === 'project' ? issueForm.from_project_id : null,
          to_location_type: issueForm.to_location_type,
          to_project_id: issueForm.to_location_type === 'project' ? issueForm.to_project_id : null,
          issued_by: issueForm.issued_by,
          loaded_by: issueForm.loaded_by,
          received_by: isTransfer ? (issueForm.loaded_by || issueForm.issued_by) : undefined,
          dispatch_date: issueForm.dispatch_date,
          received_date: isTransfer ? issueForm.dispatch_date : undefined,
          note: issueForm.note,
        }),
      });
      setIssueModal(false);
      setMessage(isTransfer
        ? 'Transfer saved. Destination site stock updated. Ab us site se return record kar sakte ho.'
        : 'Material dispatched. Waiting for destination confirmation.');
      setInnerTab('movements');
      await loadData();
    } catch (e) {
      setError(e.message || 'Could not dispatch material');
    } finally {
      setSaving(false);
    }
  };

  const openConfirm = (mv) => {
    setError('');
    setPhotoFile(null);
    setConfirmForm({
      ...assetConfirmBlank,
      movement_id: mv.id,
      material_name: mv.material_name,
      quantity_dispatched: Number(mv.quantity_dispatched),
      quantity_received: String(mv.quantity_dispatched),
    });
    setConfirmModal(true);
  };

  const saveConfirm = async () => {
    setSaving(true);
    setError('');
    try {
      let receipt_photo_url = confirmForm.receipt_photo_url;
      let receipt_photo_filename = confirmForm.receipt_photo_filename;
      if (photoFile) {
        const uploaded = await uploadFile(photoFile);
        receipt_photo_url = uploaded.url;
        receipt_photo_filename = uploaded.filename;
      }
      await api(`/api/admin/project-management/material-movements/${confirmForm.movement_id}`, {
        method: 'PATCH',
        body: JSON.stringify({
          action: 'confirm',
          quantity_received: Number(confirmForm.quantity_received),
          received_by: confirmForm.received_by,
          received_date: confirmForm.received_date,
          note: confirmForm.note,
          receipt_photo_url,
          receipt_photo_filename,
        }),
      });
      setConfirmModal(false);
      setPhotoFile(null);
      setMessage('Receipt confirmed');
      await loadData();
    } catch (e) {
      setError(e.message || 'Could not confirm receipt');
    } finally {
      setSaving(false);
    }
  };

  const openLoss = (lot) => {
    setError('');
    setLossForm({
      ...assetLossBlank,
      lot_id: lot.id,
      material_name: lot.material_name,
      unit: lot.unit || lot.material_unit || 'pcs',
      available_qty: qtyOnLot(lot, 'project', project.id),
      location_type: 'project',
      project_id: project.id,
    });
    setLossModal(true);
  };

  const saveLoss = async () => {
    setSaving(true);
    setError('');
    try {
      await api('/api/admin/project-management/material-losses', {
        method: 'POST',
        body: JSON.stringify(lossForm),
      });
      setLossModal(false);
      setMessage('Loss recorded');
      setInnerTab('losses');
      await loadData();
    } catch (e) {
      setError(e.message || 'Could not save loss');
    } finally {
      setSaving(false);
    }
  };

  const openHistory = async (lot) => {
    setHistoryModal(true);
    setHistoryLoading(true);
    setHistoryName(lot.material_name);
    setHistoryData(null);
    try {
      const res = await api(
        `/api/admin/project-management/material-asset-history?materialId=${lot.material_id}&lotId=${lot.id}&projectId=${project.id}`
      );
      setHistoryData(res);
    } catch (e) {
      setMessage(e.message || 'Could not load history');
      setHistoryModal(false);
    } finally {
      setHistoryLoading(false);
    }
  };

  return (
    <>
      <style jsx>{pmStyles}</style>
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 14 }}>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
            <select
              value={innerTab}
              onChange={(e) => setInnerTab(e.target.value)}
              style={{ maxWidth: 220 }}
            >
              <option value="lots">Asset lots ({lots.length})</option>
              <option value="movements">Handovers ({movements.length})</option>
              <option value="losses">Losses ({losses.length})</option>
            </select>
            {pendingCount > 0 && (
              <span style={{ fontSize: 12, fontWeight: 700, color: '#b45309', background: '#fffbeb', border: '1px solid #fcd34d', borderRadius: 6, padding: '6px 10px' }}>
                {pendingCount} pending receipt{pendingCount > 1 ? 's' : ''}
              </span>
            )}
            {loading && (
              <span style={{ fontSize: 12, color: '#64748b' }}>Refreshing…</span>
            )}
          </div>

          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            <button type="button" className="muted" onClick={() => openLotModal('company_owned')}>
              + Company stock
            </button>
            <button type="button" className="muted" onClick={() => openLotModal('rented')}>
              + Rented
            </button>
            <button type="button" onClick={() => openLotModal('site_purchase')}>
              + Site purchase
            </button>
          </div>
        </div>

        <div className="stats" style={{ marginTop: 0, marginBottom: 14 }}>
          {[
            { key: 'lots', label: 'Lots', value: lots.length, tab: 'lots' },
            { key: 'pending', label: 'Pending receipts', value: pendingCount, tab: 'movements', warn: pendingCount > 0 },
            { key: 'movements', label: 'Handovers', value: movements.length, tab: 'movements' },
            { key: 'losses', label: 'Loss records', value: losses.length, tab: 'losses' },
          ].map((card) => (
            <button
              type="button"
              key={card.key}
              onClick={() => setInnerTab(card.tab)}
              style={{
                background: '#f8fafc',
                border: '1px solid #e2e8f0',
                borderRadius: 6,
                padding: '10px 12px',
                cursor: 'pointer',
                textAlign: 'left',
                color: '#0f172a',
              }}
              title="Click to open details"
            >
              <small style={{ display: 'block', fontSize: 11, color: '#64748b', fontWeight: 600, textTransform: 'uppercase', marginBottom: 4 }}>
                {card.label}
              </small>
              <b style={{ fontSize: 16, color: card.warn ? '#b45309' : '#0f172a' }}>{card.value}</b>
              <div style={{ fontSize: 10, color: '#64748b', marginTop: 4 }}>Click to open</div>
            </button>
          ))}
        </div>

        {innerTab === 'lots' && (
        <AssetLotsTable
          rows={lots}
          projectId={project?.id}
          onIssue={openIssue}
          onTransfer={openTransfer}
          onReturn={openReturn}
          onReturnFromOther={openReturnFromOther}
          onLoss={openLoss}
          onHistory={openHistory}
        />
        )}
        {innerTab === 'movements' && (
          <AssetMovementsTable
            rows={movements}
            projectId={project?.id}
            onConfirm={openConfirm}
          />
        )}
        {innerTab === 'losses' && (
          <AssetLossesTable rows={losses} />
        )}

        <AssetLotModal
          open={lotModal}
          form={lotForm}
          setForm={setLotForm}
          onClose={() => setLotModal(false)}
          onSave={saveLot}
          saving={saving}
          error={error}
          project={project}
          isSupervisor={isSupervisor}
          setBillFile={setBillFile}
        />
        <AssetIssueModal
          open={issueModal}
          form={issueForm}
          setForm={setIssueForm}
          onClose={() => setIssueModal(false)}
          onSave={saveIssue}
          saving={saving}
          error={error}
          project={project}
          allProjectsList={projectsForTransfer.length ? projectsForTransfer : allProjectsList}
          projectStaff={projectStaff}
          mode={issueMode}
        />
        <AssetReturnModal
          open={returnModal}
          form={returnForm}
          setForm={setReturnForm}
          onClose={() => setReturnModal(false)}
          onSave={saveReturn}
          saving={saving}
          error={error}
          project={project}
          projectStaff={projectStaff}
        />
        <AssetConfirmReceiptModal
          open={confirmModal}
          form={confirmForm}
          setForm={setConfirmForm}
          onClose={() => setConfirmModal(false)}
          onSave={saveConfirm}
          saving={saving}
          error={error}
          projectStaff={projectStaff}
          setPhotoFile={setPhotoFile}
        />
        <AssetLossModal
          open={lossModal}
          form={lossForm}
          setForm={setLossForm}
          onClose={() => setLossModal(false)}
          onSave={saveLoss}
          saving={saving}
          error={error}
          projectStaff={projectStaff}
        />
        <AssetHistoryModal
          open={historyModal}
          onClose={() => setHistoryModal(false)}
          loading={historyLoading}
          history={historyData}
          materialName={historyName}
          projectId={project?.id}
          projectName={project?.name}
        />
      </div>
    </>
  );
}
