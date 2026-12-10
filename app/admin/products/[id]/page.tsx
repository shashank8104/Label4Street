import { notFound } from 'next/navigation';
import Link from 'next/link';
import { requireAdminPage } from '@/lib/admin-auth';
import { prisma } from '@/lib/prisma';
import { EditProductForm } from '@/components/EditProductForm';

export const dynamic = 'force-dynamic';

export default async function EditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  await requireAdminPage({ callbackPath: `/admin/products/${id}` });

  const productId = Number(id);
  if (!productId || Number.isNaN(productId)) {
    notFound();
  }

  const [product, categories] = await Promise.all([
    prisma.product.findUnique({
      where: { id: productId },
      include: {
        brand: true,
        category: true,
        media: { orderBy: { order: 'asc' } },
        variants: { orderBy: { id: 'asc' } },
      },
    }),
    prisma.category.findMany({
      orderBy: { name: 'asc' },
      select: { id: true, name: true, slug: true },
    }),
  ]);

  if (!product) {
    notFound();
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-mono uppercase tracking-widest text-accentOlive font-semibold">
            Edit Catalogue Item
          </span>
          <h1 className="font-display font-extrabold text-3xl text-textDark tracking-tight mt-1">
            {product.name}
          </h1>
          <p className="text-xs text-greySecondary mt-0.5">
            Update details, upload or delete photos, and set which photo appears first.
          </p>
        </div>

        <Link
          href="/admin/products"
          className="border border-borderSoft hover:border-textDark px-4 py-2 text-xs font-mono uppercase tracking-widest font-semibold transition self-start"
        >
          &larr; All Products
        </Link>
      </div>

      <EditProductForm
        categories={categories}
        initialProduct={{
          id: product.id,
          name: product.name,
          slug: product.slug,
          description: product.description,
          brandName: product.brand.name,
          categorySlug: product.category.slug,
          sellingPrice: product.sellingPrice,
          mrp: product.mrp,
          mrpVerified: product.mrpVerified,
          fabric: product.fabric || '',
          fit: product.fit || '',
          audience: product.audience || 'Unisex',
          source: product.source,
          status: product.status,
          featured: product.featured,
          media: product.media.map((m) => ({
            id: m.id,
            url: m.url,
            alt: m.alt || '',
          })),
          variants: product.variants.map((v) => ({
            id: v.id,
            size: v.size || '',
            colour: v.colour || '',
            stockQuantity: v.stockQuantity,
            sku: v.sku,
          })),
        }}
      />
    </div>
  );
}
