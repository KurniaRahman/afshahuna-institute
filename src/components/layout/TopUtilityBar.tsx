'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Calendar, Clock, Instagram, Youtube, Facebook, PenLine, Search, X, Megaphone } from 'lucide-react';
import type { AnnouncementBarSettings, GeneralSettings } from '@/lib/data/site';

interface TopUtilityBarProps {
  general: GeneralSettings;
  announcement: AnnouncementBarSettings;
}

export function TopUtilityBar({ general, announcement }: TopUtilityBarProps) {
  const router = useRouter();
  const [dateLabel, setDateLabel] = useState<string>('');
  const [timeLabel, setTimeLabel] = useState<string>('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      setDateLabel(
        new Intl.DateTimeFormat('id-ID', {
          weekday: 'long',
          day: 'numeric',
          month: 'long',
          year: 'numeric',
          timeZone: 'Asia/Jakarta',
        }).format(now)
      );
      const timeFormatted = new Intl.DateTimeFormat('id-ID', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
        timeZone: 'Asia/Jakarta',
      }).format(now);
      setTimeLabel(`${timeFormatted} WIB`);
    };

    updateClock();
    const timer = setInterval(updateClock, 30_000);
    return () => clearInterval(timer);
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    if (!q) return;
    setSearchOpen(false);
    router.push(`/artikel?q=${encodeURIComponent(q)}`);
  };

  return (
    <div className="bg-[#14532D] text-white">
      {announcement.isActive && announcement.text && (
        <div className="border-b border-white/15 bg-[#0f3f22] px-4 py-1.5 text-xs">
          <div className="mx-auto flex max-w-7xl items-center justify-center gap-2 text-center">
            <Megaphone className="h-3.5 w-3.5 shrink-0 text-[#00A650]" aria-hidden="true" />
            <span className="line-clamp-1 font-medium text-white/95">{announcement.text}</span>
            {announcement.linkUrl && (
              <Link
                href={announcement.linkUrl}
                className="shrink-0 font-semibold text-[#D1FAE5] underline underline-offset-2 hover:text-white"
              >
                {announcement.linkLabel || 'Selengkapnya'}
              </Link>
            )}
          </div>
        </div>
      )}

      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-2 text-xs sm:px-6">
        <div className="flex flex-wrap items-center gap-3 text-white/90">
          <span className="inline-flex items-center gap-1.5">
            <Calendar className="h-3.5 w-3.5 text-[#D1FAE5]" aria-hidden="true" />
            <span>{dateLabel || 'Portal Keilmuan Afshahuna'}</span>
          </span>
          {timeLabel && (
            <span className="hidden items-center gap-1.5 sm:inline-flex">
              <Clock className="h-3.5 w-3.5 text-[#D1FAE5]" aria-hidden="true" />
              <span>{timeLabel}</span>
            </span>
          )}
        </div>

        <div className="flex items-center gap-3">
          <div className="hidden items-center gap-2 border-r border-white/20 pr-3 sm:flex">
            {general.socials.youtube && (
              <a
                href={general.socials.youtube}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="YouTube Afshahuna Institute"
                className="rounded p-1 text-white/85 transition-colors hover:bg-white/10 hover:text-white"
              >
                <Youtube className="h-3.5 w-3.5" />
              </a>
            )}
            {general.socials.instagram && (
              <a
                href={general.socials.instagram}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram Afshahuna Institute"
                className="rounded p-1 text-white/85 transition-colors hover:bg-white/10 hover:text-white"
              >
                <Instagram className="h-3.5 w-3.5" />
              </a>
            )}
            {general.socials.facebook && (
              <a
                href={general.socials.facebook}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook Afshahuna Institute"
                className="rounded p-1 text-white/85 transition-colors hover:bg-white/10 hover:text-white"
              >
                <Facebook className="h-3.5 w-3.5" />
              </a>
            )}
          </div>

          <Link
            href="/bantuan#kirim-tulisan"
            className="inline-flex items-center gap-1.5 rounded-md bg-[#00A650] px-2.5 py-1 font-semibold text-white transition-colors hover:bg-[#008f45]"
          >
            <PenLine className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Kirim Tulisan</span>
          </Link>

          <button
            type="button"
            onClick={() => setSearchOpen((prev) => !prev)}
            aria-label="Cari artikel dan esai"
            className="inline-flex items-center gap-1 rounded-md border border-white/20 px-2 py-1 text-white/95 transition-colors hover:bg-white/10"
          >
            {searchOpen ? <X className="h-3.5 w-3.5" /> : <Search className="h-3.5 w-3.5" />}
            <span className="hidden md:inline">Cari</span>
          </button>
        </div>
      </div>

      {searchOpen && (
        <div className="border-t border-white/15 bg-[#0f3f22] px-4 py-2.5">
          <form
            onSubmit={handleSearchSubmit}
            className="mx-auto flex max-w-2xl items-center gap-2"
          >
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari kajian naskah, esai, atau berita keilmuan..."
              className="w-full rounded-lg border border-white/25 bg-white px-3 py-1.5 text-sm text-[#111827] placeholder:text-[#4B5563] focus:outline-none focus:ring-2 focus:ring-[#00A650]"
              autoFocus
            />
            <button
              type="submit"
              className="shrink-0 rounded-lg bg-[#00A650] px-4 py-1.5 text-sm font-semibold text-white hover:bg-[#008f45]"
            >
              Cari
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
