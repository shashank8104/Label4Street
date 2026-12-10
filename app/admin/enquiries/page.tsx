import Link from 'next/link';
import { requireAdminPage } from '@/lib/admin-auth';
import { prisma } from '@/lib/prisma';
import type { EnquiryStatus } from '@prisma/client';
import { EnquiriesManager } from '@/components/EnquiriesManager';

export const dynamic = 'force-dynamic';

const VALID_STATUSES = new Set<EnquiryStatus>([
  'NEW',
  'CONTACTED',
  'CONFIRMED',
  'COMPLETED',
  'CANCELLED',
]);

export default async function AdminEnquiriesPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  await requireAdminPage({ callbackPath: '/admin/enquiries' });

  const params = await searchParams;
  const statusFilter =
    params.status && VALID_STATUSES.has(params.status as EnquiryStatus)
      ? (params.status as EnquiryStatus)
      : undefined;

  const enquiries = await prisma.enquiry.findMany({
    where: statusFilter ? { status: statusFilter } : undefined,
    orderBy: { createdAt: 'desc' },
    include: {
      product: true,
      variant: true,
    },
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-borderSoft">
        <div>
          <span className="text-xs font-mono uppercase tracking-widest text-accentOlive font-semibold">
            Customer Operations
          </span>
          <h1 className="font-display font-extrabold text-3xl text-textDark tracking-tight mt-1">
            {statusFilter ? `${statusFilter} Enquiries (${enquiries.length})` : `Try-On Requests & Enquiries (${enquiries.length})`}
          </h1>
          <p className="text-xs text-greySecondary mt-0.5">
            Follow up with customers on WhatsApp, verify availability, and update request progress.
          </p>
        </div>

        <Link
          href="/admin"
          className="border border-borderSoft hover:border-textDark px-4 py-2 text-xs font-mono uppercase tracking-widest font-semibold transition self-start"
        >
          &larr; Dashboard
        </Link>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap gap-2 text-xs font-mono uppercase">
        <Link
          href="/admin/enquiries"
          className={`px-4 py-2 border transition ${
            !statusFilter
              ? 'bg-textDark text-bgWarm border-textDark font-bold'
              : 'bg-white text-greySecondary border-borderSoft hover:border-textDark'
          }`}
        >
          All Enquiries
        </Link>
        <Link
          href="/admin/enquiries?status=NEW"
          className={`px-4 py-2 border transition ${
            statusFilter === 'NEW'
              ? 'bg-textDark text-bgWarm border-textDark font-bold'
              : 'bg-white text-greySecondary border-borderSoft hover:border-textDark'
          }`}
        >
          New Only
        </Link>
      </div>

      <EnquiriesManager initialEnquiries={enquiries} />
    </div>
  );
}
