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
  variant: { size: string | null; colour: string | null; sku: string } | null;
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
                const waMessage = encodeURIComponent(
                  `Hi ${e.customerName}, this is Label4Street Studio regarding your Try-On enquiry for ${e.product.name}.`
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
                        {e.variant ? `Size: ${e.variant.size || 'N/A'}` : 'Any size'}
                      </span>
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
                      <a
                        href={`https://wa.me/${cleanPhone}?text=${waMessage}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-block bg-emerald-600 text-white hover:bg-emerald-700 px-3 py-1 rounded-none text-[10px] font-bold uppercase tracking-wider"
                      >
                        WhatsApp &rarr;
                      </a>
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
