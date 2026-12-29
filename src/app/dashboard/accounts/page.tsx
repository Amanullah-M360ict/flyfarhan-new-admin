import { Suspense } from 'react';
import type { Metadata } from 'next';
import { AccountsList } from '@/features/accounts/components/accounts-list';
export const metadata: Metadata = { title: 'Accounts' };
export default function Page() {
  return (
    <Suspense
      fallback={
        <p role='status' className='p-4 text-xs text-muted-foreground md:p-6'>
          Loading accounts...
        </p>
      }
    >
      <AccountsList />
    </Suspense>
  );
}
