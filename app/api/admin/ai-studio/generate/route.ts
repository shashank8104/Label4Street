import crypto from 'node:crypto';
import { NextResponse, after } from 'next/server';
import { requireAdminSession } from '@/lib/admin-auth';
import { prisma } from '@/lib/prisma';
import type { AiImageType } from '@prisma/client';
import {
  buildGenerationPrompt,
  evaluateReferenceCoverage,
  type PhotographyStyleId,
  type ReferenceInput,
} from '@/lib/ai-prompts';
import { getOpenAIImageConfig, type ImageQuality } from '@/lib/openai-image';
import { processGenerationJob } from '@/lib/ai-worker';

export const maxDuration = 300;

const VALID_IMAGE_TYPES = new Set<AiImageType>([
  'MALE_MODEL',
  'FRONT_VIEW',
  'BACK_VIEW',
  'DETAIL_CLOSEUP',
]);

export async function POST(req: Request) {
  try {
    const auth = await requireAdminSession();
    if (!auth.ok) return auth.response;

    const body = await req.json();
    const {
      productId,
      newProduct,
      imageTypes,
      style = 'premium_studio',
      quality,
      references,
      confirmWarnings = false,
    } = body as {
      productId?: number;
      newProduct?: {
        categorySlug: string;
        name?: string;
        brandName?: string;
        sellingPrice?: number;
        colour?: string;
        status?: 'DRAFT' | 'PUBLISHED';
      };
      imageTypes?: AiImageType[];
      style?: PhotographyStyleId;
      quality?: ImageQuality;
      references?: ReferenceInput[];
      confirmWarnings?: boolean;
    };

    if ((!productId && !newProduct?.categorySlug) || !Array.isArray(imageTypes) || imageTypes.length === 0) {
      return NextResponse.json(
        { error: 'Select a product (or choose a Product Type to create one) and at least one image type.' },
        { status: 400 }
      );
    }

    const uniqueTypes = Array.from(new Set(imageTypes)).filter((t) =>
      VALID_IMAGE_TYPES.has(t)
    );
    if (uniqueTypes.length === 0) {
      return NextResponse.json(
        { error: 'No valid image types requested.' },
        { status: 400 }
      );
    }

    if (!Array.isArray(references) || references.length === 0) {
      return NextResponse.json(
        { error: 'Please upload at least one reference photograph first.' },
        { status: 400 }
      );
    }

    const config = getOpenAIImageConfig();
    if (!config.hasApiKey) {
      return NextResponse.json(
        {
          error:
            'OPENAI_API_KEY is missing on the server. Configure OPENAI_API_KEY in .env before generating images.',
        },
        { status: 503 }
      );
    }

    let product = productId
      ? await prisma.product.findUnique({
          where: { id: Number(productId) },
          include: {
            brand: true,
            category: true,
            variants: { select: { colour: true } },
          },
        })
      : null;

    let createdNewProduct = false;

    if (!product && newProduct?.categorySlug) {
      const category = await prisma.category.findUnique({
        where: { slug: newProduct.categorySlug },
      });
      if (!category) {
        return NextResponse.json(
          { error: 'Selected product type (category) does not exist.' },
          { status: 400 }
        );
      }

      const brand = await prisma.brand.upsert({
        where: { name: (newProduct.brandName || 'Label4Street').trim() },
        update: {},
        create: { name: (newProduct.brandName || 'Label4Street').trim() },
      });

      const resolvedName =
        newProduct.name?.trim() || `${category.name} — Studio Drop`;
      const baseSlug = resolvedName
        .toLowerCase()
        .replace(/[^\w\s-]/g, '')
        .replace(/[\s_-]+/g, '-')
        .replace(/^-+|-+$/g, '');
      const randSuffix = crypto.randomBytes(2).toString('hex').toUpperCase();
      const uniqueSlug = `${baseSlug || category.slug}-${randSuffix.toLowerCase()}`;
      const colourVal = newProduct.colour?.trim() || null;
      const skuPrefix = (baseSlug || category.slug).toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8) || 'L4S';

      product = await prisma.product.create({
        data: {
          name: resolvedName,
          slug: uniqueSlug,
          description: '',
          brandId: brand.id,
          categoryId: category.id,
          sellingPrice: Number(newProduct.sellingPrice) || 999,
          audience: 'Unisex',
          source: 'LABEL4STREET_ORIGINAL',
          status: newProduct.status === 'PUBLISHED' ? 'PUBLISHED' : 'DRAFT',
          variants: {
            create: [
              {
                size: 'M',
                colour: colourVal,
                stockQuantity: 1,
                sku: `${skuPrefix}-${randSuffix}-M`,
              },
            ],
          },
        },
        include: {
          brand: true,
          category: true,
          variants: { select: { colour: true } },
        },
      });
      createdNewProduct = true;
    }

    if (!product) {
      return NextResponse.json({ error: 'Selected product not found.' }, { status: 404 });
    }

    // Prevent duplicate concurrent generations for the same product & image type
    const activeDuplicates = await prisma.aiImageGeneration.findMany({
      where: {
        productId: product.id,
        imageType: { in: uniqueTypes },
        status: { in: ['PENDING', 'PROCESSING'] },
      },
      select: { imageType: true },
    });

    if (activeDuplicates.length > 0) {
      const dupList = activeDuplicates.map((d) => d.imageType).join(', ');
      return NextResponse.json(
        {
          error: `Generation already in progress for: ${dupList}. Please wait for it to finish.`,
        },
        { status: 409 }
      );
    }

    // Evaluate reference coverage & collect accuracy warnings
    const coverageMap = new Map<
      AiImageType,
      { warning: string | null; selectedRefs: ReferenceInput[] }
    >();
    const warnings: Array<{ imageType: AiImageType; message: string }> = [];

    for (const imageType of uniqueTypes) {
      const coverage = evaluateReferenceCoverage(imageType, references);
      coverageMap.set(imageType, coverage);
      if (coverage.warning) {
        warnings.push({ imageType, message: coverage.warning });
      }
    }

    if (warnings.length > 0 && !confirmWarnings) {
      return NextResponse.json(
        {
          requiresConfirmation: true,
          warnings,
          error: warnings.map((w) => w.message).join(' '),
        },
        { status: 422 }
      );
    }

    const colours = Array.from(
      new Set(
        product.variants
          .map((v) => v.colour?.trim())
          .filter((c): c is string => Boolean(c))
      )
    );

    const selectedQuality: ImageQuality =
      quality === 'low' || quality === 'high' || quality === 'medium'
        ? quality
        : config.quality;

    // Create separate generation records in DB before starting async work
    const createdGenerations = await Promise.all(
      uniqueTypes.map(async (imageType) => {
        const coverage = coverageMap.get(imageType)!;
        const prompt = buildGenerationPrompt({
          imageType,
          style,
          product: {
            name: product.name,
            brandName: product.brand.name,
            categoryName: product.category.name,
            fabric: product.fabric,
            fit: product.fit,
            audience: product.audience,
            description: product.description,
            colours,
          },
        });

        return prisma.aiImageGeneration.create({
          data: {
            productId: product.id,
            imageType,
            style,
            prompt,
            referenceUrls: coverage.selectedRefs.map((r) => r.url),
            modelUsed: config.model,
            quality: selectedQuality,
            status: 'PROCESSING',
            approvalStatus: 'PENDING',
            warningMessage: coverage.warning,
            createdByEmail: auth.admin.email || null,
          },
          include: {
            product: { select: { id: true, name: true, slug: true } },
          },
        });
      })
    );

    const jobIds = createdGenerations.map((g) => g.id);

    // Run OpenAI requests after sending the response so the UI stays non-blocking
    after(async () => {
      await Promise.allSettled(jobIds.map((id) => processGenerationJob(id)));
    });

    return NextResponse.json(
      {
        success: true,
        createdNewProduct,
        product: {
          id: product.id,
          name: product.name,
          slug: product.slug,
          brandName: product.brand.name,
          categoryName: product.category.name,
          fabric: product.fabric,
          fit: product.fit,
          audience: product.audience,
          colours,
          mediaCount: 0,
          thumbnailUrl: null,
        },
        generations: createdGenerations,
      },
      { status: 202 }
    );
  } catch (error) {
    console.error('[AI Studio Generate] Error:', error);
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : 'Failed to initiate image generation.',
      },
      { status: 500 }
    );
  }
}
