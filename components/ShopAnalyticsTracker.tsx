'use client';

import { useEffect } from 'react';
import { trackViewItemList } from '@/lib/analytics';

export function ShopAnalyticsTracker({
  listName,
  items,
}: {
  listName: string;
  items: Array<{ sku: string; name: string; category: string; price: number }>;
}) {
  useEffect(() => {
    trackViewItemList({ listName, items });
  }, [listName, items]);

  return null;
}
