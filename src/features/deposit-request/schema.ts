import { z } from 'zod';
export const depositDecisionSchema = z.object({
  status: z.enum(['APPROVED', 'REJECTED']),
  admin_note: z.string().trim().default(''),
  OTP: z.string().trim().min(1, 'Enter the verification OTP')
});
export type DepositDecision = z.infer<typeof depositDecisionSchema>;
export const depositOtpSchema = z.object({ bySMS: z.boolean() });

export const depositReviewFormSchema = depositDecisionSchema.extend({
  admin_note: depositDecisionSchema.shape.admin_note.unwrap()
});
