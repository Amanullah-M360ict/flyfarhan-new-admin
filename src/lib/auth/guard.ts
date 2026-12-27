import 'server-only';
import { auth } from '@/auth';
import { redirect } from 'next/navigation';

export async function requireAdmin() {
  const session = await auth();
  if (!session?.backendToken || !session.user?.email) redirect('/auth/sign-in');
  return session;
}
