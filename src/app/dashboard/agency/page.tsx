import { Suspense } from 'react';
import { AgencyList } from '@/features/agency/components/agency-list';
export const metadata = { title: 'Agencies' };
export default function Page() {
  return (
    <Suspense fallback={<p>Loading agencies...</p>}>
      <AgencyList />
    </Suspense>
  );
}
