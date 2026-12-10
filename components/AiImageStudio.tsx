'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import {
  AI_IMAGE_TYPE_META,
  PHOTOGRAPHY_STYLES,
  type PhotographyStyleId,
  type ReferenceRole,
} from '@/lib/ai-prompts';
import type { AiApprovalStatus, AiGenerationStatus, AiImageType } from '@prisma/client';

export interface StudioProduct {
  id: number;
  name: string;
  slug: string;
  brandName: string;
  categoryName: string;
  fabric: string | null;
  fit: string | null;
  audience: string | null;
  colours: string[];
  mediaCount: number;
  thumbnailUrl: string | null;
}

export interface StudioCategory {
  id: number;
  name: string;
  slug: string;
}

export interface StudioGeneration {
  id: number;
  productId: number;
  imageType: AiImageType;
  style: string;
  prompt: string;
  referenceUrls: string[];
  generatedUrl: string | null;
  modelUsed: string;
  quality: string;
  status: AiGenerationStatus;
  approvalStatus: AiApprovalStatus;
  warningMessage: string | null;
  errorMessage: string | null;
  estimatedCostUsd: number;
  regenerationCount: number;
  mediaId: number | null;
  createdAt: string;
  updatedAt: string;
  product: {
    id: number;
    name: string;
    slug: string;
  };
}

export interface StudioMetrics {
  totalGenerated: number;
  failedGenerations: number;
  inProgressCount: number;
  regeneratedImages: number;
  approvedImages: number;
  estimatedCostUsd: number;
}

export interface StudioConfig {
  hasApiKey: boolean;
  model: string;
  quality: 'low' | 'medium' | 'high';
  size: string;
  cloudinaryConfigured: boolean;
}

interface UploadedRef {
  url: string;
  name: string;
  role: ReferenceRole;
}

const IMAGE_TYPE_ORDER: AiImageType[] = [
  'MALE_MODEL',
  'FRONT_VIEW',
  'BACK_VIEW',
  'DETAIL_CLOSEUP',
];

const QUALITY_COST_HINTS: Record<'low' | 'medium' | 'high', string> = {
  low: 'Low (~$0.016/img)',
  medium: 'Medium (~$0.063/img)',
  high: 'High (~$0.250/img)',
};

