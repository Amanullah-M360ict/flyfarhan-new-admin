'use client';
import { useQuery, keepPreviousData } from '@tanstack/react-query';
import PageContainer from '@/components/layout/page-container';
import { Button } from '@/components/ui/button';
import { ApiDataList } from '@/components/data-table/api-data-list';
import { useApiListState } from '@/components/data-table/use-api-list-state';
import { useAdmin } from '@/features/auth/hooks/use-admin';
import { getInvoices, invoiceKey } from '../api/service';
import { invoiceColumns } from './invoice-columns';
import { invoiceDefaults, invoiceFilters } from './invoice-list-config';
export function InvoiceList() {
  const { profile, profileQuery } = useAdmin(),
    state = useApiListState(invoiceDefaults, { pageSizes: [10, 20, 50, 100] });
  const permission = profile?.permissions.permissions.find(
    (p) => p.permission_name === 'B2B - Agency Invoice'
  );
  const filters = {
    page: state.page,
    limit: state.pageSize,
    due: ['true', 'false'].includes(state.filters.status) ? state.filters.status : '',
    agency_id: state.filters.flightAPIID
  };
  const query = useQuery({
    queryKey: [...invoiceKey, 'list', filters],
    queryFn: ({ signal }) => getInvoices(filters, signal),
    enabled: permission?.read === 1,
    placeholderData: keepPreviousData
  });
  return (
    <PageContainer
      pageTitle='Agency Invoice'
      pageDescription='Manage agency invoices and due payments.'
      isLoading={profileQuery.isPending}
      access={profileQuery.isPending || profileQuery.isError || permission?.read === 1}
    >
      {profileQuery.isError ? (
        <Button onClick={() => void profileQuery.refetch()}>Retry permissions</Button>
      ) : (
        <ApiDataList
          query={query}
          state={state}
          columns={invoiceColumns({ canWrite: permission?.write === 1 })}
          filterConfig={invoiceFilters}
          label='invoices'
        />
      )}
    </PageContainer>
  );
}
