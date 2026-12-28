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
  const { reportProjectFilter, projectOverviewData, availableReportProjects, loadingReport } = usePm();
  const [open, setOpen] = useState(false);
  const project = availableReportProjects.find((item) => item.id === String(reportProjectFilter));
  const sections = projectOverviewData?.projectId === String(reportProjectFilter) ? projectOverviewData.sections : [];
  const ready = Boolean(reportProjectFilter && sections?.length && !loadingReport);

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
