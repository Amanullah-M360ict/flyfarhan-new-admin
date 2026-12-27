'use client';
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useQueryStates, parseAsInteger, parseAsString } from 'nuqs';
import Link from 'next/link';
import PageContainer from '@/components/layout/page-container';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem
} from '@/components/ui/select';
import {
  Table,
  TableHeader,
  TableHead,
  TableBody,
  TableRow,
  TableCell
} from '@/components/ui/table';
import { hostedImage } from '@/features/flight-booking/utils';
import { overdraftDate, overdraftMoney } from '@/features/agency-overdraft/utils';
import { BookingStatus } from './booking-status';
import { useB2cAccess } from '../hooks/use-b2c-access';
import { b2cQueries } from '../api/queries';
import { bookingStatuses } from '../api/types';
import { BookingAction } from './booking-actions';
import { AirlineFilter } from './airline-filter';
const sizes = [15, 20, 30, 50, 100];
export function B2cBookingList() {
  const { profileQuery, canRead, canWrite } = useB2cAccess();
  const [assignment, setAssignment] = useState<number | null>(null);
  const [filters, setFilters] = useQueryStates(
    {
      page: parseAsInteger.withDefault(1),
      limit: parseAsInteger.withDefault(20),
      q: parseAsString.withDefault(''),
      reputation: parseAsString.withDefault(''),
      status: parseAsString.withDefault('')
    },
    { shallow: true, history: 'replace' }
  );
  const page = Math.max(1, filters.page),
    limit = sizes.includes(filters.limit) ? filters.limit : 20;
  const query = useQuery({
    ...b2cQueries.list({
      page,
      limit,
      q: filters.q,
      status: filters.reputation,
      airline: filters.status
    }),
    enabled: canRead
  });
  if (profileQuery.isPending) return <PageContainer isLoading>{null}</PageContainer>;
  if (profileQuery.isError)
    return (
      <PageContainer>
        <Button onClick={() => void profileQuery.refetch()}>Retry permissions</Button>
      </PageContainer>
    );
  if (!canRead) return <PageContainer access={false}>{null}</PageContainer>;
  const rows = query.data?.data ?? [],
    total = Number(query.data?.total ?? 0);
  const airlines = [
    ...new Set(
      [filters.status, ...rows.flatMap((row) => (row.segments ?? []).map((s) => s.airline))].filter(
        Boolean
      )
    )
  ];
  return (
    <PageContainer
      pageTitle='B2C flight bookings'
      pageHeaderAction={
        <Button
          size='xs'
          variant='outline'
          disabled={query.isFetching}
          onClick={() => void query.refetch()}
        >
          Refresh
        </Button>
      }
    >
      <div className='space-y-3'>
        <div className='flex flex-wrap items-center gap-2 rounded-lg border bg-card p-2.5'>
          <form
            className='flex min-w-0 gap-1.5'
            onSubmit={(e) => {
              e.preventDefault();
              void setFilters({
                q: String(new FormData(e.currentTarget).get('q') || '').trim(),
                page: 1
              });
            }}
          >
            <Input
              key={filters.q}
              defaultValue={filters.q}
              name='q'
              aria-label='Search B2C bookings'
              placeholder='PNR, user name or email...'
              className='h-7 min-w-0 text-xs sm:w-56'
            />
            <Button type='submit' size='xs' variant='outline'>
              Search
            </Button>
          </form>
          <Select
            items={bookingStatuses}
            value={filters.reputation}
            onValueChange={(value) => void setFilters({ reputation: value ?? '', page: 1 })}
          >
            <SelectTrigger aria-label='Booking status' size='sm' className='min-w-32 text-xs'>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {bookingStatuses.map((s) => (
                <SelectItem key={s.value} value={s.value}>
                  {s.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <AirlineFilter
            options={airlines}
            value={filters.status}
            onChange={(value) => void setFilters({ status: value, page: 1 })}
          />
          {(filters.q || filters.reputation || filters.status) && (
            <Button
              size='xs'
              variant='ghost'
              onClick={() => void setFilters({ q: '', reputation: '', status: '', page: 1 })}
            >
              Clear filters
            </Button>
          )}
        </div>
        <section className='overflow-hidden rounded-lg border bg-card'>
          <div className='border-b bg-primary/5 px-3 py-2 text-xs'>
            {total.toLocaleString()} bookings
          </div>
          {query.isError ? (
            <div className='space-y-2 p-3'>
              <p className='text-sm text-destructive'>{query.error.message}</p>
              <Button size='xs' onClick={() => void query.refetch()}>
                Retry
              </Button>
            </div>
          ) : query.isPending ? (
            <p className='p-6 text-center text-sm'>Loading bookings...</p>
          ) : (
            <div aria-busy={query.isFetching}>
              <Table>
                <TableHeader className='bg-muted/60'>
                  <TableRow>
                    {[
                      'PNR / Booking',
                      'Customer',
                      'Airline / Route',
                      'Status',
                      'Journey / PAX',
                      'Booked',
                      'Departure',
                      'Ticket price',
                      'Discount',
                      'Payable',
                      'Staff',
                      'Action'
                    ].map((label) => (
                      <TableHead key={label} className='h-8 text-xs'>
                        {label}
                      </TableHead>
                    ))}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {rows.map((row) => (
                    <TableRow key={row.booking_id} className='even:bg-muted/20 hover:bg-primary/5'>
                      <TableCell className='py-2 text-xs'>
                        <Link
                          className='font-semibold text-primary hover:underline'
                          href={'/dashboard/b2c-flight-booking/' + row.booking_id}
                        >
                          {row.pnr_code || 'BID' + row.booking_id}
                        </Link>
                        <p className='text-[10px] text-muted-foreground'>
                          #{row.booking_id} | {row.api}
                        </p>
                      </TableCell>
                      <TableCell className='py-2 text-xs'>
                        <div className='flex items-center gap-1.5'>
                          <Avatar className='size-6'>
                            <AvatarImage src={hostedImage(row.user_info?.photo || '')} />
                            <AvatarFallback>
                              {row.user_info?.name?.slice(0, 2) || 'U'}
                            </AvatarFallback>
                          </Avatar>
                          <span>{row.user_info?.name || row.created_by}</span>
                        </div>
                        <a
                          href={'mailto:' + row.user_info?.email}
                          className='mt-1 block text-[10px] text-muted-foreground'
                        >
                          {row.user_info?.email}
                        </a>
                        <a
                          href={'tel:' + row.user_info?.phone}
                          className='text-[10px] text-muted-foreground'
                        >
                          {row.user_info?.phone}
                        </a>
                      </TableCell>
                      <TableCell className='py-2 text-xs'>
                        {row.segments?.[0]?.airline || '-'}
                        <p className='mt-0.5 text-[10px] text-muted-foreground'>{row.route}</p>
                      </TableCell>
                      <TableCell>
                        <BookingStatus status={row.booking_status} />
                      </TableCell>
                      <TableCell className='py-2 text-xs'>
                        {row.journey_type}
                        <p className='text-[10px] text-muted-foreground'>
                          {row.total_passenger} passengers
                        </p>
                      </TableCell>
                      <TableCell className='py-2 text-xs'>
                        {overdraftDate(row.created_at)}
                      </TableCell>
                      <TableCell className='py-2 text-xs'>
                        {row.segments?.[0]?.departure_date?.slice(0, 10) || '-'}
                        <p className='text-[10px] text-muted-foreground'>
                          {row.segments?.[0]?.departure_time?.slice(0, 5)}
                        </p>
                      </TableCell>
                      <TableCell className='py-2 text-xs tabular-nums'>
                        {overdraftMoney(
                          (Number(row.pricing?.base_fare) || 0) +
                            (Number(row.pricing?.total_tax) || 0)
                        )}
                      </TableCell>
                      <TableCell className='py-2 text-xs tabular-nums'>
                        {overdraftMoney(row.pricing?.total_discount)}
                      </TableCell>
                      <TableCell className='py-2 text-xs font-medium tabular-nums'>
                        {overdraftMoney(row.pricing?.final_payable_amount)}
                      </TableCell>
                      <TableCell className='py-2 text-xs'>
                        <p>{row.assigned_to_name || 'Unassigned'}</p>
                        {canWrite && (
                          <Button
                            size='xs'
                            variant='outline'
                            disabled={query.isFetching}
                            className='mt-1'
                            onClick={() => setAssignment(row.booking_id)}
                          >
                            Assign
                          </Button>
                        )}
                      </TableCell>
                      <TableCell>
                        <Link
                          className='inline-flex h-6 items-center rounded-md bg-primary/10 px-2 text-[11px] text-primary hover:bg-primary/15'
                          href={'/dashboard/b2c-flight-booking/' + row.booking_id}
                        >
                          View
                        </Link>
                      </TableCell>
                    </TableRow>
                  ))}
                  {!rows.length && (
                    <TableRow>
                      <TableCell colSpan={12} className='h-20 text-center text-xs'>
                        No bookings found.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          )}
          <div className='flex flex-wrap items-center justify-between gap-2 border-t bg-muted/20 px-3 py-2 text-xs'>
            <span role='status' className='text-muted-foreground'>
              {query.isFetching ? 'Updating...' : total + ' bookings'}
            </span>
            <div className='flex items-center gap-2'>
              <Select
                items={sizes.map((value) => ({ value: String(value), label: String(value) }))}
                value={String(limit)}
                onValueChange={(value) => void setFilters({ limit: Number(value) || 20, page: 1 })}
              >
                <SelectTrigger aria-label='Rows per page' size='sm' className='h-6 text-xs'>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {sizes.map((value) => (
                    <SelectItem key={value} value={String(value)}>
                      {value}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Button
                size='xs'
                variant='outline'
                disabled={page <= 1 || query.isFetching}
                onClick={() => void setFilters({ page: page - 1 })}
              >
                Previous
              </Button>
              <span>Page {page}</span>
              <Button
                size='xs'
                variant='outline'
                disabled={page * limit >= total || query.isFetching}
                onClick={() => void setFilters({ page: page + 1 })}
              >
                Next
              </Button>
            </div>
          </div>
        </section>
      </div>
      {assignment && canWrite && (
        <BookingAction id={assignment} action='assign' onClose={() => setAssignment(null)} />
      )}
    </PageContainer>
  );
}
