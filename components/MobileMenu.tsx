'use client';

import { useState } from 'react';
import Link from 'next/link';

const NAV_LINKS = [
  { href: '/shop', label: 'Shop All' },
  { href: '/shop/t-shirts', label: 'T-Shirts' },
  { href: '/shop/hoodies', label: 'Hoodies' },
  { href: '/shop/joggers', label: 'Joggers' },
  { href: '/shop?brand=branded', label: 'Branded Finds', accent: true },
  { href: '/about', label: 'About' },
  { href: '/visit', label: 'Visit Studio' },
];

export function MobileMenu() {
  const [open, setOpen] = useState(false);

  return (
    <div className="lg:hidden">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label={open ? 'Close navigation menu' : 'Open navigation menu'}
        className="border border-white/25 hover:border-white px-2.5 py-2 text-[11px] uppercase tracking-[0.16em] font-semibold text-bgWarm transition"
      >
        {open ? 'Close' : 'Menu'}
      </button>

      {open && (
        <div className="absolute left-0 right-0 top-full bg-[#0B0B0B] border-b border-white/15 shadow-lg z-40">
          <nav className="max-w-7xl mx-auto px-4 py-4 flex flex-col divide-y divide-white/10">
            {NAV_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className={`py-3 text-xs uppercase tracking-[0.16em] font-medium flex items-center justify-between ${
                  item.accent ? 'text-accentSand font-semibold' : 'text-bgWarm'
                }`}
              >
                <span>{item.label}</span>
                <span className="text-bgWarm/50">&rarr;</span>
              </Link>
            ))}
          </nav>
        </div>
      )}
    </div>
  );
}
