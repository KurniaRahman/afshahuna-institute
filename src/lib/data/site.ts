import { and, desc, eq, gte, lte, sql } from 'drizzle-orm';
import { unstable_cache } from 'next/cache';
import { db } from '@/db';
import { adSlots, articles, categories, inquiries, programs, siteSettings, users } from '@/db/schema';

export interface GeneralSettings {
  siteName: string;
  tagline: string;
  whatsappNumber: string;
  editorialEmail: string;
  address: string;
  operationalHours: string;
  heroCarouselDurationSeconds: number;
  socials: {
    instagram?: string;
    youtube?: string;
    facebook?: string;
  };
}

export interface AnnouncementBarSettings {
  isActive: boolean;
  text: string;
  linkUrl?: string;
  linkLabel?: string;
}

export interface PublicArticleSummary {
  id: string;
  type: 'esai' | 'artikel';
  title: string;
  slug: string;
  excerpt: string;
  coverImageUrl: string | null;
  readingTimeMinutes: number;
  publishedAt: string;
  categoryName: string;
  categorySlug: string;
  authorName: string;
}

export interface PublicProgramSummary {
  id: string;
  groupType: 'katalog_kelas' | 'kelas_intensif';
  title: string;
  slug: string;
  summary: string;
  instructorName: string;
  deliveryMode: 'online' | 'offline' | 'hybrid';
  offlineLocation: string | null;
  scheduleInfo: string;
  price: number;
  discountPrice: number | null;
  badgeLabel: string | null;
  posterUrl: string | null;
  registrationStatus: 'open' | 'limited' | 'closed';
  categoryName: string;
}

export interface ActiveAdSlot {
  id: string;
  title: string;
  imageDesktopUrl: string;
  imageMobileUrl: string | null;
  targetUrl: string;
}

export interface AdminDashboardStats {
  articlesByStatus: {
    draft: number;
    review: number;
    published: number;
  };
  activeProgramsCount: number;
  newInquiriesCount: number;
  isDatabaseConnected: boolean;
}

const DEFAULT_GENERAL_SETTINGS: GeneralSettings = {
  siteName: 'Afshahuna Institute',
  tagline: 'Pusat Studi Naskah, Bahasa Arab & Pendampingan Riset Keilmuan',
  whatsappNumber: '6281234567890',
  editorialEmail: 'redaksi@afshahunainstitute.id',
  address: 'Yogyakarta, Indonesia',
  operationalHours: 'Senin–Sabtu, 08.30–16.30 WIB',
  heroCarouselDurationSeconds: 6,
  socials: {
    instagram: 'https://instagram.com/afshahunainstitute',
    youtube: 'https://youtube.com/@afshahunainstitute',
    facebook: 'https://facebook.com/afshahunainstitute',
  },
};

const DEFAULT_ANNOUNCEMENT: AnnouncementBarSettings = {
  isActive: true,
  text: 'Pendaftaran Kelas Bahasa Arab, Kajian Turats & Pendampingan Tugas Akhir Batch Baru Telah Dibuka!',
  linkUrl: '/katalog-kelas',
  linkLabel: 'Lihat Katalog',
};

const FALLBACK_HEADLINES: PublicArticleSummary[] = [
  {
    id: 'demo-headline-1',
    type: 'artikel',
    title: 'Menelisik Metodologi Filologi dalam Kajian Manuskrip Klasik Nusantara dan Timur Tengah',
    slug: 'metodologi-filologi-manuskrip-klasik',
    excerpt:
      'Pendekatan kebahasaan dan kritik teks menjadi kunci utama memahami autentisitas naskah turats lintas abad.',
    coverImageUrl: null,
    readingTimeMinutes: 10,
    publishedAt: '2026-12-04T08:00:00.000Z',
    categoryName: 'Kajian Naskah',
    categorySlug: 'kajian-naskah',
    authorName: 'Tim Redaksi Afshahuna',
  },
  {
    id: 'demo-headline-2',
    type: 'esai',
    title: 'Nahwu Fungsional sebagai Pintu Masuk Membaca Kitab Kuning Secara Mandiri',
    slug: 'nahwu-fungsional-pintu-masuk-kitab-kuning',
    excerpt:
      'Mengapa penguasaan struktur sintaksis Arab terapan jauh lebih efektif dibanding hafalan kaidah yang terpisah dari konteks teks.',
    coverImageUrl: null,
    readingTimeMinutes: 7,
    publishedAt: '2026-12-03T09:00:00.000Z',
    categoryName: 'Studi Bahasa',
    categorySlug: 'studi-bahasa',
    authorName: 'Ust. Ahmad Fauzi, M.A.',
  },
  {
    id: 'demo-headline-3',
    type: 'artikel',
    title: 'Symposium Studi Al-Qur’an & Turats 2026: Menghubungkan Tradisi Pesantren dan Riset Kontemporer',
    slug: 'symposium-studi-alquran-turats-2026',
    excerpt:
      'Laporan kegiatan forum keilmuan Afshahuna Institute bersama peneliti naskah dari berbagai perguruan tinggi Islam.',
    coverImageUrl: null,
    readingTimeMinutes: 5,
    publishedAt: '2026-12-02T10:00:00.000Z',
    categoryName: 'Berita Keilmuan',
    categorySlug: 'berita-keilmuan',
    authorName: 'Redaktur Afshahuna',
  },
];

