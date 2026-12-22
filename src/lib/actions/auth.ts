'use server';

import bcrypt from 'bcryptjs';
import { eq } from 'drizzle-orm';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import { db } from '@/db';
import { users } from '@/db/schema';
import { ADMIN_BASE_PATH, adminPath } from '@/lib/auth/admin-path';
import { clearSessionCookie, setSessionCookie } from '@/lib/auth/server';

const loginSchema = z.object({
  email: z.string().trim().email('Format email tidak valid.'),
  password: z.string().min(1, 'Kata sandi wajib diisi.'),
  next: z.string().optional(),
});

export interface LoginActionState {
  error?: string;
}

// Sliding-window in-memory rate limiter for failed login attempts
const MAX_FAILED_ATTEMPTS = 5;
const WINDOW_MS = 5 * 60 * 1000;
const failedAttemptStore = new Map<string, number[]>();

function isRateLimited(key: string): boolean {
  const now = Date.now();
  const timestamps = (failedAttemptStore.get(key) ?? []).filter((ts) => now - ts < WINDOW_MS);
  failedAttemptStore.set(key, timestamps);
  return timestamps.length >= MAX_FAILED_ATTEMPTS;
}

function recordFailedAttempt(key: string): void {
  const now = Date.now();
  const timestamps = (failedAttemptStore.get(key) ?? []).filter((ts) => now - ts < WINDOW_MS);
  timestamps.push(now);
  failedAttemptStore.set(key, timestamps);
}

function clearFailedAttempts(key: string): void {
  failedAttemptStore.delete(key);
}

function getSafeAdminRedirect(next?: string): string {
  const loginPath = adminPath('/login');
  if (
    !next ||
    (!next.startsWith(ADMIN_BASE_PATH) && !next.startsWith('/admin')) ||
    next.startsWith('//') ||
    next.startsWith(loginPath) ||
    next.startsWith('/admin/login')
  ) {
    return adminPath('/');
  }
  if (next === '/admin' || next.startsWith('/admin/')) {
    return `${ADMIN_BASE_PATH}${next.slice('/admin'.length)}`;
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
  const reqHeaders = await headers();
  const ip =
    reqHeaders.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    reqHeaders.get('x-real-ip') ||
    'local';
  const rateKey = `${ip}:${email}`;

  if (isRateLimited(rateKey)) {
    return {
      error: 'Terlalu banyak percobaan login gagal. Silakan tunggu 5 menit sebelum mencoba lagi.',
    };
  }

  let targetRedirect = adminPath('/');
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
      recordFailedAttempt(rateKey);
      return { error: 'Email atau kata sandi tidak sesuai.' };
    }

    if (!user.isActive) {
      recordFailedAttempt(rateKey);
      return {
        error: 'Akun Anda telah dinonaktifkan. Hubungi Super Admin atau Developer.',
      };
    }

    const isPasswordValid = await bcrypt.compare(parsed.data.password, user.passwordHash);
    if (!isPasswordValid) {
      recordFailedAttempt(rateKey);
      return { error: 'Email atau kata sandi tidak sesuai.' };
    }

    clearFailedAttempts(rateKey);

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
  redirect(adminPath('/login'));
}
