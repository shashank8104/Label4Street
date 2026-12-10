'use client';

import { useState } from 'react';
import { trackGenerateLead } from '@/lib/analytics';

interface RequestToTryFormProps {
  productId: number;
  productName: string;
  variants: { id: number; size: string | null; colour: string | null; stockQuantity: number }[];
  selectedVariantId?: number;
}

export function RequestToTryForm({
  productId,
  productName,
  variants,
  selectedVariantId,
}: RequestToTryFormProps) {
  const [variantId, setVariantId] = useState<number | undefined>(selectedVariantId);
  const [name, setName] = useState('');
  const [mobile, setMobile] = useState('');
  const [preferredDate, setPreferredDate] = useState('');
  const [preferredTime, setPreferredTime] = useState('');
  const [message, setMessage] = useState('');
  const [privacyAck, setPrivacyAck] = useState(false);
  const [consentMarketing, setConsentMarketing] = useState(false);

  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState('');

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || !mobile.trim()) {
      setErrorMessage('Please provide your name and mobile number.');
      return;
    }
    if (!privacyAck) {
      setErrorMessage('Please acknowledge the privacy & enquiry policy.');
      return;
    }

    setLoading(true);
    setStatus('idle');
    setErrorMessage('');

    try {
      const res = await fetch('/api/enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productId,
          variantId,
          customerName: name.trim(),
          mobileNumber: mobile.trim(),
          preferredDate: preferredDate || null,
          preferredTime: preferredTime || null,
          message: message.trim() || null,
          privacyAck,
          consentMarketing,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to submit enquiry.');
      }

      const chosenVariant = variants.find((v) => v.id === variantId);
      trackGenerateLead({
        enquiryId: data.enquiry?.id,
        productName,
        variant: chosenVariant
          ? `${chosenVariant.size || ''} ${chosenVariant.colour || ''}`.trim()
          : undefined,
        leadSource: 'product_try_on_form',
      });

      setStatus('success');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'An error occurred while submitting your request.';
      setErrorMessage(msg);
      setStatus('error');
    } finally {
      setLoading(false);
    }
  }

  if (status === 'success') {
    return (
      <div className="bg-surfaceStone/60 border border-textDark p-6 space-y-4 text-center">
        <div className="w-12 h-12 bg-textDark text-bgWarm rounded-full flex items-center justify-center mx-auto text-xl font-bold">
          ✓
        </div>
        <h4 className="font-display font-bold text-xl text-textDark">
          Try-On Request Received
        </h4>
        <p className="text-sm text-greySecondary leading-relaxed">
          Thanks! Your request for <span className="font-semibold text-textDark">{productName}</span> has been logged. Our store team will contact you on <span className="font-semibold text-textDark">{mobile}</span> to confirm availability and your preferred visit time.
        </p>
        <p className="text-xs font-mono text-accentOlive">
          Note: This is an enquiry only. Your visit is confirmed once our studio contacts you directly.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="bg-white border border-borderSoft p-6 space-y-4">
      <div>
        <h3 className="font-display font-bold text-lg text-textDark">Request to Try In Studio</h3>
        <p className="text-xs text-greySecondary mt-0.5">
          Schedule a no-commitment studio fitting before purchasing.
        </p>
      </div>

      {errorMessage && (
        <div className="p-3 bg-red-50 border border-red-200 text-xs text-red-800 font-mono">
          {errorMessage}
        </div>
      )}

      {/* Variant Selection if available */}
      {variants.length > 0 && (
        <div>
          <label className="block text-xs font-mono uppercase text-greySecondary mb-1.5">
            Select Size / Variant
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {variants.map((v) => {
              const label = `${v.size || ''} ${v.colour ? `(${v.colour})` : ''}`.trim() || 'Standard';
              const isSelected = variantId === v.id;
              const isOutOfStock = v.stockQuantity <= 0;

              return (
                <button
                  type="button"
                  key={v.id}
                  onClick={() => setVariantId(v.id)}
                  className={`border py-2 px-3 text-xs font-mono uppercase transition text-left flex flex-col justify-between ${
                    isSelected
                      ? 'border-textDark bg-textDark text-bgWarm font-bold'
                      : 'border-borderSoft hover:border-textDark text-textDark'
                  }`}
                >
                  <span>{label}</span>
                  <span className={`text-[10px] mt-1 ${isSelected ? 'text-accentOlive' : isOutOfStock ? 'text-red-500' : 'text-greySecondary'}`}>
                    {isOutOfStock ? 'Out of stock' : `${v.stockQuantity} left`}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Name and Mobile Number */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-mono uppercase text-greySecondary mb-1">
            Your Full Name *
          </label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Aryan Sharma"
            className="w-full bg-surfaceStone/30 border border-borderSoft px-3 py-2 text-sm text-textDark focus:outline-none focus:border-textDark"
          />
        </div>
        <div>
          <label className="block text-xs font-mono uppercase text-greySecondary mb-1">
            Mobile Number (WhatsApp) *
          </label>
          <input
            type="tel"
            required
            value={mobile}
            onChange={(e) => setMobile(e.target.value)}
            placeholder="e.g. 9876543210"
            className="w-full bg-surfaceStone/30 border border-borderSoft px-3 py-2 text-sm text-textDark focus:outline-none focus:border-textDark"
          />
        </div>
      </div>

      {/* Preferred Date & Time */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-mono uppercase text-greySecondary mb-1">
            Preferred Date
          </label>
          <input
            type="date"
            min={new Date().toISOString().split('T')[0]}
            value={preferredDate}
            onChange={(e) => setPreferredDate(e.target.value)}
            className="w-full bg-surfaceStone/30 border border-borderSoft px-3 py-2 text-sm text-textDark focus:outline-none focus:border-textDark font-sans"
          />
        </div>
        <div>
          <label className="block text-xs font-mono uppercase text-greySecondary mb-1">
            Preferred Window
          </label>
          <select
            value={preferredTime}
            onChange={(e) => setPreferredTime(e.target.value)}
            className="w-full bg-surfaceStone/30 border border-borderSoft px-3 py-2 text-sm text-textDark focus:outline-none focus:border-textDark font-sans"
          >
            <option value="">Any Time</option>
            <option value="Morning (11:00 AM - 2:00 PM)">Morning (11:00 AM - 2:00 PM)</option>
            <option value="Afternoon (2:00 PM - 6:00 PM)">Afternoon (2:00 PM - 6:00 PM)</option>
            <option value="Evening (6:00 PM - 9:00 PM)">Evening (6:00 PM - 9:00 PM)</option>
          </select>
        </div>
      </div>

      {/* Optional Message */}
      <div>
        <label className="block text-xs font-mono uppercase text-greySecondary mb-1">
          Additional Notes (Optional)
        </label>
        <textarea
          rows={2}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="e.g. Inquiring for sizing advice, or visiting with friends..."
          className="w-full bg-surfaceStone/30 border border-borderSoft px-3 py-2 text-sm text-textDark focus:outline-none focus:border-textDark"
        />
      </div>

      {/* Mandatory Privacy & Contact Acknowledgement */}
      <div className="space-y-2 pt-2 border-t border-borderSoft">
        <label className="flex items-start gap-2 text-xs text-greySecondary cursor-pointer">
          <input
            type="checkbox"
            required
            checked={privacyAck}
            onChange={(e) => setPrivacyAck(e.target.checked)}
            className="mt-0.5"
          />
          <span>
            I agree that Label4Street store staff may contact me via WhatsApp/call regarding this try-on enquiry.
          </span>
        </label>

        <label className="flex items-start gap-2 text-xs text-greySecondary cursor-pointer">
          <input
            type="checkbox"
            checked={consentMarketing}
            onChange={(e) => setConsentMarketing(e.target.checked)}
            className="mt-0.5"
          />
          <span>(Optional) Notify me on WhatsApp about new streetwear drops and restocks.</span>
        </label>
      </div>

      <button
        type="submit"
        disabled={loading}
        className="w-full bg-textDark text-bgWarm hover:bg-black py-3.5 text-xs font-mono uppercase tracking-widest font-bold transition disabled:opacity-50"
      >
        {loading ? 'Submitting Enquiry...' : 'Submit Request to Try'}
      </button>
    </form>
  );
}
