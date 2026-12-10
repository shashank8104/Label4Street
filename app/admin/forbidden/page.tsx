import Link from 'next/link';
import { requireAdminPage } from '@/lib/admin-auth';

export const dynamic = 'force-dynamic';

export default async function AdminForbiddenPage() {
  const admin = await requireAdminPage();

  return (
    <div className="min-h-[60vh] flex items-center justify-center px-4">
      <div className="max-w-md w-full bg-white border border-borderSoft p-8 space-y-5 text-center">
        <span className="text-xs font-mono uppercase tracking-widest text-red-700 font-semibold">
          403 • Access Denied
        </span>
        <h1 className="font-display font-extrabold text-2xl text-textDark tracking-tight">
          Insufficient Permissions
        </h1>
        <p className="text-xs text-greySecondary leading-relaxed">
          Your account (<span className="font-mono text-textDark">{admin.role}</span>) does not
          have permission to access this section. A <span className="font-mono">SUPER_ADMIN</span>{' '}
          role is required.
        </p>
        <div className="pt-2">
          <Link
            href="/admin"
            className="inline-block bg-textDark text-bgWarm hover:bg-black px-5 py-2.5 text-xs font-mono uppercase tracking-widest font-bold transition"
          >
            &larr; Back to Admin Dashboard
          </Link>
        </div>
      </div>
    </div>
  );
}
