import { desc } from 'drizzle-orm';
import { redirect } from 'next/navigation';
import { db } from '@/db';
import { users } from '@/db/schema';
import { adminPath } from '@/lib/auth/admin-path';
import { ADMIN_ONLY_ROLES } from '@/lib/auth/rbac';
import { requireRole } from '@/lib/auth/server';
import { UsersManager, type ManagedUserRow } from '@/components/admin/UsersManager';

export const dynamic = 'force-dynamic';

export default async function AdminUsersPage() {
  let session;
  try {
    session = await requireRole(ADMIN_ONLY_ROLES);
  } catch {
    redirect(adminPath('/akses-ditolak?from=/admin/pengguna'));
  }

  let rows: ManagedUserRow[] = [];
  if (db) {
    try {
      const dbUsers = await db
        .select({
          id: users.id,
          name: users.name,
          email: users.email,
          role: users.role,
          bio: users.bio,
          isActive: users.isActive,
          createdAt: users.createdAt,
        })
        .from(users)
        .orderBy(desc(users.createdAt));

      rows = dbUsers.map((u) => ({
        ...u,
        createdAt: u.createdAt.toISOString(),
      }));
    } catch {
      rows = [];
    }
  }

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-[#E5E7EB] bg-white p-6 shadow-sm">
        <h1 className="font-heading text-2xl font-bold text-[#111827]">
          Manajemen Pengguna &amp; RBAC
        </h1>
        <p className="mt-1 text-sm text-[#4B5563]">
          Kelola akun internal redaksi, ubah peran, dan lakukan penonaktifan akun tanpa menghapus riwayat publikasi.
        </p>
      </div>

      <UsersManager
        users={rows}
        currentUserId={session.userId}
        currentUserRole={session.role}
      />
    </div>
  );
}
