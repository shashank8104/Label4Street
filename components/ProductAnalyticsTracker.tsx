'use client';

import { useEffect } from 'react';
import { trackViewItem } from '@/lib/analytics';

export function ProductAnalyticsTracker({
  sku,
  name,
  category,
  variant,
  price,
}: {
  sku: string;
  name: string;
  category: string;
  variant?: string;
  price: number;
}) {
  useEffect(() => {
    trackViewItem({ sku, name, category, variant, price });
  }, [sku, name, category, variant, price]);

  return null;
}
