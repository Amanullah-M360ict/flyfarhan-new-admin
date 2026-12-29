'use client';
import type { UseQueryResult } from '@tanstack/react-query';
import { ApiListFilters } from '@/components/data-table/api-list-filters';
import { ApiTablePagination } from '@/components/data-table/api-table-pagination';
import type { ApiListState } from '@/components/data-table/use-api-list-state';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import type { Support, SupportFilters, SupportResponse } from '../api/types';
import { supportDate } from '../utils';
import { SupportStatus } from './support-status';
export function ConversationList({
  query,
  state,
  selected,
  onSelect
}: {
  query: UseQueryResult<SupportResponse<Support[]>, Error>;
  state: ApiListState<SupportFilters>;
  selected: number | null;
  onSelect: (id: number) => void;
}) {
  const rows = query.data?.data ?? [],
    total = query.data?.total;
  return (
    <aside
      className='flex min-h-0 flex-col gap-2 overflow-hidden rounded-2xl border border-border/40 bg-background/75 p-2 lg:p-3'
      aria-label='Support conversations'
    >
      <div className='flex items-center justify-between'>
        <div>
          <h2 className='text-sm font-semibold'>Booking support</h2>
          <p className='text-xs text-muted-foreground'>{total ?? '-'} conversations</p>
        </div>
        <Button
          size='xs'
          variant='outline'
          disabled={query.isFetching}
          onClick={() => void query.refetch()}
        >
          Refresh
        </Button>
      </div>
      <ApiListFilters
        state={state}
        config={[
          {
            key: 'filter',
            type: 'search',
            label: 'Search support',
            placeholder: 'Search PNR...',
            debounceMs: 400,
            hideLabel: true,
            className: 'w-full'
          }
        ]}
      />
      <div className='min-h-0 flex-1 space-y-0.5 overflow-y-auto' aria-busy={query.isFetching}>
        {query.isPending ? (
          <p role='status' className='p-4 text-center text-xs text-muted-foreground'>
            Loading conversations...
          </p>
        ) : query.isError ? (
          <div role='alert' className='space-y-2 p-3 text-xs text-destructive'>
            <p>{query.error.message}</p>
            <Button size='xs' variant='outline' onClick={() => void query.refetch()}>
              Retry
            </Button>
          </div>
        ) : rows.length === 0 ? (
          <p className='p-4 text-center text-xs text-muted-foreground'>
            No support conversations match your search.
          </p>
        ) : (
          rows.map((row) => (
            <button
              type='button'
              key={row.id}
              disabled={query.isPlaceholderData}
              onClick={() => onSelect(row.id)}
              aria-current={row.id === selected ? 'true' : undefined}
              className={cn(
                'flex w-full items-start gap-2 rounded-lg border px-2 py-1.5 text-left text-xs transition-colors disabled:opacity-50',
                row.id === selected
                  ? 'border-primary/30 bg-primary/10'
                  : 'border-transparent hover:border-border hover:bg-muted/40'
              )}
            >
              <span className='mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-lg text-[10px] bg-primary/10 font-semibold text-primary'>
                #{row.id}
              </span>
              <span className='min-w-0 flex-1 space-y-0.5'>
                <span className='flex items-center justify-between gap-2'>
                  <span className='truncate font-semibold'>
                    {row.pnr_code || 'Booking #' + row.booking_id}
                  </span>
                  <SupportStatus status={row.status} />
                </span>
                <span className='block truncate'>
                  {row.support_type} | Booking #{row.booking_id}
                </span>
                <span className='flex min-w-0 items-center justify-between gap-2 text-[10px] leading-tight text-muted-foreground'>
                  <span className='truncate'>{row.created_by || '-'}</span>
                  <span className='shrink-0'>{supportDate(row.created_at)}</span>
                </span>
              </span>
            </button>
          ))
        )}
      </div>
      <ApiTablePagination
        page={state.page}
        pageSize={state.pageSize}
        total={total === undefined ? undefined : Number(total)}
        rowCount={rows.length}
        label='supports'
        onPageChange={state.setPage}
        isFetching={query.isFetching}
      />
    </aside>
  );
}
