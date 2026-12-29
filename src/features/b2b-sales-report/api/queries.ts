import { queryOptions, keepPreviousData } from '@tanstack/react-query';
import { bookingKey, GetFlightAPIList } from '@/features/flight-booking/api/service';
import { getSalesReport } from './service';
import { buildSalesParams } from './list-params';
import type { SalesListParams, SalesReportKind, SalesReportResponse } from './types';
export const salesQueries = {
  all: () => ['b2b-sales-report'] as const,
  list: (filters: SalesListParams) =>
    queryOptions({
      queryKey: [...salesQueries.all(), 'list', buildSalesParams(filters).toString()],
      queryFn: ({ signal }) => getSalesReport(filters, signal),
      placeholderData: keepPreviousData,
      staleTime: 30_000,
      refetchOnWindowFocus: false
    }),
  report: <T>(
    filters: SalesListParams,
    kind: SalesReportKind,
    getReport: (filters: SalesListParams, signal?: AbortSignal) => Promise<SalesReportResponse<T>>
  ) =>
    queryOptions({
      queryKey: [...salesQueries.all(), kind, buildSalesParams(filters, false, kind).toString()],
      queryFn: ({ signal }) => getReport(filters, signal),
      placeholderData: keepPreviousData,
      staleTime: 30_000,
      refetchOnWindowFocus: false
    }),
  providers: () =>
    queryOptions({
      queryKey: [...bookingKey, 'providers'],
      queryFn: ({ signal }) => GetFlightAPIList(signal),
      staleTime: 300_000,
      refetchOnWindowFocus: false,
      retry: false
    })
};
