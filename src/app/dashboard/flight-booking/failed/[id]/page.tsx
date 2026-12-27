import FailedBookingDetailPage from '@/features/flight-booking/components/failed/failed-detail';
export const metadata = { title: 'Failed B2B Booking Detail' };
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  return <FailedBookingDetailPage params={await params} />;
}
