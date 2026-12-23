'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  ExternalLink,
  FileCode2,
  FileText,
  GraduationCap,
  LayoutDashboard,
  Lock,
  LogOut,
  Megaphone,
  Menu,
  MessageSquare,
  PenTool,
  Settings,
  Tags,
  Users,
  X,
} from 'lucide-react';
import { adminPath } from '@/lib/auth/admin-path';

export type AdminNavIconKey =
  | 'dashboard'
  | 'publikasi'
  | 'program'
  | 'proofreading'
  | 'kategori'
  | 'pendaftar'
  | 'iklan'
  | 'halamanStatis'
  | 'pengguna'
  | 'pengaturan';

export interface AdminNavItem {
  label: string;
  href: string;
  iconKey: AdminNavIconKey;
  allowed: boolean;
}

interface AdminSidebarShellProps {
  userName: string;
  userRoleLabel: string;
  navItems: AdminNavItem[];
  onLogout: () => Promise<void>;
  children: React.ReactNode;
}

const ICON_MAP = {
  dashboard: LayoutDashboard,
  publikasi: FileText,
  program: GraduationCap,
  proofreading: PenTool,
  kategori: Tags,
  pendaftar: MessageSquare,
  iklan: Megaphone,
  halamanStatis: FileCode2,
  pengguna: Users,
  pengaturan: Settings,
} satisfies Record<AdminNavIconKey, React.ComponentType<{ className?: string }>>;

