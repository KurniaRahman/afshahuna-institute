import Image from 'next/image';
import Link from 'next/link';
import {
  ArrowUpRight,
  Clock,
  Facebook,
  Instagram,
  Mail,
  MapPin,
  Youtube,
} from 'lucide-react';
import type { GeneralSettings } from '@/lib/data/site';
import { buildWhatsAppUrl } from '@/lib/navigation';

interface FooterProps {
  general: GeneralSettings;
}

interface TautanFooter {
  label: string;
  href: string;
}

const daftarProgram: TautanFooter[] = [
  { label: 'Katalog Kelas', href: '/katalog-kelas' },
  { label: 'Bahasa Arab', href: '/katalog-kelas?kategori=bahasa-arab' },
  { label: "Kajian Turats & Al-Qur'an", href: '/katalog-kelas?kategori=kajian-turats' },
  { label: 'Kelas Intensif Riset', href: '/kelas-intensif' },
  { label: 'Layanan Proofreading', href: '/proofreading' },
];

const daftarPublikasi: TautanFooter[] = [
  { label: 'Esai Keilmuan', href: '/esai' },
  { label: 'Artikel & Kajian Naskah', href: '/artikel' },
  { label: 'Panduan Kirim Tulisan', href: '/bantuan#kirim-tulisan' },
];

const daftarLembaga: TautanFooter[] = [
  { label: 'Tentang Afshahuna', href: '/tentang' },
  { label: 'Kontak & Lokasi', href: '/kontak' },
  { label: 'Pusat Bantuan & FAQ', href: '/bantuan' },
];

function renderKolomTautan(judulKolom: string, daftarTautan: TautanFooter[]) {
  return (
    <div>
      <h4 className="text-[11px] font-bold uppercase tracking-widest text-[#86EFAC]">
        {judulKolom}
      </h4>
      <ul className="mt-4 space-y-2.5 text-sm text-white/85">
        {daftarTautan.map((tautan) => (
          <li key={tautan.href}>
            <Link
              href={tautan.href}
              className="underline-offset-4 transition-colors hover:text-white hover:underline"
            >
              {tautan.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function Footer({ general }: FooterProps) {
  const daftarSosial = [
    {
      nama: 'Instagram',
      url: general.socials.instagram,
      ikon: Instagram,
    },
    {
      nama: 'Facebook',
      url: general.socials.facebook,
      ikon: Facebook,
    },
    {
      nama: 'YouTube',
      url: general.socials.youtube,
      ikon: Youtube,
    },
  ].filter((item): item is { nama: string; url: string; ikon: typeof Instagram } =>
    Boolean(item.url)
  );

  return (
    <footer className="border-t border-[#00A650] bg-[#14532D] text-white">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:py-14">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Kolom Identitas Editorial & Sekretariat */}
          <div className="space-y-6 lg:col-span-5">
            <div>
              <Link href="/" className="inline-flex items-center">
                <Image
                  src="/logo_tulisan_terang.png"
                  alt={general.siteName}
                  width={220}
                  height={66}
                  className="h-10 w-auto object-contain"
                />
              </Link>
              <p className="mt-3 max-w-md text-sm leading-relaxed text-white/80">
                {general.tagline}
              </p>
            </div>

            <div className="space-y-2 border-l-2 border-[#00A650] pl-4 text-xs text-white/80">
              <p className="flex items-center gap-2">
                <MapPin className="h-3.5 w-3.5 shrink-0 text-[#86EFAC]" aria-hidden="true" />
                <span>{general.address}</span>
              </p>
              <p className="flex items-center gap-2">
                <Clock className="h-3.5 w-3.5 shrink-0 text-[#86EFAC]" aria-hidden="true" />
                <span>{general.operationalHours}</span>
              </p>
              <p className="flex items-center gap-2">
                <Mail className="h-3.5 w-3.5 shrink-0 text-[#86EFAC]" aria-hidden="true" />
                <a
                  href={`mailto:${general.editorialEmail}`}
                  className="font-medium text-white/85 underline-offset-4 hover:text-white hover:underline"
                >
                  {general.editorialEmail}
                </a>
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              {daftarSosial.map((sosial) => {
                const Ikon = sosial.ikon;
                return (
                  <a
                    key={sosial.nama}
                    href={sosial.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${sosial.nama} Afshahuna Institute`}
                    className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-transparent text-white/85 transition-colors hover:border-white/55 hover:bg-white/10 hover:text-white"
                  >
                    <Ikon className="h-4 w-4" />
                  </a>
                );
              })}

              <a
                href={buildWhatsAppUrl(general.whatsappNumber)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-transparent px-3.5 py-2 text-xs font-semibold text-white/90 transition-colors hover:border-white/60 hover:bg-white/10 hover:text-white"
              >
                <span>Hubungi Sekretariat</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>

          {/* Kolom Navigasi Terstruktur */}
          <div className="grid gap-8 sm:grid-cols-3 lg:col-span-7">
            {renderKolomTautan('Program & Kelas', daftarProgram)}
            {renderKolomTautan('Publikasi & Redaksi', daftarPublikasi)}
            {renderKolomTautan('Lembaga', daftarLembaga)}
          </div>
        </div>
      </div>

      {/* Sub-bar Copyright (aman dari tombol FloatingWhatsApp di kanan bawah) */}
      <div className="border-t border-white/10 bg-[#0B2E18]">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-2 px-4 py-4 text-xs text-white/75 sm:flex-row sm:items-center sm:px-6 sm:pr-44">
          <p>
            &copy; {new Date().getFullYear()} {general.siteName}. Portal Studi Naskah &amp; Bahasa.
          </p>
          <div className="flex items-center gap-4 text-white/85">
            <Link
              href="/sitemap.xml"
              className="underline-offset-4 hover:text-white hover:underline"
            >
              Sitemap
            </Link>
            <Link
              href="/kontak"
              className="underline-offset-4 hover:text-white hover:underline"
            >
              Kontak
            </Link>
            <Link
              href="/bantuan"
              className="underline-offset-4 hover:text-white hover:underline"
            >
              Bantuan
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
