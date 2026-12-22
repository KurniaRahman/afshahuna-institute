export interface NavSubItem {
  label: string;
  href: string;
  children?: NavSubItem[];
}

export interface NavItem {
  label: string;
  href: string;
  children?: NavSubItem[];
}

export const MAIN_NAV_ITEMS: NavItem[] = [
  { label: 'Beranda', href: '/' },
  {
    label: 'Katalog Kelas',
    href: '/katalog-kelas',
    children: [
      { label: 'Bahasa Arab', href: '/katalog-kelas?kategori=bahasa-arab' },
      {
        label: 'Islamic Studies',
        href: '/katalog-kelas?kategori=islamic-studies',
        children: [
          { label: "Al-Qur'an", href: '/katalog-kelas?kategori=al-quran' },
          { label: 'Kajian Turats', href: '/katalog-kelas?kategori=kajian-turats' },
        ],
      },
      {
        label: 'Pendampingan Tugas Akhir (Skripsi dan Tesis)',
        href: '/katalog-kelas?kategori=pendampingan-tugas-akhir',
      },
      {
        label: 'Pendampingan Riset Artikel',
        href: '/katalog-kelas?kategori=pendampingan-riset-artikel',
      },
    ],
  },
  {
    label: 'Kelas Intensif',
    href: '/kelas-intensif',
    children: [
      {
        label: 'Kelas Penelitian Kuantitatif',
        href: '/kelas-intensif?kategori=penelitian-kuantitatif',
      },
      {
        label: 'Kelas Penelitian Kualitatif',
        href: '/kelas-intensif?kategori=penelitian-kualitatif',
      },
      { label: 'Kelas Privat', href: '/kelas-intensif?kategori=kelas-privat' },
      { label: 'Kelas Kelompok', href: '/kelas-intensif?kategori=kelas-kelompok' },
    ],
  },
  { label: 'Proofreading', href: '/proofreading' },
  { label: 'Esai', href: '/esai' },
  { label: 'Artikel', href: '/artikel' },
  { label: 'Tentang', href: '/tentang' },
  { label: 'Kontak', href: '/kontak' },
  { label: 'Bantuan', href: '/bantuan' },
];

export function buildWhatsAppUrl(phoneNumber: string, message?: string): string {
  const digits = phoneNumber.replace(/\D/g, '') || '6281234567890';
  const normalized = digits.startsWith('0') ? `62${digits.slice(1)}` : digits;
  const text = message
    ? `?text=${encodeURIComponent(message)}`
    : `?text=${encodeURIComponent('Assalamualaikum, saya ingin berkonsultasi mengenai program Afshahuna Institute.')}`;
  return `https://wa.me/${normalized}${text}`;
}

export function formatRupiah(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(amount);
}
