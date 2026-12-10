'use client';

import Link from 'next/link';
import {
  trackLocationClick,
  trackPhoneClick,
  trackWhatsAppClick,
} from '@/lib/analytics';

interface TrackedLinkProps {
  href: string;
  eventType: 'whatsapp_click' | 'location_click' | 'phone_click';
  location: string;
  productName?: string;
  sku?: string;
  target?: string;
  rel?: string;
  className?: string;
  children: React.ReactNode;
}

export function TrackedLink({
  href,
  eventType,
  location,
  productName,
  sku,
  target,
  rel,
  className,
  children,
}: TrackedLinkProps) {
  function handleClick() {
    if (eventType === 'whatsapp_click') {
      trackWhatsAppClick({ location, productName, sku });
    } else if (eventType === 'location_click') {
      trackLocationClick(location);
    } else if (eventType === 'phone_click') {
      trackPhoneClick(location);
    }
  }

  return (
    <Link
      href={href}
      target={target}
      rel={rel}
      onClick={handleClick}
      className={className}
    >
      {children}
    </Link>
  );
}
