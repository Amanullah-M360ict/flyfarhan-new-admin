import { Suspense } from 'react';
import type { Metadata } from 'next';
import { PartialList } from '@/features/partials/components/partial-list';
export const metadata: Metadata = { title: 'Partial ledger' };
export default function Page() {
  return (
    <Suspense
      fallback={
        <p role='status' className='p-4 text-xs text-muted-foreground md:p-6'>
          Loading partial payments...
        </p>
      }
    >
      <PartialList />
    </Suspense>
  );
}
