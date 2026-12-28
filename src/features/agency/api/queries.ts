import { queryOptions } from '@tanstack/react-query';
import { agencyKey, agencyRequest, buildAgencyListParams } from './service';
import type { AgencyListParams, IAgency } from './types';
export const agencyListQuery = (filters: AgencyListParams, canList: boolean) => {
  const params = buildAgencyListParams(filters, canList);
  return queryOptions({
    queryKey: [...agencyKey, 'list', params.toString()],
    queryFn: ({ signal }) => agencyRequest<IAgency[]>('?' + params, { signal }),
    staleTime: 30_000
  });
};
