import { notFound } from 'next/navigation';
import { HotelVoucher } from '@/features/hotel-booking/components/hotel-voucher';
export const metadata = { title: 'Hotel Accommodation Voucher' };
export default async function Page({ searchParams }: { searchParams: Promise<{ id?: string }> }) {
  const { id } = await searchParams;
  if (!id || !/^\d+$/.test(id) || !Number.isSafeInteger(Number(id)) || Number(id) < 1) notFound();
  return <HotelVoucher id={Number(id)} />;
}
