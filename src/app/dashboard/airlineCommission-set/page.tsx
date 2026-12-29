import { Suspense } from 'react';
import { CommissionList } from '@/features/commission-set/components/commission-list';
export const metadata = { title: 'New commission set' };
export default function Page() {
  return (
    <Suspense
      fallback={
        <p role='status' className='p-4 text-xs'>
          Loading commission form...
        </p>
      }
    >
      <CommissionList create />
    </Suspense>
  );
}
