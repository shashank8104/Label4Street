import Image from 'next/image';
import Link from 'next/link';
import { formatPrice, calculateDiscount, getStockStatus } from '@/lib/store';

export interface ProductCardProps {
  id: number;
  name: string;
  slug: string;
  brand: string;
  sellingPrice: number;
  mrp?: number | null;
  mrpVerified?: boolean;
  imageUrl?: string;
  totalStock: number;
  categorySlug?: string;
}

export function ProductCard({
  name,
  slug,
  brand,
  sellingPrice,
  mrp,
  mrpVerified,
  imageUrl,
  totalStock,
}: ProductCardProps) {
  const discount = calculateDiscount(sellingPrice, mrp, mrpVerified);
  const stock = getStockStatus(totalStock);

  return (
    <Link
      href={`/product/${slug}`}
      className="group flex flex-col h-full bg-bgWarm border border-borderSoft hover:border-textDark transition duration-300"
    >
      {/* 4:5 Aspect Ratio Image Container */}
      <div className="relative aspect-[4/5] w-full overflow-hidden bg-surfaceStone">
        {imageUrl ? (
          <Image
            src={imageUrl}
            alt={name}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            className="object-cover object-center group-hover:scale-[1.03] transition duration-500 ease-out"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-surfaceStone/80">
            <span className="text-xs font-semibold tracking-[0.25em] uppercase text-textDark/50 border border-textDark/20 px-3 py-1.5 mb-2">
              LAS
            </span>
            <span className="text-[11px] uppercase tracking-[0.14em] text-greySecondary">
              Studio Image Pending
            </span>
          </div>
        )}

        {/* Stock Badge */}
        <div className="absolute top-3 left-3">
          <span
            className={`text-[10px] uppercase tracking-[0.14em] px-2.5 py-1 font-semibold ${stock.badgeClass}`}
          >
            {stock.label}
          </span>
        </div>

        {/* Discount Badge (only if verified) */}
        {discount && discount > 0 && (
          <div className="absolute top-3 right-3 bg-accentSand text-textDark text-[10px] tracking-[0.14em] px-2.5 py-1 font-bold uppercase">
            {discount}% OFF
          </div>
        )}
      </div>

      {/* Product Info Container */}
      <div className="p-4 flex-1 flex flex-col justify-between bg-bgWarm">
        <div>
          <div className="text-[11px] uppercase tracking-[0.16em] text-accentOlive font-semibold mb-1">
            {brand}
          </div>
          <h3 className="font-semibold text-sm text-textDark tracking-tight line-clamp-1 group-hover:text-black">
            {name}
          </h3>
        </div>

        <div className="mt-3 pt-2.5 border-t border-borderSoft flex items-baseline justify-between gap-2">
          <div className="flex items-baseline gap-2">
            <span className="font-semibold text-base text-textDark">
              {formatPrice(sellingPrice)}
            </span>
            {mrpVerified && mrp && mrp > sellingPrice && (
              <span className="text-xs text-greySecondary line-through">
                {formatPrice(mrp)}
              </span>
            )}
          </div>
          <span className="text-[10px] uppercase tracking-[0.16em] text-greySecondary font-medium group-hover:text-textDark transition">
            Try-On &rarr;
          </span>
        </div>
      </div>
    </Link>
  );
}