const FALLBACK_EDITORS_PICKS: PublicArticleSummary[] = [
  ...FALLBACK_HEADLINES,
  {
    id: 'demo-pick-4',
    type: 'esai',
    title: 'Etika Penulisan Akademik dan Transliterasi Arab-Latin pada Jurnal Terakreditasi',
    slug: 'etika-transliterasi-arab-latin-jurnal',
    excerpt: 'Panduan praktis konsistensi transliterasi dan sitasi rujukan klasik bagi peneliti muda.',
    coverImageUrl: null,
    readingTimeMinutes: 6,
    publishedAt: '2026-12-01T08:00:00.000Z',
    categoryName: 'Pemikiran Islam',
    categorySlug: 'pemikiran-islam',
    authorName: 'Dr. Sulaiman Hakim',
  },
];

const FALLBACK_PROGRAMS: PublicProgramSummary[] = [
  {
    id: 'demo-prog-1',
    groupType: 'katalog_kelas',
    title: 'Bahasa Arab Dasar & Nahwu Shorof Terapan untuk Pembaca Turats',
    slug: 'bahasa-arab-dasar-turats',
    summary: 'Kelas intensif membangun fondasi qawaid dan analisis kalimat teks Arab klasik.',
    instructorName: 'Ust. Ahmad Fauzi, M.A.',
    deliveryMode: 'online',
    offlineLocation: null,
    scheduleInfo: 'Setiap Sabtu, 09.00–11.00 WIB',
    price: 300000,
    discountPrice: 150000,
    badgeLabel: 'Promo',
    posterUrl: null,
    registrationStatus: 'open',
    categoryName: 'Bahasa Arab',
  },
  {
    id: 'demo-prog-2',
    groupType: 'katalog_kelas',
    title: 'Pendampingan Tugas Akhir: Skripsi & Tesis Studi Islam dan Bahasa Arab',
    slug: 'pendampingan-skripsi-tesis',
    summary: 'Bimbingan intensif perumusan masalah, telaah pustaka turats, hingga kesiapan sidang.',
    instructorName: 'Dr. Sulaiman Hakim',
    deliveryMode: 'offline',
    offlineLocation: 'Sekretariat Yogyakarta',
    scheduleInfo: 'Selasa & Kamis, 15.30–17.30 WIB',
    price: 450000,
    discountPrice: null,
    badgeLabel: 'Kuota Terbatas',
    posterUrl: null,
    registrationStatus: 'limited',
    categoryName: 'Pendampingan Tugas Akhir',
  },
  {
    id: 'demo-prog-3',
    groupType: 'kelas_intensif',
    title: 'Kelas Penelitian Kualitatif & Metodologi Filologi Naskah',
    slug: 'kelas-penelitian-kualitatif-filologi',
    summary: 'Pelatihan riset lapangan dan analisis teks naskah klasik siap publikasi jurnal.',
    instructorName: 'Nadia Rahmawati, M.Hum.',
    deliveryMode: 'hybrid',
    offlineLocation: 'Yogyakarta & Zoom Meeting',
    scheduleInfo: 'Akhir Pekan, 13.00–15.00 WIB',
    price: 350000,
    discountPrice: 250000,
    badgeLabel: 'Best Seller',
    posterUrl: null,
    registrationStatus: 'open',
    categoryName: 'Kelas Penelitian Kualitatif',
  },
];

