import PageContainer from '@/components/layout/page-container';
import { BookingList } from '@/features/flight-booking/components/booking-list';
export const metadata = { title: 'B2B Flight Bookings' };
export default function Page() {
  return (
    <PageContainer>
      <BookingList />
    </PageContainer>
  );
}
