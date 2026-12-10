import { NextResponse } from 'next/server';
import { requireAdminSession } from '@/lib/admin-auth';
import { prisma } from '@/lib/prisma';
import { getOpenAIImageConfig } from '@/lib/openai-image';
import { isCloudinaryConfigured } from '@/lib/storage';

export async function GET(req: Request) {
  try {
    const auth = await requireAdminSession();
    if (!auth.ok) return auth.response;

    const { searchParams } = new URL(req.url);
    const productIdParam = searchParams.get('productId');
    const productId = productIdParam ? Number(productIdParam) : undefined;

    const [generations, allStats] = await Promise.all([
      prisma.aiImageGeneration.findMany({
        where: productId && !Number.isNaN(productId) ? { productId } : undefined,
        orderBy: { createdAt: 'desc' },
        take: 60,
        include: {
          product: {
            select: { id: true, name: true, slug: true },
          },
        },
      }),
      prisma.aiImageGeneration.findMany({
        select: {
          status: true,
          approvalStatus: true,
          estimatedCostUsd: true,
          regenerationCount: true,
        },
      }),
    ]);

    const metrics = {
      totalGenerated: allStats.filter((g) => g.status === 'COMPLETED').length,
      failedGenerations: allStats.filter((g) => g.status === 'FAILED').length,
      inProgressCount: allStats.filter(
        (g) => g.status === 'PENDING' || g.status === 'PROCESSING'
      ).length,
      regeneratedImages: allStats.reduce((sum, g) => sum + g.regenerationCount, 0),
      approvedImages: allStats.filter((g) => g.approvalStatus === 'APPROVED').length,
      estimatedCostUsd: Number(
        allStats.reduce((sum, g) => sum + (g.estimatedCostUsd || 0), 0).toFixed(4)
      ),
    };

    const config = {
      ...getOpenAIImageConfig(),
      cloudinaryConfigured: isCloudinaryConfigured(),
    };

    return NextResponse.json({ generations, metrics, config });
  } catch (error) {
    console.error('[AI Studio GET] Error:', error);
    return NextResponse.json(
      { error: 'Failed to load AI Image Studio data.' },
      { status: 500 }
    );
  }
}
