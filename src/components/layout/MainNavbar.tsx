'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  ChevronDown,
  ChevronRight,
  Facebook,
  Instagram,
  Menu,
  PenLine,
  Search,
  X,
  Youtube,
} from 'lucide-react';
import type { GeneralSettings } from '@/lib/data/site';
import { MAIN_NAV_ITEMS, type NavItem } from '@/lib/navigation';

interface MainNavbarProps {
  general?: GeneralSettings;
}

export function MainNavbar({ general }: MainNavbarProps) {
  const pathname = usePathname();
  const router = useRouter();

  const [sedangScroll, setSedangScroll] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openMobileMenus, setOpenMobileMenus] = useState<Record<string, boolean>>({});
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const handleScroll = () => {
      setSedangScroll(window.scrollY > 110);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  const isActivePath = (item: NavItem) => {
    if (item.href === '/') return pathname === '/';
    return pathname === item.href || pathname.startsWith(`${item.href}/`);
  };

  const toggleMobileAccordion = (key: string) => {
    setOpenMobileMenus((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleSearchSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const q = searchQuery.trim();
    if (!q) return;
    setSearchOpen(false);
    router.push(`/artikel?q=${encodeURIComponent(q)}`);
  };

  const renderDesktopMenu = (ukuranRingkas = false) => (
    <nav aria-label="Navigasi Utama" className="hidden items-center justify-center gap-0.5 xl:flex">
      {MAIN_NAV_ITEMS.map((item) => {
        const active = isActivePath(item);
        const hasChildren = Boolean(item.children?.length);

        return (
          <div key={item.href} className="group relative">
            <Link
              href={item.href}
              className={`inline-flex cursor-pointer items-center gap-1 whitespace-nowrap rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00A650] focus-visible:ring-offset-2 motion-reduce:transition-none ${
                ukuranRingkas ? 'px-2.5 py-1.5 text-[13px] font-medium' : 'px-3 py-1.5 text-sm font-medium'
              } ${
                active
                  ? 'bg-[#14532D] text-white'
                  : 'text-[#111827] hover:bg-[#F4F7F5] hover:text-[#14532D]'
              }`}
            >
              <span>{item.label}</span>
              {hasChildren && <ChevronDown className="h-3.5 w-3.5 opacity-70" aria-hidden="true" />}
            </Link>

            {hasChildren && item.children && (
              <div className="invisible absolute left-0 top-full z-50 w-64 pt-1.5 opacity-0 transition-all duration-150 group-hover:visible group-hover:opacity-100">
                <ul className="rounded-xl border border-[#E5E7EB] bg-white py-1.5 shadow-lg">
                  {item.children.map((sub) => {
                    const hasGrandchildren = Boolean(sub.children?.length);
                    return (
                      <li key={sub.href} className="group/sub relative">
                        <Link
                          href={sub.href}
                          className="flex items-center justify-between border-l-2 border-transparent px-3.5 py-2 text-sm text-[#111827] transition-colors hover:border-l-[#00A650] hover:bg-[#F4F7F5] hover:text-[#14532D]"
                        >
                          <span>{sub.label}</span>
                          {hasGrandchildren && (
                            <ChevronRight className="h-3.5 w-3.5 shrink-0 text-[#4B5563]" aria-hidden="true" />
                          )}
                        </Link>

                        {hasGrandchildren && sub.children && (
                          <div className="invisible absolute left-full top-0 z-50 w-52 pl-1.5 opacity-0 transition-all duration-150 group-hover/sub:visible group-hover/sub:opacity-100">
                            <ul className="rounded-xl border border-[#E5E7EB] bg-white py-1.5 shadow-lg">
                              {sub.children.map((grand) => (
                                <li key={grand.href}>
                                  <Link
                                    href={grand.href}
                                    className="block border-l-2 border-transparent px-3.5 py-2 text-sm text-[#111827] transition-colors hover:border-l-[#00A650] hover:bg-[#F4F7F5] hover:text-[#14532D]"
                                  >
                                    {grand.label}
                                  </Link>
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}
          </div>
        );
      })}
    </nav>
  );

  const renderSearchBar = () =>
    searchOpen && (
      <div className="border-t border-[#E5E7EB] bg-[#F4F7F5] px-4 py-3">
        <form
          onSubmit={handleSearchSubmit}
          className="mx-auto flex max-w-2xl items-center gap-2"
        >
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari kajian naskah, esai, atau berita keilmuan..."
            className="w-full rounded-lg border border-[#E5E7EB] bg-white px-3.5 py-2 text-sm text-[#111827] placeholder:text-[#4B5563] focus:border-[#14532D] focus:outline-none"
            autoFocus
          />
          <button
            type="submit"
            className="shrink-0 rounded-lg bg-[#14532D] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#0f3f22]"
          >
            Cari
          </button>
          <button
            type="button"
            onClick={() => setSearchOpen(false)}
            aria-label="Tutup pencarian"
            className="rounded-lg border border-[#E5E7EB] bg-white p-2 text-[#4B5563] hover:text-[#111827]"
          >
            <X className="h-4 w-4" />
          </button>
        </form>
      </div>
    );

  const renderMobileDrawer = () =>
    mobileOpen && (
      <div className="border-t border-[#E5E7EB] bg-white px-4 py-4 xl:hidden">
        <nav aria-label="Navigasi Mobile" className="flex flex-col gap-1">
          {MAIN_NAV_ITEMS.map((item) => {
            const active = isActivePath(item);
            const hasChildren = Boolean(item.children?.length);
            const isExpanded = Boolean(openMobileMenus[item.href]);

            return (
              <div key={item.href} className="rounded-lg">
                <div className="flex items-center justify-between gap-2">
                  <Link
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={`flex-1 rounded-lg px-3 py-2 text-sm font-medium ${
                      active
                        ? 'bg-[#14532D] text-white'
                        : 'text-[#111827] hover:bg-[#F4F7F5]'
                    }`}
                  >
                    {item.label}
                  </Link>
                  {hasChildren && (
                    <button
                      type="button"
                      onClick={() => toggleMobileAccordion(item.href)}
                      aria-label={`Submenu ${item.label}`}
                      className="rounded-lg p-2 text-[#4B5563] hover:bg-[#F4F7F5]"
                    >
                      <ChevronDown
                        className={`h-4 w-4 transition-transform ${isExpanded ? 'rotate-180' : ''}`}
                      />
                    </button>
                  )}
                </div>

                {hasChildren && isExpanded && item.children && (
                  <div className="ml-3 mt-1 space-y-1 border-l-2 border-[#D1FAE5] pl-3">
                    {item.children.map((sub) => (
                      <div key={sub.href}>
                        <Link
                          href={sub.href}
                          onClick={() => setMobileOpen(false)}
                          className="block rounded-md px-2.5 py-1.5 text-sm text-[#4B5563] hover:bg-[#F4F7F5] hover:text-[#14532D]"
                        >
                          {sub.label}
                        </Link>
                        {sub.children && (
                          <div className="ml-3 mt-0.5 space-y-0.5 border-l border-[#E5E7EB] pl-2.5">
                            {sub.children.map((grand) => (
                              <Link
                                key={grand.href}
                                href={grand.href}
                                onClick={() => setMobileOpen(false)}
                                className="block rounded-md px-2 py-1 text-xs text-[#4B5563] hover:bg-[#F4F7F5] hover:text-[#14532D]"
                              >
                                {grand.label}
                              </Link>
                            ))}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}

          <div className="mt-3 border-t border-[#E5E7EB] pt-3">
            <Link
              href="/bantuan#kirim-tulisan"
              onClick={() => setMobileOpen(false)}
              className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-[#00A650] bg-[#D1FAE5]/40 px-4 py-2 text-sm font-semibold text-[#14532D]"
            >
              <PenLine className="h-4 w-4 text-[#00A650]" aria-hidden="true" />
              <span>Kirim Tulisan</span>
            </Link>
          </div>
        </nav>
      </div>
    );

  const renderSocialIcons = () => (
    <div className="hidden items-center gap-1.5 xl:flex">
      {general?.socials.instagram && (
        <a
          href={general.socials.instagram}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Instagram Afshahuna Institute"
          className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[#4B5563] transition-colors hover:bg-[#F4F7F5] hover:text-[#14532D]"
        >
          <Instagram className="h-4 w-4" />
        </a>
      )}
      {general?.socials.facebook && (
        <a
          href={general.socials.facebook}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Facebook Afshahuna Institute"
          className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[#4B5563] transition-colors hover:bg-[#F4F7F5] hover:text-[#14532D]"
        >
          <Facebook className="h-4 w-4" />
        </a>
      )}
      {general?.socials.youtube && (
        <a
          href={general.socials.youtube}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="YouTube Afshahuna Institute"
          className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[#4B5563] transition-colors hover:bg-[#F4F7F5] hover:text-[#14532D]"
        >
          <Youtube className="h-4 w-4" />
        </a>
      )}
    </div>
  );

  return (
    <>
      {/* 1. Tampilan Awal (2 Baris: Sosmed - Logo Tulisan Tengah - Kirim Tulisan & Cari | Menu Terpusat) */}
      <header className="relative z-30 border-b border-[#E5E7EB] bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          {/* Baris Atas */}
          <div className="flex items-center justify-between gap-4 py-3 xl:grid xl:grid-cols-3">
            {/* Kiri: Ikon Sosial Media (Desktop) */}
            <div className="hidden items-center xl:flex">{renderSocialIcons()}</div>

            {/* Tengah (Desktop) / Kiri (Mobile): Logo Tulisan Afshahuna */}
            <div className="flex items-center xl:justify-center">
              <Link href="/" className="inline-flex items-center py-0.5">
                <Image
                  src="/logo_tulisan_navbar.png"
                  alt="Afshahuna Institute"
                  width={240}
                  height={72}
                  className="h-10 w-auto object-contain sm:h-12"
                  priority
                />
              </Link>
            </div>

            {/* Kanan: Kirim Tulisan + Search + Hamburger Mobile */}
            <div className="flex items-center justify-end gap-2.5">
              <Link
                href="/bantuan#kirim-tulisan"
                className="hidden cursor-pointer items-center gap-1.5 rounded-full border border-[#00A650] bg-[#F4F7F5] px-4 py-1.5 text-xs font-semibold text-[#14532D] transition-colors hover:bg-[#D1FAE5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00A650] focus-visible:ring-offset-2 motion-reduce:transition-none sm:inline-flex"
              >
                <PenLine className="h-3.5 w-3.5 text-[#00A650]" aria-hidden="true" />
                <span>Kirim Tulisan</span>
              </Link>

              <button
                type="button"
                onClick={() => setSearchOpen((prev) => !prev)}
                aria-label="Cari artikel dan esai"
                className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[#E5E7EB] text-[#111827] transition-colors hover:border-[#14532D] hover:bg-[#F4F7F5] hover:text-[#14532D] active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00A650] focus-visible:ring-offset-2 motion-reduce:transform-none motion-reduce:transition-none"
              >
                <Search className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={() => setMobileOpen((prev) => !prev)}
                aria-expanded={mobileOpen}
                aria-label={mobileOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
                className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-[#E5E7EB] text-[#111827] transition-colors hover:bg-[#F4F7F5] active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00A650] focus-visible:ring-offset-2 motion-reduce:transform-none motion-reduce:transition-none xl:hidden"
              >
                {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </button>
            </div>
          </div>

          {/* Baris Bawah Desktop: Menu Navigasi Terpusat */}
          <div className="hidden border-t border-[#E5E7EB]/70 py-2 xl:block">
            {renderDesktopMenu(false)}
          </div>
        </div>

        {!sedangScroll && renderSearchBar()}
        {!sedangScroll && renderMobileDrawer()}
      </header>

      {/* 2. Navbar Statis/Sticky Saat Scroll ke Bawah (1 Baris Ringkas: Logo Kiri - Menu Tengah - Search Kanan) */}
      <div
        className={`fixed inset-x-0 top-0 z-40 border-b-2 border-[#00A650] bg-white/95 shadow-md backdrop-blur transition-all duration-200 ${
          sedangScroll
            ? 'translate-y-0 opacity-100'
            : 'pointer-events-none -translate-y-full opacity-0'
        }`}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-2.5 sm:px-6">
          <Link href="/" className="flex shrink-0 items-center py-0.5">
            <Image
              src="/logo_tulisan_navbar.png"
              alt="Afshahuna Institute"
              width={180}
              height={54}
              className="h-8 w-auto object-contain sm:h-9"
            />
          </Link>

          {renderDesktopMenu(true)}

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setSearchOpen((prev) => !prev)}
              aria-label="Cari artikel dan esai"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#E5E7EB] text-[#111827] transition-colors hover:border-[#14532D] hover:bg-[#F4F7F5] hover:text-[#14532D]"
            >
              <Search className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-expanded={mobileOpen}
              aria-label={mobileOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#E5E7EB] text-[#111827] hover:bg-[#F4F7F5] xl:hidden"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {sedangScroll && renderSearchBar()}
        {sedangScroll && renderMobileDrawer()}
      </div>
    </>
  );
}
