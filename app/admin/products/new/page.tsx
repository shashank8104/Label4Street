import { getServerSession } from 'next-auth';
import { redirect } from 'next/navigation';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { AddProductForm } from '@/components/AddProductForm';

export default async function NewProductPage() {
  const session = await getServerSession(authOptions);
  if (!session) {
    redirect('/admin/login');
  }

  const categories = await prisma.category.findMany({
    orderBy: { name: 'asc' },
    select: { id: true, name: true, slug: true },
  });

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div>
        <span className="text-xs font-mono uppercase tracking-widest text-accentOlive font-semibold">
          Catalogue Management
        </span>
        <h1 className="font-display font-extrabold text-3xl text-textDark tracking-tight mt-1">
          Add New Catalogue Piece
        </h1>
        <p className="text-xs text-greySecondary mt-0.5">
          Upload products, define size-level stock quantities, and publish to the live store.
        </p>
      </div>

      <AddProductForm categories={categories} />
    </div>
  );
}
