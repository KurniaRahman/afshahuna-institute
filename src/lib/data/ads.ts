import { desc } from 'drizzle-orm';
import { db } from '@/db';
import { adSlots } from '@/db/schema';
import type { AdminAdSlotItem } from '@/lib/validation/ad';

export type { AdPlacement, AdminAdSlotItem } from '@/lib/validation/ad';
export { AD_PLACEMENT_LABELS, getAdScheduleStatus } from '@/lib/validation/ad';

export async function getAdminAdSlots(): Promise<AdminAdSlotItem[]> {
  if (!db) return [];

  try {
    const rows = await db
      .select()
      .from(adSlots)
      .orderBy(desc(adSlots.createdAt));

    return rows.map((r) => ({
      id: r.id,
      title: r.title,
      placement: r.placement,
      imageDesktopUrl: r.imageDesktopUrl,
      imageMobileUrl: r.imageMobileUrl,
      targetUrl: r.targetUrl,
      startDate: r.startDate.toISOString(),
      endDate: r.endDate.toISOString(),
      isActive: r.isActive,
      createdAt: r.createdAt.toISOString(),
    }));
  } catch {
    return [];
  }
}
