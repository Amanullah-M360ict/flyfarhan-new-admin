import { notFound } from 'next/navigation';
import { CommissionDetailPage } from '@/features/commission-set/components/commission-detail';
export const metadata = { title: 'Commission set details' };
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const value = (await params).id,
    id = Number(value);
  if (!/^[1-9]\d*$/.test(value) || !Number.isSafeInteger(id)) notFound();
  return <CommissionDetailPage id={id} />;
}
