import { and, asc, desc, eq, ilike, inArray, or, sql } from 'drizzle-orm';
import { db } from '@/db';
import { categories, programs } from '@/db/schema';
import type { PublicProgramSummary } from '@/lib/data/site';
import { buildCategoryHierarchy, type CategoryItem } from '@/lib/data/taxonomy';
import type { DeliveryMode, ProgramGroup, RegistrationStatus } from '@/lib/data/programs';

export type ProgramSortOption = 'terbaru' | 'termurah' | 'termahal';

export interface ProgramCatalogResult {
  items: PublicProgramSummary[];
  categories: CategoryItem[];
  totalCount: number;
}

export interface PublicProgramDetail {
  id: string;
  groupType: ProgramGroup;
  title: string;
  slug: string;
  summary: string;
  description: string;
  syllabusItems: string[];
  instructorName: string;
  instructorTitle: string | null;
  deliveryMode: DeliveryMode;
  offlineLocation: string | null;
  scheduleInfo: string;
  price: number;
  discountPrice: number | null;
  badgeLabel: string | null;
  posterUrl: string | null;
  registrationStatus: RegistrationStatus;
  categoryName: string;
  categorySlug: string;
}

export async function getPublicProgramCatalog(params: {
  groupType: ProgramGroup;
  kategori?: string;
  mode?: DeliveryMode;
  q?: string;
  sort?: ProgramSortOption;
}): Promise<ProgramCatalogResult> {
  if (!db) {
    return { items: [], categories: [], totalCount: 0 };
  }

  try {
    const allGroupCategories = await db
      .select({
        id: categories.id,
        name: categories.name,
        slug: categories.slug,
        module: categories.module,
        parentId: categories.parentId,
        sortOrder: categories.sortOrder,
      })
      .from(categories)
      .where(eq(categories.module, params.groupType))
      .orderBy(asc(categories.sortOrder), asc(categories.name));

    const hierarchy = buildCategoryHierarchy(allGroupCategories);

    const conditions = [eq(programs.groupType, params.groupType)];

    if (params.mode) {
      conditions.push(eq(programs.deliveryMode, params.mode));
    }

    if (params.q?.trim()) {
      const pattern = `%${params.q.trim()}%`;
      conditions.push(
        or(
          ilike(programs.title, pattern),
          ilike(programs.summary, pattern),
          ilike(programs.instructorName, pattern)
        )!
      );
    }

    if (params.kategori?.trim()) {
      const selectedCat = allGroupCategories.find((c) => c.slug === params.kategori?.trim());
      if (selectedCat) {
        // Include selected category plus any child/grandchild categories
        const childIds = new Set<string>([selectedCat.id]);
        let added = true;
        while (added) {
          added = false;
          for (const cat of allGroupCategories) {
            if (cat.parentId && childIds.has(cat.parentId) && !childIds.has(cat.id)) {
              childIds.add(cat.id);
              added = true;
            }
          }
        }
        conditions.push(inArray(programs.categoryId, Array.from(childIds)));
      } else {
        conditions.push(sql`1 = 0`);
      }
    }

    const effectivePriceExpr = sql`COALESCE(${programs.discountPrice}, ${programs.price})`;
    const orderByClause =
      params.sort === 'termurah'
        ? [asc(effectivePriceExpr), desc(programs.createdAt)]
        : params.sort === 'termahal'
          ? [desc(effectivePriceExpr), desc(programs.createdAt)]
          : [desc(programs.isFeatured), desc(programs.createdAt)];

    const rows = await db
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
      .where(and(...conditions))
      .orderBy(...orderByClause);

    return {
      items: rows,
      categories: hierarchy,
      totalCount: rows.length,
    };
  } catch {
    return { items: [], categories: [], totalCount: 0 };
  }
}

export async function getPublicProgramBySlug(slug: string): Promise<PublicProgramDetail | null> {
  if (!db) return null;

  try {
    const [row] = await db
      .select({
        id: programs.id,
        groupType: programs.groupType,
        title: programs.title,
        slug: programs.slug,
        summary: programs.summary,
        description: programs.description,
        syllabus: programs.syllabus,
        instructorName: programs.instructorName,
        instructorTitle: programs.instructorTitle,
        deliveryMode: programs.deliveryMode,
        offlineLocation: programs.offlineLocation,
        scheduleInfo: programs.scheduleInfo,
        price: programs.price,
        discountPrice: programs.discountPrice,
        badgeLabel: programs.badgeLabel,
        posterUrl: programs.posterUrl,
        registrationStatus: programs.registrationStatus,
        categoryName: categories.name,
        categorySlug: categories.slug,
      })
      .from(programs)
      .innerJoin(categories, eq(programs.categoryId, categories.id))
      .where(eq(programs.slug, slug))
      .limit(1);

    if (!row) return null;

    const syllabusItems = (row.syllabus || '')
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean);

    return {
      id: row.id,
      groupType: row.groupType,
      title: row.title,
      slug: row.slug,
      summary: row.summary,
      description: row.description,
      syllabusItems,
      instructorName: row.instructorName,
      instructorTitle: row.instructorTitle,
      deliveryMode: row.deliveryMode,
      offlineLocation: row.offlineLocation,
      scheduleInfo: row.scheduleInfo,
      price: row.price,
      discountPrice: row.discountPrice,
      badgeLabel: row.badgeLabel,
      posterUrl: row.posterUrl,
      registrationStatus: row.registrationStatus,
      categoryName: row.categoryName,
      categorySlug: row.categorySlug,
    };
  } catch {
    return null;
  }
}
