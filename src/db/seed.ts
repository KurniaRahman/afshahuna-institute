import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { eq } from 'drizzle-orm';
import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import * as schema from './schema';

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  console.error('ERROR: DATABASE_URL is not configured in environment.');
  process.exit(1);
}

const client = postgres(connectionString, { max: 1, prepare: false });
const db = drizzle(client, { schema });

interface CategorySeed {
  name: string;
  slug: string;
  module: 'publikasi' | 'katalog_kelas' | 'kelas_intensif';
  sortOrder: number;
  children?: Omit<CategorySeed, 'children'>[];
}

const CATEGORY_TREE: CategorySeed[] = [
  // 1. Katalog Kelas
  {
    name: 'Bahasa Arab',
    slug: 'bahasa-arab',
    module: 'katalog_kelas',
    sortOrder: 1,
  },
  {
    name: 'Islamic Studies',
    slug: 'islamic-studies',
    module: 'katalog_kelas',
    sortOrder: 2,
    children: [
      {
        name: "Al-Qur'an",
        slug: 'al-quran',
        module: 'katalog_kelas',
        sortOrder: 1,
      },
      {
        name: 'Kajian Turats',
        slug: 'kajian-turats',
        module: 'katalog_kelas',
        sortOrder: 2,
      },
    ],
  },
  {
    name: 'Pendampingan Tugas Akhir (Skripsi dan Tesis)',
    slug: 'pendampingan-tugas-akhir',
    module: 'katalog_kelas',
    sortOrder: 3,
  },
  {
    name: 'Pendampingan Riset Artikel',
    slug: 'pendampingan-riset-artikel',
    module: 'katalog_kelas',
    sortOrder: 4,
  },
  // 2. Kelas Intensif
  {
    name: 'Kelas Penelitian Kuantitatif',
    slug: 'penelitian-kuantitatif',
    module: 'kelas_intensif',
    sortOrder: 1,
  },
  {
    name: 'Kelas Penelitian Kualitatif',
    slug: 'penelitian-kualitatif',
    module: 'kelas_intensif',
    sortOrder: 2,
  },
  {
    name: 'Kelas Privat',
    slug: 'kelas-privat',
    module: 'kelas_intensif',
    sortOrder: 3,
  },
  {
    name: 'Kelas Kelompok',
    slug: 'kelas-kelompok',
    module: 'kelas_intensif',
    sortOrder: 4,
  },
  // 3. Publikasi
  {
    name: 'Kajian Naskah',
    slug: 'kajian-naskah',
    module: 'publikasi',
    sortOrder: 1,
  },
  {
    name: 'Studi Bahasa',
    slug: 'studi-bahasa',
    module: 'publikasi',
    sortOrder: 2,
  },
  {
    name: 'Berita Keilmuan',
    slug: 'berita-keilmuan',
    module: 'publikasi',
    sortOrder: 3,
  },
  {
    name: 'Pemikiran Islam',
    slug: 'pemikiran-islam',
    module: 'publikasi',
    sortOrder: 4,
  },
];

async function upsertCategory(
  item: Omit<CategorySeed, 'children'>,
  parentId: string | null = null
): Promise<string> {
  await db
    .insert(schema.categories)
    .values({
      name: item.name,
      slug: item.slug,
      module: item.module,
      parentId,
      sortOrder: item.sortOrder,
    })
    .onConflictDoNothing({ target: schema.categories.slug });

  const [existing] = await db
    .select({ id: schema.categories.id })
    .from(schema.categories)
    .where(eq(schema.categories.slug, item.slug))
    .limit(1);

  if (!existing) {
    throw new Error(`Failed to resolve category slug: ${item.slug}`);
  }
  return existing.id;
}

