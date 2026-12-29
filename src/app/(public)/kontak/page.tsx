import type { Metadata } from 'next';
import Link from 'next/link';
import {
  Clock,
  Facebook,
  Instagram,
  Mail,
  MapPin,
  MessageCircle,
  Youtube,
} from 'lucide-react';
import { getSiteSettings } from '@/lib/data/site';
import { getStaticPagesData } from '@/lib/data/static-pages';
import { buildWhatsAppUrl } from '@/lib/navigation';

export const revalidate = 300;

export const metadata: Metadata = {
  title: 'Kontak Sekretariat & Redaksi',
  description:
    'Alamat sekretariat, nomor WhatsApp resmi admin, email redaksi, jam operasional, dan saluran media sosial Afshahuna Institute.',
};

export default async function KontakPage() {
  const [{ general }, { contact }] = await Promise.all([
    getSiteSettings(),
    getStaticPagesData(),
  ]);

  return (
    <main className="pb-16">
      <section className="border-b border-[#E5E7EB] bg-[#F4F7F5] py-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <nav aria-label="Breadcrumb" className="text-xs text-[#4B5563]">
            <Link href="/" className="hover:text-[#14532D] hover:underline">
              Beranda
            </Link>
            <span className="mx-2">/</span>
            <span className="font-semibold text-[#14532D]">Kontak</span>
          </nav>

          <h1 className="mt-3 max-w-3xl font-heading text-2xl font-bold leading-tight text-[#111827] sm:text-3xl lg:text-4xl">
            {contact.title}
          </h1>
          <p className="mt-2 max-w-2xl text-xs leading-relaxed text-[#4B5563] sm:text-sm lg:text-base">
            {contact.description}
          </p>
        </div>
      </section>

      <section className="mx-auto mt-10 max-w-7xl px-4 sm:px-6">
        <div className="grid gap-6 md:grid-cols-2">
          <div className="space-y-4 rounded-2xl border border-[#E5E7EB] bg-white p-5 shadow-sm sm:p-6">
            <h2 className="font-heading text-base font-bold text-[#111827] sm:text-lg">
              Saluran Komunikasi Resmi
            </h2>

            <div className="space-y-4 text-xs text-[#4B5563] sm:text-sm">
              <div className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-[#14532D]" aria-hidden="true" />
                <div>
                  <p className="font-semibold text-[#111827]">Alamat Sekretariat</p>
                  <p className="mt-0.5">{general.address}</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Clock className="mt-0.5 h-5 w-5 shrink-0 text-[#14532D]" aria-hidden="true" />
                <div>
                  <p className="font-semibold text-[#111827]">Jam Operasional Layanan</p>
                  <p className="mt-0.5">{general.operationalHours}</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Mail className="mt-0.5 h-5 w-5 shrink-0 text-[#14532D]" aria-hidden="true" />
                <div>
                  <p className="font-semibold text-[#111827]">Email Redaksi &amp; Admin</p>
                  <a
                    href={`mailto:${general.editorialEmail}`}
                    className="mt-0.5 inline-block font-medium text-[#14532D] hover:underline"
                  >
                    {general.editorialEmail}
                  </a>
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-col justify-between space-y-6 rounded-2xl bg-[#14532D] p-5 text-white shadow-sm sm:p-6">
            <div>
              <h2 className="font-heading text-lg font-bold sm:text-xl">
                Konsultasi Cepat WhatsApp &amp; Media Sosial
              </h2>
              <p className="mt-2 text-xs leading-relaxed text-white/85 sm:text-sm">
                Untuk informasi pendaftaran kelas Online/Offline, jadwal pendampingan riset, atau estimasi layanan Proofreading, hubungi admin kami langsung melalui WhatsApp.
              </p>

              <a
                href={buildWhatsAppUrl(general.whatsappNumber)}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[#00A650] px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#008f45] sm:px-5 sm:py-3 sm:text-sm"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                <span>Chat WhatsApp Admin Resmi</span>
              </a>
            </div>

            <div className="border-t border-white/15 pt-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#D1FAE5]">
                Media Sosial Resmi
              </p>
              <div className="mt-3 flex flex-wrap gap-3">
                {general.socials.instagram && (
                  <a
                    href={general.socials.instagram}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-lg border border-white/25 px-3 py-1.5 text-xs font-medium text-white hover:bg-white/10"
                  >
                    <Instagram className="h-4 w-4" aria-hidden="true" />
                    <span>Instagram</span>
                  </a>
                )}
                {general.socials.youtube && (
                  <a
                    href={general.socials.youtube}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-lg border border-white/25 px-3 py-1.5 text-xs font-medium text-white hover:bg-white/10"
                  >
                    <Youtube className="h-4 w-4" aria-hidden="true" />
                    <span>YouTube</span>
                  </a>
                )}
                {general.socials.facebook && (
                  <a
                    href={general.socials.facebook}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-lg border border-white/25 px-3 py-1.5 text-xs font-medium text-white hover:bg-white/10"
                  >
                    <Facebook className="h-4 w-4" aria-hidden="true" />
                    <span>Facebook</span>
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
