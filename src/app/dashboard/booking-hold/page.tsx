import { Suspense } from 'react';
import { HoldList } from '@/features/group-fare/components/hold-list';

export const metadata = { title: 'Group Fare Booking Hold' };

export default function Page() {
  return (
    <Suspense fallback={<div className='p-4'>Loading booking holds...</div>}>
      <HoldList />
    </Suspense>
  );
}
