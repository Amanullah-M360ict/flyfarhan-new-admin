'use client';
import { useQuery } from '@tanstack/react-query';
import PageContainer from '@/components/layout/page-container';
import { Button } from '@/components/ui/button';
import { ApiDataList } from '@/components/data-table/api-data-list';
import { useApiListState } from '@/components/data-table/use-api-list-state';
import { hotelQueries } from '../api/queries';
import { useHotelAccess } from '../hooks/use-hotel-access';
import { hotelColumns } from './hotel-columns';
import { hotelDefaults, hotelPageSizes } from './hotel-list-config';
export function HotelList() {
  const access = useHotelAccess(),
    state = useApiListState(hotelDefaults, { pageSizes: hotelPageSizes });
  const query = useQuery({
    ...hotelQueries.list({ page: state.page, limit: state.pageSize }),
    enabled: access.canRead
  });
  if (access.profileQuery.isError)
    return (
      <PageContainer>
        <Button onClick={() => void access.profileQuery.refetch()}>Retry permissions</Button>
      </PageContainer>
    );
  return (
    <PageContainer
      pageTitle='Hotel bookings'
      isLoading={access.profileQuery.isPending}
      access={access.profileQuery.isPending || access.canRead}
    >
      <ApiDataList
        query={query}
        state={state}
        columns={hotelColumns()}
        filterConfig={[]}
        label='bookings'
      />
    </PageContainer>
  );
}
