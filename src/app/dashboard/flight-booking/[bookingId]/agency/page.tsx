import PageContainer from '@/components/layout/page-container';
import { AgencyPreview } from '@/features/flight-booking/components/agency-preview';
import { notFound } from 'next/navigation';
export default async function Page({ params }: { params: Promise<{ bookingId: string }> }) {
  const { bookingId } = await params;
  if (!/^\d+$/.test(bookingId)) notFound();
  return (
    <PageContainer>
      <AgencyPreview bookingId={bookingId} />
    </PageContainer>
  );
}
