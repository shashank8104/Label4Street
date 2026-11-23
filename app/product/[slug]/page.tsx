import { notFound } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { prisma } from '@/lib/prisma';
import { formatPrice, calculateDiscount, getStoreSettings, buildWhatsAppLink, getStockStatus } from '@/lib/store';
import { RequestToTryForm } from '@/components/RequestToTryForm';
import { ProductCard } from '@/components/ProductCard';

export const revalidate = 30;

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const settings = await getStoreSettings();

  const product = await prisma.product.findUnique({
    where: { slug },
    include: {
      brand: true,
      category: true,
      media: { orderBy: { order: 'asc' } },
      variants: { orderBy: { id: 'asc' } },
    },
  });

  if (!product || product.status !== 'PUBLISHED') {
    notFound();
  }

  const discount = calculateDiscount(product.sellingPrice, product.mrp, product.mrpVerified);
  const totalStock = product.variants.reduce((acc, v) => acc + v.stockQuantity, 0);
  const stock = getStockStatus(totalStock);

  // Prefilled WhatsApp click-to-chat
  const whatsappUrl = buildWhatsAppLink({
    whatsappNumber: settings.WHATSAPP_NUMBER,
    productName: product.name,
    sku: product.variants[0]?.sku,
    url: `${process.env.NEXTAUTH_URL || 'https://label4street.com'}/product/${product.slug}`,
  });

  // Related products in the same category
  const relatedProducts = await prisma.product.findMany({
    where: {
      categoryId: product.categoryId,
      id: { not: product.id },
      status: 'PUBLISHED',
    },
    take: 4,
    include: {
      brand: true,
      category: true,
      media: { orderBy: { order: 'asc' }, take: 1 },
      variants: true,
    },
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-16">
      {/* Breadcrumb */}
      <nav className="text-xs font-mono text-greySecondary uppercase tracking-wider flex items-center gap-2">
        <Link href="/" className="hover:text-textDark">Home</Link>
        <span>/</span>
        <Link href="/shop" className="hover:text-textDark">Catalogue</Link>
        <span>/</span>
        <Link href={`/shop?category=${product.category.slug}`} className="hover:text-textDark">
          {product.category.name}
        </Link>
        <span>/</span>
        <span className="text-textDark truncate">{product.name}</span>
      </nav>

      {/* Main Product Showcase */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        {/* Left Column: Image Gallery (7 cols) */}
        <div className="lg:col-span-7 space-y-4">
          <div className="relative aspect-[4/5] w-full bg-surfaceStone overflow-hidden border border-borderSoft">
            {product.media[0] ? (
              <Image
                src={product.media[0].url}
                alt={product.media[0].alt || product.name}
                fill
                priority
                className="object-cover object-center"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center font-mono text-xs text-greySecondary">
                No Preview Available
              </div>
            )}
            {discount && (
              <div className="absolute top-4 right-4 bg-red-600 text-white font-mono text-xs px-2.5 py-1 uppercase font-bold tracking-wider">
                {discount}% OFF
              </div>
            )}
          </div>

          {/* Additional Photos */}
          {product.media.length > 1 && (
            <div className="grid grid-cols-3 gap-4">
              {product.media.slice(1).map((m) => (
                <div key={m.id} className="relative aspect-[4/5] bg-surfaceStone border border-borderSoft overflow-hidden">
                  <Image
                    src={m.url}
                    alt={m.alt || product.name}
                    fill
                    className="object-cover"
                  />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right Column: Product Details & Try-on Action (5 cols) */}
        <div className="lg:col-span-5 space-y-8">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono uppercase tracking-widest text-accentOlive font-semibold">
                {product.brand.name}
              </span>
              <span className={`text-[10px] font-mono uppercase tracking-widest px-2.5 py-1 font-semibold ${stock.badgeClass}`}>
                {stock.label}
              </span>
            </div>

            <h1 className="font-display font-extrabold text-3xl sm:text-4xl tracking-tight text-textDark mt-2">
              {product.name}
            </h1>

            {/* Price display */}
            <div className="mt-4 flex items-baseline gap-3">
              <span className="font-display font-black text-3xl text-textDark">
                {formatPrice(product.sellingPrice)}
              </span>
              {product.mrpVerified && product.mrp && product.mrp > product.sellingPrice && (
                <span className="text-base text-greySecondary line-through font-mono">
                  {formatPrice(product.mrp)}
                </span>
              )}
            </div>

            <p className="text-xs font-mono text-accentOlive mt-1">
              Inclusive of all taxes • In-store offline purchase only
            </p>
          </div>

          {/* Action CTAs */}
          <div className="space-y-3 pt-2">
            <Link
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full flex items-center justify-center gap-2 border border-emerald-600 text-emerald-700 hover:bg-emerald-50 py-3.5 text-xs font-mono uppercase tracking-widest font-bold transition"
            >
              <span>Ask Availability on WhatsApp &rarr;</span>
            </Link>
          </div>

          {/* Description & Specs */}
          <div className="space-y-4 pt-4 border-t border-borderSoft text-sm text-textDark">
            <div>
              <h4 className="text-xs font-mono uppercase text-greySecondary tracking-wider mb-1">
                Description
              </h4>
              <p className="leading-relaxed text-stone-700">{product.description}</p>
            </div>

            <div className="grid grid-cols-2 gap-4 pt-2 text-xs font-mono">
              {product.fabric && (
                <div>
                  <span className="text-greySecondary uppercase block">Fabric:</span>
                  <span className="text-textDark font-medium">{product.fabric}</span>
                </div>
              )}
              {product.fit && (
                <div>
                  <span className="text-greySecondary uppercase block">Fit:</span>
                  <span className="text-textDark font-medium">{product.fit}</span>
                </div>
              )}
              {product.audience && (
                <div>
                  <span className="text-greySecondary uppercase block">Audience:</span>
                  <span className="text-textDark font-medium">{product.audience}</span>
                </div>
              )}
              {product.variants[0]?.sku && (
                <div>
                  <span className="text-greySecondary uppercase block">SKU:</span>
                  <span className="text-textDark font-medium">{product.variants[0].sku}</span>
                </div>
              )}
            </div>
          </div>

          {/* Request to Try-On Interactive Form */}
          <div className="pt-2">
            <RequestToTryForm
              productId={product.id}
              productName={product.name}
              variants={product.variants}
              selectedVariantId={product.variants[0]?.id}
            />
          </div>
        </div>
      </div>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <div className="pt-12 border-t border-borderSoft space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="font-display font-bold text-2xl text-textDark tracking-tight">
              More from {product.category.name}
            </h3>
            <Link href={`/shop?category=${product.category.slug}`} className="text-xs font-mono uppercase text-accentOlive hover:underline">
              View All &rarr;
            </Link>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
            {relatedProducts.map((p) => {
              const stockTotal = p.variants.reduce((acc, v) => acc + v.stockQuantity, 0);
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
                  totalStock={stockTotal}
                  categorySlug={p.category.slug}
                />
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
