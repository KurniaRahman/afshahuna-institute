import Image from 'next/image';
import Link from 'next/link';
import { Calendar, Globe, MapPin, User } from 'lucide-react';
import type { PublicProgramSummary } from '@/lib/data/site';
import { formatRupiah } from '@/lib/navigation';

interface ProgramCardProps {
  program: PublicProgramSummary;
}

export function ProgramCard({ program }: ProgramCardProps) {
  const isOnline = program.deliveryMode === 'online';
  const isOffline = program.deliveryMode === 'offline';

  return (
    <article className="flex flex-col overflow-hidden rounded-xl border border-[#E5E7EB] bg-white shadow-sm transition-shadow hover:shadow-md">
      <div className="relative aspect-video w-full bg-[#F4F7F5]">
        {program.posterUrl ? (
          <Image
            src={program.posterUrl}
            alt={program.title}
            fill
            className="object-cover"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#14532D] to-[#1e6b3d] p-4 text-center text-white">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#D1FAE5]">
              {program.categoryName}
            </span>
            <span className="mt-1 line-clamp-2 font-heading text-sm font-bold">
              {program.title}
            </span>
          </div>
        )}

        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          {isOnline && (
            <span className="inline-flex items-center gap-1 rounded-md bg-[#00A650] px-2.5 py-1 text-xs font-semibold text-white shadow-sm">
              <Globe className="h-3 w-3" aria-hidden="true" />
              Online
            </span>
          )}
          {isOffline && (
            <span className="inline-flex items-center gap-1 rounded-md bg-[#D97706] px-2.5 py-1 text-xs font-semibold text-white shadow-sm">
              <MapPin className="h-3 w-3" aria-hidden="true" />
              Offline
            </span>
          )}
          {program.deliveryMode === 'hybrid' && (
            <span className="inline-flex items-center gap-1 rounded-md bg-[#14532D] px-2.5 py-1 text-xs font-semibold text-white shadow-sm">
              Online &amp; Offline
            </span>
          )}
          {program.badgeLabel && (
            <span className="rounded-md bg-[#DC2626] px-2.5 py-1 text-xs font-semibold text-white shadow-sm">
              {program.badgeLabel}
            </span>
          )}
        </div>
      </div>

      <div className="flex flex-1 flex-col justify-between p-5">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wide text-[#00A650]">
            {program.categoryName}
          </span>
          <h3 className="mt-1.5 font-heading text-base font-bold leading-snug text-[#111827]">
            <Link href={`/program/${program.slug}`} className="hover:text-[#14532D]">
              {program.title}
            </Link>
          </h3>

          <div className="mt-3 space-y-1.5 text-xs text-[#4B5563]">
            <p className="flex items-center gap-1.5">
              <User className="h-3.5 w-3.5 shrink-0 text-[#14532D]" aria-hidden="true" />
              <span>{program.instructorName}</span>
            </p>
            <p className="flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5 shrink-0 text-[#14532D]" aria-hidden="true" />
              <span>{program.scheduleInfo}</span>
            </p>
            {(isOffline || program.deliveryMode === 'hybrid') && program.offlineLocation && (
              <p className="flex items-center gap-1.5 font-medium text-[#D97706]">
                <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{program.offlineLocation}</span>
              </p>
            )}
          </div>
        </div>

        <div className="mt-5 flex items-end justify-between gap-3 border-t border-[#E5E7EB] pt-4">
          <div>
            {program.discountPrice !== null && program.discountPrice < program.price ? (
              <>
                <span className="block text-xs text-[#DC2626] line-through">
                  {formatRupiah(program.price)}
                </span>
                <span className="font-heading text-base font-bold text-[#14532D]">
                  {formatRupiah(program.discountPrice)}
                </span>
              </>
            ) : (
              <span className="font-heading text-base font-bold text-[#14532D]">
                {program.price > 0 ? formatRupiah(program.price) : 'Gratis / Konsultasi'}
              </span>
            )}
          </div>

          <Link
            href={`/program/${program.slug}`}
            className="rounded-lg bg-[#14532D] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#0f3f22]"
          >
            Lihat Detail
          </Link>
        </div>
      </div>
    </article>
  );
}
