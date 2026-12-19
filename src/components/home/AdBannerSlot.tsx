import Image from 'next/image';
import type { ActiveAdSlot } from '@/lib/data/site';

interface AdBannerSlotProps {
  ad: ActiveAdSlot | null;
}

export function AdBannerSlot({ ad }: AdBannerSlotProps) {
  if (!ad) return null;

  return (
    <section aria-label="Banner Promosi" className="mx-auto max-w-7xl px-4 sm:px-6">
      <a
        href={ad.targetUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="block overflow-hidden rounded-xl border border-[#E5E7EB] bg-[#F4F7F5]"
      >
        <div className="relative h-24 w-full sm:h-32">
          <Image
            src={ad.imageDesktopUrl}
            alt={ad.title}
            fill
            className="hidden object-cover sm:block"
          />
          <Image
            src={ad.imageMobileUrl || ad.imageDesktopUrl}
            alt={ad.title}
            fill
            className="object-cover sm:hidden"
          />
        </div>
      </a>
    </section>
  );
}
