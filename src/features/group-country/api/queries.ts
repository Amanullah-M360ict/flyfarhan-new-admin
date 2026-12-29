import { mutationOptions, queryOptions } from '@tanstack/react-query';
import {
  createGroupCountry,
  getGroupCountries,
  updateGroupCountry
} from './service';
import type { GroupCountryPayload } from './types';

export const groupCountryQueries = {
  all: () => ['group-country'] as const,
  list: () =>
    queryOptions({
      queryKey: [...groupCountryQueries.all(), 'list'] as const,
      queryFn: ({ signal }) => getGroupCountries(signal),
      staleTime: 30_000,
      refetchOnWindowFocus: false
    })
};

export const groupCountryMutations = {
  save: () =>
    mutationOptions({
      mutationFn: ({ id, payload }: { id?: number; payload: GroupCountryPayload }) =>
        id ? updateGroupCountry(id, payload) : createGroupCountry(payload)
    })
};