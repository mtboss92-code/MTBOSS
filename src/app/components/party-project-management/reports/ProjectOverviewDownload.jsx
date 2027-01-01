'use client';

import { useState } from 'react';
import { usePm } from '../PmContext';
import { downloadXlsx } from '@/lib/xlsx';

function exportProjectExcel(project, sections) {
  const rows = [
    ['Project Overview'],
    ['Project', project?.name || ''],
    ['Status', project?.status || ''],
    ['Generated', new Date().toLocaleString()],
    [],
  ];
  sections.forEach((section) => {
    rows.push([section.title]);
    if (section.summary) rows.push(...Object.entries(section.summary).map(([key, value]) => [key.replaceAll('_', ' '), value ?? '']));
    if (section.headers?.length) {
      rows.push(section.headers.map((header) => header.label));
      (section.data || []).forEach((item) => rows.push(section.headers.map((header) => item[header.key] ?? '')));
    } else if (!section.data?.length) {
      rows.push(['No records']);
    }
    rows.push([]);
  });
  const filename = `project-overview-${String(project?.name || 'project').trim().replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '').toLowerCase() || 'project'}`;
  downloadXlsx(rows, filename, 'Project Overview');
}

function reportRows(reportData) {
  const headers = reportData?.headers || [];
  const rows = [[reportData?.title || 'Project Management Report'], ['Generated', new Date().toLocaleString()], []];
  if (reportData?.summary) rows.push(['Summary'], ...Object.entries(reportData.summary).map(([key, value]) => [key.replaceAll('_', ' '), value ?? '']), []);
  rows.push(headers.map((header) => header.label));
  (reportData?.data || []).forEach((item) => rows.push(headers.map((header) => item[header.key] ?? '')));
  if (!reportData?.data?.length) rows.push(['No records']);
  return rows;
}

function exportReportExcel(reportData) {
  const filename = String(reportData?.title || 'pm-report').trim().replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '').toLowerCase() || 'pm-report';
  downloadXlsx(reportRows(reportData), filename, 'Report');
}

function exportReportPdf(reportData) {
  const escape = (value) => String(value ?? '').replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
  const headers = reportData?.headers || [];
  const rows = (reportData?.data || []).map((item) => `<tr>${headers.map((header) => `<td>${escape(item[header.key])}</td>`).join('')}</tr>`).join('');
  const popup = window.open('', '_blank');
  if (!popup) { window.alert('Allow pop-ups to print or save this report as PDF.'); return; }
  popup.document.write(`<!doctype html><html><head><title>${escape(reportData?.title || 'PM Report')}</title><style>body{font:12px Arial,sans-serif;color:#172033;padding:24px}h1{font-size:20px}table{border-collapse:collapse;width:100%;margin-top:18px}th,td{border:1px solid #cbd5e1;padding:7px;text-align:left}th{background:#eaf0ff}@media print{button{display:none}}</style></head><body><button onclick="window.print()">Print / Save as PDF</button><h1>${escape(reportData?.title || 'Project Management Report')}</h1><p>Generated: ${escape(new Date().toLocaleString())}</p><table><thead><tr>${headers.map((header) => `<th>${escape(header.label)}</th>`).join('')}</tr></thead><tbody>${rows || `<tr><td colspan="${Math.max(headers.length, 1)}">No records</td></tr>`}</tbody></table></body></html>`);
  popup.document.close();
}

async function exportProjectPdf(projectId, project, sections) {
  const isAgent = window.location.pathname.startsWith('/agent');
  const token = isAgent
    ? localStorage.getItem('agent-token') || localStorage.getItem('token') || ''
    : localStorage.getItem('admin-token') || localStorage.getItem('token') || localStorage.getItem('agent-token') || '';
  const response = await fetch('/api/admin/project-management/export/project-overview-pdf', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: JSON.stringify({ projectId, project, sections }),
  });
  if (!response.ok) {
    let message = 'Unable to download the project PDF.';
    try { message = (await response.json()).error || message; } catch {}
    throw new Error(message);
  }
  const blobUrl = URL.createObjectURL(await response.blob());
  const link = document.createElement('a');
  link.href = blobUrl;
  link.download = `project-overview-${String(project?.name || `project-${projectId}`).replace(/[^a-z0-9-_]+/gi, '-').replace(/^-|-$/g, '').toLowerCase() || `project-${projectId}`}.pdf`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(blobUrl), 1000);
}

