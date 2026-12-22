import { redirect } from 'next/navigation';
import { StaticPagesForm } from '@/components/admin/StaticPagesForm';
import { adminPath } from '@/lib/auth/admin-path';
import { ADMIN_ONLY_ROLES } from '@/lib/auth/rbac';
import { requireRole } from '@/lib/auth/server';
import { getStaticPagesData } from '@/lib/data/static-pages';

export const dynamic = 'force-dynamic';

export default async function AdminHalamanStatisPage() {
  try {
    await requireRole(ADMIN_ONLY_ROLES);
  } catch {
    redirect(adminPath('/akses-ditolak?from=/admin/halaman-statis'));
  }

  const { about, contact, help } = await getStaticPagesData();

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-[#E5E7EB] bg-white p-6 shadow-sm">
        <h1 className="font-heading text-2xl font-bold text-[#111827]">
          Manajemen Halaman Statis
        </h1>
        <p className="mt-1 text-sm text-[#4B5563]">
          Perbarui konten halaman Tentang, Kontak, FAQ, dan panduan Kirim Tulisan (khusus Super Admin &amp; Developer).
        </p>
      </div>

      <StaticPagesForm about={about} contact={contact} help={help} />
    </div>
  );
}
