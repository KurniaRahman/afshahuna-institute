'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { BookOpen, Calendar, ChevronLeft, ChevronRight, Clock } from 'lucide-react';
import type { PublicArticleSummary } from '@/lib/data/site';

interface HeroFeaturedSliderProps {
  slides: PublicArticleSummary[];
}

export function HeroFeaturedSlider({ slides }: HeroFeaturedSliderProps) {
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    if (slides.length <= 1) return;
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % slides.length);
    }, 6500);
    return () => clearInterval(timer);
  }, [slides.length]);

  if (slides.length === 0) return null;

  const current = slides[activeIndex];
  const href = `/${current.type === 'esai' ? 'esai' : 'artikel'}/${current.slug}`;
  const formattedDate = new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(new Date(current.publishedAt));

  return (
    <article className="relative overflow-hidden rounded-2xl border border-[#E5E7EB] bg-[#14532D] text-white shadow-sm">
      {/* Background image or subtle editorial gradient */}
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
            className="absolute inset-0 bg-gradient-to-t from-[#0b2f19]/95 via-[#14532D]/70 to-[#14532D]/40"
            aria-hidden="true"
          />
        </>
      ) : (
        <div
          className="absolute inset-0 bg-gradient-to-br from-[#14532D] via-[#114424] to-[#0b2f19]"
          aria-hidden="true"
        />
      )}

      <div className="relative z-10 flex min-h-[340px] flex-col justify-between p-6 sm:min-h-[380px] sm:p-8">
        <div className="flex items-center justify-between gap-3">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#00A650] px-3 py-1 text-xs font-semibold text-white">
            <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
            {current.categoryName}
          </span>
          <span className="rounded-full border border-white/25 bg-white/10 px-2.5 py-0.5 text-xs font-medium uppercase tracking-wide text-[#D1FAE5]">
            {current.type === 'esai' ? 'Esai' : 'Artikel & Kajian'}
          </span>
        </div>

        <div className="my-6 max-w-2xl">
          <h1 className="font-heading text-2xl font-bold leading-snug text-white sm:text-3xl">
            <Link href={href} className="hover:underline">
              {current.title}
            </Link>
          </h1>
          <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-white/85 sm:text-base">
            {current.excerpt}
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/15 pt-4">
          <div className="flex flex-wrap items-center gap-4 text-xs text-[#D1FAE5]">
            <span>{current.authorName}</span>
            <span className="inline-flex items-center gap-1">
              <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
              {formattedDate}
            </span>
            <span className="inline-flex items-center gap-1">
              <Clock className="h-3.5 w-3.5" aria-hidden="true" />
              {current.readingTimeMinutes} Menit Baca
            </span>
          </div>

          {slides.length > 1 && (
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1.5" role="tablist" aria-label="Pilih slide">
                {slides.map((slide, idx) => (
                  <button
                    key={slide.id}
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    aria-label={`Slide ${idx + 1}`}
                    className={`h-2 rounded-full transition-all ${
                      idx === activeIndex ? 'w-6 bg-[#00A650]' : 'w-2 bg-white/40 hover:bg-white/70'
                    }`}
                  />
                ))}
              </div>
              <button
                type="button"
                onClick={() => setActiveIndex((prev) => (prev - 1 + slides.length) % slides.length)}
                aria-label="Slide sebelumnya"
                className="ml-2 rounded-lg border border-white/25 bg-white/10 p-1.5 text-white hover:bg-white/20"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setActiveIndex((prev) => (prev + 1) % slides.length)}
                aria-label="Slide berikutnya"
                className="rounded-lg border border-white/25 bg-white/10 p-1.5 text-white hover:bg-white/20"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>
      </div>
    </article>
  );
}
