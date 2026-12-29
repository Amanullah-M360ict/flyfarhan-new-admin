import { Suspense } from 'react';
import type { Metadata } from 'next';
import { OnlineDepositList } from '@/features/online-pay/components/online-deposit-list';
export const metadata: Metadata = { title: 'Online deposits' };
export default function Page() {
  return (
    <Suspense
      fallback={
        <p role='status' className='p-4 text-xs text-muted-foreground md:p-6'>
          Loading online deposits...
        </p>
      }
    >
      <OnlineDepositList />
    </Suspense>
  );
}
