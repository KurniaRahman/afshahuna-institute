import Link from 'next/link';
import { BookOpen, Search } from 'lucide-react';
import { KartuPublikasi } from '@/components/publications/KartuPublikasi';
import type { PublicationIndexResult } from '@/lib/data/public-articles';
import type { ArticleType } from '@/lib/data/publications';

interface PublicationIndexViewProps {
  type: ArticleType;
  basePath: '/esai' | '/artikel';
  heading: string;
  subtitle: string;
  data: PublicationIndexResult;
  currentFilters: {
    q?: string;
    kategori?: string;
    tag?: string;
    penulis?: string;
  };
}

export function PublicationIndexView({
  basePath,
  heading,
  subtitle,
  data,
  currentFilters,
}: PublicationIndexViewProps) {
  const hasFilters = Boolean(
    currentFilters.q || currentFilters.kategori || currentFilters.tag || currentFilters.penulis
  );

  const buildPageHref = (targetPage: number) => {
    const sp = new URLSearchParams();
    if (currentFilters.q) sp.set('q', currentFilters.q);
    if (currentFilters.kategori) sp.set('kategori', currentFilters.kategori);
    if (currentFilters.tag) sp.set('tag', currentFilters.tag);
    if (currentFilters.penulis) sp.set('penulis', currentFilters.penulis);
    if (targetPage > 1) sp.set('page', String(targetPage));
    const qs = sp.toString();
    return qs ? `${basePath}?${qs}` : basePath;
  };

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
        {/* Search & Filter Bar */}
        <form
          method="GET"
          action={basePath}
          className="grid gap-3 rounded-xl border border-[#E5E7EB] bg-[#F4F7F5] p-4 sm:grid-cols-2 lg:grid-cols-12"
        >
          <div className="relative lg:col-span-4">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#4B5563]"
              aria-hidden="true"
            />
            <input
              type="search"
              name="q"
              defaultValue={currentFilters.q ?? ''}
              placeholder="Cari judul atau ringkasan..."
              className="w-full rounded-lg border border-[#E5E7EB] bg-white py-2 pl-9 pr-3 text-sm text-[#111827] focus:border-[#14532D] focus:outline-none"
            />
          </div>

          <div className="lg:col-span-2">
            <select
              name="kategori"
              aria-label="Filter kategori"
              defaultValue={currentFilters.kategori ?? ''}
              className="w-full rounded-lg border border-[#E5E7EB] bg-white px-3 py-2 text-sm text-[#111827]"
            >
              <option value="">Semua Kategori</option>
              {data.filterOptions.categories.map((cat) => (
                <option key={cat.id} value={cat.slug}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          <div className="lg:col-span-2">
            <select
              name="tag"
              aria-label="Filter tag"
              defaultValue={currentFilters.tag ?? ''}
              className="w-full rounded-lg border border-[#E5E7EB] bg-white px-3 py-2 text-sm text-[#111827]"
            >
              <option value="">Semua Tag</option>
              {data.filterOptions.tags.map((t) => (
                <option key={t.id} value={t.slug}>
                  #{t.name}
                </option>
              ))}
            </select>
          </div>

          <div className="lg:col-span-2">
            <select
              name="penulis"
              aria-label="Filter penulis"
              defaultValue={currentFilters.penulis ?? ''}
              className="w-full rounded-lg border border-[#E5E7EB] bg-white px-3 py-2 text-sm text-[#111827]"
            >
              <option value="">Semua Penulis</option>
              {data.filterOptions.authors.map((author) => (
                <option key={author} value={author}>
                  {author}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2 lg:col-span-2">
            <button
              type="submit"
              className="flex-1 rounded-lg bg-[#14532D] px-4 py-2 text-sm font-semibold text-white hover:bg-[#0f3f22]"
            >
              Terapkan
            </button>
            {hasFilters && (
              <Link
                href={basePath}
                className="rounded-lg border border-[#E5E7EB] bg-white px-3 py-2 text-sm font-medium text-[#4B5563] hover:bg-[#E5E7EB]/40"
              >
                Reset
              </Link>
            )}
          </div>
        </form>

        {/* Result Summary */}
        <div className="mt-6 flex items-center justify-between text-xs text-[#4B5563]">
          <p>
            Menampilkan <strong className="text-[#111827]">{data.items.length}</strong> dari{' '}
            <strong className="text-[#111827]">{data.totalCount}</strong> tulisan terbit
          </p>
          {data.totalPages > 1 && (
            <p>
              Halaman {data.page} dari {data.totalPages}
            </p>
          )}
        </div>

        {/* Grid or Empty State */}
        {data.items.length === 0 ? (
          <div className="mt-6 rounded-2xl border border-[#E5E7EB] bg-[#F4F7F5] p-12 text-center">
            <BookOpen className="mx-auto h-10 w-10 text-[#14532D]/60" aria-hidden="true" />
            <h2 className="mt-3 font-heading text-lg font-bold text-[#111827]">
              Tidak Ada Tulisan yang Cocok
            </h2>
            <p className="mx-auto mt-1 max-w-md text-sm text-[#4B5563]">
              Coba ubah kata kunci pencarian atau reset filter kategori, tag, dan penulis.
            </p>
            {hasFilters && (
              <Link
                href={basePath}
                className="mt-4 inline-flex rounded-lg bg-[#14532D] px-4 py-2 text-sm font-semibold text-white hover:bg-[#0f3f22]"
              >
                Lihat Semua {heading}
              </Link>
            )}
          </div>
        ) : (
          <div className="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {data.items.map((item) => (
              <KartuPublikasi
                key={item.id}
                href={`${basePath}/${item.slug}`}
                judul={item.title}
                ringkasan={item.excerpt}
                coverImageUrl={item.coverImageUrl}
                namaKategori={item.categoryName}
                adaPdf={item.hasPdf}
                namaPenulis={item.authorDisplayName}
                tanggalTerbit={item.publishedAt}
                estimasiBacaMenit={item.readingTimeMinutes}
                headingLevel="h2"
              />
            ))}
          </div>
        )}

        {/* Pagination */}
        {data.totalPages > 1 && (
          <nav
            aria-label="Paginasi"
            className="mt-10 flex items-center justify-center gap-2"
          >
            {data.page > 1 && (
              <Link
                href={buildPageHref(data.page - 1)}
                className="rounded-lg border border-[#E5E7EB] bg-white px-3.5 py-2 text-sm font-medium text-[#111827] hover:bg-[#F4F7F5]"
              >
                &larr; Sebelumnya
              </Link>
            )}

            {Array.from({ length: data.totalPages }, (_, i) => i + 1).map((p) => (
              <Link
                key={p}
                href={buildPageHref(p)}
                className={`rounded-lg px-3.5 py-2 text-sm font-semibold ${
                  p === data.page
                    ? 'bg-[#14532D] text-white'
                    : 'border border-[#E5E7EB] bg-white text-[#111827] hover:bg-[#F4F7F5]'
                }`}
              >
                {p}
              </Link>
            ))}

            {data.page < data.totalPages && (
              <Link
                href={buildPageHref(data.page + 1)}
                className="rounded-lg border border-[#E5E7EB] bg-white px-3.5 py-2 text-sm font-medium text-[#111827] hover:bg-[#F4F7F5]"
              >
                Berikutnya &rarr;
              </Link>
            )}
          </nav>
        )}
      </section>
    </main>
  );
}
