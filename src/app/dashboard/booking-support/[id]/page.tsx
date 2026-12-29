import { redirect, notFound } from 'next/navigation';
import { supportId } from '@/features/booking-support/api/list-params';
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const id = supportId((await params).id);
  if (id === null) notFound();
  redirect('/dashboard/booking-support?conversation=' + id);
}
