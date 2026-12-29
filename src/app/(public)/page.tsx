import Link from 'next/link';
import {
  ArrowRight,
  BookOpen,
  Clock,
  Flame,
  GraduationCap,
  Newspaper,
  PenTool,
  Send,
} from 'lucide-react';

import { HeroFeaturedSlider } from '@/components/home/HeroFeaturedSlider';
import { ProgramCard } from '@/components/home/ProgramCard';
import { AdBannerSlot } from '@/components/home/AdBannerSlot';
import { KartuPublikasi } from '@/components/publications/KartuPublikasi';
import { getHomepageData, getSiteSettings } from '@/lib/data/site';
import { buildWhatsAppUrl } from '@/lib/navigation';

const PROGRAM_PILLARS = [
  {
    title: 'Katalog Kelas',
    description: 'Bahasa Arab, Al-Qur’an, Kajian Turats, serta Pendampingan Skripsi & Tesis.',
    href: '/katalog-kelas',
    cta: 'Jelajahi',
    icon: BookOpen,
  },
  {
    title: 'Kelas Intensif',
    description: 'Penelitian Kuantitatif, Kualitatif, Kelas Privat, dan Kelas Kelompok.',
    href: '/kelas-intensif',
    cta: 'Jelajahi',
    icon: GraduationCap,
  },
  {
    title: 'Proofreading',
    description: 'Penyuntingan bahasa akademik, transliterasi Arab-Latin, dan sitasi ilmiah.',
    href: '/proofreading',
    cta: 'Ajukan',
    icon: PenTool,
  },
  {
    title: 'Esai & Kajian',
    description: 'Publikasi esai intelektual, berita keilmuan, dan naskah kajian PDF.',
    href: '/artikel',
    cta: 'Baca',
    icon: Newspaper,
  },
];

