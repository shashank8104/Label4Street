import { getServerSession } from 'next-auth';
import { redirect } from 'next/navigation';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { EnquiriesManager } from '@/components/EnquiriesManager';

export default async function AdminEnquiriesPage() {
  const session = await getServerSession(authOptions);
  if (!session) {
    redirect('/admin/login');
  }

  const enquiries = await prisma.enquiry.findMany({
    orderBy: { createdAt: 'desc' },
    include: {
      product: true,
      variant: true,
    },
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div>
        <span className="text-xs font-mono uppercase tracking-widest text-accentOlive font-semibold">
          Customer Operations
        </span>
        <h1 className="font-display font-extrabold text-3xl text-textDark tracking-tight mt-1">
          Try-On Requests & Enquiries
        </h1>
        <p className="text-xs text-greySecondary mt-0.5">
          Follow up with customers on WhatsApp, verify availability, and update request progress.
        </p>
      </div>

      <EnquiriesManager initialEnquiries={enquiries} />
    </div>
  );
}
