import * as z from 'zod';

const integer = z
  .union([z.number(), z.string().regex(/^\d+$/)])
  .transform(Number)
  .pipe(z.number().int().nonnegative());
const readFlag = z
  .union([z.boolean(), z.literal(0), z.literal(1), z.literal('0'), z.literal('1')])
  .transform((value) => value === true || value === 1 || value === '1');

export const notificationSchema = z.object({
  id: integer.refine((id) => id > 0),
  title: z.string(),
  message: z.string(),
  ref_type: z.string(),
  ref_id: integer
    .nullable()
    .optional()
    .transform((value) => value ?? null),
  created_at: z.string(),
  read: readFlag
});

export const notificationEventSchema = notificationSchema.extend({
  read: readFlag.optional().default(false)
});

export const notificationPageSchema = z.object({
  success: z.literal(true),
  data: z.array(notificationSchema),
  total: integer,
  unread_count: integer.optional()
});
export type Notification = z.infer<typeof notificationSchema>;
export type NotificationPage = z.infer<typeof notificationPageSchema>;
export const NOTIFICATION_PAGE_SIZE = 5;
