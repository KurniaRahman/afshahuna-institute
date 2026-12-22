import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { eq } from 'drizzle-orm';
import { db } from '@/db';
import { users } from '@/db/schema';
import {
  SESSION_COOKIE_NAME,
  SESSION_MAX_AGE_SECONDS,
  createSessionToken,
  verifySessionToken,
  type SessionPayload,
} from './session';
import { adminPath } from './admin-path';
import { hasRole, type UserRole } from './rbac';

export class ForbiddenError extends Error {
  constructor(message = 'Anda tidak memiliki hak akses untuk tindakan ini.') {
    super(message);
    this.name = 'ForbiddenError';
  }
}

export async function getCurrentSession(): Promise<SessionPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return null;

  const payload = await verifySessionToken(token);
  if (!payload) return null;

  // Fail closed when DB verification is available: deactivated or missing users lose access immediately
  if (!db) {
    return null;
  }

  try {
    const [user] = await db
      .select({
        id: users.id,
        name: users.name,
        email: users.email,
        role: users.role,
        isActive: users.isActive,
      })
      .from(users)
      .where(eq(users.id, payload.userId))
      .limit(1);

    if (!user || !user.isActive) {
      return null;
    }

    return {
      userId: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    };
  } catch {
    return null;
  }
}

export async function setSessionCookie(payload: SessionPayload): Promise<void> {
  const token = await createSessionToken(payload);
  const cookieStore = await cookies();

  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: SESSION_MAX_AGE_SECONDS,
  });
}

export async function clearSessionCookie(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE_NAME);
}

export async function requireAuth(): Promise<SessionPayload> {
  const session = await getCurrentSession();
  if (!session) {
    redirect(adminPath('/login'));
  }
  return session;
}

/**
 * Guard for Server Actions & protected Server Components.
 * Throws ForbiddenError if unauthenticated or lacking required role.
 */
export async function requireRole(allowedRoles: UserRole[]): Promise<SessionPayload> {
  const session = await getCurrentSession();
  if (!session) {
    throw new ForbiddenError('Sesi tidak valid. Silakan masuk kembali.');
  }
  if (!hasRole(session.role, allowedRoles)) {
    throw new ForbiddenError('Peran Anda tidak diizinkan mengakses atau mengubah data ini.');
  }
  return session;
}
