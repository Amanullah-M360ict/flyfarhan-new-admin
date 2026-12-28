'use client';
import Link from 'next/link';
import { useQuery, keepPreviousData } from '@tanstack/react-query';
import { useAdmin } from '@/features/auth/hooks/use-admin';
import PageContainer from '@/components/layout/page-container';
import { Button } from '@/components/ui/button';
import { ApiDataList } from '@/components/data-table/api-data-list';
import { useApiListState } from '@/components/data-table/use-api-list-state';
import { GetFailedB2BFlightBookings } from '../../api/service';
import { failedColumns } from './failed-columns';
import { failedFilterDefaults, failedFilters } from './failed-list-config';
export default function FailedBookingsPage() {
  const { profile, profileQuery } = useAdmin();
  const allowed =
    profile?.permissions.permissions.find((p) => p.permission_name === 'B2B - Flight Booking')
      ?.read === 1;
  const state = useApiListState(failedFilterDefaults, { pageSizes: [20, 50, 100] });
  const filters = { ...state.filters, page: state.page, limit: state.pageSize };
  const query = useQuery({
    queryKey: ['b2b-flight-booking', 'failed-list', filters],
    queryFn: ({ signal }) => GetFailedB2BFlightBookings(filters, signal),
    enabled: allowed,
    placeholderData: keepPreviousData
  });
  return (
    <PageContainer
      pageTitle='Failed B2B Flight Bookings'
      pageDescription='Review provider failures and recover bookings'
      isLoading={profileQuery.isPending}
      access={profileQuery.isPending || allowed}
      pageHeaderAction={
        <Button
          variant='outline'
          size='sm'
          render={<Link aria-label='Open page' href='/dashboard/flight-booking' />}
        >
          Back to bookings
        </Button>
      }
    >
      <ApiDataList
        query={query}
        state={state}
        columns={failedColumns(query.dataUpdatedAt)}
        filterConfig={failedFilters}
        filtersApplyMode='submit'
        label='attempts'
        emptyMessage='No failed bookings match these filters.'
      />
    </PageContainer>
  );
}
