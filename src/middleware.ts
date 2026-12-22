import { NextRequest, NextResponse } from 'next/server';
import { SESSION_COOKIE_NAME, verifySessionToken } from '@/lib/auth/session';
import { ADMIN_ONLY_ROLES, canAccessAdminPath } from '@/lib/auth/rbac';

function applyAdminSecurityHeaders(response: NextResponse): NextResponse {
  response.headers.set('X-Robots-Tag', 'noindex, nofollow, noarchive');
  response.headers.set('Cache-Control', 'no-store, no-cache, must-revalidate, private');
  response.headers.set('X-Frame-Options', 'DENY');
  response.headers.set('X-Content-Type-Options', 'nosniff');
  return response;
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const isAdminPage = pathname === '/admin' || pathname.startsWith('/admin/');
  const isAdminApi = pathname.startsWith('/api/admin/');

  if (!isAdminPage && !isAdminApi) {
    return NextResponse.next();
  }

  // Defense against spoofed internal Next.js middleware bypass headers
  if (request.headers.has('x-middleware-subrequest')) {
    return NextResponse.json(
      { error: 'Permintaan tidak diizinkan.' },
      { status: 403 }
    );
  }

  const token = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  const session = token ? await verifySessionToken(token) : null;

  // Protect /api/admin/* endpoints
  if (isAdminApi) {
    if (!session) {
      return applyAdminSecurityHeaders(
        NextResponse.json({ error: 'Autentikasi diperlukan.' }, { status: 401 })
      );
    }
    // Admin-only API endpoints if added under /api/admin/settings or /api/admin/ads
    if (
      (pathname.startsWith('/api/admin/settings') ||
        pathname.startsWith('/api/admin/ads') ||
        pathname.startsWith('/api/admin/users')) &&
      !ADMIN_ONLY_ROLES.includes(session.role)
    ) {
      return applyAdminSecurityHeaders(
        NextResponse.json({ error: 'Akses ditolak (RBAC).' }, { status: 403 })
      );
    }
    return applyAdminSecurityHeaders(NextResponse.next());
  }

  // Login page: redirect to /admin if already authenticated
  if (pathname === '/admin/login') {
    if (session) {
      return applyAdminSecurityHeaders(NextResponse.redirect(new URL('/admin', request.url)));
    }
    return applyAdminSecurityHeaders(NextResponse.next());
  }

  // Require valid session for all other /admin/* routes
  if (!session) {
    const loginUrl = new URL('/admin/login', request.url);
    loginUrl.searchParams.set('next', pathname);
    return applyAdminSecurityHeaders(NextResponse.redirect(loginUrl));
  }

  // Access-denied page is viewable by any authenticated internal user
  if (pathname === '/admin/akses-ditolak') {
    return applyAdminSecurityHeaders(NextResponse.next());
  }

  // Enforce RBAC matrix
  if (!canAccessAdminPath(session.role, pathname)) {
    const deniedUrl = new URL('/admin/akses-ditolak', request.url);
    deniedUrl.searchParams.set('from', pathname);
    return applyAdminSecurityHeaders(NextResponse.redirect(deniedUrl));
  }

  return applyAdminSecurityHeaders(NextResponse.next());
}

export const config = {
  matcher: ['/admin', '/admin/:path*', '/api/admin/:path*'],
};
