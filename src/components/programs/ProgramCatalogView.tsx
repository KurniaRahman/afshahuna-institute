'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Filter, GraduationCap, RotateCcw, Search, SlidersHorizontal, X } from 'lucide-react';
import { ProgramCard } from '@/components/home/ProgramCard';
import type { DeliveryMode } from '@/lib/data/programs';
import type { ProgramCatalogResult, ProgramSortOption } from '@/lib/data/public-programs';

interface ProgramCatalogViewProps {
  basePath: '/katalog-kelas' | '/kelas-intensif';
  heading: string;
  subtitle: string;
  data: ProgramCatalogResult;
  currentFilters: {
    kategori?: string;
    mode?: DeliveryMode;
    q?: string;
    sort: ProgramSortOption;
  };
}

export function ProgramCatalogView({
  basePath,
  heading,
  subtitle,
  data,
  currentFilters,
}: ProgramCatalogViewProps) {
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  const hasFilters = Boolean(
    currentFilters.kategori || currentFilters.mode || currentFilters.q
  );

  const buildFilterUrl = (overrides: {
    kategori?: string | null;
    mode?: DeliveryMode | null;
    q?: string | null;
    sort?: ProgramSortOption;
  }) => {
    const sp = new URLSearchParams();
    const nextKategori =
      overrides.kategori !== undefined ? overrides.kategori : currentFilters.kategori;
    const nextMode = overrides.mode !== undefined ? overrides.mode : currentFilters.mode;
    const nextQ = overrides.q !== undefined ? overrides.q : currentFilters.q;
    const nextSort = overrides.sort !== undefined ? overrides.sort : currentFilters.sort;

    if (nextKategori) sp.set('kategori', nextKategori);
    if (nextMode) sp.set('mode', nextMode);
    if (nextQ) sp.set('q', nextQ);
    if (nextSort && nextSort !== 'terbaru') sp.set('sort', nextSort);

    const qs = sp.toString();
    return qs ? `${basePath}?${qs}` : basePath;
  };

  const renderFilterSidebarContent = () => (
    <div className="space-y-6">
      {/* Search inside catalog */}
      <div>
        <h2 className="rounded-t-lg bg-[#14532D] px-4 py-2.5 font-heading text-xs font-bold uppercase tracking-wider text-white">
          Cari Program
        </h2>
        <form
          method="GET"
          action={basePath}
          className="rounded-b-lg border border-t-0 border-[#E5E7EB] bg-white p-3"
        >
          {currentFilters.kategori && (
            <input type="hidden" name="kategori" value={currentFilters.kategori} />
          )}
          {currentFilters.mode && <input type="hidden" name="mode" value={currentFilters.mode} />}
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Search
                className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#4B5563]"
                aria-hidden="true"
              />
              <input
                type="search"
                name="q"
                defaultValue={currentFilters.q ?? ''}
                placeholder="Nama kelas / pengajar..."
                className="w-full rounded-lg border border-[#E5E7EB] py-1.5 pl-8 pr-2 text-xs text-[#111827] focus:border-[#14532D] focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="rounded-lg bg-[#14532D] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#0f3f22]"
            >
              Cari
            </button>
          </div>
        </form>
      </div>

      {/* Category Filter */}
      <div>
        <h2 className="rounded-t-lg bg-[#14532D] px-4 py-2.5 font-heading text-xs font-bold uppercase tracking-wider text-white">
          Kategori Program
        </h2>
        <ul className="divide-y divide-[#E5E7EB] rounded-b-lg border border-t-0 border-[#E5E7EB] bg-white text-sm">
          <li>
            <Link
              href={buildFilterUrl({ kategori: null })}
              onClick={() => setMobileFilterOpen(false)}
              className={`flex items-center justify-between px-4 py-2.5 transition-colors ${
                !currentFilters.kategori
                  ? 'bg-[#D1FAE5] font-semibold text-[#14532D]'
                  : 'text-[#111827] hover:bg-[#F4F7F5]'
              }`}
            >
              <span>Semua Kategori</span>
            </Link>
          </li>
          {data.categories.map((cat) => {
            const active = currentFilters.kategori === cat.slug;
            return (
              <li key={cat.id}>
                <Link
                  href={buildFilterUrl({ kategori: cat.slug })}
                  onClick={() => setMobileFilterOpen(false)}
                  style={{ paddingLeft: `${16 + (cat.depth - 1) * 14}px` }}
                  className={`flex items-center gap-1.5 py-2.5 pr-4 transition-colors ${
                    active
                      ? 'bg-[#D1FAE5] font-semibold text-[#14532D]'
                      : 'text-[#111827] hover:bg-[#F4F7F5]'
                  }`}
                >
                  {cat.depth > 1 && <span className="text-xs text-[#4B5563]">└</span>}
                  <span>{cat.name}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>

      {/* Delivery Mode Filter */}
      <div>
        <h2 className="rounded-t-lg bg-[#14532D] px-4 py-2.5 font-heading text-xs font-bold uppercase tracking-wider text-white">
          Metode Pelaksanaan
        </h2>
        <div className="space-y-2 rounded-b-lg border border-t-0 border-[#E5E7EB] bg-white p-3 text-sm">
          {[
            { label: 'Semua Metode', value: null },
            { label: 'Online (Daring)', value: 'online' as const, badge: '#00A650' },
            { label: 'Offline (Tatap Muka)', value: 'offline' as const, badge: '#D97706' },
            { label: 'Hybrid (Online & Offline)', value: 'hybrid' as const, badge: '#14532D' },
          ].map((opt) => {
            const active = (currentFilters.mode ?? null) === opt.value;
            return (
              <Link
                key={opt.label}
                href={buildFilterUrl({ mode: opt.value })}
                onClick={() => setMobileFilterOpen(false)}
                className={`flex items-center justify-between rounded-lg border px-3 py-2 text-xs font-medium transition-colors ${
                  active
                    ? 'border-[#14532D] bg-[#D1FAE5] font-semibold text-[#14532D]'
                    : 'border-[#E5E7EB] text-[#111827] hover:bg-[#F4F7F5]'
                }`}
              >
                <span>{opt.label}</span>
                {opt.badge && (
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: opt.badge }}
                    aria-hidden="true"
                  />
                )}
              </Link>
            );
          })}
        </div>
      </div>

      {hasFilters && (
        <Link
          href={basePath}
          onClick={() => setMobileFilterOpen(false)}
          className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-[#E5E7EB] bg-white px-4 py-2.5 text-xs font-semibold text-[#4B5563] hover:bg-[#F4F7F5] hover:text-[#111827]"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Reset Semua Filter</span>
        </Link>
      )}
    </div>
  );

  return (
    <main className="pb-16">
      <section className="border-b border-[#E5E7EB] bg-[#F4F7F5] py-8">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <nav aria-label="Breadcrumb" className="text-xs text-[#4B5563]">
            <Link href="/" className="hover:text-[#14532D] hover:underline">
              Beranda
            </Link>
            <span className="mx-2">/</span>
            <span className="font-semibold text-[#14532D]">{heading}</span>
          </nav>

          <h1 className="mt-2 font-heading text-2xl font-bold text-[#111827] sm:text-3xl">{heading}</h1>
          <p className="mt-1.5 max-w-2xl text-xs text-[#4B5563] sm:text-sm">{subtitle}</p>
        </div>
      </section>

      <section className="mx-auto mt-8 max-w-7xl px-4 sm:px-6">
        {/* Mobile Filter Trigger */}
        <div className="mb-4 flex items-center justify-between gap-3 lg:hidden">
          <button
            type="button"
            onClick={() => setMobileFilterOpen(true)}
            className="inline-flex items-center gap-2 rounded-lg border border-[#14532D] bg-white px-4 py-2 text-sm font-semibold text-[#14532D]"
          >
            <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
            <span>Filter Kategori &amp; Metode</span>
          </button>

          <span className="text-xs text-[#4B5563]">{data.totalCount} program</span>
        </div>

        {/* Mobile Drawer */}
        {mobileFilterOpen && (
          <div className="fixed inset-0 z-50 flex lg:hidden">
            <div
              className="fixed inset-0 bg-black/40"
              onClick={() => setMobileFilterOpen(false)}
              aria-hidden="true"
            />
            <div className="relative z-10 h-full w-80 max-w-full overflow-y-auto bg-[#F4F7F5] p-4 shadow-xl">
              <div className="mb-4 flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 font-heading text-sm font-bold text-[#14532D]">
                  <Filter className="h-4 w-4" />
                  Filter Program
                </span>
                <button
                  type="button"
                  onClick={() => setMobileFilterOpen(false)}
                  aria-label="Tutup filter"
                  className="rounded-lg border border-[#E5E7EB] bg-white p-1.5 text-[#111827]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              {renderFilterSidebarContent()}
            </div>
          </div>
        )}

        <div className="grid gap-8 lg:grid-cols-12">
          {/* Desktop Sidebar Filter (3 cols) */}
          <aside className="hidden lg:col-span-3 lg:block">
            {renderFilterSidebarContent()}
          </aside>

          {/* Program Grid (9 cols) */}
          <div className="lg:col-span-9">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E5E7EB] bg-[#F4F7F5] px-4 py-3">
              <p className="text-sm text-[#4B5563]">
                Menampilkan <strong className="text-[#111827]">{data.totalCount}</strong> program
                {currentFilters.mode && (
                  <span>
                    {' '}
                    • Metode:{' '}
                    <strong className="uppercase text-[#14532D]">{currentFilters.mode}</strong>
                  </span>
                )}
              </p>

              <div className="flex items-center gap-2 text-xs">
                <span className="font-medium text-[#4B5563]">Urutkan:</span>
                {[
                  { label: 'Terbaru', value: 'terbaru' as const },
                  { label: 'Termurah', value: 'termurah' as const },
                  { label: 'Tertinggi', value: 'termahal' as const },
                ].map((opt) => (
                  <Link
                    key={opt.value}
                    href={buildFilterUrl({ sort: opt.value })}
                    className={`rounded-md px-2.5 py-1 font-semibold transition-colors ${
                      currentFilters.sort === opt.value
                        ? 'bg-[#14532D] text-white'
                        : 'bg-white text-[#111827] hover:bg-[#D1FAE5]'
                    }`}
                  >
                    {opt.label}
                  </Link>
                ))}
              </div>
            </div>

            {data.items.length === 0 ? (
              <div className="rounded-2xl border border-[#E5E7EB] bg-[#F4F7F5] p-12 text-center">
                <GraduationCap className="mx-auto h-10 w-10 text-[#14532D]/60" aria-hidden="true" />
                <h2 className="mt-3 font-heading text-lg font-bold text-[#111827]">
                  Belum Ada Program yang Cocok
                </h2>
                <p className="mx-auto mt-1 max-w-md text-sm text-[#4B5563]">
                  Silakan ubah pilihan kategori atau metode pelaksanaan (Online / Offline / Hybrid).
                </p>
                {hasFilters && (
                  <Link
                    href={basePath}
                    className="mt-4 inline-flex rounded-lg bg-[#14532D] px-4 py-2 text-sm font-semibold text-white hover:bg-[#0f3f22]"
                  >
                    Tampilkan Semua Program
                  </Link>
                )}
              </div>
            ) : (
              <div className="grid gap-6 md:grid-cols-2">
                {data.items.map((program) => (
                  <ProgramCard key={program.id} program={program} />
                ))}
              </div>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}
