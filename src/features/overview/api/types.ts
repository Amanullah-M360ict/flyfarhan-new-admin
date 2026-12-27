import * as z from 'zod';

const numeric = z
  .unknown()
  .optional()
  .transform((value): number | null => {
    if (typeof value !== 'number' && typeof value !== 'string') return null;
    if (typeof value === 'string' && !value.trim()) return null;
    const number = Number(value);
    return Number.isFinite(number) ? number : null;
  });
const text = z
  .unknown()
  .optional()
  .transform((value): string =>
    typeof value === 'string' || typeof value === 'number' ? String(value) : ''
  );
const list = <T extends z.ZodType>(schema: T) =>
  z
    .array(schema)
    .nullish()
    .transform((value) => value ?? []);

export const bookingChannels = ['b2b', 'b2c', 'group'] as const;
export type BookingChannel = (typeof bookingChannels)[number];

const countSchema = z.object({
  all: numeric,
  pending: numeric,
  cancelled: numeric,
  issued: numeric,
  paid_but_not_issued: numeric,
  reissued: numeric,
  refunded: numeric,
  ticket_in_process: numeric,
  voided: numeric,
  processing: numeric,
  hold: numeric
});
export type BookingCount = z.infer<typeof countSchema>;

const monthlySchema = countSchema.extend({ month: text });
export type MonthlyBooking = z.infer<typeof monthlySchema>;

const airlineSchema = z.object({
  airline_code: text,
  airline_logo: text,
  airline_name: text,
  total_tickets: numeric
});
export type Airline = z.infer<typeof airlineSchema>;

const agencyInfoSchema = z.object({ id: numeric, name: text });
const bookingSchema = z.object({
  id: numeric,
  booking_id: numeric,
  agency_id: numeric,
  agency_name: text,
  username: text,
  route: text,
  pnr_code: text,
  total_passenger: numeric,
  booking_status: text,
  status: text,
  payable_amount: numeric,
  ticket_price: numeric,
  applied_b2b_price: numeric,
  created_at: text,
  booking_created_at: text,
  agency_info: agencyInfoSchema.nullish(),
  user_info: z.object({ name: text }).nullish(),
  pricing: z.object({ payable_amount: numeric }).nullish(),
  segments: list(z.object({ airline: text, airline_logo: text })),
  flight_info: z.object({ origin: text, destination: text, travel_date: text, pnr: text }).nullish()
});
export type BookingRecord = z.infer<typeof bookingSchema>;

const depositSchema = z.object({
  id: numeric,
  agency_id: numeric,
  agency_info: agencyInfoSchema.nullish(),
  amount: numeric,
  deposit_type: text,
  status: text,
  transaction_date: text,
  created_at: text,
  reference: text
});
export type DepositRequest = z.infer<typeof depositSchema>;

const statusRequestSchema = z.object({
  id: numeric,
  agency_id: numeric,
  booked_by: text,
  request_type: text,
  status: text,
  staff_status: text,
  started_at: text,
  charges: z.object({ payable: numeric }).nullish(),
  booking: z.object({ route: text, pnr: text }).nullish()
});
const requestGroupSchema = z.object({ data: list(statusRequestSchema), total: numeric });
export type StatusRequestGroup = z.infer<typeof requestGroupSchema>;

export const dashboardSchema = z.object({
  today_b2b_sales: numeric,
  current_month_b2b_sales: numeric,
  lifetime_b2b_sales: numeric,
  partial_payment_count: numeric,
  reissue_count: numeric,
  total_partial_due: numeric,
  booking_count: z.object({
    b2b: countSchema.nullish(),
    b2c: countSchema.nullish(),
    group: countSchema.nullish()
  }),
  booking_data: z.object({
    b2b: list(bookingSchema),
    b2c: list(bookingSchema),
    group: list(bookingSchema)
  }),
  booking_graph: z.object({
    b2b: list(monthlySchema),
    b2c: list(monthlySchema),
    group: list(monthlySchema)
  }),
  highest_ticketed_airlines: list(airlineSchema),
  b2b_highest_ticketed_airlines: z
    .object({
      current_month: list(airlineSchema),
      current_year: list(airlineSchema),
      lifetime: list(airlineSchema)
    })
    .nullish(),
  recent_deposit_requests: list(depositSchema),
  status_change_requests: z
    .object({
      b2b: z
        .object({
          awaiting_action: requestGroupSchema.nullish(),
          awaiting_quote: requestGroupSchema.nullish()
        })
        .nullish()
    })
    .nullish()
});
export type DashboardData = z.infer<typeof dashboardSchema>;

export const agencyRequestsSchema = list(
  z.object({
    id: numeric,
    agency_name: text,
    agency_logo: text,
    address: text,
    reputation: text,
    created_at: text
  })
);
export type AgencyRequest = z.infer<typeof agencyRequestsSchema>[number];

export const agencyBalanceSchema = z.object({
  total_accumulated_balance: numeric,
  agency_wise_balance: list(z.object({ agency_id: numeric, balance: numeric }))
});
export type AgencyBalance = z.infer<typeof agencyBalanceSchema>;
