import Image from 'next/image';
import Link from 'next/link';
import {
  BookOpen,
  Calendar,
  Clock,
  Download,
  Flame,
  GraduationCap,
  MapPin,
  User,
} from 'lucide-react';
import { ShareButtons } from '@/components/publications/ShareButtons';
import { AdBannerSlot } from '@/components/home/AdBannerSlot';
import type { PublicArticleDetail } from '@/lib/data/public-articles';
import { formatRupiah } from '@/lib/navigation';

interface PublicationDetailViewProps {
  article: PublicArticleDetail;
  siteUrl: string;
}

export function PublicationDetailView({ article, siteUrl }: PublicationDetailViewProps) {
  const basePath = article.type === 'esai' ? '/esai' : '/artikel';
  const canonicalUrl = `${siteUrl}${basePath}/${article.slug}`;
  const authorDisplay = article.guestAuthorName || article.authorName;

  const formatDate = (isoOrDate: string) =>
    new Intl.DateTimeFormat('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(new Date(isoOrDate));

  return (
    <main className="pb-16 pt-6">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <nav aria-label="Breadcrumb" className="mb-6 text-xs text-[#4B5563]">
          <Link href="/" className="hover:text-[#14532D] hover:underline">
            Beranda
          </Link>
          <span className="mx-2">/</span>
          <Link href={basePath} className="hover:text-[#14532D] hover:underline">
            {article.type === 'esai' ? 'Esai' : 'Artikel'}
          </Link>
          <span className="mx-2">/</span>
          <span className="font-semibold text-[#14532D]">{article.categoryName}</span>
        </nav>

        <div className="grid gap-10 lg:grid-cols-12">
          {/* Area Baca Utama (8 Kolom) */}
          <article className="space-y-6 lg:col-span-8">
            <header className="space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                <Link
                  href={`${basePath}?kategori=${article.categorySlug}`}
                  className="rounded-md bg-[#14532D] px-3 py-1 text-xs font-semibold text-white hover:bg-[#0f3f22]"
                >
                  {article.categoryName}
                </Link>
                <span className="rounded-md bg-[#F4F7F5] px-2.5 py-1 text-xs font-semibold uppercase text-[#4B5563]">
                  {article.type === 'esai' ? 'Esai' : 'Artikel & Kajian'}
                </span>
              </div>

              <h1 className="font-heading text-3xl font-bold leading-tight text-[#111827] sm:text-4xl">
                {article.title}
              </h1>

              <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-[#4B5563]">
                <span className="inline-flex items-center gap-1.5 font-medium text-[#111827]">
                  <User className="h-4 w-4 text-[#14532D]" aria-hidden="true" />
                  <span>{authorDisplay}</span>
                  {article.guestAuthorAffiliation && (
                    <span className="font-normal text-[#4B5563]">
                      ({article.guestAuthorAffiliation})
                    </span>
                  )}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Calendar className="h-4 w-4" aria-hidden="true" />
                  {formatDate(article.publishedAt)}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Clock className="h-4 w-4" aria-hidden="true" />
                  {article.readingTimeMinutes} Menit Baca
                </span>
              </div>

              {/* Metadata Berita Aktual (Kondisional) */}
              {(article.eventDate || article.eventLocation) && (
                <div className="flex flex-wrap items-center gap-4 rounded-lg border border-[#E5E7EB] bg-[#F4F7F5] px-4 py-2.5 text-xs font-medium text-[#111827]">
                  {article.eventLocation && (
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="h-4 w-4 text-[#D97706]" aria-hidden="true" />
                      <span>Lokasi Peristiwa: {article.eventLocation}</span>
                    </span>
                  )}
                  {article.eventDate && (
                    <span className="inline-flex items-center gap-1.5">
                      <Calendar className="h-4 w-4 text-[#14532D]" aria-hidden="true" />
                      <span>Tanggal Peristiwa: {formatDate(article.eventDate)}</span>
                    </span>
                  )}
                </div>
              )}
            </header>

            {/* Sampul 16:9 (jika ada) */}
            {article.coverImageUrl && (
              <div className="relative aspect-video w-full overflow-hidden rounded-xl border border-[#E5E7EB] bg-[#F4F7F5]">
                <Image
                  src={article.coverImageUrl}
                  alt={article.title}
                  fill
                  className="object-cover"
                  priority
                />
              </div>
            )}

            {/* Blok Abstrak (Kondisional) */}
            {article.abstract && (
              <section
                aria-label="Abstrak Kajian"
                className="rounded-r-xl border-l-4 border-[#14532D] bg-[#F4F7F5] p-5"
              >
                <h2 className="font-heading text-sm font-bold uppercase tracking-wider text-[#14532D]">
                  Abstrak Kajian
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-[#111827]">
                  {article.abstract}
                </p>
              </section>
            )}

            {/* Tombol Unduh PDF Kajian Lengkap (Kondisional) */}
            {article.pdfUrl && (
              <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#D1FAE5] bg-[#F4F7F5] p-4">
                <div className="flex items-center gap-3">
                  <div className="rounded-lg bg-[#14532D] p-2.5 text-white">
                    <BookOpen className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <div>
                    <p className="font-heading text-sm font-bold text-[#111827]">
                      Dokumen Kajian Lengkap (PDF)
                    </p>
                    <p className="text-xs text-[#4B5563]">
                      Unduh naskah lengkap beserta catatan kaki dan lampiran.
                    </p>
                  </div>
                </div>

                <a
                  href={article.pdfUrl}
                  download
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-lg bg-[#14532D] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#0f3f22]"
                >
                  <Download className="h-4 w-4" aria-hidden="true" />
                  <span>Unduh PDF Kajian Lengkap</span>
                </a>
              </div>
            )}

            {/* Isi Utama Artikel/Esai (Tersanitasi & Mendukung Arab RTL) */}
            <div
              className="article-prose"
              dangerouslySetInnerHTML={{ __html: article.content }}
            />

            {/* Daftar Pustaka / Referensi (Kondisional) */}
            {article.referencesText && (
              <section
                aria-label="Daftar Pustaka"
                className="rounded-xl border border-[#E5E7EB] bg-[#F4F7F5] p-5"
              >
                <h2 className="font-heading text-sm font-bold uppercase tracking-wider text-[#14532D]">
                  Daftar Pustaka / Referensi
                </h2>
                <div className="mt-2 whitespace-pre-line text-sm leading-relaxed text-[#4B5563]">
                  {article.referencesText}
                </div>
              </section>
            )}

            {/* Tag Topik */}
            {article.tags.length > 0 && (
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-semibold text-[#4B5563]">Topik:</span>
                {article.tags.map((t) => (
                  <Link
                    key={t.id}
                    href={`${basePath}?tag=${t.slug}`}
                    className="rounded-full border border-[#E5E7EB] bg-[#F4F7F5] px-3 py-1 text-xs font-medium text-[#14532D] hover:bg-[#D1FAE5]"
                  >
                    #{t.name}
                  </Link>
                ))}
              </div>
            )}

            <ShareButtons title={article.title} url={canonicalUrl} />

            {/* Slot Iklan Bawah Artikel (article_bottom) - otomatis kolaps bila nonaktif */}
            <AdBannerSlot ad={article.bottomAd} />
          </article>

          {/* Sidebar Kanan (4 Kolom) */}
          <aside className="space-y-6 lg:col-span-4">
            {/* Tulisan Populer */}
            <div className="overflow-hidden rounded-xl border border-[#E5E7EB] bg-white shadow-sm">
              <div className="flex items-center gap-2 bg-[#14532D] px-4 py-3 text-white">
                <Flame className="h-4 w-4 text-[#00A650]" aria-hidden="true" />
                <h2 className="font-heading text-sm font-bold uppercase tracking-wide">
                  Tulisan Populer
                </h2>
              </div>

              {article.popularArticles.length === 0 ? (
                <p className="p-4 text-xs text-[#4B5563]">Belum ada tulisan lain.</p>
              ) : (
                <ul className="divide-y divide-[#E5E7EB]">
                  {article.popularArticles.map((pop, idx) => (
                    <li key={pop.id} className="p-4 hover:bg-[#F4F7F5]">
                      <Link
                        href={`/${pop.type === 'esai' ? 'esai' : 'artikel'}/${pop.slug}`}
                        className="flex items-start gap-3"
                      >
                        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded bg-[#F4F7F5] font-heading text-xs font-bold text-[#14532D]">
                          {idx + 1}
                        </span>
                        <div>
                          <span className="text-[11px] font-semibold uppercase text-[#00A650]">
                            {pop.categoryName}
                          </span>
                          <h3 className="mt-0.5 line-clamp-2 font-heading text-sm font-semibold text-[#111827] hover:text-[#14532D]">
                            {pop.title}
                          </h3>
                          <p className="mt-1 text-xs text-[#4B5563]">
                            {pop.readingTimeMinutes} Menit Baca
                          </p>
                        </div>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Slot Iklan Sidebar (article_sidebar) - otomatis kolaps bila nonaktif */}
            {article.sidebarAd && (
              <a
                href={article.sidebarAd.targetUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="block overflow-hidden rounded-xl border border-[#E5E7EB] bg-[#F4F7F5]"
              >
                <div className="relative aspect-[6/5] w-full">
                  <Image
                    src={article.sidebarAd.imageDesktopUrl}
                    alt={article.sidebarAd.title}
                    fill
                    className="object-cover"
                  />
                </div>
              </a>
            )}

            {/* Rekomendasi 1 Program Kelas Relevan */}
            <div className="rounded-xl border border-[#E5E7EB] bg-[#F4F7F5] p-5">
              <div className="flex items-center gap-2 text-[#14532D]">
                <GraduationCap className="h-5 w-5" aria-hidden="true" />
                <h2 className="font-heading text-sm font-bold uppercase tracking-wide">
                  Rekomendasi Kelas Terkait
                </h2>
              </div>

              {article.recommendedProgram ? (
                <div className="mt-3 space-y-2.5">
                  <span className="inline-block rounded bg-[#00A650] px-2 py-0.5 text-[11px] font-semibold text-white">
                    {article.recommendedProgram.deliveryMode.toUpperCase()}
                  </span>
                  <h3 className="font-heading text-base font-bold text-[#111827]">
                    {article.recommendedProgram.title}
                  </h3>
                  <p className="text-xs leading-relaxed text-[#4B5563]">
                    {article.recommendedProgram.summary}
                  </p>
                  <p className="font-heading text-sm font-bold text-[#14532D]">
                    {article.recommendedProgram.discountPrice !== null
                      ? formatRupiah(article.recommendedProgram.discountPrice)
                      : formatRupiah(article.recommendedProgram.price)}
                  </p>
                  <Link
                    href={`/program/${article.recommendedProgram.slug}`}
                    className="mt-2 inline-flex w-full items-center justify-center rounded-lg bg-[#14532D] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0f3f22]"
                  >
                    Lihat Silabus &amp; Daftar
                  </Link>
                </div>
              ) : (
                <div className="mt-3 space-y-2.5">
                  <h3 className="font-heading text-base font-bold text-[#111827]">
                    Kelas Bahasa Arab &amp; Kajian Turats
                  </h3>
                  <p className="text-xs leading-relaxed text-[#4B5563]">
                    Pelajari kaidah nahwu-shorof terapan dan metodologi telaah manuskrip klasik bersama pembimbing Afshahuna Institute.
                  </p>
                  <Link
                    href="/katalog-kelas"
                    className="mt-2 inline-flex w-full items-center justify-center rounded-lg bg-[#14532D] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0f3f22]"
                  >
                    Jelajahi Katalog Kelas
                  </Link>
                </div>
              )}
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}
