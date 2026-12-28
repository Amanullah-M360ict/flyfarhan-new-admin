'use client';
import { lazy, Suspense, useState } from 'react';
import { useQuery, keepPreviousData } from '@tanstack/react-query';
import PageContainer from '@/components/layout/page-container';
import { ApiDataList } from '@/components/data-table/api-data-list';
import { useApiListState } from '@/components/data-table/use-api-list-state';
import { useAllBookingsAccess } from '../hooks/use-all-bookings-access';
import { allGroupBookingsQuery } from '../api/queries';
import { groupBookingStatuses } from '../booking-format';
import { allBookingsColumns } from './all-bookings-columns';
import { allBookingsDefaults, allBookingsFilters } from './all-bookings-config';
import { BookingPassengersTable } from './booking-passengers-table';
const BookingDetailsSheet = lazy(() => import('./booking-details-sheet'));
export function AllBookingsList() {
  const access = useAllBookingsAccess(),
    state = useApiListState(allBookingsDefaults);
  const filters = {
    ...state.filters,
    page: state.page,
    limit: state.pageSize,
    status: groupBookingStatuses.some((option) => option.value === state.filters.status)
      ? state.filters.status
      : 'all'
  };
  const query = useQuery({
    ...allGroupBookingsQuery(filters),
    enabled: access.canRead,
    placeholderData: keepPreviousData
  });
  const [expanded, setExpanded] = useState<number[]>([]),
    [selected, setSelected] = useState<number | null>(null);
  const columns = allBookingsColumns({ expanded, setExpanded, onView: setSelected });
  return (
    <PageContainer
      pageTitle='Group Fare All Bookings'
      pageDescription='View and manage group fare bookings across all agencies.'
      isLoading={access.loading}
      access={access.loading || access.canRead}
    >
      <ApiDataList
        query={query}
        state={state}
        columns={columns}
        filterConfig={allBookingsFilters}
        label='bookings'
        caption='All group fare bookings'
        isExpanded={(booking) => expanded.includes(booking.id)}
        renderExpandedRow={(booking) => <BookingPassengersTable passengers={booking.pax ?? []} />}
      />
      {selected !== null && (
        <Suspense
          fallback={
            <div
              role='status'
              className='fixed right-4 bottom-4 rounded-lg border bg-popover p-3 text-sm shadow'
            >
              Opening booking details...
            </div>
          }
        >
          <BookingDetailsSheet
            key={selected}
            id={selected}
            canWrite={access.canWrite}
            onClose={() => setSelected(null)}
          />
        </Suspense>
      )}
    </PageContainer>
  );
}
