import { handler, json } from '@/server/api';
import { changePassword } from '@/server/users';

export const dynamic = 'force-dynamic';

// PUT /api/users/password { currentPassword, newPassword } for the signed-in user.
export const PUT = handler(async ({ request, user }) => {
  const { currentPassword, newPassword } = await request.json();
  changePassword(user.id, currentPassword, newPassword);
  return json({ ok: true });
});
