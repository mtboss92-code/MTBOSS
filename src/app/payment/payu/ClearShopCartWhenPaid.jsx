'use client';

import { useEffect } from 'react';

export default function ClearShopCartWhenPaid({ enabled }) {
  useEffect(() => {
    if (!enabled) return;
    localStorage.removeItem('MTBOSS-shop-cart');
    window.dispatchEvent(new Event('storage'));
  }, [enabled]);

  return null;
}
