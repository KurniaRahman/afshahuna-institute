import { notFound, redirect } from 'next/navigation';
import { ProgramEditorForm } from '@/components/admin/ProgramEditorForm';
import { adminPath } from '@/lib/auth/admin-path';
import { ALL_INTERNAL_ROLES } from '@/lib/auth/rbac';
import { requireRole } from '@/lib/auth/server';
import { getAdminProgramById, getProgramFormCategories } from '@/lib/data/programs';

export const dynamic = 'force-dynamic';

interface EditProgramPageProps {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ saved?: string }>;
}

export default async function EditProgramPage({
  params,
  searchParams,
}: EditProgramPageProps) {
  try {
    await requireRole(ALL_INTERNAL_ROLES);
  } catch {
    redirect(adminPath('/akses-ditolak?from=/admin/program'));
  }

  const [{ id }, query, categories] = await Promise.all([
    params,
    searchParams,
    getProgramFormCategories(),
  ]);

  const program = await getAdminProgramById(id);
  if (!program) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-[#E5E7EB] bg-white p-6 shadow-sm">
        <h1 className="font-heading text-2xl font-bold text-[#111827]">Sunting Program Kelas</h1>
        <p className="mt-1 text-sm text-[#4B5563]">
          ID Program: <code className="rounded bg-[#F4F7F5] px-1.5 py-0.5">{id}</code>
        </p>
      </div>

      <ProgramEditorForm
        program={program}
        categories={categories}
        justSaved={query.saved === '1'}
      />
    </div>
  );
}
