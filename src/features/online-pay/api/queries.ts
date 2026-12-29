import { queryOptions } from '@tanstack/react-query';
import { getOnlineDeposits } from './service';
// The old endpoint returns a complete list; page changes reuse the same query.
export const onlineDepositQueries = {
  all: () => ['online-pay'] as const,
  list: () =>
    queryOptions({
      queryKey: [...onlineDepositQueries.all(), 'list'],
      queryFn: ({ signal }) => getOnlineDeposits(signal),
      staleTime: 60_000,
      refetchOnWindowFocus: false
    })
};
