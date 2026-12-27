import { markAllNotificationsRead } from '@/features/notifications/api/data';

export async function POST() {
  try {
    return await markAllNotificationsRead();
  } catch {
    return Response.json(
      { success: false, message: 'Unable to mark notifications as read' },
      { status: 503 }
    );
  }
}
