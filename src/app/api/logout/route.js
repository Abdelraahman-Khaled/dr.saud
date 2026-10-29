import { cookies } from 'next/headers';
import { handler, json } from '@/server/api';
import { SESSION_COOKIE, deleteSession } from '@/server/auth';

export const dynamic = 'force-dynamic';

export const POST = handler(
  async () => {
    const store = await cookies();
    deleteSession(store.get(SESSION_COOKIE)?.value);
    store.delete(SESSION_COOKIE);
    return json({ ok: true });
  },
  { auth: false },
);
