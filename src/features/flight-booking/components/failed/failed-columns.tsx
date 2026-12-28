import Link from 'next/link';
import { Badge } from '@/components/ui/badge';
import { buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import type { ApiDataColumn } from '@/components/data-table/api-data-table';
import type { FailedBookingListItem } from '../../api/types';
const formatDate = (date: string) => {
  const parsed = new Date(date);
  return Number.isNaN(parsed.getTime())
    ? '-'
    : new Intl.DateTimeFormat('en-GB', {
        dateStyle: 'medium',
        timeStyle: 'short',
        timeZone: 'Asia/Dhaka'
      }).format(parsed);
};
export const failedColumns = (now: number): ApiDataColumn<FailedBookingListItem>[] => [
  { id: '0', header: 'ID', wrap: false, cell: (row) => <>#{row.id}</> },
  { id: '1', header: 'Failure time', wrap: false, cell: (row) => <>{formatDate(row.failed_at)}</> },
  {
    id: '2',
    header: 'Booking time',
    wrap: false,
    cell: (row) => <>{formatDate(row.booking_created_at)}</>
  },
  {
    id: '3',
    header: 'Agency',
    wrap: true,
    cell: (row) => (
      <>
        <Link
          href={`/dashboard/flight-booking/agency/${row.agency_id}`}
          className='font-medium text-primary hover:underline'
        >
          {row.agency_name || 'Unknown agency'}
        </Link>
        <Link
          href={`/dashboard/flight-booking/agency/${row.agency_id}`}
          className='block text-muted-foreground hover:text-primary hover:underline'
        >
          ID {row.agency_id}
        </Link>
      </>
    )
  },
  { id: '4', header: 'Route', wrap: false, cell: (row) => <>{row.route || '—'}</> },
  { id: '5', header: 'Provider', wrap: false, cell: (row) => <>{row.api}</> },
  {
    id: '6',
    header: 'Failure',
    wrap: true,
    cell: (row) => (
      <>
        <div>{row.failure_reason}</div>
        {row.description && row.description !== row.failure_reason && (
          <div className='mt-1 text-muted-foreground'>{row.description}</div>
        )}
        {row.failure_code && <div className='mt-1 text-muted-foreground'>{row.failure_code}</div>}
      </>
    )
  },
  {
    id: '7',
    header: 'Outcome',
    wrap: false,
    cell: (row) => (
      <>
        <Badge variant={row.outcome_confirmed ? 'default' : 'destructive'}>
          {row.outcome_confirmed ? 'Confirmed failure' : 'Uncertain'}
        </Badge>
      </>
    )
  },
  {
    id: '8',
    header: 'Recovery / expiry',
    wrap: true,
    cell: (row) => (
      <>
        {row.manual_booking_id ? (
          <Link
            className='font-medium text-primary hover:underline'
            href={`/dashboard/flight-booking/${row.manual_booking_id}`}
          >
            Recovered #{row.manual_booking_id}
          </Link>
        ) : !row.manual_booking_id && new Date(row.expires_at).getTime() <= now ? (
          <Badge variant='destructive'>Expired — pending cleanup</Badge>
        ) : (
          <div>
            <Badge variant='secondary'>Not recovered</Badge>
            <div className='mt-1 text-muted-foreground'>Expires {formatDate(row.expires_at)}</div>
          </div>
        )}
      </>
    )
  },
  {
    id: '9',
    header: 'Action',
    wrap: false,
    cell: (row) => (
      <>
        <Link
          className={cn(buttonVariants({ size: 'sm' }))}
          href={`/dashboard/flight-booking/failed/${row.id}`}
        >
          Review
        </Link>
      </>
    )
  }
];