export default async function HybridHomePage() {
  const [{ general }, homepage] = await Promise.all([
    getSiteSettings(),
    getHomepageData(),
  ]);

  const formatDate = (iso: string) =>
    new Intl.DateTimeFormat('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }).format(new Date(iso));

  return (
    <main className="space-y-12 pb-16 pt-6">

      {/* 1. Hero Featured Slider (8 cols) + Sidebar Pilihan Redaksi (4 cols) */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="grid gap-8 lg:grid-cols-12">
          <div className="space-y-8 lg:col-span-8">
            <HeroFeaturedSlider
              slides={homepage.headlines}
              intervalMs={(general.heroCarouselDurationSeconds ?? 6) * 1000}
            />

            {/* 3. Pilar Program & Layanan Utama */}
            <div>
              <div className="mb-4 flex items-center justify-between gap-4">
                <h2 className="border-l-4 border-[#00A650] pl-3 font-heading text-lg font-bold text-[#111827] sm:text-xl">
                  Pilar Program &amp; Layanan Utama
                </h2>
                <Link
                  href="/katalog-kelas"
                  className="group inline-flex cursor-pointer items-center gap-1 rounded text-xs font-semibold text-[#14532D] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00A650] focus-visible:ring-offset-2 sm:text-sm"
                >
                  <span>Lihat Semua</span>
                  <ArrowRight
                    className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1 motion-reduce:transform-none motion-reduce:transition-none"
                    aria-hidden="true"
                  />
                </Link>
              </div>

              <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
                {PROGRAM_PILLARS.map((pillar) => {
                  const Icon = pillar.icon;
                  return (
                    <Link
                      key={pillar.href}
                      href={pillar.href}
                      className="group flex h-full cursor-pointer flex-col justify-between rounded-xl border border-[#E5E7EB] bg-[#F4F7F5] p-3 transition-all duration-200 ease-out hover:-translate-y-1 hover:border-[#14532D]/25 hover:bg-white hover:shadow-md active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00A650] focus-visible:ring-offset-2 motion-reduce:transform-none motion-reduce:transition-none sm:p-4 lg:p-5"
                    >
                      <div className="flex flex-1 flex-col">
                        <div className="inline-flex w-fit rounded-lg bg-[#14532D] p-1.5 text-white sm:p-2">
                          <Icon className="h-3.5 w-3.5 sm:h-4 sm:w-4" aria-hidden="true" />
                        </div>
                        <h3 className="mt-2.5 font-heading text-xs font-bold leading-snug text-[#111827] group-hover:text-[#14532D] sm:mt-3 sm:text-sm">
                          {pillar.title}
                        </h3>
                        <p className="mt-1 line-clamp-3 text-[11px] leading-relaxed text-[#4B5563] sm:mt-1.5 sm:text-xs">
                          {pillar.description}
                        </p>
                      </div>
                      <span className="mt-2.5 inline-flex items-center gap-1 text-[11px] font-semibold text-[#00A650] sm:mt-3 sm:text-xs">
                        {pillar.cta}
                        <ArrowRight
                          className="h-3 w-3 transition-transform duration-200 group-hover:translate-x-1 motion-reduce:transform-none motion-reduce:transition-none sm:h-3.5 sm:w-3.5"
                          aria-hidden="true"
                        />
                      </span>
                    </Link>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Sidebar Kanan (4 cols) */}
          <aside className="space-y-6 lg:col-span-4">
            <div className="overflow-hidden rounded-xl border border-[#E5E7EB] bg-white shadow-sm">
              <div className="flex items-center gap-2 bg-[#14532D] px-4 py-3 text-white">
                <Flame className="h-4 w-4 text-[#00A650]" aria-hidden="true" />
                <h2 className="font-heading text-sm font-bold uppercase tracking-wide">
                  Kajian &amp; Artikel Populer
                </h2>
              </div>

              <ol className="divide-y divide-[#E5E7EB]">
                {homepage.editorsPicks.slice(0, 4).map((item, idx) => {
                  const href = `/${item.type === 'esai' ? 'esai' : 'artikel'}/${item.slug}`;
                  return (
                    <li key={item.id} className="transition-colors hover:bg-[#F4F7F5]">
                      <Link
                        href={href}
                        className="group flex cursor-pointer items-start gap-3 p-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#00A650]"
                      >
                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#F4F7F5] font-heading text-sm font-bold text-[#14532D] transition-colors group-hover:bg-[#14532D] group-hover:text-white motion-reduce:transition-none">
                          {idx + 1}
                        </span>
                        <div className="min-w-0 flex-1">
                          <span className="text-[10px] font-semibold uppercase tracking-wide text-[#00A650] sm:text-[11px]">
                            {item.categoryName}
                          </span>
                          <h3 className="mt-0.5 line-clamp-2 font-heading text-[13px] font-semibold leading-snug text-[#111827] group-hover:text-[#14532D] sm:text-sm">
                            {item.title}
                          </h3>
                          <p className="mt-1.5 flex items-center gap-2 text-[11px] text-[#4B5563] sm:text-xs">
                            <Clock className="h-3 w-3" aria-hidden="true" />
                            <span>{item.readingTimeMinutes} Menit</span>
                            <span>•</span>
                            <span>{formatDate(item.publishedAt)}</span>
                          </p>
                        </div>
                      </Link>
                    </li>
                  );
                })}
              </ol>
            </div>

            {/* Widget Ajakan Kirim Naskah / Konsultasi */}
            <div className="rounded-xl bg-[#14532D] p-4 text-white shadow-sm sm:p-5">
              <h2 className="font-heading text-base font-bold text-white sm:text-lg">
                Kirim Naskah / Konsultasi
              </h2>
              <p className="mt-1.5 text-xs leading-relaxed text-white/85 sm:mt-2 sm:text-sm">
                Punya tulisan kajian bahasa, naskah turats, atau butuh pendampingan kelas riset?
              </p>
              <div className="mt-4 flex flex-col gap-2.5 sm:flex-row lg:flex-col">
                <Link
                  href="/bantuan#kirim-tulisan"
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#00A650] px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#008f45] sm:text-sm"
                >
                  <Send className="h-4 w-4" aria-hidden="true" />
                  <span>Panduan Kirim Tulisan</span>
                </Link>
                <a
                  href={buildWhatsAppUrl(general.whatsappNumber)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center rounded-lg border border-white/30 px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-white/10 sm:text-sm"
                >
                  Konsultasi via WhatsApp
                </a>
              </div>
            </div>

            {/* Slot Iklan Sidebar Beranda */}
            <AdBannerSlot ad={homepage.homeSidebarAd} tanpaWrapperLuar ukuran="sidebar" />
          </aside>
        </div>
      </section>

      {/* 4. Sorotan Katalog Kelas & Kelas Intensif (Online / Offline) */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="border-l-4 border-[#00A650] pl-3 font-heading text-lg font-bold text-[#111827] sm:text-xl lg:text-2xl">
              Sorotan Katalog Kelas &amp; Kelas Intensif
            </h2>
            <p className="mt-1 pl-4 text-xs text-[#4B5563] sm:text-sm">
              Pilihan program pembelajaran bahasa, kajian turats, dan metodologi riset (Online &amp; Offline).
            </p>
          </div>
          <Link
            href="/katalog-kelas"
            className="group inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#14532D] px-3.5 py-1.5 text-xs font-semibold text-[#14532D] transition-all duration-200 hover:bg-[#14532D] hover:text-white active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00A650] focus-visible:ring-offset-2 motion-reduce:transform-none motion-reduce:transition-none sm:px-4 sm:py-2 sm:text-sm"
          >
            <span>Lihat Katalog</span>
            <ArrowRight
              className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1 motion-reduce:transform-none motion-reduce:transition-none"
              aria-hidden="true"
            />
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3 lg:gap-6">
          {homepage.featuredPrograms.map((program) => (
            <ProgramCard key={program.id} program={program} />
          ))}
        </div>
      </section>

      {/* 5. Slot Banner Iklan Terkendali (home_middle) */}
      <AdBannerSlot ad={homepage.homeMiddleAd} />

      {/* 6. Esai & Artikel Terbaru */}
      <section className="border-y border-[#E5E7EB] bg-[#F4F7F5] py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="border-l-4 border-[#00A650] pl-3 font-heading text-lg font-bold text-[#111827] sm:text-xl lg:text-2xl">
                Esai &amp; Artikel Terbaru
              </h2>
              <p className="mt-1 pl-4 text-xs text-[#4B5563] sm:text-sm">
                Bacaan terbaru seputar filologi naskah, kebahasaan Arab, dan pemikiran keislaman.
              </p>
            </div>
            <div className="flex items-center gap-3">
              <Link
                href="/esai"
                className="cursor-pointer rounded text-xs font-semibold text-[#14532D] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00A650] focus-visible:ring-offset-2 sm:text-sm"
              >
                Arsip Esai
              </Link>
              <span className="text-[#4B5563]">•</span>
              <Link
                href="/artikel"
                className="group inline-flex cursor-pointer items-center gap-1 rounded text-xs font-semibold text-[#14532D] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00A650] focus-visible:ring-offset-2 sm:text-sm"
              >
                <span>Semua Artikel</span>
                <ArrowRight
                  className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1 motion-reduce:transform-none motion-reduce:transition-none"
                  aria-hidden="true"
                />
              </Link>
            </div>
          </div>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {homepage.latestArticles.map((article) => (
              <KartuPublikasi
                key={article.id}
                href={`/${article.type === 'esai' ? 'esai' : 'artikel'}/${article.slug}`}
                judul={article.title}
                ringkasan={article.excerpt}
                coverImageUrl={article.coverImageUrl}
                namaKategori={article.categoryName}
                labelKanan={article.type}
                namaPenulis={article.authorName}
                tanggalTerbit={article.publishedAt}
              />
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
