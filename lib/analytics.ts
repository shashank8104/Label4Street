export const GA_MEASUREMENT_ID =
  process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID?.trim() || '';

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

export interface UtmAttribution {
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
}

const UTM_STORAGE_KEY = 'l4s_utm_attribution';

export function captureUtmParams(): void {
  if (typeof window === 'undefined') return;
  try {
    const params = new URLSearchParams(window.location.search);
    const source = params.get('utm_source');
    const medium = params.get('utm_medium');
    const campaign = params.get('utm_campaign');
    if (source || medium || campaign) {
      const payload: UtmAttribution = {
        ...(source ? { utm_source: source } : {}),
        ...(medium ? { utm_medium: medium } : {}),
        ...(campaign ? { utm_campaign: campaign } : {}),
      };
      window.sessionStorage.setItem(UTM_STORAGE_KEY, JSON.stringify(payload));
    }
  } catch {
    // Ignore storage access errors
  }
}

export function getStoredUtmParams(): UtmAttribution {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.sessionStorage.getItem(UTM_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as UtmAttribution) : {};
  } catch {
    return {};
  }
}

export function trackEvent(
  eventName: string,
  params?: Record<string, unknown>
): void {
  if (typeof window === 'undefined' || typeof window.gtag !== 'function') {
    return;
  }
  window.gtag('event', eventName, params || {});
}

export function trackPageView(url: string): void {
  if (!GA_MEASUREMENT_ID) return;
  trackEvent('page_view', {
    page_path: url,
    page_location: typeof window !== 'undefined' ? window.location.href : url,
  });
}

export function trackViewItemList(params: {
  listName: string;
  items: Array<{
    sku: string;
    name: string;
    category: string;
    price: number;
  }>;
}): void {
  trackEvent('view_item_list', {
    item_list_name: params.listName,
    items: params.items.slice(0, 20).map((item, idx) => ({
      item_id: item.sku,
      item_name: item.name,
      item_category: item.category,
      price: item.price,
      index: idx,
    })),
  });
}

export function trackViewItem(params: {
  sku: string;
  name: string;
  category: string;
  variant?: string;
  price: number;
}): void {
  trackEvent('view_item', {
    currency: 'INR',
    value: params.price,
    items: [
      {
        item_id: params.sku,
        item_name: params.name,
        item_category: params.category,
        item_variant: params.variant || undefined,
        price: params.price,
      },
    ],
  });
}

export function trackSearch(searchTerm: string): void {
  if (!searchTerm.trim()) return;
  trackEvent('search', {
    search_term: searchTerm.trim(),
  });
}

export function trackWhatsAppClick(params: {
  location: string;
  productName?: string;
  sku?: string;
}): void {
  const utm = getStoredUtmParams();
  trackEvent('whatsapp_click', {
    click_location: params.location,
    item_name: params.productName,
    item_id: params.sku,
    ...utm,
  });
}

export function trackLocationClick(location: string): void {
  trackEvent('location_click', {
    click_location: location,
  });
}

export function trackPhoneClick(location: string): void {
  trackEvent('phone_click', {
    click_location: location,
  });
}

export function trackGenerateLead(params: {
  enquiryId?: number | string;
  sku?: string;
  productName?: string;
  variant?: string;
  leadSource: string;
}): void {
  const utm = getStoredUtmParams();
  trackEvent('generate_lead', {
    enquiry_id: params.enquiryId ? `ENQ-${params.enquiryId}` : undefined,
    item_id: params.sku,
    item_name: params.productName,
    item_variant: params.variant,
    lead_source: params.leadSource,
    ...utm,
  });
}
