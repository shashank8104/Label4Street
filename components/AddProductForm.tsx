'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

interface CategoryOption {
  id: number;
  name: string;
  slug: string;
}

export function AddProductForm({ categories }: { categories: CategoryOption[] }) {
  const router = useRouter();

  // Basic Info
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [brandName, setBrandName] = useState('');
  const [categorySlug, setCategorySlug] = useState(categories[0]?.slug || 't-shirts');
  const [description, setDescription] = useState('');
  const [sellingPrice, setSellingPrice] = useState('');
  const [mrp, setMrp] = useState('');
  const [mrpVerified, setMrpVerified] = useState(false);

  // Specifications
  const [fabric, setFabric] = useState('100% Combed Cotton');
  const [fit, setFit] = useState('Oversized Boxy Fit');
  const [audience, setAudience] = useState('Unisex');
  const [source, setSource] = useState('AUTHENTIC_BRANDED');
  const [status, setStatus] = useState('PUBLISHED');
  const [featured, setFeatured] = useState(false);

  // Images (uploaded from device gallery)
  const [imageUrls, setImageUrls] = useState<string[]>([]);
  const [uploadingPhotos, setUploadingPhotos] = useState(false);

  // Variants (Size / Colour / Stock / SKU)
  const [variants, setVariants] = useState([
    { size: 'S', colour: 'Black', stockQuantity: 4, sku: '' },
    { size: 'M', colour: 'Black', stockQuantity: 6, sku: '' },
    { size: 'L', colour: 'Black', stockQuantity: 4, sku: '' },
    { size: 'XL', colour: 'Black', stockQuantity: 2, sku: '' },
  ]);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handlePhotoUpload(files: FileList | null) {
    if (!files || files.length === 0) return;
    setError('');
    setUploadingPhotos(true);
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
      if (!res.ok) {
        throw new Error(data.error || 'Failed to upload photos.');
      }
      const uploadedUrls = (data.files || []).map((f: { url: string }) => f.url);
      setImageUrls((prev) => [...prev, ...uploadedUrls]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Photo upload failed.');
    } finally {
      setUploadingPhotos(false);
    }
  }

  function setMainImage(index: number) {
    if (index === 0) return;
    const picked = imageUrls[index];
    setImageUrls([picked, ...imageUrls.filter((_, i) => i !== index)]);
  }

  function removeImage(index: number) {
    setImageUrls(imageUrls.filter((_, i) => i !== index));
  }

  function addVariantRow() {
    setVariants([...variants, { size: 'M', colour: 'Black', stockQuantity: 1, sku: '' }]);
  }

  function updateVariant(index: number, field: string, val: string | number) {
    const updated = [...variants];
    updated[index] = { ...updated[index], [field]: val };
    setVariants(updated);
  }

  function removeVariant(index: number) {
    setVariants(variants.filter((_, i) => i !== index));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name || !sellingPrice || !brandName || !categorySlug) {
      setError('Please fill in all mandatory fields.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/admin/products', {
        method: 'POST',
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
          imageUrls: imageUrls.filter(Boolean),
          variants,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to create product.');
      }

      router.push('/admin');
      router.refresh();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Something went wrong.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-8 bg-white border border-borderSoft p-6 sm:p-10">
      {error && (
        <div className="p-4 bg-red-50 border border-red-200 text-xs font-mono text-red-800">
          {error}
        </div>
      )}

      {/* 1. Core Info */}
      <div className="space-y-4">
        <h3 className="font-display font-bold text-lg text-textDark border-b border-borderSoft pb-2">
          1. General Product Information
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
              onChange={(e) => {
                setName(e.target.value);
                if (!slug) {
                  setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''));
                }
              }}
              placeholder="e.g. Heavyweight Acid Wash Tee"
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
              placeholder="e.g. heavyweight-acid-wash-tee"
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
              placeholder="e.g. Essentials Studio"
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
            placeholder="Describe fabric texture, fit, detailing, etc."
            className="w-full bg-surfaceStone/30 border border-borderSoft px-3 py-2 text-sm text-textDark focus:outline-none focus:border-textDark"
          />
        </div>
      </div>

      {/* 2. Pricing & Authenticity */}
      <div className="space-y-4">
        <h3 className="font-display font-bold text-lg text-textDark border-b border-borderSoft pb-2">
          2. Pricing & Authenticity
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
              placeholder="799"
              className="w-full bg-surfaceStone/30 border border-borderSoft px-3 py-2 text-sm text-textDark focus:outline-none focus:border-textDark font-mono font-bold"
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
              placeholder="1499"
              className="w-full bg-surfaceStone/30 border border-borderSoft px-3 py-2 text-sm text-textDark focus:outline-none focus:border-textDark font-mono"
            />
          </div>
        </div>

        <div className="flex items-center gap-2">
          <input
            type="checkbox"
            id="mrpVerified"
            checked={mrpVerified}
            onChange={(e) => setMrpVerified(e.target.checked)}
            className="rounded border-borderSoft"
          />
          <label htmlFor="mrpVerified" className="text-xs font-mono text-textDark cursor-pointer">
            MRP is officially verified (Enables public discount badge and strikethrough price)
          </label>
        </div>
      </div>

      {/* 3. Specifications */}
      <div className="space-y-4">
        <h3 className="font-display font-bold text-lg text-textDark border-b border-borderSoft pb-2">
          3. Specifications & Source
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-mono uppercase text-greySecondary mb-1">Fabric</label>
            <input
              type="text"
              value={fabric}
              onChange={(e) => setFabric(e.target.value)}
              placeholder="e.g. 240 GSM Cotton"
              className="w-full bg-surfaceStone/30 border border-borderSoft px-3 py-2 text-sm text-textDark focus:outline-none focus:border-textDark"
            />
          </div>
          <div>
            <label className="block text-xs font-mono uppercase text-greySecondary mb-1">Fit Type</label>
            <input
              type="text"
              value={fit}
              onChange={(e) => setFit(e.target.value)}
              placeholder="e.g. Boxy Oversized"
              className="w-full bg-surfaceStone/30 border border-borderSoft px-3 py-2 text-sm text-textDark focus:outline-none focus:border-textDark"
            />
          </div>
          <div>
            <label className="block text-xs font-mono uppercase text-greySecondary mb-1">Audience</label>
            <select
              value={audience}
              onChange={(e) => setAudience(e.target.value)}
              className="w-full bg-surfaceStone/30 border border-borderSoft px-3 py-2 text-sm text-textDark focus:outline-none focus:border-textDark"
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
              className="w-full bg-surfaceStone/30 border border-borderSoft px-3 py-2 text-sm text-textDark focus:outline-none focus:border-textDark"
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
              className="w-full bg-surfaceStone/30 border border-borderSoft px-3 py-2 text-sm text-textDark focus:outline-none focus:border-textDark"
            >
              <option value="PUBLISHED">Published (Visible in Catalogue)</option>
              <option value="DRAFT">Draft (Hidden)</option>
              <option value="OUT_OF_STOCK">Out of Stock</option>
              <option value="ARCHIVED">Archived</option>
            </select>
          </div>
        </div>
      </div>

      {/* 4. Product Photos (Device Gallery Upload) */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-borderSoft pb-2">
          <div>
            <h3 className="font-display font-bold text-lg text-textDark">
              4. Product Photos (Upload from Gallery)
            </h3>
            <p className="text-[11px] font-mono text-greySecondary">
              JPEG, PNG, or WebP • First photo (#1 Main Photo) appears as the primary catalogue image.
            </p>
          </div>
          <label className="cursor-pointer bg-textDark text-bgWarm hover:bg-black px-4 py-2 text-xs font-mono uppercase tracking-wider font-bold transition">
            {uploadingPhotos ? 'Uploading...' : '+ Choose Photos'}
            <input
              type="file"
              multiple
              accept="image/jpeg,image/png,image/webp"
              onChange={(e) => handlePhotoUpload(e.target.files)}
              className="hidden"
            />
          </label>
        </div>

        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            handlePhotoUpload(e.dataTransfer.files);
          }}
          className="border border-dashed border-borderSoft bg-surfaceStone/20 p-6 text-center space-y-2"
        >
          <p className="text-xs font-mono text-greySecondary">
            {uploadingPhotos
              ? 'Uploading photos to Cloudinary...'
              : 'Drag & drop product photos here, or click "+ Choose Photos" to pick from your gallery.'}
          </p>
        </div>

        {imageUrls.length > 0 && (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
            {imageUrls.map((url, idx) => (
              <div
                key={`${url}-${idx}`}
                className={`border p-2 space-y-2 ${
                  idx === 0 ? 'border-textDark bg-bgWarm' : 'border-borderSoft bg-white'
                }`}
              >
                <div className="relative aspect-[4/5] bg-surfaceStone overflow-hidden">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={url}
                    alt={`Product photo ${idx + 1}`}
                    className="w-full h-full object-cover"
                  />
                  <span
                    className={`absolute top-2 left-2 px-2 py-0.5 text-[10px] font-mono uppercase font-bold ${
                      idx === 0
                        ? 'bg-textDark text-bgWarm'
                        : 'bg-white/90 text-textDark border border-borderSoft'
                    }`}
                  >
                    {idx === 0 ? 'Main' : `#${idx + 1}`}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-1 text-[10px] font-mono">
                  {idx !== 0 ? (
                    <button
                      type="button"
                      onClick={() => setMainImage(idx)}
                      className="text-accentOlive font-bold uppercase hover:underline"
                    >
                      Set Main
                    </button>
                  ) : (
                    <span className="text-greySecondary">Primary</span>
                  )}
                  <button
                    type="button"
                    onClick={() => removeImage(idx)}
                    className="text-red-600 uppercase hover:underline"
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 5. Variant & Stock Matrix */}
      <div className="space-y-4">
        <div className="flex items-center justify-between border-b border-borderSoft pb-2">
          <h3 className="font-display font-bold text-lg text-textDark">
            5. Size & Stock Inventory Matrix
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
                <th className="py-2 pr-3">In-Stock Quantity</th>
                <th className="py-2 pr-3">SKU</th>
                <th className="py-2">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-borderSoft/60">
              {variants.map((v, i) => (
                <tr key={i}>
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
                      onChange={(e) => updateVariant(i, 'stockQuantity', Number(e.target.value))}
                      className="w-24 bg-surfaceStone/30 border border-borderSoft px-2 py-1 text-textDark font-bold"
                    />
                  </td>
                  <td className="py-2 pr-3">
                    <input
                      type="text"
                      value={v.sku}
                      placeholder="Auto-generated"
                      onChange={(e) => updateVariant(i, 'sku', e.target.value)}
                      className="w-36 bg-surfaceStone/30 border border-borderSoft px-2 py-1 text-textDark text-[11px]"
                    />
                  </td>
                  <td className="py-2">
                    {variants.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeVariant(i)}
                        className="text-red-600 hover:underline"
                      >
                        Delete
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Submit Button */}
      <div className="pt-4 flex items-center justify-between border-t border-borderSoft">
        <Link
          href="/admin"
          className="text-xs font-mono uppercase text-greySecondary hover:text-textDark tracking-wider"
        >
          &larr; Cancel & Return
        </Link>
        <button
          type="submit"
          disabled={loading}
          className="bg-textDark text-bgWarm hover:bg-black px-8 py-3.5 text-xs font-mono uppercase tracking-widest font-bold transition disabled:opacity-50"
        >
          {loading ? 'Creating Product...' : 'Publish Product to Catalogue'}
        </button>
      </div>
    </form>
  );
}
