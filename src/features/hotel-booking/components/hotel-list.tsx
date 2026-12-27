'use client';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { useQueryStates, parseAsInteger } from 'nuqs';
import PageContainer from '@/components/layout/page-container';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Table,
  TableHeader,
  TableHead,
  TableBody,
  TableRow,
  TableCell
} from '@/components/ui/table';
import { hotelQueries } from '../api/queries';
import { useHotelAccess } from '../hooks/use-hotel-access';
import { hotelDate, hotelMoney, hotelNights } from '../utils';
import { HotelStatus } from './hotel-info';
const sizes = [15, 20, 30, 50, 100, 200];
export function HotelList() {
  const { profileQuery, canRead } = useHotelAccess();
  const [filters, setFilters] = useQueryStates(
    { page: parseAsInteger.withDefault(1), limit: parseAsInteger.withDefault(20) },
    { shallow: true, history: 'replace' }
  );
  const page = Math.max(1, filters.page),
    limit = sizes.includes(filters.limit) ? filters.limit : 20;
  const query = useQuery({ ...hotelQueries.list({ page, limit }), enabled: canRead });
  if (profileQuery.isPending) return <PageContainer isLoading>{null}</PageContainer>;
  if (profileQuery.isError)
    return (
      <PageContainer>
        <Button onClick={() => void profileQuery.refetch()}>Retry loading permissions</Button>
      </PageContainer>
    );
  if (!canRead) return <PageContainer access={false}>{null}</PageContainer>;
  const total = Number(query.data?.total ?? 0),
    rows = query.data?.data ?? [];
  return (
    <PageContainer
      pageTitle='Hotel bookings'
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
      <section className='overflow-hidden rounded-lg border bg-card'>
        <div className='border-b bg-primary/5 px-3 py-2 text-xs font-medium'>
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
          <p className='p-6 text-center text-sm text-muted-foreground'>Loading hotel bookings...</p>
        ) : (
          <div aria-busy={query.isFetching}>
            <Table>
              <TableHeader className='bg-muted/60'>
                <TableRow>
                  {[
                    'Reference',
                    'Hotel',
                    'Check-in',
                    'Check-out',
                    'Nights',
                    'Status',
                    'Amount',
                    'Price breakdown',
                    'Booked',
                    'Finalized',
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
                  <TableRow key={row.id} className='even:bg-muted/20 hover:bg-primary/5'>
                    <TableCell className='py-2'>
                      <Link
                        href={'/dashboard/hotel-booking/' + row.id}
                        className='rounded-md bg-primary/10 px-2 py-1 text-xs font-medium text-primary hover:bg-primary/15'
                      >
                        {row.booking_ref || '#' + row.id}
                      </Link>
                    </TableCell>
                    <TableCell className='max-w-64 py-2 whitespace-normal'>
                      <Link
                        className='text-xs font-medium hover:text-primary'
                        href={'/dashboard/hotel-booking/' + row.id}
                      >
                        {row.hotel_name || '-'}
                      </Link>
                      <p className='mt-0.5 text-[10px] text-muted-foreground'>
                        Hotel {row.hotel_code ?? '-'}
                        {row.agency_name ? ' | ' + row.agency_name : ''}
                      </p>
                      {row.room_type && (
                        <p className='text-[10px] text-muted-foreground'>{row.room_type}</p>
                      )}
                      {row.total_guests != null && (
                        <p className='text-[10px] text-muted-foreground'>
                          {row.total_guests} guests
                        </p>
                      )}
                    </TableCell>
                    <TableCell className='py-2 text-xs'>{hotelDate(row.checkin_date)}</TableCell>
                    <TableCell className='py-2 text-xs'>{hotelDate(row.checkout_date)}</TableCell>
                    <TableCell className='py-2 text-xs'>
                      {row.nights ?? hotelNights(row.checkin_date, row.checkout_date) ?? '-'}
                    </TableCell>
                    <TableCell className='py-2'>
                      <HotelStatus status={row.status} />
                    </TableCell>
                    <TableCell className='py-2 text-xs font-semibold tabular-nums'>
                      {hotelMoney(row.sell_price?.total_price)}
                    </TableCell>
                    <TableCell className='py-2 text-[11px] text-muted-foreground'>
                      <div>Base {hotelMoney(row.sell_price?.price)}</div>
                      <div>
                        Tax {hotelMoney(row.sell_price?.tax)} | Discount{' '}
                        {hotelMoney(row.sell_price?.discount)}
                      </div>
                    </TableCell>
                    <TableCell className='py-2 text-xs'>
                      {hotelDate(row.created_at, true)}
                      {row.booked_by && (
                        <p className='text-[10px] text-muted-foreground'>{row.booked_by}</p>
                      )}
                    </TableCell>
                    <TableCell className='py-2'>
                      <Badge variant='outline' className='text-[10px]'>
                        {row.finalized ? 'Yes' : 'No'}
                      </Badge>
                    </TableCell>
                    <TableCell className='py-2'>
                      <Link
                        href={'/dashboard/hotel-booking/' + row.id}
                        className='inline-flex h-6 items-center rounded-md bg-primary/10 px-2 text-[11px] font-medium text-primary hover:bg-primary/15'
                      >
                        View
                      </Link>
                    </TableCell>
                  </TableRow>
                ))}
                {!rows.length && (
                  <TableRow>
                    <TableCell
                      colSpan={11}
                      className='h-20 text-center text-xs text-muted-foreground'
                    >
                      No hotel bookings found.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        )}
        <div className='flex flex-wrap items-center justify-between gap-2 border-t bg-muted/20 px-3 py-2 text-xs'>
          <span className='text-muted-foreground' role='status'>
            {query.isFetching ? 'Updating...' : total + ' bookings'}
          </span>
          <div className='flex items-center gap-2'>
            <label htmlFor='hotel-size'>Rows</label>
            <select
              id='hotel-size'
              className='h-6 rounded-md border bg-background px-1 text-xs'
              value={limit}
              onChange={(e) => void setFilters({ limit: Number(e.target.value), page: 1 })}
            >
              {sizes.map((n) => (
                <option value={n} key={n}>
                  {n}
                </option>
              ))}
            </select>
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
    </PageContainer>
  );
}
