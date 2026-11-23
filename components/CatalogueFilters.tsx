'use client';

import { useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';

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
  brands,
  currentCategory,
  currentBrand,
  currentSort = 'newest',
  searchQuery = '',
}: FilterProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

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
    router.push(`/shop?${params.toString()}`);
  }

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    applyFilters({ q: search.trim() || null });
  }

  return (
    <div className="space-y-6 pb-6 border-b border-borderSoft">
      {/* Search Bar */}
      <form onSubmit={handleSearchSubmit} className="flex gap-2">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by name, brand, or style..."
          className="flex-1 bg-white border border-borderSoft px-4 py-2 text-sm text-textDark placeholder:text-greySecondary focus:outline-none focus:border-textDark font-sans"
        />
        <button
          type="submit"
          className="bg-textDark text-bgWarm px-5 py-2 text-xs font-mono uppercase tracking-wider hover:bg-black transition font-semibold"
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
            className="border border-borderSoft text-greySecondary hover:text-textDark px-3 py-2 text-xs font-mono uppercase tracking-wider"
          >
            Clear
          </button>
        )}
      </form>

      {/* Filter Row */}
      <div className="flex flex-wrap items-center justify-between gap-4 text-xs font-mono">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-greySecondary uppercase">Category:</span>
          <button
            onClick={() => applyFilters({ category: null })}
            className={`px-3 py-1.5 uppercase transition ${
              !currentCategory ? 'bg-textDark text-bgWarm' : 'bg-surfaceStone/60 text-textDark hover:bg-surfaceStone'
            }`}
          >
            All
          </button>
          {categories.map((c) => (
            <button
              key={c.id}
              onClick={() => applyFilters({ category: c.slug })}
              className={`px-3 py-1.5 uppercase transition ${
                currentCategory === c.slug
                  ? 'bg-textDark text-bgWarm'
                  : 'bg-surfaceStone/60 text-textDark hover:bg-surfaceStone'
              }`}
            >
              {c.name}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3">
          <span className="text-greySecondary uppercase">Sort By:</span>
          <select
            value={currentSort}
            onChange={(e) => applyFilters({ sort: e.target.value })}
            className="bg-white border border-borderSoft px-3 py-1.5 text-xs text-textDark focus:outline-none focus:border-textDark"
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
