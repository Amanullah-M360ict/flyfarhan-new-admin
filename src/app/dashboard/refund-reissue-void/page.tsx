import { Suspense } from 'react';
import PageContainer from '@/components/layout/page-container';
import { RequestList } from '@/features/refund-reissue-void/components/request-list';
export const metadata = { title: 'Refund, Reissue & Void' };
export default function Page() {
  return (
    <PageContainer
      pageTitle='Refund, Reissue & Void'
      pageDescription='Manage agency flight change requests.'
    >
      <Suspense fallback={<p>Loading requests?</p>}>
        <RequestList />
      </Suspense>
    </PageContainer>
  );
}
