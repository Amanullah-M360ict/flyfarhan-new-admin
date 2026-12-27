import { queryOptions } from '@tanstack/react-query';
import { getAdminProfile } from './service';

export const adminProfileQuery = (email: string) =>
  queryOptions({
    queryKey: ['farhan-admin-profile', email],
    queryFn: getAdminProfile,
    staleTime: 60_000,
    retry: false
  });