async function seedUsers() {
  const defaultPassword = process.env.SEED_DEFAULT_PASSWORD ?? 'Afshahuna2026!';
  const passwordHash = await bcrypt.hash(defaultPassword, 12);

  const initialUsers = [
    {
      name: 'Developer Afshahuna',
      email: 'dev@afshahunainstitute.id',
      passwordHash,
      role: 'developer' as const,
      bio: 'System Administrator & Lead Software Engineer Afshahuna Institute.',
      isActive: true,
    },
    {
      name: 'Super Admin Afshahuna',
      email: 'admin@afshahunainstitute.id',
      passwordHash,
      role: 'super_admin' as const,
      bio: 'Pengelola operasional utama portal Afshahuna Institute.',
      isActive: true,
    },
    {
      name: 'Redaktur Utama',
      email: 'redaksi@afshahunainstitute.id',
      passwordHash,
      role: 'redaktur' as const,
      bio: 'Tim Redaksi Kajian Naskah, Bahasa Arab, dan Esai Keilmuan.',
      isActive: true,
    },
  ];

  await db
    .insert(schema.users)
    .values(initialUsers)
    .onConflictDoNothing({ target: schema.users.email });
}

async function seedCategories() {
  for (const cat of CATEGORY_TREE) {
    const parentId = await upsertCategory(cat, null);
    if (cat.children?.length) {
      for (const child of cat.children) {
        await upsertCategory(child, parentId);
      }
    }
  }
}

async function seedTags() {
  const initialTags = [
    { name: 'Filologi', slug: 'filologi' },
    { name: 'Turats', slug: 'turats' },
    { name: 'Bahasa Arab', slug: 'bahasa-arab' },
    { name: 'Metodologi Riset', slug: 'metodologi-riset' },
    { name: 'Manuskrip Nusantara', slug: 'manuskrip-nusantara' },
  ];

  await db
    .insert(schema.tags)
    .values(initialTags)
    .onConflictDoNothing({ target: schema.tags.slug });
}

async function seedSiteSettings() {
  const settingsData = [
    {
      key: 'general',
      value: {
        siteName: 'Afshahuna Institute',
        tagline: 'Pusat Studi Naskah, Bahasa Arab & Pendampingan Riset Keilmuan',
        whatsappNumber: '6281234567890',
        editorialEmail: 'redaksi@afshahunainstitute.id',
        address: 'Yogyakarta, Indonesia',
        operationalHours: 'Senin–Sabtu, 08.30–16.30 WIB',
        socials: {
          instagram: 'https://instagram.com/afshahunainstitute',
          youtube: 'https://youtube.com/@afshahunainstitute',
          facebook: 'https://facebook.com/afshahunainstitute',
        },
      },
    },
    {
      key: 'announcement_bar',
      value: {
        isActive: true,
        text: 'Pendaftaran Kelas Bahasa Arab, Kajian Turats & Pendampingan Tugas Akhir Batch Baru Telah Dibuka!',
        linkUrl: '/katalog-kelas',
        linkLabel: 'Lihat Katalog',
      },
    },
    {
      key: 'proofreading_page',
      value: {
        title: 'Layanan Proofreading & Penyuntingan Naskah Ilmiah',
        subtitle:
          'Penyuntingan bahasa Indonesia akademik, kaidah PUEBI/EYD V, transliterasi Arab-Latin, serta perapihan sitasi ilmiah.',
        documentTypes: ['Skripsi', 'Tesis', 'Artikel Jurnal', 'Naskah Buku'],
        estimatedTurnaround: '3–7 Hari Kerja (tersedia layanan ekspres)',
        pricingGuide: 'Mulai dari Rp 15.000 / halaman atau sesuai volume kata dan tingkat kompleksitas naskah.',
      },
    },
    {
      key: 'about_page',
      value: {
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
      },
    },
    {
      key: 'contact_page',
      value: {
        title: 'Hubungi Afshahuna Institute',
        description: 'Silakan hubungi sekretariat atau tim redaksi kami untuk konsultasi program kelas, pendampingan riset, maupun pengiriman naskah.',
      },
    },
    {
      key: 'help_page',
      value: {
        title: 'Pusat Bantuan & Panduan Kirim Tulisan',
        submissionEmail: 'redaksi@afshahunainstitute.id',
        submissionGuidelines: [
          'Naskah berupa Esai (800–1.500 kata) atau Kajian Naskah/Artikel Ilmiah (1.500–3.500 kata).',
          'Format dokumen Microsoft Word (.docx) dengan font rapi dan sitasi yang jelas.',
          'Sertakan biodata singkat penulis, afiliasi lembaga, dan nomor WhatsApp aktif.',
        ],
        faqs: [
          {
            question: 'Apakah kelas tersedia secara Online dan Offline?',
            answer:
              'Ya. Setiap program pada Katalog Kelas dan Kelas Intensif mencantumkan label metode pelaksanaan Online, Offline, atau Hybrid beserta informasi lokasinya.',
          },
          {
            question: 'Bagaimana cara mendaftar kelas atau layanan Proofreading?',
            answer:
              'Pilih program yang diminati, isi formulir pendaftaran singkat pada halaman detail, lalu Anda akan diarahkan otomatis ke WhatsApp admin resmi untuk konfirmasi.',
          },
        ],
      },
    },
  ];

  await db
    .insert(schema.siteSettings)
    .values(settingsData)
    .onConflictDoNothing({ target: schema.siteSettings.key });
}

