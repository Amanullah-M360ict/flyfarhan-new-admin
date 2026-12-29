import { Suspense } from 'react';
import type { Metadata } from 'next';
import { TransactionList } from '@/features/transaction-history/components/transaction-list';
export const metadata: Metadata = { title: 'Agency ledger' };
export default function Page() {
  return (
    <Suspense
      fallback={
        <p role='status' className='p-4 text-xs text-muted-foreground'>
          Loading transaction history...
        </p>
      }
    >
      <TransactionList />
    </Suspense>
  );
}
