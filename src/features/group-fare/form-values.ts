import { flightDefaults, segmentDefaults } from './defaults';
import type { FareDetail, FareFormValues } from './api/types';
function timestampParts(value: string) {
  const match = value.match(
    /^(\d{4}-\d{2}-\d{2})[T ](\d{2}:\d{2}(?::\d{2})?)(?:\.\d+)?(Z|[+-]\d{2}:\d{2})?$/
  );
  return {
    date: match?.[1] ?? '',
    time: match?.[2] ?? '',
    zone: match?.[3] === 'Z' ? '+00:00' : (match?.[3] ?? '')
  };
}
export function buildFareDefaults(data: FareDetail): FareFormValues {
  const flight = { ...flightDefaults };
  for (const key of Object.keys(flight))
    if (data[key] !== undefined && data[key] !== null) flight[key] = String(data[key]);
  flight.return_date = flight.return_date?.slice(0, 10) || '';
  return {
    flight,
    legs: (data.legs ?? []).map((leg, li) => ({
      key: 'leg-' + (leg.id ?? li),
      segments: (leg.segments ?? []).map((segment, si) => {
        const departure = timestampParts(segment.departure_timestamp),
          arrival = timestampParts(segment.arrival_timestamp);
        const result: Record<string, string> = {
          ...segmentDefaults,
          key: 'segment-' + (segment.id ?? si)
        };
        for (const key of Object.keys(segmentDefaults))
          if (segment[key] !== undefined && segment[key] !== null)
            result[key] = String(segment[key]);
        if (segment.id) result.id = String(segment.id);
        return {
          ...result,
          departure_date: departure.date,
          departure_time: departure.time,
          departure_time_zone: departure.zone,
          arrival_date: arrival.date,
          arrival_time: arrival.time,
          arrival_time_zone: arrival.zone
        };
      })
    }))
  };
}
