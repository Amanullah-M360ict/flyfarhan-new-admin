/* oxlint-disable shadcn/no-raw-colors -- Preserve requested agency action colors. */
'use client';
import Link from 'next/link';
import type { ApiDataColumn } from '@/components/data-table/api-data-table';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { hostedImage } from '@/features/flight-booking/utils';
import type { IAgency } from '../api/types';
import { AgencyDocument, AgencyToggle } from './agency-actions';
import AgencyLogin from './agency-login';
export function agencyColumns({
  canWrite,
  onMoney
}: {
  canWrite: boolean;
  onMoney: (agency: IAgency) => void;
}): ApiDataColumn<IAgency>[] {
  return [
    { id: '0', header: 'ID', accessorKey: 'id' },
    {
      id: '1',
      header: 'Agency',
      minWidth: 160,
      cell: (a) => {
        return (
          <>
            <Link
              href={'/dashboard/agency/' + a.id}
              className='flex items-center gap-2 font-medium text-primary'
            >
              <Avatar className='size-7'>
                <AvatarImage src={hostedImage(a.agency_logo)} />
                <AvatarFallback>{a.agency_name?.slice(0, 2)}</AvatarFallback>
              </Avatar>
              <span>
                {a.agency_name}
                {a.is_registration_request && (
                  <Badge variant='outline' className='ml-2'>
                    Requested
                  </Badge>
                )}
              </span>
            </Link>
          </>
        );
      }
    },
    {
      id: '2',
      header: 'Contact',
      minWidth: 160,
      cell: (a) => {
        return (
          <>
            <a href={'mailto:' + a.email} className='block hover:underline'>
              {a.email}
            </a>
            <div className='flex gap-2 text-xs text-muted-foreground'>
              <a href={'tel:' + a.phone}>{a.phone}</a>
              {a.phone && (
                <a
                  href={'https://wa.me/' + a.phone.replace(/\D/g, '')}
                  target='_blank'
                  rel='noreferrer'
                  className='text-primary hover:underline'
                >
                  WhatsApp
                </a>
              )}
            </div>
          </>
        );
      }
    },
    {
      id: '3',
      header: 'Commission set',
      cell: (a) => {
        return <>{a.commission_set_name || '-'}</>;
      }
    },
    {
      id: '4',
      header: 'Status',
      cell: (a) => {
        return (
          <>
            <AgencyToggle
              id={a.id}
              value={!!a.status}
              disabled={!canWrite || a.is_registration_request}
            />
          </>
        );
      }
    },
    {
      id: '5',
      header: 'Trade license',
      cell: (a) => {
        return (
          <>
            <AgencyDocument path={a.trade_license} label='Trade license' />
          </>
        );
      }
    },
    {
      id: '6',
      header: 'Address',
      className: 'max-w-48 whitespace-normal',
      cell: (a) => {
        return <>{a.address || '-'}</>;
      }
    },
    {
      id: '7',
      header: 'Created',
      cell: (a) => {
        return <>{a.created_at?.slice(0, 10) || '-'}</>;
      }
    },
    {
      id: '8',
      header: 'Balance',
      className: 'tabular-nums',
      align: 'right',
      cell: (a) => {
        return (
          <>
            {Number(a.balance || 0).toLocaleString('en-US', {
              maximumFractionDigits: 2
            })}
          </>
        );
      }
    },
    {
      id: '9',
      header: 'Last login',
      cell: (a) => {
        return <>{a.login_history?.[0]?.login_time?.replace('T', ' ').slice(0, 16) || '-'}</>;
      }
    },
    {
      id: '10',
      header: 'Actions',
      cell: (a) => {
        return (
          <>
            <div className='flex items-center gap-1'>
              <Link
                className='inline-flex h-6 items-center rounded-md bg-blue-50 px-1.5 text-[11px] font-medium text-blue-700 hover:bg-blue-100 dark:bg-blue-950/40 dark:text-blue-300 dark:hover:bg-blue-900/50'
                href={'/dashboard/agency/' + a.id}
              >
                Details
              </Link>
              {canWrite && (
                <Button
                  size='xs'
                  className='h-6 bg-emerald-50 px-1.5 text-[11px] text-emerald-700 hover:bg-emerald-100 dark:bg-emerald-950/40 dark:text-emerald-300 dark:hover:bg-emerald-900/50'
                  onClick={() => onMoney(a)}
                >
                  Money
                </Button>
              )}
              <AgencyLogin
                agencyId={a.id}
                className='h-6 gap-1 bg-amber-50 px-1.5 text-[11px] text-amber-700 hover:bg-amber-100 dark:bg-amber-950/40 dark:text-amber-300 dark:hover:bg-amber-900/50 [&_svg]:mr-0 [&_svg]:size-3'
              />
            </div>
          </>
        );
      }
    }
  ];
}
