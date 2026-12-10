import { NextResponse, after } from 'next/server';
import { revalidatePath } from 'next/cache';
import { requireAdminSession } from '@/lib/admin-auth';
import { prisma } from '@/lib/prisma';
import { AI_IMAGE_TYPE_META } from '@/lib/ai-prompts';
import { getOpenAIImageConfig, type ImageQuality } from '@/lib/openai-image';
import { processGenerationJob } from '@/lib/ai-worker';

export const maxDuration = 300;

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await requireAdminSession();
    if (!auth.ok) return auth.response;

    const { id } = await context.params;
    const generationId = Number(id);
    if (!generationId || Number.isNaN(generationId)) {
      return NextResponse.json({ error: 'Invalid generation ID.' }, { status: 400 });
    }

    const body = await req.json();
    const { action, quality } = body as {
      action?: 'approve' | 'reject' | 'regenerate';
      quality?: ImageQuality;
    };

    const existing = await prisma.aiImageGeneration.findUnique({
      where: { id: generationId },
      include: { product: true },
    });

    if (!existing) {
      return NextResponse.json({ error: 'Generation record not found.' }, { status: 404 });
    }

    if (action === 'approve') {
      if (existing.status !== 'COMPLETED' || !existing.generatedUrl) {
        return NextResponse.json(
          { error: 'Only completed images with a valid URL can be approved.' },
          { status: 400 }
        );
      }

      const updated = await prisma.$transaction(async (tx) => {
        let mediaId = existing.mediaId;

        if (!mediaId) {
          const typeLabel = AI_IMAGE_TYPE_META[existing.imageType].shortLabel;

          let nextOrder: number;
          if (existing.imageType === 'MALE_MODEL') {
            // Model photo is always primary (order 0); shift existing media down
            await tx.media.updateMany({
              where: { productId: existing.productId },
              data: { order: { increment: 1 } },
            });
            nextOrder = 0;
          } else {
            const maxOrder = await tx.media.aggregate({
              where: { productId: existing.productId },
              _max: { order: true },
            });
            nextOrder = (maxOrder._max.order ?? -1) + 1;
          }

          const media = await tx.media.create({
            data: {
              productId: existing.productId,
              url: existing.generatedUrl!,
              alt: `${existing.product.name} - ${typeLabel}`,
              order: nextOrder,
            },
          });
          mediaId = media.id;
        }

        return tx.aiImageGeneration.update({
          where: { id: generationId },
          data: {
            approvalStatus: 'APPROVED',
            mediaId,
          },
          include: {
            product: { select: { id: true, name: true, slug: true } },
          },
        });
      });

      revalidatePath('/shop');
      revalidatePath(`/product/${existing.product.slug}`);

      return NextResponse.json({ success: true, generation: updated });
    }

    if (action === 'reject') {
      const updated = await prisma.aiImageGeneration.update({
        where: { id: generationId },
        data: { approvalStatus: 'REJECTED' },
        include: {
          product: { select: { id: true, name: true, slug: true } },
        },
      });
      return NextResponse.json({ success: true, generation: updated });
    }

    if (action === 'regenerate') {
      const config = getOpenAIImageConfig();
      if (!config.hasApiKey) {
        return NextResponse.json(
          {
            error:
              'OPENAI_API_KEY is missing on the server. Configure OPENAI_API_KEY in .env before regenerating.',
          },
          { status: 503 }
        );
      }

      if (existing.status === 'PENDING' || existing.status === 'PROCESSING') {
        return NextResponse.json(
          { error: 'This image is already being generated.' },
          { status: 409 }
        );
      }

      const selectedQuality: ImageQuality =
        quality === 'low' || quality === 'high' || quality === 'medium'
          ? quality
          : (existing.quality as ImageQuality) || config.quality;

      const updated = await prisma.aiImageGeneration.update({
        where: { id: generationId },
        data: {
          status: 'PROCESSING',
          approvalStatus: 'PENDING',
          errorMessage: null,
          quality: selectedQuality,
          modelUsed: config.model,
          regenerationCount: { increment: 1 },
        },
        include: {
          product: { select: { id: true, name: true, slug: true } },
        },
      });

      after(async () => {
        await processGenerationJob(generationId);
      });

      return NextResponse.json({ success: true, generation: updated }, { status: 202 });
    }

    return NextResponse.json(
      { error: 'Invalid action. Use approve, reject, or regenerate.' },
      { status: 400 }
    );
  } catch (error) {
    console.error('[AI Studio PATCH] Error:', error);
    return NextResponse.json(
      { error: 'Failed to process AI Image Studio action.' },
      { status: 500 }
    );
  }
}
