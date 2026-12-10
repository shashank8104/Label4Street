import { NextResponse } from 'next/server';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { getServerSession } from 'next-auth';
import type { AdminRole } from '@prisma/client';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { sanitizeCallbackUrl } from '@/lib/callback-url';

export interface AuthenticatedAdmin {
  id: number;
  email: string;
  role: AdminRole;
}

type AdminCheckResult =
  | { ok: true; admin: AuthenticatedAdmin }
  | { ok: false; response: NextResponse };

/**
 * Verifies NextAuth session, confirms the admin account is still active in PostgreSQL,
 * and enforces optional role-based access control.
 */
export async function requireAdminSession(
  allowedRoles?: AdminRole[]
): Promise<AdminCheckResult> {
  const session = await getServerSession(authOptions);
  const rawId = (session?.user as { id?: string } | undefined)?.id;
  const adminId = rawId ? Number(rawId) : NaN;

  if (!session || !session.user || !Number.isInteger(adminId) || adminId <= 0) {
    return {
      ok: false,
      response: NextResponse.json({ error: 'Unauthorized' }, { status: 401 }),
    };
  }

  const admin = await prisma.adminUser.findUnique({
    where: { id: adminId },
    select: { id: true, email: true, role: true, active: true },
  });

  if (!admin || !admin.active) {
    return {
      ok: false,
      response: NextResponse.json({ error: 'Unauthorized' }, { status: 401 }),
    };
  }

  if (allowedRoles && !allowedRoles.includes(admin.role)) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: 'Forbidden: insufficient permissions' },
        { status: 403 }
      ),
    };
  }

  return {
    ok: true,
    admin: { id: admin.id, email: admin.email, role: admin.role },
  };
}

/**
 * Server Component guard for `/admin/*` pages.
 * Verifies NextAuth session + active DB account + role authorization,
 * preserving a validated `callbackUrl` when redirecting to `/admin/login`.
 */
export async function requireAdminPage(options?: {
  allowedRoles?: AdminRole[];
  callbackPath?: string;
}): Promise<AuthenticatedAdmin> {
  const headerList = await headers();
  const headerPath = headerList.get('x-admin-pathname');
  const callbackUrl = sanitizeCallbackUrl(options?.callbackPath || headerPath);
  const loginTarget = `/admin/login?callbackUrl=${encodeURIComponent(callbackUrl)}`;

  const session = await getServerSession(authOptions);
  const rawId = (session?.user as { id?: string } | undefined)?.id;
  const adminId = rawId ? Number(rawId) : NaN;

  if (!session || !session.user || !Number.isInteger(adminId) || adminId <= 0) {
    redirect(loginTarget);
  }

  const admin = await prisma.adminUser.findUnique({
    where: { id: adminId },
    select: { id: true, email: true, role: true, active: true },
  });

  if (!admin || !admin.active) {
    redirect(loginTarget);
  }

  if (options?.allowedRoles && !options.allowedRoles.includes(admin.role)) {
    redirect('/admin/forbidden');
  }

  return { id: admin.id, email: admin.email, role: admin.role };
}
