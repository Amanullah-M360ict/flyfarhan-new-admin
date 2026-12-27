import { Suspense } from 'react';
import { B2cBookingList } from '@/features/b2c-flight-booking/components/booking-list';
export const metadata = { title: 'B2C Flight Bookings' };
export default function Page() {
  return (
    <Suspense fallback={<p>Loading bookings...</p>}>
      <B2cBookingList />
    </Suspense>
  );
}
