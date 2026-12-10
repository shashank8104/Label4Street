'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

interface CategoryOption {
  id: number;
  name: string;
  slug: string;
}

interface MediaItem {
  id?: number;
  url: string;
  alt: string;
}

interface VariantItem {
  id?: number;
  size: string;
  colour: string;
  stockQuantity: number;
  sku: string;
}

export interface EditableProduct {
  id: number;
  name: string;
  slug: string;
  description: string;
  brandName: string;
  categorySlug: string;
  sellingPrice: number;
  mrp: number | null;
  mrpVerified: boolean;
  fabric: string;
  fit: string;
  audience: string;
  source: string;
  status: string;
  featured: boolean;
  media: MediaItem[];
  variants: VariantItem[];
}

export function EditProductForm({
  categories,
  initialProduct,
}: {
  categories: CategoryOption[];
  initialProduct: EditableProduct;
}) {
  const router = useRouter();

  const [name, setName] = useState(initialProduct.name);
  const [slug, setSlug] = useState(initialProduct.slug);
  const [brandName, setBrandName] = useState(initialProduct.brandName);
  const [categorySlug, setCategorySlug] = useState(initialProduct.categorySlug);
  const [description, setDescription] = useState(initialProduct.description);
  const [sellingPrice, setSellingPrice] = useState(String(initialProduct.sellingPrice));
  const [mrp, setMrp] = useState(initialProduct.mrp ? String(initialProduct.mrp) : '');
  const [mrpVerified, setMrpVerified] = useState(initialProduct.mrpVerified);
  const [fabric, setFabric] = useState(initialProduct.fabric);
  const [fit, setFit] = useState(initialProduct.fit);
  const [audience, setAudience] = useState(initialProduct.audience);
  const [source, setSource] = useState(initialProduct.source);
  const [status, setStatus] = useState(initialProduct.status);
  const [featured, setFeatured] = useState(initialProduct.featured);

  const [media, setMedia] = useState<MediaItem[]>(initialProduct.media);
  const [newPhotoUrl, setNewPhotoUrl] = useState('');
  const [uploadingPhoto, setUploadingPhoto] = useState(false);

  const [variants, setVariants] = useState<VariantItem[]>(initialProduct.variants);

  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  function setAsMainPhoto(index: number) {
    if (index === 0) return;
    const item = media[index];
    const rest = media.filter((_, i) => i !== index);
    setMedia([item, ...rest]);
  }

  function movePhoto(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= media.length) return;
    const copy = [...media];
    const [item] = copy.splice(index, 1);
    copy.splice(target, 0, item);
    setMedia(copy);
  }

  function removePhoto(index: number) {
    setMedia((prev) => prev.filter((_, i) => i !== index));
  }

  function updatePhotoAlt(index: number, alt: string) {
    setMedia((prev) => prev.map((m, i) => (i === index ? { ...m, alt } : m)));
  }

  function addPhotoByUrl() {
    const trimmed = newPhotoUrl.trim();
    if (!trimmed) return;
    setMedia((prev) => [...prev, { url: trimmed, alt: name }]);
    setNewPhotoUrl('');
  }

  async function handlePhotoUpload(files: FileList | null) {
    if (!files || files.length === 0) return;
    setError('');
    setUploadingPhoto(true);
    try {
      const formData = new FormData();
      for (const file of Array.from(files)) {
        formData.append('files', file);
      }
      const res = await fetch('/api/admin/ai-studio/upload', {
        method: 'POST',
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to upload image.');

      const added: MediaItem[] = (data.files || []).map((f: { url: string; name: string }) => ({
        url: f.url,
        alt: `${name} - ${f.name.replace(/\.[^.]+$/, '')}`,
      }));
      setMedia((prev) => [...prev, ...added]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed.');
    } finally {
      setUploadingPhoto(false);
    }
  }

  function addVariantRow() {
    setVariants([...variants, { size: 'M', colour: 'Black', stockQuantity: 1, sku: '' }]);
  }

  function updateVariant(index: number, field: keyof VariantItem, val: string | number) {
    const updated = [...variants];
    updated[index] = { ...updated[index], [field]: val };
    setVariants(updated);
  }

  function removeVariant(index: number) {
    setVariants(variants.filter((_, i) => i !== index));
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    setSaving(true);

    try {
      const res = await fetch(`/api/admin/products/${initialProduct.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          slug,
          brandName,
          categorySlug,
          description,
          sellingPrice: Number(sellingPrice),
          mrp: mrp ? Number(mrp) : null,
          mrpVerified,
          fabric,
          fit,
          audience,
          source,
          status,
          featured,
          media,
          variants,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to update product.');
      }

      setSuccessMsg('Product changes & photo order saved successfully.');
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong.');
    } finally {
      setSaving(false);
    }
  }

  async function handleDeleteProduct() {
    if (!window.confirm(`Permanently delete "${name}"? This cannot be undone.`)) {
      return;
    }
    setDeleting(true);
    setError('');
    try {
      const res = await fetch(`/api/admin/products/${initialProduct.id}`, {
        method: 'DELETE',
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to delete product.');
      router.push('/admin/products');
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Delete failed.');
      setDeleting(false);
    }
  }

  return (
    <form onSubmit={handleSave} className="space-y-8 bg-white border border-borderSoft p-6 sm:p-10">
      {error && (
        <div className="p-4 bg-red-50 border border-red-200 text-xs font-mono text-red-800">
          {error}
        </div>
      )}
      {successMsg && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 text-xs font-mono text-emerald-900 flex items-center justify-between gap-4">
          <span>{successMsg}</span>
          <Link
            href={`/product/${slug}`}
            target="_blank"
            className="underline font-bold uppercase"
          >
            View Live Product &rarr;
          </Link>
        </div>
      )}

      {/* 1. Gallery Photos Manager */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-borderSoft pb-2">
          <div>
            <h3 className="font-display font-bold text-lg text-textDark">
              1. Product Gallery Photos ({media.length})
            </h3>
            <p className="text-[11px] font-mono text-greySecondary">
              The first photo (#1 Main Photo) is shown on the storefront cards and opens first on the product page.
            </p>
          </div>
          <label className="cursor-pointer bg-textDark text-bgWarm hover:bg-black px-3 py-2 text-[11px] font-mono uppercase tracking-wider font-bold transition">
            {uploadingPhoto ? 'Uploading...' : '+ Upload Photo File'}
            <input
              type="file"
              multiple
              accept="image/jpeg,image/png,image/webp"
              onChange={(e) => handlePhotoUpload(e.target.files)}
              className="hidden"
            />
          </label>
        </div>

        {media.length === 0 ? (
          <div className="p-6 bg-bgWarm border border-borderSoft text-xs font-mono text-greySecondary text-center">
            No photos yet. Upload a photo or paste an image URL below.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {media.map((m, idx) => (
              <div
                key={`${m.url}-${idx}`}
                className={`border p-3 space-y-2.5 ${
                  idx === 0 ? 'border-textDark bg-bgWarm' : 'border-borderSoft bg-white'
                }`}
              >
                <div className="relative aspect-[4/5] bg-surfaceStone overflow-hidden">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={m.url}
                    alt={m.alt || name}
                    className="w-full h-full object-cover"
                  />
                  <span
                    className={`absolute top-2 left-2 px-2 py-0.5 text-[10px] font-mono uppercase font-bold ${
                      idx === 0
                        ? 'bg-textDark text-bgWarm'
                        : 'bg-white/90 text-textDark border border-borderSoft'
                    }`}
                  >
                    {idx === 0 ? 'Main Photo' : `#${idx + 1}`}
                  </span>
                </div>

                <input
                  type="text"
                  value={m.alt}
                  onChange={(e) => updatePhotoAlt(idx, e.target.value)}
                  placeholder="Photo label (e.g. Model Shot)"
                  className="w-full bg-white border border-borderSoft px-2 py-1 text-[11px] font-mono text-textDark"
                />

                <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-mono">
                  {idx !== 0 && (
                    <button
                      type="button"
                      onClick={() => setAsMainPhoto(idx)}
                      className="flex-1 bg-accentOlive text-white px-2 py-1.5 uppercase font-bold hover:opacity-90"
                    >
                      Set as Main
                    </button>
                  )}
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => movePhoto(idx, -1)}
                    className="border border-borderSoft px-2 py-1.5 disabled:opacity-30"
                    title="Move Left"
                  >
                    &larr;
                  </button>
                  <button
                    type="button"
                    disabled={idx === media.length - 1}
                    onClick={() => movePhoto(idx, 1)}
                    className="border border-borderSoft px-2 py-1.5 disabled:opacity-30"
                    title="Move Right"
                  >
                    &rarr;
                  </button>
                  <button
                    type="button"
                    onClick={() => removePhoto(idx)}
                    className="border border-red-200 text-red-700 hover:bg-red-50 px-2 py-1.5 uppercase font-semibold"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Add Photo by URL */}
        <div className="flex gap-2 pt-2">
          <input
            type="url"
            value={newPhotoUrl}
            onChange={(e) => setNewPhotoUrl(e.target.value)}
            placeholder="Or paste image URL (https://...)"
            className="flex-1 bg-surfaceStone/30 border border-borderSoft px-3 py-2 text-xs text-textDark font-mono focus:outline-none focus:border-textDark"
          />
          <button
            type="button"
            onClick={addPhotoByUrl}
            className="border border-borderSoft hover:border-textDark px-4 py-2 text-xs font-mono uppercase font-semibold"
          >
            + Add URL
          </button>
        </div>
      </div>

      {/* 2. General Info */}
      <div className="space-y-4">
        <h3 className="font-display font-bold text-lg text-textDark border-b border-borderSoft pb-2">
          2. General Product Information
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-mono uppercase text-greySecondary mb-1">
              Product Title *
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-surfaceStone/30 border border-borderSoft px-3 py-2 text-sm text-textDark focus:outline-none focus:border-textDark"
            />
          </div>

          <div>
            <label className="block text-xs font-mono uppercase text-greySecondary mb-1">
              Slug (URL Identifier)
            </label>
            <input
              type="text"
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              className="w-full bg-surfaceStone/30 border border-borderSoft px-3 py-2 text-sm text-textDark focus:outline-none focus:border-textDark font-mono"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-mono uppercase text-greySecondary mb-1">
              Brand Name *
            </label>
            <input
              type="text"
              required
              value={brandName}
              onChange={(e) => setBrandName(e.target.value)}
              className="w-full bg-surfaceStone/30 border border-borderSoft px-3 py-2 text-sm text-textDark focus:outline-none focus:border-textDark"
            />
          </div>

          <div>
            <label className="block text-xs font-mono uppercase text-greySecondary mb-1">
              Category *
            </label>
            <select
              value={categorySlug}
              onChange={(e) => setCategorySlug(e.target.value)}
              className="w-full bg-surfaceStone/30 border border-borderSoft px-3 py-2 text-sm text-textDark focus:outline-none focus:border-textDark"
            >
              {categories.map((c) => (
                <option key={c.id} value={c.slug}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-mono uppercase text-greySecondary mb-1">
            Description
          </label>
          <textarea
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full bg-surfaceStone/30 border border-borderSoft px-3 py-2 text-sm text-textDark focus:outline-none focus:border-textDark"
          />
        </div>
      </div>

      {/* 3. Pricing & Specs */}
      <div className="space-y-4">
        <h3 className="font-display font-bold text-lg text-textDark border-b border-borderSoft pb-2">
          3. Pricing, Specifications &amp; Status
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-mono uppercase text-greySecondary mb-1">
              Selling Price (INR ₹) *
            </label>
            <input
              type="number"
              required
              min="0"
              value={sellingPrice}
              onChange={(e) => setSellingPrice(e.target.value)}
              className="w-full bg-surfaceStone/30 border border-borderSoft px-3 py-2 text-sm text-textDark font-mono font-bold focus:outline-none focus:border-textDark"
            />
          </div>

          <div>
            <label className="block text-xs font-mono uppercase text-greySecondary mb-1">
              Original MRP (Optional)
            </label>
            <input
              type="number"
              min="0"
              value={mrp}
              onChange={(e) => setMrp(e.target.value)}
              className="w-full bg-surfaceStone/30 border border-borderSoft px-3 py-2 text-sm text-textDark font-mono focus:outline-none focus:border-textDark"
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-6">
          <label className="flex items-center gap-2 text-xs font-mono text-textDark cursor-pointer">
            <input
              type="checkbox"
              checked={mrpVerified}
              onChange={(e) => setMrpVerified(e.target.checked)}
            />
            MRP verified (show discount badge)
          </label>
          <label className="flex items-center gap-2 text-xs font-mono text-textDark cursor-pointer">
            <input
              type="checkbox"
              checked={featured}
              onChange={(e) => setFeatured(e.target.checked)}
            />
            Featured on homepage
          </label>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-mono uppercase text-greySecondary mb-1">Fabric</label>
            <input
              type="text"
              value={fabric}
              onChange={(e) => setFabric(e.target.value)}
              className="w-full bg-surfaceStone/30 border border-borderSoft px-3 py-2 text-sm text-textDark"
            />
          </div>
          <div>
            <label className="block text-xs font-mono uppercase text-greySecondary mb-1">Fit Type</label>
            <input
              type="text"
              value={fit}
              onChange={(e) => setFit(e.target.value)}
              className="w-full bg-surfaceStone/30 border border-borderSoft px-3 py-2 text-sm text-textDark"
            />
          </div>
          <div>
            <label className="block text-xs font-mono uppercase text-greySecondary mb-1">Audience</label>
            <select
              value={audience}
              onChange={(e) => setAudience(e.target.value)}
              className="w-full bg-surfaceStone/30 border border-borderSoft px-3 py-2 text-sm text-textDark"
            >
              <option value="Unisex">Unisex</option>
              <option value="Men">Men</option>
              <option value="Women">Women</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-mono uppercase text-greySecondary mb-1">Product Source</label>
            <select
              value={source}
              onChange={(e) => setSource(e.target.value)}
              className="w-full bg-surfaceStone/30 border border-borderSoft px-3 py-2 text-sm text-textDark"
            >
              <option value="AUTHENTIC_BRANDED">Authentic Branded Merchandise</option>
              <option value="MANUFACTURER_UNBRANDED">Manufacturer / Unbranded Casualwear</option>
              <option value="LABEL4STREET_ORIGINAL">Label4Street Originals</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-mono uppercase text-greySecondary mb-1">Status</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="w-full bg-surfaceStone/30 border border-borderSoft px-3 py-2 text-sm text-textDark"
            >
              <option value="PUBLISHED">Published (Visible in Catalogue)</option>
              <option value="DRAFT">Draft (Hidden)</option>
              <option value="OUT_OF_STOCK">Out of Stock</option>
              <option value="ARCHIVED">Archived</option>
            </select>
          </div>
        </div>
      </div>

      {/* 4. Variants */}
      <div className="space-y-4">
        <div className="flex items-center justify-between border-b border-borderSoft pb-2">
          <h3 className="font-display font-bold text-lg text-textDark">
            4. Size &amp; Stock Inventory Matrix
          </h3>
          <button
            type="button"
            onClick={addVariantRow}
            className="text-xs font-mono uppercase text-accentOlive hover:underline"
          >
            + Add Variant
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-mono">
            <thead>
              <tr className="border-b border-borderSoft text-greySecondary uppercase">
                <th className="py-2 pr-3">Size</th>
                <th className="py-2 pr-3">Colour</th>
                <th className="py-2 pr-3">In-Stock</th>
                <th className="py-2 pr-3">SKU</th>
                <th className="py-2">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-borderSoft/60">
              {variants.map((v, i) => (
                <tr key={v.id || `new-${i}`}>
                  <td className="py-2 pr-3">
                    <input
                      type="text"
                      value={v.size}
                      onChange={(e) => updateVariant(i, 'size', e.target.value)}
                      className="w-20 bg-surfaceStone/30 border border-borderSoft px-2 py-1 text-textDark"
                    />
                  </td>
                  <td className="py-2 pr-3">
                    <input
                      type="text"
                      value={v.colour}
                      onChange={(e) => updateVariant(i, 'colour', e.target.value)}
                      className="w-28 bg-surfaceStone/30 border border-borderSoft px-2 py-1 text-textDark"
                    />
                  </td>
                  <td className="py-2 pr-3">
                    <input
                      type="number"
                      min="0"
                      value={v.stockQuantity}
                      onChange={(e) =>
                        updateVariant(i, 'stockQuantity', Number(e.target.value))
                      }
                      className="w-24 bg-surfaceStone/30 border border-borderSoft px-2 py-1 text-textDark font-bold"
                    />
                  </td>
                  <td className="py-2 pr-3">
                    <input
                      type="text"
                      value={v.sku}
                      onChange={(e) => updateVariant(i, 'sku', e.target.value)}
                      className="w-40 bg-surfaceStone/30 border border-borderSoft px-2 py-1 text-textDark text-[11px]"
                    />
                  </td>
                  <td className="py-2">
                    {variants.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeVariant(i)}
                        className="text-red-600 hover:underline"
                      >
                        Remove
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Footer Actions */}
      <div className="pt-4 flex flex-wrap items-center justify-between gap-4 border-t border-borderSoft">
        <button
          type="button"
          onClick={handleDeleteProduct}
          disabled={deleting || saving}
          className="border border-red-300 text-red-700 hover:bg-red-50 px-4 py-3 text-xs font-mono uppercase tracking-wider font-semibold transition disabled:opacity-50"
        >
          {deleting ? 'Deleting...' : 'Delete Product'}
        </button>

        <div className="flex items-center gap-3">
          <Link
            href="/admin/products"
            className="text-xs font-mono uppercase text-greySecondary hover:text-textDark px-4 py-3"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={saving || deleting}
            className="bg-textDark text-bgWarm hover:bg-black px-8 py-3.5 text-xs font-mono uppercase tracking-widest font-bold transition disabled:opacity-50"
          >
            {saving ? 'Saving Changes...' : 'Save Product Changes'}
          </button>
        </div>
      </div>
    </form>
  );
}