export function AiImageStudio({
  products: initialProducts,
  categories,
  initialGenerations,
  initialMetrics,
  initialConfig,
}: {
  products: StudioProduct[];
  categories: StudioCategory[];
  initialGenerations: StudioGeneration[];
  initialMetrics: StudioMetrics;
  initialConfig: StudioConfig;
}) {
  const [productList, setProductList] = useState<StudioProduct[]>(initialProducts);
  const [targetMode, setTargetMode] = useState<'new' | 'existing'>('new');
  const [selectedProductId, setSelectedProductId] = useState<number>(initialProducts[0]?.id || 0);

  // New Product Quick Fields
  const [newCategorySlug, setNewCategorySlug] = useState<string>(categories[0]?.slug || 't-shirts');
  const [newName, setNewName] = useState('');
  const [newBrand, setNewBrand] = useState('Label4Street');
  const [newPrice, setNewPrice] = useState('999');
  const [newColour, setNewColour] = useState('');
  const [newStatus, setNewStatus] = useState<'DRAFT' | 'PUBLISHED'>('DRAFT');

  const [filterByProduct, setFilterByProduct] = useState<boolean>(true);
  const [references, setReferences] = useState<UploadedRef[]>([]);
  const [selectedTypes, setSelectedTypes] = useState<AiImageType[]>([
    'MALE_MODEL',
    'FRONT_VIEW',
  ]);
  const [style, setStyle] = useState<PhotographyStyleId>('premium_studio');
  const [quality, setQuality] = useState<'low' | 'medium' | 'high'>(initialConfig.quality);

  const [generations, setGenerations] = useState<StudioGeneration[]>(initialGenerations);
  const [metrics, setMetrics] = useState<StudioMetrics>(initialMetrics);
  const [config, setConfig] = useState<StudioConfig>(initialConfig);

  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [actionLoadingId, setActionLoadingId] = useState<number | null>(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [statusMsg, setStatusMsg] = useState('');
  const [pendingWarnings, setPendingWarnings] = useState<
    Array<{ imageType: AiImageType; message: string }>
  >([]);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const selectedProduct = useMemo(
    () => productList.find((p) => p.id === selectedProductId) || null,
    [productList, selectedProductId]
  );

  const visibleGenerations = useMemo(() => {
    if (targetMode === 'new') {
      // In new-product mode before creation, show all recent generations
      return generations;
    }
    if (!filterByProduct || !selectedProductId) return generations;
    return generations.filter((g) => g.productId === selectedProductId);
  }, [generations, filterByProduct, selectedProductId, targetMode]);

  const hasActiveJobs = useMemo(
    () => generations.some((g) => g.status === 'PENDING' || g.status === 'PROCESSING'),
    [generations]
  );

  const refreshGenerations = useCallback(async () => {
    try {
      const res = await fetch('/api/admin/ai-studio/generations', {
        cache: 'no-store',
      });
      if (!res.ok) return;
      const data = await res.json();
      setGenerations(data.generations || []);
      setMetrics(data.metrics || initialMetrics);
      if (data.config) setConfig(data.config);
    } catch {
      // Ignore transient polling errors
    }
  }, [initialMetrics]);

  // Poll every 3 seconds only while background OpenAI jobs are running
  useEffect(() => {
    if (!hasActiveJobs) return;
    const timer = setInterval(() => {
      refreshGenerations();
    }, 3000);
    return () => clearInterval(timer);
  }, [hasActiveJobs, refreshGenerations]);

  function toggleImageType(type: AiImageType) {
    setPendingWarnings([]);
    setSelectedTypes((prev) =>
      prev.includes(type) ? prev.filter((t) => t !== type) : [...prev, type]
    );
  }

  async function handleFileUpload(files: FileList | null) {
    if (!files || files.length === 0) return;
    setErrorMsg('');
    setStatusMsg('');
    setPendingWarnings([]);

    const allowed = new Set(['image/jpeg', 'image/png', 'image/webp']);
    const formData = new FormData();

    for (const file of Array.from(files)) {
      if (!allowed.has(file.type)) {
        setErrorMsg(`Unsupported file "${file.name}". Please upload JPEG, PNG, or WebP.`);
        return;
      }
      if (file.size > 10 * 1024 * 1024) {
        setErrorMsg(`File "${file.name}" exceeds 10 MB limit.`);
        return;
      }
      formData.append('files', file);
    }

    setUploading(true);
    try {
      const res = await fetch('/api/admin/ai-studio/upload', {
        method: 'POST',
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Upload failed.');
      }

      const added: UploadedRef[] = (data.files || []).map(
        (f: { url: string; name: string }) => {
          const lower = f.name.toLowerCase();
          let guessedRole: ReferenceRole = 'general';
          if (lower.includes('back')) guessedRole = 'back';
          else if (lower.includes('front')) guessedRole = 'front';
          else if (
            lower.includes('close') ||
            lower.includes('detail') ||
            lower.includes('logo') ||
            lower.includes('fabric')
          ) {
            guessedRole = 'closeup';
          }
          return { url: f.url, name: f.name, role: guessedRole };
        }
      );

      setReferences((prev) => [...prev, ...added]);
      setStatusMsg(`Uploaded ${added.length} reference image(s).`);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to upload images.');
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  }

  function updateRefRole(index: number, role: ReferenceRole) {
    setPendingWarnings([]);
    setReferences((prev) =>
      prev.map((item, idx) => (idx === index ? { ...item, role } : item))
    );
  }

  function removeRef(index: number) {
    setPendingWarnings([]);
    setReferences((prev) => prev.filter((_, idx) => idx !== index));
  }

  async function handleGenerate(confirmWarnings = false) {
    setErrorMsg('');
    setStatusMsg('');

    if (targetMode === 'existing' && !selectedProductId) {
      setErrorMsg('Please select a product from the catalogue first.');
      return;
    }
    if (targetMode === 'new' && !newCategorySlug) {
      setErrorMsg('Please select a Product Type (e.g. Hoodie, Joggers, T-Shirt).');
      return;
    }
    if (references.length === 0) {
      setErrorMsg('Please upload at least one reference product photograph.');
      return;
    }
    if (selectedTypes.length === 0) {
      setErrorMsg('Select at least one image type to generate.');
      return;
    }

    setSubmitting(true);
    try {
      const payload =
        targetMode === 'new'
          ? {
              newProduct: {
                categorySlug: newCategorySlug,
                name: newName,
                brandName: newBrand,
                sellingPrice: Number(newPrice) || 999,
                colour: newColour,
                status: newStatus,
              },
              imageTypes: selectedTypes,
              style,
              quality,
              references: references.map((r) => ({ url: r.url, role: r.role })),
              confirmWarnings,
            }
          : {
              productId: selectedProductId,
              imageTypes: selectedTypes,
              style,
              quality,
              references: references.map((r) => ({ url: r.url, role: r.role })),
              confirmWarnings,
            };

      const res = await fetch('/api/admin/ai-studio/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (res.status === 422 && data.requiresConfirmation) {
        setPendingWarnings(data.warnings || []);
        return;
      }

      if (!res.ok) {
        throw new Error(data.error || 'Failed to start generation.');
      }

      if (data.createdNewProduct && data.product) {
        setProductList((prev) => [data.product, ...prev]);
        setSelectedProductId(data.product.id);
        setTargetMode('existing');
        setNewName('');
        setNewColour('');
      }

      setPendingWarnings([]);
      setStatusMsg(
        data.createdNewProduct
          ? `Created product "${data.product?.name}" and queued ${data.generations?.length || selectedTypes.length} image(s) for generation.`
          : `Queued ${data.generations?.length || selectedTypes.length} image(s) for generation. Progress updates automatically.`
      );
      await refreshGenerations();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Generation request failed.');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleGenerationAction(
    id: number,
    action: 'approve' | 'reject' | 'regenerate'
  ) {
    setErrorMsg('');
    setStatusMsg('');
    setActionLoadingId(id);

    try {
      const res = await fetch(`/api/admin/ai-studio/generations/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action, quality }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || `Failed to ${action} image.`);
      }

      if (action === 'approve') {
        setStatusMsg('Approved image saved directly to the product gallery.');
      } else if (action === 'reject') {
        setStatusMsg('Image marked as rejected.');
      } else {
        setStatusMsg('Regenerating individual image...');
      }

      await refreshGenerations();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Action failed.');
    } finally {
      setActionLoadingId(null);
    }
  }

  return (
    <div className="space-y-8">
      {/* Configuration Notice if API Key Missing */}
      {!config.hasApiKey && (
        <div className="bg-amber-50 border border-amber-300 p-4 text-xs font-mono text-amber-900">
          <strong>OPENAI_API_KEY not detected:</strong> Add{' '}
          <code className="bg-amber-100 px-1 py-0.5">OPENAI_API_KEY</code> to your{' '}
          <code className="bg-amber-100 px-1 py-0.5">.env</code> / Vercel environment variables
          to enable live generation. Current configured model:{' '}
          <code className="bg-amber-100 px-1 py-0.5">{config.model}</code>.
        </div>
      )}

      {/* Cost & Usage Telemetry */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <div className="bg-white border border-borderSoft p-4 space-y-1">
          <span className="text-[11px] font-mono uppercase text-greySecondary block">
            Images Generated
          </span>
          <span className="font-display font-black text-2xl text-textDark block">
            {metrics.totalGenerated}
          </span>
          <span className="text-[10px] font-mono text-accentOlive">
            {metrics.approvedImages} approved to gallery
          </span>
        </div>

        <div className="bg-white border border-borderSoft p-4 space-y-1">
          <span className="text-[11px] font-mono uppercase text-greySecondary block">
            Estimated API Cost
          </span>
          <span className="font-display font-black text-2xl text-textDark block">
            ${metrics.estimatedCostUsd.toFixed(3)}
          </span>
          <span className="text-[10px] font-mono text-greySecondary">USD cumulative</span>
        </div>

        <div className="bg-white border border-borderSoft p-4 space-y-1">
          <span className="text-[11px] font-mono uppercase text-greySecondary block">
            Failed Generations
          </span>
          <span className="font-display font-black text-2xl text-red-700 block">
            {metrics.failedGenerations}
          </span>
          <span className="text-[10px] font-mono text-greySecondary">API / validation errors</span>
        </div>

        <div className="bg-white border border-borderSoft p-4 space-y-1">
          <span className="text-[11px] font-mono uppercase text-greySecondary block">
            Regenerated Images
          </span>
          <span className="font-display font-black text-2xl text-textDark block">
            {metrics.regeneratedImages}
          </span>
          <span className="text-[10px] font-mono text-greySecondary">Single-slot retries</span>
        </div>

        <div className="bg-white border border-borderSoft p-4 space-y-1">
          <span className="text-[11px] font-mono uppercase text-greySecondary block">
            Active Engine
          </span>
          <span className="font-mono font-bold text-xs text-textDark block truncate pt-1">
            {config.model}
          </span>
          <span className="text-[10px] font-mono text-greySecondary block">
            Storage: {config.cloudinaryConfigured ? 'Cloudinary CDN' : 'Local Disk'}
          </span>
        </div>
      </div>

      {/* Feedback Alerts */}
      {errorMsg && (
        <div className="p-4 bg-red-50 border border-red-200 text-xs font-mono text-red-800">
          {errorMsg}
        </div>
      )}
      {statusMsg && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 text-xs font-mono text-emerald-900">
          {statusMsg}
        </div>
      )}

      {/* Main Workspace Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Control Panel (5 cols) */}
        <div className="lg:col-span-5 space-y-6 bg-white border border-borderSoft p-6">
          {/* 1. Product Target: Create New by Product Type OR Select Existing */}
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <label className="block text-xs font-mono uppercase text-greySecondary tracking-wider">
                1. Product *
              </label>
              <div className="inline-flex border border-borderSoft text-[10px] font-mono uppercase">
                <button
                  type="button"
                  onClick={() => setTargetMode('new')}
                  className={`px-2.5 py-1 font-bold transition ${
                    targetMode === 'new'
                      ? 'bg-textDark text-bgWarm'
                      : 'bg-white text-greySecondary hover:text-textDark'
                  }`}
                >
                  + New Product
                </button>
                <button
                  type="button"
                  onClick={() => setTargetMode('existing')}
                  className={`px-2.5 py-1 font-bold transition ${
                    targetMode === 'existing'
                      ? 'bg-textDark text-bgWarm'
                      : 'bg-white text-greySecondary hover:text-textDark'
                  }`}
                >
                  Existing ({productList.length})
                </button>
              </div>
            </div>

            {targetMode === 'new' ? (
              <div className="space-y-3 p-3.5 bg-bgWarm border border-borderSoft">
                <div>
                  <label className="block text-[11px] font-mono uppercase text-greySecondary mb-1">
                    Product Type (Category) *
                  </label>
                  <select
                    value={newCategorySlug}
                    onChange={(e) => setNewCategorySlug(e.target.value)}
                    className="w-full bg-white border border-borderSoft px-3 py-2 text-sm text-textDark focus:outline-none focus:border-textDark"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.slug}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-[11px] font-mono uppercase text-greySecondary mb-1">
                      Product Name (Optional)
                    </label>
                    <input
                      type="text"
                      value={newName}
                      onChange={(e) => setNewName(e.target.value)}
                      placeholder="e.g. Heavyweight Hoodie"
                      className="w-full bg-white border border-borderSoft px-2.5 py-1.5 text-xs text-textDark focus:outline-none focus:border-textDark"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-mono uppercase text-greySecondary mb-1">
                      Brand
                    </label>
                    <input
                      type="text"
                      value={newBrand}
                      onChange={(e) => setNewBrand(e.target.value)}
                      placeholder="Label4Street"
                      className="w-full bg-white border border-borderSoft px-2.5 py-1.5 text-xs text-textDark focus:outline-none focus:border-textDark"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="block text-[11px] font-mono uppercase text-greySecondary mb-1">
                      Price (₹)
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={newPrice}
                      onChange={(e) => setNewPrice(e.target.value)}
                      className="w-full bg-white border border-borderSoft px-2.5 py-1.5 text-xs text-textDark font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-mono uppercase text-greySecondary mb-1">
                      Colour
                    </label>
                    <input
                      type="text"
                      value={newColour}
                      onChange={(e) => setNewColour(e.target.value)}
                      placeholder="e.g. Charcoal"
                      className="w-full bg-white border border-borderSoft px-2.5 py-1.5 text-xs text-textDark"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-mono uppercase text-greySecondary mb-1">
                      Visibility
                    </label>
                    <select
                      value={newStatus}
                      onChange={(e) =>
                        setNewStatus(e.target.value as 'DRAFT' | 'PUBLISHED')
                      }
                      className="w-full bg-white border border-borderSoft px-2 py-1.5 text-xs text-textDark"
                    >
                      <option value="DRAFT">Draft</option>
                      <option value="PUBLISHED">Published</option>
                    </select>
                  </div>
                </div>
              </div>
            ) : productList.length > 0 ? (
              <>
                <select
                  value={selectedProductId}
                  onChange={(e) => setSelectedProductId(Number(e.target.value))}
                  className="w-full bg-surfaceStone/30 border border-borderSoft px-3 py-2.5 text-sm text-textDark focus:outline-none focus:border-textDark"
                >
                  {productList.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.brandName} — {p.name} ({p.mediaCount} gallery imgs)
                    </option>
                  ))}
                </select>

                {selectedProduct && (
                  <div className="p-3 bg-bgWarm border border-borderSoft text-[11px] font-mono text-greySecondary space-y-1">
                    <div className="flex justify-between gap-2">
                      <span className="text-textDark font-semibold truncate">
                        {selectedProduct.name}
                      </span>
                      <div className="flex items-center gap-2 shrink-0">
                        <Link
                          href={`/admin/products/${selectedProduct.id}`}
                          className="text-textDark underline font-semibold"
                        >
                          Edit &amp; Stock
                        </Link>
                        <Link
                          href={`/product/${selectedProduct.slug}`}
                          target="_blank"
                          className="text-accentOlive hover:underline"
                        >
                          Live &rarr;
                        </Link>
                      </div>
                    </div>
                    <div>
                      {selectedProduct.categoryName}
                      {selectedProduct.fabric ? ` • ${selectedProduct.fabric}` : ''}
                      {selectedProduct.fit ? ` • ${selectedProduct.fit}` : ''}
                    </div>
                    {selectedProduct.colours.length > 0 && (
                      <div>Colours: {selectedProduct.colours.join(', ')}</div>
                    )}
                  </div>
                )}
              </>
            ) : (
              <p className="text-xs font-mono text-greySecondary">
                No existing products yet. Switch to <strong>+ New Product</strong> above.
              </p>
            )}
          </div>

          {/* 2. Reference Photos Upload */}
          <div className="space-y-3 pt-4 border-t border-borderSoft">
            <div className="flex items-center justify-between">
              <label className="block text-xs font-mono uppercase text-greySecondary tracking-wider">
                2. Vendor Reference Photographs *
              </label>
              <span className="text-[10px] font-mono text-greySecondary">
                JPEG/PNG/WebP • Max 10MB
              </span>
            </div>

            <div
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                handleFileUpload(e.dataTransfer.files);
              }}
              className="border border-dashed border-borderSoft bg-surfaceStone/20 p-5 text-center space-y-2"
            >
              <input
                ref={fileInputRef}
                type="file"
                multiple
                accept="image/jpeg,image/png,image/webp"
                onChange={(e) => handleFileUpload(e.target.files)}
                className="hidden"
                id="ai-studio-file-input"
              />
              <p className="text-xs text-greySecondary">
                Drag vendor photos here or click to browse
              </p>
              <label
                htmlFor="ai-studio-file-input"
                className="inline-block cursor-pointer bg-textDark text-bgWarm hover:bg-black px-4 py-2 text-[11px] font-mono uppercase tracking-widest font-bold transition"
              >
                {uploading ? 'Uploading...' : 'Select Reference Photos'}
              </label>
            </div>

            {references.length > 0 && (
              <div className="grid grid-cols-2 gap-3">
                {references.map((ref, idx) => (
                  <div
                    key={`${ref.url}-${idx}`}
                    className="border border-borderSoft bg-bgWarm p-2 space-y-2"
                  >
                    <div className="relative aspect-[4/5] bg-surfaceStone overflow-hidden">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={ref.url}
                        alt={ref.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <select
                      value={ref.role}
                      onChange={(e) =>
                        updateRefRole(idx, e.target.value as ReferenceRole)
                      }
                      className="w-full bg-white border border-borderSoft px-2 py-1 text-[11px] font-mono text-textDark"
                    >
                      <option value="front">Tag: Front View</option>
                      <option value="back">Tag: Back View</option>
                      <option value="closeup">Tag: Detail / Logo</option>
                      <option value="general">Tag: General Ref</option>
                    </select>
                    <button
                      type="button"
                      onClick={() => removeRef(idx)}
                      className="w-full text-[10px] font-mono text-red-700 hover:underline text-right"
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* 3. Image Types to Generate */}
          <div className="space-y-3 pt-4 border-t border-borderSoft">
            <label className="block text-xs font-mono uppercase text-greySecondary tracking-wider">
              3. Image Types (Generated Separately) *
            </label>
            <div className="space-y-2">
              {IMAGE_TYPE_ORDER.map((type) => {
                const meta = AI_IMAGE_TYPE_META[type];
                const checked = selectedTypes.includes(type);
                return (
                  <label
                    key={type}
                    className={`flex items-start gap-3 p-3 border cursor-pointer transition ${
                      checked
                        ? 'border-textDark bg-bgWarm'
                        : 'border-borderSoft bg-white hover:border-textDark/40'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleImageType(type)}
                      className="mt-0.5"
                    />
                    <div className="text-xs">
                      <span className="font-semibold text-textDark block">
                        {meta.label}
                      </span>
                      <span className="text-[11px] text-greySecondary">
                        {meta.description}
                      </span>
                    </div>
                  </label>
                );
              })}
            </div>
          </div>

          {/* 4. Photography Style & Quality */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-borderSoft">
            <div>
              <label className="block text-xs font-mono uppercase text-greySecondary mb-1">
                Photography Style
              </label>
              <select
                value={style}
                onChange={(e) => setStyle(e.target.value as PhotographyStyleId)}
                className="w-full bg-surfaceStone/30 border border-borderSoft px-3 py-2 text-xs text-textDark focus:outline-none focus:border-textDark"
              >
                {Object.entries(PHOTOGRAPHY_STYLES).map(([id, item]) => (
                  <option key={id} value={id}>
                    {item.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-mono uppercase text-greySecondary mb-1">
                Quality Tier
              </label>
              <select
                value={quality}
                onChange={(e) =>
                  setQuality(e.target.value as 'low' | 'medium' | 'high')
                }
                className="w-full bg-surfaceStone/30 border border-borderSoft px-3 py-2 text-xs text-textDark focus:outline-none focus:border-textDark"
              >
                <option value="low">{QUALITY_COST_HINTS.low}</option>
                <option value="medium">{QUALITY_COST_HINTS.medium}</option>
                <option value="high">{QUALITY_COST_HINTS.high}</option>
              </select>
            </div>
          </div>

          {/* Missing Reference Warning Confirmation */}
          {pendingWarnings.length > 0 && (
            <div className="p-4 bg-amber-50 border border-amber-300 space-y-3">
              <div className="text-xs font-mono text-amber-900 space-y-1.5">
                <strong className="uppercase block">Product Accuracy Warning</strong>
                {pendingWarnings.map((w) => (
                  <p key={w.imageType}>• {w.message}</p>
                ))}
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => handleGenerate(true)}
                  disabled={submitting}
                  className="bg-amber-800 text-white px-3 py-1.5 text-[11px] font-mono uppercase font-bold hover:bg-amber-900 transition"
                >
                  Proceed Anyway
                </button>
                <button
                  type="button"
                  onClick={() => setPendingWarnings([])}
                  className="border border-amber-400 px-3 py-1.5 text-[11px] font-mono uppercase text-amber-900"
                >
                  Cancel &amp; Upload More Photos
                </button>
              </div>
            </div>
          )}

          {/* Generate Button */}
          <button
            type="button"
            disabled={
              submitting ||
              uploading ||
              (targetMode === 'existing' && !selectedProductId) ||
              (targetMode === 'new' && !newCategorySlug)
            }
            onClick={() => handleGenerate(false)}
            className="w-full bg-textDark text-bgWarm hover:bg-black py-3.5 text-xs font-mono uppercase tracking-widest font-bold transition disabled:opacity-50"
          >
            {submitting
              ? 'Queuing Generation...'
              : targetMode === 'new'
                ? `Create Product & Generate ${selectedTypes.length} Studio Image${selectedTypes.length === 1 ? '' : 's'}`
                : `Generate ${selectedTypes.length} Studio Image${selectedTypes.length === 1 ? '' : 's'}`}
          </button>
        </div>

        {/* Right Workspace: Generated Images & Approval Queue (7 cols) */}
        <div className="lg:col-span-7 space-y-4">
          <div className="bg-white border border-borderSoft p-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display font-bold text-lg text-textDark">
                Generated Studio Queue
              </h2>
              <p className="text-[11px] font-mono text-greySecondary">
                {hasActiveJobs
                  ? 'Generation running in background — auto-refreshing...'
                  : 'Generated images require explicit admin approval before appearing in the public gallery.'}
              </p>
            </div>

            <div className="flex items-center gap-3 text-xs font-mono">
              <label className="flex items-center gap-1.5 cursor-pointer text-greySecondary">
                <input
                  type="checkbox"
                  checked={filterByProduct}
                  onChange={(e) => setFilterByProduct(e.target.checked)}
                />
                Selected product only
              </label>
              <button
                type="button"
                onClick={refreshGenerations}
                className="border border-borderSoft hover:border-textDark px-3 py-1 text-[11px] uppercase"
              >
                Refresh
              </button>
            </div>
          </div>

          {visibleGenerations.length === 0 ? (
            <div className="bg-white border border-borderSoft p-12 text-center space-y-2">
              <p className="text-sm font-display font-semibold text-textDark">
                No generated images yet
              </p>
              <p className="text-xs font-mono text-greySecondary">
                Select a product, upload vendor photographs, and click Generate to create
                catalogue-ready imagery.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {visibleGenerations.map((gen) => {
                const typeMeta = AI_IMAGE_TYPE_META[gen.imageType];
                const isBusy =
                  actionLoadingId === gen.id ||
                  gen.status === 'PENDING' ||
                  gen.status === 'PROCESSING';

                return (
                  <div
                    key={gen.id}
                    className="bg-white border border-borderSoft flex flex-col justify-between"
                  >
                    {/* Header */}
                    <div className="p-3 border-b border-borderSoft flex items-center justify-between gap-2 text-[11px] font-mono">
                      <div>
                        <span className="font-bold text-textDark block">
                          {typeMeta.shortLabel}
                        </span>
                        <span className="text-greySecondary truncate block max-w-[180px]">
                          {gen.product.name}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span
                          className={`px-2 py-0.5 uppercase font-bold text-[10px] ${
                            gen.status === 'COMPLETED'
                              ? 'bg-surfaceStone text-textDark'
                              : gen.status === 'FAILED'
                                ? 'bg-red-100 text-red-800'
                                : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {gen.status}
                        </span>
                        {gen.status === 'COMPLETED' && (
                          <span
                            className={`px-2 py-0.5 uppercase font-bold text-[10px] ${
                              gen.approvalStatus === 'APPROVED'
                                ? 'bg-emerald-100 text-emerald-800'
                                : gen.approvalStatus === 'REJECTED'
                                  ? 'bg-stone-200 text-stone-600'
                                  : 'bg-blue-50 text-blue-800'
                            }`}
                          >
                            {gen.approvalStatus}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Preview Area */}
                    <div className="relative aspect-[4/5] bg-surfaceStone/50 flex items-center justify-center overflow-hidden">
                      {gen.status === 'PROCESSING' || gen.status === 'PENDING' ? (
                        <div className="p-6 text-center space-y-2">
                          <div className="w-6 h-6 border-2 border-textDark border-t-transparent rounded-full animate-spin mx-auto" />
                          <p className="text-xs font-mono text-greySecondary">
                            Generating with {gen.modelUsed}...
                          </p>
                        </div>
                      ) : gen.status === 'FAILED' ? (
                        <div className="p-5 text-center space-y-2">
                          <p className="text-xs font-mono font-bold text-red-700 uppercase">
                            Generation Failed
                          </p>
                          <p className="text-[11px] font-mono text-red-600 break-words">
                            {gen.errorMessage || 'Unknown API error.'}
                          </p>
                        </div>
                      ) : gen.generatedUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={gen.generatedUrl}
                          alt={`${gen.product.name} - ${typeMeta.shortLabel}`}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <span className="text-xs font-mono text-greySecondary">
                          No image output
                        </span>
                      )}
                    </div>

                    {/* Metadata & Actions */}
                    <div className="p-3 space-y-3 border-t border-borderSoft text-[11px] font-mono">
                      <div className="flex justify-between text-greySecondary">
                        <span>
                          {gen.modelUsed} ({gen.quality})
                        </span>
                        <span>${gen.estimatedCostUsd.toFixed(3)}</span>
                      </div>

                      {gen.warningMessage && (
                        <p className="text-[10px] text-amber-800 bg-amber-50 p-2 border border-amber-200">
                          {gen.warningMessage}
                        </p>
                      )}

                      <div className="flex flex-wrap gap-2">
                        {gen.status === 'COMPLETED' &&
                          gen.approvalStatus !== 'APPROVED' && (
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() =>
                                handleGenerationAction(gen.id, 'approve')
                              }
                              className="flex-1 bg-textDark text-bgWarm hover:bg-black py-2 px-2 text-[10px] uppercase font-bold tracking-wider transition disabled:opacity-50"
                            >
                              Approve &amp; Save
                            </button>
                          )}

                        {gen.approvalStatus === 'APPROVED' && (
                          <Link
                            href={`/product/${gen.product.slug}`}
                            target="_blank"
                            className="flex-1 text-center bg-emerald-700 text-white py-2 px-2 text-[10px] uppercase font-bold tracking-wider"
                          >
                            Saved in Gallery &rarr;
                          </Link>
                        )}

                        {gen.status === 'COMPLETED' &&
                          gen.approvalStatus === 'PENDING' && (
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() =>
                                handleGenerationAction(gen.id, 'reject')
                              }
                              className="border border-borderSoft hover:border-red-600 text-red-700 py-2 px-3 text-[10px] uppercase font-semibold transition disabled:opacity-50"
                            >
                              Reject
                            </button>
                          )}

                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() =>
                            handleGenerationAction(gen.id, 'regenerate')
                          }
                          className="border border-borderSoft hover:border-textDark text-textDark py-2 px-3 text-[10px] uppercase font-semibold transition disabled:opacity-50"
                        >
                          Regenerate
                          {gen.regenerationCount > 0
                            ? ` (${gen.regenerationCount})`
                            : ''}
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
