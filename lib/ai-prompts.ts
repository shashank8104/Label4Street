import type { AiImageType } from '@prisma/client';

export type ReferenceRole = 'front' | 'back' | 'closeup' | 'general';

export interface ReferenceInput {
  url: string;
  role: ReferenceRole;
}

export type PhotographyStyleId =
  | 'premium_studio'
  | 'minimal'
  | 'streetwear'
  | 'lifestyle';

export interface ProductPromptMetadata {
  name: string;
  brandName: string;
  categoryName: string;
  fabric?: string | null;
  fit?: string | null;
  audience?: string | null;
  description?: string | null;
  colours: string[];
}

export const AI_IMAGE_TYPE_META: Record<
  AiImageType,
  { label: string; shortLabel: string; description: string; recommendedSize: '1024x1536' | '1024x1024' }
> = {
  MALE_MODEL: {
    label: 'Male Fashion Model',
    shortLabel: 'Model Shot',
    description: 'Editorial male model wearing the exact garment in a studio pose.',
    recommendedSize: '1024x1536',
  },
  FRONT_VIEW: {
    label: 'Front Product Photograph',
    shortLabel: 'Front View',
    description: 'Clean, centered front e-commerce catalogue shot of the garment.',
    recommendedSize: '1024x1536',
  },
  BACK_VIEW: {
    label: 'Back Product Photograph',
    shortLabel: 'Back View',
    description: 'Clean back view preserving back construction, print, and stitching.',
    recommendedSize: '1024x1536',
  },
  DETAIL_CLOSEUP: {
    label: 'Fabric & Detail Close-Up',
    shortLabel: 'Detail Close-Up',
    description: 'Macro close-up of fabric weave, logo, buttons, or stitching.',
    recommendedSize: '1024x1024',
  },
};

export const PHOTOGRAPHY_STYLES: Record<
  PhotographyStyleId,
  { label: string; direction: string }
> = {
  premium_studio: {
    label: 'Premium studio catalogue',
    direction:
      'High-end e-commerce fashion catalogue photography comparable to Myntra Luxe and Ajio Gold. Soft diffused key lighting, subtle directional fill, clean warm off-white (#F5F3EF) seamless studio backdrop, crisp garment drape, true-to-life color calibration.',
  },
  minimal: {
    label: 'Minimal product photography',
    direction:
      'Ultra-clean minimalist e-commerce product photography on a neutral light stone background, soft natural contact shadows, balanced commercial lighting, sharp edge-to-edge clarity.',
  },
  streetwear: {
    label: 'Streetwear fashion',
    direction:
      'Contemporary Indian streetwear editorial photography, architectural concrete and warm industrial studio tones, confident relaxed styling, crisp contrast without harsh color casts.',
  },
  lifestyle: {
    label: 'Lifestyle fashion',
    direction:
      'Natural daylight boutique studio lifestyle photography, warm architectural interior shadows, authentic editorial mood while keeping the garment as the unmistakable focal point.',
  },
};

const STRICT_ACCURACY_RULES = `
STRICT PRODUCT FIDELITY RULES (NON-NEGOTIABLE):
- Reproduce the EXACT garment from the reference images without altering its identity.
- Preserve the exact original garment color, shade, wash, and tonal variations.
- Preserve the exact pattern, graphic print, embroidery, typography, logo, and branding placement.
- Preserve the exact buttons, zippers, collar/neckline, sleeve length, cuffs, hem, seams, and pockets.
- DO NOT invent, add, or hallucinate logos, pockets, prints, or trim that are not visible in the reference photographs.
- Output MUST be a SINGLE standalone photograph (4:5 or square composition), NEVER a collage, split-screen, grid, or multi-panel image.
- No watermarks, no overlaid text, no price tags, no UI borders.
`.trim();

/**
 * Checks whether the supplied reference images contain enough information for the target image type.
 */
