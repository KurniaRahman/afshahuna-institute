import { NextRequest, NextResponse } from 'next/server';
import { ADMIN_BASE_PATH, adminPath, toInternalAdminPath } from '@/lib/auth/admin-path';
import { ADMIN_ONLY_ROLES, canAccessAdminPath } from '@/lib/auth/rbac';
import { SESSION_COOKIE_NAME, verifySessionToken } from '@/lib/auth/session';

function applyAdminSecurityHeaders(response: NextResponse): NextResponse {
  response.headers.set('X-Robots-Tag', 'noindex, nofollow, noarchive');
  response.headers.set('Cache-Control', 'no-store, no-cache, must-revalidate, private');
  response.headers.set('X-Frame-Options', 'DENY');
  response.headers.set('X-Content-Type-Options', 'nosniff');
  return response;
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Hide default /admin routes completely from public guessing (return 404)
  if (pathname === '/admin' || pathname.startsWith('/admin/')) {
    return NextResponse.rewrite(new URL('/_not-found', request.url), { status: 404 });
  }

  const isSecretAdminPath =
    pathname === ADMIN_BASE_PATH || pathname.startsWith(`${ADMIN_BASE_PATH}/`);
  const isAdminApi = pathname.startsWith('/api/admin/');

  if (!isSecretAdminPath && !isAdminApi) {
    return NextResponse.next();
  }

  // Defense against spoofed internal Next.js middleware bypass headers
  if (request.headers.has('x-middleware-subrequest')) {
    return NextResponse.json({ error: 'Permintaan tidak diizinkan.' }, { status: 403 });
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

  const internalPath = toInternalAdminPath(pathname);

  // Login page: redirect to secret admin dashboard if already authenticated
  if (internalPath === '/admin/login') {
    if (session) {
      return applyAdminSecurityHeaders(
        NextResponse.redirect(new URL(adminPath('/'), request.url))
      );
    }
    const rewriteUrl = request.nextUrl.clone();
    rewriteUrl.pathname = internalPath;
    return applyAdminSecurityHeaders(NextResponse.rewrite(rewriteUrl));
  }

  // Require valid session for all other CMS routes
  if (!session) {
    const loginUrl = new URL(adminPath('/login'), request.url);
    loginUrl.searchParams.set('next', pathname);
    return applyAdminSecurityHeaders(NextResponse.redirect(loginUrl));
  }

  // Access-denied page is viewable by any authenticated internal user
  if (internalPath === '/admin/akses-ditolak') {
    const rewriteUrl = request.nextUrl.clone();
    rewriteUrl.pathname = internalPath;
    return applyAdminSecurityHeaders(NextResponse.rewrite(rewriteUrl));
  }

  // Enforce RBAC matrix against internal path
  if (!canAccessAdminPath(session.role, internalPath)) {
    const deniedUrl = new URL(adminPath('/akses-ditolak'), request.url);
    deniedUrl.searchParams.set('from', pathname);
    return applyAdminSecurityHeaders(NextResponse.redirect(deniedUrl));
  }

  // Internally rewrite secret URL -> /admin/* App Router route
  const rewriteUrl = request.nextUrl.clone();
  rewriteUrl.pathname = internalPath;
  return applyAdminSecurityHeaders(NextResponse.rewrite(rewriteUrl));
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|uploads/|samples/).*)'],
};
