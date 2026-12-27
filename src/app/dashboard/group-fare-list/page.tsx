import { Suspense } from 'react';
import { FareList } from '@/features/group-fare/components/fare-list';
export default function Page() {
  return (
    <Suspense fallback={<div className='p-4'>Loading group fares?</div>}>
      <FareList />
    </Suspense>
  );
}
