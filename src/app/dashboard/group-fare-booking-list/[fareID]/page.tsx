import { notFound } from 'next/navigation';
import { FareBookings } from '@/features/group-fare/components/fare-bookings';
export default async function Page({ params }: { params: Promise<{ fareID: string }> }) {
  const id = Number((await params).fareID);
  if (!Number.isSafeInteger(id) || id <= 0) notFound();
  return <FareBookings id={id} />;
}
