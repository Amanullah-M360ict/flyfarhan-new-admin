'use client';
import Link from 'next/link';
import { useAdmin } from '@/features/auth/hooks/use-admin';
import { useQuery } from '@tanstack/react-query';
import PageContainer from '@/components/layout/page-container';
import { Badge } from '@/components/ui/badge';
import { Button, buttonVariants } from '@/components/ui/button';
import { Heading } from '@/components/ui/heading';
import { Separator } from '@/components/ui/separator';
import { cn } from '@/lib/utils';
import { GetFailedB2BFlightBookings } from '../../api/service';
import FailedBookingFilters from './failed-booking-filters';

type Query = Record<string, string | string[] | undefined>;

const value = (query: Query, key: string) => {
  const item = query[key];
  return Array.isArray(item) ? item[0] : item || '';
};

const formatDate = (date: string) =>
  new Intl.DateTimeFormat('en-GB', {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: 'Asia/Dhaka'
  }).format(new Date(date));

export default function FailedBookingsPage({ searchParams }: { searchParams: Query }) {
  const page = Math.max(1, Number(value(searchParams, 'page')) || 1);
  const limit = Math.min(100, Math.max(1, Number(value(searchParams, 'limit')) || 20));
  const filters = {
    page,
    limit,
    agency_id: value(searchParams, 'agency_id'),
    api: value(searchParams, 'api'),
    search_id: value(searchParams, 'search_id'),
    flight_id: value(searchParams, 'flight_id'),
    recovered: value(searchParams, 'recovered')
  };
  const { profile, profileQuery } = useAdmin();
  const allowed =
    profile?.permissions.permissions.find((p) => p.permission_name === 'B2B - Flight Booking')
      ?.read === 1;
  const query = useQuery({
    queryKey: ['b2b-flight-booking', 'failed-list', filters],
    queryFn: ({ signal }) => GetFailedB2BFlightBookings(filters, signal),
    enabled: allowed
  });
  if (profileQuery.isPending) return <p>Loading permissions…</p>;
  if (!allowed)
    return <p className='text-destructive'>You do not have permission to view failed bookings.</p>;
  if (query.isPending) return <p>Loading failed bookings…</p>;
  const response = query.data ?? { success: false, message: query.error?.message };

  const rows = response.data || [];
  const total = response.total || 0;
  const pageCount = Math.max(1, Math.ceil(total / limit));
  const pageHref = (target: number) => {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, item]) => {
      if (item !== '' && item !== undefined) params.set(key, String(item));
    });
    params.set('page', String(target));
    return `?${params.toString()}`;
  };

  return (
    <PageContainer>
      <div className='space-y-4 pb-10'>
        <div className='flex flex-wrap items-start justify-between gap-3'>
          <Heading
            title='Failed B2B Flight Bookings'
            description='Review archived provider failures and recover them safely'
          />
          <Link
            href='/dashboard/flight-booking'
            className={cn(buttonVariants({ variant: 'outline', size: 'sm' }))}
          >
            Back to bookings
          </Link>
        </div>
        <Separator />

        <FailedBookingFilters key={JSON.stringify(filters)} filters={filters} />

        {!response.success ? (
          <div className='rounded-lg border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive'>
            {response.message || 'Failed bookings could not be loaded.'}
          </div>
        ) : (
          <div className='overflow-x-auto rounded-lg border'>
            <table className='w-full min-w-[1280px] text-left text-xs'>
              <thead className='bg-muted/60 text-muted-foreground'>
                <tr>
                  <th className='p-3'>ID</th>
                  <th className='p-3'>Failure time</th>
                  <th className='p-3'>Booking time</th>
                  <th className='p-3'>Agency</th>
                  <th className='p-3'>Route</th>
                  <th className='p-3'>Provider</th>
                  <th className='p-3'>Failure</th>
                  <th className='p-3'>Outcome</th>
                  <th className='p-3'>Recovery / expiry</th>
                  <th className='p-3 text-right'>Action</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => {
                  const expired =
                    !row.manual_booking_id &&
                    new Date(row.expires_at).getTime() <= (query.dataUpdatedAt || 0);
                  return (
                    <tr key={row.id} className='border-t align-top hover:bg-muted/30'>
                      <td className='p-3 font-medium'>#{row.id}</td>
                      <td className='whitespace-nowrap p-3'>{formatDate(row.failed_at)}</td>
                      <td className='whitespace-nowrap p-3'>
                        {formatDate(row.booking_created_at)}
                      </td>
                      <td className='p-3'>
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
                      </td>
                      <td className='p-3'>{row.route || '—'}</td>
                      <td className='p-3 font-medium'>{row.api}</td>
                      <td className='max-w-[340px] whitespace-normal p-3'>
                        <div>{row.failure_reason}</div>
                        {row.description && row.description !== row.failure_reason && (
                          <div className='mt-1 text-muted-foreground'>{row.description}</div>
                        )}
                        {row.failure_code && (
                          <div className='mt-1 text-muted-foreground'>{row.failure_code}</div>
                        )}
                      </td>
                      <td className='p-3'>
                        <Badge variant={row.outcome_confirmed ? 'default' : 'destructive'}>
                          {row.outcome_confirmed ? 'Confirmed failure' : 'Uncertain'}
                        </Badge>
                      </td>
                      <td className='p-3'>
                        {row.manual_booking_id ? (
                          <Link
                            className='font-medium text-primary hover:underline'
                            href={`/dashboard/flight-booking/${row.manual_booking_id}`}
                          >
                            Recovered #{row.manual_booking_id}
                          </Link>
                        ) : expired ? (
                          <Badge variant='destructive'>Expired — pending cleanup</Badge>
                        ) : (
                          <div>
                            <Badge variant='secondary'>Not recovered</Badge>
                            <div className='mt-1 text-muted-foreground'>
                              Expires {formatDate(row.expires_at)}
                            </div>
                          </div>
                        )}
                      </td>
                      <td className='p-3 text-right'>
                        <Link
                          className={cn(buttonVariants({ size: 'sm' }))}
                          href={`/dashboard/flight-booking/failed/${row.id}`}
                        >
                          Review
                        </Link>
                      </td>
                    </tr>
                  );
                })}
                {rows.length === 0 && (
                  <tr>
                    <td colSpan={10} className='p-10 text-center text-muted-foreground'>
                      No failed bookings match these filters.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}

        <div className='flex items-center justify-between text-sm'>
          <span className='text-muted-foreground'>
            {total} attempt{total === 1 ? '' : 's'} · Page {page} of {pageCount}
          </span>
          <div className='flex gap-2'>
            {page <= 1 ? (
              <Button variant='outline' size='sm' disabled>
                Previous
              </Button>
            ) : (
              <Link
                className={buttonVariants({ variant: 'outline', size: 'sm' })}
                href={pageHref(page - 1)}
              >
                Previous
              </Link>
            )}
            {page >= pageCount ? (
              <Button variant='outline' size='sm' disabled>
                Next
              </Button>
            ) : (
              <Link
                className={buttonVariants({ variant: 'outline', size: 'sm' })}
                href={pageHref(page + 1)}
              >
                Next
              </Link>
            )}
          </div>
        </div>
      </div>
    </PageContainer>
  );
}
