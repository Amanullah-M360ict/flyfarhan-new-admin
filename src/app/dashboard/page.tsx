import { auth } from '@/auth';
import { redirect } from 'next/navigation';

export default async function Dashboard() {
  const session = await auth();

  if (!session?.backendToken || !session.user?.email) {
    return redirect('/auth/sign-in');
  } else {
    redirect('/dashboard/overview');
  }
}
