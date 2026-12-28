/* oxlint-disable shadcn/no-raw-colors -- Preserve existing feature column styling during the common-list migration. */
'use client';
import { type ApiDataColumn } from '@/components/data-table/api-data-table';

import Link from 'next/link';

import { buttonVariants } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

import { hostedImage } from '@/features/flight-booking/utils';

import { invoiceDate, invoiceMoney } from '../utils';
import { DueTimeUpdate } from './invoice-actions';

type Row = import('../api/types').AgencyInvoice;
export function invoiceColumns({ canWrite }: { canWrite: boolean }): ApiDataColumn<Row>[] {
  return [
    {
      id: '0',
      header: 'Invoice no.',
      cell: (row) => {
        return (
          <>
            <Link
              prefetch={false}
              href={'/dashboard/agency-invoice/' + row.id}
              className='text-primary font-semibold hover:underline'
            >
              {row.invoice_number || '#' + row.id}
            </Link>
          </>
        );
      }
    },
    {
      id: '1',
      header: 'Type / Reference',
      cell: (row) => {
        return (
          <>
            <p className='text-muted-foreground capitalize'>
              {row.ref_type?.replaceAll('_', ' ').toLowerCase() || '—'}
            </p>
            {row.ref_type === 'FLIGHT_BOOKING' ? (
              <Link
                prefetch={false}
                href={'/dashboard/flight-booking/' + row.ref_id}
                className='text-primary hover:underline'
              >
                #{row.ref_id}
              </Link>
            ) : (
              '#' + row.ref_id
            )}
          </>
        );
      }
    },
    {
      id: '2',
      header: 'Agency',
      minWidth: 160,
      cell: (row) => {
        const agency = row.agency_info;
        return (
          <>
            <Link
              prefetch={false}
              href={'/dashboard/agency/' + row.agency_id}
              className='flex items-center gap-2 hover:underline'
            >
              <Avatar className='size-8'>
                <AvatarImage
                  src={agency?.agency_logo ? hostedImage(agency.agency_logo) : undefined}
                  alt=''
                  className='object-contain'
                />
                <AvatarFallback>
                  {(agency?.agency_name || 'A').slice(0, 2).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <div className='max-w-48 min-w-0'>
                <p className='truncate font-medium' title={agency?.agency_name}>
                  {agency?.agency_name || 'Agency #' + row.agency_id}
                </p>
                <p className='text-muted-foreground truncate'>
                  {agency?.agency_email || agency?.email}
                </p>
              </div>
            </Link>
          </>
        );
      }
    },
    {
      id: '3',
      header: 'Created at',
      cell: (row) => {
        return <>{invoiceDate(row.created_at, true)}</>;
      }
    },
    {
      id: '4',
      header: 'Due clear time',
      cell: (row) => {
        return <>{invoiceDate(row.due_clear_last_date, true)}</>;
      }
    },
    {
      id: '5',
      header: 'Total amount',
      className: 'font-medium tabular-nums',
      align: 'right',
      cell: (row) => {
        return <>{invoiceMoney(row.total_amount)}</>;
      }
    },
    {
      id: '6',
      header: 'Paid',
      className: 'tabular-nums',
      align: 'right',
      cell: (row) => {
        return <>{invoiceMoney(row.amount_paid)}</>;
      }
    },
    {
      id: '7',
      header: 'Refunded',
      className: 'tabular-nums',
      align: 'right',
      cell: (row) => {
        return <>{invoiceMoney(row.amount_refunded)}</>;
      }
    },
    {
      id: '8',
      header: 'Due',
      align: 'right',
      cell: (row) => {
        const hasDue = Number(row.due) > 0;
        return (
          <>
            <p
              className={
                hasDue ? 'font-semibold text-destructive tabular-nums' : 'font-medium tabular-nums'
              }
            >
              {invoiceMoney(row.due)}
            </p>
          </>
        );
      }
    },
    {
      id: '9',
      header: 'Description',
      className: 'max-w-60 truncate text-muted-foreground',
      minWidth: 160,
      wrap: true,
      cell: (row) => {
        return <>{row.description || '—'}</>;
      }
    },
    {
      id: '10',
      header: 'Actions',
      cell: (row) => {
        return (
          <>
            <div className='flex items-center gap-1.5'>
              {canWrite && <DueTimeUpdate id={row.id} currentDate={row.due_clear_last_date} />}
              <Link
                prefetch={false}
                href={'/dashboard/agency-invoice/' + row.id}
                className={buttonVariants({ size: 'sm' })}
              >
                View
              </Link>
            </div>
          </>
        );
      }
    }
  ];
}
