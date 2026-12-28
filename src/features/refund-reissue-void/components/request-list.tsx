'use client';
import { useQuery } from '@tanstack/react-query';
import PageContainer from '@/components/layout/page-container';
import { Button } from '@/components/ui/button';
import { ApiDataList } from '@/components/data-table/api-data-list';
import { useApiListState } from '@/components/data-table/use-api-list-state';
import { useAdmin } from '@/features/auth/hooks/use-admin';
import { requestApi, requestKey } from '../api/service';
import type { TRefundReissue } from '../api/types';
import { airlineStatusLabels } from '../external-status';
import { requestColumns } from './request-columns';
import { requestDefaults, requestFilters } from './request-list-config';
export function RequestList() {
  const { profile, profileQuery } = useAdmin(),
    state = useApiListState(requestDefaults, { pageSizes: [20] });
  const permission = profile?.permissions.permissions.find(
    (p) => p.permission_name === 'B2B - Refund Reissue Void'
  );
  const query = useQuery({
    queryKey: [...requestKey, 'list', state.filters, state.page, state.pageSize],
    enabled: permission?.read === 1,
    queryFn: ({ signal }) => {
      const params = new URLSearchParams({
        skip: String(state.skip),
        limit: String(state.pageSize)
      });
      for (const [from, to] of [
        ['q', 'filter'],
        ['type', 'request_type'],
        ['status', 'status'],
        ['flightAPIID', 'id']
      ] as const)
        if (state.filters[from]) params.set(to, state.filters[from]);
      const airline = state.filters.airlineStatus;
      if (airline === 'missing' || airline === 'recorded')
        params.set('external_status_missing', String(airline === 'missing'));
      else
        airline
          .split('.')
          .filter((value) => value in airlineStatusLabels)
          .forEach((value) => params.append('external_status', value));
      return requestApi<TRefundReissue[]>('?' + params, { signal });
    }
  });
  return (
    <PageContainer
      pageTitle='Refund, Reissue & Void'
      pageDescription='Manage agency flight change requests.'
      isLoading={profileQuery.isPending}
      access={profileQuery.isPending || profileQuery.isError || permission?.read === 1}
    >
      {profileQuery.isError ? (
        <Button onClick={() => void profileQuery.refetch()}>Retry permissions</Button>
      ) : (
        <ApiDataList
          query={query}
          state={state}
          columns={requestColumns()}
          filterConfig={requestFilters}
          label='requests'
        />
      )}
    </PageContainer>
  );
}
