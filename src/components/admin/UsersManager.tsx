'use client';

import { useActionState, useState } from 'react';
import { AlertCircle, CheckCircle2, Loader2, UserPlus, UserCheck, UserX } from 'lucide-react';
import {
  createUserAction,
  toggleUserActiveAction,
  updateUserRoleAction,
  type ActionResult,
} from '@/lib/actions/users';
import { ROLE_LABELS, type UserRole } from '@/lib/auth/rbac';

export interface ManagedUserRow {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  bio: string | null;
  isActive: boolean;
  createdAt: string;
}

interface UsersManagerProps {
  users: ManagedUserRow[];
  currentUserId: string;
  currentUserRole: UserRole;
}

const initialState: ActionResult = {};

export function UsersManager({
  users,
  currentUserId,
  currentUserRole,
}: UsersManagerProps) {
  const [formState, formAction, isCreating] = useActionState(createUserAction, initialState);
  const [feedback, setFeedback] = useState<ActionResult | null>(null);
  const [busyUserId, setBusyUserId] = useState<string | null>(null);

  const handleToggleActive = async (user: ManagedUserRow) => {
    setBusyUserId(user.id);
    setFeedback(null);
    const res = await toggleUserActiveAction(user.id, !user.isActive);
    setFeedback(res);
    setBusyUserId(null);
  };

  const handleRoleChange = async (userId: string, role: UserRole) => {
    setBusyUserId(userId);
    setFeedback(null);
    const res = await updateUserRoleAction(userId, role);
    setFeedback(res);
    setBusyUserId(null);
  };

  return (
    <div className="space-y-6">
      {/* Form Tambah Pengguna */}
      <section className="rounded-xl border border-[#E5E7EB] bg-white p-6 shadow-sm">
        <div className="flex items-center gap-2">
          <UserPlus className="h-5 w-5 text-[#14532D]" aria-hidden="true" />
          <h2 className="font-heading text-lg font-bold text-[#111827]">
            Tambah Akun Internal Baru
          </h2>
        </div>

        {formState.error && (
          <div className="mt-4 flex items-center gap-2 rounded-lg border border-[#DC2626]/30 bg-[#DC2626]/10 p-3 text-sm text-[#991b1b]">
            <AlertCircle className="h-4 w-4 shrink-0 text-[#DC2626]" />
            <span>{formState.error}</span>
          </div>
        )}
        {formState.success && formState.message && (
          <div className="mt-4 flex items-center gap-2 rounded-lg border border-[#00A650]/30 bg-[#D1FAE5] p-3 text-sm text-[#14532D]">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-[#00A650]" />
            <span>{formState.message}</span>
          </div>
        )}

        <form action={formAction} className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="name" className="block text-xs font-semibold text-[#111827]">
              Nama Lengkap
            </label>
            <input
              id="name"
              name="name"
              type="text"
              required
              placeholder="Ust. Ahmad Fauzi"
              className="mt-1 w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-sm text-[#111827] focus:border-[#14532D] focus:outline-none focus:ring-2 focus:ring-[#14532D]/20"
            />
          </div>

          <div>
            <label htmlFor="new-email" className="block text-xs font-semibold text-[#111827]">
              Email
            </label>
            <input
              id="new-email"
              name="email"
              type="email"
              required
              placeholder="editor@afshahunainstitute.id"
              className="mt-1 w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-sm text-[#111827] focus:border-[#14532D] focus:outline-none focus:ring-2 focus:ring-[#14532D]/20"
            />
          </div>

          <div>
            <label htmlFor="new-password" className="block text-xs font-semibold text-[#111827]">
              Kata Sandi Awal (min. 8 karakter)
            </label>
            <input
              id="new-password"
              name="password"
              type="password"
              required
              minLength={8}
              placeholder="Minimal 8 karakter"
              className="mt-1 w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-sm text-[#111827] focus:border-[#14532D] focus:outline-none focus:ring-2 focus:ring-[#14532D]/20"
            />
          </div>

          <div>
            <label htmlFor="role" className="block text-xs font-semibold text-[#111827]">
              Peran (RBAC)
            </label>
            <select
              id="role"
              name="role"
              defaultValue="redaktur"
              className="mt-1 w-full rounded-lg border border-[#E5E7EB] bg-white px-3 py-2 text-sm text-[#111827] focus:border-[#14532D] focus:outline-none focus:ring-2 focus:ring-[#14532D]/20"
            >
              <option value="redaktur">Redaktur / Editor</option>
              <option value="super_admin">Super Admin</option>
              {currentUserRole === 'developer' && (
                <option value="developer">Developer</option>
              )}
            </select>
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="bio" className="block text-xs font-semibold text-[#111827]">
              Bio Singkat (Opsional)
            </label>
            <input
              id="bio"
              name="bio"
              type="text"
              placeholder="Redaktur kajian naskah dan studi bahasa Arab."
              className="mt-1 w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-sm text-[#111827] focus:border-[#14532D] focus:outline-none focus:ring-2 focus:ring-[#14532D]/20"
            />
          </div>

          <div className="sm:col-span-2">
            <button
              type="submit"
              disabled={isCreating}
              className="inline-flex items-center gap-2 rounded-lg bg-[#14532D] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#0f3f22] disabled:opacity-60"
            >
              {isCreating ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <UserPlus className="h-4 w-4" />
              )}
              <span>Tambah Pengguna</span>
            </button>
          </div>
        </form>
      </section>

      {/* Tabel Daftar Pengguna */}
      <section className="rounded-xl border border-[#E5E7EB] bg-white p-6 shadow-sm">
        <h2 className="font-heading text-lg font-bold text-[#111827]">
          Daftar Pengguna Internal ({users.length})
        </h2>
        <p className="mt-1 text-xs text-[#4B5563]">
          Penonaktifan akun menggunakan <em>soft delete</em> (<code>is_active = false</code>) sehingga riwayat artikel penulis tetap aman.
        </p>

        {feedback?.error && (
          <div className="mt-4 flex items-center gap-2 rounded-lg border border-[#DC2626]/30 bg-[#DC2626]/10 p-3 text-sm text-[#991b1b]">
            <AlertCircle className="h-4 w-4 shrink-0 text-[#DC2626]" />
            <span>{feedback.error}</span>
          </div>
        )}
        {feedback?.success && feedback.message && (
          <div className="mt-4 flex items-center gap-2 rounded-lg border border-[#00A650]/30 bg-[#D1FAE5] p-3 text-sm text-[#14532D]">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-[#00A650]" />
            <span>{feedback.message}</span>
          </div>
        )}

        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-[#E5E7EB] text-xs uppercase text-[#4B5563]">
                <th className="py-2.5 pr-4">Nama &amp; Email</th>
                <th className="py-2.5 pr-4">Peran</th>
                <th className="py-2.5 pr-4">Status</th>
                <th className="py-2.5 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E7EB]">
              {users.map((user) => {
                const isSelf = user.id === currentUserId;
                const isProtectedDeveloper =
                  user.role === 'developer' && currentUserRole !== 'developer';
                const isBusy = busyUserId === user.id;

                return (
                  <tr key={user.id}>
                    <td className="py-3 pr-4">
                      <p className="font-semibold text-[#111827]">
                        {user.name}{' '}
                        {isSelf && (
                          <span className="ml-1 rounded bg-[#D1FAE5] px-1.5 py-0.5 text-[10px] font-semibold text-[#14532D]">
                            Anda
                          </span>
                        )}
                      </p>
                      <p className="text-xs text-[#4B5563]">{user.email}</p>
                    </td>

                    <td className="py-3 pr-4">
                      {isProtectedDeveloper || isSelf ? (
                        <span className="rounded-md bg-[#F4F7F5] px-2.5 py-1 text-xs font-medium text-[#111827]">
                          {ROLE_LABELS[user.role]}
                        </span>
                      ) : (
                        <select
                          aria-label={`Ubah peran ${user.name}`}
                          value={user.role}
                          disabled={isBusy}
                          onChange={(e) => handleRoleChange(user.id, e.target.value as UserRole)}
                          className="rounded-md border border-[#E5E7EB] bg-white px-2 py-1 text-xs font-medium text-[#111827] disabled:opacity-50"
                        >
                          <option value="redaktur">Redaktur / Editor</option>
                          <option value="super_admin">Super Admin</option>
                          {currentUserRole === 'developer' && (
                            <option value="developer">Developer</option>
                          )}
                        </select>
                      )}
                    </td>

                    <td className="py-3 pr-4">
                      {user.isActive ? (
                        <span className="inline-flex items-center rounded-full bg-[#D1FAE5] px-2.5 py-0.5 text-xs font-semibold text-[#14532D]">
                          Aktif
                        </span>
                      ) : (
                        <span className="inline-flex items-center rounded-full bg-[#DC2626]/10 px-2.5 py-0.5 text-xs font-semibold text-[#DC2626]">
                          Nonaktif
                        </span>
                      )}
                    </td>

                    <td className="py-3 text-right">
                      {!isSelf && !isProtectedDeveloper ? (
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => handleToggleActive(user)}
                          className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors disabled:opacity-50 ${
                            user.isActive
                              ? 'border border-[#DC2626]/40 text-[#DC2626] hover:bg-[#DC2626] hover:text-white'
                              : 'border border-[#00A650]/40 text-[#00A650] hover:bg-[#00A650] hover:text-white'
                          }`}
                        >
                          {isBusy ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : user.isActive ? (
                            <UserX className="h-3.5 w-3.5" />
                          ) : (
                            <UserCheck className="h-3.5 w-3.5" />
                          )}
                          <span>{user.isActive ? 'Nonaktifkan' : 'Aktifkan'}</span>
                        </button>
                      ) : (
                        <span className="text-xs text-[#4B5563]">—</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
