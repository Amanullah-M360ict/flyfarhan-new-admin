import { Suspense } from 'react';
import { CommissionList } from '@/features/commission-set/components/commission-list';
export const metadata = { title: 'Commission sets' };
export default function Page() {
  return (
    <Suspense
      fallback={
        <p role='status' className='p-4 text-xs'>
          Loading commission sets...
        </p>
      }
    >
      <CommissionList />
    </Suspense>
  );
}
