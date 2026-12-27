import { Suspense } from 'react';
import { HotelList } from '@/features/hotel-booking/components/hotel-list';
export const metadata = { title: 'Hotel Bookings' };
export default function Page() {
  return (
    <Suspense fallback={<p>Loading hotel bookings...</p>}>
      <HotelList />
    </Suspense>
  );
}
