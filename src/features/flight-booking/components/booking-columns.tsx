/* oxlint-disable shadcn/no-raw-colors -- Preserve existing feature column styling during the common-list migration. */
'use client';
import { Icons } from '@/components/icons';

import { type ApiDataColumn } from '@/components/data-table/api-data-table';

import Link from 'next/link';
import Image from 'next/image';

import { buttonVariants } from '@/components/ui/button';

import { Badge } from '@/components/ui/badge';

import { formatNumber } from '../utils';

const providerLogos: [RegExp, string][] = [
  [/^SABRE/i, 'sabre.jpg'],
  [/^BDFARE/i, 'bdfare.png'],
  [/^VERTEIL/i, 'verteil.png'],
  [/^NZTRIP/i, 'nztrip.jpg'],
  [/^AIR ARABIA/i, 'air-arabia.png'],
  [/^TRAVELPORT/i, 'travelport.png'],
  [/^WT/i, 'wt.png'],
  [/^TAKE/i, 'TAKEOFF.svg'],
  [/US BANGLA/i, 'homepage_logo.png.svg']
];
import { StaffAssignment } from './staff-assignment';

type Row = import('../api/types').TB2BFlightBooking;
export function bookingColumns({ canWrite }: { canWrite: boolean }): ApiDataColumn<Row>[] {
  return [
    {
      id: '0',
      header: 'PNR',
      cell: (row) => {
        return (
          <>
            <Link
              prefetch={false}
              href={'/dashboard/flight-booking/' + row.booking_id}
              className='font-semibold text-primary hover:underline'
            >
              {row.airline_pnr || row.pnr_code || row.booking_id}
            </Link>
          </>
        );
      }
    },
    {
      id: '1',
      header: 'Airline',
      cell: (row) => {
        const segment = row.segments?.[0];
        return <>{segment?.airline || '—'}</>;
      }
    },
    {
      id: '2',
      header: 'API',
      cell: (row) => {
        const logo = providerLogos.find(([pattern]) => pattern.test(row.api ?? ''))?.[1];
        return (
          <>
            {logo && (
              <Image
                src={'/' + logo}
                alt=''
                width={42}
                height={18}
                className='object-contain max-h-5 w-auto'
              />
            )}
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
            <Badge
              variant={/cancel|fail/i.test(row.booking_status) ? 'destructive' : 'outline'}
              className='capitalize'
            >
              {row.change_status || row.booking_status}
            </Badge>
            {row.cancel_requested && <p className='text-destructive'>Cancel requested</p>}
          </>
        );
      }
    },
    {
      id: '4',
      header: 'Route / Flight',
      cell: (row) => {
        return (
          <>
            {row.route}
            <p className='text-muted-foreground'>{row.journey_type}</p>
          </>
        );
      }
    },
    {
      id: '5',
      header: 'Passengers',
      wrap: true,
      minWidth: 180,
      cell: (row) => (
        <span
          title={row.travelers
            ?.map((passenger) => passenger.first_name + ' ' + passenger.last_name)
            .join(', ')}
        >
          {row.travelers
            ?.map((passenger) => passenger.first_name + ' ' + passenger.last_name)
            .join(', ') || row.total_passenger}
        </span>
      )
    },
    {
      id: '6',
      header: 'Booked date',
      cell: (row) => {
        return <>{row.created_at?.slice(0, 16)}</>;
      }
    },
    {
      id: '7',
      header: 'Flight date',
      cell: (row) => {
        const segment = row.segments?.[0];
        return (
          <>
            {segment?.departure_date} {segment?.departure_time?.slice(0, 5)}
          </>
        );
      }
    },
    {
      id: '8',
      header: 'Time limit',
      cell: (row) => {
        return <>{String(row.ticket_issue_last_time ?? '—')}</>;
      }
    },
    {
      id: '9',
      header: 'Amount',
      className: 'font-medium tabular-nums',
      align: 'right',
      cell: (row) => {
        return <>{formatNumber(row.pricing?.final_payable_amount ?? row.payable_amount)} BDT</>;
      }
    },
    {
      id: '10',
      header: 'Staff',
      cell: (row) => {
        return (
          <>
            {row.assigned_to ? (
              row.assigned_to_name
            ) : canWrite ? (
              <StaffAssignment id={row.booking_id} />
            ) : (
              '—'
            )}
          </>
        );
      }
    },
    {
      id: '11',
      header: 'Agency',
      minWidth: 160,
      cell: (row) => {
        const agency = row.agency_info;
        return (
          <>
            {agency && (
              <>
                <Link
                  prefetch={false}
                  href={'/dashboard/flight-booking/agency/' + agency.id}
                  className='text-primary hover:underline'
                >
                  {agency.name}
                </Link>
                {agency.phone && (
                  <div className='flex items-center gap-2'>
                    <a
                      aria-label='WhatsApp'
                      href={'https://wa.me/' + agency.phone.replace(/\D/g, '')}
                      target='_blank'
                      rel='noreferrer'
                    >
                      <Icons.whatsapp size={14} />
                    </a>
                    <a aria-label='Call agency' href={'tel:' + agency.phone}>
                      <Icons.phone size={14} />
                    </a>
                  </div>
                )}
              </>
            )}
          </>
        );
      }
    },
    {
      id: '12',
      header: 'View',
      cell: (row) => {
        return (
          <>
            <Link
              prefetch={false}
              href={'/dashboard/flight-booking/' + row.booking_id}
              className={buttonVariants({
                variant: 'link',
                size: 'xs'
              })}
            >
              View
            </Link>
          </>
        );
      }
    }
  ];
}
