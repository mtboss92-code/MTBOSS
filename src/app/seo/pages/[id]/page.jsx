'use client';

import { use } from 'react';
import SeoPageWizard from '../../components/SeoPageWizard';

export default function EditSeoPage({ params }) {
  const { id } = use(params);
  return <SeoPageWizard pageId={id} />;
}
