import { z } from 'zod';

export const addGroupFareSchema = z
  .object({
    flight: z.object({
      id: z.number().optional(),
      type: z.enum(['ONE_WAY', 'ROUND_TRIP', 'MULTI_CITY']),
      return_date: z.string().optional(),
      vendor_total_cost: z.number().int().nonnegative('Vendor total cost must be non-negative'),
      adult_vendor_cost: z.number().int().nonnegative().optional(),
      child_vendor_cost: z.number().int().nonnegative().optional(),
      infant_vendor_cost: z.number().int().nonnegative().optional(),
      vendor: z.string().min(1, 'Vendor is required'),
      b2b_price: z.number().int().nonnegative(),
      b2c_price: z.number().int().nonnegative(),
      child_b2b_price: z.number().int().nonnegative().optional(),
      child_b2c_price: z.number().int().nonnegative().optional(),
      infant_b2b_price: z.number().int().nonnegative().optional(),
      infant_b2c_price: z.number().int().nonnegative().optional(),
      group_country: z
        .number()
        .min(1, 'Group country is required')
        .nonnegative('Group country must be a non-negative number'),
      total_seats: z.number().int().nonnegative(),
      max_child_seats: z.number().int().nonnegative().optional(),
      reserved_seats: z.number().int().nonnegative(),
      fare_class: z.string().min(1, 'Fare class is required'),
      baggage_weight: z.number().optional().nullable(),
      baggage_unit: z.string().optional().nullable(),
      hand_baggage_weight: z.number().optional().nullable(),
      hand_baggage_unit: z.string().optional().nullable(),
      is_meal_provided: z.string().optional().nullable(),
      auto_cancel_hours: z.number().optional().nullable(),
      agent_booking_hold_minutes: z.number().int().nonnegative().optional().nullable(),
      pnr: z.string().optional(),
      extra_description: z.string().optional()
    }),
    legs: z.array(
      z.object({
        segments: z.array(
          z.object({
            id: z.number().optional(),
            departure_airport_code: z.string().min(1, 'Departure airport is required'),
            arrival_airport_code: z.string().min(1, 'Arrival airport is required'),
            departure_date: z.string().min(1, 'Departure date is required'),
            departure_time: z.string().min(1, 'Departure time is required'),
            departure_time_zone: z.string().min(1, 'Departure time zone is required'),
            arrival_date: z.string().min(1, 'Arrival date is required'),
            arrival_time: z.string().min(1, 'Arrival time is required'),
            arrival_time_zone: z.string().min(1, 'Arrival time zone is required'),

            departure_city: z.string().optional(),
            arrival_city: z.string().optional(),
            departure_terminal_code: z.string().optional(),
            arrival_terminal_code: z.string().optional(),
            carrier_marketing_code: z.string().min(1, 'Carrier marketing is required'),
            carrier_operating_code: z.string().min(1, 'Carrier operating is required'),
            carrier_aircraft_code: z.string().optional(),
            carrier_aircraft_name: z.string().optional(),
            carrier_marketing_flight_number: z.string().optional(),
            carrier_operating_flight_number: z.string().optional()
          })
        )
      })
    )
  })
  .superRefine((data, ctx) => {
    if (data.flight.type === 'ROUND_TRIP' && !data.flight.return_date) {
      ctx.addIssue({
        code: 'custom',
        message: 'Return date is required for ROUND_TRIP type',
        path: ['flight', 'return_date']
      });
    }

    // Validate arrival date is not less than departure date for each segment
    data.legs.forEach((leg, legIndex) => {
      leg.segments.forEach((segment, segmentIndex) => {
        const departureDateTime = new Date(
          `${segment.departure_date}T${segment.departure_time}${segment.departure_time_zone}`
        );
        const arrivalDateTime = new Date(
          `${segment.arrival_date}T${segment.arrival_time}${segment.arrival_time_zone}`
        );

        if (arrivalDateTime < departureDateTime) {
          ctx.addIssue({
            code: 'custom',
            message: 'Arrival date and time must not be earlier than departure date and time',
            path: ['legs', legIndex, 'segments', segmentIndex, 'arrival_date']
          });
        }
      });
    });
  });
