import { cookies } from 'next/headers';

const SESSION_COOKIE = 'rival_session';

/**
 * Server-side session retrieval.
 * Returns only the User ID (UID) from the secure cookie.
 * Data fetching should happen on the client.
 */
export async function getSession(): Promise<string | null> {
  const cookieStore = await cookies();
  const userId = cookieStore.get(SESSION_COOKIE)?.value;
  return userId || null;
}

export async function setSession(userId: string) {
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, userId, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 60 * 60 * 24 * 7 // 1 week
  });
}

export async function logout() {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE);
}
