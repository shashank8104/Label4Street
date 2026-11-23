import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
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
      imageUrls,
      variants, // array of { size, colour, stockQuantity, sku }
    } = body;

    if (!name || !sellingPrice || !brandName || !categorySlug) {
      return NextResponse.json(
        { error: 'Name, brand, category and selling price are required.' },
        { status: 400 }
      );
    }

    // Auto-generate clean slug if not given
    const finalSlug = (slug || name)
      .toLowerCase()
      .trim()
      .replace(/[^\w\s-]/g, '')
      .replace(/[\s_-]+/g, '-')
      .replace(/^-+|-+$/g, '');

    // Check slug uniqueness
    const existing = await prisma.product.findUnique({
      where: { slug: finalSlug },
    });
    if (existing) {
      return NextResponse.json(
        { error: `Product with slug "${finalSlug}" already exists. Please choose another name or slug.` },
        { status: 400 }
      );
    }

    // Upsert Brand
    const brand = await prisma.brand.upsert({
      where: { name: brandName.trim() },
      update: {},
      create: { name: brandName.trim() },
    });

    // Find Category
    const category = await prisma.category.findUnique({
      where: { slug: categorySlug },
    });
    if (!category) {
      return NextResponse.json({ error: 'Selected category does not exist.' }, { status: 400 });
    }

    // Format media
    const mediaList = Array.isArray(imageUrls)
      ? imageUrls.filter(Boolean).map((url: string, index: number) => ({
          url: url.trim(),
          order: index,
        }))
      : [];

    // Format variants
    const variantList = Array.isArray(variants) && variants.length > 0
      ? variants.map((v: { size?: string; colour?: string; stockQuantity?: number; sku?: string }, idx: number) => ({
          size: v.size?.trim() || 'One Size',
          colour: v.colour?.trim() || null,
          stockQuantity: Number(v.stockQuantity) || 0,
          sku: v.sku?.trim() || `${finalSlug.toUpperCase().slice(0, 10)}-${v.size || idx}`,
        }))
      : [
          {
            size: 'Free Size',
            colour: null,
            stockQuantity: 1,
            sku: `${finalSlug.toUpperCase().slice(0, 10)}-FREE`,
          },
        ];

    const product = await prisma.product.create({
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
        media: {
          create: mediaList,
        },
        variants: {
          create: variantList,
        },
      },
      include: {
        brand: true,
        category: true,
        variants: true,
        media: true,
      },
    });

    return NextResponse.json({ success: true, product }, { status: 201 });
  } catch (error) {
    console.error('Error creating product:', error);
    return NextResponse.json(
      { error: 'Failed to create product. Check console logs.' },
      { status: 500 }
    );
  }
}
