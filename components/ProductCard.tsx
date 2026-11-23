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
    <Link href={`/product/${slug}`} className="group flex flex-col h-full bg-white/40 border border-borderSoft/60 hover:border-textDark transition duration-300">
      {/* 4:5 Aspect Ratio Image container */}
      <div className="relative aspect-[4/5] w-full overflow-hidden bg-surfaceStone">
        {imageUrl ? (
          <Image
            src={imageUrl}
            alt={name}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="object-cover object-center group-hover:scale-105 transition duration-500 ease-out"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-xs text-greySecondary uppercase font-mono">
            No Image Available
          </div>
        )}

        {/* Stock Badge */}
        <div className="absolute top-3 left-3">
          <span className={`text-[10px] font-mono uppercase tracking-widest px-2.5 py-1 font-semibold ${stock.badgeClass}`}>
            {stock.label}
          </span>
        </div>

        {/* Discount Badge (only if verified) */}
        {discount && discount > 0 && (
          <div className="absolute top-3 right-3 bg-red-600 text-white text-[10px] font-mono tracking-wider px-2 py-0.5 font-bold uppercase">
            {discount}% OFF
          </div>
        )}
      </div>

      {/* Info Container */}
      <div className="p-4 flex-1 flex flex-col justify-between">
        <div>
          <div className="text-[11px] font-mono uppercase tracking-wider text-accentOlive font-semibold mb-1">
            {brand}
          </div>
          <h3 className="font-medium text-sm text-textDark tracking-tight line-clamp-1 group-hover:text-black">
            {name}
          </h3>
        </div>

        <div className="mt-3 pt-2 border-t border-borderSoft/40 flex items-baseline justify-between">
          <div className="flex items-baseline gap-2">
            <span className="font-display font-bold text-base text-textDark">
              {formatPrice(sellingPrice)}
            </span>
            {mrpVerified && mrp && mrp > sellingPrice && (
              <span className="text-xs text-greySecondary line-through font-mono">
                {formatPrice(mrp)}
              </span>
            )}
          </div>
          <span className="text-[11px] font-mono text-greySecondary uppercase tracking-wider group-hover:text-textDark group-hover:underline">
            Try-On &rarr;
          </span>
        </div>
      </div>
    </Link>
  );
}