export function AdminSidebarShell({
  userName,
  userRoleLabel,
  navItems,
  onLogout,
  children,
}: AdminSidebarShellProps) {
  const pathname = usePathname();
  const [drawerTerbuka, setDrawerTerbuka] = useState(false);

  const dashboardHref = adminPath('/');

  useEffect(() => {
    setDrawerTerbuka(false);
  }, [pathname]);

  useEffect(() => {
    if (!drawerTerbuka) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setDrawerTerbuka(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [drawerTerbuka]);

  const isItemAktif = (href: string) => {
    if (href === dashboardHref) {
      return pathname === dashboardHref;
    }
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const renderDaftarMenu = () => (
    <ul className="space-y-1">
      {navItems.map((item) => {
        const Icon = ICON_MAP[item.iconKey];
        const aktif = isItemAktif(item.href);

        return (
          <li key={item.href}>
            <Link
              href={item.href}
              onClick={() => setDrawerTerbuka(false)}
              className={`flex items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
                aktif
                  ? 'bg-[#14532D] text-white shadow-xs'
                  : item.allowed
                    ? 'text-[#111827] hover:bg-[#F4F7F5] hover:text-[#14532D]'
                    : 'text-[#4B5563]/70 hover:bg-[#DC2626]/5 hover:text-[#DC2626]'
              }`}
            >
              <span className="flex items-center gap-2.5">
                <Icon
                  className={`h-4 w-4 shrink-0 ${
                    aktif
                      ? 'text-[#D1FAE5]'
                      : item.allowed
                        ? 'text-[#14532D]'
                        : 'text-[#4B5563]/60'
                  }`}
                  aria-hidden="true"
                />
                <span>{item.label}</span>
              </span>
              {!item.allowed && (
                <Lock
                  className={`h-3.5 w-3.5 shrink-0 ${
                    aktif ? 'text-white/80' : 'text-[#DC2626]/70'
                  }`}
                  aria-label="Akses terbatas"
                />
              )}
            </Link>
          </li>
        );
      })}
    </ul>
  );

  return (
    <div className="min-h-screen bg-[#F4F7F5] text-[#111827] lg:flex">
      {/* Sidebar Desktop */}
      <aside className="hidden w-72 shrink-0 flex-col border-r border-[#E5E7EB] bg-white lg:sticky lg:top-0 lg:flex lg:h-screen">
        <div className="flex items-center gap-2.5 border-b border-[#E5E7EB] bg-[#14532D] px-5 py-4 text-white">
          <span className="rounded-md bg-[#00A650] px-2.5 py-0.5 text-xs font-bold uppercase tracking-wider text-white">
            CMS
          </span>
          <span className="font-heading text-base font-bold tracking-tight">
            Afshahuna Institute
          </span>
        </div>

        <nav aria-label="Navigasi CMS" className="flex-1 overflow-y-auto p-3.5">
          {renderDaftarMenu()}
        </nav>

        <div className="space-y-3 border-t border-[#E5E7EB] bg-[#F4F7F5]/70 p-4">
          <div className="rounded-xl border border-[#E5E7EB] bg-white px-3.5 py-2.5 text-xs">
            <p className="truncate font-semibold text-[#111827]">{userName}</p>
            <p className="text-[#4B5563]">{userRoleLabel}</p>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <Link
              href="/"
              className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#E5E7EB] bg-white px-2.5 py-2 text-xs font-semibold text-[#111827] transition-colors hover:bg-[#F4F7F5]"
            >
              <span>Situs Publik</span>
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>

            <form action={onLogout}>
              <button
                type="submit"
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-[#DC2626] px-2.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#b91c1c]"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Keluar</span>
              </button>
            </form>
          </div>
        </div>
      </aside>

      {/* Backdrop & Drawer Mobile */}
      {drawerTerbuka && (
        <div
          className="fixed inset-0 z-50 bg-[#111827]/55 backdrop-blur-xs lg:hidden"
          onClick={() => setDrawerTerbuka(false)}
          aria-hidden="true"
        />
      )}

      <aside
        aria-label="Menu CMS Mobile"
        className={`fixed inset-y-0 left-0 z-50 flex w-72 max-w-[85vw] flex-col border-r border-[#E5E7EB] bg-white shadow-2xl transition-transform duration-200 ease-out lg:hidden ${
          drawerTerbuka ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between border-b border-[#E5E7EB] bg-[#14532D] px-4 py-3.5 text-white">
          <div className="flex items-center gap-2.5">
            <span className="rounded-md bg-[#00A650] px-2 py-0.5 text-[11px] font-bold uppercase tracking-wider text-white">
              CMS
            </span>
            <span className="font-heading text-sm font-bold">Afshahuna Institute</span>
          </div>

          <button
            type="button"
            onClick={() => setDrawerTerbuka(false)}
            aria-label="Tutup menu CMS"
            className="rounded-lg p-1.5 text-white/85 transition-colors hover:bg-white/15 hover:text-white"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="border-b border-[#E5E7EB] bg-[#F4F7F5] px-4 py-3 text-xs">
          <p className="font-semibold text-[#111827]">{userName}</p>
          <p className="text-[#4B5563]">{userRoleLabel}</p>
        </div>

        <nav aria-label="Navigasi CMS Mobile" className="flex-1 overflow-y-auto p-3.5">
          {renderDaftarMenu()}
        </nav>

        <div className="grid grid-cols-2 gap-2 border-t border-[#E5E7EB] bg-[#F4F7F5]/70 p-3.5">
          <Link
            href="/"
            onClick={() => setDrawerTerbuka(false)}
            className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#E5E7EB] bg-white px-2.5 py-2 text-xs font-semibold text-[#111827] hover:bg-[#F4F7F5]"
          >
            <span>Situs Publik</span>
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>

          <form action={onLogout}>
            <button
              type="submit"
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-[#DC2626] px-2.5 py-2 text-xs font-semibold text-white hover:bg-[#b91c1c]"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Keluar</span>
            </button>
          </form>
        </div>
      </aside>

      {/* Area Konten Utama + Topbar Mobile */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-[#E5E7EB] bg-[#14532D] px-4 py-3 text-white shadow-xs lg:hidden">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setDrawerTerbuka(true)}
              aria-label="Buka menu CMS"
              aria-expanded={drawerTerbuka}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/20 bg-white/10 text-white transition-colors hover:bg-white/20"
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>
            <div className="flex items-center gap-2">
              <span className="rounded bg-[#00A650] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
                CMS
              </span>
              <span className="font-heading text-sm font-bold">Afshahuna Admin</span>
            </div>
          </div>

          <Link
            href="/"
            className="inline-flex items-center gap-1 rounded-lg border border-white/25 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-white/10"
          >
            <span>Publik</span>
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 p-4 sm:p-6 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}
