import { z } from 'zod';
const amount = z.number().nonnegative();
const rates = {
  com_domestic: amount,
  com_from_dac: amount,
  com_to_dac: amount,
  com_soto: amount,
  com_type: z.enum(['PER', 'FLAT']),
  com_mode: z.enum(['INCREASE', 'DECREASE'])
};
const code = z.string().regex(/^[A-Z0-9]{2}$/, 'Use a 2-character airline code');
const codes = z.array(code).min(1);
const positive = z.number().int().positive();
const rateEntry = z.object({ ...rates, airlines: codes });
export const createSetSchema = z.object({
  name: z.string().trim().min(1, 'Set name is required'),
  api: z.array(rateEntry.extend({ api_id: positive })).min(1, 'Add at least one API commission')
});
const route = {
  departure: z.string().regex(/^[A-Z]{3}$/),
  arrival: z.string().regex(/^[A-Z]{3}$/),
  airline: z.union([code, z.literal('')]),
  commission: amount,
  com_type: rates.com_type,
  com_mode: rates.com_mode,
  one_way: z.boolean(),
  round_trip: z.boolean(),
  status: z.boolean().optional()
};
const block = {
  airline: codes,
  issue_block: z.boolean(),
  booking_block: z.boolean(),
  status: z.boolean()
};
const preference = {
  airlines_code: z.string().regex(/^[A-Z0-9]{2}(,[A-Z0-9]{2})*$/),
  dynamic_fare_supplier_id: positive,
  preference_type: z.enum(['PREFERRED', 'BLOCKED']),
  from_dac: z.boolean(),
  to_dac: z.boolean(),
  domestic: z.boolean(),
  soto: z.boolean()
};
const taxAmount = amount.max(Number.MAX_SAFE_INTEGER / 100).multipleOf(0.01);
export const taxSchema = z
  .object({
    airline_codes: z
      .string()
      .max(4000)
      .regex(/^[A-Z0-9]{2}(,[A-Z0-9]{2})*$/),
    tax_codes: z
      .string()
      .max(4000)
      .regex(/^[A-Z0-9]{2,5}(,[A-Z0-9]{2,5})*$/),
    route_types: z.array(z.enum(['DOMESTIC', 'FROM_DAC', 'TO_DAC', 'SOTO'])).min(1),
    markup: taxAmount,
    commission: taxAmount,
    markup_type: rates.com_type,
    commission_type: rates.com_type,
    status: z.boolean()
  })
  .refine((v) => v.markup > 0 || v.commission > 0, 'At least one tax adjustment must be positive');
export function mutationSchema(path: string, method: string) {
  if (path === '') return createSetSchema;
  if (/^\d+$/.test(path))
    return z.object({
      update: z
        .array(
          z.object({
            id: positive,
            status: z.boolean().optional(),
            ...Object.fromEntries(
              Object.entries(rates).map(([key, value]) => [key, value.optional()])
            )
          })
        )
        .min(1)
    });
  if (path === 'assign') return z.object({ set_id: positive, api_id: positive });
  if (path.startsWith('vendors/')) return z.object({ vendor_code: z.string().trim().min(1) });
  if (path.startsWith('airlines/'))
    return z.union([
      z.object({ add: z.array(rateEntry).min(1) }),
      z.object({
        update: z
          .array(z.object({ ...rates, id: positive, airline: code, status: z.boolean() }))
          .min(1)
      }),
      z.object({ remove: z.array(positive).min(1) })
    ]);
  if (path.startsWith('routes/'))
    return method === 'POST'
      ? z.object({
          routes: z.object({
            ...route,
            departure: z.array(route.departure).min(1),
            arrival: z.array(route.arrival).min(1)
          })
        })
      : z.object(route);
  if (path === 'blocks') return z.object({ ...block, set_flight_api_id: positive });
  if (path.startsWith('blocks/')) return z.object({ ...block, airline: code });
  if (path === 'preferences') return z.object({ body: z.array(z.object(preference)).min(1) });
  if (path.startsWith('preferences/'))
    return z.object({
      preference_type: preference.preference_type,
      from_dac: z.boolean(),
      to_dac: z.boolean(),
      domestic: z.boolean(),
      soto: z.boolean(),
      status: z.boolean()
    });
  if (path.startsWith('tax/')) return taxSchema;
  return z.never();
}
