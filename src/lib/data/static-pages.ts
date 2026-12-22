import { unstable_cache } from 'next/cache';
import { db } from '@/db';
import { siteSettings } from '@/db/schema';

export interface TeamMember {
  name: string;
  role: string;
}

export interface FaqItem {
  question: string;
  answer: string;
}

export interface AboutPageContent {
  title: string;
  description: string;
  vision: string;
  missions: string[];
  teamMembers: TeamMember[];
}

export interface ContactPageContent {
  title: string;
  description: string;
}

export interface HelpPageContent {
  title: string;
  submissionEmail: string;
  submissionGuidelines: string[];
  faqs: FaqItem[];
}

export const DEFAULT_ABOUT_PAGE: AboutPageContent = {
  title: 'Tentang Afshahuna Institute',
  description:
    'Afshahuna Institute adalah lembaga pusat studi naskah dan bahasa yang berfokus pada pendalaman ilmu-ilmu keislaman melalui pendekatan kebahasaan, riset akademik, dan layanan pendampingan ilmiah.',
  vision:
    'Menjadi pusat rujukan kajian naskah klasik (turats), bahasa Arab, dan pendampingan riset keilmuan Islam yang kredibel serta berdampak bagi tradisi intelektual Nusantara.',
  missions: [
    'Menyelenggarakan kajian dan publikasi ilmiah seputar manuskrip klasik, filologi, dan studi bahasa Arab.',
    'Menghadirkan program kelas bahasa dan metodologi riset yang terstruktur secara Online, Offline, maupun Hybrid.',
    'Mendampingi mahasiswa dan peneliti dalam penyusunan tugas akhir, artikel jurnal, serta penyuntingan naskah akademik.',
  ],
  teamMembers: [
    { name: 'Dr. Sulaiman Hakim', role: 'Direktur Riset & Kajian Filologi Turats' },
    { name: 'Ust. Ahmad Fauzi, M.A.', role: 'Koordinator Program Bahasa Arab & Kitab Kuning' },
    { name: 'Nadia Rahmawati, M.Hum.', role: 'Ketua Divisi Pendampingan Riset & Proofreading' },
  ],
};

export const DEFAULT_CONTACT_PAGE: ContactPageContent = {
  title: 'Hubungi Afshahuna Institute',
  description:
    'Silakan hubungi sekretariat atau tim redaksi kami untuk konsultasi program kelas, pendampingan riset, layanan proofreading, maupun pengiriman naskah tulisan.',
};

export const DEFAULT_HELP_PAGE: HelpPageContent = {
  title: 'Pusat Bantuan & Panduan Kirim Tulisan',
  submissionEmail: 'redaksi@afshahunainstitute.id',
  submissionGuidelines: [
    'Naskah berupa Esai (800–1.500 kata) atau Kajian Naskah/Artikel Ilmiah (1.500–3.500 kata).',
    'Format dokumen Microsoft Word (.docx) dengan font rapi, catatan kaki/sitasi yang jelas, serta teks Arab berharakat bila diperlukan.',
    'Sertakan biodata singkat penulis, afiliasi lembaga/kampus, dan nomor WhatsApp aktif di akhir naskah.',
    'Kirimkan naskah sebagai lampiran ke email resmi redaksi dengan subjek: [Kirim Tulisan] Judul Naskah.',
  ],
  faqs: [
    {
      question: 'Apakah kelas tersedia secara Online dan Offline?',
      answer:
        'Ya. Setiap program pada Katalog Kelas dan Kelas Intensif mencantumkan label metode pelaksanaan Online, Offline, atau Hybrid beserta informasi kota/alamat lokasinya.',
    },
    {
      question: 'Bagaimana cara mendaftar kelas atau layanan Proofreading?',
      answer:
        'Pilih program yang diminati, isi formulir pendaftaran singkat pada halaman detail, lalu Anda akan diarahkan otomatis ke WhatsApp admin resmi untuk konfirmasi jadwal dan administrasi.',
    },
    {
      question: 'Apakah kontributor luar bisa mengirim esai atau kajian naskah?',
      answer:
        'Tentu. Silakan ikuti ketentuan pada bagian Kirim Tulisan di halaman ini dan kirimkan naskah ke email resmi redaksi kami untuk proses peninjauan.',
    },
  ],
};

export const getStaticPagesData = unstable_cache(
  async (): Promise<{
    about: AboutPageContent;
    contact: ContactPageContent;
    help: HelpPageContent;
  }> => {
    if (!db) {
      return {
        about: DEFAULT_ABOUT_PAGE,
        contact: DEFAULT_CONTACT_PAGE,
        help: DEFAULT_HELP_PAGE,
      };
    }

    try {
      const rows = await db.select().from(siteSettings);
      const map = new Map(rows.map((r) => [r.key, r.value]));

      const aboutRaw = (map.get('about_page') ?? {}) as Partial<AboutPageContent>;
      const contactRaw = (map.get('contact_page') ?? {}) as Partial<ContactPageContent>;
      const helpRaw = (map.get('help_page') ?? {}) as Partial<HelpPageContent>;

      return {
        about: {
          title: aboutRaw.title || DEFAULT_ABOUT_PAGE.title,
          description: aboutRaw.description || DEFAULT_ABOUT_PAGE.description,
          vision: aboutRaw.vision || DEFAULT_ABOUT_PAGE.vision,
          missions:
            Array.isArray(aboutRaw.missions) && aboutRaw.missions.length > 0
              ? aboutRaw.missions.map(String)
              : DEFAULT_ABOUT_PAGE.missions,
          teamMembers:
            Array.isArray(aboutRaw.teamMembers) && aboutRaw.teamMembers.length > 0
              ? aboutRaw.teamMembers.map((m) => ({
                  name: String(m.name || ''),
                  role: String(m.role || ''),
                }))
              : DEFAULT_ABOUT_PAGE.teamMembers,
        },
        contact: {
          title: contactRaw.title || DEFAULT_CONTACT_PAGE.title,
          description: contactRaw.description || DEFAULT_CONTACT_PAGE.description,
        },
        help: {
          title: helpRaw.title || DEFAULT_HELP_PAGE.title,
          submissionEmail: helpRaw.submissionEmail || DEFAULT_HELP_PAGE.submissionEmail,
          submissionGuidelines:
            Array.isArray(helpRaw.submissionGuidelines) &&
            helpRaw.submissionGuidelines.length > 0
              ? helpRaw.submissionGuidelines.map(String)
              : DEFAULT_HELP_PAGE.submissionGuidelines,
          faqs:
            Array.isArray(helpRaw.faqs) && helpRaw.faqs.length > 0
              ? helpRaw.faqs.map((f) => ({
                  question: String(f.question || ''),
                  answer: String(f.answer || ''),
                }))
              : DEFAULT_HELP_PAGE.faqs,
        },
      };
    } catch {
      return {
        about: DEFAULT_ABOUT_PAGE,
        contact: DEFAULT_CONTACT_PAGE,
        help: DEFAULT_HELP_PAGE,
      };
    }
  },
  ['static-pages-data'],
  { tags: ['settings'], revalidate: 300 }
);
