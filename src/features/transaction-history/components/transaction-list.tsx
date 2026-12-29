'use client';
import { useQuery } from '@tanstack/react-query';
import PageContainer from '@/components/layout/page-container';
import { Button } from '@/components/ui/button';
import { ApiDataList } from '@/components/data-table/api-data-list';
import { useApiListState } from '@/components/data-table/use-api-list-state';
import { useAdmin } from '@/features/auth/hooks/use-admin';
import { transactionQueries } from '../api/queries';
import { transactionDefaults } from '../api/list-params';
import { transactionColumns } from './transaction-columns';
import { transactionFilters } from './transaction-list-config';
export function TransactionList() {
  const { profile, profileQuery, status } = useAdmin();
  const canRead =
    profile?.permissions.permissions.some(
      (p) => p.permission_name === 'Ledger - Agency Ledger' && p.read === 1
    ) === true;
  const state = useApiListState(transactionDefaults, {
    pageSizes: [15, 20, 30, 50, 100],
    defaultPageSize: 15
  });
  const query = useQuery({
    ...transactionQueries.list({ ...state.filters, skip: state.skip, limit: state.pageSize }),
    enabled: canRead
  });
  const loading = status === 'loading' || profileQuery.isPending;
  return (
    <PageContainer
      pageTitle='Agency ledger'
      pageDescription='Agency credit and debit transaction history.'
      isLoading={loading}
      access={loading || profileQuery.isError || canRead}
    >
      {profileQuery.isError ? (
        <Button variant='outline' size='sm' onClick={() => void profileQuery.refetch()}>
          Retry permissions
        </Button>
      ) : canRead ? (
        <ApiDataList
          query={query}
          state={state}
          columns={transactionColumns}
          filterConfig={transactionFilters}
          getRowId={(row) => row.id}
          caption='Agency transaction history'
          label='transactions'
          emptyMessage='No transactions match these filters.'
          rowClassName={(row) =>
            row.type === 'credit'
              ? 'bg-success/5 hover:bg-success/10'
              : row.type === 'debit'
                ? 'bg-destructive/5 hover:bg-destructive/10'
                : undefined
          }
        />
      ) : null}
    </PageContainer>
  );
}