export function evaluateReferenceCoverage(
  imageType: AiImageType,
  references: ReferenceInput[]
): { warning: string | null; selectedRefs: ReferenceInput[] } {
  if (references.length === 0) {
    return {
      warning: 'No reference photographs provided. Upload at least one real product photo.',
      selectedRefs: [],
    };
  }

  if (imageType === 'BACK_VIEW') {
    const backRefs = references.filter((r) => r.role === 'back');
    if (backRefs.length === 0) {
      return {
        warning:
          'No back-view reference photograph was tagged. Generating a back view without a real back photo risks inventing unseen back prints or seam details. Upload/tag a back photo for accurate results.',
        selectedRefs: references,
      };
    }
    // Put back refs first so the model prioritizes them
    return {
      warning: null,
      selectedRefs: [...backRefs, ...references.filter((r) => r.role !== 'back')],
    };
  }

  if (imageType === 'DETAIL_CLOSEUP') {
    const closeupRefs = references.filter((r) => r.role === 'closeup');
    if (closeupRefs.length === 0) {
      return {
        warning:
          'No close-up reference photograph was tagged. For sharp logo, button, stitching, or fabric weave accuracy, upload/tag a close-up photo.',
        selectedRefs: references,
      };
    }
    return {
      warning: null,
      selectedRefs: [...closeupRefs, ...references.filter((r) => r.role !== 'closeup')],
    };
  }

  // Prioritize front refs for FRONT_VIEW and MALE_MODEL
  const frontRefs = references.filter((r) => r.role === 'front');
  const ordered =
    frontRefs.length > 0
      ? [...frontRefs, ...references.filter((r) => r.role !== 'front')]
      : references;

  return { warning: null, selectedRefs: ordered };
}

/**
 * Builds a complete, metadata-enriched prompt for a specific AI image type and style.
 */
export function buildGenerationPrompt(params: {
  imageType: AiImageType;
  style: PhotographyStyleId;
  product: ProductPromptMetadata;
}): string {
  const { imageType, style, product } = params;
  const styleInfo = PHOTOGRAPHY_STYLES[style] || PHOTOGRAPHY_STYLES.premium_studio;

  const metaLines = [
    `Product Name: ${product.name}`,
    `Brand: ${product.brandName}`,
    `Category: ${product.categoryName}`,
    product.colours.length > 0 ? `Colour(s): ${product.colours.join(', ')}` : null,
    product.fabric ? `Fabric: ${product.fabric}` : null,
    product.fit ? `Fit: ${product.fit}` : null,
    product.audience ? `Target Audience: ${product.audience}` : null,
    product.description ? `Notes: ${product.description.slice(0, 220)}` : null,
  ]
    .filter(Boolean)
    .join('\n');

  let shotInstruction = '';
  switch (imageType) {
    case 'MALE_MODEL':
      shotInstruction =
        'SHOT TYPE: Full three-quarter editorial fashion photograph of a male fashion model (natural confident posture, realistic skin texture, clean grooming) wearing the EXACT garment shown in the reference photographs. Pair with understated neutral bottoms that do not distract from the featured garment. Center the garment clearly in frame.';
      break;
    case 'FRONT_VIEW':
      shotInstruction =
        'SHOT TYPE: Clean front-facing e-commerce product photograph (invisible ghost mannequin or structured studio presentation) showing the full front of the garment straight-on, symmetrically aligned, crisp collar and sleeve drape, no model obstructing any detail.';
      break;
    case 'BACK_VIEW':
      shotInstruction =
        'SHOT TYPE: Clean back-facing e-commerce product photograph showing the full rear of the garment straight-on, accurately reproducing only the back stitching, yoke, hem, and any back print/branding visible in the back reference photograph.';
      break;
    case 'DETAIL_CLOSEUP':
      shotInstruction =
        'SHOT TYPE: High-resolution macro detail close-up photograph focusing tightly on the garment’s authentic fabric weave, stitching quality, collar/button construction, or logo/print texture directly from the reference photograph. Shallow depth of field, tack-sharp material detail.';
      break;
  }

  return `${shotInstruction}

PHOTOGRAPHY STYLE (${styleInfo.label}):
${styleInfo.direction}

PRODUCT METADATA:
${metaLines}

${STRICT_ACCURACY_RULES}`;
}
