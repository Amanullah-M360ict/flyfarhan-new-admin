/* oxlint-disable shadcn/no-raw-colors -- Preserve existing feature column styling during the common-list migration. */
'use client';
import { type ApiDataColumn } from '@/components/data-table/api-data-table';

import Link from 'next/link';

import { Badge } from '@/components/ui/badge';

import { hotelDate, hotelMoney, hotelNights } from '../utils';
import { HotelStatus } from './hotel-info';

type Row = import('../api/types').THotelBookings;
export function hotelColumns(): ApiDataColumn<Row>[] {
  return [
    {
      id: '0',
      header: 'Reference',
      className: 'py-2',
      cell: (row) => {
        return (
          <>
            <Link
              href={'/dashboard/hotel-booking/' + row.id}
              className='rounded-md bg-primary/10 px-2 py-1 text-xs font-medium text-primary hover:bg-primary/15'
            >
              {row.booking_ref || '#' + row.id}
            </Link>
          </>
        );
      }
    },
    {
      id: '1',
      header: 'Hotel',
      className: 'max-w-64 py-2 whitespace-normal',
      cell: (row) => {
        return (
          <>
            <Link
              className='text-xs font-medium hover:text-primary'
              href={'/dashboard/hotel-booking/' + row.id}
            >
              {row.hotel_name || '-'}
            </Link>
            <p className='mt-0.5 text-[10px] text-muted-foreground'>
              Hotel {row.hotel_code ?? '-'}
              {row.agency_name ? ' | ' + row.agency_name : ''}
            </p>
            {row.room_type && <p className='text-[10px] text-muted-foreground'>{row.room_type}</p>}
            {row.total_guests != null && (
              <p className='text-[10px] text-muted-foreground'>{row.total_guests} guests</p>
            )}
          </>
        );
      }
    },
    {
      id: '2',
      header: 'Check-in',
      className: 'py-2 text-xs',
      cell: (row) => {
        return <>{hotelDate(row.checkin_date)}</>;
      }
    },
    {
      id: '3',
      header: 'Check-out',
      className: 'py-2 text-xs',
      cell: (row) => {
        return <>{hotelDate(row.checkout_date)}</>;
      }
    },
    {
      id: '4',
      header: 'Nights',
      className: 'py-2 text-xs',
      cell: (row) => {
        return <>{row.nights ?? hotelNights(row.checkin_date, row.checkout_date) ?? '-'}</>;
      }
    },
    {
      id: '5',
      header: 'Status',
      className: 'py-2',
      cell: (row) => {
        return (
          <>
            <HotelStatus status={row.status} />
          </>
        );
      }
    },
    {
      id: '6',
      header: 'Amount',
      className: 'py-2 text-xs font-semibold tabular-nums',
      align: 'right',
      cell: (row) => {
        return <>{hotelMoney(row.sell_price?.total_price)}</>;
      }
    },
    {
      id: '7',
      header: 'Price breakdown',
      className: 'py-2 text-[11px] text-muted-foreground',
      cell: (row) => {
        return (
          <>
            <div>Base {hotelMoney(row.sell_price?.price)}</div>
            <div>
              Tax {hotelMoney(row.sell_price?.tax)} | Discount{' '}
              {hotelMoney(row.sell_price?.discount)}
            </div>
          </>
        );
      }
    },
    {
      id: '8',
      header: 'Booked',
      className: 'py-2 text-xs',
      cell: (row) => {
        return (
          <>
            {hotelDate(row.created_at, true)}
            {row.booked_by && <p className='text-[10px] text-muted-foreground'>{row.booked_by}</p>}
          </>
        );
      }
    },
    {
      id: '9',
      header: 'Finalized',
      className: 'py-2',
      cell: (row) => {
        return (
          <>
            <Badge variant='outline' className='text-[10px]'>
              {row.finalized ? 'Yes' : 'No'}
            </Badge>
          </>
        );
      }
    },
    {
      id: '10',
      header: 'Action',
      className: 'py-2',
      cell: (row) => {
        return (
          <>
            <Link
              href={'/dashboard/hotel-booking/' + row.id}
              className='inline-flex h-6 items-center rounded-md bg-primary/10 px-2 text-[11px] font-medium text-primary hover:bg-primary/15'
            >
              View
            </Link>
          </>
        );
      }
    }
  ];
}
