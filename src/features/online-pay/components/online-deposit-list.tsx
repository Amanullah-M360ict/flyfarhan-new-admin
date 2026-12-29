'use client';
import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import PageContainer from '@/components/layout/page-container';
import { Button } from '@/components/ui/button';
import { ApiDataList } from '@/components/data-table/api-data-list';
import { useApiListState } from '@/components/data-table/use-api-list-state';
import { useAdmin } from '@/features/auth/hooks/use-admin';
import { onlineDepositQueries } from '../api/queries';
import type { OnlineDeposit } from '../api/types';
import { onlineDepositPage } from '../utils';
import { onlineDepositColumns } from './online-deposit-columns';
const emptyRecords: OnlineDeposit[] = [];
const defaults = {};
export function OnlineDepositList() {
  const { profile, profileQuery, status } = useAdmin();
  const canRead =
    profile?.permissions.permissions.some(
      (permission) =>
        permission.permission_name === 'Account & Deposits - Online Deposit' &&
        permission.read === 1
    ) === true;
  const state = useApiListState(defaults, {
    pageSizes: [15, 20, 30, 50, 100],
    defaultPageSize: 15
  });
  const query = useQuery({ ...onlineDepositQueries.list(), enabled: canRead });
  const rows = query.data?.data ?? emptyRecords;
  const page = useMemo(
    () => onlineDepositPage(rows, state.page, state.pageSize),
    [rows, state.page, state.pageSize]
  );
  const visibleQuery = {
    ...query,
    data: query.data ? { ...query.data, data: page.data, total: page.total } : undefined
  };
  const loading = status === 'loading' || profileQuery.isPending;
  return (
    <PageContainer
      pageTitle='Online deposits'
      pageDescription='Review online payments, gateway transactions and agency deposits.'
      isLoading={loading}
      access={loading || profileQuery.isError || canRead}
    >
      {profileQuery.isError ? (
        <Button
          type='button'
          size='sm'
          variant='outline'
          onClick={() => void profileQuery.refetch()}
        >
          Retry permissions
        </Button>
      ) : (
        <ApiDataList
          query={visibleQuery}
          state={state}
          columns={onlineDepositColumns}
          filterConfig={[]}
          pagination={{ page: page.page }}
          label='deposits'
          caption='Online deposits'
          emptyMessage='No online deposits found.'
        />
      )}
    </PageContainer>
  );
}
