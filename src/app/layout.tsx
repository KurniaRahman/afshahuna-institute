import type { Metadata } from 'next';
import { Inter, Plus_Jakarta_Sans, Amiri } from 'next/font/google';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  variable: '--font-plus-jakarta',
  display: 'swap',
});

const amiri = Amiri({
  subsets: ['arabic', 'latin'],
  weight: ['400', '700'],
  variable: '--font-amiri',
  display: 'swap',
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: 'Afshahuna Institute — Pusat Studi Naskah, Bahasa Arab & Riset Keilmuan',
    template: '%s | Afshahuna Institute',
  },
  description:
    'Portal publikasi kajian naskah, esai keilmuan, katalog kelas bahasa Arab & Islamic Studies (Online & Offline), serta layanan proofreading akademik.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="id"
      className={`${inter.variable} ${plusJakarta.variable} ${amiri.variable}`}
    >
      <body className="min-h-screen bg-[#FFFFFF] text-[#111827] antialiased">
        {children}
      </body>
    </html>
  );
}
