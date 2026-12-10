import OpenAI, { toFile } from 'openai';

export type ImageQuality = 'low' | 'medium' | 'high';
export type ImageSize = '1024x1024' | '1024x1536' | '1536x1024';

export function getOpenAIImageConfig() {
  const model = process.env.OPENAI_IMAGE_MODEL?.trim() || 'gpt-image-2.6-sunburst';
  const rawQuality = process.env.OPENAI_IMAGE_QUALITY?.trim() || 'medium';
  const quality: ImageQuality =
    rawQuality === 'low' || rawQuality === 'high' ? rawQuality : 'medium';
  const rawSize = process.env.OPENAI_IMAGE_SIZE?.trim() || '1024x1536';
  const size: ImageSize =
    rawSize === '1024x1024' || rawSize === '1536x1024' ? rawSize : '1024x1536';

  return {
    hasApiKey: Boolean(process.env.OPENAI_API_KEY?.trim()),
    model,
    quality,
    size,
  };
}

/**
 * Estimates per-image generation cost in USD based on quality and size tier.
 */
export function estimateImageCostUsd(quality: ImageQuality, size: ImageSize): number {
  const isSquare = size === '1024x1024';
  switch (quality) {
    case 'low':
      return isSquare ? 0.011 : 0.016;
    case 'high':
      return isSquare ? 0.167 : 0.25;
    case 'medium':
    default:
      return isSquare ? 0.042 : 0.063;
  }
}

/**
 * Calls OpenAI's official Images API (`images.edit`) with reference images to generate
 * a single product photograph. Exclusively server-side.
 */
export async function generateProductImageFromReferences(params: {
  prompt: string;
  referenceImages: Array<{ buffer: Buffer; filename: string; mimeType: string }>;
  model?: string;
  quality?: ImageQuality;
  size?: ImageSize;
}): Promise<{
  imageBuffer: Buffer;
  modelUsed: string;
  qualityUsed: ImageQuality;
  estimatedCostUsd: number;
}> {
  const apiKey = process.env.OPENAI_API_KEY?.trim();
  if (!apiKey) {
    throw new Error(
      'OPENAI_API_KEY is not configured on the server. Add OPENAI_API_KEY to your environment variables.'
    );
  }

  if (params.referenceImages.length === 0) {
    throw new Error('At least one reference image is required.');
  }

  const config = getOpenAIImageConfig();
  const modelUsed = params.model || config.model;
  const qualityUsed = params.quality || config.quality;
  const sizeUsed = params.size || config.size;

  const client = new OpenAI({
    apiKey,
    timeout: 180_000,
  });

  // Convert reference buffers to Uploadable File objects for OpenAI SDK
  const uploadableImages = await Promise.all(
    params.referenceImages.slice(0, 8).map((img, idx) =>
      toFile(img.buffer, img.filename || `ref-${idx + 1}.png`, {
        type: img.mimeType || 'image/png',
      })
    )
  );

  const response = await client.images.edit({
    model: modelUsed,
    prompt: params.prompt,
    image: uploadableImages.length === 1 ? uploadableImages[0] : uploadableImages,
    n: 1,
    size: sizeUsed,
    quality: qualityUsed,
    stream: false,
  });

  const first = 'data' in response ? response.data?.[0] : undefined;
  if (!first) {
    throw new Error('OpenAI returned an empty image response.');
  }

  let imageBuffer: Buffer;
  if (first.b64_json) {
    imageBuffer = Buffer.from(first.b64_json, 'base64');
  } else if (first.url) {
    const imgRes = await fetch(first.url);
    if (!imgRes.ok) {
      throw new Error(`Failed to download generated image from OpenAI URL (${imgRes.status})`);
    }
    imageBuffer = Buffer.from(await imgRes.arrayBuffer());
  } else {
    throw new Error('OpenAI response contained neither b64_json nor url.');
  }

  return {
    imageBuffer,
    modelUsed,
    qualityUsed,
    estimatedCostUsd: estimateImageCostUsd(qualityUsed, sizeUsed),
  };
}
