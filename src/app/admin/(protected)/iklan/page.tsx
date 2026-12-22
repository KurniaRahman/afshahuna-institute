import { redirect } from 'next/navigation';
import { AdSlotsManager } from '@/components/admin/AdSlotsManager';
import { adminPath } from '@/lib/auth/admin-path';
import { ADMIN_ONLY_ROLES } from '@/lib/auth/rbac';
import { requireRole } from '@/lib/auth/server';
import { getAdminAdSlots } from '@/lib/data/ads';

export const dynamic = 'force-dynamic';

export default async function AdminIklanPage() {
  try {
    await requireRole(ADMIN_ONLY_ROLES);
  } catch {
    redirect(adminPath('/akses-ditolak?from=/admin/iklan'));
  }

  const slots = await getAdminAdSlots();

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-[#E5E7EB] bg-white p-6 shadow-sm">
        <h1 className="font-heading text-2xl font-bold text-[#111827]">
          Manajemen Slot Banner Iklan Terkendali
        </h1>
        <p className="mt-1 text-sm text-[#4B5563]">
          Atur jadwal dan penempatan banner promosi pada Beranda dan Artikel/Esai (khusus Super Admin &amp; Developer).
        </p>
      </div>

      <AdSlotsManager adSlots={slots} />
    </div>
  );
}
