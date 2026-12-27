'use client';
import { useState } from 'react';
import { toast } from 'sonner';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { LoadingButton } from '@/components/ui/loading-button';
import { overdraftDate, overdraftMoney } from '@/features/agency-overdraft/utils';
import { HotelInfo } from '@/features/hotel-booking/components/hotel-info';
import type { TB2CInvoice } from '../api/types';
export function BookingInvoices({
  invoices,
  onClose
}: {
  invoices: TB2CInvoice[];
  onClose: () => void;
}) {
  const [loading, setLoading] = useState<number | null>(null);
  async function download(invoice: TB2CInvoice) {
    if (loading) return;
    setLoading(invoice.id);
    try {
      const { createInvoicePdf } = await import('../pdf/invoice');
      const blob = await createInvoicePdf(invoice);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'invoice-' + invoice.id + '.pdf';
      document.body.append(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Unable to download invoice');
    } finally {
      setLoading(null);
    }
  }
  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open && !loading) onClose();
      }}
    >
      <DialogContent className='max-h-[90dvh] overflow-y-auto sm:max-w-[760px]'>
        <DialogHeader>
          <DialogTitle>Booking invoices</DialogTitle>
        </DialogHeader>
        <div className='space-y-3'>
          {invoices.map((invoice) => (
            <section key={invoice.id} className='space-y-2'>
              <div className='flex items-center justify-between gap-2'>
                <h3 className='text-sm font-medium'>
                  {invoice.invoice_number || '#' + invoice.id}
                </h3>
                <LoadingButton
                  size='xs'
                  variant='outline'
                  loading={loading === invoice.id}
                  disabled={loading !== null}
                  onClick={() => void download(invoice)}
                >
                  Download invoice
                </LoadingButton>
              </div>
              <HotelInfo
                title={invoice.description || 'Invoice'}
                values={{
                  Total: overdraftMoney(invoice.total_amount),
                  Paid: overdraftMoney(invoice.amount_paid),
                  Refunded: overdraftMoney(invoice.amount_refunded ?? invoice.refund_amount),
                  Due: overdraftMoney(invoice.due),
                  Created: overdraftDate(invoice.created_at),
                  Active: invoice.is_active ? 'Yes' : 'No'
                }}
              />
              {invoice.payments?.map((p) => (
                <div
                  key={p.id}
                  className='flex flex-wrap gap-x-3 gap-y-1 rounded-md bg-muted/30 px-3 py-2 text-xs'
                >
                  <span>{overdraftDate(p.date)}</span>
                  <span>{p.type}</span>
                  <span>{overdraftMoney(p.amount)}</span>
                  <span>{p.details}</span>
                  <span>{p.ref}</span>
                </div>
              ))}
            </section>
          ))}
          {!invoices.length && (
            <p className='text-sm text-muted-foreground'>No invoices available.</p>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
