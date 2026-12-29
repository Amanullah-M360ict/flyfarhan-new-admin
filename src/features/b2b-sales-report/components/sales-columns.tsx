import Link from 'next/link';
import { Badge } from '@/components/ui/badge';
import type { ApiDataColumn } from '@/components/data-table/api-data-table';
import type { B2BSale } from '../api/types';
import { salesDate, salesMoney } from '../utils';
export const salesColumns: ApiDataColumn<B2BSale>[] = [
  {
    id: 'booking',
    header: 'Booking / PNR',
    cell: (row) => (
      <div className='space-y-1 flex items-center gap-2'>
        <Link
          href={'/dashboard/flight-booking/' + row.booking_id}
          className='font-medium text-primary hover:underline'
        >
          #{row.booking_id}
        </Link>
        {row.pnr_code && (
          <p className='w-fit rounded bg-primary/10 px-1.5 py-0.5 font-medium text-primary'>
            {row.pnr_code}
          </p>
        )}
      </div>
    )
  },
  {
    id: 'issued',
    header: 'Issue date',
    cell: (row) => salesDate(row.issued_at)
  },
  { accessorKey: 'route', header: 'Route', className: 'font-medium' },
  {
    id: 'flight',
    header: 'Airline / flight',
    minWidth: 130,
    cell: (row) => (
      <div>
        <p>{row.airline || '-'}</p>
        <p className='text-muted-foreground'>
          {[row.flight_number, row.class].filter(Boolean).join(' / ') || '-'}
        </p>
      </div>
    )
  },
  {
    id: 'journey',
    header: 'Journey / departure',
    cell: (row) => (
      <div>
        <p>{row.journey_type || '-'}</p>
        <p className='text-muted-foreground'>{salesDate(row.departure_date)}</p>
      </div>
    )
  },
  {
    id: 'pax',
    header: 'Passengers',
    wrap: true,
    minWidth: 180,
    className: 'max-w-64',
    cell: (row) =>
      row.pax_info?.length ? (
        <div className='space-y-1'>
          {row.pax_info.map((pax, index) => (
            <div key={(pax.ticket_number || 'pax') + '-' + index}>
              <p>
                {pax.pax_name}
                <span className='ml-1 rounded bg-primary/10 px-1 text-[10px] text-primary'>
                  {pax.pax_type}
                </span>
              </p>
              {pax.ticket_number && (
                <p className='text-[11px] text-muted-foreground'>{pax.ticket_number}</p>
              )}
            </div>
          ))}
        </div>
      ) : (
        row.total_passenger
      )
  },
  {
    id: 'status',
    header: 'Status',
    cell: (row) => (
      <Badge
        variant='outline'
        className={
          row.status === 'issued'
            ? 'border-success/20 bg-success/10 text-success-foreground'
            : row.status === 'cancelled'
              ? 'border-destructive/20 bg-destructive/10 text-destructive'
              : row.status === 'refunded'
                ? 'border-warning/20 bg-warning/10 text-warning-foreground'
                : 'capitalize'
        }
      >
        {row.status || '-'}
      </Badge>
    )
  },
  { accessorKey: 'api', header: 'API' },
  {
    id: 'agency',
    header: 'Agency',
    minWidth: 130,
    wrap: true,
    className: 'max-w-48',
    cell: (row) =>
      row.invoice?.agency_id ? (
        <Link
          className='text-primary hover:underline'
          href={'/dashboard/agency/' + row.invoice.agency_id}
        >
          {row.agency_name || 'Agency #' + row.invoice.agency_id}
        </Link>
      ) : (
        row.agency_name || '-'
      )
  },
  {
    id: 'profit',
    header: 'Profit (BDT)',
    align: 'right',
    cell: (row) => (
      <span
        className={
          Number(row.profit) < 0
            ? 'font-medium text-destructive'
            : 'font-medium text-success-foreground'
        }
      >
        {salesMoney(row.profit, true)}
      </span>
    )
  },
  {
    id: 'sales',
    header: 'Sales amount',
    align: 'right',
    cell: (row) => salesMoney(row.pricing?.final_payable_amount)
  },
  {
    id: 'vendor',
    header: 'Vendor amount',
    align: 'right',
    cell: (row) => salesMoney(row.pricing?.vendor_amount)
  },
  {
    id: 'invoice',
    header: 'Invoice',
    minWidth: 155,
    cell: (row) =>
      row.invoice ? (
        <div>
          <Link
            href={'/dashboard/agency-invoice/' + row.invoice.id}
            className='font-medium text-primary underline'
          >
            {row.invoice.invoice_number || '#' + row.invoice.id}
          </Link>
          <p className='text-muted-foreground'>Paid: {salesMoney(row.invoice.amount_paid)}</p>
          {Number(row.invoice.due) > 0 && (
            <p className='text-destructive'>Due: {salesMoney(row.invoice.due)}</p>
          )}
        </div>
      ) : (
        '-'
      )
  }
];
