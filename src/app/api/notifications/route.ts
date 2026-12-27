import { getNotifications, markNotificationRead } from '@/features/notifications/api/data';
import { NOTIFICATION_PAGE_SIZE } from '@/features/notifications/api/types';
import * as z from 'zod';

export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const skip = Number(params.get('skip') ?? 0);
  const limit = Number(params.get('limit') ?? NOTIFICATION_PAGE_SIZE);
  if (
    !Number.isSafeInteger(skip) ||
    skip < 0 ||
    !Number.isSafeInteger(limit) ||
    limit < 1 ||
    limit > 100
  ) {
    return Response.json(
      { success: false, message: 'Invalid pagination parameters' },
      { status: 400 }
    );
  }
  try {
    return await getNotifications(skip, limit);
  } catch {
    return Response.json(
      { success: false, message: 'Unable to load notifications' },
      { status: 503 }
    );
  }
}

export async function POST(request: Request) {
  const result = z
    .object({ notification_id: z.number().int().positive() })
    .safeParse(await request.json().catch(() => null));
  if (!result.success)
    return Response.json({ success: false, message: 'Invalid notification ID' }, { status: 400 });
  try {
    return await markNotificationRead(result.data.notification_id);
  } catch {
    return Response.json(
      { success: false, message: 'Unable to mark notification as read' },
      { status: 503 }
    );
  }
}
