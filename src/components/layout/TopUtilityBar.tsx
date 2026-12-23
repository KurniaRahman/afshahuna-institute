'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Calendar, Clock, Megaphone } from 'lucide-react';
import type { AnnouncementBarSettings, GeneralSettings } from '@/lib/data/site';

interface TopUtilityBarProps {
  general: GeneralSettings;
  announcement: AnnouncementBarSettings;
}

export function TopUtilityBar({ general, announcement }: TopUtilityBarProps) {
  const [dateLabel, setDateLabel] = useState<string>('');
  const [timeLabel, setTimeLabel] = useState<string>('');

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

      <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-4 py-1.5 text-[11px] sm:px-6">
        <div className="flex flex-wrap items-center gap-3 text-white/90">
          <span className="inline-flex items-center gap-1.5">
            <Calendar className="h-3 w-3 text-[#D1FAE5]" aria-hidden="true" />
            <span>{dateLabel || 'Portal Keilmuan Afshahuna'}</span>
          </span>
          {timeLabel && (
            <span className="hidden items-center gap-1.5 sm:inline-flex">
              <Clock className="h-3 w-3 text-[#D1FAE5]" aria-hidden="true" />
              <span>{timeLabel}</span>
            </span>
          )}
        </div>

        <span className="hidden truncate text-white/75 md:inline">
          {general.tagline}
        </span>
      </div>
    </div>
  );
}
