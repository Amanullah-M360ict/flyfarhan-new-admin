'use client';
import type { ApiDataColumn } from '@/components/data-table/api-data-table';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { hostedImage } from '@/features/flight-booking/utils';
import type { TBookingHold } from '../api/booking-hold-types';
const dateTime = (value?: string | null) => (value ? value.replace('T', ' ').slice(0, 16) : '-');
const isExpired = (hold: TBookingHold, now: number) =>
  hold.is_active && !!hold.hold_until && Date.parse(hold.hold_until) <= now;
const agencyName = (hold: TBookingHold) => hold.hold_for_agency_info?.name || 'Agency';
export function holdColumns({
  canWrite,
  busy,
  disablePending,
  now,
  onDisable
}: {
  canWrite: boolean;
  busy: boolean;
  disablePending: boolean;
  now: number;
  onDisable: (hold: TBookingHold) => void;
}): ApiDataColumn<TBookingHold>[] {
  return [
    { id: '0', header: 'ID', align: 'right', cell: (hold) => <>{hold.id}</> },
    {
      id: '1',
      header: 'Group fare',
      align: 'right',
      cell: (hold) => <>#{hold.flight_id}</>
    },
    {
      id: '2',
      header: 'Agency',
      minWidth: 180,
      cell: (hold) => (
        <>
          <div className='flex items-center gap-2'>
            <Avatar className='size-7'>
              {hold.hold_for_agency_info?.logo ? (
                <AvatarImage src={hostedImage(hold.hold_for_agency_info.logo)} />
              ) : null}
              <AvatarFallback>{agencyName(hold).slice(0, 2).toUpperCase()}</AvatarFallback>
            </Avatar>
            <span className='font-medium'>{agencyName(hold)}</span>
          </div>
        </>
      )
    },
    {
      id: '3',
      header: 'Email',
      minWidth: 180,
      cell: (hold) => <>{hold.hold_for_agency_info?.email || '-'}</>
    },
    {
      id: '4',
      header: 'Seats',
      align: 'right',
      className: 'tabular-nums',
      cell: (hold) => <>{hold.total_asked_seats}</>
    },
    {
      id: '5',
      header: 'Hold Until',
      className: 'tabular-nums',
      cell: (hold) => <>{dateTime(hold.hold_until)}</>
    },
    {
      id: '6',
      header: 'Status',
      cell: (hold) => (
        <>
          <Badge
            variant={!hold.is_active ? 'outline' : isExpired(hold, now) ? 'destructive' : 'default'}
          >
            {!hold.is_active ? 'Disabled' : isExpired(hold, now) ? 'Expired' : 'Active'}
          </Badge>
        </>
      )
    },
    {
      id: '7',
      header: 'Note',
      wrap: true,
      minWidth: 180,
      className: 'max-w-56 whitespace-normal',
      cell: (hold) => (
        <>
          <span className='line-clamp-2' title={hold.note || undefined}>
            {hold.note || '-'}
          </span>
        </>
      )
    },
    {
      id: '8',
      header: 'Created',
      className: 'tabular-nums',
      cell: (hold) => <>{dateTime(hold.created_at)}</>
    },
    {
      id: '9',
      header: 'Updated',
      className: 'tabular-nums',
      cell: (hold) => <>{dateTime(hold.updated_at)}</>
    },
    {
      id: '10',
      header: 'Action',
      cell: (hold) => (
        <>
          {canWrite ? (
            <Button
              size='xs'
              variant={hold.is_active ? 'destructive' : 'outline'}
              disabled={!hold.is_active || busy || disablePending}
              onClick={() => onDisable(hold)}
            >
              {hold.is_active ? 'Disable' : 'Disabled'}
            </Button>
          ) : (
            '-'
          )}
        </>
      )
    }
  ];
}
