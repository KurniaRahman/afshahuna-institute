import { redirect } from 'next/navigation';
import { TaxonomyManager } from '@/components/admin/TaxonomyManager';
import { adminPath } from '@/lib/auth/admin-path';
import { ALL_INTERNAL_ROLES } from '@/lib/auth/rbac';
import { requireRole } from '@/lib/auth/server';
import { getTaxonomyData } from '@/lib/data/taxonomy';

export const dynamic = 'force-dynamic';

export default async function AdminKategoriTagPage() {
  try {
    await requireRole(ALL_INTERNAL_ROLES);
  } catch {
    redirect(adminPath('/akses-ditolak?from=/admin/kategori-tag'));
  }

  const { categories, tags } = await getTaxonomyData();

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-[#E5E7EB] bg-white p-6 shadow-sm">
        <h1 className="font-heading text-2xl font-bold text-[#111827]">
          Manajemen Taksonomi (Kategori &amp; Tag)
        </h1>
        <p className="mt-1 text-sm text-[#4B5563]">
          Kelola kategori bertingkat hingga 3 level untuk Publikasi, Katalog Kelas, dan Kelas Intensif serta tag topik artikel.
        </p>
      </div>

      <TaxonomyManager categories={categories} tags={tags} />
    </div>
  );
}
