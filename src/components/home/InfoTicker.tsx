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

  const current = items[index];
  const href = `/${current.type === 'esai' ? 'esai' : 'artikel'}/${current.slug}`;

  return (
    <div className="flex items-center justify-between gap-3 rounded-lg border border-[#E5E7EB] bg-[#F4F7F5] px-3 py-2">
      <div className="flex min-w-0 flex-1 items-center gap-3">
        <span className="inline-flex shrink-0 items-center gap-1 rounded bg-[#DC2626] px-2.5 py-0.5 text-xs font-bold uppercase tracking-wide text-white">
          <Zap className="h-3 w-3" aria-hidden="true" />
          Info Terkini
        </span>
        <Link
          href={href}
          className="truncate text-sm font-medium text-[#111827] hover:text-[#14532D] hover:underline"
        >
          {current.title}
        </Link>
      </div>

      {items.length > 1 && (
        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            onClick={() => setIndex((prev) => (prev - 1 + items.length) % items.length)}
            aria-label="Info sebelumnya"
            className="rounded border border-[#E5E7EB] bg-white p-1 text-[#4B5563] hover:bg-[#14532D] hover:text-white"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setIndex((prev) => (prev + 1) % items.length)}
            aria-label="Info berikutnya"
            className="rounded border border-[#E5E7EB] bg-white p-1 text-[#4B5563] hover:bg-[#14532D] hover:text-white"
          >
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}
