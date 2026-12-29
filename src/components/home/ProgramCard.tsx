import Link from 'next/link';
import { ArrowRight, Calendar, Globe, MapPin, User } from 'lucide-react';
import { SampulArtikel } from '@/components/publications/SampulArtikel';
import type { PublicProgramSummary } from '@/lib/data/site';
import { formatRupiah } from '@/lib/navigation';

interface ProgramCardProps {
  program: PublicProgramSummary;
}

export function ProgramCard({ program }: ProgramCardProps) {
  const isOnline = program.deliveryMode === 'online';
  const isOffline = program.deliveryMode === 'offline';
  const detailHref = `/program/${program.slug}`;

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-xl border border-[#E5E7EB] bg-white shadow-sm transition-all duration-200 ease-out hover:-translate-y-1 hover:border-[#14532D]/25 hover:shadow-md active:scale-[0.99] motion-reduce:transform-none motion-reduce:transition-none">
      <Link
        href={detailHref}
        className="relative block w-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00A650] focus-visible:ring-offset-2"
      >
        <SampulArtikel src={program.posterUrl} alt={program.title} />

        <div className="absolute left-2 top-2 flex flex-wrap gap-1 sm:left-3 sm:top-3 sm:gap-1.5">
          {isOnline && (
            <span className="inline-flex items-center gap-1 rounded-md bg-[#00A650] px-1.5 py-0.5 text-[10px] font-semibold text-white shadow-sm sm:px-2.5 sm:py-1 sm:text-xs">
              <Globe className="h-2.5 w-2.5 sm:h-3 sm:w-3" aria-hidden="true" />
              Online
            </span>
          )}
          {isOffline && (
            <span className="inline-flex items-center gap-1 rounded-md bg-[#D97706] px-1.5 py-0.5 text-[10px] font-semibold text-white shadow-sm sm:px-2.5 sm:py-1 sm:text-xs">
              <MapPin className="h-2.5 w-2.5 sm:h-3 sm:w-3" aria-hidden="true" />
              Offline
            </span>
          )}
          {program.deliveryMode === 'hybrid' && (
            <span className="inline-flex items-center gap-1 rounded-md bg-[#14532D] px-1.5 py-0.5 text-[10px] font-semibold text-white shadow-sm sm:px-2.5 sm:py-1 sm:text-xs">
              Online &amp; Offline
            </span>
          )}
          {program.badgeLabel && (
            <span className="rounded-md bg-[#DC2626] px-1.5 py-0.5 text-[10px] font-semibold text-white shadow-sm sm:px-2.5 sm:py-1 sm:text-xs">
              {program.badgeLabel}
            </span>
          )}
        </div>
      </Link>

      <div className="flex flex-1 flex-col justify-between p-3 sm:p-5 lg:p-6">
        <div className="flex flex-1 flex-col">
          <span className="truncate text-[10px] font-semibold uppercase tracking-wide text-[#00A650] sm:text-xs">
            {program.categoryName}
          </span>
          <h3 className="mt-1 line-clamp-2 font-heading text-xs font-semibold leading-snug text-[#111827] sm:mt-1.5 sm:text-base lg:text-lg">
            <Link
              href={detailHref}
              className="cursor-pointer rounded transition-colors hover:text-[#14532D] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00A650] focus-visible:ring-offset-2"
            >
              {program.title}
            </Link>
          </h3>

          <div className="mt-2 space-y-1 text-[11px] text-[#4B5563] sm:mt-3 sm:space-y-1.5 sm:text-xs">
            <p className="flex items-center gap-1 sm:gap-1.5">
              <User className="h-3 w-3 shrink-0 text-[#14532D] sm:h-3.5 sm:w-3.5" aria-hidden="true" />
              <span className="truncate">{program.instructorName}</span>
            </p>
            <p className="flex items-center gap-1 sm:gap-1.5">
              <Calendar className="h-3 w-3 shrink-0 text-[#14532D] sm:h-3.5 sm:w-3.5" aria-hidden="true" />
              <span className="truncate">{program.scheduleInfo}</span>
            </p>
            {(isOffline || program.deliveryMode === 'hybrid') && program.offlineLocation && (
              <p className="flex items-center gap-1 font-medium text-[#D97706] sm:gap-1.5">
                <MapPin className="h-3 w-3 shrink-0 sm:h-3.5 sm:w-3.5" aria-hidden="true" />
                <span className="truncate">{program.offlineLocation}</span>
              </p>
            )}
          </div>
        </div>

        <div className="mt-3 flex flex-col items-start gap-2 border-t border-[#E5E7EB] pt-2.5 sm:mt-5 sm:flex-row sm:items-end sm:justify-between sm:gap-3 sm:pt-4">
          <div>
            {program.discountPrice !== null && program.discountPrice < program.price ? (
              <>
                <span className="block text-[10px] text-[#DC2626] line-through sm:text-xs">
                  {formatRupiah(program.price)}
                </span>
                <span className="font-heading text-xs font-bold text-[#14532D] sm:text-base">
                  {formatRupiah(program.discountPrice)}
                </span>
              </>
            ) : (
              <span className="font-heading text-xs font-bold text-[#14532D] sm:text-base">
                {program.price > 0 ? formatRupiah(program.price) : 'Gratis / Konsultasi'}
              </span>
            )}
          </div>

          <Link
            href={detailHref}
            className="inline-flex w-full cursor-pointer items-center justify-center gap-1 rounded-lg bg-[#14532D] px-2.5 py-1.5 text-[11px] font-semibold text-white transition-all duration-200 hover:bg-[#0f3f22] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00A650] focus-visible:ring-offset-2 motion-reduce:transform-none motion-reduce:transition-none sm:w-auto sm:px-3.5 sm:py-2 sm:text-xs"
          >
            <span>Lihat Detail</span>
            <ArrowRight
              className="h-3 w-3 transition-transform duration-200 group-hover:translate-x-1 motion-reduce:transform-none motion-reduce:transition-none sm:h-3.5 sm:w-3.5"
              aria-hidden="true"
            />
          </Link>
        </div>
      </div>
    </article>
  );
}
