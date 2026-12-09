'use client';

import { use } from 'react';
import SeoPageWizard from '../../components/SeoPageWizard';

export default function EditSeoPage({ params }) {
  const { id } = use(params);
  return <main className="seo-content seo-editor-page"><SeoPageWizard pageId={id} /></main>;
}
