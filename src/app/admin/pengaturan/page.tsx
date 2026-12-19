import { redirect } from 'next/navigation';
import { ModulePlaceholder } from '@/components/admin/ModulePlaceholder';
import { ADMIN_ONLY_ROLES } from '@/lib/auth/rbac';
import { requireRole } from '@/lib/auth/server';

export const dynamic = 'force-dynamic';

export default async function AdminPengaturanPage() {
  let session;
  try {
    session = await requireRole(ADMIN_ONLY_ROLES);
  } catch {
    redirect('/admin/akses-ditolak?from=/admin/pengaturan');
  }

  return (
    <ModulePlaceholder
      title="Pengaturan Global Situs"
      ticket="AFSA-501"
      description="Pengelolaan nomor WhatsApp admin, Announcement Bar, tautan media sosial, dan metadata default khusus Super Admin & Developer."
      allowedRoles={ADMIN_ONLY_ROLES}
      currentRole={session.role}
    />
  );
}
