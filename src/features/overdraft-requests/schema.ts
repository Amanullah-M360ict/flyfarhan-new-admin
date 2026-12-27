import { z } from 'zod';
export const requestSchema = z.object({
  status: z.enum(['APPROVED', 'REJECTED', 'PENDING']),
  type: z.string().min(1, 'Choose a type'),
  expiry_date: z
    .string()
    .min(1, 'Choose an expiry date')
    .refine((value) => Number.isFinite(new Date(value).getTime()), 'Enter a valid expiry date'),
  admin_note: z.string().default(''),
  OTP: z.string().min(6, 'Enter an OTP of at least 6 characters')
});
export type RequestUpdate = z.infer<typeof requestSchema>;
