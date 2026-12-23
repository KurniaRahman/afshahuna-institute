'use server';

import { and, eq, ne } from 'drizzle-orm';
import { revalidatePath, revalidateTag } from 'next/cache';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import { db } from '@/db';
import { articles, articleTags, categories } from '@/db/schema';
import { adminPath } from '@/lib/auth/admin-path';
import { ALL_INTERNAL_ROLES } from '@/lib/auth/rbac';
import { ForbiddenError, requireRole } from '@/lib/auth/server';
import {
  estimateReadingTimeMinutes,
  sanitizeArticleHtml,
  slugifyText,
} from '@/lib/sanitize';
import { hapusBanyakMediaDariStorage } from '@/lib/supabase/storage';

export interface PublicationActionState {
  success?: boolean;
  error?: string;
  message?: string;
}

const optionalUrlSchema = z
  .string()
  .trim()
  .optional()
  .refine(
    (val) => !val || val.startsWith('http://') || val.startsWith('https://') || val.startsWith('/'),
    'URL harus diawali http://, https://, atau /uploads/.'
  );

const articleInputSchema = z.object({
  type: z.enum(['esai', 'artikel']),
  title: z.string().trim().min(5, 'Judul minimal 5 karakter.').max(255),
  slug: z.string().trim().max(280).optional(),
  excerpt: z.string().trim().min(10, 'Ringkasan (excerpt) minimal 10 karakter.').max(1000),
  content: z.string().trim().min(20, 'Isi naskah masih terlalu singkat.'),
  coverImageUrl: optionalUrlSchema,
  authorId: z.string().uuid('Penulis internal wajib dipilih.'),
  guestAuthorName: z.string().trim().max(150).optional(),
  guestAuthorAffiliation: z.string().trim().max(150).optional(),
  categoryId: z.string().uuid('Kategori publikasi wajib dipilih.'),
  eventDate: z
    .string()
    .trim()
    .optional()
    .refine((v) => !v || /^\d{4}-\d{2}-\d{2}$/.test(v), 'Format tanggal peristiwa harus YYYY-MM-DD.'),
  eventLocation: z.string().trim().max(150).optional(),
  abstract: z.string().trim().max(5000).optional(),
  referencesText: z.string().trim().max(10000).optional(),
  pdfUrl: optionalUrlSchema,
  readingTimeMinutes: z.coerce.number().int().min(1).max(180).optional(),
  isHeadline: z.boolean().default(false),
  isEditorsPick: z.boolean().default(false),
  status: z.enum(['draft', 'review', 'published']).default('draft'),
  tagIds: z.array(z.string().uuid()).default([]),
});

function revalidatePublicationCaches(slug?: string) {
  revalidateTag('articles');
  revalidateTag('homepage');
  revalidatePath('/');
  revalidatePath('/esai');
  revalidatePath('/artikel');
  revalidatePath('/admin');
  revalidatePath('/admin/publikasi');
  revalidatePath('/sitemap.xml');
  if (slug) {
    revalidatePath(`/esai/${slug}`);
    revalidatePath(`/artikel/${slug}`);
  }
}

async function resolveUniqueArticleSlug(desiredSlug: string, excludeId?: string): Promise<string> {
  if (!db) return desiredSlug;

  let candidate = desiredSlug || `tulisan-${Date.now()}`;
  let suffix = 1;

  while (true) {
    const condition = excludeId
      ? and(eq(articles.slug, candidate), ne(articles.id, excludeId))
      : eq(articles.slug, candidate);
    const [existing] = await db
      .select({ id: articles.id })
      .from(articles)
      .where(condition)
      .limit(1);
    if (!existing) return candidate;
    suffix += 1;
    candidate = `${desiredSlug}-${suffix}`;
  }
}

