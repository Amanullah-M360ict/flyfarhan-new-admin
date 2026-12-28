/* oxlint-disable shadcn/no-raw-colors -- Preserve existing feature column styling during the common-list migration. */
'use client';
import { type ApiDataColumn } from '@/components/data-table/api-data-table';

import Link from 'next/link';

import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';

import { hostedImage } from '@/features/flight-booking/utils';

import {
  historyDate,
  historyNumber,
  searchQuery,
  searchLegs,
  travelerCount,
  tripLabel
} from '../utils';

type Row = import('../api/types').TSearchHistory;
export function historyColumns(): ApiDataColumn<Row>[] {
  return [
    {
      id: '0',
      header: 'Search / Agency',
      className: 'py-2',
      cell: (row) => {
        const agency = row.agency_info;
        return (
          <>
            <div className='text-[10px] text-muted-foreground'>FFSS{row.id}</div>
            <div className='mt-1 flex items-center gap-1.5'>
              <Avatar className='size-6'>
                <AvatarImage src={hostedImage(agency?.logo || '')} />
                <AvatarFallback className='text-[10px]'>
                  {agency?.name?.slice(0, 2) || 'AG'}
                </AvatarFallback>
              </Avatar>
              {agency ? (
                <Link
                  className='text-xs font-medium text-primary hover:underline'
                  href={'/dashboard/agency/' + agency.id}
                >
                  {agency.name}
                </Link>
              ) : (
                <span className='text-xs'>Unknown agency</span>
              )}
            </div>
            {agency?.phone && (
              <div className='mt-1 flex items-center gap-2 text-[10px] text-muted-foreground'>
                <a href={'tel:' + agency.phone}>{agency.phone}</a>
                <a
                  href={'https://wa.me/' + agency.phone.replace(/\D/g, '')}
                  target='_blank'
                  rel='noreferrer'
                  className='text-primary hover:underline'
                >
                  WhatsApp
                </a>
              </div>
            )}
          </>
        );
      }
    },
    {
      id: '1',
      header: 'Searched at',
      className: 'py-2 text-xs',
      cell: (row) => {
        return <>{historyDate(row.searched_at, true)}</>;
      }
    },
    {
      id: '2',
      header: 'Trip',
      className: 'py-2',
      cell: (row) => {
        const query = searchQuery(row);
        return (
          <>
            <Badge variant='outline' className='text-[10px]'>
              {tripLabel(query.route)}
            </Badge>
          </>
        );
      }
    },
    {
      id: '3',
      header: 'Route / Departure',
      className: 'min-w-40 py-2 text-xs',
      cell: (row) => {
        const query = searchQuery(row);
        const legs = searchLegs(query);
        return (
          <>
            {legs.map((leg, index) => (
              <div key={index} className='flex flex-wrap items-center gap-x-2'>
                <span className='font-medium'>
                  {leg.origin} &rarr; {leg.destination}
                </span>
                <span className='text-[11px] text-muted-foreground'>{historyDate(leg.date)}</span>
              </div>
            ))}
          </>
        );
      }
    },
    {
      id: '4',
      header: 'Return / Last leg',
      className: 'py-2 text-xs',
      cell: (row) => {
        const query = searchQuery(row);
        const legs = searchLegs(query);
        return (
          <>
            {query.route === 'roundway'
              ? historyDate(query.returndate)
              : query.route === 'multiway'
                ? historyDate(legs[legs.length - 1]?.date)
                : 'One way'}
          </>
        );
      }
    },
    {
      id: '5',
      header: 'Travelers',
      className: 'py-2 text-xs',
      align: 'right',
      cell: (row) => {
        const query = searchQuery(row);
        return (
          <>
            <span className='font-medium'>{travelerCount(query)}</span>
            <div className='text-[10px] text-muted-foreground'>
              {query.adults || 0} ADT / {query.child || 0} CHD / {query.infant || 0} INF
            </div>
          </>
        );
      }
    },
    {
      id: '6',
      header: 'Class',
      className: 'py-2 text-xs',
      cell: (row) => {
        const query = searchQuery(row);
        return <>{query.class || '-'}</>;
      }
    },
    {
      id: '7',
      header: 'Flights',
      className: 'py-2 text-xs tabular-nums',
      align: 'right',
      cell: (row) => {
        return <>{historyNumber(row.total_flights_found)}</>;
      }
    },
    {
      id: '8',
      header: 'Base fare',
      className: 'py-2 text-xs tabular-nums',
      align: 'right',
      cell: (row) => {
        return <>{historyNumber(row.meta_data?.minimum_base_amount)}</>;
      }
    },
    {
      id: '9',
      header: 'Payable',
      className: 'py-2 text-xs tabular-nums',
      align: 'right',
      cell: (row) => {
        return <>{historyNumber(row.meta_data?.minimum_final_payable_amount)}</>;
      }
    }
  ];
}
