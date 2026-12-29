import Link from 'next/link';
import { Calendar, Clock, FileText, User } from 'lucide-react';
import { SampulArtikel } from '@/components/publications/SampulArtikel';

interface KartuPublikasiProps {
  href: string;
  judul: string;
  ringkasan: string;
  coverImageUrl?: string | null;
  namaKategori: string;
  labelKanan?: string;
  adaPdf?: boolean;
  namaPenulis: string;
  tanggalTerbit: string;
  estimasiBacaMenit?: number;
  headingLevel?: 'h2' | 'h3';
}

function formatTanggalPublikasi(iso: string): string {
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(new Date(iso));
}

export function KartuPublikasi({
  href,
  judul,
  ringkasan,
  coverImageUrl,
  namaKategori,
  labelKanan,
  adaPdf = false,
  namaPenulis,
  tanggalTerbit,
  estimasiBacaMenit,
  headingLevel = 'h3',
}: KartuPublikasiProps) {
  const TagJudul = headingLevel;

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-xl border border-[#E5E7EB] bg-white shadow-sm transition-all duration-200 ease-out hover:-translate-y-1 hover:border-[#14532D]/25 hover:shadow-md active:scale-[0.99] motion-reduce:transform-none motion-reduce:transition-none">
      <Link
        href={href}
        className="block cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00A650] focus-visible:ring-offset-2"
      >
        <SampulArtikel src={coverImageUrl} alt={judul} />
      </Link>

      <div className="flex flex-1 flex-col justify-between p-4 sm:p-5 lg:p-6">
        <div className="flex flex-1 flex-col">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="rounded-md bg-[#D1FAE5] px-2 py-0.5 text-[11px] font-semibold text-[#14532D] sm:px-2.5 sm:py-1 sm:text-xs">
              {namaKategori}
            </span>
            {adaPdf ? (
              <span className="inline-flex items-center gap-1 rounded bg-[#F4F7F5] px-2 py-0.5 text-[10px] font-semibold text-[#14532D] sm:text-[11px]">
                <FileText className="h-3 w-3 text-[#00A650]" aria-hidden="true" />
                PDF Kajian
              </span>
            ) : (
              labelKanan && (
                <span className="text-[11px] font-medium uppercase text-[#4B5563] sm:text-xs">
                  {labelKanan}
                </span>
              )
            )}
          </div>

          <TagJudul className="mt-2.5 line-clamp-2 font-heading text-sm font-semibold leading-snug text-[#111827] sm:mt-3 sm:text-base lg:text-lg">
            <Link
              href={href}
              className="cursor-pointer rounded transition-colors hover:text-[#14532D] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00A650] focus-visible:ring-offset-2"
            >
              {judul}
            </Link>
          </TagJudul>

          <p className="mt-2 hidden leading-relaxed text-[#4B5563] sm:line-clamp-3 sm:text-sm lg:text-[15px]">
            {ringkasan}
          </p>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#E5E7EB] pt-3 text-[11px] text-[#4B5563] sm:mt-5 sm:text-xs">
          <span className="inline-flex min-w-0 items-center gap-1 font-medium text-[#111827]">
            <User className="h-3.5 w-3.5 shrink-0 text-[#14532D]" aria-hidden="true" />
            <span className="truncate">{namaPenulis}</span>
          </span>
          <div className="flex shrink-0 items-center gap-2.5">
            {typeof estimasiBacaMenit === 'number' && (
              <span className="inline-flex items-center gap-1">
                <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                {estimasiBacaMenit}m
              </span>
            )}
            <span className="inline-flex items-center gap-1">
              <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
              {formatTanggalPublikasi(tanggalTerbit)}
            </span>
          </div>
        </div>
      </div>
    </article>
  );
}