function extractArticleFormData(formData: FormData, fallbackAuthorId: string) {
  return {
    type: formData.get('type'),
    title: formData.get('title'),
    slug: String(formData.get('slug') || ''),
    excerpt: formData.get('excerpt'),
    content: formData.get('content'),
    coverImageUrl: String(formData.get('coverImageUrl') || ''),
    authorId: String(formData.get('authorId') || fallbackAuthorId),
    guestAuthorName: String(formData.get('guestAuthorName') || ''),
    guestAuthorAffiliation: String(formData.get('guestAuthorAffiliation') || ''),
    categoryId: formData.get('categoryId'),
    eventDate: String(formData.get('eventDate') || ''),
    eventLocation: String(formData.get('eventLocation') || ''),
    abstract: String(formData.get('abstract') || ''),
    referencesText: String(formData.get('referencesText') || ''),
    pdfUrl: String(formData.get('pdfUrl') || ''),
    readingTimeMinutes: formData.get('readingTimeMinutes') || undefined,
    isHeadline: formData.get('isHeadline') === 'on' || formData.get('isHeadline') === 'true',
    isEditorsPick:
      formData.get('isEditorsPick') === 'on' || formData.get('isEditorsPick') === 'true',
    status: formData.get('status') || 'draft',
    tagIds: formData.getAll('tagIds').map(String).filter(Boolean),
  };
}

function parseDaftarStringJson(nilaiRaw: FormDataEntryValue | null): string[] {
  if (typeof nilaiRaw !== 'string' || !nilaiRaw.trim()) return [];
  try {
    const parsed = JSON.parse(nilaiRaw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item): item is string => typeof item === 'string' && item.trim().length > 0);
  } catch {
    return [];
  }
}

export async function saveArticleAction(
  articleId: string | null,
  _prevState: PublicationActionState,
  formData: FormData
): Promise<PublicationActionState> {
  const objekBaruTerunggah = parseDaftarStringJson(formData.get('objekBaruTerunggah'));
  const mediaDitandaiHapus = parseDaftarStringJson(formData.get('mediaDitandaiHapus'));

  const rollbackObjekBaru = async () => {
    if (objekBaruTerunggah.length > 0) {
      await hapusBanyakMediaDariStorage(objekBaruTerunggah);
    }
  };

  let actor;
  try {
    actor = await requireRole(ALL_INTERNAL_ROLES);
  } catch (err) {
    await rollbackObjekBaru();
    return { error: err instanceof ForbiddenError ? err.message : 'Akses ditolak.' };
  }

  if (!db) {
    await rollbackObjekBaru();
    return { error: 'Database belum terhubung.' };
  }

  const raw = extractArticleFormData(formData, actor.userId);
  const parsed = articleInputSchema.safeParse(raw);
  if (!parsed.success) {
    await rollbackObjekBaru();
    return { error: parsed.error.issues[0]?.message || 'Data publikasi tidak valid.' };
  }

  const data = parsed.data;
  const cleanHtml = sanitizeArticleHtml(data.content);
  const strippedText = cleanHtml.replace(/<[^>]+>/g, '').trim();
  if (strippedText.length < 10) {
    await rollbackObjekBaru();
    return { error: 'Konten tulisan tidak valid atau kosong setelah sanitasi HTML.' };
  }

  const [cat] = await db
    .select({ id: categories.id, module: categories.module })
    .from(categories)
    .where(eq(categories.id, data.categoryId))
    .limit(1);

  if (!cat || cat.module !== 'publikasi') {
    await rollbackObjekBaru();
    return { error: 'Kategori yang dipilih bukan kategori modul publikasi.' };
  }

  const baseSlug = slugifyText(data.slug || data.title);
  const finalSlug = await resolveUniqueArticleSlug(baseSlug, articleId ?? undefined);
  const readingMinutes = data.readingTimeMinutes ?? estimateReadingTimeMinutes(cleanHtml);

  let savedId = articleId;

  try {
    if (articleId) {
      const [existing] = await db
        .select({ id: articles.id, publishedAt: articles.publishedAt, slug: articles.slug })
        .from(articles)
        .where(eq(articles.id, articleId))
        .limit(1);

      if (!existing) {
        await rollbackObjekBaru();
        return { error: 'Artikel tidak ditemukan.' };
      }

      const publishedAt =
        data.status === 'published' ? existing.publishedAt ?? new Date() : existing.publishedAt;

      await db
        .update(articles)
        .set({
          type: data.type,
          title: data.title,
          slug: finalSlug,
          excerpt: data.excerpt,
          content: cleanHtml,
          coverImageUrl: data.coverImageUrl || null,
          authorId: data.authorId,
          guestAuthorName: data.guestAuthorName || null,
          guestAuthorAffiliation: data.guestAuthorAffiliation || null,
          categoryId: data.categoryId,
          eventDate: data.eventDate || null,
          eventLocation: data.eventLocation || null,
          abstract: data.abstract || null,
          referencesText: data.referencesText || null,
          pdfUrl: data.pdfUrl || null,
          readingTimeMinutes: readingMinutes,
          isHeadline: data.isHeadline,
          isEditorsPick: data.isEditorsPick,
          status: data.status,
          publishedAt,
          updatedAt: new Date(),
        })
        .where(eq(articles.id, articleId));

      await db.delete(articleTags).where(eq(articleTags.articleId, articleId));
      if (data.tagIds.length > 0) {
        await db.insert(articleTags).values(
          data.tagIds.map((tagId) => ({
            articleId,
            tagId,
          }))
        );
      }
    } else {
      const [inserted] = await db
        .insert(articles)
        .values({
          type: data.type,
          title: data.title,
          slug: finalSlug,
          excerpt: data.excerpt,
          content: cleanHtml,
          coverImageUrl: data.coverImageUrl || null,
          authorId: data.authorId,
          guestAuthorName: data.guestAuthorName || null,
          guestAuthorAffiliation: data.guestAuthorAffiliation || null,
          categoryId: data.categoryId,
          eventDate: data.eventDate || null,
          eventLocation: data.eventLocation || null,
          abstract: data.abstract || null,
          referencesText: data.referencesText || null,
          pdfUrl: data.pdfUrl || null,
          readingTimeMinutes: readingMinutes,
          isHeadline: data.isHeadline,
          isEditorsPick: data.isEditorsPick,
          status: data.status,
          publishedAt: data.status === 'published' ? new Date() : null,
        })
        .returning({ id: articles.id });

      savedId = inserted.id;

      if (data.tagIds.length > 0) {
        await db.insert(articleTags).values(
          data.tagIds.map((tagId) => ({
            articleId: savedId!,
            tagId,
          }))
        );
      }
    }

    if (mediaDitandaiHapus.length > 0) {
      await hapusBanyakMediaDariStorage(mediaDitandaiHapus);
    }

    revalidatePublicationCaches(finalSlug);
  } catch {
    await rollbackObjekBaru();
    return { error: 'Gagal menyimpan data publikasi ke database.' };
  }

  redirect(adminPath(`/publikasi/${savedId}?saved=1`));
}

