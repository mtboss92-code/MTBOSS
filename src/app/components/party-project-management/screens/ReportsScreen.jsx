'use client';

import { usePm } from '../PmContext';
import pmStyles from '../pmStyles';
import ReportControls from '../reports/ReportControls';
import ReportTable from '../reports/ReportTable';
import ProjectOverview from '../reports/ProjectOverview';

export default function ReportsScreen() {
  const {
    loadingReport, reportType,
  } = usePm();

  return (
    <>
      <style jsx>{pmStyles}</style>
      <div>
        <ReportControls />

        {reportType === 'project_overview' ? (loadingReport ? (
          <p style={{ textAlign: 'center', padding: '2rem', color: '#64748b' }}>Loading project overview...</p>
        ) : <ProjectOverview />) : null}

        {/* Report Data Table */}
        {reportType !== 'project_overview' && (loadingReport ? (
          <p style={{ textAlign: 'center', padding: '2rem', color: '#64748b' }}>Loading report data...</p>
        ) : (
          <ReportTable />
        ))}
      </div>
    </>
  );
}
