import { cookies } from 'next/headers';
import { handler, json } from '@/server/api';
import { SESSION_COOKIE, createSession, sessionCookieOptions } from '@/server/auth';
import { authenticate } from '@/server/users';

export const dynamic = 'force-dynamic';

// POST /api/login { email, password } -> sets the session cookie.
export const POST = handler(
  async ({ request }) => {
    const { email, password } = await request.json().catch(() => ({}));
    const address = request.headers.get('x-forwarded-for')?.split(',')[0].trim() || 'local';
    const user = authenticate(email, password, address);
    const { token, expiresAt } = createSession(user.id);
    (await cookies()).set(SESSION_COOKIE, token, sessionCookieOptions(expiresAt));
    return json({ user });
  },
  { auth: false },
);
