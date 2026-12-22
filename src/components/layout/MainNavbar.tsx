'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ChevronDown, ChevronRight, Menu, X } from 'lucide-react';
import { MAIN_NAV_ITEMS, type NavItem } from '@/lib/navigation';

export function MainNavbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openMobileMenus, setOpenMobileMenus] = useState<Record<string, boolean>>({});

  const isActivePath = (item: NavItem) => {
    if (item.href === '/') return pathname === '/';
    return pathname === item.href || pathname.startsWith(`${item.href}/`);
  };

  const toggleMobileAccordion = (key: string) => {
    setOpenMobileMenus((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#E5E7EB] bg-[#FFFFFF]/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <Link href="/" className="flex shrink-0 items-center gap-2.5">
          <Image
            src="/logo_only.jpeg"
            alt="Logo Afshahuna Institute"
            width={40}
            height={40}
            className="h-10 w-10 rounded-lg border border-[#E5E7EB] object-cover"
            priority
          />
          <div className="leading-tight">
            <span className="block font-heading text-base font-bold tracking-tight text-[#14532D] sm:text-lg">
              Afshahuna Institute
            </span>
            <span className="hidden text-[11px] font-medium text-[#4B5563] sm:block">
              Studi Naskah &amp; Bahasa
            </span>
          </div>
        </Link>

        {/* Desktop Navigation (9 Menu Utama + Multi-level Flyout) */}
        <nav aria-label="Navigasi Utama" className="hidden items-center gap-1 xl:flex">
          {MAIN_NAV_ITEMS.map((item) => {
            const active = isActivePath(item);
            const hasChildren = Boolean(item.children?.length);

            return (
              <div key={item.href} className="group relative">
                <Link
                  href={item.href}
                  className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-sm font-medium transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-[#14532D] text-white'
                      : 'text-[#111827] hover:bg-[#F4F7F5] hover:text-[#14532D]'
                  }`}
                >
                  <span>{item.label}</span>
                  {hasChildren && <ChevronDown className="h-3.5 w-3.5 opacity-75" aria-hidden="true" />}
                </Link>

                {hasChildren && item.children && (
                  <div className="invisible absolute left-0 top-full z-50 w-64 pt-1.5 opacity-0 transition-all duration-150 group-hover:visible group-hover:opacity-100">
                    <ul className="rounded-xl border border-[#E5E7EB] bg-[#FFFFFF] py-1.5 shadow-lg">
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
                                <ul className="rounded-xl border border-[#E5E7EB] bg-[#FFFFFF] py-1.5 shadow-lg">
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

        {/* Mobile Menu Trigger */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-label={mobileOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
          className="inline-flex items-center justify-center rounded-lg border border-[#E5E7EB] p-2 text-[#111827] hover:bg-[#F4F7F5] xl:hidden"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Drawer / Accordion (< 1280px) */}
      {mobileOpen && (
        <div className="border-t border-[#E5E7EB] bg-[#FFFFFF] px-4 py-4 xl:hidden">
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
          </nav>
        </div>
      )}
    </header>
  );
}
