'use server';

import { eq } from 'drizzle-orm';
import { revalidatePath, revalidateTag } from 'next/cache';
import { db } from '@/db';
import { adSlots } from '@/db/schema';
import { ADMIN_ONLY_ROLES } from '@/lib/auth/rbac';
import { ForbiddenError, requireRole } from '@/lib/auth/server';
import { adSlotInputSchema } from '@/lib/validation/ad';

export interface AdActionState {
  success?: boolean;
  error?: string;
  message?: string;
}

function revalidateAdCaches() {
  revalidateTag('ads');
  revalidateTag('homepage');
  revalidatePath('/');
  revalidatePath('/artikel');
  revalidatePath('/esai');
  revalidatePath('/admin/iklan');
}

export async function saveAdSlotAction(
  adId: string | null,
  _prevState: AdActionState,
  formData: FormData
): Promise<AdActionState> {
  try {
    await requireRole(ADMIN_ONLY_ROLES);
  } catch (err) {
    return { error: err instanceof ForbiddenError ? err.message : 'Akses ditolak.' };
  }

  if (!db) {
    return { error: 'Database belum terhubung.' };
  }

  const parsed = adSlotInputSchema.safeParse({
    title: formData.get('title'),
    placement: formData.get('placement'),
    imageDesktopUrl: formData.get('imageDesktopUrl'),
    imageMobileUrl: String(formData.get('imageMobileUrl') || ''),
    targetUrl: formData.get('targetUrl'),
    startDate: String(formData.get('startDate') || ''),
    endDate: String(formData.get('endDate') || ''),
    isActive: formData.get('isActive') === 'on' || formData.get('isActive') === 'true',
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message || 'Data slot iklan tidak valid.' };
  }

  const d = parsed.data;
  const start = new Date(d.startDate);
  const end = new Date(d.endDate);

  try {
    if (adId) {
      const [existing] = await db
        .select({ id: adSlots.id })
        .from(adSlots)
        .where(eq(adSlots.id, adId))
        .limit(1);

      if (!existing) {
        return { error: 'Slot iklan tidak ditemukan.' };
      }

      await db
        .update(adSlots)
        .set({
          title: d.title,
          placement: d.placement,
          imageDesktopUrl: d.imageDesktopUrl,
          imageMobileUrl: d.imageMobileUrl || null,
          targetUrl: d.targetUrl,
          startDate: start,
          endDate: end,
          isActive: d.isActive,
        })
        .where(eq(adSlots.id, adId));

      revalidateAdCaches();
      return { success: true, message: `Banner iklan "${d.title}" berhasil diperbarui.` };
    }

    await db.insert(adSlots).values({
      title: d.title,
      placement: d.placement,
      imageDesktopUrl: d.imageDesktopUrl,
      imageMobileUrl: d.imageMobileUrl || null,
      targetUrl: d.targetUrl,
      startDate: start,
      endDate: end,
      isActive: d.isActive,
    });

    revalidateAdCaches();
    return { success: true, message: `Banner iklan "${d.title}" berhasil ditambahkan.` };
  } catch {
    return { error: 'Gagal menyimpan slot iklan.' };
  }
}

export async function toggleAdSlotActiveAction(
  adId: string,
  nextActive: boolean
): Promise<AdActionState> {
  try {
    await requireRole(ADMIN_ONLY_ROLES);
  } catch (err) {
    return { error: err instanceof ForbiddenError ? err.message : 'Akses ditolak.' };
  }

  if (!db) {
    return { error: 'Database belum terhubung.' };
  }

  try {
    await db
      .update(adSlots)
      .set({ isActive: nextActive })
      .where(eq(adSlots.id, adId));

    revalidateAdCaches();
    return {
      success: true,
      message: nextActive ? 'Banner iklan diaktifkan.' : 'Banner iklan dinonaktifkan.',
    };
  } catch {
    return { error: 'Gagal mengubah status banner iklan.' };
  }
}

export async function deleteAdSlotAction(adId: string): Promise<AdActionState> {
  try {
    await requireRole(ADMIN_ONLY_ROLES);
  } catch (err) {
    return { error: err instanceof ForbiddenError ? err.message : 'Akses ditolak.' };
  }

  if (!db) {
    return { error: 'Database belum terhubung.' };
  }

  try {
    await db.delete(adSlots).where(eq(adSlots.id, adId));
    revalidateAdCaches();
    return { success: true, message: 'Banner iklan berhasil dihapus.' };
  } catch {
    return { error: 'Gagal menghapus banner iklan.' };
  }
}
