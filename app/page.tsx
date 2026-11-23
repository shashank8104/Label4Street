import Link from 'next/link';
import Image from 'next/image';
import { prisma } from '@/lib/prisma';
import { ProductCard } from '@/components/ProductCard';
import { getStoreSettings } from '@/lib/store';

export const revalidate = 60; // ISR cache

export default async function HomePage() {
  const settings = await getStoreSettings();

  // Fetch latest published products
  const newArrivals = await prisma.product.findMany({
    where: { status: 'PUBLISHED' },
    orderBy: { createdAt: 'desc' },
    take: 4,
    include: {
      brand: true,
      category: true,
      media: { orderBy: { order: 'asc' }, take: 1 },
      variants: true,
    },
  });

  return (
    <div className="space-y-24">
      {/* 1. Hero Section */}
      <section className="relative min-h-[75vh] flex items-center justify-center bg-stone-900 text-bgWarm overflow-hidden px-4 sm:px-6 lg:px-8 py-20">
        <div className="absolute inset-0 opacity-40 mix-blend-luminosity">
          <Image
            src="https://images.unsplash.com/photo-1509967419530-da38b4704bc6?auto=format&fit=crop&w=1800&q=80"
            alt="Label4Street Studio Ambience"
            fill
            priority
            className="object-cover object-center scale-105 filter contrast-125"
          />
        </div>
        <div className="absolute inset-0 bg-gradient-to-t from-stone-950 via-stone-950/40 to-transparent"></div>

        <div className="relative z-10 max-w-4xl text-center space-y-6">
          <div className="inline-block border border-accentOlive/60 text-accentOlive text-xs uppercase tracking-widest px-3 py-1 font-mono">
            Offline-First Streetwear Studio
          </div>
          <h1 className="font-display font-black text-4xl sm:text-6xl md:text-7xl tracking-tighter uppercase leading-[0.95]">
            Streetwear.<br />Branded.<br />Better Priced.
          </h1>
          <p className="text-base sm:text-lg text-stone-300 max-w-xl mx-auto font-light leading-relaxed">
            Discover curated fashion from distinctive labels at prices worth exploring. Check what&apos;s in stock, visit our studio, try on and purchase in-store.
          </p>
          <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              href="/shop"
              className="w-full sm:w-auto bg-bgWarm text-textDark hover:bg-white text-xs uppercase tracking-widest font-bold px-8 py-4 transition"
            >
              Explore Collection
            </Link>
            <Link
              href="/visit"
              className="w-full sm:w-auto border border-bgWarm/40 hover:border-bgWarm text-bgWarm text-xs uppercase tracking-widest font-bold px-8 py-4 transition"
            >
              Visit Our Studio
            </Link>
          </div>
        </div>
      </section>

      {/* 2. Shop by Category */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between mb-8 pb-4 border-b border-borderSoft">
          <div>
            <span className="text-xs uppercase font-mono tracking-widest text-accentOlive">Curated Fits</span>
            <h2 className="font-display font-bold text-2xl sm:text-3xl tracking-tight text-textDark">
              Shop by Category
            </h2>
          </div>
          <Link href="/shop" className="text-xs font-mono uppercase tracking-wider text-accentOlive hover:underline">
            View All &rarr;
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Link href="/shop/t-shirts" className="group relative aspect-[3/4] overflow-hidden bg-surfaceStone">
            <Image
              src="https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&w=800&q=80"
              alt="Oversized T-Shirts"
              fill
              className="object-cover group-hover:scale-105 transition duration-500"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent"></div>
            <div className="absolute bottom-6 left-6 right-6">
              <span className="text-xs font-mono text-accentOlive uppercase tracking-widest">Collection 01</span>
              <h3 className="font-display font-bold text-2xl text-white tracking-tight">T-Shirts</h3>
              <p className="text-xs text-stone-300 mt-1">Heavyweight cotton, oversized drops & daily basics</p>
            </div>
          </Link>

          <Link href="/shop/hoodies" className="group relative aspect-[3/4] overflow-hidden bg-surfaceStone">
            <Image
              src="https://images.unsplash.com/photo-1556905055-8f358a7a47b2?auto=format&fit=crop&w=800&q=80"
              alt="Streetwear Hoodies"
              fill
              className="object-cover group-hover:scale-105 transition duration-500"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent"></div>
            <div className="absolute bottom-6 left-6 right-6">
              <span className="text-xs font-mono text-accentOlive uppercase tracking-widest">Collection 02</span>
              <h3 className="font-display font-bold text-2xl text-white tracking-tight">Hoodies</h3>
              <p className="text-xs text-stone-300 mt-1">Boxy cuts, relaxed fleeces & winter silhouettes</p>
            </div>
          </Link>

          <Link href="/shop/joggers" className="group relative aspect-[3/4] overflow-hidden bg-surfaceStone">
            <Image
              src="https://images.unsplash.com/photo-1552902865-b72c031ac5ea?auto=format&fit=crop&w=800&q=80"
              alt="Cargo Joggers"
              fill
              className="object-cover group-hover:scale-105 transition duration-500"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent"></div>
            <div className="absolute bottom-6 left-6 right-6">
              <span className="text-xs font-mono text-accentOlive uppercase tracking-widest">Collection 03</span>
              <h3 className="font-display font-bold text-2xl text-white tracking-tight">Joggers</h3>
              <p className="text-xs text-stone-300 mt-1">Cargo fits, heavyweight sweats & relaxed bottoms</p>
            </div>
          </Link>
        </div>
      </section>

      {/* 3. New Arrivals */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between mb-8 pb-4 border-b border-borderSoft">
          <div>
            <span className="text-xs uppercase font-mono tracking-widest text-accentOlive">Fresh In Studio</span>
            <h2 className="font-display font-bold text-2xl sm:text-3xl tracking-tight text-textDark">
              New Arrivals
            </h2>
          </div>
          <Link href="/shop" className="text-xs font-mono uppercase tracking-wider text-accentOlive hover:underline">
            View Catalogue &rarr;
          </Link>
        </div>

        {newArrivals.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
            {newArrivals.map((product) => {
              const totalStock = product.variants.reduce((acc, v) => acc + v.stockQuantity, 0);
              return (
                <ProductCard
                  key={product.id}
                  id={product.id}
                  name={product.name}
                  slug={product.slug}
                  brand={product.brand.name}
                  sellingPrice={product.sellingPrice}
                  mrp={product.mrp}
                  mrpVerified={product.mrpVerified}
                  imageUrl={product.media[0]?.url}
                  totalStock={totalStock}
                  categorySlug={product.category.slug}
                />
              );
            })}
          </div>
        ) : (
          <div className="py-16 text-center bg-surfaceStone/40 border border-borderSoft p-8">
            <p className="text-sm font-mono text-greySecondary">No products currently published.</p>
          </div>
        )}
      </section>

      {/* 4. Brand Statement */}
      <section className="bg-surfaceStone/60 py-20 border-y border-borderSoft">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center space-y-4">
          <span className="text-xs font-mono uppercase tracking-widest text-accentOlive">The Manifesto</span>
          <blockquote className="font-display text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight text-textDark leading-snug">
            &ldquo;Not another ordinary clothing store. A place for distinctive fits, familiar labels, and better prices.&rdquo;
          </blockquote>
          <p className="text-sm text-greySecondary max-w-xl mx-auto leading-relaxed pt-2">
            We operate an offline-first showroom in Kanpur. Inspect the catalogue online, reserve your try-on slot, feel the heavyweight fabrics, and walk out with statement fits.
          </p>
        </div>
      </section>

      {/* 5. Visit Our Studio Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center bg-white border border-borderSoft p-6 sm:p-12">
          <div className="space-y-6">
            <span className="text-xs uppercase font-mono tracking-widest text-accentOlive">Physical Studio</span>
            <h2 className="font-display font-extrabold text-3xl sm:text-4xl tracking-tight text-textDark">
              Visit Our Studio in Kanpur
            </h2>
            <p className="text-sm text-greySecondary leading-relaxed">
              Step into an industrial boutique environment featuring black metal clothing rails, warm studio lighting, and curated streetwear pieces ready to try on.
            </p>

            <div className="space-y-3 pt-2 text-sm border-t border-borderSoft">
              <div className="flex items-start gap-3">
                <span className="font-mono text-xs uppercase text-accentOlive font-semibold w-24">Location:</span>
                <span className="text-textDark flex-1">{settings.STORE_ADDRESS}</span>
              </div>
              <div className="flex items-start gap-3">
                <span className="font-mono text-xs uppercase text-accentOlive font-semibold w-24">Hours:</span>
                <span className="text-textDark flex-1">{settings.STORE_HOURS}</span>
              </div>
              <div className="flex items-start gap-3">
                <span className="font-mono text-xs uppercase text-accentOlive font-semibold w-24">Contact:</span>
                <span className="text-textDark flex-1">WhatsApp & Call Available</span>
              </div>
            </div>

            <div className="pt-4 flex flex-wrap gap-4">
              <Link
                href={settings.MAP_LINK}
                target="_blank"
                rel="noopener noreferrer"
                className="bg-textDark text-bgWarm hover:bg-black text-xs uppercase tracking-widest font-bold px-6 py-3.5 transition"
              >
                Get Directions in Maps &rarr;
              </Link>
              <Link
                href="/visit"
                className="border border-borderSoft hover:border-textDark text-xs uppercase tracking-widest font-semibold px-6 py-3.5 transition"
              >
                Studio Details
              </Link>
            </div>
          </div>

          <div className="relative aspect-[4/3] w-full bg-surfaceStone overflow-hidden border border-borderSoft">
            <Image
              src="https://images.unsplash.com/photo-1567401893414-76b7b1e5a7a5?auto=format&fit=crop&w=1000&q=80"
              alt="Label4Street Interior Clothing Studio"
              fill
              className="object-cover"
            />
          </div>
        </div>
      </section>
    </div>
  );
}
