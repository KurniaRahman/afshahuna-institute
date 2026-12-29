import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Calendar, CheckCircle2, Globe, MapPin, User } from 'lucide-react';
import { ProgramRegistrationForm } from '@/components/programs/ProgramRegistrationForm';
import { getPublicProgramBySlug } from '@/lib/data/public-programs';
import { formatRupiah } from '@/lib/navigation';

export const revalidate = 120;

interface ProgramDetailPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: ProgramDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const program = await getPublicProgramBySlug(slug);
  if (!program) {
    return { title: 'Program Tidak Ditemukan' };
  }

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';
  const url = `${siteUrl}/program/${program.slug}`;

  return {
    title: program.title,
    description: program.summary,
    alternates: { canonical: url },
    openGraph: {
      title: program.title,
      description: program.summary,
      url,
      images: program.posterUrl ? [{ url: program.posterUrl }] : undefined,
    },
  };
}

export default async function ProgramDetailPage({ params }: ProgramDetailPageProps) {
  const { slug } = await params;
  const program = await getPublicProgramBySlug(slug);
  if (!program) {
    notFound();
  }

  const groupPath =
    program.groupType === 'katalog_kelas' ? '/katalog-kelas' : '/kelas-intensif';
  const groupLabel =
    program.groupType === 'katalog_kelas' ? 'Katalog Kelas' : 'Kelas Intensif';

  const statusBadge =
    program.registrationStatus === 'open'
      ? { label: 'Pendaftaran Dibuka', cls: 'bg-[#D1FAE5] text-[#14532D]' }
      : program.registrationStatus === 'limited'
        ? { label: 'Kuota Terbatas', cls: 'bg-[#D97706]/15 text-[#D97706]' }
        : { label: 'Pendaftaran Ditutup', cls: 'bg-[#DC2626]/15 text-[#DC2626]' };

  return (
    <main className="pb-16 pt-6">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <nav aria-label="Breadcrumb" className="mb-6 text-xs text-[#4B5563]">
          <Link href="/" className="hover:text-[#14532D] hover:underline">
            Beranda
          </Link>
          <span className="mx-2">/</span>
          <Link href={groupPath} className="hover:text-[#14532D] hover:underline">
            {groupLabel}
          </Link>
          <span className="mx-2">/</span>
          <Link
            href={`${groupPath}?kategori=${program.categorySlug}`}
            className="hover:text-[#14532D] hover:underline"
          >
            {program.categoryName}
          </Link>
        </nav>

        <div className="grid gap-10 lg:grid-cols-12">
          {/* Kolom Kiri (Detail Program, 7 cols) */}
          <div className="space-y-8 lg:col-span-7">
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-md bg-[#14532D] px-3 py-1 text-xs font-semibold text-white">
                  {program.categoryName}
                </span>

                {program.deliveryMode === 'online' && (
                  <span className="inline-flex items-center gap-1 rounded-md bg-[#00A650] px-2.5 py-1 text-xs font-semibold text-white">
                    <Globe className="h-3.5 w-3.5" aria-hidden="true" />
                    Online
                  </span>
                )}
                {program.deliveryMode === 'offline' && (
                  <span className="inline-flex items-center gap-1 rounded-md bg-[#D97706] px-2.5 py-1 text-xs font-semibold text-white">
                    <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                    Offline
                  </span>
                )}
                {program.deliveryMode === 'hybrid' && (
                  <span className="rounded-md bg-[#14532D] px-2.5 py-1 text-xs font-semibold text-white">
                    Hybrid (Online &amp; Offline)
                  </span>
                )}

                <span className={`rounded-md px-2.5 py-1 text-xs font-semibold ${statusBadge.cls}`}>
                  {statusBadge.label}
                </span>

                {program.badgeLabel && (
                  <span className="rounded-md bg-[#DC2626] px-2.5 py-1 text-xs font-semibold text-white">
                    {program.badgeLabel}
                  </span>
                )}
              </div>

              <h1 className="font-heading text-2xl font-bold leading-tight text-[#111827] sm:text-3xl lg:text-4xl">
                {program.title}
              </h1>

              <p className="text-xs leading-relaxed text-[#4B5563] sm:text-sm lg:text-base">{program.summary}</p>
            </div>

            {program.posterUrl && (
              <div className="relative aspect-video w-full overflow-hidden rounded-xl border border-[#E5E7EB] bg-[#F4F7F5]">
                <Image
                  src={program.posterUrl}
                  alt={program.title}
                  fill
                  className="object-cover"
                  priority
                />
              </div>
            )}

            {/* Info Ringkas Pelaksanaan */}
            <div className="grid gap-4 rounded-xl border border-[#E5E7EB] bg-[#F4F7F5] p-5 sm:grid-cols-2">
              <div className="flex items-start gap-3">
                <User className="mt-0.5 h-5 w-5 shrink-0 text-[#14532D]" aria-hidden="true" />
                <div>
                  <p className="text-xs font-semibold uppercase text-[#4B5563]">Pembimbing</p>
                  <p className="text-sm font-bold text-[#111827]">{program.instructorName}</p>
                  {program.instructorTitle && (
                    <p className="text-xs text-[#4B5563]">{program.instructorTitle}</p>
                  )}
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Calendar className="mt-0.5 h-5 w-5 shrink-0 text-[#14532D]" aria-hidden="true" />
                <div>
                  <p className="text-xs font-semibold uppercase text-[#4B5563]">Jadwal</p>
                  <p className="text-sm font-bold text-[#111827]">{program.scheduleInfo}</p>
                </div>
              </div>

              {(program.deliveryMode === 'offline' || program.deliveryMode === 'hybrid') &&
                program.offlineLocation && (
                  <div className="flex items-start gap-3 sm:col-span-2">
                    <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-[#D97706]" aria-hidden="true" />
                    <div>
                      <p className="text-xs font-semibold uppercase text-[#4B5563]">
                        Lokasi Tatap Muka (Offline)
                      </p>
                      <p className="text-sm font-bold text-[#111827]">{program.offlineLocation}</p>
                    </div>
                  </div>
                )}
            </div>

            {/* Deskripsi Lengkap */}
            <section className="space-y-3">
              <h2 className="border-l-4 border-[#00A650] pl-3 font-heading text-lg font-bold text-[#111827] sm:text-xl">
                Tentang Program
              </h2>
              <div
                className="article-prose"
                dangerouslySetInnerHTML={{ __html: program.description }}
              />
            </section>

            {/* Rincian Silabus */}
            {program.syllabusItems.length > 0 && (
              <section className="rounded-xl border border-[#E5E7EB] bg-[#F4F7F5] p-4 sm:p-6">
                <h2 className="font-heading text-base font-bold text-[#111827] sm:text-lg">
                  Rincian Silabus &amp; Materi
                </h2>
                <ul className="mt-4 space-y-2.5">
                  {program.syllabusItems.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2.5 text-xs text-[#111827] sm:text-sm">
                      <CheckCircle2
                        className="mt-0.5 h-4 w-4 shrink-0 text-[#00A650]"
                        aria-hidden="true"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </div>

          {/* Kolom Kanan (Biaya & Form Pendaftaran, 5 cols — Bebas Iklan) */}
          <aside className="space-y-6 lg:col-span-5">
            <div className="rounded-xl border border-[#14532D]/20 bg-[#F4F7F5] p-6">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#4B5563]">
                Investasi Program
              </p>

              {program.discountPrice !== null && program.discountPrice < program.price ? (
                <div className="mt-2 flex flex-wrap items-baseline gap-3">
                  <span className="font-heading text-2xl font-bold text-[#14532D] sm:text-3xl">
                    {formatRupiah(program.discountPrice)}
                  </span>
                  <span className="text-sm text-[#DC2626] line-through sm:text-base">
                    {formatRupiah(program.price)}
                  </span>
                </div>
              ) : (
                <p className="mt-2 font-heading text-2xl font-bold text-[#14532D] sm:text-3xl">
                  {program.price > 0 ? formatRupiah(program.price) : 'Gratis / Konsultasi'}
                </p>
              )}
            </div>

            <ProgramRegistrationForm
              programId={program.id}
              programTitle={program.title}
              deliveryMode={program.deliveryMode}
              registrationStatus={program.registrationStatus}
            />
          </aside>
        </div>
      </div>
    </main>
  );
}
