import * as z from 'zod';
import type { SESSION_EXPIRED } from '@/lib/auth/session-expiry';

export const personalInfoSchema = z.object({
  first_name: z.string().trim().min(2, 'First name must be at least 2 characters.'),
  last_name: z.string().trim().min(2, 'Last name must be at least 2 characters.')
});

export const MAX_PROFILE_PHOTO_BYTES = 2 * 1024 * 1024;
export const PROFILE_PHOTO_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];

export const profileUpdateSchema = personalInfoSchema.partial().extend({
  photo: z.string().nullable().optional()
});
export type ProfileUpdate = z.infer<typeof profileUpdateSchema>;

export const passwordChangeSchema = z
  .object({
    currentPassword: z.string().min(8, 'Password must be at least 8 characters.'),
    newPassword: z.string().min(8, 'Password must be at least 8 characters.'),
    confirmPassword: z.string()
  })
  .refine((value) => value.newPassword === value.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword']
  });
export type PasswordChange = z.infer<typeof passwordChangeSchema>;

export const otpSettingsSchema = z.object({
  otp_for_ticket_issue: z.boolean(),
  otp_for_login: z.boolean()
});
export type OtpSettingsInput = z.infer<typeof otpSettingsSchema>;

const backendBoolean = z
  .union([z.boolean(), z.literal(0), z.literal(1), z.literal('0'), z.literal('1')])
  .transform((value) => value === true || value === 1 || value === '1');
const optionalText = z
  .string()
  .nullish()
  .transform((value) => value ?? '');

export const otpSettingsResponseSchema = z.object({
  otp_for_ticket_issue: backendBoolean,
  otp_for_login: backendBoolean,
  updated_by: z
    .union([z.string(), z.number()])
    .nullish()
    .transform((value) => (value == null ? '' : String(value))),
  updated_at: optionalText
});
export type OtpSettings = z.infer<typeof otpSettingsResponseSchema>;

const sessionTimestamp = z
  .union([z.string(), z.number().finite()])
  .nullish()
  .transform((value) => value ?? '');

export const adminSessionSchema = z.object({
  session_id: z.string().min(1),
  is_current: backendBoolean,
  kind: optionalText,
  user_agent: optionalText,
  ip_address: optionalText,
  created_at: sessionTimestamp,
  last_seen_at: sessionTimestamp
});
export type AdminSession = z.infer<typeof adminSessionSchema>;

export const adminSessionsSchema = z.array(adminSessionSchema);
export const revokeSessionSchema = z.object({
  session_id: z.string().min(1),
  is_current: z.boolean()
});

export interface SettingsResult<T = undefined> {
  success: boolean;
  message?: string;
  data?: T;
  code?: typeof SESSION_EXPIRED;
}
export const PROFILE_TABS = ['personal-info', 'change-password', 'sessions', 'agency-otp'] as const;
