import { notFound } from 'next/navigation';
import { DetailsPage } from '@/features/refund-reissue-void/components/details-page';
export const metadata = { title: 'Flight Change Request Details' };
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^\d+$/.test(id) || Number(id) <= 0) notFound();
  return <DetailsPage id={Number(id)} />;
}
