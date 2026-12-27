import { Suspense } from 'react';
import { RequestsPage } from '@/features/overdraft-requests/components/requests-page';
export const metadata = { title: 'Overdraft Requests' };
export default function Page() {
  return (
    <Suspense fallback={<p>Loading requests...</p>}>
      <RequestsPage />
    </Suspense>
  );
}
