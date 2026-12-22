'use server';

import { and, eq, ne } from 'drizzle-orm';
import { revalidatePath, revalidateTag } from 'next/cache';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import { db } from '@/db';
import { categories, programs, siteSettings } from '@/db/schema';
import { adminPath } from '@/lib/auth/admin-path';
import { ALL_INTERNAL_ROLES } from '@/lib/auth/rbac';
import { ForbiddenError, requireRole } from '@/lib/auth/server';
import { sanitizeArticleHtml, slugifyText } from '@/lib/sanitize';
import { programInputSchema } from '@/lib/validation/program';

export interface ProgramActionState {
  success?: boolean;
  error?: string;
  message?: string;
}

const proofreadingSchema = z.object({
  title: z.string().trim().min(5, 'Judul layanan minimal 5 karakter.').max(180),
  subtitle: z.string().trim().min(10, 'Subjudul layanan minimal 10 karakter.').max(500),
  description: z.string().trim().min(20, 'Deskripsi layanan minimal 20 karakter.').max(4000),
  documentTypesRaw: z.string().trim().min(2, 'Daftar jenis dokumen wajib diisi.'),
  estimatedTurnaround: z.string().trim().min(2, 'Estimasi waktu pengerjaan wajib diisi.').max(200),
  pricingGuide: z.string().trim().min(5, 'Panduan tarif wajib diisi.').max(500),
});

function revalidateProgramCaches(slug?: string) {
  revalidateTag('programs');
  revalidateTag('homepage');
  revalidatePath('/');
  revalidatePath('/katalog-kelas');
  revalidatePath('/kelas-intensif');
  revalidatePath('/admin');
  revalidatePath('/admin/program');
  revalidatePath('/sitemap.xml');
  if (slug) {
    revalidatePath(`/program/${slug}`);
  }
}

async function resolveUniqueProgramSlug(desiredSlug: string, excludeId?: string): Promise<string> {
  if (!db) return desiredSlug;

  let candidate = desiredSlug || `program-${Date.now()}`;
  let suffix = 1;

  while (true) {
    const condition = excludeId
      ? and(eq(programs.slug, candidate), ne(programs.id, excludeId))
      : eq(programs.slug, candidate);
    const [existing] = await db
      .select({ id: programs.id })
      .from(programs)
      .where(condition)
      .limit(1);

    if (!existing) return candidate;
    suffix += 1;
    candidate = `${desiredSlug}-${suffix}`;
  }
}

export async function saveProgramAction(
  programId: string | null,
  _prevState: ProgramActionState,
  formData: FormData
): Promise<ProgramActionState> {
  try {
    await requireRole(ALL_INTERNAL_ROLES);
  } catch (err) {
    return { error: err instanceof ForbiddenError ? err.message : 'Akses ditolak.' };
  }

  if (!db) {
    return { error: 'Database belum terhubung.' };
  }

  const rawDiscount = String(formData.get('discountPrice') || '').trim();
  const parsed = programInputSchema.safeParse({
    groupType: formData.get('groupType'),
    categoryId: formData.get('categoryId'),
    title: formData.get('title'),
    slug: String(formData.get('slug') || ''),
    summary: formData.get('summary'),
    description: formData.get('description'),
    syllabus: String(formData.get('syllabus') || ''),
    instructorName: formData.get('instructorName'),
    instructorTitle: String(formData.get('instructorTitle') || ''),
    deliveryMode: formData.get('deliveryMode'),
    offlineLocation: String(formData.get('offlineLocation') || ''),
    scheduleInfo: formData.get('scheduleInfo'),
    price: formData.get('price') ?? 0,
    discountPrice: rawDiscount === '' ? '' : rawDiscount,
    badgeLabel: String(formData.get('badgeLabel') || ''),
    posterUrl: String(formData.get('posterUrl') || ''),
    registrationStatus: formData.get('registrationStatus') || 'open',
    isFeatured: formData.get('isFeatured') === 'on' || formData.get('isFeatured') === 'true',
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message || 'Data program tidak valid.' };
  }

  const data = parsed.data;
  const cleanDescription = sanitizeArticleHtml(data.description);
  if (cleanDescription.replace(/<[^>]+>/g, '').trim().length < 10) {
    return { error: 'Deskripsi program tidak valid atau masih terlalu singkat.' };
  }

  const [cat] = await db
    .select({ id: categories.id, module: categories.module })
    .from(categories)
    .where(eq(categories.id, data.categoryId))
    .limit(1);

  if (!cat || cat.module !== data.groupType) {
    return { error: 'Kategori harus sesuai dengan kelompok program (Katalog Kelas / Kelas Intensif).' };
  }

  const baseSlug = slugifyText(data.slug || data.title);
  const finalSlug = await resolveUniqueProgramSlug(baseSlug, programId ?? undefined);
  const normalizedOfflineLocation =
    data.deliveryMode === 'online'
      ? data.offlineLocation?.trim() || null
      : data.offlineLocation?.trim() || null;

  let savedId = programId;

  try {
    if (programId) {
      const [existing] = await db
        .select({ id: programs.id, slug: programs.slug })
        .from(programs)
        .where(eq(programs.id, programId))
        .limit(1);

      if (!existing) {
        return { error: 'Program tidak ditemukan.' };
      }

      await db
        .update(programs)
        .set({
          groupType: data.groupType,
          categoryId: data.categoryId,
          title: data.title,
          slug: finalSlug,
          summary: data.summary,
          description: cleanDescription,
          syllabus: data.syllabus || null,
          instructorName: data.instructorName,
          instructorTitle: data.instructorTitle || null,
          deliveryMode: data.deliveryMode,
          offlineLocation: normalizedOfflineLocation,
          scheduleInfo: data.scheduleInfo,
          price: data.price,
          discountPrice: typeof data.discountPrice === 'number' ? data.discountPrice : null,
          badgeLabel: data.badgeLabel || null,
          posterUrl: data.posterUrl || null,
          registrationStatus: data.registrationStatus,
          isFeatured: data.isFeatured,
          updatedAt: new Date(),
        })
        .where(eq(programs.id, programId));
    } else {
      const [inserted] = await db
        .insert(programs)
        .values({
          groupType: data.groupType,
          categoryId: data.categoryId,
          title: data.title,
          slug: finalSlug,
          summary: data.summary,
          description: cleanDescription,
          syllabus: data.syllabus || null,
          instructorName: data.instructorName,
          instructorTitle: data.instructorTitle || null,
          deliveryMode: data.deliveryMode,
          offlineLocation: normalizedOfflineLocation,
          scheduleInfo: data.scheduleInfo,
          price: data.price,
          discountPrice: typeof data.discountPrice === 'number' ? data.discountPrice : null,
          badgeLabel: data.badgeLabel || null,
          posterUrl: data.posterUrl || null,
          registrationStatus: data.registrationStatus,
          isFeatured: data.isFeatured,
        })
        .returning({ id: programs.id });

      savedId = inserted.id;
    }

    revalidateProgramCaches(finalSlug);
  } catch {
    return { error: 'Gagal menyimpan data program ke database.' };
  }

  redirect(adminPath(`/program/${savedId}?saved=1`));
}

