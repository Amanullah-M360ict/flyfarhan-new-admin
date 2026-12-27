import { z } from 'zod';
const date = z
  .string()
  .min(1, 'Date is required')
  .refine((value) => Number.isFinite(new Date(value).getTime()), 'Enter a valid date and time');
const fields = {
  status: z.string().min(1, 'Choose a status'),
  limit_amount: z
    .number()
    .min(0, 'Limit cannot be negative')
    .refine(Number.isFinite, 'Enter a valid amount'),
  start_date: date,
  expiry_date: date,
  notes: z.string(),
  OTP: z.string().min(6, 'Enter an OTP of at least 6 characters')
};
export const updateSchema = z.object(fields).superRefine((value, ctx) => {
  if (new Date(value.expiry_date) < new Date(value.start_date))
    ctx.addIssue({
      code: 'custom',
      path: ['expiry_date'],
      message: 'Expiry must be on or after the start date'
    });
});
export const createSchema = z
  .object({
    ...fields,
    agency_id: z.number().int().positive('Choose an agency'),
    type: z.literal('TEMPORARY'),
    status: z.enum(['ACTIVE', 'INACTIVE'])
  })
  .superRefine((value, ctx) => {
    if (new Date(value.expiry_date) < new Date(value.start_date))
      ctx.addIssue({
        code: 'custom',
        path: ['expiry_date'],
        message: 'Expiry must be on or after the start date'
      });
  });
