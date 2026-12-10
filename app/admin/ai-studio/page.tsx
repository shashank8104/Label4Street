import Link from 'next/link';
import { requireAdminPage } from '@/lib/admin-auth';
import { prisma } from '@/lib/prisma';
import { getOpenAIImageConfig } from '@/lib/openai-image';
import { isCloudinaryConfigured } from '@/lib/storage';
import { AiImageStudio } from '@/components/AiImageStudio';

export const dynamic = 'force-dynamic';

export default async function AiStudioPage() {
  await requireAdminPage({ callbackPath: '/admin/ai-studio' });

  const [products, generations, categories] = await Promise.all([
    prisma.product.findMany({
      orderBy: { updatedAt: 'desc' },
      include: {
        brand: { select: { name: true } },
        category: { select: { name: true } },
        variants: { select: { colour: true } },
        media: { orderBy: { order: 'asc' }, select: { id: true, url: true } },
      },
    }),
    prisma.aiImageGeneration.findMany({
      orderBy: { createdAt: 'desc' },
      take: 60,
      include: {
        product: { select: { id: true, name: true, slug: true } },
      },
    }),
    prisma.category.findMany({
      orderBy: { name: 'asc' },
      select: { id: true, name: true, slug: true },
    }),
  ]);

  const metrics = {
    totalGenerated: generations.filter((g) => g.status === 'COMPLETED').length,
    failedGenerations: generations.filter((g) => g.status === 'FAILED').length,
    inProgressCount: generations.filter(
      (g) => g.status === 'PENDING' || g.status === 'PROCESSING'
    ).length,
    regeneratedImages: generations.reduce((sum, g) => sum + g.regenerationCount, 0),
    approvedImages: generations.filter((g) => g.approvalStatus === 'APPROVED').length,
    estimatedCostUsd: Number(
      generations.reduce((sum, g) => sum + (g.estimatedCostUsd || 0), 0).toFixed(4)
    ),
  };

  const config = {
    ...getOpenAIImageConfig(),
    cloudinaryConfigured: isCloudinaryConfigured(),
  };

  const serializedProducts = products.map((p) => ({
    id: p.id,
    name: p.name,
    slug: p.slug,
    brandName: p.brand.name,
    categoryName: p.category.name,
    fabric: p.fabric,
    fit: p.fit,
    audience: p.audience,
    colours: Array.from(
      new Set(
        p.variants.map((v) => v.colour?.trim()).filter((c): c is string => Boolean(c))
      )
    ),
    mediaCount: p.media.length,
    thumbnailUrl: p.media[0]?.url || null,
  }));

  const serializedGenerations = generations.map((g) => ({
    ...g,
    createdAt: g.createdAt.toISOString(),
    updatedAt: g.updatedAt.toISOString(),
  }));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-6 border-b border-borderSoft">
        <div>
          <span className="text-xs font-mono uppercase tracking-widest text-accentOlive font-semibold">
            Studio Photography Automation
          </span>
          <h1 className="font-display font-extrabold text-3xl text-textDark tracking-tight mt-1">
            AI Image Studio
          </h1>
          <p className="text-xs text-greySecondary mt-0.5">
            Upload vendor garment photos and generate Myntra/Ajio-grade e-commerce studio images for approval.
          </p>
        </div>

        <Link
          href="/admin"
          className="border border-borderSoft hover:border-textDark px-4 py-2 text-xs font-mono uppercase tracking-widest font-semibold transition"
        >
          &larr; Back to Dashboard
        </Link>
      </div>

      <AiImageStudio
        products={serializedProducts}
        categories={categories}
        initialGenerations={serializedGenerations}
        initialMetrics={metrics}
        initialConfig={config}
      />
    </div>
  );
}
