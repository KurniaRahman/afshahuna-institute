import Image from 'next/image';
import Link from 'next/link';
import {
  ArrowRight,
  BookOpen,
  Calendar,
  Clock,
  Flame,
  GraduationCap,
  Newspaper,
  PenTool,
  Send,
} from 'lucide-react';
import { InfoTicker } from '@/components/home/InfoTicker';
import { HeroFeaturedSlider } from '@/components/home/HeroFeaturedSlider';
import { ProgramCard } from '@/components/home/ProgramCard';
import { AdBannerSlot } from '@/components/home/AdBannerSlot';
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
      {/* 1. Ticker Info Terkini */}
      <section aria-label="Info Terkini" className="mx-auto max-w-7xl px-4 sm:px-6">
        <InfoTicker items={homepage.headlines} />
      </section>

      {/* 2. Hero Featured Slider (8 cols) + Sidebar Pilihan Redaksi (4 cols) */}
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
                <h2 className="border-l-4 border-[#00A650] pl-3 font-heading text-xl font-bold text-[#111827]">
                  Pilar Program &amp; Layanan Utama
                </h2>
                <Link
                  href="/katalog-kelas"
                  className="inline-flex items-center gap-1 text-sm font-semibold text-[#14532D] hover:underline"
                >
                  <span>Lihat Semua</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>

              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {PROGRAM_PILLARS.map((pillar) => {
                  const Icon = pillar.icon;
                  return (
                    <Link
                      key={pillar.href}
                      href={pillar.href}
                      className="group flex flex-col justify-between rounded-xl border border-[#E5E7EB] bg-[#F4F7F5] p-4 transition-colors hover:border-[#00A650] hover:bg-white"
                    >
                      <div>
                        <div className="inline-flex rounded-lg bg-[#14532D] p-2 text-white">
                          <Icon className="h-4 w-4" aria-hidden="true" />
                        </div>
                        <h3 className="mt-3 font-heading text-sm font-bold text-[#111827] group-hover:text-[#14532D]">
                          {pillar.title}
                        </h3>
                        <p className="mt-1.5 text-xs leading-relaxed text-[#4B5563]">
                          {pillar.description}
                        </p>
                      </div>
                      <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[#00A650]">
                        {pillar.cta}
                        <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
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
                    <li key={item.id} className="p-4 transition-colors hover:bg-[#F4F7F5]">
                      <Link href={href} className="flex items-start gap-3">
                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#F4F7F5] font-heading text-sm font-bold text-[#14532D]">
                          {idx + 1}
                        </span>
                        <div className="min-w-0 flex-1">
                          <span className="text-[11px] font-semibold uppercase tracking-wide text-[#00A650]">
                            {item.categoryName}
                          </span>
                          <h3 className="mt-0.5 line-clamp-2 font-heading text-sm font-semibold leading-snug text-[#111827] hover:text-[#14532D]">
                            {item.title}
                          </h3>
                          <p className="mt-1.5 flex items-center gap-2 text-xs text-[#4B5563]">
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
            <div className="rounded-xl bg-[#14532D] p-5 text-white shadow-sm">
              <h2 className="font-heading text-lg font-bold text-white">
                Kirim Naskah / Konsultasi
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-white/85">
                Punya tulisan kajian bahasa, naskah turats, atau butuh pendampingan kelas riset?
              </p>
              <div className="mt-4 flex flex-col gap-2.5 sm:flex-row lg:flex-col">
                <Link
                  href="/bantuan#kirim-tulisan"
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#00A650] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#008f45]"
                >
                  <Send className="h-4 w-4" aria-hidden="true" />
                  <span>Panduan Kirim Tulisan</span>
                </Link>
                <a
                  href={buildWhatsAppUrl(general.whatsappNumber)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center rounded-lg border border-white/30 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-white/10"
                >
                  Konsultasi via WhatsApp
                </a>
              </div>
            </div>
          </aside>
        </div>
      </section>

      {/* 4. Sorotan Katalog Kelas & Kelas Intensif (Online / Offline) */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="border-l-4 border-[#00A650] pl-3 font-heading text-2xl font-bold text-[#111827]">
              Sorotan Katalog Kelas &amp; Kelas Intensif
            </h2>
            <p className="mt-1 pl-4 text-sm text-[#4B5563]">
              Pilihan program pembelajaran bahasa, kajian turats, dan metodologi riset (Online &amp; Offline).
            </p>
          </div>
          <Link
            href="/katalog-kelas"
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#14532D] px-4 py-2 text-sm font-semibold text-[#14532D] transition-colors hover:bg-[#14532D] hover:text-white"
          >
            <span>Lihat Katalog</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {homepage.featuredPrograms.map((program) => (
            <ProgramCard key={program.id} program={program} />
          ))}
        </div>
      </section>

      {/* 5. Slot Banner Iklan Terkendali (home_middle) - otomatis kolaps jika tidak aktif */}
      <AdBannerSlot ad={homepage.homeMiddleAd} />

      {/* 6. Esai & Artikel Terbaru */}
      <section className="border-y border-[#E5E7EB] bg-[#F4F7F5] py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="border-l-4 border-[#00A650] pl-3 font-heading text-2xl font-bold text-[#111827]">
                Esai &amp; Artikel Terbaru
              </h2>
              <p className="mt-1 pl-4 text-sm text-[#4B5563]">
                Bacaan terbaru seputar filologi naskah, kebahasaan Arab, dan pemikiran keislaman.
              </p>
            </div>
            <div className="flex items-center gap-3">
              <Link
                href="/esai"
                className="text-sm font-semibold text-[#14532D] hover:underline"
              >
                Arsip Esai
              </Link>
              <span className="text-[#4B5563]">•</span>
              <Link
                href="/artikel"
                className="inline-flex items-center gap-1 text-sm font-semibold text-[#14532D] hover:underline"
              >
                <span>Semua Artikel</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {homepage.latestArticles.map((article) => {
              const href = `/${article.type === 'esai' ? 'esai' : 'artikel'}/${article.slug}`;
              return (
                <article
                  key={article.id}
                  className="flex flex-col overflow-hidden rounded-xl border border-[#E5E7EB] bg-white shadow-sm transition-shadow hover:shadow-md"
                >
                  {article.coverImageUrl && (
                    <Link href={href} className="relative block aspect-video w-full bg-[#F4F7F5]">
                      <Image
                        src={article.coverImageUrl}
                        alt={article.title}
                        fill
                        sizes="(max-width: 768px) 100vw, 33vw"
                        className="object-cover"
                      />
                    </Link>
                  )}

                  <div className="flex flex-1 flex-col justify-between p-5">
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="rounded-md bg-[#D1FAE5] px-2.5 py-1 text-xs font-semibold text-[#14532D]">
                          {article.categoryName}
                        </span>
                        <span className="text-xs font-medium uppercase text-[#4B5563]">
                          {article.type}
                        </span>
                      </div>

                      <h3 className="mt-3 font-heading text-lg font-bold leading-snug text-[#111827]">
                        <Link href={href} className="hover:text-[#14532D]">
                          {article.title}
                        </Link>
                      </h3>

                      <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-[#4B5563]">
                        {article.excerpt}
                      </p>
                    </div>

                    <div className="mt-5 flex items-center justify-between border-t border-[#E5E7EB] pt-3 text-xs text-[#4B5563]">
                      <span className="font-medium text-[#111827]">{article.authorName}</span>
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                        {formatDate(article.publishedAt)}
                      </span>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>
    </main>
  );
}
