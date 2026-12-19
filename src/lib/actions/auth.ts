'use server';

import bcrypt from 'bcryptjs';
import { eq } from 'drizzle-orm';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import { db } from '@/db';
import { users } from '@/db/schema';
import { clearSessionCookie, setSessionCookie } from '@/lib/auth/server';

const loginSchema = z.object({
  email: z.string().trim().email('Format email tidak valid.'),
  password: z.string().min(1, 'Kata sandi wajib diisi.'),
  next: z.string().optional(),
});

export interface LoginActionState {
  error?: string;
}

function getSafeAdminRedirect(next?: string): string {
  if (!next || !next.startsWith('/admin') || next.startsWith('/admin/login')) {
    return '/admin';
  }
  return next;
}

export async function loginAction(
  _prevState: LoginActionState,
  formData: FormData
): Promise<LoginActionState> {
  if (!db) {
    return {
      error: 'Database belum terhubung. Pastikan DATABASE_URL sudah dikonfigurasi.',
    };
  }

  const parsed = loginSchema.safeParse({
    email: formData.get('email'),
    password: formData.get('password'),
    next: formData.get('next') || undefined,
  });

  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message || 'Data login tidak valid.',
    };
  }

  const email = parsed.data.email.toLowerCase();

  let targetRedirect = '/admin';
  try {
    const [user] = await db
      .select({
        id: users.id,
        name: users.name,
        email: users.email,
        passwordHash: users.passwordHash,
        role: users.role,
        isActive: users.isActive,
      })
      .from(users)
      .where(eq(users.email, email))
      .limit(1);

    if (!user) {
      return { error: 'Email atau kata sandi tidak sesuai.' };
    }

    if (!user.isActive) {
      return {
        error: 'Akun Anda telah dinonaktifkan. Hubungi Super Admin atau Developer.',
      };
    }

    const isPasswordValid = await bcrypt.compare(parsed.data.password, user.passwordHash);
    if (!isPasswordValid) {
      return { error: 'Email atau kata sandi tidak sesuai.' };
    }

    await setSessionCookie({
      userId: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    });

    targetRedirect = getSafeAdminRedirect(parsed.data.next);
  } catch {
    return {
      error: 'Terjadi kesalahan saat memproses autentikasi. Periksa koneksi database.',
    };
  }

  redirect(targetRedirect);
}

export async function logoutAction(): Promise<void> {
  await clearSessionCookie();
  redirect('/admin/login');
}
