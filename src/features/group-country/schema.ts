import { z } from 'zod';

export const groupCountrySchema = z.object({
  name: z.string().trim().min(1, 'Group country name is required'),
  status: z.enum(['true', 'false'])
});

export type GroupCountryFormValues = z.infer<typeof groupCountrySchema>;
