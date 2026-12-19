import Link from 'next/link';
import {
  FileText,
  GraduationCap,
  LayoutDashboard,
  Megaphone,
  MessageSquare,
  Settings,
  Tags,
  Users,
  ExternalLink,
} from 'lucide-react';

const ADMIN_NAV = [
  { label: 'Dashboard Ringkasan', href: '/admin', icon: LayoutDashboard },
  { label: 'Publikasi (Esai & Artikel)', href: '/admin/publikasi', icon: FileText },
  { label: 'Program & Kelas', href: '/admin/program', icon: GraduationCap },
  { label: 'Kategori & Tag', href: '/admin/kategori-tag', icon: Tags },
  { label: 'Pendaftar / Leads', href: '/admin/pendaftar', icon: MessageSquare },
  { label: 'Slot Banner Iklan', href: '/admin/iklan', icon: Megaphone },
  { label: 'Pengguna & RBAC', href: '/admin/pengguna', icon: Users },
  { label: 'Pengaturan Situs', href: '/admin/pengaturan', icon: Settings },
];

export default function AdminLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="min-h-screen bg-[#F4F7F5] text-[#111827]">
      <div className="border-b border-[#E5E7EB] bg-[#14532D] px-4 py-3 text-white sm:px-6">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="rounded-md bg-[#00A650] px-2.5 py-0.5 text-xs font-bold uppercase tracking-wider text-white">
              CMS
            </span>
            <span className="font-heading text-base font-bold">
              Afsahuna Institute Admin
            </span>
          </div>

          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/25 px-3 py-1.5 text-xs font-semibold text-white hover:bg-white/10"
          >
            <span>Lihat Situs Publik</span>
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>

      <div className="mx-auto grid max-w-7xl gap-6 px-4 py-6 sm:px-6 lg:grid-cols-12">
        <aside className="lg:col-span-3">
          <nav
            aria-label="Navigasi CMS"
            className="rounded-xl border border-[#E5E7EB] bg-white p-3 shadow-sm"
          >
            <ul className="space-y-1">
              {ADMIN_NAV.map((item) => {
                const Icon = item.icon;
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-[#111827] transition-colors hover:bg-[#F4F7F5] hover:text-[#14532D]"
                    >
                      <Icon className="h-4 w-4 text-[#14532D]" aria-hidden="true" />
                      <span>{item.label}</span>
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
