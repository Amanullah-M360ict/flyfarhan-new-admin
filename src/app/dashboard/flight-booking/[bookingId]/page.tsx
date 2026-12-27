import PageContainer from '@/components/layout/page-container';
import { BookingDetailsPage } from '@/features/flight-booking/components/booking-details-page';
import { notFound } from 'next/navigation';
export const metadata = { title: 'Air Ticket View' };
export default async function Page({ params }: { params: Promise<{ bookingId: string }> }) {
  const { bookingId } = await params;
  if (!/^\d+$/.test(bookingId) || Number(bookingId) <= 0) notFound();
  return (
    <PageContainer>
      <BookingDetailsPage id={bookingId} />
    </PageContainer>
  );
}
