'use client';
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import PageContainer from '@/components/layout/page-container';
import { Button } from '@/components/ui/button';
import { ApiDataList } from '@/components/data-table/api-data-list';
import { useApiListState } from '@/components/data-table/use-api-list-state';
import { useAdmin } from '@/features/auth/hooks/use-admin';
import { requestQueries } from '../api/queries';
import type { OverdraftRequest } from '../api/types';
import { ReviewRequest } from './review-request';
import { overdraftRequestColumns } from './request-columns';
import {
  overdraftRequestDefaults,
  overdraftRequestFilters,
  requestPageSizes
} from './request-list-config';
export function RequestsPage() {
  const { profile, profileQuery } = useAdmin(),
    state = useApiListState(overdraftRequestDefaults, { pageSizes: requestPageSizes });
  const permission = profile?.permissions.permissions.find(
    (p) => p.permission_name === 'B2B - Overdraft Requests'
  );
  const [selected, setSelected] = useState<OverdraftRequest | null>(null);
  const search = state.filters.q.trim().toLowerCase(),
    status = ['PENDING', 'APPROVED', 'REJECTED'].includes(state.filters.status)
      ? state.filters.status
      : '';
  const hasFilters = !!(search || status);
  const paged = useQuery({
    ...requestQueries.list({ page: state.page, limit: state.pageSize }),
    enabled: permission?.read === 1 && !hasFilters
  });
  const records = useQuery({
    ...requestQueries.records(),
    enabled: permission?.read === 1 && hasFilters
  });
  const query = hasFilters ? records : paged;
  const matches = (query.data?.data ?? []).filter(
    (row) =>
      !hasFilters ||
      ((!search || row.agency_name?.toLowerCase().includes(search)) &&
        (!status || row.status === status))
  );
  const rows = hasFilters ? matches.slice(state.skip, state.skip + state.pageSize) : matches;
  const visibleQuery = {
    ...query,
    data: query.data
      ? {
          ...query.data,
          data: rows,
          total: hasFilters ? matches.length : Number(query.data.total ?? rows.length)
        }
      : undefined
  };
  if (profileQuery.isError)
    return (
      <PageContainer>
        <Button onClick={() => void profileQuery.refetch()}>Retry permissions</Button>
      </PageContainer>
    );
  return (
    <PageContainer
      pageTitle='Overdraft requests'
      isLoading={profileQuery.isPending}
      access={profileQuery.isPending || permission?.read === 1}
    >
      <ApiDataList
        query={visibleQuery}
        state={state}
        columns={overdraftRequestColumns({
          isFetching: query.isFetching,
          canWrite: permission?.write === 1,
          onReview: setSelected
        })}
        filterConfig={overdraftRequestFilters}
        label='requests'
      />
      {selected && permission?.write === 1 && (
        <ReviewRequest
          key={selected.id}
          data={selected}
          email={profile?.email || ''}
          onClose={() => setSelected(null)}
        />
      )}
    </PageContainer>
  );
}
