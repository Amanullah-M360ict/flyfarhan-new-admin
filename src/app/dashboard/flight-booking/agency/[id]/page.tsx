import PageContainer from '@/components/layout/page-container';
import { AgencyPreview } from '@/features/flight-booking/components/agency-preview';
import { notFound } from 'next/navigation';
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^\d+$/.test(id)) notFound();
  return (
    <PageContainer>
      <AgencyPreview agencyId={id} />
    </PageContainer>
  );
}
