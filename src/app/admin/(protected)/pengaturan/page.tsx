import { redirect } from 'next/navigation';
import { SiteSettingsForm } from '@/components/admin/SiteSettingsForm';
import { adminPath } from '@/lib/auth/admin-path';
import { ADMIN_ONLY_ROLES } from '@/lib/auth/rbac';
import { requireRole } from '@/lib/auth/server';
import { getSiteSettings } from '@/lib/data/site';

export const dynamic = 'force-dynamic';

export default async function AdminPengaturanPage() {
  try {
    await requireRole(ADMIN_ONLY_ROLES);
  } catch {
    redirect(adminPath('/akses-ditolak?from=/admin/pengaturan'));
  }

  const { general, announcement } = await getSiteSettings();

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-[#E5E7EB] bg-white p-6 shadow-sm">
        <h1 className="font-heading text-2xl font-bold text-[#111827]">
          Pengaturan Global Situs
        </h1>
        <p className="mt-1 text-sm text-[#4B5563]">
          Atur identitas situs, nomor WhatsApp resmi admin, tautan media sosial, dan Announcement Bar (khusus Super Admin &amp; Developer).
        </p>
      </div>

      <SiteSettingsForm general={general} announcement={announcement} />
    </div>
  );
}
