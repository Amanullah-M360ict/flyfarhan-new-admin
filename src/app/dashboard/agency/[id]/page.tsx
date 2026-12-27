import { notFound } from 'next/navigation';
import { AgencyDetails } from '@/features/agency/components/agency-details';
export const metadata = { title: 'Agency Details' };
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^\d+$/.test(id) || Number(id) < 1) notFound();
  return <AgencyDetails id={Number(id)} />;
}
