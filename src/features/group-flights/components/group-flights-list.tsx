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
import { groupFlightsQueries } from '../api/queries';
import type { GroupFlight } from '../api/types';
import { GroupFlightFormDialog } from './group-flight-form-dialog';

const defaults = { q: '' };
const emptyFlights: GroupFlight[] = [];
const filters = [
  {
    key: 'q',
    type: 'search',
    label: 'Search by flight number',
    placeholder: 'Search flight numbers',
    debounceMs: 300
  }
] as const;

function formatCreatedAt(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '-' : date.toLocaleString();
}

function formatTime(time: string, zone: string) {
  return [time, zone].filter(Boolean).join(' ') || '-';
}

function renderStatus(flight: GroupFlight) {
  return (
    <Badge variant={flight.status ? 'default' : 'destructive'}>
      {flight.status ? 'Active' : 'Inactive'}
    </Badge>
  );
}

function renderEditAction(flight: GroupFlight, onEdit: (flight: GroupFlight) => void) {
  return (
    <Button
      type='button'
      size='icon-sm'
      variant='ghost'
      aria-label={'Edit flight ' + flight.flight_number}
      onClick={() => onEdit(flight)}
    >
      <Icons.edit className='size-4' />
    </Button>
  );
}

export function GroupFlightsList() {
  const { profile, profileQuery, status } = useAdmin();
  const permission = profile?.permissions.permissions.find(
    (item) => item.permission_name === 'Group Fare - Group Fare Setting'
  );
  const canRead = permission?.read === 1;
  const canWrite = permission?.write === 1;
  const state = useApiListState(defaults, { pageSizes: [20, 50, 100] });
  const query = useQuery({ ...groupFlightsQueries.list(), enabled: canRead });
  const [selected, setSelected] = useState<GroupFlight | 'create' | null>(null);
  const allFlights = query.data?.data ?? emptyFlights;
  const matchingFlights = useMemo(() => {
    const search = state.filters.q.trim().toLocaleLowerCase();
    return search
      ? allFlights.filter((flight) => flight.flight_number.toLocaleLowerCase().includes(search))
      : allFlights;
  }, [allFlights, state.filters.q]);
  const pageFlights = matchingFlights.slice(state.skip, state.skip + state.pageSize);
  const listQuery: ApiListQuery<GroupFlight> = {
    ...query,
    data: query.data ? { data: pageFlights, total: matchingFlights.length } : undefined
  };
  const columns = useMemo<ApiDataColumn<GroupFlight>[]>(
    () => [
      { accessorKey: 'id', header: 'ID', width: 72 },
      { accessorKey: 'group_country_name', header: 'Group country', minWidth: 150 },
      { accessorKey: 'origin', header: 'Origin', width: 90 },
      { accessorKey: 'destination', header: 'Destination', width: 110 },
      { accessorKey: 'carrier', header: 'Carrier', width: 100 },
      { accessorKey: 'flight_number', header: 'Flight number', minWidth: 125 },
      {
        id: 'departure-time',
        header: 'Departure time',
        minWidth: 145,
        cell: (flight) => formatTime(flight.departure_time, flight.departure_time_zone)
      },
      {
        id: 'arrival-time',
        header: 'Arrival time',
        minWidth: 145,
        cell: (flight) => formatTime(flight.arrival_time, flight.arrival_time_zone)
      },
      {
        accessorKey: 'created_at',
        header: 'Created at',
        minWidth: 160,
        cell: (flight) => formatCreatedAt(flight.created_at)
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
              cell: (flight: GroupFlight) => renderEditAction(flight, setSelected)
            }
          ]
        : [])
    ],
    [canWrite]
  );
  const permissionLoading = status === 'loading' || profileQuery.isPending;

  if (profileQuery.isError) {
    return (
      <PageContainer pageTitle='Group Flights' pageDescription='Manage group fare flights'>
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
      pageTitle={`Group Flights (${matchingFlights.length})`}
      pageDescription='Manage saved group fare flights'
      isLoading={permissionLoading}
      access={permissionLoading || canRead}
      pageHeaderAction={
        canWrite ? (
          <Button size='sm' onClick={() => setSelected('create')}>
            <Icons.add className='size-4' />
            Add group flight
          </Button>
        ) : undefined
      }
    >
      <ApiDataList
        query={listQuery}
        state={state}
        columns={columns}
        filterConfig={filters}
        caption='Group flights'
        label='flights'
        enabled={canRead}
      />
      {selected && canWrite && (
        <GroupFlightFormDialog
          key={selected === 'create' ? 'create-flight' : selected.id}
          flight={selected === 'create' ? undefined : selected}
          onClose={() => setSelected(null)}
        />
      )}
    </PageContainer>
  );
}
