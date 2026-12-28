'use client';
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import PageContainer from '@/components/layout/page-container';
import { Button } from '@/components/ui/button';
import { ApiDataList } from '@/components/data-table/api-data-list';
import { useApiListState } from '@/components/data-table/use-api-list-state';
import { useB2cAccess } from '../hooks/use-b2c-access';
import { b2cQueries } from '../api/queries';
import { BookingAction } from './booking-actions';
import { b2cBookingColumns } from './booking-columns';
import { b2cBookingDefaults, b2cBookingFilters, b2cPageSizes } from './booking-list-config';
export function B2cBookingList() {
  const access = useB2cAccess(),
    state = useApiListState(b2cBookingDefaults, { pageSizes: b2cPageSizes });
  const [assignment, setAssignment] = useState<number | null>(null);
  const query = useQuery({
    ...b2cQueries.list({
      page: state.page,
      limit: state.pageSize,
      q: state.filters.q,
      status: state.filters.reputation,
      airline: state.filters.status
    }),
    enabled: access.canRead
  });
  const airlines = [
    ...new Set(
      [
        state.filters.status,
        ...(query.data?.data ?? []).flatMap((row) =>
          (row.segments ?? []).map((segment) => segment.airline)
        )
      ].filter(Boolean)
    )
  ];
  if (access.profileQuery.isError)
    return (
      <PageContainer>
        <Button onClick={() => void access.profileQuery.refetch()}>Retry permissions</Button>
      </PageContainer>
    );
  return (
    <PageContainer
      pageTitle='B2C flight bookings'
      isLoading={access.profileQuery.isPending}
      access={access.profileQuery.isPending || access.canRead}
    >
      <ApiDataList
        query={query}
        state={state}
        columns={b2cBookingColumns({
          isFetching: query.isFetching,
          canWrite: access.canWrite,
          onAssign: setAssignment
        })}
        filterConfig={b2cBookingFilters(airlines)}
        getRowId={(row) => row.booking_id}
        label='bookings'
      />
      {assignment && access.canWrite && (
        <BookingAction id={assignment} action='assign' onClose={() => setAssignment(null)} />
      )}
    </PageContainer>
  );
}
