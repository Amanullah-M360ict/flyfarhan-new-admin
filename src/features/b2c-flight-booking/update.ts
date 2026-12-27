import { z } from 'zod';
import type { TB2CFlightBookingDetails } from './api/types';
import { inputDateTime } from '@/features/agency-overdraft/utils';
const amount = z
  .string()
  .refine((value) => value === '' || Number.isFinite(Number(value)), 'Enter a valid amount');
const fare = z.object({
  base_fare: amount.refine((value) => !!value, 'Base fare is required'),
  total_tax: amount.refine((value) => !!value, 'Tax is required'),
  discount: amount,
  convenience_fee: amount,
  ait: amount,
  vendor_total: amount
});
export const bookingUpdateSchema = z.object({
  new_pnr: z.string(),
  new_provider_booking_ref: z.string(),
  new_provider: z.string(),
  remarks: z.string(),
  booking_status: z.string().min(1, 'Choose a status'),
  ticket_issue_last_time: z.string(),
  root_fare: fare,
  tickets: z.array(z.object({ passenger_id: z.string(), ticket_number: z.string(), fare }))
});
export type BookingUpdate = z.infer<typeof bookingUpdateSchema>;
export const fareFields = [
  { name: 'base_fare', label: 'Base fare' },
  { name: 'total_tax', label: 'Tax' },
  { name: 'discount', label: 'Discount' },
  { name: 'convenience_fee', label: 'Convenience fee' },
  { name: 'ait', label: 'AIT' },
  { name: 'vendor_total', label: 'Vendor total' }
] as const;
export function buildBookingUpdate(value: BookingUpdate, booking: TB2CFlightBookingDetails) {
  const fields = {
    ...value,
    ticket_issue_last_time:
      value.ticket_issue_last_time === inputDateTime(booking.ticket_issue_last_time)
        ? booking.ticket_issue_last_time
        : value.ticket_issue_last_time
  };
  const body: Record<string, unknown> = Object.fromEntries(
    Object.entries(fields).filter(([, value]) => value !== '' && value !== null)
  );
  body.root_fare = Object.fromEntries(
    Object.entries(value.root_fare).filter(([, value]) => value !== '')
  );
  if (!value.new_pnr) delete body.new_provider;
  if (['booking-cancelled', 'issued'].includes(booking.booking_status)) {
    delete body.new_pnr;
    delete body.new_provider;
    delete body.booking_status;
  }
  return body;
}
