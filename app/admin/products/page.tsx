import Link from 'next/link';
import { requireAdminPage } from '@/lib/admin-auth';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

type FilterType = 'all' | 'published' | 'low-stock' | 'sold-out';

export default async function AdminProductsListPage({
  searchParams,
}: {
  searchParams: Promise<{ filter?: string }>;
}) {
  await requireAdminPage({ callbackPath: '/admin/products' });

  const params = await searchParams;
  const rawFilter = params.filter || 'all';
  const activeFilter: FilterType =
    rawFilter === 'published' || rawFilter === 'low-stock' || rawFilter === 'sold-out'
      ? rawFilter
      : 'all';

  const allProducts = await prisma.product.findMany({
    orderBy: { updatedAt: 'desc' },
    include: {
      brand: true,
      category: true,
      media: { orderBy: { order: 'asc' }, take: 1 },
      variants: { orderBy: { id: 'asc' } },
      _count: { select: { media: true } },
    },
  });

  const filteredProducts = allProducts.filter((p) => {
    if (activeFilter === 'published') return p.status === 'PUBLISHED';
    if (activeFilter === 'low-stock') {
      return p.variants.some((v) => v.stockQuantity > 0 && v.stockQuantity <= 3);
    }
    if (activeFilter === 'sold-out') {
      return p.variants.some((v) => v.stockQuantity <= 0);
    }
    return true;
  });

  const filterTitleMap: Record<FilterType, string> = {
    all: 'All Products',
    published: 'Published Products',
    'low-stock': 'Low-Stock Items (≤ 3 units)',
    'sold-out': 'Sold-Out Variants (0 units)',
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-6 border-b border-borderSoft">
        <div>
          <span className="text-xs font-mono uppercase tracking-widest text-accentOlive font-semibold">
            Catalogue Management
          </span>
          <h1 className="font-display font-extrabold text-3xl text-textDark tracking-tight mt-1">
            {filterTitleMap[activeFilter]} ({filteredProducts.length})
          </h1>
          <p className="text-xs text-greySecondary mt-0.5">
            Edit product details, restock low/sold-out variants, or manage gallery photos.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Link
            href="/admin"
            className="border border-borderSoft hover:border-textDark px-4 py-2 text-xs font-mono uppercase tracking-widest font-semibold transition"
          >
            &larr; Dashboard
          </Link>
          <Link
            href="/admin/products/new"
            className="bg-textDark text-bgWarm hover:bg-black px-4 py-2 text-xs font-mono uppercase tracking-widest font-bold transition"
          >
            + Add Product
          </Link>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap gap-2 text-xs font-mono uppercase">
        {(
          [
            { id: 'all', label: `All (${allProducts.length})` },
            {
              id: 'published',
              label: `Published (${allProducts.filter((p) => p.status === 'PUBLISHED').length})`,
            },
            {
              id: 'low-stock',
              label: `Low-Stock (${allProducts.filter((p) => p.variants.some((v) => v.stockQuantity > 0 && v.stockQuantity <= 3)).length})`,
            },
            {
              id: 'sold-out',
              label: `Sold-Out (${allProducts.filter((p) => p.variants.some((v) => v.stockQuantity <= 0)).length})`,
            },
          ] as const
        ).map((tab) => {
          const isActive = activeFilter === tab.id;
          return (
            <Link
              key={tab.id}
              href={tab.id === 'all' ? '/admin/products' : `/admin/products?filter=${tab.id}`}
              className={`px-4 py-2 border transition ${
                isActive
                  ? 'bg-textDark text-bgWarm border-textDark font-bold'
                  : 'bg-white text-greySecondary border-borderSoft hover:border-textDark hover:text-textDark'
              }`}
            >
              {tab.label}
            </Link>
          );
        })}
      </div>

      {filteredProducts.length === 0 ? (
        <div className="bg-white border border-borderSoft p-12 text-center space-y-3">
          <p className="text-sm font-display font-semibold text-textDark">
            No products match &ldquo;{filterTitleMap[activeFilter]}&rdquo;
          </p>
          <Link
            href="/admin/products"
            className="inline-block border border-borderSoft px-4 py-2 text-xs font-mono uppercase"
          >
            View All Products
          </Link>
        </div>
      ) : (
        <div className="bg-white border border-borderSoft divide-y divide-borderSoft/70">
          {filteredProducts.map((p) => {
            const totalStock = p.variants.reduce((sum, v) => sum + v.stockQuantity, 0);
            const thumb = p.media[0]?.url;

            const matchingVariants =
              activeFilter === 'low-stock'
                ? p.variants.filter((v) => v.stockQuantity > 0 && v.stockQuantity <= 3)
                : activeFilter === 'sold-out'
                  ? p.variants.filter((v) => v.stockQuantity <= 0)
                  : [];

            return (
              <div
                key={p.id}
                className="p-4 sm:p-5 space-y-3 hover:bg-bgWarm/40 transition"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <div className="w-16 aspect-[4/5] bg-surfaceStone border border-borderSoft overflow-hidden shrink-0">
                      {thumb ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={thumb}
                          alt={p.name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-[10px] font-mono text-greySecondary">
                          No img
                        </div>
                      )}
                    </div>

                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="font-display font-bold text-base text-textDark">
                          {p.name}
                        </h2>
                        <span
                          className={`text-[10px] font-mono uppercase px-2 py-0.5 font-bold ${
                            p.status === 'PUBLISHED'
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-surfaceStone text-stone-700'
                          }`}
                        >
                          {p.status}
                        </span>
                      </div>
                      <p className="text-xs font-mono text-greySecondary">
                        {p.brand.name} • {p.category.name} • ₹{p.sellingPrice} •{' '}
                        {totalStock} units • {p._count.media} photo
                        {p._count.media === 1 ? '' : 's'}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 self-end sm:self-center">
                    <Link
                      href={`/product/${p.slug}`}
                      target="_blank"
                      className="border border-borderSoft hover:border-textDark px-3 py-2 text-[11px] font-mono uppercase tracking-wider text-greySecondary hover:text-textDark transition"
                    >
                      View Live
                    </Link>
                    <Link
                      href={`/admin/products/${p.id}`}
                      className="bg-textDark text-bgWarm hover:bg-black px-4 py-2 text-[11px] font-mono uppercase tracking-widest font-bold transition"
                    >
                      {activeFilter === 'low-stock' || activeFilter === 'sold-out'
                        ? 'Restock / Edit →'
                        : 'Edit & Photos →'}
                    </Link>
                  </div>
                </div>

                {/* Variant Callout Pills for Low-Stock / Sold-Out */}
                {matchingVariants.length > 0 && (
                  <div className="flex flex-wrap gap-2 pl-20">
                    {matchingVariants.map((v) => (
                      <span
                        key={v.id}
                        className={`text-[11px] font-mono px-2.5 py-1 border ${
                          v.stockQuantity <= 0
                            ? 'bg-red-50 border-red-200 text-red-800'
                            : 'bg-amber-50 border-amber-200 text-amber-900'
                        }`}
                      >
                        Size: <strong>{v.size || 'One Size'}</strong>
                        {v.colour ? ` (${v.colour})` : ''} • SKU: {v.sku} •{' '}
                        <strong>
                          {v.stockQuantity <= 0
                            ? 'SOLD OUT (0)'
                            : `${v.stockQuantity} left`}
                        </strong>
                      </span>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
