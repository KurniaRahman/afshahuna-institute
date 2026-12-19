import { redirect } from 'next/navigation';
import { ModulePlaceholder } from '@/components/admin/ModulePlaceholder';
import { ALL_INTERNAL_ROLES } from '@/lib/auth/rbac';
import { requireRole } from '@/lib/auth/server';

export const dynamic = 'force-dynamic';

export default async function AdminPublikasiPage() {
  let session;
  try {
    session = await requireRole(ALL_INTERNAL_ROLES);
  } catch {
    redirect('/admin/akses-ditolak?from=/admin/publikasi');
  }

  return (
    <ModulePlaceholder
      title="Manajemen Publikasi (Esai & Artikel)"
      ticket="AFSA-301"
      description="CRUD esai, berita keilmuan, dan kajian naskah berlampiran PDF akan diimplementasikan pada Epic 3."
      allowedRoles={ALL_INTERNAL_ROLES}
      currentRole={session.role}
    />
  );
}
