'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ChevronLeft, ChevronRight, Zap } from 'lucide-react';
import type { PublicArticleSummary } from '@/lib/data/site';

interface InfoTickerProps {
  items: PublicArticleSummary[];
}

export function InfoTicker({ items }: InfoTickerProps) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (items.length <= 1) return;
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % items.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [items.length]);

  if (items.length === 0) return null;

  const current = items[index] ?? items[0];
  const href = `/${current.type === 'esai' ? 'esai' : 'artikel'}/${current.slug}`;

  const tombolNavigasiClass =
    'inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-[#E5E7EB] bg-white text-[#4B5563] transition-all duration-200 hover:border-[#14532D]/30 hover:bg-[#14532D] hover:text-white active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00A650] focus-visible:ring-offset-2 motion-reduce:transform-none motion-reduce:transition-none';

  return (
    <div className="flex flex-col gap-2 rounded-xl border border-[#E5E7EB] bg-[#F4F7F5] px-3 py-2.5 sm:flex-row sm:items-center sm:justify-between sm:gap-3 sm:py-2">
      <div className="flex items-center justify-between gap-2 sm:shrink-0">
        <span className="inline-flex shrink-0 items-center gap-1 rounded-md bg-[#DC2626] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white sm:px-2.5 sm:py-1 sm:text-xs">
          <Zap className="h-3 w-3" aria-hidden="true" />
          Info Terkini
        </span>

        {items.length > 1 && (
          <div className="flex shrink-0 items-center gap-1.5 sm:hidden">
            <button
              type="button"
              onClick={() => setIndex((prev) => (prev - 1 + items.length) % items.length)}
              aria-label="Info sebelumnya"
              className={tombolNavigasiClass}
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setIndex((prev) => (prev + 1) % items.length)}
              aria-label="Info berikutnya"
              className={tombolNavigasiClass}
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>

      <Link
        key={current.id}
        href={href}
        className="animasi-transisi-halus min-w-0 flex-1 cursor-pointer rounded text-xs font-medium leading-snug text-[#111827] line-clamp-2 transition-colors hover:text-[#14532D] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00A650] focus-visible:ring-offset-2 sm:line-clamp-1 sm:truncate sm:text-sm"
      >
        {current.title}
      </Link>

      {items.length > 1 && (
        <div className="hidden shrink-0 items-center gap-1.5 sm:flex">
          <button
            type="button"
            onClick={() => setIndex((prev) => (prev - 1 + items.length) % items.length)}
            aria-label="Info sebelumnya"
            className={tombolNavigasiClass}
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setIndex((prev) => (prev + 1) % items.length)}
            aria-label="Info berikutnya"
            className={tombolNavigasiClass}
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  );
}
