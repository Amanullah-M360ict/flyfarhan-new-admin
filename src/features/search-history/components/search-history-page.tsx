'use client';
import { useQuery } from '@tanstack/react-query';
import PageContainer from '@/components/layout/page-container';
import { Button } from '@/components/ui/button';
import { DataTableError } from '@/components/data-table/api-data-table';
import { ApiDataList } from '@/components/data-table/api-data-list';
import { useApiListState } from '@/components/data-table/use-api-list-state';
import { useAdmin } from '@/features/auth/hooks/use-admin';
import { historyQueries } from '../api/queries';
import { SearchStatistics } from './search-statistics';
import { historyColumns } from './history-columns';
import { historyDefaults, historyFilters, historyPageSizes } from './history-list-config';
export function SearchHistoryPage() {
  const { profile, profileQuery } = useAdmin(),
    state = useApiListState(historyDefaults, { pageSizes: historyPageSizes });
  const allowed =
    profile?.permissions.permissions.some(
      (p) => p.permission_name === 'B2B - Search History' && p.read === 1
    ) ?? false;
  const history = useQuery({
    ...historyQueries.list({ page: state.page, limit: state.pageSize, q: state.filters.q.trim() }),
    enabled: allowed
  });
  const statistics = useQuery({ ...historyQueries.statistics(), enabled: allowed });
  if (profileQuery.isError)
    return (
      <PageContainer>
        <Button onClick={() => void profileQuery.refetch()}>Retry permissions</Button>
      </PageContainer>
    );
  return (
    <PageContainer
      pageTitle='Search history'
      isLoading={profileQuery.isPending}
      access={profileQuery.isPending || allowed}
    >
      {statistics.isPending ? (
        <p role='status' className='mb-3 text-sm text-muted-foreground'>
          Loading statistics...
        </p>
      ) : statistics.isError ? (
        <DataTableError
          message={statistics.error.message}
          onRetry={() => void statistics.refetch()}
        />
      ) : (
        <div className='mb-3'>
          <SearchStatistics data={statistics.data?.data ?? []} />
        </div>
      )}
      <ApiDataList
        query={history}
        state={state}
        columns={historyColumns()}
        filterConfig={historyFilters}
        label='search records'
        showRefresh={false}
        filterActions={
          <Button
            size='sm'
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
      />
    </PageContainer>
  );
}
