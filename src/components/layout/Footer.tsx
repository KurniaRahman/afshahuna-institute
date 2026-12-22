import Image from 'next/image';
import Link from 'next/link';
import { Mail, MapPin, Clock, Phone } from 'lucide-react';
import type { GeneralSettings } from '@/lib/data/site';
import { buildWhatsAppUrl } from '@/lib/navigation';

interface FooterProps {
  general: GeneralSettings;
}

export function Footer({ general }: FooterProps) {
  return (
    <footer className="border-t border-[#E5E7EB] bg-[#14532D] text-white">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-2 lg:grid-cols-4">
        <div>
          <div className="flex items-center gap-3">
            <Image
              src="/logo_only.jpeg"
              alt="Afshahuna Institute"
              width={44}
              height={44}
              className="h-11 w-11 rounded-lg bg-white object-cover"
            />
            <div>
              <h3 className="font-heading text-lg font-bold text-white">{general.siteName}</h3>
              <p className="text-xs text-[#D1FAE5]">Studi Naskah &amp; Bahasa</p>
            </div>
          </div>
          <p className="mt-4 text-sm leading-relaxed text-white/85">{general.tagline}</p>
        </div>

        <div>
          <h4 className="font-heading text-sm font-semibold uppercase tracking-wider text-[#D1FAE5]">
            Program &amp; Layanan
          </h4>
          <ul className="mt-4 space-y-2.5 text-sm text-white/85">
            <li>
              <Link href="/katalog-kelas" className="hover:text-white hover:underline">
                Katalog Kelas
              </Link>
            </li>
            <li>
              <Link href="/katalog-kelas?kategori=bahasa-arab" className="hover:text-white hover:underline">
                Kelas Bahasa Arab
              </Link>
            </li>
            <li>
              <Link href="/katalog-kelas?kategori=kajian-turats" className="hover:text-white hover:underline">
                Kajian Turats &amp; Al-Qur&apos;an
              </Link>
            </li>
            <li>
              <Link href="/kelas-intensif" className="hover:text-white hover:underline">
                Kelas Intensif Penelitian
              </Link>
            </li>
            <li>
              <Link href="/proofreading" className="hover:text-white hover:underline">
                Layanan Proofreading
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="font-heading text-sm font-semibold uppercase tracking-wider text-[#D1FAE5]">
            Publikasi &amp; Informasi
          </h4>
          <ul className="mt-4 space-y-2.5 text-sm text-white/85">
            <li>
              <Link href="/esai" className="hover:text-white hover:underline">
                Esai Keilmuan
              </Link>
            </li>
            <li>
              <Link href="/artikel" className="hover:text-white hover:underline">
                Artikel &amp; Kajian Naskah
              </Link>
            </li>
            <li>
              <Link href="/tentang" className="hover:text-white hover:underline">
                Tentang Lembaga
              </Link>
            </li>
            <li>
              <Link href="/bantuan#kirim-tulisan" className="hover:text-white hover:underline">
                Panduan Kirim Tulisan
              </Link>
            </li>
            <li>
              <Link href="/kontak" className="hover:text-white hover:underline">
                Kontak Kami
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="font-heading text-sm font-semibold uppercase tracking-wider text-[#D1FAE5]">
            Sekretariat &amp; Redaksi
          </h4>
          <ul className="mt-4 space-y-3 text-sm text-white/85">
            <li className="flex items-start gap-2.5">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#00A650]" aria-hidden="true" />
              <span>{general.address}</span>
            </li>
            <li className="flex items-start gap-2.5">
              <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#00A650]" aria-hidden="true" />
              <span>{general.operationalHours}</span>
            </li>
            <li className="flex items-start gap-2.5">
              <Mail className="mt-0.5 h-4 w-4 shrink-0 text-[#00A650]" aria-hidden="true" />
              <a href={`mailto:${general.editorialEmail}`} className="hover:text-white hover:underline">
                {general.editorialEmail}
              </a>
            </li>
            <li className="flex items-start gap-2.5">
              <Phone className="mt-0.5 h-4 w-4 shrink-0 text-[#00A650]" aria-hidden="true" />
              <a
                href={buildWhatsAppUrl(general.whatsappNumber)}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-white hover:underline"
              >
                WhatsApp Admin Resmi
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/15 bg-[#0f3f22]">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 py-4 text-xs text-white/80 sm:flex-row sm:px-6">
          <p>&copy; {new Date().getFullYear()} {general.siteName}. Seluruh hak cipta dilindungi.</p>
          <div className="flex items-center gap-4">
            <Link href="/sitemap.xml" className="hover:text-white">
              Sitemap
            </Link>
            <Link href="/admin" className="hover:text-white">
              Portal Redaksi
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
