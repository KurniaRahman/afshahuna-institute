import {
  AdminSidebarShell,
  type AdminNavIconKey,
  type AdminNavItem,
} from '@/components/admin/AdminSidebarShell';
import { adminPath } from '@/lib/auth/admin-path';
import { requireAuth } from '@/lib/auth/server';
import { canAccessAdminPath, ROLE_LABELS } from '@/lib/auth/rbac';
import { logoutAction } from '@/lib/actions/auth';

const ADMIN_NAV: Array<{
  label: string;
  href: string;
  internalHref: string;
  iconKey: AdminNavIconKey;
}> = [
  { label: 'Dashboard Ringkasan', href: adminPath('/'), internalHref: '/admin', iconKey: 'dashboard' },
  { label: 'Publikasi (Esai & Artikel)', href: adminPath('/publikasi'), internalHref: '/admin/publikasi', iconKey: 'publikasi' },
  { label: 'Program & Kelas', href: adminPath('/program'), internalHref: '/admin/program', iconKey: 'program' },
  { label: 'Layanan Proofreading', href: adminPath('/proofreading'), internalHref: '/admin/proofreading', iconKey: 'proofreading' },
  { label: 'Kategori & Tag', href: adminPath('/kategori-tag'), internalHref: '/admin/kategori-tag', iconKey: 'kategori' },
  { label: 'Pendaftar / Leads', href: adminPath('/pendaftar'), internalHref: '/admin/pendaftar', iconKey: 'pendaftar' },
  { label: 'Slot Banner Iklan', href: adminPath('/iklan'), internalHref: '/admin/iklan', iconKey: 'iklan' },
  { label: 'Halaman Statis', href: adminPath('/halaman-statis'), internalHref: '/admin/halaman-statis', iconKey: 'halamanStatis' },
  { label: 'Pengguna & RBAC', href: adminPath('/pengguna'), internalHref: '/admin/pengguna', iconKey: 'pengguna' },
  { label: 'Pengaturan Situs', href: adminPath('/pengaturan'), internalHref: '/admin/pengaturan', iconKey: 'pengaturan' },
];

export default async function AdminProtectedLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const session = await requireAuth();

  const navItems: AdminNavItem[] = ADMIN_NAV.map((item) => ({
    label: item.label,
    href: item.href,
    iconKey: item.iconKey,
    allowed: canAccessAdminPath(session.role, item.internalHref),
  }));

  return (
    <AdminSidebarShell
      userName={session.name}
      userRoleLabel={ROLE_LABELS[session.role]}
      navItems={navItems}
      onLogout={logoutAction}
    >
      {children}
    </AdminSidebarShell>
  );
}