export const getSiteSettings = unstable_cache(
  async (): Promise<{
    general: GeneralSettings;
    announcement: AnnouncementBarSettings;
  }> => {
    if (!db) {
      return { general: DEFAULT_GENERAL_SETTINGS, announcement: DEFAULT_ANNOUNCEMENT };
    }

    try {
      const rows = await db.select().from(siteSettings);
      const map = new Map(rows.map((r) => [r.key, r.value]));

      const generalRaw = map.get('general') as Partial<GeneralSettings> | undefined;
      const announcementRaw = map.get('announcement_bar') as
        | Partial<AnnouncementBarSettings>
        | undefined;

      return {
        general: {
          ...DEFAULT_GENERAL_SETTINGS,
          ...generalRaw,
          socials: {
            ...DEFAULT_GENERAL_SETTINGS.socials,
            ...(generalRaw?.socials ?? {}),
          },
        },
        announcement: {
          ...DEFAULT_ANNOUNCEMENT,
          ...announcementRaw,
        },
      };
    } catch {
      return { general: DEFAULT_GENERAL_SETTINGS, announcement: DEFAULT_ANNOUNCEMENT };
    }
  },
  ['site-settings'],
  { tags: ['settings'], revalidate: 300 }
);

export const getHomepageData = unstable_cache(
  async () => {
    if (!db) {
      return {
        headlines: FALLBACK_HEADLINES,
        editorsPicks: FALLBACK_EDITORS_PICKS,
        latestArticles: FALLBACK_EDITORS_PICKS.slice(0, 3),
        featuredPrograms: FALLBACK_PROGRAMS,
        homeMiddleAd: null as ActiveAdSlot | null,
        homeSidebarAd: null as ActiveAdSlot | null,
      };
    }

    try {
      const now = new Date();

      const [headlineRows, editorsRows, latestRows, programRows, adRows, sidebarAdRows] =
        await Promise.all([
        db
          .select({
            id: articles.id,
            type: articles.type,
            title: articles.title,
            slug: articles.slug,
            excerpt: articles.excerpt,
            coverImageUrl: articles.coverImageUrl,
            readingTimeMinutes: articles.readingTimeMinutes,
            publishedAt: articles.publishedAt,
            createdAt: articles.createdAt,
            guestAuthorName: articles.guestAuthorName,
            categoryName: categories.name,
            categorySlug: categories.slug,
            authorName: users.name,
          })
          .from(articles)
          .innerJoin(categories, eq(articles.categoryId, categories.id))
          .innerJoin(users, eq(articles.authorId, users.id))
          .where(and(eq(articles.status, 'published'), eq(articles.isHeadline, true)))
          .orderBy(desc(articles.publishedAt), desc(articles.createdAt))
          .limit(5),

        db
          .select({
            id: articles.id,
            type: articles.type,
            title: articles.title,
            slug: articles.slug,
            excerpt: articles.excerpt,
            coverImageUrl: articles.coverImageUrl,
            readingTimeMinutes: articles.readingTimeMinutes,
            publishedAt: articles.publishedAt,
            createdAt: articles.createdAt,
            guestAuthorName: articles.guestAuthorName,
            categoryName: categories.name,
            categorySlug: categories.slug,
            authorName: users.name,
          })
          .from(articles)
          .innerJoin(categories, eq(articles.categoryId, categories.id))
          .innerJoin(users, eq(articles.authorId, users.id))
          .where(and(eq(articles.status, 'published'), eq(articles.isEditorsPick, true)))
          .orderBy(desc(articles.publishedAt), desc(articles.createdAt))
          .limit(4),

        db
          .select({
            id: articles.id,
            type: articles.type,
            title: articles.title,
            slug: articles.slug,
            excerpt: articles.excerpt,
            coverImageUrl: articles.coverImageUrl,
            readingTimeMinutes: articles.readingTimeMinutes,
            publishedAt: articles.publishedAt,
            createdAt: articles.createdAt,
            guestAuthorName: articles.guestAuthorName,
            categoryName: categories.name,
            categorySlug: categories.slug,
            authorName: users.name,
          })
          .from(articles)
          .innerJoin(categories, eq(articles.categoryId, categories.id))
          .innerJoin(users, eq(articles.authorId, users.id))
          .where(eq(articles.status, 'published'))
          .orderBy(desc(articles.publishedAt), desc(articles.createdAt))
          .limit(6),

        db
          .select({
            id: programs.id,
            groupType: programs.groupType,
            title: programs.title,
            slug: programs.slug,
            summary: programs.summary,
            instructorName: programs.instructorName,
            deliveryMode: programs.deliveryMode,
            offlineLocation: programs.offlineLocation,
            scheduleInfo: programs.scheduleInfo,
            price: programs.price,
            discountPrice: programs.discountPrice,
            badgeLabel: programs.badgeLabel,
            posterUrl: programs.posterUrl,
            registrationStatus: programs.registrationStatus,
            categoryName: categories.name,
          })
          .from(programs)
          .innerJoin(categories, eq(programs.categoryId, categories.id))
          .where(eq(programs.isFeatured, true))
          .orderBy(desc(programs.createdAt))
          .limit(6),

        db
          .select({
            id: adSlots.id,
            title: adSlots.title,
            imageDesktopUrl: adSlots.imageDesktopUrl,
            imageMobileUrl: adSlots.imageMobileUrl,
            targetUrl: adSlots.targetUrl,
          })
          .from(adSlots)
          .where(
            and(
              eq(adSlots.placement, 'home_middle'),
              eq(adSlots.isActive, true),
              lte(adSlots.startDate, now),
              gte(adSlots.endDate, now)
            )
          )
          .limit(1),

        db
          .select({
            id: adSlots.id,
            title: adSlots.title,
            imageDesktopUrl: adSlots.imageDesktopUrl,
            imageMobileUrl: adSlots.imageMobileUrl,
            targetUrl: adSlots.targetUrl,
          })
          .from(adSlots)
          .where(
            and(
              eq(adSlots.placement, 'article_sidebar'),
              eq(adSlots.isActive, true),
              lte(adSlots.startDate, now),
              gte(adSlots.endDate, now)
            )
          )
          .limit(1),
      ]);

      const mapArticle = (row: (typeof headlineRows)[number]): PublicArticleSummary => ({
        id: row.id,
        type: row.type,
        title: row.title,
        slug: row.slug,
        excerpt: row.excerpt,
        coverImageUrl: row.coverImageUrl,
        readingTimeMinutes: row.readingTimeMinutes,
        publishedAt: (row.publishedAt ?? row.createdAt).toISOString(),
        categoryName: row.categoryName,
        categorySlug: row.categorySlug,
        authorName: row.guestAuthorName || row.authorName,
      });

      const headlines = headlineRows.length > 0 ? headlineRows.map(mapArticle) : FALLBACK_HEADLINES;
      const editorsPicks =
        editorsRows.length > 0 ? editorsRows.map(mapArticle) : FALLBACK_EDITORS_PICKS;
      const latestArticles =
        latestRows.length > 0 ? latestRows.map(mapArticle) : FALLBACK_EDITORS_PICKS.slice(0, 3);
      const featuredPrograms = programRows.length > 0 ? programRows : FALLBACK_PROGRAMS;

      return {
        headlines,
        editorsPicks,
        latestArticles,
        featuredPrograms,
        homeMiddleAd: adRows[0] ?? null,
        homeSidebarAd: sidebarAdRows[0] ?? null,
      };
    } catch {
      return {
        headlines: FALLBACK_HEADLINES,
        editorsPicks: FALLBACK_EDITORS_PICKS,
        latestArticles: FALLBACK_EDITORS_PICKS.slice(0, 3),
        featuredPrograms: FALLBACK_PROGRAMS,
        homeMiddleAd: null as ActiveAdSlot | null,
        homeSidebarAd: null as ActiveAdSlot | null,
      };
    }
  },
  ['homepage-data'],
  { tags: ['homepage', 'articles', 'programs', 'ads'], revalidate: 120 }
);

