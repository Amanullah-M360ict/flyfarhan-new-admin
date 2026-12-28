'use client';
import type { ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { ApiDataTable, type ApiDataTableProps } from './api-data-table';
import { ApiListFilters, type ApiListFilter } from './api-list-filters';
import type { ApiTablePaginationProps } from './api-table-pagination';
import type { ApiListState } from './use-api-list-state';
export type ApiListQuery<T> = {
  data?: { data?: T[]; total?: number | string };
  isPending: boolean;
  isFetching: boolean;
  isError: boolean;
  error: { message: string } | null;
  refetch: () => unknown;
};
export function ApiDataList<T, F extends Record<string, string>>({
  query,
  state,
  filterConfig,
  filterActions,
  enabled = true,
  disabledMessage = 'Search to load records.',
  label = 'records',
  showRefresh = true,
  pagination = true,
  filtersDisabled = false,
  filtersApplyMode = 'change',
  filtersLayout = 'wrap',
  filterFooterActions,
  validateFilters,
  ...tableProps
}: Omit<
  ApiDataTableProps<T>,
  'data' | 'pagination' | 'filters' | 'isLoading' | 'isFetching' | 'error' | 'onRetry'
> & {
  query: ApiListQuery<T>;
  state: ApiListState<F>;
  filterConfig?: readonly ApiListFilter<F>[];
  filterActions?: ReactNode;
  enabled?: boolean;
  disabledMessage?: ReactNode;
  label?: string;
  showRefresh?: boolean;
  pagination?: boolean | Partial<Omit<ApiTablePaginationProps, 'rowCount'>>;
  filtersDisabled?: boolean;
  filtersApplyMode?: 'change' | 'submit';
  filtersLayout?: 'wrap' | 'single-row' | 'compact';
  filterFooterActions?: ReactNode;
  validateFilters?: (filters: F) => string | undefined;
}) {
  const rows = query.data?.data ?? [],
    rawTotal = query.data?.total;
  const total =
    rawTotal === undefined || !Number.isFinite(Number(rawTotal)) ? null : Number(rawTotal);
  return (
    <div className='space-y-3'>
      {filterConfig && (
        <ApiListFilters
          config={filterConfig}
          validate={validateFilters}
          showReset={filterConfig.some((filter) => !filter.hidden)}
          state={state}
          disabled={filtersDisabled}
          applyMode={filtersApplyMode}
          layout={filtersLayout}
          footerActions={filterFooterActions}
          actions={
            <>
              {filterActions}
              {showRefresh && (
                <Button
                  type='button'
                  variant='outline'
                  size='sm'
                  disabled={!enabled || query.isFetching}
                  onClick={() => void query.refetch()}
                >
                  Refresh
                </Button>
              )}
            </>
          }
        />
      )}
      {enabled ? (
        <ApiDataTable
          {...tableProps}
          data={rows}
          isLoading={query.isPending}
          isFetching={query.isFetching}
          error={query.isError ? query.error?.message : undefined}
          onRetry={() => void query.refetch()}
          pagination={
            pagination
              ? {
                  page: state.page,
                  pageSize: state.pageSize,
                  total,
                  pageSizes: state.pageSizes,
                  label,
                  isFetching: query.isFetching,
                  hasNextPage: query.isError ? false : undefined,
                  onPageChange: state.setPage,
                  onPageSizeChange: state.setPageSize,
                  ...(typeof pagination === 'object' ? pagination : {})
                }
              : undefined
          }
        />
      ) : (
        <div
          role='status'
          className='rounded-lg border border-dashed p-6 text-center text-sm text-muted-foreground'
        >
          {disabledMessage}
        </div>
      )}
    </div>
  );
}
