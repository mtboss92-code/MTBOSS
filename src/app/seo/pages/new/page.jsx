'use client';

import { useContext, useMemo, useSyncExternalStore } from 'react';
import { SeoStaffContext } from '../../components/SeoStaffContext';
import SeoPageWizard from '../../components/SeoPageWizard';
import { IMPORT_KEY } from '../../components/seoPageShared';

function subscribe() { return () => {}; }
function importedSnapshot() {
  try {
    if (new URLSearchParams(window.location.search).get('from') !== 'import') return '';
    return sessionStorage.getItem(IMPORT_KEY) || '';
  } catch { return ''; }
}

export default function NewSeoPage() {
  const staff = useContext(SeoStaffContext);
  const imported = useSyncExternalStore(subscribe, importedSnapshot, () => '');
  const mapped = useMemo(() => {
    if (!imported) return null;
    try {
      const draft = JSON.parse(imported);
      return staff?.id && staff.id === draft.staffId ? draft.page : null;
    } catch { return null; }
  }, [imported, staff?.id]);
  return <main className="seo-content seo-editor-page"><SeoPageWizard key={imported ? 'imported' : 'new'} initialMapped={mapped} /></main>;
}
