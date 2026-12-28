import { Suspense } from 'react';
import { RequestList } from '@/features/refund-reissue-void/components/request-list';
export const metadata = { title: 'Refund, Reissue & Void' };
export default function Page() {
  return (
    <Suspense
      fallback={
        <p role='status' className='p-4 text-xs text-muted-foreground md:p-6'>
          Loading requests...
        </p>
      }
    >
      <RequestList />
    </Suspense>
  );
}
