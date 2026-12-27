import { queryOptions } from '@tanstack/react-query';
import { getAgencyBalances, getAgencyRequests, getDashboard } from './service';

export const dashboardQuery = (email: string) =>
  queryOptions({
    queryKey: ['overview', email, 'dashboard'],
    queryFn: ({ signal }) => getDashboard(signal),
    staleTime: 60_000,
    retry: false,
    refetchOnWindowFocus: false
  });

export const agencyRequestsQuery = (email: string) =>
  queryOptions({
    queryKey: ['overview', email, 'agency-requests'],
    queryFn: ({ signal }) => getAgencyRequests(signal),
    staleTime: 60_000,
    retry: false,
    refetchOnWindowFocus: false
  });

export const agencyBalancesQuery = (email: string) =>
  queryOptions({
    queryKey: ['overview', email, 'agency-balances'],
    queryFn: ({ signal }) => getAgencyBalances(signal),
    staleTime: 60_000,
    retry: false,
    refetchOnWindowFocus: false
  });
