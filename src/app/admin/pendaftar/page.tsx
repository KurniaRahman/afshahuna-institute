import { redirect } from 'next/navigation';
import { ModulePlaceholder } from '@/components/admin/ModulePlaceholder';
import { ALL_INTERNAL_ROLES } from '@/lib/auth/rbac';
import { requireRole } from '@/lib/auth/server';

export const dynamic = 'force-dynamic';

export default async function AdminPendaftarPage() {
  let session;
  try {
    session = await requireRole(ALL_INTERNAL_ROLES);
  } catch {
    redirect('/admin/akses-ditolak?from=/admin/pendaftar');
  }

  return (
    <ModulePlaceholder
      title="Manajemen Pendaftar & Leads"
      ticket="AFSA-404"
      description="Monitoring pendaftar kelas dan pengajuan proofreading beserta ekspor CSV akan diimplementasikan pada Epic 4."
      allowedRoles={ALL_INTERNAL_ROLES}
      currentRole={session.role}
    />
  );
}