async function seedSamplePublications() {
  const [redaktur] = await db
    .select({ id: schema.users.id })
    .from(schema.users)
    .where(eq(schema.users.email, 'redaksi@afshahunainstitute.id'))
    .limit(1);

  const [catKajian, catBahasa, catBerita] = await Promise.all([
    db
      .select({ id: schema.categories.id })
      .from(schema.categories)
      .where(eq(schema.categories.slug, 'kajian-naskah'))
      .limit(1),
    db
      .select({ id: schema.categories.id })
      .from(schema.categories)
      .where(eq(schema.categories.slug, 'studi-bahasa'))
      .limit(1),
    db
      .select({ id: schema.categories.id })
      .from(schema.categories)
      .where(eq(schema.categories.slug, 'berita-keilmuan'))
      .limit(1),
  ]);

  if (!redaktur || !catKajian[0] || !catBahasa[0] || !catBerita[0]) {
    return;
  }

  const sampleArticles = [
    {
      type: 'artikel' as const,
      title: 'Metodologi Filologi dalam Kajian Manuskrip Klasik Nusantara dan Timur Tengah',
      slug: 'metodologi-filologi-manuskrip-klasik',
      excerpt:
        'Pendekatan kebahasaan, kritik teks, dan penelusuran sanad naskah menjadi kunci utama memahami autentisitas manuskrip turats lintas abad.',
      content: `
        <p>Kajian terhadap khazanah manuskrip klasik (<em>makhthuthat</em>) di Nusantara maupun Timur Tengah menuntut ketelitian filologis yang memadukan penguasaan kaidah bahasa Arab, sejarah penyalinan teks, serta pemahaman konteks keilmuan pengarangnya.</p>
        <h2>1. Prinsip Dasar Kritik Teks (Tahqiq al-Nushush)</h2>
        <p>Dalam tradisi keilmuan Islam klasik, proses penyuntingan naskah atau <em>tahqiq</em> bertujuan mengembalikan teks sedekat mungkin dengan maksud asli pengarang (<em>murad al-mu'allif</em>) melalui perbandingan lintas salinan (<em>nusakh</em>).</p>
        <blockquote dir="rtl" class="arabic-text rounded-lg border-r-4 border-[#14532D] bg-[#F4F7F5] p-4 my-4">
          إِنَّ قِرَاءَةَ الْمَخْطُوطَاتِ وَتَحْقِيقَهَا تَحْتَاجُ إِلَى مَعْرِفَةٍ دَقِيقَةٍ بِعُلُومِ اللُّغَةِ الْعَرَبِيَّةِ وَقَوَاعِدِ الرَّسْمِ وَمَنَاهِجِ النُّسَّاخِ.
        </blockquote>
        <p>Sebagaimana ditegaskan dalam kaidah filologi Arab, pembacaan dan penyuntingan manuskrip memerlukan penguasaan mendalam terhadap ilmu-ilmu bahasa Arab, tradisi penulisan (<em>rasm</em>), dan pola kerja para penyalin naskah.</p>
        <h2>2. Langkah-Langkah Praktis Telaah Manuskrip</h2>
        <ol>
          <li><strong>Inventarisasi &amp; Kolasi Naskah:</strong> Menghimpun seluruh varian naskah dari berbagai katalog perpustakaan dan pesantren.</li>
          <li><strong>Analisis Kodikologi:</strong> Memeriksa kertas, cap air (<em>watermark</em>), tinta, kolofon, dan catatan pinggir (<em>hamisy</em>).</li>
          <li><strong>Rekonstruksi Stemma &amp; Aparatus Kritikus:</strong> Menyusun silsilah naskah dan mencatat perbedaan bacaan secara transparan pada catatan kaki.</li>
        </ol>
        <h3>3. Relevansi bagi Peneliti Kontemporer</h3>
        <p>Melalui pendekatan kebahasaan yang terstruktur, peneliti skripsi, tesis, maupun artikel jurnal dapat menghindari anakronisme tafsir sekaligus menghadirkan edisi teks yang sahih dan dapat dipertanggungjawabkan secara akademik.</p>
      `.trim(),
      authorId: redaktur.id,
      categoryId: catKajian[0].id,
      abstract:
        'Artikel kajian ini memaparkan kerangka metodologis filologi Arab dan kodikologi Nusantara dalam menelaah manuskrip klasik. Pembahasan mencakup tahap inventarisasi, kolasi varian teks, rekonstruksi stemma, hingga penyusunan aparatus kritikus untuk riset akademik.',
      referencesText:
        '1. Harun, Abd al-Salam Muhammad. Tahqiq al-Nushush wa Nasyruha. Kairo: Maktabah al-Khanji.\n2. Fathurahman, Oman. Filologi Indonesia: Teori dan Metode. Jakarta: Prenadamedia Group.\n3. Baroroh-Baried, Siti. Pengantar Teori Filologi. Yogyakarta: Fakultas Sastra UGM.',
      pdfUrl: '/samples/kajian-filologi-naskah.pdf',
      readingTimeMinutes: 8,
      isHeadline: true,
      isEditorsPick: true,
      status: 'published' as const,
      publishedAt: new Date('2026-12-04T08:00:00.000Z'),
    },
    {
      type: 'esai' as const,
      title: 'Nahwu Fungsional sebagai Pintu Masuk Membaca Kitab Kuning Secara Mandiri',
      slug: 'nahwu-fungsional-pintu-masuk-kitab-kuning',
      excerpt:
        'Mengapa penguasaan struktur sintaksis Arab terapan jauh lebih efektif dibanding hafalan kaidah yang terpisah dari konteks teks.',
      content: `
        <p>Banyak pembelajar bahasa Arab pemula merasa terhenti ketika beralih dari buku kaidah menuju pembacaan kitab kuning atau artikel berbahasa Arab modern. Masalah utamanya kerap bukan pada kurangnya hafalan definisi, melainkan belum terlatihnya kepekaan terhadap struktur kalimat (<em>tarkib</em>).</p>
        <h2>Menggeser Fokus dari Hafalan ke Fungsi Kalimat</h2>
        <p>Dalam pendekatan nahwu fungsional, setiap kata dibaca berdasarkan posisinya sebagai subjek, predikat, atau pelengkap makna dalam paragraf utuh.</p>
        <blockquote dir="rtl" class="arabic-text rounded-lg border-r-4 border-[#14532D] bg-[#F4F7F5] p-4 my-4">
          الْإِعْرَابُ فَرْعُ الْمَعْنَى؛ فَمَنْ فَهِمَ الْمَعْنَى تَيَسَّرَ لَهُ ضَبْطُ الْإِعْرَابِ.
        </blockquote>
        <p>Prinsip klasik tersebut mengingatkan kita bahwa penentuan harakat akhir (<em>i'rab</em>) merupakan turunan dari pemahaman makna kalimat.</p>
      `.trim(),
      authorId: redaktur.id,
      guestAuthorName: 'Ust. Ahmad Fauzi, M.A.',
      guestAuthorAffiliation: 'Dosen Pendidikan Bahasa Arab & Peneliti Turats',
      categoryId: catBahasa[0].id,
      readingTimeMinutes: 5,
      isHeadline: true,
      isEditorsPick: true,
      status: 'published' as const,
      publishedAt: new Date('2026-12-03T09:00:00.000Z'),
    },
    {
      type: 'artikel' as const,
      title: 'Simposium Studi Al-Qur’an & Turats 2026: Menghubungkan Tradisi Pesantren dan Riset Modern',
      slug: 'simposium-studi-alquran-turats-2026',
      excerpt:
        'Laporan kegiatan forum keilmuan Afshahuna Institute bersama para peneliti naskah dan akademisi studi Islam di Yogyakarta.',
      content: `
        <p>Afshahuna Institute menyelenggarakan Simposium Studi Al-Qur'an &amp; Turats 2026 sebagai ruang temu antara tradisi keilmuan pesantren dan metodologi riset perguruan tinggi kontemporer.</p>
        <h2>Agenda Utama Forum Keilmuan</h2>
        <ul>
          <li>Bedah manuskrip tafsir Nusantara abad ke-19.</li>
          <li>Lokakarya transliterasi Arab-Latin dan sitasi ilmiah.</li>
          <li>Peluncuran program pendampingan riset mahasiswa S1 dan S2.</li>
        </ul>
      `.trim(),
      authorId: redaktur.id,
      categoryId: catBerita[0].id,
      eventDate: '2026-12-02',
      eventLocation: 'Sekretariat Afshahuna Institute, Yogyakarta',
      readingTimeMinutes: 4,
      isHeadline: true,
      isEditorsPick: false,
      status: 'published' as const,
      publishedAt: new Date('2026-12-02T10:00:00.000Z'),
    },
  ];

  await db
    .insert(schema.articles)
    .values(sampleArticles)
    .onConflictDoNothing({ target: schema.articles.slug });

  const [kajianArticle] = await db
    .select({ id: schema.articles.id })
    .from(schema.articles)
    .where(eq(schema.articles.slug, 'metodologi-filologi-manuskrip-klasik'))
    .limit(1);

  const [tagFilologi, tagTurats, tagManuskrip] = await Promise.all([
    db.select({ id: schema.tags.id }).from(schema.tags).where(eq(schema.tags.slug, 'filologi')).limit(1),
    db.select({ id: schema.tags.id }).from(schema.tags).where(eq(schema.tags.slug, 'turats')).limit(1),
    db
      .select({ id: schema.tags.id })
      .from(schema.tags)
      .where(eq(schema.tags.slug, 'manuskrip-nusantara'))
      .limit(1),
  ]);

  if (kajianArticle) {
    const tagLinks = [tagFilologi[0], tagTurats[0], tagManuskrip[0]]
      .filter((t): t is { id: string } => Boolean(t))
      .map((t) => ({ articleId: kajianArticle.id, tagId: t.id }));
    if (tagLinks.length > 0) {
      await db.insert(schema.articleTags).values(tagLinks).onConflictDoNothing();
    }
  }
}

