'use client';

import { useState, useTransition } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { trackSearch } from '@/lib/analytics';

interface FilterProps {
  categories: { id: number; name: string; slug: string }[];
  brands: { id: number; name: string }[];
  currentCategory?: string;
  currentBrand?: string;
  currentSort?: string;
  searchQuery?: string;
}

export function CatalogueFilters({
  categories,
  currentCategory,
  currentSort = 'newest',
  searchQuery = '',
}: FilterProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();

  const [search, setSearch] = useState(searchQuery);

  function applyFilters(updates: Record<string, string | null>) {
    const params = new URLSearchParams(searchParams.toString());
    for (const [key, value] of Object.entries(updates)) {
      if (!value) {
        params.delete(key);
      } else {
        params.set(key, value);
      }
    }
    startTransition(() => {
      router.push(`/shop?${params.toString()}`);
    });
  }

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (search.trim()) {
      trackSearch(search.trim());
    }
    applyFilters({ q: search.trim() || null });
  }

  return (
    <div className={`space-y-5 pb-6 border-b border-borderSoft transition-opacity ${isPending ? 'opacity-60' : 'opacity-100'}`}>
      {/* Search Bar */}
      <form onSubmit={handleSearchSubmit} className="flex flex-wrap sm:flex-nowrap gap-2">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by product name, brand, or SKU..."
          className="flex-1 min-w-0 bg-white border border-borderSoft px-4 py-2.5 text-sm text-textDark placeholder:text-greySecondary focus:outline-none focus:border-textDark"
        />
        <button
          type="submit"
          className="bg-textDark text-bgWarm px-6 py-2.5 text-xs uppercase tracking-[0.16em] hover:bg-black transition font-semibold"
        >
          Search
        </button>
        {searchParams.toString() && (
          <button
            type="button"
            onClick={() => {
              setSearch('');
              router.push('/shop');
            }}
            className="border border-borderSoft text-greySecondary hover:text-textDark hover:border-textDark px-4 py-2.5 text-xs uppercase tracking-[0.14em] transition"
          >
            Clear
          </button>
        )}
      </form>

      {/* Filter Row */}
      <div className="flex flex-wrap items-center justify-between gap-4 text-xs">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[11px] uppercase tracking-[0.16em] text-greySecondary font-medium mr-1">
            Category:
          </span>
          <button
            onClick={() => applyFilters({ category: null })}
            className={`px-3.5 py-1.5 uppercase tracking-[0.12em] font-medium transition border ${
              !currentCategory
                ? 'bg-textDark text-bgWarm border-textDark'
                : 'bg-white text-textDark border-borderSoft hover:border-textDark'
            }`}
          >
            All
          </button>
          {categories.map((c) => (
            <button
              key={c.id}
              onClick={() => applyFilters({ category: c.slug })}
              className={`px-3.5 py-1.5 uppercase tracking-[0.12em] font-medium transition border ${
                currentCategory === c.slug
                  ? 'bg-textDark text-bgWarm border-textDark'
                  : 'bg-white text-textDark border-borderSoft hover:border-textDark'
              }`}
            >
              {c.name}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2.5">
          <span className="text-[11px] uppercase tracking-[0.16em] text-greySecondary font-medium">
            Sort:
          </span>
          <select
            value={currentSort}
            onChange={(e) => applyFilters({ sort: e.target.value })}
            className="bg-white border border-borderSoft px-3 py-1.5 text-xs text-textDark focus:outline-none focus:border-textDark font-medium"
          >
            <option value="newest">Newest First</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
          </select>
        </div>
      </div>
    </div>
  );
}
