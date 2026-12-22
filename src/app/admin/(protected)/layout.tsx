import Link from 'next/link';
import {
  FileText,
  GraduationCap,
  LayoutDashboard,
  Lock,
  LogOut,
  Megaphone,
  MessageSquare,
  PenTool,
  Settings,
  Tags,
  Users,
  ExternalLink,
  FileCode2,
} from 'lucide-react';
import { adminPath } from '@/lib/auth/admin-path';
import { requireAuth } from '@/lib/auth/server';
import { canAccessAdminPath, ROLE_LABELS } from '@/lib/auth/rbac';
import { logoutAction } from '@/lib/actions/auth';

const ADMIN_NAV = [
  { label: 'Dashboard Ringkasan', href: adminPath('/'), internalHref: '/admin', icon: LayoutDashboard },
  { label: 'Publikasi (Esai & Artikel)', href: adminPath('/publikasi'), internalHref: '/admin/publikasi', icon: FileText },
  { label: 'Program & Kelas', href: adminPath('/program'), internalHref: '/admin/program', icon: GraduationCap },
  { label: 'Layanan Proofreading', href: adminPath('/proofreading'), internalHref: '/admin/proofreading', icon: PenTool },
  { label: 'Kategori & Tag', href: adminPath('/kategori-tag'), internalHref: '/admin/kategori-tag', icon: Tags },
  { label: 'Pendaftar / Leads', href: adminPath('/pendaftar'), internalHref: '/admin/pendaftar', icon: MessageSquare },
  { label: 'Slot Banner Iklan', href: adminPath('/iklan'), internalHref: '/admin/iklan', icon: Megaphone, adminOnly: true },
  { label: 'Halaman Statis', href: adminPath('/halaman-statis'), internalHref: '/admin/halaman-statis', icon: FileCode2, adminOnly: true },
  { label: 'Pengguna & RBAC', href: adminPath('/pengguna'), internalHref: '/admin/pengguna', icon: Users, adminOnly: true },
  { label: 'Pengaturan Situs', href: adminPath('/pengaturan'), internalHref: '/admin/pengaturan', icon: Settings, adminOnly: true },
];

export default async function AdminProtectedLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const session = await requireAuth();

  return (
    <div className="min-h-screen bg-[#F4F7F5] text-[#111827]">
      <div className="border-b border-[#E5E7EB] bg-[#14532D] px-4 py-3 text-white sm:px-6">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="rounded-md bg-[#00A650] px-2.5 py-0.5 text-xs font-bold uppercase tracking-wider text-white">
              CMS
            </span>
            <span className="font-heading text-base font-bold">
              Afshahuna Institute Admin
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="hidden text-right text-xs sm:block">
              <p className="font-semibold text-white">{session.name}</p>
              <p className="text-[#D1FAE5]">{ROLE_LABELS[session.role]}</p>
            </div>

            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/25 px-3 py-1.5 text-xs font-semibold text-white hover:bg-white/10"
            >
              <span>Situs Publik</span>
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>

            <form action={logoutAction}>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#DC2626] px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#b91c1c]"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Keluar</span>
              </button>
            </form>
          </div>
        </div>
      </div>

      <div className="mx-auto grid max-w-7xl gap-6 px-4 py-6 sm:px-6 lg:grid-cols-12">
        <aside className="lg:col-span-3">
          <nav
            aria-label="Navigasi CMS"
            className="rounded-xl border border-[#E5E7EB] bg-white p-3 shadow-sm"
          >
            <div className="mb-3 rounded-lg bg-[#F4F7F5] px-3 py-2 text-xs sm:hidden">
              <p className="font-semibold text-[#111827]">{session.name}</p>
              <p className="text-[#4B5563]">{ROLE_LABELS[session.role]}</p>
            </div>

            <ul className="space-y-1">
              {ADMIN_NAV.map((item) => {
                const Icon = item.icon;
                const allowed = canAccessAdminPath(session.role, item.internalHref);
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className={`flex items-center justify-between gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                        allowed
                          ? 'text-[#111827] hover:bg-[#F4F7F5] hover:text-[#14532D]'
                          : 'text-[#4B5563]/70 hover:bg-[#DC2626]/5 hover:text-[#DC2626]'
                      }`}
                    >
                      <span className="flex items-center gap-2.5">
                        <Icon
                          className={`h-4 w-4 ${allowed ? 'text-[#14532D]' : 'text-[#4B5563]/60'}`}
                          aria-hidden="true"
                        />
                        <span>{item.label}</span>
                      </span>
                      {!allowed && (
                        <Lock
                          className="h-3.5 w-3.5 shrink-0 text-[#DC2626]/70"
                          aria-label="Akses terbatas"
                        />
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
        </aside>

        <main className="lg:col-span-9">{children}</main>
      </div>
    </div>
  );
}
