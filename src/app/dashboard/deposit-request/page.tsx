import { Suspense } from 'react';
import type { Metadata } from 'next';
import { DepositRequestList } from '@/features/deposit-request/components/deposit-request-list';
export const metadata: Metadata = { title: 'Deposit requests' };
export default function Page() {
  return (
    <Suspense
      fallback={
        <p role='status' className='p-4 text-xs text-muted-foreground md:p-6'>
          Loading deposit requests...
        </p>
      }
    >
      <DepositRequestList />
    </Suspense>
  );
}
