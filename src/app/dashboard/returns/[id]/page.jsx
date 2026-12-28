'use client';

import { useParams } from 'next/navigation';
import ReturnsManager from '@/app/components/shop/ReturnsManager';

export default function ReturnDetailsPage() {
  const { id } = useParams();
  return <main style={{ padding: '24px', maxWidth: '1100px', margin: '0 auto' }}>
    <ReturnsManager returnId={id} />
  </main>;
}
