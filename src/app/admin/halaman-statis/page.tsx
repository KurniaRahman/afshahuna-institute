import { redirect } from 'next/navigation';
import { ModulePlaceholder } from '@/components/admin/ModulePlaceholder';
import { ADMIN_ONLY_ROLES } from '@/lib/auth/rbac';
import { requireRole } from '@/lib/auth/server';

export const dynamic = 'force-dynamic';

export default async function AdminHalamanStatisPage() {
  let session;
  try {
    session = await requireRole(ADMIN_ONLY_ROLES);
  } catch {
    redirect('/admin/akses-ditolak?from=/admin/halaman-statis');
  }

  return (
    <ModulePlaceholder
      title="Manajemen Halaman Statis"
      ticket="AFSA-501"
      description="Editor konten halaman Tentang, Kontak, dan Bantuan / Kirim Tulisan khusus Super Admin & Developer."
      allowedRoles={ADMIN_ONLY_ROLES}
      currentRole={session.role}
    />
  );
}
