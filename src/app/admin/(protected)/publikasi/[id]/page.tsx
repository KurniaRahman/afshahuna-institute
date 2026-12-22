import { notFound, redirect } from 'next/navigation';
import { PublicationEditorForm } from '@/components/admin/PublicationEditorForm';
import { adminPath } from '@/lib/auth/admin-path';
import { ALL_INTERNAL_ROLES } from '@/lib/auth/rbac';
import { requireRole } from '@/lib/auth/server';
import {
  getAdminArticleById,
  getPublicationFormOptions,
} from '@/lib/data/publications';

export const dynamic = 'force-dynamic';

interface EditPublicationPageProps {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ saved?: string }>;
}

export default async function EditPublicationPage({
  params,
  searchParams,
}: EditPublicationPageProps) {
  let session;
  try {
    session = await requireRole(ALL_INTERNAL_ROLES);
  } catch {
    redirect(adminPath('/akses-ditolak?from=/admin/publikasi'));
  }

  const [{ id }, query, options, article] = await Promise.all([
    params,
    searchParams,
    getPublicationFormOptions(),
    getAdminArticleById((await params).id),
  ]);

  if (!article) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-[#E5E7EB] bg-white p-6 shadow-sm">
        <h1 className="font-heading text-2xl font-bold text-[#111827]">
          Sunting Publikasi
        </h1>
        <p className="mt-1 text-sm text-[#4B5563]">
          ID Naskah: <code className="rounded bg-[#F4F7F5] px-1.5 py-0.5">{id}</code>
        </p>
      </div>

      <PublicationEditorForm
        article={article}
        categories={options.categories}
        tags={options.tags}
        authors={options.authors}
        defaultAuthorId={session.userId}
        justSaved={query.saved === '1'}
      />
    </div>
  );
}
