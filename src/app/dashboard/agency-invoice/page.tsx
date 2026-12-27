import PageContainer from '@/components/layout/page-container';
import { InvoiceList } from '@/features/agency-invoice/components/invoice-list';
export const metadata = { title: 'Agency Invoice' };
export default function Page() {
  return (
    <PageContainer>
      <InvoiceList />
    </PageContainer>
  );
}
