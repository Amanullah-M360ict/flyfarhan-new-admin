import { Suspense } from 'react';
import { OverdraftPage } from '@/features/agency-overdraft/components/overdraft-page';
export const metadata = { title: 'Agency Overdrafts' };
export default function Page() {
  return (
    <Suspense fallback={<p>Loading overdrafts...</p>}>
      <OverdraftPage />
    </Suspense>
  );
}
