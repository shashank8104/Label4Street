import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { getToken } from 'next-auth/jwt';
import { resolvedAuthSecret } from '@/lib/auth';
import { sanitizeCallbackUrl } from '@/lib/callback-url';

const ALLOWED_ROLES = new Set(['SUPER_ADMIN', 'STAFF']);

export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  // Allow the admin login page without requiring an existing session
  if (pathname === '/admin/login' || pathname.startsWith('/admin/login/')) {
    return NextResponse.next();
  }

  const token = await getToken({
    req: request,
    secret: resolvedAuthSecret,
  });

  const isAuthenticated =
    Boolean(token?.id) &&
    typeof token?.role === 'string' &&
    ALLOWED_ROLES.has(token.role);

  if (!isAuthenticated) {
    if (pathname.startsWith('/api/admin')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const loginUrl = new URL('/admin/login', request.url);
    const requestedPath = sanitizeCallbackUrl(`${pathname}${search}`);
    loginUrl.searchParams.set('callbackUrl', requestedPath);
    return NextResponse.redirect(loginUrl);
  }

  const requestHeaders = new Headers(request.headers);
  requestHeaders.set('x-admin-pathname', `${pathname}${search}`);

  return NextResponse.next({
    request: {
      headers: requestHeaders,
    },
  });
}

export const config = {
  matcher: ['/admin/:path*', '/api/admin/:path*'],
};
