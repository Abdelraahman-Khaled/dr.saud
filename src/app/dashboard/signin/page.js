import { redirect } from 'next/navigation';
import SignInForm from '@/dashboard/components/SignInForm';
import { getCurrentUser } from '@/server/auth';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Sign In' };

export default async function SignInPage() {
  if (await getCurrentUser()) redirect('/dashboard/blogs');
  return <SignInForm />;
}
