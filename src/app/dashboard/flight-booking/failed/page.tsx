import FailedBookingsPage from '@/features/flight-booking/components/failed/failed-list';
export const metadata = { title: 'Failed B2B Flight Bookings' };
export default async function Page({
  searchParams
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return <FailedBookingsPage searchParams={await searchParams} />;
}
