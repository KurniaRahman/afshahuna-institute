import { redirect } from 'next/navigation';
import { ModulePlaceholder } from '@/components/admin/ModulePlaceholder';
import { ALL_INTERNAL_ROLES } from '@/lib/auth/rbac';
import { requireRole } from '@/lib/auth/server';

export const dynamic = 'force-dynamic';

export default async function AdminProofreadingPage() {
  let session;
  try {
    session = await requireRole(ALL_INTERNAL_ROLES);
  } catch {
    redirect('/admin/akses-ditolak?from=/admin/proofreading');
  }

  return (
    <ModulePlaceholder
      title="Pengaturan Layanan Proofreading"
      ticket="AFSA-401"
      description="Editor deskripsi layanan penyuntingan naskah, cakupan dokumen, dan panduan tarif akan diimplementasikan pada Epic 4."
      allowedRoles={ALL_INTERNAL_ROLES}
      currentRole={session.role}
    />
  );
}
