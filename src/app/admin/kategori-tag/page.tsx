import { redirect } from 'next/navigation';
import { ModulePlaceholder } from '@/components/admin/ModulePlaceholder';
import { ALL_INTERNAL_ROLES } from '@/lib/auth/rbac';
import { requireRole } from '@/lib/auth/server';

export const dynamic = 'force-dynamic';

export default async function AdminKategoriTagPage() {
  let session;
  try {
    session = await requireRole(ALL_INTERNAL_ROLES);
  } catch {
    redirect('/admin/akses-ditolak?from=/admin/kategori-tag');
  }

  return (
    <ModulePlaceholder
      title="Manajemen Kategori & Tag"
      ticket="AFSA-301"
      description="Pengelolaan taksonomi bertingkat 3 level dan tag publikasi akan diimplementasikan pada Epic 3."
      allowedRoles={ALL_INTERNAL_ROLES}
      currentRole={session.role}
    />
  );
}
