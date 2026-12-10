import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { requireAdminSession } from '@/lib/admin-auth';
import { prisma } from '@/lib/prisma';

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await requireAdminSession();
    if (!auth.ok) return auth.response;

    const { id } = await context.params;
    const productId = Number(id);
    if (!productId || Number.isNaN(productId)) {
      return NextResponse.json({ error: 'Invalid product ID.' }, { status: 400 });
    }

    const product = await prisma.product.findUnique({
      where: { id: productId },
      include: {
        brand: true,
        category: true,
        media: { orderBy: { order: 'asc' } },
        variants: { orderBy: { id: 'asc' } },
      },
    });

    if (!product) {
      return NextResponse.json({ error: 'Product not found.' }, { status: 404 });
    }

    return NextResponse.json({ product });
  } catch (error) {
    console.error('[Admin Product GET] Error:', error);
    return NextResponse.json({ error: 'Failed to load product.' }, { status: 500 });
  }
}

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await requireAdminSession();
    if (!auth.ok) return auth.response;

    const { id } = await context.params;
    const productId = Number(id);
    if (!productId || Number.isNaN(productId)) {
      return NextResponse.json({ error: 'Invalid product ID.' }, { status: 400 });
    }

    const existing = await prisma.product.findUnique({
      where: { id: productId },
      include: { variants: true },
    });
    if (!existing) {
      return NextResponse.json({ error: 'Product not found.' }, { status: 404 });
    }

    const body = await req.json();
    const {
      name,
      slug,
      description,
      brandName,
      categorySlug,
      sellingPrice,
      mrp,
      mrpVerified,
      fabric,
      fit,
      audience,
      source,
      status,
      featured,
      media, // array of { url, alt? }
      variants, // array of { id?, size, colour, stockQuantity, sku }
    } = body;

    if (!name || sellingPrice === undefined || !brandName || !categorySlug) {
      return NextResponse.json(
        { error: 'Name, brand, category, and selling price are required.' },
        { status: 400 }
      );
    }

    const finalSlug = (slug || name)
      .toLowerCase()
      .trim()
      .replace(/[^\w\s-]/g, '')
      .replace(/[\s_-]+/g, '-')
      .replace(/^-+|-+$/g, '');

    if (finalSlug !== existing.slug) {
      const slugTaken = await prisma.product.findUnique({ where: { slug: finalSlug } });
      if (slugTaken) {
        return NextResponse.json(
          { error: `Slug "${finalSlug}" is already used by another product.` },
          { status: 400 }
        );
      }
    }

    const brand = await prisma.brand.upsert({
      where: { name: brandName.trim() },
      update: {},
      create: { name: brandName.trim() },
    });

    const category = await prisma.category.findUnique({
      where: { slug: categorySlug },
    });
    if (!category) {
      return NextResponse.json({ error: 'Selected category does not exist.' }, { status: 400 });
    }

    const cleanMedia = Array.isArray(media)
      ? media
          .filter((m: { url?: string }) => Boolean(m?.url?.trim()))
          .map((m: { url: string; alt?: string | null }, index: number) => ({
            url: m.url.trim(),
            alt: m.alt?.trim() || null,
            order: index,
          }))
      : [];

    const updated = await prisma.$transaction(async (tx) => {
      // Replace media list in exact order
      await tx.media.deleteMany({ where: { productId } });
      if (cleanMedia.length > 0) {
        await tx.media.createMany({
          data: cleanMedia.map((m) => ({
            productId,
            url: m.url,
            alt: m.alt,
            order: m.order,
          })),
        });
      }

      // Sync variants carefully without breaking existing enquiries/movements
      if (Array.isArray(variants)) {
        const incomingIds = new Set(
          variants
            .map((v: { id?: number }) => v.id)
            .filter((vid): vid is number => typeof vid === 'number' && vid > 0)
        );

        const toRemove = existing.variants.filter((ev) => !incomingIds.has(ev.id));
        for (const rem of toRemove) {
          const [enqCount, movCount] = await Promise.all([
            tx.enquiry.count({ where: { variantId: rem.id } }),
            tx.inventoryMovement.count({ where: { variantId: rem.id } }),
          ]);
          if (enqCount === 0 && movCount === 0) {
            await tx.variant.delete({ where: { id: rem.id } });
          } else {
            await tx.variant.update({
              where: { id: rem.id },
              data: { stockQuantity: 0 },
            });
          }
        }

        for (let idx = 0; idx < variants.length; idx++) {
          const v = variants[idx] as {
            id?: number;
            size?: string;
            colour?: string;
            stockQuantity?: number;
            sku?: string;
          };
          const sku =
            v.sku?.trim() || `${finalSlug.toUpperCase().slice(0, 10)}-${v.size || idx}-${idx}`;
          if (v.id && existing.variants.some((ev) => ev.id === v.id)) {
            await tx.variant.update({
              where: { id: v.id },
              data: {
                size: v.size?.trim() || 'One Size',
                colour: v.colour?.trim() || null,
                stockQuantity: Number(v.stockQuantity) || 0,
                sku,
              },
            });
          } else {
            await tx.variant.create({
              data: {
                productId,
                size: v.size?.trim() || 'One Size',
                colour: v.colour?.trim() || null,
                stockQuantity: Number(v.stockQuantity) || 0,
                sku,
              },
            });
          }
        }
      }

      return tx.product.update({
        where: { id: productId },
        data: {
          name: name.trim(),
          slug: finalSlug,
          description: description?.trim() || '',
          brandId: brand.id,
          categoryId: category.id,
          sellingPrice: Number(sellingPrice),
          mrp: mrp ? Number(mrp) : null,
          mrpVerified: Boolean(mrpVerified),
          fabric: fabric?.trim() || null,
          fit: fit?.trim() || null,
          audience: audience || 'Unisex',
          source: source || 'AUTHENTIC_BRANDED',
          status: status || 'PUBLISHED',
          featured: Boolean(featured),
        },
        include: {
          brand: true,
          category: true,
          media: { orderBy: { order: 'asc' } },
          variants: { orderBy: { id: 'asc' } },
        },
      });
    });

    revalidatePath('/');
    revalidatePath('/shop');
    revalidatePath(`/product/${existing.slug}`);
    if (finalSlug !== existing.slug) {
      revalidatePath(`/product/${finalSlug}`);
    }

    return NextResponse.json({ success: true, product: updated });
  } catch (error) {
    console.error('[Admin Product PATCH] Error:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to update product.' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await requireAdminSession(['SUPER_ADMIN']);
    if (!auth.ok) return auth.response;

    const { id } = await context.params;
    const productId = Number(id);
    if (!productId || Number.isNaN(productId)) {
      return NextResponse.json({ error: 'Invalid product ID.' }, { status: 400 });
    }

    const existing = await prisma.product.findUnique({ where: { id: productId } });
    if (!existing) {
      return NextResponse.json({ error: 'Product not found.' }, { status: 404 });
    }

    await prisma.$transaction(async (tx) => {
      await tx.media.deleteMany({ where: { productId } });
      await tx.enquiry.deleteMany({ where: { productId } });
      await tx.inventoryMovement.deleteMany({
        where: { variant: { productId } },
      });
      await tx.variant.deleteMany({ where: { productId } });
      await tx.product.delete({ where: { id: productId } });
    });

    revalidatePath('/');
    revalidatePath('/shop');
    revalidatePath(`/product/${existing.slug}`);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('[Admin Product DELETE] Error:', error);
    return NextResponse.json(
      { error: 'Failed to delete product.' },
      { status: 500 }
    );
  }
}
