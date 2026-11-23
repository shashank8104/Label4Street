import { prisma } from '@/lib/prisma';
import { ProductCard } from '@/components/ProductCard';
import { CatalogueFilters } from '@/components/CatalogueFilters';
import type { Prisma } from '@prisma/client';

export const revalidate = 30;

export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | undefined }>;
}) {
  const params = await searchParams;
  const categorySlug = params.category;
  const brandName = params.brand;
  const sort = params.sort || 'newest';
  const query = params.q?.trim();

  // Categories & Brands for filters
  const [categories, brands] = await Promise.all([
    prisma.category.findMany({ orderBy: { name: 'asc' } }),
    prisma.brand.findMany({ orderBy: { name: 'asc' } }),
  ]);

  // Build where clause
  const where: Prisma.ProductWhereInput = {
    status: 'PUBLISHED',
  };

  if (categorySlug) {
    where.category = { slug: categorySlug };
  }

  if (brandName) {
    where.brand = { name: { contains: brandName, mode: 'insensitive' } };
  }

  if (query) {
    where.OR = [
      { name: { contains: query, mode: 'insensitive' } },
      { description: { contains: query, mode: 'insensitive' } },
      { brand: { name: { contains: query, mode: 'insensitive' } } },
      { variants: { some: { sku: { contains: query, mode: 'insensitive' } } } },
    ];
  }

  // Determine sort
  let orderBy: Prisma.ProductOrderByWithRelationInput = { createdAt: 'desc' };
  if (sort === 'price-asc') orderBy = { sellingPrice: 'asc' };
  if (sort === 'price-desc') orderBy = { sellingPrice: 'desc' };

  const products = await prisma.product.findMany({
    where,
    orderBy,
    include: {
      brand: true,
      category: true,
      media: { orderBy: { order: 'asc' }, take: 1 },
      variants: true,
    },
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      <div>
        <span className="text-xs uppercase font-mono tracking-widest text-accentOlive">Curated Catalogue</span>
        <h1 className="font-display font-extrabold text-3xl sm:text-4xl tracking-tight text-textDark mt-1">
          {categorySlug
            ? categories.find((c) => c.slug === categorySlug)?.name || 'Collection'
            : 'Explore All Pieces'}
        </h1>
        <p className="text-sm text-greySecondary mt-1">
          Showing {products.length} {products.length === 1 ? 'piece' : 'pieces'} available for offline studio try-on.
        </p>
      </div>

      <CatalogueFilters
        categories={categories}
        brands={brands}
        currentCategory={categorySlug}
        currentBrand={brandName}
        currentSort={sort}
        searchQuery={query}
      />

      {products.length > 0 ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
          {products.map((p) => {
            const totalStock = p.variants.reduce((acc, v) => acc + v.stockQuantity, 0);
            return (
              <ProductCard
                key={p.id}
                id={p.id}
                name={p.name}
                slug={p.slug}
                brand={p.brand.name}
                sellingPrice={p.sellingPrice}
                mrp={p.mrp}
                mrpVerified={p.mrpVerified}
                imageUrl={p.media[0]?.url}
                totalStock={totalStock}
                categorySlug={p.category.slug}
              />
            );
          })}
        </div>
      ) : (
        <div className="py-24 text-center bg-white border border-borderSoft p-8 space-y-3">
          <p className="font-display font-bold text-lg text-textDark">No pieces found matching your selection.</p>
          <p className="text-xs font-mono text-greySecondary">Try adjusting filters or clearing the search query.</p>
        </div>
      )}
    </div>
  );
}
