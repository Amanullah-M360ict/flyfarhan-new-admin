import { ApiDataTable, type ApiDataColumn } from '@/components/data-table/api-data-table';
import type { PartialPayment, PartialPaymentRecord } from '../api/types';
import { partialDate, partialMoney } from '../utils';
const columns: ApiDataColumn<PartialPaymentRecord>[] = [
  { accessorKey: 'id', header: 'ID' },
  { accessorKey: 'type', header: 'Type' },
  { id: 'amount', header: 'Amount', align: 'right', cell: (row) => partialMoney(row.amount) },
  { id: 'date', header: 'Date', cell: (row) => partialDate(row.date, true) },
  { accessorKey: 'details', header: 'Details', wrap: true },
  { accessorKey: 'ref', header: 'Reference' }
];
export function PartialPayments({ invoice }: { invoice: PartialPayment }) {
  return (
    <section aria-label='Payment history' className='space-y-2'>
      <div className='flex items-center justify-between gap-2'>
        <h3 className='text-xs font-semibold'>Payment history</h3>
        <span className='text-xs text-muted-foreground'>
          {invoice.payments?.length ?? 0} records
        </span>
      </div>
      <ApiDataTable
        columns={columns}
        data={invoice.payments ?? []}
        caption={'Payment history for ' + (invoice.invoice_number || invoice.id)}
        emptyMessage='No payment records for this invoice.'
      />
    </section>
  );
}
