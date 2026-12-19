export type UserRole = 'developer' | 'super_admin' | 'redaktur';

export const ALL_INTERNAL_ROLES: UserRole[] = ['developer', 'super_admin', 'redaktur'];
export const ADMIN_ONLY_ROLES: UserRole[] = ['developer', 'super_admin'];

export const ROLE_LABELS: Record<UserRole, string> = {
  developer: 'Developer',
  super_admin: 'Super Admin',
  redaktur: 'Redaktur / Editor',
};

export interface AdminRouteRule {
  prefix: string;
  allowedRoles: UserRole[];
  label: string;
}

export const ADMIN_ROUTE_RULES: AdminRouteRule[] = [
  { prefix: '/admin/iklan', allowedRoles: ADMIN_ONLY_ROLES, label: 'Slot Banner Iklan' },
  { prefix: '/admin/halaman-statis', allowedRoles: ADMIN_ONLY_ROLES, label: 'Halaman Statis' },
  { prefix: '/admin/pengguna', allowedRoles: ADMIN_ONLY_ROLES, label: 'Manajemen Pengguna & RBAC' },
  { prefix: '/admin/pengaturan', allowedRoles: ADMIN_ONLY_ROLES, label: 'Pengaturan Situs' },
  { prefix: '/admin/publikasi', allowedRoles: ALL_INTERNAL_ROLES, label: 'Publikasi (Esai & Artikel)' },
  { prefix: '/admin/program', allowedRoles: ALL_INTERNAL_ROLES, label: 'Program & Kelas' },
  { prefix: '/admin/proofreading', allowedRoles: ALL_INTERNAL_ROLES, label: 'Layanan Proofreading' },
  { prefix: '/admin/kategori-tag', allowedRoles: ALL_INTERNAL_ROLES, label: 'Kategori & Tag' },
  { prefix: '/admin/pendaftar', allowedRoles: ALL_INTERNAL_ROLES, label: 'Pendaftar / Leads' },
  { prefix: '/admin', allowedRoles: ALL_INTERNAL_ROLES, label: 'Dashboard Ringkasan' },
];

export function hasRole(role: UserRole, allowedRoles: UserRole[]): boolean {
  return allowedRoles.includes(role);
}

export function getAdminRouteRule(pathname: string): AdminRouteRule | null {
  for (const rule of ADMIN_ROUTE_RULES) {
    if (pathname === rule.prefix || pathname.startsWith(`${rule.prefix}/`)) {
      return rule;
    }
  }
  return null;
}

export function canAccessAdminPath(role: UserRole, pathname: string): boolean {
  const rule = getAdminRouteRule(pathname);
  if (!rule) return true;
  return hasRole(role, rule.allowedRoles);
}
