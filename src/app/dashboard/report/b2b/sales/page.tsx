import { Suspense } from 'react';
import type { Metadata } from 'next';
import { B2BSalesReport } from '@/features/b2b-sales-report/components/b2b-sales-report';
export const metadata: Metadata = { title: 'B2B sales report' };
export default function Page() {
  return (
    <Suspense
      fallback={
        <p role='status' className='p-4 text-xs text-muted-foreground md:p-6'>
          Loading B2B sales report...
        </p>
      }
    >
      <B2BSalesReport />
    </Suspense>
  );
}
