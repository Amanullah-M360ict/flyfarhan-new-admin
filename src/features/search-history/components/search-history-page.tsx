'use client';
import { useQuery } from '@tanstack/react-query';
import { useQueryStates, parseAsInteger, parseAsString } from 'nuqs';
import Link from 'next/link';
import PageContainer from '@/components/layout/page-container';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import {
  Table,
  TableHeader,
  TableHead,
  TableBody,
  TableRow,
  TableCell
} from '@/components/ui/table';
import { useAdmin } from '@/features/auth/hooks/use-admin';
import { hostedImage } from '@/features/flight-booking/utils';
import { historyQueries } from '../api/queries';
import {
  historyDate,
  historyNumber,
  searchQuery,
  searchLegs,
  travelerCount,
  tripLabel
} from '../utils';
import { SearchStatistics } from './search-statistics';
const sizes = [15, 20, 30, 50, 100, 200];
export function SearchHistoryPage() {
  const { profile, profileQuery } = useAdmin();
  const allowed =
    profile?.permissions.permissions.some(
      (p) => p.permission_name === 'B2B - Search History' && p.read === 1
    ) ?? false;
  const [filters, setFilters] = useQueryStates(
    {
      page: parseAsInteger.withDefault(1),
      limit: parseAsInteger.withDefault(20),
      q: parseAsString.withDefault('')
    },
    { shallow: true, history: 'replace' }
  );
  const page = Math.max(1, filters.page);
  const limit = sizes.includes(filters.limit) ? filters.limit : 20;
  const history = useQuery({
    ...historyQueries.list({ page, limit, q: filters.q.trim() }),
    enabled: allowed
  });
  const statistics = useQuery({ ...historyQueries.statistics(), enabled: allowed });
  if (profileQuery.isPending) return <PageContainer isLoading>{null}</PageContainer>;
  if (profileQuery.isError)
    return (
      <PageContainer>
        <Button onClick={() => void profileQuery.refetch()}>Retry loading permissions</Button>
      </PageContainer>
    );
  if (!allowed) return <PageContainer access={false}>{null}</PageContainer>;
  const rows = history.data?.data ?? [];
  const total = Number(history.data?.total ?? 0);
  const busy = history.isFetching;
  return (
    <PageContainer
      pageTitle='Search history'
      pageHeaderAction={
        <Button
          size='xs'
          variant='outline'
          disabled={history.isFetching || statistics.isFetching}
          onClick={() => {
            void history.refetch();
            void statistics.refetch();
          }}
        >
          Refresh
        </Button>
      }
    >
      <div className='space-y-3'>
        {statistics.isPending ? (
          <div
            className='grid grid-cols-2 gap-2 lg:grid-cols-4'
            role='status'
            aria-label='Loading statistics'
          >
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className='h-16 animate-pulse rounded-lg bg-muted' />
            ))}
          </div>
        ) : statistics.isError ? (
          <div className='flex flex-wrap items-center gap-2 rounded-lg border px-3 py-2 text-xs'>
            <span className='text-destructive'>{statistics.error.message}</span>
            <Button size='xs' variant='outline' onClick={() => void statistics.refetch()}>
              Retry statistics
            </Button>
          </div>
        ) : (
          <SearchStatistics data={statistics.data?.data ?? []} />
        )}
        <section className='min-w-0 overflow-hidden rounded-lg border bg-card'>
          <div className='flex flex-wrap items-center justify-between gap-2 border-b bg-primary/5 px-3 py-2'>
            <h2 className='text-xs font-semibold'>
              Search records{' '}
              <span className='font-normal text-muted-foreground'>({historyNumber(total)})</span>
            </h2>
            <form
              className='flex items-center gap-1.5'
              onSubmit={(event) => {
                event.preventDefault();
                const q = String(new FormData(event.currentTarget).get('q') || '').trim();
                void setFilters({ q, page: 1 });
              }}
            >
              <Input
                key={filters.q}
                name='q'
                type='search'
                aria-label='Search agency name'
                placeholder='Search agency name...'
                defaultValue={filters.q}
                className='h-7 w-44 text-xs sm:w-56'
              />
              <Button type='submit' size='xs' variant='outline'>
                Search
              </Button>
              {filters.q && (
                <Button
                  type='button'
                  size='xs'
                  variant='ghost'
                  onClick={() => void setFilters({ q: '', page: 1 })}
                >
                  Clear
                </Button>
              )}
            </form>
          </div>
          {history.isError ? (
            <div className='space-y-2 p-3'>
              <p className='text-sm text-destructive'>{history.error.message}</p>
              <Button size='xs' variant='outline' onClick={() => void history.refetch()}>
                Retry history
              </Button>
            </div>
          ) : history.isPending ? (
            <p className='p-6 text-center text-sm text-muted-foreground'>
              Loading search history...
            </p>
          ) : (
            <div aria-busy={busy}>
              <Table>
                <TableHeader className='bg-muted/70 [&_th]:text-foreground'>
                  <TableRow>
                    {[
                      'Search / Agency',
                      'Searched at',
                      'Trip',
                      'Route / Departure',
                      'Return / Last leg',
                      'Travelers',
                      'Class',
                      'Flights',
                      'Base fare',
                      'Payable'
                    ].map((label) => (
                      <TableHead key={label} className='h-8 text-xs'>
                        {label}
                      </TableHead>
                    ))}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {rows.map((row) => {
                    const query = searchQuery(row);
                    const legs = searchLegs(query);
                    const agency = row.agency_info;
                    return (
                      <TableRow key={row.id} className='even:bg-muted/30 hover:bg-primary/5'>
                        <TableCell className='py-2'>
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
                        </TableCell>
                        <TableCell className='py-2 text-xs'>
                          {historyDate(row.searched_at, true)}
                        </TableCell>
                        <TableCell className='py-2'>
                          <Badge variant='outline' className='text-[10px]'>
                            {tripLabel(query.route)}
                          </Badge>
                        </TableCell>
                        <TableCell className='min-w-40 py-2 text-xs'>
                          {legs.map((leg, index) => (
                            <div key={index} className='flex flex-wrap items-center gap-x-2'>
                              <span className='font-medium'>
                                {leg.origin} &rarr; {leg.destination}
                              </span>
                              <span className='text-[11px] text-muted-foreground'>
                                {historyDate(leg.date)}
                              </span>
                            </div>
                          ))}
                        </TableCell>
                        <TableCell className='py-2 text-xs'>
                          {query.route === 'roundway'
                            ? historyDate(query.returndate)
                            : query.route === 'multiway'
                              ? historyDate(legs[legs.length - 1]?.date)
                              : 'One way'}
                        </TableCell>
                        <TableCell className='py-2 text-xs'>
                          <span className='font-medium'>{travelerCount(query)}</span>
                          <div className='text-[10px] text-muted-foreground'>
                            {query.adults || 0} ADT / {query.child || 0} CHD / {query.infant || 0}{' '}
                            INF
                          </div>
                        </TableCell>
                        <TableCell className='py-2 text-xs'>{query.class || '-'}</TableCell>
                        <TableCell className='py-2 text-xs tabular-nums'>
                          {historyNumber(row.total_flights_found)}
                        </TableCell>
                        <TableCell className='py-2 text-xs tabular-nums'>
                          {historyNumber(row.meta_data?.minimum_base_amount)}
                        </TableCell>
                        <TableCell className='py-2 text-xs tabular-nums'>
                          {historyNumber(row.meta_data?.minimum_final_payable_amount)}
                        </TableCell>
                      </TableRow>
                    );
                  })}
                  {!rows.length && (
                    <TableRow>
                      <TableCell
                        colSpan={10}
                        className='h-20 text-center text-xs text-muted-foreground'
                      >
                        No search records found.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          )}
          <div className='flex flex-wrap items-center justify-between gap-2 border-t bg-muted/30 px-3 py-2 text-xs'>
            <span className='text-muted-foreground' role='status'>
              {busy
                ? 'Updating...'
                : rows.length
                  ? `${(page - 1) * limit + 1}-${Math.min(page * limit, total)} of ${total}`
                  : '0 records'}
            </span>
            <div className='flex items-center gap-2'>
              <label htmlFor='history-size' className='text-muted-foreground'>
                Rows
              </label>
              <select
                id='history-size'
                className='h-6 rounded-md border bg-background px-1 text-xs'
                value={limit}
                onChange={(e) => void setFilters({ limit: Number(e.target.value), page: 1 })}
              >
                {sizes.map((size) => (
                  <option key={size} value={size}>
                    {size}
                  </option>
                ))}
              </select>
              <Button
                size='xs'
                variant='outline'
                disabled={page <= 1 || busy}
                onClick={() => void setFilters({ page: page - 1 })}
              >
                Previous
              </Button>
              <span>Page {page}</span>
              <Button
                size='xs'
                variant='outline'
                disabled={page * limit >= total || busy}
                onClick={() => void setFilters({ page: page + 1 })}
              >
                Next
              </Button>
            </div>
          </div>
        </section>
      </div>
    </PageContainer>
  );
}
