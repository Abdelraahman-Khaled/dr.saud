import { handler, json, toId } from '@/server/api';
import { deleteUser } from '@/server/users';

export const dynamic = 'force-dynamic';

export const DELETE = handler(
  async ({ params, user }) => {
    deleteUser(toId(params.id), user);
    return json({ ok: true });
  },
  { superAdmin: true },
);
