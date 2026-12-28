'use client';

import { usePm } from '../PmContext';
import { INR } from '../shared';

export default function ProjectOverview() {
  const { reportData, reportProjectFilter, availableReportProjects } = usePm();
  const project = availableReportProjects.find((item) => item.id === String(reportProjectFilter));

  if (!reportProjectFilter) {
    return <div style={{ padding: '2rem', textAlign: 'center', color: '#64748b', background: '#fff', borderRadius: 8 }}>Select a project to see its complete overview.</div>;
  }

  return (
    <div style={{ display: 'grid', gap: 16 }}>
      <section style={{ padding: '16px 20px', background: '#fff', border: '1px solid #dbe3ef', borderRadius: 8 }}>
        <h3 style={{ margin: 0, fontSize: 20 }}>{project?.name || `Project #${reportProjectFilter}`}</h3>
        {project?.status && <span style={{ display: 'inline-block', marginTop: 8, padding: '3px 9px', borderRadius: 12, background: '#e0f2fe', color: '#0369a1', fontSize: 12 }}>{project.status}</span>}
      </section>
      {(reportData.sections || []).map((section) => (
        <section key={section.title} style={{ background: '#fff', border: '1px solid #dbe3ef', borderRadius: 8, overflow: 'hidden' }}>
          <h3 style={{ margin: 0, padding: '13px 16px', fontSize: 15, borderBottom: '1px solid #e2e8f0', background: '#f8fafc' }}>{section.title}</h3>
          {section.summary && <div style={{ display: 'flex', flexWrap: 'wrap', gap: 18, padding: '12px 16px', color: '#334155', fontSize: 13 }}>
            {Object.entries(section.summary).map(([key, value]) => (
              <span key={key}><b>{key.replaceAll('_', ' ')}:</b> {typeof value === 'number' ? (key.includes('amount') || key.includes('value') || key.includes('expense') || key.includes('paid') || key.includes('received') || key.includes('balance') || key.includes('profit') || key.includes('earned') || key.includes('cost') ? INR(value) : value.toLocaleString()) : String(value ?? '—')}</span>
            ))}
          </div>}
          {section.error && <p style={{ margin: 0, padding: '14px 16px', color: '#b91c1c', fontSize: 13 }}>Could not load this section: {section.error}</p>}
          {section.data?.length ? <div style={{ overflowX: 'auto' }}><table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
            <thead><tr>{section.headers?.map((header) => <th key={header.key} style={{ padding: '10px 12px', textAlign: 'left', whiteSpace: 'nowrap', color: '#475569', background: '#fff', borderBottom: '1px solid #e2e8f0' }}>{header.label}</th>)}</tr></thead>
            <tbody>{section.data.map((row, index) => <tr key={`${row.entity_record_id || row.id || index}`}>
              {section.headers?.map((header) => {
                const value = row[header.key];
                const money = /\(₹\)|amount|cost|value|paid|balance|expense|earned|received/i.test(header.label || header.key);
                return <td key={header.key} style={{ padding: '9px 12px', whiteSpace: 'nowrap', borderBottom: '1px solid #f1f5f9' }}>{value == null ? '—' : money && Number.isFinite(Number(value)) ? INR(value) : String(value)}</td>;
              })}
            </tr>)}</tbody>
          </table></div> : <p style={{ margin: 0, padding: '14px 16px', color: '#64748b', fontSize: 13 }}>No records for this project.</p>}
        </section>
      ))}
    </div>
  );
}
