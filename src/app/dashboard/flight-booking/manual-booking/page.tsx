import PageContainer from '@/components/layout/page-container';
import { ManualBookingPage } from '@/features/flight-booking/components/manual-booking-page';
export const metadata = { title: 'Manual Flight Booking' };
export default async function Page({
  searchParams
}: {
  searchParams: Promise<{ failedAttemptId?: string; providerVerified?: string }>;
}) {
  const params = await searchParams;
  return (
    <PageContainer>
      <ManualBookingPage
        failedAttemptId={params.failedAttemptId}
        providerVerified={params.providerVerified === 'true'}
      />
    </PageContainer>
  );
}
