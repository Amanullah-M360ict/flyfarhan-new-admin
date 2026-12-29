'use client';

import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import PageContainer from '@/components/layout/page-container';
import { ApiDataList, type ApiListQuery } from '@/components/data-table/api-data-list';
import type { ApiDataColumn } from '@/components/data-table/api-data-table';
import { useApiListState } from '@/components/data-table/use-api-list-state';
import { Icons } from '@/components/icons';
import { useAdmin } from '@/features/auth/hooks/use-admin';
import { groupCountryQueries } from '../api/queries';
import type { GroupCountry } from '../api/types';
import { GroupCountryFormDialog } from './group-country-form-dialog';

const defaults = { q: '' };
const emptyCountries: GroupCountry[] = [];
const filters = [
  {
    key: 'q',
    type: 'search',
    label: 'Search by name',
    placeholder: 'Search group countries',
    debounceMs: 300
  }
] as const;

function renderStatus(country: GroupCountry) {
  return (
    <Badge variant={country.status ? 'default' : 'destructive'}>
      {country.status ? 'Active' : 'Inactive'}
    </Badge>
  );
}

function renderEditAction(country: GroupCountry, onEdit: (country: GroupCountry) => void) {
  return (
    <Button
      type='button'
      size='icon-sm'
      variant='ghost'
      aria-label={'Edit ' + country.name}
      onClick={() => onEdit(country)}
    >
      <Icons.edit className='size-4' />
    </Button>
  );
}

function formatCreatedAt(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '-' : date.toLocaleString();
}

export function GroupCountryList() {
  const { profile, profileQuery, status } = useAdmin();
  const permission = profile?.permissions.permissions.find(
    (item) => item.permission_name === 'Configuration - Group Country'
  );
  const canRead = permission?.read === 1;
  const canWrite = permission?.write === 1;
  const state = useApiListState(defaults, { pageSizes: [20, 50, 100] });
  const query = useQuery({ ...groupCountryQueries.list(), enabled: canRead });
  const [selected, setSelected] = useState<GroupCountry | 'create' | null>(null);
  const allCountries = query.data?.data ?? emptyCountries;
  const matchedCountries = useMemo(() => {
    const search = state.filters.q.trim().toLocaleLowerCase();
    return search
      ? allCountries.filter((country) => country.name.toLocaleLowerCase().includes(search))
      : allCountries;
  }, [allCountries, state.filters.q]);
  const pageCountries = matchedCountries.slice(state.skip, state.skip + state.pageSize);
  const listQuery: ApiListQuery<GroupCountry> = {
    ...query,
    data: query.data ? { data: pageCountries, total: matchedCountries.length } : undefined
  };
  const columns: ApiDataColumn<GroupCountry>[] = [
    { accessorKey: 'id', header: 'ID', width: 72 },
    { accessorKey: 'name', header: 'Name', minWidth: 180 },
    {
      accessorKey: 'created_at',
      header: 'Created at',
      minWidth: 160,
      cell: (country) => formatCreatedAt(country.created_at)
    },
    {
      accessorKey: 'status',
      header: 'Status',
      cell: renderStatus
    },
    { accessorKey: 'created_by', header: 'Created by', minWidth: 140 },
    ...(canWrite
      ? [
          {
            id: 'actions',
            header: 'Action',
            width: 76,
            cell: (country: GroupCountry) => renderEditAction(country, setSelected)
          }
        ]
      : [])
  ];
  const permissionLoading = status === 'loading' || profileQuery.isPending;

  if (profileQuery.isError) {
    return (
      <PageContainer pageTitle='Group Countries' pageDescription='Manage group fare countries'>
        <div className='flex items-center gap-2 text-sm text-muted-foreground'>
          <span>Unable to load permissions.</span>
          <Button size='sm' variant='outline' onClick={() => void profileQuery.refetch()}>
            Retry permissions
          </Button>
        </div>
      </PageContainer>
    );
  }

  return (
    <PageContainer
      pageTitle='Group Countries'
      pageDescription='Manage group fare countries'
      isLoading={permissionLoading}
      access={permissionLoading || canRead}
      pageHeaderAction={
        canWrite ? (
          <Button size='sm' onClick={() => setSelected('create')}>
            <Icons.add className='size-4' />
            Add group country
          </Button>
        ) : undefined
      }
    >
      <ApiDataList
        query={listQuery}
        state={state}
        columns={columns}
        filterConfig={filters}
        caption='Group countries'
        label='countries'
      />
      {selected && canWrite && (
        <GroupCountryFormDialog
          key={selected === 'create' ? 'create-country' : selected.id}
          country={selected === 'create' ? undefined : selected}
          onClose={() => setSelected(null)}
        />
      )}
    </PageContainer>
  );
}
