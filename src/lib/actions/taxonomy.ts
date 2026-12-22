'use server';

import { eq, sql } from 'drizzle-orm';
import { revalidatePath, revalidateTag } from 'next/cache';
import { z } from 'zod';
import { db } from '@/db';
import { articles, categories, programs, tags } from '@/db/schema';
import { ALL_INTERNAL_ROLES } from '@/lib/auth/rbac';
import { ForbiddenError, requireRole } from '@/lib/auth/server';
import { slugifyText } from '@/lib/sanitize';
import { buildCategoryHierarchy } from '@/lib/data/taxonomy';

export interface TaxonomyActionResult {
  success?: boolean;
  error?: string;
  message?: string;
}

const categorySchema = z.object({
  name: z.string().trim().min(2, 'Nama kategori minimal 2 karakter.').max(100),
  slug: z.string().trim().max(120).optional(),
  module: z.enum(['publikasi', 'katalog_kelas', 'kelas_intensif']),
  parentId: z.string().uuid().nullable().optional(),
  sortOrder: z.coerce.number().int().min(0).max(9999).default(0),
});

const tagSchema = z.object({
  name: z.string().trim().min(2, 'Nama tag minimal 2 karakter.').max(80),
  slug: z.string().trim().max(100).optional(),
});

function revalidateTaxonomyCaches() {
  revalidateTag('articles');
  revalidateTag('programs');
  revalidateTag('homepage');
  revalidatePath('/admin/kategori-tag');
  revalidatePath('/admin/publikasi');
}

export async function createCategoryAction(
  _prevState: TaxonomyActionResult,
  formData: FormData
): Promise<TaxonomyActionResult> {
  try {
    await requireRole(ALL_INTERNAL_ROLES);
  } catch (err) {
    return { error: err instanceof ForbiddenError ? err.message : 'Akses ditolak.' };
  }

  if (!db) {
    return { error: 'Database belum terhubung.' };
  }

  const rawParentId = String(formData.get('parentId') || '').trim();
  const parsed = categorySchema.safeParse({
    name: formData.get('name'),
    slug: formData.get('slug') || undefined,
    module: formData.get('module'),
    parentId: rawParentId || null,
    sortOrder: formData.get('sortOrder') || 0,
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message || 'Data kategori tidak valid.' };
  }

  const slug = slugifyText(parsed.data.slug || parsed.data.name);
  if (!slug) {
    return { error: 'Slug kategori tidak valid.' };
  }

  try {
    const allCats = await db.select().from(categories);
    if (allCats.some((c) => c.slug === slug)) {
      return { error: `Slug "${slug}" sudah digunakan. Gunakan slug lain.` };
    }

    if (parsed.data.parentId) {
      const hierarchy = buildCategoryHierarchy(allCats);
      const parent = hierarchy.find((c) => c.id === parsed.data.parentId);
      if (!parent) {
        return { error: 'Kategori induk tidak ditemukan.' };
      }
      if (parent.module !== parsed.data.module) {
        return { error: 'Kategori induk harus berasal dari modul yang sama.' };
      }
      if (parent.depth >= 3) {
        return { error: 'Maksimal hierarki kategori adalah 3 tingkat (Level 1 → Level 2 → Level 3).' };
      }
    }

    await db.insert(categories).values({
      name: parsed.data.name,
      slug,
      module: parsed.data.module,
      parentId: parsed.data.parentId ?? null,
      sortOrder: parsed.data.sortOrder,
    });

    revalidateTaxonomyCaches();
    return { success: true, message: `Kategori "${parsed.data.name}" berhasil ditambahkan.` };
  } catch {
    return { error: 'Gagal menyimpan kategori baru.' };
  }
}

