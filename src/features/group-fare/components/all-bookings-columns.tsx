/* oxlint-disable shadcn/no-raw-colors -- Preserve existing PNR and payment colors during the structural refactor. */
'use client';
import type { Dispatch, SetStateAction } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Icons } from '@/components/icons';
import type { ApiDataColumn } from '@/components/data-table/api-data-table';
import type { TAllGroupFareBooking } from '../api/all-bookings-types';
import { groupDate, groupMoney, tripName, GroupBookingStatus } from '../booking-format';
export function allBookingsColumns({
  expanded,
  setExpanded,
  onView
}: {
  expanded: number[];
  setExpanded: Dispatch<SetStateAction<number[]>>;
  onView: (id: number) => void;
}): ApiDataColumn<TAllGroupFareBooking>[] {
  return [
    {
      id: '0',
      header: 'Passengers',
      cell: (booking) => (
        <>
          <Button
            size='icon-xs'
            variant='ghost'
            title='Show passengers'
            aria-label={'Passengers for booking ' + booking.id}
            aria-expanded={expanded.includes(booking.id)}
            onClick={() =>
              setExpanded((ids) =>
                ids.includes(booking.id)
                  ? ids.filter((id) => id !== booking.id)
                  : [...ids, booking.id]
              )
            }
          >
            {expanded.includes(booking.id) ? (
              <Icons.chevronDown className='size-4' />
            ) : (
              <Icons.chevronRight className='size-4' />
            )}
          </Button>
        </>
      )
    },
    {
      id: '1',
      header: 'Booking ID',
      align: 'right',
      cell: (booking) => (
        <>
          <Button
            size='xs'
            variant='link'
            className='px-0 font-semibold'
            onClick={() => onView(booking.id)}
          >
            #{booking.id}
          </Button>
        </>
      )
    },
    {
      id: '2',
      header: 'Booking date',
      className: 'text-xs',
      cell: (booking) => <>{groupDate(booking.created_at)}</>
    },
    {
      id: '3',
      header: 'Agency',
      minWidth: 180,
      cell: (booking) => <>{booking.agency_info?.name || '-'}</>
    },
    {
      id: '4',
      header: 'Route',
      cell: (booking) => (
        <>
          {booking.flight_info?.origin} - {booking.flight_info?.destination}
        </>
      )
    },
    {
      id: '5',
      header: 'Type',
      className: 'text-xs',
      cell: (booking) => <>{tripName(booking.flight_info?.type)}</>
    },
    {
      id: '6',
      header: 'Travel date',
      className: 'text-xs',
      cell: (booking) => <>{groupDate(booking.flight_info?.travel_date)}</>
    },
    {
      id: '7',
      header: 'PNR',
      cell: (booking) => (
        <>
          <span className='rounded bg-amber-500/10 px-2 py-1 text-xs font-medium text-amber-800 dark:text-amber-300'>
            {booking.flight_info?.pnr || '-'}
          </span>
        </>
      )
    },
    { id: '8', header: 'Pax', align: 'right', cell: (booking) => <>{booking.total_passenger}</> },
    {
      id: '9',
      header: 'Status',
      cell: (booking) => (
        <>
          <GroupBookingStatus status={booking.status} />
        </>
      )
    },
    {
      id: '10',
      header: 'B2B price (BDT)',
      align: 'right',
      className: 'text-right tabular-nums',
      cell: (booking) => <>{groupMoney(booking.applied_b2b_price)}</>
    },
    {
      id: '11',
      header: 'Invoice',
      cell: (booking) => (
        <>
          {booking.invoice ? (
            <div className='space-y-0.5 text-xs'>
              <Link
                href={'/dashboard/agency-invoice/' + booking.invoice.id}
                className='font-medium text-primary underline'
              >
                {booking.invoice.invoice_number}
              </Link>
              <p className='text-muted-foreground'>
                Paid:{' '}
                <span className='text-emerald-700 dark:text-emerald-300'>
                  {groupMoney(booking.invoice.amount_paid)}
                </span>
              </p>
              {Number(booking.invoice.due) > 0 && (
                <p className='text-destructive'>Due: {groupMoney(booking.invoice.due)}</p>
              )}
            </div>
          ) : (
            '-'
          )}
        </>
      )
    },
    {
      id: '12',
      header: 'Created by',
      className: 'text-xs',
      cell: (booking) => <>{booking.created_by || '-'}</>
    },
    {
      id: '13',
      header: 'Action',
      cell: (booking) => (
        <>
          <Button size='xs' variant='outline' onClick={() => onView(booking.id)}>
            View
          </Button>
        </>
      )
    }
  ];
}