export default function ProjectOverviewDownload() {
  const { reportProjectFilter, projectOverviewData, availableReportProjects, loadingReport, reportType, reportData } = usePm();
  const [open, setOpen] = useState(false);
  const [partyId, setPartyId] = useState('');
  const parties = reportType === 'party_summary' ? (reportData?.data || []) : [];
  const project = availableReportProjects.find((item) => item.id === String(reportProjectFilter));
  const sections = projectOverviewData?.projectId === String(reportProjectFilter) ? projectOverviewData.sections : [];
  const ready = Boolean(reportProjectFilter && sections?.length && !loadingReport);

  if (reportType === 'party_summary') {
    const selectedParty = parties.find((item) => String(item.party_id) === String(partyId));
    const url = (format) => `/api/admin/project-management/export/party-statement?${new URLSearchParams({ partyId: String(partyId), format, refresh: String(Date.now()) })}`;
    return (
      <div style={{ position: 'relative' }}>
        <button type="button" onClick={() => setOpen((value) => !value)} style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '7px 14px', borderRadius: 6, border: 0, color: '#fff', background: '#2145b5', fontSize: 13, fontWeight: 700, cursor: 'pointer' }}>↓ Download Party Details</button>
        {open && <div style={{ position: 'absolute', zIndex: 10, right: 0, top: 'calc(100% + 6px)', minWidth: 260, display: 'grid', gap: 8, padding: 10, background: '#fff', border: '1px solid #dbe3ef', borderRadius: 8, boxShadow: '0 8px 24px rgba(15,23,42,.14)' }}>
          <label style={{ fontSize: 11, color: '#475569' }}>Select party from filtered results
            <select value={partyId} onChange={(event) => setPartyId(event.target.value)} style={{ display: 'block', width: '100%', marginTop: 4, padding: '7px 8px', border: '1px solid #cbd5e1', borderRadius: 5 }}>
              <option value="">Choose party</option>
              {parties.map((item) => <option key={item.party_id} value={item.party_id}>{item.party_name} · {item.phone}</option>)}
            </select>
          </label>
          <a href={selectedParty ? url('pdf') : undefined} onClick={(event) => { if (!selectedParty) event.preventDefault(); else setOpen(false); }} style={{ padding: '8px 10px', borderRadius: 5, background: selectedParty ? '#2563eb' : '#cbd5e1', color: '#fff', fontWeight: 700, textDecoration: 'none', textAlign: 'center', pointerEvents: selectedParty ? 'auto' : 'none' }}>Download PDF</a>
          <a href={selectedParty ? url('xlsx') : undefined} onClick={(event) => { if (!selectedParty) event.preventDefault(); else setOpen(false); }} style={{ padding: '8px 10px', borderRadius: 5, background: selectedParty ? '#16a34a' : '#cbd5e1', color: '#fff', fontWeight: 700, textDecoration: 'none', textAlign: 'center', pointerEvents: selectedParty ? 'auto' : 'none' }}>Download Excel</a>
        </div>}
      </div>
    );
  }

  if (reportType !== 'project_overview') {
    const ready = Boolean(reportData?.headers?.length && !loadingReport);
    return <div style={{ position: 'relative' }}>
      <button type="button" onClick={() => setOpen((value) => !value)} style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '7px 14px', borderRadius: 6, border: 0, color: '#fff', background: '#2145b5', fontSize: 13, fontWeight: 700, cursor: 'pointer' }}>↓ Download Report</button>
      {open && <div style={{ position: 'absolute', zIndex: 10, right: 0, top: 'calc(100% + 6px)', minWidth: 190, display: 'grid', gap: 6, padding: 8, background: '#fff', border: '1px solid #dbe3ef', borderRadius: 8, boxShadow: '0 8px 24px rgba(15,23,42,.14)' }}>
        <button type="button" disabled={!ready} onClick={() => { exportReportExcel(reportData); setOpen(false); }} style={{ padding: '8px 10px', border: 0, borderRadius: 5, background: '#16a34a', color: '#fff', textAlign: 'left', fontWeight: 700 }}>Excel (.xlsx)</button>
        <button type="button" disabled={!ready} onClick={() => { exportReportPdf(reportData); setOpen(false); }} style={{ padding: '8px 10px', border: 0, borderRadius: 5, background: '#2563eb', color: '#fff', textAlign: 'left', fontWeight: 700 }}>Print / Save as PDF</button>
      </div>}
    </div>;
  }

  if (!reportProjectFilter) return null;

  return (
    <div style={{ position: 'relative' }}>
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '7px 14px', borderRadius: 6, border: 0, color: '#fff', background: '#2145b5', fontSize: 13, fontWeight: 700, cursor: 'pointer', opacity: ready ? 1 : 0.65 }}
      >
        ⬇ Download Overview
      </button>
      {open && <div style={{ position: 'absolute', zIndex: 10, right: 0, top: 'calc(100% + 6px)', minWidth: 170, display: 'grid', gap: 6, padding: 8, background: '#fff', border: '1px solid #dbe3ef', borderRadius: 8, boxShadow: '0 8px 24px rgba(15,23,42,.14)' }}>
        <button type="button" disabled={!ready} onClick={() => { exportProjectPdf(reportProjectFilter, project, sections).then(() => setOpen(false)).catch((error) => window.alert(error.message)); }} style={{ padding: '8px 10px', border: 0, borderRadius: 5, background: '#f1f5f9', textAlign: 'left', cursor: ready ? 'pointer' : 'wait' }}>PDF</button>
        <button type="button" disabled={!ready} onClick={() => { exportProjectExcel(project, sections); setOpen(false); }} style={{ padding: '8px 10px', border: 0, borderRadius: 5, background: '#f1f5f9', textAlign: 'left', cursor: ready ? 'pointer' : 'wait' }}>Excel (.xlsx)</button>
        {!ready && <span style={{ padding: '2px 6px', color: '#64748b', fontSize: 11 }}>Loading project data…</span>}
      </div>}
    </div>
  );
}