export async function updateCategoryAction(
  categoryId: string,
  formData: FormData
): Promise<TaxonomyActionResult> {
  try {
    await requireRole(ALL_INTERNAL_ROLES);
  } catch (err) {
    return { error: err instanceof ForbiddenError ? err.message : 'Akses ditolak.' };
  }

  if (!db) {
    return { error: 'Database belum terhubung.' };
  }

  const rawParentId = String(formData.get('parentId') || '').trim();
  const parsed = categorySchema.safeParse({
    name: formData.get('name'),
    slug: formData.get('slug') || undefined,
    module: formData.get('module'),
    parentId: rawParentId || null,
    sortOrder: formData.get('sortOrder') || 0,
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message || 'Data kategori tidak valid.' };
  }

  if (parsed.data.parentId === categoryId) {
    return { error: 'Kategori tidak dapat menjadi induk bagi dirinya sendiri.' };
  }

  const slug = slugifyText(parsed.data.slug || parsed.data.name);
  if (!slug) {
    return { error: 'Slug kategori tidak valid.' };
  }

  try {
    const allCats = await db.select().from(categories);
    const current = allCats.find((c) => c.id === categoryId);
    if (!current) {
      return { error: 'Kategori tidak ditemukan.' };
    }

    if (allCats.some((c) => c.slug === slug && c.id !== categoryId)) {
      return { error: `Slug "${slug}" sudah digunakan kategori lain.` };
    }

    if (parsed.data.parentId) {
      const hierarchy = buildCategoryHierarchy(allCats);
      const parent = hierarchy.find((c) => c.id === parsed.data.parentId);
      if (!parent) {
        return { error: 'Kategori induk tidak ditemukan.' };
      }
      if (parent.module !== parsed.data.module) {
        return { error: 'Kategori induk harus berada pada modul yang sama.' };
      }
      if (parent.depth >= 3) {
        return { error: 'Maksimal hierarki kategori adalah 3 tingkat.' };
      }
      // Check cyclic relationship
      let cursor: string | null = parent.parentId;
      while (cursor) {
        if (cursor === categoryId) {
          return { error: 'Tidak dapat memindahkan kategori ke dalam sub-kategorinya sendiri.' };
        }
        cursor = allCats.find((c) => c.id === cursor)?.parentId ?? null;
      }
    }

    await db
      .update(categories)
      .set({
        name: parsed.data.name,
        slug,
        module: parsed.data.module,
        parentId: parsed.data.parentId ?? null,
        sortOrder: parsed.data.sortOrder,
      })
      .where(eq(categories.id, categoryId));

    revalidateTaxonomyCaches();
    return { success: true, message: `Kategori "${parsed.data.name}" berhasil diperbarui.` };
  } catch {
    return { error: 'Gagal memperbarui kategori.' };
  }
}

export async function deleteCategoryAction(categoryId: string): Promise<TaxonomyActionResult> {
  try {
    await requireRole(ALL_INTERNAL_ROLES);
  } catch (err) {
    return { error: err instanceof ForbiddenError ? err.message : 'Akses ditolak.' };
  }

  if (!db) {
    return { error: 'Database belum terhubung.' };
  }

  try {
    const [childRows, articleCountRows, programCountRows] = await Promise.all([
      db
        .select({ count: sql<number>`count(*)::int` })
        .from(categories)
        .where(eq(categories.parentId, categoryId)),
      db
        .select({ count: sql<number>`count(*)::int` })
        .from(articles)
        .where(eq(articles.categoryId, categoryId)),
      db
        .select({ count: sql<number>`count(*)::int` })
        .from(programs)
        .where(eq(programs.categoryId, categoryId)),
    ]);

    if ((childRows[0]?.count ?? 0) > 0) {
      return { error: 'Kategori tidak dapat dihapus karena masih memiliki sub-kategori.' };
    }
    if ((articleCountRows[0]?.count ?? 0) > 0) {
      return { error: 'Kategori tidak dapat dihapus karena masih digunakan oleh artikel/esai.' };
    }
    if ((programCountRows[0]?.count ?? 0) > 0) {
      return { error: 'Kategori tidak dapat dihapus karena masih digunakan oleh program kelas.' };
    }

    await db.delete(categories).where(eq(categories.id, categoryId));
    revalidateTaxonomyCaches();
    return { success: true, message: 'Kategori berhasil dihapus.' };
  } catch {
    return { error: 'Gagal menghapus kategori.' };
  }
}

export async function createTagAction(
  _prevState: TaxonomyActionResult,
  formData: FormData
): Promise<TaxonomyActionResult> {
  try {
    await requireRole(ALL_INTERNAL_ROLES);
  } catch (err) {
    return { error: err instanceof ForbiddenError ? err.message : 'Akses ditolak.' };
  }

  if (!db) {
    return { error: 'Database belum terhubung.' };
  }

  const parsed = tagSchema.safeParse({
    name: formData.get('name'),
    slug: formData.get('slug') || undefined,
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message || 'Data tag tidak valid.' };
  }

  const slug = slugifyText(parsed.data.slug || parsed.data.name);
  if (!slug) {
    return { error: 'Slug tag tidak valid.' };
  }

  try {
    const [existing] = await db.select().from(tags).where(eq(tags.slug, slug)).limit(1);
    if (existing) {
      return { error: `Tag dengan slug "${slug}" sudah ada.` };
    }

    await db.insert(tags).values({
      name: parsed.data.name,
      slug,
    });

    revalidateTaxonomyCaches();
    return { success: true, message: `Tag "${parsed.data.name}" berhasil ditambahkan.` };
  } catch {
    return { error: 'Gagal menyimpan tag baru.' };
  }
}

export async function deleteTagAction(tagId: string): Promise<TaxonomyActionResult> {
  try {
    await requireRole(ALL_INTERNAL_ROLES);
  } catch (err) {
    return { error: err instanceof ForbiddenError ? err.message : 'Akses ditolak.' };
  }

  if (!db) {
    return { error: 'Database belum terhubung.' };
  }

  try {
    await db.delete(tags).where(eq(tags.id, tagId));
    revalidateTaxonomyCaches();
    return { success: true, message: 'Tag berhasil dihapus.' };
  } catch {
    return { error: 'Gagal menghapus tag.' };
  }
}
