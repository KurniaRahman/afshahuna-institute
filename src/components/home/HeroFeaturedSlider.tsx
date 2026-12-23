'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { PublicArticleSummary } from '@/lib/data/site';

interface HeroFeaturedSliderProps {
  slides: PublicArticleSummary[];
  intervalMs?: number;
}

export function HeroFeaturedSlider({ slides, intervalMs = 6000 }: HeroFeaturedSliderProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const durasiAmanMs = Math.max(2000, intervalMs);

  useEffect(() => {
    if (slides.length <= 1) return;
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % slides.length);
    }, durasiAmanMs);
    return () => clearInterval(timer);
  }, [slides.length, durasiAmanMs]);

  if (slides.length === 0) return null;

  const current = slides[activeIndex] ?? slides[0];
  const href = `/${current.type === 'esai' ? 'esai' : 'artikel'}/${current.slug}`;
  const formattedDate = new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(new Date(current.publishedAt));

  const nomorAktif = String(activeIndex + 1).padStart(2, '0');
  const totalSlide = String(slides.length).padStart(2, '0');

  return (
    <article className="relative overflow-hidden rounded-2xl border border-[#E5E7EB] bg-[#14532D] text-white shadow-sm">
      {/* Latar gambar sampul dengan gradasi gelap dari bawah, atau gradasi editorial jika tanpa sampul */}
      {current.coverImageUrl ? (
        <>
          <Image
            src={current.coverImageUrl}
            alt={current.title}
            fill
            sizes="(max-width: 1024px) 100vw, 66vw"
            className="object-cover"
            priority
          />
          <div
            className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/45 to-transparent"
            aria-hidden="true"
          />
        </>
      ) : (
        <div
          className="absolute inset-0 bg-gradient-to-br from-[#14532D] via-[#114424] to-[#0b2f19]"
          aria-hidden="true"
        />
      )}

      <div className="relative z-10 flex min-h-[380px] flex-col justify-between p-6 sm:min-h-[430px] sm:p-8">
        {/* Badge Kategori Tunggal di Kiri Atas */}
        <div className="flex items-center justify-between gap-3">
          <span className="inline-flex items-center rounded-full bg-[#00A650] px-3.5 py-1 text-[11px] font-bold uppercase tracking-wider text-white shadow-xs">
            {current.categoryName}
          </span>
        </div>

        {/* Konten Bawah Seragam (Judul, Ringkasan, Metadata & Kontrol) */}
        <div className="mt-auto pt-10">
          <div className="max-w-2xl">
            <h1 className="line-clamp-2 font-heading text-2xl font-bold leading-tight text-white sm:text-3xl">
              <Link href={href} className="hover:underline">
                {current.title}
              </Link>
            </h1>
            <p className="mt-2.5 line-clamp-2 text-sm leading-relaxed text-white/85 sm:text-base">
              {current.excerpt}
            </p>
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-2 text-xs text-white/90">
              <span className="font-semibold text-white">{current.authorName}</span>
              <span className="h-1.5 w-1.5 rounded-full bg-[#00A650]" aria-hidden="true" />
              <span className="text-white/80">{formattedDate}</span>
              <span className="h-1.5 w-1.5 rounded-full bg-[#00A650]" aria-hidden="true" />
              <span className="text-white/80">{current.readingTimeMinutes} Menit Baca</span>
            </div>

            {slides.length > 1 && (
              <div className="inline-flex items-center gap-3 rounded-full border border-white/15 bg-black/55 px-3 py-1.5 backdrop-blur-md">
                <span className="text-xs font-bold tabular-nums">
                  <span className="text-[#00A650]">{nomorAktif}</span>
                  <span className="text-white/55"> / {totalSlide}</span>
                </span>

                <div className="flex items-center gap-1.5" role="tablist" aria-label="Pilih slide">
                  {slides.map((slide, idx) => (
                    <button
                      key={slide.id}
                      type="button"
                      onClick={() => setActiveIndex(idx)}
                      aria-label={`Slide ${idx + 1}`}
                      className={`h-2 rounded-full transition-all ${
                        idx === activeIndex
                          ? 'w-5 bg-[#00A650]'
                          : 'w-2 bg-white/35 hover:bg-white/70'
                      }`}
                    />
                  ))}
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() =>
                      setActiveIndex((prev) => (prev - 1 + slides.length) % slides.length)
                    }
                    aria-label="Slide sebelumnya"
                    className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white transition-colors hover:bg-white/20"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveIndex((prev) => (prev + 1) % slides.length)}
                    aria-label="Slide berikutnya"
                    className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white transition-colors hover:bg-white/20"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
