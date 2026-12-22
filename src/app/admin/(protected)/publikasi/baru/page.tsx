import { redirect } from 'next/navigation';
import { PublicationEditorForm } from '@/components/admin/PublicationEditorForm';
import { adminPath } from '@/lib/auth/admin-path';
import { ALL_INTERNAL_ROLES } from '@/lib/auth/rbac';
import { requireRole } from '@/lib/auth/server';
import { getPublicationFormOptions } from '@/lib/data/publications';

export const dynamic = 'force-dynamic';

export default async function NewPublicationPage() {
  let session;
  try {
    session = await requireRole(ALL_INTERNAL_ROLES);
  } catch {
    redirect(adminPath('/akses-ditolak?from=/admin/publikasi/baru'));
  }

  const options = await getPublicationFormOptions();

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-[#E5E7EB] bg-white p-6 shadow-sm">
        <h1 className="font-heading text-2xl font-bold text-[#111827]">
          Buat Publikasi Baru
        </h1>
        <p className="mt-1 text-sm text-[#4B5563]">
          Tulis Esai, Berita Keilmuan, atau Kajian Naskah lengkap dengan blok teks Arab RTL dan lampiran PDF.
        </p>
      </div>

      <PublicationEditorForm
        categories={options.categories}
        tags={options.tags}
        authors={options.authors}
        defaultAuthorId={session.userId}
      />
    </div>
  );
}
