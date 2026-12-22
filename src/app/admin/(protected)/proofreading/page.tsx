import { redirect } from 'next/navigation';
import { ProofreadingSettingsForm } from '@/components/admin/ProofreadingSettingsForm';
import { adminPath } from '@/lib/auth/admin-path';
import { ALL_INTERNAL_ROLES } from '@/lib/auth/rbac';
import { requireRole } from '@/lib/auth/server';
import { getProofreadingSettings } from '@/lib/data/programs';

export const dynamic = 'force-dynamic';

export default async function AdminProofreadingPage() {
  try {
    await requireRole(ALL_INTERNAL_ROLES);
  } catch {
    redirect(adminPath('/akses-ditolak?from=/admin/proofreading'));
  }

  const settings = await getProofreadingSettings();

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-[#E5E7EB] bg-white p-6 shadow-sm">
        <h1 className="font-heading text-2xl font-bold text-[#111827]">
          Layanan Proofreading &amp; Penyuntingan
        </h1>
        <p className="mt-1 text-sm text-[#4B5563]">
          Kelola deskripsi layanan, cakupan jenis dokumen, estimasi waktu pengerjaan, dan panduan tarif halaman publik Proofreading.
        </p>
      </div>

      <ProofreadingSettingsForm settings={settings} />
    </div>
  );
}
