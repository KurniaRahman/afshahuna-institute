'use server';

import bcrypt from 'bcryptjs';
import { eq } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { db } from '@/db';
import { users } from '@/db/schema';
import { ADMIN_ONLY_ROLES, type UserRole } from '@/lib/auth/rbac';
import { ForbiddenError, requireRole } from '@/lib/auth/server';

const createUserSchema = z.object({
  name: z.string().trim().min(2, 'Nama minimal 2 karakter.').max(120),
  email: z.string().trim().email('Format email tidak valid.').max(150),
  password: z.string().min(8, 'Kata sandi minimal 8 karakter.').max(128),
  role: z.enum(['developer', 'super_admin', 'redaktur']),
  bio: z.string().trim().max(500).optional(),
});

export interface ActionResult {
  success?: boolean;
  error?: string;
  message?: string;
}

export async function createUserAction(
  _prevState: ActionResult,
  formData: FormData
): Promise<ActionResult> {
  let actor;
  try {
    actor = await requireRole(ADMIN_ONLY_ROLES);
  } catch (err) {
    return {
      error: err instanceof ForbiddenError ? err.message : 'Akses ditolak.',
    };
  }

  if (!db) {
    return { error: 'Database belum terhubung.' };
  }

  const parsed = createUserSchema.safeParse({
    name: formData.get('name'),
    email: formData.get('email'),
    password: formData.get('password'),
    role: formData.get('role'),
    bio: formData.get('bio') || undefined,
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message || 'Input tidak valid.' };
  }

  if (parsed.data.role === 'developer' && actor.role !== 'developer') {
    return { error: 'Hanya Developer yang dapat membuat akun dengan peran Developer.' };
  }

  const email = parsed.data.email.toLowerCase();

  try {
    const [existing] = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.email, email))
      .limit(1);

    if (existing) {
      return { error: 'Email sudah terdaftar. Gunakan alamat email lain.' };
    }

    const passwordHash = await bcrypt.hash(parsed.data.password, 12);

    await db.insert(users).values({
      name: parsed.data.name,
      email,
      passwordHash,
      role: parsed.data.role,
      bio: parsed.data.bio || null,
      isActive: true,
    });

    revalidatePath('/admin/pengguna');
    return { success: true, message: `Akun ${parsed.data.name} berhasil ditambahkan.` };
  } catch {
    return { error: 'Gagal menyimpan akun pengguna baru.' };
  }
}

export async function toggleUserActiveAction(
  targetUserId: string,
  nextActive: boolean
): Promise<ActionResult> {
  let actor;
  try {
    actor = await requireRole(ADMIN_ONLY_ROLES);
  } catch (err) {
    return { error: err instanceof ForbiddenError ? err.message : 'Akses ditolak.' };
  }

  if (!db) {
    return { error: 'Database belum terhubung.' };
  }

  if (actor.userId === targetUserId && !nextActive) {
    return { error: 'Anda tidak dapat menonaktifkan akun Anda sendiri.' };
  }

  try {
    const [target] = await db
      .select({ id: users.id, role: users.role, name: users.name })
      .from(users)
      .where(eq(users.id, targetUserId))
      .limit(1);

    if (!target) {
      return { error: 'Pengguna tidak ditemukan.' };
    }

    if (target.role === 'developer' && actor.role !== 'developer') {
      return { error: 'Super Admin tidak diizinkan mengubah status akun Developer.' };
    }

    await db
      .update(users)
      .set({ isActive: nextActive, updatedAt: new Date() })
      .where(eq(users.id, targetUserId));

    revalidatePath('/admin/pengguna');
    return {
      success: true,
      message: nextActive
        ? `Akun ${target.name} diaktifkan kembali.`
        : `Akun ${target.name} dinonaktifkan (riwayat artikel tetap terjaga).`,
    };
  } catch {
    return { error: 'Gagal memperbarui status pengguna.' };
  }
}

export async function updateUserRoleAction(
  targetUserId: string,
  newRole: UserRole
): Promise<ActionResult> {
  let actor;
  try {
    actor = await requireRole(ADMIN_ONLY_ROLES);
  } catch (err) {
    return { error: err instanceof ForbiddenError ? err.message : 'Akses ditolak.' };
  }

  if (!db) {
    return { error: 'Database belum terhubung.' };
  }

  if (newRole === 'developer' && actor.role !== 'developer') {
    return { error: 'Hanya Developer yang dapat menetapkan peran Developer.' };
  }

  try {
    const [target] = await db
      .select({ id: users.id, role: users.role, name: users.name })
      .from(users)
      .where(eq(users.id, targetUserId))
      .limit(1);

    if (!target) {
      return { error: 'Pengguna tidak ditemukan.' };
    }

    if (target.role === 'developer' && actor.role !== 'developer') {
      return { error: 'Super Admin tidak diizinkan mengubah peran akun Developer.' };
    }

    await db
      .update(users)
      .set({ role: newRole, updatedAt: new Date() })
      .where(eq(users.id, targetUserId));

    revalidatePath('/admin/pengguna');
    return { success: true, message: `Peran ${target.name} berhasil diperbarui.` };
  } catch {
    return { error: 'Gagal memperbarui peran pengguna.' };
  }
}
