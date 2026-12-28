/* oxlint-disable shadcn/no-raw-colors -- Preserve existing feature column styling during the common-list migration. */
'use client';

import { type ApiDataColumn } from '@/components/data-table/api-data-table';

import Link from 'next/link';

import { Badge } from '@/components/ui/badge';

import { airlineStatusLabel } from '../external-status';

type Row = import('../api/types').TRefundReissue;
export function requestColumns(): ApiDataColumn<Row>[] {
  return [
    {
      id: '0',
      header: 'Request / Booking',
      cell: (r) => {
        return (
          <>
            <div>#{r.id}</div>
            {r.flight_booking_id ? (
              <Link
                className='text-primary underline'
                href={'/dashboard/flight-booking/' + r.flight_booking_id}
              >
                Booking #{r.flight_booking_id}
              </Link>
            ) : (
              '-'
            )}
          </>
        );
      }
    },
    {
      id: '1',
      header: 'Type / PNR',
      cell: (r) => {
        return (
          <>
            {r.request_type}
            <div className='text-muted-foreground'>{r.booking?.pnr || '-'}</div>
          </>
        );
      }
    },
    {
      id: '2',
      header: 'Agency',
      minWidth: 160,
      cell: (r) => {
        return (
          <>
            {r.booked_by}
            <div className='text-muted-foreground'>{r.contact_phone}</div>
          </>
        );
      }
    },
    {
      id: '3',
      header: 'Airline / Sector',
      cell: (r) => {
        return (
          <>
            {r.booking?.plating_carrier}
            <div>{r.booking?.route}</div>
          </>
        );
      }
    },
    {
      id: '4',
      header: 'PAX',
      align: 'right',
      cell: (r) => {
        return <>{r.travelers?.length ?? 0}</>;
      }
    },
    {
      id: '5',
      header: 'Service charge',
      align: 'right',
      cell: (r) => {
        return <>{r.charges?.service_charge ?? '-'}</>;
      }
    },
    {
      id: '6',
      header: 'Refund / Buy',
      cell: (r) => {
        return (
          <>
            {r.status === 'PROCESSING' && r.charges
              ? r.charges.original_amount - r.charges.payable
              : (r.booking_invoice?.amount_refunded ?? '-')}
            <div className='text-muted-foreground'>
              Buy {r.reissue_invoice?.total_amount ?? '-'}
            </div>
          </>
        );
      }
    },
    {
      id: '7',
      header: 'Created',
      cell: (r) => {
        return <>{r.started_at?.slice(0, 16)}</>;
      }
    },
    {
      id: '8',
      header: 'Portal status',
      cell: (r) => {
        return (
          <>
            <Badge variant='outline'>{r.status}</Badge>
          </>
        );
      }
    },
    {
      id: '9',
      header: 'Airline status',
      cell: (r) => {
        return <>{airlineStatusLabel(r.external_status)}</>;
      }
    },
    {
      id: '10',
      header: 'Action',
      cell: (r) => {
        return (
          <>
            <Link
              className='inline-flex h-8 items-center rounded-md border px-3 text-sm font-medium hover:bg-accent'
              href={'/dashboard/refund-reissue-void/' + r.id}
            >
              View details
            </Link>
          </>
        );
      }
    }
  ];
}
