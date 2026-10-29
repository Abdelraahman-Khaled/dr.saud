import { redirect } from 'next/navigation';
import AppShell from '@/dashboard/components/AppShell';
import { getCurrentUser } from '@/server/auth';

export const dynamic = 'force-dynamic';

// Every dashboard page except sign-in requires a session.
export default async function PanelLayout({ children }) {
  const user = await getCurrentUser();
  if (!user) redirect('/dashboard/signin');
  return <AppShell user={user}>{children}</AppShell>;
}
