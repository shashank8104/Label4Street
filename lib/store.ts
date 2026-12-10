export async function getStoreSettings(): Promise<Record<string, string>> {
  try {
    const { prisma } = await import('@/lib/prisma');
    const settings = await prisma.siteSetting.findMany();
    const map: Record<string, string> = {
      WHATSAPP_NUMBER: process.env.WHATSAPP_NUMBER || '+91XXXXXXXXXX',
      CONTACT_PHONE: process.env.CONTACT_PHONE || process.env.WHATSAPP_NUMBER || '+91XXXXXXXXXX',
      STORE_ADDRESS: process.env.STORE_ADDRESS || 'Kanpur, Uttar Pradesh, India',
      MAP_LINK: process.env.MAP_LINK || 'https://maps.google.com/?q=Kanpur+Uttar+Pradesh',
      LOW_STOCK_THRESHOLD: process.env.LOW_STOCK_THRESHOLD || '3',
      STORE_HOURS: 'Mon - Sun: 11:00 AM - 9:00 PM',
      ANNOUNCEMENT: 'STUDIO NOW OPEN IN KANPUR • OFFLINE TRY-ONS AVAILABLE',
    };
    for (const s of settings) {
      map[s.key] = s.value;
    }
    return map;
  } catch (err) {
    console.error('Error fetching settings:', err);
    return {
      WHATSAPP_NUMBER: '+91XXXXXXXXXX',
      CONTACT_PHONE: '+91XXXXXXXXXX',
      STORE_ADDRESS: 'Kanpur, Uttar Pradesh, India',
      MAP_LINK: 'https://maps.google.com/?q=Kanpur+Uttar+Pradesh',
      LOW_STOCK_THRESHOLD: '3',
      STORE_HOURS: 'Mon - Sun: 11:00 AM - 9:00 PM',
      ANNOUNCEMENT: 'STUDIO NOW OPEN IN KANPUR • OFFLINE TRY-ONS AVAILABLE',
    };
  }
}

export function formatPrice(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function calculateDiscount(sellingPrice: number, mrp?: number | null, verified?: boolean): number | null {
  if (!verified || !mrp || mrp <= sellingPrice) return null;
  return Math.round(((mrp - sellingPrice) / mrp) * 100);
}

export function getStockStatus(
  quantity: number,
  threshold: number = 3
): { label: 'In Stock' | 'Limited Stock' | 'Out of Stock'; badgeClass: string } {
  if (quantity <= 0) {
    return { label: 'Out of Stock', badgeClass: 'bg-stone-300 text-stone-700' };
  }
  if (quantity <= threshold) {
    return { label: 'Limited Stock', badgeClass: 'bg-amber-100 text-amber-900 border border-amber-300' };
  }
  return { label: 'In Stock', badgeClass: 'bg-stone-900 text-stone-100' };
}

export function buildWhatsAppLink(options: {
  whatsappNumber: string;
  productName: string;
  sku?: string;
  size?: string;
  colour?: string;
  url?: string;
}): string {
  const cleanNumber = options.whatsappNumber.replace(/[^0-9]/g, '');
  let message = `Hi Label4Street, I'm interested in ${options.productName}. Could you please confirm availability?`;
  if (options.size) message += `\nSize: ${options.size}`;
  if (options.colour) message += `\nColour: ${options.colour}`;
  if (options.sku) message += `\nSKU: ${options.sku}`;
  if (options.url) message += `\nLink: ${options.url}`;

  return `https://wa.me/${cleanNumber}?text=${encodeURIComponent(message)}`;
}

/**
 * Sorts product media so that the Model photo is always first (main photo),
 * followed by Front View, Back View, Detail Close-Up, and any remaining images.
 */
export function sortProductMedia<T extends { alt?: string | null; order: number }>(
  media: T[]
): T[] {
  const rank = (alt?: string | null): number => {
    const lower = (alt || '').toLowerCase();
    if (lower.includes('model')) return 0;
    if (lower.includes('front')) return 1;
    if (lower.includes('back')) return 2;
    if (lower.includes('detail') || lower.includes('close')) return 3;
    return 4;
  };

  return [...media].sort((a, b) => {
    const rankDiff = rank(a.alt) - rank(b.alt);
    if (rankDiff !== 0) return rankDiff;
    return a.order - b.order;
  });
}