export async function updateArticleStatusAction(
  articleId: string,
  nextStatus: 'draft' | 'review' | 'published'
): Promise<PublicationActionState> {
  try {
    await requireRole(ALL_INTERNAL_ROLES);
  } catch (err) {
    return { error: err instanceof ForbiddenError ? err.message : 'Akses ditolak.' };
  }

  if (!db) {
    return { error: 'Database belum terhubung.' };
  }

  try {
    const [existing] = await db
      .select({ id: articles.id, slug: articles.slug, publishedAt: articles.publishedAt })
      .from(articles)
      .where(eq(articles.id, articleId))
      .limit(1);

    if (!existing) {
      return { error: 'Publikasi tidak ditemukan.' };
    }

    await db
      .update(articles)
      .set({
        status: nextStatus,
        publishedAt:
          nextStatus === 'published' ? existing.publishedAt ?? new Date() : existing.publishedAt,
        updatedAt: new Date(),
      })
      .where(eq(articles.id, articleId));

    revalidatePublicationCaches(existing.slug);
    return { success: true, message: `Status publikasi diubah menjadi ${nextStatus}.` };
  } catch {
    return { error: 'Gagal mengubah status publikasi.' };
  }
}

export async function deleteArticleAction(articleId: string): Promise<PublicationActionState> {
  try {
    await requireRole(ALL_INTERNAL_ROLES);
  } catch (err) {
    return { error: err instanceof ForbiddenError ? err.message : 'Akses ditolak.' };
  }

  if (!db) {
    return { error: 'Database belum terhubung.' };
  }

  try {
    const [existing] = await db
      .select({ slug: articles.slug })
      .from(articles)
      .where(eq(articles.id, articleId))
      .limit(1);

    if (!existing) {
      return { error: 'Publikasi tidak ditemukan.' };
    }

    await db.delete(articles).where(eq(articles.id, articleId));
    revalidatePublicationCaches(existing.slug);
    return { success: true, message: 'Publikasi berhasil dihapus.' };
  } catch {
    return { error: 'Gagal menghapus publikasi.' };
  }
}
