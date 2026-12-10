/**
 * Validates and sanitizes an admin post-login callback URL to prevent open redirects
 * and login redirect loops. Only relative `/admin...` paths are permitted.
 */
export function sanitizeCallbackUrl(
  rawUrl: string | null | undefined,
  fallback = '/admin'
): string {
  if (!rawUrl || typeof rawUrl !== 'string') {
    return fallback;
  }

  const trimmed = rawUrl.trim();
  if (
    !trimmed.startsWith('/admin') ||
    trimmed.startsWith('//') ||
    trimmed.startsWith('/\\') ||
    trimmed.includes('://') ||
    /[\r\n\0]/.test(trimmed)
  ) {
    return fallback;
  }

  // Prevent redirecting back to /admin/login
  const pathOnly = trimmed.split('?')[0]?.split('#')[0] || '';
  if (pathOnly === '/admin/login' || pathOnly.startsWith('/admin/login/')) {
    return fallback;
  }

  return trimmed;
}
