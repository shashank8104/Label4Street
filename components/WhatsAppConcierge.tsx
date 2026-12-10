'use client';

import { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import Link from 'next/link';
import {
  trackGenerateLead,
  trackLocationClick,
  trackPhoneClick,
  trackWhatsAppClick,
} from '@/lib/analytics';

interface WaCategory {
  id: number;
  name: string;
  slug: string;
}

interface WaVariant {
  id: number;
  size: string | null;
  colour: string | null;
  sku: string;
  stockQuantity: number;
}

interface WaProduct {
  id: number;
  name: string;
  slug: string;
  sellingPrice: number;
  categoryId: number;
  brandName: string;
  thumbnailUrl: string | null;
  variants: WaVariant[];
}

type FlowStep =
  | 'WELCOME'
  | 'CATALOGUE_CATEGORIES'
  | 'CATALOGUE_PRODUCTS'
  | 'SKU_AND_SIZE'
  | 'LOCATION_HOURS'
  | 'TALK_TO_TEAM'
  | 'ENQUIRY_DONE';

export function WhatsAppConcierge({
  settings,
  triggerLabel = 'WhatsApp',
  triggerClassName,
}: {
  settings: Record<string, string>;
  triggerLabel?: string;
  triggerClassName?: string;
}) {
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState<FlowStep>('WELCOME');
  const [loadingCat, setLoadingCat] = useState(false);
  const [categories, setCategories] = useState<WaCategory[]>([]);
  const [products, setProducts] = useState<WaProduct[]>([]);

  const [selectedCategory, setSelectedCategory] = useState<WaCategory | null>(null);
  const [selectedProduct, setSelectedProduct] = useState<WaProduct | null>(null);
  const [selectedVariantId, setSelectedVariantId] = useState<number | ''>('');
  const [skuInput, setSkuInput] = useState('');
  const [sizeInput, setSizeInput] = useState('');

  const [customerName, setCustomerName] = useState('');
  const [mobileNumber, setMobileNumber] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [whatsappRedirectUrl, setWhatsappRedirectUrl] = useState('');

  const cleanStoreWa = (settings.WHATSAPP_NUMBER || '').replace(/[^0-9]/g, '');
  const phoneDisplay = settings.CONTACT_PHONE || settings.WHATSAPP_NUMBER || '';
  const cleanCallPhone = phoneDisplay.replace(/[^0-9+]/g, '');

  useEffect(() => {
    if (!open || products.length > 0) return;
    setLoadingCat(true);
    fetch('/api/whatsapp/catalogue')
      .then((r) => r.json())
      .then((data) => {
        setCategories(data.categories || []);
        setProducts(data.products || []);
      })
      .catch(() => {})
      .finally(() => setLoadingCat(false));
  }, [open, products.length]);

  const categoryProducts = useMemo(() => {
    if (!selectedCategory) return products;
    return products.filter((p) => p.categoryId === selectedCategory.id);
  }, [products, selectedCategory]);

  function resetFlow() {
    setStep('WELCOME');
    setSelectedCategory(null);
    setSelectedProduct(null);
    setSelectedVariantId('');
    setSkuInput('');
    setSizeInput('');
    setErrorMsg('');
    setWhatsappRedirectUrl('');
  }

  function handleSelectProduct(p: WaProduct) {
    setSelectedProduct(p);
    const firstVar = p.variants[0];
    if (firstVar) {
      setSelectedVariantId(firstVar.id);
      setSkuInput(firstVar.sku);
      setSizeInput(firstVar.size || '');
    } else {
      setSelectedVariantId('');
      setSkuInput('');
      setSizeInput('');
    }
    setStep('SKU_AND_SIZE');
  }

  function handleVariantChange(varIdStr: string) {
    const vid = Number(varIdStr);
    setSelectedVariantId(vid || '');
    const found = selectedProduct?.variants.find((v) => v.id === vid);
    if (found) {
      setSkuInput(found.sku);
      setSizeInput(found.size || '');
    }
  }

  async function handleSubmitEnquiry(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg('');

    if (!customerName.trim() || !mobileNumber.trim()) {
      setErrorMsg('Please enter your name and WhatsApp mobile number.');
      return;
    }

    const targetProduct =
      selectedProduct ||
      products.find((p) =>
        p.variants.some((v) => v.sku.toLowerCase() === skuInput.trim().toLowerCase())
      ) ||
      products[0];

    if (!targetProduct) {
      setErrorMsg('No product found in catalogue to attach this enquiry.');
      return;
    }

    setSubmitting(true);
    try {
      const noteParts = [
        skuInput ? `SKU: ${skuInput}` : null,
        sizeInput ? `Size: ${sizeInput}` : null,
        'Source: WhatsApp Concierge Flow',
      ].filter(Boolean);

      const res = await fetch('/api/enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName: customerName.trim(),
          mobileNumber: mobileNumber.trim(),
          productId: targetProduct.id,
          variantId: selectedVariantId || null,
          message: noteParts.join(' | '),
          privacyAck: true,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Could not create enquiry.');
      }

      trackGenerateLead({
        enquiryId: data.enquiry?.id,
        sku: skuInput || targetProduct.slug,
        productName: targetProduct.name,
        variant: sizeInput || undefined,
        leadSource: 'whatsapp_concierge',
      });

      const waText = encodeURIComponent(
        `Hi Label4Street! I'd like to check availability:\nProduct: ${targetProduct.name}\nSKU: ${skuInput || 'N/A'}\nSize: ${sizeInput || 'Any'}\nName: ${customerName.trim()}`
      );
      setWhatsappRedirectUrl(`https://wa.me/${cleanStoreWa}?text=${waText}`);
      setStep('ENQUIRY_DONE');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Something went wrong.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={() => {
          trackWhatsAppClick({ location: 'header_concierge_open' });
          resetFlow();
          setOpen(true);
        }}
        className={
          triggerClassName ||
          'text-xs uppercase tracking-wider font-semibold border border-textDark/20 hover:border-textDark px-3.5 py-2 rounded-none transition flex items-center gap-1.5'
        }
      >
        <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
        {triggerLabel}
      </button>

      {open &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            className="fixed inset-0 z-[100] bg-black/50 flex items-end sm:items-center justify-center p-0 sm:p-4"
            onClick={() => setOpen(false)}
          >
          <div
            className="w-full sm:max-w-md bg-bgWarm border border-borderSoft shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="bg-textDark text-bgWarm px-5 py-4 flex items-center justify-between">
              <div>
                <span className="text-[10px] font-mono uppercase tracking-widest text-emerald-400 block">
                  WhatsApp Studio Concierge
                </span>
                <h3 className="font-display font-bold text-base">
                  Label4Street Assistant
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="text-xs font-mono uppercase text-stone-300 hover:text-white px-2 py-1"
              >
                Close &times;
              </button>
            </div>

            {/* Body */}
            <div className="p-5 overflow-y-auto space-y-4 text-sm">
              {/* STEP 1: WELCOME & 4 OPTIONS */}
              {step === 'WELCOME' && (
                <div className="space-y-4">
                  <div className="bg-white border border-borderSoft p-4 text-xs leading-relaxed text-textDark">
                    <p className="font-semibold mb-1">
                      Welcome to Label4Street Studio!
                    </p>
                    <p className="text-greySecondary">
                      Choose an option below to browse our catalogue, check SKU &amp; size availability, view studio directions, or talk to our team.
                    </p>
                  </div>

                  <div className="space-y-2">
                    <button
                      type="button"
                      onClick={() => setStep('CATALOGUE_CATEGORIES')}
                      className="w-full text-left bg-white hover:bg-surfaceStone/40 border border-borderSoft hover:border-textDark p-3.5 transition flex items-center justify-between"
                    >
                      <div>
                        <span className="font-display font-bold text-sm text-textDark block">
                          1. Catalogue
                        </span>
                        <span className="text-[11px] font-mono text-greySecondary">
                          Browse categories &amp; pick a piece
                        </span>
                      </div>
                      <span className="font-mono text-xs">&rarr;</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setSelectedProduct(null);
                        setStep('SKU_AND_SIZE');
                      }}
                      className="w-full text-left bg-white hover:bg-surfaceStone/40 border border-borderSoft hover:border-textDark p-3.5 transition flex items-center justify-between"
                    >
                      <div>
                        <span className="font-display font-bold text-sm text-textDark block">
                          2. Product Availability
                        </span>
                        <span className="text-[11px] font-mono text-greySecondary">
                          Check exact SKU &amp; size stock with our team
                        </span>
                      </div>
                      <span className="font-mono text-xs">&rarr;</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setStep('LOCATION_HOURS')}
                      className="w-full text-left bg-white hover:bg-surfaceStone/40 border border-borderSoft hover:border-textDark p-3.5 transition flex items-center justify-between"
                    >
                      <div>
                        <span className="font-display font-bold text-sm text-textDark block">
                          3. Store Location &amp; Hours
                        </span>
                        <span className="text-[11px] font-mono text-greySecondary">
                          Get Google Maps directions &amp; opening times
                        </span>
                      </div>
                      <span className="font-mono text-xs">&rarr;</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setStep('TALK_TO_TEAM')}
                      className="w-full text-left bg-white hover:bg-surfaceStone/40 border border-borderSoft hover:border-textDark p-3.5 transition flex items-center justify-between"
                    >
                      <div>
                        <span className="font-display font-bold text-sm text-textDark block">
                          4. Talk to Store Team
                        </span>
                        <span className="text-[11px] font-mono text-greySecondary">
                          Call our Kanpur studio directly or open WhatsApp
                        </span>
                      </div>
                      <span className="font-mono text-xs">&rarr;</span>
                    </button>
                  </div>
                </div>
              )}

              {/* STEP 2A: SHARE CATEGORY CATALOGUE */}
              {step === 'CATALOGUE_CATEGORIES' && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono uppercase text-greySecondary">
                      Choose a Category
                    </span>
                    <button
                      type="button"
                      onClick={() => setStep('WELCOME')}
                      className="text-xs font-mono text-accentOlive hover:underline"
                    >
                      &larr; Menu
                    </button>
                  </div>

                  {loadingCat ? (
                    <p className="text-xs font-mono text-greySecondary py-6 text-center">
                      Loading categories...
                    </p>
                  ) : (
                    <div className="grid grid-cols-2 gap-2.5">
                      {categories.map((cat) => (
                        <button
                          key={cat.id}
                          type="button"
                          onClick={() => {
                            setSelectedCategory(cat);
                            setStep('CATALOGUE_PRODUCTS');
                          }}
                          className="bg-white border border-borderSoft hover:border-textDark p-3 text-left transition"
                        >
                          <span className="font-display font-bold text-sm text-textDark block">
                            {cat.name}
                          </span>
                          <span className="text-[10px] font-mono text-greySecondary">
                            {products.filter((p) => p.categoryId === cat.id).length} items
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* STEP 2B: CUSTOMER CHOOSES PRODUCT */}
              {step === 'CATALOGUE_PRODUCTS' && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono uppercase text-greySecondary">
                      {selectedCategory?.name} Catalogue
                    </span>
                    <button
                      type="button"
                      onClick={() => setStep('CATALOGUE_CATEGORIES')}
                      className="text-xs font-mono text-accentOlive hover:underline"
                    >
                      &larr; Categories
                    </button>
                  </div>

                  {categoryProducts.length === 0 ? (
                    <p className="text-xs font-mono text-greySecondary py-4">
                      No published items in this category yet.
                    </p>
                  ) : (
                    <div className="space-y-2 max-h-80 overflow-y-auto">
                      {categoryProducts.map((p) => (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => handleSelectProduct(p)}
                          className="w-full bg-white border border-borderSoft hover:border-textDark p-2.5 flex items-center gap-3 text-left transition"
                        >
                          <div className="w-12 aspect-[4/5] bg-surfaceStone overflow-hidden shrink-0">
                            {p.thumbnailUrl && (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img
                                src={p.thumbnailUrl}
                                alt={p.name}
                                className="w-full h-full object-cover"
                              />
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <span className="text-[10px] font-mono uppercase text-accentOlive block">
                              {p.brandName}
                            </span>
                            <span className="font-display font-bold text-xs text-textDark block truncate">
                              {p.name}
                            </span>
                            <span className="text-xs font-mono font-bold text-textDark">
                              ₹{p.sellingPrice}
                            </span>
                          </div>
                          <span className="text-xs font-mono">Check &rarr;</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* STEP 3: ASK PRODUCT SKU & SIZE -> CREATE ENQUIRY */}
              {step === 'SKU_AND_SIZE' && (
                <form onSubmit={handleSubmitEnquiry} className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono uppercase text-greySecondary">
                      Product SKU &amp; Size Check
                    </span>
                    <button
                      type="button"
                      onClick={() => setStep('WELCOME')}
                      className="text-xs font-mono text-accentOlive hover:underline"
                    >
                      &larr; Menu
                    </button>
                  </div>

                  {errorMsg && (
                    <div className="p-2.5 bg-red-50 border border-red-200 text-xs font-mono text-red-800">
                      {errorMsg}
                    </div>
                  )}

                  {!selectedProduct && products.length > 0 && (
                    <div>
                      <label className="block text-[11px] font-mono uppercase text-greySecondary mb-1">
                        Select Product
                      </label>
                      <select
                        value=""
                        onChange={(e) => {
                          const p = products.find((item) => item.id === Number(e.target.value));
                          if (p) handleSelectProduct(p);
                        }}
                        className="w-full bg-white border border-borderSoft px-3 py-2 text-xs text-textDark"
                      >
                        <option value="">-- Choose a product --</option>
                        {products.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.brandName} — {p.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  {selectedProduct && (
                    <div className="bg-white border border-borderSoft p-3 text-xs space-y-2">
                      <div className="flex justify-between items-center">
                        <strong className="text-textDark">{selectedProduct.name}</strong>
                        <span className="font-mono font-bold">₹{selectedProduct.sellingPrice}</span>
                      </div>
                      {selectedProduct.variants.length > 0 && (
                        <div>
                          <label className="block text-[10px] font-mono uppercase text-greySecondary mb-1">
                            Select Size / Variant
                          </label>
                          <select
                            value={selectedVariantId}
                            onChange={(e) => handleVariantChange(e.target.value)}
                            className="w-full bg-bgWarm border border-borderSoft px-2.5 py-1.5 text-xs font-mono text-textDark"
                          >
                            {selectedProduct.variants.map((v) => (
                              <option key={v.id} value={v.id}>
                                {v.size || 'One Size'}
                                {v.colour ? ` (${v.colour})` : ''} — SKU: {v.sku}
                              </option>
                            ))}
                          </select>
                        </div>
                      )}
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-2.5">
                    <div>
                      <label className="block text-[11px] font-mono uppercase text-greySecondary mb-1">
                        Product SKU
                      </label>
                      <input
                        type="text"
                        value={skuInput}
                        onChange={(e) => setSkuInput(e.target.value)}
                        placeholder="e.g. L4S-BLK-M"
                        className="w-full bg-white border border-borderSoft px-2.5 py-2 text-xs font-mono text-textDark"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-mono uppercase text-greySecondary mb-1">
                        Size
                      </label>
                      <input
                        type="text"
                        value={sizeInput}
                        onChange={(e) => setSizeInput(e.target.value)}
                        placeholder="e.g. M / L / XL"
                        className="w-full bg-white border border-borderSoft px-2.5 py-2 text-xs font-mono text-textDark"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div>
                      <label className="block text-[11px] font-mono uppercase text-greySecondary mb-1">
                        Your Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                        placeholder="Your name"
                        className="w-full bg-white border border-borderSoft px-2.5 py-2 text-xs text-textDark"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-mono uppercase text-greySecondary mb-1">
                        WhatsApp Number *
                      </label>
                      <input
                        type="tel"
                        required
                        value={mobileNumber}
                        onChange={(e) => setMobileNumber(e.target.value)}
                        placeholder="+91 98XXXXXXXX"
                        className="w-full bg-white border border-borderSoft px-2.5 py-2 text-xs font-mono text-textDark"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full bg-emerald-700 hover:bg-emerald-800 text-white py-3 text-xs font-mono uppercase tracking-widest font-bold transition disabled:opacity-50"
                  >
                    {submitting
                      ? 'Submitting Enquiry...'
                      : 'Check Stock & Open WhatsApp →'}
                  </button>
                </form>
              )}

              {/* STEP 4: ENQUIRY CREATED -> STAFF CHECKS STOCK & OFFERS STORE VISIT */}
              {step === 'ENQUIRY_DONE' && (
                <div className="bg-white border border-borderSoft p-5 space-y-4 text-center">
                  <span className="inline-block bg-emerald-100 text-emerald-800 px-3 py-1 text-[10px] font-mono uppercase font-bold">
                    Enquiry Logged for Store Owner
                  </span>
                  <h4 className="font-display font-bold text-lg text-textDark">
                    Request Sent!
                  </h4>
                  <p className="text-xs text-greySecondary leading-relaxed">
                    Our studio team has received your SKU &amp; size enquiry, will check actual rack stock, confirm or suggest alternatives, and invite you for a studio try-on.
                  </p>
                  {whatsappRedirectUrl && (
                    <a
                      href={whatsappRedirectUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block w-full bg-emerald-600 hover:bg-emerald-700 text-white py-3 text-xs font-mono uppercase tracking-widest font-bold transition"
                    >
                      Continue Chat on WhatsApp &rarr;
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={resetFlow}
                    className="text-xs font-mono text-greySecondary hover:text-textDark underline"
                  >
                    Start Another Request
                  </button>
                </div>
              )}

              {/* OPTION 3: STORE LOCATION & HOURS */}
              {step === 'LOCATION_HOURS' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono uppercase text-greySecondary">
                      Store Location &amp; Hours
                    </span>
                    <button
                      type="button"
                      onClick={() => setStep('WELCOME')}
                      className="text-xs font-mono text-accentOlive hover:underline"
                    >
                      &larr; Menu
                    </button>
                  </div>

                  <div className="bg-white border border-borderSoft p-4 space-y-3 text-xs">
                    <div>
                      <span className="font-mono uppercase text-[10px] text-accentOlive block">
                        Studio Address
                      </span>
                      <p className="text-textDark font-medium mt-0.5">
                        {settings.STORE_ADDRESS}
                      </p>
                    </div>
                    <div>
                      <span className="font-mono uppercase text-[10px] text-accentOlive block">
                        Opening Hours
                      </span>
                      <p className="text-textDark font-medium mt-0.5">
                        {settings.STORE_HOURS || 'Mon - Sun: 11:00 AM - 9:00 PM'}
                      </p>
                    </div>
                  </div>

                  <a
                    href={settings.MAP_LINK}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => trackLocationClick('whatsapp_concierge_maps')}
                    className="block w-full text-center bg-textDark text-bgWarm hover:bg-black py-3 text-xs font-mono uppercase tracking-widest font-bold transition"
                  >
                    Open Google Maps Directions &rarr;
                  </a>
                  <Link
                    href="/visit"
                    onClick={() => setOpen(false)}
                    className="block w-full text-center border border-borderSoft hover:border-textDark py-2.5 text-xs font-mono uppercase tracking-wider"
                  >
                    View Studio Details
                  </Link>
                </div>
              )}

              {/* OPTION 4: TALK TO STORE TEAM */}
              {step === 'TALK_TO_TEAM' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono uppercase text-greySecondary">
                      Talk to Store Team
                    </span>
                    <button
                      type="button"
                      onClick={() => setStep('WELCOME')}
                      className="text-xs font-mono text-accentOlive hover:underline"
                    >
                      &larr; Menu
                    </button>
                  </div>

                  <div className="bg-white border border-borderSoft p-4 space-y-2 text-center">
                    <span className="text-[10px] font-mono uppercase text-accentOlive block">
                      Direct Studio Phone
                    </span>
                    <p className="font-display font-extrabold text-xl text-textDark">
                      {phoneDisplay}
                    </p>
                    <p className="text-[11px] font-mono text-greySecondary">
                      Available {settings.STORE_HOURS || 'Mon - Sun: 11:00 AM - 9:00 PM'}
                    </p>
                  </div>

                  <a
                    href={`tel:${cleanCallPhone}`}
                    onClick={() => trackPhoneClick('whatsapp_concierge_call')}
                    className="block w-full text-center bg-textDark text-bgWarm hover:bg-black py-3 text-xs font-mono uppercase tracking-widest font-bold transition"
                  >
                    Call Store Team Now
                  </a>

                  <a
                    href={`https://wa.me/${cleanStoreWa}?text=${encodeURIComponent('Hi Label4Street team, I would like to speak with someone at the studio.')}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => trackWhatsAppClick({ location: 'whatsapp_concierge_direct' })}
                    className="block w-full text-center bg-emerald-600 hover:bg-emerald-700 text-white py-3 text-xs font-mono uppercase tracking-widest font-bold transition"
                  >
                    Chat on WhatsApp &rarr;
                  </a>
                </div>
              )}
            </div>
          </div>
        </div>,
          document.body
        )}
    </>
  );
}
