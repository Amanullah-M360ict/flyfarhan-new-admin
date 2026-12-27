import PageContainer from '@/components/layout/page-container';
import { InvoiceDetails } from '@/features/agency-invoice/components/invoice-details';
import { notFound } from 'next/navigation';
export const metadata = { title: 'Agency Invoice Details' };
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const invoiceId = Number(id);
  if (!/^\d+$/.test(id) || !Number.isSafeInteger(invoiceId) || invoiceId <= 0) notFound();
  return (
    <PageContainer>
      <InvoiceDetails id={invoiceId} />
    </PageContainer>
  );
}