export async function updateProgramStatusAction(
  programId: string,
  nextStatus: 'open' | 'limited' | 'closed'
): Promise<ProgramActionState> {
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
      .select({ id: programs.id, slug: programs.slug })
      .from(programs)
      .where(eq(programs.id, programId))
      .limit(1);

    if (!existing) {
      return { error: 'Program tidak ditemukan.' };
    }

    await db
      .update(programs)
      .set({ registrationStatus: nextStatus, updatedAt: new Date() })
      .where(eq(programs.id, programId));

    revalidateProgramCaches(existing.slug);
    return { success: true, message: `Status pendaftaran program diubah menjadi ${nextStatus}.` };
  } catch {
    return { error: 'Gagal memperbarui status pendaftaran program.' };
  }
}

export async function deleteProgramAction(programId: string): Promise<ProgramActionState> {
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
      .select({ slug: programs.slug })
      .from(programs)
      .where(eq(programs.id, programId))
      .limit(1);

    if (!existing) {
      return { error: 'Program tidak ditemukan.' };
    }

    await db.delete(programs).where(eq(programs.id, programId));
    revalidateProgramCaches(existing.slug);
    return { success: true, message: 'Program kelas berhasil dihapus.' };
  } catch {
    return { error: 'Gagal menghapus program kelas.' };
  }
}

export async function saveProofreadingSettingsAction(
  _prevState: ProgramActionState,
  formData: FormData
): Promise<ProgramActionState> {
  try {
    await requireRole(ALL_INTERNAL_ROLES);
  } catch (err) {
    return { error: err instanceof ForbiddenError ? err.message : 'Akses ditolak.' };
  }

  if (!db) {
    return { error: 'Database belum terhubung.' };
  }

  const parsed = proofreadingSchema.safeParse({
    title: formData.get('title'),
    subtitle: formData.get('subtitle'),
    description: formData.get('description'),
    documentTypesRaw: formData.get('documentTypesRaw'),
    estimatedTurnaround: formData.get('estimatedTurnaround'),
    pricingGuide: formData.get('pricingGuide'),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message || 'Data layanan proofreading tidak valid.' };
  }

  const documentTypes = parsed.data.documentTypesRaw
    .split(/[\n,]/)
    .map((s) => s.trim())
    .filter(Boolean);

  if (documentTypes.length === 0) {
    return { error: 'Minimal masukkan 1 jenis dokumen yang diterima.' };
  }

  const value = {
    title: parsed.data.title,
    subtitle: parsed.data.subtitle,
    description: parsed.data.description,
    documentTypes,
    estimatedTurnaround: parsed.data.estimatedTurnaround,
    pricingGuide: parsed.data.pricingGuide,
  };

  try {
    await db
      .insert(siteSettings)
      .values({
        key: 'proofreading_page',
        value,
        updatedAt: new Date(),
      })
      .onConflictDoUpdate({
        target: siteSettings.key,
        set: { value, updatedAt: new Date() },
      });

    revalidateTag('settings');
    revalidatePath('/proofreading');
    revalidatePath('/admin/proofreading');
    return {
      success: true,
      message: 'Konfigurasi halaman layanan Proofreading berhasil disimpan.',
    };
  } catch {
    return { error: 'Gagal menyimpan pengaturan layanan Proofreading.' };
  }
}
