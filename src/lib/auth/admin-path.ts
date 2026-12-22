const RAW_ADMIN_PATH = process.env.NEXT_PUBLIC_ADMIN_PATH || '/portal-afshahuna-9x4k';

/**
 * Normalized base path for the internal CMS portal (never '/admin').
 * Configurable via NEXT_PUBLIC_ADMIN_PATH in .env / Vercel Environment Variables.
 */
export const ADMIN_BASE_PATH = RAW_ADMIN_PATH.startsWith('/')
  ? RAW_ADMIN_PATH.replace(/\/+$/, '') || '/portal-afshahuna-9x4k'
  : `/${RAW_ADMIN_PATH.replace(/\/+$/, '')}`;

/**
 * Builds an external-facing CMS URL, e.g. adminPath('/login') -> '/portal-afshahuna-9x4k/login'.
 */
export function adminPath(subPath: string = ''): string {
  if (!subPath || subPath === '/') {
    return ADMIN_BASE_PATH;
  }
  const normalizedSub = subPath.startsWith('/') ? subPath : `/${subPath}`;
  return `${ADMIN_BASE_PATH}${normalizedSub}`;
}

/**
 * Converts an incoming external CMS pathname (e.g. '/portal-afshahuna-9x4k/publikasi')
 * into its internal App Router pathname ('/admin/publikasi').
 */
export function toInternalAdminPath(externalPathname: string): string {
  if (externalPathname === ADMIN_BASE_PATH) {
    return '/admin';
  }
  if (externalPathname.startsWith(`${ADMIN_BASE_PATH}/`)) {
    return `/admin${externalPathname.slice(ADMIN_BASE_PATH.length)}`;
  }
  return externalPathname;
}
