'use client';
import Link from 'next/link';
import { useQuery, keepPreviousData } from '@tanstack/react-query';
import PageContainer from '@/components/layout/page-container';
import { Button } from '@/components/ui/button';
import { Icons } from '@/components/icons';
import { ApiDataList } from '@/components/data-table/api-data-list';
import { useApiListState } from '@/components/data-table/use-api-list-state';
import { useAdmin } from '@/features/auth/hooks/use-admin';
import { bookingKey, GetB2BFlightBookingList, GetFlightAPIList } from '../api/service';
import { bookingColumns } from './booking-columns';
import { bookingDefaults, bookingFilters, bookingPageSizes } from './booking-list-config';
export function BookingList() {
  const { profile, profileQuery } = useAdmin(),
    state = useApiListState(bookingDefaults, { pageSizes: bookingPageSizes });
  const permission = profile?.permissions.permissions.find(
    (p) => p.permission_name === 'B2B - Flight Booking'
  );
  const filters = { ...state.filters, page: state.page, limit: state.pageSize };
  const query = useQuery({
    queryKey: [...bookingKey, 'list', filters],
    queryFn: ({ signal }) => GetB2BFlightBookingList(filters, signal),
    enabled: permission?.read === 1,
    placeholderData: keepPreviousData
  });
  const providers = useQuery({
    queryKey: [...bookingKey, 'providers'],
    queryFn: ({ signal }) => GetFlightAPIList(signal),
    enabled: permission?.read === 1,
    staleTime: 300_000
  });
  const airlines = [
    ...new Map(
      (query.data?.data ?? []).flatMap((row) =>
        (row.segments ?? []).map((segment) => [segment.airline_code, segment.airline] as const)
      )
    ).entries()
  ].map(([value, label]) => ({ value, label }));
  if (profileQuery.isError)
    return (
      <PageContainer>
        <Button onClick={() => void profileQuery.refetch()}>Retry permissions</Button>
      </PageContainer>
    );
  return (
    <PageContainer
      pageTitle='B2B Flight Bookings'
      pageDescription='Manage flight bookings and agency tickets.'
      isLoading={profileQuery.isPending}
      access={profileQuery.isPending || permission?.read === 1}
      pageHeaderAction={
        <>
          <Button
            size='sm'
            variant='outline'
            render={<Link aria-label='Open page' href='/dashboard/flight-booking/failed' />}
          >
            Failed bookings
          </Button>
          {permission?.write === 1 && (
            <Button
              size='sm'
              render={
                <Link aria-label='Open page' href='/dashboard/flight-booking/manual-booking' />
              }
            >
              <Icons.add className='size-4' />
              Add manual booking
            </Button>
          )}
        </>
      }
    >
      <ApiDataList
        query={query}
        state={state}
        columns={bookingColumns({ canWrite: permission?.write === 1 })}
        filtersLayout='wrap'
        filterConfig={bookingFilters(airlines, providers.data?.data ?? [])}
        getRowId={(row) => row.booking_id}
        label='bookings'
      />
    </PageContainer>
  );
}
