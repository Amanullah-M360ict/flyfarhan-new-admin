import { notFound } from 'next/navigation';
import { B2cBookingDetails } from '@/features/b2c-flight-booking/components/booking-details';
export const metadata = { title: 'B2C Flight Booking Details' };
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^\d+$/.test(id) || !Number.isSafeInteger(Number(id)) || Number(id) < 1) notFound();
  return <B2cBookingDetails id={Number(id)} />;
}
