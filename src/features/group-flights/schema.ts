import { z } from 'zod';

const timePattern = /^(?:[01]\d|2[0-3]):[0-5]\d(?::[0-5]\d)?$/;

export const groupFlightSchema = z.object({
  origin: z.string().trim().min(1, 'Origin is required'),
  destination: z.string().trim().min(1, 'Destination is required'),
  carrier: z.string().trim().min(1, 'Carrier is required'),
  group_country: z.string().regex(/^[1-9]\d*$/, 'Choose a group country'),
  flight_number: z.string().trim().min(1, 'Flight number is required'),
  departure_time: z.string().regex(timePattern, 'Enter a valid departure time'),
  departure_time_zone: z.string().trim().min(1, 'Departure time zone is required'),
  arrival_time: z.string().regex(timePattern, 'Enter a valid arrival time'),
  arrival_time_zone: z.string().trim().min(1, 'Arrival time zone is required')
});

export type GroupFlightFormValues = z.infer<typeof groupFlightSchema>;
