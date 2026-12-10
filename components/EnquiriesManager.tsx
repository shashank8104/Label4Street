'use client';

import { useState } from 'react';
import Link from 'next/link';

interface EnquiryItem {
  id: number;
  customerName: string;
  mobileNumber: string;
  preferredDate: Date | string | null;
  preferredTime: string | null;
  message: string | null;
  status: string;
  createdAt: Date | string;
  product: { name: string; slug: string };
  variant: { size: string | null; colour: string | null; sku: string; stockQuantity?: number } | null;
}

export function EnquiriesManager({ initialEnquiries }: { initialEnquiries: EnquiryItem[] }) {
  const [enquiries, setEnquiries] = useState(initialEnquiries);
  const [statusFilter, setStatusFilter] = useState('ALL');

  async function updateStatus(id: number, newStatus: string) {
    try {
      const res = await fetch('/api/admin/enquiries', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, status: newStatus }),
      });
      if (res.ok) {
        setEnquiries((prev) =>
          prev.map((e) => (e.id === id ? { ...e, status: newStatus } : e))
        );
      }
    } catch (err) {
      console.error('Failed to update enquiry status:', err);
    }
  }

  const filtered = enquiries.filter((e) => {
    if (statusFilter === 'ALL') return true;
    return e.status === statusFilter;
  });

  return (
    <div className="space-y-6">
      {/* Filter Tabs */}
      <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
        <button
          onClick={() => setStatusFilter('ALL')}
          className={`px-3 py-1.5 uppercase transition ${
            statusFilter === 'ALL' ? 'bg-textDark text-bgWarm font-bold' : 'bg-white border border-borderSoft text-textDark'
          }`}
        >
          All ({enquiries.length})
        </button>
        {['NEW', 'CONTACTED', 'CONFIRMED', 'COMPLETED', 'CANCELLED'].map((st) => {
          const count = enquiries.filter((e) => e.status === st).length;
          return (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 uppercase transition ${
                statusFilter === st ? 'bg-textDark text-bgWarm font-bold' : 'bg-white border border-borderSoft text-textDark'
              }`}
            >
              {st} ({count})
            </button>
          );
        })}
      </div>

      {/* Table */}
      <div className="bg-white border border-borderSoft overflow-x-auto">
        {filtered.length > 0 ? (
          <table className="w-full text-left text-xs font-mono">
            <thead>
              <tr className="border-b border-borderSoft text-greySecondary uppercase bg-surfaceStone/20">
                <th className="py-3 px-4">Date</th>
                <th className="py-3 px-4">Customer</th>
                <th className="py-3 px-4">Product & Variant</th>
                <th className="py-3 px-4">Preferred Visit</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-borderSoft/60">
              {filtered.map((e) => {
                const cleanPhone = e.mobileNumber.replace(/[^0-9]/g, '');
                const variantDesc = e.variant
                  ? `Size: ${e.variant.size || 'N/A'}, SKU: ${e.variant.sku}`
                  : 'your requested size';
                const confirmVisitMsg = encodeURIComponent(
                  `Hi ${e.customerName}, we checked our studio stock for ${e.product.name} (${variantDesc}) and it IS AVAILABLE! Would you like to visit our Kanpur studio today (11 AM - 9 PM) to try it on?`
                );
                const altMsg = encodeURIComponent(
                  `Hi ${e.customerName}, we checked our studio stock for ${e.product.name} (${variantDesc}) and that size is currently out, but we have great similar fits available in-store! Would you like us to suggest alternatives or book a studio visit?`
                );

                return (
                  <tr key={e.id} className="hover:bg-surfaceStone/10">
                    <td className="py-3 px-4 text-greySecondary whitespace-nowrap">
                      {new Date(e.createdAt).toLocaleDateString()}
                    </td>
                    <td className="py-3 px-4">
                      <span className="font-bold text-textDark block">{e.customerName}</span>
                      <a
                        href={`tel:${cleanPhone}`}
                        className="text-greySecondary hover:text-textDark block font-mono"
                      >
                        {e.mobileNumber}
                      </a>
                    </td>
                    <td className="py-3 px-4">
                      <Link
                        href={`/product/${e.product.slug}`}
                        target="_blank"
                        className="font-semibold text-textDark hover:underline block"
                      >
                        {e.product.name}
                      </Link>
                      <span className="text-greySecondary text-[11px] block">
                        {e.variant ? `Size: ${e.variant.size || 'N/A'} • SKU: ${e.variant.sku}` : 'Any size'}
                      </span>
                      {e.variant && typeof e.variant.stockQuantity === 'number' && (
                        <span
                          className={`inline-block mt-1 px-1.5 py-0.5 text-[10px] font-bold uppercase ${
                            e.variant.stockQuantity <= 0
                              ? 'bg-red-50 text-red-700'
                              : e.variant.stockQuantity <= 3
                                ? 'bg-amber-50 text-amber-800'
                                : 'bg-emerald-50 text-emerald-800'
                          }`}
                        >
                          {e.variant.stockQuantity <= 0
                            ? '0 in stock (Sold Out)'
                            : `${e.variant.stockQuantity} in stock`}
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-stone-700">
                      {e.preferredDate ? new Date(e.preferredDate).toLocaleDateString() : 'Flexible'}
                      {e.preferredTime && <span className="block text-greySecondary text-[10px]">{e.preferredTime}</span>}
                      {e.message && <p className="text-[10px] text-stone-500 italic mt-0.5">&ldquo;{e.message}&rdquo;</p>}
                    </td>
                    <td className="py-3 px-4">
                      <select
                        value={e.status}
                        onChange={(evt) => updateStatus(e.id, evt.target.value)}
                        className={`text-[10px] uppercase font-bold tracking-wider px-2 py-1 border focus:outline-none ${
                          e.status === 'NEW'
                            ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                            : e.status === 'CONFIRMED'
                            ? 'bg-blue-50 text-blue-800 border-blue-300'
                            : e.status === 'COMPLETED'
                            ? 'bg-stone-100 text-stone-800 border-stone-300'
                            : 'bg-stone-50 text-stone-600 border-stone-200'
                        }`}
                      >
                        <option value="NEW">NEW</option>
                        <option value="CONTACTED">CONTACTED</option>
                        <option value="CONFIRMED">CONFIRMED</option>
                        <option value="COMPLETED">COMPLETED</option>
                        <option value="CANCELLED">CANCELLED</option>
                      </select>
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <div className="flex flex-col gap-1.5">
                        <a
                          href={`https://wa.me/${cleanPhone}?text=${confirmVisitMsg}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-block text-center bg-emerald-600 text-white hover:bg-emerald-700 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider"
                        >
                          Confirm &amp; Offer Visit &rarr;
                        </a>
                        <a
                          href={`https://wa.me/${cleanPhone}?text=${altMsg}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-block text-center border border-borderSoft hover:border-textDark text-textDark px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider"
                        >
                          Suggest Alternative &rarr;
                        </a>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        ) : (
          <div className="py-12 text-center text-xs font-mono text-greySecondary">
            No enquiries match the current filter.
          </div>
        )}
      </div>
    </div>
  );
}
