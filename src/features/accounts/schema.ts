import { z } from 'zod';
const image = z
  .file()
  .refine((file) => file.size > 0 && file.type.startsWith('image/'), 'Choose a nonempty image')
  .refine((file) => file.size <= 5 * 1024 * 1024, 'Image must be 5 MB or smaller');
export const accountFormSchema = z
  .object({
    type: z.enum(['BANK', 'CASH', 'MFS']),
    is_active: z.boolean(),
    account_name: z.string().trim().min(2, 'Use at least 2 characters'),
    account_number: z.string().trim(),
    bank_name: z.string().trim(),
    branch_name: z.string().trim().min(2, 'Use at least 2 characters'),
    routing_number: z.string().trim(),
    logo: z.array(image).max(1),
    qr_code: z.array(image).max(1)
  })
  .superRefine((value, ctx) => {
    if (value.type !== 'CASH' && value.account_number.length < 5)
      ctx.addIssue({
        code: 'custom',
        path: ['account_number'],
        message: 'Use at least 5 characters'
      });
    if (value.type === 'BANK') {
      if (value.bank_name.length < 2)
        ctx.addIssue({ code: 'custom', path: ['bank_name'], message: 'Use at least 2 characters' });
      if (value.routing_number.length < 5)
        ctx.addIssue({
          code: 'custom',
          path: ['routing_number'],
          message: 'Use at least 5 characters'
        });
    }
  });
export type AccountFormValues = z.infer<typeof accountFormSchema>;
