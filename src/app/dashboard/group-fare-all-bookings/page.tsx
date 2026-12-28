import { Suspense } from 'react';
import { AllBookingsList } from '@/features/group-fare/components/all-bookings-list';
export const metadata = { title: 'Group Fare All Bookings' };
export default function Page() {
  return (
    <Suspense fallback={<div className='p-4'>Loading group bookings...</div>}>
      <AllBookingsList />
    </Suspense>
  );
}
