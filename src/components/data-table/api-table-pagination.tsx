'use client';
import type { ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { DataTableSelectFilter } from './api-table-filters';
import { cn } from '@/lib/utils';
export type ApiTablePaginationProps = {
  page: number;
  pageSize: number;
  total?: number | null;
  rowCount: number;
  label?: string;
  isFetching?: boolean;
  disabled?: boolean;
  pageSizes?: readonly number[];
  onPageChange: (page: number) => void;
  onPageSizeChange?: (size: number) => void;
  summary?: ReactNode;
  className?: string;
  hasNextPage?: boolean;
};
export function ApiTablePagination({
  page,
  pageSize,
  total,
  rowCount,
  label = 'records',
  isFetching = false,
  disabled = false,
  pageSizes = [20, 50, 100],
  onPageChange,
  onPageSizeChange,
  summary,
  className,
  hasNextPage
}: ApiTablePaginationProps) {
  const totalValue =
    typeof total === 'number' && Number.isFinite(total) ? Math.max(0, total) : null;
  const known = totalValue !== null;
  const pages = totalValue === null ? null : Math.max(1, Math.ceil(totalValue / pageSize));
  const next = hasNextPage ?? (pages === null ? rowCount >= pageSize : page < pages);
  const busy = disabled || isFetching;
  const sizes = [...new Set([...pageSizes, pageSize])].toSorted((a, b) => a - b);
  return (
    <div
      data-slot='api-table-pagination'
      className={cn('flex flex-wrap items-center justify-between gap-3 py-2 text-xs', className)}
    >
      <span role='status' className='text-muted-foreground'>
        {summary ?? (known ? `${total} ${label}` : `${rowCount} ${label} on this page`)}
        {isFetching ? ' - Updating...' : ''}
      </span>
      <div className='flex flex-wrap items-center gap-2'>
        {onPageSizeChange && (
          <>
            <span className='text-muted-foreground'>Rows</span>
            <div className='w-20'>
              <DataTableSelectFilter
                label='Rows per page'
                value={String(pageSize)}
                disabled={busy}
                options={sizes.map((size) => ({ value: String(size), label: String(size) }))}
                onChange={(value) => onPageSizeChange(Number(value))}
              />
            </div>
          </>
        )}
        <span className='tabular-nums text-muted-foreground'>
          Page {page}
          {pages === null ? '' : ` of ${pages}`}
        </span>
        <Button
          type='button'
          size='xs'
          variant='outline'
          disabled={page <= 1 || busy}
          onClick={() => onPageChange(page - 1)}
        >
          Previous
        </Button>
        <Button
          type='button'
          size='xs'
          variant='outline'
          disabled={!next || busy}
          onClick={() => onPageChange(page + 1)}
        >
          Next
        </Button>
      </div>
    </div>
  );
}
