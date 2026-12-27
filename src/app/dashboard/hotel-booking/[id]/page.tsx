import { notFound } from 'next/navigation';
import { HotelDetails } from '@/features/hotel-booking/components/hotel-details';
export const metadata = { title: 'Hotel Booking Details' };
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^\d+$/.test(id) || !Number.isSafeInteger(Number(id)) || Number(id) < 1) notFound();
  return <HotelDetails id={Number(id)} />;
}
