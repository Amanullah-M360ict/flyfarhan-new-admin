import { mutationOptions, queryOptions } from '@tanstack/react-query';
import { createGroupFlight, getGroupFlights, updateGroupFlight } from './service';
import type { GroupFlightPayload } from './types';

export const groupFlightsQueries = {
  all: () => ['group-flights'] as const,
  list: () =>
    queryOptions({
      queryKey: [...groupFlightsQueries.all(), 'list'] as const,
      queryFn: ({ signal }) => getGroupFlights(signal),
      staleTime: 30_000,
      refetchOnWindowFocus: false
    })
};

export const groupFlightsMutations = {
  save: () =>
    mutationOptions({
      mutationFn: ({ id, payload }: { id?: number; payload: GroupFlightPayload }) =>
        id ? updateGroupFlight(id, payload) : createGroupFlight(payload)
    })
};
