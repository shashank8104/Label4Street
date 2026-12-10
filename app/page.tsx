import Link from 'next/link';
import Image from 'next/image';
import { prisma } from '@/lib/prisma';
import { ProductCard } from '@/components/ProductCard';
import { TrackedLink } from '@/components/TrackedLink';
import { getStoreSettings, sortProductMedia } from '@/lib/store';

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
      media: { orderBy: { order: 'asc' } },
      variants: true,
    },
  });

  return (
    <div className="space-y-20 sm:space-y-24">
      {/* 1. Editorial Hero Section */}
      <section className="relative min-h-[78vh] flex items-center justify-center bg-textDark text-bgWarm overflow-hidden px-4 sm:px-6 lg:px-8 py-24">
        <div className="absolute inset-0 opacity-45">
          <Image
            src="https://images.unsplash.com/photo-1509967419530-da38b4704bc6?auto=format&fit=crop&w=1800&q=80"
            alt="Label4Street Studio Ambience"
            fill
            priority
            className="object-cover object-center scale-105 contrast-110"
          />
        </div>
        <div className="absolute inset-0 bg-gradient-to-t from-[#0B0B0B] via-[#0B0B0B]/60 to-[#0B0B0B]/35" />

        <div className="relative z-10 max-w-4xl text-center space-y-6">
          <div className="inline-flex items-center gap-2 border border-accentSand/50 bg-[#0B0B0B]/60 text-accentSand text-[11px] uppercase tracking-[0.24em] px-4 py-1.5 font-medium">
            <span className="w-1.5 h-1.5 rounded-full bg-accentOlive" />
            Offline-First Fashion Studio &bull; Kanpur
          </div>

          <h1 className="font-semibold text-4xl sm:text-6xl md:text-7xl tracking-tight uppercase leading-[1.02]">
            Streetwear.
            <br />
            Branded.
            <br />
            <span className="text-accentSand">Better Priced.</span>
          </h1>

          <p className="text-sm sm:text-base text-bgWarm/80 max-w-xl mx-auto font-normal leading-relaxed">
            Curated silhouettes and distinctive labels at prices worth exploring. Browse live studio inventory online, then step in to try on and pick your fit.
          </p>

          <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-3.5">
            <Link
              href="/shop"
              className="w-full sm:w-auto bg-bgWarm text-textDark hover:bg-accentSand hover:text-textDark text-xs uppercase tracking-[0.2em] font-semibold px-8 py-4 transition"
            >
              Explore Collection
            </Link>
            <Link
              href="/visit"
              className="w-full sm:w-auto border border-bgWarm/45 hover:border-accentSand text-bgWarm hover:text-accentSand text-xs uppercase tracking-[0.2em] font-semibold px-8 py-4 transition"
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
            <span className="text-[11px] uppercase tracking-[0.22em] text-accentOlive font-semibold">
              Curated Fits
            </span>
            <h2 className="font-semibold text-2xl sm:text-3xl tracking-tight text-textDark mt-1">
              Shop by Category
            </h2>
          </div>
          <Link
            href="/shop"
            className="text-xs uppercase tracking-[0.16em] text-textDark hover:text-accentOlive font-medium transition"
          >
            View All &rarr;
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Link
            href="/shop/t-shirts"
            className="group relative aspect-[3/4] overflow-hidden bg-surfaceStone border border-borderSoft"
          >
            <Image
              src="https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&w=800&q=80"
              alt="Oversized T-Shirts"
              fill
              sizes="(max-width: 768px) 100vw, 33vw"
              className="object-cover group-hover:scale-105 transition duration-500"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0B0B0B]/85 via-[#0B0B0B]/20 to-transparent" />
            <div className="absolute bottom-6 left-6 right-6">
              <span className="text-[10px] text-accentSand uppercase tracking-[0.24em] font-semibold">
                Collection 01
              </span>
              <h3 className="font-semibold text-2xl text-bgWarm tracking-tight mt-1">
                T-Shirts
              </h3>
              <p className="text-xs text-bgWarm/75 mt-1 font-normal">
                Heavyweight cotton, oversized drops &amp; daily basics
              </p>
            </div>
          </Link>

          <Link
            href="/shop/hoodies"
            className="group relative aspect-[3/4] overflow-hidden bg-surfaceStone border border-borderSoft"
          >
            <Image
              src="https://images.unsplash.com/photo-1556905055-8f358a7a47b2?auto=format&fit=crop&w=800&q=80"
              alt="Streetwear Hoodies"
              fill
              sizes="(max-width: 768px) 100vw, 33vw"
              className="object-cover group-hover:scale-105 transition duration-500"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0B0B0B]/85 via-[#0B0B0B]/20 to-transparent" />
            <div className="absolute bottom-6 left-6 right-6">
              <span className="text-[10px] text-accentSand uppercase tracking-[0.24em] font-semibold">
                Collection 02
              </span>
              <h3 className="font-semibold text-2xl text-bgWarm tracking-tight mt-1">
                Hoodies
              </h3>
              <p className="text-xs text-bgWarm/75 mt-1 font-normal">
                Boxy cuts, relaxed fleeces &amp; winter silhouettes
              </p>
            </div>
          </Link>

          <Link
            href="/shop/joggers"
            className="group relative aspect-[3/4] overflow-hidden bg-surfaceStone border border-borderSoft"
          >
            <Image
              src="https://images.unsplash.com/photo-1552902865-b72c031ac5ea?auto=format&fit=crop&w=800&q=80"
              alt="Cargo Joggers"
              fill
              sizes="(max-width: 768px) 100vw, 33vw"
              className="object-cover group-hover:scale-105 transition duration-500"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0B0B0B]/85 via-[#0B0B0B]/20 to-transparent" />
            <div className="absolute bottom-6 left-6 right-6">
              <span className="text-[10px] text-accentSand uppercase tracking-[0.24em] font-semibold">
                Collection 03
              </span>
              <h3 className="font-semibold text-2xl text-bgWarm tracking-tight mt-1">
                Joggers
              </h3>
              <p className="text-xs text-bgWarm/75 mt-1 font-normal">
                Cargo fits, heavyweight sweats &amp; relaxed bottoms
              </p>
            </div>
          </Link>
        </div>
      </section>

      {/* 3. Branded Finds Editorial Spotlight */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-textDark text-bgWarm border border-textDark p-8 sm:p-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-8 space-y-3">
            <div className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.22em] text-accentSand font-semibold">
              <span className="w-2 h-2 bg-accentOlive" />
              Curated Branded Edit
            </div>
            <h2 className="font-semibold text-2xl sm:text-4xl tracking-tight">
              Branded Finds at Studio Prices
            </h2>
            <p className="text-sm text-bgWarm/75 max-w-2xl leading-relaxed font-normal">
              Discover handpicked branded garments with verified quality and transparent studio pricing. Inspect every piece in person at our Kanpur showroom before you buy.
            </p>
          </div>
          <div className="lg:col-span-4 flex lg:justify-end">
            <Link
              href="/shop?brand=branded"
              className="w-full sm:w-auto text-center bg-accentSand text-textDark hover:bg-bgWarm px-7 py-4 text-xs uppercase tracking-[0.2em] font-semibold transition"
            >
              Explore Branded Finds &rarr;
            </Link>
          </div>
        </div>
      </section>

      {/* 4. New Arrivals */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between mb-8 pb-4 border-b border-borderSoft">
          <div>
            <span className="text-[11px] uppercase tracking-[0.22em] text-accentOlive font-semibold">
              Fresh In Studio
            </span>
            <h2 className="font-semibold text-2xl sm:text-3xl tracking-tight text-textDark mt-1">
              New Arrivals
            </h2>
          </div>
          <Link
            href="/shop"
            className="text-xs uppercase tracking-[0.16em] text-textDark hover:text-accentOlive font-medium transition"
          >
            View Catalogue &rarr;
          </Link>
        </div>

        {newArrivals.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
            {newArrivals.map((product) => {
              const totalStock = product.variants.reduce((acc, v) => acc + v.stockQuantity, 0);
              const sortedMedia = sortProductMedia(product.media);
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
                  imageUrl={sortedMedia[0]?.url}
                  totalStock={totalStock}
                  categorySlug={product.category.slug}
                />
              );
            })}
          </div>
        ) : (
          <div className="py-16 text-center bg-surfaceStone/50 border border-borderSoft p-8">
            <p className="text-sm text-greySecondary">No products currently published.</p>
          </div>
        )}
      </section>

      {/* 5. Brand Statement */}
      <section className="bg-surfaceStone/65 py-20 border-y border-borderSoft">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center space-y-4">
          <span className="text-[11px] uppercase tracking-[0.24em] text-accentOlive font-semibold">
            The Manifesto
          </span>
          <blockquote className="text-2xl sm:text-3xl md:text-4xl font-semibold tracking-tight text-textDark leading-snug">
            &ldquo;Not another ordinary clothing store. A place for distinctive fits, familiar labels, and better prices.&rdquo;
          </blockquote>
          <p className="text-sm text-greySecondary max-w-xl mx-auto leading-relaxed pt-2 font-normal">
            We operate an offline-first showroom in Kanpur. Inspect the catalogue online, reserve your try-on slot, feel the heavyweight fabrics, and walk out with statement fits.
          </p>
        </div>
      </section>

      {/* 6. Visit Our Studio Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-12 items-center bg-white border border-borderSoft p-6 sm:p-12">
          <div className="space-y-6">
            <span className="text-[11px] uppercase tracking-[0.22em] text-accentOlive font-semibold">
              Physical Studio
            </span>
            <h2 className="font-semibold text-3xl sm:text-4xl tracking-tight text-textDark">
              Visit Our Studio in Kanpur
            </h2>
            <p className="text-sm text-greySecondary leading-relaxed font-normal">
              Step into an industrial boutique environment featuring black metal clothing rails, warm studio lighting, and curated streetwear pieces ready to try on.
            </p>

            <div className="space-y-3 pt-3 text-sm border-t border-borderSoft">
              <div className="flex items-start gap-3">
                <span className="text-[11px] uppercase tracking-[0.14em] text-accentOlive font-semibold w-24 shrink-0 pt-0.5">
                  Location
                </span>
                <span className="text-textDark flex-1">{settings.STORE_ADDRESS}</span>
              </div>
              <div className="flex items-start gap-3">
                <span className="text-[11px] uppercase tracking-[0.14em] text-accentOlive font-semibold w-24 shrink-0 pt-0.5">
                  Hours
                </span>
                <span className="text-textDark flex-1">{settings.STORE_HOURS}</span>
              </div>
              <div className="flex items-start gap-3">
                <span className="text-[11px] uppercase tracking-[0.14em] text-accentOlive font-semibold w-24 shrink-0 pt-0.5">
                  Contact
                </span>
                <span className="text-textDark flex-1">WhatsApp &amp; Call Available</span>
              </div>
            </div>

            <div className="pt-4 flex flex-wrap gap-3.5">
              <TrackedLink
                href={settings.MAP_LINK}
                eventType="location_click"
                location="homepage_studio_maps"
                target="_blank"
                rel="noopener noreferrer"
                className="bg-textDark text-bgWarm hover:bg-black text-xs uppercase tracking-[0.18em] font-semibold px-6 py-3.5 transition"
              >
                Get Directions in Maps &rarr;
              </TrackedLink>
              <Link
                href="/visit"
                className="border border-borderSoft hover:border-textDark text-textDark text-xs uppercase tracking-[0.18em] font-semibold px-6 py-3.5 transition"
              >
                Studio Details
              </Link>
            </div>
          </div>

          <div className="relative aspect-[4/3] w-full bg-surfaceStone overflow-hidden border border-borderSoft">
            <Image
              src="/images/studio-interior.jpg"
              alt="Label4Street Interior Clothing Studio"
              fill
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover"
            />
          </div>
        </div>
      </section>
    </div>
  );
}
