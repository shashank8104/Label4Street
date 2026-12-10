import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { sortProductMedia } from '@/lib/store';

export async function GET() {
  try {
    const [categories, products] = await Promise.all([
      prisma.category.findMany({
        orderBy: { name: 'asc' },
        select: { id: true, name: true, slug: true },
      }),
      prisma.product.findMany({
        where: { status: 'PUBLISHED' },
        orderBy: { updatedAt: 'desc' },
        select: {
          id: true,
          name: true,
          slug: true,
          sellingPrice: true,
          categoryId: true,
          brand: { select: { name: true } },
          media: { orderBy: { order: 'asc' }, select: { url: true, alt: true, order: true } },
          variants: {
            orderBy: { id: 'asc' },
            select: { id: true, size: true, colour: true, sku: true, stockQuantity: true },
          },
        },
      }),
    ]);

    const serializedProducts = products.map((p) => {
      const sorted = sortProductMedia(p.media);
      return {
        id: p.id,
        name: p.name,
        slug: p.slug,
        sellingPrice: p.sellingPrice,
        categoryId: p.categoryId,
        brandName: p.brand.name,
        thumbnailUrl: sorted[0]?.url || null,
        variants: p.variants,
      };
    });

    return NextResponse.json({ categories, products: serializedProducts });
  } catch (error) {
    console.error('[WhatsApp Catalogue GET] Error:', error);
    return NextResponse.json({ error: 'Failed to load catalogue' }, { status: 500 });
  }
}
