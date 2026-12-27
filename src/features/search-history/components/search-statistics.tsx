/* oxlint-disable shadcn/no-raw-colors -- Soft summary colors requested to distinguish search metrics. */
'use client';
import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';
import Link from 'next/link';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import {
  Table,
  TableHeader,
  TableHead,
  TableBody,
  TableRow,
  TableCell
} from '@/components/ui/table';
import { hostedImage } from '@/features/flight-booking/utils';
import type { TSearchHistoryStatisticsPeriod } from '../api/types';
import { historyDate, historyNumber, tripLabel } from '../utils';
const periods = [
  { value: 'today', label: 'Today' },
  { value: 'this_week', label: 'Week' },
  { value: 'this_month', label: 'Month' }
];
const categories = [
  ['routes', 'Routes'],
  ['agencies', 'Agencies'],
  ['origins', 'Origins'],
  ['destinations', 'Destinations'],
  ['classes', 'Cabin classes'],
  ['trips', 'Trip types']
];
type RankingRow = {
  rank: number;
  name: ReactNode;
  searches: number;
  flights?: number;
  agencies?: number;
  dates?: string[];
};
function PeriodStatistics({ data }: { data: TSearchHistoryStatisticsPeriod }) {
  const rankings: Record<string, RankingRow[]> = {
    routes: (data.route_ranking ?? []).map((r) => ({
      rank: r.rank,
      name: <span className='font-medium'>{r.route || r.origin + ' to ' + r.destination}</span>,
      searches: r.search_count,
      flights: r.total_flights_found,
      agencies: r.unique_agency_count,
      dates: r.departure_dates
    })),
    agencies: (data.agency_ranking ?? []).map((r) => ({
      rank: r.rank,
      name: r.agency_info ? (
        <Link
          className='flex items-center gap-2 text-primary hover:underline'
          href={'/dashboard/agency/' + r.agency_info.id}
        >
          <Avatar className='size-6'>
            <AvatarImage src={hostedImage(r.agency_info.logo)} />
            <AvatarFallback>{r.agency_info.name?.slice(0, 2)}</AvatarFallback>
          </Avatar>
          <span>
            {r.agency_info.name}
            <span className='ml-2 text-xs text-muted-foreground'>{r.agency_info.phone}</span>
          </span>
        </Link>
      ) : (
        'Unknown agency'
      ),
      searches: r.search_count,
      flights: r.total_flights_found
    })),
    origins: (data.origin_ranking ?? []).map((r) => ({
      rank: r.rank,
      name: r.origin,
      searches: r.search_count
    })),
    destinations: (data.destination_ranking ?? []).map((r) => ({
      rank: r.rank,
      name: r.destination,
      searches: r.search_count
    })),
    classes: (data.cabin_class_ranking ?? []).map((r) => ({
      rank: r.rank,
      name: r.cabin_class,
      searches: r.search_count
    })),
    trips: (data.trip_type_ranking ?? []).map((r) => ({
      rank: r.rank,
      name: tripLabel(r.trip_type),
      searches: r.search_count
    }))
  };
  return (
    <div className='space-y-2'>
      <div className='grid grid-cols-2 gap-2 lg:grid-cols-4'>
        {[
          ['Total searches', data.summary?.total_search_count],
          ['Flights found', data.summary?.total_flights_found],
          ['Avg. flights / search', data.summary?.average_flights_found],
          ['Active agencies', data.summary?.unique_agency_count]
        ].map(([label, value], index) => (
          <div
            key={String(label)}
            className={cn(
              'rounded-lg border px-3 py-2',
              [
                'border-blue-200/70 bg-blue-50/70 dark:border-blue-900/60 dark:bg-blue-950/25',
                'border-emerald-200/70 bg-emerald-50/70 dark:border-emerald-900/60 dark:bg-emerald-950/25',
                'border-violet-200/70 bg-violet-50/70 dark:border-violet-900/60 dark:bg-violet-950/25',
                'border-amber-200/70 bg-amber-50/70 dark:border-amber-900/60 dark:bg-amber-950/25'
              ][index]
            )}
          >
            <p className='text-[11px] text-muted-foreground'>{label}</p>
            <p className='mt-0.5 text-lg font-semibold tabular-nums'>{historyNumber(value)}</p>
          </div>
        ))}
      </div>
      <Tabs defaultValue='routes' className='gap-0 overflow-hidden rounded-lg border bg-card'>
        <div className='overflow-x-auto border-b bg-primary/5 px-2'>
          <TabsList variant='line' aria-label='Search rankings' className='h-8 min-w-max'>
            {categories.map(([value, label]) => (
              <TabsTrigger key={value} value={value} className='flex-none px-2 text-xs'>
                {label}
              </TabsTrigger>
            ))}
          </TabsList>
        </div>
        {categories.map(([value, label]) => (
          <TabsContent key={value} value={value}>
            <div className='max-h-48 overflow-y-auto'>
              <Table>
                <TableHeader className='sticky top-0 z-10 bg-muted'>
                  <TableRow>
                    <TableHead className='h-7 w-12 text-xs'>Rank</TableHead>
                    <TableHead className='h-7 text-xs'>{label}</TableHead>
                    <TableHead className='h-7 text-right text-xs'>Searches</TableHead>
                    {(value === 'routes' || value === 'agencies') && (
                      <TableHead className='h-7 text-right text-xs'>Flights</TableHead>
                    )}
                    {value === 'routes' && (
                      <>
                        <TableHead className='h-7 text-right text-xs'>Agencies</TableHead>
                        <TableHead className='h-7 text-xs'>Departure dates</TableHead>
                      </>
                    )}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {rankings[value].map((row, index) => (
                    <TableRow key={index} className='even:bg-muted/30 hover:bg-primary/5'>
                      <TableCell className='py-1.5 text-xs text-muted-foreground'>
                        {row.rank}
                      </TableCell>
                      <TableCell className='py-1.5 text-xs'>{row.name}</TableCell>
                      <TableCell className='py-1.5 text-right text-xs tabular-nums'>
                        {historyNumber(row.searches)}
                      </TableCell>
                      {(value === 'routes' || value === 'agencies') && (
                        <TableCell className='py-1.5 text-right text-xs tabular-nums'>
                          {historyNumber(row.flights)}
                        </TableCell>
                      )}
                      {value === 'routes' && (
                        <>
                          <TableCell className='py-1.5 text-right text-xs tabular-nums'>
                            {historyNumber(row.agencies)}
                          </TableCell>
                          <TableCell className='max-w-60 py-1.5 text-xs whitespace-normal'>
                            {row.dates?.map((d) => historyDate(d)).join(', ') || '-'}
                          </TableCell>
                        </>
                      )}
                    </TableRow>
                  ))}
                  {!rankings[value].length && (
                    <TableRow>
                      <TableCell
                        colSpan={6}
                        className='h-16 text-center text-xs text-muted-foreground'
                      >
                        No ranking data for this period.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
}
export function SearchStatistics({ data }: { data: TSearchHistoryStatisticsPeriod[] }) {
  if (!data.length)
    return (
      <p className='rounded-lg border px-3 py-4 text-sm text-muted-foreground'>
        No search statistics available.
      </p>
    );
  const available = periods.filter((period) => data.some((item) => item.period === period.value));
  if (!available.length) return null;
  return (
    <Tabs defaultValue={available[0].value} className='gap-2'>
      <TabsList aria-label='Statistics period' className='h-7 p-0.5'>
        {available.map((p) => (
          <TabsTrigger key={p.value} value={p.value} className='px-3 text-xs'>
            {p.label}
          </TabsTrigger>
        ))}
      </TabsList>
      {data
        .filter((item) => available.some((p) => p.value === item.period))
        .map((item) => (
          <TabsContent key={item.period} value={item.period}>
            <PeriodStatistics data={item} />
          </TabsContent>
        ))}
    </Tabs>
  );
}
