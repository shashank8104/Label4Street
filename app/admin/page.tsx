import { requireAdminPage } from '@/lib/admin-auth';
import { prisma } from '@/lib/prisma';
import Link from 'next/link';

export const dynamic = 'force-dynamic';

export default async function AdminDashboardPage() {
  const admin = await requireAdminPage({ callbackPath: '/admin' });

  // Dashboard summary metrics required by PRD 10.2:
  // - Total active published products
  // - Total variants / units in stock
  // - Low stock products / variants
  // - Sold out variants
  // - New enquiries
  const [
    publishedCount,
    allVariants,
    newEnquiriesCount,
    recentProducts,
    recentEnquiries,
  ] = await Promise.all([
    prisma.product.count({ where: { status: 'PUBLISHED' } }),
    prisma.variant.findMany(),
    prisma.enquiry.count({ where: { status: 'NEW' } }),
    prisma.product.findMany({
      orderBy: { updatedAt: 'desc' },
      take: 5,
      include: { brand: true, category: true, variants: true },
    }),
    prisma.enquiry.findMany({
      orderBy: { createdAt: 'desc' },
      take: 5,
      include: { product: true, variant: true },
    }),
  ]);

  const totalStockUnits = allVariants.reduce((sum, v) => sum + v.stockQuantity, 0);
  const lowStockVariants = allVariants.filter((v) => v.stockQuantity > 0 && v.stockQuantity <= 3).length;
  const soldOutVariants = allVariants.filter((v) => v.stockQuantity <= 0).length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      {/* Admin Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-6 border-b border-borderSoft">
        <div>
          <span className="text-xs font-mono uppercase tracking-widest text-accentOlive font-semibold">
            Admin Operations
          </span>
          <h1 className="font-display font-extrabold text-3xl text-textDark tracking-tight mt-1">
            Studio Management Dashboard
          </h1>
          <p className="text-xs text-greySecondary mt-0.5">
            Logged in as <span className="font-mono text-textDark font-medium">{admin.email}</span> (Role: {admin.role})
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Link
            href="/admin/ai-studio"
            className="bg-accentOlive text-white hover:opacity-90 px-4 py-2 text-xs font-mono uppercase tracking-widest font-bold transition"
          >
            AI Image Studio
          </Link>
          <Link
            href="/admin/products"
            className="border border-textDark text-textDark hover:bg-textDark hover:text-bgWarm px-4 py-2 text-xs font-mono uppercase tracking-widest font-bold transition"
          >
            Manage Products
          </Link>
          <Link
            href="/admin/products/new"
            className="bg-textDark text-bgWarm hover:bg-black px-4 py-2 text-xs font-mono uppercase tracking-widest font-bold transition"
          >
            + Add Product
          </Link>
          <Link
            href="/admin/enquiries"
            className="border border-borderSoft hover:border-textDark px-4 py-2 text-xs font-mono uppercase tracking-widest font-semibold transition"
          >
            Review Enquiries
          </Link>
        </div>
      </div>

      {/* Metric Cards Grid (Interactive Links) */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <Link
          href="/admin/products?filter=published"
          className="bg-white border border-borderSoft hover:border-textDark p-5 space-y-2 transition group block"
        >
          <span className="text-[11px] font-mono uppercase text-greySecondary tracking-wider block">
            Published Products
          </span>
          <span className="font-display font-black text-3xl text-textDark block">
            {publishedCount}
          </span>
          <span className="text-[10px] font-mono text-accentOlive group-hover:underline block">
            Live in catalogue &rarr;
          </span>
        </Link>

        <Link
          href="/admin/products"
          className="bg-white border border-borderSoft hover:border-textDark p-5 space-y-2 transition group block"
        >
          <span className="text-[11px] font-mono uppercase text-greySecondary tracking-wider block">
            Stock Units
          </span>
          <span className="font-display font-black text-3xl text-textDark block">
            {totalStockUnits}
          </span>
          <span className="text-[10px] font-mono text-greySecondary group-hover:underline block">
            {allVariants.length} variants tracked &rarr;
          </span>
        </Link>

        <Link
          href="/admin/enquiries?status=NEW"
          className="bg-white border border-borderSoft hover:border-textDark p-5 space-y-2 transition group block"
        >
          <span className="text-[11px] font-mono uppercase text-greySecondary tracking-wider block">
            New Enquiries
          </span>
          <span className="font-display font-black text-3xl text-emerald-600 block">
            {newEnquiriesCount}
          </span>
          <span className="text-[10px] font-mono text-emerald-700 group-hover:underline block">
            Pending contact &rarr;
          </span>
        </Link>

        <Link
          href="/admin/products?filter=low-stock"
          className="bg-white border border-borderSoft hover:border-textDark p-5 space-y-2 transition group block"
        >
          <span className="text-[11px] font-mono uppercase text-greySecondary tracking-wider block">
            Low-Stock Items
          </span>
          <span className="font-display font-black text-3xl text-amber-600 block">
            {lowStockVariants}
          </span>
          <span className="text-[10px] font-mono text-amber-700 group-hover:underline block">
            &le; 3 units left &rarr;
          </span>
        </Link>

        <Link
          href="/admin/products?filter=sold-out"
          className="bg-white border border-borderSoft hover:border-textDark p-5 space-y-2 transition group block"
        >
          <span className="text-[11px] font-mono uppercase text-greySecondary tracking-wider block">
            Sold-Out Variants
          </span>
          <span className="font-display font-black text-3xl text-stone-500 block">
            {soldOutVariants}
          </span>
          <span className="text-[10px] font-mono text-greySecondary group-hover:underline block">
            0 quantity recorded &rarr;
          </span>
        </Link>
      </div>

      {/* Recent Enquiries & Recent Products Table */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
        {/* Recent Enquiries */}
        <div className="bg-white border border-borderSoft p-6 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-borderSoft">
            <h3 className="font-display font-bold text-lg text-textDark">Recent Customer Enquiries</h3>
            <Link href="/admin/enquiries" className="text-xs font-mono uppercase text-accentOlive hover:underline">
              View All ({newEnquiriesCount}) &rarr;
            </Link>
          </div>

          {recentEnquiries.length > 0 ? (
            <div className="divide-y divide-borderSoft/60 text-xs font-mono">
              {recentEnquiries.map((e) => (
                <div key={e.id} className="py-3 flex items-center justify-between gap-4">
                  <div>
                    <span className="font-bold text-textDark block">{e.customerName}</span>
                    <span className="text-greySecondary block">{e.product.name}</span>
                    <span className="text-[10px] text-stone-400">{new Date(e.createdAt).toLocaleDateString()}</span>
                  </div>
                  <div className="text-right">
                    <span className={`px-2 py-0.5 text-[10px] uppercase font-bold tracking-wider ${
                      e.status === 'NEW' ? 'bg-emerald-100 text-emerald-800' : 'bg-surfaceStone text-stone-700'
                    }`}>
                      {e.status}
                    </span>
                    <a
                      href={`https://wa.me/${e.mobileNumber.replace(/[^0-9]/g, '')}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block text-[11px] text-accentOlive hover:underline mt-1"
                    >
                      WhatsApp &rarr;
                    </a>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-greySecondary py-6 text-center font-mono">No enquiries submitted yet.</p>
          )}
        </div>

        {/* Recent Products */}
        <div className="bg-white border border-borderSoft p-6 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-borderSoft">
            <h3 className="font-display font-bold text-lg text-textDark">Catalogue Items</h3>
            <Link href="/admin/products" className="text-xs font-mono uppercase text-accentOlive hover:underline">
              Manage All &rarr;
            </Link>
          </div>

          {recentProducts.length > 0 ? (
            <div className="divide-y divide-borderSoft/60 text-xs font-mono">
              {recentProducts.map((p) => {
                const stockSum = p.variants.reduce((a, b) => a + b.stockQuantity, 0);
                return (
                  <div key={p.id} className="py-3 flex items-center justify-between gap-4">
                    <div>
                      <Link href={`/admin/products/${p.id}`} className="font-bold text-textDark hover:underline block">
                        {p.name}
                      </Link>
                      <span className="text-greySecondary block">{p.brand.name} • {p.category.name}</span>
                    </div>
                    <div className="text-right">
                      <span className="font-bold text-textDark block">₹{p.sellingPrice}</span>
                      <Link href={`/admin/products/${p.id}`} className="text-[10px] text-accentOlive hover:underline">
                        Edit ({stockSum} in stock) &rarr;
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="text-xs text-greySecondary py-6 text-center font-mono">No products in catalogue.</p>
          )}
        </div>
      </div>
    </div>
  );
}
