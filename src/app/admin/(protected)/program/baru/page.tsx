import { redirect } from 'next/navigation';
import { ProgramEditorForm } from '@/components/admin/ProgramEditorForm';
import { adminPath } from '@/lib/auth/admin-path';
import { ALL_INTERNAL_ROLES } from '@/lib/auth/rbac';
import { requireRole } from '@/lib/auth/server';
import { getProgramFormCategories } from '@/lib/data/programs';

export const dynamic = 'force-dynamic';

export default async function NewProgramPage() {
  try {
    await requireRole(ALL_INTERNAL_ROLES);
  } catch {
    redirect(adminPath('/akses-ditolak?from=/admin/program/baru'));
  }

  const categories = await getProgramFormCategories();

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-[#E5E7EB] bg-white p-6 shadow-sm">
        <h1 className="font-heading text-2xl font-bold text-[#111827]">
          Tambah Program Kelas Baru
        </h1>
        <p className="mt-1 text-sm text-[#4B5563]">
          Lengkapi detail kelas, metode pelaksanaan Online/Offline/Hybrid, jadwal, dan biaya pendaftaran.
        </p>
      </div>

      <ProgramEditorForm categories={categories} />
    </div>
  );
}
