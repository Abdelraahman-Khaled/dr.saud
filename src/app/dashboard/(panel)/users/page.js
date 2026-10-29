import Users from '@/dashboard/pages/Users';
import { getCurrentUser } from '@/server/auth';

export const metadata = { title: 'Users' };

export default async function UsersPage() {
  const user = await getCurrentUser();
  return <Users currentUserId={user.id} isSuperAdmin={user.role === 'super_admin'} />;
}
