'use client';
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import PageContainer from '@/components/layout/page-container';
import { Button } from '@/components/ui/button';
import { Icons } from '@/components/icons';
import { ApiDataList } from '@/components/data-table/api-data-list';
import { useApiListState } from '@/components/data-table/use-api-list-state';
import { useAdmin } from '@/features/auth/hooks/use-admin';
import { accountsQueries } from '../api/queries';
import type { Account } from '../api/types';
import { accountDefaults, accountFilters } from './accounts-list-config';
import { accountColumns } from './account-columns';
import { AccountFormDialog } from './account-form-dialog';
export function AccountsList() {
  const { profile, profileQuery, status } = useAdmin();
  const permission = profile?.permissions.permissions.find(
    (item) => item.permission_name === 'Account & Deposits - Accounts'
  );
  const canRead = permission?.read === 1,
    canWrite = permission?.write === 1;
  const state = useApiListState(accountDefaults, {
    pageSizes: [15, 20, 30, 50, 100],
    defaultPageSize: 15
  });
  const query = useQuery({
    ...accountsQueries.list({ ...state.filters, skip: state.skip, limit: state.pageSize }),
    enabled: canRead
  });
  const [selected, setSelected] = useState<Account | 'create' | null>(null);
  const loading = status === 'loading' || profileQuery.isPending;
  return (
    <PageContainer
      pageTitle='Accounts'
      pageDescription='Manage bank, cash and mobile banking accounts.'
      isLoading={loading}
      access={loading || profileQuery.isError || canRead}
      pageHeaderAction={
        canRead && canWrite ? (
          <Button size='sm' onClick={() => setSelected('create')}>
            <Icons.add className='size-3.5' />
            Add account
          </Button>
        ) : undefined
      }
    >
      {profileQuery.isError ? (
        <Button size='sm' variant='outline' onClick={() => void profileQuery.refetch()}>
          Retry permissions
        </Button>
      ) : (
        <ApiDataList
          query={query}
          state={state}
          columns={accountColumns({
            canWrite,
            onEdit: setSelected,
            disabled: query.isPlaceholderData
          })}
          filterConfig={accountFilters}
          caption='Accounts'
          label='accounts'
        />
      )}
      {canRead && canWrite && selected && (
        <AccountFormDialog
          key={selected === 'create' ? 'create' : selected.id}
          account={selected === 'create' ? undefined : selected}
          onClose={() => setSelected(null)}
        />
      )}
    </PageContainer>
  );
}
