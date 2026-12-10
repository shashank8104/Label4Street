import { prisma } from '@/lib/prisma';
import { fetchImageAsBuffer, uploadImageBuffer } from '@/lib/storage';
import {
  generateProductImageFromReferences,
  type ImageQuality,
  type ImageSize,
} from '@/lib/openai-image';
import { AI_IMAGE_TYPE_META } from '@/lib/ai-prompts';

/**
 * Executes a single AiImageGeneration job against OpenAI and persists the result
 * or error state to PostgreSQL. Safe to call inside Next.js `after()`.
 */
export async function processGenerationJob(generationId: number): Promise<void> {
  const job = await prisma.aiImageGeneration.findUnique({
    where: { id: generationId },
    include: { product: true },
  });

  if (!job) return;

  try {
    await prisma.aiImageGeneration.update({
      where: { id: generationId },
      data: { status: 'PROCESSING', errorMessage: null },
    });

    const referenceImages = await Promise.all(
      job.referenceUrls.map((url) => fetchImageAsBuffer(url))
    );

    const typeMeta = AI_IMAGE_TYPE_META[job.imageType];
    const size: ImageSize =
      (process.env.OPENAI_IMAGE_SIZE as ImageSize) || typeMeta.recommendedSize;
    const quality = (job.quality as ImageQuality) || 'medium';

    const result = await generateProductImageFromReferences({
      prompt: job.prompt,
      referenceImages,
      model: job.modelUsed,
      quality,
      size,
    });

    const storedUrl = await uploadImageBuffer({
      buffer: result.imageBuffer,
      filename: `${job.product.slug}-${job.imageType.toLowerCase()}.png`,
      mimeType: 'image/png',
      folder: 'generated',
    });

    await prisma.aiImageGeneration.update({
      where: { id: generationId },
      data: {
        status: 'COMPLETED',
        generatedUrl: storedUrl,
        modelUsed: result.modelUsed,
        quality: result.qualityUsed,
        estimatedCostUsd: result.estimatedCostUsd,
        errorMessage: null,
      },
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : 'Unknown error during image generation.';
    console.error(`[AI Studio] Generation #${generationId} failed:`, error);

    await prisma.aiImageGeneration.update({
      where: { id: generationId },
      data: {
        status: 'FAILED',
        errorMessage: message.slice(0, 1000),
      },
    });
  }
}
