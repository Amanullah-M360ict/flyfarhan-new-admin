import { SignIn } from '@clerk/nextjs';
import { requireAdmin } from '@/lib/auth/guard';
import { redirect } from 'next/navigation';

export default async function Page() {
  await requireAdmin();
  if (!process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY || !process.env.CLERK_SECRET_KEY)
    redirect('/dashboard/overview');
  return (
    <main className='flex min-h-dvh items-center justify-center p-4'>
      <SignIn
        routing='path'
        path='/auth/clerk-connect'
        fallbackRedirectUrl='/dashboard/workspaces'
      />
    </main>
  );
}
