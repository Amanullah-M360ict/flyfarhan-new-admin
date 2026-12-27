import { Suspense } from 'react';
import { EditFare } from '@/features/group-fare/components/edit-fare';
export default function Page() {
  return (
    <Suspense fallback={<div className='p-4'>Loading group fare?</div>}>
      <EditFare />
    </Suspense>
  );
}
