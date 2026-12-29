import Link from 'next/link';
import { Badge } from '@/components/ui/badge';
import type { ApiDataColumn } from '@/components/data-table/api-data-table';
import type { TGroupFareSaleItem } from '../api/types';
import { salesDate, salesMoney } from '../utils';
export const groupSalesColumns: ApiDataColumn<TGroupFareSaleItem>[] = [
  {
    id: 'booking',
    header: 'Booking / PNR',
    cell: (row) => (
      <div className='flex items-center gap-2'>
        <Link
          className='font-medium text-primary hover:underline'
          href={'/dashboard/group-fare-booking-list/' + row.booking_id}
        >
          #{row.booking_id}
        </Link>
        <span className='rounded bg-primary/10 px-1.5 py-0.5 text-primary'>{row.pnr || '-'}</span>
      </div>
    )
  },
  { id: 'booked', header: 'Booking date', cell: (row) => salesDate(row.booking_date) },
  { accessorKey: 'route', header: 'Route' },
  { accessorKey: 'carrier_code', header: 'Airline' },
  {
    id: 'travel',
    header: 'Journey / travel date',
    cell: (row) => (
      <div>
        <p>
          {row.fare_type === 'ONE_WAY'
            ? 'One way'
            : row.fare_type === 'ROUND_TRIP'
              ? 'Round trip'
              : row.fare_type}
        </p>
        <p>{salesDate(row.travel_date)}</p>
        {row.return_date && (
          <p className='text-muted-foreground'>Return: {salesDate(row.return_date)}</p>
        )}
      </div>
    )
  },
  {
    id: 'pax',
    header: 'Passengers',
    wrap: true,
    minWidth: 160,
    cell: (row) => (
      <div>
        <p>{row.pax_count ?? row.total_passenger} passengers</p>
        {row.travelers?.map((person, index) => (
          <p key={index} className='text-muted-foreground'>
            {person.name}
          </p>
        ))}
      </div>
    )
  },
  {
    id: 'status',
    header: 'Status',
    cell: (row) => (
      <Badge variant='outline' className='capitalize'>
        {row.booking_status || '-'}
      </Badge>
    )
  },
  { accessorKey: 'vendor', header: 'Vendor' },
  {
    id: 'agency',
    header: 'Agency',
    wrap: true,
    minWidth: 130,
    cell: (row) => (
      <Link className='text-primary hover:underline' href={'/dashboard/agency/' + row.agency_id}>
        {row.agency_name || '#' + row.agency_id}
      </Link>
    )
  },
  {
    id: 'profit',
    header: 'Booking profit',
    align: 'right',
    cell: (row) => salesMoney(row.booking_profit_loss, true)
  },
  {
    id: 'invoiceAmount',
    header: 'Invoice amount',
    align: 'right',
    cell: (row) => salesMoney(row.invoice_total_amount)
  },
  {
    id: 'fareProfit',
    header: 'Fare profit (total)',
    align: 'right',
    cell: (row) => salesMoney(row.fare_profit_loss, true)
  },
  {
    id: 'sales',
    header: 'Fare sales (total)',
    align: 'right',
    cell: (row) => salesMoney(row.fare_total_sales)
  },
  {
    id: 'cost',
    header: 'Fare vendor cost (total)',
    align: 'right',
    cell: (row) => salesMoney(row.vendor_total_cost)
  },
  {
    id: 'invoice',
    header: 'Invoice',
    minWidth: 155,
    cell: (row) =>
      row.invoice_id ? (
        <div>
          <Link
            className='text-primary underline'
            href={'/dashboard/agency-invoice/' + row.invoice_id}
          >
            {row.invoice_number || '#' + row.invoice_id}
          </Link>
          <p className='text-muted-foreground'>Paid: {salesMoney(row.amount_paid)}</p>
          {Number(row.due) > 0 && <p className='text-destructive'>Due: {salesMoney(row.due)}</p>}
        </div>
      ) : (
        '-'
      )
  }
];
