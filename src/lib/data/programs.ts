import { and, asc, desc, eq, ilike, inArray, or } from 'drizzle-orm';
import { unstable_cache } from 'next/cache';
import { db } from '@/db';
import { categories, programs, siteSettings } from '@/db/schema';
import { buildCategoryHierarchy, type CategoryItem } from '@/lib/data/taxonomy';

export type ProgramGroup = 'katalog_kelas' | 'kelas_intensif';
export type DeliveryMode = 'online' | 'offline' | 'hybrid';
export type RegistrationStatus = 'open' | 'limited' | 'closed';

export interface AdminProgramListItem {
  id: string;
  groupType: ProgramGroup;
  title: string;
  slug: string;
  categoryName: string;
  instructorName: string;
  deliveryMode: DeliveryMode;
  offlineLocation: string | null;
  scheduleInfo: string;
  price: number;
  discountPrice: number | null;
  badgeLabel: string | null;
  registrationStatus: RegistrationStatus;
  isFeatured: boolean;
  updatedAt: string;
}

export interface AdminProgramDetail {
  id: string;
  groupType: ProgramGroup;
  categoryId: string;
  title: string;
  slug: string;
  summary: string;
  description: string;
  syllabus: string;
  instructorName: string;
  instructorTitle: string;
  deliveryMode: DeliveryMode;
  offlineLocation: string;
  scheduleInfo: string;
  price: number;
  discountPrice: number | null;
  badgeLabel: string;
  posterUrl: string;
  registrationStatus: RegistrationStatus;
  isFeatured: boolean;
}

export interface ProofreadingPageSettings {
  title: string;
  subtitle: string;
  description: string;
  documentTypes: string[];
  estimatedTurnaround: string;
  pricingGuide: string;
}

export const DEFAULT_PROOFREADING_SETTINGS: ProofreadingPageSettings = {
  title: 'Layanan Proofreading & Penyuntingan Naskah Ilmiah',
  subtitle:
    'Penyuntingan bahasa Indonesia akademik, kaidah PUEBI/EYD V, transliterasi Arab-Latin, serta perapihan sitasi ilmiah.',
  description:
    'Tim penyunting Afshahuna Institute membantu mahasiswa S1/S2, dosen, dan penulis buku memastikan naskah ilmiah bebas salah tik, konsisten secara istilah kebahasaan maupun transliterasi Arab-Latin, dan sesuai pedoman penulisan akademik.',
  documentTypes: ['Skripsi', 'Tesis', 'Artikel Jurnal', 'Naskah Buku'],
  estimatedTurnaround: '3–7 Hari Kerja (tersedia layanan ekspres)',
  pricingGuide:
    'Mulai dari Rp 15.000 / halaman atau menyesuaikan volume kata dan tingkat kompleksitas naskah.',
};

export async function getAdminPrograms(filters?: {
  groupType?: ProgramGroup;
  deliveryMode?: DeliveryMode;
  q?: string;
}): Promise<AdminProgramListItem[]> {
  if (!db) return [];

  try {
    const conditions = [];
    if (filters?.groupType) conditions.push(eq(programs.groupType, filters.groupType));
    if (filters?.deliveryMode) conditions.push(eq(programs.deliveryMode, filters.deliveryMode));
    if (filters?.q?.trim()) {
      const pattern = `%${filters.q.trim()}%`;
      conditions.push(
        or(
          ilike(programs.title, pattern),
          ilike(programs.instructorName, pattern),
          ilike(programs.summary, pattern)
        )
      );
    }

    const rows = await db
      .select({
        id: programs.id,
        groupType: programs.groupType,
        title: programs.title,
        slug: programs.slug,
        categoryName: categories.name,
        instructorName: programs.instructorName,
        deliveryMode: programs.deliveryMode,
        offlineLocation: programs.offlineLocation,
        scheduleInfo: programs.scheduleInfo,
        price: programs.price,
        discountPrice: programs.discountPrice,
        badgeLabel: programs.badgeLabel,
        registrationStatus: programs.registrationStatus,
        isFeatured: programs.isFeatured,
        updatedAt: programs.updatedAt,
      })
      .from(programs)
      .innerJoin(categories, eq(programs.categoryId, categories.id))
      .where(conditions.length > 0 ? and(...conditions) : undefined)
      .orderBy(desc(programs.updatedAt));

    return rows.map((row) => ({
      ...row,
      updatedAt: row.updatedAt.toISOString(),
    }));
  } catch {
    return [];
  }
}

export async function getAdminProgramById(id: string): Promise<AdminProgramDetail | null> {
  if (!db) return null;

  try {
    const [row] = await db.select().from(programs).where(eq(programs.id, id)).limit(1);
    if (!row) return null;

    return {
      id: row.id,
      groupType: row.groupType,
      categoryId: row.categoryId,
      title: row.title,
      slug: row.slug,
      summary: row.summary,
      description: row.description,
      syllabus: row.syllabus ?? '',
      instructorName: row.instructorName,
      instructorTitle: row.instructorTitle ?? '',
      deliveryMode: row.deliveryMode,
      offlineLocation: row.offlineLocation ?? '',
      scheduleInfo: row.scheduleInfo,
      price: row.price,
      discountPrice: row.discountPrice,
      badgeLabel: row.badgeLabel ?? '',
      posterUrl: row.posterUrl ?? '',
      registrationStatus: row.registrationStatus,
      isFeatured: row.isFeatured,
    };
  } catch {
    return null;
  }
}

export async function getProgramFormCategories(): Promise<CategoryItem[]> {
  if (!db) return [];

  try {
    const rows = await db
      .select({
        id: categories.id,
        name: categories.name,
        slug: categories.slug,
        module: categories.module,
        parentId: categories.parentId,
        sortOrder: categories.sortOrder,
      })
      .from(categories)
      .where(inArray(categories.module, ['katalog_kelas', 'kelas_intensif']))
      .orderBy(asc(categories.sortOrder), asc(categories.name));

    return buildCategoryHierarchy(rows);
  } catch {
    return [];
  }
}

export const getProofreadingSettings = unstable_cache(
  async (): Promise<ProofreadingPageSettings> => {
    if (!db) return DEFAULT_PROOFREADING_SETTINGS;

    try {
      const [row] = await db
        .select({ value: siteSettings.value })
        .from(siteSettings)
        .where(eq(siteSettings.key, 'proofreading_page'))
        .limit(1);

      if (!row || typeof row.value !== 'object' || row.value === null) {
        return DEFAULT_PROOFREADING_SETTINGS;
      }

      const raw = row.value as Partial<ProofreadingPageSettings>;
      return {
        title: raw.title || DEFAULT_PROOFREADING_SETTINGS.title,
        subtitle: raw.subtitle || DEFAULT_PROOFREADING_SETTINGS.subtitle,
        description: raw.description || DEFAULT_PROOFREADING_SETTINGS.description,
        documentTypes:
          Array.isArray(raw.documentTypes) && raw.documentTypes.length > 0
            ? raw.documentTypes.map(String)
            : DEFAULT_PROOFREADING_SETTINGS.documentTypes,
        estimatedTurnaround:
          raw.estimatedTurnaround || DEFAULT_PROOFREADING_SETTINGS.estimatedTurnaround,
        pricingGuide: raw.pricingGuide || DEFAULT_PROOFREADING_SETTINGS.pricingGuide,
      };
    } catch {
      return DEFAULT_PROOFREADING_SETTINGS;
    }
  },
  ['proofreading-settings'],
  { tags: ['settings'], revalidate: 300 }
);
