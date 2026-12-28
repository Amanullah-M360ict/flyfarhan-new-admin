'use client';
import { useState } from 'react';
import { useIsMutating, useQuery } from '@tanstack/react-query';
import PageContainer from '@/components/layout/page-container';
import { Button } from '@/components/ui/button';
import { Icons } from '@/components/icons';
import { ApiDataList } from '@/components/data-table/api-data-list';
import { useApiListState } from '@/components/data-table/use-api-list-state';
import { useBookingHoldAccess } from '../hooks/use-booking-hold-access';
import { useHoldClock } from '../hooks/use-hold-clock';
import { bookingHoldsQuery } from '../api/queries';
import type { BookingHoldFilters, TBookingHold } from '../api/booking-hold-types';
import { holdColumns } from './hold-columns';
import { holdFilterDefaults, holdFilters } from './hold-list-config';
import { HoldModals } from './hold-modals';
export function HoldList() {
  const access = useBookingHoldAccess(),
    state = useApiListState(holdFilterDefaults);
  const filters: BookingHoldFilters = {
    ...state.filters,
    page: state.page,
    limit: state.pageSize,
    status: ['all', 'active', 'inactive', 'expired'].includes(state.filters.status)
      ? (state.filters.status as BookingHoldFilters['status'])
      : 'all'
  };
  const query = useQuery({ ...bookingHoldsQuery(filters), enabled: access.canRead });
  const [target, setTarget] = useState<TBookingHold | null>(null),
    [create, setCreate] = useState(false);
  const createPending = useIsMutating({ mutationKey: ['group-fare', 'holds', 'create'] }) > 0;
  const disablePending = useIsMutating({ mutationKey: ['group-fare', 'holds', 'update'] }) > 0;
  const now = useHoldClock(query.data?.data, filters.status, query.refetch);
  const columns = holdColumns({
    canWrite: access.canWrite,
    busy: query.isFetching,
    disablePending,
    now,
    onDisable: setTarget
  });
  return (
    <PageContainer
      pageTitle='Group Fare Booking Hold'
      pageDescription='Manage holds placed on group fares by agencies.'
      isLoading={access.loading}
      access={access.loading || access.canRead}
      pageHeaderAction={
        access.canWrite ? (
          <Button disabled={createPending} onClick={() => setCreate(true)}>
            <Icons.add className='size-4' />
            New hold
          </Button>
        ) : undefined
      }
    >
      <ApiDataList
        query={query}
        state={state}
        columns={columns}
        filterConfig={holdFilters}
        label='holds'
        caption='Booking holds'
      />
      {access.canWrite && (
        <HoldModals
          creating={create}
          target={target}
          createPending={createPending}
          disablePending={disablePending}
          onCloseCreate={() => setCreate(false)}
          onCloseDisable={() => setTarget(null)}
        />
      )}
    </PageContainer>
  );
}
