'use client';
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import PageContainer from '@/components/layout/page-container';
import { Button } from '@/components/ui/button';
import { Icons } from '@/components/icons';
import { ApiDataList } from '@/components/data-table/api-data-list';
import { useApiListState } from '@/components/data-table/use-api-list-state';
import { useAdmin } from '@/features/auth/hooks/use-admin';
import { overdraftQueries } from '../api/queries';
import type { Overdraft } from '../api/types';
import { overdraftMoney } from '../utils';
import { OverdraftForm } from './overdraft-form';
import { overdraftColumns } from './overdraft-columns';
import { overdraftDefaults, overdraftFilters, overdraftPageSizes } from './overdraft-list-config';
export function OverdraftPage() {
  const { profile, profileQuery } = useAdmin(),
    state = useApiListState(overdraftDefaults, { pageSizes: overdraftPageSizes });
  const permission = profile?.permissions.permissions.find(
    (p) => p.permission_name === 'B2B - Agency Overdrafts'
  );
  const [selected, setSelected] = useState<Overdraft | 'create' | null>(null),
    [mountedAt] = useState(() => Date.now());
  const validRange =
    !state.filters.from_date ||
    !state.filters.to_date ||
    state.filters.from_date <= state.filters.to_date;
  const query = useQuery({
    ...overdraftQueries.list({ ...state.filters, page: state.page, limit: state.pageSize }),
    enabled: permission?.read === 1 && validRange
  });
  if (profileQuery.isError)
    return (
      <PageContainer>
        <Button onClick={() => void profileQuery.refetch()}>Retry permissions</Button>
      </PageContainer>
    );
  return (
    <PageContainer
      pageTitle='Agency overdrafts'
      isLoading={profileQuery.isPending}
      access={profileQuery.isPending || permission?.read === 1}
      pageHeaderAction={
        permission?.write === 1 ? (
          <Button size='sm' onClick={() => setSelected('create')}>
            <Icons.add className='size-4' />
            Add overdraft
          </Button>
        ) : undefined
      }
    >
      <p className='mb-3 rounded-lg border bg-primary/5 p-3 text-sm'>
        Active overdraft amount: {overdraftMoney(query.data?.totalActiveOverdraftAmount)}
      </p>
      <ApiDataList
        query={query}
        state={state}
        columns={overdraftColumns({
          canWrite: permission?.write === 1,
          now: Math.max(mountedAt, query.dataUpdatedAt),
          onEdit: setSelected
        })}
        filterConfig={overdraftFilters(state.filters)}
        enabled={validRange}
        disabledMessage='From date must not be after to date.'
        label='overdrafts'
      />
      {selected && permission?.write === 1 && (
        <OverdraftForm
          key={selected === 'create' ? 'create' : selected.id}
          data={selected === 'create' ? undefined : selected}
          email={profile?.email || ''}
          onClose={() => setSelected(null)}
        />
      )}
    </PageContainer>
  );
}