export async function getAdminDashboardStats(): Promise<AdminDashboardStats> {
  if (!db) {
    return {
      articlesByStatus: { draft: 0, review: 0, published: 0 },
      activeProgramsCount: 0,
      newInquiriesCount: 0,
      isDatabaseConnected: false,
    };
  }

  try {
    const [articleCounts, programCountRows, inquiryCountRows] = await Promise.all([
      db
        .select({
          status: articles.status,
          count: sql<number>`count(*)::int`,
        })
        .from(articles)
        .groupBy(articles.status),
      db
        .select({ count: sql<number>`count(*)::int` })
        .from(programs)
        .where(sql`${programs.registrationStatus} != 'closed'`),
      db
        .select({ count: sql<number>`count(*)::int` })
        .from(inquiries)
        .where(eq(inquiries.status, 'baru')),
    ]);

    const statusMap = { draft: 0, review: 0, published: 0 };
    for (const row of articleCounts) {
      statusMap[row.status] = row.count;
    }

    return {
      articlesByStatus: statusMap,
      activeProgramsCount: programCountRows[0]?.count ?? 0,
      newInquiriesCount: inquiryCountRows[0]?.count ?? 0,
      isDatabaseConnected: true,
    };
  } catch {
    return {
      articlesByStatus: { draft: 0, review: 0, published: 0 },
      activeProgramsCount: 0,
      newInquiriesCount: 0,
      isDatabaseConnected: false,
    };
  }
}
