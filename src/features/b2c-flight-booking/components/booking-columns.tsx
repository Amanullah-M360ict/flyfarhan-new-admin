/* oxlint-disable shadcn/no-raw-colors -- Preserve existing feature column styling during the common-list migration. */
'use client';

import { type ApiDataColumn } from '@/components/data-table/api-data-table';

import Link from 'next/link';

import { Button } from '@/components/ui/button';

import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { hostedImage } from '@/features/flight-booking/utils';
import { overdraftDate, overdraftMoney } from '@/features/agency-overdraft/utils';
import { BookingStatus } from './booking-status';

type Row = import('../api/types').TB2CFlightBooking;
export function b2cBookingColumns({
  canWrite,
  onAssign,
  isFetching
}: {
  canWrite: boolean;
  isFetching: boolean;
  onAssign: (id: number) => void;
}): ApiDataColumn<Row>[] {
  return [
    {
      id: '0',
      header: 'PNR / Booking',
      className: 'py-2 text-xs',
      cell: (row) => {
        return (
          <>
            <Link
              className='font-semibold text-primary hover:underline'
              href={'/dashboard/b2c-flight-booking/' + row.booking_id}
            >
              {row.pnr_code || 'BID' + row.booking_id}
            </Link>
            <p className='text-[10px] text-muted-foreground'>
              #{row.booking_id} | {row.api}
            </p>
          </>
        );
      }
    },
    {
      id: '1',
      header: 'Customer',
      className: 'py-2 text-xs',
      minWidth: 160,
      cell: (row) => {
        return (
          <>
            <div className='flex items-center gap-1.5'>
              <Avatar className='size-6'>
                <AvatarImage src={hostedImage(row.user_info?.photo || '')} />
                <AvatarFallback>{row.user_info?.name?.slice(0, 2) || 'U'}</AvatarFallback>
              </Avatar>
              <span>{row.user_info?.name || row.created_by}</span>
            </div>
            <a
              href={'mailto:' + row.user_info?.email}
              className='mt-1 block text-[10px] text-muted-foreground'
            >
              {row.user_info?.email}
            </a>
            <a href={'tel:' + row.user_info?.phone} className='text-[10px] text-muted-foreground'>
              {row.user_info?.phone}
            </a>
          </>
        );
      }
    },
    {
      id: '2',
      header: 'Airline / Route',
      className: 'py-2 text-xs',
      minWidth: 160,
      cell: (row) => {
        return (
          <>
            {row.segments?.[0]?.airline || '-'}
            <p className='mt-0.5 text-[10px] text-muted-foreground'>{row.route}</p>
          </>
        );
      }
    },
    {
      id: '3',
      header: 'Status',
      cell: (row) => {
        return (
          <>
            <BookingStatus status={row.booking_status} />
          </>
        );
      }
    },
    {
      id: '4',
      header: 'Journey / PAX',
      className: 'py-2 text-xs',
      cell: (row) => {
        return (
          <>
            {row.journey_type}
            <p className='text-[10px] text-muted-foreground'>{row.total_passenger} passengers</p>
          </>
        );
      }
    },
    {
      id: '5',
      header: 'Booked',
      className: 'py-2 text-xs',
      cell: (row) => {
        return <>{overdraftDate(row.created_at)}</>;
      }
    },
    {
      id: '6',
      header: 'Departure',
      className: 'py-2 text-xs',
      cell: (row) => {
        return (
          <>
            {row.segments?.[0]?.departure_date?.slice(0, 10) || '-'}
            <p className='text-[10px] text-muted-foreground'>
              {row.segments?.[0]?.departure_time?.slice(0, 5)}
            </p>
          </>
        );
      }
    },
    {
      id: '7',
      header: 'Ticket price',
      className: 'py-2 text-xs tabular-nums',
      align: 'right',
      cell: (row) => {
        return (
          <>
            {overdraftMoney(
              (Number(row.pricing?.base_fare) || 0) + (Number(row.pricing?.total_tax) || 0)
            )}
          </>
        );
      }
    },
    {
      id: '8',
      header: 'Discount',
      className: 'py-2 text-xs tabular-nums',
      align: 'right',
      cell: (row) => {
        return <>{overdraftMoney(row.pricing?.total_discount)}</>;
      }
    },
    {
      id: '9',
      header: 'Payable',
      className: 'py-2 text-xs font-medium tabular-nums',
      align: 'right',
      cell: (row) => {
        return <>{overdraftMoney(row.pricing?.final_payable_amount)}</>;
      }
    },
    {
      id: '10',
      header: 'Staff',
      className: 'py-2 text-xs',
      cell: (row) => {
        return (
          <>
            <p>{row.assigned_to_name || 'Unassigned'}</p>
            {canWrite && (
              <Button
                size='xs'
                variant='outline'
                disabled={isFetching}
                className='mt-1'
                onClick={() => onAssign(row.booking_id)}
              >
                Assign
              </Button>
            )}
          </>
        );
      }
    },
    {
      id: '11',
      header: 'Action',
      cell: (row) => {
        return (
          <>
            <Link
              className='inline-flex h-6 items-center rounded-md bg-primary/10 px-2 text-[11px] text-primary hover:bg-primary/15'
              href={'/dashboard/b2c-flight-booking/' + row.booking_id}
            >
              View
            </Link>
          </>
        );
      }
    }
  ];
}
