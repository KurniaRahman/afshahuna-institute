import Image from 'next/image';
import type { ActiveAdSlot } from '@/lib/data/site';

interface AdBannerSlotProps {
  ad: ActiveAdSlot | null;
  tanpaWrapperLuar?: boolean;
  ukuran?: 'banner' | 'sidebar';
}

export function AdBannerSlot({
  ad,
  tanpaWrapperLuar = false,
  ukuran = 'banner',
}: AdBannerSlotProps) {
  const adalahSidebar = ukuran === 'sidebar';

  const kontenSlot = (
    <div className="rounded-xl border border-dashed border-[#D1D5DB] bg-[#F9FAFB] px-4 py-3 sm:px-5 sm:py-4">
      <p className="text-center text-[11px] font-semibold uppercase tracking-[0.22em] text-[#9CA3AF]">
        ADVERTISEMENT
      </p>

      {ad ? (
        <a
          href={ad.targetUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-3 block overflow-hidden rounded-lg border border-[#E5E7EB] bg-white transition-opacity hover:opacity-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00A650] focus-visible:ring-offset-2"
        >
          <div
            className={`relative w-full ${
              adalahSidebar ? 'aspect-[4/3]' : 'h-24 sm:h-32'
            }`}
          >
            <Image
              src={ad.imageDesktopUrl}
              alt={ad.title}
              fill
              className={adalahSidebar ? 'object-cover' : 'hidden object-cover sm:block'}
            />
            {!adalahSidebar && (
              <Image
                src={ad.imageMobileUrl || ad.imageDesktopUrl}
                alt={ad.title}
                fill
                className="object-cover sm:hidden"
              />
            )}
          </div>
        </a>
      ) : (
        <div
          className={adalahSidebar ? 'min-h-[180px] sm:min-h-[220px]' : 'min-h-[96px] sm:min-h-[120px]'}
          aria-label="Ruang iklan tersedia"
        />
      )}
    </div>
  );

  if (tanpaWrapperLuar) {
    return (
      <section aria-label="Banner Promosi" className="w-full">
        {kontenSlot}
      </section>
    );
  }

  return (
    <section aria-label="Banner Promosi" className="mx-auto max-w-7xl px-4 sm:px-6">
      {kontenSlot}
    </section>
  );
}
