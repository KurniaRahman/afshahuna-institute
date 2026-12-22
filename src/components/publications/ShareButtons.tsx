'use client';

import { useState } from 'react';
import { Check, Copy, Share2 } from 'lucide-react';

interface ShareButtonsProps {
  title: string;
  url: string;
}

export function ShareButtons({ title, url }: ShareButtonsProps) {
  const [copied, setCopied] = useState(false);

  const encodedUrl = encodeURIComponent(url);
  const encodedTitle = encodeURIComponent(title);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback ignored if clipboard unavailable
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-2 border-y border-[#E5E7EB] py-4">
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-[#4B5563]">
        <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
        Bagikan:
      </span>

      <a
        href={`https://wa.me/?text=${encodedTitle}%20${encodedUrl}`}
        target="_blank"
        rel="noopener noreferrer"
        className="rounded-lg bg-[#00A650] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#008f45]"
      >
        WhatsApp
      </a>

      <a
        href={`https://twitter.com/intent/tweet?text=${encodedTitle}&url=${encodedUrl}`}
        target="_blank"
        rel="noopener noreferrer"
        className="rounded-lg bg-[#111827] px-3 py-1.5 text-xs font-semibold text-white hover:bg-black"
      >
        X
      </a>

      <a
        href={`https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`}
        target="_blank"
        rel="noopener noreferrer"
        className="rounded-lg bg-[#14532D] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#0f3f22]"
      >
        Facebook
      </a>

      <button
        type="button"
        onClick={handleCopy}
        className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5E7EB] bg-[#F4F7F5] px-3 py-1.5 text-xs font-semibold text-[#111827] hover:bg-[#D1FAE5]"
      >
        {copied ? (
          <>
            <Check className="h-3.5 w-3.5 text-[#00A650]" />
            <span>Tautan Disalin</span>
          </>
        ) : (
          <>
            <Copy className="h-3.5 w-3.5" />
            <span>Salin Tautan</span>
          </>
        )}
      </button>
    </div>
  );
}
