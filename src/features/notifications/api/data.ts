import 'server-only';
import { backendFetch } from '@/lib/auth/backend-fetch';
import { notificationPageSchema } from './types';

const path = '/admin/administration/notifications';

export async function getNotifications(skip: number, limit: number) {
  const search = new URLSearchParams({ skip: String(skip), limit: String(limit) });
  const response = await backendFetch(path + '?' + search);
  const data = await response.json();
  if (!response.ok || data.success !== true) {
    return Response.json(data, { status: response.ok ? 502 : response.status });
  }
  const result = notificationPageSchema.safeParse(data);
  if (!result.success) {
    return Response.json(
      { success: false, message: 'Invalid notification response' },
      { status: 502 }
    );
  }
  return Response.json(result.data, { headers: { 'Cache-Control': 'no-store' } });
}

export async function markNotificationRead(id: number) {
  const response = await backendFetch(path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ notification_id: id })
  });
  const data = await response.json();
  return Response.json(data, {
    status: response.ok && data.success !== true ? 502 : response.status
  });
}

export async function markAllNotificationsRead() {
  const response = await backendFetch(path + '/seen-all', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' }
  });
  const data = await response.json();
  return Response.json(data, {
    status: response.ok && data.success !== true ? 502 : response.status
  });
}