async function seedSamplePrograms() {
  const [catBahasaArab, catTurats, catTa, catKualitatif] = await Promise.all([
    db
      .select({ id: schema.categories.id })
      .from(schema.categories)
      .where(eq(schema.categories.slug, 'bahasa-arab'))
      .limit(1),
    db
      .select({ id: schema.categories.id })
      .from(schema.categories)
      .where(eq(schema.categories.slug, 'kajian-turats'))
      .limit(1),
    db
      .select({ id: schema.categories.id })
      .from(schema.categories)
      .where(eq(schema.categories.slug, 'pendampingan-tugas-akhir'))
      .limit(1),
    db
      .select({ id: schema.categories.id })
      .from(schema.categories)
      .where(eq(schema.categories.slug, 'penelitian-kualitatif'))
      .limit(1),
  ]);

  if (!catBahasaArab[0] || !catTurats[0] || !catTa[0] || !catKualitatif[0]) {
    return;
  }

  const samplePrograms = [
    {
      groupType: 'katalog_kelas' as const,
      categoryId: catBahasaArab[0].id,
      title: 'Bahasa Arab Dasar & Nahwu Shorof Terapan untuk Pembaca Turats',
      slug: 'bahasa-arab-dasar-turats',
      summary:
        'Kelas intensif membangun fondasi qawaid dan analisis struktur kalimat teks Arab klasik secara praktis.',
      description:
        '<p>Program ini dirancang bagi mahasiswa dan masyarakat umum yang ingin memahami struktur bahasa Arab fungsional secara cepat untuk membaca kitab turats dan literatur akademik berbahasa Arab.</p><p>Peserta dibimbing langsung menganalisis pola kalimat (<em>tarkib</em>), bentuk kata (<em>tashrif</em>), serta latihan membaca teks gundul secara bertahap.</p>',
      syllabus:
        'Pertemuan 1: Pembagian Kata (Ism, Fi’il, Harf) & Pola Dasar Kalimat\nPertemuan 2: Jumlah Ismiyyah, Mubtada-Khabar & Penerapannya\nPertemuan 3: Jumlah Fi’liyyah, Fa’il, Maf’ul bih & Perubahan I’rab\nPertemuan 4: Tashrif Istilahi-Lughawi & Praktik Baca Teks Klasik',
      instructorName: 'Ust. Ahmad Fauzi, M.A.',
      instructorTitle: 'Dosen Bahasa Arab & Peneliti Turats',
      deliveryMode: 'online' as const,
      offlineLocation: null,
      scheduleInfo: 'Setiap Sabtu, 09.00–11.00 WIB (8 Pertemuan)',
      price: 300000,
      discountPrice: 150000,
      badgeLabel: 'Promo',
      registrationStatus: 'open' as const,
      isFeatured: true,
    },
    {
      groupType: 'katalog_kelas' as const,
      categoryId: catTurats[0].id,
      title: 'Bedah Kitab Klasik & Metodologi Filologi Manuskrip Turats',
      slug: 'bedah-kitab-klasik-filologi-turats',
      summary:
        'Kajian tatap muka membaca langsung naskah kitab klasik serta membedah metode kritik teks dan kodikologi.',
      description:
        '<p>Kelas tatap muka terbatas untuk membedah langsung naskah klasik dengan pendekatan kebahasaan dan filologi modern.</p><p>Peserta akan mempraktikkan kolasi salinan naskah, pembacaan catatan pinggir (<em>hamisy</em>), dan analisis sanad keilmuan.</p>',
      syllabus:
        'Pertemuan 1: Pengantar Kodikologi & Karakteristik Naskah Klasik\nPertemuan 2: Teknik Transkripsi & Transliterasi Arab-Latin\nPertemuan 3: Kolasi Varian Naskah & Penyusunan Aparatus Kritikus\nPertemuan 4: Presentasi Hasil Bedah Manuskrip',
      instructorName: 'Dr. Sulaiman Hakim',
      instructorTitle: 'Filolog & Pengkaji Manuskrip Islam',
      deliveryMode: 'offline' as const,
      offlineLocation: 'Sekretariat Afshahuna Institute, Yogyakarta',
      scheduleInfo: 'Setiap Ahad, 13.00–15.00 WIB',
      price: 250000,
      discountPrice: null,
      badgeLabel: 'Kuota Terbatas',
      registrationStatus: 'limited' as const,
      isFeatured: true,
    },
    {
      groupType: 'katalog_kelas' as const,
      categoryId: catTa[0].id,
      title: 'Pendampingan Tugas Akhir: Skripsi & Tesis Studi Islam dan Bahasa',
      slug: 'pendampingan-skripsi-tesis-studi-islam',
      summary:
        'Bimbingan intensif perumusan masalah, telaah pustaka berbahasa Arab/Indonesia, hingga kesiapan ujian sidang.',
      description:
        '<p>Program pendampingan terstruktur untuk mahasiswa S1 dan S2 yang sedang menyusun skripsi maupun tesis di bidang Studi Islam, Tafsir-Hadis, dan Pendidikan/Sastra Arab.</p>',
      syllabus:
        'Sesi 1: Penajaman Masalah, Rumusan Riset & Kebaruan Penelitian\nSesi 2: Pemetaan Literatur Primer Arab & Jurnal Bereputasi\nSesi 3: Penyusunan Metodologi & Kerangka Analisis\nSesi 4: Simulasi Ujian Proposal / Sidang Munaqasyah',
      instructorName: 'Nadia Rahmawati, M.Hum.',
      instructorTitle: 'Pembimbing Riset Akademik Afshahuna',
      deliveryMode: 'hybrid' as const,
      offlineLocation: 'Yogyakarta & Zoom Meeting',
      scheduleInfo: 'Selasa & Kamis, 15.30–17.30 WIB',
      price: 450000,
      discountPrice: 350000,
      badgeLabel: 'Best Seller',
      registrationStatus: 'open' as const,
      isFeatured: true,
    },
    {
      groupType: 'kelas_intensif' as const,
      categoryId: catKualitatif[0].id,
      title: 'Kelas Intensif Penelitian Kualitatif & Penulisan Artikel Jurnal',
      slug: 'kelas-intensif-penelitian-kualitatif-jurnal',
      summary:
        'Pelatihan intensif desain riset kualitatif, pengumpulan data lapangan/kepustakaan, hingga strategi submit jurnal SINTA.',
      description:
        '<p>Kelas intensif berorientasi luaran naskah artikel ilmiah siap kirim ke jurnal terakreditasi nasional maupun internasional.</p>',
      syllabus:
        'Modul 1: Paradigma Riset Kualitatif & Library Research\nModul 2: Pengkodean Data & Analisis Tematik\nModul 3: Struktur Penulisan Artikel IMRAD & Sitasi Zotero\nModul 4: Klinik Revisi Naskah & Etika Publikasi',
      instructorName: 'Dr. Sulaiman Hakim',
      instructorTitle: 'Reviewer Jurnal & Peneliti Senior',
      deliveryMode: 'online' as const,
      offlineLocation: null,
      scheduleInfo: 'Akhir Pekan (Sabtu–Ahad), 19.30–21.30 WIB',
      price: 350000,
      discountPrice: 275000,
      badgeLabel: 'Batch Baru',
      registrationStatus: 'open' as const,
      isFeatured: false,
    },
  ];

  await db
    .insert(schema.programs)
    .values(samplePrograms)
    .onConflictDoNothing({ target: schema.programs.slug });
}

async function main() {
  console.log('Running Afshahuna Institute idempotent database seed...');
  await seedUsers();
  await seedCategories();
  await seedTags();
  await seedSiteSettings();
  await seedSamplePublications();
  await seedSamplePrograms();
  console.log('Database seed completed successfully.');
}

main()
  .catch((err) => {
    console.error('Database seed failed:', err);
    process.exitCode = 1;
  })
  .finally(async () => {
    await client.end();
  });
