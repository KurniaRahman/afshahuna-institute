import { redirect } from 'next/navigation';
import { ModulePlaceholder } from '@/components/admin/ModulePlaceholder';
import { ADMIN_ONLY_ROLES } from '@/lib/auth/rbac';
import { requireRole } from '@/lib/auth/server';

export const dynamic = 'force-dynamic';

export default async function AdminIklanPage() {
  let session;
  try {
    session = await requireRole(ADMIN_ONLY_ROLES);
  } catch {
    redirect('/admin/akses-ditolak?from=/admin/iklan');
  }

  return (
    <ModulePlaceholder
      title="Manajemen Slot Banner Iklan"
      ticket="AFSA-502"
      description="Pengaturan banner promosi terkendali (home_middle, article_sidebar, article_bottom) khusus Super Admin & Developer."
      allowedRoles={ADMIN_ONLY_ROLES}
      currentRole={session.role}
    />
  );
}
